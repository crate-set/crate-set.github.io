// ---- geçiş (ayrı iş parçacığı): iki 30 saniyelik ön izlemenin en uygun yerlerini bulur, vuruşlarını kilitler, bant bant devreder
if(typeof importScripts==='function')importScripts('olcum.js');
const dB10=v=>10*Math.log10(v+1e-9),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mean=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);
const mono22=(c,sr)=>{const k=sr/22050,n=Math.floor(c[0].length/k),x=new Float32Array(n);for(let i=0;i<n;i++){const j=Math.floor(i*k),e=Math.max(j+1,Math.floor((i+1)*k));let s=0;for(let q=j;q<e;q++)s+=c[0][q]+c[1][q];x[i]=s/(e-j)/2}return x};
// vuruş ızgarası ve her vuruşun ölçüleri. x: 22050 Hz mono, near: bilinen BPM
function analyse(x,near){
  let bpm=tempo(x).bpm;if(near)bpm=[.5,1,2].map(k=>bpm*k).sort((a,b)=>Math.abs(a-near)-Math.abs(b-near))[0];
  // kick: bas, alt orta ve üst bant aynı anda başlar (bas birkaç ms geç); ters vuruştaki hi-hat yalnız üstte
  const hop=128,fps=22050/hop,BD=[[1,6],[6,19],[70,232]],on=[[],[],[]],E=[[],[],[]],ch=[];let pr=null;
  const pc=Array.from({length:512},(_,i)=>i*21.53<200||i*21.53>2100?-1:((Math.round(12*Math.log2(i*21.53/440))%12)+12)%12);
  mags(x,1024,hop,m=>{const v=BD.map(([p,q])=>{let s=0;for(let i=p;i<q;i++)s+=m[i]*m[i];return Math.sqrt(s)}),c=new Float32Array(12);let lo=0,md=0,hi=0;
    for(let i=1;i<512;i++){const e=m[i]*m[i];if(i<8)lo+=e;else if(i<116)md+=e;else hi+=e;if(pc[i]>=0)c[pc[i]]+=m[i]}
    E[0].push(lo);E[1].push(md);E[2].push(hi);ch.push(c);v.forEach((y,k)=>on[k].push(pr?Math.max(0,y-pr[k]):0));pr=v});
  const n=ch.length,Q=48;
  const phase=(a,b,L)=>{const F=on.map(o=>{const h=new Float32Array(Q);for(let i=a;i<b;i++)h[Math.floor((i/L%1)*Q)]+=o[i];const g=h.map((v,i)=>h[(i+Q-1)%Q]*.5+v+h[(i+1)%Q]*.5),mx=Math.max(...g)||1;return g.map(v=>v/mx)}),mx=(k,p,a,b)=>{let r=0;for(let i=a;i<=b;i++)r=Math.max(r,F[k][(p+i+Q)%Q]);return r},
    S=Array.from({length:Q},(_,p)=>mx(0,p,-1,5)+mx(1,p,-1,1)+F[2][p]*.8+F[1][p]*.6);const best=S.indexOf(Math.max(...S));let far=0;S.forEach((s,p)=>{const d=Math.abs(p-best);if(Math.min(d,Q-d)>5)far=Math.max(far,s)});return{p:(best+.5)/Q,clear:S[best]/(far||.01)}};
  let L=60*fps/bpm;const g=phase(0,n,L);
  const first=(g.p*L+3.4)%L,beats=Math.floor((n-first)/L),per=(A,b)=>{let s=0,c=0;for(let i=Math.floor(first+b*L);i<first+(b+1)*L&&i<n;i++){s+=A[i];c++}return s/(c||1)};
  const lo=[],md=[],hi=[],all=[],C=[],clap=[];for(let b=0;b<beats;b++){const l=per(E[0],b),m=per(E[1],b),h=per(E[2],b);lo.push(dB10(l));md.push(dB10(m));hi.push(dB10(h));all.push(dB10(l*.35+m+h));
    const c=new Float32Array(12);for(let i=Math.floor(first+b*L);i<first+(b+1)*L&&i<n;i++)for(let k=0;k<12;k++)c[k]+=ch[i][k];const z=Math.hypot(...c)||1;C.push(c.map(v=>v/z));
    let k=0;for(let i=Math.max(0,Math.floor(first+b*L-4));i<first+b*L+6&&i<n;i++)k=Math.max(k,on[2][i]);clap.push(k)}
  // el çırpma 2 ve 4'te: çift mi tek mi vuruşlar
  const od=mean(clap.filter((_,i)=>i%2)),ev=mean(clap.filter((_,i)=>!(i%2))),par=od>=ev?0:1,parSure=Math.max(od,ev)/(Math.min(od,ev)||1e-9);
  // b vuruşunda yeni bölüm başlıyor mu: önceki ve sonraki dört vuruşun farkı
  const nov=lo.map((_,b)=>{if(b<4||b+4>beats)return 0;let s=0;for(const A of[lo,md,hi])s+=Math.min(12,Math.abs(mean(A.slice(b,b+4))-mean(A.slice(b-4,b))));let d=0;for(let k=0;k<12;k++)d+=(mean(C.slice(b,b+4).map(c=>c[k]))-mean(C.slice(b-4,b).map(c=>c[k])))**2;return s/12+Math.sqrt(d)*2});
  // ölçü başı: çırpmaya uyan iki adaydan bölümlerin başladığı
  const cand=parSure>1.12?[par,par+2]:[0,1,2,3],bar=cand.map(k=>[k,mean(nov.filter((_,i)=>i%4===k))]).sort((a,b)=>b[1]-a[1])[0][0];
  const lc=clap.map(v=>Math.log(v+1e-3)),cl=lc.map((v,i)=>v-(lc[i-1]??lc[i+1]??v)/2-(lc[i+1]??lc[i-1]??v)/2);
  return{bpm,first:first/fps,cl,clear:g.clear,beats,lo,md,hi,all,C,nov,bar,parSure,on:on[2].map((v,i)=>v+on[1][i]+on[0][i]*.5),fps};
}
const slice=(a,s,n)=>a.slice(Math.max(0,s),Math.max(0,s+n)),top=a=>[...a].sort((x,y)=>y-x)[Math.floor(a.length*.2)]||0;
// devir anı için iki şarkıda en uygun ölçü başları: davul sürsün, ses yüksekliği tutsun, tonlar çakışmasın, girenin yeni bölümü devirde başlasın
function place(A,B,halfs,pre,post){
  const ta=top(A.lo),tb=top(B.lo),la=top(A.all),lb=top(B.all);let best=null;
  for(const h of halfs)for(let p=A.bar;p<A.beats;p+=4){if(p-h-pre<0||p+h>A.beats)continue;
    for(let q=0;q<B.beats;q++){if(q-h<0||q+h+post>B.beats)continue;
      const bassA=mean(slice(A.lo,p-8,8))-ta,bassB=mean(slice(B.lo,q,8))-tb,lvA=mean(slice(A.all,p-h-pre,h+pre))-la,lvB=mean(slice(B.all,q,h+post))-lb;
      let sx=0,xx=1e-6,yy=1e-6;for(let i=-h;i<h;i++){const u=A.cl[p+i],v=B.cl[q+i];sx+=u*v;xx+=u*u;yy+=v*v}const beat=sx/Math.sqrt(xx*yy);
      let clash=0;for(let i=-h;i<h;i++){let c=0;for(let k=0;k<12;k++)c+=A.C[p+i][k]*B.C[q+i][k];clash+=1-c}clash/=2*h;
      const flat=a=>{const m=mean(a);return Math.sqrt(mean(a.map(v=>(v-m)**2)))};
      const s=beat*1.6+((q-B.bar)%4===0?.5:0)+h/16*.6-Math.max(0,-bassA-3)*.2-Math.max(0,-bassB-3)*.25-Math.abs(lvA-lvB)*.1-Math.max(0,-lvB-2)*.1-clash*4-flat(slice(A.all,p-h-pre,h+pre))*.08-flat(slice(B.all,q,h+post))*.08+Math.min(1.5,B.nov[q])*.35+Math.min(1.5,A.nov[p])*.15;
      if(!best||s>best.s)best={s,h,p,q,bassA,bassB,lvA,lvB,clash,beat}}}
  return best}
