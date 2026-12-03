'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
window.__F0=localStorage.getItem('daftar-F');window.__nf=1;
let db,S={notes:[],books:[],deleted:{}},cur=null,F={t:'all'},tok=null,tokExp=0,dirty=false,t1,curSp=localStorage.getItem('daftar-sp')||'';
const kv=(m,k,v)=>new Promise((r,j)=>{const t=db.transaction('kv',m==='get'?'readonly':'readwrite').objectStore('kv');const q=m==='get'?t.get(k):t.put(v,k);q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const save=()=>kv('put','state',S);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent||''};
function mig(){const WS='جرّب قائمة مهام';if(S.books.some(b=>b.id==='all-default')){S.books=S.books.filter(b=>b.id!=='all-default');S.deleted['ball-default']=S.deleted['ball-default']||Date.now()}
 S.books=S.books.filter(b=>!S.deleted['b'+b.id]);
 S.notes.forEach(n=>{if(n.book&&!S.books.find(b=>b.id===n.book))n.book=''});
 const w=S.notes.filter(n=>n.title==='أهلاً في نوته'&&(n.html||'').includes(WS));w.forEach(n=>{S.deleted[n.id]=Date.now()});S.notes=S.notes.filter(n=>!w.includes(n))}
function setView(v){document.body.dataset.v=v}
const ic=(n,c='')=>`<svg class="i ${c}"><use href="#i-${n}"/></svg>`;
const status=m=>$('#status').textContent=m;
const ST=(()=>{try{return JSON.parse(localStorage.getItem('daftar-set')||'{}')}catch(e){return{}}})();
function applySet(){const th=ST.th||'auto';document.body.dataset.th=th==='auto'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):th;
 document.body.dataset.ff=ST.ff||'sans';document.body.dataset.lw=ST.lw||'wide';document.documentElement.style.setProperty('--fs',(ST.fs||17)+'px')}
const setSet=(k,v)=>{ST[k]=v;localStorage.setItem('daftar-set',JSON.stringify(ST));applySet()};
// ---------- crypto ----------
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function key(pw,salt){const m=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function enc(k,salt,html){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(html));return{s:b64(salt),iv:b64(iv),ct:b64(ct)}}
async function dec(k,e){return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(e.iv)},k,ub64(e.ct)))}
const keys={};
// ---------- filters / render ----------
const live=n=>!n.tr;
const kids=id=>S.books.filter(b=>b.p===id);
const bookIds=id=>[id,...kids(id).flatMap(k=>bookIds(k.id))];
function inFilter(n){if(F.t==='trash')return !!n.tr;if(n.tr)return false;
 if(F.t==='quick')return !!n.star;if(F.t==='book')return n.book===F.v;if(F.t==='tag')return n.tags.includes(F.v);return true}
const open_nb=new Set(JSON.parse(localStorage.getItem('daftar-open')||'[]'));
function renderSide(){const nb=$('#nbs');nb.innerHTML='';
 const walk=(p,d)=>S.books.filter(b=>(b.p||null)===p).forEach(b=>{const c=S.notes.filter(n=>live(n)&&bookIds(b.id).includes(n.book)).length,ks=kids(b.id).length,op=open_nb.has(b.id);
  const r=document.createElement('div');r.className='nb'+(F.t==='book'&&F.v===b.id?' on':'');r.style.paddingInlineStart=(9+d*16)+'px';
  r.innerHTML=`<span><span class="arr" data-arr="${b.id}">${ks?(op?'▾':'◂'):''}</span>📁 ${esc(b.name)}</span><span>${c} <a class="dots" data-nbm="${b.id}">⋯</a></span>`;
  r.onclick=e=>{if(e.target.dataset.nbm){e.stopPropagation();nbMenu(b,e);return}if(e.target.dataset.arr){e.stopPropagation();op?open_nb.delete(b.id):open_nb.add(b.id);localStorage.setItem('daftar-open',JSON.stringify([...open_nb]));renderSide();return}
   F={t:'book',v:b.id};open_nb.add(b.id);renderAll();setView('list')};nb.appendChild(r);if(op)walk(b.id,d+1)});
 walk(null,0);
 $('#c-all').textContent=S.notes.filter(live).length;$('#c-quick').textContent=S.notes.filter(n=>live(n)&&n.star).length;$('#c-trash').textContent=S.notes.filter(n=>n.tr).length||'';
 const tags={};S.notes.filter(live).forEach(n=>n.tags.forEach(t=>tags[t]=(tags[t]||0)+1));
 $('#tagl').innerHTML=Object.keys(tags).sort().map(t=>`<div class="nb${F.t==='tag'&&F.v===t?' on':''}" data-tag="${esc(t)}"><span>#${esc(t)}</span><span>${tags[t]}</span></div>`).join('')||'<div class="h">لسه مفيش وسوم</div>';
 $$('[data-tag]').forEach(e=>e.onclick=()=>{F={t:'tag',v:e.dataset.tag};renderAll();setView('list')});
 $$('[data-f]').forEach(e=>{e.classList.toggle('on',F.t===e.dataset.f);e.onclick=()=>{F={t:e.dataset.f};renderAll();setView('list')}});
 $('#nbsel').innerHTML=S.books.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join('')}
