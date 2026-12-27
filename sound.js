"use strict";
/* The Long Road North — combat is recorded sound (sfx/, see LICENSE-sfx.txt, v10.36); other effects and ambience are synthesised with Web Audio; music is recorded tracks (mus/, see LICENSE-music.txt); the lute skills and the chimes are recordings too (sfx/). The old built band's
   code below is never called; its note samples (snd/) were taken out of the game in v11.22. */
const SFX=(()=>{
let ac=null,master,sfxG,ambG,BUS=null,nbuf,windG,windF,rainG,on=true,nextThunder=0,lastGrowl=0,lastStep=0,lastHit=0;
/* a phone: shorter reverb tails and fewer voices at once, so the sound never starves the frame (or itself) in a big fight */
const MOBA=(navigator.maxTouchPoints>0&&Math.min(screen.width,screen.height)<=900)||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
let VOX=0;const VMAX=MOBA?20:32,vEnd=()=>{VOX=Math.max(0,VOX-1)};
/* a reverb's impulse: noise under a falling curve; the curve is worked out every 64 samples and drawn straight between */
function mkVerb(ctx,sec,pw,fade){const sr=ctx.sampleRate,len=Math.floor(sr*sec),ir=ctx.createBuffer(2,len,sr),fl=Math.abs(fade)*sr;
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i0=0;i0<len;i0+=64){const e0=Math.pow(1-i0/len,pw),i1=Math.min(len,i0+64),e1=Math.pow(1-i1/len,pw);
  for(let i=i0;i<i1;i++){const e=e0+(e1-e0)*(i-i0)/64,f=i<fl?(fade<0?0:i/fl):1;d[i]=(Math.random()*2-1)*e*f}}}return ir}
/* volume channels: all sound, music, effects (combat, steps, chimes) and surroundings (wind, weather, wildlife); 0..1, remembered per device */
const VOL={master:1,music:1,sfx:1,amb:1};try{Object.assign(VOL,JSON.parse(localStorage.getItem('lr_vol')||'{}'))}catch(e){}
function applyVol(){if(!ac)return;const t=ac.currentTime;master.gain.setTargetAtTime(on?.85*VOL.master:0,t,.05);sfxG.gain.setTargetAtTime(VOL.sfx,t,.05);ambG.gain.setTargetAtTime(VOL.amb,t,.05)}
try{on=localStorage.getItem('lr_snd')!=='0'}catch(e){}
const rr=(a,b)=>a+Math.random()*(b-a);
function init(){
 if(ac){if(ac.state==='suspended')ac.resume();return}
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
 try{ac=new A()}catch(e){ac=null;return}
 master=ac.createGain();master.gain.value=on?.85*VOL.master:0;const comp=ac.createDynamicsCompressor();master.connect(comp);comp.connect(ac.destination);
 sfxG=ac.createGain();sfxG.gain.value=VOL.sfx;sfxG.connect(master);DK=ac.createGain();DK.connect(master);ambG=ac.createGain();ambG.gain.value=VOL.amb;ambG.connect(DK);
 nbuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const loop=(type,f,q)=>{const s=ac.createBufferSource();s.buffer=nbuf;s.loop=true;const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=ac.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(ambG);s.start();return[g,fl]};
 mg=ac.createGain();mg.gain.value=0;mg.connect(DK);M.rest=ac.currentTime+3;rmInit();
 windF=ac.createBiquadFilter();windF.type='lowpass';windF.frequency.value=3000;windF.Q.value=.4;windF.connect(ambG);rbStart()}
function out(g,pan){const b=BUS||sfxG;if(pan!==undefined&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(b)}else g.connect(b)}
function envl(g,t,a,d,pk){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
function tone(o){
 if(!ac||!on||VOX>VMAX)return;VOX++;const t=ac.currentTime+(o.at||0),os=ac.createOscillator(),g=ac.createGain();os.onended=vEnd;os.type=o.type||'sine';os.frequency.setValueAtTime(o.f,t);
 if(o.fm)os.frequency.linearRampToValueAtTime(o.fm,t+o.d*.45);if(o.f2)os.frequency.exponentialRampToValueAtTime(o.f2,t+o.d);
 let n=os;if(o.lp){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;os.connect(f);n=f}
 if(o.am){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=o.am;lg.gain.value=o.g*.6;l.connect(lg);lg.connect(g.gain);l.start(t);l.stop(t+o.d+.05)}
 if(o.vib){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=o.vib;lg.gain.value=o.f*.03;l.connect(lg);lg.connect(os.frequency);l.start(t);l.stop(t+o.d+.05)}
 n.connect(g);envl(g,t,o.a||.008,o.d,o.g);out(g,o.pan);os.start(t);os.stop(t+o.d+.06)}
function nz(o){
 if(!ac||!on||VOX>VMAX)return;VOX++;const t=ac.currentTime+(o.at||0),s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.onended=vEnd;s.buffer=nbuf;s.loop=true;f.type=o.type||'bandpass';f.Q.value=o.q||1;
 f.frequency.setValueAtTime(o.f,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+o.d);s.connect(f);f.connect(g);envl(g,t,o.a||.006,o.d,o.g);out(g,o.pan);s.start(t,Math.random());s.stop(t+o.d+.06)}
/* ambience */
function bird(){rs('bird',.07+.06*Math.random(),{pan:rr(-.85,.85),lp:rr(5000,14000),wet:.55,vr:.04})}
function cricket(){bed('crick',.07,.3)}
function owl(){rs('owl',.12,{pan:rr(-.8,.8),lp:3500,wet:.9,vr:.03})}
function frog(){rs('frog',.1,{pan:rr(-.9,.9),lp:6000,wet:.4,vr:.06})}
function crow(){rs('crowA',.1,{pan:rr(-.8,.8),lp:7000,wet:.6,vr:.05})}
/* a storm's thunder: the recorded thunder, far off (muffled, slower, mostly echo) */
function thunder(){rs('thunder',.28,{lp:600+Math.random()*900,rate:.76+Math.random()*.18,wet:1.2,pan:rr(-.7,.7),vr:0,at:Math.random()*.4})}
/* v10.46: a drop of water falling in a cave, and its echo off the stone */
let nDrip=0;function drip(){if(!ac)return;const t=ac.currentTime,f=rr(1250,2300),pan=rr(-.8,.8),v=rr(.025,.05);[[0,1],[.12,.35],[.25,.14]].forEach(([d,k])=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(f,t+d);o.frequency.exponentialRampToValueAtTime(f*.55,t+d+.08);g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(v*k,t+d+.004);g.gain.exponentialRampToValueAtTime(.0004,t+d+.2);o.connect(g);out(g,pan*(d?-.6:1));o.start(t+d);o.stop(t+d+.24)})}
let lastE=null,lastU=0,musT=0;
function update(e){
 if(!ac)return;if(e&&e.lx!==undefined){LIS.x=e.lx;LIS.z=e.lz;LIS.a=e.ly}lastE=e;lastU=performance.now();if(!musT)musT=setInterval(()=>{if(lastE&&!menuOn&&document.visibilityState==='visible'&&performance.now()-lastU<3000)music(lastE)},200);const t=ac.currentTime,w=e.w;
 /* v10.46: below ground: no wind to speak of, no birds or rain; water drips somewhere in the dark */
 if(e.dg){bed('windL',.014,1.5);bed('windH',0,1.5);bed('rainL',0,1);bed('rainH',0,1);bed('songs',0,1.5);bed('crick',0,1.5);music(e);if(!on||e.fight)return;if(t>nDrip){nDrip=t+rr(1.4,4.6);BUS=ambG;drip();BUS=null}return}
 const wl=({clear:.03,cloud:.04,mist:.025,drizzle:.05,rain:.06,storm:.2,snow:.13}[w]||.03)*(1+e.high*1.2)*(e.reg===7&&!e.town?1.35:e.forest>.3?.75:1),hv=Math.max(0,Math.min(1,(wl-.05)/.12));
 bed('windL',wl*(1-hv*.6),1.2);bed('windH',wl*hv*1.1,1.2);windF.frequency.setTargetAtTime(1800+wl*25000,t,1.4);
 bed('rainL',{drizzle:.08,rain:.12,storm:.07}[w]||0,.9);bed('rainH',{rain:.06,storm:.16}[w]||0,.9);const dry=w==='clear'||w==='cloud'||w==='mist';
 const gw=e.reg===7&&!e.town;bed('songs',!e.night&&dry?(.04+.1*e.forest)*(e.fight?.35:1)*(e.town?.5:1)*(gw?.10:1):0,2);bed('crick',e.night&&dry?.07*(e.fight?.5:1):0,2);
 if(w==='storm'&&t>nextThunder&&on){BUS=ambG;thunder();BUS=null;nextThunder=t+rr(7,22)}
 music(e);
 if(!on||e.fight)return;BUS=ambG;
 if(!e.night&&dry&&t>nBird){nBird=t+rr(2.5,7)/(.5+e.forest)*(gw?4.5:1);bird()}
 if(e.night&&(gw||e.forest>.3)&&t>nOwl){nOwl=t+rr(9,24);owl()}
 if((e.marsh||e.reg===6)&&t>nFrog){nFrog=t+rr(2.5,7);frog()}
 if(!e.night&&(e.open||gw)&&t>nCrow){nCrow=t+rr(12,30);crow()}BUS=null}
/* ---------- music: real instrument samples (FluidR3, MIT) played by a small Middle-earth band ----------
   The title theme, the Greenmarch, the towns and every battle have written tunes (see TUNES): a slow heroic theme on harp,
   whistle, strings and horn; a shepherd's air and a hop for the Greenmarch; a jig and a reel for the taverns; two long lute
   and fiddle battle tunes. The wilder regions still compose their own music as they go, from scales and progressions (STY). */
let mg=null,musOn=true,verb=null;const M={state:'',next:0,bar:0,piece:null,pg:null,rest:0};
let warOn=true;try{musOn=localStorage.getItem('lr_mus')!=='0';warOn=localStorage.getItem('lr_war')!=='0'}catch(e){}
const pk1=a=>a[Math.floor(Math.random()*a.length)];
const SMAN={violin:[55,99],cbass:[28,60],picc:[72,104],oboe:[58,94],bsn:[34,70],tbn:[40,72],tuba:[28,60],pizz:[36,84],shaku:[60,92],brass:[36,72],nylon:[36,84],steel:[36,84],harp:[36,96],flute:[60,96],strings:[36,84],cello:[36,72],horn:[36,72],choir:[48,84],trem:[36,72],timp:[36,48],taiko:[36,48],recorder:[60,96],panfl:[60,96],dulc:[48,96],abass:[28,60]};
/* real strings (VSCO 2 CE, public domain), sampled at their own notes: a solo fiddle (full and quiet bow, two spiccato takes),
   a double bass plucked and bowed, cello and viola sections held and short */