// hız değiştirme, ton aynı kalır: at(çıkış örneği) kaynaktaki yeri verir. Ses olabildiğince kesintisiz okunur, ekler vuruşların üstüne getirilmez
function warp(c,at,total,sr){
  const N=Math.round(sr*.06)&~1,H=N>>1,S=Math.round(sr*.009),o=[new Float32Array(total+N),new Float32Array(total+N)],w=hann(N),len=c[0].length,M=c[0].map((v,i)=>v+c[1][i]),mo=i=>i>=0&&i<len?M[i]:0,
    hot=p=>{const k=N>>2,e=[];for(let j=-1;j<5;j++){let s=0;for(let i=0;i<k;i+=6)s+=mo(p+j*k+i)**2;e.push(s)}for(let j=1;j<6;j++)if(e[j]>e[j-1]*2.5+1e-3)return true;return false};let prev=null;
  for(let k=-1;k*H<total;k++){const want=Math.round(at(k*H));let p=want;
    if(prev!==null){const nat=prev+H,err=want-nat;
      if(Math.abs(err)<sr*.004||(Math.abs(err)<sr*.012&&hot(nat)))p=nat;
      else{let bs=-Infinity;for(let q=want-S;q<=want+S;q+=3){let s=0,e=1e-6;for(let i=0;i<H;i+=5){const a=mo(q+i);s+=a*mo(nat+i);e+=a*a}s/=Math.sqrt(e);if(s>bs){bs=s;p=q}}}}
    for(let h=0;h<2;h++)for(let i=0;i<N;i++){const j=k*H+i,z=p+i;if(j>=0&&j<total&&z>=0&&z<len)o[h][j]+=c[h][z]*w[i]}prev=p}
  return o}
