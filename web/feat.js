'use strict';
// ===== Note extra features: slash menu, markdown shortcuts, TOC, drawing, spaces, web clips =====
(()=>{
const B=()=>$('#body');
const nodeBefore=()=>{const s=getSelection();if(!s.rangeCount||!s.isCollapsed)return null;const r=s.getRangeAt(0);if(r.startContainer.nodeType!==3||!B().contains(r.startContainer))return null;return{n:r.startContainer,o:r.startOffset,r}};
// ---------- slash menu ----------
const fmt=(t)=>()=>{B().focus();document.execCommand('formatBlock',false,t);later()};
const SL=[['عنوان كبير','H1',fmt('H1')],['عنوان متوسط','H2',fmt('H2')],['عنوان صغير','H3',fmt('H3')],
['قائمة نقطية','ul',()=>document.execCommand('insertUnorderedList')],['قائمة مرقمة','ol',()=>document.execCommand('insertOrderedList')],
['قائمة مهام','check',()=>K.check()],['جدول','table',()=>K.tbl()],['صندوق قابل للطي','fold box',()=>K.fold()],['اقتباس','quote',fmt('BLOCKQUOTE')],
['كود','code',fmt('PRE')],['فاصل','hr line',()=>K.hr()],['صورة','image',()=>K.img()],['ملف مرفق','file',()=>K.att()],['رسم','draw',()=>drawing()],
['فهرس الملاحظة','toc',()=>tocBlock()],['تاريخ اليوم','date',()=>K.date()],['رابط لملاحظة','note link',()=>linkNote()]];
const sl=document.createElement('div');sl.id='slash';sl.hidden=true;document.body.appendChild(sl);let slI=0,slList=[],slPos=null;
function slHide(){sl.hidden=true;slPos=null}
function slShow(q,pos){slList=SL.filter(x=>!q||x[0].includes(q)||x[1].includes(q.toLowerCase()));if(!slList.length)return slHide();slI=Math.min(slI,slList.length-1);slPos=pos;
 sl.innerHTML=slList.map((x,i)=>`<div class="si${i===slI?' on':''}" data-i="${i}">${x[0]}</div>`).join('');sl.hidden=false;
 const bar=$('#bar').getBoundingClientRect();sl.style.bottom=Math.max(8,innerHeight-(bar.height&&bar.top>0?bar.top:innerHeight)+8)+'px'}
function slRun(i){const x=slList[i];if(!x||!slPos)return;const p=slPos;slHide();try{const r=document.createRange();r.setStart(p.n,p.s);r.setEnd(p.n,p.e);getSelection().removeAllRanges();getSelection().addRange(r);r.deleteContents()}catch(e){}x[2]();later()}
sl.addEventListener('pointerdown',e=>{e.preventDefault();const d=e.target.closest('.si');if(d)slRun(+d.dataset.i)});
// markdown shortcuts + slash detection
B().addEventListener('input',e=>{const c=nodeBefore();if(!c){slHide();return}const t=c.n.textContent.slice(0,c.o);
 if(e.inputType==='insertText'&&e.data===' '){const m=t.match(/^(#{1,3}|[-*•]|1[.)]|>|\[\]|\[ \])\s$/);if(m&&c.n.textContent.length===c.o){const k=m[1],nn=c.n;setTimeout(()=>{let d=nn.parentElement;if(d===B()){d=document.createElement('div');B().replaceChild(d,nn)}else if(d.childNodes.length!==1||!/^(DIV|P|LI)$/.test(d.tagName))return;d.innerHTML='<br>';const rr=document.createRange();rr.setStart(d,0);rr.collapse(true);getSelection().removeAllRanges();getSelection().addRange(rr);
  if(k[0]==='#')document.execCommand('formatBlock',false,'H'+k.length);else if(k==='>')document.execCommand('formatBlock',false,'BLOCKQUOTE');else if(k==='1.'||k==='1)')document.execCommand('insertOrderedList');else if(k[0]==='[')K.check();else document.execCommand('insertUnorderedList');later()},0);slHide();return}}
 const m=t.match(/(?:^|\s)\/([^\s\/]{0,12})$/);if(m){const q=m[1];slShow(q,{n:c.n,s:c.o-q.length-1,e:c.o})}else slHide()});
B().addEventListener('keydown',e=>{if(sl.hidden)return;if(e.key==='ArrowDown'){e.preventDefault();slI=(slI+1)%slList.length;slShow(null,slPos)}else if(e.key==='ArrowUp'){e.preventDefault();slI=(slI-1+slList.length)%slList.length;slShow(null,slPos)}else if(e.key==='Enter'){e.preventDefault();slRun(slI)}else if(e.key==='Escape')slHide()});
B().addEventListener('blur',()=>setTimeout(slHide,150));
// ---------- table of contents ----------
const heads=()=>[...B().querySelectorAll('h1,h2,h3')].filter(h=>h.textContent.trim());
function toc(){const hs=heads();
 modal(`<h3>فهرس الملاحظة</h3>`+(hs.length?hs.map((h,i)=>`<div class="nb tocr" data-h="${i}" style="padding-inline-start:${12+(+h.tagName[1]-1)*18}px"><span class="t">${esc(h.textContent.trim())}</span></div>`).join('')+`<div class="btnrow"><button id="tocins">إدراج الفهرس في الملاحظة</button></div>`:`<p style="color:var(--mut)">مفيش عناوين لسه. اكتب # ومسافة في أول السطر، أو اكتب / واختار عنوان.</p>`));
 $$('.tocr').forEach(d=>d.onclick=()=>{closeM();const h=heads()[+d.dataset.h];if(h)setTimeout(()=>h.scrollIntoView({block:'start',behavior:'smooth'}),340)});
 const b=$('#tocins');if(b)b.onclick=()=>{closeM();setTimeout(tocBlock,340)}}
function tocBlock(){const hs=heads();if(!hs.length)return toast('مفيش عناوين في الملاحظة');
 ins(`<div class="toc" contenteditable="false"><b>الفهرس</b>${hs.map((h,i)=>`<a data-toc="${i}" style="padding-inline-start:${(+h.tagName[1]-1)*16}px">${esc(h.textContent.trim())}</a>`).join('')}</div><div><br></div>`)}
B().addEventListener('click',e=>{const a=e.target.closest('a[data-toc]');if(a){e.preventDefault();const h=heads()[+a.dataset.toc];if(h)h.scrollIntoView({block:'start',behavior:'smooth'})}});
// ---------- drawing ----------
function drawing(){const sel=selR;
 const o=document.createElement('div');o.id='draw';o.innerHTML=`<div class="dt"><button id="d-x">✕</button><span class="sp"></span><button id="d-u">↶</button><button id="d-c">مسح</button><button id="d-ok" class="p">إدراج</button></div><canvas></canvas><div class="db"><div id="d-col"></div><div id="d-sz"><button data-s="3">رفيع</button><button data-s="7">متوسط</button><button data-s="16">عريض</button></div><button id="d-er">ممحاة</button></div>`;document.body.appendChild(o);
 const cv=o.querySelector('canvas'),W=Math.min(1000,Math.round(innerWidth*1.5)),H=Math.round(W*1.1);cv.width=W;cv.height=H;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);g.lineCap=g.lineJoin='round';
 let col='#1b1b1b',sz=7,er=false,drw=false,last=null,hist=[];const snap=()=>{hist.push(g.getImageData(0,0,W,H));if(hist.length>25)hist.shift()};
 ['#1b1b1b','#c62828','#1565c0','#2e7d32','#f9a825','#6a1b9a'].forEach(c=>{const b=document.createElement('button');b.style.background=c;b.onclick=()=>{col=c;er=false;sync()};o.querySelector('#d-col').appendChild(b)});
 const sync=()=>{o.querySelectorAll('#d-col button').forEach(b=>b.classList.toggle('on',!er&&b.style.background&&rgb(b.style.background)===col));o.querySelectorAll('#d-sz button').forEach(b=>b.classList.toggle('on',+b.dataset.s===sz));o.querySelector('#d-er').classList.toggle('on',er)};
 const rgb=s=>{const d=document.createElement('div');d.style.color=s;document.body.appendChild(d);const v=getComputedStyle(d).color;d.remove();const m=v.match(/\d+/g).map(Number);return'#'+m.slice(0,3).map(x=>x.toString(16).padStart(2,'0')).join('')};
 o.querySelectorAll('#d-sz button').forEach(b=>b.onclick=()=>{sz=+b.dataset.s;sync()});o.querySelector('#d-er').onclick=()=>{er=!er;sync()};sync();
 const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
 cv.style.touchAction='none';cv.onpointerdown=e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);snap();drw=true;last=pt(e);g.strokeStyle=er?'#fff':col;g.lineWidth=er?sz*3:sz*(e.pressure&&e.pointerType==='pen'?e.pressure*1.6:1);g.beginPath();g.moveTo(last[0],last[1]);g.lineTo(last[0]+.1,last[1]);g.stroke()};
 cv.onpointermove=e=>{if(!drw)return;const p=pt(e);g.beginPath();g.moveTo(last[0],last[1]);g.lineTo(p[0],p[1]);g.stroke();last=p};cv.onpointerup=cv.onpointercancel=()=>{drw=false};
 const close=()=>o.remove();o.querySelector('#d-x').onclick=close;o.querySelector('#d-u').onclick=()=>{const h=hist.pop();if(h)g.putImageData(h,0,0)};o.querySelector('#d-c').onclick=()=>{snap();g.fillStyle='#fff';g.fillRect(0,0,W,H)};
 o.querySelector('#d-ok').onclick=()=>{const u=cv.toDataURL('image/png');close();selR=sel;ins(`<img src="${u}" class="drw"><div><br></div>`);toast('اتضاف الرسم')};
 history.pushState&&0}