function preview(n){return n.enc?'مقفولة':txt(n.html).slice(0,70)}
const sel=new Set();let selMode=false;
function setSel(on){selMode=on;if(!on)sel.clear();document.body.classList.toggle('selmode',on);$('#selbar').hidden=!on;$('.top').hidden=on;$('#s-n').textContent=sel.size+' محدد';renderList()}
function renderSubs(){const s=$('#subs');s.innerHTML='';if(F.t!=='book'){return}const b=S.books.find(x=>x.id===F.v);if(!b)return;
 if(b.p){const pb=S.books.find(x=>x.id===b.p);const c=document.createElement('div');c.className='crumb';c.textContent='→ '+(pb?pb.name:'');c.onclick=()=>{F={t:'book',v:b.p};renderAll()};s.appendChild(c)}
 kids(b.id).forEach(k=>{const d=document.createElement('div');d.className='sub';d.innerHTML=`<span>📁 ${esc(k.name)}</span><span>${S.notes.filter(n=>live(n)&&bookIds(k.id).includes(n.book)).length}</span>`;d.onclick=()=>{F={t:'book',v:k.id};open_nb.add(b.id);renderAll()};s.appendChild(d)});
 const a=document.createElement('div');a.className='sub add';a.textContent='+ دفتر فرعي';a.onclick=async ()=>{const n=await askText('اسم الدفتر الفرعي');if(n){S.books.push({id:uid(),name:n,p:b.id,u:Date.now()});open_nb.add(b.id);save();renderAll();autosync()}};s.appendChild(a)}
function renderList(){renderSubs();const q=$('#search').value.trim().toLowerCase(),it=$('#items');it.innerHTML='';const so=$('#sort').value;
 const name={all:'كل الملاحظات',quick:'وصول سريع',trash:'سلة المحذوفات (بتتمسح بعد 30 يوم)'}[F.t]||(F.t==='book'?(S.books.find(b=>b.id===F.v)||{}).name:'#'+F.v);$('#ftitle').textContent=name;
 S.notes.filter(n=>inFilter(n)&&(!q||(n.title+' '+(n.enc?'':txt(n.html))+' '+n.tags.join(' ')).toLowerCase().includes(q)))
 .sort((a,b)=>(b.pin-a.pin)||(so==='t'?(a.title||'').localeCompare(b.title||''):so==='c'?(b.c||0)-(a.c||0):b.u-a.u)).forEach(n=>{const d=document.createElement('div');d.className='item'+(cur&&cur.id===n.id&&!selMode?' on':'')+(sel.has(n.id)?' sel':'');
 d.innerHTML=(selMode?`<span class="ck2">${sel.has(n.id)?'✓':''}</span>`:'')+`<b>${n.pin?'📌 ':''}${n.star?'⭐ ':''}${n.enc?'🔒 ':''}${esc(n.title||'بدون عنوان')}</b><small>${esc(preview(n))}</small>`;let lp,moved=false;const tog=()=>{sel.has(n.id)?sel.delete(n.id):sel.add(n.id);if(!sel.size)setSel(false);else{$('#s-n').textContent=sel.size+' محدد';renderList()}};
 d.onpointerdown=()=>{moved=false;lp=setTimeout(()=>{lp=0;if(!selMode){sel.add(n.id);setSel(true);navigator.vibrate&&navigator.vibrate(30)}else tog();lpDone=1},500)};
 d.onpointermove=()=>{moved=true};d.onpointerup=d.onpointerleave=d.onpointercancel=()=>{if(lp){clearTimeout(lp);lp=0}};
 d.oncontextmenu=e=>e.preventDefault();
 d.onclick=()=>{if(lpDone){lpDone=0;return}if(selMode)tog();else{open_(n);setView('ed')}};it.appendChild(d)})}
let lpDone=0;
function renderAll(){renderSide();renderList()}
function words(h){const t=txt(h).trim();return t?t.split(/\s+/).length:0}
function updInfo(){if(!cur)return;const h=$('#body').innerHTML;$('#info').textContent=`${words(h)} كلمة · ${txt(h).length} حرف · آخر تعديل ${new Date(cur.u).toLocaleString('ar-EG')}`}
async function open_(n){await commit();cur=n;$('#title').value=n.title;$('#tags').value=n.tags.join(', ');$('#nbsel').value=n.book;
 const L=!!n.enc&&!keys[n.id];$('#locked').hidden=!L;
 if(n.enc&&keys[n.id]){try{$('#body').innerHTML=await dec(keys[n.id].k,n.enc)}catch(e){$('#body').innerHTML=''}}else $('#body').innerHTML=n.enc?'':n.html;if(window.migBoxes)migBoxes($('#body'));
 $('#body').dir=n.dir||'auto';$('#body').contentEditable=!n.tr;$('#title').disabled=!!n.tr;$('#lk').innerHTML=ic(n.enc?'unlock':'lock');$('#star').classList.toggle('on',!!n.star);$('#pin').classList.toggle('on',!!n.pin);
 bindCk();updInfo();renderList()}
