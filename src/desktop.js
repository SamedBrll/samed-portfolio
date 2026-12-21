// Base styles first, so the mobile overrides in business.css (imported via business.js) win the cascade.
// Fonts are served from the site itself (no request to Google Fonts).
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/manrope';
import './desktop.css';
import './retro.css';
import { initBusinessWindow, setupBusiness, trackBusiness } from './business.js';
import { setupI18n, t, getLocale, onLanguageChange } from './i18n.js';
import { SEALED } from './sealed.js';
setupI18n();
// Portfolio content: existing portfolio and the user's accessible project conversations.
const portfolioProjects = [
 {name:'MRZ / NFC Kimlik Okuma',category:'Donanım · OCR · NFC',color:'blue',symbol:'▣',status:'Prototip · test sürecinde',summary:'Kameradan MRZ okuma ile NFC çip okumasını tek bir kimlik kayıt akışında birleştiren prototip.',problem:'Elle veri girişini azaltmak ve kamera ile çipten gelen bilgileri aynı akışta bir araya getirmek.',features:['Kamera ve Tesseract ile MRZ yakalama','PN532 üzerinden fotoğrafsız BAC, DG1 ve DG11 okuma','Android USB / ADB üzerinden alternatif NFC akışı','OCR ve NFC aşamalarının sürelerini ayrı izleme'],flow:['Kamera','MRZ / OCR','NFC okuma','Kayıt'],stack:['Tesseract OCR','PN532','NFC / BAC','Android','USB / ADB'],note:'Çalışan prototip. Farklı kartlarla güvenilirlik ve uçtan uca saha testleri devam ediyor. Çip verisi okumak, belgenin özgünlüğünün kriptografik doğrulandığı anlamına gelmez.'},
 {name:'Telegram Group Manager',category:'Telegram · Yönetim paneli',color:'blue',symbol:'↗',status:'Portfolyo çalışması',summary:'Telegram gruplarının yönetimini bot akışları ve merkezi panel etrafında bir araya getiren çalışma.',problem:'Birden fazla gruptaki moderasyon, duyuru ve çekiliş işlerini tek yerden yönetmek.',features:['Çoklu grup yönetimi','Moderasyon araçları','Çekiliş akışları','Duyuru ve panel üzerinden kontrol'],flow:['Yönetim paneli','Bot işlemi','Telegram grupları'],stack:['Python','Flask','PTB','JSON'],note:'Proje kapsamı mevcut portfolyodaki bilgilerden hazırlanmıştır. Canlı demo bu portfolyoya henüz eklenmedi.'},
 {name:'Dragon Empire',category:'Oyun · Telegram Mini App',color:'orange',symbol:'✳',status:'Portfolyo çalışması',summary:'Telegram içinde oyun mantığı, kullanıcı oturumu ve ilerleme kaydını birleştiren mini uygulama.',problem:'Oyuncunun Telegram içinden erişebildiği, arka uçla bağlantılı bir oyun deneyimi kurmak.',features:['Mini App arayüzü','Kimlik doğrulama akışı','Oyun mantığı ve ilerleme kaydı','Arka uç API entegrasyonu'],flow:['Telegram','Oturum','Oyun','İlerleme kaydı'],stack:['FastAPI','JavaScript','PostgreSQL','Redis'],note:'Proje kapsamı mevcut portfolyodaki bilgilerden hazırlanmıştır. Oyun ekran görüntüleri ve canlı demo henüz eklenmedi.'},
 {name:'CRM & Kayıt Sistemi',category:'Operasyon · Otomasyon',color:'green',symbol:'≡',status:'Portfolyo çalışması',summary:'Müşteri kayıtları, randevular ve yetkilendirmeyi düzenli bir operasyon akışında buluşturan sistem.',problem:'Kayıt oluşturma, güncelleme ve raporlama işlerini aynı süreçte toplamak.',features:['Kayıt oluşturma, güncelleme ve sorgulama','Randevu iş akışları','Rol ve erişim izinleri','Raporlama süreçleri'],flow:['Kayıt','Randevu','İşlem','Rapor'],stack:['Python','Google Sheets','Otomasyon','Rol yönetimi'],note:'Proje kapsamı mevcut portfolyodaki bilgilerden hazırlanmıştır. Gerçek müşteri kayıtları bu sunumda kullanılmaz.'},
];
function renderProjectList(){const tpl=document.querySelector('#projects').content;tpl.querySelector('aside p').innerHTML=t('{n} çalışma').replace('{n}',portfolioProjects.length)+'<br><small>'+t('Projeler & geliştirmeler')+'</small>';const files=tpl.querySelector('.files');files.querySelectorAll('.file').forEach(x=>x.remove());portfolioProjects.forEach((p,i)=>{const b=document.createElement('button');b.className='file';b.dataset.project=i;b.innerHTML='<span class="file-art '+p.color+'">'+p.symbol+'<small>'+String(i+1).padStart(2,'0')+' / '+t('PROJE')+'</small></span><span><strong>'+t(p.name)+'</strong><small>'+t(p.category)+'</small></span><b>↗</b>';files.append(b)})}
function projectArticle(index){const p=portfolioProjects[index],a=document.createElement('article');a.className='article project-detail';a.dataset.project=index;a.innerHTML='<div class="eyebrow">'+t('PROJE DOSYASI')+' / '+String(index+1).padStart(2,'0')+'</div><div class="project-status">'+p.status+'</div><h2>'+p.name+'</h2><p class="project-summary">'+p.summary+'</p><figure class="project-flow '+p.color+'"><figcaption>AKIŞ ŞEMASI <span>Temsili anlatım</span></figcaption><div>'+p.flow.map((s,i)=>'<span><small>'+String(i+1).padStart(2,'0')+'</small>'+s+'</span>').join('<b>→</b>')+'</div></figure><h3>Çıkış noktası</h3><p>'+p.problem+'</p><h3>Kapsam</h3><ul class="feature-list">'+p.features.map(s=>'<li>'+s+'</li>').join('')+'</ul><h3>Araçlar & bileşenler</h3><div class="tags">'+p.stack.map(s=>'<span>'+s+'</span>').join('')+'</div><div class="project-note"><strong>Çalışmanın durumu</strong><p>'+p.note+'</p></div><div class="case-cta"><button class="primary" data-app="brief">Benzer bir projem var <span>↗</span></button><button class="secondary" data-app="demo">Örnek bot akışını dene</button></div>';return a}
renderProjectList();