const VNL=[55,57,60,64,67,69,72,76,79,81,84,88,91,93,96],CSL=[36,40,43,47,50,53,57,60,64,67,71,74,77];
const SLIST={fidA:VNL,fidP:VNL,fidS:VNL,fidS2:VNL,cbp:[28,30,31,34,36,38,40,42,44,45,49,52,56,59],cbA:[30,31,34,36,38,40,42,44,45,49,52,56,59],celS:CSL,celP:CSL,vlaS:[48,50,52,55,59,62,65,69,72,76,79,83,86]};
const KIT={kick:'C2',snare:'D2',lotom:'F2',midtom:'A2',hitom:'C3',hat:'Gb2',ohat:'Bb2',tamb:'Gb3',crash:'Db3',clap:'Eb2',ride:'Eb3',kick2:'B1',ftom:'G2'};
const NN=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'],mName=m=>NN[m%12]+(Math.floor(m/12)-1);
const BUF={},LOADQ={};
function loadInst(ctx,k){const key=k;if(LOADQ[key])return LOADQ[key];const files=k==='kit'?Object.values(KIT).map(n=>[n,n]):k==='okit'?['C2','B1','D2','E2','A3','Db3'].map(n=>[n,n]):SLIST[k]?SLIST[k].map(m=>[m,mName(m)]):(()=>{const[a,b]=SMAN[k],o=[];for(let m=a;m<=b;m+=4)o.push([m,mName(m)]);return o})();
 BUF[k]=BUF[k]||{};return LOADQ[key]=Promise.all(files.map(([id,n])=>fetch('snd/'+k+'/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(ab=>ab?new Promise(res=>ctx.decodeAudioData(ab,b=>{BUF[k][id]=b;res()},()=>res())):null).catch(()=>null))).then(()=>{BUF[k].ready=1})}
const ready=k=>BUF[k]&&BUF[k].ready;
const IG={violin:.8,cbass:1,picc:.5,oboe:.7,bsn:.9,tbn:.85,tuba:.9,pizz:1.2,shaku:.8,brass:.9,nylon:1.7,steel:1.4,harp:1.5,flute:.8,strings:.75,cello:1,horn:.85,choir:.8,trem:.85,timp:1.2,taiko:1.1,kit:.95,recorder:.8,panfl:.85,dulc:1,abass:1.25,fidA:.8,fidP:.8,fidS:.5,fidS2:.5,cbp:1.1,cbA:.9,celS:.85,vlaS:.85,celP:1};
/* one note from a sampled instrument: nearest sample, pitched by playback rate */
const SUS={fidA:1,fidP:1,celS:1,vlaS:1,cbA:1,violin:1,strings:1,cello:1,horn:1,flute:1,recorder:1,panfl:1,shaku:1,oboe:1,bsn:1,choir:1,trem:1,tbn:1,tuba:1,brass:1,picc:1,cbass:1};
let MUTE=null;
function nt(X,k,midi,at,dur,vel,o){const B=BUF[k];if(!B||!B.ready||MUTE&&MUTE(k))return;let best=null,bd=99;for(const id in B){if(id==='ready')continue;const d=Math.abs(+id-midi);if(d<bd){bd=d;best=+id}}if(best===null)return;
 const buf=B[best],rate=Math.pow(2,(midi-best)/12)*(o&&o.det?Math.pow(2,o.det/1200):1),off=o&&o.off?Math.min(o.off*rate,buf.duration*.4):0,L=(buf.duration-off)/rate;
 if(o&&o.sus&&SUS[k]&&dur>L-.35){const seg=L-.9;nt(X,k,midi,at,seg+.6,vel,Object.assign({},o,{sus:0,rel:.6}));nt(X,k,midi,at+seg,dur-seg,vel,Object.assign({},o,{a:.55}));return}
 const s=X.ac.createBufferSource();s.buffer=buf;s.playbackRate.value=rate;const g=X.ac.createGain(),v=(vel||.8)*IG[k],a=o&&o.a||.004,rel=o&&o.rel||.25,end=Math.min(dur,L);
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+a);if(end>a+.02){g.gain.setValueAtTime(v,Math.max(at+a,at+end-rel));g.gain.linearRampToValueAtTime(0,at+end)}
 if(o&&o.vib&&s.detune&&end>o.vib[2]+.3){const lfo=X.ac.createOscillator(),lg=X.ac.createGain();lfo.frequency.value=o.vib[1]*(.92+Math.random()*.16);lg.gain.setValueAtTime(0,at);lg.gain.setValueAtTime(0,at+o.vib[2]);lg.gain.linearRampToValueAtTime(o.vib[0],at+o.vib[2]+.35);lfo.connect(lg);lg.connect(s.detune);lfo.start(at);lfo.stop(at+end+.05)}
 s.connect(g);g.connect(o&&o.dst||X.ins[k]||X.dst);s.start(at,off);s.stop(at+end+.05)}
function hit(X,name,at,vel){const B=BUF.kit;if(!B||!B.ready||MUTE&&MUTE('kit'))return;const n=KIT[name],b=B[n];if(!b)return;const s=X.ac.createBufferSource();s.buffer=b;const g=X.ac.createGain();g.gain.value=(vel||.8)*IG.kit;s.connect(g);g.connect(X.ins.kit||X.dst);s.start(at)}
/* the band's room: a soft hall (generated impulse), and a lute voicing for the nylon guitar */
function makeBand(ac,dst){const mkIR=(sec,pw)=>mkVerb(ac,MOBA?sec*.65:sec,pw,.012);
 const wet=ac.createGain();wet.gain.value=.32;const cv=ac.createConvolver();cv.buffer=mkIR(2.6,2.6);wet.connect(cv);cv.connect(dst);
 const room=ac.createGain();room.gain.value=.3;const cr=ac.createConvolver();cr.buffer=mkIR(1.1,3.4);room.connect(cr);cr.connect(dst);
 const bus=ac.createGain();bus.connect(dst);bus.connect(wet);return{ac,bus,wet,room,dst}}
/* per-piece voicings: lute (thin lows, nasal bump, bright pluck), guitar warmth, drums */
function mkIns(ac,out){const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=170;const pk=ac.createBiquadFilter();pk.type='peaking';pk.frequency.value=1250;pk.Q.value=1.1;pk.gain.value=5;const hs=ac.createBiquadFilter();hs.type='highshelf';hs.frequency.value=3800;hs.gain.value=3;hp.connect(pk);pk.connect(hs);hs.connect(out);
 const ls=ac.createBiquadFilter();ls.type='lowshelf';ls.frequency.value=220;ls.gain.value=2;ls.connect(out);const kd=ac.createGain();kd.gain.value=.9;kd.connect(out);const wl=ac.createBiquadFilter();wl.type='lowpass';wl.frequency.value=4200;wl.Q.value=.5;wl.connect(out);return{nylon:hp,steel:ls,kit:kd,taiko:kd,timp:kd,picc:wl,fid:fidChain(ac,out)}}
function pieceX(B,ac){const pg=ac.createGain();pg.gain.value=1;pg.connect(B.bus);return{ac,dst:pg,ins:mkIns(ac,pg),pg}}
/* scales and progressions */
const SC={maj:[0,2,4,5,7,9,11],mix:[0,2,4,5,7,9,10],dor:[0,2,3,5,7,9,10],aeo:[0,2,3,5,7,8,10],phr:[0,1,3,5,7,8,10],hmin:[0,2,3,5,7,8,11]};
const dm=(sc,root,d)=>root+sc[((d%7)+7)%7]+12*Math.floor(d/7);
/* styles: an original orchestral and folk score, composed as it plays. Beats per bar, scale, root, progressions (scale degrees), sections */
const STY={
 green:{vol:1.15,n:'Greenmarch',bpm:96,beats:3,rh:'w3',sc:'maj',root:62,penta:1,prog:[[0,3,4,0],[0,5,3,4],[0,3,5,4],[0,4,3,0]],bars:16,rest:[10,22],need:['harp','nylon','steel','strings','cbass','kit']},
 greenN:{vol:1.85,n:'Greenmarch night',bpm:62,beats:3,rh:'w3',sc:'maj',root:62,penta:1,prog:[[0,5,3,4],[0,3,5,0]],bars:12,rest:[18,34],need:['harp','nylon','strings']},
 mirk:{vol:0.67,n:'Mirkwold',bpm:186,beats:6,rh:'jig',sc:'dor',root:62,prog:[[0,6,3,0],[0,3,6,0],[0,6,5,6],[0,2,6,0]],bars:16,rest:[10,22],need:['nylon','steel','harp','kit','cbass']},
 mirkN:{vol:2.05,n:'Mirkwold night',bpm:58,beats:4,rh:'slow',sc:'dor',root:50,prog:[[0,6,3,0],[0,3,0,6]],bars:12,rest:[18,34],need:['harp','nylon','strings','cbass']},
 stone:{vol:1.9,n:'Stonereach',bpm:60,beats:4,rh:'slow',sc:'aeo',root:57,prog:[[0,5,2,6],[0,3,5,4],[0,6,5,6],[0,5,3,6]],bars:16,rest:[12,24],need:['strings','cbass','cello','horn','choir','steel','timp']},
 stoneN:{vol:2.4,n:'Stonereach night',bpm:52,beats:4,rh:'slow',sc:'aeo',root:57,prog:[[0,5,3,4],[0,6,5,4]],bars:12,rest:[18,34],need:['strings','cbass','choir','oboe','steel']},
 dusk:{vol:2.4,n:'Duskmoor',bpm:46,beats:4,rh:'slow',sc:'phr',root:50,prog:[[0,1,0,6],[0,5,1,0],[0,3,1,0]],bars:12,rest:[16,32],need:['trem','choir','cbass','bsn','harp','timp']},
 town:{vol:0.73,n:'Tavern',bpm:228,beats:6,rh:'jig',sc:'mix',root:62,prog:[[0,6,3,0],[0,3,6,4],[0,4,6,0]],bars:16,rest:[6,12],need:['violin','nylon','picc','kit','cbass']},
 frost:{vol:3.1,n:'Rimefells',bpm:54,beats:4,rh:'slow',sc:'aeo',root:62,prog:[[0,5,3,4],[0,3,6,5],[0,6,3,4]],bars:12,rest:[14,28],need:['harp','steel','strings','cbass','choir']},
 bog:{vol:2.2,n:'Sallowmire',bpm:66,beats:4,rh:'slow',sc:'phr',root:45,prog:[[0,1,0,6],[0,3,1,0],[0,1,3,1]],bars:12,rest:[14,28],need:['bsn','pizz','trem','cbass','oboe']},
 fair:{vol:1.7,n:'Fairweald',bpm:92,beats:3,rh:'w3',sc:'maj',root:64,penta:1,prog:[[0,3,4,0],[0,5,3,4],[0,3,5,6]],bars:16,rest:[10,22],need:['harp','nylon','strings','cbass','oboe','kit']},
 black:{vol:2.5,n:'Blackreach',bpm:44,beats:4,rh:'slow',sc:'phr',root:43,prog:[[0,1,0,6],[0,5,1,0],[0,1,4,1]],bars:12,rest:[12,26],need:['trem','choir','cbass','timp','taiko','horn','kit']},
 townD:{vol:1.9,n:'Lanternwatch',bpm:56,beats:4,rh:'slow',sc:'aeo',root:57,prog:[[0,5,3,4],[0,3,4,0]],bars:12,rest:[14,26],need:['oboe','harp','strings','cbass']}};
/* the orchestral bass drum and cymbal, for weight at the start of a battle tune's sections */
/* vowel formants for the grunts a body gives when struck */
const VOW={a:[[730,1],[1090,.5],[2440,.25]],o:[[570,1],[840,.55],[2410,.2]],e:[[530,1],[1840,.45],[2480,.25]],u:[[300,1],[870,.4],[2240,.15]]};
const OKIT={bd:'C2',bd2:'B1',sd:'D2',sd2:'E2',cym:'A3',cym2:'Db3'};
function okh(X,name,at,vel){const B=BUF.okit;if(!B||!B.ready||MUTE&&MUTE('okit'))return;const b=B[OKIT[name]];if(!b)return;const s=X.ac.createBufferSource();s.buffer=b;const g=X.ac.createGain();g.gain.value=(vel||.8)*1.1;s.connect(g);g.connect(X.ins.okit||X.ins.kit||X.dst);s.start(at)}
/* a melody for the piece: chord tones on strong beats, steps between; folk tunes keep to the five-note scale */
const RH={w3:[[1,1,1],[2,1],[1,2],[3],[1.5,.5,1],[2,.5,.5],[1,.5,.5,1]],jig:[[3,3],[2,1,2,1],[3,1,1,1],[1,1,1,3],[6],[2,1,3],[1,1,1,2,1]],slow:[[4],[2,2],[3,1],[2,1,1],[4],[1,1,2],[3,1]],march:[[2,2],[2,1,1],[1,1,2],[3,1],[4],[1,1,1,1],[1.5,.5,2]]};
const PEN=[0,1,2,4,5];
function motif(P,prog,hi){const rh=RH[P.rh||'march'],mot=[];let d=(hi?9:7)+Math.floor(Math.random()*3);
 for(let b=0;b<4;b++){const bar=[],root=prog[b],pat=b===3?pk1(rh.filter(r=>r.length<=2)):pk1(rh);pat.forEach((du,i)=>{if(i===0){const c=[root,root+2,root+4,root+7,root+9];d=c.reduce((a,x)=>Math.abs(x-d)<Math.abs(a-d)?x:a,c[0])}else{d+=pk1([-1,1,-1,1,2,-2,0,-1]);if(P.penta){let k=((d%7)+7)%7;if(!PEN.includes(k))d+=Math.random()<.5?1:-1}}d=Math.max(hi?6:3,Math.min(hi?15:13,d));bar.push([d,du])});mot.push(bar)}
 const lb=mot[3];lb[lb.length-1][0]=prog[3]===0?7:prog[3]+7>11?prog[3]:prog[3]+7;return mot}
function newPiece(X,st,t){const P=STY[st];const prog=pk1(P.prog);return{st,P,prog,mot:motif(P,prog),mot2:motif(P,prog,1),fl:Math.random()<.55,ch:Math.random()<.6,bar:0,next:t}}
/* one bar of a piece. Sections of four bars: A (sparse), A (full), B (higher, more voices), A (closing on the home note) */
function playBar(X,p){const P=p.P,t=p.next,sp=60/P.bpm,bd=sp*P.beats,b=p.bar,last=b===P.bars-1,sec=Math.floor(b/4)%4,root=p.prog[b%4],sc=SC[P.sc],R=P.root,N=(d,o)=>dm(sc,R,d)+12*(o||0),mot=(sec===2?p.mot2:p.mot)[b%4],st=p.st;
 const tri=[root,root+2,root+4],hum=()=>Math.random()*.014;
 const mel=(k,oct,vel,o)=>{let bt=0;mot.forEach(([d,du],i)=>{const dd=last&&i===mot.length-1?7:d,a=[X,N(dd,oct),t+bt*sp+hum(),du*sp*1.04+.12,vel*(i===0?1:.82)*(.94+Math.random()*.12)];if(k==='violin')fdl(...a,Object.assign({},o,{dst:X.ins.fid}));else nt(a[0],k,...a.slice(1),o);bt+=du})};
 const pad=(k,oct,vel,a,rel,degs)=>(degs||tri).forEach(x=>nt(X,k,N(x,oct),t,bd+rel*.6,vel,{a,rel}));
 const bass=(k,vel,o)=>nt(X,k,N(root,-2),t,bd+.3,vel,o||{a:.12,rel:.4});
 const arp=(k,oct,vel,pat,stepB,durM)=>pat.forEach((x,i)=>nt(X,k,N(root+x,oct),t+i*sp*stepB+hum(),sp*stepB*(durM||3),vel*(i===0?1:.78)));
 const strum=(k,at,oct,vel,dn)=>[0,2,4,7].forEach((x,i)=>nt(X,k,N(root+x,oct),at+(dn?i:3-i)*.016,sp*2.2,vel*(i===0?1:.8)));
 if(st==='green'){// pastoral 3/4: harp in broken chords, a whistle tune, the fiddle answers in the B section, strings underneath
  arp('harp',0,.6,[0,4,7,9,7,4],.5,2.5);bass('cbass',.45);if(sec>0)pad('strings',0,.32,.5,.8);
  if(sec===2){mel('steel',-1,.62,{a:.004,rel:.2});nt(X,'harp',N(root+4,1),t,bd,.2)}else mel('nylon',-1,sec===0?.66:.72,{a:.004,rel:.2});if(sec>0)[0,1].forEach(x=>nt(X,'nylon',N(root+[0,2,4][x+1],-1),t+sp*(x+1),sp*1.2,.24));
  if(sec>=1){hit(X,'lotom',t,.42);hit(X,'midtom',t+sp,.16);hit(X,'midtom',t+sp*2,.2)}if(b%4===3)[0,2,4,7,9].forEach((x,i)=>nt(X,'harp',N(root+x,1),t+bd-sp*1.2+i*.06,1.6,.32))}
 else if(st==='greenN'){// night: lone harp, a breathy wooden flute far off, soft strings
  arp('harp',-1,.5,[0,4,7,11,9,4],.5,3);pad('strings',-1,.22,1.2,1.2);if(sec===1||sec===3)mel('nylon',-1,.55,{a:.004,rel:.3})}
 else if(st==='mirk'){// a forest reel in 6/8: fiddle tune, lute strums, frame drum, harp and bass
  strum('nylon',t,-1,.6,1);strum('nylon',t+sp*3,-1,.5,1);bass('cbass',.5,{a:.02,rel:.2});
  mel(sec===2?'steel':'nylon',sec===2?-1:0,sec===2?.62:.66,{a:.004,rel:.12});if(sec===2)mel('harp',0,.3,{a:.02,rel:.12});
  if(sec>0){hit(X,'lotom',t,.75);hit(X,'midtom',t+sp*2,.35);hit(X,'lotom',t+sp*3,.6);hit(X,'midtom',t+sp*5,.4);[1,4].forEach(x=>hit(X,'tamb',t+sp*x,.28))}
  if(last)[3,4,5].forEach((x,i)=>hit(X,i%2?'midtom':'hitom',t+sp*x,.5))}
 else if(st==='mirkN'){// night under the trees
  arp('harp',0,.45,[0,7,4,9],1,2.5);bass('cbass',.35,{a:.6,rel:1});pad('strings',-1,.2,1.5,1.4);if(b%4===1||b%4===2)mel('nylon',-1,.52,{a:.004,rel:.4})}
 else if(st==='stone'){// mountain hymn: low drone, swelling strings, a lone horn; choir joins in the B section; soft guitar between
  bass('cbass',.55,{a:.8,rel:1.2});nt(X,'cello',N(root,-1),t,bd+.6,.42,{a:.7,rel:1});pad('strings',0,sec===0?.25:.38,1.1,1.2);
  if(sec===0||sec===3)arp('steel',-1,.38,[0,4,7,9,7,4,2,4],.5,2.4);
  if(sec===1)mel('horn',-1,.5,{a:.12,rel:.5});else if(sec===2){mel('horn',-1,.55,{a:.12,rel:.5});pad('choir',0,.35,1.2,1.2,[root,root+4])}else if(sec===3)mel('strings',0,.32,{a:.2,rel:.5});
  if(b%4===3){for(let i=0;i<8;i++)nt(X,'timp',N(0,-1),t+bd-sp*1.5+i*sp*.16,.6,.12+i*.035)}}
 else if(st==='stoneN'){// cold stars: strings and voices, a lonely reed, a few guitar notes
  bass('cbass',.4,{a:1,rel:1.2});pad('strings',-1,.28,1.4,1.4);if(sec>0)pad('choir',0,.2,1.6,1.6,[root+2]);
  if(sec===1||sec===3)mel('oboe',-1,.4,{a:.08,rel:.4});else arp('steel',-1,.3,[0,7,4,9],1,2.5)}
 else if(st==='dusk'){// the moor: deep drone, shivering strings, a cold choir, a bassoon lament, harp notes that do not resolve
  bass('cbass',.5,{a:1.5,rel:1.5});nt(X,'trem',N(root,-1),t,bd+.8,.45,{a:1.4,rel:1});nt(X,'trem',N(root+1,-1),t+sp*2,bd*.6,.25,{a:.9,rel:.6});
  if(sec>=1)nt(X,'choir',N(root+(b%2?1:2),0),t+sp,bd,.38,{a:1.6,rel:1.5});if(sec===1||sec===3)mel('bsn',-2,.45,{a:.1,rel:.4});
  if(Math.random()<.7)nt(X,'harp',N(root+pk1([0,1,4,6,8]),1),t+sp*pk1([0,1.5,2.5]),3,.4);if(b%4===2)nt(X,'timp',N(root,-1)+12,t,2.2,.4)}
 else if(st==='town'){// tavern jig: fiddle and whistle trade the tune over lute, bass and frame drum
  [0,3].forEach(x=>strum('nylon',t+x*sp,-1,.55,1));nt(X,'cbass',N(root,-2),t,sp*2.5,.45,{rel:.1});nt(X,'cbass',N(root+4,-2),t+sp*3,sp*2.5,.38,{rel:.1});
  mel(sec===2?'picc':'violin',sec===2?-1:0,sec===2?.45:.55,{a:.02,rel:.1});if(sec===3)mel('picc',0,.22,{a:.02,rel:.1});
  hit(X,'lotom',t,.6);hit(X,'lotom',t+sp*3,.5);[1,2,4,5].forEach(x=>hit(X,'tamb',t+x*sp,.25))}
 else if(st==='frost'){// the Rimefells: high harp like falling ice, a cold flute, thin strings and a distant choir
  arp('harp',1,.38,[0,4,7,11,7,4],.5,3);pad('strings',0,.2,1.4,1.4,[root,root+4]);bass('cbass',.3,{a:.5,rel:1});if(sec===1||sec===3)mel('steel',0,.42,{a:.004,rel:.4});if(sec===2)pad('choir',0,.22,1.6,1.6)}
 else if(st==='bog'){// the Sallowmire: a bassoon wading through, plucked low strings like drips, tremolo, a sour reed
  [0,2.5].forEach(x=>nt(X,'pizz',N(root+(x?4:0),-1),t+x*sp,sp,.42));bass('cbass',.38,{a:.3,rel:.8});pad('trem',-1,.18,.8,1);if(sec!==2)mel('bsn',-1,.48,{a:.08,rel:.3});else mel('oboe',-1,.34,{a:.1,rel:.3})}
 else if(st==='fair'){// the Fairweald: a sweet waltz, too sweet; every fourth bar the harmony sours for a moment
  arp('harp',0,.5,[0,4,7,4,7,4],.5,2.5);bass('cbass',.4);pad('strings',0,.26,.6,.9,b%4===3?[root,root+1,root+4]:tri);if(sec===0||sec===3)mel('nylon',0,.62,{a:.004,rel:.25});else mel('oboe',0,.36,{a:.06,rel:.25});if(sec>0){hit(X,'lotom',t,.3);hit(X,'midtom',t+sp*2,.14)}}
 else if(st==='black'){// the Blackreach: a deep drum, a choir held in dread, tremolo strings and a far horn
  hit(X,'lotom',t,.5);nt(X,'taiko',N(root,-2),t,sp*2,.5);if(b%2)nt(X,'timp',N(root,-2),t+sp*2,sp*2,.45);pad('trem',-1,.24,.6,1);pad('choir',-1,.26,1.4,1.4,[root,root+1]);bass('cbass',.4,{a:.4,rel:1});if(sec===2||sec===3)mel('horn',-1,.36,{a:.12,rel:.4})}
 else if(st==='townD'){// Lanternwatch: harp, a reed and low strings
  arp('harp',-1,.45,[0,4,7,4],1,2.5);bass('cbass',.35,{a:.6,rel:1});pad('strings',-1,.25,1,1);if(sec===1||sec===2)mel('oboe',-1,.42,{a:.06,rel:.3})}
 p.next+=bd;p.bar++;if(p.bar>=P.bars)return 'end'}
/* ---------- the written score: tunes composed note by note, arranged for a small Middle-earth band ----------
   Each tune is written out (melody as note/length tokens, bar lines '|', one or two chords a bar) and played by a band:
   lute and guitar, fiddle, whistle, pan flute, hammered dulcimer, harp, upright bass, frame drum; strings and horns for the title theme.
   Folk tunes get a lilt, cuts and rolls on the whistle and fiddle, and a frame drum; long notes get a slow vibrato. */
const NOFF={C:0,D:2,E:4,F:5,G:7,A:9,B:11},acc=a=>a==='#'?1:a==='b'?-1:0,pc12=x=>((x%12)+12)%12;
const nmid=s=>{const m=/^([A-G])([#b]?)(\d)$/.exec(s);if(!m)throw Error('bad note '+s);return 12*(+m[3]+1)+NOFF[m[1]]+acc(m[2])};
function pmel(s){return s.trim().split('|').map(bs=>{let t=0;const o=[];bs.trim().split(/\s+/).filter(Boolean).forEach(k=>{const[n,l]=k.split('/'),d=l===undefined?1:+l;if(n!=='r')o.push([nmid(n),t,d]);t+=d});o.len=t;return o})}
const CQ={'':[0,4,7],m:[0,3,7],'7':[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],sus4:[0,5,7],sus2:[0,2,7],dim:[0,3,6],'5':[0,7]};
function pch(s){const[c,b]=s.split('/'),m=/^([A-G])([#b]?)(.*)$/.exec(c),r=pc12(NOFF[m[1]]+acc(m[2]));let bs=r;if(b){const n=/^([A-G])([#b]?)$/.exec(b);bs=pc12(NOFF[n[1]]+acc(n[2]))}return{r,q:CQ[m[3]]||CQ[''],b:bs}}
const pchs=s=>s.trim().split(/\s+/).map(x=>x.split(',').map(pch));
/* voicings: guitar (an E-shape barre on the low strings), lute (four courses, higher), chord-tone ladders, pads that move smoothly */
function gv(ch){const R=40+pc12(ch.r-4),q=ch.q;if(q.length===2)return[R,R+7,R+12,R+19];const v=[R,R+q[2],R+12,R+12+q[1],R+12+q[2],R+24];if(q[3]!==undefined)v[2]=R+q[3];return v}
function lv(ch){const R=48+pc12(ch.r),q=ch.q;if(q.length===2)return[R,R+7,R+12,R+19];return q[3]!==undefined?[R,R+q[2],R+q[3],R+12+q[1]]:[R,R+q[2],R+12,R+12+q[1]]}
function lad(ch,lo,n){const pcs=[...new Set(ch.q.map(q=>pc12(ch.r+q)))];let m=lo;while(pc12(m)!==ch.r)m++;const o=[];for(;o.length<n;m++)if(pcs.includes(pc12(m)))o.push(m);return o}
function padV(prev,ch,lo,hi){const u=[...new Set([ch.q[0],ch.q[1],ch.q[2]===undefined?7:ch.q[2]].map(q=>pc12(ch.r+q)))],C=[];
 for(let b=lo;b<=hi;b++){if(!u.includes(pc12(b)))continue;const v=[b];let m=b;while(v.length<u.length){m++;if(u.includes(pc12(m))&&!v.some(x=>pc12(x)===pc12(m)))v.push(m)}if(v.length<3)v.push(v[0]+12);if(v[v.length-1]<=hi+4)C.push(v)}
 if(!C.length)return[lo,lo+4,lo+7];if(!prev)return C[Math.floor(C.length/2)];let best=C[0],bd=1e9;for(const v of C){const d=v.reduce((s,x,i)=>s+Math.abs(x-(prev[i]===undefined?prev[0]:prev[i])),0);if(d<bd){bd=d;best=v}}return best}
/* harmony a third (or sixth) from the tune, preferring notes of the chord; grace notes for cuts and rolls */
function harm(m,ch,K,d){const cs=d===-3?[m-3,m-4]:d===-6?[m-8,m-9]:[m+3,m+4],inC=x=>ch.q.some(q=>pc12(ch.r+q)===pc12(x)),inK=x=>K.sc.includes(pc12(x-K.r));for(const x of cs)if(inC(x))return x;for(const x of cs)if(inK(x))return x;return cs[0]}
function upper(m,K){for(let d=2;d<5;d++)if(K.sc.includes(pc12(m+d-K.r)))return m+d;return m+2}
function lower(m,K){for(let d=1;d<4;d++)if(K.sc.includes(pc12(m-d-K.r)))return m-d;return m-2}
function below(m,ch){for(let x=m-3;x>=m-9;x--)if(ch.q.some(q=>pc12(ch.r+q)===pc12(x)))return x;return 0}
/* the fiddle: a real solo violin. Long notes take a full bow and keep the player's own vibrato; quick notes are détaché, the bite
   of the bow from a spiccato take (two takes, alternating) under a short tone; slurred notes and the note after a cut change pitch
   without a new bow; quiet notes are played with the soft bow, which is darker. Until the samples load the old violin stands in. */
let FRR=0;
function fdl(X,m,at,dur,v,o){o=o||{};const dst=o.dst||X.ins.fid||X.dst;
 if(!ready('fidA')){nt(X,'violin',m,at,dur,v,{dst,a:o.a||.01,rel:o.rel||.08,off:dur<.3?.14:dur<.7?.08:0,vib:o.vib,sus:1});return}
 const soft=v<.3&&ready('fidP'),k=soft?'fidP':'fidA',vk=soft?v*1.25:v,sp=ready('fidS')?((FRR++)&1)&&ready('fidS2')?'fidS2':'fidS':null;
 if(o.slur){nt(X,k,m,at-.015,dur+.015,vk,{dst,a:.035,rel:Math.min(.1,dur*.5),off:soft?.55:.32,sus:1});return}
 if(o.cut){if(sp)nt(X,sp,m,at,dur+.03,vk*.5,{dst,a:.001,rel:.02});nt(X,k,m,at,dur,vk*.7,{dst,a:.004,rel:.02,off:.14});return}
 if(o.spic||dur<.27){if(sp)nt(X,sp,m,at,Math.min(dur+.08,.55),vk*(o.spic?1:.78),{dst,a:.001,rel:.05});
  if(!o.spic)nt(X,k,m,at+.006,dur,vk*.76,{dst,a:.02,rel:Math.min(.08,dur*.45),off:soft?.45:.13});return}
 nt(X,k,m,at,dur,vk,{dst,a:soft?.06:o.a>.03?o.a:.014,rel:o.rel||.12,off:soft?.32:.035,sus:1});if(sp&&!soft&&dur<.7)nt(X,sp,m,at,.12,vk*.2,{dst,a:.001,rel:.04})}
/* the fiddle's tone: some body, no scratch */
function fidChain(ac,out){const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=190;const bd=ac.createBiquadFilter();bd.type='peaking';bd.frequency.value=480;bd.Q.value=.8;bd.gain.value=2.5;
 const sc=ac.createBiquadFilter();sc.type='peaking';sc.frequency.value=2800;sc.Q.value=1.2;sc.gain.value=-2.5;const hs=ac.createBiquadFilter();hs.type='highshelf';hs.frequency.value=5200;hs.gain.value=-4.5;hp.connect(bd);bd.connect(sc);sc.connect(hs);hs.connect(out);return hp}
/* the players: which sample each part uses, and where it sits in the room */
function vox(X,k){switch(k){case'fid':return['fiddle',X.ins.fid];case'ub':return[ready('cbp')?'cbp':'abass',X.ins.ub];case'lute':return['nylon',X.ins.lute];case'lute2':return['nylon',X.ins.lute2];case'gtr':return['nylon',X.ins.nylon];case'rhy':return['steel',X.ins.steel];case'whis':return['recorder',X.ins.recorder];default:return[k,X.ins[k]]}}
const PAN={celS:-.24,vlaS:.26,cbA:0,celP:-.2,violin:-.42,recorder:.44,panfl:.38,flute:.4,picc:.4,harp:.5,nylon:-.32,steel:.4,dulc:.5,abass:0,cbass:-.06,cello:-.25,strings:.06,horn:-.3,bsn:.25,pizz:-.35,timp:0,taiko:.05,kit:-.1,oboe:.3,shaku:.32,okit:0};
const TRIM={fid:1.3,ub:.42,celS:1.2,vlaS:1,cbA:1.1,celP:.6,violin:3,recorder:2,panfl:1.5,bsn:2.4,lute:1,lute2:.32,nylon:.6,steel:.85,abass:1.9,cbass:1.8,cello:1.9,harp:.8,strings:1.25,okit:.35,bod:1.3,horn:1.6,dulc:3};
function tuneX(B,ac,T){const pg=ac.createGain();pg.gain.value=1;const lo=ac.createBiquadFilter();lo.type='lowshelf';lo.frequency.value=140;lo.gain.value=4.5;const wm=ac.createBiquadFilter();wm.type='peaking';wm.frequency.value=320;wm.Q.value=.7;wm.gain.value=1.5;const hi=ac.createBiquadFilter();hi.type='highshelf';hi.frequency.value=3800;hi.gain.value=-4.5;pg.connect(lo);lo.connect(wm);wm.connect(hi);
 hi.connect(B.dst);const hs=ac.createGain();hs.gain.value=T.hall||0;hi.connect(hs);hs.connect(B.wet);const rs=ac.createGain();rs.gain.value=T.room||0;hi.connect(rs);rs.connect(B.room);
 const tr=Object.assign({},TRIM,T.trim||{}),pan=(p,k)=>{const n=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();if(n.pan)n.pan.value=p;n.connect(pg);const g=ac.createGain();g.gain.value=tr[k]||1;g.connect(n);return g},ins={};for(const k in PAN)ins[k]=pan(PAN[k],k);
 const lute=(p,k)=>{const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=130;const pk=ac.createBiquadFilter();pk.type='peaking';pk.frequency.value=1150;pk.Q.value=1.1;pk.gain.value=3.5;const sh=ac.createBiquadFilter();sh.type='highshelf';sh.frequency.value=3800;sh.gain.value=1;hp.connect(pk);pk.connect(sh);sh.connect(pan(p,k));return hp};
 ins.lute=lute(-.3,'lute');ins.lute2=lute(.34,'lute2');
 ins.fid=fidChain(ac,pan(-.4,'fid'));
 // the upright bass: round, with the weight kept
 const ul=ac.createBiquadFilter();ul.type='lowpass';ul.frequency.value=2400;ul.Q.value=.5;const us=ac.createBiquadFilter();us.type='lowshelf';us.frequency.value=95;us.gain.value=3;ul.connect(us);us.connect(pan(.02,'ub'));ins.ub=ul;
 const st=ac.createBiquadFilter();st.type='lowshelf';st.frequency.value=220;st.gain.value=2;const sth=ac.createBiquadFilter();sth.type='highshelf';sth.frequency.value=4000;sth.gain.value=-3;st.connect(sth);sth.connect(ins.steel);ins.steel=st;ins.bod=pan(-.1,'bod');return{ac,dst:pg,ins,pg}}
const N_=(c,k,m,p,l,v,o)=>{const[sk,dst]=vox(c.X,k),O=Object.assign({dst,a:.008,rel:.1},o),vv=v*(.93+Math.random()*.12);if(sk==='fiddle')fdl(c.X,m,c.at(p),l*c.sp,vv,O);else nt(c.X,sk,m,c.at(p),l*c.sp,vv,O)};
/* the tune, as written: cuts and rolls (folk ornaments), harmony, double stops, staccato */
function lead(c,k,o){o=o||{};const mel=o.mel||c.mel;if(!mel)return;const[sk,dst]=vox(c.X,k),v0=o.v||.6,X=c.X,K=c.key,fid=sk==='fiddle';
 const play=(m,at,dur,v,op,art)=>fid?fdl(X,m,at,dur,v,Object.assign({dst,rel:op.rel,a:op.a},art)):nt(X,sk,m,at,dur,v,op);let prev=null,run=0;
 mel.forEach(([m0,p,l],i)=>{let m=m0+12*(o.oct||0);if(o.harm)m=harm(m,c.chordAt(p),K,o.harm);
  const at=c.at(p),dur=Math.max(.05,(c.w(p+l)-c.w(p))*(o.stac||1)+(o.stac?0:.05)),v=v0*((p%c.beat)===0?1:.84)*(.92+Math.random()*.14),bow=sk==='violin'||sk==='cello',op={dst,a:o.a||(bow?.006:.012),rel:o.rel||.08,vib:o.vib,sus:1,off:bow?(dur<.3?.14:dur<.7?.08:0):0};
  // bowing: a few quick notes are slurred onto the one before (never on the downbeat, never a repeated note, at most two in one bow)
  const slur=fid&&!!o.slur&&p>0&&prev!==null&&m!==prev&&l*c.sp<.34&&run<2&&Math.random()<o.slur;run=slur?run+1:0;prev=m;
  const art={slur,spic:fid&&o.stac&&dur<.22};
  const gr={dst,a:.002,rel:.02,off:bow?.15:0};if(o.orn&&l*c.sp>.17&&Math.random()<o.orn){const g=.034,u=upper(m,K);play(u,at,g+.025,v*.55,gr,{cut:1});
   if(o.roll&&l>=3&&Math.random()<o.roll){const e=c.w(p+1)-c.w(p),lw=lower(m,K);play(m,at+g,e-g,v,op,{slur:1});play(u,at+e,g+.02,v*.5,gr,{slur:1});play(m,at+e+g,e-g,v*.9,op,{slur:1});play(lw,at+2*e,g+.02,v*.5,gr,{slur:1});play(m,at+2*e+g,dur-2*e-g,v*.9,op,{slur:1})}
   else play(m,at+g,dur-g,v,op,{slur:1})}
  else play(m,at,dur,v,op,art);
  if(o.dbl&&l*c.sp>.45&&Math.random()<o.dbl){const lo=below(m,c.chordAt(p));if(lo)play(lo,at+.012,dur,v*.42,op,{})}
  if(o.trem&&!fid&&dur>o.trem){const st=.125;for(let x=at+st*2;x<at+dur-.07;x+=st)nt(X,sk,m,x+(Math.random()-.5)*.006,st*1.7,v*(.36+Math.random()*.1),{dst,a:.002,rel:.05})}})} /* v10.20: a long note on lute or guitar is kept ringing by tremolo picking */
function strum(c,k,p,o){o=o||{};const ch=c.chordAt(p),[sk,dst]=vox(c.X,k),vc=o.lute?lv(ch):gv(ch),up=o.up;let ord=up?vc.slice(-4).reverse():vc;if(o.top)ord=ord.slice(-o.top);
 const at=c.at(p),spr=o.spr||(up?.009:.014),v=(o.v||.45)*(up?.72:1),len=o.chop?.075:(o.len||2)*c.sp;
 ord.forEach((m,i)=>nt(c.X,sk,m,at+i*spr+Math.random()*.003,len,v*(i===0?1:.8)*(.9+Math.random()*.15),{dst,a:.002,rel:o.chop?.03:.12}))}
function arp(c,k,pat,o){o=o||{};const[sk,dst]=vox(c.X,k);pat.forEach(([p,i,l])=>{const L=lad(c.chordAt(p),o.lo||48,14);nt(c.X,sk,L[i]+12*(o.oct||0),c.at(p),(l||1)*c.sp*(o.ring||2),(o.v||.4)*(i===0?1:.8)*(.9+Math.random()*.14),{dst,a:.003,rel:.15})})}
function pad(c,k,v,o){o=o||{};const[sk,dst]=vox(c.X,k),id=k+(o.id||'');c.ch.forEach((ch,j)=>{const vc=padV(c.st[id],ch,o.lo||52,o.hi||74);c.st[id]=vc;const p0=j*c.ts/c.ch.length,l=c.ts/c.ch.length;
 vc.forEach(m=>nt(c.X,sk,m+12*(o.oct||0),c.at(p0),c.w(p0+l)-c.w(p0)+(o.tail||.35),v*(.92+Math.random()*.1),{dst,a:o.a||.35,rel:o.rel||.45,sus:1,vib:o.vib}))})}
function line(c,k,v,lo,hi,o){const id='ln'+k;c.ch.forEach((ch,j)=>{const pcs=ch.q.map(q=>pc12(ch.r+q)),prev=c.st[id]||Math.round((lo+hi)/2);let best=prev,bd=99;
 for(let m=lo;m<=hi;m++){if(!pcs.includes(pc12(m)))continue;const d=Math.abs(m-prev)+(pc12(m)===pc12(ch.r+ch.q[1])?-.6:0)+(m===prev?.9:0);if(d<bd){bd=d;best=m}}c.st[id]=best;const p0=j*c.ts/c.ch.length;
 N_(c,k,best,p0,c.ts/c.ch.length,v,Object.assign({a:.25,rel:.4,sus:1,vib:[10,5,.4]},o))})}
const bassN=(ch,lo)=>lo+pc12(ch.b-lo);
function bas(c,k,hits,o){o=o||{};hits.forEach(([p,w,l])=>{const ch=c.chordAt(p),R=bassN(ch,o.lo||36),f=ch.q[2]===undefined?7:ch.q[2];let m=w==='5'?R+f:w==='8'?R+12:w==='3'?R+ch.q[1]:R;if(m>(o.hi||R+9))m-=12;N_(c,k,m,p,l||1,o.v||.5,{a:.006,rel:o.rel||.1,sus:o.sus})})}
const barBass=(c,k,v,o)=>bas(c,k,c.ch.map((_,j)=>[j*c.ts/c.ch.length,'r',c.ts/c.ch.length]),Object.assign({v,sus:1,rel:.4},o));
/* the frame drum (bodhrán): a low floor tom tuned down and damped for the open stroke, the edge for tipper strokes */
function bod(c,p,v,k){const B=BUF.kit;if(!B||!B.ready||MUTE&&MUTE('bod'))return;const X=c.X,ac=X.ac,b=B[k===1?'A2':'F2'];if(!b)return;const at=c.at(p),s=ac.createBufferSource();s.buffer=b;s.playbackRate.value=k===1?1.3:.7;
 const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=k===1?2600:1000;f.Q.value=.7;const g=ac.createGain(),d=k===1?.11:.3;g.gain.setValueAtTime(v*(k===1?1.1:1.9)*(.9+Math.random()*.15),at);g.gain.exponentialRampToValueAtTime(.001,at+d);s.connect(f);f.connect(g);g.connect(X.ins.bod);s.start(at);s.stop(at+d+.03)}
const bodP=(c,pat,v)=>pat.forEach(([p,k,vv])=>bod(c,p,v*vv,k)),kitH=(c,name,p,v)=>hit(c.X,name,c.at(p),v*(.9+Math.random()*.15));
const BJIG=[[0,0,1],[1,1,.35],[2,1,.5],[3,0,.8],[4,1,.35],[5,1,.55]],BREEL=[[0,0,1],[1,1,.3],[2,1,.55],[3,1,.3],[4,0,.85],[5,1,.3],[6,1,.6],[7,1,.4]],
 BGAL=[[0,0,1],[.5,1,.35],[.75,1,.3],[1,0,.6],[1.5,1,.4],[1.75,1,.3],[2,0,.9],[2.5,1,.35],[2.75,1,.3],[3,0,.6],[3.5,1,.45],[3.75,1,.35]],
 BF4=[[3,1,.5],[3.25,1,.6],[3.5,1,.72],[3.75,1,.86]],BF6=[[3,1,.5],[3.5,1,.58],[4,1,.66],[4.5,1,.74],[5,1,.84],[5.5,1,.95]],BF8=[[4,1,.5],[5,1,.6],[6,1,.72],[6.5,1,.8],[7,1,.88],[7.5,1,.95]];
const timpRoll=(c,m,p0,beats,v0,v1)=>{const n=Math.round(beats/.125*Math.min(1,c.sp*4));for(let i=0;i<n;i++)N_(c,'timp',m,p0+i*beats/n,.4,v0+(v1-v0)*i/n,{a:.002,rel:.1})};
/* tunes. bpm counts the written beat (a quarter, or an eighth in jigs and reels); ts beats a bar; beat = the pulse for accents */
const TUNES={
 menu:{n:'The Long Road North',bpm:72,ts:4,beat:1,key:'D maj',vol:.92,hall:1.25,room:0,rest:[6,9],need:['harp','strings','recorder','cbA'],
  parts:{I:{c:'D G'},A:{m:`A4/1 D5/1.5 E5/.5 F#5/1 | F#5/1 E5/.5 D5/.5 B4/2 | G4/1 B4/1 D5/1.5 E5/.5 | C#5/3 r/1 | A4/1 D5/1.5 E5/.5 F#5/1 | G5/1.5 F#5/.5 E5/1 D5/1 | B4/1 C#5/1 E5/1 C#5/1 | D5/4`,c:'D Bm G A D G A D'},
   B:{m:`D5/1 G5/1.5 A5/.5 B5/1 | A5/1.5 F#5/.5 D5/2 | E5/1 G5/1 B5/1.5 A5/.5 | A5/3 r/1 | B5/1.5 A5/.5 G5/1 E5/1 | F#5/1.5 E5/.5 D5/1 A4/1 | B4/1 C#5/1 E5/1 G5/1 | F#5/2 D5/2`,c:'G D Em A G D A7 D'},O:{c:'G D'}},
  form:'I:i A:a1 A:a2 B:b1 A:a3 B:b2 A:a4 O:o',rit:(v,b,n)=>v==='a4'&&b>=n-2?(b===n-1?.8:.9):v==='o'?.8:1},
 shepherd:{n:"Shepherd's Air",bpm:96,ts:3,beat:1,key:'G maj',vol:.98,hall:.85,room:.25,trim:{ub:.37},rest:[12,24],need:['panfl','nylon','cbp'],
  parts:{I:{c:'G C'},A:{m:`D5/1 G5/1 A5/1 | B5/2 A5/.5 G5/.5 | E5/1 G5/1 E5/1 | D5/2 r/1 | D5/1 G5/1 A5/1 | B5/1 D6/1 B5/1 | A5/1 F#5/.5 E5/.5 D5/1 | G5/3`,c:'G G C D G Em7 D G'},
   B:{m:`E5/1 G5/1 C6/1 | B5/1.5 A5/.5 G5/1 | A5/1 C6/1 A5/1 | F#5/2 D5/1 | G5/1 B5/1 E6/1 | D6/1.5 B5/.5 G5/1 | A5/1 C6/1 F#5/1 | G5/3`,c:'C G Am D Em G D7 G'},O:{c:'C G'}},
  form:'I:i A:s1 A:s2 B:s3 A:s4 O:o',rit:(v,b,n)=>v==='o'&&b===n-1?.8:1},
 hop:{n:'Hobnail Hop',bpm:116,ts:4,beat:1,key:'G maj',lilt:{g:1,k:[[.5,.56]]},vol:1.16,hall:.55,room:.55,rest:[12,24],need:['recorder','nylon','steel','cbp','bsn','pizz'],
  parts:{I:{c:'G D7'},A:{m:`G4/.5 B4/.5 D5/.5 B4/.5 G5/1 D5/1 | E5/.5 F#5/.5 G5/.5 E5/.5 D5/1 B4/1 | C5/.5 E5/.5 A5/.5 G5/.5 F#5/.5 E5/.5 D5/1 | B4/.5 A4/.5 G4/.5 A4/.5 B4/1 r/1 | G4/.5 B4/.5 D5/.5 B4/.5 G5/1 D5/1 | E5/.5 F#5/.5 G5/.5 A5/.5 B5/1 G5/1 | A5/.5 G5/.5 F#5/.5 E5/.5 D5/.5 C5/.5 B4/.5 A4/.5 | G4/1 D4/1 G4/2`,c:'G Em Am,D G G Em D7 G'},
   B:{m:`D5/.5 D5/.5 G5/1 D5/.5 D5/.5 A5/1 | B5/.5 A5/.5 G5/.5 F#5/.5 E5/1 D5/1 | C5/.5 C5/.5 E5/1 C5/.5 C5/.5 G5/1 | F#5/.5 G5/.5 A5/.5 F#5/.5 D5/2 | D5/.5 D5/.5 G5/1 D5/.5 D5/.5 B5/1 | C6/.5 B5/.5 A5/.5 G5/.5 E5/1 G5/1 | F#5/.5 G5/.5 A5/.5 B5/.5 A5/.5 G5/.5 F#5/.5 E5/.5 | G5/1 D5/1 G5/1 r/1`,c:'G,D Em,C C D G C D7 G'},O:{c:'G'}},
  form:'I:i A:h1 A:h2 B:h3 A:h4 O:o'},
 jig:{n:'The Barley Jig',bpm:300,ts:6,beat:3,key:'D maj',lilt:{g:3,k:[[1,1.08],[2,2.04]]},vol:.72,hall:.42,room:.85,trim:{ub:.35},rest:[4,8],need:['fidA','nylon','cbp','kit','recorder'],
  parts:{I:{c:'D A'},A:{m:`A4/1 D5/1 F#5/1 A5/2 F#5/1 | B5/2 A5/1 G5/1 F#5/1 E5/1 | F#5/1 A5/1 D6/1 A5/2 F#5/1 | E5/3 E5/1 F#5/1 G5/1 | A4/1 D5/1 F#5/1 A5/2 F#5/1 | B5/2 D6/1 B5/1 A5/1 G5/1 | F#5/1 G5/1 E5/1 C#5/2 E5/1 | D5/3 D5/2 r/1`,c:'D G D A D G A D'},
   B:{m:`F#5/1 A5/1 A5/1 B5/1 A5/1 F#5/1 | G5/1 B5/1 B5/1 D6/2 B5/1 | A5/1 F#5/1 D5/1 F#5/1 A5/1 D6/1 | C#6/3 A5/3 | F#5/1 A5/1 A5/1 B5/1 A5/1 F#5/1 | G5/1 B5/1 D6/1 E6/2 D6/1 | C#6/1 B5/1 A5/1 G5/1 E5/1 C#5/1 | D5/3 D5/2 r/1`,c:'D G D A D G A7 D'},O:{c:'D'}},
  form:'I:i A:j1 A:j2 B:j3 B:j4 A:j5 B:j6 O:o'},
 reel:{n:"The Wheelwright's Reel",bpm:340,ts:8,beat:2,key:'G maj',lilt:{g:2,k:[[1,1.06]]},vol:.87,hall:.42,room:.85,rest:[4,8],need:['fidA','nylon','cbp','kit','recorder'],
  parts:{I:{c:'G D'},A:{m:`G4 B4 D5 B4 G5 D5 B4 D5 | E5 C5 E5 G5 C6 G5 E5 G5 | D5 G5 B5 G5 D5 B4 G4 B4 | A4 D5 F#5 D5 A5/2 F#5 D5 | G4 B4 D5 B4 G5 D5 B4 D5 | E5 G5 C6 B5 A5 G5 E5 G5 | F#5 A5 D6 C6 B5 A5 F#5 A5 | G5/2 B5 A5 G5/4`,c:'G C G D G C D G'},
   B:{m:`B5 E6 E6 D6 B5 G5 E5 G5 | A5 D6 D6 C6 A5 F#5 D5 F#5 | B5 E6 E6 D6 B5 A5 G5 B5 | A5/2 F#5 D5 A5/4 | G5 E5 C5 E5 G5 C6 B5 A5 | B5 G5 D5 G5 B5 D6 C6 B5 | A5 F#5 D5 F#5 A5 C6 B5 A5 | G5/4 G5/2 r/2`,c:'Em D Em D C G D G'},O:{c:'G'}},
  form:'I:i A:r1 A:r2 B:r3 B:r4 A:r5 B:r6 O:o'},
 fight1:{n:'Steel on the Road',bpm:144,ts:4,beat:1,key:'A min',vol:.88,hall:.35,room:.7,fight:1,rest:[0,0],need:['nylon','steel','cbp','kit','fidA'],
  parts:{I:{c:'Am F G E'},A:{m:`A4/.5 A4/.5 C5/.5 E5/.5 A5/1 G5/.5 E5/.5 | G5/1 D5/.5 E5/.5 G5/1 B4/1 | F5/1 E5/.5 D5/.5 C5/1 A4/1 | B4/1.5 C5/.5 D5/1 E5/1 | A4/.5 A4/.5 C5/.5 E5/.5 A5/1 G5/.5 A5/.5 | C6/1 B5/.5 A5/.5 G5/1 E5/1 | F5/1 E5/.5 D5/.5 D5/1 A4/1 | B4/1 G#4/1 B4/1 E5/1`,c:'Am G F E Am C Dm E'},
   B:{m:`A5/1.5 G5/.5 F5/1 C5/1 | E5/1.5 D5/.5 C5/1 G4/1 | F5/1 A5/1 D6/1 C6/1 | B5/2 G5/2 | A5/1.5 G5/.5 F5/1 A5/1 | G5/1.5 E5/.5 C5/1 E5/1 | D5/1 F5/1 A5/1 C6/1 | B5/2 G#5/2`,c:'F C Dm G F C Dm E'},
   C:{m:`E5/4 | F5/2 E5/2 | D5/4 | E5/3 r/1 | A5/4 | C6/2 B5/2 | A5/2 G5/2 | G#5/4`,c:'Am F,C G E Am F,G Am,G E'},
   D:{m:`A4/.5 C5/.5 E5/.5 A5/.5 G5/.5 E5/.5 C5/.5 E5/.5 | F5/.5 A5/.5 C6/.5 A5/.5 F5/.5 C5/.5 A4/.5 C5/.5 | G5/.5 B5/.5 D6/.5 B5/.5 G5/.5 D5/.5 B4/.5 D5/.5 | E5/.5 G#5/.5 B5/.5 G#5/.5 E5/1 B4/1 | A5/.5 E5/.5 C5/.5 E5/.5 A5/.5 B5/.5 C6/.5 A5/.5 | F5/.5 C6/.5 A5/.5 F5/.5 C5/.5 F5/.5 A5/.5 F5/.5 | D5/.5 G5/.5 B5/.5 D6/.5 C6/.5 B5/.5 A5/.5 G5/.5 | G#5/1 E5/1 B4/1 E4/1`,c:'Am F G E Am F G E'},T:{c:'Am Am'}},
  form:'I:i A:a1 A:a2 B:b1 D:d1 C:c1 A:a3 B:b2 T:t'},
 fight2:{n:'The Grey Fell',bpm:348,ts:6,beat:3,key:'E min',lilt:{g:3,k:[[1,1.05],[2,2.03]]},vol:.8,hall:.35,room:.7,fight:1,rest:[0,0],need:['nylon','steel','cbp','kit','fidA'],
  parts:{I:{c:'Em D C B'},A:{m:`E5/2 B4/1 E5/1 F#5/1 G5/1 | F#5/2 D5/1 A4/1 D5/1 F#5/1 | G5/1 F#5/1 E5/1 B5/2 G5/1 | F#5/3 B4/3 | E5/2 B4/1 E5/1 F#5/1 G5/1 | G5/1 A5/1 B5/1 C6/2 B5/1 | A5/1 G5/1 F#5/1 D5/1 E5/1 F#5/1 | E5/3 E5/2 r/1`,c:'Em D Em B Em C D Em'},
   B:{m:`B5/1 D6/1 B5/1 A5/1 G5/1 B5/1 | A5/1 F#5/1 D5/1 F#5/1 A5/1 D6/1 | B5/1 G5/1 E5/1 G5/1 B5/1 E6/1 | D#6/3 B5/3 | C6/1 B5/1 A5/1 G5/1 E5/1 G5/1 | B5/1 A5/1 G5/1 D5/1 G5/1 B5/1 | A5/1 G5/1 F#5/1 E5/1 D5/1 F#5/1 | E5/3 E5/2 r/1`,c:'G D Em B C G D Em'},
   C:{m:`E4/1 G4/1 B4/1 E5/1 B4/1 G4/1 | D4/1 F#4/1 A4/1 D5/1 A4/1 F#4/1 | C4/1 E4/1 G4/1 C5/1 G4/1 E4/1 | B3/1 D#4/1 F#4/1 B4/1 F#4/1 D#4/1 | E5/1 G5/1 B5/1 E6/1 B5/1 G5/1 | D5/1 F#5/1 A5/1 D6/1 A5/1 F#5/1 | C5/1 E5/1 G5/1 C6/1 B5/1 A5/1 | B4/1 D#5/1 F#5/1 B5/3`,c:'Em D C B Em D C B'},
   D:{m:`G5/2 A5/1 B5/2 G5/1 | A5/2 F#5/1 D5/2 F#5/1 | G5/2 B5/1 E6/2 B5/1 | C6/2 B5/1 A5/2 G5/1 | G5/2 A5/1 B5/2 D6/1 | C6/2 B5/1 A5/2 F#5/1 | G5/1 A5/1 B5/1 C6/1 B5/1 A5/1 | B5/3 F#5/3`,c:'G D Em C G D7 C B'},T:{c:'Em Em'}},
  form:'I:i A:a1 A:a2 B:b1 C:c1 D:d1 A:a3 B:b2 C:c2 T:t'}};
TUNES.shepN=Object.assign({},TUNES.shepherd,{n:"Shepherd's Air (night)",bpm:64,night:1,vol:1.5,hall:1.2,room:0,rest:[18,34],need:['panfl','harp','strings'],form:'I:i A:n1 B:n2 A:n3 O:o'});

/* v10.20: four tunes in the manner of Chance Thomas's Bree-land music (the user's references: Bree-land Jig, Lay of the Free Peoples,
   Autumn Ale, The Brigand's Tale): guitar and lute carry the tune over strummed rhythm, upright bass and hand drums. Original melodies. */
Object.assign(TUNES,{
 cross:{n:'The Crossroads Jig',bpm:312,ts:6,beat:3,key:'D maj',lilt:{g:3,k:[[1,1.08],[2,2.04]]},vol:.78,hall:.42,room:.85,trim:{ub:.36},rest:[6,12],need:['nylon','steel','cbp','kit'],
  parts:{I:{c:'D C'},A:{m:`D5/2 A4/1 D5/1 E5/1 F#5/1 | G5/2 E5/1 C5/1 D5/1 E5/1 | F#5/1 E5/1 D5/1 A4/2 F#4/1 | A4/1 B4/1 C#5/1 E5/3 | D5/2 A4/1 D5/1 E5/1 F#5/1 | G5/2 A5/1 G5/1 E5/1 C5/1 | D5/1 B4/1 G4/1 A4/1 C#5/1 E5/1 | D5/3 D5/2 r/1`,c:'D C D A D C G,A D'},
   B:{m:`A5/2 F#5/1 A5/1 B5/1 A5/1 | G5/2 E5/1 D5/1 B4/1 D5/1 | E5/2 G5/1 C6/2 B5/1 | A5/3 F#5/2 D5/1 | A5/2 F#5/1 A5/1 B5/1 C6/1 | G5/1 A5/1 G5/1 E5/2 C5/1 | D5/1 E5/1 G5/1 A5/1 G5/1 E5/1 | D5/3 D5/2 r/1`,c:'D G C D D C G,A D'},O:{c:'D'}},
  form:'I:i A:a1 A:a2 B:b1 A:a3 B:b2 A:a4 O:o'},
 lay:{n:'Lay of the Long Road',bpm:78,ts:4,beat:1,key:'E min',vol:.95,hall:.75,room:.45,trim:{ub:.38},rest:[10,20],need:['nylon','steel','cbp','kit','celS'],
  parts:{I:{c:'Em C'},A:{m:`E4/1 G4/1 B4/1.5 A4/.5 | G4/1 E4/1 C5/2 | B4/1.5 A4/.5 G4/1 D5/1 | A4/3 r/1 | E4/1 G4/1 B4/1.5 D5/.5 | E5/1 D5/1 C5/1 B4/1 | A4/1 B4/.5 A4/.5 F#4/1 D4/1 | E4/3 r/1`,c:'Em C G D Em C D Em'},
   B:{m:`D5/1 G5/1.5 F#5/.5 E5/1 | F#5/1 A5/1 D5/2 | E5/1 G5/1 B5/1.5 A5/.5 | G5/2 E5/2 | D5/1 G5/1.5 A5/.5 B5/1 | A5/1.5 G5/.5 F#5/1 D5/1 | E5/1 G5/1 F#5/1 D5/1 | G5/4`,c:'G D Em C G D C,D G'},O:{c:'Em C,D Em'}},
  form:'I:i A:a1 A:a2 B:b1 A:a3 B:b2 O:o',rit:(v,b,n)=>v==='o'?(b===n-1?.75:.9):1},
 ale:{n:'Harvest Ale',bpm:108,ts:4,beat:1,key:'G maj',lilt:{g:1,k:[[.5,.6]]},vol:1.05,hall:.45,room:.8,trim:{ub:.38},rest:[6,12],need:['nylon','steel','cbp','kit'],
  parts:{I:{c:'G D7'},A:{m:`G4/.5 B4/.5 D5/1 B4/.5 D5/.5 G5/1 | E5/1 C5/.5 E5/.5 G5/1.5 E5/.5 | D5/1 B4/.5 G4/.5 B4/1 D5/1 | A4/.5 B4/.5 C5/.5 A4/.5 D5/2 | G4/.5 B4/.5 D5/1 B4/.5 D5/.5 G5/1 | E5/1 G5/.5 E5/.5 C5/1 E5/1 | D5/.5 E5/.5 F#5/.5 A5/.5 G5/.5 F#5/.5 E5/.5 C5/.5 | B4/1 G4/1 G4/2`,c:'G C G D G C D7 G'},
   B:{m:`B4/.5 E5/.5 G5/1 F#5/.5 E5/.5 B4/1 | C5/.5 E5/.5 G5/1 A5/1 G5/1 | B5/1 A5/.5 G5/.5 D5/1 G5/1 | F#5/1.5 E5/.5 D5/2 | B4/.5 E5/.5 G5/1 B5/1 A5/1 | G5/.5 E5/.5 C5/1 E5/1 G5/1 | A5/1 C6/.5 B5/.5 A5/1 F#5/1 | G5/2 D5/1 r/1`,c:'Em C G D Em C Am,D G'},O:{c:'C G'}},
  form:'I:i A:h1 B:h2 A:h3 B:h4 A:h5 O:o'},
 outlaw:{n:"The Outlaw's Tale",bpm:100,ts:4,beat:1,key:'A min',vol:.9,hall:.5,room:.7,trim:{ub:.4},rest:[8,16],need:['nylon','steel','cbp','kit'],
  parts:{I:{c:'Am G'},A:{m:`A4/1 C5/.5 D5/.5 E5/1 A4/1 | G4/1 B4/.5 C5/.5 D5/1 G4/1 | A4/.5 B4/.5 C5/.5 D5/.5 E5/1 G5/.5 E5/.5 | D5/1 B4/1 E5/2 | A4/1 C5/.5 D5/.5 E5/1 A5/1 | G5/1 E5/.5 D5/.5 B4/1 G4/1 | A4/1 C5/1 B4/1 G4/1 | A4/3 r/1`,c:'Am G Am Em Am G F,G Am'},
   B:{m:`C5/.5 F5/.5 A5/1 G5/.5 F5/.5 E5/1 | E5/.5 G5/.5 C6/1 B5/.5 A5/.5 G5/1 | F5/1 A5/.5 F5/.5 D5/1 F5/1 | E5/2 G#5/1 B5/1 | C5/.5 F5/.5 A5/1 G5/.5 F5/.5 E5/1 | G5/.5 E5/.5 C5/1 E5/1 G5/1 | F5/1 E5/1 D5/1 B4/1 | A4/2 E4/1 A4/1`,c:'F C Dm E F C Dm,E Am'},O:{c:'Am'}},
  form:'I:i A:a1 A:a2 B:b1 A:a3 B:b2 O:o',rit:(v,b,n)=>v==='o'?.85:1}});
const BW3=[[0,0,1],[1,1,.4],[2,1,.55]],BLAY=[[0,0,1],[1.5,1,.4],[2,0,.7],[3.5,1,.45]],BOOM4=[[0,0,1],[.5,1,.3],[1,1,.55],[1.5,1,.3],[2,0,.85],[2.5,1,.35],[3,1,.6],[3.5,1,.4]],
 BOUT=[[0,0,1],[.5,1,.35],[1,1,.55],[1.5,1,.35],[2,0,.8],[2.5,0,.5],[3,1,.6],[3.5,1,.45]];
TUNES.cross.arr=c=>{const v=c.v,b=c.bi;
 const rhy=vv=>{strum(c,'gtr',0,{v:vv*.45,len:2.6});strum(c,'gtr',3,{v:vv*.4,len:2.6});[0,3].forEach(p=>strum(c,'rhy',p,{v:vv*.34,len:1.4,top:4}));[2,5].forEach(p=>strum(c,'rhy',p,{up:1,v:vv*.3,len:1,top:4}))};
 const bass=vv=>bas(c,'ub',[[0,'r',2.6],[3,'5',2.6]],{v:vv,lo:38});
 const drum=vv=>{bodP(c,BJIG,vv);if(c.last&&v!=='o')bodP(c,BF6,vv*.8)},tamb=vv=>[1,4].forEach(p=>kitH(c,'tamb',p,vv));
 if(v==='i'){rhy(.44);if(b===1){bass(.45);drum(.5)}}
 else if(v==='a1'){lead(c,'lute',{v:.66,orn:.18,trem:.55});rhy(.4);bass(.5);drum(.55)}
 else if(v==='a2'){lead(c,'lute',{v:.62,orn:.15,trem:.55});lead(c,'gtr',{oct:-1,v:.34});rhy(.4);bass(.5);drum(.6);tamb(.12)}
 else if(v==='b1'){lead(c,'rhy',{v:.6,trem:.55});lead(c,'lute',{harm:-3,v:.3});rhy(.38);bass(.52);drum(.62);tamb(.12)}
 else if(v==='a3'){lead(c,'lute',{v:.62,orn:.2,trem:.55});lead(c,'dulc',{v:.12});rhy(.42);bass(.5);drum(.6);tamb(.12)}
 else if(v==='b2'){lead(c,'lute',{v:.6,trem:.55});lead(c,'rhy',{oct:-1,v:.36});lead(c,'fid',{harm:-3,v:.14});rhy(.42);bass(.54);drum(.66);[1,2,4,5].forEach(p=>kitH(c,'tamb',p,.1))}
 else if(v==='a4'){lead(c,'lute',{v:.64,orn:.15,trem:.55});lead(c,'gtr',{oct:-1,v:.3});rhy(.44);bass(.54);drum(.68);tamb(.12)}
 else if(v==='o'){strum(c,'gtr',0,{v:.55,len:6});strum(c,'rhy',0,{v:.4,len:5});strum(c,'lute2',.02,{lute:1,v:.5,len:6});bas(c,'ub',[[0,'r',4]],{v:.55,lo:38});N_(c,'lute',74,.5,4,.5,{a:.003});bod(c,0,.7,0)}};
TUNES.lay.arr=c=>{const v=c.v,b=c.bi,ch=c.ch[0];
 const pick=vv=>arp(c,'gtr',[[0,0],[.5,2],[1,3],[1.5,2],[2,1],[2.5,2],[3,3],[3.5,4]].map(([p,i])=>[p,i,.5]),{lo:40,v:vv,ring:2.4});
 const str=vv=>{[0,2].forEach(p=>strum(c,'rhy',p,{v:vv,len:2}));[1.5,3.5].forEach(p=>strum(c,'rhy',p,{up:1,v:vv*.6,len:.8,top:4}))};
 const bass=vv=>bas(c,'ub',c.ch.length>1?[[0,'r',1.8],[2,'r',1.8]]:[[0,'r',1.8],[2,'5',1.8]],{v:vv,lo:36});
 const drum=(vv,tom)=>{bodP(c,BLAY,vv);if(tom){kitH(c,'lotom',0,.32*vv);if(b%2)kitH(c,'lotom',2.5,.2*vv)}if(c.last&&v!=='o'&&tom)bodP(c,BF4,vv*.7)};
 const cel=vv=>pad(c,'celS',vv,{lo:40,hi:55,a:.9,rel:.6});
 if(v==='i'){pick(.4)}
 else if(v==='a1'){lead(c,'lute',{v:.62,trem:.6});pick(.34);if(b>=4)bass(.38)}
 else if(v==='a2'){lead(c,'lute',{v:.6,trem:.6});pick(.28);str(.22);bass(.44);drum(.4,0)}
 else if(v==='b1'){lead(c,'rhy',{v:.58,trem:.6});lead(c,'lute',{harm:-3,v:.28});str(.3);pick(.22);bass(.5);drum(.55,1);cel(.08)}
 else if(v==='a3'){lead(c,'lute',{v:.6,trem:.6});lead(c,'gtr',{oct:-1,v:.32});str(.28);bass(.5);drum(.55,1);cel(.06)}
 else if(v==='b2'){lead(c,'lute',{v:.62,trem:.6});lead(c,'rhy',{oct:-1,v:.38});str(.32);pick(.2);bass(.54);drum(.62,1);cel(.1);if(b===0||b===4)kitH(c,'crash',0,.06)}
 else if(v==='o'){if(b===0){pick(.3);str(.24);bass(.45);drum(.45,0);lead(c,'lute',{mel:[[67,0,1],[71,1,1],[69,2,2]],v:.5,trem:.6})}
  else if(b===1){str(.26);bass(.45);bodP(c,BF4,.4)}else{strum(c,'gtr',0,{v:.5,len:5});strum(c,'rhy',.02,{v:.36,len:5});bas(c,'ub',[[0,'r',4]],{v:.5,lo:36,sus:1});N_(c,'lute',64,.3,3.5,.5,{a:.003});bod(c,0,.6,0)}}};
TUNES.ale.arr=c=>{const v=c.v,b=c.bi;
 const oom=vv=>{bas(c,'ub',[[0,'r',.9],[2,'5',.9]],{v:vv*.85,lo:36});[1,3].forEach(p=>{strum(c,'rhy',p,{v:vv*.4,len:.7,top:4});strum(c,'gtr',p,{chop:1,v:vv*.3,top:4})});strum(c,'gtr',0,{v:vv*.3,len:.9})};
 const drum=vv=>{bodP(c,BOOM4,vv);if(c.last&&v!=='o')bodP(c,BF4,vv*.7)},tamb=vv=>[1,3].forEach(p=>kitH(c,'tamb',p,vv));
 if(v==='i'){oom(.48);if(b===1)drum(.45)}
 else if(v==='h1'){lead(c,'lute',{v:.66,stac:.8,trem:.5});oom(.48);drum(.5)}
 else if(v==='h2'){lead(c,'rhy',{v:.58,stac:.85,trem:.5});lead(c,'lute',{harm:-3,v:.3,stac:.8});oom(.48);drum(.55);tamb(.1)}
 else if(v==='h3'){lead(c,'lute',{v:.64,stac:.8,trem:.5});lead(c,'gtr',{oct:-1,v:.32,stac:.8});oom(.5);drum(.58);tamb(.11)}
 else if(v==='h4'){lead(c,'lute',{v:.6,trem:.5});lead(c,'dulc',{v:.13});lead(c,'rhy',{harm:-3,v:.26});oom(.5);drum(.6);tamb(.12)}
 else if(v==='h5'){lead(c,'lute',{v:.66,stac:.8,trem:.5});lead(c,'rhy',{oct:-1,v:.3});oom(.52);drum(.62);tamb(.12)}
 else if(v==='o'){if(b===0){strum(c,'gtr',0,{v:.4,len:2});strum(c,'rhy',2,{v:.36,len:2});bas(c,'ub',[[0,'r',1.8],[2,'r',1.8]],{v:.45,lo:36});bodP(c,BF4,.45)}else{strum(c,'gtr',0,{v:.5,len:4});strum(c,'lute2',.02,{lute:1,v:.5,len:4});bas(c,'ub',[[0,'r',3]],{v:.5,lo:36});N_(c,'lute',79,0,3,.48,{a:.003});bod(c,0,.6,0)}}};
TUNES.outlaw.arr=c=>{const v=c.v,b=c.bi;
 const chug=vv=>{[0,1,2,3].forEach(p=>strum(c,'rhy',p,{v:vv*(p%2?.75:1),len:.8}));[.5,1.5,2.5,3.5].forEach(p=>strum(c,'rhy',p,{up:1,v:vv*.55,len:.4,top:4}))};
 const bass=vv=>bas(c,'ub',[[0,'r',.9],[1.5,'r',.5],[2,'5',.9],[3,'8',.9]],{v:vv,lo:33});
 const drum=(vv,tom)=>{bodP(c,BOUT,vv);if(tom){kitH(c,'lotom',0,.36*vv);kitH(c,'lotom',2.5,.26*vv);kitH(c,'ftom',3,.22*vv)}if(c.last&&v!=='o')bodP(c,BF4,vv*.8)};
 const low=vv=>strum(c,'gtr',0,{v:vv,len:3.6});
 if(v==='i'){chug(.3);if(b===1){bass(.45);drum(.5,1)}}
 else if(v==='a1'){lead(c,'lute',{v:.64,trem:.55});chug(.28);low(.22);bass(.48);drum(.52,0)}
 else if(v==='a2'){lead(c,'lute',{v:.62,trem:.55});lead(c,'gtr',{oct:-1,v:.32});chug(.3);bass(.5);drum(.6,1)}
 else if(v==='b1'){lead(c,'rhy',{v:.6,trem:.55});lead(c,'lute',{harm:-3,v:.3});chug(.3);low(.2);bass(.52);drum(.64,1);if(b===3||b===7)kitH(c,'crash',3,.05)}
 else if(v==='a3'){lead(c,'lute',{v:.62,trem:.55});lead(c,'dulc',{v:.11});chug(.3);bass(.52);drum(.62,1)}
 else if(v==='b2'){lead(c,'lute',{v:.62,trem:.55});lead(c,'rhy',{oct:-1,v:.38});lead(c,'celS',{oct:-1,v:.18,a:.05,rel:.2});chug(.32);bass(.56);drum(.7,1)}
 else if(v==='o'){strum(c,'rhy',0,{v:.5,len:4});strum(c,'gtr',.02,{v:.45,len:4});bas(c,'ub',[[0,'r',3]],{v:.55,lo:33});N_(c,'lute',69,.5,3,.5,{a:.003});kitH(c,'lotom',0,.4);bod(c,0,.7,0)}};

/* v10.20: a band arranger for the zone tunes and the new battle tunes: guitar and lute carry the tune over a groove
   (jig, waltz, a slow fingerpicked ballad, a walking oom-chuck or a driving strum), upright bass and hand drums; dark zones add a low cello and tom,
   battles (hard) add toms on the beat, the big drum and a cello doubling. G.extra adds the zone's own colour. */
function folkArr(G){return c=>{const v=c.v,b=c.bi,ts=c.ts,H=G.hard?1:0,D=G.dark?1:0,g=G.g;
 const rhy=vv=>{if(g==='jig'){strum(c,'gtr',0,{v:vv*.45,len:2.6});strum(c,'gtr',3,{v:vv*.4,len:2.6});[0,3].forEach(p=>strum(c,'rhy',p,{v:vv*.34,len:1.4,top:4}));[2,5].forEach(p=>strum(c,'rhy',p,{up:1,v:vv*.3,len:1,top:4}))}
  else if(g==='waltz'){strum(c,'gtr',0,{v:vv*.42,len:2.6});[1,2].forEach(p=>strum(c,'rhy',p,{v:vv*.3,len:.8,top:4}))}
  else if(g==='slow'){arp(c,'gtr',[[0,0],[.5,2],[1,3],[1.5,2],[2,1],[2.5,2],[3,3],[3.5,4]].map(([p,i])=>[p,i,.5]),{lo:40,v:vv*.8,ring:2.4});if(b%2===0)strum(c,'rhy',0,{v:vv*.3,len:3.5})}
  else if(g==='walk'){strum(c,'gtr',0,{v:vv*.4,len:1.8});strum(c,'gtr',2,{v:vv*.36,len:1.8});[1,3].forEach(p=>strum(c,'rhy',p,{chop:1,v:vv*.4,top:4}));[1.5,3.5].forEach(p=>strum(c,'rhy',p,{up:1,v:vv*.26,len:.4,top:4}))}
  else{[0,1,2,3].forEach(p=>strum(c,'rhy',p,{v:vv*(p%2?.75:1),len:.8}));[.5,1.5,2.5,3.5].forEach(p=>strum(c,'rhy',p,{up:1,v:vv*.55,len:.4,top:4}));if(H)strum(c,'gtr',0,{v:vv*.5,len:1.8})}};
 const bass=vv=>bas(c,'ub',g==='jig'?[[0,'r',2.6],[3,'5',2.6]]:g==='waltz'?[[0,'r',2.6]]:g==='drive'?[[0,'r',.9],[1.5,'r',.5],[2,'5',.9],[3,'8',.9]]:[[0,'r',1.8],[2,'5',1.8]],{v:vv,lo:g==='drive'||D?33:36});
 const PAT={jig:BJIG,waltz:BW3,slow:BLAY,walk:BOOM4,drive:BOUT}[g],FILL=ts===6?BF6:ts===3?[[2,1,.5],[2.5,1,.7]]:BF4;
 const drum=vv=>{bodP(c,PAT,vv);if(H||D){kitH(c,'lotom',0,(H?.45:.3)*vv);if(H){kitH(c,'lotom',ts===6?3:2,.32*vv);if(ts===4)kitH(c,'ftom',3.5,.22*vv)}}if(c.last&&v!=='o')bodP(c,FILL,vv*.8)};
 const tamb=vv=>{if(D&&!H)return;(ts===6?[1,4]:ts===3?[1,2]:[1,3]).forEach(p=>kitH(c,'tamb',p,vv))};
 const boom=vv=>{if(H){okh(c.X,'bd',c.at(0),vv);N_(c,'taiko',40,0,1.2,vv*.8)}};
 const cel=vv=>{if(D||H)pad(c,'celS',vv,{lo:40,hi:55,a:H?.2:.8,rel:.5})};
 const tr=G.trem||.55,lv=H?.7:.64,o_=G.orn||0,X=()=>{if(G.extra)G.extra(c)};
 if(v==='i'){rhy(.42);if(b>=1){bass(.42);drum(.45)}if(b===0)boom(.5);X()}
 else if(v==='a1'){lead(c,'lute',{v:lv,trem:tr,orn:o_});rhy(.4);bass(.5);drum(.55);if(b===0)boom(.55)}
 else if(v==='a2'){lead(c,'lute',{v:lv,trem:tr,orn:o_});lead(c,'gtr',{oct:-1,v:.34});rhy(.42);bass(.5);drum(.6);tamb(.11);X()}
 else if(v==='b1'){lead(c,'rhy',{v:lv-.04,trem:tr});lead(c,'lute',{harm:-3,v:.3});rhy(.4);bass(.52);drum(.64);tamb(.11);cel(.08);if(b===0)boom(.6);X()}
 else if(v==='a3'){lead(c,'lute',{v:lv,trem:tr,orn:o_});if(D||H)lead(c,'celS',{oct:-1,v:.2,a:.05,rel:.2});else lead(c,'dulc',{v:.12});rhy(.42);bass(.52);drum(.64);tamb(.11);X()}
 else if(v==='b2'||v==='a4'){lead(c,'lute',{v:lv,trem:tr,orn:o_});lead(c,'rhy',{oct:-1,v:.38});if(H)lead(c,'celS',{oct:-1,v:.26,a:.04,rel:.15});rhy(.44);bass(.55);drum(.7);tamb(.12);cel(.08);if(b===0||b===4)boom(.65);X()}
 else if(v==='o'){if(b<c.n-1){rhy(.4);bass(.45);bodP(c,FILL,.5)}else{strum(c,'gtr',0,{v:.55,len:ts});strum(c,'rhy',.02,{v:.4,len:ts});bas(c,'ub',[[0,'r',ts-.5]],{v:.55,lo:36,sus:1});N_(c,'lute',G.endN||74,.5,ts-1,.5,{a:.003});bod(c,0,.7,0);boom(.7)}}}}
const FN=['nylon','steel','cbp','kit'],FND=FN.concat(['celS']),FNH=FN.concat(['celS','okit','taiko']);
Object.assign(TUNES,{
 hammer:{n:'Hammer and Hearth',bpm:92,ts:4,beat:1,key:'D min',vol:.8,hall:.7,room:.5,trim:{ub:.4},rest:[10,20],need:FND,
  parts:{I:{c:'Dm C'},A:{m:`D4/1 F4/.5 G4/.5 A4/1 D5/1 | C5/1 A4/.5 G4/.5 E4/1 C4/1 | D4/.5 E4/.5 F4/.5 G4/.5 A4/1 C5/1 | A4/2 E4/2 | D4/1 F4/.5 G4/.5 A4/1 D5/1 | E5/1 D5/.5 C5/.5 A4/1 G4/1 | B4/1 A4/.5 G4/.5 A4/1 B4/1 | D5/3 r/1`,c:'Dm C Dm Am Dm C G Dm'},
   B:{m:`F5/1 E5/.5 D5/.5 C5/1 A4/1 | G4/1 C5/1 E5/1 G5/1 | F5/1.5 E5/.5 D5/1 A4/1 | B4/2 D5/2 | F5/1 G5/.5 F5/.5 E5/1 C5/1 | E5/1 G5/1 C6/1 G5/1 | A5/1 G5/.5 E5/.5 D5/1 C5/1 | D5/4`,c:'F C Dm G F C Am Dm'},O:{c:'Dm'}},
  form:'I:i A:a1 A:a2 B:b1 A:a3 B:b2 O:o',arr:folkArr({g:'walk',dark:1,endN:62,extra:c=>{if(c.bi%2===0)kitH(c,'ride',0,.08)}})},
 barrow:{n:'The Barrow Road',bpm:68,ts:4,beat:1,key:'E min',vol:1,hall:.95,room:.3,trim:{ub:.4},rest:[12,24],need:FND.concat(['harp']),
  parts:{I:{c:'Em F'},A:{m:`E4/1.5 F4/.5 G4/1 E4/1 | F4/1 A4/1 C5/2 | B4/1 A4/.5 G4/.5 F4/1 E4/1 | D4/3 r/1 | E4/1.5 G4/.5 B4/1 C5/1 | A4/1 C5/1 E5/1.5 D5/.5 | C5/1 B4/.5 A4/.5 G4/1 F4/1 | E4/4`,c:'Em F Em Dm Em Am C,Dm Em'},
   B:{m:`A4/1 C5/1 E5/1.5 F5/.5 | D5/1 B4/1 G4/2 | E5/1 F5/1 G5/1.5 F5/.5 | E5/3 r/1 | F5/1 E5/.5 D5/.5 C5/1 A4/1 | B4/1 D5/1 G5/1.5 F5/.5 | E5/1 C5/1 A4/1 F4/1 | E4/4`,c:'Am G Am Em F G Am,F Em'},O:{c:'F Em'}},
  form:'I:i A:a1 B:b1 A:a3 B:b2 O:o',rit:(v,b,n)=>v==='o'&&b===n-1?.8:1,arr:folkArr({g:'slow',dark:1,trem:.7,endN:64,extra:c=>{if(Math.random()<.5)N_(c,'harp',76+pk1([0,1,3,5]),pk1([1.5,2.5,3]),2,.18,{a:.003})}})},
 rime:{n:'Rime and Ember',bpm:100,ts:3,beat:1,key:'A min',vol:.98,hall:.85,room:.35,trim:{ub:.38},rest:[10,22],need:FND.concat(['harp']),
  parts:{I:{c:'Am G'},A:{m:`A4/1 C5/1 E5/1 | D5/2 B4/1 | C5/1 A4/1 F4/1 | G#4/2 B4/1 | A4/1 C5/1 E5/1 | G5/1.5 F5/.5 E5/1 | D5/1 C5/1 B4/1 | A4/3`,c:'Am G F E Am C Dm,E Am'},
   B:{m:`A5/1 G5/1 F5/1 | E5/2 C5/1 | D5/1 E5/1 G5/1 | E5/3 | A5/1 B5/1 C6/1 | G5/1.5 E5/.5 C5/1 | D5/1 B4/1 G#4/1 | A4/3`,c:'F C G Am F C Dm,E Am'},O:{c:'F Am'}},
  form:'I:i A:a1 A:a2 B:b1 A:a3 B:b2 O:o',arr:folkArr({g:'waltz',dark:1,trem:.6,endN:69,extra:c=>{if(c.bi%2===0)arp(c,'harp',[[0,4],[.5,5],[1,6],[1.5,7]].map(([p,i])=>[p,i,1]),{lo:67,v:.16,ring:2})}})},
 marsh:{n:'Marsh Lights',bpm:240,ts:6,beat:3,key:'D min',lilt:{g:3,k:[[1,1.06],[2,2.03]]},vol:.76,hall:.7,room:.45,trim:{ub:.4},rest:[10,22],need:FND.concat(['pizz']),
  parts:{I:{c:'Dm C'},A:{m:`D5/2 A4/1 F4/2 A4/1 | G4/2 E4/1 C4/3 | D4/1 F4/1 A4/1 D5/2 C5/1 | A4/3 E4/3 | D5/2 A4/1 F5/2 D5/1 | F5/1 E5/1 D5/1 Bb4/3 | G4/1 Bb4/1 D5/1 C#5/2 E5/1 | D5/3 D4/3`,c:'Dm C Dm A Dm Bb Gm,A Dm'},
   B:{m:`A5/2 F5/1 C5/2 F5/1 | G5/2 E5/1 C5/3 | F5/1 E5/1 D5/1 A4/2 D5/1 | E5/3 C5/3 | D5/2 F5/1 Bb5/2 A5/1 | A5/1 G5/1 F5/1 C5/3 | Bb4/1 D5/1 G5/1 E5/2 C#5/1 | D5/6`,c:'F C Dm C Bb F Gm,A Dm'},O:{c:'Gm Dm'}},
  form:'I:i A:a1 A:a2 B:b1 A:a3 B:b2 O:o',arr:folkArr({g:'jig',dark:1,trem:.6,endN:62,extra:c=>{[0,3].forEach(p=>{if(Math.random()<.6)N_(c,'pizz',bassN(c.chordAt(p),48)+pk1([0,7,12]),p+1.5,.5,.3,{a:.003})})}})},
 round:{n:"The Fair Folk's Round",bpm:104,ts:3,beat:1,key:'E maj',vol:1.12,hall:.8,room:.4,trim:{ub:.36},rest:[10,22],need:FN.concat(['harp']),
  parts:{I:{c:'E F#'},A:{m:`B4/1 E5/1 G#5/1 | A#5/2 F#5/1 | G#5/1 F#5/1 E5/1 | D#5/2 B4/1 | B4/1 E5/1 G#5/1 | C#6/1.5 B5/.5 A5/1 | A#5/1 F#5/1 D#5/1 | E5/3`,c:'E F# E B E A F#,B E'},
   B:{m:`C#5/1 E5/1 G#5/1 | A5/2 E5/1 | B5/1 G#5/1 E5/1 | A#5/3 | C#5/1 E5/1 G#5/1 | B5/1.5 A5/.5 F#5/1 | D#5/1 F#5/1 A5/1 | E5/3`,c:"C#m A E F# C#m A B7 E"},O:{c:'A E'}},
  form:'I:i A:a1 A:a2 B:b1 A:a3 B:b2 O:o',arr:folkArr({g:'waltz',trem:.6,endN:76,extra:c=>{arp(c,'harp',[[0,3],[.5,4],[1,5],[1.5,6],[2,5],[2.5,4]].map(([p,i])=>[p,i,1]),{lo:64,v:.15,ring:2})}})},
 ridge:{n:'Shadow on the Ridge',bpm:96,ts:4,beat:1,key:'B min',vol:.74,hall:.8,room:.4,trim:{ub:.42},rest:[10,20],need:FND.concat(['taiko']),
  parts:{I:{c:'Bm G'},A:{m:`B3/1 D4/.5 E4/.5 F#4/1 B4/1 | G4/1 F#4/.5 E4/.5 D4/1 B3/1 | B3/.5 C#4/.5 D4/.5 E4/.5 F#4/1 A4/1 | F#4/2 C#4/2 | B3/1 D4/.5 E4/.5 F#4/1 B4/1 | D5/1 B4/.5 A4/.5 G4/1 E4/1 | G4/1 E4/1 F#4/1 A#4/1 | B4/3 r/1`,c:'Bm G Bm F# Bm G Em,F# Bm'},
   B:{m:`B4/1 D5/1 G5/1.5 F#5/.5 | F#5/1 E5/.5 D5/.5 A4/2 | G5/1 F#5/.5 E5/.5 B4/1 E5/1 | C#5/2 A#4/2 | B4/1 D5/1 G5/1.5 A5/.5 | F#5/1 D5/1 A4/1 F#4/1 | E4/1 G4/1 F#4/1 C#5/1 | B4/4`,c:'G D Em F# G D Em,F# Bm'},O:{c:'Bm'}},
  form:'I:i A:a1 A:a2 B:b1 A:a3 B:b2 O:o',arr:folkArr({g:'drive',dark:1,endN:71,extra:c=>{N_(c,'taiko',40,0,1.5,.32)}})},
 fight3:{n:'Blades at the Ford',bpm:152,ts:4,beat:1,key:'E min',vol:.86,hall:.35,room:.7,fight:1,rest:[0,0],trim:{ub:.42},need:FNH,
  parts:{I:{c:'Em D C B'},A:{m:`E5/.5 E5/.5 B4/.5 E5/.5 G5/1 F#5/1 | F#5/.5 F#5/.5 D5/.5 F#5/.5 A5/1 G5/1 | E5/.5 G5/.5 C6/.5 B5/.5 A5/1 G5/1 | F#5/2 D#5/2 | E5/.5 E5/.5 B4/.5 E5/.5 G5/1 B5/1 | A5/.5 G5/.5 F#5/.5 E5/.5 D5/1 F#5/1 | E5/1 G5/1 F#5/1 D#5/1 | E5/3 r/1`,c:'Em D C B Em D C,B Em'},
   B:{m:`G5/1 E5/.5 G5/.5 C6/1 B5/1 | B5/1 G5/.5 B5/.5 D6/1 B5/1 | A5/1 C6/.5 B5/.5 A5/1 E5/1 | F#5/1 A5/1 B5/2 | G5/1 E5/.5 G5/.5 C6/1 B5/1 | D6/1 B5/.5 G5/.5 D5/1 G5/1 | A5/1 C6/1 B5/1 D#5/1 | E5/4`,c:'C G Am B C G Am,B Em'},O:{c:'C B Em'}},
  form:'I:i A:a1 A:a2 B:b1 A:a3 B:b2 A:a4 O:o',arr:folkArr({g:'drive',hard:1,trem:.45,endN:64})},
 fight4:{n:'Barrow-blades',bpm:372,ts:6,beat:3,key:'D min',lilt:{g:3,k:[[1,1.05],[2,2.03]]},vol:.82,hall:.35,room:.7,fight:1,rest:[0,0],trim:{ub:.42},need:FNH,
  parts:{I:{c:'Dm C Bb A'},A:{m:`D5/1 F5/1 A5/1 D6/2 A5/1 | C6/1 G5/1 E5/1 C5/2 E5/1 | D5/1 F5/1 Bb5/1 A5/1 G5/1 F5/1 | E5/3 C#5/3 | D5/1 F5/1 A5/1 D6/2 C6/1 | Bb5/1 A5/1 G5/1 F5/2 D5/1 | G5/1 Bb5/1 G5/1 E5/1 C#5/1 E5/1 | D5/3 D5/2 r/1`,c:'Dm C Bb A Dm Bb Gm,A Dm'},
   B:{m:`A5/2 C6/1 A5/1 F5/1 A5/1 | G5/2 C6/1 G5/1 E5/1 G5/1 | F5/1 A5/1 D6/1 C6/1 A5/1 F5/1 | E5/2 A5/1 C#6/3 | D6/2 Bb5/1 F5/1 D5/1 F5/1 | C6/2 A5/1 F5/1 C5/1 F5/1 | G5/1 Bb5/1 D6/1 C#6/1 A5/1 E5/1 | D6/3 D5/3`,c:'F C Dm A Bb F Gm,A Dm'},O:{c:'Bb A Dm'}},
  form:'I:i A:a1 A:a2 B:b1 A:a3 B:b2 A:a4 O:o',arr:folkArr({g:'jig',hard:1,trem:.45,orn:.12,endN:74})}});
/* ---- the arrangements, bar by bar ---- */
TUNES.menu.arr=c=>{const v=c.v,b=c.bi,ch=c.ch[0];
 const harpRun=(vv,lo)=>arp(c,'harp',[0,.5,1,1.5,2,2.5,3,3.5].map((p,i)=>[p,[0,2,3,4,5,4,3,2][i],1]),{lo:lo||50,v:vv,ring:3});
 const vib=[13,5.2,.28];
 const cel=vv=>pad(c,'celS',vv,{lo:43,hi:55,a:1.1,rel:.6});
 if(v==='i'){harpRun(.4);pad(c,'strings',.15,{a:1.4,lo:50,hi:66});cel(.1);barBass(c,'cbA',.3)}
 else if(v==='a1'){lead(c,'lute',{v:.6,trem:.55});harpRun(.34);pad(c,'strings',.14,{lo:50,hi:64,a:.9});cel(.08);barBass(c,'cbA',.3);barBass(c,'celS',.14,{lo:38})}
 else if(v==='a2'){lead(c,'lute',{v:.6,trem:.55});lead(c,'fid',{v:.2,a:.05,rel:.18});line(c,'celS',.3,48,62,{vib:null});harpRun(.3);pad(c,'strings',.17,{lo:50,hi:66,a:.6});barBass(c,'cbA',.32)}
 else if(v==='b1'){lead(c,'horn',{oct:-1,v:.5,a:.05,rel:.22});pad(c,'strings',.2,{lo:50,hi:69,a:.5});cel(.09);harpRun(.28);barBass(c,'cbA',.34);
  N_(c,'whis',lad(ch,74,3)[b%2?2:1],0,4,.2,{a:.6,rel:.6,sus:1,vib});if(b===3||b===7)timpRoll(c,bassN(ch,38),2,2,.08,.4)}
 else if(v==='a3'){lead(c,'fid',{v:.56,a:.04,rel:.2});lead(c,'vlaS',{v:.26,a:.06,rel:.25});lead(c,'celS',{oct:-1,v:.32,a:.06,rel:.25});lead(c,'strings',{v:.24,a:.06,rel:.25});pad(c,'horn',.17,{lo:50,hi:64,a:.15,rel:.3});
  barBass(c,'cbA',.38);harpRun(.26);if(b===0||b===4)N_(c,'timp',bassN(ch,38),0,1.5,.6,{a:.002});
  if(b===0)lad(ch,50,14).forEach((m,i)=>nt(c.X,'harp',m,c.t+i*.045,1.5,.32+i*.012,{dst:c.X.ins.harp}))}
 else if(v==='b2'){lead(c,'gtr',{v:.56,trem:.55});lead(c,'whis',{harm:-3,v:.16,vib,a:.03});harpRun(.3);pad(c,'strings',.13,{lo:50,hi:64,a:.9});cel(.07);if(b>=4)barBass(c,'cbA',.28)}
 else if(v==='a4'){lead(c,'harp',{v:.5});harpRun(.22,38);pad(c,'strings',.13,{lo:50,hi:64,a:1});cel(.07);barBass(c,'cbA',.26)}
 else if(v==='o'){if(b===0){harpRun(.28);pad(c,'strings',.14,{lo:50,hi:64,a:.8});cel(.08);barBass(c,'cbA',.26)}
  else{lad(ch,38,9).forEach((m,i)=>nt(c.X,'harp',m,c.t+i*.08,3,.36,{dst:c.X.ins.harp}));pad(c,'strings',.16,{lo:50,hi:64,a:.5,tail:2.5});N_(c,'cbA',bassN(ch,38),0,5,.3,{a:.3,rel:1.5,sus:1});N_(c,'celS',bassN(ch,38)+12,0,5,.14,{a:.4,rel:1.5,sus:1});N_(c,'whis',74,.25,5,.26,{a:.5,rel:1.5,sus:1,vib})}}};
TUNES.shepherd.arr=TUNES.shepN.arr=c=>{const v=c.v,b=c.bi,ch=c.ch[0],night=c.T.night,vib=[14,5,.3];
 const waltz=vv=>{const L=lad(ch,47,6);N_(c,'lute2',L[0],0,2.6,vv,{a:.003,rel:.2});[1,2].forEach(p=>{N_(c,'lute2',L[2],p,1.1,vv*.6,{a:.003});N_(c,'lute2',L[3],p+.02/c.sp,1.1,vv*.52,{a:.003})})};
 const harpA=(vv,lo)=>arp(c,'harp',[0,.5,1,1.5,2,2.5].map((p,i)=>[p,[0,1,2,3,2,1][i],1]),{lo:lo||55,v:vv,ring:2.5});
 const bassB=vv=>bas(c,'ub',[[0,'r',2.6]],{v:vv,lo:36,sus:1,rel:.3}),cel=vv=>pad(c,'celS',vv,{lo:43,hi:55,a:.9,rel:.6});
 if(night){if(v==='i'){harpA(.3,43);pad(c,'strings',.11,{lo:50,hi:64,a:1.2});cel(.06)}
  else if(v==='n1'||v==='n3'){lead(c,'lute',{v:.44,trem:.6});if(v==='n3')lead(c,'panfl',{harm:-3,v:.16,vib,a:.06,rel:.25});harpA(.28,43);pad(c,'strings',.11,{lo:50,hi:64,a:1});cel(.06)}
  else if(v==='n2'){lead(c,'harp',{v:.48});harpA(.2,43);pad(c,'strings',.13,{lo:50,hi:64,a:1})}
  else{if(b===0)harpA(.26,43);else{lad(ch,43,8).forEach((m,i)=>nt(c.X,'harp',m,c.t+i*.09,3,.32,{dst:c.X.ins.harp}));N_(c,'panfl',67,0,3,.32,{a:.3,rel:1.2,sus:1,vib})}pad(c,'strings',.11,{lo:50,hi:64,a:1,tail:1.5})}return}
 if(v==='i'){waltz(.44);if(b===1)harpA(.24)}
 else if(v==='s1'){lead(c,'lute',{v:.62,trem:.55});waltz(.4);bassB(.42);bodP(c,BW3,.3)}
 else if(v==='s2'){lead(c,'rhy',{v:.55,trem:.55});lead(c,'lute',{harm:-3,v:.3});bodP(c,BW3,.38);harpA(.24);waltz(.34);bassB(.42);pad(c,'strings',.1,{lo:52,hi:66,a:.8});cel(.06)}
 else if(v==='s3'){lead(c,'lute',{v:.6,trem:.55});lead(c,'gtr',{oct:-1,v:.3});cel(.07);N_(c,'panfl',lad(ch,72,3)[1],0,3,.12,{a:.5,rel:.5,sus:1,vib});bodP(c,BW3,.4);waltz(.36);harpA(.22);bassB(.42);bod(c,0,.26,0)}
 else if(v==='s4'){lead(c,'lute',{v:.6,trem:.55});lead(c,'rhy',{oct:-1,v:.32});lead(c,'whis',{harm:-3,v:.14,vib,a:.03});bodP(c,BW3,.42);pad(c,'strings',.11,{lo:52,hi:66,a:.6});cel(.06);harpA(.22);waltz(.36);bassB(.44);bod(c,0,.26,0);[1,2].forEach(p=>kitH(c,'tamb',p,.07))}
 else if(v==='o'){if(b===0){waltz(.36);bassB(.4);harpA(.22)}else{strum(c,'lute2',0,{lute:1,v:.4,spr:.05,len:3});lad(ch,55,7).forEach((m,i)=>nt(c.X,'harp',m,c.t+.1+i*.07,3,.3,{dst:c.X.ins.harp}));N_(c,'lute',67,0,3,.48,{a:.003});bas(c,'ub',[[0,'r',3]],{v:.42,lo:36,sus:1})}}};
TUNES.hop.arr=c=>{const v=c.v,b=c.bi;
 const oom=vv=>{bas(c,'ub',[[0,'r',.9],[2,'5',.9]],{v:vv*.8,lo:36});[1,3].forEach(p=>{strum(c,'rhy',p,{chop:1,v:.26,top:4});strum(c,'gtr',p,{chop:1,v:.16,top:4})})};
 if(v==='i')oom(.5);
 else if(v==='h1'){lead(c,'lute',{v:.64,stac:.7});oom(.5);bodP(c,BOOM4,.4);[1,3].forEach(p=>kitH(c,'tamb',p,.12))}
 else if(v==='h2'){lead(c,'rhy',{v:.58,stac:.75});lead(c,'bsn',{oct:-1,v:.3,stac:.5});oom(.48);bodP(c,BOOM4,.45);[1,3].forEach(p=>kitH(c,'tamb',p,.12))}
 else if(v==='h3'){lead(c,'lute',{v:.62,stac:.72});lead(c,'gtr',{oct:-1,v:.32,stac:.72});oom(.5);bodP(c,BOOM4,.5);[1,3].forEach(p=>kitH(c,'tamb',p,.13))}
 else if(v==='h4'){lead(c,'lute',{v:.6,stac:.7});lead(c,'rhy',{harm:-3,v:.28,stac:.7});lead(c,'whis',{v:.14,stac:.6});lead(c,'dulc',{v:.1});oom(.52);bodP(c,BOOM4,.55);[1,3].forEach(p=>kitH(c,'tamb',p,.13))}
 else if(v==='o'){strum(c,'rhy',0,{v:.42,len:2});strum(c,'gtr',0,{v:.3,len:2});bas(c,'ub',[[0,'r',2]],{v:.55,lo:36});N_(c,'bsn',43,0,1,.4,{a:.01});N_(c,'lute',79,0,.9,.5,{a:.003});bod(c,0,.5,0);kitH(c,'tamb',0,.16)}};
TUNES.jig.arr=c=>{const v=c.v,b=c.bi;
 const rhy=vv=>{strum(c,'gtr',0,{v:vv*.42,len:2.6});strum(c,'gtr',3,{v:vv*.36,len:2.6});strum(c,'lute2',0,{lute:1,v:vv,len:2});strum(c,'lute2',2,{lute:1,up:1,v:vv,len:1});strum(c,'lute2',3,{lute:1,v:vv*.85,len:2});strum(c,'lute2',5,{lute:1,up:1,v:vv*.9,len:1})};
 const bass=vv=>bas(c,'ub',[[0,'r',2.6],[3,'5',2.6]],{v:vv,lo:38});
 const drum=vv=>{bodP(c,BJIG,vv);if(c.last&&v!=='o')bodP(c,BF6,vv*.8)};
 const tamb=vv=>[1,4].forEach(p=>kitH(c,'tamb',p,vv));
 if(v==='i'){rhy(.42);if(b===1){bass(.45);drum(.45)}}
 else if(v==='j1'){lead(c,'lute',{v:.64,orn:.18,trem:.55});rhy(.4);bass(.5);drum(.55)}
 else if(v==='j2'){lead(c,'rhy',{v:.58,trem:.55});lead(c,'lute',{harm:-3,v:.3});rhy(.4);bass(.5);drum(.55);tamb(.12)}
 else if(v==='j3'){lead(c,'lute',{v:.62,trem:.55});lead(c,'fid',{harm:-3,v:.2,orn:.2,slur:.3});rhy(.42);bass(.5);drum(.55);tamb(.12)}
 else if(v==='j4'){lead(c,'lute',{v:.6,orn:.15,trem:.55});lead(c,'gtr',{oct:-1,v:.3});lead(c,'dulc',{v:.14});rhy(.4);bass(.5);drum(.5);tamb(.12)}
 else if(v==='j5'||v==='j6'){lead(c,'lute',{v:.62,orn:.15,trem:.55});lead(c,'rhy',{oct:-1,v:.34});if(v==='j6')lead(c,'fid',{v:.22,orn:.15,slur:.3});lead(c,'dulc',{v:.1});rhy(.43);bass(.52);drum(.6);[1,2,4,5].forEach(p=>kitH(c,'tamb',p,.1))}
 else if(v==='o'){strum(c,'lute2',0,{lute:1,v:.5,len:6});bas(c,'ub',[[0,'r',4]],{v:.55,lo:38});strum(c,'gtr',0,{v:.5,len:6});N_(c,'lute',74,.5,4,.5,{a:.003});bod(c,0,.6,0)}};
TUNES.reel.arr=c=>{const v=c.v,b=c.bi;
 const rhy=vv=>{bas(c,'ub',[[0,'r',1.8],[4,'5',1.8]],{v:vv+.06,lo:38});[0,4].forEach(p=>strum(c,'gtr',p,{v:vv*.38,len:3.4}));[2,6].forEach(p=>strum(c,'lute2',p,{lute:1,v:vv,len:1.6}));[3,7].forEach(p=>strum(c,'lute2',p,{lute:1,up:1,v:vv*.7,len:1}))};
 const drum=vv=>{bodP(c,BREEL,vv);if(c.last&&v!=='o')bodP(c,BF8,vv*.8)};
 const tamb=vv=>[2,6].forEach(p=>kitH(c,'tamb',p,vv));
 if(v==='i'){rhy(.42);if(b===1)drum(.45)}
 else if(v==='r1'){lead(c,'lute',{v:.62,orn:.12});rhy(.42);drum(.5)}
 else if(v==='r2'){lead(c,'rhy',{v:.56});lead(c,'lute',{harm:-3,v:.28});rhy(.42);drum(.55);tamb(.12)}
 else if(v==='r3'){lead(c,'lute',{v:.6});lead(c,'fid',{harm:-3,v:.2,orn:.15,slur:.3});rhy(.4);drum(.55);tamb(.12)}
 else if(v==='r4'){lead(c,'dulc',{v:.42});lead(c,'lute',{v:.4});rhy(.42);drum(.5);tamb(.12)}
 else if(v==='r5'||v==='r6'){lead(c,'lute',{v:.6,orn:.12});lead(c,'rhy',{oct:-1,v:.34});if(v==='r6')lead(c,'fid',{v:.22,orn:.12,slur:.3});lead(c,'dulc',{v:.1});rhy(.44);drum(.6);[1,3,5,7].forEach(p=>kitH(c,'tamb',p,.09))}
 else if(v==='o'){strum(c,'lute2',0,{lute:1,v:.5,len:8});bas(c,'ub',[[0,'r',5]],{v:.55,lo:38});strum(c,'gtr',0,{v:.5,len:8});N_(c,'lute',79,.5,5,.48,{a:.003});bod(c,0,.6,0)}};
TUNES.fight1.arr=c=>{const v=c.v,b=c.bi,ch=c.ch[0];
 const gal=vv=>{for(let q=0;q<4;q++)[[0,1],[.5,.7],[.75,.75]].forEach(([d,a])=>{const p=q+d,h=c.chordAt(p),R=40+pc12(h.r-4);[R,R+7].forEach((m,i)=>N_(c,'gtr',m,p,.3,vv*a*(i?.75:1)*(d===0&&q%2===0?1.15:1),{a:.002,rel:.05}))})};
 const rhy=vv=>{strum(c,'rhy',0,{v:vv,len:1});strum(c,'rhy',1,{v:vv*.8,chop:1});strum(c,'rhy',1.5,{v:vv,up:1,len:.5});strum(c,'rhy',2,{v:vv*.95,len:1});strum(c,'rhy',3,{v:vv*.8,chop:1});strum(c,'rhy',3.5,{v:vv,up:1,len:.5})};
 const ost=vv=>[0,0,7,0,12,0,7,0].forEach((iv,i)=>{const h=c.chordAt(i*.5),R=43+pc12(h.r-7);N_(c,'celP',R+iv,i*.5,.42,vv*(i%2?.72:1),{a:.003,rel:.06})});
 const bassL=vv=>bas(c,'ub',[[0,'r',1.8],[2,'r',1.8]],{v:vv,lo:33});
 const drums=(vv,full)=>{bodP(c,BGAL,vv);kitH(c,'lotom',0,.4*vv);if(full){kitH(c,'lotom',2,.32*vv);kitH(c,'ftom',3.5,.2*vv);[.5,1.5,2.5,3.5].forEach(p=>kitH(c,'tamb',p,.1))}if(c.last&&v!=='t')bodP(c,BF4,vv)};
 const boom=vv=>okh(c.X,'bd',c.at(0),vv);
 if(v==='i'){gal(.4);if(b>=2)drums(.5,0);if(b===3){rhy(.3);ost(.26)}}
 else if(v==='a1'){lead(c,'lute',{v:.62});gal(.32);rhy(.27);bassL(.5);drums(.55,0);if(b===0)boom(.5)}
 else if(v==='a2'){lead(c,'rhy',{v:.62,trem:.45});lead(c,'lute',{harm:-3,v:.34});gal(.28);rhy(.3);bassL(.5);ost(.28);drums(.6,1)}
 else if(v==='b1'){lead(c,'lute',{v:.7,trem:.45});lead(c,'rhy',{oct:-1,v:.36});if(b>=4)lead(c,'celS',{oct:-1,v:.34,a:.05,rel:.2});rhy(.34);gal(.24);bassL(.52);drums(.65,1);if(b===0){boom(.6);N_(c,'taiko',40,0,1.2,.5)}}
 else if(v==='d1'){lead(c,'lute',{v:.66});rhy(.25);bassL(.5);ost(.22);drums(.55,0)}
 else if(v==='c1'){lead(c,'lute',{v:.62,trem:.45});arp(c,'gtr',[0,1,2,3,4,3,2,1,0,1,2,3,4,5,4,2].map((x,i)=>[i*.25,x,1]),{lo:45,v:.28,ring:2});barBass(c,'ub',.42,{lo:33});pad(c,'vlaS',.13,{lo:52,hi:69,a:.5});pad(c,'celS',.1,{lo:43,hi:55,a:.5});
  if(b<4)bodP(c,[[0,0,.8],[2,0,.6]],.5);else bodP(c,BGAL,.3+.07*(b-4));if(b===7)timpRoll(c,bassN(ch,38),2,2,.1,.5)}
 else if(v==='a3'){lead(c,'lute',{v:.68,trem:.45});lead(c,'rhy',{oct:-1,v:.36});lead(c,'fid',{harm:-3,v:.14});gal(.3);rhy(.32);bassL(.55);ost(.3);drums(.7,1);if(b===0){boom(.7);N_(c,'taiko',40,0,1.2,.55)}}
 else if(v==='b2'){lead(c,'lute',{v:.68,trem:.45});lead(c,'rhy',{oct:-1,v:.38});lead(c,'celS',{oct:-1,v:.34,a:.05,rel:.2});rhy(.35);gal(.26);bassL(.55);drums(.7,1);if(b===0||b===4){boom(.6);N_(c,'taiko',40,0,1.2,.5)}}
 else if(v==='t'){const st=(p,l,vv)=>{strum(c,'rhy',p,{v:vv,len:l});strum(c,'gtr',p,{v:vv*.8,len:l});bas(c,'ub',[[p,'r',l]],{v:vv+.1,lo:33});bod(c,p,vv,0)};
  if(b===0){st(0,1,.5);st(1.5,1,.5);st(3,1,.55);bodP(c,BF4,.5);boom(.6)}else{st(0,4,.6);N_(c,'lute',69,.25,3.5,.55,{a:.003});N_(c,'celS',45,0,4,.3,{a:.03,rel:.8,sus:1});N_(c,'taiko',40,0,1.5,.6);boom(.7)}}};
TUNES.fight2.arr=c=>{const v=c.v,b=c.bi,ch=c.ch[0];
 const rhy=vv=>{strum(c,'rhy',0,{v:vv,len:2});strum(c,'rhy',2,{v:vv*.75,up:1,len:1});strum(c,'rhy',3,{v:vv*.9,len:2});strum(c,'rhy',5,{v:vv*.8,up:1,len:1})};
 const ar=vv=>arp(c,'lute2',[[0,0],[1,2],[2,3],[3,4],[4,3],[5,2]].map(([p,i])=>[p,i,1]),{lo:40,v:vv,ring:1.6});
 const bassL=vv=>bas(c,'ub',[[0,'r',2.6],[3,'5',2.6]],{v:vv,lo:33});
 const drums=(vv,full)=>{bodP(c,BJIG,vv);kitH(c,'lotom',0,.4*vv);if(full){kitH(c,'lotom',3,.32*vv);[1,4].forEach(p=>kitH(c,'tamb',p,.11))}if(c.last&&v!=='t')bodP(c,BF6,vv)};
 const boom=vv=>okh(c.X,'bd',c.at(0),vv);
 if(v==='i'){rhy(.36);bassL(.45);if(b>=2)drums(.45,0);if(b===3)ar(.24)}
 else if(v==='a1'){lead(c,'lute',{v:.72,orn:.15,trem:.45});ar(.28);rhy(.3);bassL(.5);drums(.55,0);if(b===0)boom(.5)}
 else if(v==='a2'){lead(c,'lute',{v:.8,trem:.45});lead(c,'rhy',{harm:-3,v:.3});rhy(.32);bassL(.5);drums(.6,1)}
 else if(v==='b1'){lead(c,'rhy',{v:.64,trem:.45});lead(c,'lute',{harm:-3,v:.3});N_(c,'celS',bassN(ch,40),0,6,.28,{a:.15,rel:.3,sus:1});rhy(.34);bassL(.52);drums(.65,1);if(b===0){boom(.6);N_(c,'taiko',40,0,1.2,.5)}}
 else if(v==='c1'){lead(c,'lute',{v:.8});rhy(.22);bassL(.5);drums(.5,0)}
 else if(v==='d1'){lead(c,'lute',{v:.66,trem:.45});lead(c,'dulc',{v:.13});pad(c,'vlaS',.14,{lo:52,hi:69,a:.4});pad(c,'celS',.1,{lo:43,hi:55,a:.4});ar(.24);bassL(.5);drums(.55,1)}
 else if(v==='a3'){lead(c,'lute',{v:.7,orn:.12,trem:.45});lead(c,'rhy',{oct:-1,v:.36});lead(c,'fid',{harm:-3,v:.14});rhy(.32);bassL(.55);drums(.7,1);if(b===0){boom(.7);N_(c,'taiko',40,0,1.2,.55)}}
 else if(v==='b2'){lead(c,'lute',{v:.7,trem:.45});lead(c,'rhy',{oct:-1,v:.38});lead(c,'celS',{oct:-2,v:.36,a:.05,rel:.2});rhy(.34);bassL(.55);drums(.7,1);if(b===0||b===4){boom(.6);N_(c,'taiko',40,0,1.2,.5)}}
 else if(v==='c2'){lead(c,'lute',{v:.78});line(c,'celS',.22,52,67,{vib:null});rhy(.28);bassL(.52);drums(.6,1)}
 else if(v==='t'){const st=(p,l,vv)=>{strum(c,'rhy',p,{v:vv,len:l});strum(c,'gtr',p,{v:vv*.8,len:l});bas(c,'ub',[[p,'r',l]],{v:vv+.1,lo:33});bod(c,p,vv,0)};
  if(b===0){st(0,2.5,.5);st(3,2.5,.55);bodP(c,BF6,.5);boom(.6)}else{st(0,6,.6);N_(c,'lute',64,.25,4,.55,{a:.003});N_(c,'celS',40,0,4,.3,{a:.03,rel:.8,sus:1});N_(c,'taiko',40,0,1.5,.6);boom(.7)}}};
function prepT(T){const P={};for(const k in T.parts){const q=T.parts[k];P[k]={c:pchs(q.c),m:q.m?pmel(q.m):null};if(P[k].m&&P[k].m.length!==P[k].c.length)console.warn('tune bars',T.n,k)}
 T.F=T.form.trim().split(/\s+/).map(x=>x.split(':'));const[kr,km]=T.key.split(' ');T.K={r:pc12(NOFF[kr[0]]+acc(kr[1]||'')),sc:km==='min'?SC.aeo:SC.maj};return P}
function newTune(name,t){const T=TUNES[name];if(!T.P)T.P=prepT(T);return{T,name,si:0,bi:0,bar:0,next:t,st:{}}}
function tuneBar(X,p){const T=p.T,[pk,v]=T.F[p.si],part=T.P[pk],n=part.c.length,bi=p.bi,rit=T.rit?T.rit(v,bi,n):1,sp=60/T.bpm/rit,t=p.next,L=T.lilt;
 const warp=L?(x=>{const g=L.g,b=Math.floor(x/g+1e-9)*g,r=x-b;let pv=[0,0];for(const kn of L.k.concat([[g,g]])){if(r<=kn[0]+1e-9)return b+pv[1]+(r-pv[0])*(kn[1]-pv[1])/(kn[0]-pv[0]);pv=kn}return x}):(x=>x),ch=part.c[bi];
 const c={X,T,t,sp,ts:T.ts,beat:T.beat||1,bi,n,v,mel:part.m&&part.m[bi],ch,key:T.K,st:p.st,last:bi===n-1,w:x=>t+warp(x)*sp,at:x=>t+warp(x)*sp+(Math.random()-.5)*.008,chordAt:x=>ch[Math.min(ch.length-1,Math.floor(x/(T.ts/ch.length)+1e-9))]};
 T.arr(c);p.next+=T.ts*sp;p.bar++;p.bi++;if(p.bi>=n){p.bi=0;p.si++;if(p.si>=T.F.length){p.si=0;return 'end'}}}
let BAND=null,menuOn=false,menuT=null;
const SETS={fight:['fight1','fight2','fight3','fight4'],fightL:['fight1','fight3','fight2'],fightD:['fight2','fight4','fight3'],tavern:['ale','jig','reel'],
 z1:['lay','shepherd','hop'],z2:['cross','outlaw','mirk'],z3:['hammer','stone'],z4:['barrow','dusk'],z5:['rime','frost'],z6:['marsh','bog'],z7:['round','fair'],z8:['ridge','black']};
const fightKey=()=>[3,4,5,6,8].includes(M.zr)?'fightD':'fightL';
function musStyle(e){if(e.menu)return 'menu';const r=e.reg||1;M.zr=r;if(e.combat&&warOn)return 'fight';if(e.dg)return e.dgm||'stoneN';if(e.town)return r===4||r===8?'townD':r===5?'frost':'tavern';const n=e.night;return r===1?(n?'shepN':'z1'):r===2?(n?'mirkN':'z2'):r===3?(n?'stoneN':'z3'):r===5?'z5':r===6?'z6':r===7?(n?'greenN':'z7'):r===8?'z8':'z4'}
/* load the title theme's players first, then the tavern band and the battle band, then the rest */
const MUSQ=['harp','strings','recorder','cbA','celS','fidA','vlaS','horn','timp','nylon','cbp','kit','steel','fidS','fidS2','fidP','celP','panfl','dulc','bsn','pizz','okit','taiko','abass','cbass','violin','cello','picc','shaku','flute','oboe','choir','tbn','tuba','trem'];
function musLoad(){let i=0;const go=()=>{if(i>=MUSQ.length)return;loadInst(ac,MUSQ[i++]).then(()=>setTimeout(go,40))};go()}
/* v10.11: read every written tune into notes ahead of time, the battle tunes first (it was done as a fight began, a hitch on phones) */
function tunePre(){const ks=SETS.fight.concat(Object.keys(TUNES).filter(k=>!SETS.fight.includes(k)));let i=0;const go=()=>{while(i<ks.length){const T=TUNES[ks[i++]];if(T&&T.form&&!T.P){try{T.P=prepT(T)}catch(e){}break}}if(i<ks.length)setTimeout(go,250)};setTimeout(go,1500)}
const defOf=nm=>TUNES[nm]||STY[nm];
function pickOf(want){const s_=SETS[want];if(!s_)return want;M.rot=M.rot||{};const i=M.rot[want]=((M.rot[want]===undefined?Math.floor(Math.random()*s_.length)-1:M.rot[want])+1)%s_.length;return s_[i]}
/* ---------- v10.39 recorded music: nine free tracks (CC0 / CC BY, credited in LICENSE-music.txt and Settings) ----------
   The only music in the game. Every place has its tracks: the title screen; each land by day (the Greenmarch, the Fairweald,
   Stonereach, the Rimefells, Mirkwold, the Duskmoor, the Sallowmire, Blackreach) and the open land at night; towns by day and
   at night; the inns (lively by day, calm at night); and battle. A track plays through, then a quiet stretch where only the land
   is heard, then the place's next track; leave a place and come back soon and its track picks up where it was. Each deck is an
   audio element routed into the music bus, so a track streams and is never held whole in memory. The built band never plays. */
const RMT={"whispers":{"f":"mus/celtic-whispers.mp3","t":"Celtic Whispers","by":"Alexander Nakarada","d":259.32},"greenwood":{"f":"mus/spirits-of-the-greenwood.mp3","t":"Spirits of the Greenwood","by":"Alexander Nakarada","d":217.03},"peaceful":{"f":"mus/peaceful-place.mp3","t":"Peaceful Place","by":"Alexandr Zhelanov","d":95.53},"minstrel":{"f":"mus/minstrel-dance.mp3","t":"Medieval: Minstrel Dance","by":"RandomMind","d":137.69},"oldtower":{"f":"mus/the-old-tower-inn.mp3","t":"Medieval: The Old Tower Inn","by":"RandomMind","d":98.48},"nighttown":{"f":"mus/night-town.mp3","t":"Fantasy Music - Night Town","by":"Angus Macnaughton","d":250.17},"peaks":{"f":"mus/traversing-the-white-peaks.mp3","t":"Traversing the White Peaks","by":"Alexander Nakarada","d":240.01},"mystery":{"f":"mus/mystery-forest.mp3","t":"Mystery Forest","by":"Alexandr Zhelanov","d":230.06},"armies":{"f":"mus/fantasy-armies.mp3","t":"Fantasy Armies","by":"Alexandr Zhelanov","d":68.1,"s":0},"wolves":{"f":"mus/chased-by-wolves.mp3","t":"Chased by Wolves","by":"Alexander Nakarada","d":172.02,"s":14},"creek":{"f":"mus/battle-of-the-creek.mp3","t":"Battle of the Creek","by":"Alexander Nakarada","d":166.06,"s":58},"frost":{"f":"mus/frost.mp3","t":"Frost","by":"Alexander Nakarada","d":253.99},"ambiance":{"f":"mus/celtic-ambiance.mp3","t":"Celtic Ambiance","by":"Alexander Nakarada","d":250.96},"sword":{"f":"mus/time-to-buy-a-new-sword.mp3","t":"Time to Buy a New Sword","by":"Alexandr Zhelanov","d":139.34},"darklands":{"f":"mus/dark-lands.mp3","t":"Dark Lands","by":"Alexandr Zhelanov","d":115.85},"kingsfeast":{"f":"mus/kings-feast.mp3","t":"Medieval: King's Feast","by":"RandomMind","d":129.1},"bard":{"f":"mus/the-bards-tale.mp3","t":"Medieval: The Bard's Tale","by":"RandomMind","d":151.48},"tavern1":{"f":"mus/tavern-loop-one.mp3","t":"Tavern Loop One","by":"Alexander Nakarada","d":143.15},"bonfire":{"f":"mus/bonfire.mp3","t":"Bonfire","by":"Alexander Nakarada","d":97.96},"villageamb":{"f":"mus/village-ambiance.mp3","t":"Village Ambiance","by":"Alexander Nakarada","d":373.08},"banquet":{"f":"mus/the-medieval-banquet.mp3","t":"The Medieval Banquet","by":"Shane Ivers","d":110.05},"rum":{"f":"mus/rum-n-the-barrel.mp3","t":"Rum 'n The Barrel","by":"Shane Ivers","d":99.19},"fiddle":{"f":"mus/fiddle-de-dee.mp3","t":"Fiddle De Dee","by":"Shane Ivers","d":170.97},"woods":{"f":"mus/through-the-woods.mp3","t":"Through The Woods","by":"Shane Ivers","d":198.66},"frosty":{"f":"mus/frosty-forest.mp3","t":"Frosty Forest","by":"Shane Ivers","d":171.23},"pagan":{"f":"mus/pagan-cross.mp3","t":"Pagan Cross","by":"Shane Ivers","d":202.95},"harvest":{"f":"mus/harvest-season.mp3","t":"Medieval: Harvest Season","by":"RandomMind","d":211.98},"explore":{"f":"mus/exploration.mp3","t":"Medieval: Exploration","by":"RandomMind","d":231.58},"mtown":{"f":"mus/medieval-town.mp3","t":"medieval town","by":"syncopika","d":97.1},"feast":{"f":"mus/master-of-the-feast.mp3","t":"Master of the Feast","by":"Kevin MacLeod","d":223.4},"festival":{"f":"mus/enchanted-festival.mp3","t":"Enchanted Festival","by":"Matthew Pablo","d":124.71},"behindsword":{"f":"mus/behind-the-sword.mp3","t":"Behind the Sword","by":"Alexander Nakarada","d":176.12,"s":38},"greatbattle":{"f":"mus/the-great-battle.mp3","t":"The Great Battle","by":"Alexander Nakarada","d":195.32,"s":9},"passage":{"f":"mus/passage-of-arms.mp3","t":"Passage of Arms","by":"Shane Ivers","d":127.61,"s":15},"fallheroes":{"f":"mus/the-fall-of-heroes.mp3","t":"The Fall of Heroes","by":"Shane Ivers","d":139.18,"s":0},"mbattle":{"f":"mus/medieval-battle.mp3","t":"Medieval: Battle","by":"RandomMind","d":71.63,"s":5},"adventure":{"f":"mus/adventure.mp3","t":"Adventure","by":"Alexander Nakarada","d":275.38},"awaits":{"f":"mus/adventure-awaits.mp3","t":"Adventure Awaits","by":"Alexander Nakarada","d":267.73},"pathfinder":{"f":"mus/pathfinder.mp3","t":"Pathfinder","by":"Alexander Nakarada","d":239.7},"roaming":{"f":"mus/roaming-one.mp3","t":"Roaming One","by":"Alexander Nakarada","d":157.81},"midsummer":{"f":"mus/midsummer-magic.mp3","t":"Midsummer Magic","by":"Alexander Nakarada","d":119.64},"achaidh":{"f":"mus/achaidh-cheide.mp3","t":"Achaidh Cheide","by":"Kevin MacLeod","d":133.04},"teller":{"f":"mus/teller-of-the-tales.mp3","t":"Teller of the Tales","by":"Kevin MacLeod","d":205.9},"skye":{"f":"mus/skye-cuillin.mp3","t":"Skye Cuillin","by":"Kevin MacLeod","d":192.08},"prague":{"f":"mus/the-streets-of-prague.mp3","t":"The Streets of Prague","by":"Alexander Nakarada","d":133.15},"smith":{"f":"mus/blacksmith.mp3","t":"Blacksmith","by":"Alexander Nakarada","d":160.42},"market":{"f":"mus/market-day.mp3","t":"Medieval: Market Day","by":"RandomMind","d":135.65},"thatched":{"f":"mus/thatched-villagers.mp3","t":"Thatched Villagers","by":"Kevin MacLeod","d":245.21},"lively":{"f":"mus/lively-tavern.mp3","t":"Lively Tavern","by":"Alexander Nakarada","d":216.56},"tales":{"f":"mus/tavern-tales.mp3","t":"Tavern Tales","by":"Alexander Nakarada","d":194.74},"onebard":{"f":"mus/one-bard-band.mp3","t":"One Bard Band","by":"Alexander Nakarada","d":180.14},"rejoice":{"f":"mus/rejoicing.mp3","t":"Medieval: Rejoicing","by":"RandomMind","d":100.18},"liuto":{"f":"mus/suonatore-di-liuto.mp3","t":"Suonatore di Liuto","by":"Kevin MacLeod","d":139.02},"tamlin":{"f":"mus/tam-lin.mp3","t":"Tam Lin","by":"Alexander Nakarada","d":257.41},"atmos":{"f":"mus/celtic-atmosphere.mp3","t":"Celtic Atmosphere","by":"Alexander Nakarada","d":246.52},"risingmoon":{"f":"mus/rising-moon.mp3","t":"Fantasy: Rising Moon","by":"RandomMind","d":220.13},"wintersong":{"f":"mus/wintersong.mp3","t":"Wintersong","by":"Alexander Nakarada","d":156.63},"staldorn":{"f":"mus/staldorn-suite.mp3","t":"Staldorn Suite","by":"Shane Ivers","d":318.67},"imagin":{"f":"mus/woods-of-imagination.mp3","t":"Woods of Imagination","by":"Alexander Nakarada","d":208.82},"witch":{"f":"mus/the-witch-trial.mp3","t":"The Witch Trial","by":"Shane Ivers","d":180.24},"paladin":{"f":"mus/the-paladins-underworld.mp3","t":"The Paladin's Underworld","by":"Shane Ivers","d":153.23},"lament":{"f":"mus/lament-for-a-warriors-soul.mp3","t":"Fantasy: Lament for a Warrior's Soul","by":"RandomMind","d":155.3}};
const RMP={'menu':['whispers','explore','adventure','awaits'],'fight':['armies','wolves','creek','behindsword','greatbattle','passage','fallheroes','mbattle'],'green':['greenwood','bonfire','bard','harvest','peaceful','festival','explore','tavern1','banquet','adventure','awaits','midsummer','achaidh','pathfinder','teller'],'fair':['mystery','darklands','woods','pagan','imagin','witch','lament','tamlin','roaming','paladin','atmos'],'stone':['peaks','bonfire','whispers','fiddle','explore','feast','pathfinder','skye','adventure','staldorn','smith'],'snow':['peaks','frost','frosty','wintersong','staldorn','skye'],'wold':['mystery','woods','darklands','imagin','lament','witch','roaming'],'dark':['mystery','darklands','pagan','paladin','lament','imagin'],'bog':['mystery','pagan','ambiance','witch','imagin','atmos'],'night':['nighttown','villageamb','ambiance','tamlin','atmos','risingmoon'],'town':['peaceful','mtown','sword','harvest','tavern1','banquet','festival','prague','smith','market','thatched','rejoice','liuto'],'innD':['minstrel','fiddle','kingsfeast','rum','tavern1','oldtower','bonfire','festival','feast','banquet','harvest','lively','tales','onebard','rejoice','liuto','prague'],'innN':['oldtower','tavern1','kingsfeast','banquet','minstrel','feast','bonfire','harvest','festival','fiddle','rum','lively','tales','onebard','liuto','rejoice']};
const RMFB=['peaceful','greenwood','whispers','nighttown','peaks','mystery','minstrel','oldtower','bard','sword','ambiance','frost','darklands','kingsfeast','tavern1','harvest','explore','villageamb','adventure','awaits','prague','lively','tamlin','imagin'];  // if a place's own tracks won't load
/* v11.22 (MVAR, ?mvar=0 for the old): a place's next track is one of the least recently heard third of its list, picked at random. When each
   track was last heard is kept on this device (lr_mh), so play starts afresh each time and a track comes round again only after most of its
   list has played; never the one just heard, even after a change of place. Shorter quiet stretches between tracks. */
const MVAR=(()=>{try{return !/[?&]mvar=0/.test(location.search)}catch(x){return true}})(),RMsel={},RMstd={};let RMH=null,RMfn='';
const RMGAP=MVAR?{menu:[3,6],innD:[3,7],innN:[4,8],town:[8,18],night:[12,25],green:[12,28],fair:[12,28],stone:[12,28],snow:[12,28],dark:[12,28],wold:[12,28],bog:[12,28]}
 :{menu:[3,6],innD:[4,8],innN:[5,10],town:[15,30],night:[20,40],green:[25,50],fair:[25,50],stone:[25,50],snow:[25,50],dark:[25,50],wold:[25,50],bog:[25,50]};
function rmHeard(){if(!RMH){try{RMH=JSON.parse(localStorage.getItem('lr_mh')||'{}')||{}}catch(x){RMH={}}}return RMH}
function rmMark(id){const H=rmHeard();H[id]=Date.now();try{localStorage.setItem('lr_mh',JSON.stringify(H))}catch(x){}}
function rmChoose(k,not){const H=rmHeard(),all=rmList(k),l=all.filter(id=>id!==not);if(!l.length)return all[0]||'';
 for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)),x=l[i];l[i]=l[j];l[j]=x}
 l.sort((a,b)=>(H[a]||0)-(H[b]||0));return l[Math.floor(Math.random()*Math.max(1,Math.ceil(l.length/3)))]}
function rmSel(k){const l=rmList(k);if(!RMsel[k]||!l.includes(RMsel[k]))RMsel[k]=rmChoose(k,RMtrk);return RMsel[k]}
let RMG=null,RMkey='',RMpend='',RMpT=0,RMcur=-1,RMav=-1,RMnext=0,RMtrk='',RMlast=0,RMpre=false,RMU=false,SIL=null,RMlf=0;const RMD=[],RMpos={},RMbad={},RMi={};
function rmInit(){if(RMG||!ac)return;RMG=ac.createGain();RMG.gain.value=0;RMG.connect(DK);
 for(let i=0;i<2;i++){const el=new Audio();el.preload='auto';const d={el,g:ac.createGain(),id:'',src:null,live:false,end:false,err:false,blk:false,hid:false};d.g.gain.value=0;
  try{d.src=ac.createMediaElementSource(el);d.src.connect(d.g);d.g.connect(RMG)}catch(x){d.src=null}
  el.addEventListener('ended',()=>{d.end=true});el.addEventListener('error',()=>{if(d.id){d.err=true;RMbad[d.id]=1}});RMD.push(d)}}
/* where the player is decides the tracks */
function rmWant(e,st){if(st==='menu')return 'menu';if(st==='fight')return 'fight';const r=e.reg||1,n=!!e.night;
 if(e.town){const inn=(e.innD===undefined?999:e.innD)<(RMkey==='innD'||RMkey==='innN'?22:15);return inn?(n?'innN':'innD'):r===5?'snow':r===4||r===8||n?'night':'town'}
 return r===2?'wold':r===4||r===8?'dark':r===5?'snow':r===6?'bog':r===7?'fair':n?'night':r===3?'stone':'green'}
function rmList(k){let l=(RMP[k]||[]).filter(id=>!RMbad[id]);if(!l.length)l=RMFB.filter(id=>!RMbad[id]);return l}
function rmPlay(d){try{const p=d.el.play();if(p&&p.catch)p.catch(x=>{if(x&&x.name==='NotAllowedError')d.blk=true})}catch(x){}}
function rmLvl(d,v,t,tc){if(d.src){d.g.gain.cancelScheduledValues(t);if(v>0)d.g.gain.setValueAtTime(0,t);d.g.gain.setTargetAtTime(v,t+(v>0?.05:0),tc)}else d.el.volume=Math.max(0,Math.min(1,v*(musOn&&on?VOL.music:0)))}
/* a deck for the next track: never the one fading out if the other is free; one already holding the track, or a paused one, first */
function rmPick(avoid,id){let best=0,bs=-1e9;RMD.forEach((d,i)=>{if(i===avoid&&RMD.length>1)return;const s=(d.el.paused?4:0)+(d.id===id?2:0)+(RMP.fight.includes(d.id)?0:1)-d.g.gain.value;if(s>bs){bs=s;best=i}});return best}
function rmMeta(T){try{if('mediaSession' in navigator&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:T.t,artist:T.by,album:'The Long Road North'})}catch(x){}}
function rmStart(k,t,tc,from){const list=rmList(k);if(!list.length){RMkey='';return}
 let id=list[(RMi[k]||0)%list.length];
 if(MVAR){id=rmSel(k);const P0=RMpos[id],rs=from===undefined&&P0&&t-P0.at<(k==='fight'?25:180)&&P0.p<RMT[id].d-12;
  if(k!=='fight'&&!rs&&RMstd[k]===id){delete RMsel[k];id=rmSel(k)}RMstd[k]=id}
 const T=RMT[id],di=rmPick(RMav,id),d=RMD[di];
 if(d.id!==id||d.err){d.id=id;d.err=false;d.el.src=T.f}
 let at=from!==undefined?from:k==='fight'?(T.s||0):0;const P=RMpos[id];if(from===undefined&&P&&t-P.at<(k==='fight'?25:180)&&P.p<T.d-12)at=Math.max(0,P.p-1);delete RMpos[id];
 try{if(Math.abs(d.el.currentTime-at)>.05)d.el.currentTime=at}catch(x){}
 d.end=false;d.blk=false;d.live=true;rmLvl(d,T.v||1,t,tc);rmPlay(d);if(MVAR)rmMark(id);RMcur=di;RMav=-1;RMtrk=id;RMlast=t;RMpre=false;rmMeta(T)}
function rmOut(i,t,tc){const d=RMD[i];if(!d)return;d.live=false;rmLvl(d,0,t,tc);const me=d.id;setTimeout(()=>{if(!d.live&&d.id===me)d.el.pause()},tc*5000+300)}
function rmSwitch(k,t){const from=RMkey,d=RMcur>=0?RMD[RMcur]:null;if(k==='fight'&&from!=='fight'&&RMlf&&t-RMlf>25){RMi.fight=(RMi.fight||0)+1;if(MVAR){RMsel.fight=RMfn&&rmList('fight').includes(RMfn)?RMfn:rmChoose('fight',RMsel.fight);RMfn=''}}if(from==='fight'&&k!=='fight')RMlf=t;
 if(d){if(from!=='menu'&&!d.end&&d.el.currentTime>3)RMpos[d.id]={p:d.el.currentTime,at:t};rmOut(RMcur,t,k==='fight'?.15:from==='fight'?.8:from==='menu'?.6:.9)}
 RMav=RMcur;RMcur=-1;RMkey=k;RMpend=k;RMnext=t+(k==='fight'?0:from==='fight'?rr(2.5,4.5):from==='menu'?rr(2.5,4):from?rr(1,2.5):.3)}
/* every music tick */
function rmTick(e,st,t){if(!RMG)rmInit();if(!RMG)return false;
 const lvl=musOn&&on&&VOL.music>=.01?.41*VOL.music:0;RMG.gain.setTargetAtTime(lvl,t,.3);
 let k=lvl?rmWant(e,st):'';if(k&&!rmList(k).length)k='';
 if(k!==RMkey){if(k!==RMpend){RMpend=k;RMpT=t}
  // a fight, the title screen and silence act at once; any other change of place must hold a moment, so a border walked along doesn't flip the music
  if(k==='fight'||k==='menu'||RMkey==='menu'||!lvl||!RMlast&&!RMkey||t-RMpT>1.5)rmSwitch(k,t)}else RMpend=k;
 if(!RMkey)return false;
 if(RMcur<0){if(t>=RMnext)rmStart(RMkey,t,RMkey==='fight'?.1:.8);return true}
 const d=RMD[RMcur];
 if(d.err){RMbad[d.id]=1;d.live=false;RMcur=-1;RMnext=t+.5;return true}  // a track that won't load: the place's next one, or another
 if(RMkey==='fight'){const el=d.el;if(d.end||el.duration&&!el.paused&&el.duration-el.currentTime<.9){const o=RMcur;RMD[o].live=false;RMav=o;RMcur=-1;
   setTimeout(()=>{if(!RMD[o].live)RMD[o].el.pause()},1500);if(MVAR){RMsel.fight=rmChoose('fight',RMD[o].id);RMfn=''}rmStart('fight',t,.05)}return true}  // the battle goes round again as its last note rings out
 if(d.end){d.end=false;d.live=false;RMcur=-1;RMi[RMkey]=(RMi[RMkey]||0)+1;if(MVAR){delete RMsel[RMkey];delete RMstd[RMkey]}const g=RMGAP[RMkey]||[30,60];RMnext=t+rr(g[0],g[1]);return true}
 // with the music settled, have the battle ready on the free deck so a fight starts on the beat
 if(!RMpre&&warOn&&RMkey!=='menu'&&t-RMlast>5){RMpre=true;const o=RMcur===0?1:0,f=RMD[o],FL=rmList('fight'),nb=MVAR?(RMlf?(RMfn=RMfn&&FL.includes(RMfn)?RMfn:rmChoose('fight',RMsel.fight)):rmSel('fight')):FL[((RMi.fight||0)+(RMlf?1:0))%FL.length];if(f&&nb&&f.el.paused&&!f.live&&f.id!==nb){f.id=nb;f.err=false;f.el.src=RMT[nb].f;try{f.el.currentTime=RMT[nb].s||0}catch(x){}}}
 return true}
/* the first touch lets the decks play (phones ask for a tap before any sound); a play the browser held back is tried again on the next */
function rmSil(){if(!SIL){const n=400,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,s)=>{for(let i=0;i<4;i++)v.setUint8(o+i,s.charCodeAt(i))};w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);SIL=URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}return SIL}
function rmUnlock(){if(!ac)return;if(ac.state==='suspended')ac.resume();if(!RMD.length)return;
 for(const d of RMD)if(d.blk&&d.live){d.blk=false;rmPlay(d)}
 if(!RMU){RMU=true;for(const d of RMD)if(!d.id&&d.el.paused&&!d.live){try{d.el.src=rmSil();const p=d.el.play();if(p&&p.then)p.then(()=>{if(!d.live&&!d.id)d.el.pause()}).catch(()=>{})}catch(x){}}}}
['pointerup','touchend','click','keydown'].forEach(ev=>{try{addEventListener(ev,rmUnlock,{capture:true,passive:true})}catch(x){}});
/* a hidden tab stops the music where it is, and it carries on when the game is back */
try{document.addEventListener('visibilitychange',()=>{if(!RMD.length)return;if(document.visibilityState==='hidden'){for(const d of RMD)if(!d.el.paused){d.hid=true;d.el.pause()}}else for(const d of RMD)if(d.hid){d.hid=false;if(d.live)rmPlay(d)}})}catch(x){}
const LVQ={l:.52,q:.73};  // the level-up and quest cues
/* the music: only the recorded tracks (the band below is never started) */
function music(e){if(!mg)return;const t=ac.currentTime;mg.gain.setTargetAtTime(0,t,.3);rmTick(e,musStyle(e),t)}
/* the title-screen music runs on its own clock until the game begins */
function menu(v){if(v){init();if(!ac)return;menuOn=true;if(!menuT)menuT=setInterval(()=>{if(menuOn&&ac)music({menu:1})},250)}else{menuOn=false;if(menuT){clearInterval(menuT);menuT=null}}}
/* render a stretch of a tune or style offline (listening previews and level checks), through the same gain and compressor as the game */
async function demo(st,secs,from){const sr=44100,oc=new OfflineAudioContext(2,sr*secs,sr),g=oc.createGain();g.gain.value=.55*.85;const cp=oc.createDynamicsCompressor();g.connect(cp);cp.connect(oc.destination);
 const T=TUNES[st];for(const k of T?MUSQ:STY[st].need)await loadInst(oc,k);
 const B=makeBand(oc,g);if(T){const X=tuneX(B,oc,T);X.pg.gain.value=T.vol||1;const p=newTune(st,.1);if(from)p.si=from;while(p.next<secs-.3){if(tuneBar(X,p)==='end')break}}
 else{const X=pieceX(B,oc),p=newPiece(X,st,.1);X.pg.gain.value=STY[st].vol||1;while(p.next<secs-1){if(playBar(X,p)==='end')p.bar=0}}
 return await oc.startRendering()}
/* a single drum-kit or instrument sample as an effect (body thuds, ringing steel) */
function smp(k,id,v,g,rate){if(!ready(k)||!on)return;const b=BUF[k][id];if(!b)return;const s=ac.createBufferSource();s.buffer=b;s.playbackRate.value=rate||1;const gn=ac.createGain();gn.gain.value=g*v;s.connect(gn);gn.connect(sfxG);s.start()}
/* the Minstrel's lute: real plucked strings with the lute voicing */
let LX=null;function luteS(k){if(!LX){LX={ac,dst:sfxG,ins:mkIns(ac,sfxG)}}const t=ac.currentTime+.01,X=LX,n=(m,at,d,v)=>nt(X,'nylon',m,t+at,d,v);
 const S_={strike:[[0,[50,57,62,65],.012,.9],[.13,[81],0,.6]],dirge:[[0,[69],0,1.2],[.16,[65],0,1.2],[.32,[62],0,1.2],[.48,[61],0,1.5],[.48,[50],0,1.6]],
  heal:[[0,[62],0,1.2],[.11,[66],0,1.2],[.22,[69],0,1.2],[.33,[74],0,1.6],[.33,[50,57],.02,1.6]],crit:[[0,[50,57,62,65,69],.008,.8],[.09,[86],0,.7],[.18,[50,57,62,65,69],.008,.9]],
  buff:[[0,[62],0,.6],[.12,[69],0,.6],[.24,[74],0,.8],[.38,[50,57,62,66,69],.018,1.4]],grand:[[0,[50,57,62,66],.02,1.2],[.3,[50,57,62,66],.02,1.2],[.55,[69],0,.6],[.65,[73],0,.6],[.75,[74],0,.6],[.85,[78],0,.7],[.95,[81],0,1.6],[.95,[50,62,69],.02,1.6]],
  war:[[0,[50,57,62],.012,.8],[.15,[67],0,.6]]}[k];if(!S_)return false;for(const[at,ms,sp,d]of S_)ms.forEach((m,i)=>n(m,at+i*sp,d,ms.length>2?.7:.85));return true}
/* ---------- combat foley: impacts built from physical models (ringing steel, mail, flesh, bone, wood), a few takes of each so no two blows sound alike ---------- */
let FB=null,CV=null;
function fbuf(len,fn){const sr=ac.sampleRate,n=Math.floor(sr*len),b=ac.createBuffer(1,n,sr),d=b.getChannelData(0);fn(d,sr,n);let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(d[i]));if(pk>0)for(let i=0;i<n;i++)d[i]/=pk;return b}
const nr=()=>Math.random()*2-1;
function modal(d,sr,n,parts,o){for(const[f,a,dec]of parts){const ph=Math.random()*6.28,w=6.2832*f/sr,k=Math.exp(-1/(dec*sr));let e=a;for(let i=0;i<n;i++){d[i]+=e*Math.sin(w*i+ph);e*=k}}
 if(o&&o.tick){let lp=0;for(let i=0;i<Math.min(n,sr*o.tick);i++){lp+=(nr()-lp)*(o.tc||.6);d[i]+=lp*(1-i/(sr*o.tick))*(o.ta||1)}}}
/* the impact sounds are built one at a time in quiet moments after the game starts (all at once they held the first blow of a
   fight for most of a second on a phone); a blow that comes before its sound is ready builds just that one */
const FBJ={};let FBQ=null,FBT=0;
function fbJobs(){if(FBQ)return;FB={clang:[],ring:[],mail:[],flesh:[],bone:[],wood:[],fall:[],shat:[],crack:[]};FBQ=[];const NV=MOBA?2:4;for(let v=0;v<NV;v++)for(const k of['flesh','mail','ring','clang','bone','wood','fall','shat','crack'])FBQ.push(k)}
function fbOne(k){const f=FBJ[k];if(f)FB[k].push(f())}
function fbIdle(){fbJobs();if(!FBQ.length){if(!CV)fbVerb();return}const k=FBQ.shift();fbOne(k);FBT=setTimeout(fbIdle,MOBA?90:40)}
function fbInit(){fbJobs();if(!CV)fbVerb()}
{
 {
  // steel on steel: inharmonic partials, pairs a few cents apart so the ring shimmers
  FBJ.clang=()=>{const f0=rr(620,980),R=MOBA?[1,2.32,3.87,5.21,6.73]:[1,2.32,3.87,5.21,6.73,8.35,10.1];return fbuf(MOBA?1:1.3,(d,sr,n)=>modal(d,sr,n,R.flatMap((r,i)=>[[f0*r,.9/(1+i*.6),.55/(1+i*.45)],[f0*r*1.004,.5/(1+i*.6),.6/(1+i*.45)]]),{tick:.008,ta:2.5,tc:.9}))};
  // a lighter ring: a blade glancing off a helm or mail
  FBJ.ring=()=>{const f1=rr(1500,2300);return fbuf(.6,(d,sr,n)=>modal(d,sr,n,[[f1,1,.18],[f1*2.71,.6,.1],[f1*1.53,.4,.14],[f1*4.1,.3,.06]],{tick:.004,ta:2,tc:.95}))};
  // mail: a burst of tiny rings settling
  FBJ.mail=()=>fbuf(.32,(d,sr,n)=>{for(let c=0;c<70;c++){const at=Math.floor(Math.pow(Math.random(),2.2)*n*.85),f=rr(3500,9000),w=6.2832*f/sr,a=rr(.2,1)*(1-at/n),L=Math.floor(sr*rr(.004,.012));for(let i=0;i<L&&at+i<n;i++)d[at+i]+=a*Math.sin(w*i)*Math.exp(-i/(L*.3))}});
  // flesh: a thump with a wet slap on top
  FBJ.flesh=()=>fbuf(.32,(d,sr,n)=>{const f=rr(70,105);let ph=0,lp=0,bp1=0,bp2=0;for(let i=0;i<n;i++){const t=i/sr,ff=f*(1+1.6*Math.exp(-t*40));ph+=6.2832*ff/sr;d[i]+=Math.sin(ph)*Math.exp(-t*16)*1.2;lp+=(nr()-lp)*.18;d[i]+=lp*Math.exp(-t*45)*1.5;
   const x=nr();bp1+=(x-bp1)*.35;bp2+=(bp1-bp2)*.35;d[i]+=(bp1-bp2)*Math.exp(-t*70)*2.2}});
  // bone: dry crackles
  FBJ.bone=()=>fbuf(.22,(d,sr,n)=>{for(let c=0;c<9;c++){const at=Math.floor(Math.pow(Math.random(),1.6)*n*.6),L=Math.floor(sr*rr(.002,.007)),f=rr(900,2400),w=6.2832*f/sr;for(let i=0;i<L&&at+i<n;i++)d[at+i]+=(nr()*.6+Math.sin(w*i))*Math.exp(-i/(L*.35))*rr(.5,1)}let lp=0;for(let i=0;i<n;i++){lp+=(nr()-lp)*.3;d[i]+=lp*Math.exp(-i/sr*60)*.6}});
  // wood: a shield's boards taking the blow
  FBJ.wood=()=>{const fw=rr(150,210);return fbuf(.35,(d,sr,n)=>modal(d,sr,n,[[fw,1,.07],[fw*2.3,.7,.045],[fw*3.9,.5,.03],[fw*6.2,.3,.02]],{tick:.012,ta:2,tc:.5}))};
  // a body hitting the ground
  FBJ.fall=()=>fbuf(.6,(d,sr,n)=>{let ph=0,lp=0;for(let i=0;i<n;i++){const t=i/sr;ph+=6.2832*(55+40*Math.exp(-t*30))/sr;d[i]+=Math.sin(ph)*Math.exp(-t*9);lp+=(nr()-lp)*.08;d[i]+=lp*Math.exp(-t*12)*2.4;const t2=t-.11;if(t2>0){d[i]+=Math.sin(ph*1.3)*Math.exp(-t2*14)*.5}}});
  // frost shattering
  FBJ.shat=()=>fbuf(.9,(d,sr,n)=>{for(let c=0;c<40;c++){const at=Math.floor(Math.pow(Math.random(),1.8)*n*.7),f=rr(2500,7000),w=6.2832*f/sr,L=Math.floor(sr*rr(.02,.12));for(let i=0;i<L&&at+i<n;i++)d[at+i]+=Math.sin(w*i)*Math.exp(-i/(L*.25))*rr(.2,.8)*(1-at/n)}let hp=0,pr=0;for(let i=0;i<n;i++){const x=nr();hp=x-pr;pr=x;d[i]+=hp*Math.exp(-i/sr*18)*.5}});
  // lightning: a crack and a rolling boom
  FBJ.crack=()=>fbuf(1.4,(d,sr,n)=>{let lp=0,lp2=0;for(let i=0;i<n;i++){const t=i/sr;d[i]+=nr()*Math.exp(-t*90)*1.5;lp+=(nr()-lp)*.02;lp2+=(lp-lp2)*.05;d[i]+=lp2*8*Math.exp(-t*2.6)*(1+.5*Math.sin(t*23))}})}}
 /* a small stone hall around the fight (shorter on a phone, where every reverb is costly) */
function fbVerb(){CV=ac.createConvolver();CV.buffer=mkVerb(ac,MOBA?.65:.9,3.2,.006);const wg=ac.createGain();wg.gain.value=.22;CV.connect(wg);wg.connect(sfxG)}
function fb(k,g,o){if(!ac||!on)return;fbInit();if(!FB[k].length){const q=FBQ.indexOf(k);if(q>=0)FBQ.splice(q,1);fbOne(k)}if(VOX>VMAX+8)return;VOX++;const L=FB[k],s=ac.createBufferSource();s.onended=vEnd;s.buffer=L[Math.floor(Math.random()*L.length)];s.playbackRate.value=(o&&o.rate||1)*rr(.94,1.06);const gn=ac.createGain(),t=ac.currentTime+(o&&o.at||0);gn.gain.value=g*rr(.85,1.1);
 let n=s;if(o&&o.lp){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;s.connect(f);n=f}n.connect(gn);out(gn,o&&o.pan!==undefined?o.pan:rr(-.12,.12));if(!(o&&o.dry)){const w=ac.createGain();w.gain.value=o&&o.wet!==undefined?o.wet:1;gn.connect(w);w.connect(CV)}s.start(t)}
/* a short cry: one rough voice through vowel formants */
function grunt(f,vow,len,g){if(!ac||!on)return;const t=ac.currentTime,o=ac.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f*1.15,t);o.frequency.exponentialRampToValueAtTime(f*.78,t+len);
 const m=ac.createGain();m.gain.value=1;o.connect(m);const sum=ac.createGain();for(const[ff,a]of VOW[vow]){const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=ff*rr(.95,1.05);bp.Q.value=ff>2000?8:5;const ga=ac.createGain();ga.gain.value=a*3;m.connect(bp);bp.connect(ga);ga.connect(sum)}
 const ns=ac.createBufferSource();ns.buffer=nbuf;const nf=ac.createBiquadFilter();nf.type='bandpass';nf.frequency.value=1400;nf.Q.value=.7;const ng=ac.createGain();ng.gain.value=.5;ns.connect(nf);nf.connect(ng);ng.connect(sum);
 const env=ac.createGain();envl(env,t,.015,len,g);sum.connect(env);out(env);o.start(t);o.stop(t+len+.05);ns.start(t,Math.random());ns.stop(t+len+.05)}
/* v10.36 - combat in recorded sound. Blades, shields, arrows, thunder, flame, ice, stone and beasts are real recordings (sfx/, credits
   in LICENSE-sfx.txt), a few takes of each, played with a little spread of pitch and level so no two blows sound alike, panned and
   softened with distance. v10.37: nothing built is ever played in a fight; the three files are fetched as the page loads and decoded
   at the first touch, so they are in before the first blow. */
const RB={"swL":[0,[[0.08,0.4081],[0.5681,0.4131],[1.0613,0.3932],[1.5344,0.3188]]],"swH":[0,[[1.9333,0.5775],[2.5907,0.5678],[3.2385,0.5741],[3.8926,0.2236]]],"swS":[0,[[4.1962,0.2236],[4.4997,0.4431],[5.0228,0.3483]]],"swK":[0,[[5.4511,0.2136],[5.7446,0.2136],[6.0382,0.3358]]],"hitF":[0,[[6.454,0.3732],[6.9072,0.2784],[7.2656,0.45],[7.7956,0.45],[8.3256,0.3691],[8.7747,0.5]]],"hitB":[0,[[9.3547,0.3433],[9.778,0.3882],[10.2462,0.45],[10.7762,0.45]]],"hitM":[0,[[11.3062,0.2333],[11.6195,0.2295],[11.9291,0.2333],[12.2424,0.3]]],"hitMH":[0,[[12.6224,0.6667],[13.3691,0.7],[14.1491,0.7]]],"clash":[0,[[14.9291,0.7],[15.709,0.6227],[16.4117,0.3283],[16.82,0.2335]]],"shd":[0,[[17.1336,0.893],[18.1066,0.55],[18.7366,0.473],[19.2896,0.482],[19.8515,0.7],[20.6315,0.467],[21.1785,0.5279]]],"mail":[0,[[21.7863,0.4181],[22.2845,0.3832],[22.7477,0.5]]],"fall":[0,[[23.3277,1.3],[24.7077,0.3515]]],"wood":[0,[[25.1391,0.2186],[25.4377,0.2834],[25.8011,0.1388],[26.0199,0.2335]]],"thunk":[0,[[26.3334,0.45],[26.8634,0.4381],[27.3815,0.45]]],"bow":[0,[[27.9115,0.2026],[28.194,0.35],[28.624,0.2186],[28.9226,0.2784],[29.281,0.2535]]],"arrHit":[0,[[29.6145,0.1407],[29.8353,0.2894],[30.2046,0.4]]],"bowD":[0,[[30.6846,0.9333],[31.698,1.0]]],"volley":[0,[[32.778,1.65],[34.508,1.65]]],"zap":[1,[[0.08,0.224],[0.384,0.1521],[0.6161,0.5],[1.1961,0.5],[1.7761,0.4032]]],"zapHit":[1,[[2.2592,0.7932],[3.1324,0.8332],[4.0456,0.7733]]],"zapCast":[1,[[4.8989,0.75],[5.7289,0.75],[6.5589,0.75]]],"zapB":[1,[[7.3889,1.4333]]],"thunder":[1,[[8.9022,3.4],[12.3822,3.4],[15.8622,3.6],[19.5422,3.4]]],"arc":[1,[[23.0222,1.2]]],"fireCast":[1,[[24.3022,0.9918],[25.374,0.8685],[26.3225,1.0]]],"fireHit":[1,[[27.4025,0.7982],[28.2807,0.7284],[29.0891,1.0],[30.1691,1.0],[31.2491,1.0]]],"fireB":[1,[[32.3291,1.2]]],"burn":[1,[[33.6091,0.85],[34.5391,1.0]]],"breath":[1,[[35.6191,1.3],[36.9991,1.2]]],"iceCast":[1,[[38.2791,0.9],[39.2591,0.9],[40.2391,0.9]]],"iceHit":[1,[[41.2191,1.0],[42.2991,1.0],[43.3791,1.0],[44.4591,0.5279],[45.067,0.4829]]],"iceB":[1,[[45.63,1.2]]],"frost":[1,[[46.91,1.3667]]],"rock":[1,[[48.3566,0.5894],[49.026,1.0],[50.106,0.483],[50.669,0.7124]]],"quake":[1,[[51.4614,1.8]]],"gust":[1,[[53.3414,1.6]]],"light":[1,[[55.0214,1.7],[56.8014,1.1265]]],"heal":[1,[[58.0079,2.2],[60.2879,2.2]]],"ward":[1,[[62.5679,1.8]]],"dark":[1,[[64.4479,1.4333],[65.9613,0.5329]]],"poison":[1,[[66.5741,1.1]]],"smoke":[1,[[67.7541,1.2]]],"horn":[1,[[69.0341,2.4]]],"wolfG":[2,[[0.08,1.7]]],"wolfA":[2,[[1.86,1.2],[3.14,0.6376],[3.8576,0.4281],[4.3657,0.3084]]],"wolfH":[2,[[4.7541,0.5329]]],"wolfD":[2,[[5.3669,0.3882],[5.8351,0.3383]]],"boar":[2,[[6.2534,1.0178],[7.3512,0.339]]],"bear":[2,[[7.7702,2.0],[9.8502,1.6],[11.5302,0.7124]]],"spider":[2,[[12.3226,0.2335],[12.6362,0.458],[13.1742,0.3433],[13.5975,0.3632]]],"spiderA":[2,[[14.0407,0.3642],[14.4849,0.3243],[14.8893,0.453]]],"gob":[2,[[15.4223,1.0],[16.5023,0.9],[17.4823,0.7806]]],"gobD":[2,[[18.3429,0.8521],[19.275,0.8621]]],"orc":[2,[[20.2171,0.6925],[20.9896,0.922],[21.9916,0.8571],[22.9287,0.4081],[23.4168,0.5029]]],"troll":[2,[[23.9997,0.5552],[24.6349,0.4231],[25.138,0.3533],[25.5713,0.6177],[26.269,0.5428]]],"man":[2,[[26.8918,0.5129],[27.4847,0.5877],[28.1524,0.5229],[28.7553,0.5827]]],"wight":[2,[[29.4181,0.4032],[29.9012,0.5678],[30.549,0.5179],[31.1469,1.2],[32.4269,0.8559]]],"crow":[2,[[33.3628,0.3383]]]},RBG=["sfx/rec0.mp3", "sfx/rec1.mp3", "sfx/rec2.mp3"];/* bank: [file, [[start, length] per take]]; the takes live in three long files (blows, spells, beasts) */
const RBF={},RGQ=[],RBL={},RBT={},RBN={},CRYT={};
const RBA=RBG.map(u=>{try{return fetch(u).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)}catch(e){return Promise.resolve(null)}});let rbOn=false,DK=null,elT=-9,thT=-9,lastBurn=-9,lastHiss=-9,RBC=0;const RBH=[];
const LIS={x:0,z:0,a:0};
/* a take is played from its file 30 ms early and 30 ms long, inside the silence around it, so a decoder that shifts the audio a little cuts nothing */
function rgLoad(g){if(RGQ[g]||!ac)return RGQ[g];return RGQ[g]=RBA[g].then(ab=>ab&&new Promise(res=>{try{ac.decodeAudioData(ab,b=>{for(const k in RB)if(RB[k][0]===g)RBF[k]=RB[k][1].map(c=>({b,o:Math.max(0,c[0]-.03),d:c[1]+.06}));res()},()=>res())}catch(e){res()}})).catch(()=>null)}
/* all three at once (decoding runs off the page's thread); the harp and the lute for the level-up and the Minstrel's notes too */
function rbStart(){if(rbOn||!ac)return;rbOn=true;for(let g=0;g<RBG.length;g++)rgLoad(g);lpLoad()}
/* where a sound is, seen from the hero with the camera behind: pan by the camera's right hand, distance for level and muffling */
function at3(x,z){if(x===undefined||x===null)return null;const dx=x-LIS.x,dz=z-LIS.z,d=Math.hypot(dx,dz);return{p:d<.05?0:Math.max(-.8,Math.min(.8,(dx*Math.cos(LIS.a)-dz*Math.sin(LIS.a))/d*Math.min(1,d/4))),d}}
function rs(k,g,o){if(!ac||!on)return false;const L=RBF[k];if(!L||!L.length){if(rbOn&&RB[k])rgLoad(RB[k][0]);return false}
 o=o||{};if(VOX>VMAX+6)return true;const t=ac.currentTime+(o.at||0);
 /* the same bank twice within 40 ms (an area blow landing on a pack) is softened; a third is dropped */
 if(t-(RBT[k]||-9)<.04){RBN[k]=(RBN[k]||0)+1;if(RBN[k]>2)return true;g*=.55}else RBN[k]=0;RBT[k]=t;
 let i=Math.floor(Math.random()*L.length);if(L.length>1&&i===RBL[k])i=(i+1+Math.floor(Math.random()*(L.length-1)))%L.length;RBL[k]=i;
 const P=o.pos;let lp=o.lp||0;if(P){g*=1/(1+Math.max(0,P.d-5)/11);if(P.d>9)lp=Math.min(lp||20000,Math.max(1400,16000-P.d*380))}
 if(g<.01)return true;VOX++;const c=L[i],s=ac.createBufferSource();s.onended=vEnd;s.buffer=c.b;const vr=o.vr===undefined?.05:o.vr;s.playbackRate.value=(o.rate||1)*rr(1-vr,1+vr);
 const gn=ac.createGain();gn.gain.value=g*rr(.88,1.05);let n=s;if(lp){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;s.connect(f);n=f}
 n.connect(gn);out(gn,P?P.p:(o.pan!==undefined?o.pan:rr(-.08,.08)));
 const wet=o.wet===undefined?(P&&P.d>12?.9:.45):o.wet;if(wet>0){if(!CV)fbVerb();const w=ac.createGain();w.gain.value=wet;gn.connect(w);w.connect(CV)}
 s.start(t,c.o,c.d);RBC++;RBH.push(k);if(RBH.length>60)RBH.shift();if(o.dur){gn.gain.setValueAtTime(gn.gain.value,t+o.dur*.7);gn.gain.linearRampToValueAtTime(.0001,t+o.dur);s.stop(t+o.dur+.03)}return true}