// ---------- save ----------
async function commit(){if(!cur||cur.tr||(cur.enc&&!keys[cur.id]))return;const h=$('#body').innerHTML,tt=$('#title').value,tg=$('#tags').value.split(/[,،]/).map(x=>x.trim().replace(/^#/,'')).filter(Boolean),bk=$('#nbsel').value;
 let plain=cur.enc?null:cur.html;const same=cur.title===tt&&cur.tags.join()===tg.join()&&cur.book===bk&&(cur.enc?!bodyChanged:plain===h);if(same)return;
 if(!cur.enc){const v=cur.ver=cur.ver||[];if(cur.html&&(!v.length||Date.now()-v[v.length-1].t>300000)){v.push({t:Date.now(),title:cur.title,html:cur.html});if(v.length>5)v.shift()}cur.html=h}
 else{cur.enc=await enc(keys[cur.id].k,keys[cur.id].salt,h);bodyChanged=false}
 cur.title=tt;cur.tags=tg;cur.book=bk;cur.u=Date.now();await save();dirty=true;renderAll();updInfo()}
let bodyChanged=false;
const later=()=>{bodyChanged=true;clearTimeout(t1);t1=setTimeout(async()=>{await commit();autosync()},800)};
['#title','#tags','#body'].forEach(s=>$(s).addEventListener('input',later));$('#nbsel').onchange=()=>{later()};$('#search').oninput=renderList;$('#sort').onchange=renderList;
function newNote(o={}){const n={id:uid(),title:'',html:'',tags:[],book:F.t==='book'?F.v:'',pin:0,star:0,u:Date.now(),c:Date.now(),tr:0,...o};S.notes.push(n);save();return n}
$('#new').onclick=async()=>{if(F.t==='trash')F={t:'all'};const n=newNote(F.t==='tag'?{tags:[F.v]}:{});await open_(n);renderAll();setView('ed');$('#title').focus()};
async function trash(){if(!cur)return;await commit();cur.tr=Date.now();cur.u=Date.now();await save();cur=null;$('#title').value='';$('#body').innerHTML='';renderAll();setView('list');autosync()}
$('#pin').onclick=async()=>{if(cur){cur.pin=cur.pin?0:1;cur.u=Date.now();await save();$('#pin').classList.toggle('on',!!cur.pin);renderAll();dirty=true;autosync()}};
$('#star').onclick=async()=>{if(cur){cur.star=cur.star?0:1;cur.u=Date.now();await save();$('#star').classList.toggle('on',!!cur.star);renderAll();autosync()}};
$('#menu').onclick=()=>setView('side');$('#back').onclick=()=>setView('list');
$('#s-x2').onclick=()=>setSel(false);$('#s-all').onclick=()=>{$$('#items .item').length;S.notes.filter(n=>inFilter(n)).forEach(n=>sel.add(n.id));setSel(true)};
$('#s-del').onclick=async()=>{if(!sel.size||!(await askYes('نقل '+sel.size+' ملاحظة للسلة؟')))return;S.notes.forEach(n=>{if(sel.has(n.id)){n.tr=F.t==='trash'?n.tr:Date.now();n.u=Date.now()}});if(cur&&sel.has(cur.id))cur=null;await save();setSel(false);renderAll();autosync()};
$('#s-star').onclick=async()=>{S.notes.forEach(n=>{if(sel.has(n.id)){n.star=n.star?0:1;n.u=Date.now()}});await save();setSel(false);renderAll();autosync()};
$('#s-mv').onclick=()=>{modal(`<h3>نقل إلى دفتر</h3>`+S.books.map(b=>`<div class="nb" data-mv="${b.id}"><span>${esc(b.name)}</span></div>`).join(''));$$('[data-mv]').forEach(d=>d.onclick=async()=>{S.notes.forEach(n=>{if(sel.has(n.id)){n.book=d.dataset.mv;n.u=Date.now()}});closeM();await save();setSel(false);renderAll();autosync()})};
// ---------- notebooks ----------
$('#addnb').onclick=async ()=>{const n=await askText('اسم الدفتر الرئيسي (مثلاً: أوراقي، مهامي)');if(n){S.books.push({id:uid(),name:n,u:Date.now(),sp:curSp||undefined});save();renderAll();autosync()}};
function nbMenu(b,e){menu([['دفتر فرعي جديد',async ()=>{const n=await askText('اسم الدفتر الفرعي');if(n){S.books.push({id:uid(),name:n,p:b.id,u:Date.now()});save();renderAll();autosync()}}],
 ...(b.id==='all-default'?[]:[['تغيير الاسم',async ()=>{const n=await askText('اسم جديد',b.name);if(n){b.name=n;b.u=Date.now();save();renderAll();autosync()}}],
 ['مسح الدفتر (الملاحظات هتفضل من غير دفتر)',async ()=>{if(!(await askYes('تمام؟')))return;const ids=bookIds(b.id);S.notes.forEach(x=>{if(ids.includes(x.book)){x.book='';x.u=Date.now()}});S.books=S.books.filter(x=>!ids.includes(x.id));ids.forEach(i=>S.deleted['b'+i]=Date.now());save();F={t:'all'};renderAll();autosync()}]])],e.clientX,e.clientY)}
// ---------- menu / modal ----------
function menu(items,x,y){const m=$('#menu2');m.innerHTML='';items.forEach(([l,f])=>{const d=document.createElement('div');d.textContent=l;d.onclick=()=>{m.hidden=true;f()};m.appendChild(d)});
 m.hidden=false;m.style.left=Math.max(4,Math.min(x,innerWidth-210))+'px';m.style.top=Math.max(4,Math.min(y,innerHeight-items.length*38-10))+'px'}
document.addEventListener('click',e=>{if(!e.target.closest('#menu2')&&!e.target.dataset.nbm&&e.target.id!=='more')$('#menu2').hidden=true},true);
/* modal in ux.js */
// ---------- toolbar ----------
const body=()=>$('#body');
let selR=null;
document.addEventListener('selectionchange',()=>{const s=getSelection();if(s.rangeCount){const r=s.getRangeAt(0);if($('#body').contains(r.commonAncestorContainer))selR=r.cloneRange()}});
function ins(h){const b=body();b.focus();const s=getSelection();s.removeAllRanges();if(selR&&b.contains(selR.commonAncestorContainer))s.addRange(selR);else{const r=document.createRange();r.selectNodeContents(b);r.collapse(false);s.addRange(r)}
 if(!document.execCommand('insertHTML',false,h)){b.insertAdjacentHTML('beforeend',h)}selR=s.rangeCount?s.getRangeAt(0).cloneRange():null;later()}
$$('[data-c]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>{body().focus();document.execCommand(b.dataset.c);later()}});
$('#blk').onchange=e=>{body().focus();document.execCommand('formatBlock',false,e.target.value||'DIV');e.target.value='';later()};
const K={hl(){const s=getSelection();if(!s.rangeCount||s.isCollapsed)return;const m=s.anchorNode.parentElement.closest('mark');if(m){document.execCommand('removeFormat')}else document.execCommand('insertHTML',false,'<mark>'+esc(s.toString())+'</mark>');later()},
 check(){ins('<div class="ck"><input type="checkbox"><span>&nbsp;</span></div>');bindCk()},
 async link(){const s=getSelection(),t=s.toString();const u=await askText('الرابط');if(!u)return;if(t)document.execCommand('createLink',false,u);else ins(`<a href="${esc(u)}">${esc(u)}</a>`);later()},
 img(){NP()?NAT.pick('image','i'):$('#imgfile').click()},att(){NP()?NAT.pick('any','a'):$('#attfile').click()},
 tbl(){ins('<table><tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr><tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr></table><div><br></div>')},
 hr(){ins('<hr><div><br></div>')},date(){ins(esc(new Date().toLocaleString('ar-EG')))},
 fold(){ins('<details open><summary>عنوان</summary><div>المحتوى</div></details><div><br></div>')},
 dir(){if(!cur)return;cur.dir=body().dir==='rtl'?'ltr':'rtl';body().dir=cur.dir;cur.u=Date.now();save()},
 undo(){body().focus();document.execCommand('undo')},redo(){body().focus();document.execCommand('redo')}};
$$('[data-k]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>K[b.dataset.k]()});
async function shrink(file,max=1600){
 const rd=f=>new Promise((r,j)=>{const x=new FileReader;x.onload=()=>r(x.result);x.onerror=()=>j(new Error('read'));x.readAsDataURL(f)});
 let src;try{src=await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){src=await new Promise(async(r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>j(new Error('decode'));i.src=await rd(file)})}
 const w=src.width||src.naturalWidth,h=src.height||src.naturalHeight;let out;
 for(const [m,q] of [[max,.82],[1280,.75],[1000,.7],[800,.65]]){const k=Math.min(1,m/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(src,0,0,c.width,c.height);out=c.toDataURL('image/jpeg',q);if(out.length<1.2e6)break}
 if(src.close)src.close();return out}
async function addImgs(files){let ok=0,bad=0;for(const f of [...files]){if(f.type&&!f.type.startsWith('image/')){bad++;continue}try{ins(`<img src="${await shrink(f)}"><div><br></div>`);ok++}catch(e){bad++}}
 if(bad)toast(ok?'بعض الصور ماتضافتش':'مقدرتش أضيف الصورة (الصيغة مش مدعومة)');else if(ok)toast(ok>1?'اتضافت '+ok+' صور':'اتضافت الصورة')}
$('#imgfile').onchange=async e=>{await addImgs(e.target.files);e.target.value=''};
const NP=()=>{try{return typeof NAT!=='undefined'&&NAT&&typeof NAT.pick==='function'}catch(e){return false}};
const MT={pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',txt:'text/plain',doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',ppt:'application/vnd.ms-powerpoint',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',zip:'application/zip',mp3:'audio/mpeg',mp4:'video/mp4',csv:'text/csv',apk:'application/vnd.android.package-archive'};
const mimeOf=(name,m)=>(m&&m!=='application/octet-stream'?m:MT[(name.split('.').pop()||'').toLowerCase()]||m||'application/octet-stream');
function addAtt(name,mime,dataUrl){const m=mimeOf(name,mime),d='data:'+m+';base64,'+dataUrl.split(',')[1];ins(`<a class="att" download="${esc(name)}" data-mime="${esc(m)}" href="${d}">📎 ${esc(name)}</a>&nbsp;`);bindCk&&0}
$('#attfile').onchange=async e=>{for(const f of e.target.files){if(f.size>8e6){toast(f.name+' أكبر من 8 ميجا');continue}const d=await new Promise(r=>{const x=new FileReader;x.onload=()=>r(x.result);x.readAsDataURL(f)});addAtt(f.name,f.type,d)}e.target.value=''};
// native picker results
const PK={};window.__pk=(fid,pid,name,mime,i,tot,chunk)=>{const o=PK[fid]||(PK[fid]={n:name,m:mime,p:[],c:0});o.p[i]=chunk;if(++o.c<tot)return;delete PK[fid];const b64=o.p.join(''),m=mimeOf(o.n,o.m);
 if(pid==='i'||m.startsWith('image/')&&pid!=='a'){fetch('data:'+m+';base64,'+b64).then(r=>r.blob()).then(bl=>addImgs([new File([bl],o.n,{type:m})])).catch(()=>toast('مقدرتش أضيف الصورة'))}
 else{if(b64.length>11e6)return toast(o.n+' أكبر من 8 ميجا');addAtt(o.n,m,'x,'+b64);toast('اتضاف الملف')}};
window.__pkErr=m=>toast(m==='big'?'الملف كبير (أقصى حاجة حوالي 8 ميجا)':'مقدرتش أفتح اختيار الملفات');
// open attachments in the phone's viewer
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a.att');if(!a)return;const h=a.getAttribute('href')||'';if(!h.startsWith('data:'))return;
 if(NAT&&typeof NAT.openFile==='function'){e.preventDefault();e.stopPropagation();const name=a.getAttribute('download')||'file',m=mimeOf(name,a.dataset.mime||(h.match(/^data:([^;,]+)/)||[])[1]);try{NAT.openFile(name,m,h.split(',')[1])}catch(x){toast('فشل فتح الملف')}}},true);
body().addEventListener('paste',e=>{const fs=[...(e.clipboardData.files||[])].filter(f=>f.type.startsWith('image/'));if(fs.length){e.preventDefault();addImgs(fs)}});
body().addEventListener('drop',e=>{const fs=[...(e.dataTransfer.files||[])].filter(f=>f.type.startsWith('image/'));if(fs.length){e.preventDefault();addImgs(fs)}});
function bindCk(){$$('#body .ck input').forEach(c=>{c.onchange=()=>{c.checked?c.setAttribute('checked',''):c.removeAttribute('checked');c.parentElement.classList.toggle('done',c.checked);later()};c.parentElement.classList.toggle('done',c.checked)})}
body().addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;if(a.dataset.n){e.preventDefault();const n=S.notes.find(x=>x.id===a.dataset.n);if(n)open_(n)}else if(a.href&&!a.classList.contains('att')&&!a.href.startsWith('data:')){e.preventDefault();e.stopPropagation();linkMenu(a.href,a.textContent)}});
body().addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();K.link()}
 const s=getSelection();if(!s.rangeCount)return;const ck=s.anchorNode&&(s.anchorNode.nodeType===1?s.anchorNode:s.anchorNode.parentElement).closest('.ck');
 if(e.key==='Enter'&&ck){e.preventDefault();if(!ck.textContent.trim()){const d=document.createElement('div');d.innerHTML='<br>';ck.replaceWith(d);const r=document.createRange();r.setStart(d,0);s.removeAllRanges();s.addRange(r)}else{const n=document.createElement('div');n.className='ck';n.innerHTML='<input type="checkbox"><span>&nbsp;</span>';ck.after(n);bindCk();const r=document.createRange();r.selectNodeContents(n.lastChild);r.collapse(true);s.removeAllRanges();s.addRange(r)}later()}
 if(e.key===' '&&s.isCollapsed&&s.anchorNode.nodeType===3){const t=s.anchorNode.textContent.slice(0,s.anchorOffset),m={'#':'H1','##':'H2','###':'H3','>':'BLOCKQUOTE','-':'ul','*':'ul','1.':'ol','[]':'ck','```':'PRE'}[t];
  if(m&&s.anchorNode.textContent===t){e.preventDefault();s.anchorNode.textContent='';if(m==='ul')document.execCommand('insertUnorderedList');else if(m==='ol')document.execCommand('insertOrderedList');else if(m==='ck'){const p=s.anchorNode.parentElement;if(p!==body())p.remove();K.check()}else document.execCommand('formatBlock',false,m);later()}}});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='n'&&!e.shiftKey){e.preventDefault();$('#new').click()}if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==='f'){e.preventDefault();$('#search').focus()}if(e.key==='Escape'&&document.body.classList.contains('focus'))document.body.classList.remove('focus')});