K.draw=drawing;window.__drawOpen=()=>!!$('#draw');
// ---------- spaces ----------
const sp=()=>S.spaces||(S.spaces=[]);
window.topSp=bid=>{let b=S.books.find(x=>x.id===bid),n=0;while(b&&b.p&&n++<20)b=S.books.find(x=>x.id===b.p);return b?(b.sp||''):''};
window.mergeSp=(a,b,del)=>{const m=new Map();[...(a||[]),...(b||[])].forEach(s=>{const o=m.get(s.id);if(!o||(s.u||0)>(o.u||0))m.set(s.id,s)});return[...m.values()].filter(s=>!(del['s'+s.id]))};
const _if=inFilter;inFilter=n=>_if(n)&&(F.t!=='all'||!curSp||(n.book&&topSp(n.book)===curSp));
const _rs=renderSide;renderSide=function(){const all=S.books;if(curSp)S.books=all.filter(b=>b.p?true:(b.sp||'')===curSp);try{_rs()}finally{S.books=all}
 $('#nbsel').innerHTML='<option value="">بدون دفتر</option>'+all.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join('');if(cur)$('#nbsel').value=cur.book||'';
 if(curSp){$('#c-all').textContent=S.notes.filter(inFilter).length}
 renderSpaces()};
function renderSpaces(){const el=$('#spaces');if(!el)return;const ss=sp();el.innerHTML=`<div class="sph"><span>المساحات</span></div><div class="spc">`+[['','الكل'],...ss.map(s=>[s.id,s.name])].map(([id,n])=>`<div class="chip${curSp===id?' on':''}" data-sp="${id}">${esc(n)}</div>`).join('')+`<div class="chip add" id="sp-add">+ مساحة</div></div>`;
 $$('#spaces [data-sp]').forEach(d=>d.onclick=()=>{const id=d.dataset.sp;if(id&&curSp===id){return spMenu(id,d)}curSp=id;localStorage.setItem('daftar-sp',id);F={t:'all'};renderAll()});
 $('#sp-add').onclick=async ()=>{const n=await askText('اسم المساحة (مثلاً: شغل، شخصي، دراسة)');if(n&&n.trim()){const s={id:uid(),name:n.trim(),u:Date.now()};sp().push(s);curSp=s.id;localStorage.setItem('daftar-sp',s.id);F={t:'all'};save();renderAll();autosync()}}}
