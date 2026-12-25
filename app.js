{
const nT=n=>n+(n===1?' track':' tracks');
const SB_URL='https://subjsgxsurqmcgveitif.supabase.co',SB_KEY='sb_publishable_58gQguS6TjqgYEBul6qqdA_wUUSIeKh';
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k){try{return localStorage.getItem(k)||''}catch{return''}},set(k,v){try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch{}}};
let token=store.get('enerji.token');
if(!token){const a=new Uint8Array(24);crypto.getRandomValues(a);token=[...a].map(b=>b.toString(16).padStart(2,'0')).join('');store.set('enerji.token',token)}
let admin=store.get('enerji.admin'),isAdmin=false;
let curSet=null,djsets=[],draft=null,cur=null,playing=false,queue=[],songs=[],pick=0,filter='all',ready=false;
const SETS={pre:'Warm-up',sunset:'Sunset',gunduz:'Day party',kulup:'Club night',peak:'Peak time',after:'After hours',sabah:'Sunrise',chill:'Lounge'};
const setsOf=s=>Array.isArray(s.sets)?s.sets.filter(k=>SETS[k]):[];
let vibes=new Set();
const drawVibe=()=>{$('vibe').innerHTML=Object.entries(SETS).map(([k,l])=>`<button type="button" class="chip${vibes.has(k)?' on':''}" data-v="${k}" aria-pressed="${vibes.has(k)}">${l}</button>`).join('')};
const msg=t=>{$('msg').textContent=t};
const host=u=>{try{return new URL(u).hostname.replace(/^www\.|^m\.|^music\./,'')}catch{return''}};
const platform=u=>{const h=host(u);return /youtu/.test(h)?'YouTube':/spotify/.test(h)?'Spotify':/apple/.test(h)?'Apple Music':/soundcloud/.test(h)?'SoundCloud':/deezer/.test(h)?'Deezer':h||'Link'};
const fmt=n=>String(n);
const AV={
plak:['Record','#7d6b93','<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="1" opacity=".6"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>'],
kulaklik:['Headphones','#c9667d','<path d="M5 14v-2a7 7 0 0 1 14 0v2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="3.5" y="13" width="4" height="6" rx="1.6" fill="currentColor"/><rect x="16.5" y="13" width="4" height="6" rx="1.6" fill="currentColor"/>'],
hoparlor:['Speaker','#5b7fa6','<rect x="6.5" y="3.5" width="11" height="17" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="14.5" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="7.5" r="1.3" fill="currentColor"/>'],
mikser:['Mixer','#6b8f71','<path d="M7 5v14M12 5v14M17 5v14" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" opacity=".55"/><rect x="5" y="13" width="4" height="2.6" rx="1" fill="currentColor"/><rect x="10" y="7.5" width="4" height="2.6" rx="1" fill="currentColor"/><rect x="15" y="11" width="4" height="2.6" rx="1" fill="currentColor"/>'],
gunbatimi:['Sunset','#e0894f','<path d="M6.5 15a5.5 5.5 0 0 1 11 0" fill="currentColor"/><path d="M3.5 15h17M6 18.5h12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M12 5.5v2M5.8 8.3l1.4 1.4M18.2 8.3l-1.4 1.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'],
nota:['Note','#8a6bb8','<path d="M9.5 17V6.5l9-2V15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="7.3" cy="17.3" rx="2.6" ry="2.1" fill="currentColor"/><ellipse cx="16.3" cy="15.3" rx="2.6" ry="2.1" fill="currentColor"/>'],
disko:['Disco ball','#4f9a9e','<circle cx="12" cy="13" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5 13h14M12 6v14M6.5 9.5h11M6.5 16.5h11" stroke="currentColor" stroke-width="1" opacity=".7"/><path d="M12 2.5v3.5" stroke="currentColor" stroke-width="1.4"/>'],
dalga:['Sound wave','#b8577a','<path d="M4 12v0M7 9v6M10 6v12M13 8.5v7M16 5v14M19 10v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>']
};
const cvSvg=(k,size)=>{const a=AV[k];return a?`<span class="av" style="--avc:${a[1]};width:${size}px;height:${size}px" title="${a[0]}"><svg viewBox="0 0 24 24" aria-hidden="true">${a[2]}</svg></span>`:''};
const avSvg=(k,size)=>AV[k]?`<span class="av avn" style="--i:${Object.keys(AV).indexOf(k)};width:${size}px;height:${size}px" title="${AV[k][0]}"></span>`:'';
let avMap=new Map();
const avWho=s=>(s.name||'').trim().toLowerCase();
const avFill=()=>{
  const ks=Object.keys(AV),used=new Set();avMap=new Map();
  const old=[...songs].sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at)));
  for(const s of old)if(AV[s.avatar])avMap.set(avWho(s),s.avatar);
  for(const s of old){const w=avWho(s);
    if(!avMap.has(w)){let h=0;for(const c of w)h=(h*31+c.codePointAt(0))>>>0;let i=h%ks.length;for(let n=0;n<ks.length&&used.has(ks[i]);n++)i=(i+1)%ks.length;avMap.set(w,ks[i])}
    used.add(avMap.get(w))}
};
const avOf=s=>AV[s.avatar]?s.avatar:avMap.get(avWho(s))||'plak';
let avatar=AV[store.get('enerji.avatar')]?store.get('enerji.avatar'):'';
const drawAv=()=>{$('avs').innerHTML=Object.entries(AV).map(([k,a])=>`<button type="button" class="avb${avatar===k?' on':''}" data-av="${k}" aria-pressed="${avatar===k}" aria-label="${a[0]}">${avSvg(k,34)}</button>`).join('')};

const hata=(ne,ek)=>{try{if(window.hata)window.hata(ne,ek)}catch{}};
async function rpc(fn,args){
  const r=await fetch(`${SB_URL}/rest/v1/rpc/${fn}`,{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(args||{})});
  const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch{}
  if(!r.ok){const e=new Error((j&&j.message)||'Error');e.code=j&&j.message;if(!ERR[e.code])hata('Sunucu hatası: '+fn,{durum:r.status,mesaj:String(e.code||'').slice(0,200)});throw e}
  return j;
}
const ERR={dup:'This track is already in the crate.',limit:'You\'ve hit today\'s limit. Come back tomorrow.',full:'The crate is full.',bad:'Something looks off. Check the link.'};
const errText=e=>ERR[e.code]||'Something went wrong. Try again in a moment.';

const STARS='<i>★</i>'.repeat(5);
const rater=(v,id,on)=>`<div class="rt" role="slider" tabindex="${on?0:-1}" aria-label="Energy" aria-valuemin="0.5" aria-valuemax="5" aria-valuenow="${v||0}" aria-disabled="${!on}" data-id="${esc(id)}" data-val="${v||0}">${STARS}<div class="fg" style="width:${(v||0)*20}%">${STARS}</div></div><span class="rv">${v?fmt(v):''}</span>`;
const show=(rt,v,prev)=>{rt.querySelector('.fg').style.width=v*20+'%';rt.classList.toggle('prev',!!prev);const r=rt.nextElementSibling;if(r)r.textContent=v?fmt(v):''};
const at=(rt,x)=>{const r=rt.getBoundingClientRect();return Math.min(5,Math.max(0.5,Math.ceil((x-r.left)/r.width*10)/2))};
let drag=null;
function commit(rt,v){
  rt.dataset.val=v;rt.setAttribute('aria-valuenow',v);show(rt,v);
  if(rt.dataset.id==='pick'){pick=v;updBtn();return}
  saveStars(rt.dataset.id,v);
}
const live=rt=>rt&&rt.getAttribute('aria-disabled')!=='true';
document.addEventListener('pointerdown',e=>{const rt=e.target.closest('.rt');if(!live(rt))return;e.preventDefault();drag=rt;rt.classList.add('drag');try{rt.setPointerCapture(e.pointerId)}catch{};rt.focus({preventScroll:true});show(rt,at(rt,e.clientX),true)});
document.addEventListener('pointermove',e=>{
  if(drag){show(drag,at(drag,e.clientX),true);return}
  if(e.pointerType!=='mouse')return;
  const rt=e.target.closest('.rt');if(live(rt))show(rt,at(rt,e.clientX),true);
});
document.addEventListener('pointerup',e=>{if(!drag)return;const rt=drag;drag=null;rt.classList.remove('drag');commit(rt,at(rt,e.clientX))});
document.addEventListener('pointercancel',()=>{if(!drag)return;const rt=drag;drag=null;rt.classList.remove('drag');show(rt,+rt.dataset.val)});
document.addEventListener('pointerout',e=>{const rt=e.target.closest('.rt');if(!rt||drag===rt||rt.contains(e.relatedTarget))return;show(rt,+rt.dataset.val)});
document.addEventListener('keydown',e=>{
  const rt=e.target.closest&&e.target.closest('.rt');if(!live(rt))return;
  const d={ArrowRight:.5,ArrowUp:.5,ArrowLeft:-.5,ArrowDown:-.5}[e.key];
  let v=+rt.dataset.val||0;
  if(d)v=Math.min(5,Math.max(0.5,(v||(d>0?0:5.5))+d));else if(e.key==='Home')v=0.5;else if(e.key==='End')v=5;else return;
  e.preventDefault();commit(rt,v);
});
const timers={};
function saveStars(id,v){
  const s=songs.find(x=>x.id===id);if(!s||!s.mine)return;
  s.stars=v;clearTimeout(timers[id]);
  timers[id]=setTimeout(async()=>{try{await rpc('enerji_set_stars',{p_token:token,p_id:id,p_stars:v})}catch(e){msg('Couldn\'t save the rating.')}},350);
}

function drawPick(){$('pick').innerHTML='<span>Energy</span>'+rater(pick,'pick',true);updBtn()}
const updBtn=()=>{$('addBtn').disabled=!ready||!$('url').value.trim()||!pick};

function visible(){
  const cs=curSet&&djsets.find(d=>d.id===curSet);if(cs)return cs.song_ids.map(id=>songs.find(x=>x.id===id)).filter(Boolean);
  const sort=$('sort').value;
  const r=songs.filter(s=>filter==='all'||(filter==='set'?s.picked:setsOf(s).includes(filter)));
  const t=s=>Date.parse(s.created_at)||0;
  const byE=(a,b)=>((b.stars||0)-(a.stars||0))||(t(b)-t(a));
  return r.slice().sort(sort==='new'?(a,b)=>t(b)-t(a):byE);
}
let rowHtml=new WeakMap();
function drawRows(html){
  const L=$('list'),old=new Map([...L.children].filter(l=>rowHtml.has(l)).map(l=>[l.dataset.id,l])),keep=new Set();
  const want=html.map(h=>{const t=document.createElement('template');t.innerHTML=h;const n=t.content.firstElementChild,o=old.get(n.dataset.id),l=o&&rowHtml.get(o)===h?o:n;rowHtml.set(l,h);keep.add(l);return l});
  for(const l of [...L.children])if(!keep.has(l))l.remove();
  want.forEach((l,i)=>{if(L.children[i]!==l)L.insertBefore(l,L.children[i]||null)});
}
function render(){
  if(drag)return;
  drawPod();
  const rows=visible();
  $('count').innerHTML=(filter==='all'?'Mersin':filter==='set'?'In the set':SETS[filter])+(songs.length?` <small>${rows.length}<span class="vh"> tracks</span></small>`:'');
  const cnt=k=>k==='all'?songs.length:k==='set'?songs.filter(s=>s.picked).length:songs.filter(s=>setsOf(s).includes(k)).length;
  avFill();{const n=[...new Map(songs.map(s=>[s.name||'Someone',s])).values()];$('fr').innerHTML=n.length>1?`<span class="avr">${n.slice(0,5).map(s=>avSvg(avOf(s),28)).join('')}</span>${n.length} friends built this list. The next track is yours.`:'The list friends build, one link at a time.'}
  $('chips').innerHTML=[['all','All'],['set','In the set'],...Object.entries(SETS)].filter(([k])=>k==='all'||k===filter||cnt(k)>0).map(([k,l])=>`<button type="button" class="chip${filter===k?' on':''}" data-f="${k}" aria-pressed="${filter===k}">${l} <b>${cnt(k)}</b></button>`).join('');
  const focusId=document.activeElement&&document.activeElement.classList.contains('rt')?document.activeElement.dataset.id:null;
  if(!rows.length){$('list').innerHTML=`<li class="empty" style="display:block">${songs.length?'No tracks in this filter.':(ready?'No tracks yet. Drop the first link!':'Loading…')}</li>`;return}
  const html=rows.map(s=>{
    const safe=/^https:\/\//i.test(s.url);
    const title=esc(s.title||s.genre||'just listen');
    const who=esc(s.name||'Someone');
    const n=s.stars>=0.5&&s.stars<=5?Math.round(s.stars*2)/2:0;
    return `<li data-id="${esc(s.id)}">
      <div class="pic" role="button" tabindex="0" aria-label="Play">${covers[s.url]?`<img src="${esc(covers[s.url])}" alt="" width="60" height="60" loading="lazy">`:cvSvg('nota',60).replace(/--avc:[^;]+/,'--avc:var(--off)')}</div>
      <div class="t">${safe?`<a href="${esc(s.url)}" target="_blank" rel="noopener">${title} <span class="open"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>${s.title||s.genre?'play':''}</span></a>`:title}
        <div class="meta"><span class="by">${avSvg(avOf(s),20)}${who}</span>${[s.title&&s.genre?esc(s.genre):'',s.bpm?Math.round(s.bpm)+' BPM':'',keyText(s.music_key)?esc(keyText(s.music_key)):'',s.picked?'In the set':''].filter(Boolean).map(x=>`<span class="tag${x===esc(s.genre)?' gn':/ BPM$|\/ \d+[AB]$/.test(x)?' bk':''}">${x}</span>`).join('')}</div>
        ${s.note?`<div class="nt">${esc(String(s.note).slice(0,160))}</div>`:''}</div>
      <div class="rate">${rater(n,s.id,s.mine)}</div>
      <div class="acts">${isAdmin?`<button class="ghost sm${s.picked?' on':''}" data-pk="${esc(s.id)}">${s.picked?'Remove from set':'Add to set'}</button>`:''}${(s.mine||isAdmin)?`<button class="del" data-del="${esc(s.id)}">Remove</button>`:''}</div>
    </li>`});
  drawRows(html);for(const l of $('list').children)l.classList.toggle('now',l.dataset.id===cur);
  if(focusId){const el=[...document.querySelectorAll('#list .rt')].find(x=>x.dataset.id===focusId);el&&el.focus({preventScroll:true})}
}


// ---- oynatıcı (playlist gibi)
function embedOf(u){let x;try{x=new URL(u)}catch{return null}
  const h=x.hostname.replace(/^www\.|^m\.|^music\./,''),segs=x.pathname.split('/').filter(Boolean);
  if(h==='youtu.be'&&segs[0])return{k:'yt',src:'https://www.youtube.com/embed/'+encodeURIComponent(segs[0])+'?autoplay=1&enablejsapi=1&playsinline=1',h:200};
  if(h==='youtube.com'){const id=x.searchParams.get('v')||((segs[0]==='shorts'||segs[0]==='embed'||segs[0]==='live')?segs[1]:'');if(id)return{k:'yt',src:'https://www.youtube.com/embed/'+encodeURIComponent(id)+'?autoplay=1&enablejsapi=1&playsinline=1',h:200}}
  if(h==='open.spotify.com'){const i=/^intl-/.test(segs[0]||'')?1:0,t=segs[i],id=segs[i+1];if(/^(track|album|playlist|episode)$/.test(t)&&id)return{k:'sp',src:'https://open.spotify.com/embed/'+t+'/'+encodeURIComponent(id),h:t==='track'?152:352}}
  if(h==='soundcloud.com')return{k:'sc',src:'https://w.soundcloud.com/player/?auto_play=true&visual=false&url='+encodeURIComponent(u),h:166};
  return null}
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
function play(id){
  const list=visible();if(!queue.length||!queue.includes(id))queue=list.map(x=>x.id);
  const s=songs.find(x=>x.id===id);if(!s)return;
  const e=embedOf(s.url);
  if(!e){const n=queue[queue.indexOf(id)+1];if(n&&n!==id){queue=queue.filter(q=>q!==id);return play(n)}return}
  cur=id;mix=null;markMix();setPlaying(false);
  document.body.classList.add('pl');
  $('pod').dataset.k=e.k;$('pod').classList.remove('big');
  if(e.k==='sp')spPlay(e);else{spStop();const f=$('pframe');f.hidden=false;f.src=e.src}
  $('ptitle').textContent=$('mTitle').textContent=s.title||s.genre||'just listen';
  $('pinfo').textContent=(queue.indexOf(id)+1)+' / '+queue.length+' · '+platform(s.url);
  $('popen').href=s.url;
  podGo('now');render();
}
function stop(){cur=null;mix=null;markMix();queue=[];setPlaying(false);spStop();$('pframe').src='about:blank';document.body.classList.remove('pl');podHome();render()}
const step=d=>{if(!cur)return;if(mix)return mixStep(d);const n=plNow();if(n)return playPl(n.p.id,n.i+d);let i=queue.indexOf(cur);for(let n=0;n<queue.length;n++){i+=d;if(i<0||i>=queue.length)return;const s=songs.find(x=>x.id===queue[i]);if(s&&embedOf(s.url))return play(s.id)}};
function setPlaying(v){if(v&&(hrPlay||hrBusy)){hrStop();hrDraw()}playing=v;document.body.classList.toggle('on',v);for(const b of[$('wPlay'),$('mPlay')])b.setAttribute('aria-label',v?'Pause':'Play')}
function toggle(){
  if(!cur){$('playAll').click();return}
  const k=$('pod').dataset.k,w=$('pframe').contentWindow;
  if(k==='yt')w.postMessage(JSON.stringify({event:'command',func:playing?'pauseVideo':'playVideo',args:[]}),'https://www.youtube.com');
  else if(k==='sc')w.postMessage(JSON.stringify({method:'toggle'}),'https://w.soundcloud.com');
  else if(sp)sp.togglePlay();
}

// Spotify'ın kendi gömme arayüzü: tekerlekten çal/duraklat ve şarkı bitince sıradakine geç.
// Yüklenmezse düz gömülü oynatıcıya düşer; bir sonraki şarkıda yeniden denenir.
let sp=null,spAt='',spWant='',spLoad=null,spLive=false,spDone=false,spWait=null;
const spApi=()=>spLoad||(spLoad=new Promise((ok,no)=>{
  const fail=()=>{clearTimeout(t);spLoad=null;no(new Error('spotify'))},t=setTimeout(fail,8000);
  delete window.SpotifyIframeConfig;window.onSpotifyIframeApiReady=api=>{clearTimeout(t);ok(api)};
  const s=document.createElement('script');s.src='https://open.spotify.com/embed/iframe-api/v1';s.onerror=fail;document.head.append(s)}));