// ---------- more menu ----------
$('#more').onclick=e=>{if(!cur)return;const r=e.target.getBoundingClientRect();
 if(cur.tr)return menu([['استرجاع',async()=>{cur.tr=0;cur.u=Date.now();await save();renderAll();open_(cur);autosync()}],['مسح نهائي',async()=>{if(!(await askYes('مسح نهائي؟')))return;S.deleted[cur.id]=Date.now();S.notes=S.notes.filter(x=>x!==cur);cur=null;$('#body').innerHTML='';$('#title').value='';await save();renderAll();setView('list');autosync()}]],r.left,r.bottom);
 menu([['حذف (للسلة)',trash],['نسخة من الملاحظة',dup],['رابط لملاحظة تانية',linkNote],['النسخ السابقة',versions],['حفظ كقالب',async()=>{await commit();cur.tpl=1;cur.u=Date.now();await save();status('اتحفظت كقالب')}],
  ['تصدير الملاحظة',exportNote],['طباعة / PDF',()=>print()],['فهرس الملاحظة',()=>__tocOpen()],['رسم',()=>K.draw()],['وضع التركيز',()=>document.body.classList.add('focus')],['دمج مع ملاحظات تانية',mergeNotes]],r.left,r.bottom)};
async function dup(){await commit();const n=newNote({title:cur.title+' (نسخة)',html:cur.html,tags:[...cur.tags],book:cur.book,enc:null});await open_(n);renderAll()}
function linkNote(){modal(`<h3>اختار ملاحظة</h3><select id="ln">${S.notes.filter(n=>live(n)&&!n.enc&&n!==cur).map(n=>`<option value="${n.id}">${esc(n.title||'بدون عنوان')}</option>`).join('')}</select><button class="p" id="lngo">إدراج الرابط</button>`);
 $('#lngo').onclick=()=>{const n=S.notes.find(x=>x.id===$('#ln').value);closeM();if(n)ins(`<a href="#" data-n="${n.id}">${esc(n.title||'بدون عنوان')}</a>&nbsp;`)}}
