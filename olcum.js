// ---- BPM ve ton ölçümü: 30 saniyelik ön izlemeden, tarayıcıda
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
  for(let l=2;l<=n;l<<=1){const h=l>>1,a=-2*Math.PI/l,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=l){let r=1,m=0;for(let k=0;k<h;k++){const p=i+k,q=p+h,x=re[q]*r-im[q]*m,y=re[q]*m+im[q]*r;re[q]=re[p]-x;im[q]=im[p]-y;re[p]+=x;im[p]+=y;const t=r*wr-m*wi;m=r*wi+m*wr;r=t}}}}
const hann=n=>Float32Array.from({length:n},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/n));
function mags(x,n,hop,cb){const w=hann(n),re=new Float32Array(n),im=new Float32Array(n),m=new Float32Array(n/2);for(let s=0;s+n<=x.length;s+=hop){for(let i=0;i<n;i++){re[i]=x[s+i]*w[i];im[i]=0}fft(re,im);for(let i=0;i<n/2;i++)m[i]=Math.hypot(re[i],im[i]);cb(m)}}
// x: 22050 Hz mono
function tempo(x){
  const hop=256,fps=22050/hop,on=[];let pr=null;
  mags(x,1024,hop,m=>{const l=Float32Array.from(m,v=>Math.log1p(20*v));let f=0;if(pr)for(let i=1;i<l.length;i++){const d=l[i]-pr[i];if(d>0)f+=i<8?d*4:d}pr=l;on.push(f)});
  const n=on.length,o=new Float32Array(n),k=Math.round(fps*.4);let run=0;for(let i=0;i<n;i++){let a=0,c=0;for(let j=Math.max(0,i-k);j<Math.min(n,i+k);j++){a+=on[j];c++}o[i]=Math.max(0,on[i]-a/c)}
  const ac=lag=>{const a=Math.floor(lag),f=lag-a;let s=0;for(let i=0;i+a+1<n;i++)s+=o[i]*(o[i+a]*(1-f)+o[i+a+1]*f);return s/(n-a)};
  const e=ac(0)||1;let best=0,bs=-1;const sc=b=>{const L=60*fps/b;return(ac(L)+ac(2*L)+ac(4*L)+ac(8*L))/4/e};
  const all=[];for(let b=70;b<=180;b+=.25){const s=sc(b)*Math.exp(-.5*(Math.log2(b/126)/.55)**2);all.push([b,s]);if(s>bs){bs=s;best=b}}
  let fb=best,fs=-1;for(let b=best-.6;b<=best+.6;b+=.02){const L=60*fps/b,s=ac(8*L)+ac(16*L)+ac(24*L);if(s>fs){fs=s;fb=b}}
  const rival=Math.max(0,...all.filter(([b])=>Math.abs(b/best-1)>.04&&Math.abs(b/best-2)>.06&&Math.abs(b/best-.5)>.03).map(a=>a[1]));
  return{bpm:fb,conf:rival?bs/rival:9,str:sc(best)};
}
const KP={
  bgate:[[1,0,.42,0,.53,.37,0,.77,0,.38,.21,.30],[1,0,.36,.39,0,.38,0,.74,.27,0,.42,.23]],
  edma:[[1,.29,.5,.4,.6,.56,.32,.8,.31,.45,.42,.39],[1,.31,.44,.58,.33,.49,.29,.78,.43,.29,.53,.32]],
  krum:[[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17]]};
function rank(c,p){const cor=(a,b)=>{const ma=a.reduce((x,y)=>x+y)/12,mb=b.reduce((x,y)=>x+y)/12;let n=0,d=0,e=0;for(let i=0;i<12;i++){n+=(a[i]-ma)*(b[i]-mb);d+=(a[i]-ma)**2;e+=(b[i]-mb)**2}return n/Math.sqrt(d*e||1)};
  const r=[];for(let k=0;k<12;k++)for(const mode of[1,0])r.push([k,mode,cor(c,KP[p][mode?0:1].map((_,i)=>KP[p][mode?0:1][(i-k+12)%12]))]);return r.sort((a,b)=>b[2]-a[2])}
function chroma(x){
  const N=8192,sr=11025,y=new Float32Array(x.length>>1);for(let i=0;i<y.length;i++)y[i]=(x[2*i]+x[2*i+1])/2;
  const fr=[];const hist=new Float32Array(20);
  mags(y,N,2048,m=>{const c=new Float32Array(12),pk=[];let mx=0;for(let i=1;i<m.length;i++)if(m[i]>mx)mx=m[i];
    for(let i=Math.ceil(50*N/sr);i<2200*N/sr;i++)if(m[i]>m[i-1]&&m[i]>=m[i+1]&&m[i]>mx*.01){let e=0;for(let j=i-12;j<=i+12;j++)e+=m[j]||0;const a=m[i-1],b=m[i],d=m[i+1],f=(i+.5*(a-d)/(a-2*b+d||1))*sr/N;pk.push([f,Math.sqrt(b)*Math.min(1,b*4/e)])}
    fr.push(pk)});
  for(const pk of fr)for(const[f,a]of pk){if(f<100)continue;const p=12*Math.log2(f/440);hist[Math.floor((p-Math.floor(p))*20)%20]+=a}
  let sx=0,sy=0;hist.forEach((v,i)=>{const t=2*Math.PI*(i+.5)/20;sx+=v*Math.cos(t);sy+=v*Math.sin(t)});const tune=Math.atan2(sy,sx)/2/Math.PI;
  return fr.map(pk=>{const c=new Float32Array(12);for(const[f,a]of pk)for(let h=1;h<=4;h++){const p=12*Math.log2(f/h/440)-tune,q=Math.round(p),w=Math.cos((p-q)*Math.PI)**2;c[((q+9)%12+12)%12]+=a*w*.6**(h-1)}return c});
}
function tonality(x){
  const fr=chroma(x),sum=a=>{const c=new Array(12).fill(0);for(const f of a){const s=Math.hypot(...f)||1;for(let i=0;i<12;i++)c[i]+=f[i]/s}return c};
  const h=fr.length>>1,parts=[fr,fr.slice(0,h),fr.slice(h)].map(sum),o={};
  for(const p in KP)o[p]=parts.map(c=>{const r=rank(c,p);return[r[0][0],r[0][1],+(r[0][2]-r[1][2]).toFixed(3),+r[0][2].toFixed(2)]});
  return o;
}
// enerji için iki ölçü: ses yüksekliği (dB) ve vuruş yoğunluğu
function guc(x){
  let r=0;for(const v of x)r+=v*v;let f=0,k=0,pr=null;
  mags(x,1024,512,m=>{k++;const l=Float32Array.from(m,v=>Math.log1p(20*v));if(pr)for(let i=1;i<l.length;i++)f+=Math.max(0,l[i]-pr[i]);pr=l});
  return[10*Math.log10(r/x.length+1e-12),f/(k-1)/512];
}
// ayrı iş parçacığında çalışır, sayfa takılmaz
onmessage=e=>postMessage({t:tempo(e.data),k:tonality(e.data),g:guc(e.data)});