const spSay=t=>{if(spWant)$('psay').textContent=t};
function spStop(){spWant='';spLive=false;clearTimeout(spWait);$('psay').textContent='';if(sp)try{sp.pause()}catch{}$('spBox').hidden=true}
function spDrop(){const c=sp;sp=null;spAt='';spLive=false;if(c)try{c.destroy()}catch{}$('spBox').replaceChildren()}
function spPlain(src,ne){hata('Şarkı açılmadı: Spotify oynatıcısı',{sebep:ne,oynatici:src});clearTimeout(spWait);spDrop();$('spBox').hidden=true;const f=$('pframe');f.hidden=false;f.src=src;spSay('Press play above')}
// tarayıcı sesi kendiliğinden başlatmadıysa ne yapılacağını söyle
function spGo(uri){spAt=uri;spLive=true;clearTimeout(spWait);sp.play();spWait=setTimeout(()=>{if(!playing)spSay('Press play above')},3500)}
async function spPlay(e,again){
  const [,t,id]=e.src.match(/embed\/(\w+)\/([^?]+)/),uri='spotify:'+t+':'+id;
  spWant=uri;spLive=spDone=false;clearTimeout(spWait);spSay('Loading…');
  $('pframe').src='about:blank';$('pframe').hidden=true;$('spBox').hidden=false;
  try{
    const api=await spApi();if(spWant!==uri)return;
    // oynatıcı cevap vermezse bir kez baştan kur, yine olmazsa düz oynatıcı
    clearTimeout(spWait);spWait=setTimeout(()=>{if(spWant!==uri||spLive)return;if(again)spPlain(e.src,'18 saniye cevap yok');else{spDrop();spPlay(e,true)}},9000);
    if(sp){if(spAt===uri)return spGo(uri);spAt='';sp.loadUri(uri);return}
    const el=document.createElement('div');$('spBox').replaceChildren(el);
    api.createController(el,{uri,width:'100%',height:152,theme:'dark'},c=>{
      sp=c;c.addListener('ready',()=>{
        if(c!==sp||!spWant)return;
        spGo(spWant)});
      c.addListener('playback_update',({data:d})=>{
        // yeni şarkı hazır olana kadar gelenler eski şarkıdan: bitişi iki kez sayıp şarkı atlamasın
        if(c!==sp||!spWant||!spLive)return;
        const on=!d.isPaused&&!d.isBuffering;setPlaying(on);if(on){clearTimeout(spWait);spSay('')}
        if(d.duration>0&&d.position>=d.duration-400){if(!spDone){spDone=true;step(1)}}else if(d.position>0&&d.position<d.duration/2)spDone=false});
    });
  }catch(x){if(spWant===uri)spPlain(e.src,String(x))}
}
// ilk tıklama beklemesin
setTimeout(()=>spApi().catch(()=>{}),2500);
$('pframe').addEventListener('load',()=>{const f=$('pframe'),w=f.contentWindow,k=$('pod').dataset.k;if(!w||f.src==='about:blank')return;
  if(k==='yt'){w.postMessage(JSON.stringify({event:'listening',id:1,channel:'widget'}),'https://www.youtube.com');w.postMessage(JSON.stringify({event:'command',func:'addEventListener',args:['onError'],id:1,channel:'widget'}),'https://www.youtube.com')}});
window.addEventListener('message',e=>{
  if(e.source!==$('pframe').contentWindow)return;let d=e.data;if(typeof d==='string'){try{d=JSON.parse(d)}catch{return}}if(!d)return;
  if(e.origin==='https://www.youtube.com'){
    if(d.event==='onError')hata('Şarkı açılmadı: YouTube',{kod:d.info,oynatici:$('pframe').src.split('?')[0]});
    const st=d.event==='onStateChange'?d.info:d.event==='infoDelivery'&&d.info?d.info.playerState:undefined;
    if(d.event==='infoDelivery'&&d.info&&typeof d.info.currentTime==='number')mixTime(d.info.currentTime);
    if(st===undefined)return;if(st===0&&!mix)step(1);else setPlaying(st===1);
  }
  if(e.origin==='https://w.soundcloud.com'){
    // oynatıcı ancak "ready" dedikten sonra dinleme isteği kabul ediyor
    if(d.method==='ready')for(const value of['finish','play','pause'])e.source.postMessage(JSON.stringify({method:'addEventListener',value}),e.origin);
    else if(d.method==='finish'){if(mix)setPlaying(false);else step(1)}else if(d.method==='play')setPlaying(true);else if(d.method==='pause')setPlaying(false)}});
$('pnext').addEventListener('click',()=>cur?step(1):podMove(1));
$('pprev').addEventListener('click',()=>cur?step(-1):podMove(-1));
$('mNext').addEventListener('click',()=>step(1));
$('wPlay').addEventListener('click',toggle);$('mPlay').addEventListener('click',toggle);
$('pclose').addEventListener('click',stop);
$('mTitle').addEventListener('click',()=>{podGo('now');$('pod').scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})});
$('playAll').addEventListener('click',()=>{queue=[];const f=visible().find(x=>embedOf(x.url));if(f)play(f.id);else msg('Nothing here can be played in the app.')});
$('list').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('pic')){e.preventDefault();e.target.click()}});
$('list').addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.target.closest('button,.rt[aria-disabled=false]')||String(getSelection()))return;const a=e.target.closest('.t a'),li=e.target.closest('li');if(!li||!li.dataset.id)return;const s=songs.find(x=>x.id===li.dataset.id);if(s&&embedOf(s.url)){e.preventDefault();queue=[];play(s.id)}else if(s&&!a&&/^https:\/\//i.test(s.url))window.open(s.url,'_blank','noopener')});
const covers=(()=>{try{return JSON.parse(store.get('enerji.covers')||'{}')||{}}catch{return{}}})(),tried=new Set();
async function loadCovers(){
  const need=songs.filter(s=>!covers[s.url]&&!tried.has(s.url)&&oembed(s.url)).slice(0,40);if(!need.length)return;
  need.forEach(s=>tried.add(s.url));
  await Promise.all(need.map(async s=>{try{const r=await fetch(oembed(s.url));const j=await r.json();if(/^https:\/\//.test(j.thumbnail_url||''))covers[s.url]=j.thumbnail_url}catch{}}));
  store.set('enerji.covers',JSON.stringify(covers));render();
}
$('url').addEventListener('input',()=>$('f').classList.toggle('short',!/^https:\/\//i.test($('url').value.trim())));

// ---- kendi setin
const sTitle=x=>x.title||x.genre||'just listen';
const byId=id=>songs.find(x=>x.id===id);
const nSongs=d=>d.song_ids.filter(byId).length;
function drawSets(){
  if(curSet&&!djsets.some(d=>d.id===curSet))curSet=null;
  const item=(id,name,sub)=>`<button type="button" class="sit" data-open="${esc(id)}"${!draft&&(curSet||'')===id?' aria-current="true"':''}><span>${esc(name)}</span><small>${esc(sub)}</small></button>`;
  $('sets').innerHTML=item('','Mersin',nT(songs.length))+djsets.map(d=>item(d.id,d.name,nT(nSongs(d))+' · '+(d.mine?'your set':d.by_name||'Someone'))).join('')+(djsets.length?'':'<p class="shint">No sets yet. Build the first one.</p>');
  const d=curSet&&!draft&&djsets.find(x=>x.id===curSet);
  $('setHead').hidden=!d;
  if(d&&$('setHead').dataset.k!==d.id+d.name+nSongs(d)+isAdmin){$('setHead').dataset.k=d.id+d.name+nSongs(d)+isAdmin;$('setHead').innerHTML=`<div class="stl"><b>${esc(d.name)}</b><small>${nT(nSongs(d))} · ${esc(d.by_name||'Someone')}</small></div><div class="tools"><button class="ghost go" type="button" data-a="play">Play set</button><button class="ghost" type="button" data-a="copy">Copy list</button><button class="ghost" type="button" data-rk>To rekordbox</button>${d.mine||isAdmin?`<button class="ghost" type="button" data-a="edit">Edit</button><button class="del" type="button" data-a="del">Delete</button>`:''}</div>`}
  if(!d)$('setHead').dataset.k='';rkDraw();
  drawPod();
  document.body.classList.toggle('vset',!!d);document.body.classList.toggle('vbuild',!!draft);
}
function drawBuilder(){
  $('builder').hidden=!draft;drawKur();if(!draft)return;
  const ids=draft.ids.filter(byId);draft.ids=ids;const inf=x=>[x.bpm?Math.round(x.bpm)+' BPM':'',(k=>(k.includes('~')?'~':'')+k.replace('~',''))(x.music_key||'')].filter(Boolean).map(esc).join(' · ');
  const b=(a,i,l,t,off)=>`<button class="pb" type="button" data-a="${a}" data-i="${i}" aria-label="${l}"${off?' disabled':''}>${t}</button>`;
  $('sPicked').innerHTML=ids.map((id,i)=>{const x=byId(id);return `<li>${gapRow(ids,i)}<span class="sn">${i+1}. ${esc(sTitle(x))}<small>${inf(x)}</small></span>${b('up',i,'Move up','↑',!i)}${b('down',i,'Move down','↓',i===ids.length-1)}${b('out',i,'Remove from set','−')}</li>`}).join('')||'<li class="hint">Add tracks from below.</li>';
  $('sFlow').innerHTML=ids.map(id=>`<i style="height:${Math.max(10,flowOf(byId(id))*20)}%"></i>`).join('');
  $('sAvail').innerHTML=songs.filter(x=>!ids.includes(x.id)).map(x=>`<li><span class="sn">${esc(sTitle(x))}<small>${inf(x)}${x.genre?' · '+esc(x.genre):''}</small></span><button class="pb" type="button" data-add="${esc(x.id)}" aria-label="Add to set">+</button></li>`).join('')||'<li class="hint">Every track is in the set.</li>';
  drawOneri();
}
async function loadSets(){try{djsets=(await rpc('enerji_sets',{p_token:token}))||[];drawSets();if(curSet)render()}catch{}}
function openDraft(d){side(false);draft=d?{id:d.id,ids:[...d.song_ids]}:{id:null,ids:[]};$('sName').value=d?d.name:'';$('sBy').value=store.get('enerji.name');$('kSay').textContent='';pref.o='';dir='';before=null;$('sMsg').textContent='';drawBuilder();drawSets();$('sName').focus({preventScroll:phone()});if(phone())goTo('builder');else scrollTo({top:0})}
function closeDraft(){hrStop();hrOpen='';draft=null;drawBuilder();drawSets();render()}
for(const b of['newSet','mkSet'])$(b).addEventListener('click',()=>openDraft(null));
$('sCancel').addEventListener('click',closeDraft);
$('builder').addEventListener('click',e=>{
  const t=e.target.closest('[data-add],[data-a]');if(!t||!draft)return;
  if(t.dataset.add){if(draft.ids.length<60)draft.ids.push(t.dataset.add)}
  else{const i=+t.dataset.i,a=draft.ids;if(t.dataset.a==='out')a.splice(i,1);else{const j=t.dataset.a==='up'?i-1:i+1;[a[i],a[j]]=[a[j],a[i]]}}
  $('sMsg').textContent='';drawBuilder();
});
$('sSave').addEventListener('click',async()=>{
  const name=$('sName').value.trim();
  if(!name){$('sMsg').textContent='Give your set a name.';$('sName').focus();return}
  if(!draft.ids.length){$('sMsg').textContent='Add at least one track.';return}
  $('sSave').disabled=true;$('sMsg').textContent='Saving…';
  try{const sid=await rpc('enerji_save_set',{p_token:token,p_id:draft.id,p_name:name,p_ids:draft.ids,p_by:store.get('enerji.name'),p_admin:isAdmin?admin:''});await loadSets();curSet=sid;const yeni=!draft.id;closeDraft();rkOpen='set:'+sid;rkDraw();if(yeni)flowSaved(sid)}
  catch{$('sMsg').textContent='Couldn\'t save. Try again.'}
  $('sSave').disabled=false;
});
const wide=matchMedia('(min-width:1360px)');
function side(open){
  const on=open&&!wide.matches;
  document.body.classList.toggle('side',on);$('scrim').hidden=!on;$('sideOpen').setAttribute('aria-expanded',on);
  if(on)$('newSet').focus();
}
$('sideOpen').addEventListener('click',()=>side(true));
$('sideClose').addEventListener('click',()=>{side(false);$('sideOpen').focus()});
$('scrim').addEventListener('click',()=>side(false));
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('side')){side(false);$('sideOpen').focus()}});
wide.addEventListener('change',()=>side(false));
$('sets').addEventListener('click',e=>{
  const t=e.target.closest('[data-open]');if(!t)return;
  curSet=t.dataset.open||null;draft=null;drawBuilder();drawSets();render();side(false);if(phone())goTo(curSet?'setHead':'mersinBar');else scrollTo({top:0});
});
$('setHead').addEventListener('click',async e=>{
  const t=e.target.closest('[data-a]');if(!t)return;const d=djsets.find(x=>x.id===curSet);if(!d)return;
  if(t.dataset.a==='play'){const ids=d.song_ids.filter(id=>byId(id)&&embedOf(byId(id).url));if(ids.length){queue=ids;play(ids[0])}else t.textContent='Can\'t play'}
  else if(t.dataset.a==='edit')openDraft(d);
  else if(t.dataset.a==='copy'){
    const lines=d.song_ids.map(byId).filter(Boolean).map((s,i)=>[`${i+1}.`,s.title||'',s.genre||'',s.bpm?Math.round(s.bpm)+' BPM':'',keyText(s.music_key),s.url].filter(Boolean).join(' · '));
    try{await navigator.clipboard.writeText(lines.join('\n'));t.textContent='Copied'}catch{t.textContent='Couldn\'t copy'}
    setTimeout(()=>{t.textContent='Copy list'},2000)}
  else{if(t.dataset.sure!=='1'){t.dataset.sure='1';t.textContent='Sure?';return}
    try{await rpc('enerji_delete_set',{p_token:token,p_id:d.id,p_admin:isAdmin?admin:''});curSet=null;await loadSets();render()}catch{t.textContent='Couldn\'t delete'}}
});

async function load(){
  try{
    const [rows,en]=await Promise.all([rpc('enerji_list',{p_token:token}),rpc('enerji_energies',{}).catch(()=>null)]),withE=en&&typeof en==='object';
    songs=(rows||[]).map(r=>({...r,...(withE?{energy:en[r.id]??null}:{}),stars:+r.stars,sets:r.sets||[]}));
    if(!ready){ready=true;msg('')}
    updBtn();render();loadCovers().then(analyse);drawSets();loadSets();
  }catch(e){if(!ready){if(e instanceof TypeError)hata('Şarkı listesi yüklenemedi',{hata:String(e)});msg('Couldn\'t load the crate. Check your connection and refresh.')}}
}

$('sort').addEventListener('change',render);
$('chips').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;filter=b.dataset.f;render();const y=[...$('chips').children].find(x=>x.dataset.f===filter);if(y){y.focus({preventScroll:true});y.scrollIntoView({block:'nearest',inline:'center',behavior:calm?'auto':'smooth'})}});
$('url').addEventListener('input',updBtn);
// ---- şarkı adını linkten bul
const oembed=u=>{let h='';try{h=new URL(u).hostname.replace(/^www\.|^m\.|^music\./,'')}catch{return''}
  const e=encodeURIComponent(u);
  if(h==='youtube.com'||h==='youtu.be')return 'https://www.youtube.com/oembed?format=json&url='+e;
  if(h==='open.spotify.com')return 'https://open.spotify.com/oembed?url='+e;
  if(h==='soundcloud.com'||h==='on.soundcloud.com')return 'https://soundcloud.com/oembed?format=json&url='+e;
  return''};
let found='',findFor='',findP=null,findTimer=null;
function setFound(state,text){
  const f=$('found'),m=$('manual');
  f.className='found '+state;
  if(state==='ok'){f.textContent='Found: '+text;m.hidden=true}
  else if(state==='wait'){f.textContent='Looking up the title…';m.hidden=true}
  else if(state==='none'){f.textContent='Couldn\'t find the title. You can type it in.';m.hidden=false}
  else{f.textContent='';m.hidden=true}
}
function lookup(u){
  findFor=u;found='';
  if(!/^https:\/\/\S+$/i.test(u)){findP=null;setFound('');return}
  const ep=oembed(u);
  if(!ep){findP=null;setFound('none');return}
  setFound('wait');
  const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),6000);
  const mine=fetch(ep,{signal:ctl.signal}).then(r=>r.ok?r.json():null).catch(()=>null).then(j=>{
    clearTimeout(to);
    if(findFor!==u)return;
    let t=j&&typeof j.title==='string'?j.title.trim():'';
    if(t&&/youtube/.test(ep)&&j.author_name&&!t.toLowerCase().includes(String(j.author_name).toLowerCase().replace(/ - topic$/,'')))t=j.author_name.replace(/ - Topic$/,'')+' – '+t;
    t=t.slice(0,150);
    if(t){found=t;setFound('ok',t);dupCheck(t)}else setFound('none');
  });
  findP=mine;
}
$('url').addEventListener('input',()=>{clearTimeout(findTimer);const u=$('url').value.trim();findTimer=setTimeout(()=>lookup(u),350)});
$('url').addEventListener('change',()=>{clearTimeout(findTimer);const u=$('url').value.trim();if(u!==findFor)lookup(u)});

$('who').value=store.get('enerji.name');
$('who').addEventListener('change',()=>store.set('enerji.name',$('who').value.trim().slice(0,30)));

$('f').addEventListener('submit',async e=>{
  e.preventDefault();
  if(!ready)return;
  const url=$('url').value.trim();
  if(!/^https:\/\/\S+$/i.test(url)){msg('The link has to start with https://');return}
  if(!pick){msg('Rate the energy first.');return}
  if(songs.some(s=>s.url===url)){msg('This track is already in the crate.');return}
  const name=$('who').value.trim().slice(0,30);store.set('enerji.name',name);
  $('addBtn').disabled=true;msg('Adding…');
  try{
    if(findFor===url&&findP)await findP;
    const title=(findFor===url&&found)?found:$('manual').value.trim().slice(0,150);
    await rpc('enerji_add',{p_token:token,p_url:url,p_genre:$('genre').value.trim().slice(0,40),p_stars:pick,p_sets:[...vibes],p_note:$('note').value.trim().slice(0,160),p_name:name,p_avatar:avatar,p_title:title});
    for(const i of['url','genre','note','manual'])$(i).value='';found='';findFor='';findP=null;setFound('');$('f').classList.add('short');vibes=new Set();drawVibe();pick=0;drawPick();msg('');$('dup').hidden=true;$('thx').hidden=false;$('add').scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'});
    await load();
  }catch(err){if(!err.code)hata('Şarkı eklenemedi',{hata:String(err)});msg(errText(err));updBtn()}
});

$('list').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.del){
    if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Sure?';setTimeout(()=>{if(b.isConnected){b.dataset.sure='';b.textContent='Remove'}},3000);return}
    try{await rpc('enerji_delete',{p_token:token,p_id:b.dataset.del,p_admin:isAdmin?admin:''});songs=songs.filter(s=>s.id!==b.dataset.del);render()}catch{msg('Couldn\'t remove it.')}
    return;
  }
  if(b.dataset.pk&&isAdmin){const s=songs.find(x=>x.id===b.dataset.pk);if(!s)return;s.picked=!s.picked;render();try{await rpc('enerji_set_picked',{p_admin:admin,p_id:s.id,p_picked:s.picked})}catch{s.picked=!s.picked;render();msg('Couldn\'t save.')}}
});

$('vibe').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;const k=b.dataset.v;vibes.has(k)?vibes.delete(k):vibes.add(k);drawVibe()});

