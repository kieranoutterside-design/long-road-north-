/* net.js: playing together with no server of our own and nothing to pay. A world has a name and a password. Whoever opens it is the first one in; the others find them through
   free public message boards (MQTT brokers), where everything is locked with a key made from the name and the password, so nobody else can read it. From then on the phones talk
   straight to each other (WebRTC). Two that cannot reach each other directly are carried by a third who reaches both. The game sees all this as the "room" it already knows. */
'use strict';
(()=>{
const LS={g:k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},s:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const CFG=Object.assign({brokers:['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io/mqtt','wss://test.mosquitto.org:8081/mqtt'],
 ice:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}],max:8},LS.g('lr_net')||{});
const te=new TextEncoder(),td=new TextDecoder(),rnd=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>'abcdefghijkmnpqrstuvwxyz23456789'[b&31]).join(''),hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
const clean=s=>String(s||'').normalize('NFKC').trim().replace(/\s+/g,' '),V=(window.LRNAPP&&LRNAPP.v)||'0';
/* ---- the lock: from the name and the password (capital letters make no difference: phones like to put them in by themselves) ---- */
async function lock(name,pass){const n=clean(name).toLowerCase(),b=await crypto.subtle.importKey('raw',te.encode(clean(pass).toLowerCase()),'PBKDF2',false,['deriveBits']);
 const k=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('the long road north, world 1: '+n),iterations:150000},b,384));
 return{key:await crypto.subtle.importKey('raw',k.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),top:'lrn1/'+hex(k.slice(32,48))}}
async function seal(K,o){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},K.key,te.encode(JSON.stringify(o)))),r=new Uint8Array(12+c.length);r.set(iv);r.set(c,12);return r}
async function unseal(K,u){try{return JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},K.key,u.slice(12))))}catch(e){return null}}
/* ---- one message board: MQTT 3.1.1 over a web socket, only what is needed ---- */
function board(url,topics,onmsg,onstate){let ws=null,on=true,tries=0,pt=0,rt=0,buf=new Uint8Array(0);const o={up:false,url};
 const str=s=>{const b=te.encode(s);return[b.length>>8,b.length&255,...b]},pack=(h,b)=>{let n=b.length;const l=[];do{let d=n&127;n>>=7;if(n)d|=128;l.push(d)}while(n);const r=new Uint8Array(1+l.length+b.length);r[0]=h;r.set(l,1);r.set(b,1+l.length);return r};
 const set=u=>{if(o.up!==u){o.up=u;onstate(o)}};
 const again=()=>{clearInterval(pt);set(false);if(!on)return;clearTimeout(rt);rt=setTimeout(open,Math.min(60000,1500*Math.pow(1.7,Math.min(tries++,8)))*(.8+Math.random()*.4))};
 const eat=()=>{for(;;){if(buf.length<2)return;let n=0,m=0,i=1,b;do{if(i>=buf.length)return;b=buf[i++];n|=(b&127)<<m;m+=7}while(b&128);if(buf.length<i+n)return;const h=buf[0],p=buf.slice(i,i+n);buf=buf.slice(i+n);
   if(h>>4===2){if(p[1]!==0){try{ws.close()}catch(e){}return}tries=0;ws.send(pack(0x82,[0,1,...topics.flatMap(t=>[...str(t),0])]))}
   else if(h>>4===9){set(true);clearInterval(pt);pt=setInterval(()=>{try{ws.send(new Uint8Array([0xC0,0]))}catch(e){}},35000)}
   else if(h>>4===3){const l=p[0]<<8|p[1];let j=2+l;if((h>>1)&3)j+=2;onmsg(p.slice(j))}}};
 function open(){if(!on)return;buf=new Uint8Array(0);try{ws=new WebSocket(url,'mqtt')}catch(e){return again()}const me=ws;ws.binaryType='arraybuffer';
  const kill=setTimeout(()=>{if(!o.up)try{me.close()}catch(e){}},12000);
  ws.onopen=()=>ws.send(pack(0x10,[...str('MQTT'),4,2,0,60,...str('lrn-'+rnd(14))]));
  ws.onmessage=e=>{const a=new Uint8Array(e.data),b=new Uint8Array(buf.length+a.length);b.set(buf);b.set(a,buf.length);buf=b;eat()};
  ws.onclose=()=>{clearTimeout(kill);if(me===ws)again()};ws.onerror=()=>{}}
 o.send=(t,u)=>{if(!o.up)return false;try{ws.send(pack(0x30,[...str(t),...u]));return true}catch(e){return false}};
 o.poke=()=>{if(on&&!o.up){tries=0;clearTimeout(rt);try{ws&&ws.close()}catch(e){}open()}};
 o.end=()=>{on=false;clearTimeout(rt);clearInterval(pt);try{ws&&ws.send(new Uint8Array([0xE0,0]))}catch(e){}try{ws&&ws.close()}catch(e){}o.up=false};open();return o}
