/* app.js: what the game needs when it runs as an app on the phone. Loaded before everything else on the game page; the game's own files stay as they are. */
'use strict';
(()=>{
const D=window.LRNDL,inst=D.inst(),AND=/Android/.test(navigator.userAgent),$=s=>document.querySelector(s);
window.LRNAPP={v:'11.51',b:'fe46cf9424d6',inst};
/* full screen: an app already is; in a browser tab the first tap still asks for it, but the phone is never turned sideways by force */
try{if(inst){const no=()=>Promise.reject(new Error('already full screen'));Element.prototype.requestFullscreen=no;Element.prototype.webkitRequestFullscreen=undefined}
 const o=window.screen&&screen.orientation;if(o&&o.lock)Object.defineProperty(o,'lock',{value:()=>Promise.reject(new Error('left to the phone')),configurable:true})}catch(e){}
/* the test version shows the frame counter from the start (Settings, Video turns it off) */
try{if(true&&!localStorage.getItem('lr_app_fps')){const g=JSON.parse(localStorage.getItem('lr_gfx')||'{}');g.fps=1;g.v=2;localStorage.setItem('lr_gfx',JSON.stringify(g));localStorage.setItem('lr_app_fps','1')}}catch(e){}
/* the screen stays on while the game is open */
let wl=null;const awake=async()=>{if(document.visibilityState!=='visible'||wl||!navigator.wakeLock)return;try{wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}catch(e){wl=null}};
addEventListener('pointerdown',awake,{passive:true});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')awake()});
/* a line at the top, with a button if there is something to press */
let tip=null,tipT=0;function say(t,b,f,ms){if(tip)tip.remove();tip=document.createElement('div');tip.setAttribute('role','status');tip.style.cssText="position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 12px);transform:translateX(-50%);z-index:2147482000;max-width:min(92vw,420px);width:max-content;display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:11px;border:1px solid rgba(217,182,90,.62);background:rgba(16,12,18,.95);color:#f0e4c6;font:16px/1.3 'EB Garamond',Georgia,serif;box-shadow:0 8px 26px rgba(0,0,0,.55)";
 const s=document.createElement('span');s.textContent=t;tip.appendChild(s);if(b){const k=document.createElement('button');k.textContent=b;k.style.cssText="flex:none;padding:7px 13px;border-radius:8px;border:1px solid #e2bf68;background:linear-gradient(180deg,#934a23,#6a2f16);color:#fbeed0;font:16px/1.1 'IM Fell English SC',Georgia,serif";k.onclick=()=>{hush();f()};tip.appendChild(k)}
 document.body.appendChild(tip);clearTimeout(tipT);if(ms)tipT=setTimeout(hush,ms)}
function hush(){clearTimeout(tipT);if(tip)tip.remove();tip=null}
LRNAPP.say=say;LRNAPP.hush=hush;
/* Android's back: closes what is open; twice leaves the game */
const shut=()=>{for(const f of LRNAPP.back)if(f())return true;
 const ov=(q,f)=>{const e=$(q);if(e&&!e.classList.contains('hid')){f(e);return true}return false};
 if(ov('#mpask',()=>{const n=$('#mpan');if(n)n.click()})||ov('#chatbar',()=>{const x=$('#chatx');if(x)x.click()})||ov('#pplp',e=>e.classList.add('hid'))||ov('#mlist',e=>e.classList.add('hid')))return true;
 try{if(bookOpen){closeBook();return true}}catch(e){}
 const m=$('#start:not(.hid) #mback');if(m){m.click();return true}return false};
LRNAPP.back=[];
if(inst&&AND){let armed=false,off=0;const arm=()=>{if(armed)return;armed=true;history.pushState({lrn:1},'')};addEventListener('pointerup',()=>{if(Date.now()>off)arm()},{passive:true});
 addEventListener('popstate',()=>{armed=false;if(shut()){arm();return}try{if(typeof save==='function'&&S&&!$('#hud').classList.contains('hid'))save()}catch(e){}off=Date.now()+2500;say('Press back again to leave the game','',null,2400);setTimeout(arm,2550)})}
/* files still to come (the music, if the player started early), one after another in the background; then a look now and then for a newer version */
const later=async()=>{if(!D.ok)return;const c=await D.meta('cur');if(!c)return;let l=await D.newest(8000);if(!l)return;
 if(!c.ok&&l.b===c.b){await D.get(l,{par:1,gap:250});await D.use(l,true);return}
 if(c.ok&&l.b!==c.b&&LRNAPP.told!==l.b){LRNAPP.told=l.b;say('Version '+l.v+' is ready.','Update now',()=>{try{if(S&&!$('#hud').classList.contains('hid'))save()}catch(e){}location.replace('./')},20000)}};
let lastT=Date.now();const tryLater=()=>{lastT=Date.now();later().catch(()=>{})};
addEventListener('load',()=>setTimeout(tryLater,12000));addEventListener('online',()=>setTimeout(tryLater,3000));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-lastT>18e5)setTimeout(tryLater,1500)});setInterval(()=>{if(document.visibilityState==='visible'&&Date.now()-lastT>36e5)tryLater()},3e5);
if(D.ok)D.helper().catch(()=>{});
})();