function spMenu(id,d){const s=sp().find(x=>x.id===id);if(!s)return;const r=d.getBoundingClientRect();menu([['تغيير الاسم',async ()=>{const n=await askText('اسم جديد',s.name);if(n&&n.trim()){s.name=n.trim();s.u=Date.now();save();renderAll();autosync()}}],
 ['حذف المساحة (الدفاتر بتفضل)',async ()=>{if(!(await askYes('تمام؟ الدفاتر والملاحظات مش هتتمسح.')))return;S.books.forEach(b=>{if(b.sp===id){b.sp='';b.u=Date.now()}});S.spaces=sp().filter(x=>x.id!==id);S.deleted['s'+id]=Date.now();curSp='';localStorage.setItem('daftar-sp','');F={t:'all'};save();renderAll();autosync()}],
 ['نقل دفتر لهنا',()=>{const bs=S.books.filter(b=>!b.p&&b.sp!==id);if(!bs.length)return toast('مفيش دفاتر تتنقل');modal('<h3>اختار دفتر</h3>'+bs.map(b=>`<div class="nb" data-mvb="${b.id}"><span class="t">${esc(b.name)}</span></div>`).join(''));$$('[data-mvb]').forEach(x=>x.onclick=()=>{const b=S.books.find(y=>y.id===x.dataset.mvb);b.sp=id;b.u=Date.now();closeM();save();renderAll();autosync()})}]],r.left,r.bottom)}
// ---------- web clips (share target, bookmarklet) ----------
function clip(c){if(!c||!(c.u||c.x||c.t))return;const url=/^https?:\/\/\S+$/.test((c.u||'').trim())?c.u.trim():'';
 let t=(c.t||'').trim();let x=(c.x||'').trim();let u=url;if(!u){const m=x.match(/https?:\/\/\S+/);if(m){u=m[0];x=x.replace(u,'').trim()}}
 if(!t)t=x.split('\n')[0].slice(0,60)||(u?u.replace(/^https?:\/\/(www\.)?/,'').slice(0,60):'قصاصة');
 const html=(u?`<div><a href="${esc(u)}">${esc(u)}</a></div>`:'')+(x&&x!==t?x.split('\n').filter(Boolean).map(l=>`<blockquote>${esc(l)}</blockquote>`).join(''):'')+`<div><br></div>`;
 const n=newNote({title:t.slice(0,120),html,tags:['قصاصة'],book:''});renderAll();toast('اتحفظت القصاصة','فتح',()=>{open_(n);setView('ed')})}
