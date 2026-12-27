/* boot.js — runs before anything else on the page (v10.4.2, updated v10.60).
   - shows loading progress on the title page while the big files arrive;
   - catches errors from every script, including a file that fails to load or to parse, and shows them on screen;
   - remembers a step that never finished (the page froze or crashed), so the next start can switch to safe mode;
   - safe mode: plainer graphics for phones whose 3D graphics struggle (level 1: simpler shading, no smoothing;
     level 2: the plainest shading; worn armour still shows). Turned on and off from the title page. */
(function(){
"use strict";
var V='11.50',W=window,D=document;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,String(v))}catch(e){}return null}
function fname(u){return String(u||'').split('#')[0].split('?')[0].split('/').pop()||'page'}

/* ---- the red note: errors, so they can be screenshotted and reported ---- */
var box=null,nb=0,seen={},queue=[];
function show(m,title){try{
  m=String(m==null?'':m).slice(0,420);
  if(!D.body){queue.push([m,title]);return}
  if(seen[m])return;seen[m]=1;
  if(!box){box=D.createElement('div');box.id='lrerr';box.setAttribute('role','alert');
    box.setAttribute('style','position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:2147483000;background:rgba(58,16,10,.95);color:#ffe9dc;font:13px/1.4 -apple-system,system-ui,sans-serif;padding:10px 12px;border-radius:8px;white-space:pre-wrap;word-break:break-word;box-shadow:0 2px 12px rgba(0,0,0,.55);max-height:45vh;overflow:auto');
    box.onclick=function(){if(box&&box.parentNode)box.parentNode.removeChild(box);box=null;nb=0;seen={}};
    D.body.appendChild(box);box.textContent=(title||'Something went wrong')+' (v'+V+'). A screenshot of this helps me fix it. Tap to close.'}
  if(++nb>7)return;box.textContent+='\n• '+m}catch(e){}}
function flush(){var q=queue;queue=[];for(var i=0;i<q.length;i++)show(q[i][0],q[i][1])}

/* ---- loading progress: the scripts at the end of the page are marked data-b ---- */
var NAMES={'three-r160.min.js':'the 3D engine','sound.js':'music and sounds','itemicons.js':'item icons','icons3d.js':'item pictures','bodymh.js':'bodies',
  'skillicons.js':'skill icons','frames.js':'portrait frames','game.js':'the tale','weapons3d.js':'weapons and gear','people2.js':'people','people5.js':'armour','look6.js':'the light of the land','land2.js':'the land','sets2.js':'the landmarks','falls2.js':'the falls','camps2.js':'the camps','gates2.js':'the gates','deeps2.js':'the deeps','mobs3.js':'the foes','world.js':'the world'};
var ORDER=['three-r160.min.js','sound.js','itemicons.js','icons3d.js','bodymh.js','skillicons.js','frames.js','game.js','weapons3d.js','people2.js','people5.js','look6.js','land2.js','sets2.js','falls2.js','camps2.js','gates2.js','deeps2.js','mobs3.js','world.js'];
var got={},nOk=0,failed=[],t0=Date.now(),ready=false,threeMiss=0;
function waiting(){for(var i=0;i<ORDER.length;i++)if(!got[ORDER[i]])return ORDER[i];return null}
function paint(){try{
  var b=D.getElementById('tbar'),m=D.getElementById('tmsg');if(!b||!m||ready)return;
  var w=waiting(),s=(Date.now()-t0)/1000;
  b.style.width=Math.round(8+92*nOk/ORDER.length)+'%';
  if(failed.length){m.textContent='Could not load '+failed.map(function(f){return NAMES[f]||f}).join(', ')+'. Check the connection, then close and reopen the game.';m.className='bad';return}
  if(!w){m.textContent='Lighting the way…';return}
  m.textContent=(s>45?'Still waiting for ':'Loading ')+(NAMES[w]||w)+'… ('+nOk+' of '+ORDER.length+')'+(s>45?' — a slow connection? Keep this open, or close and reopen the game.':s>15?' — this can take a while on a slow connection.':'');
}catch(e){}}
function key(f){return /^three/.test(f)?'three-r160.min.js':f}
D.addEventListener('load',function(e){var t=e.target;if(t&&t.tagName==='SCRIPT'&&t.hasAttribute('data-b')){var f=key(fname(t.src));if(!got[f]){got[f]=1;nOk++;step('load',nOk+'/'+ORDER.length+' files, last '+f)}paint()}},true);
W.addEventListener('error',function(e){
  var t=e&&e.target;
  if(t&&t!==W&&t.tagName){ /* a file that failed to load (images are left alone: the game handles those) */
    if(t.tagName==='SCRIPT'&&t.hasAttribute('data-b')){var f=fname(t.src);
      if(f==='three-r160.min.js'){threeMiss=1;return} /* the page asks jsDelivr for the same file next */
      f=key(f);failed.push(f);show('Could not load '+(f==='three-r160.min.js'?'the 3D engine (three.js), from this site or from jsDelivr':f)+'. Check the connection, then close and reopen the game.','The game could not load');paint()}
    return}
  if(e&&(e.message||e.error))show(String(e.message||e.error)+' ('+fname(e.filename)+':'+(e.lineno||0)+':'+(e.colno||0)+')')},true);