/* ---- the room, as the game knows it ---- */
let me='g'+rnd(11),rev=0,seq=0,mine={},W=null;const R=new Map(),HS=new Set(),HC=new Set(),ST=new Set();
const SLOW=new Set(['lk','n','l','m','on']),fz=o=>Object.freeze(Object.assign({},o));
const self=()=>Object.freeze({peer:me,by:null,isMe:true,sameTab:true,kind:'viewer',guest:false,presence:fz(mine),updatedAt:Date.now()});
const view=r=>r.v||(r.v=Object.freeze({peer:r.id,by:null,isMe:false,sameTab:false,kind:'viewer',guest:false,presence:fz(r.P),updatedAt:Date.now()}));
const seen=()=>[...R.values()].filter(r=>r.full);
let cur=null;const list=()=>cur||(cur=Object.freeze([self(),...seen().map(view)]));
const fire=(j,l,u)=>{cur=null;const c={peers:list(),joined:j,left:l,updated:u};for(const h of HS)try{h(c)}catch(e){console.warn('room',e)}};
const conn=()=>{for(const h of HC)try{h(!!W)}catch(e){}},state=()=>{for(const h of ST)try{h()}catch(e){}};
const room={presence(p){const slow={};let s=0;const f={};let n=0;const per=p&&'t'in p&&'p'in p;
  for(const k in p){const v=p[k];if(!per||SLOW.has(k)){if(per&&JSON.stringify(mine[k])===JSON.stringify(v))continue;slow[k]=v;s++}else{f[k]=v;n++}if(v===null)delete mine[k];else mine[k]=v}
  cur=null;if(!W)return Promise.resolve();if(s)out({o:me,r:++rev,s:slow},0);if(n)out({o:me,q:++seq,f},1);return Promise.resolve()},
 onPeers(h){HS.add(h);setTimeout(()=>{if(HS.has(h))h({peers:list(),joined:list(),left:[],updated:[]})},0);return()=>HS.delete(h)},peers:list,connected:()=>!!W,
 onConnection(h){HC.add(h);setTimeout(()=>{if(HC.has(h))h(!!W)},0);return()=>HC.delete(h)}};
window.claude={use:n=>n==='room'?Promise.resolve(room):Promise.reject(new Error('not in the app'))};
/* ---- from phone to phone: one link for each other player. Channel 0 is sure and in order (who, chat, armour), channel 1 is quick (where, how one stands) ---- */
const wire=(l,o,q)=>{const c=q?l.f:l.s;if(!c||c.readyState!=='open')return false;if(q&&c.bufferedAmount>60000)return false;try{c.send(typeof o==='string'?o:JSON.stringify(o));return true}catch(e){return false}};
const up=()=>W?[...W.L.values()].filter(l=>l.up):[];
const out=(o,q)=>{const t=JSON.stringify(o);for(const l of up())wire(l,t,q)};
const whole=o=>o===me?{o:me,r:rev,q:seq,a:mine}:(()=>{const r=R.get(o);return r&&r.full?{o,r:r.r,q:r.q,a:r.P}:null})();
/* who carries for whom: of all who reach both, the one with the lowest name */
const carry=(o,p)=>{if(p.id===o||p.links.has(o))return false;for(const x of up())if(x.id<me&&x.id!==o&&x.id!==p.id&&x.links.has(o)&&x.links.has(p.id))return false;return true};
const tellLinks=()=>out({k:'l',l:up().map(l=>l.id)},0);
function take(l,o){l.at=Date.now();if(o.k){
   if(o.k==='l'){const was=l.links;l.links=new Set(o.l);for(const d of up())if(d!==l&&!l.links.has(d.id)&&carry(d.id,l)){const w=whole(d.id);if(w)wire(l,w,0)}for(const id of was)if(!l.links.has(id))lost(id);return}
   if(o.k==='w'){const w=whole(o.o);if(w)wire(l,w,0);return}
   if(o.k==='b'){gone(o.o);return}return}
 if(!o.o||o.o===me||typeof o.o!=='string'||o.o.length>24)return;let r=R.get(o.o);if(!r){if(!o.a&&o.o!==l.id&&!l.links.has(o.o))return;r={id:o.o,P:{},r:-1,q:-1,full:false,v:null,ask:0};R.set(o.o,r)}
 r.at=Date.now();let j=[],u=0;
 if(o.a){if(o.r>=r.r){r.P=o.a;r.r=o.r;r.q=Math.max(r.q,o.q|0);u=1;if(!r.full){r.full=true;j=[r]}}}
 else if(o.s){if(o.r<=r.r&&r.full)return;if(!r.full||o.r!==r.r+1){if(Date.now()-r.ask>700){r.ask=Date.now();wire(l,{k:'w',o:o.o},0)}return}r.r=o.r;for(const k in o.s)if(o.s[k]===null)delete r.P[k];else r.P[k]=o.s[k];u=1}
 else if(o.f){if(o.q<=r.q)return;r.q=o.q;if(!r.full)return;Object.assign(r.P,o.f);u=1}
 if(u){r.v=null;const v=view(r);fire(j.length?[v]:[],[],j.length?[]:[v]);if(j.length)state()}
 if(o.o===l.id){let t=null;for(const p of up())if(p!==l&&carry(o.o,p))wire(p,t||(t=JSON.stringify(o)),!!o.f)}}
