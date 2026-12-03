'use strict';
// ===== Import from UpNote exports (ZIP / HTML / Markdown / TXT) =====
const IMG=/\.(png|jpe?g|gif|webp|bmp|svg)$/i;
const MIME={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',bmp:'image/bmp',svg:'image/svg+xml',pdf:'application/pdf'};
async function inflate(u8){const s=new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return new Uint8Array(await new Response(s).arrayBuffer())}
async function readZip(file){const buf=new Uint8Array(await file.arrayBuffer()),dv=new DataView(buf.buffer);let e=-1;
 for(let i=buf.length-22;i>=Math.max(0,buf.length-70000);i--){if(dv.getUint32(i,true)===0x06054b50){e=i;break}}if(e<0)throw new Error('ملف ZIP غير صالح');
 const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const out=[],td=new TextDecoder();
 for(let k=0;k<n;k++){if(dv.getUint32(p,true)!==0x02014b50)break;const meth=dv.getUint16(p+10,true),dt=dv.getUint16(p+12,true),dd=dv.getUint16(p+14,true),cs=dv.getUint32(p+20,true),fl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);
  const name=td.decode(buf.subarray(p+46,p+46+fl));p+=46+fl+xl+cl;if(name.endsWith('/')||/__MACOSX|\.DS_Store/.test(name))continue;
  const lf=dv.getUint16(off+26,true),lx=dv.getUint16(off+28,true),st=off+30+lf+lx,raw=buf.subarray(st,st+cs);
  let data;try{data=meth===0?raw:await inflate(raw)}catch(x){continue}
  const time=new Date(((dd>>9)+1980),((dd>>5)&15)-1,dd&31,dt>>11,(dt>>5)&63).getTime();out.push({path:name,data,time})}
 return out}
