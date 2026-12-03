// ===== list view styles (all titles-only). To remove a style: delete its entry here and its CSS block in views.css =====
(()=>{
const VIEWS=[
 ['titles','عناوين بس','الافتراضي، قايمة بسيطة وخصوصية'],
 ['g','معرض','كروت في عمودين زي Notion'],
 ['i','أيقونات','حرف ملوّن قدام كل عنوان'],
 ['e','كروت إيفرنوت','كارت بشريط ملوّن على الجنب'],
 ['p','أقراص','عناوين على شكل أقراص جنب بعض'],
 ['n','فهرس','قايمة مرقّمة هادية']];
const HK='daftar-vhide';const hid=()=>{try{return JSON.parse(localStorage.getItem(HK)||'[]')}catch(e){return[]}};
const ids=VIEWS.map(v=>v[0]);
function decorate(){const b=document.body;if(!ids.includes(b.dataset.ls))return;
 document.querySelectorAll('#items .row .item').forEach(it=>{const s=it.querySelector('.tt span');const t=((s&&s.textContent)||'').trim();it.dataset.l=(t.match(/[\p{L}\p{N}]/u)||['•'])[0]})}
const _r=renderList;renderList=function(){_r.apply(this,arguments);decorate()};
window.viewMenu=function(){const h=hid(),cur=gv('ls');
 const row=([k,n,d])=>`<div class="opt vo" data-v="${k}"><span class="vk">${k===cur?ic('check'):''}</span><span style="flex:1;min-width:0"><b style="display:block;font-weight:600">${esc(n)}</b><small style="color:var(--mut)">${esc(d)}</small></span>${k==='titles'?'':`<button class="vx ib" data-x="${k}" title="شيل من القايمة">${ic('close')}</button>`}</div>`;
 modal('<h3>شكل العرض</h3>'+VIEWS.filter(v=>v[0]==='titles'||!h.includes(v[0])).map(row).join('')+(h.length?`<button id="vshow" style="margin-top:10px;width:100%;padding:12px">إظهار الأشكال المخفية (${h.length})</button>`:''));
 $$('#mbox .vo').forEach(d=>d.onclick=e=>{const x=e.target.closest('[data-x]');
  if(x){e.stopPropagation();const k=x.dataset.x,l=hid();l.push(k);localStorage.setItem(HK,JSON.stringify(l));if(gv('ls')===k){setSet('ls','titles');renderList()}viewMenu();return}
  setSet('ls',d.dataset.v);closeM();renderList()});
 const s=$('#vshow');if(s)s.onclick=()=>{localStorage.removeItem(HK);viewMenu()}};
const sb=$('#sortb'),vb=document.createElement('button');vb.id='viewb';vb.className='ib';vb.title='شكل العرض';
vb.innerHTML='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>';
sb.parentNode.insertBefore(vb,sb);vb.onclick=()=>window.viewMenu();
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#st-view')){try{closeSettings()}catch(_){}setTimeout(window.viewMenu,250)}});
if(!ids.includes(gv('ls'))){setSet('ls','titles')}
renderList();
})();
// ===== quick notebook switcher (bottom-right button + sheet) =====
(()=>{const nw=$('#new');if(!nw)return;const b=document.createElement('button');b.id='nbfab';b.title='الدفاتر';b.innerHTML=ic('folder');nw.insertAdjacentElement('afterend',b);
 const sync=()=>b.classList.toggle('h',nw.classList.contains('h')||document.body.classList.contains('selmode'));new MutationObserver(sync).observe(nw,{attributes:true,attributeFilter:['class']});new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
 b.onclick=()=>{hap&&hap(8);const rows=[];const cnt=id=>S.notes.filter(n=>live(n)&&bookIds(id).includes(n.book)).length;
  const on=(t,v)=>F.t===t&&(t!=='book'||F.v===v);
  const add=(t,v,l,ico,c,d)=>rows.push(`<div class="opt nbo" data-t="${t}" data-v="${v||''}" style="padding-inline-start:${12+d*22}px">${ic(on(t,v)?'check':ico)}<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(l)}</span><small style="color:var(--mut)">${c}</small></div>`);
  add('all','','كل الملاحظات','notes',S.notes.filter(live).length,0);add('quick','','وصول سريع','star',S.notes.filter(n=>live(n)&&n.star).length||'',0);
  const walk=(p,d)=>S.books.filter(x=>(x.p||null)===p).forEach(x=>{add('book',x.id,x.name,'folder',cnt(x.id),d);walk(x.id,d+1)});walk(null,0);
  modal('<h3>الدفاتر</h3><div style="max-height:60vh;overflow:auto">'+rows.join('')+'</div>');
  $$('#mbox .nbo').forEach(d=>d.onclick=()=>{const t=d.dataset.t;F=t==='book'?{t,v:d.dataset.v}:{t};closeM();renderAll();setView('list')})}})();
// ===== note actions row at the bottom on phones (thumb reach); desktop keeps them in the top bar =====
(()=>{const ed=$('#ed'),top=$('#top');if(!ed||!top)return;const ab=document.createElement('div');ab.id='abar';ed.appendChild(ab);
 const ids=['editbtn','star','pin','lk','more'],mq=matchMedia('(max-width:800px)');
 const place=()=>{const els=ids.map(i=>document.getElementById(i)).filter(Boolean);if(mq.matches)els.forEach(e=>ab.appendChild(e));else{const sp=top.querySelector('.sp');els.forEach(e=>top.appendChild(e))}};
 place();(mq.addEventListener?mq.addEventListener('change',place):mq.addListener(place));
})();

// ===== trash: empty all / restore all =====
(()=>{const _t=renderList;renderList=function(){_t.apply(this,arguments);if(F.t!=='trash')return;const tr=S.notes.filter(n=>n.tr);if(!tr.length)return;const it=$('#items');
 const bar=document.createElement('div');bar.className='trbar';bar.innerHTML=`<button id="tr-res">${ic('refresh')}<span>استرجاع الكل</span></button><button id="tr-del" class="dng">${ic('trash')}<span>تفريغ السلة (${tr.length})</span></button>`;it.insertBefore(bar,it.firstChild);
 $('#tr-res').onclick=async()=>{const l=S.notes.filter(n=>n.tr);l.forEach(n=>{n.tr=0;n.u=Date.now()});await save();renderAll();autosync();toast('اتسترجع '+l.length+' ملاحظة')};
 $('#tr-del').onclick=()=>{const c=S.notes.filter(n=>n.tr).length;if(!c)return;
  modal(`<h3>تفريغ السلة</h3><div style="color:var(--mut);margin:-2px 0 14px;line-height:1.7">هتتمسح <b style="color:var(--fg)">${c}</b> ملاحظة نهائي. مش هتقدر ترجعها تاني.</div><button class="p dng" id="td-ok" style="width:100%;background:var(--dng,#c0392b);color:#fff">مسح ${c} ملاحظة نهائي</button><button id="td-no" style="margin-top:8px;width:100%;padding:12px">إلغاء</button>`);
  $('#td-no').onclick=()=>closeM();
  $('#td-ok').onclick=async()=>{closeM();const l=S.notes.filter(n=>n.tr);l.forEach(n=>{S.deleted[n.id]=Date.now();if(cur&&cur.id===n.id)cur=null});S.notes=S.notes.filter(n=>!n.tr);await save();renderAll();autosync();toast('اتمسح '+l.length+' ملاحظة نهائي')}}}})();