window.__share=j=>{try{clip(typeof j==='string'?JSON.parse(j):j)}catch(e){}};
function chk(){try{if(window.DaftarNative&&DaftarNative.getShared){const s=DaftarNative.getShared();if(s&&s!=='null'&&s!=='')window.__share(s)}}catch(e){}}
window.__sharedCheck=chk;
function urlClip(){const p=new URLSearchParams(location.search).get('clip');if(!p)return;history.replaceState(null,'',location.pathname);try{clip(JSON.parse(p))}catch(e){}}
const waitReady=setInterval(()=>{if(typeof db!=='undefined'&&db&&$('#items')&&S&&$('#splash').classList.contains('gone')){clearInterval(waitReady);chk();urlClip()}},300);setTimeout(()=>clearInterval(waitReady),20000);
function clipHelp(){const bm=`javascript:(function(){var s=String(getSelection()).slice(0,3000);window.open('${location.origin}/?clip='+encodeURIComponent(JSON.stringify({t:document.title,u:location.href,x:s})),'_blank')})()`;
 modal(`<h3>قصاصات الويب</h3><p><b>على أندرويد:</b> افتح أي صفحة أو تطبيق، اضغط مشاركة، واختار «نوته». بتتحفظ ملاحظة فيها الرابط والعنوان والنص اللي شاركته، ووسمها «قصاصة».</p><p><b>على الكمبيوتر:</b> اعمل بوكمارك جديد في المتصفح، وحط الكود ده مكان الرابط. لما تضغط عليه في أي صفحة (ممكن تحدد نص قبلها) بيفتح نوته ويحفظ قصاصة.</p><textarea id="bmcode" readonly rows="4" style="width:100%;direction:ltr;font-size:11px"></textarea><div class="btnrow"><button id="bmcopy">نسخ الكود</button></div><p style="color:var(--mut);font-size:13px">حدود: بيحفظ الرابط والعنوان والنص المحدد بس، مش نسخة كاملة من الصفحة. وضع النص المحدد أقصاه حوالي 3000 حرف.</p>`);
 $('#bmcode').value=bm;$('#bmcopy').onclick=()=>{$('#bmcode').select();try{navigator.clipboard.writeText(bm)}catch(e){document.execCommand('copy')}toast('اتنسخ الكود')}}
$('#clipbtn').onclick=()=>{if(innerWidth<=800)setView('list');clipHelp()};
window.__tocOpen=toc;
const bb=window.__back;window.__back=()=>{if($('#draw')){$('#draw').remove();return true}if(!sl.hidden){slHide();return true}return bb?bb():false};
renderSide();
})();

// ---------- titles-only list: pinned section + bottom bar ----------
(()=>{const l=$('#list');const bb=document.createElement('div');bb.id='botbar';
 bb.innerHTML=`<button id="bb-nb">${ic('folder')}</button><button id="bb-s">${ic('search')}</button><button id="bb-m">${ic('dots')}</button>`;l.appendChild(bb);
 $('#bb-nb').onclick=()=>setView('side');$('#bb-s').onclick=()=>$('#srch').click();
 $('#bb-m').onclick=e=>{const r=e.currentTarget.getBoundingClientRect();menu([['ترتيب',()=>$('#sortb').click()],['شكل العرض',()=>$('#viewb').click()],['الإعدادات',()=>$('#set').click()],['مزامنة',()=>{const b=$('#sync').hidden?$('#signin'):$('#sync');b.click()}],['السلة',()=>{F={t:'trash'};renderAll()}]],r.left,r.top-170)};
 const _rl=renderList;renderList=function(){_rl();const it=$('#items'),ps=[...it.querySelectorAll('.row.pinned')];if(!ps.length)return;
  const shut=localStorage.getItem('daftar-pin-shut')==='1',h=document.createElement('div');h.className='phd'+(shut?' shut':'');h.innerHTML=`${ic('pin')}<span>المثبتة</span><small>${ps.length}</small><span class="sp"></span>${ic('chl')}`;
  h.onclick=()=>{const s=!h.classList.contains('shut');h.classList.toggle('shut',s);localStorage.setItem('daftar-pin-shut',s?'1':'0');ps.forEach(r=>r.classList.toggle('hid',s))};
  it.insertBefore(h,ps[0]);ps.forEach(r=>r.classList.toggle('hid',shut));const last=ps[ps.length-1];if(last.nextElementSibling){const g=document.createElement('div');g.className='pgap';it.insertBefore(g,last.nextElementSibling)}};
 renderAll();
})();
// long-press in the list only selects: no system text-selection / copy popup
(()=>{const it=$('#items');it.addEventListener('contextmenu',e=>e.preventDefault());it.addEventListener('selectstart',e=>e.preventDefault());it.addEventListener('touchstart',()=>{const s=getSelection();if(s&&s.rangeCount&&!$('#body').contains(s.anchorNode))s.removeAllRanges()},{passive:true});
 const o=setSel;if(typeof o==='function'){setSel=function(v){try{getSelection().removeAllRanges()}catch(e){}return o.apply(this,arguments)}}})();

// read-only open + edit toggle
(()=>{const top=$('#top'),b=document.createElement('button');b.id='editbtn';b.className='ib';b.title='تعديل';top.insertBefore(b,$('#star'));
 let flag=false;
 function setRO(on){const bd=$('#body');bd.contentEditable=on?'false':'true';$('#title').readOnly=on;$('#tags').readOnly=on;$('#nbsel').disabled=on;$('#ed').classList.toggle('ro',on);b.innerHTML=on?ic('edit'):ic('check');b.classList.toggle('on',!on);b.title=on?'تعديل':'تم';if(on){try{document.activeElement.blur();getSelection().removeAllRanges()}catch(e){}}}
 window.__setRO=setRO;
 b.onclick=()=>{const ro=$('#ed').classList.contains('ro');if(cur&&cur.tr)return;setRO(!ro);if(ro){setTimeout(()=>{const bd=$('#body');bd.focus();const r=document.createRange();r.selectNodeContents(bd);r.collapse(false);getSelection().removeAllRanges();getSelection().addRange(r)},50)}else{commit&&commit()}};
 $('#new').addEventListener('click',()=>{flag=true},true);
 const _o=open_;open_=async function(n){const r=await _o.apply(this,arguments);setRO(!!gv('ro')&&!flag&&!(n&&n.tr));flag=false;return r};
 const _g=window.__back;
 setRO(false);
})();