/* the weight under a heavy blow: a recorded body-fall, pitched down and muffled */
const thump=(g,at,P)=>rs('fall',g*1.3,{rate:.68,lp:650,dur:.45,at:at||0,vr:.04,wet:.2,pos:P});
/* the music and the country sounds dip for a moment under a big blow */
function duck(db,len){if(!DK||!ac)return;const t=ac.currentTime;DK.gain.cancelScheduledValues(t);DK.gain.setTargetAtTime(Math.pow(10,-db/20),t,.02);DK.gain.setTargetAtTime(1,t+(len||.4),.3)}
function luteP(g){return rs('luN',LUQ*.9*g,{wet:.3,vr:0})}
/* a recipe is a list of layers: [bank, level, {at, rate, dur, lp}]; '~th' a low thump, '~duck' a dip of the rest */
const RC={none:[],
 slash:[['swL',.5]],heavy:[['swH',.6],['~th',.22,{at:.1}]],stab:[['swK',.5]],thrust:[['swL',.42,{rate:1.2}]],staff:[['swS',.55]],
 sweep:[['swH',.52],['swL',.38,{at:.08,rate:.92}]],whirl:[['swH',.5],['swL',.42,{at:.12}],['swH',.38,{at:.25,rate:1.08}]],
 bash:[['shd',.85],['hitB',.55],['~th',.4],['~duck',4,{len:.25}]],smash:[['shd',.85],['quake',.45],['hitB',.4,{at:.02}],['~th',.55],['~duck',5,{len:.4}]],
 wall:[['shd',.55,{rate:.9}],['mail',.3,{at:.05}]],clashRing:[['clash',.6],['hitM',.4,{at:.04,rate:1.1}]],
 bow:[['bow',.6]],bow2:[['bow',.55],['bow',.45,{at:.09,rate:1.04}]],bowbig:[['bow',.7,{rate:.9}],['swL',.25,{at:.02,rate:1.3}]],
 volley:[['bow',.55],['volley',.45,{at:.1}]],firebow:[['bow',.55],['fireCast',.28,{at:.02,rate:1.25,dur:.6}]],firevolley:[['bow',.55],['volley',.4,{at:.1}],['fireCast',.3,{at:.05,rate:1.2,dur:.8}]],
 knife:[['swK',.5,{rate:1.12}]],knives:[['swK',.45],['swK',.4,{at:.07,rate:1.1}],['swK',.36,{at:.14,rate:.94}]],
 jav:[['swH',.5,{rate:1.15}]],javs:[['swH',.5,{rate:1.1}],['swH',.42,{at:.11,rate:1.22}]],hatchet:[['swH',.48,{rate:1.28}]],
 net:[['gust',.3,{rate:1.6,dur:.5}],['swS',.38,{rate:.8}]],trap:[['hitM',.32,{rate:.72}],['wood',.35,{at:.05}]],decoy:[['wood',.4],['wood',.3,{at:.13,rate:.9}]],
 zap:[['zap',.7]],bolt:[['zapCast',.55],['zap',.3,{at:.02}]],sky:[['zapCast',.5],['arc',.3,{at:.05}]],
 skyNova:[['zapCast',.45],['thunder',.85],['arc',.3,{at:.03}],['~duck',6,{len:.6}]],fire:[['fireCast',.6]],flame:[['breath',.75],['fireCast',.3,{rate:.9}]],blaze:[['fireHit',.7],['burn',.45,{at:.12}],['~th',.25]],
 ice:[['iceCast',.55]],winter:[['frost',.6],['gust',.5],['iceHit',.55,{at:.22}],['~duck',4,{len:.5}]],
 earth:[['rock',.6],['~th',.25]],quake:[['quake',.8],['rock',.6,{at:.03}],['~th',.5],['~duck',5,{len:.5}]],gust:[['gust',.7]],gustlite:[['gust',.4,{rate:1.4,dur:.6}]],
 light:[['light',.6]],sun:[['light',.5],['fireCast',.22,{rate:1.5,dur:.5}]],dark:[['dark',.55]],poison:[['poison',.5,{dur:.9}]],
 heal:[['heal',.5]],ward:[['ward',.55]],power:[['ward',.38,{rate:1.15,dur:1}]],
 cry:[['clash',.5],['clash',.45,{at:.17,rate:.92}],['~th',.35,{at:.17}]],horn:[['horn',.55]],
 summonWolf:[['wolfG',.55]],summonBear:[['bear',.6]],summonCat:[['wolfG',.5,{rate:.8}]],wild:[['wolfH',.6,{rate:.92}],['bear',.4,{at:.35}]],
 smoke:[['smoke',.6]],hide:[['swK',.22,{rate:.7}]],trick:[['swK',.3,{rate:.82}]],camp:[['burn',.5]],
 stone:[['rock',.5],['~th',.2]],stoneheal:[['rock',.45],['heal',.35,{at:.1}]],stonefire:[['rock',.45],['fireCast',.4,{at:.05}]],stonezap:[['rock',.45],['zap',.45,{at:.05}]],
 auto_fire:[['fireCast',.45,{dur:.8}]],auto_bolt:[['zap',.6],['zapCast',.25,{dur:.35}]],auto_bow:[['bow',.6]],auto_knife:[['swK',.45,{rate:1.12}]],auto_jav:[['swH',.45,{rate:1.15}]],auto_note:[],
 foe_heal:[['heal',.35]],
 /* the gathering sound when a skill is channelled */
 c_bow:[['bowD',.5]],c_fire:[['fireB',.45]],c_zap:[['zapB',.42]],c_ice:[['iceB',.45]],c_earth:[['quake',.3,{dur:1}]],c_holy:[['ward',.32,{dur:1.2}]],c_dark:[['dark',.35]],
 /* where a shot or a spell lands */
 i_arrow:[['arrHit',.85]],i_farrow:[['arrHit',.5],['fireHit',.35,{rate:1.15,dur:.7}]],i_parrow:[['arrHit',.5],['poison',.22,{dur:.5}]],
 i_knife:[['thunk',.7,{rate:1.15}]],i_hatchet:[['thunk',.55],['hitB',.4]],i_jav:[['thunk',.55,{rate:.9}],['hitF',.45]],
 i_fire:[['fireHit',.65]],i_bolt:[['zapHit',.5],['zap',.4]],i_boltBig:[['thunder',.85],['zapHit',.45],['~duck',6,{len:.6}]],i_frost:[['iceHit',.6]],
 i_rock:[['rock',.6]],i_earth:[['rock',.6],['quake',.45],['~th',.3]],i_rockzap:[['rock',.7],['zap',.55]],i_gourd:[['poison',.5,{dur:.8}],['wood',.3]],
 i_dark:[['dark',.4,{dur:.7}],['hitB',.25]],i_light:[['light',.45,{rate:1.2,dur:1}],['hitB',.25]],i_net:[['wood',.45]],i_smoke:[['smoke',.5]],
 i_autofire:[['fireHit',.7]],i_autobolt:[['zapHit',.62],['zap',.5]]};