function drawAdmin(){
  $('adm').textContent=isAdmin?'Leave admin mode':'Admin login';
  $('admBox').hidden=true;drawPl();drawTheme();drawSets();
}
let plUrl='';
function drawPl(){const a=$('spBtn');if(plUrl){a.href=plUrl;$('spHint').hidden=true}else a.href='#';$('plForm').hidden=!isAdmin;if(isAdmin&&document.activeElement!==$('plUrl'))$('plUrl').value=plUrl}
async function loadPl(){try{const u=await rpc('enerji_playlist',{});plUrl=/^https:\/\/open\.spotify\.com\//.test(u||'')?u:''}catch{}drawPl()}
$('spBtn').addEventListener('click',e=>{if(!plUrl){e.preventDefault();$('spHint').hidden=false}});
$('plForm').addEventListener('submit',async e=>{e.preventDefault();const u=$('plUrl').value.trim();$('spHint').hidden=false;try{await rpc('enerji_set_playlist',{p_admin:admin,p_url:u});plUrl=u;drawPl();$('spHint').hidden=false;$('spHint').textContent=u?'Saved.':'Link removed.'}catch{$('spHint').textContent='Couldn\'t save. Paste a link that starts with open.spotify.com.'}});
loadPl();
$('adm').addEventListener('click',()=>{
  if(isAdmin){isAdmin=false;admin='';store.set('enerji.admin','');drawAdmin();render();return}
  $('admBox').hidden=!$('admBox').hidden;if(!$('admBox').hidden)$('admCode').focus();
});
$('admForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const code=$('admCode').value.trim();if(!code)return;
  try{const ok=await rpc('enerji_check_admin',{p_admin:code});
    if(ok){admin=code;isAdmin=true;store.set('enerji.admin',code);$('admCode').value='';drawAdmin();render();msg('You\'re in admin mode.')}
    else msg('Wrong code.');
  }catch{msg('Couldn\'t check the code.')}
});

$('avs').addEventListener('click',e=>{const b=e.target.closest('[data-av]');if(!b)return;avatar=avatar===b.dataset.av?'':b.dataset.av;store.set('enerji.avatar',avatar);drawAv()});
// ---- iPod: ekran menüsü ve tekerlek
let pod=[{k:'home',i:0}];
const top_=()=>pod[pod.length-1];
const goTo=el=>{const e=$(el);e.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})};
const songRow=(s,q)=>({t:sTitle(s),r:s.stars?fmt(s.stars)+'★':'',on:s.id===cur,go(){queue=q.map(x=>x.id);play(s.id)}});
const MENUS={
  home:()=>({t:'Crate',rows:[
    ...(cur?[{t:'Now playing',go:()=>podGo('now')}]:[]),
    {t:'Mersin',r:songs.length||'',go:()=>podGo('songs')},
    {t:'Sets',r:djsets.length||'',go:()=>podGo('sets')},
    {t:'Ready sets',r:PLAYLISTS.length,go:()=>podGo('pls')},
    {t:'Fresh sets',r:MIXES.length,go:()=>podGo('mixes')},
    {t:'Shuffle',go(){const q=songs.filter(s=>embedOf(s.url));for(let i=q.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[q[i],q[j]]=[q[j],q[i]]}if(q[0]){queue=q.map(x=>x.id);play(q[0].id)}}},
    {t:'Drop your track',go(){if(draft)closeDraft();if(curSet){curSet=null;drawSets();render()}goTo('add');setTimeout(()=>$('url').focus({preventScroll:true}),calm?0:450)}},
    ...(plUrl?[{t:'Spotify playlist',r:'↗',go:()=>window.open(plUrl,'_blank','noopener')}]:[])]}),
  songs:()=>{const q=songs.slice().sort((a,b)=>(b.stars||0)-(a.stars||0));return{t:'Mersin',rows:q.map(s=>songRow(s,q)),none:ready?'No tracks yet':'Loading…'}},
  sets:()=>({t:'Sets',rows:[{t:'+ Build a set',go(){freshOnly(false);openDraft(null);goTo('builder')}},{t:'Energy flow',go:()=>podGo('flows')},...djsets.map(d=>({t:d.name,r:nSongs(d),go:()=>podGo('set',d.id)}))]}),
  mixes:()=>({t:'Fresh sets',rows:MIXES.map(m=>({t:m.dj,r:m.t.length,on:mix===m,go(){podGo('mix',m.id);if(mix===m)podGo('now');else playMix(m.id)}}))}),
  mix:id=>{const m=mixById(id);return{t:m.dj,rows:m.t.map((t,i)=>({t:mixName(t),r:t[0]===null?'':clock(t[0]),on:mix===m&&mixAt===i,go:()=>playMix(id,t[0]===null?-1:i)}))}},
  set:id=>{const d=djsets.find(x=>x.id===id);if(!d)return{t:'Set',rows:[],none:'This set was deleted'};const q=d.song_ids.map(byId).filter(Boolean);return{t:d.name,rows:q.map(s=>songRow(s,q)),none:'This set is empty'}}
};
let podRows=[],podKey='';
function podGo(k,id){if(top_().k===k&&top_().id===id)return;slide(1);if(k==='now')pod=pod.filter(x=>x.k!=='now');pod.push({k,id,i:0});drawPod();follow()}
function podBack(){slide(-1);if(pod.length>1)pod.pop();else if(cur)pod=[{k:'home',i:0}];drawPod();follow()}
function podHome(){slide(-1);pod=[{k:'home',i:0}];drawPod()}
function drawPod(){
  markPl();
  const v=top_(),now=v.k==='now'&&cur;
  $('lnow').inert=!now;$('pod').classList.toggle('deep',pod.length>1);const vid=!!now&&$('pod').dataset.k==='yt';$('pod').classList.toggle('vid',vid);if(!vid)cine(false);$('lmenu').hidden=!!now;const home=!now&&(v.k==='home'||v.k==='now');$('pod').classList.toggle('home',home);if(home)art();
  if(now){drawFlow(null);podRows=[];podKey='now';$('lcdT').textContent=$('ptitle').textContent;return}
  const m=MENUS[v.k==='now'?'home':v.k](v.id);podRows=m.rows;v.i=Math.max(0,Math.min(v.i,podRows.length-1));
  $('lcdT').textContent=m.t;drawFlow(m,v.i);
  const html=podRows.map((r,i)=>`<li><button type="button" tabindex="-1" data-i="${i}"${i===v.i?' class="sel"':''}><span>${r.on?'♪ ':''}${esc(r.t)}</span><small>${esc(r.r??'')}</small></button></li>`).join('')||`<li class="none">${esc(m.none||'')}</li>`;
  if(html!==podKey){podKey=html;$('lmenu').innerHTML=html}
  const s=$('lmenu').querySelector('.sel');if(s){const b=$('lmenu'),y=s.parentNode.offsetTop;if(y<b.scrollTop)b.scrollTop=y;else if(y+s.offsetHeight>b.scrollTop+b.clientHeight)b.scrollTop=y+s.offsetHeight-b.clientHeight}
}
function podMove(d){
  const v=top_();
  if(v.k==='now'){if(mix){podGo('mix',mix.id);top_().i=Math.max(0,mixAt)}else if(plNow()){const n=plNow();podGo('plx',n.p.id);top_().i=n.i}else pod.push({k:'songs',i:0});drawPod();return}
  const n=Math.max(0,Math.min(podRows.length-1,v.i+d));if(n!==v.i){v.i=n;if(navigator.vibrate)try{navigator.vibrate(4)}catch{}drawPod()}
}
function podSel(){if(top_().k==='now'){toggle();return}const r=podRows[top_().i];r&&r.go()}
// ana menüde sağ yarıda listeden bir kapak yavaşça kayar
let artUrl=null,artAt=0;
function art(){
  const u=[cur&&(byId(cur)||{}).url,...songs.map(s=>s.url)].map(x=>covers[x]).filter(Boolean),n=u.length?u[cur&&covers[(byId(cur)||{}).url]?0:artAt%u.length]:'';
  if(n===artUrl)return;artUrl=n;let i;if(n){i=document.createElement('img');i.alt='';i.src=n}else i=document.querySelector('h1 .logo').cloneNode(true);$('lart').replaceChildren(i);
}
setInterval(()=>{if(!document.hidden&&top_().k==='home'){artAt++;art()}},9000);
$('lmenu').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;top_().i=+b.dataset.i;podSel()});
$('wMenu').addEventListener('click',podBack);$('wSel').addEventListener('click',podSel);
{const w=$('wheel');let a0=null,acc=0,spun=false,pid=null;
 const ang=e=>{const r=w.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
 w.addEventListener('pointerdown',e=>{if(e.target.closest('#wSel'))return;a0=ang(e);acc=0;spun=false;pid=e.pointerId});
 w.addEventListener('pointermove',e=>{if(a0===null||e.pointerId!==pid)return;const a=ang(e);let d=a-a0;if(d>180)d-=360;if(d<-180)d+=360;a0=a;acc+=d;
  if(!spun&&Math.abs(acc)>12){spun=true;try{w.setPointerCapture(pid)}catch{}}
  if(spun)while(Math.abs(acc)>=24){podMove(Math.sign(acc));acc-=Math.sign(acc)*24}});
 const end=()=>{a0=null};w.addEventListener('pointerup',end);w.addEventListener('pointercancel',end);
 // döndürme bittiğinde altındaki düğme basılmış sayılmasın
 w.addEventListener('click',e=>{if(spun){e.stopPropagation();e.preventDefault();spun=false}},true);
 let wh=0;w.addEventListener('wheel',e=>{e.preventDefault();wh+=e.deltaY;while(Math.abs(wh)>=40){podMove(Math.sign(wh));wh-=Math.sign(wh)*40}},{passive:false});
}
$('pod').addEventListener('keydown',e=>{const k=e.key;if(k==='ArrowDown')podMove(1);else if(k==='ArrowUp')podMove(-1);else if(k==='Escape')podBack();else return;e.preventDefault()});
// iPod ekrandan çıkınca üstte küçük bir şerit kalsın
new IntersectionObserver(([e])=>document.body.classList.toggle('away',!e.isIntersecting),{threshold:.15}).observe($('pod'));
// ---- YouTube videosunu büyüt: tarayıcı izin veriyorsa gerçek tam ekran, iPhone'da (tek öğeyi büyütemiyor) video sayfayı kaplar
// iframe taşınmaz, yalnız CSS değişir: video baştan yüklenmez
let cineY=0;
function cine(on){
  const c=document.body.classList;if(c.contains('cine')===on)return;
  if(on)cineY=scrollY;c.toggle('cine',on);$('cineX').hidden=!on;
  if(on)$('cineX').focus({preventScroll:true});else{scrollTo(0,cineY);if($('pod').classList.contains('vid'))$('pfull').focus({preventScroll:true})}
}
$('pfull').addEventListener('click',()=>{const f=$('pframe');
  if(f.requestFullscreen&&document.fullscreenEnabled)f.requestFullscreen().catch(()=>cine(true));else cine(true)});
$('cineX').addEventListener('click',()=>cine(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape')cine(false)});
// ---- enerji akışı: setin çizgisi iPod ekranında, tekerlekle üzerinde gezilir; "Make your own" ile herkes kendi setini kurar
let mk=[];
// akışın yüksekliği yıldızdan değil şarkının sesinden gelir (0-5): herkes yıldızı kendi ölçüsüyle verir.
// Henüz ölçülmemiş şarkıda yalnız BPM'e bakılır.
const flowOf=s=>{const e=s.energy!=null?+s.energy:.75+((+s.bpm||125)-125)*.0134;return Math.max(0,Math.min(1,(e-.35)/.65))*5};
const bpmOf=s=>s.bpm?Math.round(s.bpm)+' BPM':'';
const arc=()=>songs.slice().sort((a,b)=>flowOf(a)-flowOf(b));
const mkIds=()=>mk=mk.filter(byId);
MENUS.flows=()=>({t:'Energy flow',rows:[
  {t:'+ Make your own',r:mkIds().length?nT(mk.length):'',go:()=>podGo('make')},
  {t:'Mersin',r:songs.length||'',go:()=>podGo('flow','')},
  ...djsets.map(d=>({t:d.name,r:nSongs(d),go:()=>podGo('flow',d.id)}))]});
MENUS.flow=id=>{const d=id&&djsets.find(x=>x.id===id);if(id&&!d)return{t:'Set',rows:[],none:'This set is gone'};
  const q=d?d.song_ids.map(byId).filter(Boolean):arc();
  return{t:d?d.name:'Mersin',line:q,rows:q.map(s=>({...songRow(s,q),r:bpmOf(s)})),none:ready?'No tracks yet':'Loading…'}};
MENUS.make=()=>{const q=mkIds().map(byId);
  return{t:'Your set',line:q,at:Math.max(0,q.length-1),empty:'Pick tracks, or let Crate build it.',rows:[
    {t:'Build it for me',go:()=>podGo('kur')},
    {t:'Name and save',r:nT(q.length),go(){if(!mk.length)return;freshOnly(false);openDraft(null);draft.ids=[...mk];drawBuilder();goTo('builder')}},
    ...(q.length&&mk.length<60?nextFor(mk,DIRS[dirNow()][1],1).map(s=>({t:'Next: '+sTitle(s),r:bpmOf(s),go(){mk.push(s.id);drawPod()}})):[]),
    ...arc().map(s=>({id:s.id,t:(mk.includes(s.id)?'✓ ':'')+sTitle(s),r:bpmOf(s),go(){const i=mk.indexOf(s.id);if(i>=0)mk.splice(i,1);else if(mk.length<60)mk.push(s.id);drawPod();stay(s.id)}}))]}};
// "Next" satırı belirince seçim çubuğu dokunulan şarkıda kalsın
const stay=id=>{const i=podRows.findIndex(r=>r.id===id),v=top_();if(i>=0&&i!==v.i){v.i=i;drawPod()}};
// en yüksek noktadan sonra düşüyorsa kapanış
function phase(q,i){const v=q.map(flowOf),top=Math.max(...v),x=v[i];
  if(i>v.lastIndexOf(top)&&x<=top-1)return'Close';return x>=4?'Peak':x>=2.5?'Build':'Warm-up'}
let flowKey='',flowN=0;
function drawFlow(m,i){
  const q=m&&m.line,on=!!q&&(q.length>0||!!m.empty);$('pod').classList.toggle('flowing',on);$('lflow').hidden=!on;flowN=on?q.length:0;
  if(!on){flowKey='';return}
  if(m.at!==undefined)i=m.at;
  const key=JSON.stringify([q.map(s=>[s.id,flowOf(s),s.bpm]),i]);if(key===flowKey)return;flowKey=key;
  if(!q.length){$('lflow').innerHTML=`<p>${esc(m.empty)}</p>`;return}
  const X=n=>q.length>1?4+n/(q.length-1)*92:50,Y=s=>90-flowOf(s)/5*58,P=q.map((s,n)=>[X(n),Y(s)]);
  let d='M'+P[0];for(let n=1;n<P.length;n++){const a=P[n-1],b=P[n],c=(a[0]+b[0])/2;d+=`C${c},${a[1]} ${c},${b[1]} ${b}`}
  $('lflow').innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${P.length>1?`<path class="fa" d="${d}L${P[P.length-1][0]},100L${P[0][0]},100Z"/><path class="fl" d="${d}"/>`:''}<path class="fc" d="M${P[i][0]},${P[i][1]}V100"/></svg><i style="left:${P[i][0]}%;top:${P[i][1]}%"></i><b>${phase(q,i)}<em>Crate Energy</em></b><small>${bpmOf(q[i])}</small>`;
}
// çizgiye dokunup sürükleyerek de gezilir
{const f=$('lflow'),go=e=>{if(!flowN||top_().k!=='flow')return;const r=f.getBoundingClientRect(),n=Math.round(((e.clientX-r.left)/r.width*100-4)/92*(flowN-1));top_().i=Math.max(0,Math.min(flowN-1,n));drawPod()};
 f.addEventListener('pointerdown',e=>{try{f.setPointerCapture(e.pointerId)}catch{}go(e)});f.addEventListener('pointermove',e=>{if(e.buttons)go(e)})}
function flowSaved(id){mk=[];if(top_().k==='now')return;pod=[{k:'home',i:0},{k:'sets',i:0},{k:'flows',i:0},{k:'flow',id,i:0}];drawPod()}
// ---- sağdaki liste iPod'da açılanı gösterir: Fresh sets, tek bir DJ seti, bir set ya da tüm şarkılar
function freshOnly(on,id=''){const b=document.body;b.classList.toggle('vfresh',on);b.classList.toggle('vmix',on&&!!id);
  if(on){mixOpen=id;drawMixes();for(const l of $('mixes').children)l.classList.toggle('pickd',l.dataset.m===id)}}
function follow(){
  const {k,id}=top_();if(draft||k==='now'||k==='make'||k==='kur')return;
  if(phone()){ // telefonda yalnız Fresh sets izlenir: seçilen setin listesi iPod'un hemen altına gelir
    const f=k==='mix',was=document.body.classList.contains('vfresh');if(!f&&!was)return;
    if(!f)mixOpen='';freshOnly(f,f?id:'');if(!f)drawMixes();return}
  const f=k==='mixes'||k==='mix',s=(k==='set'||k==='flow')&&id||null,was=document.body.classList.contains('vfresh');
  if(was&&!f)mixOpen='';
  freshOnly(f,k==='mix'?id:'');plsOnly(k==='pls'||k==='plx',k==='plx'?id:'');if(was&&!f)drawMixes();
  if(curSet!==s||k==='songs'||k==='flow'&&!s){curSet=s;if(!s)filter='all';drawSets();render()}
  if(k!=='home'&&innerWidth>=680&&scrollY>0)scrollTo({top:0,behavior:calm?'auto':'smooth'});
}
$('sets').addEventListener('click',()=>{freshOnly(false);plsOnly(false)});$('newSet').addEventListener('click',()=>{freshOnly(false);plsOnly(false)});
$('freshAll').addEventListener('click',()=>{podHome();follow()});
// ---- set kurucu: tercihler (tür, enerji akışı, uzunluk, açılış) bu tarayıcıda kalır; öneri yalnız taslağı doldurur
const SHAPES={
  build:['Build',t=>t],
  peak:['Peak',t=>t<.65?t/.65:1-(t-.65)/.35*.7],
  waves:['Waves',t=>Math.max(0,Math.min(1,.25+t*.5+.3*Math.sin(t*4*Math.PI-Math.PI/2)))],
  steady:['Steady',()=>.5]};
const SIZES=[5,8,12,0];
let pref={f:'',e:'build',n:8,o:''};
try{const p=JSON.parse(store.get('enerji.pref')||'{}');if(p.f===''||SETS[p.f])pref.f=p.f;if(SHAPES[p.e])pref.e=p.e;if(SIZES.includes(p.n))pref.n=p.n}catch{}
const setPref=(k,v)=>{pref[k]=v;const {f,e,n}=pref;store.set('enerji.pref',JSON.stringify({f,e,n}))};
const fitN=k=>k?songs.filter(s=>setsOf(s).includes(k)).length:songs.length;
const forKeys=()=>['',...Object.keys(SETS).filter(fitN)];
const forName=k=>k?SETS[k]:'Anything';
// Camelot: aynı, komşu sayı ya da aynı sayının diğer harfi uyumlu
function keyClash(a,b){const p=s=>/^(\d+)([AB])/.exec(s.music_key||''),x=p(a),y=p(b);if(!x||!y)return .3;
  const d=Math.abs(x[1]-y[1]),n=Math.min(d,12-d);return x[2]===y[2]?(n>1?1:0):(n?1:0)}
// tonu uyan komşu, enerji çizgisinden biraz sapmaya değer; 6 BPM'den büyük sıçramaya değmez
const KW=3;
function buildSet(){
  let pool=songs.filter(s=>!pref.f||setsOf(s).includes(pref.f));const first=byId(pref.o);
  if(first&&!pool.includes(first))pool.push(first);
  const n=Math.min(pref.n||60,pool.length,60);if(!n)return[];
  const st=flowOf,v=pool.map(st).sort((a,b)=>a-b),lo=v[0],hi=v[v.length-1],mid=v[v.length>>1],f=SHAPES[pref.e][1];
  const want=i=>pref.e==='steady'?mid:lo+(hi-lo)*f(n>1?i/(n-1):0);
  const at_=(q,i)=>i>=0&&i<n?Math.abs(st(q[i])-want(i))*2:0;
  const join=(q,i)=>{if(i<1||i>=n)return 0;const a=q[i-1],b=q[i];const t=Math.abs(a.bpm-b.bpm);return keyClash(a,b)*KW+(a.bpm&&b.bpm?Math.max(0,t-3)*.12+Math.max(0,t-6)*.5:.2)};
  const cost=q=>{let c=0;for(let i=0;i<n;i++)c+=at_(q,i)+join(q,i);return c};
  let best=null,bc=1e9;
  // rastgele başlangıç + yer değiştirme: her basışta biraz farklı ama kurala uyan bir sıra
  for(let r=0;r<6;r++){
    const q=pool.slice();for(let i=q.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[q[i],q[j]]=[q[j],q[i]]}
    if(first){const i=q.indexOf(first);[q[0],q[i]]=[q[i],q[0]]}
    const s0=first?1:0;let c=cost(q);
    for(let k=0;k<1500;k++){const i=s0+(Math.random()*(n-s0)|0),j=s0+(Math.random()*(q.length-s0)|0);if(i===j||i>=n)continue;
      [q[i],q[j]]=[q[j],q[i]];const d=cost(q);if(d<=c)c=d;else [q[i],q[j]]=[q[j],q[i]]}
    if(c<bc){bc=c;best=q.slice(0,n)}}
  return best.map(s=>s.id);
}
// kaç şarkı uydu: istenenden azsa söyle, başka türden şarkıyla doldurma
const builtSay=n=>pref.f&&(!pref.n||n<pref.n)?`${nT(n)} for ${SETS[pref.f]}. That's all of them so far.`:`${nT(n)}, in order. Move anything you like.`;
const shapeSvg=k=>{let d='';for(let i=0;i<=24;i++)d+=(i?'L':'M')+(2+i*1.5).toFixed(1)+','+(15-SHAPES[k][1](i/24)*12).toFixed(1);return`<svg viewBox="0 0 40 18" aria-hidden="true"><path d="${d}"/></svg>`};
function drawKur(){
  const on=!!draft&&!draft.id;$('kur').hidden=!on;$('byF').hidden=!on;$('sHead').textContent=draft&&draft.id?'Edit set':'Build a set';if(!on)return;
  const chips=(k,L)=>L.map(([v,h])=>`<button type="button" class="chip${pref[k]===v?' on':''}" data-p="${k}" data-v="${v}" aria-pressed="${pref[k]===v}">${h}</button>`).join('');
  const put=(id,h)=>{if($(id)._h!==h){$(id)._h=h;$(id).innerHTML=h}};
  put('kFor',chips('f',forKeys().map(k=>[k,`${forName(k)} <b>${fitN(k)}</b>`])));
  put('kShape',chips('e',Object.keys(SHAPES).map(k=>[k,shapeSvg(k)+SHAPES[k][0]])));
  put('kLen',chips('n',SIZES.map(n=>[n,n||'All'])));
  put('kOpen','<option value="">Pick one for me</option>'+songs.map(s=>`<option value="${esc(s.id)}">${esc(sTitle(s))}</option>`).join(''));
  $('kOpen').value=byId(pref.o)?pref.o:'';
  $('kGo').textContent=draft.ids.length?'Build again':'Build it for me';
}
$('kur').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;const {p,v}=b.dataset;setPref(p,p==='n'?+v:v);drawKur();
  $('kur').querySelector(`[data-p="${p}"][data-v="${v}"]`).focus({preventScroll:true})});
$('kOpen').addEventListener('change',()=>{pref.o=$('kOpen').value});
$('kGo').addEventListener('click',()=>{if(!draft)return;const ids=buildSet();if(!ids.length){$('kSay').textContent='No tracks yet.';return}draft.ids=ids;drawBuilder();$('kSay').textContent=builtSay(ids.length)});
$('sBy').addEventListener('change',()=>{const v=$('sBy').value.trim().slice(0,30);store.set('enerji.name',v);$('who').value=v});
// iPod'da aynı tercihler: satıra basınca sıradaki seçeneğe geçer
const nextOf=(L,v)=>L[(L.indexOf(v)+1)%L.length];
MENUS.kur=()=>({t:'Build it for me',rows:[
  {t:'For',r:forName(pref.f),go(){setPref('f',nextOf(forKeys(),pref.f));drawPod()}},
  {t:'Energy',r:SHAPES[pref.e][0],go(){setPref('e',nextOf(Object.keys(SHAPES),pref.e));drawPod()}},
  {t:'Tracks',r:pref.n||'All',go(){setPref('n',nextOf(SIZES,pref.n));drawPod()}},
  {t:'Build',r:'→',go(){pref.o='';const ids=buildSet();if(!ids.length)return;mk=ids;podBack();top_().i=1;drawPod()}}]});
// ---- set kurarken öneriler: sıradaki şarkı, bozuk geçişler ve düzeltme; hepsi ölçülen key, BPM ve Crate Energy ile
let dir='',before=null;
const DIRS={up:['Up',.8],same:['Same',0],down:['Down',-.8]};
const dirNow=()=>dir||(pref.e==='steady'?'same':'up');
const guess=(a,b)=>/~/.test((a.music_key||'')+(b.music_key||''));
const dB=(a,b)=>a.bpm&&b.bpm?Math.round(b.bpm)-Math.round(a.bpm):null;
// öneri ancak gerçekten uyuyorsa çıkar: key çakışmaz, BPM en çok 6 oynar, enerji sıçramaz
const fits=(a,b)=>!rough(a,b).length;
// iki şarkı arasındaki geçişin bedeli: 0 kusursuz
const hop=(a,b,want=null)=>{const k=keyClash(a,b),t=dB(a,b),e=flowOf(b)-flowOf(a);
  return k*1.6+(t===null?.5:Math.max(0,Math.abs(t)-2)*.14)+(want===null?Math.max(0,Math.abs(e)-1)*.7:Math.abs(e-want)*.6)};
function whyFits(a,b){
  const t=dB(a,b),e=flowOf(b)-flowOf(a),known=a.music_key&&b.music_key,ok=known&&!keyClash(a,b),K=s=>s.music_key.replace('~','');
  return[!known?'Key not known':ok?(guess(a,b)?'Keys should match':K(a)===K(b)?'Same key':'Keys match'):(guess(a,b)?'Keys may clash':'Keys clash'),
    t===null?'':t?(t>0?'+':'−')+Math.abs(t)+' BPM':'Same BPM',Math.abs(e)<.35?'Same energy':e>0?'Energy up':'Energy down'].filter(Boolean).join(' · ')}
// Crate küçük: tam uyan yoksa en yakın iki şarkı, nedeniyle birlikte
function nextFor(ids,want,n){
  const last=byId(ids[ids.length-1]);if(!last)return[];
  const l=songs.filter(s=>!ids.includes(s.id)).map(s=>[hop(last,s,want),s]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),ok=l.filter(s=>fits(last,s));
  return ok.length?ok.slice(0,n):l.slice(0,Math.min(n,2))}
// geçişte sorun var mı: büyük BPM ya da enerji farkı, uyuşmayan key
function rough(a,b){const t=dB(a,b),e=flowOf(b)-flowOf(a),r=[];
  if(t!==null&&Math.abs(t)>6)r.push(Math.abs(t)+' BPM '+(t>0?'jump':'drop'));
  if(Math.abs(e)>1.5)r.push(e>0?'Energy jumps':'Energy drops');
  if(keyClash(a,b)===1)r.push(guess(a,b)?'Keys may clash':'Keys clash');return r}
// araya girince iki geçişi de belirgin yumuşatan şarkı
function bridge(ids,i){const a=byId(ids[i-1]),b=byId(ids[i]),now=hop(a,b);let best=now*.7,r=null;
  for(const s of songs)if(!ids.includes(s.id)){const c=Math.max(hop(a,s),hop(s,b));if(c<best&&rough(a,s).length+rough(s,b).length<=rough(a,b).length){best=c;r=s}}return r}
function gapRow(ids,i){if(!i)return'';const a=byId(ids[i-1]),b=byId(ids[i]),k=hrKey(a,b),r=rough(a,b),s=r.length&&ids.length<60&&bridge(ids,i),o=hrOpen===k;
  return`<div class="gap${r.length?' bad':''}"><button type="button" class="lk" data-ho="${esc(k)}" aria-expanded="${o}">${o?'Hide transition':'Transition'}</button>${r.length?`<span>${r.join(' · ')}</span>`:''}${s?`<button type="button" class="lk" data-br="${esc(s.id)}" data-at="${i}">Add ${esc(sTitle(s))} here</button>`:''}${o?hrPanel(a,b,!!s):''}</div>`}
const roughN=ids=>ids.reduce((n,id,i)=>n+(i?rough(byId(ids[i-1]),byId(id)).length:0),0);
// aynı şarkılar, daha yumuşak sıra; açılış şarkısı yerinde kalır
function smooth(ids){
  const n=ids.length,S=ids.map(byId),v=S.map(flowOf),lo=Math.min(...v),hi=Math.max(...v),f=SHAPES[pref.e][1],shape=!draft.id&&pref.e!=='steady';
  const cost=q=>{let c=0;for(let i=0;i<n;i++){if(i)c+=hop(q[i-1],q[i])+rough(q[i-1],q[i]).length*.5;if(shape)c+=Math.abs(flowOf(q[i])-(lo+(hi-lo)*f(i/(n-1))))*.35}return c};
  let best=S,bc=cost(S);
  for(let r=0;r<8;r++){const q=S.slice();if(r)for(let i=n-1;i>1;i--){const j=1+(Math.random()*i|0);[q[i],q[j]]=[q[j],q[i]]}let c=cost(q);
    for(let k=0;k<900;k++){const i=1+(Math.random()*(n-1)|0),j=1+(Math.random()*(n-1)|0);if(i===j)continue;const p=q.slice(),x=q.splice(i,1)[0];q.splice(j,0,x);const d=cost(q);if(d<=c)c=d;else q.splice(0,n,...p)}
    if(c<bc-1e-9){bc=c;best=q.slice()}}
  return best.map(s=>s.id)}
// Crate dışından: playlistlerde ve Fresh sets'te çalınan gerçek şarkılar, önceden ölçülmüş (disari.json, havuz.py)
let OUT=null,outWait=null;
const outLoad=()=>outWait||(outWait=fetch('disari.json').then(r=>r.ok?r.json():[]).then(a=>{OUT=a.map(([artist,title,bpm,music_key,e,sp,from])=>({artist,title,bpm,music_key,energy:e/100,sp,from}));if(draft)hrOpen?drawBuilder():drawOneri()}).catch(()=>{outWait=null}));
function outFor(last,want,n){
  const r=[],who=new Set(),way=s=>{const e=flowOf(s)-flowOf(last);return want>0?e>-.35:want<0?e<.35:Math.abs(e)<1};
  for(const [,s] of OUT.filter(s=>fits(last,s)&&way(s)&&!songs.some(x=>x.title&&sameSong(x.title,s.title))).map(s=>[hop(last,s,want),s]).sort((a,b)=>a[0]-b[0])){const k=s.artist.split(',')[0];if(who.has(k))continue;who.add(k);r.push(s);if(r.length===n)break}
  return r}
const outUrl=s=>s.sp?'https://open.spotify.com/track/'+s.sp:'https://open.spotify.com/search/'+encodeURIComponent(s.artist+' '+s.title);
function drawOut(last){
  if(!OUT){outLoad();$('disari').hidden=true;return}
  const l=last?outFor(last,DIRS[dirNow()][1],3):[];$('disari').hidden=!l.length;
  $('dList').innerHTML=l.map(s=>`<li><span class="sn">${esc(s.title)}<small>${esc(s.artist)} · ${esc(s.from)}</small><small>${esc(whyFits(last,s))}</small></span><a class="ghost sm" href="${esc(outUrl(s))}" target="_blank" rel="noopener" aria-label="Listen to ${esc(s.title)} on Spotify">Listen</a></li>`).join('');
}
function drawOneri(){
  const ids=draft.ids,on=ids.length>0,list=on&&ids.length<60?nextFor(ids,DIRS[dirNow()][1],3):[];
  if(before&&before.now!==ids.join())before=null;
  $('oneri').hidden=!on;$('oCrate').hidden=!list.length;const bad=roughN(ids);$('smo').hidden=ids.length<3||!bad&&!before;
  $('smoGo').textContent=before?'Undo':'Smooth it out';if(!before)$('smoSay').textContent=bad===1?'1 rough spot.':bad+' rough spots.';
  if(!on)return;
  $('oDir').innerHTML=Object.entries(DIRS).map(([k,d])=>`<button type="button" class="chip${dirNow()===k?' on':''}" data-dir="${k}" aria-pressed="${dirNow()===k}">${d[0]}</button>`).join('');
  const last=byId(ids[ids.length-1]);$('oneriL').textContent='Goes well after '+sTitle(last);
  $('oCrateL').textContent=list[0]&&!fits(last,list[0])?'On Crate, closest':'On Crate';
  $('oList').innerHTML=list.map(s=>`<li><span class="sn">${esc(sTitle(s))}<small>${esc(whyFits(last,s))}</small></span><button class="pb" type="button" data-add="${esc(s.id)}" aria-label="Add ${esc(sTitle(s))} to set">+</button></li>`).join('');
  drawOut(last);hrCheck();
}
$('builder').addEventListener('click',e=>{
  const t=e.target.closest('[data-dir],[data-br],#smoGo');if(!t||!draft)return;
  if(t.dataset.dir){dir=t.dataset.dir;drawOneri();$('oDir').querySelector(`[data-dir="${dir}"]`).focus({preventScroll:true});return}
  if(t.dataset.br){if(draft.ids.length<60&&!draft.ids.includes(t.dataset.br))draft.ids.splice(+t.dataset.at,0,t.dataset.br);drawBuilder();return}
  if(before){draft.ids=before.ids;before=null;drawBuilder();return}
  const old=draft.ids,n=roughN(old),q=smooth(old),m=roughN(q);
  if(m>=n){$('smoSay').textContent='No smoother order with these tracks.';return}
  draft.ids=q;before={ids:old,now:q.join()};$('smoSay').textContent=m?`${n} rough spots down to ${m}.`:'No rough spots left.';drawBuilder();
});
// ---- iki şarkı arasındaki geçiş: nasıl yapılır, nasıl duyulur, arada hangi şarkı köprü olur
let hrOpen='',hrBusy='',hrPlay='',hrErr='',hrWhy='',hrRun=0;const hrBuf={},hrMix={};
const hrKey=(a,b)=>a.id+'|'+b.id,hrA=new Audio();hrA.preload='auto';
const hrLast=s=>`<b>${esc(sTitle(s))}</b>`;
// tonlar çakışıyorsa ikinci şarkıyı en az kaç yarım ton kaydırmak uydurur (DJ aletindeki Key Shift); yarım ton Camelot'ta 7 adımdır
function hrShift(a,b){const m=/^(\d+)([AB])/.exec(b.music_key||'');if(!m||keyClash(a,b)!==1)return 0;
  return[1,-1,2,-2].find(s=>!keyClash(a,{music_key:((+m[1]-1+7*s+24)%12+1)+m[2]}))||0}
// uzun: karışır; ride: karışırken hız kayar; kısa: ton uydurulamaz, az üst üste gelsin; kesme: hızlar çok uzak
const hrKind=(a,b)=>{const t=Math.abs(dB(a,b)||0);return t>12?'cut':t>6?'ride':keyClash(a,b)===1&&!hrShift(a,b)?'short':'long'};
function hrSteps(a,b){
  const k=hrKind(a,b),t=dB(a,b),A=hrLast(a),B=hrLast(b),s=k==='cut'?0:hrShift(a,b),may=guess(a,b)?'may clash':'clash',set=t?`Set ${B} to ${Math.round(a.bpm)} BPM and bring it in`:`Bring in ${B}`;
  const r=k==='cut'?[`${Math.abs(t)} BPM apart is too far to blend. Cut instead.`,`Put an echo on the last beat of ${A}.`,`Start ${B} at its own speed on the next beat.`]
    :k==='short'?[`The keys ${may}, so keep the melodies apart.`,`${set} where it is mostly drums. Overlap for 16 beats, no more.`,`Swap the bass halfway and take ${A} out quickly.`]
    :[`${set} with its bass turned down.`,k==='ride'?`While both play, move the tempo ${t>0?'up':'down'} to ${Math.round(b.bpm)} BPM. Swap the bass halfway.`:'Let them run together for 16 to 32 beats and swap the bass on one beat, halfway.',`Fade out ${A}.`];
  if(s)r.unshift(`The keys ${may}. Set Key Shift to ${s>0?'+':'−'}${Math.abs(s)} on ${B}.`);
  if(k!=='cut'&&(!a.music_key||!b.music_key))r.push('One key is unknown, so check the melodies by ear.');
  return r}
// Crate'te köprü yoksa dışarıdaki ölçülmüş şarkılardan: iki yana da uyan
function hrBridge(a,b){
  if(!OUT){outLoad();return null}if(!rough(a,b).length)return null;
  const now=hop(a,b);let best=now*.75,r=null;for(const s of OUT){if(songs.some(x=>x.title&&sameSong(x.title,s.title)))continue;const c=Math.max(hop(a,s),hop(s,b)),n=Math.max(rough(a,s).length,rough(s,b).length);if(c<best&&n<rough(a,b).length){best=c;r=s}}return r}
function hrPanel(a,b,has){
  const k=hrKey(a,b),s=!has&&hrBridge(a,b),on=hrPlay===k,busy=hrBusy===k;
  return`<div class="hr"><canvas class="hrc" data-k="${esc(k)}" role="img" aria-label="Sound of both tracks across the transition"></canvas>
  <div class="hrb"><button type="button" class="ghost go" data-hp="${esc(k)}"${busy?' disabled':''}>${on?'Stop':busy?'Mixing…':'Play the transition'}</button><p role="status">${hrErr===k?hrWhy:hrMix[k]&&hrMix[k].weak?'The beat is hard to follow in these previews. Try this pair with the full tracks.':''}</p></div>
  <ol>${hrSteps(a,b).map(x=>`<li>${x}</li>`).join('')}</ol>${s?`<p class="hrx">In between, try <a href="${esc(outUrl(s))}" target="_blank" rel="noopener">${esc(s.title)}</a> by ${esc(s.artist)}.</p>`:''}
  <p class="hrn">Mixed from 30 second previews, so the part you hear may differ from the part you play.</p></div>`}
// ---- ses
async function hrLoad(s){
  if(hrBuf[s.id])return hrBuf[s.id];
  const {looks}=await lookFor(s);let u='';for(const[t,x]of looks)if(t&&(u=await preview(t,x,/spotify/.test(s.url)?covers[s.url]:'',0)))break;
  if(!u)throw new Error('yok');
  const d=await new OfflineAudioContext(2,1,44100).decodeAudioData(await(await fetch(u,{signal:AbortSignal.timeout(20000)})).arrayBuffer());
  if(d.duration<20)throw new Error('kısa');
  return hrBuf[s.id]=[d.getChannelData(0),d.getChannelData(d.numberOfChannels>1?1:0)]}
const hrWav=(o,sr)=>{const n=o[0].length,b=new ArrayBuffer(44+n*4),v=new DataView(b),w=(p,s)=>[...s].forEach((c,i)=>v.setUint8(p+i,c.charCodeAt(0)));
  w(0,'RIFF');v.setUint32(4,36+n*4,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*4,true);
  const p=new Int16Array(b,44);for(let i=0;i<n;i++){p[2*i]=o[0][i]*32767;p[2*i+1]=o[1][i]*32767}return new Blob([b],{type:'audio/wav'})};
async function hrMake(a,b){
  const k=hrKey(a,b),semi=hrShift(a,b),kind=hrKind(a,b);if(hrMix[k]&&hrMix[k].kind===kind&&hrMix[k].semi===semi)return hrMix[k];
  const [x,y]=await Promise.all([hrLoad(a),hrLoad(b)]);
  const r=await new Promise((ok,no)=>{const w=new Worker('harman-ses.js?v=beb5f59b'),t=setTimeout(()=>{w.terminate();no(new Error('slow'))},40000),end=f=>e=>{clearTimeout(t);w.terminate();f(e.data||e)};w.onmessage=end(ok);w.onerror=end(no);w.postMessage({a:x,b:y,sr:44100,kind,na:+a.bpm||0,nb:+b.bpm||0,semi:kind==='cut'?0:semi})});
  return hrMix[k]={kind,semi,weak:r.weak,ea:r.ea,eb:r.eb,url:URL.createObjectURL(hrWav(r.out,44100))}}
function hrStop(){hrRun++;hrA.pause();hrPlay=hrBusy=''}
async function hrGo(k){
  const [a,b]=k.split('|').map(byId);if(!a||!b)return;
  if(hrPlay===k){hrStop();drawBuilder();return}
  hrStop();if(cur)stop();const run=hrRun;hrErr='';
  // iPhone sesi yalnız dokunuşun içinde açar: önce sessiz bir kayıt başlatılır, hazır olunca aynı oynatıcı kullanılır
  if(!hrMix[k]){hrA.src=URL.createObjectURL(hrWav([new Float32Array(400),new Float32Array(400)],44100));hrA.play().catch(()=>{});hrBusy=k;hrDraw()}
  try{const m=await hrMake(a,b);if(run!==hrRun)return;hrBusy='';hrA.src=m.url;hrPlay=k;hrDraw();await hrA.play()}
  catch(e){if(run!==hrRun)return;hrBusy='';if(hrPlay===k)hrPlay='';else{hrErr=k;hrWhy=/yok|kısa/.test(e.message)?'No preview found for one of these tracks.':'That did not work. Try again.'}hrDraw()}}
hrA.addEventListener('ended',()=>{if(hrPlay){hrPlay='';hrDraw()}});
// sıra değişti ya da kurucu kapandıysa görünmeyen bir geçiş çalmaya devam etmesin
function hrCheck(){const has=k=>draft&&draft.ids.some((id,i)=>i&&draft.ids[i-1]+'|'+id===k);if((hrPlay||hrBusy)&&!has(hrPlay||hrBusy))hrStop();if(hrOpen&&!has(hrOpen))hrOpen='';hrPaint()}
function hrDraw(){if(!draft)return;const f=document.activeElement?.dataset.hp;drawBuilder();if(f)$('sPicked').querySelector('[data-hp]')?.focus({preventScroll:true})}
// iki şarkının sesi defter çizgileriyle: üstte çıkan, altta giren
function hrPaint(){
  const c=$('sPicked').querySelector('.hrc');if(!c||!c.clientWidth)return;const w=c.clientWidth,h=96,d=Math.max(2,Math.ceil(devicePixelRatio||1)),m=hrMix[c.dataset.k],g=c.getContext('2d'),at=hrPlay===c.dataset.k?hrA.currentTime/(hrA.duration||1e9):-1;
  if(c.width!==w*d){c.width=w*d;c.height=h*d}g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
  for(let r=0;r<24;r++){const y=r*4+2,up=r<12,e=m&&(up?m.ea:m.eb),dist=Math.abs(y-(up?24:72))/23;
    g.fillStyle='#c4c4c8';g.fillRect(0,y-.25,w,.5);if(!e)continue;g.fillStyle='#141415';
    for(let x=0;x<w;x+=3){const v=Math.min(1,e[Math.floor(x/w*e.length)]*1.5),t=Math.max(0,Math.min(1,(v-dist)*3+.15));if(v>.02&&t>0)g.fillRect(x,y-t*1.55,3,t*3.1)}}
  if(at>=0){g.fillStyle='#fff';g.fillRect(at*w-3,0,6,h);g.fillStyle='#000';g.fillRect(at*w-1,0,2,h);requestAnimationFrame(hrPaint)}}
new ResizeObserver(()=>hrPaint()).observe($('sPicked'));
$('sPicked').addEventListener('click',e=>{const o=e.target.closest('[data-ho]'),p=e.target.closest('[data-hp]');
  if(p)hrGo(p.dataset.hp);
  else if(o){const k=o.dataset.ho;hrStop();hrErr='';hrOpen=hrOpen===k?'':k;drawBuilder();[...$('sPicked').querySelectorAll('[data-ho]')].find(x=>x.dataset.ho===k)?.focus({preventScroll:true})}});
// ---- seti rekordbox'a aktarma: Spotify üzerinden (şarkı linkleri) ya da kişinin kendi dosyalarıyla (rekordbox xml).
// rekordbox arşivi yalnız bu tarayıcıda okunur, hiçbir yere gönderilmez.
let rkOpen='',rkLib=null,rkSay='',rkErr='';
function rkSetNow(){
  const [k,id]=[rkOpen.slice(0,rkOpen.indexOf(':')),rkOpen.slice(rkOpen.indexOf(':')+1)];
  if(k==='pl'){const p=PLAYLISTS.find(x=>x.id===id);return p&&{k,name:p.name,t:p.t.map(plSong)}}
  const d=djsets.find(x=>x.id===id);return d&&{k,name:d.name,t:d.song_ids.map(byId).filter(Boolean).map(s=>({title:sTitle(s),artist:'',bpm:s.bpm,url:s.url}))}}
const rkSp=t=>(/^https:\/\/open\.spotify\.com\/(?:intl-\w+\/)?track\/(\w{22})/.exec(t.url)||[])[1];
const rkBpm=(a,b)=>!a||!b||[1,2,.5].some(k=>Math.abs(b*k-a)<=1.5);
// set şarkısının arşivdeki dosyası: ad uyar, BPM tutar; sanatçı biliniyorsa o da tutar. Birden çoksa adı en yakın olan
function rkFind(s){
  const w=words(s.title),who=words(s.artist||'').split(' ').filter(x=>x.length>2);let best=null,bd=1e9;
  for(const x of rkLib){if(!rkBpm(s.bpm,x.bpm)||!sameSong(s.title,x.title)&&!sameSong(s.title,x.artist+' - '+x.title))continue;
    if(who.length&&x.artist){const a=' '+words(x.artist+' '+x.title)+' ';if(!who.some(v=>a.includes(' '+v+' ')))continue}
    const d=Math.abs(words(x.title).length-w.length)+(s.title.toLowerCase()===x.title.toLowerCase()?-1:0);if(d<bd){bd=d;best=x}}
  return best}
function rkRead(txt){
  const d=new DOMParser().parseFromString(txt,'text/xml');if(d.querySelector('parsererror')||!d.querySelector('DJ_PLAYLISTS'))return null;
  return[...d.querySelectorAll('COLLECTION > TRACK')].filter(e=>/^file:/.test(e.getAttribute('Location')||'')).map(e=>({e,title:e.getAttribute('Name')||'',artist:e.getAttribute('Artist')||'',bpm:+e.getAttribute('AverageBpm')||0}))}
// şarkı satırı olduğu gibi taşınır: ızgara ve cue noktaları kaybolmaz
function rkXml(name,found){
  const d=document.implementation.createDocument(null,'DJ_PLAYLISTS'),R=d.documentElement,el=(p,n,a)=>{const e=d.createElement(n);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e};
  R.setAttribute('Version','1.0.0');el(R,'PRODUCT',{Name:'Crate',Version:'1.0',Company:'Crate'});
  const u=[...new Set(found)],C=el(R,'COLLECTION',{Entries:u.length});for(const x of u)C.append(d.importNode(x.e,true));
  const n=el(el(el(R,'PLAYLISTS',{}),'NODE',{Type:0,Name:'ROOT',Count:1}),'NODE',{Name:name,Type:1,KeyType:0,Entries:found.length});
  for(const x of found)el(n,'TRACK',{Key:x.e.getAttribute('TrackID')});
  return'<?xml version="1.0" encoding="UTF-8"?>\n'+new XMLSerializer().serializeToString(d)}
function rkPanel(s){
  const sp=s.t.filter(rkSp).length,F=rkLib&&s.t.map(rkFind),n=F?F.filter(Boolean).length:0;
  return`<h2>To rekordbox</h2><p class="rkp">Do this on your computer.</p>
  <h3>With Spotify</h3><p class="rkp">You need Spotify Premium. No files to download.</p>
  <ol><li>Copy the tracks. <button type="button" class="ghost go" data-rc="sp"${sp?'':' disabled'}>Copy ${nT(sp)}</button>${sp<s.t.length?` ${s.t.length-sp} not on Spotify.`:''}</li><li>In the Spotify app, open a new playlist and paste.</li><li>In rekordbox, open Spotify. Your playlist is there.</li></ol>
  <h3>With your own files</h3><p class="rkp">Your cues and beat grids stay as they are. Your library never leaves this computer.</p>
  <ol><li>In rekordbox, choose File, then Export Collection in xml format.</li><li>Pick that file here. <label class="ghost" id="rkL">Choose file<input type="file" id="rkF" accept=".xml,text/xml" class="vh"></label></li>
  ${F?`</ol><p class="rkr" role="status">${n} of ${nT(s.t.length)} found in your library.</p><ul class="rkm">${s.t.map((t,i)=>`<li${F[i]?'':' class="no"'}><b>${esc(t.title)}</b> ${F[i]?esc((F[i].artist?F[i].artist+' – ':'')+F[i].title):'Not in your library'}</li>`).join('')}</ul><ol start="3"><li>${n?`Save the set. <button type="button" class="ghost go" data-rc="xml">Download set</button>`:'Add the tracks to rekordbox, then export again.'}</li>`:''}${F&&!n?'':`<li>In rekordbox, open Preferences, Advanced, Database and pick the downloaded file under rekordbox xml.</li><li>In the tree on the left, open rekordbox xml, right-click the set and import the playlist.</li>`}</ol>
  <p class="rkr" id="rkSay" role="status">${esc(rkErr||rkSay)}</p>`}
function rkDraw(){
  const s=rkOpen&&rkSetNow(),a=$('rkSet'),b=$('rkPl'),onS=!!s&&s.k==='set'&&!draft&&rkOpen==='set:'+curSet,onP=!!s&&s.k==='pl'&&!!b&&rkOpen==='pl:'+plOpen;
  a.hidden=!onS;const put=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}};put(a,onS?rkPanel(s):'');if(b)put(b,onP?rkPanel(s):'');
  $('setHead').querySelector('[data-rk]')?.setAttribute('aria-expanded',onS)}