// sync indicator + silent auto-sync
(()=>{const t=document.querySelector('#list .top'),i=document.createElement('span');i.id='syncind';i.hidden=true;i.innerHTML=ic('refresh');t.insertBefore(i,$('#ftitle').nextSibling);
 const show=v=>{i.hidden=!v};
 const _ds=doSync;doSync=async function(){show(true);try{return await _ds.apply(this,arguments)}finally{show(typeof syncing!=='undefined'&&syncing)}};
 const man=()=>{window.__manual=1;setTimeout(()=>{window.__manual=0},12000)};
 const s=$('#sync'),si=$('#signin');const so=s.onclick,io=si.onclick;
 s.onclick=function(e){man();const r=so.call(this,e);Promise.resolve(r).finally(()=>setTimeout(()=>{window.__manual=0},1500));return r};
 si.onclick=function(e){man();return io.call(this,e)};
 // also the sync button in the drawer spins while syncing
})();

// ---- boxes: typing, pasting, toggling, menu fixes ----

// ===== boxes: plain div blocks (no details/summary) =====
const KB_NEW='<div class="kbox" data-o="1"><div class="kt" data-ph="عنوان الصندوق"><br></div><div class="kv" data-ph="اكتب القيمة هنا"><br></div></div><div><br></div>';
window.migBoxes=function(root){root.querySelectorAll('details').forEach(d=>{const s=d.querySelector(':scope>summary');const k=document.createElement('div');k.className='kbox';k.dataset.o=d.open?'1':'0';const t=document.createElement('div');t.className='kt';t.dataset.ph='عنوان الصندوق';t.textContent=s?(s.textContent||'').trim():'';if(!t.textContent)t.innerHTML='<br>';const v=document.createElement('div');v.className='kv';v.dataset.ph='اكتب القيمة هنا';[...d.children].filter(c=>c!==s).forEach(c=>{v.innerHTML+=c.tagName==='DIV'||c.tagName==='P'?c.innerHTML+(c.nextElementSibling?'<br>':''):c.outerHTML});if(!v.textContent.trim()&&!v.querySelector('img,table,a'))v.innerHTML='<br>';k.append(t,v);d.replaceWith(k)})};
(()=>{const bd=$('#body'),ro=()=>$('#ed').classList.contains('ro');
 const rtl=el=>getComputedStyle(el).direction==='rtl';
 const inBox=n=>{n=n&&(n.nodeType===3?n.parentElement:n);return n&&n.closest?n.closest('.kt,.kv'):null};
 const caretTo=(el,end)=>{const r=document.createRange();r.selectNodeContents(el);r.collapse(!end);const s=getSelection();s.removeAllRanges();s.addRange(r)};
 const val=k=>(k.querySelector(':scope>.kv').innerText||k.querySelector(':scope>.kv').textContent||'').trim()||(k.querySelector(':scope>.kv').textContent||'').trim();
 K.fold=()=>{ins(KB_NEW);setTimeout(()=>{const k=[...bd.querySelectorAll('.kbox')].find(x=>!x.textContent.trim());if(k){k.scrollIntoView({block:'center'});caretTo(k.querySelector('.kt'))}},30)};
 const openMenu=(k,x,y)=>{const t=k.querySelector(':scope>.kt'),v=k.querySelector(':scope>.kv');
  const items=[['نسخ المحتوى',()=>copyText((v.textContent||'').trim())],['نسخ العنوان',()=>copyText((t.textContent||'').trim())]];
  if(!ro()){items.push(['صندوق جديد تحته',()=>{const n=document.createElement('div');n.innerHTML=KB_NEW.replace(/<div><br><\/div>$/,'');const nk=n.firstChild;k.after(nk);later();caretTo(nk.querySelector('.kt'))}],['حذف الصندوق',()=>{k.remove();later()}],['فك الصندوق لنص عادي',()=>{const f=document.createDocumentFragment();const h=document.createElement('div');const b=document.createElement('b');b.textContent=(t.textContent||'').trim();h.appendChild(b);f.appendChild(h);const c=document.createElement('div');c.innerHTML=v.innerHTML;f.appendChild(c);k.replaceWith(f);later()}])}
  menu(items,x,y)};
 // taps: chevron zone toggles, dots zone opens menu; in read-only a tap anywhere on the title toggles
 bd.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.kt');if(!t)return;const k=t.parentElement;if(!k.classList.contains('kbox'))return;
  const r=t.getBoundingClientRect(),R=rtl(t),x=e.clientX;const chev=R?x>r.right-46:x<r.left+46,dots=R?x<r.left+50:x>r.right-50;
  if(dots){e.preventDefault();openMenu(k,r.left,r.bottom);return}
  if(chev||ro()){e.preventDefault();k.dataset.o=k.dataset.o==='1'?'0':'1';later()}},true);
 // Enter in title -> value. Backspace at start of value / Delete at end of title never merges the two parts.
 bd.addEventListener('keydown',e=>{if(ro())return;const s=getSelection();if(!s.rangeCount)return;const el=inBox(s.anchorNode);if(!el||e.isComposing)return;const k=el.parentElement;
  if(el.classList.contains('kt')&&e.key==='Enter'){e.preventDefault();k.dataset.o='1';caretTo(k.querySelector(':scope>.kv'));return}
  const r=s.getRangeAt(0);
  if(el.classList.contains('kv')&&e.key==='Backspace'&&s.isCollapsed){const p=document.createRange();p.selectNodeContents(el);p.setEnd(r.startContainer,r.startOffset);if(!p.toString()&&!p.cloneContents().querySelector('img,table')){e.preventDefault();caretTo(k.querySelector(':scope>.kt'),true)}}
  if(el.classList.contains('kt')&&e.key==='Delete'&&s.isCollapsed){const p=document.createRange();p.selectNodeContents(el);p.setStart(r.endContainer,r.endOffset);if(!p.toString())e.preventDefault()}},true);
 // beforeinput: stop the browser from joining title and value (Android keyboards send Backspace as input events)
 bd.addEventListener('beforeinput',e=>{if(ro()||e.inputType!=='deleteContentBackward')return;const s=getSelection();if(!s.rangeCount||!s.isCollapsed)return;const el=inBox(s.anchorNode);if(!el||!el.classList.contains('kv'))return;const r=s.getRangeAt(0),p=document.createRange();p.selectNodeContents(el);p.setEnd(r.startContainer,r.startOffset);if(!p.toString()&&!p.cloneContents().querySelector('img,table')){e.preventDefault();caretTo(el.parentElement.querySelector(':scope>.kt'),true)}},true);
 // paste inside a box is plain text
 bd.addEventListener('paste',e=>{const s=getSelection();const el=inBox(s.anchorNode);if(!el)return;const t=(e.clipboardData&&e.clipboardData.getData('text/plain'))||'';if(!t)return;e.preventDefault();e.stopImmediatePropagation();document.execCommand('insertText',false,el.classList.contains('kt')?t.replace(/\s*\n+\s*/g,' '):t);later()},true);
 // title must stay a single line of text: drop stray blocks
 bd.addEventListener('input',e=>{bd.querySelectorAll('.kbox').forEach(k=>{if(!k.querySelector(':scope>.kt')){const t=document.createElement('div');t.className='kt';t.dataset.ph='عنوان الصندوق';t.innerHTML='<br>';k.prepend(t)}if(!k.querySelector(':scope>.kv')){const v=document.createElement('div');v.className='kv';v.dataset.ph='اكتب القيمة هنا';v.innerHTML='<br>';k.append(v)}})});
 const mm=window.menu;window.menu=function(items,x,y){if(ro()&&items.length&&items[0][0]==='نسخ المحتوى')items=items.filter(i=>/^نسخ/.test(i[0]));return mm.call(this,items,x,y)};
 if(bd.innerHTML.includes('<details'))migBoxes(bd);
})();