// yarım ton kaydırma: önce hızlı/yavaş okunur, süreyi warp geri verir
const pitch=(c,f)=>f===1?c:c.map(x=>{const n=Math.floor(x.length/f),y=new Float32Array(n);for(let i=0;i<n;i++){const p=i*f,j=Math.floor(p),t=p-j,a=x[j-1]||0,b=x[j]||0,d=x[j+1]||0,e=x[j+2]||0;y[i]=b+.5*t*(d-a+t*(2*a-5*b+4*d-e+t*(3*(b-d)+e-a)))}return y});
// üç bant, 24 dB/oktav; toplamı şarkının kendisi
function bq(x,type,f,sr){const w=2*Math.PI*f/sr,c=Math.cos(w),al=Math.sin(w)*Math.SQRT1_2,a0=1+al,b1=type==='l'?1-c:-(1+c),b0=(type==='l'?b1:-b1)/2/a0,B1=b1/a0,a1=-2*c/a0,a2=(1-al)/a0,y=new Float32Array(x.length);let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const v=b0*x[i]+B1*x1+b0*x2-a1*y1-a2*y2;x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v}return y}
const lp=(x,f,sr)=>bq(bq(x,'l',f,sr),'l',f,sr),hp=(x,f,sr)=>bq(bq(x,'h',f,sr),'h',f,sr);
function bands(x,sr){const l0=lp(x,180,sr),r=hp(x,180,sr);return[bq2(l0,sr),lp(r,2500,sr),hp(r,2500,sr)]}
// bas bandını üst ayrımın gecikmesine eşitler
function bq2(x,sr){const a=lp(x,2500,sr),b=hp(x,2500,sr);for(let i=0;i<a.length;i++)a[i]+=b[i];return a}
function harman({a,b,sr,kind,na,nb,semi=0,stems}){const pf=2**(semi/12);
  const A=analyse(mono22(a,sr),na),B=analyse(mono22(b,sr),nb),gap=Math.abs(A.bpm-B.bpm),cut=kind==='cut'||gap>14,pre=8,post=12;
  const P=cut?place(A,B,[0],12,16):place(A,B,kind==='short'?[8]:[16,12,8],pre,post)||place(A,B,[8,4],4,8);if(!P)throw new Error('kısa');
  const h=P.h,pr=cut?12:pre,po=cut?16:post,ba=60/A.bpm,bb=60/B.bpm,ride=kind==='ride';
  // çıkıştaki vuruş -> süre: hız A'nınki; "ride" ise karışım boyunca B'ninkine kayar
  const T=[0];const beatLen=k=>cut?(k<0?ba:bb):ride?60/(A.bpm+(B.bpm-A.bpm)*clamp((k+h+.5)/(2*h),0,1)):ba;
  for(let k=-h-pr;k<h+po;k++)T.push(T[T.length-1]+beatLen(k));
  const total=Math.round(T[T.length-1]*sr),beatAt=i=>{const t=i/sr;let k=0;while(k<T.length-2&&T[k+1]<=t)k++;return k-h-pr+(t-T[k])/(T[k+1]-T[k])};
  // vuruş vuruşa hassas hizalama: iki şarkının saldırıları karışım boyunca karşılaştırılır
  let fine=0;if(!cut){let bs=-1;for(let d=-.045;d<=.0451;d+=.003){let s=0;for(let k=-h*8;k<h*8;k++){const u=(A.first+(P.p+k/8)*ba)*A.fps,v=(B.first+(P.q+k/8)*bb+d)*B.fps;for(let j=0;j<ba*A.fps/8;j+=2){s+=Math.sqrt((A.on[Math.round(u+j)]||0)*(B.on[Math.round(v+j*bb/ba)]||0))}}s*=1-Math.abs(d)*1.5;if(s>bs){bs=s;fine=d}}}
  const pa=i=>(A.first+(P.p+beatAt(i))*ba)*sr,pb=i=>(B.first+(P.q+beatAt(i))*bb+fine)*sr;
  const wa=warp(a,pa,total,sr),wb=warp(pitch(b,pf),i=>pb(i)/pf,total,sr),sw=T[h+pr]*sr,on=T[pr]*sr,off=T[pr+2*h]*sr,out=[new Float32Array(total),new Float32Array(total)];
  // ses yüksekliği: çıkanın devirden öncesi ile girenin devirden sonrası eşit
  const lv=(x,p,q)=>{const m=[0,1].map(c=>x[c].subarray(Math.round(p),Math.round(q)));let s=0;for(const c of m)for(let i=0;i<c.length;i+=3)s+=c[i]*c[i];return Math.sqrt(s/(2*(q-p)/3))||1e-3};
  const ga=.13/lv(wa,0,sw),gb=.13/lv(wb,sw,total),E=400,ea=new Float32Array(E),eb=new Float32Array(E),bt=ba*sr,SA=stems&&new Float32Array(total),SB=stems&&new Float32Array(total),c01=(i,p,q)=>clamp((i-p)/(q-p||1),0,1),cs=x=>Math.cos(x*Math.PI/2),sn=x=>Math.sin(x*Math.PI/2);
  const mw=(h>8?4:2)*bt;
  for(let c=0;c<2;c++){const X=bands(wa[c],sr),Y=bands(wb[c],sr),D=Math.round(ba*.75*sr),echo=new Float32Array(total);
    for(let i=0;i<total;i++){let va,vb;
      if(cut){const x=c01(i,sw-4*bt,sw);va=i<sw?X[0][i]*(1-c01(i,sw-4.02*bt,sw-3.98*bt))+X[1][i]+X[2][i]:0;va*=ga;echo[i]=(i>sw-bt&&i<sw?(X[1][i]+X[2][i])*ga*.8:0)+(i>=D?echo[i-D]*.55:0);if(i>=sw)va=echo[i]*.8;vb=i>=sw?(Y[0][i]+Y[1][i]+Y[2][i])*gb*Math.min(1,(i-sw)/(sr*.004)):0}
      else{
        // tizler: giren yavaşça açılır, çıkan devirden sonra kapanır; ortalar devirde çapraz; bas tek vuruşta el değiştirir
        const hi=c01(i,on,sw),ho=c01(i,sw,off),m=c01(i,sw-mw,sw+mw),l=c01(i,sw-bt*.06,sw+bt*.02),mi=.18*c01(i,on,sw-mw);
        va=(X[0][i]*cs(l)+X[1][i]*Math.max(cs(m),.14*(1-ho))+X[2][i]*cs(ho)*(1-.25*hi))*ga;
        vb=(Y[0][i]*sn(l)+Y[1][i]*Math.max(sn(m),mi)+Y[2][i]*sn(hi)*(.75+.25*ho))*gb}
      const f=Math.min(1,i/(sr*.03),(total-i)/(sr*1.5));va*=f;vb*=f;const v=va+vb,q=Math.abs(v);out[c][i]=q<.7?v:Math.sign(v)*(.7+.28*Math.tanh((q-.7)/.28));
      if(stems){SA[i]+=va/2;SB[i]+=vb/2}
      const e=Math.min(E-1,Math.floor(i/total*E));if(Math.abs(va)>ea[e])ea[e]=Math.abs(va);if(Math.abs(vb)>eb[e])eb[e]=Math.abs(vb)}}
  const nfo=x=>({bpm:x.bpm,first:x.first,clear:x.clear,bar:x.bar,parSure:x.parSure});
  return{out,ea,eb,sw:sw/total,me:off/total,on:on/total,A:nfo(A),B:nfo(B),P,fine,beats:2*h,sec:total/sr,weak:!cut&&(Math.min(A.clear,B.clear)<1.6||P.bassA<-9||P.bassB<-9),SA,SB,raw:stems&&[wa,wb]};
}
if(typeof importScripts==='function')onmessage=e=>{const r=harman(e.data);postMessage(r,[r.out[0].buffer,r.out[1].buffer])};