const rkKey=e=>e.target.closest('#setHead')?'set:'+curSet:'pl:'+plOpen;
document.addEventListener('click',async e=>{
  const o=e.target.closest('[data-rk]'),c=e.target.closest('[data-rc]');
  if(o){const k=rkKey(e);rkOpen=rkOpen===k?'':k;rkSay=rkErr='';rkDraw();if(o.isConnected)o.setAttribute('aria-expanded',!!rkOpen);return}
  if(!c)return;const s=rkSetNow();if(!s)return;
  if(c.dataset.rc==='sp'){const l=s.t.map(rkSp).filter(Boolean).map(i=>'https://open.spotify.com/track/'+i);
    try{await navigator.clipboard.writeText(l.join('\n'));c.textContent='Copied'}catch{c.textContent='Couldn\'t copy'}setTimeout(()=>{if(c.isConnected)c.textContent='Copy '+nT(l.length)},2500);return}
  const f=s.t.map(rkFind).filter(Boolean),u=URL.createObjectURL(new Blob([rkXml(s.name,f)],{type:'text/xml'})),a=document.createElement('a');
  a.href=u;a.download='crate-'+(words(s.name).replace(/ /g,'-')||'set')+'.xml';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)});
document.addEventListener('change',async e=>{if(e.target.id!=='rkF')return;const f=e.target.files[0];if(!f)return;rkErr='';
  let l=null;try{l=rkRead(await f.text())}catch{}
  if(!l)rkErr='That file is not a rekordbox xml export.';else if(!l.length)rkErr='No tracks with files in that export.';else rkLib=l;rkDraw()});