const CHAN={bow:'c_bow',bow2:'c_bow',bowbig:'c_bow',volley:'c_bow',firebow:'c_bow',firevolley:'c_bow',fire:'c_fire',flame:'c_fire',blaze:'c_fire',stonefire:'c_fire',
 zap:'c_zap',bolt:'c_zap',sky:'c_zap',stonezap:'c_zap',ice:'c_ice',winter:'c_ice',earth:'c_earth',quake:'c_earth',stone:'c_earth',
 heal:'c_holy',ward:'c_holy',power:'c_holy',light:'c_holy',sun:'c_holy',stoneheal:'c_holy',dark:'c_dark',horn:'c_holy'};
const MELEE=new Set(['slash','heavy','stab','thrust','staff','sweep','whirl','bash','smash','clashRing','wall']);
/* what each skill sounds like when it is used, and where it lands: 'cast|impact' (generated from the skill list) */
const SKR=Object.assign({merc:'horn',ls_rally:'none|none',ls_cover:'cry',ls_order:'none|none',ch_swift:'slash',ch_brace:'slash',ch_broad:'sweep',ch_horn:'horn',ch_trade:'slash',ch_ring:'whirl',ch_fear:'cry',ch_fever:'cry',ch_grim:'power',ch_rage:'heavy',ch_pommel:'bash',ch_noq:'heavy',ch_onsl:'heavy',cb_twin:'slash',cb_lacer:'slash',cb_open:'stab',cb_flurry:'slash',cb_cripple:'slash',cb_frenzy:'cry',cb_whirl:'whirl',cb_drain:'heavy',cb_harvest:'slash',cs_arc:'sweep',cs_sunder:'heavy',cs_cyclone:'whirl',cs_keen:'power',cs_quake:'quake',cs_reap:'sweep',cs_crush:'smash',cs_trance:'power',cs_storm:'whirl',ancient:'dark|i_rock',anthem:'none|none',archer:'horn',ballad:'none|none',barbed:'bow',barrage:'volley',bash:'bash',bcry:'cry',bear:'summonBear',berserk:'cry',bg_addle:'stab',bg_disable:'trick',bg_dust:'gustlite',bg_exploit:'stab',bg_flash:'whirl',bg_gamble:'trick',bg_glee:'trick',bg_hide:'hide',bg_retort:'stab',bg_snag:'knife|i_knife',bg_stab:'stab',bg_surprise:'stab',bg_twist:'whirl',bladestorm:'none',bladewhirl:'whirl',bleedcut:'slash',boar:'summonCat',breath:'power',callwild:'wild',caltrops:'trap',camp:'camp',chord:'none|none',chorus:'none|none',cleave:'sweep',coda:'none|none',courage:'horn',cp_gallant:'sweep',cp_hearten:'heal',cp_last:'ward',cp_muster:'horn',cp_oath:'horn',cp_press:'heavy',cp_rend:'slash',cp_rout:'cry',cp_steady:'slash',cp_threat:'cry',cp_westblade:'heavy',crescendo:'none|none',cry:'none|none',decoy:'decoy',devast:'heavy',dirge:'none|none',discord:'none|none',eagle:'power',embers:'blaze',envenom:'poison',execute:'heavy',fan:'knives',feral:'wild',fire:'fire|i_fire',firearrow:'firebow',firerain:'firevolley',flash:'light',flight:'gust',flurry:'none',frost:'ice|i_frost',fury:'cry',garrotte:'stab',gd_brutal:'heavy',gd_fray:'slash',gd_heartw:'power',gd_hurl:'hatchet|i_hatchet',gd_jugger:'cry',gd_litany:'cry',gd_retal:'slash',gd_stamp:'quake',gd_sting:'slash',gd_swipe:'bash',gd_ward:'slash',gd_whirl:'whirl',heal:'none|none',heartsk:'bowbig',herald:'horn',herbs:'heal',hunt:'power',hymn:'none|none',impale:'thrust',jab:'thrust',javelin:'jav',javstorm:'javs',kindle:'power',kingsban:'horn',lm_bolt:'bolt|i_boltBig',lm_dawn:'light',lm_earth:'earth|i_earth',lm_gourd:'poison|i_gourd',lm_gust:'gust',lm_know:'power',lm_shatter:'ice|i_frost',lm_signc:'dark|i_dark',lm_signw:'dark|i_dark',lm_strike:'staff',lm_sweep:'sweep',lm_water:'heal',lowcut:'slash',mark:'cry',mend:'heal',merciful:'bow',ms_bolster:'none|none',ms_comp:'none|none',ms_counter:'slash',ms_dis:'none|none',ms_distract:'none|none',ms_echo:'none|none',ms_edge:'slash',ms_free:'none|none',ms_heroic:'none|none',ms_knock:'bash',ms_raise:'none|none',ms_ring:'clashRing',ms_shsong:'none|none',ms_soothe:'none|none',ms_stanza:'heavy',ms_star:'none|none',ms_tale:'none|none',ms_west:'sweep',overpower:'heavy',pierce:'none|none',piercej:'jav',pinjav:'jav',poison:'bow',poisonbl:'stab',rally:'horn',rallycry:'horn',refrain:'none|none',respite:'heal',rf_brand:'fire|i_fire',rf_ember:'fire|i_fire',rf_forge:'flame',rf_fstone:'stonefire',rf_hearth:'heal',rf_kindle:'fire|i_fire',rf_pyre:'fire|i_fire',rf_smoulder:'blaze',rf_wild:'fire|i_fire',rg_blind:'slash',rg_blood:'bow|i_arrow',rg_distract:'bow|i_arrow',rg_earth:'heal',rg_intent:'power',rg_linger:'bow|i_arrow',rg_long:'bow|i_arrow',rg_north:'bow|i_arrow',rg_pen:'bow|i_arrow',rg_quick:'bow|i_arrow',rg_thorns:'volley|i_arrow',rg_upshot:'bow|i_arrow',riddle:'trick',rk_bind:'dark|i_dark',rk_bright:'heal',rk_draw:'power',rk_hstone:'stoneheal',rk_mend:'heal',rk_quake:'quake',rk_quicken:'power',rk_ruin:'dark|i_dark',rk_shatter:'earth|i_earth',rk_shock:'earth|i_rockzap',rk_ward:'ward',rk_words:'heal',rs_calm:'heal',rs_fork:'bolt|i_boltBig',rs_over:'power',rs_skyfall:'sky|i_boltBig',rs_spark:'zap|i_bolt',rs_sstone:'stonezap',rs_static:'zap|i_bolt',rs_thunder:'bolt|i_boltBig',rs_wrath:'sky|i_boltBig',savage:'wild',sbash:'bash',shadowstrike:'stab',shout:'cry',smash:'smash',smoke:'smoke',snare:'trap',sneak:'stab',split:'bow2',standard:'horn',storm:'sky|i_boltBig',sunlance:'sun|i_light',sweep:'sweep',sweepw:'sweep',swift:'bow',swind:'power',taunt:'cry',telling:'slash',throwk:'knife',thrust:'thrust',titan:'cry',towerw:'wall',trap:'trap',twin:'none',unbreak:'wall',unyield:'cry',valiant:'slash',volley:'javs',wall:'wall',ward:'none|none',wd_boar:'heavy',wd_brink:'thrust',wd_dance:'whirl',wd_deflect:'wall',wd_desol:'whirl',wd_exult:'sweep',wd_persev:'cry',wd_resolve:'cry',wd_toss:'jav|i_jav',wd_unerring:'thrust',wd_virtue:'thrust',wd_wallst:'wall',whirl:'whirl',wildnet:'net',winter:'winter',wolf:'summonWolf',wound:'slash',wrath:'skyNova',gd_bow:'bow|i_arrow',ch_bow:'bow|i_arrow',cp_jav:'jav|i_jav',lm_swcut:'slash',lm_storm:'sky|i_boltBig',lm_thrust:'thrust|i_boltBig',lm_starc:'sweep'},{auto_fire:'auto_fire|i_autofire',auto_bolt:'auto_bolt|i_autobolt',auto_bow:'auto_bow|i_arrow',auto_knife:'auto_knife|i_knife',auto_jav:'auto_jav|i_jav',auto_note:'auto_note',foe_heal:'foe_heal'});
const LANDK={arrow:'i_arrow',parrow:'i_parrow',farrow:'i_farrow',knife:'i_knife',hatchet:'i_hatchet',jav:'i_jav',fire:'i_fire',bolt:'i_bolt',frost:'i_frost',rune:'i_rock',net:'i_net',smoke:'i_smoke'};
function lay(L,P){let any=false;for(const l of L){const k=l[0],g=l[1],o=Object.assign({},l[2]||{});if(P)o.pos=P;
  if(k==='~th'){if(!P||P.d<14)thump(g,o.at,P);continue}
  if(k==='~duck'){if(!P||P.d<16)duck(g,o.len);continue}
  if(k==='thunder'){const t=now();if(t-thT<.35)continue;if(rs(k,g,o)){thT=t;any=true}continue}
  if(rs(k,g,o))any=true}return any}