const area=document.querySelector('#windows');let topZ=10;const names={welcome:'Başlangıç — readme.txt',projects:'Projeler',about:'Hakkımda — samed.txt',terminal:'Terminal — visitor@samed',contact:'İletişim',services:'Hizmetler',brief:'Yeni proje — birlikte başlayalım',demo:'Örnek Telegram botu'};
function indicators(){document.querySelectorAll('.dock [data-app]').forEach(b=>b.classList.toggle('running',!!document.getElementById('win-'+b.dataset.app)))}
function openApp(id,content){if(id==='brief')trackBusiness('brief_open');if(id==='services')trackBusiness('service_view');if(id.startsWith('project-'))trackBusiness('project_view',{project:names[id]||id});const opener=document.activeElement;let w=document.getElementById('win-'+id);if(w){w.hidden=false;w.style.zIndex=++topZ;focusWindow(w,opener);return w}w=document.createElement('section');w.className='window';w.id='win-'+id;w.setAttribute('role','dialog');w.tabIndex=-1;w.setAttribute('aria-label',t(names[id]||'Proje detayı'));const n=area.children.length;w.style.top=(90+n*22)%190+'px';if(n)w.style.left=Math.min(44+n*3,55)+'%';w.innerHTML='<div class="titlebar"><div class="controls"><button class="close" aria-label="Pencereyi kapat">×</button><button class="min" aria-label="Pencereyi küçült">−</button><button class="max" aria-label="Pencereyi büyüt">+</button></div><span></span><small>↗</small></div><div class="window-content"></div>';w.querySelector('.titlebar>span').textContent=t(names[id]||'Proje detayları');const body=w.querySelector('.window-content');if(content)body.append(content);else body.append(document.getElementById(id).content.cloneNode(true));area.append(w);initBusinessWindow(id,w,openApp);w.style.zIndex=++topZ;w.addEventListener('pointerdown',()=>w.style.zIndex=++topZ);w.querySelector('.close').onclick=()=>closeWindow(w);w.querySelector('.min').onclick=()=>closeWindow(w,true);w.querySelector('.max').onclick=()=>w.classList.toggle('maximized');const bar=w.querySelector('.titlebar');bar.addEventListener('dblclick',e=>{if(!e.target.closest('button'))w.classList.toggle('maximized')});bar.addEventListener('pointerdown',e=>{if(e.target.closest('button')||w.classList.contains('maximized')||innerWidth<=600)return;const rect=w.getBoundingClientRect(),parent=area.parentElement.getBoundingClientRect();const dx=e.clientX-rect.left,dy=e.clientY-rect.top;bar.setPointerCapture(e.pointerId);bar.onpointermove=ev=>{w.style.left=Math.max(0,Math.min(innerWidth-w.offsetWidth,ev.clientX-dx))+'px';w.style.top=Math.max(0,Math.min(innerHeight-180,ev.clientY-dy-parent.top))+'px';w.style.right='auto'};bar.onpointerup=()=>{bar.onpointermove=null;bar.onpointerup=null}});if(id==='terminal'){const form=w.querySelector('form'),input=form.querySelector('input'),out=w.querySelector('.terminal-output');form.onsubmit=async e=>{e.preventDefault();const raw=input.value.trim(),cmd=raw.toLowerCase();input.value='';if(!raw)return;if(cmd==='clear'){out.replaceChildren();return}if(cmd==='fy'){location.assign('/fy/');return}const known=['help','about','projects','contact'].includes(cmd);if(!known){input.disabled=true;let secret=null;try{secret=await unseal(raw)}catch{}input.disabled=false;input.focus();if(secret){openNisos(secret);return}}const p=document.createElement('p');let reply=t({help:'help · about · projects · contact · clear\nBir komut yazarak ilgili pencereyi açabilirsin.',about:'Samed Birelli. Botlar, mini uygulamalar ve otomasyonlar.',projects:'Projeler klasörü açılıyor…',contact:'İletişim penceresi açılıyor…'}[cmd]||'Komut bulunamadı. Kullanılabilir komutlar için help yaz.');p.textContent='visitor@samed:~ $ '+raw+'\n'+reply;out.append(p);if(['about','projects','contact'].includes(cmd))openApp(cmd);p.scrollIntoView({block:'nearest'})}}indicators();focusWindow(w,opener);return w}
// Keyboard: a window opened by the visitor takes focus; closing it (× or Esc) returns focus to what opened it.
let booting=true;
function focusWindow(w,opener){if(booting)return;if(opener&&opener!==document.body&&!w.contains(opener))w.opener=opener;(w.querySelector('[data-autofocus]')||w).focus({preventScroll:true})}
function topWindow(){return [...area.children].filter(x=>!x.hidden).sort((a,b)=>(Number(b.style.zIndex)||0)-(Number(a.style.zIndex)||0))[0]}
function closeWindow(w,minimize=false){const hadFocus=w.contains(document.activeElement)||document.activeElement===document.body;if(minimize)w.hidden=true;else w.remove();indicators();if(!hadFocus)return;const back=w.opener;if(back?.isConnected&&back.offsetParent!==null)back.focus({preventScroll:true});else{const next=topWindow();if(next)next.focus({preventScroll:true});else document.querySelector('.dock [data-app="welcome"]')?.focus({preventScroll:true})}}
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented||e.isComposing)return;const inside=e.target.closest?.('.window');const w=inside||(e.target===document.body?topWindow():null);if(!w)return;e.preventDefault();closeWindow(w)});
document.addEventListener('click',e=>{const app=e.target.closest('[data-app]');if(app)openApp(app.dataset.app);const file=e.target.closest('[data-project]');if(file){const index=Number(file.dataset.project);names['project-'+index]=portfolioProjects[index].name;openApp('project-'+index,projectArticle(index));}});document.getElementById('brand').onclick=()=>openApp('welcome');document.getElementById('theme').onclick=()=>document.body.classList.toggle('warm');function tick(){document.getElementById('clock').textContent=new Intl.DateTimeFormat(getLocale(),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(new Date())}tick();setInterval(tick,30000);openApp('welcome');

(() => {
  const key = 'samed-os.desktop.v1';
  const travel = document.getElementById('time-travel');
  const notice = document.getElementById('desktop-notice');
  let restoring = true, timer, noticeTimer;
  function tell(message) {
    notice.textContent = message;
    notice.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice.hidden = true; }, 4200);
  }
  function updateEra() {
    const retro = document.body.classList.contains('retro');
    travel.textContent = retro ? '2026’ya dön ↗' : '1998’e git ↶';
    travel.setAttribute('aria-pressed', String(retro));
    document.querySelector('.menubar strong').textContent = retro ? 'Samed OS 98' : 'Samed OS';
  }
  function save() {
    if (restoring) return;
    const windows = [...area.children].map(w => ({
      id: w.id.slice(4),
      project: w.id.startsWith('win-project-') ? portfolioProjects[Number(w.id.slice(12))]?.name : undefined,
      left: w.style.left, top: w.style.top, right: w.style.right,
      hidden: w.hidden, maximized: w.classList.contains('maximized'),
      z: Number(w.style.zIndex) || 1
    }));
    try {
      localStorage.setItem(key, JSON.stringify({ version: 1, retro: document.body.classList.contains('retro'), warm: document.body.classList.contains('warm'), windows }));
    } catch { /* The desktop also works when browser storage is unavailable. */ }
  }
  function scheduleSave() { if (!restoring) { clearTimeout(timer); timer = setTimeout(save, 180); } }
  function keepVisible() {
    if (innerWidth <= 600) return;
    for (const w of area.children) {
      if (w.hidden || w.classList.contains('maximized')) continue;
      const r = w.getBoundingClientRect();
      w.style.left = Math.max(0, Math.min(r.left, innerWidth - w.offsetWidth - 12)) + 'px';
      w.style.top = Math.max(0, Math.min(r.top - 42, innerHeight - 200)) + 'px';
      w.style.right = 'auto';
    }
  }
  let previous = null;
  try { previous = JSON.parse(localStorage.getItem(key)); } catch { /* First visit or invalid storage. */ }
  if (previous?.version === 1 && Array.isArray(previous.windows)) {
    document.body.classList.toggle('retro', previous.retro === true);
    document.body.classList.toggle('warm', previous.warm === true);
    area.replaceChildren();
    const seen = new Set();
    for (const state of previous.windows.slice(0, 12)) {
      if (!state || typeof state.id !== 'string') continue;
      let id = state.id, content;
      if (id.startsWith('project-')) {
        const index = portfolioProjects.findIndex(p => p.name === state.project);
        if (index < 0) continue;
        id = 'project-' + index;
        names[id] = portfolioProjects[index].name;
        content = projectArticle(index);
      } else if (!['welcome','about','projects','terminal','contact','services','demo','brief'].includes(id)) continue;
      if (seen.has(id)) continue;
      seen.add(id);
      const w = openApp(id, content);
      for (const attr of ['left','top','right']) {
        if (typeof state[attr] === 'string' && /^(auto|\d+(\.\d+)?(px|%))$/.test(state[attr])) w.style[attr] = state[attr];
      }
      w.hidden = state.hidden === true;
      w.classList.toggle('maximized', state.maximized === true);
      if (Number.isFinite(state.z)) w.style.zIndex = Math.max(1, Math.min(9000, state.z));
    }
    topZ = Math.max(10, ...[...area.children].map(w => Number(w.style.zIndex) || 1));
    // A minimized project is reopened through its file in the Projects window.
    indicators();
    tell('Tekrar hoş geldin. Masaüstün bıraktığın gibi.');
  }
  updateEra();
  keepVisible();
  restoring = false;
  new MutationObserver(scheduleSave).observe(area, { childList:true, attributes:true, subtree:true, attributeFilter:['style','class','hidden'] });
  travel.onclick = () => {
    document.body.classList.toggle('retro');
    updateEra();
    keepVisible();
    save();
    tell(document.body.classList.contains('retro') ? '1998’e hoş geldin. Aynı masaüstü, başka bir zaman.' : '2026’ya döndün. Pencerelerin seninle geldi.');
  };
  document.getElementById('theme').addEventListener('click', save);
  document.getElementById('reset-desktop').onclick = () => {
    restoring = true;
    area.replaceChildren();
    document.body.classList.remove('retro','warm');
    topZ = 10;
    openApp('welcome');
    updateEra();
    keepVisible();
    restoring = false;
    save();
    tell('Masaüstü başlangıç düzenine döndü.');
  };
  addEventListener('resize', () => { keepVisible(); scheduleSave(); });
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  save();
})();


