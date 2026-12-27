/* deeps2.js: the insides of the delves and caves in the new look (world pass round 6, 10 Dec 2026), after the user's six pictures of
   dungeon halls, crypt chambers, deep caverns, the glimmering deep, mine shafts and frozen delves: dressed stone with pilasters, plinths and
   cornices, ribs and arches over the halls, great banded piers, barred alcoves, iron-caged torches on brackets, braziers on tripods, fire-bowls
   hung on chains, cobwebs, a throne on a dais; timber frames, lanterns, carts and scaffolds in the mines; a roof of rock with stalactites,
   rock masses, glowing caps and crystals in the caves.
   Every builder returns a geometry (position, normal, colour) about its own origin, y 0 on the floor; things set on a wall face +z, the wall
   at z 0. The game places them, lights them (baked) and puts the flames in. It uses the kits of land2.js and camps2.js. */
(function(G){'use strict';
const L2=G.LAND2,C2=G.CAMPS2;if(!L2||!L2.kit||!C2||!C2.kit)return;
const {Out,crag,rngf,add,sub,mul,dot,cross,len,nrm,mix,scl}=L2.kit;
const {face,sheet,log,box,lathe,lump,rotf,C,BONE,IRON,IRONL,EMBER,ICE,SNOW,ROPE,crate,barrel}=C2.kit;
const WOOD=C('#5a4028'),WOODD=C('#3e2c1c'),COAL=C('#2a1a12');
const CACHE={};function cached(k,f){return CACHE[k]||(CACHE[k]=f())}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const shade=(c,r,a)=>scl(c,1+(r()*2-1)*(a||.08));

/* ---- fire ---- */
/* a torch in an iron cage on a bracket: a plate on the wall, an arm and a strut, a haft leaning out, the cage flaring open; flame at (0,2.62,.5) */
function torch(){return cached('torch',()=>{const o=Out(),r=rngf(3);
 box(o,r,[0,2.1,.025],[.14,.42,.05],[0,0,0],IRON,{jt:0,nobot:true});
 log(o,r,[0,2.2,.04],[0,2.24,.44],.03,.03,4,IRON,{jt:0});log(o,r,[0,1.94,.04],[0,2.16,.38],.022,.022,4,IRON,{jt:0});
 log(o,r,[0,1.86,.43],[0,2.42,.5],.04,.05,5,WOOD,{capB:false});
 for(let i=0;i<5;i++){const a=i/5*6.283;log(o,r,[Math.cos(a)*.06,2.3,.5+Math.sin(a)*.06],[Math.cos(a)*.17,2.6,.5+Math.sin(a)*.17],.014,.014,3,IRON,{jt:0,capB:false})}
 lathe(o,r,[0,2.58,.5],[[0,.17],[.04,.18]],5,IRON,{});lathe(o,r,[0,2.29,.5],[[0,.07],[.03,.07]],5,IRON,{});lump(o,r,[0,2.42,.5],[.1,.07,.1],EMBER,6,1);
 return o.geo()})}
const TORCH_FL=[0,2.62,.5];
/* an iron fire-basket on three legs (tall: a stand for halls; else squat); flame at (0,top,0) */
function brazier(tall){return cached('braz'+(tall?1:0),()=>{const o=Out(),r=rngf(tall?5:7),H=tall?1.45:.85,R0=tall?.5:.48;
 for(let i=0;i<3;i++){const a=i/3*6.283+.3,ca=Math.cos(a),sa=Math.sin(a);log(o,r,[ca*R0,.02,sa*R0],[ca*.2,H,sa*.2],.035,.03,4,IRON,{jt:0});lump(o,r,[ca*(R0+.05),.04,sa*(R0+.05)],[.07,.04,.07],IRON,5,1)}
 lathe(o,r,[0,H*.42,0],[[0,R0*.62],[.04,R0*.62]],8,IRON,{});
 lathe(o,r,[0,H,0],[[0,.16],[.1,.3],[.2,.42]],9,IRON,{top:COAL});for(let i=0;i<9;i++){const a=i/9*6.283;log(o,r,[Math.cos(a)*.4,H+.16,Math.sin(a)*.4],[Math.cos(a)*.5,H+.5,Math.sin(a)*.5],.016,.016,3,IRON,{jt:0})}
 lathe(o,r,[0,H+.47,0],[[0,.5],[.04,.51]],9,IRONL,{});lump(o,r,[0,H+.2,0],[.32,.1,.32],EMBER,9,1);for(let i=0;i<3;i++)log(o,r,[(r()-.5)*.4,H+.18,(r()-.5)*.4],[(r()-.5)*.4,H+.26,(r()-.5)*.4],.05,.05,5,WOODD,{capA:true});
 return o.geo()})}
const BRAZ_FL=t=>[0,(t?1.45:.85)+.36,0];
/* a fire-bowl hung on chains from the roof: a chain of links down len, three short chains to the bowl; flame at (0,-len-.05,0) */
function hangBowl(len_){return cached('hb'+len_.toFixed(1),()=>{const o=Out(),r=rngf(11),n=Math.max(2,Math.round(len_/.26));
 for(let k=0;k<n;k++){const y=-k*len_/n-.13;box(o,r,[0,y,0],k%2?[.05,.24,.14]:[.14,.24,.05],[0,0,0],IRON,{jt:0})}
 lathe(o,r,[0,-len_-.02,0],[[0,.08],[.06,.08]],6,IRONL,{});for(let i=0;i<3;i++){const a=i/3*6.283;log(o,r,[0,-len_-.05,0],[Math.cos(a)*.44,-len_-.75,Math.sin(a)*.44],.012,.012,3,IRON,{jt:0})}
 lathe(o,r,[0,-len_-1.0,0],[[0,.12],[.1,.32],[.24,.5],[.28,.52]],10,IRON,{top:COAL});lump(o,r,[0,-len_-.72,0],[.36,.08,.36],EMBER,9,1);return o.geo()})}

/* ---- stone ---- */
/* a pilaster against a wall: a moulded base, a shaft of blocks with a carved lozenge panel, a stepped capital; h high, w wide, d deep */
function pilaster(h,w,d,c,seed){const o=Out(),r=rngf(seed||13),lt=mix(c,C('#e8e0cc'),.16),dk=scl(c,.78);
 box(o,r,[0,.3,d/2+.02],[w+.26,.6,d+.14],[0,0,0],dk,{jt:.02,nobot:true});
 const top=h-.7,nb=3,bh=(top-.6)/nb;for(let k=0;k<nb;k++){const inset=k%2?.04:0;box(o,r,[0,.6+bh*(k+.5),d/2-inset/2],[w-inset*2,bh-.04,d-inset],[0,0,0],shade(c,r,.07),{jt:.025,nobot:true})}
 const py=Math.min(top-.9,2.6);box(o,r,[0,py,d+.01],[w*.62,.95,.05],[0,0,0],dk,{jt:0});
 {const q=[[0,py+.34],[w*.22,py],[0,py-.34],[-w*.22,py]];face(o,q.map(p=>[p[0],p[1],d+.05]),[0,0,1],lt,1)}
 box(o,r,[0,top+.16,d/2+.05],[w+.16,.32,d+.1],[0,0,0],lt,{jt:.02});box(o,r,[0,top+.48,d/2+.12],[w+.4,.32,d+.24],[0,0,0],c,{jt:.02});
 return o.geo()}
/* a beam across a ceiling, span long between two walls (x -span/2..span/2), its foot at y0, with a curved bracket springing from each end */
function rib(span,y0,dep,c,seed,br){const o=Out(),r=rngf(seed||17),dk=scl(c,.8),R=br===undefined?1.15:br;
 box(o,r,[0,y0+.28,0],[span,.56,dep],[0,0,0],c,{jt:.01});box(o,r,[0,y0+.02,0],[span-.1,.08,dep*.7],[0,0,0],dk,{jt:0});
 if(R>0)for(const s of[-1,1]){const cx=s*(span/2-R),cy=y0-R+.02,n=4;for(let i=0;i<n;i++){const t0=i/n*Math.PI/2,t1=(i+1)/n*Math.PI/2,P_=(t,rr)=>[cx+s*Math.sin(t)*rr,cy+Math.cos(t)*rr];
   const q=[P_(t0,R),P_(t1,R),[s*span/2,P_(t1,R)[1]],[s*span/2,P_(t0,R)[1]]],cc=shade(c,r,.06),z0=-dep/2+.04,z1=dep/2-.04,F=q.map(p=>[p[0],p[1],z1]),B=q.map(p=>[p[0],p[1],z0]);
   face(o,F,[0,0,1],cc,1);face(o,B,[0,0,-1],cc,1);face(o,[F[0],F[1],B[1],B[0]],[-s*Math.sin((t0+t1)/2),-Math.cos((t0+t1)/2),0],scl(cc,.9),1)}}
 return o.geo()}
/* a round arch of voussoirs in the plane z 0 (thickness th along z), springing at y ys, half-width hw, ring depth rd; with a keystone.
   wall: fill the spandrels up to y yt; jamb: pilaster strips under the springing */
function arch(hw,ys,rd,th,c,seed,yt,jamb){const o=Out(),r=rngf(seed||19),n=7,lt=mix(c,C('#e0d8c4'),.12),dk=scl(c,.72);
 for(let i=0;i<n;i++){const t0=Math.PI*(1-i/n),t1=Math.PI*(1-(i+1)/n),g=.01,key=i===3,R1=hw+rd*(key?1.18:1),P_=(t,rr)=>[Math.cos(t)*rr,ys+Math.sin(t)*rr],q=[P_(t0-g,hw),P_(t1+g,hw),P_(t1+g,R1),P_(t0-g,R1)],cc=key?lt:shade(c,r,.08),z1=th/2+.05,z0=-th/2-.05;
  const F=q.map(p=>[p[0],p[1],z1]),B=q.map(p=>[p[0],p[1],z0]),ctr=[Math.cos((t0+t1)/2)*(hw+R1)/2,ys+Math.sin((t0+t1)/2)*(hw+R1)/2,0];face(o,F,[0,0,1],cc,1);face(o,B,[0,0,-1],cc,1);
  for(let k=0;k<4;k++){if(k===1&&i<n-1||k===3&&i>0||k===2&&yt!==undefined&&!key)continue;const k2=(k+1)%4,fq=[F[k],F[k2],B[k2],B[k]],m=mul(add(add(fq[0],fq[1]),add(fq[2],fq[3])),.25);face(o,fq,sub(m,ctr),k===0?dk:cc,1)}}
 if(yt!==undefined){const W=hw+rd;for(let i=0;i<n;i++){const t0=Math.PI*(1-i/n),t1=Math.PI*(1-(i+1)/n),p0=[Math.cos(t0)*W,ys+Math.sin(t0)*W],p1=[Math.cos(t1)*W,ys+Math.sin(t1)*W];if(Math.min(p0[1],p1[1])>=yt-.02)continue;
   const fq=[[p0[0],p0[1]],[p1[0],p1[1]],[p1[0],yt],[p0[0],yt]];face(o,fq.map(p=>[p[0],p[1],th/2]),[0,0,1],c,1);face(o,fq.map(p=>[p[0],p[1],-th/2]),[0,0,-1],c,1)}
  box(o,r,[0,yt-.16,0],[2*W+.2,.32,th+.24],[0,0,0],lt,{jt:.01})}
 if(jamb)for(const s of[-1,1]){let y=0,k=0;while(y<ys-.05){const h=Math.min(ys-y,ys/2+.01),wide=k%2===0;box(o,r,[s*(hw+(wide?rd*.55:rd*.42)),y+h/2,0],[wide?rd*1.1:rd*.84,h-.03,th+(wide?.14:.08)],[0,0,0],shade(c,r,.07),{jt:.02});y+=h;k++}
  box(o,r,[s*(hw+rd*.5),ys-.1,0],[rd*1.3,.22,th+.2],[0,0,0],lt,{jt:.01})}
 return o.geo()}
/* a great square pier, w wide, h high: a moulded base, banded courses (every other one set back), a capital */
function pier(w,h,c,seed){const o=Out(),r=rngf(seed||23),lt=mix(c,C('#e8e0cc'),.15),dk=scl(c,.75);
 box(o,r,[0,.3,0],[w+.4,.6,w+.4],[0,0,0],dk,{jt:.015});box(o,r,[0,.68,0],[w+.2,.18,w+.2],[0,0,0],lt,{jt:.015});
 const top=h-.8;let y=.77,k=0;while(y<top-.1){const ch=Math.min(top-y,.62+.1*r()),ins=k%2?.08:0;box(o,r,[0,y+ch/2,0],[w-ins,ch-.035,w-ins],[0,0,0],shade(c,r,.07),{jt:.02});y+=ch;k++}
 box(o,r,[0,top+.13,0],[w+.14,.26,w+.14],[0,0,0],lt,{jt:.01});box(o,r,[0,top+.42,0],[w+.42,.32,w+.42],[0,0,0],c,{jt:.01});box(o,r,[0,top+.68,0],[w+.56,.2,w+.56],[0,0,0],dk,{jt:.01});
 return o.geo()}
/* a barred alcove on a wall: jambs, an arched head, a dark recess behind an iron grille with a ring */
function alcove(c,seed){return cached('alc'+seed+c.map(v=>v.toFixed(3)).join(),()=>{const o=Out(),r=rngf(seed||29),hw=1.0,ys=2.15,lt=mix(c,C('#e0d8c4'),.12);
 box(o,r,[0,ys/2+.4,.02],[2*hw,ys+.8,.04],[0,0,0],C('#060505'),{jt:0});{const q=[];for(let i=0;i<=8;i++){const t=Math.PI*i/8;q.push([Math.cos(t)*hw,ys+Math.sin(t)*hw])}for(let i=0;i<8;i++)face(o,[[0,ys,.025],[q[i][0],q[i][1],.025],[q[i+1][0],q[i+1][1],.025]],[0,0,1],C('#060505'),1)}
 put(o,arch(hw,ys,.42,.5,c,seed),[0,0,.25],0);for(const s of[-1,1]){let y=0,k=0;while(y<ys-.05){const h=Math.min(ys-y,ys/3+.01),wide=k%2===0;box(o,r,[s*(hw+(wide?.24:.18)),y+h/2,.25],[wide?.48:.36,h-.03,wide?.62:.54],[0,0,0],shade(c,r,.07),{jt:.02});y+=h;k++}}
 box(o,r,[0,.08,.3],[2*hw+.9,.16,.7],[0,0,0],lt,{jt:.02});
 const GZ=.16;for(let i=0;i<7;i++){const x=-hw+.14+i*(2*hw-.28)/6,yt=ys+Math.sqrt(Math.max(0,hw*hw-x*x))-.06;log(o,r,[x,.12,GZ],[x,yt,GZ],.028,.028,4,IRON,{jt:0})}
 for(const y of[.9,1.75,2.5]){const hx=y<ys?hw-.06:Math.sqrt(Math.max(0,hw*hw-(y-ys)*(y-ys)))-.06;log(o,r,[-hx,y,GZ+.03],[hx,y,GZ+.03],.025,.025,4,IRON,{jt:0})}
 lathe(o,r,[.42,1.15,GZ+.07],[[0,.09],[.03,.09]],6,IRONL,{});return o.geo()})}
/* a cobweb across a corner: threads from the corner out along both walls and down, rings of thread between them; the corner at the origin,
   the walls along +x (z 0) and +z (x 0), hanging below y 0 */
function cobweb(s,seed){const o=Out(),r=rngf(seed||31),wc=C('#d8d8d0'),wc2=C('#b8b8b0'),sp=[];
 for(let i=0;i<6;i++){const t=i/5,a=t*Math.PI/2,dirv=[Math.cos(a)*(.75+.25*Math.sin(t*3.1)),-(.35+.5*Math.sin(t*Math.PI)),Math.sin(a)*(.75+.25*Math.cos(t*3.1))];sp.push(nrm(dirv))}
 for(const d of sp)log(o,r,[0,0,0],mul(d,s),.016,.016,3,wc,{jt:0,capB:false});
 for(let k=1;k<=3;k++){const f=k/3.3;for(let i=0;i<sp.length-1;i++){const a=mul(sp[i],s*f),b=mul(sp[i+1],s*f*(.92+.14*r()));log(o,r,a,b,.013,.013,3,k%2?wc:wc2,{jt:0,capB:false})}}
 return o.geo()}
/* rubble: blocks fallen from the wall and smaller stones */
function rubble(c,seed){const o=Out(),r=rngf(seed||37);for(let i=0;i<3;i++)box(o,r,[(r()-.5)*1.2,.16+(i===2?.2:0),(r()-.5)*.9],[.5+.3*r(),.3+.1*r(),.4+.2*r()],[r()*.4,r()*3,r()*.4],shade(c,r,.1),{jt:.08});
 for(let i=0;i<7;i++)lump(o,r,[(r()-.5)*1.8,.06,(r()-.5)*1.4],[.1+.1*r(),.08,.1+.08*r()],shade(c,r,.12),7,1);return o.geo()}

/* ---- the lord's end of the hall ---- */
/* a dais: steps up from the front (+z), the top w by d at y st*.22; a carpet runs up it (col) */
function dais(w,d,st,c,carpet,seed){const o=Out(),r=rngf(seed||41),lt=mix(c,C('#e0d8c4'),.12);
 for(let k=0;k<st;k++){const y=(k+1)*.22,dd=d+(st-1-k)*.5*2;box(o,r,[0,y/2,0],[w+(st-1-k)*.6,y,dd],[0,0,0],k===st-1?lt:shade(c,r,.05),{jt:.01});box(o,r,[0,y-.02,dd/2-.02],[w+(st-1-k)*.6+.02,.06,.06],[0,0,0],scl(c,.7),{jt:0})}
 if(carpet){for(let k=0;k<st;k++){const y=(k+1)*.22+.008,dd=d+(st-1-k)*1.0,z0=k===st-1?-d/2+.3:dd/2-.5;box(o,r,[0,y,(z0+dd/2)/2],[1.3,.02,dd/2-z0],[0,0,0],carpet,{jt:0})}}
 return o.geo()}
/* a throne of stone: a high back with a pointed head, arms, a seat with a cushion; facing +z */
function throne(c,cush,seed){const o=Out(),r=rngf(seed||43),lt=mix(c,C('#e8e0cc'),.15),dk=scl(c,.72);
 box(o,r,[0,.25,0],[1.5,.5,1.2],[0,0,0],dk,{jt:.02});box(o,r,[0,.62,.05],[1.3,.24,1.05],[0,0,0],c,{jt:.02});box(o,r,[0,.8,.1],[1.0,.12,.82],[0,0,0],cush,{jt:.03});
 box(o,r,[0,1.75,-.46],[1.3,2.3,.3],[0,0,0],c,{jt:.02});{const q=[[-.65,2.9],[.65,2.9],[0,3.75]];face(o,q.map(p=>[p[0],p[1],-.3]),[0,0,1],lt,1);face(o,q.map(p=>[p[0],p[1],-.62]),[0,0,-1],lt,1);face(o,[[-.65,2.9,-.3],[0,3.75,-.3],[0,3.75,-.62],[-.65,2.9,-.62]],[-1,.6,0],lt,1);face(o,[[.65,2.9,-.3],[.65,2.9,-.62],[0,3.75,-.62],[0,3.75,-.3]],[1,.6,0],lt,1)}
 box(o,r,[0,1.8,-.3],[.8,1.6,.04],[0,0,0],scl(cush,.8),{jt:0});for(const s of[-1,1]){box(o,r,[s*.66,1.05,.05],[.2,.5,1.05],[0,0,0],c,{jt:.02});box(o,r,[s*.66,1.33,.1],[.3,.1,1.15],[0,0,0],lt,{jt:.02});lump(o,r,[s*.66,1.42,.62],[.12,.1,.12],lt,8,1);lump(o,r,[s*.7,3.0,-.46],[.16,.2,.16],lt,8,1)}
 lump(o,r,[0,3.32,-.25],[.14,.18,.05],C('#c8a040'),8,1);return o.geo()}
/* a stone figure on a plinth: a tall armoured knight, hands on the pommel of a sword set point-down before him, a cloak behind; facing +z */
function knight(c,seed){return cached('kn'+seed+c.map(v=>v.toFixed(3)).join(),()=>{const o=Out(),r=rngf(seed||47),lt=mix(c,C('#e8e0cc'),.18),dk=scl(c,.8);
 box(o,r,[0,.35,0],[1.2,.7,1.0],[0,0,0],dk,{jt:.02});box(o,r,[0,.76,0],[1.3,.12,1.1],[0,0,0],lt,{jt:.02});
 lathe(o,r,[0,.82,-.05],[[0,.5],[.9,.42],[1.6,.36],[2.2,.4],[2.45,.25]],6,c,{});for(const s of[-1,1]){lump(o,r,[s*.4,3.18,-.02],[.22,.18,.24],lt,8,1);log(o,r,[s*.4,3.1,.02],[s*.18,2.55,.32],.11,.09,5,c,{capB:true})}
 lathe(o,r,[0,2.6,-.06],[[0,.3],[.5,.34],[.62,.22]],6,lt,{});box(o,r,[0,3.48,0],[.4,.5,.42],[0,0,0],lt,{jt:.03});box(o,r,[0,3.5,.215],[.26,.06,.02],[0,0,0],dk,{jt:0});lathe(o,r,[0,3.72,0],[[0,.22],[.12,.14],[.22,.02]],6,lt,{});
 sheet(o,[[-.5,3.1,-.32],[.5,3.1,-.32],[.62,.95,-.5],[-.62,.95,-.5]],[0,0,-1],dk,scl(dk,.8));
 log(o,r,[0,.9,.46],[0,2.25,.4],.055,.035,4,lt,{tip:.1});box(o,r,[0,2.3,.4],[.6,.08,.1],[0,0,0],dk,{jt:0});log(o,r,[0,2.33,.4],[0,2.62,.38],.035,.035,4,dk,{});lump(o,r,[0,2.66,.38],[.06,.06,.06],dk,6,1);
 return o.geo()})}

/* ---- the mines ---- */
/* a timber frame across a passage span wide, h high: two square posts on sills, a cap beam, knee braces, wedges */
function frame(span,h,c,seed){const o=Out(),r=rngf(seed||53),dk=scl(c,.75),cut=mix(c,C('#c8a878'),.4);
 for(const s of[-1,1]){const x=s*(span/2-.2);box(o,r,[x,h/2,0],[.3,h,.3],[0,0,s*.03],shade(c,r,.06),{jt:.04,top:cut});box(o,r,[x,.08,0],[.5,.16,.5],[0,0,0],dk,{jt:.05});
  log(o,r,[x-s*.12,h-.95,.0],[x-s*1.05,h-.18,0],.09,.09,4,dk,{capA:true,capB:true})}
 box(o,r,[0,h+.18,0],[span+.3,.36,.38],[0,0,0],shade(c,r,.05),{jt:.03,top:cut});for(const s of[-1,1])box(o,r,[s*(span/2+.12),h+.18,0],[.06,.3,.32],[0,0,0],cut,{jt:0});
 return o.geo()}
/* a lantern hung on a hook; the glow at (0,-.55,0) */
function lantern(){return cached('lant',()=>{const o=Out(),r=rngf(59);log(o,r,[0,0,0],[0,-.22,0],.012,.012,3,IRON,{jt:0});lathe(o,r,[0,-.3,0],[[0,.03],[.06,.1],[.08,.03]],6,IRON,{});
 lathe(o,r,[0,-.4,0],[[0,.15],[.06,.15]],6,IRON,{top:IRON});lathe(o,r,[0,-.78,0],[[0,.13],[.05,.15]],6,IRON,{});for(let i=0;i<4;i++){const a=i/4*6.283+.785;log(o,r,[Math.cos(a)*.13,-.74,Math.sin(a)*.13],[Math.cos(a)*.13,-.4,Math.sin(a)*.13],.015,.015,3,IRON,{jt:0})}
 return o.geo()})}
/* a gallows post with a lantern hung from its arm (the lantern's glow at (.85,2.27,0)) */
function lampPost(c,seed){const o=Out(),r=rngf(seed||61);box(o,r,[0,1.5,0],[.22,3.0,.22],[0,0,0],c,{jt:.04});box(o,r,[.45,2.95,0],[1.1,.16,.16],[0,0,0],c,{jt:.04});log(o,r,[0,2.35,0],[.55,2.9,0],.05,.05,4,scl(c,.8),{capA:true,capB:true});
 box(o,r,[0,.08,0],[.5,.16,.5],[0,0,0],scl(c,.75),{jt:.05});put(o,lantern(),[.85,2.87,0],0);return o.geo()}
/* a mine cart on its wheels, heaped with ore; along x */
function cart(c,ore,seed){const o=Out(),r=rngf(seed||67),band=IRON;
 box(o,r,[0,.62,0],[1.5,.12,.9],[0,0,0],scl(c,.8),{jt:.02});for(const s of[-1,1]){box(o,r,[0,.95,s*.44],[1.55,.6,.08],[0,0,s*0],c,{jt:.02});box(o,r,[s*.75,.95,0],[.08,.6,.92],[0,0,0],c,{jt:.02})}
 for(const x of[-.72,0,.72])box(o,r,[x,.95,0],[.06,.64,.98],[0,0,0],band,{jt:0});for(const y of[.72,1.2])box(o,r,[0,y,0],[1.6,.06,.98],[0,0,0],band,{jt:0});
 for(const s of[-1,1])for(const t of[-1,1])log(o,r,[s*.5,.3,t*.52-.05],[s*.5,.3,t*.52+.05],.26,.26,8,IRON,{capA:true,jt:0});for(const s of[-1,1])log(o,r,[s*.5,.3,-.55],[s*.5,.3,.55],.04,.04,5,IRONL,{});
 for(let i=0;i<5;i++)lump(o,r,[(r()-.5)*1.0,1.17+r()*.12,(r()-.5)*.55],[.26+.1*r(),.18,.22+.08*r()],i%3?ore:mix(ore,C('#c89a4a'),.5),7,1);return o.geo()}
/* a scaffold: four posts, braces, a deck with a rail, a ladder up the front; crates and a barrel on top; w by d, deck at h */
function scaffold(w,d,h,c,seed){const o=Out(),r=rngf(seed||71),dk=scl(c,.78),cut=mix(c,C('#c8a878'),.35);
 for(const a of[-1,1])for(const b of[-1,1])box(o,r,[a*w/2,(h+1.1)/2,b*d/2],[.22,h+1.1,.22],[0,0,0],shade(c,r,.06),{jt:.03,top:cut});
 for(const b of[-1,1]){for(const y of[h*.45,h])box(o,r,[0,y-.1,b*d/2],[w+.3,.16,.12],[0,0,0],dk,{jt:.03});log(o,r,[-w/2,.3,b*d/2],[w/2,h*.45-.15,b*d/2],.06,.06,4,dk,{capA:true,capB:true});log(o,r,[w/2,h*.45,b*d/2],[-w/2,h-.2,b*d/2],.06,.06,4,dk,{capA:true,capB:true})}
 for(const a of[-1,1]){box(o,r,[a*w/2,h-.1,0],[.12,.16,d+.3],[0,0,0],dk,{jt:.03});log(o,r,[a*w/2,.3,-d/2],[a*w/2,h*.45-.15,d/2],.06,.06,4,dk,{capA:true,capB:true})}
 for(let i=0;i<Math.round(w/.34);i++)box(o,r,[-w/2+.17+i*.34,h,0],[.32,.07,d+.2],[0,(r()-.5)*.03,0],shade(cut,r,.1),{jt:.06});
 for(const b of[-1])box(o,r,[0,h+.95,b*d/2],[w+.1,.1,.1],[0,0,0],dk,{jt:.03});for(const a of[-1,1])box(o,r,[a*w/2,h+.95,0],[.1,.1,d+.1],[0,0,0],dk,{jt:.03});
 for(const s of[-.25,.25])log(o,r,[s,0,d/2+1.1],[s,h+.8,d/2+.1],.04,.04,4,c,{});for(let k=1;k<Math.round(h/.32);k++){const t=k/Math.round(h/.32);log(o,r,[-.25,t*(h+.8),d/2+1.1-t],[.25,t*(h+.8),d/2+1.1-t],.025,.025,4,cut,{})}
 crate(o,r,[-w/2+.5,h+.33,-d/2+.45],.6,.2,mix(cut,C('#8a6a46'),.5));crate(o,r,[-w/2+.45,h+.93,-d/2+.45],.48,.6,mix(cut,C('#8a6a46'),.4));barrel(o,r,[w/2-.5,h+.04,-d/2+.5],.9,C('#7a5634'));
 put(o,lantern(),[w/2-.1,h+1.0,d/2-.1],0);return o.geo()}

/* ---- the caves ---- */
/* stalactites: a few cones of rock hanging from y 0, the longest L */
function stalactites(L,c,seed){const o=Out(),r=rngf(seed||73),n=1+Math.floor(r()*3);for(let i=0;i<n;i++){const a=r()*6.283,d=i?.3+r()*.6:0,l=L*(i?.35+.45*r():1),rad=Math.max(.12,l*.13);
  log(o,r,[Math.cos(a)*d,.3,Math.sin(a)*d],[Math.cos(a)*d+(r()-.5)*.15,-l,Math.sin(a)*d+(r()-.5)*.15],rad,.02,5,shade(c,r,.1),{jt:.25,tip:Math.min(.6,l*.2),capB:false})}
 lump(o,r,[0,.15,0],[.7,.35,.7],c,8,1);return o.geo()}
/* a stalagmite: a ridged cone of rock from the floor, h high, a stump or two by it */
function stalagmite(h,c,seed){const o=Out(),r=rngf(seed||79);log(o,r,[0,-.2,0],[(r()-.5)*.2,h,(r()-.5)*.2],Math.max(.25,h*.2),.03,6,shade(c,r,.08),{jt:.22,tip:h*.18});
 if(r()<.7){const a=r()*6.283;log(o,r,[Math.cos(a)*h*.22,-.1,Math.sin(a)*h*.22],[Math.cos(a)*h*.26,h*.42,Math.sin(a)*h*.26],h*.1,.02,6,shade(c,r,.1),{jt:.2,tip:h*.08})}
 lump(o,r,[0,.05,0],[h*.3,.14,h*.3],scl(c,.85),9,1);return o.geo()}
/* a mass of rock against a cave wall: a cleaved crag w wide, h high, d deep, set back into the wall (+z faces out) */
function rockMass(w,h,d,cs,seed,moss){const o=Out(),r=rngf(seed||83);const F=crag(r,w/2,h/1.55,d/2,17,1,1,.86),ctr=[0,h*.55/1.55-.3,0],base=pick(r,cs);
 for(const f of F){let c=mix(base,pick(r,cs),.35*r());if(moss&&f.n[1]>.55&&r()<.75)c=mix(c,moss,.45+.3*r());face(o,f.p.map(p=>add(ctr,p)),f.n,c,.9+.18*r())}
 if(r()<.35){const F2=crag(r,w*.32,h*.3,d*.3,10,1,1,.85),c2=[(r()-.5)*w*.5,.1,d*.45];for(const f of F2)face(o,f.p.map(p=>add(c2,p)),f.n,mix(base,pick(r,cs),.4*r()),.9+.18*r())}
 return o.geo()}
/* glowing caps: a big mushroom (stem, a skirt, a domed cap) and a few small ones; returns {geo (the stems), glow:[[geo,colour]]} */
function mushrooms(s,seed){const o=Out(),g=Out(),gl=Out(),gs=Out(),r=rngf(seed||89),st=C('#d8d2c0'),n=2+Math.floor(r()*3);
 for(let i=0;i<n;i++){const big=i===0,sc=s*(big?1:.35+.35*r()),a=r()*6.283,d=big?0:.5+r()*.7*s,x=Math.cos(a)*d,z=Math.sin(a)*d,h=(big?1.25:.9)*sc,lean=(r()-.5)*.25;
  log(o,r,[x,-.05,z],[x+lean*h,h,z+lean*h*.5],.09*sc+.03,.06*sc+.02,5,st,{capB:false,jt:.1});
  const cx=x+lean*h,cz=z+lean*h*.5,R=(big?.75:.55)*sc;lathe(g,r,[cx,h+.02*sc,cz],[[0,R],[.14*sc,R*.86],[.36*sc,.02]],6,[1,1,1],{});lathe(gl,r,[cx,h-.05*sc,cz],[[0,R*.3],[.07*sc,R*.99]],6,[1,1,1],{});
  const ns=big?5:1;for(let k=0;k<ns;k++){const b=r()*6.283,e=.25+r()*.5,sp=[cx+Math.cos(b)*R*e,h+.08*sc+.3*sc*(1-e),cz+Math.sin(b)*R*e];box(gs,r,sp,[.12*sc,.04*sc,.12*sc],[0,b,0],[1,1,1],{jt:.2,nobot:true})}}
 return{geo:o.geo(),cap:g.geo(),gill:gl.geo(),spot:gs.geo()}}
/* a cluster of crystals: long six-sided prisms with pointed tips, leaning out from a root; all to be drawn glowing */
function crystals(s,seed){const o=Out(),r=rngf(seed||97),n=4+Math.floor(r()*4);for(let i=0;i<n;i++){const a=r()*6.283,tl=i?.25+r()*.55:.08,l=s*(i?.45+.6*r():1.4),rad=s*(i?.08+.05*r():.15),d=[Math.cos(a)*Math.sin(tl),Math.cos(tl),Math.sin(a)*Math.sin(tl)],b=[Math.cos(a)*.08*s,-.1,Math.sin(a)*.08*s];
  log(o,r,b,add(b,mul(d,l)),rad,rad*.9,6,[1,1,1],{jt:.02,tip:rad*2.2})}return o.geo()}
/* icicles hanging from y 0 along x (n of them, up to L long) */
function icicles(n,L,w,seed){const o=Out(),r=rngf(seed||101);for(let i=0;i<n;i++){const x=(i/(n-1||1)-.5)*w+(r()-.5)*.2,l=L*(.3+.7*r()*r()),rad=Math.max(.05,l*.09);log(o,r,[x,.05,(r()-.5)*.2],[x+(r()-.5)*.08,-l,(r()-.5)*.25],rad,.01,4,i%3?ICE:mix(ICE,C('#9ccce8'),.5),{jt:.2,tip:l*.25})}
 box(o,r,[0,.02,0],[w+.3,.1,.4],[0,0,0],SNOW,{jt:.1});return o.geo()}
/* a drift of snow against a wall (along x, L long) */
function drift(L,seed){const o=Out(),r=rngf(seed||103);for(let i=0;i<Math.max(2,Math.round(L/.9));i++)lump(o,r,[(i/(Math.max(2,Math.round(L/.9))-1)-.5)*L*.85,.05,(r()-.5)*.3],[.6+.3*r(),.25+.2*r(),.5+.2*r()],i%2?SNOW:mix(SNOW,C('#c8dcec'),.4),10,1);return o.geo()}
/* a frozen fall down a wall: a sheet of ice in ridges, icicles at its lip, a heap of ice at its foot; w wide, h high */
function frozenFall(w,h,seed){const o=Out(),r=rngf(seed||107),c1=C('#cfe8fa'),c2=C('#9fcfee'),n=Math.round(w/.45);
 for(let i=0;i<n;i++){const x=(i/(n-1)-.5)*w,b=.12+.14*r();log(o,r,[x,-.1,.18],[x+(r()-.5)*.15,h,.08],b,b*.7,5,i%2?c1:c2,{jt:.15,capA:true})}
 for(let i=0;i<9;i++)log(o,r,[(r()-.5)*w*1.1,h+.05,.3],[(r()-.5)*w*1.1,h-.6-r()*1.1,.36],.08,.01,5,ICE,{tip:.2});for(let i=0;i<6;i++)lump(o,r,[(r()-.5)*w*1.2,.15,.5+r()*.5],[.4+.3*r(),.3,.35+.2*r()],i%2?c1:SNOW,9,1);return o.geo()}

/* a banner hung on a wall: an iron rod on two brackets, the cloth falling h from it, ragged at its foot, a device on it; top at y 0 */
function banner(w,h,c0,c1,seed){return cached('bn'+w+h+c0.map(v=>v.toFixed(3)).join()+c1.map(v=>v.toFixed(3)).join(),()=>{const o=Out(),r=rngf(seed||117),nu=3,nv=5,z0=.14;
 for(const s of[-1,1]){log(o,r,[s*w*.42,.02,0],[s*w*.42,.02,z0+.02],.025,.025,4,IRON,{jt:0});lump(o,r,[s*w*.42,.02,.01],[.05,.07,.02],IRONL,5,1)}log(o,r,[-w/2-.12,.04,z0],[w/2+.12,.04,z0],.03,.03,5,IRON,{capA:true,jt:0});for(const s of[-1,1])lump(o,r,[s*(w/2+.13),.04,z0],[.05,.05,.05],IRONL,5,1);
 const Pt=(i,j)=>{const u=i/nu,v=j/nv,rag=j===nv?(i%2?.2:-.05)+(r()-.5)*.1:0;return[-w/2+u*w,-v*h-rag,z0+.02+Math.sin(u*3.1+v*2.3)*.04]};
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)sheet(o,[Pt(i,j),Pt(i+1,j),Pt(i+1,j+1),Pt(i,j+1)],[0,0,1],j===0?scl(c0,1.12):c0,scl(c0,.7));
 for(const y of[-.12,-h+.25])box(o,r,[0,y,z0+.05],[w*.96,.05,.02],[0,0,0],c1,{jt:0});
 {const m=[0,-h*.42],d=Math.min(w,h)*.22,zc=z0+.09;face(o,[[m[0],m[1]+d*1.2,zc],[m[0]+d*.8,m[1],zc],[m[0],m[1]-d*1.2,zc],[m[0]-d*.8,m[1],zc]],[0,0,1],c1,1);face(o,[[m[0],m[1]+d*.6,zc+.01],[m[0]+d*.4,m[1],zc+.01],[m[0],m[1]-d*.6,zc+.01],[m[0]-d*.4,m[1],zc+.01]],[0,0,1],c0,1)}
 return o.geo()})}
/* a plain band along a wall: x 0..L, y 0..h, out from the wall to z d (plinths, cornices) */
function band(L,h,d,c){const o=Out(),r=rngf(5);box(o,r,[L/2,h/2,d/2],[L,h,d],[0,0,0],c,{jt:0});return o.geo()}
/* a cask and a crate, better made than the old ones */
function cask(){return cached('cask',()=>{const o=Out(),r=rngf(109);barrel(o,r,[0,0,0],1,C('#7a5634'));return o.geo()})}
function crate2(s){return cached('cr'+s,()=>{const o=Out(),r=rngf(113);crate(o,r,[0,s/2,0],s,0,C('#8a6a44'));return o.geo()})}
/* another geometry set in, turned about y */
function put(o,g,at,ry){const pa=g.attributes.position.array,na=g.attributes.normal.array,ca=g.attributes.color.array,R=rotf([0,ry||0,0]);
 for(let i=0;i<pa.length;i+=9){const T_=[0,1,2].map(k=>add(at,R([pa[i+k*3],pa[i+k*3+1],pa[i+k*3+2]])));o.tri(T_[0],T_[1],T_[2],R([na[i],na[i+1],na[i+2]]),[ca[i],ca[i+1],ca[i+2]])}}

G.DEEPS2={banner,torch,TORCH_FL,brazier,BRAZ_FL,hangBowl,pilaster,rib,arch,pier,alcove,cobweb,rubble,dais,throne,knight,frame,lantern,lampPost,cart,scaffold,band,cask,crate2,
 stalactites,stalagmite,rockMass,mushrooms,crystals,icicles,drift,frozenFall,C};
})(window);