/* weapon families from what the hero carries */
function wcls(){const w=typeof S!=='undefined'&&S&&S.wpn||'';return w==='staff'?'staff':w==='mace'?'blunt':w==='dagger'||w==='knife'?'dagger':/gaxe|great|halberd/.test(w)?'heavy':w==='spear'?'spear':'blade'}
/* the cries of each kind of foe: attack, alert, death, hurt; rate is a pitch shift (a warg is a deeper wolf) */
const CRY={wolf:{atk:'wolfA',al:'wolfH',die:'wolfD',hurt:'wolfD',r:1},warg:{atk:'wolfA',al:'wolfH',die:'wolfD',hurt:'wolfD',r:.84},beast:{atk:'wolfG',al:'wolfG',die:'wolfD',hurt:'wolfD',r:.9},
 boar:{atk:'boar',al:'boar',die:'boar',hurt:'boar',r:1,dr:1.22},bear:{atk:'bear',al:'bear',die:'bear',hurt:'bear',r:1,dr:.88},spider:{atk:'spiderA',al:'spider',die:'spider',hurt:'spider',r:1,dr:.82},
 goblin:{atk:'gob',al:'gob',die:'gobD',hurt:'gob',r:1.05},orc:{atk:'orc',al:'orc',die:'orc',hurt:'orc',r:1,dr:.88},troll:{atk:'troll',al:'troll',die:'troll',hurt:'troll',r:.92,dr:.74},
 man:{atk:'man',al:'man',die:'man',hurt:'man',r:1},wight:{atk:'wight',al:'wight',die:'wight',hurt:'wight',r:.9,dr:.8},bird:{atk:'crow',al:'crow',die:'crow',hurt:'crow',r:1.1}};