// Private corner: its texts are sealed in sealed.js and only opened with the right word.
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function unseal(word){
 if(!crypto.subtle||word.length>64)return null;
 const secret=word.toLocaleLowerCase('tr-TR').normalize('NFC');
 const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),'PBKDF2',false,['deriveBits']);
 const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:b64(SEALED.salt),iterations:SEALED.iterations,hash:'SHA-256'},material,512));
 const verifier=b64(SEALED.verifier);if(verifier.some((x,i)=>x!==bits[32+i]))return null;
 const key=await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['decrypt']);
 try{return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(SEALED.iv)},key,b64(SEALED.data))))}catch{return null}
}

function openNisosAlbum(S){
 const existing=document.getElementById('win-nisos-album');if(existing){existing.hidden=false;existing.style.zIndex=++topZ;return}
 const panel=document.createElement('article');panel.className='constellation sky-lock';panel.dataset.i18nSkip='';
 panel.innerHTML=S.lockHtml;
 names['nisos-album']=S.lockTitle;const w=openApp('nisos-album',panel);w.classList.add('sky-window');
 const form=panel.querySelector('form'),input=panel.querySelector('input'),button=form.querySelector('button'),status=form.querySelector('.unlock-status');let urls=[];
 const dispose=()=>{urls.forEach(url=>URL.revokeObjectURL(url));urls=[];input.value=''};
 const observer=new MutationObserver(()=>{if(!w.isConnected){dispose();observer.disconnect()}});observer.observe(area,{childList:true});
 form.onsubmit=async e=>{e.preventDefault();if(button.disabled)return;button.disabled=true;status.textContent=S.text.preparing;let password=input.value;input.value='';
 try{
  if(!crypto.subtle)throw new Error('unsupported');
  const response=await fetch('./private-sky/album.enc.json',{cache:'no-store',credentials:'omit'});if(!response.ok)throw new Error('network');
  const encrypted=await response.json();if(encrypted.version!==1||encrypted.iterations!==600000)throw new Error('network');
  if(!Array.isArray(encrypted.parts)||encrypted.parts.length>12||encrypted.parts.some(p=>!/^part-[0-9]{2}\.txt$/.test(p)))throw new Error('network');
  encrypted.ciphertext=(await Promise.all(encrypted.parts.map(async part=>{const r=await fetch('./private-sky/'+part,{cache:'no-store',credentials:'omit'});if(!r.ok)throw new Error('network');return r.text()}))).join('');
  const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);password='';
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(encrypted.salt),iterations:encrypted.iterations,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['decrypt']);
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(encrypted.iv)},key,b64(encrypted.ciphertext));
  const album=JSON.parse(new TextDecoder().decode(raw));if(!Array.isArray(album.photos)||album.photos.length!==4)throw new Error('network');
  if(!w.isConnected)return;
  urls=album.photos.map(photo=>URL.createObjectURL(new Blob([b64(photo)],{type:'image/jpeg'})));
  showNisosSky(w,urls,S);const lock=document.createElement('button');lock.className='sky-relock';lock.textContent=S.text.relock;lock.onclick=()=>{dispose();w.remove();indicators();openNisosAlbum(S)};w.querySelector('.constellation').append(lock);
 }catch(error){password='';if(w.isConnected){status.textContent=error.name==='OperationError'?S.text.wrong:error.message==='unsupported'?S.text.unsupported:S.text.network;button.disabled=false;input.focus()}}
 };
}