function versions(){const v=(cur.ver||[]).slice().reverse();modal(`<h3>النسخ السابقة</h3>`+(v.length?v.map((x,i)=>`<div class="nb" data-vi="${i}"><span>${new Date(x.t).toLocaleString('ar-EG')}</span><span>${words(x.html)} كلمة</span></div>`).join(''):'<p>مفيش نسخ لسه</p>'));
 $$('[data-vi]').forEach(d=>d.onclick=async()=>{const x=v[d.dataset.vi];if(!(await askYes('استرجع النسخة دي؟')))return;closeM();cur.ver.push({t:Date.now(),title:cur.title,html:cur.html});cur.html=x.html;cur.title=x.title;cur.u=Date.now();await save();open_(cur);autosync()})}
function mergeNotes(){modal(`<h3>ادمج مع</h3>`+S.notes.filter(n=>live(n)&&!n.enc&&n!==cur).map(n=>`<label><input type="checkbox" value="${n.id}"> ${esc(n.title||'بدون عنوان')}</label>`).join('')+`<button class="p" id="mggo">دمج (والملاحظات التانية تروح للسلة)</button>`);
 $('#mggo').onclick=async()=>{const ids=$$('#mbox input:checked').map(i=>i.value);closeM();await commit();ids.forEach(id=>{const n=S.notes.find(x=>x.id===id);cur.html+='<hr><h2>'+esc(n.title)+'</h2>'+n.html;n.tr=Date.now();n.u=Date.now()});cur.u=Date.now();await save();open_(cur);autosync()}}
