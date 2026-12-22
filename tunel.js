// Açılış tüneli: oturumda bir kez, ~2 sn. Dokununca ya da bir tuşa basınca geçer.
(()=>{
  let seen='';try{seen=sessionStorage.getItem('crate.tunel');sessionStorage.setItem('crate.tunel','1')}catch{}
  if((seen&&!/[?&]tunel/.test(location.search))||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const box=document.createElement('div');box.id='tunel';
  const ink='#000',tone=['#fff','#fff','#fff','#fff'];
  const seg=(c,i)=>{const [a,b]=i%2?[c,ink]:[ink,c];
    const half=(cls,w,l,r)=>`<div class="tw ${cls}" style="background:linear-gradient(90deg,${l} 50%,${r} 50%)"><b style="background-image:linear-gradient(90deg,${r} 50%,${l} 50%)">${w}</b></div>`;
    return `<div class="ts" style="--i:${i}"><div class="tw tl" style="background:${b};color:${a}"><b>every</b></div><div class="tw tr" style="background:${a};color:${b}"><b>has</b></div>${half('tt','night',a,b)}${half('tb','a song',a,b)}</div>`};
  box.innerHTML=`<div class="tv" aria-hidden="true"><div class="tz">${tone.map(seg).join('')}<div class="te"></div></div></div><button type="button">Skip</button>`;
  box.querySelector('.te').append(document.querySelector('h1 .logo').cloneNode(true));
  document.body.append(box);
  const out=()=>{removeEventListener('keydown',out);box.classList.add('bye');setTimeout(()=>box.remove(),350)};
  box.addEventListener('click',out);addEventListener('keydown',out);
  box.querySelector('.tz').addEventListener('animationend',out);setTimeout(out,3200);
})();
