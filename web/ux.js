'use strict';
// ===== Daftar UX layer: settings, gestures, animations =====
const DEF={th:'auto',ac:'',ff:'plex',fs:17,lh:1.8,lw:'wide',ls:'titles',pv:2,rd:16,so:'u',an:1,hp:1,ro:1};
const gv=k=>ST[k]==null?DEF[k]:ST[k];
const THEMES=[['auto','تلقائي','#faf7f0','#2f6f5e','#222'],['light','فاتح','#faf7f0','#2f6f5e','#222'],['dark','داكن','#17191a','#5fb39c','#e8e6e0'],['black','أسود','#000','#5fb39c','#e9e9e9'],['sepia','ورقي','#f4ecd8','#8a5a2b','#433422'],['ocean','محيط','#eef4f8','#1f6fa5','#1d2b36'],['rose','وردي','#fbf1f3','#b04566','#3a2328'],['night','ليلي','#0f1420','#6aa5ff','#dbe3f0'],['forest','غابة','#edf3ee','#2e7d4f','#1d2a22'],['lavender','لافندر','#f4f1fa','#7556c8','#2a2438'],['mocha','موكا','#1f1a17','#d49a62','#eadfd3']];
const ACC=['#2f6f5e','#0f9d8a','#1f6fa5','#4a5fd0','#7556c8','#b04566','#d64545','#e07a2f','#c9971c','#7a5a3a','#5f6b73'];
const FONTS=[['plex','بلكس',"'IBM Plex Sans Arabic'"],['cairo','القاهرة',"'Cairo'"],['tajawal','تجوال',"'Tajawal'"],['naskh','نسخ',"'Noto Naskh Arabic'"],['amiri','أميري',"'Amiri'"],['lemonada','ليمونادا',"'Lemonada'"],['inter','Inter',"'Inter'"],['serif','Serif','Georgia'],['mono','Mono','ui-monospace,monospace']];
function lum(h){const n=parseInt(h.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;return(.299*r+.587*g+.114*b)/255}
function toHex(c){const m=c.match(/\d+/g);return'#'+m.slice(0,3).map(x=>(+x).toString(16).padStart(2,'0')).join('')}
function applySet(){const b=document.body,th=gv('th'),t=th==='auto'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):th;
 b.dataset.th=t;b.dataset.ff=gv('ff');b.dataset.lw=gv('lw');b.dataset.ls=gv('ls');b.dataset.pv=gv('pv');
 const r=document.documentElement.style;r.setProperty('--fs',gv('fs')+'px');r.setProperty('--lh',gv('lh'));r.setProperty('--rad',gv('rd')+'px');r.setProperty('--pl',Math.max(1,gv('pv')));
 b.classList.toggle('noanim',!gv('an'));
 if(gv('ac')){b.style.setProperty('--g',gv('ac'));b.style.setProperty('--on',lum(gv('ac'))>.62?'#111':'#fff')}else{b.style.removeProperty('--g');b.style.removeProperty('--on')}
 const bg=toHex(getComputedStyle(b).backgroundColor);const mt=document.querySelector('meta[name=theme-color]');if(mt)mt.content=bg;
 if(window.DaftarNative&&DaftarNative.setBars)try{DaftarNative.setBars(bg,lum(bg)<.5)}catch(e){}}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{if(gv('th')==='auto')applySet()});