// ---------- lock ----------
$('#lk').onclick=async()=>{if(!cur||cur.tr)return;await commit();
 if(cur.enc){if(!keys[cur.id]){return}if(!(await askYes('تشيل القفل عن الملاحظة؟')))return;const h=await dec(keys[cur.id].k,cur.enc);cur.html=h;cur.enc=null;delete keys[cur.id];cur.u=Date.now();await save();open_(cur);autosync();return}
 const pw=await askText('اختار رقم سري للملاحظة دي (لو نسيته مفيش طريقة تفتحها)','',true);if(!pw)return;const salt=crypto.getRandomValues(new Uint8Array(16)),k=await key(pw,salt);
 cur.enc=await enc(k,salt,cur.html);cur.html='';cur.ver=[];keys[cur.id]={k,salt};cur.u=Date.now();await save();open_(cur);autosync()};
$('#unlk').onclick=async()=>{try{const salt=ub64(cur.enc.s),k=await key($('#notepw').value,salt);await dec(k,cur.enc);keys[cur.id]={k,salt};$('#notepw').value='';open_(cur)}catch(e){$('#notepw').value='';$('#notepw').placeholder='الرقم غلط'}};
// app lock
const AL=()=>{try{return JSON.parse(localStorage.getItem('daftar-al'))}catch(e){return null}};
async function showLock(){const a=AL();if(!a)return;$('#lock').hidden=false;$('#lockpw').value='';$('#lockpw').focus()}
$('#lockgo').onclick=async()=>{const a=AL();try{const k=await key($('#lockpw').value,ub64(a.s));if(await dec(k,a.v)==='ok'){$('#lock').hidden=true}else throw 0}catch(e){$('#lockmsg').textContent='الرقم غلط'}};
$('#lockpw').onkeydown=e=>{if(e.key==='Enter')$('#lockgo').click()};
let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else if(hid&&Date.now()-hid>120000)showLock()});
// ---------- settings / templates ----------
$('#set').onclick=()=>{modal(`<h3>إعدادات</h3><label>الشكل<select id="s-th"><option value="auto">تلقائي</option><option value="light">فاتح</option><option value="dark">غامق</option><option value="sepia">ورقي</option><option value="ocean">أزرق</option><option value="rose">وردي</option><option value="night">ليلي</option></select></label>
 <label>الخط<select id="s-ff"><option value="sans">عادي</option><option value="serif">بخط سيريف</option><option value="mono">أحادي</option></select></label>
 <label>حجم الخط <input id="s-fs" type="range" min="13" max="26" value="${ST.fs||17}"></label><label>عرض الكتابة<select id="s-lw"><option value="wide">كامل</option><option value="narrow">ضيق</option></select></label>
 <button id="s-al">${AL()?'شيل قفل التطبيق':'اقفل التطبيق برقم سري'}</button><button id="s-x">إغلاق</button>`);
 $('#s-th').value=ST.th||'auto';$('#s-ff').value=ST.ff||'sans';$('#s-lw').value=ST.lw||'wide';
 $('#s-th').onchange=e=>setSet('th',e.target.value);$('#s-ff').onchange=e=>setSet('ff',e.target.value);$('#s-lw').onchange=e=>setSet('lw',e.target.value);$('#s-fs').oninput=e=>setSet('fs',+e.target.value);$('#s-x').onclick=closeM;
 $('#s-al').onclick=async()=>{if(AL()){if((await askYes('تشيل القفل؟'))){localStorage.removeItem('daftar-al');closeM()}return}const pw=await askText('الرقم السري للتطبيق','',true);if(!pw)return;const s=crypto.getRandomValues(new Uint8Array(16)),k=await key(pw,s);localStorage.setItem('daftar-al',JSON.stringify({s:b64(s),v:await enc(k,s,'ok')}));closeM();status('القفل شغال')}};
const BT=[['يومية','<h2>اليوم</h2><div class="ck"><input type="checkbox"><span>مهمة</span></div><h3>أفكار</h3><div><br></div>'],['اجتماع','<h2>الحضور</h2><div><br></div><h2>النقاط</h2><ul><li><br></li></ul><h2>القرارات</h2><div><br></div>'],['قائمة مهام','<div class="ck"><input type="checkbox"><span>&nbsp;</span></div>']];
const showTpl=()=>{const T=[...BT.map(([n,h])=>({title:n,html:h,b:1})),...S.notes.filter(n=>n.tpl&&live(n)&&!n.enc)];modal(`<h3>قوالب</h3>`+T.map((t,i)=>`<div class="nb" data-ti="${i}"><span style="flex:1">${esc(t.title||'بدون عنوان')}</span>${t.b?'':`<button class="tpl-del" data-td="${i}" aria-label="مسح القالب" style="width:40px;height:40px;border-radius:50%;display:grid;place-items:center;margin:-8px -8px -8px 0;color:var(--dng,#d33)">${ic('trash')}</button>`}</div>`).join(''));
 $$('[data-ti]').forEach(d=>d.onclick=async()=>{const t=T[d.dataset.ti];closeM();const n=newNote({title:t.b?'':t.title,html:t.html});await open_(n);renderAll();setView('ed')});
 $$('[data-td]').forEach(b=>b.onclick=e=>{e.stopPropagation();const t=T[b.dataset.td];
  modal(`<h3>مسح القالب "${esc(t.title||'بدون عنوان')}"</h3><div class="opt" data-k="u">${ic('template')}<span>شيله من القوالب (الملاحظة تفضل زي ما هي)</span></div><div class="opt dng" data-k="d">${ic('trash')}<span>امسح القالب والملاحظة (للسلة)</span></div><div class="opt" data-k="c">${ic('refresh')}<span>إلغاء</span></div>`);
  $$('#mbox [data-k]').forEach(o=>o.onclick=()=>{const k=o.dataset.k;if(k==='c')return showTpl();t.u=Date.now();if(k==='u'){t.tpl=0;toast('اتشال من القوالب')}else{t.tpl=0;t.tr=Date.now();if(cur&&cur.id===t.id)cur=null;toast('اتمسح القالب والملاحظة اتنقلت للسلة')}save();renderAll();autosync();showTpl()})})};
