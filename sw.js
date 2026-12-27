/* sw.js: serves the game from the phone's own store, so it plays with no signal. What is in the store, and which version is in use, is written by dl.js:
   cache "lrn-files" holds every file under its fingerprint (_h/<hash>), cache "lrn-meta" holds the list in use (_m/cur). A version is only switched when
   all its files are there, so old and new files never mix. */
'use strict';
const S=self.registration.scope,FC='lrn-files',MC='lrn-meta';let cur;
async function getCur(){if(cur===undefined){const r=await (await caches.open(MC)).match(S+'_m/cur');cur=r?await r.json():null}return cur}
async function stored(p){const c=await getCur(),e=c&&c.map[p];return e?(await caches.open(FC)).match(S+'_h/'+e[0]):undefined}
/* music asks for pieces of a file: cut them from the stored one */
async function piece(q,r){const h=q.headers.get('range'),m=h&&/^bytes=(\d*)-(\d*)$/.exec(h.trim());if(!m||(!m[1]&&!m[2]))return r;
 const b=await r.blob(),n=b.size,t=r.headers.get('content-type')||'';let a=m[1]?+m[1]:Math.max(0,n-+m[2]),z=m[1]&&m[2]?Math.min(n-1,+m[2]):n-1;
 if(a>=n||a>z)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
 return new Response(b.slice(a,z+1,t),{status:206,headers:{'Content-Type':t,'Content-Range':'bytes '+a+'-'+z+'/'+n,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}})}
/* the opening page comes from the net when there is one, so a mended one always gets through; with none, or a slow one, the stored page opens */
async function opening(q,p){const s=await stored(p);if(!s)return fetch(q);
 const net=fetch(q.url,{cache:'no-cache'}).then(r=>r.ok&&!r.redirected?r:s.clone()).catch(()=>s.clone());
 return Promise.race([net,new Promise(ok=>setTimeout(()=>ok(s.clone()),2500))])}
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data==='cur'){cur=undefined;e.waitUntil(getCur().then(c=>{if(e.ports[0])e.ports[0].postMessage(c?c.b:0)}))}});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||!q.url.startsWith(S))return;const u=new URL(q.url);if(u.searchParams.has('h'))return; /* a file being fetched for the store */
 const p=decodeURIComponent(u.origin+u.pathname).slice(S.length)||'index.html';if(p[0]==='_'||p==='files.json'||p==='sw.js')return;
 e.respondWith(p==='index.html'?opening(q,p):stored(p).then(r=>r?piece(q,r):fetch(q)))});