// ===== toolbar state: computed from the real selection, never stale =====
(()=>{const bd=$('#body');
 const tagOf={bold:/^(B|STRONG)$/,italic:/^(I|EM)$/,underline:/^U$/,strikeThrough:/^(S|STRIKE|DEL)$/};
 const styleOf={bold:e=>/^(bold|[6-9]00)$/.test(e.style.fontWeight),italic:e=>e.style.fontStyle==='italic',underline:e=>/underline/.test(e.style.textDecoration||e.style.textDecorationLine||''),strikeThrough:e=>/line-through/.test(e.style.textDecoration||e.style.textDecorationLine||'')};
 const has=(n,c)=>{for(let e=n&&(n.nodeType===3?n.parentElement:n);e&&e!==bd;e=e.parentElement){if(tagOf[c].test(e.tagName)||styleOf[c](e))return true}return false};
 const inList=(n,t)=>{for(let e=n&&(n.nodeType===3?n.parentElement:n);e&&e!==bd;e=e.parentElement){if(e.tagName===t)return true}return false};
 window.updBar=()=>{const s=getSelection();const ok=s.rangeCount&&bd.contains(s.anchorNode)&&document.activeElement===bd;
  document.querySelectorAll('#bar [data-c]').forEach(b=>{const c=b.dataset.c;let on=false;if(ok){const n=s.anchorNode;
   if(tagOf[c])on=has(n,c);else if(c==='insertOrderedList')on=inList(n,'OL');else if(c==='insertUnorderedList')on=inList(n,'UL')}
   b.classList.toggle('on',!!on)})};
 document.addEventListener('selectionchange',()=>requestAnimationFrame(updBar));
 ['input','keyup','focusin','focusout','touchend','pointerup'].forEach(ev=>document.addEventListener(ev,()=>setTimeout(updBar,30),true));
 const bar=$('#bar');if(bar)bar.addEventListener('click',()=>setTimeout(updBar,30),true);
 updBar();
})();