$('#tpl').onclick=showTpl;
// ---------- export / import ----------
function h2md(h){const d=document.createElement('div');d.innerHTML=h;const w=(n,l=0)=>{if(n.nodeType===3)return n.textContent;if(n.nodeType!==1)return'';const c=()=>[...n.childNodes].map(x=>w(x,l)).join('');
 switch(n.tagName){case'H1':return'\n# '+c()+'\n';case'H2':return'\n## '+c()+'\n';case'H3':return'\n### '+c()+'\n';case'B':case'STRONG':return'**'+c()+'**';case'I':case'EM':return'*'+c()+'*';case'S':case'STRIKE':return'~~'+c()+'~~';case'MARK':return'=='+c()+'==';case'A':return n.dataset.n||n.href.startsWith('data:')?c():'['+c()+']('+n.href+')';
 case'IMG':return'![](image)';case'LI':return'- '+c()+'\n';case'BLOCKQUOTE':return'\n> '+c()+'\n';case'PRE':return'\n```\n'+n.textContent+'\n```\n';case'HR':return'\n---\n';case'BR':return'\n';case'INPUT':return n.checked?'[x] ':'[ ] ';
 case'DIV':case'P':case'UL':case'OL':case'TR':return c()+'\n';case'TD':return c()+' | ';default:return c()}};return w(d).replace(/\n{3,}/g,'\n\n').trim()}