async function gather(files){const E=[];for(const f of files){if(/\.zip$/i.test(f.name)){E.push(...await readZip(f))}else E.push({path:f.webkitRelativePath||f.name,data:new Uint8Array(await f.arrayBuffer()),time:f.lastModified})}return E}
const base=p=>p.split('/').pop(),ext=p=>(p.split('.').pop()||'').toLowerCase();
const du8=(u8)=>new TextDecoder().decode(u8);
function b64u(u8){let s='';for(let i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(s)}
async function imgData(ent){const e=ext(ent.path),mime=MIME[e]||'image/png';const blob=new Blob([ent.data],{type:mime});
 if(ent.data.length>350000&&e!=='svg'&&e!=='gif'){try{return await shrink(blob)}catch(x){}}return`data:${mime};base64,${b64u(ent.data)}`}
function hash(s){let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)}
function mdTables(m){const L=m.split('\n'),o=[];for(let i=0;i<L.length;i++){if(/^\s*\|.*\|\s*$/.test(L[i])){const rows=[];while(i<L.length&&/^\s*\|.*\|\s*$/.test(L[i])){if(!/^\s*\|[\s:|-]+\|\s*$/.test(L[i]))rows.push(L[i].trim().replace(/^\||\|$/g,'').split('|').map(c=>esc(c.trim())));i++}i--;o.push('@@TBL'+btoa(unescape(encodeURIComponent('<table>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+(c||'&nbsp;')+'</td>').join('')+'</tr>').join('')+'</table>')))+'@@')}else o.push(L[i])}return o.join('\n')}
function cleanHtml(root){root.querySelectorAll('script,style,meta,link,title,iframe,object,embed,head').forEach(x=>x.remove());
 root.querySelectorAll('*').forEach(el=>{[...el.attributes].forEach(a=>{const k=a.name;if(/^on/.test(k)||k==='style'||k==='id'||(k==='class'&&!/\b(att|ck)\b/.test(a.value)))el.removeAttribute(k)})});
 root.querySelectorAll('li').forEach(li=>{const c=li.querySelector(':scope>input[type=checkbox]');if(c){const d=document.createElement('div');d.className='ck';d.innerHTML=`<input type="checkbox"${c.checked?' checked':''}><span>${esc(li.textContent.trim())||'&nbsp;'}</span>`;li.replaceWith(d)}});
 root.querySelectorAll('input[type=checkbox]').forEach(c=>{const d=c.parentElement;if(d&&d.tagName!=='DIV'||!d.classList.contains('ck')){const w=document.createElement('div');w.className='ck';const sp=document.createElement('span');sp.textContent=(d.textContent||'').trim()||'\u00a0';w.innerHTML=`<input type="checkbox"${c.checked?' checked':''}>`;w.appendChild(sp);d.replaceWith(w)}})}
function nbPath(path,roots){const parts=path.split('/').slice(0,-1).filter(x=>!/^(files|attachments|images|assets)$/i.test(x));return parts.slice(roots)}
async function importUpNote(files,opts={}){
 const E=await gather(files);const textE=E.filter(e=>/^(md|markdown|html?|txt)$/.test(ext(e.path))&&!/(^|\/)(Files|style)\b.*\.css$/i.test(e.path));
 const byName=new Map(),byPath=new Map();E.forEach(e=>{byPath.set(e.path.toLowerCase(),e);byName.set(base(e.path).toLowerCase(),e)});
 // common root folder (zip of a single export folder)
 const tops=new Set(textE.map(e=>e.path.split('/')[0]).filter((x,i,a)=>true));let roots=0;
 if(textE.length&&textE.every(e=>e.path.includes('/'))&&tops.size===1)roots=1;
 const res={notes:0,books:0,imgs:0,atts:0,miss:0,dup:0,bad:0};const bm=new Map(S.books.map(b=>[(b.p||'')+'|'+b.name,b]));
 const getBook=names=>{let p=null;for(const nm of names){const k=(p||'')+'|'+nm;let b=bm.get(k);if(!b){b={id:uid(),name:nm,u:Date.now()};if(p)b.p=p;S.books.push(b);bm.set(k,b);res.books++}p=b.id}return p};
 const rootBook=getBook(['مستورد من UpNote']);
 const find=(from,ref)=>{ref=decodeURIComponent(ref.split('#')[0].split('?')[0]).replace(/^\.\//,'');const dir=from.split('/').slice(0,-1);const parts=[...dir,...ref.split('/')];const st=[];for(const x of parts){if(x==='..')st.pop();else if(x&&x!=='.')st.push(x)}
  return byPath.get(st.join('/').toLowerCase())||byName.get(base(ref).toLowerCase())};
 let i=0;for(const e of textE){i++;if(opts.progress)opts.progress(i,textE.length);
  try{const raw=du8(e.data),id='up'+hash(e.path+raw.length),fname=base(e.path).replace(/\.[^.]+$/,'');if(S.notes.some(n=>n.id===id)||S.deleted[id]){res.dup++;continue}
   let title=fname,html='';const x=ext(e.path);
   if(/^html?$/.test(x)){const doc=new DOMParser().parseFromString(raw,'text/html');const t=doc.querySelector('title');const h1=doc.body.querySelector('h1');
    const root=doc.body;if(h1&&(!t||h1.textContent.trim()===t.textContent.trim()||!fname)){title=h1.textContent.trim()||title;if(root.firstElementChild===h1||root.querySelector('h1')===h1)h1.remove()}else if(t&&t.textContent.trim())title=t.textContent.trim();
    for(const im of root.querySelectorAll('img')){const s=im.getAttribute('src')||'';if(/^(data:|https?:)/.test(s))continue;const f=find(e.path,s);if(f){im.setAttribute('src',await imgData(f));res.imgs++}else{res.miss++;im.remove()}}
    for(const a of root.querySelectorAll('a[href]')){const h=a.getAttribute('href');if(/^(https?:|mailto:|#|data:)/.test(h))continue;const f=find(e.path,h);if(f&&f.data.length<3e6){a.setAttribute('href',`data:${MIME[ext(f.path)]||'application/octet-stream'};base64,${b64u(f.data)}`);a.setAttribute('download',base(f.path));a.className='att';res.atts++}else if(!f){res.miss++;a.replaceWith(...a.childNodes)}}
    cleanHtml(root);html=root.innerHTML}
   else if(x==='txt'){html=raw.split(/\r?\n/).map(l=>'<div>'+(esc(l)||'<br>')+'</div>').join('')}
   else{let m=raw.replace(/\r/g,'');const fm=m.match(/^---\n([\s\S]*?)\n---\n?/);if(fm){const tm=fm[1].match(/^title:\s*(.+)$/m);if(tm)title=tm[1].replace(/^["']|["']$/g,'');m=m.slice(fm[0].length)}
    const h=m.match(/^\s*#\s+(.+)\n/);if(h){title=h[1].trim();m=m.slice(m.indexOf(h[0])+h[0].length)}
    const toks=[];m=m.replace(/!\[[^\]]*\]\(([^)\s]+)[^)]*\)/g,(_,u)=>{toks.push(['i',u]);return'@@T'+(toks.length-1)+'@@'}).replace(/\[([^\]]+)\]\((?!https?:|mailto:|#)([^)\s]+)[^)]*\)/g,(_,t,u)=>{toks.push(['a',u,t]);return'@@T'+(toks.length-1)+'@@'});
    m=mdTables(m);html=md2h(m);
    for(let k=0;k<toks.length;k++){const [kind,u,t]=toks[k];let rep='';const f=find(e.path,u);if(kind==='i'){if(/^https?:/.test(u))rep=`<img src="${esc(u)}">`;else if(f){rep=`<img src="${await imgData(f)}">`;res.imgs++}else res.miss++}else{if(f&&f.data.length<3e6){rep=`<a class="att" download="${esc(base(f.path))}" href="data:${MIME[ext(f.path)]||'application/octet-stream'};base64,${b64u(f.data)}">${esc(t)}</a>`;res.atts++}else{rep=esc(t);if(!f)res.miss++}}
     html=html.replace('@@T'+k+'@@',rep)}
    html=html.replace(/@@TBL([A-Za-z0-9+/=]+)@@/g,(_,b)=>decodeURIComponent(escape(atob(b))))}
   const names=nbPath(e.path,roots);const book=names.length?getBook(names):rootBook;
   S.notes.push({id,title:title.slice(0,300),html,tags:[],book,pin:0,star:0,u:e.time||Date.now(),c:e.time||Date.now(),tr:0,imp:'upnote'});res.notes++}
  catch(x){res.bad++}}
 await save();renderAll();autosync();return res}
// ===== UI =====
function impDialog(){modal(`<h3>استيراد من UpNote</h3>
 <p style="margin:0;color:var(--mut);line-height:1.7;font-size:14px"><b>الأول:</b> اعمل نسخة احتياطية من نوته. بعدها اختار ملف الـ ZIP (أو ملفات HTML / Markdown) اللي صدّرته من UpNote. الدفاتر والصور والملفات بتتنقل لوحدها، والملاحظات بتنزل في دفتر اسمه «مستورد من UpNote» وتقدر تنقلها بعدين.</p>
 <button id="ip-bk">${ic('export')}&nbsp; نسخة احتياطية الأول (JSON)</button><button class="p" id="ip-go">${ic('import')}&nbsp; اختيار ملف ZIP / HTML / Markdown</button>${'webkitdirectory' in document.createElement('input')&&innerWidth>800?`<button id="ip-dir">اختيار مجلد التصدير كامل</button>`:''}
 <button id="ip-o">استيراد عادي (JSON من نوته، أو ملفات نصية)</button><div id="ip-st" style="color:var(--mut);font-size:13px"></div>`);
 const pick=(dir)=>{const f=document.createElement('input');f.type='file';f.multiple=true;if(dir)f.webkitdirectory=true;else f.accept='.zip,.html,.htm,.md,.markdown,.txt';
  f.onchange=async()=>{if(!f.files.length)return;$('#ip-st').textContent='جاري الاستيراد...';try{const r=await importUpNote([...f.files],{progress:(i,n)=>{$('#ip-st').textContent=`جاري الاستيراد ${i} / ${n}`}});
   modal(`<h3>تم الاستيراد</h3><div class="opt">${ic('notes')}<span>${r.notes} ملاحظة</span></div><div class="opt">${ic('folder')}<span>${r.books} دفتر جديد</span></div><div class="opt">${ic('image')}<span>${r.imgs} صورة · ${r.atts} ملف مرفق</span></div>${r.dup?`<div class="opt">${ic('copy')}<span>${r.dup} ملاحظة كانت مستوردة قبل كده (اتخطّت)</span></div>`:''}${r.miss?`<div class="opt dng">${ic('info')}<span>${r.miss} صورة/ملف مش لاقيه (اتصدّر من غير مجلد Files؟)</span></div>`:''}${r.bad?`<div class="opt dng">${ic('info')}<span>${r.bad} ملف فشل</span></div>`:''}<button class="p" id="ip-ok">تمام</button>`);$('#ip-ok').onclick=closeM}
   catch(x){$('#ip-st').textContent='فشل الاستيراد: '+x.message}};f.click()};
 $('#ip-bk').onclick=()=>{dl('note-backup-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(S),'application/json');$('#ip-st').textContent='اتحفظت النسخة الاحتياطية'};
 $('#ip-go').onclick=()=>pick(false);if($('#ip-dir'))$('#ip-dir').onclick=()=>pick(true);$('#ip-o').onclick=()=>{closeM();$('#file').click()}}
$('#imp').onclick=()=>{if(innerWidth<=800)setView('list');setTimeout(impDialog,innerWidth<=800?200:0)};