// ===== image viewer (lightbox) =====
(()=>{const bd=$('#body');let o=null;
 const close=()=>{if(o){o.remove();o=null}};
 const prev=window.__back;window.__back=()=>{if(o){close();return true}return prev?prev():false};
 function open(src){close();o=document.createElement('div');o.id='lbx';
  o.innerHTML='<div class="lb-top"><button class="lb-x" aria-label="إغلاق">✕</button><span class="sp"></span><button class="lb-o">فتح / حفظ</button></div><div class="lb-st"><img alt=""></div>';
  document.body.appendChild(o);const im=o.querySelector('img'),st=o.querySelector('.lb-st');im.src=src;im.draggable=false;
  let sc=1,tx=0,ty=0;const P=new Map();let d0=0,s0=1,last=null,lt=0;
  const ap=()=>{im.style.transform=`translate(${tx}px,${ty}px) scale(${sc})`};
  const clamp=()=>{if(sc<=1){tx=ty=0;return}const r=im.getBoundingClientRect();const w=st.clientWidth,h=st.clientHeight;const mx=Math.max(0,(im.offsetWidth*sc-w)/2),my=Math.max(0,(im.offsetHeight*sc-h)/2);tx=Math.max(-mx,Math.min(mx,tx));ty=Math.max(-my,Math.min(my,ty))};
  const zoomAt=(ns,cx,cy)=>{ns=Math.max(1,Math.min(8,ns));const r=st.getBoundingClientRect();const px=cx-(r.left+r.width/2),py=cy-(r.top+r.height/2);tx=px-(px-tx)*ns/sc;ty=py-(py-ty)*ns/sc;sc=ns;clamp();ap()};
  st.addEventListener('pointerdown',e=>{st.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===2){const[a,b]=[...P.values()];d0=Math.hypot(a[0]-b[0],a[1]-b[1]);s0=sc}last=[e.clientX,e.clientY]});
  st.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;const p=P.get(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);
   if(P.size===2){const[a,b]=[...P.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d0)zoomAt(s0*d/d0,(a[0]+b[0])/2,(a[1]+b[1])/2)}
   else if(sc>1){tx+=e.clientX-p[0];ty+=e.clientY-p[1];clamp();ap()}});
  const up=e=>{const was=P.has(e.pointerId);P.delete(e.pointerId);if(!was)return;if(P.size===0&&last&&Math.hypot(e.clientX-last[0],e.clientY-last[1])<8){const t=Date.now();if(t-lt<320){if(sc>1){sc=1;tx=ty=0;ap()}else zoomAt(2.5,e.clientX,e.clientY);lt=0}else lt=t}if(P.size<2)d0=0};
  st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
  st.addEventListener('wheel',e=>{e.preventDefault();zoomAt(sc*(e.deltaY<0?1.2:1/1.2),e.clientX,e.clientY)},{passive:false});
  o.querySelector('.lb-x').onclick=close;
  o.querySelector('.lb-o').onclick=()=>{const m=(src.match(/^data:([^;,]+)/)||[])[1]||'image/png',ext=(m.split('/')[1]||'png').replace('jpeg','jpg');const N=window.DaftarNative;
   if(N&&typeof N.openFile==='function'&&src.startsWith('data:'))try{N.openFile('image.'+ext,m,src.split(',')[1]);return}catch(x){}
   const a=document.createElement('a');a.href=src;a.download='image.'+ext;document.body.appendChild(a);a.click();a.remove()};
  document.addEventListener('keydown',function k(e){if(!o){document.removeEventListener('keydown',k);return}if(e.key==='Escape'){close()}},true)}
 window.openLightbox=open;
 bd.addEventListener('click',e=>{const im=e.target.closest&&e.target.closest('img');if(!im||!bd.contains(im))return;const s=im.getAttribute('src');if(!s)return;e.preventDefault();e.stopPropagation();
  if($('#ed').classList.contains('ro')){open(s);return}
  menu([['عرض الصورة',()=>open(s)],['استبدال بصورة تانية',()=>{window.__repl=im;window.__replT=Date.now();const N=window.DaftarNative;if(N&&typeof N.pick==='function')N.pick('image','i');else $('#imgfile').click()}]],e.clientX,e.clientY)},true);
 ICO.unshift(['عرض الصورة','focus'],['استبدال','refresh']);
 // replace mode: the next picked image replaces the tapped one
 const ai=addImgs;addImgs=async function(files){const t=window.__repl;window.__repl=null;
  if(t&&Date.now()-window.__replT<180000&&document.body.contains(t)){const f=[...files].find(x=>!x.type||x.type.startsWith('image/'));if(!f)return toast('مقدرتش أبدّل الصورة');try{t.setAttribute('src',await shrink(f));t.removeAttribute('style');t.removeAttribute('width');t.removeAttribute('height');later();toast('اتبدلت الصورة')}catch(e){toast('مقدرتش أبدّل الصورة')}return}
  return ai(files)};
 bd.addEventListener('paste',()=>{window.__repl=null},true);
})();