// ---- haftanın teması
let theme='';
function drawTheme(){$('themeT').textContent=theme;$('themeForm').hidden=!isAdmin;if(isAdmin&&document.activeElement!==$('themeIn'))$('themeIn').value=theme}
async function loadTheme(){try{theme=String(await rpc('enerji_theme',{})||'').slice(0,40)}catch{}drawTheme()}
$('themeForm').addEventListener('submit',async e=>{e.preventDefault();const t=$('themeIn').value.trim().slice(0,40);
  try{await rpc('enerji_set_theme',{p_admin:admin,p_theme:t});theme=t;$('themeMsg').textContent=t?'Saved.':'Removed.';drawTheme()}catch{$('themeMsg').textContent='Couldn\'t save.'}});

// ---- aynı şarkı başka platformdan geldiyse haber ver (eklemeyi engellemez)
const plain=t=>String(t||'').toLocaleLowerCase('tr').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i')
  .replace(/[([][^)\]]*[)\]]/g,m=>/remix|edit|bootleg|rework|vip/.test(m)?' '+m+' ':' ')
  .replace(/\b(official|video|audio|visualizer|lyrics?|music|hd|4k|remaster(ed)?|extended|original|radio|mix|feat|ft)\b/g,' ');
const words=t=>plain(t).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const parts=t=>plain(t).split(/\s[-–—|]\s/).map(words).filter(Boolean);
const isRmx=t=>/remix|edit|bootleg|rework|\bvip\b/.test(plain(t));
function sameSong(a,b){
  const x=words(a),y=words(b);if(!x||!y||isRmx(a)!==isRmx(b))return false;if(x===y)return true;
  const [s,l]=x.length<y.length?[x,y]:[y,x];
  return s.includes(' ')?(' '+l+' ').includes(' '+s+' '):(l===y?parts(b):parts(a)).includes(s);
}
function dupCheck(t){const d=t&&songs.find(s=>s.title&&sameSong(s.title,t));$('dup').hidden=!d;if(d)$('dup').textContent='This might already be in the crate: '+d.title+' ('+platform(d.url)+', added by '+(d.name||'Someone')+'). If it is a different version, go ahead.'}
$('url').addEventListener('input',()=>{$('dup').hidden=true;if($('url').value)$('thx').hidden=true});
// ---- BPM ve key: eksikse siteyi açan ilk tarayıcı bulur (önce kendi şarkıları)
// BPM, iTunes'un 30 saniyelik ön izlemesinden ölçülür. Key, ölçüm ile ReccoBeats aynıysa kesin, değilse tahmin (~) olarak yazılır.
const KEYS=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const camelot=(k,major)=>((major?7*k+7:7*k+4)%12+1)+(major?'B':'A');
const KEYNAME={};for(let k=0;k<12;k++){KEYNAME[camelot(k,1)]=KEYS[k];KEYNAME[camelot(k,0)]=KEYS[k]+'m'}
// Sonu ~ olan key tahmindir (yalnız ölçümden, ikinci kaynak yok); başına ~ konur
const keyText=c=>{const k=String(c||'').replace('~','');return KEYNAME[k]?(k===c?'':'~')+KEYNAME[k]+' / '+k:''};
let finding='';
const sound=s=>(s.bpm?`<span class="tag bk">${Math.round(s.bpm)} BPM</span>`:finding===s.id?'<span class="tag">finding BPM…</span>':'')+(keyText(s.music_key)?`<span class="tag bk" title="${/~/.test(s.music_key)?'Estimated key, check by ear':'Key, with its Camelot code for mixing'}">${keyText(s.music_key)}</span>`:'');
const getJ=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw new Error('http '+r.status);return r.json()};
// "Horn - Extended Vocal Mix" (Spotify) ile "Horn (Extended Vocal Mix)" (Apple) aynı sayılır
const songKey=t=>words(String(t||'').replace(/\s[-–]\s*(feat|ft|with)\b.*$/i,'').replace(/\s[-–]\s([^-–]*\b(mix|version)\b[^-–]*)$/i,' ($1)'));
const fullKey=t=>words(String(t||'').replace(/[()[\]]/g,' '));
const odd=t=>(plain(String(t||'').replace(/[()[\]]/g,' ')).match(/\b(live|slowed|sped|nightcore|acoustic|cover|mashup|instrumental|karaoke|8d|reverb)\b/g)||[]).sort().join();
const thumb=async u=>{const b=await(await fetch(u,{signal:AbortSignal.timeout(12000)})).blob(),i=await createImageBitmap(b,{resizeWidth:12,resizeHeight:12,resizeQuality:'high'}),c=document.createElement('canvas');c.width=c.height=12;const g=c.getContext('2d');g.drawImage(i,0,0);return g.getImageData(0,0,12,12).data.filter((_,k)=>k%4<3)};
const gap=(a,b)=>Math.sqrt(a.reduce((s,v,i)=>s+(v-b[i])**2,0)/a.length);
const oneArtist=(want,has)=>{const w=songKey(want),h=' '+songKey(has)+' ';return!!w&&h.includes(' '+w+' ')};
// Küçük sunucu yardımcısı: Spotify'dan sanatçı adı, iPhone'da da iTunes araması
const helper=async q=>{const r=await fetch(SB_URL+'/functions/v1/enerji-sanatci?'+q,{headers:{apikey:SB_KEY},signal:AbortSignal.timeout(15000)});if(!r.ok)throw new Error('http '+r.status);return r.json()};
// Apple, iPhone'daki aramayı uygulamaya yönlendirip bozar; o zaman sunucu arar
const itunes=async t=>{const q=encodeURIComponent(t);try{return(await getJ('https://itunes.apple.com/search?media=music&entity=song&limit=100&term='+q)).results}catch{return(await helper('q='+q)).results}};
async function preview(title,artists,cover,ms){
  title=title.replace(/\s[-–]\s*radio (edit|mix|version)\s*$|\s*[([]radio (edit|mix|version)[)\]]/i,''); // "Radio Edit" remix değildir
  const q=(artists[0]?artists[0]+' ':'')+title.replace(/\s-\s(extended|original|radio)\b.*$/i,'').replace(/\s[-–]\s*(feat|ft|with)\b.*$/i,'').replace(/[([](feat|ft|official|extended|original|with)[^)\]]*[)\]]/gi,'');
  const same=x=>x.previewUrl&&songKey(x.trackName)===songKey(title)&&isRmx(x.trackName)===isRmx(title)&&odd(x.trackName)===odd(title),his=x=>artists.some(a=>oneArtist(a,x.artistName));
  const all=await itunes(q.trim().slice(0,200)),r=all.filter(same),mine=r.filter(his),exact=l=>l.find(x=>same(x)&&his(x)&&fullKey(x.trackName)===fullKey(title));
  let hit=exact(mine);
  // Aramada bazen albümün yalnız başka bir sürümü çıkar: doğru sürüm için albümün içine bak
  if(!hit&&mine[0]&&mine[0].collectionId)try{hit=exact((await getJ('https://itunes.apple.com/lookup?entity=song&id='+mine[0].collectionId)).results)}catch{}
  // Adı iki yerde farklı yazılan şarkı ("Shook Pt. 3" / "Shook Ones, Pt. III"): sanatçı, süre ve ilk kelime aynıysa odur
  const first=t=>songKey(t).split(' ')[0];
  hit=hit||mine[0]||(ms?all.find(x=>x.previewUrl&&his(x)&&Math.abs(x.trackTimeMillis-ms)<1500&&first(x.trackName)===first(title)):null);if(hit)return hit.previewUrl;
  if(!cover||artists.length)return'';
  // Sanatçı bilinmiyorsa kapak resmi aynı olmalı
  const c=await thumb(cover);let best=25,url='';
  for(const x of await Promise.all(r.slice(0,30).map(async x=>{try{return[gap(c,await thumb(x.artworkUrl100)),x.previewUrl]}catch{return[99,'']}})))if(x[0]<best)[best,url]=x;
  return url;
}
async function measure(url){
  const b=await(await fetch(url,{signal:AbortSignal.timeout(20000)})).arrayBuffer(),a=await new OfflineAudioContext(1,1,22050).decodeAudioData(b),x=new Float32Array(a.length);
  for(let c=0;c<a.numberOfChannels;c++){const d=a.getChannelData(c);for(let i=0;i<d.length;i++)x[i]+=d[i]/a.numberOfChannels}
  if(a.duration<20)return null;
  return new Promise((ok,no)=>{const w=new Worker('olcum.js?v=d0aa3b3e'),t=setTimeout(()=>{w.terminate();no(new Error('slow'))},30000);
    w.onmessage=e=>{clearTimeout(t);w.terminate();ok(e.data)};w.onerror=e=>{clearTimeout(t);w.terminate();no(e)};w.postMessage(x,[x.buffer])});
}
// şarkının adı ve sanatçısı: ön izlemeyi aramak için
async function lookFor(s){
  const title=s.title||'';let ref=null,looks=[],unsure=false,ms=0;
  const id=(/^https:\/\/open\.spotify\.com\/(?:intl-\w+\/)?track\/(\w{22})/.exec(s.url)||[])[1];
  if(id){
    try{const f=(await getJ('https://api.reccobeats.com/v1/audio-features?ids='+id)).content[0];if(f){ref=f;const t=(await getJ('https://api.reccobeats.com/v1/track?ids='+id)).content[0];looks=[[title,t?t.artists.map(a=>a.name):[]]]}}catch{}
    // ReccoBeats yeni şarkıları bilmez; sanatçıyı o zaman Spotify'dan al
    if(!looks.length||!looks[0][1].length){let a=[];try{const h=await helper('id='+id);a=h.artists;ms=h.ms||0}catch{unsure=true}looks=[[title,a]]}
  }else if(oembed(s.url)){
    const by=/^(.+) by (.+)$/.exec(title),p=title.split(/\s[-–—]\s/).map(x=>x.trim()).filter(Boolean);
    if(platform(s.url)==='SoundCloud'&&by){const q=by[1].split(/\s[-–—]\s/);looks=q.length>1?[[q.slice(1).join(' - '),[q[0]]]]:[[by[1],[by[2]]]]}
    else if(p.length>1){looks=[[p.slice(1).join(' - '),[p[0]]]];if(p.length>2)looks.push([p.slice(2).join(' - '),[p[1]]])}
  }
  return{ref,looks,unsure,ms,id};
}
async function analyseTrack(s){
  heard=null;const title=s.title||'';let ref,looks,unsure,ms,id;({ref,looks,unsure,ms,id}=await lookFor(s));
  if(!title&&!ref)return null;
  let m=null;for(const[t,a]of looks){if(!t)continue;const u=await preview(t,a,id?covers[s.url]:'',ms);if(u){m=await measure(u);break}}
  heard={g:m&&m.g,ref};
  const near=(a,b)=>Math.abs(a/b-1)<.012;
  if(!m&&!ref&&unsure)throw new Error('artist');
  if(!m)return ref&&ref.tempo>=90&&ref.tempo<=160?{bpm:ref.tempo,key:''}:null;
  if(m.t.conf<1.2)return null;
  if(ref&&![1,2,.5].some(k=>near(m.t.bpm,ref.tempo*k)))return null;
  let key='';
  if(ref&&ref.key>=0){const n=Object.values(m.k).filter(p=>p[0][0]===ref.key&&p[0][1]===ref.mode).length;if(n>=2)key=camelot(ref.key,ref.mode)}
  if(!key){ // doğrulayan yoksa: 9 ölçümün en az 6'sı aynıysa tahmin olarak yaz
    const v={};for(const p of Object.values(m.k))for(const q of p){const c=camelot(q[0],q[1]);v[c]=(v[c]||0)+1}
    const[c,n]=Object.entries(v).sort((a,b)=>b[1]-a[1])[0];if(n>=6)key=c+'~'
    // olmadıysa ön izlemenin iki yarısına ayrı bak: bir yarıda üç yöntem de açık farkla aynı key'i buluyorsa o
    else{let best=.08;for(const i of[1,2]){const q=Object.values(m.k).map(p=>p[i]),d=q.reduce((t,z)=>t+z[2],0)/q.length;
      if(d>=best&&q.every(z=>z[0]===q[0][0]&&z[1]===q[0][1])){best=d;key=camelot(q[0][0],q[0][1])+'~'}}}}
  return{bpm:m.t.bpm,key};
}
// enerji 0-1: ses yüksekliği, vuruş yoğunluğu ve BPM; ReccoBeats şarkıyı biliyorsa onunla ortalaması.
// Katsayılar 42 şarkının tarayıcıda açılan ön izlemesinden (test: tolc.js), ReccoBeats enerjisine göre ayarlandı (2026-12-24).
const energyOf=(g,bpm,ref)=>{const p=g&&bpm?Math.max(0,Math.min(1,-1.20244+.0131*g[0]+1.40844*g[1]+.01329*bpm)):null,r=ref&&ref.energy>=0?ref.energy:null;return p===null?r:r===null?p:(p+r)/2};
let heard=null;
const lacks=s=>s.bpm==null||('energy' in s&&s.energy==null);
// BPM'i olup key'i boş kalan şarkı: aynı tarayıcı haftada bir yeniden dener (ReccoBeats yeni şarkıları sonradan öğreniyor)
let keyLook={};try{keyLook=JSON.parse(store.get('enerji.key')||'{}')||{}}catch{}
const WEEK=6048e5,keyDue=s=>s.bpm!=null&&!s.music_key&&Date.now()-(keyLook[s.id]||0)>WEEK;
const keyLooked=(id,ok)=>{keyLook[id]=Date.now()-(ok?0:WEEK-864e5);store.set('enerji.key',JSON.stringify(keyLook))}; // hata olursa ertesi gün
let analysing=false;
// Açık kalmış eski sekme: geri dönülünce yeni sürüm varsa ve kimse bir şey yazmıyor/dinlemiyorsa yenile
const myApp=(document.querySelector('script[src*="app.js"]')||{}).src||'';let lookedAt=Date.now();
document.addEventListener('visibilitychange',async()=>{
  if(document.hidden)return;analyse();
  if(Date.now()-lookedAt<600000)return;lookedAt=Date.now();
  try{const v=(/app\.js\?v=\w+/.exec(await(await fetch('./',{cache:'no-store'})).text())||[])[0];
    if(v&&myApp&&!myApp.endsWith(v)&&!cur&&!draft&&!$('url').value.trim())location.reload()}catch{}
});
async function analyse(){
  if(analysing||document.hidden)return;analysing=true;
  let tries={};try{tries=JSON.parse(store.get('enerji.bpm2')||'{}')||{}}catch{}
  const seen=new Set();
  try{for(;;){
    const s=[...songs].sort((a,b)=>b.mine-a.mine).find(x=>!seen.has(x.id)&&(keyDue(x)||lacks(x)&&(tries[x.id+(x.bpm==null?'':'e')]||0)<3));if(!s)break;
    seen.add(s.id);const had=s.bpm!=null,tk=s.id+(had?'e':'');finding=s.id;render();
    try{
      const r=await analyseTrack(s);
      if(r&&!had){const bpm=Math.round(r.bpm);await rpc('enerji_set_analysis',{p_token:token,p_id:s.id,p_bpm:bpm,p_key:r.key||null});const x=byId(s.id);if(x){x.bpm=bpm;x.music_key=r.key||null}}
      const k=byId(s.id);if(had&&k&&!k.music_key&&r&&r.key&&Math.abs(r.bpm/k.bpm-1)<.02){await rpc('enerji_set_key',{p_token:token,p_id:s.id,p_key:r.key});k.music_key=r.key}
      if(k&&!k.music_key)keyLooked(s.id,true);
      tries[tk]=3;const x=byId(s.id),en=x&&'energy' in x&&x.energy==null&&heard?energyOf(heard.g,+x.bpm,heard.ref):null;if(en!==null){await rpc('enerji_set_energy',{p_token:token,p_id:s.id,p_energy:+en.toFixed(3)});x.energy=en}
    }catch{if(had)keyLooked(s.id,false);tries[tk]=(tries[tk]===3?0:tries[tk]||0)+1}
    store.set('enerji.bpm2',JSON.stringify(tries));finding='';render();
  }}finally{finding='';analysing=false}
}

