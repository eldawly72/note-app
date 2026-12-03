const C='daftar-v37';const F=['fonts.css','fonts/Inter400.ttf','fonts/Inter700.ttf','fonts/IBMPlexSansArabic400.ttf','fonts/IBMPlexSansArabic700.ttf','./','index.html','app.js','ux.js','imp.js','feat.js','views.js','style.css','config.js','manifest.json','icon.svg','icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// cache first (instant start), refresh in the background for next time
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);if(u.origin!==location.origin)return;if(/^\/(dl\/|note\.apk)/.test(u.pathname))return;
e.respondWith(caches.open(C).then(c=>c.match(q,{ignoreSearch:q.mode==='navigate'}).then(m=>{const net=fetch(q).then(r=>{if(r&&r.ok)c.put(q,r.clone());return r}).catch(()=>m);return m||net})))});