// ===== long-press on a note in the list: options menu =====
ICO.unshift(['تثبيت','pin'],['إلغاء التثبيت','pin'],['وصول سريع','star'],['شيل من الوصول','star'],['تحديد','check'],['نقل لدفتر','merge'],['نقل للسلة','trash'],['مسح نهائي','trash']);
window.rowMenu=function(n,x,y){
 if(n.tr){return menu([['استرجاع',()=>{n.tr=0;n.u=Date.now();save();renderAll();autosync()}],['مسح نهائي',async ()=>{if(!(await askYes('مسح نهائي؟')))return;S.deleted[n.id]=Date.now();S.notes=S.notes.filter(z=>z!==n);save();renderAll();autosync()}]],x,y)}
 menu([
  [n.pin?'إلغاء التثبيت':'تثبيت فوق',()=>swipeDo(n,'pin')],
  [n.star?'شيل من الوصول السريع':'وصول سريع',()=>{n.star=n.star?0:1;n.u=Date.now();if(cur&&cur.id===n.id)$('#star').classList.toggle('on',!!n.star);save();renderAll();autosync();toast(n.star?'اتضافت للوصول السريع':'اتشالت من الوصول السريع')}],
  ['نسخة من الملاحظة',()=>{newNote({title:(n.title||'')+' (نسخة)',html:n.html,tags:[...n.tags],book:n.book,enc:n.enc||null});renderAll();autosync();toast('اتعملت نسخة')}],
  ['نقل لدفتر',()=>{if(!S.books.length)return toast('مفيش دفاتر، اعمل دفتر الأول');modal('<h3>نقل إلى دفتر</h3>'+S.books.map(b=>`<div class="nb" data-mv1="${b.id}"><span>${esc(b.name)}</span></div>`).join(''));$$('[data-mv1]').forEach(d=>d.onclick=async()=>{n.book=d.dataset.mv1;n.u=Date.now();closeM();await save();renderAll();autosync();toast('اتنقلت')})}],
  ['تحديد',()=>{sel.add(n.id);setSel(true)}],
  ['نقل للسلة',()=>swipeDo(n,'del')]
 ],x,y)};

// ===== links with a short display name =====
(()=>{const bd=$('#body');
 const isUrl=x=>/^(https?:\/\/|www\.)\S+$/i.test((x||'').trim());
 const norm=u=>{u=(u||'').trim();if(!u)return'';if(/^(https?:|mailto:|tel:)/i.test(u))return u;if(/^[a-z][a-z0-9+.-]*:/i.test(u))return'';return'https://'+u};
 const anchorAt=r=>{const n=r&&r.commonAncestorContainer;const e=n&&(n.nodeType===3?n.parentElement:n);const a=e&&e.closest&&e.closest('a:not(.att)');return a&&bd.contains(a)?a:null};
 K.link=()=>{const r=selR&&bd.contains(selR.commonAncestorContainer)?selR.cloneRange():null;const a=anchorAt(r);const st=r?r.toString().trim():'';
  let url=a?a.getAttribute('href')||'':(isUrl(st)?st:''),name=a?(a.textContent||'').trim():(isUrl(st)?'':st);if(name===url)name='';
  modal(`<h3>${a?'تعديل الرابط':'إضافة رابط'}</h3><label style="display:block;margin:8px 0 4px;font-size:.9em;opacity:.7">الرابط</label><input id="lk-u" type="url" dir="ltr" inputmode="url" placeholder="https://" style="width:100%"><label style="display:block;margin:12px 0 4px;font-size:.9em;opacity:.7">الاسم المختصر (اختياري)</label><input id="lk-n" type="text" placeholder="مثلاً: رابط الدفع" style="width:100%"><button class="p" id="lk-go" style="margin-top:14px;width:100%">${a?'حفظ':'إضافة'}</button>${a?'<button id="lk-rm" style="margin-top:8px;width:100%;padding:12px">شيل الرابط (يفضل النص)</button>':''}`);
  const U=$('#lk-u'),N=$('#lk-n');U.value=url;N.value=name;setTimeout(()=>(url?N:U).focus(),350);
  $('#lk-go').onclick=()=>{const u=norm(U.value);if(!u){toast('الرابط مش مظبوط');return}const nm=N.value.trim()||u;closeM();
   if(a){a.setAttribute('href',u);a.textContent=nm}
   else{selR=r||selR;ins(`<a href="${esc(u)}">${esc(nm)}</a>&nbsp;`);bd.querySelectorAll('a[style]').forEach(x=>x.removeAttribute('style'))}
   later()};
  const rm=$('#lk-rm');if(rm)rm.onclick=()=>{closeM();a.replaceWith(document.createTextNode(a.textContent));later()}};
 // pasting a bare URL makes a link and offers a short name
 bd.addEventListener('paste',e=>{if(e.target.closest&&e.target.closest('.kt,.kv'))return;const sel=getSelection();if(sel.rangeCount&&sel.getRangeAt(0).toString())return;
  const t=((e.clipboardData&&e.clipboardData.getData('text/plain'))||'').trim();if(!isUrl(t)||(e.clipboardData.files&&e.clipboardData.files.length))return;
  const u=norm(t);if(!u)return;e.preventDefault();e.stopImmediatePropagation();
  ins(`<a href="${esc(u)}" data-new="1">${esc(t)}</a>&nbsp;`);bd.querySelectorAll('a[style]').forEach(x=>x.removeAttribute('style'));later();
  setTimeout(()=>{const a=bd.querySelector('a[data-new]');if(!a)return;a.removeAttribute('data-new');const r=document.createRange();r.selectNodeContents(a);selR=r;toast('اتحط الرابط','سمّيه',()=>K.link(),7000)},30)},true);
})();