function gone(id){const r=R.get(id);if(!r)return;R.delete(id);if(r.full)fire([],[view(r)],[]);state()}
/* someone is only gone when nobody reaches them any more */
function lost(id){if(!R.has(id))return;setTimeout(()=>{const r=R.get(id);if(!r)return;const l=W&&W.L.get(id);if(l&&l.up)return;if(up().some(x=>x.links.has(id)))return;gone(id)},W?6000:0)}
function drop(l,why){if(l.dead)return;l.dead=1;const was=l.up;l.up=false;clearTimeout(l.to);try{l.pc.close()}catch(e){}if(W&&W.L.get(l.id)===l)W.L.delete(l.id);if(was){tellLinks();lost(l.id);state();if(W)setTimeout(()=>hello(l.id),1200+Math.random()*800)}}
function link(id){const old=W.L.get(id);if(old)drop(old,'again');const pc=new RTCPeerConnection({iceServers:CFG.ice}),l={id,pc,links:new Set(),up:false,at:Date.now(),t0:Date.now()};W.L.set(id,l);
 l.s=pc.createDataChannel('sure',{negotiated:true,id:0});l.f=pc.createDataChannel('quick',{negotiated:true,id:1,ordered:false,maxPacketLifeTime:220});
 const op=()=>{if(l.up||l.dead||l.s.readyState!=='open')return;l.up=true;clearTimeout(l.to);wire(l,{o:me,r:rev,q:seq,a:mine},0);tellLinks();state()};
 l.s.onopen=op;const got=e=>{let o;try{o=JSON.parse(e.data)}catch(x){return}if(o&&typeof o==='object')try{take(l,o)}catch(x){console.warn('net',x)}};l.s.onmessage=got;l.f.onmessage=got;l.s.onclose=()=>drop(l,'closed');
 pc.onconnectionstatechange=()=>{const s=pc.connectionState;if(s==='failed'||s==='closed')drop(l,s);else if(s==='disconnected'){clearTimeout(l.dt);l.dt=setTimeout(()=>{if(pc.connectionState==='disconnected')drop(l,'silent')},9000)}};
 l.to=setTimeout(()=>{if(!l.up)drop(l,'no way through')},25000);return l}