W.addEventListener('unhandledrejection',function(e){var r=e&&e.reason;show('promise: '+(r&&r.message||r))});

/* ---- steps that must finish: a freeze or crash leaves the step behind for the next start ---- */
var BC='lr_bc',prev=null;
try{prev=JSON.parse(ls(BC)||'null')}catch(e){prev=null}
function step(s,info){ls(BC,JSON.stringify({s:s,i:String(info||'').slice(0,160),t:Date.now(),v:V}))}
function done(){ls(BC,null)}
/* the player left on purpose (switched app, closed it): a frozen page cannot run this, so what is left behind is a real stop */
D.addEventListener('visibilitychange',function(){if(D.visibilityState==='hidden')done()});
W.addEventListener('pagehide',function(){done()});

/* ---- safe mode ---- */
function safeLv(){var v=+(ls('lr_safe')||0);return v>0?Math.min(2,v|0):0}
function setSafe(lv){
  var was=safeLv();lv=Math.max(0,Math.min(2,lv|0));
  if(lv>0){if(!was){var g=ls('lr_gfx');ls('lr_gfx_pre',g||'');var o={};try{o=JSON.parse(g||'{}')||{}}catch(e){o={}}
      o.q=0;o.shadows=0;o.res=0;o.grass=1;o.post=0;o.auto=1;o.v=2;ls('lr_gfx',JSON.stringify(o))}
    ls('lr_safe',lv)}
  else{ls('lr_safe',null);var p=ls('lr_gfx_pre');if(p!==null){if(p)ls('lr_gfx',p);else ls('lr_gfx',null);ls('lr_gfx_pre',null)}}
}
var note='';
if(prev&&prev.t&&Date.now()-prev.t<14*864e5){
  var what=prev.s==='enter'?'entering the world':prev.s==='preview'?'drawing a character':prev.s==='menu'?'opening the title page':'loading',
      lv=safeLv();
  note='Last time the game stopped while '+what+(prev.i?' ('+prev.i+')':'')+'.';
  /* a stop while a file was still arriving is most likely the connection: only stops while the game was working turn safe mode on */
  if(prev.s==='enter'||prev.s==='preview'||prev.s==='menu'||(prev.s==='load'&&/running/.test(prev.i||''))){
    if(lv<2){setSafe(lv+1);note+=' Safe mode is now on'+(lv+1>1?', level 2 (plainest shading)':'')+'. You can turn it off below.'}
    else note+=' Safe mode was already on. Please send me a screenshot of this.'}
}
step('load','0/'+ORDER.length+' files');

/* the title page's own buttons: safe mode on and off (works before the game's code has loaded) */
D.addEventListener('click',function(e){var t=e.target;while(t&&t!==D&&!(t.getAttribute&&t.getAttribute('data-safe')!==null))t=t.parentNode;
  if(!t||t===D)return;e.preventDefault();var a=t.getAttribute('data-safe'),on=a!=='0';setSafe(a==='+'?safeLv()+1:on?Math.max(1,safeLv()):0);done();
  if(t.textContent)t.textContent=on?'Restarting in safe mode…':'Restarting…';setTimeout(function(){try{location.reload()}catch(x){}},250)},true);

/* the fonts load without holding up the first picture */
try{var lk=D.createElement('link');lk.rel='stylesheet';lk.media='print';lk.href='fonts/fonts.css';
  lk.onload=function(){lk.media='all'};D.head.appendChild(lk)}catch(e){}

function onReady(){flush();paint();
  var s=D.getElementById('tsafe');if(s)s.outerHTML=safeHTML();
  var n=D.getElementById('tnote');if(n&&note){n.textContent=note;n.hidden=false}}
function safeHTML(){var lv=safeLv();return lv?'<span id="tsafe"><b class="tsafeon">Safe mode is on'+(lv>1?' (level 2)':'')+'</b> · <button class="tlink" data-safe="0">Turn off</button></span>':'<span id="tsafe"><button class="tlink" data-safe="1">Trouble starting? Safe mode</button></span>'}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',onReady);else onReady();
var wid=0,iv=setInterval(function(){if(ready){clearInterval(iv);return}paint()},1000);

W.LRERR=show;
W.LRBOOT={V:V,prev:prev,note:note,step:step,done:done,safe:safeLv,setSafe:setSafe,safeHTML:safeHTML,
  /* the title page is up: loading is over */
  ready:function(){if(ready)return;ready=true;done();clearInterval(iv)},
  /* a step is over once the 3D view has drawn some frames (W3.frames counts them); if it never does, the step stays behind */
  watch:function(){if(wid)clearInterval(wid);var f0=-1,n=0,id=wid=setInterval(function(){var f=-1;try{f=W3.frames()}catch(e){}
      if(f0<0)f0=f;if(f>=0&&f-f0>=20){clearInterval(id);wid=0;done();return}
      if(D.visibilityState==='hidden'){f0=-1;n=0;return}
      if(++n>60){clearInterval(id);wid=0;show('The 3D view has not drawn anything for 30 seconds. If the screen stays dark, close the game and reopen it: safe mode will be offered.','The 3D graphics are stuck')}},500)}};
})();