const BEAST=new Set(['wolf','warg','beast','boar','bear','spider']);
function cry(k,w,P,g){const c=CRY[k]||CRY.man,t=now();if(t-(CRYT[k+w]||-9)<(w==='atk'?.45:.8))return true;const ok=rs(c[w],(g||.55)*(w==='die'?1.1:1),{pos:P,rate:w==='die'&&c.dr?c.dr:c.r,vr:.07});if(ok)CRYT[k+w]=t;return ok}
/* v10.38 - the rest of the world in recorded sound too: footsteps by ground (grass, dirt, gravel, stone, snow, water), the menu tap and
   coins (sfx/rec3.mp3); birdsong, owls, frogs and crows (sfx/rec4.mp3); and seamless beds of wind, rain, crickets and a daytime songbird
   chorus (sfx/rec5.mp3). The beds' file starts with a one-sample click 50 ms in; where the decoder places it tells the loop points. */
Object.assign(RB,{"stG":[3,[[0.08,0.2844],[0.4444,0.1696],[0.694,0.2385],[1.0126,0.2285],[1.3211,0.4],[1.8011,0.2435]]],"stD":[3,[[2.1246,0.3792],[2.5838,0.2195],[2.8834,0.4],[3.3634,0.4],[3.8434,0.4],[4.3234,0.4]]],"stR":[3,[[4.8034,0.3632],[5.2466,0.3134],[5.64,0.3333],[6.0533,0.3333]]],"stS":[3,[[6.4666,0.1338],[6.6803,0.1986],[6.959,0.1138],[7.1528,0.2984],[7.5312,0.2685],[7.8796,0.2585]]],"stN":[3,[[8.2181,0.2784],[8.5765,0.3393],[8.9958,0.3134],[9.3891,0.1248],[9.5939,0.2545],[9.9283,0.2595]]],"stW":[3,[[10.2678,0.5],[10.8478,0.2654],[11.1932,0.2654],[11.5386,0.2904],[11.909,0.5]]],"ui":[3,[[12.489,0.1188],[12.6878,0.25],[13.0178,0.1537]]],"coin":[3,[[13.2515,0.2934],[13.6249,0.3583],[14.0632,0.45]]],"bird":[4,[[0.08,1.01],[1.17,1.05],[2.3,1.27],[3.65,1.08],[4.81,1.03],[5.92,2.55],[8.55,1.39],[10.02,2.6251]]],"owl":[4,[[12.7251,1.25],[14.0551,1.45],[15.5851,4.2]]],"frog":[4,[[19.865,1.35],[21.295,1.5],[22.875,1.65]]],"crowA":[4,[[24.605,0.3682],[25.0533,0.4081],[25.5414,0.4131],[26.0345,0.95],[27.0645,0.8391]]]});for(const u of ["sfx/rec3.mp3", "sfx/rec4.mp3"]){RBG.push(u);RBA.push((()=>{try{return fetch(u).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)}catch(e){return Promise.resolve(null)}})())}
const LP={"windL":[0.15002,12.0],"windH":[12.25002,12.0],"rainL":[24.35002,10.0],"rainH":[34.45002,10.0],"crick":[44.55002,10.0],"songs":[54.65002,12.0]},BED={};let LPB=null,LPS=0,nBird=0,nOwl=0,nFrog=0,nCrow=0;
const LPA=(()=>{try{return fetch('sfx/rec5.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)}catch(e){return Promise.resolve(null)}})();
function lpLoad(){if(LPB||!ac)return;LPA.then(ab=>{if(!ab||LPB)return;try{ac.decodeAudioData(ab,b=>{const d=b.getChannelData(0),n=Math.min(d.length,Math.floor(b.sampleRate*.3));let mi=0,mv=0;for(let i=0;i<n;i++){const v=Math.abs(d[i]);if(v>mv){mv=v;mi=i}}
  LPS=Math.max(-.04,Math.min(.1,mi/b.sampleRate-.05));LPB=b;bedsOn()},()=>{})}catch(e){}})}
/* each bed loops for good from a random point, silent until the weather and the hour raise it */
function bedsOn(){if(!LPB||!ac)return;for(const k in LP){if(BED[k])continue;const a=LP[k][0]+LPS,L=LP[k][1],g=ac.createGain();g.gain.value=0;g.connect(k.slice(0,4)==='wind'?windF:ambG);
 const s=ac.createBufferSource();s.buffer=LPB;s.loop=true;s.loopStart=a;s.loopEnd=a+L;s.connect(g);s.start(ac.currentTime+.05,a+Math.random()*L*.9);BED[k]={g,s}}}
function bed(k,v,tc){const b=BED[k];if(b)b.g.gain.setTargetAtTime(v,ac.currentTime,tc||1)}
/* v10.39: the level-up, the quest chime and the music-volume preview, cut from the recorded tracks */
{const gi=RBG.length,u="sfx/rec6.mp3";RBG.push(u);RBA.push((()=>{try{return fetch(u).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)}catch(e){return Promise.resolve(null)}})());const S_={"lvlup":[0.1,4.4],"qst":[4.6,3.0],"mpv":[7.7,4.0]};for(const k in S_)RB[k]=[gi,[S_[k]]]}
/* v10.40: the Minstrel's lute, recorded: a lute's single notes and arpeggios, a mandolin's strums, a lute-and-flute run */
{const gi=RBG.length,u="sfx/rec7.mp3";RBG.push(u);RBA.push((()=>{try{return fetch(u).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)}catch(e){return Promise.resolve(null)}})());const S_={"luN":[[0.1,0.285],[0.485,0.285],[0.87,0.285],[1.255,0.285],[1.64,0.285],[2.0251,0.285]],"luWar":[[2.4101,1.4013]],"luStrike":[[3.9114,0.4513]],"luHeal":[[4.4627,1.5192]],"luDirge":[[6.0819,1.5098]],"luCrit":[[7.6918,1.3813]],"luBuff":[[9.1731,1.5149]],"luGrand":[[10.788,2.9]]};for(const k in S_)RB[k]=[gi,S_[k]]}
const LUK={strike:'luStrike',dirge:'luDirge',heal:'luHeal',crit:'luCrit',buff:'luBuff',grand:'luGrand',war:'luWar'},LUQ=1.16;
/* movement and combat */
const now=()=>ac?ac.currentTime:0;
const API={
 init,update,demo,menu,_mute(f){MUTE=f},ready,mstate:()=>M.state,tune:()=>M.piece&&M.piece.T?M.piece.T.n:'',tunes:()=>Object.keys(TUNES),_tap(){return ac&&{ac,master}},
 war:()=>warOn,setWar(v){warOn=!!v;try{localStorage.setItem('lr_war',warOn?'1':'0')}catch(e){}return warOn},
 music:()=>musOn,toggleMusic(){musOn=!musOn;try{localStorage.setItem('lr_mus',musOn?'1':'0')}catch(e){}return musOn},
 on:()=>on,toggle(){on=!on;try{localStorage.setItem('lr_snd',on?'1':'0')}catch(e){}applyVol();return on},
 own:()=>ac?{ctx:ac,out:sfxG,on}:null, wear(k){if(!ac||!on)return null;if(k==='metal')rs('mail',.2,{wet:0,vr:.05});return{ctx:ac,out:sfxG}}, vol:()=>Object.assign({},VOL),
 setVol(k,v){VOL[k]=Math.max(0,Math.min(1,v));if(k==='master'&&v>0&&!on){on=true;try{localStorage.setItem('lr_snd','1')}catch(e){}}if(k==='music'&&v>0&&!musOn){musOn=true;try{localStorage.setItem('lr_mus','1')}catch(e){}}try{localStorage.setItem('lr_vol',JSON.stringify(VOL))}catch(e){}applyVol()},
 sample(k){init();if(!ac||!on)return;if(k==='amb'){BUS=ambG;bird();BUS=null}else if(k==='music'){const g=ac.createGain();g.gain.value=.41*VOL.music;g.connect(DK);BUS=g;rs('mpv',1,{wet:0,vr:0,pan:0});BUS=null}else rs('clash',.5,{wet:.3})},
 step(soft,wet,kind){if(!ac||!on||now()-lastStep<.12)return;lastStep=now();const e=lastE||{},rg=e.reg|0,k=wet?'stW':rg===5||e.w==='snow'?'stN':kind===2?(e.town?'stS':'stR'):kind?'stD':({1:'stG',2:'stD',3:'stR',4:'stD',6:'stW',7:'stG',8:'stD'})[rg]||'stG';
  rs(k,k==='stW'&&!wet?.06:wet?.08:soft?.07:.09,{wet:.12,vr:.06,pan:rr(-.05,.05)})},
 
 
 
 
 
 
 
 
 
 hush:0,
 cur:null,
 swing(s,basic){if(!ac||!on)return;if(basic)API.cur=null;const w=wcls(),hv=s===2;let ok;
  if(w==='staff')ok=rs('swS',hv?.55:.45,{rate:hv?.9:1});else if(w==='dagger')ok=rs(hv?'swL':'swK',.42);else if(w==='heavy')ok=rs('swH',hv?.6:.52,{rate:hv?.92:1});else ok=rs(hv?'swH':'swL',hv?.52:.42,{rate:w==='spear'&&!hv?1.15:1});
  },
 hit(big,k,x,z){if(!ac||!on||now()-lastHit<.03)return;const P=at3(x,z),t=now();
  if(t-elT<.12){lastHit=t;rs('hitB',big?.3:.18,{pos:P,rate:.9});return}
  const rec=API.cur&&SKR[API.cur]?SKR[API.cur].split('|')[0]:null;
  if(rec&&rec!=='none'&&!MELEE.has(rec)){lastHit=t;rs('hitB',big?.35:.22,{pos:P});return}
  lastHit=t;const w=rec==='bash'||rec==='smash'||rec==='wall'?'shield':wcls(),g=big?1:.78,arm=k==='man'||k==='orc'||k==='goblin',rate=k==='troll'?.82:k==='spider'||k==='goblin'?1.12:1;let ok;
  if(w==='shield')ok=rs('hitB',.8*g,{pos:P,rate});
  else if(w==='staff'||w==='blunt'){ok=rs('hitB',.85*g,{pos:P,rate});if(arm&&Math.random()<.5)rs('hitM',.32*g,{pos:P,at:.004,rate:.85})}
  else if(k==='wight'){ok=rs('wood',.8*g,{pos:P,rate:1.35});rs('hitM',.26*g,{pos:P,at:.005,rate:1.2})}
  else if(arm&&Math.random()<.55){ok=rs(big?'hitMH':'hitM',.68*g,{pos:P});rs('hitF',.48*g,{pos:P,at:.006,rate})}
  else{ok=rs('hitF',.85*g,{pos:P,rate});if(Math.random()<.3)rs('hitB',.32*g,{pos:P,at:.004})}
  if(!ok)return;
  if(big){thump(.3,0,P);if(Math.random()<.5)rs('mail',.18,{pos:P,at:.02});if(Math.random()<.35)cry(k,'hurt',P,.45)}},
 hurt(hv,k,rg){if(!ac||!on)return;let ok;const arm=typeof S!=='undefined'&&S&&S.arm>0;
  if(typeof rg==='string'){ok=rg==='fire'?rs('fireHit',.55):rg==='frost'?rs('iceHit',.55):rg==='acid'||rg==='hex'?rs('poison',.5,{dur:.7}):rg==='dark'||rg==='shadow'?rs('dark',.5,{dur:.7}):rg==='jav'?rs('thunk',.55,{rate:.9}):rs('arrHit',.6);rs('hitB',.35,{at:.005})}
  else{ok=rs(BEAST.has(k)?'hitF':'hitB',hv?.8:.75,{rate:k==='troll'?.8:1});if(hv){thump(.45);duck(3,.25)}}
  if(!ok)return;if(arm)rs('mail',.22,{at:.01})},
 block(blk){if(!ac||!on)return;const sh=blk===undefined?!!(typeof S!=='undefined'&&S&&S.shield):blk;const ok=sh?rs('shd',.7):rs('clash',.6);if(ok&&sh)rs('hitB',.25,{at:.004})},
 parry(x,z){if(!ac||!on)return;rs('clash',.55,{pos:at3(x,z)})},
 dodge(){if(!ac||!on)return;if(rs('swH',.32,{rate:.72}))rs('mail',.12,{at:.05})},
 growl(k,x,z){if(!ac||!on)return;if(Math.random()<(BEAST.has(k)||k==='troll'?.8:.5))cry(k,'atk',at3(x,z))},
 alert(k,x,z){if(!ac||!on)return;cry(k,'al',at3(x,z),.6)},
 die(k,x,z,nf){if(!ac||!on)return;const P=at3(x,z);cry(k,'die',P,.6);if(nf)return;/* the fall itself is heard when it lands */const tr=k==='troll';
  setTimeout(()=>{if(k==='bird'||k==='spider')rs('fall',.3,{pos:P,rate:1.5});else{rs('fall',tr?.95:.6,{pos:P,rate:tr?.72:k==='goblin'?1.15:1});if(k==='man'||k==='orc'||k==='goblin')rs('mail',.25,{pos:P,at:.02})}},tr?550:330)},
 foeSwing(k,x,z){if(!ac||!on||BEAST.has(k)||k==='bird')return;rs(k==='troll'?'swH':'swL',k==='troll'?.5:.38,{pos:at3(x,z),rate:k==='troll'?.72:k==='goblin'?1.1:1})},
 foeShot(pj,x,z){if(!ac||!on)return;const P=at3(x,z),k=pj||'arrow';
  if(k==='jav')rs('swH',.45,{pos:P,rate:1.15});else if(k==='fire')rs('fireCast',.45,{pos:P});else if(k==='frost')rs('iceCast',.45,{pos:P});else if(k==='acid'||k==='hex')rs('poison',.4,{pos:P,dur:.6});else if(k==='dark'||k==='shadow')rs('dark',.45,{pos:P});else rs('bow',.45,{pos:P})},
 ally(k,x,z){if(!ac||!on)return;rs(k==='bow'?'bow':'swL',.38,{pos:at3(x,z)})},
 thunder(x,z){if(!ac||!on)return;elT=now();lay([['thunder',.9],['zapHit',.4],['~duck',6,{len:.7}]],at3(x,z))},
 dot(id,x,z){if(!ac||!on)return;const t=now();id=String(id||'');
  if(/fire|ember|forge|kindle|pyre|smoulder|wild|brand|burn/.test(id)){if(t-lastBurn<.45)return;lastBurn=t;rs('burn',.22,{pos:at3(x,z),dur:.6})}
  else if(/poison|venom|sting|acid/.test(id)){if(t-lastHiss<.8)return;lastHiss=t;rs('poison',.14,{pos:at3(x,z),dur:.5})}},
 land(k,id,x,z,aoe){if(!ac||!on)return;let r=null;if(id&&SKR[id]){const s=SKR[id].split('|');r=s[1]||null;if(r==='none')return}if(!r)r=k==='bolt'&&aoe?'i_boltBig':LANDK[k];if(!r)return;elT=now();lay(RC[r]||[],at3(x,z))},
 sk(id,ph,x,z){if(!ac||!on)return;if(typeof id==='string'&&id.slice(0,5)==='auto_')API.cur=id;const s=SKR[id];if(!s)return;
  const q=s.split('|'),c=q[0],i=q[1],P=at3(x,z);
  if(ph===2){if(i&&i!=='none'){elT=now();lay(RC[i]||[],P)}return}
  if(ph===1){const r=CHAN[c];if(r)lay(RC[r]||[],P);return}
  if(c==='none')return;if(c==='auto_note'){luteP(1);return}
  lay(RC[c]||[],P)},
 impact(){},
 _lay(r){return lay(RC[r]||[],null)},_rc:()=>Object.keys(RC),
 _bed:()=>{const o={LPS:+LPS.toFixed(3)};for(const k in BED)o[k]=+BED[k].g.gain.value.toFixed(3);return o},_rmsim:(k,n)=>{const keep=RMH,H=Object.assign({},rmHeard()),o=[];let c=Date.now(),last='';RMH=H;try{for(let i=0;i<n;i++){const id=rmChoose(k,last);H[id]=++c;o.push(id);last=id}}finally{RMH=keep}return o},_rmskip:()=>{RMnext=0},_rmend:()=>{const d=RMcur>=0?RMD[RMcur]:null;if(!d)return 0;d.end=true;return 1},_rm:()=>({key:RMkey,pend:RMpend,cur:RMcur,trk:RMtrk,sel:Object.assign({},RMsel),mvar:MVAR,bad:Object.keys(RMbad),band:!!(M.piece),bus:RMG?+RMG.gain.value.toFixed(3):0,decks:RMD.map(d=>({id:d.id,live:d.live,paused:d.el.paused,t:+d.el.currentTime.toFixed(2),dur:+(d.el.duration||0).toFixed(1),g:+d.g.gain.value.toFixed(3),end:d.end,err:d.err,blk:d.blk,rs:d.el.readyState,src:!!d.src}))}),_rb:()=>({banks:Object.keys(RB).length,loaded:Object.keys(RBF).length,clips:Object.values(RBF).reduce((a,b)=>a+b.length,0),plays:RBC,hist:RBH.slice()}),

 lute(k){if(!ac||!on)return;rs(LUK[k]||'luWar',LUQ,{wet:.3,vr:0})},
 
 level(){if(!ac||!on)return;rs('lvlup',LVQ.l,{wet:.12,vr:0,pan:0})},
 quest(){if(!ac||!on)return;rs('qst',LVQ.q,{wet:.1,vr:0,pan:0})},
 pick(){rs('ui',.32,{wet:0,vr:.04})},
 coin(){rs('coin',.38,{wet:.1,vr:.05})},
 /* v11.42: people at work: the smith's anvil, the woodcutter's axe, a hoe in the ground */
 /* a body comes down: th on the ground, kn on its knees; h its height */
 fall(k,sk,h,x,z){if(!ac||!on)return;const P=at3(x,z),b=h>2.7,m=sk==='man'||sk==='orc'||sk==='goblin';if(k==='kn'){rs('fall',b?.5:.26,{pos:P,rate:b?.85:1.3,dur:.3});return}rs('fall',b?.95:.6,{pos:P,rate:b?.72:h<1.5?1.15:1});if(m)rs('mail',.25,{pos:P,at:.02})},
 nm(k,x,z){if(!ac||!on)return;const P=at3(x,z);if(k==='anvil'){rs('hitM',.19,{pos:P,rate:1.1,vr:.05});rs('clash',.06,{pos:P,rate:1.45,at:.004})}else if(k==='chop')rs('thunk',.32,{pos:P,vr:.08});else rs('rock',.05,{pos:P,rate:1.3,dur:.25})}
};return API})();
