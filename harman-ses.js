// ---- geçiş denemesi (ayrı iş parçacığı): iki 30 saniyelik ön izlemeyi vuruşlarından hizalar, hızını eşitler, DJ gibi geçirir
importScripts('olcum.js');
const mono22=(c,sr)=>{const k=sr/22050,n=Math.floor(c[0].length/k),x=new Float32Array(n);for(let i=0;i<n;i++){const j=Math.floor(i*k),e=Math.max(j+1,Math.floor((i+1)*k));let s=0;for(let q=j;q<e;q++)s+=c[0][q]+c[1][q];x[i]=s/(e-j)/2}return x};
// ilk vuruşun yeri (saniye) ve ölçü başı: bas vuruşları tarakla aranır
function beats(x,near){
  let bpm=tempo(x).bpm;if(near)bpm=[.5,1,2].map(k=>bpm*k).sort((a,b)=>Math.abs(a-near)-Math.abs(b-near))[0];
  // kick: bas, alt orta ve üst bant aynı anda başlar (bas birkaç ms geç); ters vuruştaki hi-hat yalnız üstte
  const hop=128,fps=22050/hop,on=[[],[],[]],lo=[],BD=[[1,6],[6,19],[70,232]];let pr=null;
  mags(x,1024,hop,m=>{const v=BD.map(([p,q])=>{let s=0;for(let i=p;i<q;i++)s+=m[i]*m[i];return Math.sqrt(s)});lo.push(v[0]);v.forEach((y,k)=>on[k].push(pr?Math.max(0,y-pr[k]):0));pr=v});
  const n=lo.length,L=60*fps/bpm,Q=48,F=on.map(o=>{const h=new Float32Array(Q);o.forEach((v,i)=>{h[Math.floor((i/L%1)*Q)]+=v});const g=h.map((v,i)=>h[(i+Q-1)%Q]*.5+v+h[(i+1)%Q]*.5),mx=Math.max(...g)||1;return g.map(v=>v/mx)});
  let best=0,bs=-1;for(let p=0;p<Q;p++){const mx=(k,a,b)=>{let r=0;for(let i=a;i<=b;i++)r=Math.max(r,F[k][(p+i+Q)%Q]);return r},s=mx(0,-1,5)+mx(1,-1,1)+F[2][p]*.8+F[1][p]*.6;if(s>bs){bs=s;best=p}}
  best=(best+.5)/Q*L+3.4; // fft penceresinin ortası
  // ölçü başı: dört adaydan, öncesi ile sonrası en çok değişen
  const B=[];for(let t=best;t+L<n;t+=L){let s=0;for(let q=0;q<L;q++)s+=lo[Math.floor(t+q)];B.push(s/L)}
  let bar=0,ms=-1;for(let k=0;k<4;k++){let s=0,c=0;for(let i=k+4;i+4<=B.length;i+=4){let d=0;for(let q=0;q<4;q++)d+=B[i+q]-B[i-4+q];s+=Math.abs(d);c++}s/=c||1;if(s>ms*1.02){ms=s;bar=k}}
  return{bpm,first:(best+bar*L)/fps};
}
// tonu bozmadan hız değiştirme (WSOLA): r>1 uzatır
function stretch(c,r,sr){
  if(Math.abs(r-1)<.0005)return c;
  const N=Math.round(sr*.046)&~1,H=N>>1,S=Math.round(sr*.011),n=Math.floor(c[0].length*r),o=[new Float32Array(n+N),new Float32Array(n+N)],w=hann(N);let prev=0;
  for(let k=0;k*H<n;k++){let p=Math.round(k*H/r);
    if(k){const t=prev+H;let bs=-Infinity,bp=p;for(let q=Math.max(0,p-S);q<=p+S;q+=4){if(q+H>=c[0].length||t+H>=c[0].length)break;let s=0,e=1e-9;for(let i=0;i<H;i+=8){s+=c[0][q+i]*c[0][t+i];e+=c[0][q+i]**2}s/=Math.sqrt(e);if(s>bs){bs=s;bp=q}}p=bp}
    if(p+N>=c[0].length)break;
    for(let h=0;h<2;h++)for(let i=0;i<N;i++)o[h][k*H+i]+=c[h][p+i]*(k||i>=H?w[i]:1);prev=p}
  return o;
}
// iki bant: bas ve gerisi
function split(x,sr){const a=1-Math.exp(-2*Math.PI*200/sr),l=new Float32Array(x.length),h=new Float32Array(x.length);let y=0,z=0;for(let i=0;i<x.length;i++){y+=a*(x[i]-y);z+=a*(y-z);l[i]=z;h[i]=x[i]-z}return[l,h]}
const loud=(c,p,n)=>{let s=0;for(let i=p;i<p+n;i+=3)s+=(c[0][i]||0)**2+(c[1][i]||0)**2;return Math.sqrt(s/(n/3)/2)||1};
function harman({a,b,sr,kind,na,nb}){
  const A=beats(mono22(a,sr),na),B=beats(mono22(b,sr),nb),bt=60/A.bpm*sr,mix={long:16,short:8,cut:0}[kind],pre=16,post=16;
  // hız farkı ölçülen değerde de küçük olmalı; kesmede B kendi hızında kalır
  const r=kind==='cut'?1:B.bpm/A.bpm,b2=stretch(b,r,sr),bb=kind==='cut'?60/B.bpm*sr:bt;
  const aFirst=A.first*sr,bars=Math.floor((a[0].length-aFirst)/bt/4)*4,as=Math.round(aFirst+Math.max(0,bars-pre-mix)*bt),bs=Math.round(B.first*r*sr);
  const sw=Math.round(pre*bt),me=Math.round((pre+mix)*bt),total=Math.min(me+Math.round(post*bb),sw+b2[0].length-bs),out=[new Float32Array(total),new Float32Array(total)];
  const ga=.17/loud(a,as,sw),gb=.17/loud(b2,bs,Math.round(16*bb)),mid=(sw+me)/2,E=400,ea=new Float32Array(E),eb=new Float32Array(E),ramp=(i,p,q)=>q<=p?+(i>=p):Math.max(0,Math.min(1,(i-p)/(q-p)));
  for(let h=0;h<2;h++){
    const [al,ah]=split(a[h],sr),[bl,bh]=split(b2[h],sr),D=Math.round(bt*.75),echo=new Float32Array(total);
    for(let i=0;i<total;i++){
      const ia=as+i,ib=bs+i-sw;let ka,la,kb,lb;
      if(kind==='cut'){ka=la=i<sw?1:0;kb=lb=i<sw?0:1}
      else if(kind==='long'){const x=ramp(i,sw,mid),y=ramp(i,mid,me);kb=Math.sin(x*Math.PI/2);ka=Math.cos(y*Math.PI/2);const s=ramp(i,mid-bt*.12,mid+bt*.12);la=1-s;lb=s}
      else{const x=ramp(i,sw,mid),y=ramp(i,sw,me);ka=Math.cos(x*Math.PI/2)*.9+.1*(1-y);kb=Math.sin(y*Math.PI/2);const s=ramp(i,mid-bt*.12,mid+bt*.12);la=1-s;lb=s}
      let va=ia<a[h].length?(al[ia]*la+ah[ia]*ka)*ga:0,vb=ib>=0&&ib<b2[h].length?(bl[ib]*lb+bh[ib]*kb)*gb:0;
      if(kind==='cut'){const src=i>sw-bt&&i<sw&&ia<a[h].length?ah[ia]*ga:0;echo[i]=src+(i>=D?echo[i-D]*.55:0);if(i>=sw)va=echo[i]*.8}
      const fade=Math.min(1,i/(sr*.05),(total-i)/(sr*1.2)),v=Math.tanh((va+vb)*1.15)*fade;out[h][i]=v;
      const e=Math.min(E-1,Math.floor(i/total*E));if(Math.abs(va)>ea[e])ea[e]=Math.abs(va);if(Math.abs(vb)>eb[e])eb[e]=Math.abs(vb)}
  }
  return{out,ea,eb,sw:sw/total,me:me/total,A,B,sec:total/sr};
}
onmessage=e=>{const r=harman(e.data);postMessage(r,[r.out[0].buffer,r.out[1].buffer])};
