/* Skill icons: one hand-drawn emblem per skill, on a tile coloured by what the skill does.
   Attacks are ember-red, healing green, strengthening gold, companions blue, tricks violet;
   passive skills sit in a round slate frame. Every emblem is different (checked by SKI_CHECK). */
(function(){
const K='#1a120a',C='#f3e6c4',S='#d8dee6',S2='#9aa6b4',Y='#f2c14e',Y2='#b8862a',R='#c8372d',R2='#ff5a3c',F='#ff8a1e',F2='#ffd65a',I='#bfeaff',I2='#6cc4f0',G='#7fd06a',G2='#3f9a3a',B='#8fc4ff',V='#c79cff',W='#a8743c',W2='#6b4425',N='#3a2c20',P='#f6b8c8';
const ow=2.2;
const g=(x,y,r,s,inner)=>`<g transform="translate(${x} ${y})${r?` rotate(${r})`:''}${s&&s!==1?` scale(${s})`:''}">${inner}</g>`;
const p=(d,f=C,w=ow)=>`<path d="${d}" fill="${f}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const ci=(x,y,r,f=C,w=ow)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${K}" stroke-width="${w}"/>`;
const el=(x,y,rx,ry,f=C,rot=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${K}" stroke-width="${ow}"${rot?` transform="rotate(${rot} ${x} ${y})"`:''}/>`;
// an outlined stroke: dark edge, coloured core
const ln=(d,col=C,w=3)=>`<path d="${d}" fill="none" stroke="${K}" stroke-width="${w+2.4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const thin=(d,col=K,w=1.4)=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const star=(n,ro,ri,f=Y,rot=-90)=>{let d='';for(let i=0;i<n*2;i++){const a=(rot+i*180/n)*Math.PI/180,r=i%2?ri:ro;d+=(i?'L':'M')+(Math.cos(a)*r).toFixed(1)+','+(Math.sin(a)*r).toFixed(1)}return p(d+'Z',f)};
/* ---------- parts, drawn about the origin ---------- */
const PT={
 sword:(bl=S)=>p('M0,-24 L3.2,-19 L3.2,8 L-3.2,8 L-3.2,-19Z',bl)+thin('M0,-19 L0,6',S2,1.2)+p('M-10,8 L10,8 L10,12 L-10,12Z',Y2)+p('M-2,12 L2,12 L2,20 L-2,20Z',W2)+ci(0,22.5,3,Y2),
 great:()=>p('M0,-27 L4,-21 L4,8 L-4,8 L-4,-21Z',S)+thin('M0,-21 L0,6',S2,1.3)+p('M-12,8 C-8,6 8,6 12,8 L12,12 C8,10 -8,10 -12,12Z',Y2)+p('M-2.2,12 L2.2,12 L2.2,24 L-2.2,24Z',W2)+ci(0,26,3,Y2),
 dagger:()=>p('M0,-14 L2.6,-9 L2.6,4 L-2.6,4 L-2.6,-9Z',S)+p('M-7,4 L7,4 L7,7 L-7,7Z',Y2)+p('M-1.6,7 L1.6,7 L1.6,13 L-1.6,13Z',W2),
 axe:()=>ln('M0,-22 L0,24',W,3.4)+p('M1,-15 L6,-17 C11,-24 22,-23 25,-11 C27,-1 21,9 12,12 C10,6 6,0 1,-3Z',S)+thin('M14,-20 C21,-16 24,-6 19,7','#ffffff',1.4)+p('M-1,-14 L-8,-11 L-8,-5 L-1,-4Z',S2),
 hammer:()=>ln('M0,-12 L0,24',W,3.4)+p('M-13,-22 L13,-22 L13,-9 L-13,-9Z',S2)+p('M-13,-22 L-17,-19 L-17,-12 L-13,-9Z',S),
 spear:()=>ln('M0,-12 L0,26',W,3)+p('M0,-27 L5,-14 L0,-10 L-5,-14Z',S),
 shield:(f='#c9a24e',em='')=>p('M0,-20 C8,-18 14,-17 18,-15 L18,-2 C18,10 9,18 0,22 C-9,18 -18,10 -18,-2 L-18,-15 C-14,-17 -8,-18 0,-20Z',f)+thin('M0,-15 L0,17',K,1)+thin('M-13,-1 L13,-1',K,1)+em,
 round:(f='#b08040')=>ci(0,0,18,f)+ci(0,0,12,'none')+ci(0,0,4.5,S),
 bow:()=>ln('M-4,-24 C14,-14 14,14 -4,24',W,3.6)+thin('M-4,-24 L-4,24',C,1.2),
 arrow:(len=44,head=S,fl=R)=>{const h=len/2;return ln(`M0,${h-2} L0,${-h+8}`,W,2.4)+p(`M0,${-h} L4.5,${-h+9} L-4.5,${-h+9}Z`,head)+p(`M0,${h-9} L4,${h-4} L4,${h} L0,${h-4} L-4,${h} L-4,${h-4}Z`,fl)},
 flame:(o=F,i=F2)=>p('M0,-22 C6,-12 14,-6 14,4 C14,14 7,20 0,20 C-7,20 -14,14 -14,4 C-14,-4 -8,-8 -6,-16 C-3,-10 -2,-8 0,-6 C0,-12 -2,-18 0,-22Z',o)+p('M0,-4 C4,2 7,6 7,10 C7,15 4,18 0,18 C-4,18 -7,15 -7,10 C-7,6 -3,4 0,-4Z',i,1.4),
 flake:(c=I)=>{let s='';for(let k=0;k<6;k++)s+=g(0,0,k*60,1,ln('M0,0 L0,-21 M0,-12 L-6,-17 M0,-12 L6,-17 M0,-5 L-4,-9 M0,-5 L4,-9',c,2.6));return s+ci(0,0,3.4,'#ffffff',1.4)},
 sun:(r=9)=>{let s='';for(let k=0;k<8;k++)s+=g(0,0,k*45,1,p(`M-3.4,-${r+2} L0,-${r+11} L3.4,-${r+2}Z`,Y));return s+ci(0,0,r,F2)},
 leaf:(c=G)=>p('M0,-20 C12,-12 12,8 0,20 C-12,8 -12,-12 0,-20Z',c)+thin('M0,-15 L0,18 M0,-4 L5,-9 M0,4 L-5,-1 M0,10 L5,6',K,1.2),
 heart:(c=R)=>p('M0,18 C-20,4 -18,-14 -8,-14 C-3,-14 0,-10 0,-7 C0,-10 3,-14 8,-14 C18,-14 20,4 0,18Z',c)+thin('M-9,-8 C-11,-6 -12,-3 -11,0','#ffffff',1.6),
 note:(c=C)=>ln('M3,10 L3,-20',c,2.6)+p('M3,-20 C12,-16 15,-9 10,-2 C11,-8 8,-12 3,-13Z',c,1.6)+el(-3,11,7,5,c,-25),
 notes2:(c=C)=>ln('M-8,10 L-8,-14 M10,6 L10,-18',c,2.6)+p('M-8,-14 L10,-18 L10,-12 L-8,-8Z',c,1.6)+el(-14,11,6.5,4.6,c,-25)+el(4,7,6.5,4.6,c,-25),
 lute:()=>p('M-4,-6 C8,-10 16,0 14,10 C12,20 0,24 -8,18 C-16,12 -14,-2 -4,-6Z','#c48a4a')+ci(2,8,4,N,1.4)+ln('M-2,-6 L-14,-22',W2,3.4)+p('M-12,-25 L-18,-21 L-15,-18 L-10,-22Z',W2,1.6)+thin('M-14,-20 L6,12 M-12,-21 L8,11',C,.8),
 horn:(c='#e8d6a8')=>p('M-23,16 C-10,16 4,8 14,-6 L6,-16 C0,-4 -10,8 -23,11Z',c)+el(10,-11,8.5,5,'#c8a86a',-50)+el(10,-11,4.5,2.4,N,-50)+thin('M-12,16 L-13,11 M0,10 L-3,5',Y2,2.6)+ci(-23,13.5,2.4,Y2,1.2),
 banner:(f=R,em='')=>ln('M-14,-26 L-14,26',W,3)+p('M-12,-22 L18,-22 L18,10 L3,4 L-12,10Z',f)+em+ci(-14,-26,2.6,Y),
 pennant:(f=R)=>ln('M-16,24 L16,-24',W,2.6)+p('M14,-21 L10,-6 L-6,-14Z',f,1.8),
 crown:(c=Y)=>p('M-17,10 L-17,-6 L-9,2 L0,-12 L9,2 L17,-6 L17,10Z',c)+p('M-17,10 L17,10 L17,15 L-17,15Z',Y2,1.8)+ci(0,-13,2.6,R,1.4)+ci(-17,-7,2.2,C,1.2)+ci(17,-7,2.2,C,1.2)+ci(0,12.5,1.8,R,1)+ci(-9,12.5,1.6,B,1)+ci(9,12.5,1.6,B,1),
 helm:(c=S)=>p('M-13,18 L-13,-4 C-13,-16 -6,-20 0,-20 C6,-20 13,-16 13,-4 L13,18Z',c)+p('M-10,-2 L10,-2 L10,2 L-10,2Z',N,1.4)+thin('M0,2 L0,16 M-5,8 L-5,12 M5,8 L5,12',K,1.4),
 plume:()=>p('M0,-20 C2,-28 12,-30 18,-26 C10,-26 6,-22 4,-18Z',R,1.8),
 wolf:()=>p('M-15,-20 L-8,-8 L8,-8 L15,-20 L18,-2 C18,6 10,10 6,18 L0,24 L-6,18 C-10,10 -18,6 -18,-2Z','#b9c0c8')+p('M-12,-15 L-9,-9 L-13,-8Z','#7a8088',1.2)+p('M12,-15 L9,-9 L13,-8Z','#7a8088',1.2)+p('M-6,8 L6,8 L3,18 L0,22 L-3,18Z','#e4e8ec',1.6)+ci(0,21,2.6,K,1)+p('M-11,-1 L-4,1 L-9,3Z',F2,1.2)+p('M11,-1 L4,1 L9,3Z',F2,1.2),
 boar:()=>p('M-16,-14 L-10,-8 L10,-8 L16,-14 L17,0 C17,10 10,16 0,16 C-10,16 -17,10 -17,0Z','#7a5638')+el(0,12,9,6.5,'#c49a7a')+ci(-3.4,12,1.6,K,0)+ci(3.4,12,1.6,K,0)+p('M-9,12 C-15,10 -17,2 -14,-2 C-14,4 -11,8 -7,9Z','#f6f0de',1.6)+p('M9,12 C15,10 17,2 14,-2 C14,4 11,8 7,9Z','#f6f0de',1.6)+ci(-7,-1,1.8,R,1)+ci(7,-1,1.8,R,1)+thin('M-6,-8 L-3,-13 L0,-8 L3,-13 L6,-8',K,1.6),
 bear:()=>ci(-13,-13,6,'#6b4a30')+ci(13,-13,6,'#6b4a30')+ci(-13,-13,2.6,'#3e2a1a',1)+ci(13,-13,2.6,'#3e2a1a',1)+p('M0,-18 C12,-18 19,-8 19,3 C19,14 10,20 0,20 C-10,20 -19,14 -19,3 C-19,-8 -12,-18 0,-18Z','#7d5838')+el(0,10,8,6.5,'#c8a27a')+el(0,6.5,3.6,2.4,K)+ci(-7,-2,1.8,K,0)+ci(7,-2,1.8,K,0),
 paw:(c=C)=>el(0,7,10,8.5,c)+el(-11,-5,4,5,c,-20)+el(-4,-12,4,5.4,c,-6)+el(4,-12,4,5.4,c,6)+el(11,-5,4,5,c,20),
 claws:(c=C)=>[-9,0,9].map(x=>p(`M${x-4},-20 C${x+4},-10 ${x+4},6 ${x-3},20 C${x+1},6 ${x},-8 ${x-4},-20Z`,c,1.6)).join(''),
 eye:(iris=I2)=>p('M-21,0 C-12,-12 12,-12 21,0 C12,12 -12,12 -21,0Z',C)+ci(0,0,7,iris)+ci(0,0,3,K,0)+ci(2,-2,1.3,'#ffffff',0),
 jaws:()=>p('M-20,4 C-20,-14 20,-14 20,4 L16,4 C16,-9 -16,-9 -16,4Z',S2)+p('M-16,4 L-13,-3 L-10,4 L-7,-5 L-4,4 L-1,-6 L2,4 L5,-6 L8,4 L11,-4 L14,4Z',S,1.4)+p('M-22,4 L22,4 L22,9 L-22,9Z',N,1.8)+ci(0,6.5,2.4,S2,1.2),
 net:()=>p('M-20,14 C-20,-8 -10,-18 0,-18 C10,-18 20,-8 20,14Z','none',2.4)+thin('M-14,-6 C-6,-2 6,-2 14,-6 M-19,4 C-6,8 6,8 19,4 M-10,-15 C-8,-4 -8,6 -9,14 M0,-18 L0,14 M10,-15 C8,-4 8,6 9,14',C,1.6)+[-20,-9,0,9,20].map(x=>ci(x,15,2.6,S2,1.2)).join(''),
 drop:(c=R)=>p('M0,-14 C5,-6 9,-1 9,5 C9,11 5,14 0,14 C-5,14 -9,11 -9,5 C-9,-1 -5,-6 0,-14Z',c)+thin('M-4,3 C-4,7 -2,9 0,10','#ffffff',1.4),
 book:()=>p('M0,-10 C-6,-14 -14,-14 -21,-12 L-21,14 C-14,12 -6,12 0,16Z',C)+p('M0,-10 C6,-14 14,-14 21,-12 L21,14 C14,12 6,12 0,16Z',C)+thin('M-17,-6 C-12,-7 -7,-7 -4,-6 M-17,-1 C-12,-2 -7,-2 -4,-1 M-17,4 C-12,3 -7,3 -4,4',N,1.2),
 wing:(c=C)=>p('M-18,10 C-14,-8 -2,-20 18,-22 C12,-16 10,-12 8,-8 C14,-10 16,-10 18,-9 C12,-4 8,-2 4,0 C10,0 12,1 13,2 C6,6 -4,8 -18,10Z',c)+thin('M-14,6 C-6,0 4,-8 12,-16',K,1.2),
 fist:(c='#e8c49a')=>p('M-11,-4 L-11,-14 C-11,-17 -6,-17 -6,-14 L-6,-15 C-6,-19 -1,-19 -1,-15 L-1,-15 C-1,-19 4,-19 4,-15 C4,-18 9,-18 9,-14 L9,4 C9,12 4,16 -2,16 L-2,22 L-10,22 L-10,14 C-14,10 -15,4 -14,-1 C-13,-4 -11,-4 -11,-4Z',c)+thin('M-6,-14 L-6,-6 M-1,-15 L-1,-6 M4,-15 L4,-6 M-11,-4 C-6,-4 -4,-2 -5,2',K,1.4),
 waves:(c=C)=>ln('M-6,-10 C-2,-6 -2,6 -6,10',c,2.4)+ln('M0,-16 C6,-10 6,10 0,16',c,2.4)+ln('M6,-22 C14,-14 14,14 6,22',c,2.4),
 swirl:(c=C)=>ln('M0,0 C4,-2 4,-8 -1,-8 C-8,-8 -10,0 -6,6 C-2,12 10,12 14,4 C18,-4 14,-16 4,-18 C-6,-20 -18,-12 -18,0',c,2.6),
 cyc:(c=C)=>ln('M-14,-8 C-8,-20 10,-20 16,-6',c,2.8)+p('M18,-12 L17,-2 L9,-6Z',c,1.6)+ln('M14,8 C8,20 -10,20 -16,6',c,2.8)+p('M-18,12 L-17,2 L-9,6Z',c,1.6),
 chev:(c=Y)=>p('M-10,2 L0,-8 L10,2 L10,7 L0,-3 L-10,7Z',c,1.6)+p('M-10,12 L0,2 L10,12 L10,17 L0,7 L-10,17Z',c,1.6),
 plus:(c=G)=>p('M-3.5,-11 L3.5,-11 L3.5,-3.5 L11,-3.5 L11,3.5 L3.5,3.5 L3.5,11 L-3.5,11 L-3.5,3.5 L-11,3.5 L-11,-3.5 L-3.5,-3.5Z',c,1.8),
 skull:(c=C)=>p('M0,-16 C10,-16 15,-9 15,-1 C15,5 12,8 9,9 L9,15 L-9,15 L-9,9 C-12,8 -15,5 -15,-1 C-15,-9 -10,-16 0,-16Z',c)+el(-6,-1,4,4.6,K)+el(6,-1,4,4.6,K)+p('M0,4 L2.4,9 L-2.4,9Z',K,1)+thin('M-4,12 L-4,15 M0,12 L0,15 M4,12 L4,15',K,1.2),
 target:()=>ci(0,0,18,C)+ci(0,0,12,R)+ci(0,0,6,C)+ci(0,0,2,R,1),
 quiver:()=>[-6,0,6].map((x,i)=>ln(`M${x},${-6} L${x+(i-1)*2},-22`,W,2)+p(`M${x+(i-1)*2},-26 L${x+(i-1)*2+3},-20 L${x+(i-1)*2-3},-20Z`,R,1.2)).join('')+p('M-10,-8 L10,-8 L8,22 L-8,22Z','#8a5a32')+thin('M-9,0 L9,0 M-8.4,12 L8.4,12',Y2,1.6),
 logs:()=>p('M-18,10 L14,-2 L17,3 L-15,15Z','#7a5230',1.8)+p('M18,10 L-14,-2 L-17,3 L15,15Z','#8a6038',1.8)+ci(-16.5,12.5,2.6,'#c8a070',1.2)+ci(16.5,12.5,2.6,'#c8a070',1.2),
 cloud:(c='#8a8e96')=>p('M-20,6 C-24,6 -24,-4 -18,-4 C-18,-12 -8,-14 -4,-8 C0,-16 14,-14 14,-6 C20,-8 24,0 20,6Z',c),
 anvil:()=>p('M-20,-12 L14,-12 C20,-12 22,-8 22,-6 L10,-4 L8,2 L4,4 L4,10 L12,16 L-12,16 L-4,10 L-4,4 L-10,2 L-14,-4 C-18,-6 -20,-8 -20,-12Z',S2)+thin('M-14,-8 L10,-8',S,2),
 candle:()=>p('M-6,-2 L6,-2 L6,20 L-6,20Z','#f2ead2')+p('M-10,20 L10,20 L10,24 L-10,24Z',Y2,1.6)+ln('M0,-2 L0,-6',K,1)+g(0,-14,0,.45,PT_flame()),
 mortar:()=>p('M-16,0 L16,0 C16,12 8,18 0,18 C-8,18 -16,12 -16,0Z','#8a8e96')+p('M-18,-3 L18,-3 L18,1 L-18,1Z','#a8acb4',1.6)+ln('M4,-2 L14,-20',W,3.4),
 moon:(c='#f4ecc8')=>p('M6,-20 C-8,-20 -16,-8 -16,2 C-16,14 -6,22 6,20 C-4,16 -8,8 -8,0 C-8,-10 -2,-18 6,-20Z',c),
 scarecrow:()=>ln('M0,-8 L0,26',W,3)+ln('M-20,0 L20,0',W,3)+p('M-14,-2 L14,-2 L10,12 L-10,12Z','#a87a3a')+thin('M-12,12 L-14,16 M-6,12 L-6,17 M6,12 L6,17 M12,12 L14,16 M-14,-2 L-18,6 M14,-2 L18,6','#e0c060',1.6)+ci(0,-12,6,'#e4cf96')+p('M-11,-15 L11,-15 L6,-17 L4,-24 L-4,-24 L-6,-17Z',N,1.6)+thin('M-3,-12 L-1,-10 M3,-12 L1,-10',K,1.4),
 drum:()=>p('M-18,-8 L18,-8 L16,16 L-16,16Z',R)+el(0,-8,18,5,'#e8d8b0')+thin('M-17,0 L-9,14 L0,0 L9,14 L17,0',Y,1.6)+ln('M-12,-22 L-4,-12',W,2.2)+ln('M14,-22 L6,-12',W,2.2),
 fork:()=>ln('M-6,-20 L-6,4 C-6,10 6,10 6,4 L6,-20',S,3)+ln('M0,10 L0,24',S,3.4),
 coda:(c=C)=>el(0,0,9,13,'none')+thin('M0,-13 C5,-13 9,-7 9,0 C9,7 5,13 0,13 C-5,13 -9,7 -9,0 C-9,-7 -5,-13 0,-13',c,3.6)+ln('M0,-22 L0,22 M-17,0 L17,0',c,2.4),
 hairpin:(c=C)=>ln('M14,-12 L-16,0 L14,12',c,3),
 hand:(c='#e8c49a')=>p('M-6,20 L-8,6 L-14,-4 C-15,-7 -11,-9 -9,-6 L-6,-1 L-6,-16 C-6,-19 -2,-19 -2,-16 L-2,-4 L-1,-19 C-1,-22 3,-22 3,-19 L3,-4 L5,-17 C5,-20 9,-20 9,-17 L8,-2 L11,-12 C11,-15 15,-14 14,-11 L12,4 C11,12 8,16 8,20Z',c),
 tracks:()=>[[-14,12,-20],[0,0,-10],[13,-13,0]].map(([x,y,r])=>g(x,y,r,.42,PT_paw())).join(''),
 gear:(c=S2)=>{let d='';for(let k=0;k<8;k++){const a=k*Math.PI/4,a1=a-.2,a2=a+.2,b1=a+.39-.2,b2=a+.39+.2;d+=(k?'L':'M')+(Math.cos(a1)*14).toFixed(1)+','+(Math.sin(a1)*14).toFixed(1)+'L'+(Math.cos(a1)*18).toFixed(1)+','+(Math.sin(a1)*18).toFixed(1)+'L'+(Math.cos(a2)*18).toFixed(1)+','+(Math.sin(a2)*18).toFixed(1)+'L'+(Math.cos(a2)*14).toFixed(1)+','+(Math.sin(a2)*14).toFixed(1)+'L'+(Math.cos(b1+.2)*14).toFixed(1)+','+(Math.sin(b1+.2)*14).toFixed(1)}return p(d+'Z',c)+ci(0,0,6,K,0)},
 rope:()=>ln('M-18,16 C-6,10 -2,4 -2,-2 C-2,-12 12,-14 14,-4 C16,6 4,10 -2,-2',W,3),
 burst:(c=F2,n=8)=>star(n,14,6,c),
 crack:()=>thin('M0,-14 L-4,-4 L3,2 L-2,14 M-4,-4 L-12,-2 M3,2 L12,6',K,2),
 slash:(c=C)=>p('M-20,14 C-8,4 6,-8 20,-16 C8,-4 -4,8 -20,14Z',c,1.6),
 arc:(c=C)=>p('M-22,6 C-14,-14 14,-20 24,-6 C12,-12 -8,-8 -22,6Z',c,1.6),
 bolt:(c=F2)=>p('M4,-22 L-10,2 L-1,2 L-6,22 L10,-4 L1,-4Z',c,1.8),
 chain:()=>[-12,0,12].map((x,i)=>el(x,0,7.5,4.6,'none',i%2?0:0)+thin(`M${x-7.5},0 C${x-7.5},-6 ${x+7.5},-6 ${x+7.5},0 C${x+7.5},6 ${x-7.5},6 ${x-7.5},0`,S2,2.6)).join(''),
 hood:()=>p('M0,-20 C12,-20 18,-8 18,6 L18,20 L-18,20 L-18,6 C-18,-8 -12,-20 0,-20Z','#4a5a3a')+p('M0,-12 C7,-12 10,-4 10,4 L10,12 L-10,12 L-10,4 C-10,-4 -7,-12 0,-12Z',N,1.6)+ci(-4,2,1.4,F2,0)+ci(4,2,1.4,F2,0),
 tower:()=>p('M-12,22 L-12,-10 L12,-10 L12,22Z',S2)+p('M-15,-10 L15,-10 L15,-18 L10,-18 L10,-14 L5,-14 L5,-18 L-5,-18 L-5,-14 L-10,-14 L-10,-18 L-15,-18Z',S2)+p('M-4,22 L-4,12 C-4,8 4,8 4,12 L4,22Z',N,1.4),
 ring:(c=Y)=>ci(0,0,18,'none',ow+3)+`<circle r="18" fill="none" stroke="${c}" stroke-width="3"/>`,
 rays:(c=F2,n=12,r1=17,r2=27)=>{let s='';for(let k=0;k<n;k++){const a=k*2*Math.PI/n;s+=thin(`M${(Math.cos(a)*r1).toFixed(1)},${(Math.sin(a)*r1).toFixed(1)} L${(Math.cos(a)*r2).toFixed(1)},${(Math.sin(a)*r2).toFixed(1)}`,c,2.4)}return s},
 lines:(c=C)=>thin('M-20,-8 L-8,-8 M-24,0 L-10,0 M-20,8 L-8,8',c,2.4),
 mountain:()=>p('M-24,18 L-8,-10 L0,2 L8,-16 L24,18Z','#8a8e96')+p('M8,-16 L13,-6 L9,-8 L6,-4 L3,-8Z','#f2f4f6',1.2),
 ground:()=>p('M-24,10 L24,10 L24,15 L-24,15Z','#6a5a44',1.6),
 tusk:()=>p('M-6,10 C-10,0 -6,-14 6,-18 C0,-10 -2,0 4,10Z','#f6f0de'),
 fang:()=>p('M-16,-8 L16,-8 L12,-2 L9,10 L6,-2 L2,-2 L0,6 L-2,-2 L-6,-2 L-9,10 L-12,-2Z','#f6f0de',1.6),
 lips:()=>p('M-16,0 C-10,-8 -4,-8 0,-5 C4,-8 10,-8 16,0 C10,8 -10,8 -16,0Z',P)+thin('M-14,0 C-6,2 6,2 14,0',K,1.6),
 feather:(c=C)=>p('M14,-22 C2,-18 -10,-4 -12,10 L-16,20 L-10,12 C4,10 14,-4 14,-22Z',c)+thin('M-14,18 C-4,4 4,-6 12,-18',K,1.2),
 ankh:(c=Y)=>ln('M0,-4 C-8,-10 -6,-22 0,-22 C6,-22 8,-10 0,-4 L0,22 M-10,4 L10,4',c,3),
 rstone:(c='#7a8290',g_='#9fe0ff')=>p('M-11,-19 C-4,-24 6,-23 11,-17 L13,16 C8,22 -8,23 -13,17Z',c)+ln('M-3,-12 L3,-4 L-3,4 L3,12',g_,2.8),
 scroll:()=>p('M-14,-16 L12,-16 L12,14 L-14,14Z','#efe2bc')+p('M-17,-19 C-12,-19 -12,-13 -17,-13 C-20,-13 -20,-19 -17,-19Z M12,-19 C17,-19 17,-13 12,-13','#d8c48c',1.4)+thin('M-9,-8 L7,-8 M-9,-2 L7,-2 M-9,4 L3,4',N,1.4),
};
function PT_flame(o,i){return PT.flame(o,i)}function PT_paw(c){return PT.paw(c)}
/* ---------- one emblem per skill ---------- */
const D_=()=>PT.dagger(),SP_=()=>PT.spear(),ST4=()=>star(4,11,3.2,S,-90),
 TSH=(f='#8a2a20')=>p('M-13,-22 L13,-22 L13,8 C13,17 6,22 0,25 C-6,22 -13,17 -13,8Z',f)+p('M-13,-22 L13,-22 L13,-17 L-13,-17Z',Y2,1.4)+ci(0,-2,4.6,S)+thin('M0,-17 L0,-7 M0,3 L0,22',K,1),
 CAT_=()=>p('M-16,-19 L-9,-9 L9,-9 L16,-19 L18,-3 C18,7 10,12 0,12 C-10,12 -18,7 -18,-3Z','#c89a5a')+p('M-13,-15 L-9.5,-9.5 L-14,-8Z','#8a6a3a',1.2)+p('M13,-15 L9.5,-9.5 L14,-8Z','#8a6a3a',1.2)+thin('M-15,-2 L-10,-1 M15,-2 L10,-1 M-3,-9 L-2,-4 M3,-9 L2,-4','#5a3a1a',1.6)+el(0,6,7.5,5.5,'#f0dcb8')+p('M-2.6,2.4 L2.6,2.4 L0,5.6Z','#3a2218',1)+el(-7,-2,2.6,1.9,'#e8c040')+el(7,-2,2.6,1.9,'#e8c040')+p('M-6.6,8 L-3,9 L-5.4,26Z','#fbf6e6',1.5)+p('M6.6,8 L3,9 L5.4,26Z','#fbf6e6',1.5),
 KEY_=()=>ci(0,-14,7,Y)+ci(0,-14,2.8,N,1.2)+p('M-2,-7 L2,-7 L2,20 L-2,20Z',Y)+p('M2,10 L9,10 L9,14 L2,14Z',Y,1.6)+p('M2,16 L7,16 L7,20 L2,20Z',Y,1.6),
 QM_=(c=V)=>ln('M-8,-9 C-8,-22 10,-22 10,-9 C10,-1 0,-2 0,8',c,4.2)+ci(0,18,3,c);
const E={
 // Captain
 herald:g(32,38,0,.95,PT.helm()+PT.plume()),
 valiant:g(28,36,-35,1,PT.sword())+g(44,18,0,.7,PT.burst(Y)),
 htrain:g(26,38,0,.85,PT.helm()+PT.plume())+g(49,40,0,.75,PT.chev(Y)),
 archer:g(32,34,0,1,PT.quiver()),
 courage:g(32,32,0,1,PT.rays(Y,10,17,26))+g(32,34,0,1,PT.fist()),
 rallycry:g(30,34,0,1,PT.horn())+g(48,48,0,.7,PT.plus()),
 telling:g(32,24,180,.8,PT.sword())+g(32,46,0,.85,PT.burst(R2,10))+g(32,46,0,.85,PT.crack()),
 lead:g(32,30,0,1.15,PT.pennant(B))+g(14,48,0,.65,PT.chev(Y)),
 wound:g(28,30,-40,.9,PT.dagger())+g(44,40,0,.9,PT.drop(R))+g(36,52,0,.55,PT.drop(R)),
 standard:g(33,33,0,.9,PT.banner(R,g(3,-8,0,.45,PT.crown(Y)))),
 shout:g(20,32,0,.8,PT.fist('#e8c49a'))+g(42,32,0,.9,PT.waves(F2)),
 thrust:g(36,32,90,1,PT.spear())+g(30,32,0,1,PT.lines(C)),
 rally:g(32,22,0,.85,PT.crown(Y))+g(32,44,0,.8,PT.chev(G)),
 fury:g(32,30,0,1.05,PT.flame(R2,F))+g(32,38,0,.62,PT.fist()),
 heir:g(32,36,0,1,PT.crown(Y))+g(32,13,0,.55,star(5,12,5,F2)),
 kingsban:g(32,32,0,1.1,PT.ring(Y))+g(32,32,0,.72,PT.banner(B,g(3,-8,0,.45,PT.crown(Y)))),
 // Guardian
 bash:g(36,34,0,.95,PT.shield('#c9a24e'))+g(14,26,0,.6,PT.burst(F2,7))+g(20,44,0,.45,PT.burst(F2,6)),
 taunt:g(32,32,45,1,PT.sword())+g(32,32,-45,1,PT.sword(S2)),
 sweep:g(32,36,0,1,PT.arc(I))+g(42,24,-60,.8,PT.sword()),
 breath:g(32,32,0,1,PT.swirl(I))+g(48,48,0,.6,PT.plus()),
 wall:g(18,34,0,.62,PT.shield('#9a7a3c'))+g(46,34,0,.62,PT.shield('#9a7a3c'))+g(32,32,0,.74,PT.shield('#d8b25e')),
 smash:g(32,24,0,.75,PT.shield('#c9a24e'))+g(32,48,0,1,PT.ground())+g(32,46,0,1,thin('M-24,0 C-16,-6 -10,-6 -6,0 M24,0 C16,-6 10,-6 6,0 M-28,-6 C-20,-14 -12,-14 -8,-8 M28,-6 C20,-14 12,-14 8,-8',F2,2.2)),
 unbreak:g(32,36,0,1,PT.anvil())+g(32,14,0,.5,star(4,14,4,'#ffffff')),
 cleave:g(32,30,0,1,PT.axe())+g(26,46,0,.8,PT.crack()),
 overpower:g(32,34,0,1,PT.hammer())+g(48,46,0,.7,PT.burst(F2,6)),
 berserk:g(32,32,0,1.25,PT.flame(R,R2))+g(32,36,0,.9,PT.skull('#f3e6c4')),
 devast:g(34,30,30,1,PT.great())+g(16,48,0,.8,PT.burst(R2,9)),
 swind:g(30,30,0,1,PT.swirl(G))+g(46,46,0,.6,PT.heart(R)),
 execute:g(28,26,-30,.9,PT.axe())+g(32,50,0,1,p('M-18,-4 L18,-4 L18,6 L-18,6Z','#7a5230'))+g(32,46,0,1,thin('M-10,-4 L-8,-1',K,1)),
 heavy:g(32,30,0,1,PT.hammer())+g(32,50,0,.7,p('M-12,-6 L0,4 L12,-6 L12,0 L0,10 L-12,0Z',Y,1.6)),
 whirl:g(32,32,0,1.1,PT.cyc(I))+g(32,32,45,.72,PT.sword()),
 titan:g(32,22,0,1,PT.fist('#c8a080'))+g(32,48,0,1,PT.ground())+g(32,52,0,.8,thin('M-20,-4 L-12,2 L-6,-2 M20,-4 L12,2 L6,-2',F2,2.2)),
 // Ranger
 poison:g(30,32,45,1,PT.arrow(44,G,G2))+g(46,46,0,.7,PT.drop(G)),
 swift:g(36,32,0,1,PT.bow())+g(36,32,90,1,PT.arrow(40))+g(10,32,0,.7,PT.lines(C)),
 keen:g(32,32,0,1,PT.eye(G2))+g(32,32,0,1,thin('M0,-26 L0,-14 M0,14 L0,26 M-27,0 L-23,0 M23,0 L27,0',Y,2)),
 firearrow:g(30,34,45,1,PT.arrow(40,S,R))+g(44,20,45,.5,PT.flame()),
 split:[-30,0,30].map(r=>g(32,56,r,1,g(0,-20,0,1,PT.arrow(40)))).join(''),
 respite:g(32,46,0,.9,PT.logs())+g(32,28,0,.8,PT.flame()),
 heartsk:g(32,34,0,1,PT.heart(R))+g(32,32,45,1,PT.arrow(50)),
 eagle:g(28,30,0,1,PT.wing())+g(44,44,0,.55,PT.eye(Y)),
 marcher:g(30,32,0,1,PT.bow())+g(46,18,0,.6,star(5,12,5,Y)),
 firerain:g(32,18,0,1,PT.cloud('#5a4a4a'))+[16,32,48].map((x,i)=>g(x-4,42+(i%2)*6,20,.4,PT.flame())).join(''),
 trap:g(32,34,0,1.2,PT.jaws()),
 barbed:g(32,32,45,1,PT.arrow(46,S2,Y2))+g(32,32,45,1,thin('M-5,-12 L-9,-8 M5,-12 L9,-8 M-5,-6 L-9,-2 M5,-6 L9,-2',K,1.8))+g(46,46,0,.55,PT.drop(R)),
 snare:g(26,36,45,1,PT.arrow(40))+g(38,36,0,.8,PT.rope()),
 decoy:g(32,30,0,1,PT.scarecrow()),
 merciful:g(32,32,0,1,PT.target())+g(40,24,45,.85,PT.arrow(40)),
 trapcraft:g(32,32,0,1.2,PT.gear(S2))+g(32,34,0,.6,PT.jaws()),
 hunt:g(32,32,0,1.25,PT.tracks()),
 wildnet:g(32,34,0,1,PT.net())+g(32,30,0,.45,PT.leaf(G)),
 // Lore-master
 fire:g(32,32,0,1.1,PT.flame()),
 frost:g(32,32,0,1.1,PT.flake()),
 flash:g(32,32,0,1,PT.rays(F2,12,14,26))+g(32,32,0,.85,p('M-21,0 C-12,-12 12,-12 21,0 C12,12 -12,12 -21,0Z',C)+thin('M-21,0 C-12,8 12,8 21,0 M-10,4 L-12,9 M0,6 L0,11 M10,4 L12,9',K,1.6)),
 wolf:g(32,32,0,1,PT.wolf()),
 ancient:g(32,36,0,1,PT.book())+g(32,16,0,.5,star(6,12,5,V)),
 herbs:g(30,40,0,1,PT.mortar())+g(18,18,-30,.7,PT.leaf(G)),
 embers:g(32,52,0,1,PT.ground())+[[18,40,.42],[32,32,.55],[46,40,.42]].map(([x,y,s])=>g(x,y,0,s,PT.flame(R2,F))).join('')+[[12,22],[50,20],[26,14],[40,18]].map(([x,y])=>ci(x,y,1.8,F2,1)).join(''),
 sunlance:g(19,19,0,.62,PT.sun(8))+g(38,38,-45,.9,p('M0,-24 L4,-14 L2,24 L-2,24 L-4,-14Z',F2)),
 kindle:g(32,32,0,1,PT.candle()),
 winter:g(26,32,0,1,PT.swirl(I))+g(46,18,0,.38,PT.flake())+g(48,44,0,.3,PT.flake()),
 mend:g(32,34,0,1,PT.paw(C))+g(48,48,0,.6,PT.plus()),
 boar:g(32,28,0,1.15,CAT_()),
 savage:g(32,32,0,1,PT.claws(C)),
 bear:g(32,32,0,1,PT.bear()),
 feral:g(32,26,0,1.1,PT.flame(R2,F))+g(32,40,0,.7,PT.paw(C)),
 callwild:g(32,28,0,1,PT.moon())+g(42,42,0,.52,PT.wolf())+g(18,48,0,.38,PT.paw(C)),
 // Minstrel
 pierce:g(26,34,0,1,PT.note(C))+g(42,30,0,.8,PT.bolt(F2)),
 dirge:g(28,34,0,.9,PT.skull())+g(46,28,0,.7,PT.note(V)),
 heal:g(28,34,0,1,PT.note(C))+g(46,46,0,.6,PT.heart(R)),
 ballad:g(22,34,0,.9,PT.note(Y))+g(42,32,20,.8,PT.sword()),
 coda:g(32,32,0,1,PT.coda(F2)),
 cry:g(32,32,0,1,star(8,22,9,F2))+g(32,34,0,.6,PT.note('#7a3a10')),
 crescendo:g(28,40,0,1,PT.hairpin(Y))+g(46,20,0,.55,PT.note(C)),
 discord:g(32,32,0,1,thin('M-24,0 L-18,-10 L-12,8 L-6,-14 L0,10 L6,-8 L12,12 L18,-6 L24,4',V,3.2))+g(16,46,0,.45,PT.note(C))+g(48,18,15,.45,PT.note(C)),
 voice:g(32,36,0,1,PT.fork())+g(14,20,0,.6,PT.waves(C))+g(50,20,180,.6,PT.waves(C)),
 chorus:g(32,40,0,.9,PT.notes2(C))+g(32,14,0,.5,PT.crown(Y)),
 refrain:g(32,32,0,1,PT.lute())+g(48,48,0,.55,PT.plus()),
 chord:[-10,0,10].map((y,i)=>g(32,32+y,0,1,el(i%2?-4:4,0,7,4.6,C,-20))).join('')+g(32,32,0,1,ln('M10,-12 L10,18',C,2.4))+g(14,14,0,.55,PT.plus()),
 ward:g(32,34,0,1,PT.shield('#8fb0d0'))+g(32,30,0,.6,PT.note(C)),
 healer:g(32,34,0,1,PT.hand())+g(32,8,0,.42,PT.plus()),
 anthem:g(32,36,0,1,PT.drum()),
 hymn:g(41,30,0,.8,PT.wing(C))+g(23,30,0,1,'<g transform="scale(-.8 .8)">'+PT.wing(C)+'</g>')+g(32,40,0,.6,PT.heart(R)),
 twin:g(23,32,-18,.92,PT.sword())+g(41,32,18,.92,PT.sword(S2)),
 lowcut:g(32,24,115,.9,PT.sword())+g(32,48,180,.75,PT.chev(I2)),
 bladewhirl:g(32,32,0,1.12,PT.cyc(C))+g(32,32,90,.62,PT.sword())+g(32,32,0,.62,PT.sword(S2)),
 camp:g(26,34,0,1,p('M-20,18 L0,-20 L20,18Z','#c8a878')+p('M-6,18 L0,2 L6,18Z',N,1.6)+thin('M0,-20 L0,-26',W2,2.4))+g(50,44,0,.5,PT.flame()),
 throwk:g(34,30,45,1.55,D_())+g(15,48,-45,.6,PT.lines(C)),
 throwk_h:g(34,30,35,.9,PT.axe())+g(13,50,-45,.6,PT.lines(C)),
 poisonbl:g(28,30,-30,1.55,D_())+g(47,45,0,.75,PT.drop(G)),
 sneak:g(32,26,0,.9,PT.hood())+g(32,50,90,1.15,D_()),
 flurry:g(18,34,-25,1.3,D_())+g(32,30,0,1.3,D_())+g(46,34,25,1.3,D_()),
 envenom:g(32,32,0,1.65,PT.drop(G))+g(32,37,0,.5,PT.skull()),
 shadowed:g(32,28,0,1.05,PT.hood())+g(32,52,0,.5,PT.eye()),
 garrotte:g(32,32,0,1,PT.rope())+g(32,34,0,.55,PT.skull(C)),
 smoke:g(32,30,0,1.1,PT.cloud())+g(32,46,0,.5,PT.burst(F2,6)),
 venom:g(32,26,0,.9,PT.fang())+g(32,50,0,.65,PT.drop(G)),
 shadowstrike:g(30,30,0,1.05,PT.moon())+g(36,36,45,1.6,D_()),
 riddle:g(32,30,0,1.15,QM_()),
 fan:[-50,-25,0,25,50].map(a=>g(32,50,a,1,g(0,-24,0,1.15,D_()))).join(''),
 fan_h:[-40,0,40].map(a=>g(32,54,a,1,g(0,-24,0,.55,PT.axe()))).join(''),
 caltrops:g(20,42,10,1,ST4())+g(44,44,-15,1,ST4())+g(32,20,25,1,ST4()),
 tumble:g(32,32,0,1.05,PT.cyc(C))+g(32,32,0,.5,PT.wing()),
 lightf:g(26,36,0,.9,PT.hand())+g(47,22,30,.72,KEY_()),
 bladestorm:g(32,16,0,.78,PT.cloud())+[16,32,48].map(x=>g(x,44,180,1.15,D_())).join(''),
 bladestorm_h:g(32,16,0,.78,PT.cloud())+[18,32,46].map(x=>g(x,46,180,.42,PT.axe())).join(''),
 jab:g(34,30,45,1.05,SP_())+g(14,50,-45,.55,PT.lines(C)),
 javelin:g(32,32,60,1.05,SP_())+g(16,48,0,.42,PT.wing()),
 bleedcut:g(28,30,-35,1,SP_())+g(47,46,0,.85,PT.drop(R)),
 sbash:g(36,32,0,1,TSH())+g(12,20,0,.55,PT.burst(F2,7))+g(16,46,0,.4,PT.burst(F2,6)),
 bcry:g(28,34,0,1,PT.horn())+g(50,20,-40,.7,PT.waves(F2)),
 phalanx:[-17,0,17].map(x=>g(32+x,32,0,.62,TSH(x?'#6a2018':'#8a2a20'))).join(''),
 impale:g(32,32,90,1.15,SP_())+g(40,32,0,.55,PT.skull()),
 towerw:g(32,31,0,1.18,TSH('#3a5a7a')),
 sweepw:g(32,32,0,1.1,PT.cyc(Y))+g(32,32,70,.8,SP_()),
 unyield:g(32,38,0,.95,TSH())+g(32,12,0,.6,PT.crown()),
 pinjav:g(32,26,180,1,SP_())+g(32,52,0,1,el(0,0,16,5,'none')),
 strongarm:g(28,34,0,1.05,PT.fist())+g(50,22,40,.62,SP_()),
 volley:[-13,0,13].map(x=>g(32+x,32,35,.85,SP_())).join(''),
 piercej:g(32,32,90,1.2,SP_())+g(20,32,0,1,el(0,0,4,9,'none'))+g(40,32,0,1,el(0,0,4,9,'none')),
 javstorm:g(32,15,0,.78,PT.cloud())+[18,32,46].map(x=>g(x,44,180,.7,SP_())).join('')
};
/* categories set the tile colour */
const CAT={atk:['#a8361a','#3c1208','#ffb38a'],heal:['#3a8a32','#0e2a0c','#b8f0a0'],buff:['#a8801e','#352406','#ffe08a'],ally:['#2f6aa8','#0b1c34','#a8d4ff'],trick:['#6e3a9a','#1c0c2c','#dcb8ff'],pas:['#5a606c','#17191e','#d4d8e0'],virt:['#3a64a6','#0b1834','#f2d58a']};
const catOf=s=>s.virt?'virt':s.pas?'pas':({Heal:'heal',Buff:'buff',Defence:'buff',Summon:'ally',Command:'ally',Trick:'trick',Camp:'heal'})[s.t]||'atk';
let uid=0;
function skIcon(s,mode){const c=CAT[catOf(s)],id='sg'+(uid++),em=(typeof thrH==='function'&&thrH()&&E[s.id+'_h'])||E[s.id]||g(32,32,0,1,PT.burst(C));
 if(mode==='hud')return `<svg class="ski" viewBox="0 0 64 64"><defs><radialGradient id="${id}" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></radialGradient></defs><circle cx="32" cy="32" r="32" fill="url(#${id})"/>${g(32,32,0,.8,g(-32,-32,0,1,em))}</svg>`;
 const pas=!!s.pas,fr=pas?`<circle cx="32" cy="32" r="30" fill="url(#${id})" stroke="#0c0a08" stroke-width="2"/><circle cx="32" cy="32" r="27.5" fill="none" stroke="${c[2]}" stroke-opacity=".55" stroke-width="1.4"/>`:`<rect x="2" y="2" width="60" height="60" rx="9" fill="url(#${id})" stroke="#0c0a08" stroke-width="2"/><rect x="4.8" y="4.8" width="54.4" height="54.4" rx="7" fill="none" stroke="${c[2]}" stroke-opacity=".55" stroke-width="1.4"/>`;
 return `<svg class="ski" viewBox="0 0 64 64"><defs><radialGradient id="${id}" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></radialGradient></defs>${fr}${g(32,32,0,pas?.78:.88,g(-32,-32,0,1,em))}</svg>`}
/* item emblems for crafting materials, healer's tonics and armourer's chests */
const MT={ore:['#d08040','#8a96a8','#9fd8ff'],herb:['#f4f0dc','#b090e0','#f0e070'],wood:['#c8a878','#9a5a30','#4a3a34'],hide:['#b0844e','#7a5030','#4a3a2a']};
function MATSVG(k,t){t=t||0;let b='';
 if(k==='ore')b=p('M10,46 L14,28 L28,18 L44,20 L54,34 L50,48 L30,54Z','#7a7a80')+p('M14,28 L28,18 L30,34 L18,40Z','#9a9aa0',1.6)+[[24,30,-20],[36,26,10],[42,40,30],[28,42,-5]].map(([x,y,r])=>g(x,y,r,.42,p('M0,-14 L6,0 L0,12 L-6,0Z',MT.ore[t]))).join('');
 if(k==='herb')b=[-14,-5,5,14].map((x,i)=>g(32+x,44,x*2,.62,PT.leaf(i%2?'#5ea04a':'#7fd06a'))).join('')+[[22,22],[32,16],[42,22]].map(([x,y])=>ci(x,y,4.4,MT.herb[t],1.6)+ci(x,y,1.6,'#e0a020',0)).join('')+ln('M24,58 L40,58',W2,3);
 if(k==='wood')b=p('M8,40 L44,22 L52,32 L16,50Z',MT.wood[t])+el(48,27,6,7,'#e8d0a0',-27)+thin('M46,24 A4,5 -27 1 1 50,30',W2,1.2)+p('M10,52 L40,38 L46,46 L16,58Z',MT.wood[t],1.8)+el(43,42,4.5,5,'#e8d0a0',-27);
 if(k==='hide')b=p('M14,14 C20,18 26,12 32,14 C38,12 44,18 50,14 C52,24 48,30 52,38 C48,44 50,50 44,54 C38,50 26,50 20,54 C14,50 16,44 12,38 C16,30 12,24 14,14Z',MT.hide[t])+thin('M22,22 C28,26 36,26 42,22 M20,34 C28,38 36,38 44,34',K,1.2);
 if(k==='flux')b=p('M16,24 L48,24 L52,54 L12,54Z','#c8b890')+p('M14,20 L50,20 L48,26 L16,26Z','#a89870',1.6)+ci(32,40,6,'#f4f4f0',1.6)+thin('M24,24 C26,16 38,16 40,24',W2,1.6);
 if(k==='vial')b=[18,32,46].map(x=>p(`M${x-5},22 L${x+5},22 L${x+5},46 C${x+5},52 ${x-5},52 ${x-5},46Z`,'#cfe8f0')+p(`M${x-4},16 L${x+4},16 L${x+4},22 L${x-4},22Z`,W2,1.4)).join('');
 if(k==='vellum')b=p('M14,14 L46,14 L50,50 L18,50Z','#f0e4c4')+p('M46,14 C52,14 52,22 46,22','#d8c48c',1.4)+thin('M20,24 L42,24 M21,32 L43,32 M22,40 L38,40',N,1.4);
 if(k==='string')b=thin('M32,32 m-16,0 a16,16 0 1,0 32,0 a16,16 0 1,0 -32,0 M32,32 m-11,0 a11,11 0 1,0 22,0 a11,11 0 1,0 -22,0 M32,32 m-6,0 a6,6 0 1,0 12,0 a6,6 0 1,0 -12,0','#e8dcc0',3)+thin('M48,32 L56,48','#e8dcc0',3);
 if(k==='varnish')b=p('M20,26 L44,26 L46,54 L18,54Z','#c88a30')+p('M24,16 L40,16 L44,26 L20,26Z','#8a5a20',1.6)+thin('M24,36 C28,40 36,40 40,36','#ffe0a0',1.8);
 if(k==='thread')b=p('M22,14 L42,14 L40,20 L24,20Z',W2,1.6)+p('M24,20 L40,20 L40,44 L24,44Z','#e8e0d0')+p('M22,44 L42,44 L40,50 L24,50Z',W2,1.6)+thin('M24,26 L40,24 M24,32 L40,30 M24,38 L40,36',K,1)+thin('M40,30 C50,32 52,44 44,52','#e8e0d0',1.6);
 if(k==='tonic')b=p('M26,12 L38,12 L38,22 C48,26 50,36 48,44 C46,54 18,54 16,44 C14,36 16,26 26,22Z','#e8d8d0')+p('M18,38 C26,34 38,42 46,38 C46,50 18,52 18,38Z',['#e08a7a','#e07060','#d85a4a','#c84a3a','#c03a3a','#b02a2a'][t])+p('M25,8 L39,8 L39,13 L25,13Z',W2,1.4);
 if(k==='chest')b=p('M10,30 L54,30 L54,54 L10,54Z','#8a5a30')+p('M10,30 C10,16 54,16 54,30Z','#a06a38')+[[10,30,54,34],[10,48,54,52]].map(([a,b_,c,d])=>p(`M${a},${b_} L${c},${b_} L${c},${d} L${a},${d}Z`,['#8a8e96','#c08040','#c8ccd4','#f2c14e','#bfe0f0','#ffe08a'][t],1.4)).join('')+p('M28,32 L36,32 L36,42 L28,42Z',['#8a8e96','#c08040','#c8ccd4','#f2c14e','#bfe0f0','#ffe08a'][t],1.6)+ci(32,37,1.6,K,0);
 if(k.startsWith('scr_')){const SC={war:['#b8321e','#7a1a0c'],ward:['#2f6aa8','#163a66'],keen:['#c89a1e','#7a5a0c'],swift:['#3a8a4a','#1a4a24']}[k.slice(4)]||['#8a5a2a','#4a2a10'],edge=['#d8c48c','#d8c48c','#e0c070','#f2c14e','#bfe0f0','#ffe08a'][t];
  b=p('M17,15 L47,15 C49,28 46,38 48,51 L18,51 C16,38 19,28 17,15Z','#f2e4c0')+thin('M23,24 L42,24 M23,30 L42,30 M23,36 L37,36',['#8a6a3a','#8a6a3a','#7a5a2a','#6a4a1a','#3a5a7a','#7a4a10'][t],1.5)
   +p('M13,10 L51,10 C55,10 55,18 51,18 L13,18 C9,18 9,10 13,10Z',edge,1.6)+ci(13,14,3.4,'#a88a4a',1.2)+ci(51,14,3.4,'#a88a4a',1.2)
   +p('M15,48 L49,48 C53,48 53,56 49,56 L15,56 C11,56 11,48 15,48Z',edge,1.6)+ci(15,52,3.4,'#a88a4a',1.2)+ci(49,52,3.4,'#a88a4a',1.2)
   +p('M37,47 L34,60 L38.5,57 L42,61 L43,47Z',SC[1],1.2)+ci(40,43,6.4,SC[0],1.6)+ci(40,43,3.2,'none',1)+thin('M38,41.5 L42,44.5 M42,41.5 L38,44.5',SC[1],1.2)}
 return `<svg class="iic" viewBox="0 0 64 64">${b}</svg>`}
window.MATSVG=MATSVG;window.skIcon=skIcon;window.skCat=catOf;window.SKCAT=CAT;
window.SKI_CHECK=()=>{const seen={},dup=[];for(const k in E){const v=E[k];if(seen[v])dup.push(k+'='+seen[v]);else seen[v]=k}return{n:Object.keys(E).length,dup}};
window.SKI_IDS=Object.keys(E);
/* v10.21: emblems for new skills, built from the same parts: [part, x, y, turn, scale, ...the part's own arguments] */
window.SKI_ADD=(id,parts)=>{if(E[id])return;E[id]=parts.map(([k,x,y,r,sc,...a])=>PT[k]?g(x,y,r,sc,PT[k](...a)):'').join('')};
})();
