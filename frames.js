/* frames.js: portrait frames, drawn as SVG round the round portraits in the unit frames.
   Enemy frames (FT, tiers 0–5) grow harder and more evil-looking with the enemy's rank;
   player frames (PF) are earned by deeds and chosen on the Deeds page.
   Drawing space: viewBox 0 0 100 100, the portrait is the circle of radius 31 at the centre.
   The unit frames sit 12 px in from the corner, so nothing drawn here is cut off by the screen edge. */
(function(){
let uid=0;
const R=n=>Math.round(n*100)/100;
/* angle a in degrees, 0 at the top, clockwise */
const P=(r,a)=>{const t=a*Math.PI/180;return[R(50+r*Math.sin(t)),R(50-r*Math.cos(t))]};
const S=(r,a)=>P(r,a).join(' ');
const ring=(r1,r2)=>`M${50-r2} 50a${r2} ${r2} 0 1 0 ${2*r2} 0a${r2} ${r2} 0 1 0 ${-2*r2} 0ZM${50-r1} 50a${r1} ${r1} 0 1 1 ${2*r1} 0a${r1} ${r1} 0 1 1 ${-2*r1} 0Z`;
const arc=(r,a0,a1)=>{const[x0,y0]=P(r,a0),[x1,y1]=P(r,a1);return`M${x0} ${y0}A${r} ${r} 0 ${Math.abs(a1-a0)>180?1:0} 1 ${x1} ${y1}`};
const lg=(id,st,x2=0,y2=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${st.map(([o,c,op])=>`<stop offset="${o}" stop-color="${c}"${op!==undefined?` stop-opacity="${op}"`:''}/>`).join('')}</linearGradient>`;
const rg=(id,st,cx=.5,cy=.5,r=.5)=>`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${st.map(([o,c,op])=>`<stop offset="${o}" stop-color="${c}"${op!==undefined?` stop-opacity="${op}"`:''}/>`).join('')}</radialGradient>`;
/* a metal band with a dark rim each side and a thin light bevel */
const band=(r1,r2,fill,rim,hi,hiOp=.55)=>`<path d="${ring(r1,r2)}" fill="${fill}" fill-rule="evenodd" stroke="${rim}" stroke-width="1.1"/>`+(hi?`<circle cx="50" cy="50" r="${R(r2-1.1)}" fill="none" stroke="${hi}" stroke-width=".7" opacity="${hiOp}"/><circle cx="50" cy="50" r="${R(r1+.9)}" fill="none" stroke="#000" stroke-width=".8" opacity=".45"/>`:'');
const spike=(rb,rt,a,w,fill,st,sw=.7)=>`<path d="M${S(rb,a-w)}L${S(rt,a)}L${S(rb,a+w)}Z" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const stud=(r,a,s,fill,st)=>{const[x,y]=P(r,a);return`<circle cx="${x}" cy="${y}" r="${s}" fill="${fill}" stroke="${st}" stroke-width=".6"/>`};
const gem=(x,y,s,id,st='#1a0c06')=>`<ellipse cx="${x}" cy="${y}" rx="${s}" ry="${R(s*.82)}" fill="url(#${id})" stroke="${st}" stroke-width=".8"/><ellipse cx="${R(x-s*.32)}" cy="${R(y-s*.32)}" rx="${R(s*.3)}" ry="${R(s*.2)}" fill="#fff" opacity=".75"/>`;
const rot=(a,inner)=>`<g transform="rotate(${a} 50 50)">${inner}</g>`;
const gemG=(id,c0,c1,c2)=>rg(id,[[0,c0],[.45,c1],[1,c2]],.38,.35,.7);

/* ================= enemy tiers ================= */
const FT=[
 /* 0 Common: plain iron */
 {n:'Common',bar:'t0',draw(u){return`<defs>${lg(u+'b',[[0,'#a8a298'],[.45,'#5a554c'],[.7,'#3a3630'],[1,'#1c1a16']])}</defs>${band(30,35.5,`url(#${u}b)`,'#0e0d0b','#d8d2c4',.4)}`}},
 /* 1 Hardened: bronze, riveted */
 {n:'Hardened',bar:'t1',draw(u){let h=`<defs>${lg(u+'b',[[0,'#f4c88a'],[.4,'#b0743a'],[.7,'#6a3e16'],[1,'#2e180a']])}${rg(u+'s',[[0,'#ffe4b0'],[.6,'#a8642a'],[1,'#3a1e08']],.35,.3,.7)}</defs>`;
  h+=band(30,36.2,`url(#${u}b)`,'#1a0e06','#ffe0a8',.5);for(let i=0;i<8;i++)h+=stud(33.1,22.5+i*45,1.45,`url(#${u}s)`,'#2a1406');
  for(let i=0;i<4;i++)h+=spike(36,38.6,i*90,3.2,`url(#${u}b)`,'#1a0e06');return h}},
 /* 2 Elite: dark steel, spiked, a red stone below */
 {n:'Elite',bar:'t2',draw(u){let h=`<defs>${lg(u+'b',[[0,'#d8dce2'],[.35,'#7a828c'],[.65,'#3a4048'],[1,'#121418']])}${lg(u+'k',[[0,'#e8ecf0'],[.5,'#8a929c'],[1,'#2a2e34']],1,0)}${gemG(u+'g','#ffb0a0','#d0241a','#4a0604')}</defs>`;
  for(let i=0;i<10;i++){const a=i*36+18;if(a>150&&a<210)continue;h+=spike(35.5,i%2?40.5:43.5,a,i%2?3:4,`url(#${u}k)`,'#0a0c0e')}
  h+=band(30,36.4,`url(#${u}b)`,'#08090a','#f0f4f8',.45)+`<circle cx="50" cy="50" r="31" fill="none" stroke="#b81a10" stroke-width=".9" opacity=".85"/>`;
  h+=`<path d="M41 83 L50 79 L59 83 L56.5 93 L50 96.5 L43.5 93Z" fill="url(#${u}k)" stroke="#0a0c0e" stroke-width=".9"/>`+gem(50,88,4.2,u+'g');return h}},
 /* 3 Boss: blackened iron, great horns, a skull below with burning eyes */
 {n:'Boss',bar:'t3',draw(u){let h=`<defs>${lg(u+'b',[[0,'#7a6a62'],[.3,'#3a2e2a'],[.7,'#1a1210'],[1,'#080505']])}${lg(u+'h',[[0,'#f2e6cc'],[.5,'#b8a688'],[1,'#4a3c2a']],1,1)}${rg(u+'e',[[0,'#fff0a0'],[.4,'#ff4a10'],[1,'#ff2000',0]])}${rg(u+'a',[[.55,'#ff2a10',0],[.8,'#ff2a10',.35],[1,'#ff2a10',0]])}</defs>`;
  h+=`<circle cx="50" cy="50" r="46" fill="url(#${u}a)" class="pu"/>`;
  /* horns sweep up and out from the shoulders of the ring */
  const horn=s=>`<path d="M${50+s*24} 25.5 C${50+s*31} 14 ${50+s*38} 10.5 ${50+s*41} 8.5 C${50+s*39.5} 14.5 ${50+s*35} 21 ${50+s*31.5} 30.5Z" fill="url(#${u}h)" stroke="#1a120a" stroke-width=".9" stroke-linejoin="round"/><path d="M${50+s*27} 22.2 L${50+s*29.6} 24.6 M${50+s*30.8} 17.6 L${50+s*33} 20.4 M${50+s*34.6} 13.8 L${50+s*36.2} 16.4" stroke="#4a3c2a" stroke-width=".8"/>`;
  h+=horn(-1)+horn(1);
  for(const a of[120,135,225,240])h+=spike(35.6,41,a,3.4,`url(#${u}h)`,'#1a120a');
  h+=band(30,36.6,`url(#${u}b)`,'#000','#9a7a6a',.4)+`<circle cx="50" cy="50" r="31.2" fill="none" stroke="#ff3a18" stroke-width="1" class="pu"/>`;
  /* skull clasp */
  h+=`<path d="M42 86.5 C42 79 46 76.5 50 76.5 C54 76.5 58 79 58 86.5 C58 89 56.6 90 55.6 90.6 L55 95.5 L45 95.5 L44.4 90.6 C43.4 90 42 89 42 86.5Z" fill="url(#${u}h)" stroke="#140c06" stroke-width=".9"/>`;
  h+=`<ellipse cx="46.6" cy="85.6" rx="2.2" ry="2.6" fill="#140806"/><ellipse cx="53.4" cy="85.6" rx="2.2" ry="2.6" fill="#140806"/><circle cx="46.6" cy="85.8" r="2.6" fill="url(#${u}e)" class="pu"/><circle cx="53.4" cy="85.8" r="2.6" fill="url(#${u}e)" class="pu"/>`;
  h+=`<path d="M50 88.2 L48.8 90.6 L51.2 90.6Z" fill="#140806"/><path d="M46.6 93 V95.5 M48.8 93 V95.5 M51.2 93 V95.5 M53.4 93 V95.5" stroke="#140806" stroke-width=".7"/>`;return h}},
 /* 4 Dread: a ring of thorns, black wings, a slit eye, a slow red pulse */
 {n:'Dread',bar:'t4',draw(u){let h=`<defs>${lg(u+'b',[[0,'#a8281c'],[.35,'#5a0e0a'],[.75,'#240404'],[1,'#0a0202']])}${lg(u+'t',[[0,'#3a0c0a'],[1,'#0c0202']],1,1)}${lg(u+'w',[[0,'#9a2418'],[.45,'#4a0a08'],[1,'#140202']],1,1)}${rg(u+'a',[[.5,'#ff1a08',0],[.75,'#ff1a08',.55],[1,'#ff1a08',0]])}${rg(u+'e',[[0,'#fff6a0'],[.5,'#ffb020'],[1,'#c02008']],.45,.4,.7)}</defs>`;
  h+=`<circle cx="50" cy="50" r="48" fill="url(#${u}a)" class="pu"/>`;
  /* bat wings */
  const wing=s=>{const X=x=>R(50+s*(x-50));return`<path d="M${X(16)} 34 C${X(12)} 25 ${X(8.5)} 17 ${X(4)} 8 C${X(6.4)} 15.5 ${X(8)} 20 ${X(10.4)} 24 C${X(7)} 26 ${X(4)} 29 ${X(1.2)} 32.4 C${X(4.4)} 35 ${X(6.6)} 37.4 ${X(8.8)} 39.4 C${X(6)} 42.4 ${X(3.6)} 46 ${X(2.6)} 51 C${X(7)} 51 ${X(11)} 53.6 ${X(15.6)} 59Z" fill="url(#${u}w)" stroke="#000" stroke-width=".8" stroke-linejoin="round"/><path d="M${X(15.6)} 45 L${X(4.6)} 9.6 M${X(15.6)} 46 L${X(2)} 32.6 M${X(15.6)} 48 L${X(3.4)} 50" stroke="#e0503a" stroke-width=".7" fill="none" opacity=".85"/>`};
  h+=wing(-1)+wing(1);
  for(let i=0;i<20;i++){const a=i*18+(i%3)*4,L=i%2?40:43.5;if((a>70&&a<110)||(a>250&&a<290))continue;h+=`<path d="M${S(35.6,a-4)}Q${S(38,a+1)} ${S(L,a+5)}Q${S(37.6,a+3)} ${S(35.6,a+3)}Z" fill="url(#${u}t)" stroke="#000" stroke-width=".6"/>`}
  h+=band(30,36.8,`url(#${u}b)`,'#000','#ff7a5a',.35)+`<circle cx="50" cy="50" r="31.2" fill="none" stroke="#ff2a10" stroke-width="1.1" class="pu"/>`;
  for(let i=0;i<12;i++)h+=`<path d="${arc(33.4,i*30+4,i*30+20)}" stroke="#ff4a20" stroke-width=".7" opacity=".55" fill="none"/>`;
  /* slit eye clasp */
  h+=`<path d="M40 88 C44 81.5 56 81.5 60 88 C56 94.5 44 94.5 40 88Z" fill="#0c0202" stroke="#ff3a18" stroke-width=".9"/><ellipse cx="50" cy="88" rx="5.2" ry="4.6" fill="url(#${u}e)" class="pu"/><path d="M50 83.8 C51.4 86.6 51.4 89.4 50 92.2 C48.6 89.4 48.6 86.6 50 83.8Z" fill="#0c0202"/>`;return h}},
 /* 5 Doom: obsidian and bone, a jagged crown, talons, a horned skull, and flames that never go out */
 {n:'Doom',bar:'t5',draw(u){let h=`<defs>${lg(u+'b',[[0,'#6a4a8a'],[.3,'#2c1a40'],[.7,'#120a1c'],[1,'#040208']])}${lg(u+'h',[[0,'#f6f0e0'],[.5,'#c4b89c'],[1,'#5a4a34']],1,1)}${lg(u+'f',[[0,'#e8ffb0',.95],[.35,'#7aff6a',.9],[.75,'#7a2aff',.75],[1,'#3a0a8a',0]],0,1)}${rg(u+'a',[[.45,'#8a2aff',0],[.72,'#8a2aff',.5],[.88,'#3aff7a',.25],[1,'#3aff7a',0]])}${rg(u+'e',[[0,'#f4ffd0'],[.45,'#6aff4a'],[1,'#10a020',0]])}</defs>`;
  h+=`<circle cx="50" cy="50" r="49" fill="url(#${u}a)" class="pu"/>`;
  /* flames all round, flickering */
  for(let i=0;i<16;i++){const a=i*360/16+6;if(a>150&&a<215)continue;h+=rot(R(a),`<path class="fl" style="animation-delay:${R(-i*.23)}s" d="M46.6 14.6 C46 10 48.2 6.4 50.6 2.2 C51 6 54.6 9.2 53.4 14.6Z" fill="url(#${u}f)"/>`)}
  /* talons gripping the ring at the sides */
  const claw=s=>{const X=x=>R(50+s*(x-50));let c='';for(const[y,d]of[[38,-1],[50,0],[62,1]])c+=`<path d="M${X(9.5)} ${y+d*3} C${X(11)} ${y-5} ${X(18)} ${y-6.5} ${X(23.5)} ${y-2+d*1.5} C${X(19.5)} ${y-2.4} ${X(15.6)} ${y-.6} ${X(13.6)} ${y+3.2+d*2}Z" fill="url(#${u}h)" stroke="#120a06" stroke-width=".7" stroke-linejoin="round"/>`;return`<path d="M${X(8.6)} 34 C${X(12.4)} 40 ${X(12.4)} 60 ${X(8.6)} 66" stroke="#2c1a40" stroke-width="3.2" fill="none" stroke-linecap="round"/>`+c};
  h+=band(30,37,`url(#${u}b)`,'#000','#b48aff',.45);
  /* crown of jagged bone spikes on the top of the ring */
  for(const[a,L,w]of[[-34,40.5,4],[-17,43,4.4],[0,42,5],[17,43,4.4],[34,40.5,4]])h+=`<path d="M${S(35.5,a-w)}L${S(L-2.2,a-w*.35)}L${S(L-4.4,a-w*.15)}L${S(L,a+.6)}L${S(35.5,a+w)}Z" fill="url(#${u}h)" stroke="#120a06" stroke-width=".8" stroke-linejoin="round"/>`;
  h+=claw(-1)+claw(1)+`<circle cx="50" cy="50" r="31.2" fill="none" stroke="#7aff6a" stroke-width="1" class="pu"/>`;
  for(let i=0;i<8;i++)h+=`<path d="M${S(31.6,i*45+10)}L${S(35.2,i*45+14)}L${S(32.4,i*45+19)}L${S(36,i*45+25)}" stroke="#7a4aff" stroke-width=".8" fill="none" opacity=".8"/>`;
  /* horned skull */
  h+=`<path d="M41.6 82 C38 80 35.5 76.5 35 72.5 C37.5 75.5 40.2 76.4 43 76.6Z M58.4 82 C62 80 64.5 76.5 65 72.5 C62.5 75.5 59.8 76.4 57 76.6Z" fill="url(#${u}h)" stroke="#120a06" stroke-width=".8"/>`;
  h+=`<path d="M41.5 86 C41.5 78.4 45.6 75.8 50 75.8 C54.4 75.8 58.5 78.4 58.5 86 C58.5 88.6 57 89.8 56 90.4 L55.4 96 L44.6 96 L44 90.4 C43 89.8 41.5 88.6 41.5 86Z" fill="url(#${u}h)" stroke="#120a06" stroke-width=".9"/>`;
  h+=`<path d="M43.6 84.2 L49 86 L46.4 88.6Z M56.4 84.2 L51 86 L53.6 88.6Z" fill="#0a0410"/><circle cx="46.8" cy="86.2" r="2.8" fill="url(#${u}e)" class="pu"/><circle cx="53.2" cy="86.2" r="2.8" fill="url(#${u}e)" class="pu"/><path d="M50 88.6 L48.9 91 L51.1 91Z" fill="#0a0410"/><path d="M46.4 93 V96 M48.8 93 V96 M51.2 93 V96 M53.6 93 V96" stroke="#0a0410" stroke-width=".7"/>`;return h}}];

/* ================= player frames (deed rewards) ================= */
const PF={
 gilded:{n:'Gilded',d:'The plain gold frame every traveller starts with.',bar:'#a8894a',draw(u){let h=`<defs>${lg(u+'b',[[0,'#fff1b8'],[.35,'#d9a93a'],[.62,'#7a5212'],[.82,'#e8c060'],[1,'#4a300a']])}</defs>`;
  h+=band(30,35.6,`url(#${u}b)`,'#1a1006','#fff6d0',.6);for(let i=0;i<4;i++)h+=stud(32.8,45+i*90,1.3,'#fff0b0','#5a3a0a');return h}},
 wolfsbane:{n:'Wolfsbane',d:'Steel ringed with wolf-fangs, and a wolf’s head below.',bar:'#9aa6ae',draw(u){let h=`<defs>${lg(u+'b',[[0,'#f2f6f8'],[.35,'#a8b4bc'],[.65,'#4c5860'],[1,'#1a2024']])}${lg(u+'f',[[0,'#fffaf0'],[1,'#c8b898']],1,0)}${gemG(u+'g','#fff0b0','#f0a020','#6a3a04')}</defs>`;
  for(let i=0;i<14;i++){const a=i*360/14+12;if(a>150&&a<210)continue;h+=`<path d="M${S(35.4,a-4.2)}Q${S(39.5,a-2)} ${S(42,a+2.2)}Q${S(38.6,a+1.4)} ${S(35.4,a+3.4)}Z" fill="url(#${u}f)" stroke="#3a3428" stroke-width=".6"/>`}
  h+=band(30,36.2,`url(#${u}b)`,'#0c1012','#ffffff',.55);for(let i=0;i<12;i++)h+=`<path d="${arc(33.1,i*30+6,i*30+24)}" stroke="#2a3238" stroke-width=".6" fill="none" opacity=".6"/>`;
  /* wolf's head */
  h+=`<path d="M41.5 77 L44.5 82.5 L50 81.2 L55.5 82.5 L58.5 77 L59.4 86 C58 91 54 95.6 50 97 C46 95.6 42 91 40.6 86Z" fill="url(#${u}b)" stroke="#0c1012" stroke-width=".9" stroke-linejoin="round"/><path d="M47.4 93.4 L50 96.4 L52.6 93.4" fill="#0c1012"/>`+gem(46.4,87.2,1.7,u+'g')+gem(53.6,87.2,1.7,u+'g');return h}},
 ironfang:{n:'Iron Fang',d:'Rough black iron, saw-toothed, with two crossed cleavers.',bar:'#8a4a2a',draw(u){let h=`<defs>${lg(u+'b',[[0,'#9a7a62'],[.3,'#5a4434'],[.7,'#2c2018'],[1,'#0e0a08']])}${lg(u+'c',[[0,'#e4e6e8'],[.5,'#8a9098'],[1,'#3a3e44']],1,1)}${rg(u+'s',[[0,'#d8b898'],[.6,'#7a5a3a'],[1,'#2a1a0e']],.35,.3,.7)}</defs>`;
  for(const s of[-1,1])h+=`<g transform="translate(50 83) rotate(${-s*35})"><path d="M-1.2 -6 H1.2 V10 H-1.2Z" fill="#4a3020" stroke="#120a06" stroke-width=".6"/><path d="M0 8.6 L${s*7.4} 7.8 L${s*8} 17.6 L0 18.2Z" fill="url(#${u}c)" stroke="#120a06" stroke-width=".7" stroke-linejoin="round"/><path d="M${s*7.4} 8 L${s*8} 17.4" stroke="#fff" stroke-width=".5" opacity=".7"/><circle cx="${s*4.4}" cy="11.6" r=".8" fill="#120a06"/></g>`;
  for(let i=0;i<30;i++){const a=i*12+6;if(a>145&&a<215)continue;h+=spike(35.6,38.6,a,3,`url(#${u}b)`,'#0a0604',.5)}
  h+=band(30,36.4,`url(#${u}b)`,'#060403','#c8a888',.4);for(let i=0;i<6;i++)h+=stud(33.2,30+i*60,1.6,`url(#${u}s)`,'#120a06');
  for(const a of[70,200,290])h+=`<path d="${arc(34.6,a,a+14)}" stroke="#a84a1a" stroke-width="1.1" fill="none" opacity=".7"/>`;return h}},
 gravewarden:{n:'Grave-warden',d:'Pale silver carved with warding runes that glow in the dark, and a lantern below.',bar:'#8ab8e0',draw(u){let h=`<defs>${lg(u+'b',[[0,'#ffffff'],[.35,'#c4ccd4'],[.65,'#6a7680'],[1,'#2a323a']])}${rg(u+'l',[[0,'#ffffff'],[.4,'#a8e4ff'],[1,'#2a7ac0',0]])}${gemG(u+'g','#e8f8ff','#5ab8f0','#0a3a6a')}</defs>`;
  h+=band(30,36.4,`url(#${u}b)`,'#0e1418','#ffffff',.6)+`<path d="${ring(31.6,34.8)}" fill="#14202a" fill-rule="evenodd" opacity=".85"/>`;
  let rn='';for(let i=0;i<20;i++){const a=i*18;if(a>160&&a<200)continue;const k=i%4;rn+=k===0?`<path d="M${S(32,a)}L${S(34.4,a)}M${S(33.2,a-2)}L${S(33.2,a+2)}"/>`:k===1?`<path d="M${S(32,a-1.6)}L${S(34.4,a+1.6)}M${S(32,a+1.6)}L${S(34.4,a-1.6)}"/>`:k===2?`<path d="M${S(32,a-1.4)}L${S(34.4,a)}L${S(32,a+1.4)}"/>`:`<path d="M${S(32,a)}L${S(34.4,a)}M${S(32.6,a+1.8)}L${S(33.8,a+1.8)}"/>`}
  h+=`<g stroke="#9ae0ff" stroke-width=".7" fill="none" stroke-linecap="round" class="pu">${rn}</g>`;
  for(const a of[45,135,225,315])h+=(()=>{const[x,y]=P(36.8,a);return gem(x,y,2,u+'g','#0e1418')})();
  h+=`<circle cx="50" cy="88.5" r="7.5" fill="url(#${u}l)" class="pu"/><path d="M46.6 82.4 H53.4 L54.6 85 V92.2 L53.4 94.4 H46.6 L45.4 92.2 V85Z" fill="none" stroke="url(#${u}b)" stroke-width="1.5"/><path d="M47.6 80.2 C47.6 78.2 52.4 78.2 52.4 80.2" stroke="#c4ccd4" stroke-width="1" fill="none"/><path d="M45.4 85 H54.6 M45.4 92.2 H54.6 M50 82.4 V94.4" stroke="#2a323a" stroke-width=".5"/>`;return h}},
 wayfarer:{n:'Wayfarer',d:'A brass compass rose, for one who has walked every road.',bar:'#c8a050',draw(u){let h=`<defs>${lg(u+'b',[[0,'#fff4c8'],[.35,'#d4aa5a'],[.65,'#7a5420'],[1,'#3a240a']])}${lg(u+'p',[[0,'#fff8e0'],[.5,'#d8b060'],[.5,'#8a6020'],[1,'#5a3a10']],1,0)}${lg(u+'n',[[0,'#ff8a70'],[.5,'#d02a1a'],[.5,'#8a1008'],[1,'#5a0804']],1,0)}</defs>`;
  const pt_=(a,L,w,fill)=>{const[x0,y0]=P(35,a-w),[x1,y1]=P(L,a),[x2,y2]=P(35,a+w),[xm,ym]=P(35,a);return`<path d="M${x0} ${y0}L${x1} ${y1}L${xm} ${ym}Z" fill="${fill}" stroke="#2a1806" stroke-width=".6"/><path d="M${xm} ${ym}L${x1} ${y1}L${x2} ${y2}Z" fill="${fill}" stroke="#2a1806" stroke-width=".6" style="filter:brightness(.6)"/>`};
  for(const a of[45,135,225,315])h+=pt_(a,41,4,`url(#${u}p)`);
  h+=pt_(0,42,5.5,`url(#${u}n)`)+pt_(90,44,5,`url(#${u}p)`)+pt_(270,44,5,`url(#${u}p)`)+pt_(180,44,5,`url(#${u}p)`);
  h+=band(30,35.6,`url(#${u}b)`,'#1a1004','#fffae8',.6);
  for(let i=0;i<72;i++){const a=i*5,L=i%18===0?2.6:i%2===0?1.7:1;h+=`<path d="M${S(35.2,a)}L${S(35.2-L,a)}" stroke="#3a2408" stroke-width="${i%18===0?.8:.45}"/>`}
  h+=`<circle cx="50" cy="50" r="31.6" fill="none" stroke="#3a2408" stroke-width=".5"/>`;return h}},
 laurel:{n:'Laurel of the Free Folk',d:'Gold wreathed in laurel, tied with a red ribbon.',bar:'#7ab050',draw(u){let h=`<defs>${lg(u+'b',[[0,'#fff1b8'],[.35,'#d9a93a'],[.65,'#7a5212'],[1,'#3a2406']])}${lg(u+'l',[[0,'#c8f0a0'],[.5,'#5aa040'],[1,'#1e4a1a']],1,1)}${lg(u+'r',[[0,'#ff7a6a'],[.5,'#c0241a'],[1,'#5a0a06']])}</defs>`;
  h+=band(30,34.8,`url(#${u}b)`,'#1a1006','#fff6d0',.55);
  for(const s of[-1,1])for(let i=0;i<9;i++){const a=180+s*(-14-i*17.5),[x,y]=P(37.2,a),[xi,yi]=P(33.2,a+s*7),r=a+90+(s>0?-25:25);h+=`<ellipse cx="${x}" cy="${y}" rx="4.6" ry="1.9" transform="rotate(${R(r)} ${x} ${y})" fill="url(#${u}l)" stroke="#123012" stroke-width=".5"/><ellipse cx="${xi}" cy="${yi}" rx="3.4" ry="1.5" transform="rotate(${R(r+s*40)} ${xi} ${yi})" fill="url(#${u}l)" stroke="#123012" stroke-width=".45" opacity=".95"/>`}
  for(const s of[-1,1])h+=`<path d="${arc(36.2,s>0?20:-160,s>0?160:-20)}" stroke="#6a4a10" stroke-width=".6" fill="none"/>`;
  h+=`<path d="M45 86 L41 97 L44.4 95.6 L46.4 98.6 L49 87.5Z M55 86 L59 97 L55.6 95.6 L53.6 98.6 L51 87.5Z" fill="url(#${u}r)" stroke="#3a0604" stroke-width=".6"/><ellipse cx="50" cy="86" rx="4.6" ry="3.2" fill="url(#${u}r)" stroke="#3a0604" stroke-width=".7"/>`;return h}},
 forgefire:{n:'Forge-fire',d:'Iron plates over a ring of living fire, with an anvil below.',bar:'#ff7a20',draw(u){let h=`<defs>${lg(u+'f',[[0,'#fff6a0'],[.35,'#ffb030'],[.7,'#ff5a10'],[1,'#a01a00']])}${lg(u+'p',[[0,'#8a8484'],[.4,'#4a4444'],[1,'#141010']])}${rg(u+'a',[[.55,'#ff7a10',0],[.75,'#ff7a10',.45],[1,'#ff7a10',0]])}</defs>`;
  h+=`<circle cx="50" cy="50" r="45" fill="url(#${u}a)" class="pu"/><path d="${ring(30,36.4)}" fill="url(#${u}f)" fill-rule="evenodd" class="pu2"/>`;
  for(let i=0;i<9;i++){const a0=i*40+3,a1=i*40+37,[x0,y0]=P(36.2,a0),[x1,y1]=P(36.2,a1),[x2,y2]=P(30.2,a1-1),[x3,y3]=P(30.2,a0+1);h+=`<path d="M${x0} ${y0}A36.2 36.2 0 0 1 ${x1} ${y1}L${x2} ${y2}A30.2 30.2 0 0 0 ${x3} ${y3}Z" fill="url(#${u}p)" stroke="#000" stroke-width=".6"/>`+stud(33.2,a0+6,.9,'#a89a90','#000')+stud(33.2,a1-6,.9,'#a89a90','#000')}
  for(let i=0;i<7;i++){const[x,y]=P(39+(i%3)*2.2,i*52+20);h+=`<circle cx="${x}" cy="${y}" r="${.7+(i%2)*.4}" fill="#ffd060" class="sp" style="animation-delay:${R(-i*.41)}s"/>`}
  h+=`<path d="M40 83 H60 C60 85 57.5 86 55 86.4 L54 89.5 L57.5 92 V95 H42.5 V92 L46 89.5 L45 86.4 C42.5 86 40 85 40 83Z" fill="url(#${u}p)" stroke="#000" stroke-width=".8"/><path d="M40.6 83.3 H59.4" stroke="#ffa030" stroke-width=".8"/>`;return h}},
 wyrmcoil:{n:'Wyrm’s Coil',d:'A green wyrm curled about you, biting its own tail.',bar:'#5a9a3a',draw(u){let h=`<defs>${lg(u+'b',[[0,'#b8e070'],[.35,'#4e8a2a'],[.7,'#1e4212'],[1,'#0a1a06']])}${lg(u+'y',[[0,'#fff0a0'],[1,'#c89020']],1,0)}${lg(u+'h',[[0,'#c8f080'],[.5,'#4e8a2a'],[1,'#163208']],1,1)}${gemG(u+'g','#ffd0c0','#e0201a','#4a0604')}${rg(u+'e',[[0,'#fffbd0'],[.5,'#ffd020'],[1,'#a06000']])}</defs>`;
  /* dorsal spines */
  for(let i=0;i<22;i++){const a=i*360/22+60;if(a>380&&a<420)continue;h+=spike(36,39.6,a%360,3.2,`url(#${u}h)`,'#0a1a06',.5)}
  h+=band(29.6,37,`url(#${u}b)`,'#061004',null)+`<circle cx="50" cy="50" r="30.6" fill="none" stroke="url(#${u}y)" stroke-width="1.6"/>`;
  h+=`<circle cx="50" cy="50" r="34.2" fill="none" stroke="#0e2408" stroke-width="3.6" stroke-dasharray="2.4 1.2" opacity=".55"/><circle cx="50" cy="50" r="34.2" fill="none" stroke="#a8e070" stroke-width=".6" stroke-dasharray="2.4 1.2" opacity=".5"/>`;
  /* the tail, tapering into the jaws at the top right */
  h+=`<path d="M${S(36.8,10)}Q${S(36,20)} ${S(33.4,27)}Q${S(31,20)} ${S(30,10)}Z" fill="#0a1a06" opacity=".7"/>`;
  /* the head, at the top right, jaws round the tail */
  h+=rot(30,`<path d="M47 13.6 C44 10 41 9 36.6 9.4 C38 10.6 38.2 11.6 37.8 12.6 L33.6 13.8 C36 15.6 38.6 16.2 41 16.4 C38.6 17.6 37 19.4 36.4 21.6 C40 20.4 44 20.6 48.6 21.4Z" fill="url(#${u}h)" stroke="#061004" stroke-width=".8" stroke-linejoin="round"/><path d="M44 12 C44.6 8.8 46.8 7 49.6 6.6 C48 8.6 47.4 10.6 47.4 13Z" fill="url(#${u}y)" stroke="#061004" stroke-width=".6"/><circle cx="42.4" cy="12.6" r="1.25" fill="url(#${u}e)" stroke="#061004" stroke-width=".4"/><path d="M38 13.4 L37.5 15.2 M39.6 13 L39.2 14.9 M38.2 17.6 L38.9 19.2" stroke="#fff6e0" stroke-width=".6"/>`);
  h+=`<path d="M45.5 87.5 L50 82.4 L54.5 87.5 L50 93.4Z" fill="url(#${u}y)" stroke="#061004" stroke-width=".8"/>`+gem(50,87.8,2.6,u+'g');return h}},
 embercrown:{n:'Ember Crown',d:'Dark gold under a low crown set with embers.',bar:'#e0802a',draw(u){let h=`<defs>${lg(u+'b',[[0,'#ffe0a0'],[.35,'#c08a2a'],[.65,'#6a3e0c'],[1,'#2a1404']])}${gemG(u+'g','#fff0a0','#ff6a10','#6a1000')}${rg(u+'a',[[0,'#ffb040',.9],[1,'#ff4010',0]])}</defs>`;
  /* the crown: five points, the middle one tallest */
  h+=`<path d="M${S(35,-44)}L${S(40.5,-38)}L${S(37.6,-24)}L${S(41.8,-17)}L${S(38.4,-8)}L${S(42.6,0)}L${S(38.4,8)}L${S(41.8,17)}L${S(37.6,24)}L${S(40.5,38)}L${S(35,44)}A35 35 0 0 0 ${S(35,-44)}Z" fill="url(#${u}b)" stroke="#1a0c02" stroke-width=".9" stroke-linejoin="round"/>`;
  for(const[a,r]of[[-38,40.5],[-17,41.8],[0,42.6],[17,41.8],[38,40.5]]){const[x,y]=P(r,a);h+=`<circle cx="${x}" cy="${y}" r="2.6" fill="url(#${u}a)" class="pu"/>`+gem(x,y,1.35,u+'g')}
  h+=band(30,36,`url(#${u}b)`,'#1a0c02','#fff0c8',.55);
  for(let i=0;i<6;i++){const[x,y]=P(33,60+i*48);h+=`<circle cx="${x}" cy="${y}" r="2.8" fill="url(#${u}a)" class="pu" style="animation-delay:${R(-i*.37)}s"/>`+gem(x,y,1.5,u+'g')}return h}},
 banners:{n:'Five Banners',d:'Silver set with the shields of all five peoples who call you Ally.',bar:'#c8d0d8',draw(u){let h=`<defs>${lg(u+'b',[[0,'#ffffff'],[.35,'#c8ced6'],[.65,'#6a727c'],[1,'#282c32']])}${lg(u+'e',[[0,'#fff1b8'],[.5,'#d9a93a'],[1,'#6a4a0e']])}</defs>`;
  h+=band(30,36,`url(#${u}b)`,'#0e1014','#ffffff',.6)+`<circle cx="50" cy="50" r="36.8" fill="none" stroke="url(#${u}e)" stroke-width="1.1"/><circle cx="50" cy="50" r="30.4" fill="none" stroke="url(#${u}e)" stroke-width=".9"/>`;
  const C=[['#3f8a3a','#bfe68a'],['#8a5a2a','#f0c890'],['#2a6a9a','#c8ecff'],['#a8281a','#ffd060'],['#2a3a5a','#9ab8e0']];
  [260,220,180,140,100].forEach((A,i)=>{const[x,y]=P(36.4,A);h+=`<g transform="translate(${x} ${y}) rotate(${A-180})"><path d="M-4 -3.6 H4 V0.4 C4 3.4 1.8 5.2 0 6 C-1.8 5.2 -4 3.4 -4 0.4Z" fill="${C[i][0]}" stroke="url(#${u}e)" stroke-width="1"/><path d="M0 -2.4 V4 M-2.6 0.4 H2.6" stroke="${C[i][1]}" stroke-width=".9"/></g>`});
  for(const a of[-20,0,20])h+=stud(36.4,a,1.2,'#fff1b8','#4a300a');return h}},
 starfall:{n:'Starfall',d:'White silver in a burst of starlight, for one who walked the Long Road to its end.',bar:'#bfe4ff',draw(u){let h=`<defs>${lg(u+'b',[[0,'#ffffff'],[.35,'#d8e8ff'],[.65,'#7890b0'],[1,'#2a3448']])}${lg(u+'r',[[0,'#ffffff'],[1,'#9ac8ff',.2]],0,1)}${rg(u+'a',[[.5,'#bfe4ff',0],[.72,'#bfe4ff',.6],[1,'#bfe4ff',0]])}${gemG(u+'g','#ffffff','#8ad8ff','#1a5a9a')}${lg(u+'s',[[0,'#ffffff',0],[.5,'#ffffff',.95],[1,'#ffffff',0]],1,0)}</defs>`;
  h+=`<circle cx="50" cy="50" r="47" fill="url(#${u}a)" class="pu"/>`;
  for(let i=0;i<16;i++){const a=i*22.5,L=i%4===0?(a===0?42.6:46):i%2===0?42:39.5;h+=spike(34,L,a,i%4===0?4:2.6,`url(#${u}r)`,'#a8c8f0',.4)}
  h+=band(30,36,`url(#${u}b)`,'#1a2230','#ffffff',.75);
  h+=`<g class="spin"><path d="${arc(33,-30,30)}" stroke="url(#${u}s)" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/></g>`;
  for(const a of[45,135,225,315]){const[x,y]=P(33,a);h+=gem(x,y,2.1,u+'g','#1a2230')}
  const[x,y]=P(33,180);h+=gem(x,y,2.8,u+'g','#1a2230');return h}}};
const PFO=['gilded','wolfsbane','ironfang','gravewarden','wayfarer','laurel','forgefire','wyrmcoil','embercrown','banners','starfall'];
/* tier of an enemy: kind and rank decide it */
function tierOf(u){if(u.boss){const L=typeof LAIRS!=='undefined'&&LAIRS[u.boss];if(L&&L.best)return 5;if(L&&L.q&&/^e\d/.test(L.q))return 4;return 3}
 if(u.big||u.hp>=16)return 2;if(u.heavy||u.hp>=10)return 1;return 0}
window.FRM={
 enemy:(t)=>{const u='fe'+(++uid)+'_';return`<svg class="frm" viewBox="0 0 100 100" aria-hidden="true">${FT[t].draw(u)}</svg>`},
 player:(k)=>{const F=PF[k]||PF.gilded,u='fp'+(++uid)+'_';return`<svg class="frm" viewBox="0 0 100 100" aria-hidden="true">${F.draw(u)}</svg>`},
 FT,PF,PFO,tierOf};
})();