function showNisosSky(w,photoUrls,S){
 const memories=S.memories;
 const note=document.createElement('article');note.className='constellation';note.dataset.i18nSkip='';
 note.innerHTML=S.skyHtml;
 const map=note.querySelector('.star-map'),card=note.querySelector('.memory-card'),img=card.querySelector('img');let selected=0;
 const pad=n=>String(n).padStart(2,'0');
 function select(index,focus=true){selected=(index+memories.length)%memories.length;const m=memories[selected];img.src=photoUrls[selected];img.alt=S.text.altPrefix+m.title;card.querySelector('h3').textContent=m.title;card.querySelector('figcaption p').textContent=m.note;card.querySelector('.memory-count').textContent=pad(selected+1)+' / '+pad(memories.length);card.hidden=false;map.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));if(focus){card.querySelector('.memory-close').focus({preventScroll:true});card.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'})}}
 memories.forEach((m,i)=>{const b=document.createElement('button');b.className='memory-star';b.style.left=m.x+'%';b.style.top=m.y+'%';b.setAttribute('aria-label',m.title+S.text.starSuffix);b.setAttribute('aria-pressed','false');const spark=document.createElement('span');spark.className='star-spark';spark.setAttribute('aria-hidden','true');spark.textContent='✦';const title=document.createElement('span');title.className='star-title';title.textContent=m.title;b.append(spark,title);b.onclick=()=>select(i);map.append(b)});
 function close(){card.hidden=true;const buttons=map.querySelectorAll('button');buttons.forEach(b=>b.setAttribute('aria-pressed','false'));buttons[selected].focus()}
 card.querySelector('.memory-close').onclick=close;card.querySelector('.memory-prev').onclick=()=>select(selected-1,false);card.querySelector('.memory-next').onclick=()=>select(selected+1,false);
 card.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}else if(e.key==='ArrowRight'){e.preventDefault();select(selected+1,false)}else if(e.key==='ArrowLeft'){e.preventDefault();select(selected-1,false)}});
 w.querySelector('.window-content').replaceChildren(note);w.querySelector('.titlebar>span').textContent=S.skyTitle;
}

function openNisos(S){
 const existing=document.getElementById('win-nisos');if(existing){existing.hidden=false;existing.style.zIndex=++topZ;return}
 const note=document.createElement('article');note.className='article love-note';note.dataset.i18nSkip='';
 note.innerHTML=S.noteHtml;
 note.querySelector('.sky-entry').onclick=()=>openNisosAlbum(S);
 names.nisos=S.noteTitle;openApp('nisos',note);
}
onLanguageChange(()=>{
 renderProjectList();
 // Project files and the bot demo are built from several strings, so rebuild them in the new language.
 document.querySelectorAll('.project-detail').forEach(a=>a.replaceWith(projectArticle(Number(a.dataset.project))));
 const list=document.querySelector('#projects').content.querySelector('.files');
 document.querySelectorAll('.window .files').forEach(files=>files.replaceWith(list.cloneNode(true)));
 document.querySelectorAll('.window .demo-reset').forEach(b=>b.click());
 tick();
});
setupBusiness(openApp);
setTimeout(()=>{booting=false});