function md2h(m){const L=m.split('\n'),o=[];let code=false,list=false;const inl=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<i>$1</i>').replace(/`(.+?)`/g,'<code>$1</code>').replace(/\[(.+?)\]\((https?:[^)]+)\)/g,'<a href="$2">$1</a>');
 for(const l of L){if(l.startsWith('```')){code=!code;o.push(code?'<pre>':'</pre>');continue}if(code){o.push(esc(l)+'\n');continue}let m2;
  if(m2=l.match(/^(#{1,3})\s+(.*)/)){o.push(`<h${m2[1].length}>${inl(m2[2])}</h${m2[1].length}>`)}else if(m2=l.match(/^\s*[-*]\s+\[( |x)\]\s+(.*)/i)){o.push(`<div class="ck"><input type="checkbox"${m2[1]!==' '?' checked':''}><span>${inl(m2[2])}</span></div>`)}
  else if(m2=l.match(/^\s*[-*]\s+(.*)/)){o.push('<div>• '+inl(m2[1])+'</div>')}else if(m2=l.match(/^>\s?(.*)/)){o.push('<blockquote>'+inl(m2[1])+'</blockquote>')}else if(/^---+$/.test(l))o.push('<hr>');else o.push('<div>'+(inl(l)||'<br>')+'</div>')}return o.join('')}
const dl=(name,data,type)=>{if(NAT){const u=new TextEncoder().encode(data);let s='';u.forEach(c=>s+=String.fromCharCode(c));NAT.saveFile(name,type,btoa(s));return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click()};
async function exportNote(){await commit();if(cur.enc)return toast('افتح القفل الأول');modal(`<h3>تصدير الملاحظة</h3><button id="x-md">Markdown</button><button id="x-html">HTML</button><button id="x-txt">نص</button><button id="x-pdf">PDF (طباعة)</button>`);
 const nm=(cur.title||'note').replace(/[\\/:*?"<>|]/g,'_');$('#x-md').onclick=()=>{dl(nm+'.md','# '+cur.title+'\n\n'+h2md(cur.html),'text/markdown');closeM()};
 $('#x-html').onclick=()=>{dl(nm+'.html','<meta charset=utf-8><h1>'+esc(cur.title)+'</h1>'+cur.html,'text/html');closeM()};$('#x-txt').onclick=()=>{dl(nm+'.txt',cur.title+'\n\n'+txt(cur.html),'text/plain');closeM()};$('#x-pdf').onclick=()=>{closeM();print()}}
$('#exp').onclick=()=>modal(`<h3>تصدير</h3><button id="e-j">نسخة احتياطية كاملة (JSON)</button><button id="e-m">كل الملاحظات في ملف Markdown واحد</button>`)||($('#e-j').onclick=()=>{dl('daftar-backup.json',JSON.stringify(S),'application/json');closeM()},$('#e-m').onclick=()=>{dl('daftar-all.md',S.notes.filter(n=>live(n)&&!n.enc).map(n=>'# '+n.title+'\n\n'+h2md(n.html)).join('\n\n---\n\n'),'text/markdown');closeM()});
$('#imp').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{let c=0;for(const f of e.target.files){const t=await f.text();try{if(/\.json$/i.test(f.name)){merge(JSON.parse(t))}else{const base=f.name.replace(/\.[^.]+$/,'');newNote({title:base,html:/\.html?$/i.test(f.name)?(new DOMParser().parseFromString(t,'text/html').body.innerHTML):md2h(t)})}c++}catch(x){status('ملف غير صالح: '+f.name)}}e.target.value='';await save();renderAll();status('تم استيراد '+c+' ملف');autosync()};
// ---------- merge / Drive ----------
function merge(R){const del={...S.deleted,...(R.deleted||{})};const map=new Map();[...S.notes,...(R.notes||[])].forEach(n=>{n.tags=n.tags||[];n.tr=n.tr||0;const o=map.get(n.id);if(!o||n.u>o.u)map.set(n.id,n)});
 S.notes=[...map.values()].filter(n=>!(del[n.id]&&del[n.id]>=n.u));
 const bm=new Map();[...S.books,...(R.books||[])].forEach(b=>{const o=bm.get(b.id);if(!o||(b.u||0)>(o.u||0))bm.set(b.id,b)});
 S.books=[...bm.values()].filter(b=>!del['b'+b.id]);
 S.spaces=mergeSp(S.spaces,R.spaces,del);S.deleted=del;mig()}
const SCOPE='https://www.googleapis.com/auth/drive.appdata';let tc;
const NAT=window.DaftarNative;
function nativeToken(){return new Promise((res,rej)=>{if(tok&&Date.now()<tokExp)return res(tok);const id=uid();(window.__tc=window.__tc||{})[id]=[res,rej];
 window.__tokCb=(i,t,e)=>{const c=window.__tc[i];delete window.__tc[i];if(!c)return;if(t){tok=t;tokExp=Date.now()+50*60000;localStorage.setItem('daftar-signed','1');c[0](t)}else c[1](new Error(e||'auth'))};NAT.requestToken(id)})}
function getToken(interactive){if(NAT)return nativeToken();return new Promise((res,rej)=>{if(tok&&Date.now()<tokExp)return res(tok);
 if(!window.DAFTAR_CLIENT_ID)return rej(new Error('no client id'));if(!window.google||!google.accounts)return rej(new Error('Google script not loaded'));
 tc=tc||google.accounts.oauth2.initTokenClient({client_id:window.DAFTAR_CLIENT_ID,scope:SCOPE,callback:()=>{}});
 tc.callback=r=>{if(r.error)return rej(new Error(r.error));tok=r.access_token;tokExp=Date.now()+(r.expires_in-60)*1000;localStorage.setItem('daftar-signed','1');res(tok)};tc.error_callback=x=>rej(new Error(x.type||'popup'));
 tc.requestAccessToken({prompt:interactive?'':'none'})})}
async function api(path,opt={}){const t=await getToken(false);const r=await fetch('https://www.googleapis.com/'+path,{...opt,headers:{Authorization:'Bearer '+t,...(opt.headers||{})}});if(!r.ok)throw new Error('Drive '+r.status);return r}
async function fileId(){const r=await(await api("drive/v3/files?spaces=appDataFolder&q=name%3D'daftar.json'&fields=files(id)")).json();return r.files[0]&&r.files[0].id}
let syncing=false;
async function doSync(){if(syncing)return;syncing=true;try{await commit();status('بيزامن...');const id=await fileId();
 if(id){const R=await(await api(`drive/v3/files/${id}?alt=media`)).json();merge(R);await save()}
 const body=JSON.stringify(S);
 if(id)await api(`upload/drive/v3/files/${id}?uploadType=media`,{method:'PATCH',headers:{'Content-Type':'application/json'},body});
 else{const bd='daftarbnd';const meta=JSON.stringify({name:'daftar.json',parents:['appDataFolder']});
  await api('upload/drive/v3/files?uploadType=multipart',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+bd},body:`--${bd}\r\nContent-Type: application/json\r\n\r\n${meta}\r\n--${bd}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${bd}--`})}
 dirty=false;if(cur){const f=S.notes.find(n=>n.id===cur.id);if(f&&f.u>cur.u&&!cur.enc)open_(f);else if(!f){cur=null}}renderAll();status('اتزامن '+new Date().toLocaleTimeString('ar-EG'))}finally{syncing=false}}
function autosync(){if(tok&&Date.now()<tokExp)doSync().catch(e=>status('فشلت المزامنة: '+e.message))}
$('#signin').onclick=async()=>{try{await getToken(true);$('#signin').hidden=true;$('#sync').hidden=false;await doSync()}catch(e){status(e.message==='no client id'?'لسه معمول إعداد جوجل':'فشل الدخول: '+e.message)}};
$('#sync').onclick=()=>doSync().catch(async e=>{try{tok=null;await getToken(true);await doSync()}catch(x){status('فشلت المزامنة: '+x.message)}});
// ---------- start ----------
(async()=>{applySet();db=await new Promise((r,j)=>{const q=indexedDB.open('daftar',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
 const s=await kv('get','state');if(s)S=s;if(!S.deleted)S.deleted={};mig();S.notes.forEach(n=>{n.tags=n.tags||[];n.tr=n.tr||0;n.c=n.c||n.u});
 const old=Date.now()-30*864e5;S.notes.filter(n=>n.tr&&n.tr<old).forEach(n=>S.deleted[n.id]=Date.now());S.notes=S.notes.filter(n=>!(n.tr&&n.tr<old));
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
  try{const f=JSON.parse(window.__F0||'null');if(f&&(f.t==='quick'||(f.t==='book'&&S.books.some(b=>b.id===f.v))||(f.t==='tag'&&S.notes.some(n=>live(n)&&n.tags.includes(f.v)))))F=f}catch(e){}
  window.__nf=0;renderAll();save();if(innerWidth>800)open_(S.notes.filter(live)[0]||S.notes[0]);setView('list');showLock();
 addEventListener('beforeunload',()=>{commit()});
 if(localStorage.getItem('daftar-signed')){$('#signin').textContent='متابعة المزامنة';let i=0;const w=setInterval(async()=>{if(window.google&&google.accounts||++i>20){clearInterval(w);try{await getToken(false);$('#signin').hidden=true;$('#sync').hidden=false;await doSync()}catch(e){}}},500)}})();