const MIXES=[{"id":"dolla-kettama","dj":"Dom Dolla b2b KETTAMA","at":"Head Trip, Indio","date":"Played 11 Oct 2026","genre":"House","url":"https://www.youtube.com/watch?v=TprAidznXQ0","src":"https://dancefloor.fm/en/set/TprAidznXQ0","t":[[0,"Dom Dolla, Solomun, Skepta","DANGER DANGER"],[215,"Michael Bibi, KETTAMA, Wu-Tang Clan","MYSTERY OF RAW"],[340,"MK, Dom Dolla","Rhyme Dust"],[465,"Calvin Harris, Clementine Douglas, KETTAMA","Blessings (KETTAMA Remix)"],[620,"Torren Foot, rhys from the sticks","DANCE"],[800,"Dom Dolla, Layton Giordani","girl$ (Layton Giordani Remix)"],[950,"KETTAMA, Prospa, Rohan Pinnock-Hamilton","Think of You"],[1110,"Tigerblind","Wildstyle"],[1200,"Dom Dolla, Daya","Dreamin"],[null,"Riordan","Feel The Funk"],[1350,"KETTAMA","Pretty Green Eyes (Sunset Ibiza Mix)"],[1550,"Da Hool","Meet Her At The Love Parade (Dom Dolla & Torren Foot Remix)"],[null,"Faithless","Insomnia (Acappella)"],[1660,"Benson, Adapter","Rhythm"],[null,"Dom Dolla & Clementine Douglas","Miracle Maker (Dom Dolla Edit)"],[1850,"","ID"],[1975,"Jamback, SIDEPIECE","Positive (SIDEPIECE Treat)"],[2040,"Dom Dolla","San Frandisco"],[2150,"Kara Okay & Freddi","Push The Tempo"],[2305,"Camisra & James Hype","Let Me Show You"],[2405,"Dom Dolla & Fcukers","Perfect For Me"],[2547,"Dom Dolla","HEAVEN"],[2790,"KETTAMA","Comes and Goes"],[3080,"Knorst","Keep Moving"],[null,"Dom Dolla","Take It (Dom Dolla Edit)"],[3220,"KETTAMA","Man With a Second Face"],[3360,"DJ Gigola","Gigolo"],[3450,"KETTAMA","It Gets Better (Edit)"],[3680,"IsGwan, DRIIA","What's A Girl To Do"],[3770,"DJ ADHD","Showman"],[3900,"Dom Dolla & Nelly Furtado","Eat Your Man (Eli Brown Remix)"],[3990,"KETTAMA, Interplanetary Criminal","Yosemite"],[4150,"NERO, Taiki Nulight","Innocence 2025"],[4260,"Dom Dolla ft. Clementine Douglas","Miracle Maker (Maddix Edit)"]]},{"id":"sakurai-groove","dj":"Mari Sakurai","at":"Groove Podcast 530","date":"Posted 16 Dec 2026","genre":"Techno","url":"https://soundcloud.com/groove-magazin/groove-podcast-530-mari","src":"https://groove.de/2026/12/16/groove-podcast-530-mari-sakurai/","t":[[null,"Siphonophora","Siren Song"],[null,"Primordial State","Sleep Cycle"],[null,"Prismal","Drooled"],[null,"Mython","Control (Sept Remix)"],[null,"FVKS","Chasm"],[null,"Regent","Ephemera"],[null,"Siphonophora","Rebirth"],[null,"Marçal","Yxes"],[null,"Sciahri x Hertz Collision","Lunar Echo"],[null,"SYLK","Earthbound"],[null,"Franco Rossi","Radias"],[null,"Bidoben","Entropy Running Backwards"],[null,"AK1","Zakamdo"],[null,"Sciahri","Night Sentinel"],[null,"ÆKO","Akra"],[null,"Faustø","Velune"],[null,"KUSS","Capture"],[null,"Red Rooms","Limited Sensory"],[null,"Confusion","Clay Bound"],[null,"GEISTFREI","Inner Reckoning"]]},{"id":"dean-kappa","dj":"Max Dean b2b Luke Dean","at":"Kappa FuturFestival 2026","date":"Posted 10 Dec 2026","genre":"Tech House","url":"https://www.youtube.com/watch?v=6SapQvr0dtA","src":"https://dancefloor.fm/en/set/6SapQvr0dtA","t":[[0,"Gift of Africa","House Music"],[116,"Max Dean","Trust This Fuss"],[290,"Luke Dean","Freaks On The Technics"],[480,"Max Dean","Follow Your Lead"],[675,"Oliver $","Doin' Ya Thang"],[806,"Dean Turnley, A.B.C.","Actin' Tough (A.B.C. Remix)"],[960,"Dean Turnley","Actin' Tough"],[null,"L.P. Rhythm","How Ya Feelin'"],[1030,"FINKY","Don't Blame Me"],[1230,"Kitty Hall, Nafe Smallz, Luke Dean","Puff Puff Pass (Nafe Smallz & Luke Dean Remix)"],[1453,"Tommy Phillips","Sun Is Shining (Lovlee Dae)"],[1716,"Luke Dean","Doin My Thing"],[1890,"Sidney Charles","This Jam Is Fresh"],[2203,"Majestic & Jungle 70","Creeping In The Dark (Kai Saunders Remix)"],[2483,"Jason Jinx & Paul Alexander","Your First Time"],[2705,"Chinonegro","Mi Gentee"],[2970,"Andrew Azara","Obsession"],[3150,"","ID"],[3397,"Max Dean, Luke Dean & Nafe Smallz","What Was It?"],[3720,"Luke Dean, Locky, JME","Check One, Check Two"],[3930,"Ellis Garner","Dreaming"],[4105,"Interplanetary Criminal, Silva Bumpa","HOLD DA PHONE"],[4330,"Max Dean, Luke Dean","The Finest"],[4560,"Max Dean, Luke Dean","Gets Like That"],[4895,"Max Dean","Talking To Myself"]]},{"id":"risa-tokyo","dj":"Risa Taniguchi","at":"Boiler Room: Tokyo","date":"Posted 2 Dec 2026","genre":"Techno","url":"https://www.youtube.com/watch?v=QwSONyPByQY","src":"https://dancefloor.fm/en/set/QwSONyPByQY","t":[[11,"BOOM BOOM SATELLITES, Risa Taniguchi","KICK IT OUT (Risa Taniguchi Remix)"],[213,"Hurdslenk","Futures"],[480,"The Southern","B2basic"],[660,"Mark Broom","HYB1"],[860,"Drunken Kong","Matsuri"],[1291,"CVNSUMED, VARIA","Kurinkatto"],[1420,"Risa Taniguchi","Magnetic"],[1676,"M.I.T.A.","Broadcast Chatter"],[1837,"Slam, Mark Broom","Vapour (Mark Broom Remix)"],[2010,"Coyu","Close Your Eyes"],[2214,"Uncertain","Fragment"],[2530,"Risa Taniguchi","Masks"],[2703,"Frank Biazzi","The Beat"],[2791,"Max Walder, Nicolas Clays","Dance around the drummer"],[3011,"Ollie Lishman","2 THA 3"],[3217,"Devilfish Vs Roel Salemink","Manalive"],[3321,"Takkyu Ishino","Ghost In The Shell"],[3532,"Yo Speed","Fogo"]]},{"id":"psyk-ra","dj":"Psyk","at":"RA Podcast 1067","date":"Posted 29 Nov 2026","genre":"Techno","url":"https://soundcloud.com/resident-advisor/ra-1067-psyk","src":"https://ra.co/podcast/1086","t":[[null,"Luigi Tozzi","Unreleased"],[null,"Vladw","Ushba"],[null,"Feral","Noqta"],[null,"Priori & Al Wootton","The Bell With The Wooden Tongue"],[null,"Psyk","Unreleased"],[null,"Luigi Tozzi","Tunnel"],[null,"Psyk","Unreleased"],[null,"BLNDR","Chauliodus"],[null,"Toki Fuko","Astatine"],[null,"Mike Parker","Lustration Five"],[null,"Michal Wolski","Elastic (Rrose Remix)"],[null,"Jason Patrick","Elucidate"],[null,"Skjold","Pleiades"],[null,"Orbe","Landau"],[null,"Conceptual & Mohamad Kafarsoussa","Collapse Of Meaning"],[null,"Translate","CFG"],[null,"Psyk","Unreleased"],[null,"D-Leria","Voices"],[null,"Forest On Stasys","Fungarium"],[null,"Connor Wall","Unreleased"],[null,"Minniemen","Hissing"],[null,"Function","Shifting Borders"],[null,"Orbe","Downward Pressure"],[null,"Skjold","Orion"],[null,"Vardae","The Tumult Of Change"],[null,"Translate","Unreleased"],[null,"Cia Rebeck","Creador"],[null,"Na Nich","Code"],[null,"Vakat","Looking For Solution"],[null,"Montero","Time Dilator (Interakt Remix)"],[null,"Elias Garcia","8S5H"],[null,"DJ Nobu","Upekkha"],[null,"Function","Disaffected (Orbe & Psyk Remix)"],[null,"Orbe & Psyk","Unreleased"],[null,"Oscar Mulero","The Rain That Never Was Us"]]},{"id":"dolla-inota","dj":"Dom Dolla","at":"Inota Power Plant, Hungary","date":"Posted 17 Nov 2026","genre":"Tech House","url":"https://www.youtube.com/watch?v=J8pfCmHmjUU","src":"https://dancefloor.fm/en/set/J8pfCmHmjUU","t":[[0,"Dom Dolla","It's What I Do"],[164,"Armand van Helden, Mark Knight, D.Ramirez","You"],[341,"Amiel, Lewie Day","Be Your Girl (Lewie Day Remix)"],[565,"Solardo","Let It Ride (Solardo Remix)"],[700,"Kurd Maverick","The Rub"],[820,"Kyle Watson","Keep Control"],[983,"Linska, Duss","Criminal"],[1185,"Nalin & Kane","Beachball (Chris Lake & Eats Everything 2026 Remix)"],[1300,"dualité","Energy"],[1490,"Tom Trago","Use Me Again (Carl Craig Rework)"],[1665,"Bhaskar, Mojjo","Discoteka"],[1832,"Run DMC, Jason Nevins, Raxon","It's Like That (Raxon Edit)"],[1980,"Torren Foot, rhys from the sticks","DANCE"],[2160,"Layo & Bushwacka!","Love Story (Paul Woolford 20th Anniversary Rework)"],[null,"Kings Of Tomorrow, Julie McKnight","Finally"],[2326,"DaBaby","POP DAT THANG (HILLS Remix)"],[2475,"Kendrick Lamar ft. Jay Rock","Money Trees (AYYBO Edit)"],[2622,"SIDEPIECE, 95 South","Can I Ride"],[2776,"Ajna, abrahamblue","You Make Me Fall In Love"],[2927,"Joshwa","Lets Get Ill (Extended Mix)"],[3127,"Dom Dolla & Solomun?","DAMN"],[3300,"Adapter & Benson","Rhythm"],[null,"Dom Dolla, Clementine Douglas","Miracle Maker"],[3440,"","ID"],[3610,"Kylie Minogue","Love At First Sight (Dom Dolla Edit)"],[3824,"Dom Dolla & Fcukers","Perfect For Me"],[3971,"Dom Dolla ft. Jill","HEAVEN"],[4218,"Kyle Watson, Scrufizzer","Load Up"],[4358,"Chini vs. Tiga vs. Audion","Italo Wave vs. Let's Go Dancing (Dom Dolla Edit)"],[4471,"Dom Dolla, Solomun, Skepta","DANGER DANGER"],[4675,"The Streets, Airwolf Paradise","Blinded by the Lights (Airwolf Paradise Remix)"],[4935,"Kelevra","Ain't No Disco Music"],[5100,"ACRAZE, Zack Darza, Snooko","2 YO FACE"],[5290,"KETTAMA, Dom Dolla","Comes and Goes"],[5543,"Th;en, Carlo Whale","Echoes of You"],[5622,"Lovebirds, Stee Downes, JOSHWA","Want You In My Soul (JOSHWA Remix)"],[5810,"Humans Musik","Mission"],[5933,"Röyksopp ft. Fever Ray","What Else Is There? (Thin White Duke Remix)"]]},{"id":"beyer-ade","dj":"Adam Beyer","at":"Awakenings x Drumcode, ADE 2026","date":"Posted 11 Nov 2026","genre":"Techno","url":"https://www.youtube.com/watch?v=A8hUY7Bm80g","src":"https://dancefloor.fm/en/set/A8hUY7Bm80g","t":[[1,"Adam Beyer, Layton Giordani & Green Velvet","Space Date (KASIA & HNTR Remix)"],[246,"Adam Beyer & Joseph Capriati","Congenial Endeavor (Veerus & Mattia Saviolo Remix)"],[461,"MC5","Ramblin' Rose (Massano Remix)"],[668,"","ID"],[921,"Faithless","We Come 1 (Adam Beyer Remix)"],[1171,"A.D.H.S., Kos:mo","Taste of the Night"],[1419,"Felix Da Housecat ft. Miss Kittin","Silver Screen Shower Scene (KASIA Remix)"],[1508,"","ID"],[1638,"HI-LO","The Bells"],[1879,"Adam Beyer, Mark Reeve","Frames"],[2078,"Julian Jeweil","Mars 2026"],[2200,"","ID"],[2361,"Human Resource","Dominator (ID Remix)"],[2426,"","ID"],[2490,"","ID"],[2605,"Misjah & Groovehead","Trippin Out (Adam Beyer Remix)"],[2697,"","ID"],[2812,"Adam Beyer, Mark Reeve","Do Our Thing"],[3031,"Adam Beyer, Mark Reeve","Synchronize"],[3217,"Monika Kruse @ Voodooamt","Route 27 (Alex Stein & Victor Ruiz Remix)"],[3482,"Dave Clarke, Joris Voorn","Wisdom to the Wise (Joris Voorn Remix)"],[3660,"Amelie Lens","In Silence 2026"],[3941,"Mattia Saviolo","Monolith"],[4182,"HI-LO, DJ Deeon","WANNA GO BANG 2026"],[4404,"SUDO","Converge"],[4595,"LUSU","Elevate"],[4826,"Sam Paganini","Dusty 2026"],[4986,"","ID"],[5087,"","ID"],[5192,"","ID"],[5342,"","ID"],[5597,"Enrico Sangiuliano","Blooming Era (Sam Kitt Remix)"],[5887,"Drunken Kong","My Attention"],[6084,"C.J. Bolland","Desolate 1 (Tom Wax & Drea Perlon Remix)"],[6326,"","ID"],[6444,"Drunken Kong","Serpent"],[6587,"Khabiar","Monologue"],[6857,"Eli Brown","Panic Attack"],[7080,"Marco Faraone, LAAT","Climax (LAAT Remix)"]]},{"id":"asbak-la","dj":"Vieze Asbak","at":"Boiler Room LA: Teletech","date":"Posted 6 Nov 2026","genre":"Hard Techno","url":"https://www.youtube.com/watch?v=z28UbGAPteA","src":"https://dancefloor.fm/en/set/z28UbGAPteA","t":[[16,"Asbak","William Tell Opening (Special Intro Edit)"],[130,"ISOxo, Vieze Asbak","FUCK THE SPEAKERZ UP (Vieze Asbak Remix)"],[240,"Asbak","Pump it"],[330,"Mr. Polska, Natte Visstick, Vieze Asbak","POLSKA JUMPSTYLE VIP"],[510,"KLOFAMA","RUN THAT BACK"],[585,"Mylan Westers","DON'T PLAY WITH ME"],[708,"Toxic Machinery","Deutsche Hardtekk"],[777,"SLVL, Teletech","THIS IS NOT HOUSE"],[858,"Holy Priest, Vieze Asbak","TECHNO"],[1013,"Toxic Machinery","ID"],[1120,"Vieze Asbak","KISS ME AGAIN"],[1300,"W&W, Schak & DJ Skryker","Impacto (ID Edit)"],[1396,"Vieze Asbak, Rocket Rese","4 MY HOMIE"],[1495,"Asbak & Kruelty","P0ISON IN MY B0DY"],[1683,"Asbak & Onlynumbers","My Life Is A Party"],[1883,"LUWCK","LOCO LOCO"],[1963,"Ueberrest, USH","Cryptic (USH Remix)"],[2070,"Crystal Castles, TITI","Crimewave (TITI Remix)"],[2216,"Asbak & SLVL","SH*TTY MUSIC (VIP Edit)"],[2388,"USH","Selecta (VIP Edit)"],[2495,"Getter Jaani","Rockfeller Street (Asbak & Toxic Machinery Remix)"],[2643,"Lil Texas, Vieze Asbak","Die Young (Asbakoholic Mix)"],[2738,"Dj Vortex","F*ck U 2025 (Kruelty Remix)"],[2838,"Vieze Asbak","ASBAK ANTHEM (VIP Edit)"],[2965,"Vieze Asbak, Kruelty","BLOW IT UP"],[3061,"So Juice, Fraw & Exproz","The Revolution"],[3133,"The Straikerz & Yoshiko","Kick Obsession"],[3227,"BLURREDMOVEMENT","HEADS WILL ROLL (99PRBLMZ Uptempo Edit)"],[3388,"TNT & Darren Styles","Hard Beat (ID Edit)"],[3451,"DJ Valera, KEMAL","Medieval Style (KEMAL Remix)"]]},{"id":"solomun-kappa","dj":"Solomun","at":"Kappa FuturFestival 2026","date":"Posted 6 Nov 2026","genre":"Melodic House","url":"https://www.youtube.com/watch?v=kW33vGTzwK4","src":"https://dancefloor.fm/en/set/kW33vGTzwK4","t":[[0,"","ID"],[243,"","ID"],[467,"Greggio","One More"],[730,"CamelPhat","Wicked Weekend"],[957,"","Heart Moves"],[1205,"Volkoder","Miss This"],[1437,"Blank Sense, FRANCO BA","Goddamn"],[1690,"Dom Dolla, Solomun, Skepta","DANGER DANGER"],[1914,"Gabss, Losing Stereo","Like That"],[2181,"Wave Wave","Surrender"],[2394,"","ID"],[2508,"","ID"],[2625,"Alexander Delanois","Operator"],[2806,"CamelPhat","Landlords Nightmare"],[3110,"Deomid","Put Up Your Hands"],[3404,"Goom Gum","Just Be Good to Me"],[3680,"Teenage Mutants","More Chaos"],[3872,"Alphadog","Rockstar"],[4048,"","ID"],[4227,"Pablo Say","Recognize"],[4456,"Magdalena","Tell Me How You Want It"],[4646,"","ID"],[4720,"Gigi D'Agostino","Elisir"],[4914,"The Killers","Somebody Told Me (Solomun Remix)"]]},{"id":"bibi-rizardo","dj":"Michael Bibi b2b Franky Rizardo","at":"MAXA x Robot Heart, Burning Man 2026","date":"Posted 30 Oct 2026","genre":"Tech House","url":"https://www.youtube.com/watch?v=mXhayxqft-0","src":"https://dancefloor.fm/en/set/mXhayxqft-0","t":[[90,"Eden Burns","House Non Stop"],[329,"KI Creighton, PAX","Bullseye (PAX 'VAults' Remix)"],[585,"Michael Bibi","Bad Wolf (Marc Terol Edit)"],[740,"Jairo Delli","Ritmo"],[1033,"MK","Burning (Vibe Mix)"],[1235,"Yulia Niko, Plez","Can't Stop"],[1466,"Matias Aguayo","El Internet"],[1740,"Lorenzo De Blanck","Musik"],[1985,"Mandy & Booka Shade","O Superman"],[2270,"Simes","Funky Feeling"],[2490,"","If Your Girl Only Knew (Jake Rock Rolling Edit)"],[2580,"Fahlberg, Arodes","If Your Girl Only Knew"],[2722,"Carloh","Keep Up"],[2955,"Barbatuques","Baião Destemperado"],[3212,"Lykke Li, The Magician","I Follow Rivers (The Magician Remix)"],[3416,"Franky Rizardo","Baile De Fantome"],[3644,"Fernanda Arrau, Balam","Sabor a Disco"],[3835,"Supermode, MEDUZA","Tell Me Why (MEDUZA Remix)"],[3875,"Acid X Tadao","Amor"],[3985,"Willi.Ch","BAMBOLEOX"],[4174,"Michael Bibi, KETTAMA, Wu-Tang Clan","MYSTERY OF RAW"],[4457,"Ronnie Spiteri","Becca's Booty"],[4782,"Biscits","Wait A Minute"],[4885,"Simone, Federico Scavo","Pra Nao Dizer Que Nao Falei Das Flores (Federico Scavo Remix)"],[5115,"Alex Dolby","Sintesi"],[5355,"Silvie Loto","Flower J (Extended Mix)"],[5585,"Paul C, Paolo Martini","Klong (Max Chapman & Apollo 84 Remix)"],[5616,"Nico de Andrea, Baron, D-Prezzy","Kingston Groove (Cassimm Remix)"],[5841,"","ID"],[6030,"Bombay Traffic","Soul Brother (Superlover Remix)"],[6195,"House of Prayers, Maxim & Matte","All Night"],[6330,"Maya Jane Coles","What They Say (Dyed Soundorom Remix)"],[6400,"Maya Jane Coles","What They Say"],[6582,"Everything But the Girl & Todd Terry","Missing (Todd Terry Club Mix)"],[6750,"Eddie Amador","House Music (Message Mix)"],[6935,"Teddy Pendergrass, Damian Lazarus","I Don't Love You Anymore (Damian Lazarus Re-Shape)"],[7115,"Laurent Simeca","It's Gonna Be"]]},{"id":"vintage-zurich","dj":"Vintage Culture","at":"Zurich Street Parade 2026","date":"Posted 20 Aug 2026","genre":"Tech House","url":"https://www.youtube.com/watch?v=WLomrH62cyU","src":"https://dancefloor.fm/en/set/WLomrH62cyU","t":[[32,"Vintage Culture, Nariman, rhys from the sticks","Think Too Much"],[181,"Deomid","Put Up Your Hands"],[475,"Mau P","Just A Little Bit"],[790,"Jim Carson","Butter in the Industry"],[1038,"Space Motion","Bunga Bunga"],[1267,"Anyma, Volkoder","Other Dimension"],[1523,"JØRD","Baby Do You Wanna Bump"],[1798,"Darude, ZANS","Sandstorm (ZANS Edit)"],[1853,"DJ Funkjoy","Sandstorm"],[2048,"Viot","Flex"],[2260,"Max Styler, Vintage Culture, Ali Love","Freaky 1"],[2512,"Talón","The King"],[2790,"The Killers","Somebody Told Me (Solomun Remix)"],[3070,"Vintage Culture, Mila Journée","Malabaris"],[3123,"Nari & Milani, Cristian Marchi, Luciana, Paolo Sandrini","I Got My Eye On You"],[3290,"Space Motion","Woop Woop"],[3320,"Eden Burns","Super Stroke"],[3510,"Vintage Culture","Do You"],[3814,"Prospa, Cloonee, James Poole","Free Your Mind (James Poole Edit)"],[3860,"Niko Marks","Duality"],[3901,"Prospa, Cloonee","Free Your Mind"],[3960,"Layo & Bushwacka!","Love Story (Vintage Culture & Vinter Remix)"],[4065,"Roger Sanchez","Another Chance (ID Remix)"],[4090,"Soul Wun","On And On And On And"]]},{"id":"hype-hi","dj":"James Hype","at":"Hï Ibiza","date":"Posted 7 Aug 2026","genre":"Tech House","url":"https://www.youtube.com/watch?v=hiBqHufa_Rg","src":"https://dancefloor.fm/en/set/hiBqHufa_Rg","t":[[171,"DODX","Upside Down (Extended Mix)"],[440,"Ejeca","Ain't No Step"],[711,"Ayla, Taucher","Ayla (DJ Taucher Radio Edit)"],[836,"James Hype, Tita Lau","Action (Extended Mix)"],[1070,"CIREZ D","On / Off"],[1423,"Vintage Culture, Volkoder","Hands Up"],[1791,"Alex Culross, Ejeca","Rhythm Of The House"],[2126,"James Hype, Miggy Dela Rosa, LAZZA","Ferrari"],[2331,"James Hype, Tita Lau","The Flow"],[2704,"James Hype","Start The Dance (Extended Mix)"],[2915,"HAVEN., Kaitlin Aragon, James Hype","I Run"],[3070,"Yost Koen","The End"],[3387,"Max Styler, Greggio","Oldskool Flavor"],[3554,"Pupa Nas T, Denise \"Saucey Wow\" Belfon, Masters At Work","Work"],[3770,"The Prodigy","Smack My Bitch Up"],[3924,"James Hype","Seratonin"],[4045,"Quench","Dreams"],[4671,"Ryan Resso","I Like It"],[4853,"James Hype","Don't Wake Me Up"],[5248,"Camisra, James Hype","Let Me Show You"],[5791,"ATB","9 PM (Till I Come)"],[6028,"Volkoder","My House"],[6240,"Energy 52","Café del Mar (Three N One Remix)"],[6611,"Andrew Meller","Echoes Of Love"]]},{"id":"kettama-baker-prospa","dj":"KETTAMA x Josh Baker x Prospa","at":"Coachella 2026","date":"Posted 17 Jun 2026","genre":"House","url":"https://www.youtube.com/watch?v=zVrVHMf7k74","src":"https://dancefloor.fm/en/set/zVrVHMf7k74","t":[[183,"Bastian Bux","Only U"],[391,"Eli Brown","Addicted"],[1051,"Belocca, XENIA","Amadeus (Xenia UA Remix)"],[1960,"Chase Astate","Channel Clear"],[2290,"Prospa","Don't Stop"],[2420,"Alex Culross, Ejeca","Rhythm Of The House"],[2980,"Prospa, Murda Beatz","Baby"],[3243,"Bonafique, Yuvèe","Profill"],[3467,"KETTAMA, Interplanetary Criminal, Philip George","Yosemite (Philip George Remix)"],[4190,"KETTAMA","It Gets Better (Forever Mix)"],[4431,"Prospa, Cloonee","Free Your Mind"],[4713,"Josh Baker, Poppy Baskcomb","My Place"],[4922,"Calvin Harris, Clementine Douglas, KETTAMA","Blessings (KETTAMA Remix)"],[5222,"Prospa, Rohan Pinnock-Hamilton","Dreams"],[6216,"Prospa, Kosmo Kint","Love Songs"],[6444,"Andrew Justin","Rhode Island Virgin"],[6610,"Sharam","PATT (Party All The Time)"],[6837,"Prospa, Josh Baker, RAHH","You Don't Own Me"]]}];
// ---- güncel setler: gerçek DJ setleri, arkadaşların listesinden ayrı
let mix=null,mixAt=-1,mixOpen='',mixT=0;
const mixById=id=>MIXES.find(m=>m.id===id);
const clock=s=>{const h=s/3600|0,m=(s%3600)/60|0,x=String(s%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+x:m+':'+x};
const mixName=t=>t[1]?t[1]+' – '+t[2]:t[2];
function drawMixes(){
  $('mixes').innerHTML=MIXES.map(m=>{const open=mixOpen===m.id,on=mix===m;
    return `<li data-m="${m.id}"${on?' class="now"':''}><button type="button" class="pic" data-mp="${m.id}" aria-label="Play ${esc(m.dj)}">${covers[m.url]?`<img src="${esc(covers[m.url])}" alt="" width="60" height="60" loading="lazy">`:cvSvg('plak',60).replace(/--avc:[^;]+/,'--avc:var(--off)')}</button>
    <div class="t"><button type="button" class="mt" data-mp="${m.id}">${esc(m.dj)}</button><div class="meta"><span class="tag">${esc(m.at)}</span><span class="tag">${esc(m.genre)}</span>${esc(m.date)}</div></div>
    <button type="button" class="ghost sm" data-mo="${m.id}" aria-expanded="${open}">${open?'Hide':m.t.length+' tracks'}</button>
    ${open?`<div class="cue paper"><ol>${m.t.map((t,i)=>`<li data-i="${i}"${on&&i===mixAt?' class="on"':''}>${t[0]===null?`<span class="ct">${m.t.some(x=>x[0]!==null)?'w/':i+1}</span>`:`<button type="button" class="ct" data-mi="${i}" aria-label="Play from ${clock(t[0])}">${clock(t[0])}</button>`}<span class="cn">${t[1]?`<b>${esc(t[2])}</b> ${esc(t[1])}`:`<b>${esc(t[2])}</b>`}</span>${/^(ID|Unreleased)$/.test(t[2])?'':`<a href="https://open.spotify.com/search/${encodeURIComponent((t[1]+' '+t[2]).trim())}" target="_blank" rel="noopener" aria-label="Find ${esc(t[2])} on Spotify">Find</a>`}</li>`).join('')}</ol>
    <p><a href="${esc(m.src)}" target="_blank" rel="noopener">Tracklist: ${esc(host(m.src))}</a></p></div>`:''}</li>`}).join('');
}
// satır değişince tüm listeyi yeniden çizme: odak ve kaydırma yerinde kalsın
function markMix(){
  const t=mix&&mix.t[mixAt];
  if(mix){$('ptitle').textContent=$('mTitle').textContent=t&&mixAt>=0?mixName(t):mix.dj;if(top_().k==='now')$('lcdT').textContent=$('ptitle').textContent}
  for(const l of $('mixes').children){const on=!!mix&&l.dataset.m===mix.id;l.classList.toggle('now',on);l.querySelectorAll('.cue li').forEach(x=>x.classList.toggle('on',on&&+x.dataset.i===mixAt))}
}
const mixPos=s=>{let r=-1;mix.t.forEach((t,i)=>{if(t[0]!==null&&t[0]<=s)r=i});return r};
function playMix(id,i=-1){
  const m=mixById(id),same=mix===m,s=i>=0?m.t[i][0]||0:0,e=embedOf(m.url),f=$('pframe');
  mix=m;mixAt=i>=0?i:mixPos(0);mixT=s;cur='mix:'+id;queue=[];
  document.body.classList.add('pl');spStop();$('pod').dataset.k=e.k;$('pod').classList.toggle('big',e.k==='sc');f.hidden=false;
  const yt=(func,args)=>f.contentWindow.postMessage(JSON.stringify({event:'command',func,args}),'https://www.youtube.com');
  if(same&&e.k==='yt'){yt('seekTo',[s,true]);yt('playVideo',[])}
  else{setPlaying(false);f.src=e.k==='sc'?e.src.replace('visual=false','visual=true'):e.src+(s?'&start='+s:'')}
  $('pinfo').textContent=m.at;$('popen').href=m.url;
  podGo('now');render();markMix();
}
function mixStep(d){
  let i=mixAt+d;while(mix.t[i]&&mix.t[i][0]===null)i+=d;
  if(mix.t[i])playMix(mix.id,i);
}
// YouTube reklamda kendi süresini (0-60 sn) gönderir: geriye düşen kısa süreyi sayma
function mixTime(s){if(!mix||(s<60&&s<mixT-5))return;mixT=s;const i=mixPos(s);if(i!==mixAt){mixAt=i;markMix()}}
// sete dokununca şarkı listesi hemen altında açılır; dokunulan satır yerinden oynamaz, aşağıdaysa yukarı kayar
function openMix(id){
  if(mixOpen===id)return;
  const row=()=>$('mixes').querySelector(`:scope>[data-m="${id}"]`),pic=document.activeElement?.classList.contains('pic'),y=row().getBoundingClientRect().top;
  mixOpen=id;drawMixes();const l=row();l.querySelector(pic?'.pic':'.mt').focus({preventScroll:true});
  scrollBy(0,l.getBoundingClientRect().top-y);
  if(y>innerHeight*.3)scrollBy({top:y-16,behavior:calm?'auto':'smooth'});
}
$('mixes').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.mp){openMix(d.mp);playMix(d.mp)}
  else if(d.mo){mixOpen=mixOpen===d.mo?'':d.mo;drawMixes();$('mixes').querySelector(`[data-mo="${d.mo}"]`).focus({preventScroll:true})}
  else if(d.mi)playMix(b.closest('[data-m]').dataset.m,+d.mi)});
