/* dl.js: brings the game onto the phone and keeps it up to date. Used by the opening page (index.html) and by the game page (app.js). */
'use strict';
window.LRNDL=(()=>{
const S=new URL('./',location.href).href,FC='lrn-files',MC='lrn-meta',ok=!!(window.caches&&window.crypto&&crypto.subtle&&navigator.serviceWorker);
const TY={js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',html:'text/html; charset=utf-8',json:'application/json',txt:'text/plain; charset=utf-8',webmanifest:'application/manifest+json',mp3:'audio/mpeg',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2'};
const type=p=>TY[p.split('.').pop()]||'application/octet-stream',wait=ms=>new Promise(r=>setTimeout(r,ms));
const inst=()=>navigator.standalone===true||['fullscreen','standalone','minimal-ui'].some(m=>matchMedia('(display-mode: '+m+')').matches&&!document.fullscreenElement);
async function meta(k,v){const c=await caches.open(MC),u=S+'_m/'+k;if(v===undefined){const r=await c.match(u);return r?r.json():null}
 if(v===null)return c.delete(u);await c.put(u,new Response(JSON.stringify(v),{headers:{'Content-Type':'application/json'}}));return v}
/* the helper that serves the stored files */
let reg=null;async function helper(){if(!ok)return null;if(!reg){reg=navigator.serviceWorker.register('sw.js',{scope:'./'}).then(()=>navigator.serviceWorker.ready).catch(e=>{reg=null;throw e})}return reg}
async function tell(){try{const w=(await helper()).active;if(!w)return;await Promise.race([new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;w.postMessage('cur',[c.port2])}),wait(1500)])}catch(e){}}
/* the newest list on the net, or null */
async function newest(ms){const a=new AbortController(),t=setTimeout(()=>a.abort(),ms||4000);
 try{const r=await fetch(S+'files.json?t='+Date.now(),{cache:'no-store',signal:a.signal});if(!r.ok)return null;const l=await r.json();if(!l||!Array.isArray(l.f)||!l.f.length)return null;
  l.map={};for(const[p,h,n]of l.f)l.map[p]=[h,n];return l}catch(e){return null}finally{clearTimeout(t)}}
const slim=(l,full)=>({v:l.v,b:l.b,map:l.map,ok:full?1:0});
async function kept(){const c=await caches.open(FC),s=new Set();for(const r of await c.keys())s.add(r.url.slice(r.url.lastIndexOf('/')+1));return s}
async function missing(l){const k=await kept();return l.f.filter(([,h],i,a)=>!k.has(h)&&a.findIndex(x=>x[1]===h)===i)}
const hex=b=>Array.from(new Uint8Array(b,0,16),x=>x.toString(16).padStart(2,'0')).join('');
/* one file: fetched, checked against its fingerprint, stored */
async function one(c,[p,h,n,z],got_,sig){const q=(z||n)/n,got=(d,s)=>got_(d*q,s);let bad=0;for(let k=0;;k++){let had=0;
  try{const r=await fetch(S+p.split('/').map(encodeURIComponent).join('/')+'?h='+h.slice(0,10)+(bad?'&n='+Date.now():''),{cache:'no-store',signal:sig});if(!r.ok)throw new Error('http '+r.status);
   let ab;if(r.body&&r.body.getReader){const R=r.body.getReader(),o=new Uint8Array(n);let i=0;for(;;){const{done,value}=await R.read();if(done)break;if(i+value.length>n)throw new Error('size');o.set(value,i);i+=value.length;had+=value.length;got(value.length)}if(i!==n)throw new Error('size');ab=o.buffer}
   else{ab=await r.arrayBuffer();if(ab.byteLength!==n)throw new Error('size');had=n;got(n)}
   if(hex(await crypto.subtle.digest('SHA-256',ab))!==h)throw new Error('sum');
   await c.put(S+'_h/'+h,new Response(ab,{headers:{'Content-Type':type(p),'Content-Length':String(n)}}));return}
  catch(e){got(-had);if(sig&&sig.aborted)throw e;const m=String(e&&e.name)+' '+String(e&&e.message);if(/quota/i.test(m))throw Object.assign(new Error('full'),{full:1});
   if(/size|sum|http 404/.test(m)&&++bad>5)throw Object.assign(new Error('mixed'),{mixed:1}); /* the site is changing over to a newer version just now */
   if(k>400)throw e;got(0,navigator.onLine===false?'off':'try');await wait(Math.min(15000,800*Math.pow(1.6,Math.min(k,8)))+Math.random()*400)}}}
/* everything of a list that is not here yet. o: {par, sig, on(done,total,state), core()} */
async function get(l,o){o=o||{};const L=await missing(l),c=await caches.open(FC),total=L.reduce((a,f)=>a+(f[3]||f[2]),0),nc=l.core||0,idx=new Map(l.f.map((f,i)=>[f[1],i]));let done=0,i=0,left=L.filter(f=>idx.get(f[1])<nc).length,said=0;
 const got=(n,s)=>{done+=n;if(o.on)o.on(done,total,s||'')};got(0);if(!left&&o.core){said=1;o.core()}
 const run=async()=>{while(i<L.length){const f=L[i++];await one(c,f,got,o.sig);if(idx.get(f[1])<nc&&!--left&&o.core&&!said){said=1;o.core()}if(o.gap)await wait(o.gap)}};
 await Promise.all(Array.from({length:Math.max(1,Math.min(o.par||5,L.length))},run));return total}
/* from now on this list is the one in use; what no list needs is thrown away */
async function use(l,full){await meta('cur',slim(l,full));await tell();if(!full)return;const c=await caches.open(FC),need=new Set(Object.values(l.map).map(e=>e[0]));for(const r of await c.keys())if(!need.has(r.url.slice(r.url.lastIndexOf('/')+1)))await c.delete(r)}
async function room(){try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist();const e=await navigator.storage.estimate();return e.quota-e.usage}catch(e){return Infinity}}
return{S,ok,inst,meta,helper,newest,missing,get,use,room,wait}})();