const hap=(ms=12)=>{if(!gv('hp'))return;try{if(window.DaftarNative&&DaftarNative.haptic)DaftarNative.haptic(ms);else navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
// ===== toast =====
let tt;function toast(msg,label,fn,ms=4200){const t=$('#toast');clearTimeout(tt);t.innerHTML='';const d=document.createElement('div');d.innerHTML=`<span>${esc(msg)}</span>`;
 if(label){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{clearTimeout(tt);t.innerHTML='';fn&&fn()};d.appendChild(b)}t.appendChild(d);
 tt=setTimeout(()=>{d.classList.add('out');setTimeout(()=>{if(d.parentNode)d.remove()},260)},ms)}
new MutationObserver(()=>{const s=$('#status').textContent;if(s&&!/^بيزامن/.test(s)&&(window.__manual||!/^(اتزامن|فشلت المزامنة)/.test(s)))toast(s)}).observe($('#status'),{childList:true,characterData:true,subtree:true});
// ===== modal / sheets =====
let mt;
function modal(h){clearTimeout(mt);$('#mbox').innerHTML=h;const m=$('#modal');m.hidden=false;void m.offsetWidth;m.classList.add('show')}
function closeM(){const m=$('#modal');m.classList.remove('show');clearTimeout(mt);mt=setTimeout(()=>{m.hidden=true},320)}
$('#modal').onclick=e=>{if(e.target.id==='modal')closeM()};
const ICO=[['حذف','trash'],['نسخ','copy'],['صندوق','plus'],['فك','merge'],['نسخة','copy'],['رابط','link'],['النسخ','history'],['حفظ كقالب','template'],['تصدير','export'],['طباعة','print'],['وضع التركيز','focus'],['دمج','merge'],['استرجاع','refresh'],['مسح','trash'],['دفتر فرعي','plus'],['تغيير الاسم','type']];
function menu(items,x,y){const mobile=innerWidth<=800;
 const rows=items.map(([l],i)=>{const ic0=(ICO.find(([k])=>l.startsWith(k))||[0,'dots'])[1];return`<div class="opt${/^(حذف|مسح)/.test(l)?' dng':''}" data-mi="${i}">${ic(ic0)}<span>${esc(l)}</span></div>`}).join('');
 if(mobile){modal(rows);$$('#mbox [data-mi]').forEach(d=>d.onclick=()=>{closeM();const f=items[d.dataset.mi][1];setTimeout(f,60)});return}
 const m=$('#menu2');m.innerHTML=rows;m.hidden=false;$$('#menu2 [data-mi]').forEach(d=>d.onclick=()=>{m.hidden=true;items[d.dataset.mi][1]()});
 m.style.left=Math.max(4,Math.min(x,innerWidth-230))+'px';m.style.top=Math.max(4,Math.min(y,innerHeight-items.length*42-14))+'px'}
// ===== views =====
function setView(v){const b=document.body;if(v==='side'){b.classList.add('drawer');return}b.classList.remove('drawer');b.dataset.v=v;if(v!=='ed'){$('#ed').classList.remove('editing');if(document.activeElement&&document.activeElement.blur&&document.activeElement!==document.body&&innerWidth<=800)document.activeElement.blur()}}
$('#scrim').onclick=()=>setView('list');
$('#back').onclick=async()=>{setView('list');await commit();autosync()};
let setOpen=false;
window.__back=()=>{if(!$('#modal').hidden){closeM();return true}if(!$('#menu2').hidden){$('#menu2').hidden=true;return true}
 if(setOpen){closeSettings();return true}if(selMode){setSel(false);return true}if(document.body.classList.contains('drawer')){setView('list');return true}
 if(document.body.dataset.v==='ed'&&innerWidth<=800){$('#back').click();return true}if($('#list').classList.contains('sopen')){closeSearch();return true}
 if(F.t!=='all'&&innerWidth<=800){F={t:'all'};window.__nf=1;try{renderAll()}finally{window.__nf=0}return true}return false};
// search / sort
function closeSearch(){$('#list').classList.remove('sopen');$('#search').value='';$('#search').blur();renderList()}
$('#srch').onclick=()=>{const l=$('#list');if(l.classList.contains('sopen'))closeSearch();else{l.classList.add('sopen');setTimeout(()=>$('#search').focus(),150)}};$('#sx').onclick=closeSearch;
$('#sortb').onclick=()=>{const o=[['u','آخر تعديل'],['c','تاريخ الإنشاء'],['t','العنوان (أ - ي)']];modal('<h3>ترتيب الملاحظات</h3>'+o.map(([k,l])=>`<div class="opt" data-so="${k}">${ic(k===gv('so')?'check':'sort')}<span>${l}</span></div>`).join(''));
 $$('#mbox [data-so]').forEach(d=>d.onclick=()=>{setSet('so',d.dataset.so);$('#sort').value=d.dataset.so;closeM();renderList()})};
// ===== side =====
let lastTog='';
function renderSide(){const nb=$('#nbs');nb.innerHTML='';
 const walk=(p,d)=>S.books.filter(b=>(b.p||null)===p).forEach(b=>{const c=S.notes.filter(n=>live(n)&&bookIds(b.id).includes(n.book)).length,ks=kids(b.id).length,op=open_nb.has(b.id);
  const r=document.createElement('div');r.className='nb'+(F.t==='book'&&F.v===b.id?' on':'')+(d&&lastTog===p?' nbw':'');r.style.paddingInlineStart=(12+d*20)+'px';
  r.innerHTML=`<span class="arr ${op?'o':''} ${ks?'':'e'}" data-arr="${b.id}">${ks?ic('chl'):''}</span>${ic('folder')}<span class="t">${esc(b.name)}</span><span class="c">${c}</span><span class="dots" data-nbm="${b.id}">${ic('dots')}</span>`;
  r.onclick=e=>{const t=e.target.closest('[data-nbm],[data-arr]');if(t&&t.dataset.nbm){e.stopPropagation();nbMenu(b,e);return}if(t&&t.dataset.arr&&ks){e.stopPropagation();lastTog=b.id;op?open_nb.delete(b.id):open_nb.add(b.id);localStorage.setItem('daftar-open',JSON.stringify([...open_nb]));renderSide();return}
   F={t:'book',v:b.id};open_nb.add(b.id);renderAll();setView('list')};nb.appendChild(r);if(op)walk(b.id,d+1)});
 walk(null,0);lastTog='';if(!S.books.length){nb.innerHTML=`<div class="nb cta" id="nbcta">${ic('plus')}<span class="t">أنشئ أول دفتر</span></div>`;$('#nbcta').onclick=()=>$('#addnb').click()}
 $('#c-all').textContent=S.notes.filter(live).length;$('#c-quick').textContent=S.notes.filter(n=>live(n)&&n.star).length||'';$('#c-trash').textContent=S.notes.filter(n=>n.tr).length||'';
 const tags={};S.notes.filter(live).forEach(n=>n.tags.forEach(t=>tags[t]=(tags[t]||0)+1));
 $('#tagl').innerHTML=Object.keys(tags).sort().map(t=>`<div class="nb${F.t==='tag'&&F.v===t?' on':''}" data-tag="${esc(t)}">${ic('tag')}<span class="t">${esc(t)}</span><span class="c">${tags[t]}</span></div>`).join('')||'<div class="h"><span>لسه مفيش وسوم</span></div>';
 $$('[data-tag]').forEach(e=>e.onclick=()=>{F={t:'tag',v:e.dataset.tag};renderAll();setView('list')});
 $$('[data-f]').forEach(e=>{e.classList.toggle('on',F.t===e.dataset.f);e.onclick=()=>{F={t:e.dataset.f};renderAll();setView('list')}});
 $('#nbsel').innerHTML='<option value="">بدون دفتر</option>'+S.books.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join('');if(cur)$('#nbsel').value=cur.book||''}
['#tpl','#exp','#imp'].forEach(s=>{const h=$(s).onclick;$(s).onclick=e=>{if(innerWidth<=800)setView('list');h&&h(e)}});
// ===== list =====
const pvc=new Map();
function preview(n){if(n.enc)return'مقفولة';if(document.body.dataset.ls==='titles')return'';const k=n.id+n.u,c=pvc.get(k);if(c!=null)return c;const v=txt(n.html.replace(/<\/(div|p|li|h\d|tr|blockquote|summary)>|<br\s*\/?>|<\/td>/gi,' ')).replace(/\s+/g,' ').trim().slice(0,240);if(pvc.size>800)pvc.clear();pvc.set(k,v);return v}
function fmtDate(t){const d=new Date(t),n=new Date(),day=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()).getTime(),df=Math.round((day(n)-day(d))/864e5);
 if(df===0)return d.toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'});if(df===1)return'امبارح';if(df<7)return d.toLocaleDateString('ar-EG',{weekday:'long'});return d.toLocaleDateString('ar-EG',{day:'numeric',month:'short',...(d.getFullYear()!==n.getFullYear()?{year:'numeric'}:{})})}
function renderSubs(){const s=$('#subs');s.innerHTML='';if(F.t!=='book')return;const b=S.books.find(x=>x.id===F.v);if(!b)return;
 if(b.p){const pb=S.books.find(x=>x.id===b.p);const c=document.createElement('div');c.className='chip up';c.innerHTML=ic('back')+`<span>${esc(pb?pb.name:'')}</span>`;c.onclick=()=>{F={t:'book',v:b.p};renderAll()};s.appendChild(c)}
 kids(b.id).forEach(k=>{const d=document.createElement('div');d.className='chip';d.innerHTML=ic('folder')+`<span>${esc(k.name)}</span><small>${S.notes.filter(n=>live(n)&&bookIds(k.id).includes(n.book)).length}</small>`;d.onclick=()=>{F={t:'book',v:k.id};open_nb.add(b.id);renderAll()};s.appendChild(d)});
 const a=document.createElement('div');a.className='chip add';a.innerHTML=ic('plus')+'<span>دفتر فرعي</span>';a.onclick=async ()=>{const n=await askText('اسم الدفتر الفرعي');if(n){S.books.push({id:uid(),name:n,p:b.id,u:Date.now()});open_nb.add(b.id);save();renderAll();autosync()}};s.appendChild(a)}
let lastKey='';
function swipeDo(n,kind){if(kind==='pin'){n.pin=n.pin?0:1;n.u=Date.now();save();dirty=true;if(cur&&cur.id===n.id)$('#pin').classList.toggle('on',!!n.pin);renderAll();autosync();toast(n.pin?'اتثبتت فوق':'اتشال التثبيت')}
 else if(kind==='del'){n.tr=Date.now();n.u=Date.now();if(cur&&cur.id===n.id)cur=null;save();renderAll();autosync();toast('اتنقلت للسلة','تراجع',()=>{n.tr=0;n.u=Date.now();save();renderAll();autosync()})}
 else if(kind==='res'){n.tr=0;n.u=Date.now();save();renderAll();autosync();toast('اتسترجعت')}}
function renderList(){if(!window.__nf)try{localStorage.setItem('daftar-F',JSON.stringify(F))}catch(e){}renderSubs();const q=$('#search').value.trim().toLowerCase(),it=$('#items');const so=$('#sort').value||gv('so');
 const name={all:'كل الملاحظات',quick:'وصول سريع',trash:'السلة'}[F.t]||(F.t==='book'?(S.books.find(b=>b.id===F.v)||{}).name:'#'+F.v);$('#ftitle').textContent=name||'';
 const key=F.t+(F.v||'')+q+so,same=key===lastKey;lastKey=key;it.innerHTML='';const nbName=id=>(S.books.find(b=>b.id===id)||{}).name||'';
 const list=S.notes.filter(n=>inFilter(n)&&(!q||(n.title+' '+(n.enc?'':txt(n.html))+' '+n.tags.join(' ')).toLowerCase().includes(q)))
 .sort((a,b)=>(b.pin-a.pin)||(so==='t'?(a.title||'').localeCompare(b.title||'','ar'):so==='c'?(b.c||0)-(a.c||0):b.u-a.u));
 const em=$('#empty');em.hidden=!!list.length;if(!list.length){em.innerHTML=`<svg viewBox="0 0 120 120" fill="none" stroke="var(--g)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="28" y="14" width="64" height="92" rx="10" fill="var(--gs)"/><path d="M42 40h36M42 56h36M42 72h20"/><path d="M86 84l14 14" opacity=".6"/></svg><b>${q?'مفيش نتايج':F.t==='trash'?'السلة فاضية':'لسه مفيش ملاحظات هنا'}</b>${q||F.t==='trash'?'':'اضغط + وابدأ بأول ملاحظة'}${q||F.t==='trash'?'':`<div class="ectas">${S.books.length?'':'<button class="btn" id="ec-nb">أنشئ أول دفتر</button>'}<button class="btn ghost" id="ec-n">ملاحظة جديدة</button></div>`}`;const a=$('#ec-nb'),c=$('#ec-n');if(a)a.onclick=()=>$('#addnb').click();if(c)c.onclick=()=>$('#new').click()}
 list.forEach((n,i)=>{const row=document.createElement('div');row.className='row'+(n.pin&&F.t!=='trash'?' pinned':'');row.style.setProperty('--i',Math.min(i,12));if(same)row.style.animation='none';
  const tg=n.tags.slice(0,2).map(t=>`<span class="tg">${esc(t)}</span>`).join('');
  row.innerHTML=`<div class="act a">${ic(F.t==='trash'?'refresh':'pin')}</div><div class="act b">${ic('trash')}</div><div class="item${cur&&cur.id===n.id&&!selMode&&innerWidth>800?' on':''}${sel.has(n.id)?' sel':''}"><div class="tt"><span>${esc(n.title||'بدون عنوان')}</span>${n.pin?ic('pin'):''}${n.star?ic('star'):''}${n.enc?ic('lock'):''}</div><div class="pv">${esc(preview(n))}</div><div class="m"><span>${fmtDate(n.u)}</span>${F.t==='book'?'':`<span>· ${esc(nbName(n.book))}</span>`}${tg}</div>${selMode?`<div class="ck2">${sel.has(n.id)?ic('check'):''}</div>`:''}</div>`;
  const d=row.querySelector('.item'),A=row.querySelector('.a'),B=row.querySelector('.b');let sx=0,sy=0,dx=0,mode=0,lp=0,pid=0;
  const tog=()=>{sel.has(n.id)?sel.delete(n.id):sel.add(n.id);hap(8);if(!sel.size)setSel(false);else{$('#s-n').textContent=sel.size+' محدد';renderList()}};
  d.onpointerdown=e=>{if(e.button>0)return;sx=e.clientX;sy=e.clientY;dx=0;mode=0;pid=e.pointerId;lp=setTimeout(()=>{lp=0;mode=3;hap(25);if(!selMode){window.rowMenu(n,sx,sy)}else tog()},430)};
  d.onpointermove=e=>{const x=e.clientX-sx,y=e.clientY-sy;if(mode===0&&(Math.abs(x)>9||Math.abs(y)>9)){clearTimeout(lp);lp=0;if(Math.abs(x)>Math.abs(y)&&!selMode){mode=1;d.classList.add('drag');try{d.setPointerCapture(pid)}catch(_){}}else mode=2}
   if(mode===1){dx=F.t==='trash'?Math.max(0,x):x;d.style.transform=`translateX(${dx}px)`;A.style.opacity=dx>0?Math.min(1,dx/60):0;B.style.opacity=dx<0?Math.min(1,-dx/60):0;if(Math.abs(dx)>96&&!d._h){d._h=1;hap(10)}if(Math.abs(dx)<96)d._h=0}};
  const end=e=>{clearTimeout(lp);const m=mode;mode=-1;if(m===1){d.classList.remove('drag');const W=row.offsetWidth;
    if(Math.abs(dx)>96&&e.type==='pointerup'){const kind=F.t==='trash'?'res':dx>0?'pin':'del';d.style.transform=`translateX(${dx>0?W:-W}px)`;setTimeout(()=>swipeDo(n,kind),kind==='pin'?120:200);if(kind==='pin')setTimeout(()=>d.style.transform='',130)}
    else{d.style.transform='';A.style.opacity=B.style.opacity=0}}
   else if(m===0&&e.type==='pointerup'){if(selMode)tog();else{open_(n);setView('ed')}}};
  d.onpointerup=end;d.onpointercancel=end;d.oncontextmenu=e=>{e.preventDefault();if(mode!==3&&mode!==1&&!selMode){clearTimeout(lp);lp=0;mode=3;hap(25);window.rowMenu(n,e.clientX||sx,e.clientY||sy)}};
  it.appendChild(row)})}
function setSel(on){selMode=on;if(!on)sel.clear();document.body.classList.toggle('selmode',on);$('#selbar').hidden=!on;$('#s-n').textContent=sel.size+' محدد';renderList()}
// scroll behaviours: elevation, fab, pull-to-refresh
(()=>{const sc=$('#scroll'),bar=$('#list .bar'),fab=$('#new');let last=0;
 sc.addEventListener('scroll',()=>{const t=sc.scrollTop;bar.classList.toggle('el',t>4);if(t>last+6&&t>80)fab.classList.add('h');else if(t<last-6)fab.classList.remove('h');last=t},{passive:true});
 let y0=0,pull=0,act=false;const p=$('#ptr');
 sc.addEventListener('touchstart',e=>{if(sc.scrollTop<=0&&!selMode){y0=e.touches[0].clientY;act=true;pull=0}else act=false},{passive:true});
 sc.addEventListener('touchmove',e=>{if(!act)return;const dy=e.touches[0].clientY-y0;if(dy>0&&sc.scrollTop<=0){pull=Math.min(dy*.45,90);p.style.opacity=Math.min(1,pull/50);p.style.transform=`translateY(${pull+8}px) rotate(${pull*4}deg)`;$('#items').style.transform=`translateY(${pull*.5}px)`;$('#items').style.transition='none'}},{passive:true});
 const rel=async()=>{if(!act)return;act=false;const go=pull>60;pull=0;$('#items').style.transition='transform .3s var(--ease)';$('#items').style.transform='';
  if(go){p.style.transform='translateY(52px)';p.classList.add('spin');hap(15);window.__manual=1;try{if(tok&&Date.now()<tokExp||localStorage.getItem('daftar-signed')){await getToken(false);await doSync()}else toast('سجّل دخول جوجل من القايمة الأول')}catch(e){toast('فشلت المزامنة')}p.classList.remove('spin');setTimeout(()=>{window.__manual=0},1500)}
  p.style.opacity=0;p.style.transform='translateY(0)'};sc.addEventListener('touchend',rel);sc.addEventListener('touchcancel',rel)})();
// ===== edge gestures: drawer + swipe back =====
(()=>{const side=$('#side'),scrim=$('#scrim'),ed=$('#ed'),list=$('#list'),b=document.body;let m=0,sx=0,sy=0,dx=0,W=0,t0=0,st=0;const SW=()=>Math.min(innerWidth*.84,330);
 addEventListener('touchstart',e=>{if(innerWidth>800||e.touches.length!==1||!$('#modal').hidden||setOpen){m=0;return}const t=e.touches[0];sx=t.clientX;sy=t.clientY;dx=0;t0=Date.now();st=0;const v=b.dataset.v;
  if(b.classList.contains('drawer')){m=2;W=SW()}else if(v==='list'&&!selMode&&sx>innerWidth-24){m=1;W=SW()}else if(v==='ed'&&(sx<24||sx>innerWidth-24||t.target.closest('#top'))){m=3;W=innerWidth}else m=0},{passive:true});
 addEventListener('touchmove',e=>{if(!m)return;const t=e.touches[0];dx=t.clientX-sx;const dy=t.clientY-sy;if(!st){if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.3)st=1;else if(Math.abs(dy)>12){m=0;return}else return;b.classList.add('dragging')}
  if(m===1){const p=Math.max(0,Math.min(1,-dx/W));side.style.transform=`translateX(${(1-p)*105}%)`;scrim.style.opacity=p;scrim.style.pointerEvents='auto'}
  else if(m===2){const o=Math.max(0,Math.min(W,dx));side.style.transform=`translateX(${o}px)`;scrim.style.opacity=1-o/W}
  else if(m===3){const o=Math.max(-W,Math.min(0,dx));ed.style.transform=`translateX(${o}px)`;list.style.transform=`translateX(${22*(1+o/W)}%)`;list.style.filter=`brightness(${.88+.12*(-o/W)})`}
  if(e.cancelable)e.preventDefault()},{passive:false});
 const fin=()=>{if(!m||!st){m=0;return}const v=Math.abs(dx)/Math.max(1,Date.now()-t0);b.classList.remove('dragging');[side,scrim,ed,list].forEach(x=>{x.style.transform='';x.style.opacity='';x.style.filter='';x.style.pointerEvents=''});
  if(m===1){(-dx>W*.35||v>.5&&dx<0)?b.classList.add('drawer'):b.classList.remove('drawer')}
  else if(m===2){(dx>W*.3||v>.5&&dx>0)?b.classList.remove('drawer'):0}
  else if(m===3){if(-dx>W*.33||v>.5&&dx<0)$('#back').click()}
  m=0;st=0};addEventListener('touchend',fin);addEventListener('touchcancel',fin)})();
// ===== editor chrome =====
const ed_=$('#ed');let ft;
['focusin'].forEach(ev=>ed_.addEventListener(ev,e=>{if(e.target.closest('#body,#title,#tags,#bar')){clearTimeout(ft);ed_.classList.add('editing')}}));
ed_.addEventListener('focusout',()=>{clearTimeout(ft);ft=setTimeout(()=>{if(!ed_.contains(document.activeElement)||!document.activeElement.closest('#body,#title,#tags'))ed_.classList.remove('editing')},180)});
K.blk=()=>{const s=getSelection(),r=s.rangeCount?s.getRangeAt(0).cloneRange():null;const o=[['','فقرة عادية'],['H1','عنوان كبير'],['H2','عنوان متوسط'],['H3','عنوان صغير'],['BLOCKQUOTE','اقتباس'],['PRE','كود']];
 modal('<h3>نمط الفقرة</h3>'+o.map(([k,l])=>`<div class="opt" data-bk="${k}">${ic('type')}<span>${l}</span></div>`).join(''));
 $$('#mbox [data-bk]').forEach(d=>d.onclick=()=>{closeM();setTimeout(()=>{body().focus();if(r){const s=getSelection();s.removeAllRanges();s.addRange(r)}document.execCommand('formatBlock',false,d.dataset.bk||'DIV');later()},80)})};
// ripple + haptic on taps
document.addEventListener('pointerdown',e=>{const t=e.target.closest('.ib,.nb,#bar button,.chip,.box button,.opt,.fab,.syncbox button,.btnrow button');if(!t||!gv('an'))return;
 const r=t.getBoundingClientRect(),s=Math.max(r.width,r.height)*2.2,x=document.createElement('span');x.className='rip';x.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;if(getComputedStyle(t).position==='static')t.style.position='relative';t.appendChild(x);setTimeout(()=>x.remove(),600);
 if(t.matches('.fab,#bar button,.ib'))hap(6)},true);
// new-note FAB / star / pin feedback
['#star','#pin'].forEach(s=>$(s).addEventListener('click',()=>hap(12)));
// ===== settings =====
const SC=(h,t)=>`<div class="card"><h4>${t}</h4>${h}</div>`;
const seg=(k,o)=>`<div class="seg">${o.map(([v,l])=>`<button data-sk="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
const tgl=(k,t,s)=>`<div class="set" data-tk="${k}"><div class="tx">${t}${s?`<small>${s}</small>`:''}</div><div class="tg2"></div></div>`;
function openSettings(){const el=$('#settings');
 el.innerHTML=`<div class="hd"><button class="ib" id="st-b">${ic('back')}</button><h2>الإعدادات والتخصيص</h2></div><div class="bd">`+
 SC(`<div class="sw">${THEMES.map(([k,n,bg,ac,fg])=>`<button data-sk="th" data-v="${k}" style="background:${k==='auto'?'linear-gradient(135deg,#faf7f0 50%,#17191a 50%)':bg};color:${k==='auto'?'#888':fg}"><i style="background:${ac}"></i>${n}</button>`).join('')}</div>`,'الشكل العام')+
 SC(`<div class="dots2"><button data-sk="ac" data-v="" style="background:var(--bg);color:var(--fg)">${ic('palette')}</button>${ACC.map(c=>`<button data-sk="ac" data-v="${c}" style="background:${c}"></button>`).join('')}<button data-cust style="background:conic-gradient(red,yellow,lime,aqua,blue,magenta,red)"><input type="color" id="st-col" value="#2f6f5e"></button></div>`,'لون التطبيق')+
 SC(`<div class="fonts">${FONTS.map(([k,n,f])=>`<button data-sk="ff" data-v="${k}" style="font-family:${f},'IBM Plex Sans Arabic',sans-serif">${n}</button>`).join('')}</div>
  <div class="set"><div class="tx">حجم الخط<small id="v-fs"></small></div></div><input type="range" id="r-fs" min="13" max="28" step="1">
  <div class="set"><div class="tx">المسافة بين السطور<small id="v-lh"></small></div></div><input type="range" id="r-lh" min="1.3" max="2.5" step="0.1">
  <div class="set"><div class="tx">عرض الكتابة</div>${seg('lw',[['wide','كامل'],['narrow','متوسط']])}</div><div class="prev"><b>عنوان تجريبي</b>دفتر هو مكان ملاحظاتك. ده شكل الكتابة بالخط والحجم اللي اخترتهم.</div>`,'الخط والكتابة')+
 SC(`<div class="set"><div class="tx">شكل القايمة</div></div><div class="btnrow"><button id="st-view">اختار شكل العرض</button></div><div class="set"><div class="tx">معاينة النص</div></div>${seg('pv',[[0,'بدون'],[1,'سطر'],[2,'سطرين'],[3,'٣ سطور']])}
  <div class="set"><div class="tx">استدارة الزوايا<small id="v-rd"></small></div></div><input type="range" id="r-rd" min="0" max="28" step="2"><div class="set"><div class="tx">الترتيب الافتراضي</div></div>${seg('so',[['u','آخر تعديل'],['c','الإنشاء'],['t','العنوان']])}`,'القايمة')+
 SC(tgl('ro','فتح الملاحظات للقراءة بس','اضغط أيقونة القلم فوق عشان تعدّل (بيمنع التعديل بالغلط)')+tgl('an','الحركة والانتقالات','الأنيميشن والتموّجات')+tgl('hp','الاهتزاز الخفيف','عند اللمس الطويل والأزرار'),'التجربة')+
 SC(`<div class="btnrow"><button id="st-lock">${AL()?'شيل قفل التطبيق':'اقفل التطبيق برقم سري'}</button><button id="st-exp">نسخة احتياطية</button><button id="st-tr">تفريغ السلة</button></div>`,'الأمان والبيانات')+
 SC(`<div class="set"><div class="tx">نوته · الإصدار 4<small>ملاحظاتك على جهازك وفي مساحة التطبيق المخفية بجوجل درايف بتاعك. مفيش سيرفر ولا اشتراك.</small></div></div>`,'عن التطبيق')+`</div>`;
 const mark=()=>{$$('#settings [data-sk]').forEach(b=>b.classList.toggle('on',String(gv(b.dataset.sk))===b.dataset.v));$$('#settings [data-tk]').forEach(r=>r.querySelector('.tg2').classList.toggle('on',!!gv(r.dataset.tk)));
  $('#v-fs').textContent=gv('fs')+'px';$('#v-lh').textContent=gv('lh');$('#v-rd').textContent=gv('rd')+'px';$('#r-fs').value=gv('fs');$('#r-lh').value=gv('lh');$('#r-rd').value=gv('rd');const c=$('#st-col');if(gv('ac'))c.value=gv('ac')};mark();
 el.onclick=e=>{const b=e.target.closest('[data-sk]');if(b){let v=b.dataset.v;if(/^\d+$/.test(v)&&b.dataset.sk==='pv')v=+v;setSet(b.dataset.sk,v);if(b.dataset.sk==='so'){$('#sort').value=v;renderList()}hap(8);mark();return}
  const t=e.target.closest('[data-tk]');if(t){setSet(t.dataset.tk,gv(t.dataset.tk)?0:1);mark();return}};
 [['fs','r-fs',1],['lh','r-lh',1],['rd','r-rd',1]].forEach(([k,id])=>{$('#'+id).oninput=e=>{setSet(k,+e.target.value);mark()}});
 $('#st-col').oninput=e=>{setSet('ac',e.target.value);mark()};$('#st-b').onclick=closeSettings;
 $('#st-exp').onclick=()=>$('#exp').click();$('#st-tr').onclick=async ()=>{if(!S.notes.some(n=>n.tr)){toast('السلة فاضية');return}if(!(await askYes('تمسح كل الملاحظات اللي في السلة نهائي؟')))return;S.notes.filter(n=>n.tr).forEach(n=>S.deleted[n.id]=Date.now());S.notes=S.notes.filter(n=>!n.tr);save();renderAll();autosync();toast('اتفضّت السلة')};
 $('#st-lock').onclick=async()=>{if(AL()){if((await askYes('تشيل القفل؟'))){localStorage.removeItem('daftar-al');$('#st-lock').textContent='اقفل التطبيق برقم سري'}return}const pw=await askText('الرقم السري للتطبيق','',true);if(!pw)return;const s=crypto.getRandomValues(new Uint8Array(16)),k=await key(pw,s);localStorage.setItem('daftar-al',JSON.stringify({s:b64(s),v:await enc(k,s,'ok')}));$('#st-lock').textContent='شيل قفل التطبيق';toast('القفل شغال')};
 setOpen=true;setView('list');void el.offsetWidth;el.classList.add('open')}
function closeSettings(){setOpen=false;$('#settings').classList.remove('open')}
$('#set').onclick=()=>{if(innerWidth<=800)document.body.classList.remove('drawer');openSettings()};
// ===== boot =====
ST.so&&($('#sort').value=ST.so);applySet();
const sp=setInterval(()=>{if($('#items').children.length||$('#empty').innerHTML){clearInterval(sp);setTimeout(()=>$('#splash').classList.add('gone'),100)}},80);setTimeout(()=>$('#splash').classList.add('gone'),3000);
// ===== boxed collapsible blocks: three-dot menu, copy =====
function copyText(t){const done=()=>toast('اتنسخ'),fail=()=>toast('مقدرتش أنسخ، حدد النص وانسخه بإيدك');const fb=()=>{const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';document.body.appendChild(a);a.focus();a.select();a.setSelectionRange(0,a.value.length);let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();ok?done():fail()};if(!t)return toast('الصندوق فاضي');fb()}

// ===== app-styled dialogs (replace the browser's prompt/confirm) =====
(()=>{const oc=closeM;closeM=function(){const r=window.__ask;if(r){window.__ask=null;r(null)}return oc.apply(this,arguments)};
 window.askText=function(msg,def,pw){return new Promise(res=>{let t=String(msg||''),ph='';const m=t.match(/^(.*?)\s*\((.*)\)\s*$/);if(m){t=m[1];ph=m[2]}
  clearTimeout(window.__askT);
  modal(`<h3>${esc(t)}</h3><input id="ak-i" class="ak" type="${pw?'password':'text'}" ${pw?'autocomplete="new-password" dir="ltr"':''} placeholder="${esc(ph)}" style="width:100%"><button class="p" id="ak-ok" style="margin-top:14px;width:100%">تمام</button><button id="ak-no" style="margin-top:8px;width:100%;padding:12px">إلغاء</button>`);
  const I=$('#ak-i');I.value=def||'';window.__ask=res;
  const done=v=>{if(window.__ask!==res)return;window.__ask=null;closeM();res(v)};
  $('#ak-ok').onclick=()=>done(I.value);$('#ak-no').onclick=()=>done(null);
  I.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();done(I.value)}});
  setTimeout(()=>{I.focus();I.select&&I.select()},350)})};
 window.askYes=function(msg){return new Promise(res=>{const s=String(msg||'');const danger=/مسح|تمسح|حذف|تشيل|نهائي/.test(s);
  modal(`<h3>${esc(s==='تمام؟'?'متأكد؟':s)}</h3><button class="p${danger?' dng':''}" id="ay-ok" style="margin-top:14px;width:100%${danger?';background:var(--dng,#c0392b);color:#fff':''}">تأكيد</button><button id="ay-no" style="margin-top:8px;width:100%;padding:12px">إلغاء</button>`);
  window.__ask=res;const done=v=>{if(window.__ask!==res)return;window.__ask=null;closeM();res(v)};
  $('#ay-ok').onclick=()=>done(true);$('#ay-no').onclick=()=>done(false)})};
 // askYes resolves false (not null) when dismissed
 const ay=window.askYes;window.askYes=m=>ay(m).then(v=>!!v);
})();
// keep sheets above the on-screen keyboard
(()=>{const v=window.visualViewport;if(!v)return;const f=()=>document.documentElement.style.setProperty('--kb',Math.max(0,Math.round(innerHeight-v.height-v.offsetTop))+'px');v.addEventListener('resize',f);v.addEventListener('scroll',f)})();

// ===== link tap menu: open or copy =====
window.linkMenu=function(h,t){const sh=String(h).replace(/^https?:\/\//,'');
 modal(`<h3>${esc((t||'').trim()||'رابط')}</h3><div dir="ltr" style="opacity:.6;font-size:13px;word-break:break-all;margin:-4px 0 12px">${esc(sh)}</div><button class="p" id="lk-o" style="width:100%">فتح الموقع</button><button id="lk-c" style="margin-top:8px;width:100%;padding:12px">نسخ الرابط</button>`);
 $('#lk-o').onclick=()=>{closeM();try{NAT?NAT.open(h):window.open(h,'_blank','noopener')}catch(e){window.open(h,'_blank','noopener')}};
 $('#lk-c').onclick=()=>{closeM();copyText(h)}};