async function mixCovers(){
  await Promise.all(MIXES.filter(m=>!covers[m.url]).map(async m=>{try{const j=await(await fetch(oembed(m.url))).json();if(/^https:\/\//.test(j.thumbnail_url||''))covers[m.url]=j.thumbnail_url}catch{}}));
  store.set('enerji.covers',JSON.stringify(covers));drawMixes();
}
// ---- geçişler: iPod ekranı yana kayar, sağdaki setler kasadan plak çeker gibi sırayla gelir
const EASE='cubic-bezier(.22,.8,.2,1)';
let shift=null,moving=[];
const mv=(el,from,o={})=>{const a=el.animate([from,o.to||{transform:'none',opacity:1}],{duration:420,easing:EASE,fill:'backwards',...o.t});moving.push(a);return a};
const mixTops=()=>new Map([...$('mixes').children].filter(l=>l.offsetParent).map(l=>[l.dataset.m,l.getBoundingClientRect().top+scrollY]));
// değişiklikten hemen önce çağrılır; aynı anda birkaç adım atılırsa tek geçiş olur
function slide(dir){
  if(calm||shift)return;
  moving.forEach(a=>a.cancel());moving=[];document.querySelector('.ghostScr')?.remove();
  const c=document.body.classList,g=document.createElement('div');g.className='ghostScr';g.inert=true;
  for(const id of ['lart','lmenu','lflow']){const e=$(id),s=getComputedStyle(e);if(s.display==='none')continue;
    const k=e.cloneNode(true);k.removeAttribute('id');k.className=id;k.style.cssText=`display:block;top:${s.top};right:${s.right};left:${s.left}`;
    const im=k.querySelector('img');if(im){im.style.transform=getComputedStyle(e.querySelector('img')).transform;im.style.animation='none'}g.append(k)}
  shift={dir,g,y:$('lmenu').scrollTop,key:JSON.stringify(top_(),['k','id']),fresh:c.contains('vfresh'),mix:c.contains('vmix'),tops:mixTops()};
  queueMicrotask(()=>{const s=shift;shift=null;runSlide(s)});
}
function runSlide(s){
  if(JSON.stringify(top_(),['k','id'])!==s.key){
    if(s.g.childNodes.length){
      $('lmenu').parentNode.append(s.g);const m=s.g.querySelector('.lmenu');if(m)m.scrollTop=s.y;
      const a=mv(s.g,{transform:'none'},{to:{transform:`translateX(${-100*s.dir}%)`},t:{duration:340,fill:'both'}});a.finished.then(()=>s.g.remove(),()=>s.g.remove());
    }
    const w=$('lmenu').parentNode.clientWidth*s.dir;
    for(const id of ['lart','lmenu','lflow'])if($(id).offsetParent)mv($(id),{transform:`translateX(${w}px)`},{to:{transform:'none'},t:{duration:340}});
    mv($('lcdT'),{transform:`translateX(${s.dir*28}px)`,opacity:0},{t:{duration:340}});
  }
  const c=document.body.classList,fresh=c.contains('vfresh'),mix=c.contains('vmix');
  if(fresh===s.fresh&&mix===s.mix)return;
  if(!fresh){[...document.querySelector('main').children].filter(e=>e.offsetParent).slice(0,8).forEach((e,i)=>mv(e,{transform:'translateY(-18px)',opacity:0},{t:{delay:i*30}}));return}
  if(!s.fresh)for(const e of $('fresh').querySelectorAll(':scope>.bar,:scope>.fsub'))mv(e,{transform:'translateY(14px)',opacity:0});
  let n=0;
  for(const l of $('mixes').children){if(!l.offsetParent)continue;
    const was=s.fresh&&s.tops.get(l.dataset.m);
    if(was!==undefined&&was!==false){ // seçilen set yerinden kalkıp başa oturur
      const d=was-l.getBoundingClientRect().top-scrollY;if(d)mv(l,{transform:`translateY(${d}px)`},{to:{transform:'none'},t:{duration:460}});
      const q=l.querySelector('.cue');if(q){mv(q,{clipPath:'inset(0 0 100% 0)'},{to:{clipPath:'inset(0 0 0 0)'},t:{duration:620,delay:160}});mv(l,{boxShadow:'-14px 0 0 -11px transparent'},{to:{boxShadow:'-14px 0 0 -11px #fff'},t:{duration:240,delay:480}})}
      continue}
    const t={delay:60+n++*65,duration:520};
    mv(l,{transform:'translateY(34px)',opacity:0},{t});
    mv(l.querySelector('.pic'),{transform:'perspective(420px) rotateX(-82deg)'},{to:{transform:'perspective(420px) rotateX(0)'},t:{...t,duration:640}});
    const q=l.querySelector('.cue');if(q)mv(q,{clipPath:'inset(0 0 100% 0)'},{to:{clipPath:'inset(0 0 0 0)'},t:{duration:620,delay:200}});
  }
}

const PLAYLISTS=[{"id":"warm","name":"Warm-up","sub":"Low and unhurried, for the first hour.","sp":"https://open.spotify.com/playlist/4MyNraBKhpT566DidqYO67","t":[[115,"Camel Power Club","Oboe","3IRON3rRIf2WJwejIbaehd","9A~"],[120,"Nico Morano, Mewhy","Juno Love","3FLkS2oPHsvaQUBRCU7pFc","9A"],[120,"Samm, Ajna","Does It Matter (Ajna Remix)","6yD4nL8def39R3QplxYGo5","4B~"],[120,"Rampa, chuala, Keinemusik","Les Gout","0ko0sZ5hNieT3LRq2lOGl3","4A~"],[119,"Eden Shalev","Papi (Bhabi)","2jxJzUWxqX2fnQTD9lmi2x","5A~"],[117,"Kazy Lambist","On You","6EZWwoSA0gaOM2Y9SVm6Gu","2A~"],[122,"Tripolism, Mahmut Orhan","Move On","2hRd8sG0Qx15VNx4Jk8E7u","3A~"],[123,"Xinobi, Vaarwell, Rampa","Far Away Place (Rampa Remix)","4SpESjSScmJyuMamD9MKOL","11A~"]]},{"id":"sunset","name":"Sunset","sub":"Melodic and warm, while there is still light.","sp":"https://open.spotify.com/playlist/7468NXwprkWtffNo8yfkZl","t":[[120,"&ME, Black Coffee, Keinemusik","The Rapture Pt.III","200DiJQhDi69nkGXOrrJgn","9A"],[120,"Monolink","Sirens","2Nsz5vf1G6jxQs9JdKkTaT","9A"],[121,"Naomi Sharon, Marten Lou","Another Life (Marten Lou Remix)","5EtqS2ue330CHHO1b9AHYS","10A"],[122,"Moderat, Rampa, &ME","More Love (Rampa &ME Remix)","70ofkwt6aIb4bPQ51OQMQO","9A"],[122,"Caiiro, AWEN, Adam Port","Your Voice (Adam Port Remix)","1Rv6Lfdcny3Avjmpm4W4YM","12B~"],[120,"Adam Port, Stryv, Keinemusik, Orso, Malachiii","Move","1BJJbSX6muJVF2AK7uH1x4","1A"],[120,"RÜFÜS DU SOL","Until the Sun Needs to Rise","1VJgMkxFY3JSgiUWZNeycd","6A~"],[123,"Tinlicker, Helsloot","Because You Move Me","05GvwwTLLID738BbKN1ze0","7A~"]]},{"id":"peak","name":"Peak time","sub":"House and tech house with the lights off.","sp":"https://open.spotify.com/playlist/2IgwIr4ROM1FOf2XLoD5YR","t":[[127,"Biscits, Camden Cox","365","5roFM0I1K6um2yIYL6kGq2","10A~"],[128,"PAWSA","TOO COOL TO BE CARELESS","6KqM3xmPIDonsTjCSGrrr5","11A~"],[128,"James Hype","Lose Control","3DLWVhaowApIGw1JnJj6GS","11B~"],[128,"Mau P","Your Mind Is Dirty","7B69sTCwpJdVtoe6WwMc5q","4B~"],[130,"KETTAMA, Prospa","I Believe","6oezzvqFntOUamuBZPixLx","4A~"],[127,"Prospa, RAHH","This Rhythm","4NtQwxR7o3ixPVKLyOTS66","3A"],[130,"Kolter","Trapped","7LhaYxesZoZQ8b9WJGuLDx",""],[134,"Odd Mob, OMNOM","Losing Control","4LwxeWSBu0LQtEyGLb6FVP","10A~"]]},{"id":"after","name":"After hours","sub":"Darker and longer, for whoever stays.","sp":"https://open.spotify.com/playlist/6zQRGIoFmiqvj0s3yyXGCg","t":[[120,"Monolink, Innellea","Under Dark (Innellea Remix)","5nHc8CmiPllMzHbJhhx3KS","12B~"],[120,"Adriatique, Marino Canal, Delhia De France","Home","6jYXP1jrYIHkEYglFgeL2Q","7A"],[122,"RÜFÜS DU SOL","Innerbloom","6CGMZijOAZvTXG21T8t6R0","6A~"],[124,"Kosheen, Tinlicker","Hide U (Tinlicker Remix)","5r43Rwy2cBKF6HQYIS41Bw","5A"],[127,"Emmit Fenn, Rebūke","The Chase (Rebūke Remix)","2cwfGkfp1XWdfCuPcMjWnK","6A~"],[125,"RÜFÜS DU SOL, Anyma","Alive (Anyma Remix)","51a3PbfoqGIQsqZXKd2YWf","2A"],[125,"ARTBAT, WhoMadeWho","Closer","1rGnpPG0QHfqjDgM8cIf4A","3A"],[126,"Jimi Jules, Anyma, Cassian","My City's On Fire (Anyma & Cassian Remix)","30sR2mBD6VIUk1w93XDMOL","1B~"]]}];
// ---- playlistler: aynı disk gecenin dört anında (doğar, batar, tepede, tutulur)
const plById=id=>PLAYLISTS.find(p=>p.id===id);
const plNow=()=>{const m=/^pl:(\w+):(\d+)$/.exec(cur||'');return m&&{p:plById(m[1]),i:+m[2]}};
const COVER={
  warm:()=>{let s='<rect width="300" height="300" fill="#1b1b1d"/>';for(let y=150,g=3;y<300;y+=g,g+=1.7){const w=Math.sqrt(Math.max(0,118*118-(y-262)**2));if(w)s+=`<path d="M${150-w} ${y}H${150+w}" stroke="#e9e9eb" stroke-width="${(1+(y-150)/42).toFixed(2)}"/>`}return s},
  sunset:()=>{let s='<rect width="300" height="300" fill="#d4d5d8"/><path d="M32 206A118 118 0 0 1 268 206Z" fill="#0b0b0c"/>';for(let i=0;i<7;i++){const w=112-i*15;s+=`<path d="M${150-w} ${217+i*11}H${150+w}" stroke="#0b0b0c" stroke-width="${6-i*.75}"/>`}return s},
  peak:()=>{let s='<rect width="300" height="300" fill="#f4f4f5"/><circle cx="150" cy="172" r="118" fill="#0b0b0c"/>';for(let r=112;r>44;r-=4.5)s+=`<circle cx="150" cy="172" r="${r}" fill="none" stroke="#f4f4f5" stroke-width="${r%9<4.5?1.5:.7}"/>`;return s+'<circle cx="150" cy="172" r="36" fill="#f4f4f5"/><circle cx="150" cy="172" r="5" fill="#0b0b0c"/>'},
  after:()=>'<rect width="300" height="300" fill="#000"/><circle cx="150" cy="172" r="118" fill="#f4f4f5"/><circle cx="156" cy="167" r="115" fill="#000"/>'
};
const coverSvg=p=>`<svg viewBox="0 0 300 300" aria-hidden="true">${COVER[p.id]()}<text x="20" y="43" fill="${p.id==='warm'||p.id==='after'?'#f4f4f5':'#0b0b0c'}">${esc(p.name)}</text></svg>`;
let plOpen='';
// iki komşunun key'i çakışıyorsa ikinci şarkıya Key Shift önerisi
const plSong=t=>({title:t[2],artist:t[1],bpm:t[0],music_key:t[4],url:'https://open.spotify.com/track/'+t[3]});
const plShift=(a,b)=>{const n=a?hrShift(plSong(a),plSong(b)):0;return n?`<li class="ks">Key Shift ${n>0?'+':'−'}${Math.abs(n)} on the next one</li>`:''};
// Spotify düğmesi yalnızca liste herkese açıksa görünür: gizli listede Spotify adres bilgisi vermez
const plPub={};
async function plCheck(p){if(!p||!p.sp||plPub[p.id])return;try{plPub[p.id]=(await fetch('https://open.spotify.com/oembed?url='+encodeURIComponent(p.sp))).ok}catch{}
  const a=$('plo').querySelector('.ploh a');if(a&&plOpen===p.id)a.hidden=!plPub[p.id]}
function drawPl_(){
  const n=plNow();
  $('plc').innerHTML=PLAYLISTS.map(p=>`<li><button type="button" class="cov" data-pl="${p.id}" aria-expanded="${plOpen===p.id}" aria-controls="plo" aria-label="${esc(p.name)}, ${p.t.length} tracks">${coverSvg(p)}</button><p>${p.t.length} tracks <span>${Math.min(...p.t.map(t=>t[0]))}–${Math.max(...p.t.map(t=>t[0]))} BPM</span></p></li>`).join('');
  const p=plById(plOpen);$('plo').hidden=!p;
  $('plo').innerHTML=p?`<div class="ploh"><div><h2>${esc(p.name)}</h2><p>${esc(p.sub)}</p></div><button type="button" class="ghost go" data-pp="${p.id}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>Play</button>${p.sp?`<a class="ghost"${plPub[p.id]?'':' hidden'} href="${esc(p.sp)}" target="_blank" rel="noopener">Open in Spotify</a>`:''}<button type="button" class="ghost" data-rk aria-expanded="${rkOpen==='pl:'+p.id}">To rekordbox</button></div><div id="rkPl"></div>
    <ol>${p.t.map((t,i)=>`${plShift(p.t[i-1],t)}<li data-i="${i}"><span class="ct">${i+1}</span><button type="button" class="cn" data-pi="${i}"><b>${esc(t[2])}</b> ${esc(t[1])}</button><span class="bp">${t[0]}${t[4]?' · '+esc((/~/.test(t[4])?'~':'')+t[4].replace('~','')):''}</span></li>`).join('')}</ol>`:'';
  markPl();plCheck(p);rkDraw();
}
function markPl(){const n=plNow();
  for(const l of $('plo').querySelectorAll('ol li'))l.classList.toggle('on',!!n&&n.p.id===plOpen&&+l.dataset.i===n.i);
  for(const b of $('plc').querySelectorAll('.cov'))b.parentNode.classList.toggle('now',!!n&&n.p.id===b.dataset.pl)}
function playPl(id,i=0){
  const p=plById(id),t=p.t[i];if(!t)return;
  const url='https://open.spotify.com/track/'+t[3];
  cur='pl:'+id+':'+i;queue=[];mix=null;markMix();setPlaying(false);
  document.body.classList.add('pl');$('pod').dataset.k='sp';$('pod').classList.remove('big');
  spPlay(embedOf(url));
  $('ptitle').textContent=$('mTitle').textContent=t[2]+' – '+t[1];
  $('pinfo').textContent=(i+1)+' / '+p.t.length+' · '+p.name;$('popen').href=url;
  podGo('now');render();
}
$('plc').addEventListener('click',e=>{const b=e.target.closest('[data-pl]');if(!b)return;const id=b.dataset.pl;
  plOpen=plOpen===id?'':id;drawPl_();$('plc').querySelector(`[data-pl="${id}"]`).focus({preventScroll:true});
  if(plOpen){if(!calm)$('plo').animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:420,easing:EASE});$('plo').scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})}});
$('plo').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.pp)playPl(b.dataset.pp);else if(b.dataset.pi)playPl(plOpen,+b.dataset.pi)});
$('plsAll').addEventListener('click',()=>{podHome();follow()});
function plsOnly(on,id){document.body.classList.toggle('vpls',on);if(on&&plOpen!==(id||'')){plOpen=id||'';drawPl_()}}
Object.assign(MENUS,{
  pls:()=>({t:'Ready sets',rows:PLAYLISTS.map(p=>({t:p.name,r:p.t.length,on:(plNow()||{}).p===p,go:()=>podGo('plx',p.id)}))}),
  plx:id=>{const p=plById(id),n=plNow();return{t:p.name,rows:p.t.map((t,i)=>({t:t[2],r:t[0],on:!!n&&n.p===p&&n.i===i,go:()=>playPl(id,i)}))}}
});
// ---- telefon: altta başparmakla ulaşılan sekmeler, iPod ekranında geri düğmesi
const phone=()=>innerWidth<680;
$('lback').addEventListener('click',podBack);
const TABS={pod:'pod',list:'mersinBar',add:'add',pls:'pls',fresh:'fresh'};
let tabWait=0;
const tabOn=k=>{for(const b of $('tabs').children)b.toggleAttribute('aria-current',b.dataset.tab===k)};
$('tabs').addEventListener('click',e=>{
  const b=e.target.closest('[data-tab]');if(!b)return;const k=b.dataset.tab;
  // iPod'un ya da set menüsünün daralttığı sayfayı geri aç, yoksa gidilecek bölüm gizli kalır
  if(k!=='pod'){freshOnly(false);plsOnly(false);if(curSet){curSet=null;drawSets();render()}}
  tabOn(k);tabWait=Date.now()+900;
  if(k==='pod')scrollTo({top:0,behavior:calm?'auto':'smooth'});else goTo(TABS[k]);
  if(k==='add')$('url').focus({preventScroll:true}); // iPhone klavyeyi yalnız dokunuşun içinde açar
});
// kaydırırken bulunulan bölüm işaretlenir
{let q=false;const see=()=>{q=false;if(!phone()||Date.now()<tabWait)return;let k='pod';
  for(const [t,id] of Object.entries({add:'add',list:'mersinBar',pls:'pls',fresh:'fresh'})){const e=$(t==='list'&&curSet?'setHead':id);if(e.offsetParent&&e.getBoundingClientRect().top<innerHeight*.3)k=t}
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-4&&$('fresh').offsetParent)k='fresh';tabOn(k)};
 addEventListener('scroll',()=>{if(!q){q=true;requestAnimationFrame(see)}},{passive:true});addEventListener('scrollend',()=>{tabWait=0;see()});tabOn('pod')}

drawPick();drawVibe();drawAv();render();
drawMixes();drawPl_();mixCovers();
(async()=>{
  if(admin){try{isAdmin=!!(await rpc('enerji_check_admin',{p_admin:admin}))}catch{}if(!isAdmin){admin='';store.set('enerji.admin','')}}
  drawAdmin();
  loadTheme();await load();
  setInterval(()=>{if(!document.hidden)load()},20000);
  addEventListener('focus',load);
})();

}