/* all the ways to reach this phone are gathered first, then sent in one letter */
const gathered=pc=>new Promise(ok=>{if(pc.iceGatheringState==='complete')return ok();let t=0;const end=()=>{clearTimeout(t);clearTimeout(z);ok()},z=setTimeout(end,3500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete')end()});pc.addEventListener('icecandidate',e=>{if(e.candidate&&/ srflx /.test(e.candidate.candidate)){clearTimeout(t);t=setTimeout(end,350)}})});
/* ---- finding each other ---- */
async function post(to,o){const w=W;if(!w)return;const u=await seal(w.K,Object.assign({i:rnd(10),f:me,t:to||0,v:V},o));for(const b of w.B)b.send(to?w.K.top+'/'+to:w.K.top,u)}
const hello=to=>post(to,{k:'h',n:up().length});
async function offer(id){if(LRNNET.deny&&LRNNET.deny(id))return;const w=W,l=link(id);try{await l.pc.setLocalDescription(await l.pc.createOffer());await gathered(l.pc);if(W===w&&!l.dead)await post(id,{k:'o',s:l.pc.localDescription.sdp})}catch(e){drop(l,'offer')}}
async function letter(u){const w=W;if(!w)return;const o=await unseal(w.K,u);if(!o||W!==w||o.f===me||(o.t&&o.t!==me)||w.ids.has(o.i))return;w.ids.add(o.i);if(w.ids.size>400)w.ids=new Set([...w.ids].slice(-200));const id=String(o.f).slice(0,24),l=w.L.get(id);
 if(!w.found){w.found=true;state()}
 if(o.k==='h'){if(l&&(l.up||Date.now()-l.t0<9000))return;if(!l&&w.L.size>=CFG.max-1){post(id,{k:'x'});return}if(me<id)offer(id);else if(o.t!==me||Date.now()-(w.said.get(id)||0)>4000){w.said.set(id,Date.now());hello(id)}return}
if(o.k==='o'){if(LRNNET.deny&&LRNNET.deny(id))return;if(l&&l.up&&Date.now()-l.at<4000)return;if(!l&&w.L.size>=CFG.max-1)return;const n=link(id);try{await n.pc.setRemoteDescription({type:'offer',sdp:o.s});await n.pc.setLocalDescription(await n.pc.createAnswer());await gathered(n.pc);if(W===w&&!n.dead)await post(id,{k:'a',s:n.pc.localDescription.sdp})}catch(e){drop(n,'answer')}return}
 if(o.k==='a'){if(l&&!l.up&&l.pc.signalingState==='have-local-offer')try{await l.pc.setRemoteDescription({type:'answer',sdp:o.s})}catch(e){drop(l,'answer')}return}
 if(o.k==='x'&&!up().length){w.fullUp=true;state();return}
 if(o.k==='b'){if(l)drop(l,'bye');gone(id)}}
async function enter(name,pass,own){leave();me=(own?'a':'g')+rnd(11);rev=0;seq=0;const w={name:clean(name),pass:clean(pass),own:!!own,L:new Map(),B:[],ids:new Set(),said:new Map(),found:false,t0:Date.now(),K:null,tm:0};W=w;state();w.K=await lock(name,pass);if(W!==w)return;
 let first=0;w.B=CFG.brokers.map(u=>board(u,[w.K.top,w.K.top+'/'+me],letter,b=>{if(b.up&&W===w){if(!first){first=1;w.on=Date.now()}hello()}state()}));
 let n=0;const beat=()=>{if(W!==w)return;n++;const now=Date.now();for(const l of [...w.L.values()])if(l.up&&now-l.at>40000)drop(l,'silent');out({k:'p'},0);for(const r of [...R.values()])if(now-r.at>60000&&!(w.L.get(r.id)||{}).up)gone(r.id);
   const alone=!up().length;if(alone?(n<6||n%5===0):n%18===0)hello();w.tm=setTimeout(beat,5000)};w.tm=setTimeout(beat,2500);
 conn();fire([],[],[]);LS.s('lr_worlds',[{n:w.name,p:w.pass,o:w.own?1:0,t:Date.now()},...(LS.g('lr_worlds')||[]).filter(x=>x&&clean(x.n).toLowerCase()!==w.name.toLowerCase())].slice(0,5))}
function leave(){const w=W;if(!w)return;out({k:'b',o:me},0);if(w.K)post(0,{k:'b'});W=null;clearTimeout(w.tm);setTimeout(()=>{for(const b of w.B)b.end();for(const l of w.L.values()){l.dead=1;clearTimeout(l.to);try{l.pc.close()}catch(e){}}},250);const L=seen().map(view);R.clear();if(L.length)fire([],L,[]);conn();state()}
addEventListener('pagehide',()=>{if(W){out({k:'b',o:me},0);if(W.K)post(0,{k:'b'})}});
const poke=()=>{if(!W)return;for(const b of W.B)b.poke();setTimeout(()=>{if(W&&!up().length)hello()},600)};addEventListener('online',poke);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')poke()});
window.LRNNET={enter,leave,room,on:h=>{ST.add(h);return()=>ST.delete(h)},id:()=>me,cfg:CFG,
 info(){if(!W)return null;return{name:W.name,pass:W.pass,own:W.own,boards:W.B.filter(b=>b.up).length,of:W.B.length,links:up().length,found:W.found,full:!!W.fullUp,since:Date.now()-W.t0,ready:!!W.on,people:seen().map(r=>({id:r.id,n:String(r.P.n||'').slice(0,24),l:r.P.l|0,on:r.P.on===1,via:!(W.L.get(r.id)||{}).up}))}}};
})();
