/* gates2.js: the ways into the delves and caves in the new look (world pass rounds 5 and 6, 10 Dec 2026), after the user's pictures of the
   dwarven mine entrance ("Enter the Deep Mines") and the snowy dwarven stronghold: the old hill-folk's gates carved into the rock, with rune-cut
   pillars, an eight-sided doorway with its heavy doors thrown open on a torch-lit passage, a carved knot over the door, statues of armoured
   dwarves leaning on their axes, braziers on pedestals and a paved apron; and the caves as mouths of great faceted crags round a dark passage,
   dressed for what lives in them (webs, ice, ooze, roots, bones, ghost-fire, ash).
   GATES2.dwarf(o) and GATES2.cave(o) return {geo, coll:[[x,z,r]], fl:[[x,y,z,s,kind]], door} about the gate's own origin: +z looks out of the
   rock, y 0 is the ground. It uses the kits of land2.js and camps2.js. */
(function(G){'use strict';
const L2=G.LAND2,C2=G.CAMPS2;if(!L2||!L2.kit||!C2||!C2.kit)return;
const {Out,crag,rngf,add,sub,mul,dot,cross,len,nrm,mix,scl,col}=L2.kit;
const {face,sheet,log,box,lathe,lump,rotf,C,BONE,IRON,IRONL,EMBER,ICE,SNOW,EARTH}=C2.kit;
const DARK=C('#070606'),WOOD=C('#4a3624');
/* a slab cut to an outline in the x-y plane, from z0 to z1 */
function slabZ(o,r,pts,z0,z1,c,j){let A=0;for(let i=0;i<pts.length;i++){const a=pts[i],q=pts[(i+1)%pts.length];A+=a[0]*q[1]-q[0]*a[1]}const sg=A<0?-1:1;
 const f=pts.map(p=>[p[0],p[1],z1]),b=pts.map(p=>[p[0],p[1],z0]).reverse(),jj=j||(.94+.12*r());face(o,f,[0,0,1],c,jj);face(o,b,[0,0,-1],c,jj);
 for(let i=0;i<pts.length;i++){const a=pts[i],q=pts[(i+1)%pts.length];face(o,[[a[0],a[1],z0],[q[0],q[1],z0],[q[0],q[1],z1],[a[0],a[1],z1]],[(q[1]-a[1])*sg,(a[0]-q[0])*sg,0],c,jj)}}
/* another builder's geometry set into this one, turned about y and moved */
function put(o,g,at,ry){const pa=g.attributes.position.array,na=g.attributes.normal.array,ca=g.attributes.color.array,R=rotf([0,ry||0,0]);
 for(let i=0;i<pa.length;i+=9){const T_=[0,1,2].map(k=>add(at,R([pa[i+k*3],pa[i+k*3+1],pa[i+k*3+2]])));o.tri(T_[0],T_[1],T_[2],R([na[i],na[i+1],na[i+2]]),[ca[i],ca[i+1],ca[i+2]])}}
/* a rock mass: a hull of points on a squared-off ellipsoid, coloured by the way its faces turn */
let MOSS=null;
function rockAt(o,r,ctr,s,cs,np){const F=crag(r,s[0],s[1],s[2],np||22,3,1,.55),c=cs[Math.floor(r()*cs.length)],jj=.9+.18*r();for(const f of F){let cc=mix(c,cs[(Math.floor(r()*9))%cs.length],.3*r());if(MOSS&&f.n[1]>.55&&r()<.85)cc=mix(cc,MOSS,.55+.3*r());face(o,f.p.map(p=>add(ctr,p)),f.n,cc,jj*(.95+.1*r()))}}
/* a dark passage open at the front: walls, roof, floor and back, so torches inside can be seen */
function passage(o,w,h,z0,z1){const q=(p,n)=>face(o,p,n,DARK,1);q([[-w,0,z0],[-w,0,z1],[-w,h,z1],[-w,h,z0]],[1,0,0]);q([[w,0,z0],[w,h,z0],[w,h,z1],[w,0,z1]],[-1,0,0]);
 q([[-w,h,z0],[-w,h,z1],[w,h,z1],[w,h,z0]],[0,-1,0]);q([[-w,.02,z0],[w,.02,z0],[w,.02,z1],[-w,.02,z1]],[0,1,0]);q([[-w,0,z1],[w,0,z1],[w,h,z1],[-w,h,z1]],[0,0,1])}

/* a block narrowing upward (or widening): bottom w x d at y0, top w2 x d2 at y0+h, centred on x,z, leaned forward by lean */
function taper(o,r,c,w,d,w2,d2,h,col,lean,top){const x=c[0],y=c[1],z=c[2],L=lean||0,B=[[-w/2,0,-d/2],[w/2,0,-d/2],[w/2,0,d/2],[-w/2,0,d/2]].map(p=>[x+p[0],y+p[1],z+p[2]]),T=[[-w2/2,h,-d2/2+L],[w2/2,h,-d2/2+L],[w2/2,h,d2/2+L],[-w2/2,h,d2/2+L]].map(p=>[x+p[0],y+p[1],z+p[2]]),jj=.93+.12*r();
 face(o,[B[0],B[1],B[2],B[3]],[0,-1,0],col,jj);face(o,[T[0],T[1],T[2],T[3]],[0,1,0],top||col,jj);for(let i=0;i<4;i++){const k=(i+1)%4,m=mul(add(add(B[i],B[k]),add(T[i],T[k])),.25);face(o,[B[i],B[k],T[k],T[i]],[m[0]-x,0,m[2]-z-L/2],col,jj)}}
/* ---- a dwarf of stone on a plinth: stocky, helmed and bearded, hands folded on the haft of a great axe whose head rests by his feet; facing +z */
function statue(o,r,at,sc,st,moss){const P=(x,y,z)=>add(at,[x*sc,y*sc,z*sc]),dk=scl(st,.82),lt=mix(st,C('#ddd6c6'),.28),q=v=>v*sc;
 box(o,r,P(0,.55,0),[q(1.8),q(1.1),q(1.8)],[0,0,0],dk,{jt:.04});box(o,r,P(0,1.18,0),[q(2),q(.18),q(2)],[0,0,0],lt,{jt:.03,top:moss||undefined});
 for(const s of[-1,1])taper(o,r,P(s*.32,1.27,.1),q(.5),q(.72),q(.44),q(.5),q(.55),dk);
 taper(o,r,P(0,1.75,0),q(1.5),q(1.1),q(1.3),q(.95),q(.75),st);taper(o,r,P(0,2.42,0),q(1.32),q(.98),q(1.38),q(1),q(.2),dk);
 taper(o,r,P(0,2.6,0),q(1.36),q(1),q(1.75),q(1.05),q(.95),st,q(.04));
 for(const s of[-1,1]){taper(o,r,P(s*.92,3.28,0),q(.62),q(.86),q(.5),q(.7),q(.32),lt);log(o,r,P(s*.92,3.4,.05),P(s*.42,2.9,.62),q(.2),q(.18),5,st,{capB:true});lump(o,r,P(s*.18,2.92,.76),[q(.2),q(.17),q(.2)],dk,10,1)}
 box(o,r,P(0,3.86,.02),[q(.78),q(.66),q(.74)],[0,0,0],lt,{jt:.03});box(o,r,P(0,3.86,.4),[q(.6),q(.12),q(.06)],[0,0,0],scl(st,.6),{jt:0});
 taper(o,r,P(0,2.25,.46),q(.34),q(.2),q(.84),q(.36),q(1.38),lt,q(-.06));
 taper(o,r,P(0,4.14,0),q(.92),q(.88),q(.62),q(.58),q(.34),dk);lathe(o,r,P(0,4.46,0),[[0,q(.34)],[q(.34),q(.08)],[q(.44),q(.02)]],6,dk,{});box(o,r,P(0,3.96,.44),[q(.1),q(.42),q(.08)],[0,0,0],dk,{jt:0});
 for(const s of[-1,1]){box(o,r,P(s*.43,3.82,.22),[q(.08),q(.46),q(.42)],[0,0,0],dk,{jt:0});log(o,r,P(s*.44,4.25,0),P(s*.82,4.62,-.05),q(.08),q(.02),4,BONE,{tip:q(.1)})}
 log(o,r,P(0,1.22,.86),P(0,3.0,.8),q(.075),q(.07),5,scl(st,.75),{capB:true});box(o,r,P(0,1.62,.86),[q(.22),q(.5),q(.16)],[0,0,0],dk,{jt:0});
 for(const s of[-1,1])slabZ(o,r,[[0,1.3],[s*.66,1.16],[s*.8,1.62],[s*.66,2.08],[0,1.94]].map(p=>[at[0]+p[0]*sc,at[1]+p[1]*sc]),at[2]+.8*sc,at[2]+.93*sc,lt)}

/* ================= the hill-folk's gate ================= */
function dwarf(op){MOSS=op.moss?C('#5f7a34'):null;const o=Out(),r=rngf(op.seed||5),snow=!!op.snow,st=C(op.stone||'#8c8880'),lt=mix(st,C('#c8c2b4'),.3),dk=scl(st,.78),rc=(op.rock||['#7a766e','#6a6660','#86827a']).map(C),moss=snow?null:op.moss?C('#5f7a34'):null,fl=[],coll=[];
 /* the rock the gate is cut in */
 rockAt(o,r,[0,7.4,-3],[7,3.4,3.8],rc);rockAt(o,r,[0,2.2,-7.2],[4.6,3.2,2.2],rc);for(const s of[-1,1])rockAt(o,r,[s*4.3,2.4,-4.2],[2.5,2.8,2.6],rc);rockAt(o,r,[-6.2,3.4,-1.4],[3.4,3.8,3.4],rc);rockAt(o,r,[6.2,3.4,-1.4],[3.4,3.8,3.4],rc);rockAt(o,r,[-3.6,8.4,-3.4],[4,2.6,3.4],rc);rockAt(o,r,[3.8,8.6,-3.2],[4,2.6,3.4],rc);
 rockAt(o,r,[-8.4,1.4,.6],[2.6,2,2.4],rc);rockAt(o,r,[8.4,1.3,.6],[2.6,1.9,2.4],rc);rockAt(o,r,[0,10.4,-5],[5,2.4,3.4],rc);
 /* the hill it is cut in */
 rockAt(o,r,[0,9.4,-8.5],[9.5,6.5,5.5],rc,30);for(const s of[-1,1]){rockAt(o,r,[s*8.6,6.6,-6],[5.6,5.6,4.8],rc,28);rockAt(o,r,[s*11.2,3.2,-1.2],[3.8,3.6,3.8],rc,22);rockAt(o,r,[s*13.4,1.3,2.6],[2.3,1.6,2.1],rc,14);rockAt(o,r,[s*5,12,-8],[4.4,3,4],rc,20)}rockAt(o,r,[0,14.2,-9],[6,2.6,4.4],rc,22);
 coll.push([0,-3,5],[-6.2,-1.2,3],[6.2,-1.2,3],[-8.4,.6,2.2],[8.4,.6,2.2],[0,-8.5,6],[-8.6,-6,4.5],[8.6,-6,4.5],[-11.2,-1.2,3.4],[11.2,-1.2,3.4],[-13.4,2.6,1.8],[13.4,2.6,1.8]);
 /* the face: piers either side of an eight-sided doorway, a band over it */
 const W=1.65,Hs=3.35,Ht=4.35,Wt=.95,F0=1.05,F1=1.95,top=6.6;
 box(o,r,[-(W+2.45),top/2,(F0+F1)/2],[4.9,top,F1-F0],[0,0,0],st,{jt:.01});box(o,r,[W+2.45,top/2,(F0+F1)/2],[4.9,top,F1-F0],[0,0,0],st,{jt:.01});
 box(o,r,[0,(Ht+top)/2,(F0+F1)/2],[2*W+.1,top-Ht,F1-F0],[0,0,0],st,{jt:.01});for(const s of[-1,1])slabZ(o,r,[[s*W,Hs],[s*W,Ht+.01],[s*Wt,Ht+.01]],F0,F1,st);
 /* coursed joints on the face: thin dark lines */
 for(let y=.9;y<top-.2;y+=.9)for(const s of[-1,1])box(o,r,[s*(W+2.45),y,F1+.005],[4.85,.05,.02],[0,0,0],dk,{jt:0});
 /* the doorway's frame, raised and lighter, round its eight-sided outline */
 const OL=[[-W,0],[-W,Hs],[-Wt,Ht],[Wt,Ht],[W,Hs],[W,0]];for(let i=0;i<OL.length-1;i++){const a=OL[i],b=OL[i+1],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],L_=Math.hypot(b[0]-a[0],b[1]-a[1]),ang=Math.atan2(b[1]-a[1],b[0]-a[0]),nx=-(b[1]-a[1])/L_,ny=(b[0]-a[0])/L_;
  box(o,r,[m[0]-nx*.22,m[1]-ny*.22,F1+.12],[L_+.42,.42,.26],[0,0,ang],lt,{jt:.02});box(o,r,[m[0]-nx*.62,m[1]-ny*.62,F1+.05],[L_+.9,.36,.12],[0,0,ang],mix(st,lt,.5),{jt:.02})}
 /* runes cut round the frame */
 const RUN=[[[0,0,0,1],[0,1,.4,.7],[0,.6,.4,.3]],[[0,0,0,1],[0,.5,.45,1],[0,.5,.45,0]],[[0,0,.45,1],[.45,0,0,1]],[[.22,0,.22,1],[0,.65,.45,.65]],[[0,0,0,1],[0,1,.45,.5],[.45,.5,0,0]],[[.22,0,.22,1],[0,.35,.45,.8],[0,.8,.45,.35]]];
 const rune=(cx,cy,z,s,k,c,rot)=>{const R_=rotf([0,0,rot||0]);for(const[x0,y0,x1,y1]of RUN[k%RUN.length]){const a=R_([(x0-.22)*s,(y0-.5)*s,0]),b=R_([(x1-.22)*s,(y1-.5)*s,0]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],L_=Math.hypot(b[0]-a[0],b[1]-a[1]);box(o,r,[cx+m[0],cy+m[1],z],[.075*s/.45,L_+.04,.04],[0,0,Math.atan2(b[0]-a[0],b[1]-a[1])*-1],c,{jt:0})}};
 for(let i=0;i<5;i++){rune(-W-.62,.7+i*.62,F1+.13,.42,i,dk,0);rune(W+.62,.7+i*.62,F1+.13,.42,i+2,dk,0)}for(let i=0;i<4;i++)rune(-.95+i*.62,Ht+.62,F1+.13,.38,i+1,dk,0);
 /* the dark passage, the doors thrown open, torches far in */
 passage(o,W-.02,Ht-.05,F0+.02,-5.2);for(const s of[-1,1]){const hx=s*(W-.08),R_=rotf([0,-s*1.25,0]);const ctr=add([hx,Hs/2+.05,F0-.05],R_([-s*.78,0,0]));box(o,r,ctr,[1.55,Hs-.1,.16],[0,-s*1.25,0],WOOD,{jt:.02});
  for(const y of[.6,1.7,2.8])box(o,r,add([hx,y,F0-.05],R_([-s*.78,0,.1])),[1.5,.12,.05],[0,-s*1.25,0],IRON,{jt:0});box(o,r,add([hx,1.6,F0-.05],R_([-s*1.32,0,.12])),[.1,.32,.08],[0,-s*1.25,0],IRONL,{jt:0})}
 fl.push([-(W-.3),2.3,-1,.45,op.fire||'fire'],[W-.3,2.3,-3,.4,op.fire||'fire']);for(const[s,z]of[[-1,-1],[1,-3]])log(o,r,[s*(W-.05),2.05,z],[s*(W-.3),2.3,z],.05,.09,5,IRON,{capB:false});
 /* pillars with rune panels, a carved band with zigzags, the knot over the door */
 for(const s of[-1,1]){const x=s*(W+1.25),z=F1+.55;box(o,r,[x,.3,z],[1.55,.6,1.35],[0,0,0],dk,{jt:.02});box(o,r,[x,3.4,z],[1.12,5.6,1],[0,0,0],st,{jt:.01});box(o,r,[x,6.4,z],[1.5,.5,1.3],[0,0,0],lt,{jt:.02,top:moss||undefined});
  box(o,r,[x,3.4,z+.51],[.72,4,.04],[0,0,0],dk,{jt:0});for(let i=0;i<6;i++)rune(x,1.85+i*.62,z+.54,.42,i+(s>0?3:0),lt,0);
  for(const xx of[-.5,.5])box(o,r,[x+xx,3.4,z+.505],[.08,5,.03],[0,0,0],lt,{jt:0});coll.push([x,z,.85]);
  fl.push([x,4.25,z+1.02,.55,op.fire||'fire']);log(o,r,[x,3.8,z+.5],[x,4.05,z+.95],.06,.12,6,IRON,{capB:false})}
 box(o,r,[0,top+.35,F1+.25],[11.6,.7,.9],[0,0,0],lt,{jt:.01,top:moss||undefined});box(o,r,[0,top-.12,F1+.36],[11.2,.25,.5],[0,0,0],dk,{jt:.01});
 for(let i=0;i<16;i++){const x0=-5.4+i*.675,up=i%2===0;box(o,r,[x0+.17,top+.35,F1+.72],[.48,.11,.06],[0,0,up?.62:-.62],dk,{jt:0})}
 {const hx=[],hr=.98;for(let k=0;k<6;k++){const a=k/6*6.2832+Math.PI/6;hx.push([Math.cos(a)*hr,Ht+1.35+Math.sin(a)*hr])}slabZ(o,r,hx,F1,F1+.32,lt);
  const hi=hx.map(p=>[p[0]*.72,(p[1]-Ht-1.35)*.72+Ht+1.35]);slabZ(o,r,hi,F1+.32,F1+.4,st);
  for(const s of[.34,.18]){const d=[[0,Ht+1.35+s*1.3],[s,Ht+1.35],[0,Ht+1.35-s*1.3],[-s,Ht+1.35]];for(let k=0;k<4;k++){const a=d[k],b=d[(k+1)%4],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],L_=Math.hypot(b[0]-a[0],b[1]-a[1]);box(o,r,[m[0],m[1],F1+.46],[L_+.08,.09,.06],[0,0,Math.atan2(b[1]-a[1],b[0]-a[0])],lt,{jt:0})}}}
 /* statues of the hill-folk either side */
 for(const s of[-1,1]){statue(o,r,[s*5.3,0,F1+1.45],1.05,mix(st,C('#a8a296'),.35),moss);coll.push([s*5.3,F1+1.45,1.15])}
 /* braziers on pedestals before the door, a paved apron, a low threshold */
 for(const s of[-1,1]){const x=s*3.3,z=F1+3.3;box(o,r,[x,.42,z],[.9,.84,.9],[0,0,0],dk,{jt:.03});box(o,r,[x,.9,z],[1.05,.14,1.05],[0,0,0],lt,{jt:.02});
  put(o,C2.brazier({},op.seed+s),[x,.95,z],0);
  fl.push([x,.95+1.48,z,.95,op.fire||'fire']);coll.push([x,z,.65])}
 box(o,r,[0,.08,F1+.3],[2*W+.6,.2,.65],[0,0,0],lt,{jt:.02});
 for(let i=0;i<7;i++)for(let j=0;j<5;j++){const x=-3.3+i*1.1+(r()-.5)*.12,z=F1+.95+j*1.05+(r()-.5)*.12,sz=[.98+(r()-.5)*.14,.34,.94+(r()-.5)*.14];if(Math.abs(x)>2.2&&j<1)continue;box(o,r,[x,-.11+r()*.03,z],sz,[0,(r()-.5)*.06,0],mix(st,lt,r()*.6),{jt:.06,top:snow&&r()<.5?SNOW:undefined})}
 coll.push([-4.3,1.3,1.4],[4.3,1.3,1.4]);
 /* the orcs that hold it now: barricades at the apron's sides, a cart, stores */
 if(op.held){const K=op.held;put(o,C2.spikes(K,3.4,op.seed+9),[-5.4,0,F1+5.6],.5);put(o,C2.spikes(K,3.4,op.seed+10),[5.6,0,F1+5.4],-.5);put(o,C2.cart(K,op.seed+11),[-6.6,0,F1+2.4],1.1);put(o,C2.smalls(K,op.seed+12),[6.4,0,F1+2.6],.4);put(o,C2.barrels(K,op.seed+13),[7.2,0,F1+4.2],1.3);
  coll.push([-5.4,F1+5.6,1.2],[5.6,F1+5.4,1.2],[-6.6,F1+2.4,1.4],[6.4,F1+2.6,.8],[7.2,F1+4.2,1])}
 if(snow){for(let i=0;i<22;i++){const x=-5.4+i*.51;log(o,r,[x,top-.25,F1+.5],[x+(r()-.5)*.05,top-.6-r()*.8,F1+.5],.07,.02,4,ICE,{tip:.15})}for(let i=0;i<6;i++){const x=-.85+i*.34;log(o,r,[x,Ht+.2,F1+.36],[x,Ht-.15-r()*.5,F1+.36],.05,.015,4,ICE,{tip:.12})}}
 /* v10.62 (samples): Rimeholt's approach, after the user's stronghold picture: a paved causeway between snowy parapets with braziers on
    pedestals, walls and crenellated towers with banners either side of the gate, crags beyond them with frozen falls */
 let PV=null;
 if(snow&&op.approach){const Z0=F1+5.75,Z1=Z0+21,HW=2.7,ped=[Z0+2.8,Z0+10.4,Z0+18],gaps={'-1':[Z0+6.3,Z0+8.0],'1':[Z0+13.5,Z0+15.1]};PV=[[0,Z0+4,4.6],[0,Z0+10.5,4.6],[0,Z0+17,4.6],[0,Z1-1,4.2]];
  /* the causeway: big flags, some under snow */
  for(let z=Z0;z<Z1-.3;z+=1.05){let x=-HW;while(x<HW-.25){const w=Math.min(HW-x,.85+r()*.55);box(o,r,[x+w/2,-.1+r()*.025,z+.52],[w-.06,.32,.99],[0,(r()-.5)*.04,0],mix(st,lt,r()*.55),{jt:.05,top:r()<.3?SNOW:undefined});x+=w}}
  for(const s of[-1,1]){
   /* kerbs, and a parapet of two courses with snow along its top, broken in one place, its stones fallen outside */
   for(let z=Z0;z<Z1-.2;z+=1.4)box(o,r,[s*(HW+.21),.02,z+.7],[.42,.38,1.36],[0,0,0],dk,{jt:.04});
   const xp=s*(HW+.72),g=gaps[s];
   for(let z=Z0+.15;z<Z1-.4;z+=1.12){const zc=z+.56;if(ped.some(q=>Math.abs(q-zc)<.95))continue;
    if(zc>g[0]&&zc<g[1]){box(o,r,[xp+s*(.7+r()*.9),.16,zc+(r()-.5)*.8],[.6,.42,1.0],[(r()-.5)*.5,r()*1.2,(r()-.5)*.4],st,{jt:.08,top:SNOW});box(o,r,[xp,.2,zc],[.62,.4,1.06],[0,0,0],dk,{jt:.06,top:SNOW});continue}
    box(o,r,[xp,.42,zc],[.62,.5,1.08],[0,(r()-.5)*.03,0],mix(st,dk,.3*r()),{jt:.04});
    box(o,r,[xp,.92,zc+(r()-.5)*.05],[.6,.48,1.08],[0,(r()-.5)*.04,0],mix(st,lt,r()*.4),{jt:.04,top:SNOW});
    coll.push([xp,zc,.45])}
   /* pedestals with braziers */
   for(const zc of ped){box(o,r,[xp,.2,zc],[1.25,.4,1.25],[0,0,0],dk,{jt:.03});box(o,r,[xp,.82,zc],[.95,.9,.95],[0,0,0],st,{jt:.02});box(o,r,[xp,1.36,zc],[1.15,.18,1.15],[0,0,0],lt,{jt:.02,top:SNOW});
    lathe(o,r,[xp,1.45,zc],[[0,.2],[.12,.42],[.3,.56],[.34,.5]],8,IRON,{});lump(o,r,[xp,1.72,zc],[.4,.12,.4],EMBER,8,1);fl.push([xp,2.08,zc,.85,op.fire||'fire']);coll.push([xp,zc,.75])}
   /* drifts along the parapet's foot */
   for(let k=0;k<5;k++)lump(o,r,[s*(HW+1.5+r()*.6),.05,Z0+2+k*4.1+r()*2],[1.1+r()*.8,.35+r()*.25,1.4+r()*1.2],SNOW,9,1);
   /* a wall from the gate's face to a tower */
   box(o,r,[s*7.85,2.8,1.5],[2.7,5.6,1.0],[0,0,0],st,{jt:.01});for(let y=.9;y<5.4;y+=.9)box(o,r,[s*7.85,y,2.01],[2.65,.05,.02],[0,0,0],dk,{jt:0});
   for(let k=0;k<3;k++)box(o,r,[s*(6.75+k*.95),5.95,1.5],[.6,.7,1.06],[0,0,0],lt,{jt:.03,top:SNOW});coll.push([s*7.85,1.5,1.4]);
   /* the tower: a battered foot, coursed sides, two slits, a corbel band and merlons under snow */
   const tx=s*11.2,tz=2.0;box(o,r,[tx,.55,tz],[4.9,1.1,4.9],[0,0,0],dk,{jt:.02});box(o,r,[tx,5.4,tz],[4.3,8.8,4.3],[0,0,0],st,{jt:.008});
   for(let y=1.9;y<9.6;y+=.9)box(o,r,[tx,y,tz+2.16],[4.25,.05,.02],[0,0,0],dk,{jt:0});box(o,r,[tx,9.95,tz],[4.9,.5,4.9],[0,0,0],lt,{jt:.02});
   for(let k=0;k<4;k++)for(const e of[-1,1]){const a=-1.95+k*1.3;box(o,r,[tx+a,10.65,tz+e*2.2],[.72,.9,.5],[0,0,0],lt,{jt:.03,top:SNOW});box(o,r,[tx+e*2.2,10.65,tz+a],[.5,.9,.72],[0,0,0],lt,{jt:.03,top:SNOW})}
   box(o,r,[tx,10.25,tz],[4.0,.12,4.0],[0,0,0],SNOW,{jt:.02});for(const y of[4.6,7.4])box(o,r,[tx,y,tz+2.17],[.24,1.15,.06],[0,0,0],DARK,{jt:0});
   /* the hill-folk's banner down its face: deep blue with a gold lozenge, a swallowtail foot */
   {const bw=1.25,bh=3.1,by=8.9,bz=tz+2.26,B0=C('#2c4a72'),B1=C('#c8a040');box(o,r,[tx,by+.1,bz],[bw+.3,.1,.1],[0,0,0],IRON,{jt:0});
    for(let j=0;j<4;j++){const y0=by-j*bh/4,y1=by-(j+1)*bh/4;face(o,j<3?[[tx-bw/2,y0,bz],[tx+bw/2,y0,bz],[tx+bw/2,y1,bz],[tx-bw/2,y1,bz]]:[[tx-bw/2,y0,bz],[tx+bw/2,y0,bz],[tx+bw/2,y1,bz],[tx,y1+.32,bz],[tx-bw/2,y1,bz]],[0,0,1],j?B0:scl(B0,1.12),1)}
    const m=[tx,by-bh*.42],d=.42;face(o,[[m[0],m[1]+d,bz+.02],[m[0]-d*.75,m[1],bz+.02],[m[0],m[1]-d,bz+.02],[m[0]+d*.75,m[1],bz+.02]],[0,0,1],B1,1)}
   coll.push([tx,tz,2.6]);
   /* beyond the tower, a crag with a frozen fall down its face */
   rockAt(o,r,[s*17,5.0,-1.6],[3.6,6.0,3.1],rc,26);rockAt(o,r,[s*15.6,1.6,1.4],[2.2,1.8,2],rc,14);coll.push([s*17,-1.6,3.4]);
   if(G.FALLS2&&G.FALLS2.ice){const x=s*16.9;put(o,G.FALLS2.ice([[x,9.6,1.0,1.9,0,1],[x,5.4,1.6,2.3,0,1],[x,.5,2.3,2.7,0,1]],(op.seed||5)+(s>0?3:5),6),[0,0,0],0)}}}
 return{geo:o.geo(),coll,fl,door:3.1,pv:PV||undefined}}

/* ================= cave mouths ================= */
function cave(op){MOSS=op.moss?C('#5f7a34'):null;const o=Out(),r=rngf(op.seed||7),rc=(op.rock||['#7a6a52','#6a5c48','#86745a']).map(C).map(c=>op.th==='ice'?c:mix(c,C('#9d978b'),.45)),th=op.th,fl=[],coll=[[0,-2.6,4],[-3.3,-.9,2.8],[3.4,-1,2.8],[-2.8,1.2,1.3],[2.9,1.1,1.3]];
 rockAt(o,r,[-3.9,2.3,-.4],[2.3,3.2,2.5],rc,24);rockAt(o,r,[3.9,2.2,-.5],[2.3,3.1,2.5],rc,24);rockAt(o,r,[0,4.4,-.9],[4.4,1.7,2.6],rc,22);rockAt(o,r,[0,5.1,-3.6],[5.8,3.2,3.2],rc,26);rockAt(o,r,[0,2.3,-6.5],[4.2,3.4,2.4],rc,20);for(const s of[-1,1])rockAt(o,r,[s*3.4,1.8,-4.1],[1.7,2.2,1.9],rc,16);
 rockAt(o,r,[-5.9,1.3,-1.4],[2.5,2.3,2.5],rc,18);rockAt(o,r,[6,1.2,-1.6],[2.5,2.2,2.5],rc,18);rockAt(o,r,[-2.9,.6,1.4],[1.2,1,1.1],rc,14);rockAt(o,r,[3,.5,1.3],[1.1,.9,1],rc,14);
 rockAt(o,r,[-1.9,.35,3.6],[.6,.45,.55],rc,10);rockAt(o,r,[2.4,.3,3.9],[.5,.4,.5],rc,10);rockAt(o,r,[0,6.2,-2.6],[3.4,1.6,2.4],rc,18);
 for(const s of[-1,1]){rockAt(o,r,[s*7.4,2.4,-4.4],[3.6,3.4,3.4],rc,22);rockAt(o,r,[s*8.6,1,.4],[1.9,1.4,1.8],rc,14)}rockAt(o,r,[0,6.4,-7.6],[6.2,4,3.6],rc,24);
 passage(o,1.55,3.05,1.35,-4);
 /* broken edges round the mouth, so it is not cut square */
 for(const s of[-1,1]){rockAt(o,r,[s*1.72,.75,1.55],[.62,1.05,.55],rc,12);rockAt(o,r,[s*1.62,2.05,1.5],[.5,.75,.45],rc,10);rockAt(o,r,[s*1.1,3.05,1.55],[.75,.42,.45],rc,10)}rockAt(o,r,[0,3.25,1.6],[.9,.4,.45],rc,10);
 /* teeth of stone along the brow */
 for(let i=0;i<5;i++){const x=-1.2+i*.6+(r()-.5)*.15;log(o,r,[x,3.15,1.15+(r()-.5)*.2],[x,2.55-r()*.4,1.2],.14,.03,5,rc[i%3],{tip:.1})}
 if(th==='web'){const wc=C('#e2e2da');for(let k=0;k<2;k++){const z=1.45+k*.05,cx=k?-.55:.6,cy=k?2.2:2.55;for(let i=0;i<8;i++){const a=i/8*6.2832,b=(i+1)/8*6.2832,R1=1.05+.2*r();sheet(o,[[cx,cy,z],[cx+Math.cos(a)*R1,cy+Math.sin(a)*R1,z],[cx+Math.cos(b)*R1*.9,cy+Math.sin(b)*R1*.9,z]],[0,0,1],scl(wc,i%2?1:.86),scl(wc,.7))}}
  for(let i=0;i<4;i++)lump(o,r,[-2.6+i*1.7,.3,2.7+(i%2)*.4],[.28,.34,.28],C('#e0d8c8'),10,1)}
 if(th==='ice'){for(let i=0;i<12;i++){const x=-1.5+i*.27;log(o,r,[x,3.05,1.3],[x,2.4-r()*.9,1.32],.08,.02,5,ICE,{tip:.2})}for(let i=0;i<5;i++){const a=r()*6.28,d=2.5+r()*2;lump(o,r,[Math.cos(a)*d,.45,Math.sin(a)*d*.6+1.8],[.35,.7,.35],ICE,10,0)}lump(o,r,[0,5.9,-1.4],[4.6,1.1,3],SNOW,20,0)}
 if(th==='slime'){const sg=C('#7ab83a');for(let i=0;i<7;i++){const x=-1.3+i*.43;log(o,r,[x,3.05,1.28],[x,2.6-r()*.9,1.3],.06,.04,5,sg,{tip:.15})}box(o,r,[.3,.04,3.1],[3.2,.06,2.2],[0,.3,0],C('#5a8a2a'),{jt:.1})}
 if(th==='root'){const wd=C('#5a4430');for(let i=0;i<6;i++){const a=(i-2.5)*.42,x0=Math.sin(a)*2.2,y0=4.2+Math.cos(a)*.6;log(o,r,[x0,y0,-.4],[x0*1.25+(r()-.5)*.5,.1,1.4+r()*.6],.2,.08,6,wd,{})}lump(o,r,[0,5.5,-1],[4.8,1.2,3.2],C('#4e6a2e'),22,0)}
 if(th==='grave'||th==='earth'||th==='stone'){for(let i=0;i<5;i++)log(o,r,[-1.5+i*.75,.08,3+(i%2)*.6],[-1.1+i*.75,.1,3.3+(i%2)*.6],.05,.05,4,BONE,{capA:true});lump(o,r,[1.6,.15,3.3],[.17,.15,.19],BONE,10,1)}
 if(th==='grave')fl.push([-2.5,.9,2.4,1,'ghost'],[2.6,.8,2.2,.8,'ghost']);
 if(th==='ash'){const gc=C('#7dff8a');box(o,r,[-.6,.04,3],[.08,.03,1.6],[0,.4,0],gc,{jt:0});box(o,r,[.5,.04,3.5],[.07,.03,1.2],[0,-.6,0],gc,{jt:0});fl.push([0,.4,-1.8,.8,'green'])}
 if(th==='stone')fl.push([-1.1,1.6,-2.2,.5,'fire']);
 return{geo:o.geo(),coll,fl,door:2.6}}

/* ================= world pass round 6 (10 Dec 2026): the other six ways in =================
   barrow (the Ninefold Crypt), iron (Gloomhold Undercroft), warren (Gutterholt), toll (the Old Toll Cellars), vault (the Thieves' Vault),
   temple (the Drowned Temple). Each returns {geo, coll, fl, door, pave:[z,r]} about the gate's origin, +z out toward the road. */
const {stone:STONE}=L2.kit;
const GRS=[C('#5c7a30'),C('#688636'),C('#52702b')];
/* a standing stone: a cleaved slab h tall, w wide, d thick, its foot sunk; turned ry; y0 the ground under it */
function upright(o,r,x,z,w,h,d,ry,moss,y0){const sy=(h+.25)/1.55;STONE(o,r,crag(r,w/2,sy,d/2,18,2,1,.72),[x,(y0||0)+.55*sy-.25,z],ry,[1,1,1],moss===undefined?.45:moss)}
/* a standing stone of given colours: a cleaved slab, lichen and moss on its top faces */
function ustone(o,r,x,z,w,h,d,ry,cs,moss,y0){const sy=(h+.25)/1.55,F=crag(r,w/2,sy,d/2,22,3,1,.66),R=rotf([(r()-.5)*.14,ry,(r()-.5)*.14]),ctr=[x,(y0||0)+.55*sy-.25,z],base=cs[Math.floor(r()*cs.length)];
 for(const f of F){const n=R(f.n);let c=mix(base,cs[Math.floor(r()*cs.length)],.3*r());if(moss&&n[1]>.5&&r()<.8)c=mix(c,moss,.5+.3*r());else if(r()<.12)c=mix(c,C('#b8b29a'),.3);face(o,f.p.map(p=>add(ctr,R(p))),n,c,.92+.14*r())}}
/* a mound of earth, grass on its back and bare earth (or stone) where it is steep */
function mound(o,r,ctr,s,np,G,E,S){for(const f of crag(r,s[0],s[1],s[2],np||24,0,0,1)){const n=f.n,c=n[1]>.42?G[Math.floor(r()*G.length)]:n[1]>.14?mix(G[G.length-1],E,.35+.4*r()):mix(E,S||E,.45*r());face(o,f.p.map(p=>add(ctr,p)),n,c,.93+.12*r())}}
/* runes cut in a face looking +z */
const RUN2=[[[0,0,0,1],[0,1,.4,.7],[0,.6,.4,.3]],[[0,0,0,1],[0,.5,.45,1],[0,.5,.45,0]],[[0,0,.45,1],[.45,0,0,1]],[[.22,0,.22,1],[0,.65,.45,.65]],[[0,0,0,1],[0,1,.45,.5],[.45,.5,0,0]],[[.22,0,.22,1],[0,.35,.45,.8],[0,.8,.45,.35]]];
function rune2(o,r,cx,cy,z,s,k,c){for(const[x0,y0,x1,y1]of RUN2[k%RUN2.length]){const a=[(x0-.22)*s,(y0-.5)*s],b=[(x1-.22)*s,(y1-.5)*s],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],L_=Math.hypot(b[0]-a[0],b[1]-a[1]);box(o,r,[cx+m[0],cy+m[1],z],[.075*s/.45,L_+.04,.04],[0,0,-Math.atan2(b[0]-a[0],b[1]-a[1])],c,{jt:0})}}
/* another builder's geometry set in, turned any way */
function putR(o,g,at,rot){const pa=g.attributes.position.array,na=g.attributes.normal.array,ca=g.attributes.color.array,R=rotf(rot);
 for(let i=0;i<pa.length;i+=9){const T_=[0,1,2].map(k=>add(at,R([pa[i+k*3],pa[i+k*3+1],pa[i+k*3+2]])));o.tri(T_[0],T_[1],T_[2],R([na[i],na[i+1],na[i+2]]),[ca[i],ca[i+1],ca[i+2]])}}
/* a wall of dressed stones laid in courses: along local u (0..L), up v, through w (centred); at P0 turned ry. top: a height, or a function of u
   (a ruined wall's broken top); holes [u0,u1,v0,v1] are left open (their lintels and arches are laid apart); a dark core shows in the joints */
function masonry(o,r,P0,ry,L,top,D,cs,holes,opt){opt=opt||{};const R=rotf([0,ry,0]),tf=typeof top==='function'?top:()=>top,ch0=opt.ch||.4,bl=opt.bl||1,jt=opt.jt===undefined?.05:opt.jt,hs=holes||[],core=opt.core||scl(cs[0],.42);
 const cut=(segs,v0,v1)=>{for(const H of hs){if(v1<=H[2]+.03||v0>=H[3]-.03)continue;const ns=[];for(const[a,b]of segs){if(b<=H[0]||a>=H[1]){ns.push([a,b]);continue}if(a<H[0])ns.push([a,H[0]]);if(b>H[1])ns.push([H[1],b])}segs=ns}return segs};
 /* the core, in strips that follow a broken top */
 const nS=Math.max(1,Math.ceil(L/.6));for(let k=0;k<nS;k++){const a0=k*L/nS,a1=(k+1)*L/nS,tt=Math.min(tf(a0),tf((a0+a1)/2),tf(a1))-.06;if(tt<.1)continue;
  const vs=[0,tt];for(const H of hs)if(H[1]>a0&&H[0]<a1)vs.push(Math.max(0,Math.min(tt,H[2])),Math.max(0,Math.min(tt,H[3])));const B=[...new Set(vs)].sort((x,y)=>x-y);
  for(let i=0;i<B.length-1;i++){const v0=B[i],v1=B[i+1];if(v1-v0<.02)continue;const vm=(v0+v1)/2;for(const[a,b]of cut([[a0,a1]],vm-.001,vm+.001))if(b-a>.02)box(o,r,add(P0,R([(a+b)/2,(v0+v1)/2,0])),[b-a,v1-v0,D*.84],[0,ry,0],core,{jt:0})}}
 let vmax=0;for(let i=0;i<=24;i++)vmax=Math.max(vmax,tf(i/24*L));let v=0;
 while(v<vmax-.06){const ch=ch0*(.82+.36*r());let u=-r()*bl*.6;
  while(u<L){const Lb=bl*(.55+.6*r()),u0=Math.max(0,u),u1=Math.min(L,u+Lb);u+=Lb;
   for(const[a,b]of cut([[u0,u1]],v,v+ch)){if(b-a<.14)continue;const uc=(a+b)/2,t=tf(uc);if(v+ch*.45>t)continue;const hh=Math.min(ch,t-v),c=scl(cs[Math.floor(r()*cs.length)],.88+.22*r()),tc=opt.moss&&v+hh>=t-.02&&r()<.75?mix(c,opt.moss,.5+.35*r()):undefined;
    box(o,r,add(P0,R([uc,v+hh/2,(r()-.5)*.04])),[b-a-.025,hh-.02,D*(.97+.06*r())],[0,ry,0],c,{jt,top:tc})}}
  v+=ch}}
/* a round-headed doorway's dressed surround in a wall looking +z (front zf, back zb): jambs of long and short stones, a ring of voussoirs
   with a keystone, the wall filled flat between the ring and the square it stands in. Returns the hole to leave in the masonry. */
function archDoor(o,r,cx,hw,vs,dr,zb,zf,c,cf,keyc){
 for(const s of[-1,1]){let y=0,k=0;while(y<vs-.05){const h=Math.min(vs-y,.4+.14*r()),wide=k%2===0;box(o,r,[cx+s*(hw+(wide?dr*.6:dr*.42)),y+h/2,(zb+zf)/2+.03],[wide?dr*1.2:dr*.84,h-.02,zf-zb+.08],[0,0,0],scl(c,.92+.16*r()),{jt:.03});y+=h;k++}}
 const n=9,cy=vs,top=vs+hw+dr;for(let i=0;i<n;i++){const t0=Math.PI*(1-i/n),t1=Math.PI*(1-(i+1)/n),g=.012,key=i===Math.floor(n/2),R1=hw+dr*(key?1.22:1);
  const P_=(t,rad)=>[cx+Math.cos(t)*rad,cy+Math.sin(t)*rad],q=[P_(t0-g,hw),P_(t1+g,hw),P_(t1+g,R1),P_(t0-g,R1)],z1=zf+.05,z0=zb-.02,cc=key&&keyc?keyc:scl(c,.9+.18*r());
  const F=q.map(p=>[p[0],p[1],z1]),B=q.map(p=>[p[0],p[1],z0]),ctr=[cx+Math.cos((t0+t1)/2)*(hw+R1)/2,cy+Math.sin((t0+t1)/2)*(hw+R1)/2,(z0+z1)/2];
  face(o,F,[0,0,1],cc,1);face(o,B,[0,0,-1],cc,1);for(let k=0;k<4;k++){const k2=(k+1)%4,fq=[F[k],F[k2],B[k2],B[k]],m=mul(add(add(fq[0],fq[1]),add(fq[2],fq[3])),.25);face(o,fq,sub(m,ctr),cc,1)}
  const p0=P_(t0,hw+dr),p1=P_(t1,hw+dr);if(Math.min(p0[1],p1[1])<top-.03){const fq=[[p0[0],p0[1]],[p1[0],p1[1]],[p1[0],top],[p0[0],top]];face(o,fq.map(p=>[p[0],p[1],zf-.03]),[0,0,1],cf,1);face(o,fq.map(p=>[p[0],p[1],zb+.03]),[0,0,-1],cf,1)}}
 return[cx-hw-dr*.84,cx+hw+dr*.84,0,top]}
/* a banner hung flat on a wall looking +z, from an iron bar; ragged at its foot, a lozenge on it */
function hang(o,r,top,w,h,c0,c1){const nu=3,nv=4,Pt=(i,j)=>{const u=i/nu,v=j/nv,rag=j===nv?(i%2?.24:-.04)+(r()-.5)*.12:0;return[top[0]-w/2+u*w,top[1]-v*h-rag,top[2]+Math.sin(u*3.1+v*2)*.05]};
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)sheet(o,[Pt(i,j),Pt(i+1,j),Pt(i+1,j+1),Pt(i,j+1)],[0,0,1],j===0?scl(c0,1.08):c0,scl(c0,.78));
 log(o,r,[top[0]-w/2-.15,top[1]+.04,top[2]],[top[0]+w/2+.15,top[1]+.04,top[2]],.05,.05,5,IRON,{capA:true,jt:0});
 const zc=top[2]+.1,m=[top[0],top[1]-h*.42],d=Math.min(w,h)*.24;face(o,[[m[0],m[1]+d,zc],[m[0]+d*.75,m[1],zc],[m[0],m[1]-d,zc],[m[0]-d*.75,m[1],zc]],[0,0,1],c1,1)}
/* a leafless tree, crooked and splitting */
function deadTree(o,r,b,h,c){const br=(a,d,L,rad,n)=>{const e=add(a,mul(d,L));log(o,r,a,e,rad,rad*.66,5,c,{capB:n<=0});if(n<=0)return;const k=2+(r()<.4?1:0);
  for(let i=0;i<k;i++){const t=r()*6.283,sp=.55+r()*.5,nd=nrm(add(mul(d,1.2),[Math.cos(t)*sp,.15+r()*.35,Math.sin(t)*sp]));br(e,nd,L*(.58+r()*.2),rad*.62,n-1)}};
 br(b,nrm([(r()-.5)*.25,1,(r()-.5)*.25]),h*.42,Math.max(.12,h*.065),3)}
function reeds(o,r,x,z,n,cs){for(let i=0;i<n;i++){const a=r()*6.283,d=r()*.5,bx=x+Math.cos(a)*d,bz=z+Math.sin(a)*d,h=.8+r()*1;log(o,r,[bx,-.05,bz],[bx+(r()-.5)*.4,h,bz+(r()-.5)*.4],.035,.004,3,cs[Math.floor(r()*cs.length)],{jt:0})}}
/* a pool of still water, a rim of mud about it */
function pool(o,r,x,z,rx,rz,c,rim){const n=10,P_=[],Q=[];for(let i=0;i<n;i++){const a=i/n*6.283,k=.8+.32*r();P_.push([x+Math.cos(a)*rx*k,.035,z+Math.sin(a)*rz*k]);Q.push([x+Math.cos(a)*(rx*k+.5),.018,z+Math.sin(a)*(rz*k+.5)])}
 for(let i=0;i<n;i++){const j=(i+1)%n;if(rim)face(o,[[x,.018,z],Q[i],Q[j]],[0,1,0],rim,1);face(o,[[x,.035,z],P_[i],P_[j]],[0,1,0],c,1)}}
function ivy(o,r,at,n,sp,cs){for(let i=0;i<n;i++)lump(o,r,add(at,[(r()-.5)*sp[0],(r()-.5)*sp[1],(r()-.5)*sp[2]]),[.15+.12*r(),.13+.1*r(),.11+.08*r()],cs[Math.floor(r()*cs.length)],7,1)}
function flags(o,r,x0,x1,z0,z1,cs,sk,y){for(let z=z0;z<z1-.2;z+=.82)for(let x=x0;x<x1-.2;x+=.86){if(r()<(sk||0))continue;box(o,r,[x+.43+(r()-.5)*.1,(y||0)-.03,z+.41+(r()-.5)*.1],[.74+.1*r(),.14,.72+.1*r()],[0,(r()-.5)*.2,0],scl(cs[Math.floor(r()*cs.length)],.88+.2*r()),{jt:.12})}}
/* an iron bracket on a wall looking +z with a torch in it; the flame is the game's */
function wallTorch(o,r,x,y,z,fl,kind,s){log(o,r,[x,y-.25,z],[x,y-.1,z+.34],.035,.035,4,IRON,{jt:0});log(o,r,[x,y+.12,z],[x,y,z+.34],.03,.03,4,IRON,{jt:0});
 log(o,r,[x,y-.32,z+.36],[x,y+.12,z+.4],.05,.07,5,WOOD,{capB:false});lathe(o,r,[x,y+.08,z+.4],[[0,.07],[.2,.13]],6,IRON,{});lump(o,r,[x,y+.22,z+.4],[.07,.05,.07],EMBER,7,1);fl.push([x,y+.36,z+.4,s||.45,kind||'fire'])}

/* ================= the Ninefold Crypt: a long barrow behind a crescent of dry-stone walling and nine standing stones ================= */
function barrow(op){MOSS=null;const o=Out(),r=rngf(op.seed||9),gh=op.fire||'ghost',fl=[],coll=[],ER=C('#6a5a40'),
 SL=['#86827a','#77736b','#928e84','#6e6a63'].map(C),lt=C('#a8a498'),dk=C('#4c4a46');
 mound(o,r,[0,-.3,-6.6],[7.6,4.6,6],46,GRS,ER,SL[1]);mound(o,r,[0,-.6,-13.4],[6.2,3.8,6.6],38,GRS,ER,SL[1]);for(const s of[-1,1])mound(o,r,[s*5.7,-.7,-.4],[2.9,2.8,3.5],22,GRS,ER,SL[1]);
 /* the forecourt's crescent of dry-stone walling, earth banked behind it */
 const CZ=5.6,RR=5.8,P=(t,d)=>[Math.sin(t)*(RR+(d||0)),CZ-Math.cos(t)*(RR+(d||0))],hw=t=>2.35-1.05*Math.min(1,Math.abs(t)/1.22);
 for(const sd of[-1,1]){let y=0;while(y<2.3){const ch=.2+.1*r();let t=.24+r()*.05;while(t<1.22){const L=.45+.5*r(),dt=L/RR,tc=t+dt/2;t+=dt;if(y+ch*.5>hw(tc))continue;const[x,z]=P(sd*tc),
   c=scl(SL[Math.floor(r()*4)],.86+.24*r()),top=y+ch>=hw(tc)-.14;box(o,r,[x,y+ch/2,z],[L-.03,ch-.025,.8],[0,-sd*tc,0],c,{jt:.1,top:top&&r()<.8?mix(c,GRS[0],.6):undefined})}y+=ch}
  for(let t=.24;t<1.2;t+=.1){const[x,z]=P(sd*(t+.05));box(o,r,[x,(hw(t+.05)-.1)/2,z],[.62,hw(t+.05)-.1,.5],[0,-sd*(t+.05),0],dk,{jt:0})}
  for(const t of[.62,.9,1.14]){const[x,z]=P(sd*t,1.4);mound(o,r,[x,-.6,z],[1.7,hw(t)+.75,1.5],16,GRS,ER)}
  for(let t=.36;t<1.2;t+=.17){const[x,z]=P(sd*t);coll.push([x,z,.55])}}
 /* the doorway: two great dressed stones and a lintel with the nine-ring cut on it, runes either side; a capstone over all */
 const dz=-.05,zf=dz+.62;for(const s of[-1,1]){box(o,r,[s*1.42,1.45,dz],[.8,2.95,1.0],[0,0,s*-.02],scl(SL[0],1.05),{jt:.06,top:lt});coll.push([s*1.42,dz,.6])}
 box(o,r,[0,3.32,dz],[4.3,.86,1.2],[0,0,.01],SL[2],{jt:.04,top:mix(SL[2],GRS[0],.5)});STONE(o,r,crag(r,2.4,.62,1.35,16,2,0,.7),[-.1,4.05,dz-.75],.05,[1,1,1],.7);
 passage(o,1.03,2.9,dz+.48,-.38);
 for(let i=0;i<9;i++){const a=i/9*6.2832+Math.PI/2;lump(o,r,[Math.cos(a)*.27,3.32+Math.sin(a)*.27,zf],[.055,.055,.035],lt,6,1)}lump(o,r,[0,3.32,zf],[.075,.075,.035],lt,6,1);
 for(let i=0;i<3;i++){rune2(o,r,-.82-i*.5,3.3,zf,.42,i,dk);rune2(o,r,.82+i*.5,3.3,zf,.42,i+3,dk)}
 /* the stone that sealed it, rolled aside and leaning on the wall */
 {const[x,z]=P(.42,-.62);box(o,r,[x,1.25,z],[1.8,2.55,.32],[-.22,-.42,0],SL[1],{jt:.08,top:mix(SL[1],GRS[0],.5)});coll.push([x,z,.8])}
 /* cold fire in two stone bowls before the door, and far in the passage */
 for(const s of[-1,1]){const x=s*1.62,z=2.0;box(o,r,[x,.4,z],[.62,.8,.62],[0,.4,0],SL[3],{jt:.06});lathe(o,r,[x,.8,z],[[0,.14],[.12,.38],[.28,.48],[.34,.45]],8,dk,{top:C('#2a3434')});fl.push([x,1.2,z,.85,gh]);coll.push([x,z,.5])}
 fl.push([0,1.0,-.2,.5,gh]);
 /* nine stones: eight before the walling, the ninth on the mound's crown */
 const HS=[2.85,2.45,2.05,1.7];for(const s of[-1,1])for(let i=0;i<4;i++){const t=s*(.5+i*.25),[x,z]=P(t,-.95),h=HS[i]*(.94+.12*r());ustone(o,r,x,z,1.0+.2*r(),h,.72,-t,SL,GRS[0]);coll.push([x,z,.6])}
 ustone(o,r,0,-6.4,1.15,2.9,.75,.1,SL,GRS[0],3.5);for(const[x,z]of[[-1.6,-5.6],[1.8,-7]]){for(let i=0;i<5;i++)lump(o,r,[x+(r()-.5)*.6,3.6+i*.12,z+(r()-.5)*.6],[.3,.22,.28],SL[i%4],9,1)}
 /* the path in: worn flags, moss between */
 for(let j=0;j<8;j++)for(let i=-1;i<=1;i++){if(r()<.18)continue;const x=i*.82+(r()-.5)*.14,z=.85+j*.86+(r()-.5)*.12,c=mix(SL[Math.floor(r()*4)],GRS[1],r()*.35);box(o,r,[x,-.03,z],[.74+.1*r(),.14,.76+.1*r()],[0,(r()-.5)*.3,0],c,{jt:.12})}
 /* a dead tree on the horn of the mound, bones at the threshold */
 deadTree(o,r,[-6.1,1.2,-1.4],4.6,C('#4a4038'));coll.push([-6.1,-1.4,.5]);
 for(let i=0;i<4;i++)log(o,r,[-.7+i*.45,.06,1.1+(i%2)*.3],[-.4+i*.45,.08,1.35+(i%2)*.3],.04,.04,4,BONE,{capA:true});lump(o,r,[.9,.13,1.4],[.15,.13,.17],BONE,10,1);
 coll.push([0,-6.6,6.2],[-4.8,-5,3.6],[4.8,-5,3.6],[0,-13.4,5.8],[-5.7,-.4,2.6],[5.7,-.4,2.6]);
 return{geo:o.geo(),coll,fl,door:1.7,pave:[3.2,4.6]}}

/* ================= Gloomhold Undercroft: the black gatehouse at the foot of the crags, its portcullis half raised ================= */
function iron(op){MOSS=null;const o=Out(),r=rngf(op.seed||13),fk=op.fire||'green',fl=[],coll=[],K=op.held,
 BS=['#4a4744','#55514c','#423f3b','#5c5752'].map(C),core=C('#181716'),dk=C('#2c2a28'),RK=['#45403b','#38342f','#504a44'].map(C),IR=C('#262423'),B0=C(K.b[0]),B1=C(K.b[1]);
 rockAt(o,r,[0,7.5,-6.5],[9.5,6.5,5],RK,30);for(const s of[-1,1]){rockAt(o,r,[s*10.5,4.2,-3.2],[4.4,4.8,4],RK,24);rockAt(o,r,[s*10.6,1.3,-1.6],[4.2,2.4,3.6],RK,18);rockAt(o,r,[s*13.6,1.6,.6],[2.8,2.2,2.6],RK,16);rockAt(o,r,[s*4.6,12.6,-7.6],[1.4,4.4,1.4],RK,14);rockAt(o,r,[s*8.2,10.4,-6],[1.2,3.6,1.2],RK,12)}rockAt(o,r,[0,13.5,-9],[5,3,3.5],RK,20);
 /* the wall: great blocks, the gateway cut square with its upper corners chamfered */
 const WL=13,WH=7.4,Z0=.7,Z1=2.1,ZC=(Z0+Z1)/2,D=Z1-Z0,HW=1.75,HT=4.75;
 masonry(o,r,[-WL/2,0,ZC],0,WL,WH,D,BS,[[WL/2-HW,WL/2+HW,0,HT]],{ch:.72,bl:1.9,core,jt:.03});
 for(const s of[-1,1])slabZ(o,r,[[s*HW,3.7],[s*HW,HT+.01],[s*.85,HT+.01]],Z0,Z1+.02,BS[1]);
 for(const s of[-1,1]){box(o,r,[s*(HW+.32),2.35,ZC+.2],[.66,4.7,D+.42],[0,0,0],BS[2],{jt:.02});for(const y of[1.2,2.6,4.0])box(o,r,[s*(HW+.32),y,ZC+.43],[.72,.14,D+.1],[0,0,0],IR,{jt:0})}
 box(o,r,[0,5.25,ZC+.24],[4.8,1.0,D+.5],[0,0,0],dk,{jt:.02});box(o,r,[0,5.25,Z1+.5],[1.3,.8,.12],[0,0,.785],IR,{jt:0});lump(o,r,[0,5.25,Z1+.62],[.26,.28,.24],BONE,10,1);
 for(let i=0;i<5;i++){const a=(i-2)*.38;log(o,r,[Math.sin(a)*.5,5.55+Math.cos(a)*.3,Z1+.56],[Math.sin(a)*1.25,5.65+Math.cos(a)*1.15,Z1+.56],.07,.012,4,IR,{tip:.1})}
 /* the battered foot of the wall */
 for(const s of[-1,1])taper(o,r,[s*4.25,0,Z1+.05],4.5,1.1,4.5,.25,1.3,BS[2],-.42,BS[0]);
 /* the portcullis, raised to head height */
 const PZ=Z0+.5;for(let i=0;i<9;i++){const x=-1.6+i*.4;log(o,r,[x,2.6,PZ],[x,4.7,PZ],.045,.045,4,IR,{jt:0});log(o,r,[x,2.62,PZ],[x,2.22,PZ],.045,.006,4,IRONL,{jt:0})}for(const y of[2.85,3.6,4.35])box(o,r,[0,y,PZ],[3.32,.09,.09],[0,0,0],IR,{jt:0});
 passage(o,1.72,4.72,Z1-.02,-1.1);fl.push([0,2.3,-.6,.6,fk]);
 /* towers either side: battered feet, coursed fronts, slits, a crown of spiked merlons and a green fire on each */
 for(const s of[-1,1]){const tx=s*8.05,tz=1.0;taper(o,r,[tx,0,tz],4.5,4.7,3.7,3.9,2.3,BS[2],0,BS[0]);box(o,r,[tx,2.2+3.8,tz],[3.6,7.6,3.8],[0,0,0],core,{jt:0});
  masonry(o,r,[tx-1.82,2.2,tz+1.9+.12],0,3.64,7.6,.3,BS,[],{ch:.72,bl:1.5,core,jt:.03});masonry(o,r,[tx+s*1.92,2.2,s>0?tz-1.9:tz+1.9],s>0?-Math.PI/2:Math.PI/2,3.8,7.6,.3,BS,[],{ch:.72,bl:1.5,core,jt:.03});
  for(const y of[5.6,7.8])box(o,r,[tx+s*2.08,y,tz+.2],[.05,1.1,.16],[0,0,0],C('#050404'),{jt:0});
  for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1],[0,1],[0,-1],[-1,0],[1,0]]){const mx=tx+a*1.55,mz=tz+b*1.6;box(o,r,[mx,10.3,mz],[.82,1.0,.82],[0,0,0],BS[(a+b+3)%4],{jt:.04});log(o,r,[mx,10.8,mz],[mx,11.6,mz],.06,.01,4,IR,{tip:.1})}
  box(o,r,[tx,9.88,tz],[4.0,.3,4.2],[0,0,0],BS[3],{jt:.02});put(o,C2.brazier({},op.seed+s*7),[tx,9.9,tz],0);fl.push([tx,9.9+1.48,tz,1.1,fk]);
  hang(o,r,[tx,8.95,tz+2.25],1.7,3.9,B0,B1);coll.push([tx,tz,2.7])}
 /* the parapet of the wall, spiked */
 for(let i=0;i<8;i++){const x=-5.95+i*1.7;box(o,r,[x,WH+.47,Z1-.38],[.9,.95,.72],[0,0,0],BS[i%4],{jt:.04});log(o,r,[x,WH+.95,Z1-.38],[x,WH+1.65,Z1-.38],.055,.01,4,IR,{tip:.1})}
 /* chains hanging by the gate */
 for(const s of[-1,1]){const x=s*3.15;lathe(o,r,[x,5.7,Z1+.06],[[0,.12],[.06,.12]],6,IRONL,{});for(let k=0;k<9;k++)box(o,r,[x+Math.sin(k*.7)*.02,5.52-k*.26,Z1+.12],[k%2?.05:.14,.24,k%2?.14:.05],[0,0,0],IR,{jt:0})}
 /* green fire in iron braziers on plinths, skulls on pikes, barricades of the garrison, dark flags to the gate */
 for(const s of[-1,1]){const x=s*3.0,z=4.5;box(o,r,[x,.36,z],[1.0,.72,1.0],[0,0,0],BS[1],{jt:.03});put(o,C2.brazier({},op.seed+s*3),[x,.72,z],0);fl.push([x,.72+1.48,z,1,fk]);coll.push([x,z,.65]);
  for(const[px,pz]of[[s*4.3,6.6],[s*5.1,8.8]]){log(o,r,[px,-.3,pz],[px,3.0,pz],.05,.04,4,IR,{jt:0});lump(o,r,[px,3.12,pz],[.17,.19,.2],BONE,10,1);log(o,r,[px-.3,2.6,pz],[px+.3,2.62,pz],.03,.03,4,IR,{jt:0});coll.push([px,pz,.25])}
  put(o,C2.spikes(K,3.6,op.seed+s*11),[s*5.6,0,5.2],s*.5);coll.push([s*5.6,5.2,1.3])}
 flags(o,r,-2.1,2.1,Z1+.1,9.4,[C('#3a3836'),C('#2e2c2a'),C('#44403c')],.08);
 coll.push([-5.2,ZC,1.2],[-3.1,ZC,1.1],[3.1,ZC,1.1],[5.2,ZC,1.2],[0,-6.5,6.2],[-10.5,-3,4],[10.5,-3,4],[-13.6,.6,2.4],[13.6,.6,2.4]);
 return{geo:o.geo(),coll,fl,door:2.8,pave:[4.2,5]}}

/* ================= Gutterholt Warren: a burrow in an earth bank, a crude frame hung with bones, totems, a lookout on stilts ================= */
function warren(op){MOSS=C('#5f7a34');const o=Out(),r=rngf(op.seed||15),fl=[],coll=[],K=op.held,P=C2.kit.pal(K),
 rc=['#6e5e48','#7a7266','#5e5040','#8a8274','#665a4a'].map(C),HD=C('#8a6a48'),w=P.w,wd=P.wd;
 rockAt(o,r,[0,3.4,-4.2],[6.4,3.2,3.6],rc,26);rockAt(o,r,[0,5.2,-7.6],[7,3.4,3.4],rc,24);rockAt(o,r,[0,4.3,-1.6],[3.3,1.5,2],rc,18);
 for(const s of[-1,1]){rockAt(o,r,[s*4.6,1.9,-1.6],[2.4,2.6,2.6],rc,20);rockAt(o,r,[s*7.4,1.6,-3],[3,2.6,3],rc,20);rockAt(o,r,[s*9.8,.8,.2],[2,1.4,2],rc,14);rockAt(o,r,[s*1.75,.7,1.2],[.6,1.0,.55],rc,12);rockAt(o,r,[s*1.5,2.1,1.15],[.55,.7,.45],rc,10)}
 rockAt(o,r,[0,2.95,.6],[2.2,.7,1.0],rc,14);passage(o,1.3,2.55,1.3,-.25);MOSS=null;
 /* the frame: two leaning posts lashed to a lintel log, a skull and horns on it, bones on cords */
 for(const s of[-1,1]){log(o,r,[s*1.62,-.4,1.75],[s*1.38,2.85,1.6],.2,.17,6,w,{capB:true,cc:P.cut});log(o,r,[s*1.45,2.62,1.66],[s*1.45,2.98,1.66],.25,.25,6,P.rope,{capB:false,jt:.03});coll.push([s*1.6,1.75,.3])}
 log(o,r,[-2.15,2.8,1.66],[2.2,2.88,1.62],.2,.2,6,w,{capA:true,cc:P.cut});lump(o,r,[0,3.17,1.8],[.26,.28,.3],BONE,10,1);for(const t of[-1,1])log(o,r,[t*.2,3.32,1.76],[t*.78,3.78,1.7],.07,.02,5,BONE,{tip:.15});
 for(const x of[-1.1,-.55,.6,1.15]){const y1=2.05+r()*.3;log(o,r,[x,2.68,1.76],[x,y1,1.76],.01,.01,3,P.rope,{capB:false});log(o,r,[x-.08,y1,1.76],[x+.08,y1-.26,1.76],.035,.03,4,BONE,{})}
 for(const s of[-1,1]){const x0=s*1.25,x1=s*.78;sheet(o,[[x0,2.64,1.5],[x1,2.64,1.53],[x1+s*.14,.3,1.68],[x0+s*.06,.22,1.6]],[0,0,1],HD,scl(HD,.7))}
 /* torches on posts either side, totems beyond them */
 for(const s of[-1,1]){put(o,C2.torch(K,op.seed+s),[s*2.15,0,2.1],0);fl.push([s*2.15,2.5,2.1,.42,'fire']);coll.push([s*2.15,2.1,.2]);
  const x=s*3.3,z=2.5;log(o,r,[x,-.3,z],[x+(r()-.5)*.15,3.9,z],.13,.1,6,wd,{capB:true,cc:P.cut});log(o,r,[x-.55,3.1,z],[x+.55,3.15,z],.06,.06,4,wd,{capA:true});
  for(const xx of[-.5,.5]){log(o,r,[x+xx,3.12,z],[x+xx,2.72,z],.01,.01,3,P.rope,{capB:false});lump(o,r,[x+xx,2.6,z],[.14,.16,.17],BONE,8,1)}
  lump(o,r,[x,4.05,z],[.2,.22,.25],BONE,10,1);for(const t of[-1,1])log(o,r,[x+t*.12,4.15,z],[x+t*.5,4.55,z-.05],.05,.015,4,BONE,{tip:.12});
  sheet(o,[[x,3.72,z+.12],[x+s*.56,3.62,z+.15],[x+s*.46,2.9,z+.18],[x,3.0,z+.12]],[0,0,1],P.b0,scl(P.b0,.7));coll.push([x,z,.3])}
 /* a lookout on stilts, its deck fenced with stakes, a banner and a ladder */
 {const x=5.9,z=3.2,H=3.3;for(const a of[-1,1])for(const b of[-1,1])log(o,r,[x+a*1.05,-.4,z+b*1.05],[x+a*.9+(r()-.5)*.1,H+.95,z+b*.9],.1,.08,5,w,{capB:true,cc:P.cut});
  for(let i=0;i<6;i++)box(o,r,[x,H,z-1+i*.4],[2.35,.1,.38],[0,(r()-.5)*.06,0],mix(P.cut,w,.5),{jt:.1});for(const b of[-1,1])log(o,r,[x-1.05,H-.6,z+b*1.0],[x+1.05,H-.55,z+b*1.0],.06,.06,4,wd,{});
  for(let i=0;i<16;i++){const t=i/16,side=Math.floor(t*4),f=t*4-side,px=side===0?-1.1+f*2.2:side===1?1.1:side===2?1.1-f*2.2:-1.1,pz=side===0?-1.1:side===1?-1.1+f*2.2:side===2?1.1:1.1-f*2.2;if(side===2&&f>.3&&f<.6)continue;log(o,r,[x+px,H,z+pz],[x+px*1.03,H+.95+r()*.25,z+pz*1.03],.05,.04,4,w,{tip:.12})}
  for(const s of[-.3,.3])log(o,r,[x+s,-.1,z+2.4],[x+s,H+.4,z+1.1],.04,.04,4,wd,{});for(let k=1;k<8;k++){const t=k/8;log(o,r,[x-.3,-.1+t*(H+.5),z+2.4-t*1.3],[x+.3,-.1+t*(H+.5),z+2.4-t*1.3],.025,.025,4,wd,{})}
  put(o,C2.banner(K,op.seed+3),[x+.7,H,z-.7],.4);coll.push([x,z,1.45])}
 put(o,C2.spikes(K,3.4,op.seed+9),[-4.6,0,4.6],.6);coll.push([-4.6,4.6,1.2]);put(o,C2.spikes(K,3,op.seed+10),[3.0,0,6.2],-.35);coll.push([3.0,6.2,1.1]);
 put(o,C2.campfire(K,op.seed+5),[-3.8,0,7.4],.4);fl.push([-3.8,.45,7.4,1.1,'fire']);
 put(o,C2.hides(K,op.seed+7),[-7.2,0,3.4],.9);coll.push([-7.2,3.4,.6]);put(o,C2.smalls(K,op.seed+8),[2.9,0,1.9],2.4);coll.push([2.9,1.9,.6]);
 /* a heap of what they have eaten */
 lump(o,r,[-2.5,.1,2.4],[.9,.3,.7],C('#4e4030'),12,1);for(let i=0;i<7;i++){const a=r()*6.28;log(o,r,[-2.5+Math.cos(a)*.6,.3,2.4+Math.sin(a)*.4],[-2.5+Math.cos(a+1)*.3,.42,2.4+Math.sin(a+1)*.25],.04,.035,4,BONE,{capA:true})}lump(o,r,[-2.3,.48,2.3],[.15,.14,.17],BONE,10,1);
 coll.push([0,-4.2,5.6],[0,-7.6,6],[-4.6,-1.6,2.2],[4.6,-1.6,2.2],[-7.4,-3,2.8],[7.4,-3,2.8],[-9.8,.2,1.8],[9.8,.2,1.8]);
 return{geo:o.geo(),coll,fl,door:2.4,pave:[3.6,4]}}

/* ================= the Old Toll Cellars: a ruined toll-house on a terrace, the cellar's arched door in the terrace wall below ================= */
function toll(op){MOSS=null;const o=Out(),r=rngf(op.seed||17),fl=[],coll=[],K=op.held,P=C2.kit.pal(K),
 SC=['#857561','#91806a','#786854','#9a8a72'].map(C),core=C('#6f6253'),lt=C('#b4a48a'),BEAM=C('#3e2c1e'),PL=C('#c8bca0'),SLT=[C('#545056'),C('#4a464c'),C('#5e5a5e')],ER=C('#6a5a42'),mo=C('#6a7a3a');
 const TH=2.4;
 /* the terrace: a retaining wall to the road, the cellar door in it; side walls; grass on top; a bank behind */
 const hole=archDoor(o,r,0,.82,1.3,.34,.3,1.0,lt,SC[2],C('#a89a80'));
 masonry(o,r,[-5.4,0,.65],0,10.8,TH,.7,SC,[[hole[0]+5.4,hole[1]+5.4,0,hole[3]]],{ch:.38,bl:.95,core,moss:mo});
 masonry(o,r,[-5.05,0,.3],Math.PI/2,7.8,TH,.7,SC,[],{ch:.38,bl:.95,core,moss:mo});masonry(o,r,[5.05,0,-7.5],-Math.PI/2,7.8,TH,.7,SC,[],{ch:.38,bl:.95,core,moss:mo});
 for(let x=-5.3;x<5.3;x+=.9+.2*r())box(o,r,[x+.45,TH+.07,.72],[.9,.14,.86],[0,(r()-.5)*.05,0],scl(lt,.9+.15*r()),{jt:.06,top:r()<.4?mix(lt,mo,.5):undefined});
 box(o,r,[0,TH-.1,-3.6],[10.1,.2,7.8],[0,0,0],ER,{jt:0,top:GRS[1]});mound(o,r,[0,-.4,-7.8],[5.6,2.9,2.8],24,GRS,ER);
 passage(o,.8,2.15,1.0,-3.4);fl.push([0,1.1,-2.6,.4,'fire']);
 /* the door, thrown open into the dark */
 {const R_=rotf([0,1.2,0]),hx=-.8;box(o,r,add([hx,1.0,.62],R_([.76,0,0])),[1.5,1.95,.1],[0,1.2,0],C('#4a3424'),{jt:.02});for(const y of[.4,1.5])box(o,r,add([hx,y,.62],R_([.76,0,.07])),[1.45,.1,.04],[0,1.2,0],IRON,{jt:0})}
 /* a lantern on a bracket by the door; a stair up the terrace to the right */
 log(o,r,[-1.55,2.0,1.02],[-1.55,2.0,1.45],.03,.03,4,IRON,{jt:0});log(o,r,[-1.55,2.0,1.45],[-1.55,1.82,1.45],.01,.01,3,IRON,{jt:0});box(o,r,[-1.55,1.62,1.45],[.24,.34,.24],[0,0,0],IRON,{jt:0});lump(o,r,[-1.55,1.62,1.45],[.09,.12,.09],C('#ffd890'),6,1);fl.push([-1.55,1.62,1.45,.3,'fire']);
 for(let i=0;i<7;i++){const h=(i+1)*TH/7;box(o,r,[1.95+i*.46,h/2,1.6],[.48,h,1.1],[0,0,0],scl(SC[i%4],.95+.1*r()),{jt:.04,top:lt})}coll.push([2.6,1.6,.6],[3.6,1.6,.6],[4.5,1.6,.6]);
 /* the toll-house: stone below, a timber-framed gable above, half its roof fallen in */
 const Y=TH,hx0=-3.8,hx1=2.4,hz0=-6.6,hz1=-1.4,WH2=2.7,rt=u=>u<3.9?WH2:Math.max(1.1,WH2-(u-3.9)*.9+Math.sin(u*7)*.25);
 masonry(o,r,[hx0,Y,hz1],0,hx1-hx0,rt,.6,SC,[[2.6,3.7,0,2.0],[1.0,1.7,1.0,1.9]],{ch:.36,bl:.9,core,moss:mo});
 box(o,r,[hx0+3.15,Y+2.1,hz1+.05],[1.4,.24,.72],[0,0,0],BEAM,{jt:.04});box(o,r,[hx0+1.35,Y+1.98,hz1+.05],[1.0,.2,.7],[0,0,0],BEAM,{jt:.04});box(o,r,[hx0+1.35,Y+.97,hz1+.12],[.9,.08,.6],[0,0,0],lt,{jt:.04});
 box(o,r,[hx0+3.15,Y+1.0,hz1-.25],[1.1,2.0,.1],[0,0,0],C('#060504'),{jt:0});box(o,r,[hx0+1.35,Y+1.45,hz1-.25],[.7,.9,.1],[0,0,0],C('#060504'),{jt:0});
 box(o,r,[hx0+1.85,Y+1.35,hz1+.36],[.08,.85,.42],[0,.5,.25],C('#5a4430'),{jt:.04});
 masonry(o,r,[hx0+.3,Y,hz1],Math.PI/2,hz1-hz0,u=>WH2+Math.max(0,2.3-Math.abs(u-2.6)*.9),.6,SC,[],{ch:.36,bl:.9,core,moss:mo});
 masonry(o,r,[hx1-.3,Y,hz0],-Math.PI/2,hz1-hz0,u=>1.2+Math.abs(Math.sin(u*1.9))*.9,.6,SC,[],{ch:.36,bl:.9,core,moss:mo});
 masonry(o,r,[hx0,Y,hz0+.3],0,hx1-hx0,u=>u<3?WH2:Math.max(1.2,WH2-(u-3)*.7),.6,SC,[],{ch:.36,bl:.9,core,moss:mo});
 /* the roof: slates on the left of the front slope, bare and broken rafters beyond; the gable's chimney */
 const RZ=(hz0+hz1)/2,RY=Y+WH2+2.3,ez=hz1+.3,ey=Y+WH2-.1;for(let k=0;k<12;k++){const x=hx0-.25+k*.5,brk=x>-.1;const len=brk?(x>1.0?0:1.6+r()*1.2):1;if(len===0)continue;const a=[x,RY,RZ],b=[x,brk?RY-(RY-ey)*len/3.6:ey,brk?RZ+(ez-RZ)*len/3.6:ez];log(o,r,a,b,.07,.07,4,BEAM,{capB:true});log(o,r,a,[x,ey,hz0-.3],.07,.07,4,BEAM,{capB:true})}
 log(o,r,[hx0-.3,RY,RZ],[.4,RY-.05,RZ],.1,.1,5,BEAM,{capA:true});
 for(let row=0;row<7;row++){const t0=row/7,t1=(row+1)/7+.03,y0=RY+(ey-RY)*t0,y1=RY+(ey-RY)*t1,z0=RZ+(ez-RZ)*t0,z1=RZ+(ez-RZ)*t1;for(let x=hx0-.3;x<-.2;x+=.36+.1*r()){if(row<2&&x>-1.2&&r()<.5)continue;const c=SLT[Math.floor(r()*3)];face(o,[[x,y0+.09,z0],[x+.4,y0+.09,z0],[x+.4,y1+.09,z1],[x,y1+.09,z1]],[0,1,.7],c,.95+.1*r())}}
 for(let row=0;row<7;row++){const t0=row/7,t1=(row+1)/7+.03,y0=RY+(ey-RY)*t0,y1=RY+(ey-RY)*t1,z0=RZ+(hz0-.3-RZ)*t0,z1=RZ+(hz0-.3-RZ)*t1;face(o,[[hx0-.3,y0+.09,z0],[-.2,y0+.09,z0],[-.2,y1+.09,z1],[hx0-.3,y1+.09,z1]],[0,1,-.7],SLT[row%3],1)}
 box(o,r,[hx0+.3,RY+.6,RZ],[.9,2.2,.9],[0,0,0],SC[2],{jt:.03,top:C('#2a2420')});box(o,r,[hx0+.3,RY+1.72,RZ],[1.05,.16,1.05],[0,0,0],lt,{jt:.03});
 /* the toll bar raised by the road, its counterweight; a sign on a post */
 {const px=-4.4,pz=5.4;log(o,r,[px,-.3,pz],[px,1.25,pz],.13,.12,6,P.w,{capB:true,cc:P.cut});const a=[px-.9*Math.cos(.62),1.2-.9*Math.sin(.62),pz],b=[px+4.2*Math.cos(.62),1.2+4.2*Math.sin(.62),pz];log(o,r,a,b,.08,.06,6,C('#b8a888'),{capA:true,capB:true});box(o,r,add(a,[.1,0,0]),[.4,.32,.32],[0,0,.62],IRON,{jt:.04});
  for(let k=1;k<4;k++){const t=k/4;box(o,r,[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,pz],[.06,.16,.14],[0,0,.62],C('#8a2a1e'),{jt:0})}coll.push([px,pz,.3]);
  log(o,r,[4.9,-.3,4.8],[4.9,2.6,4.8],.08,.07,5,P.w,{capB:true,cc:P.cut});log(o,r,[4.9,2.45,4.8],[4.1,2.45,4.8],.05,.05,4,P.wd,{capA:true});for(const x of[4.25,4.7])log(o,r,[x,2.42,4.8],[x,2.15,4.8],.01,.01,3,P.rope,{capB:false});box(o,r,[4.48,1.86,4.8],[.75,.6,.06],[0,0,0],P.cut,{jt:.06});lump(o,r,[4.48,1.86,4.85],[.13,.13,.03],C('#c8a040'),8,1);coll.push([4.9,4.8,.25])}
 /* the outlaws' things: a lean-to against the wall, a fire, barrels, a cart */
 {const x0=-4.7,x1=-2.3;for(const x of[x0,x1])log(o,r,[x,-.2,2.75],[x,1.65,2.75],.05,.05,4,P.wd,{});sheet(o,[[x0-.2,2.1,1.05],[x1+.2,2.1,1.05],[x1+.25,1.6,2.85],[x0-.25,1.6,2.85]],[0,1,.3],P.t0,scl(P.t0,.7));put(o,C2.smalls(K,op.seed+4),[-3.6,0,1.9],0);coll.push([-3.5,1.9,1.1])}
 put(o,C2.campfire(K,op.seed+6),[-4.2,0,7.0],.3);fl.push([-4.2,.45,7.0,1.1,'fire']);put(o,C2.barrels(K,op.seed+7),[1.6,0,3.0],.6);coll.push([1.8,2.9,.9]);put(o,C2.cart(K,op.seed+8),[6.6,0,3.8],1.9);coll.push([6.6,3.8,1.4]);
 coll.push([-4.6,.65,.9],[-2.8,.65,.9],[-1.65,.65,.55],[1.65,.65,.55],[2.8,.65,.9],[4.6,.65,.9],[-3,-3.6,3.8],[3,-3.6,3.8],[0,-5.6,3.6],[0,-8,3]);
 return{geo:o.geo(),coll,fl,door:1.8,pave:[3.8,4.4]}}

/* ================= the Thieves' Vault: a broken arch before a walled cutting, an iron-bound door in the hill at its end, a ruin on the hill ================= */
function vault(op){MOSS=null;const o=Out(),r=rngf(op.seed||19),fl=[],coll=[],K=op.held,P=C2.kit.pal(K),
 VS=['#7e766a','#8a8275','#72695e','#958c7e'].map(C),core=C('#2a2620'),lt=C('#aca292'),mo=C('#5f7a34'),IVY=[C('#3e5a22'),C('#4a6a28'),C('#567a2e')],ER=C('#6a5a42'),AU=[C('#c8902a'),C('#b8701e'),C('#d8a83a'),C('#a85a1a')];
 mound(o,r,[0,-.6,-6.6],[7.6,4.0,5.8],42,GRS,ER,VS[1]);for(const s of[-1,1]){mound(o,r,[s*4.2,-.6,-1],[2.8,3.4,3],22,GRS,ER,VS[1]);mound(o,r,[s*3.5,-.7,3.0],[1.8,2.2,2.6],18,GRS,ER,VS[1])}
 /* the cutting's walls, falling with the hill toward the road */
 for(const s of[-1,1]){const ry=s<0?Math.PI/2:-Math.PI/2,L=5.0;masonry(o,r,[s*2.02,0,s<0?5.4:.4],ry,L,u=>{const z=s<0?5.4-u:.4+u;return .7+2.0*Math.max(0,Math.min(1,(5.4-z)/5))},.6,VS,[],{ch:.36,bl:.9,core,moss:mo});
  for(const z of[1.4,2.8,4.2])coll.push([s*2.05,z,.5])}
 /* the vault's face: a heavy square doorway, its iron-bound door open, a lintel cut with a key */
 masonry(o,r,[-3.4,0,.1],0,6.8,3.1,.6,VS,[[2.62,4.18,0,2.25]],{ch:.38,bl:.95,core,moss:mo});box(o,r,[0,2.5,.42],[2.3,.52,.78],[0,0,0],lt,{jt:.03,top:mix(lt,mo,.4)});
 for(const s of[-1,1])box(o,r,[s*.92,1.12,.42],[.36,2.24,.74],[0,0,0],scl(lt,.92),{jt:.03});
 lump(o,r,[0,2.6,.82],[.11,.11,.03],scl(lt,.68),8,1);box(o,r,[0,2.4,.81],[.06,.24,.04],[0,0,0],scl(lt,.68),{jt:0});box(o,r,[.05,2.31,.81],[.1,.06,.04],[0,0,0],scl(lt,.68),{jt:0});
 passage(o,.74,2.26,.4,-.18);fl.push([0,1.15,-.05,.42,'fire']);
 {const R_=rotf([0,-1.15,0]),hx=.74;box(o,r,add([hx,1.1,.25],R_([-.74,0,0])),[1.45,2.15,.14],[0,-1.15,0],C('#3e2a1c'),{jt:.02});for(const y of[.35,1.1,1.85])box(o,r,add([hx,y,.25],R_([-.74,0,-.09])),[1.42,.12,.04],[0,-1.15,0],IRON,{jt:0});
  for(let i=0;i<5;i++)lump(o,r,add([hx,1.1,.25],R_([-.2-i*.28,.38,-.11])),[.03,.03,.02],IRONL,5,1);lump(o,r,add([hx,1.0,.25],R_([-1.2,0,-.12])),[.08,.08,.03],IRONL,6,1)}
 for(const s of[-1,1])wallTorch(o,r,s*1.5,2.05,.42,fl,'fire',.42);
 /* the old hall's broken walls on the hill */
 masonry(o,r,[-3.8,2.2,-4.4],0,4.8,u=>1.3+Math.abs(Math.sin(u*1.3+.4))*1.4,.55,VS,[[1.6,2.3,1.0,2.0]],{ch:.36,bl:.9,core,moss:mo});masonry(o,r,[-3.55,2.2,-4.7],Math.PI/2,3.4,u=>2.2-u*.35+Math.sin(u*4)*.2,.55,VS,[],{ch:.36,bl:.9,core,moss:mo});
 ivy(o,r,[-2.2,4.2,-4.1],8,[2.2,.6,.4],IVY);
 /* the broken arch before the cutting: piers of dressed stone, half its ring fallen */
 const AZ=6.2,AR=2.05,ADR=.55,ACY=3.05;for(const s of[-1,1]){const x=s*(AR+.48);for(let k=0;k<4;k++)box(o,r,[x+(r()-.5)*.04,.38+k*.75,AZ],[.96,.73,1.0],[0,(r()-.5)*.06,0],scl(VS[k%4],.95+.1*r()),{jt:.04});box(o,r,[x,ACY-.12,AZ],[1.16,.24,1.18],[0,0,0],lt,{jt:.03});coll.push([x,AZ,.7])}
 {const n=13;for(let i=0;i<n;i++){if(i>=9)continue;const t0=Math.PI*(1-i/n),t1=Math.PI*(1-(i+1)/n),g=.012,q=[[Math.cos(t0-g)*AR,ACY+Math.sin(t0-g)*AR],[Math.cos(t1+g)*AR,ACY+Math.sin(t1+g)*AR],[Math.cos(t1+g)*(AR+ADR),ACY+Math.sin(t1+g)*(AR+ADR)],[Math.cos(t0-g)*(AR+ADR),ACY+Math.sin(t0-g)*(AR+ADR)]];
   const cc=scl(VS[i%4],.92+.16*r()),F=q.map(p=>[p[0],p[1],AZ+.48]),B=q.map(p=>[p[0],p[1],AZ-.48]),ctr=[Math.cos((t0+t1)/2)*(AR+ADR/2),ACY+Math.sin((t0+t1)/2)*(AR+ADR/2),AZ];
   face(o,F,[0,0,1],cc,1);face(o,B,[0,0,-1],cc,1);for(let k=0;k<4;k++){const k2=(k+1)%4,fq=[F[k],F[k2],B[k2],B[k]],m=mul(add(add(fq[0],fq[1]),add(fq[2],fq[3])),.25);face(o,fq,sub(m,ctr),cc,1)}}}
 for(let i=0;i<4;i++)box(o,r,[2.4+r()*1.6,.2+(i===3?.3:0),AZ+1.0+r()*1.4],[.62,.4,.9],[r()*.6,r()*3,r()*.5],VS[i%4],{jt:.06,top:r()<.5?mix(VS[i%4],mo,.5):undefined});
 ivy(o,r,[-2.3,3.3,AZ+.45],12,[.8,4.2,.3],IVY);ivy(o,r,[-1.4,5.2,AZ+.4],7,[1.4,.6,.4],IVY);
 for(const s of[-1,1]){masonry(o,r,s<0?[-6.6,0,AZ]:[3.05,0,AZ],0,3.55,u=>s<0?.4+u*.32+Math.sin(u*3)*.15:1.5-u*.3+Math.sin(u*3)*.15,.6,VS,[],{ch:.36,bl:.9,core,moss:mo});coll.push([s*4.2,AZ,.6],[s*5.7,AZ,.6])}
 /* the thieves' camp out of the way: a lean-to, a chest of coin, barrels, a lantern on a pole, a ladder up the pier */
 {const x=6.6,z=3.0;for(const dz of[-1.2,1.2])log(o,r,[x+1.0,-.2,z+dz],[x+1.0,1.55,z+dz],.05,.05,4,P.wd,{});sheet(o,[[x-.9,.15,z-1.4],[x-.9,.15,z+1.4],[x+1.15,1.6,z+1.45],[x+1.15,1.6,z-1.45]],[-.6,1,0],P.t0,scl(P.t0,.7));
  box(o,r,[x+.3,.24,z+.2],[.9,.14,1.9],[0,0,0],C('#6a5a44'),{jt:.08});put(o,C2.smalls(K,op.seed+2),[x+.5,0,z+2.0],.7);coll.push([x+.2,z,1.5],[x+.5,z+2.0,.6])}
 {const x=4.6,z=7.7;box(o,r,[x,.3,z],[.95,.6,.6],[0,.3,0],C('#5a3e26'),{jt:.04});box(o,r,add([x,.62,z],[0,.28,-.3]),[.95,.08,.6],[-1.1,.3,0],C('#5a3e26'),{jt:.04});for(let i=0;i<6;i++)lump(o,r,[x+(r()-.5)*.6,.62+r()*.06,z+(r()-.5)*.3],[.09,.04,.09],C('#d8b048'),6,1);coll.push([x,z,.5])}
 put(o,C2.barrels(K,op.seed+5),[-6.2,0,4.3],.3);coll.push([-6.0,4.3,.9]);
 log(o,r,[-5.2,-.3,5.3],[-5.2,2.7,5.3],.06,.05,4,P.wd,{capB:true});log(o,r,[-5.2,2.6,5.3],[-4.7,2.6,5.3],.03,.03,4,IRON,{jt:0});box(o,r,[-4.7,2.25,5.3],[.24,.34,.24],[0,0,0],IRON,{jt:0});lump(o,r,[-4.7,2.25,5.3],[.09,.12,.09],C('#ffd890'),6,1);fl.push([-4.7,2.25,5.3,.3,'fire']);coll.push([-5.2,5.3,.2]);
 for(const s of[-.28,.28])log(o,r,[-2.55+s,-.1,AZ+1.5],[-2.55+s,3.1,AZ+.6],.035,.035,4,P.wd,{});for(let k=1;k<8;k++){const t=k/8;log(o,r,[-2.83,-.1+t*3.2,AZ+1.5-t*.9],[-2.27,-.1+t*3.2,AZ+1.5-t*.9],.022,.022,4,P.wd,{})}
 flags(o,r,-1.6,1.6,.5,AZ+2.6,[C('#8a8274'),C('#7a7266'),C('#968e80')],.2);
 coll.push([-2.6,.1,.8],[2.6,.1,.8],[0,-6.6,6.2],[-4.2,-1,2.6],[4.2,-1,2.6],[-3.5,3,1.6],[3.5,3,1.6]);
 return{geo:o.geo(),coll,fl,door:1.5,pave:[4.2,3.4]}}

/* ================= the Drowned Temple: a domed shrine on a podium sinking in the mire, its crypt door between two stairs ================= */
function temple(op){MOSS=null;const o=Out(),r=rngf(op.seed||21),gk=op.fire||'green',fl=[],coll=[],t=Out(),tfl=[],
 TS=['#68705a','#5e6650','#727a62','#565e4a'].map(C),core=C('#1a2016'),lt=C('#9aa088'),mo=C('#4e6a2a'),WAT=C('#1c3026'),MUD=C('#3e3a2a'),REED=[C('#8a8a4a'),C('#6e7a3a'),C('#9a8a52')],VN=[C('#3e5a22'),C('#4a6a28')];
 /* the podium, its crypt door, a cornice and its top */
 const PH=2.2,PW=4.4,B=-.6;masonry(t,r,[-PW,B,PW-.35],0,2*PW,PH-B,.7,TS,[[PW-.8,PW+.8,-B,-B+1.85]],{ch:.42,bl:1.0,core,moss:mo});masonry(t,r,[-PW,B,-PW+.35],0,2*PW,PH-B,.7,TS,[],{ch:.42,bl:1.0,core,moss:mo});
 masonry(t,r,[-PW+.35,B,PW-.7],Math.PI/2,2*PW-1.4,PH-B,.7,TS,[],{ch:.42,bl:1.0,core,moss:mo});masonry(t,r,[PW-.35,B,-PW+.7],-Math.PI/2,2*PW-1.4,PH-B,.7,TS,[],{ch:.42,bl:1.0,core,moss:mo});
 box(t,r,[0,1.88,PW-.3],[2.1,.36,.82],[0,0,0],lt,{jt:.03});for(const s of[-1,1])box(t,r,[s*.98,.92,PW-.26],[.34,1.85,.8],[0,0,0],scl(lt,.9),{jt:.03});
 for(const[cx,cz,sx,sz]of[[0,PW+.12,2*PW+.5,.36],[0,-PW-.12,2*PW+.5,.36],[PW+.12,0,.36,2*PW+.5],[-PW-.12,0,.36,2*PW+.5]])box(t,r,[cx,PH-.05,cz],[sx,.26,sz],[0,0,0],lt,{jt:.02,top:mix(lt,mo,.35)});
 box(t,r,[0,PH-.12,0],[2*PW-.2,.24,2*PW-.2],[0,0,0],TS[0],{jt:0,top:mix(TS[2],mo,.25)});
 passage(t,.78,1.82,PW+.02,1.0);tfl.push([0,1.0,1.8,.5,gk]);
 /* stairs up either side of the door */
 for(const s of[-1,1])for(let i=0;i<6;i++){const h=(6-i)*PH/6,z=PW+.22+i*.43;box(t,r,[s*2.95,(h+.6)/2-.6,z],[2.5,h+.6,.45],[0,0,0],scl(TS[i%4],.95+.1*r()),{jt:.03,top:mix(TS[2],mo,r()*.4)})}
 /* the shrine: eight columns, one broken, one fallen; a ring of beams and a cracked dome */
 const CR=3.1,CH=4.1,Y0=PH,ringY=Y0+CH;const broke=1,gone=0;
 for(let k=0;k<8;k++){const a=(k+.5)/8*6.2832,x=Math.sin(a)*CR,z=Math.cos(a)*CR;if(k===gone)continue;const top=k===broke?1.5:CH;
  box(t,r,[x,Y0+.15,z],[.92,.3,.92],[0,a,0],lt,{jt:.03});lathe(t,r,[x,Y0+.3,z],[[0,.42],[.1,.44],[.2,.36],[top-.5,.31],[top-.35,.33]],8,TS[k%4],{});
  if(k!==broke){lathe(t,r,[x,Y0+top-.05,z],[[0,.32],[.16,.44],[.3,.52]],8,lt,{});box(t,r,[x,Y0+top+.34,z],[1.08,.18,1.08],[0,a,0],lt,{jt:.03})}else lump(t,r,[x,Y0+top-.15,z],[.34,.22,.34],TS[1],8,1)}
 for(let k=0;k<8;k++){if(k===7||k===gone||k===broke)continue;const a0=(k+.5)/8*6.2832,a1=(k+1.5)/8*6.2832,p0=[Math.sin(a0)*CR,Math.cos(a0)*CR],p1=[Math.sin(a1)*CR,Math.cos(a1)*CR],m=[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2],L_=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);
  box(t,r,[m[0],ringY+.66,m[1]],[L_+.5,.62,.7],[0,Math.atan2(p1[0]-p0[0],p1[1]-p0[1])-Math.PI/2,0],TS[k%4],{jt:.02,top:mix(TS[0],mo,.4)})}
 {const n=12,RD=3.5,dy=ringY+.95,miss=(i,j)=>{const a=(i+.5)/n*8;return j<3&&(a<2.2||a>7.7)||j===3&&a>.3&&a<1.5};for(let j=0;j<4;j++)for(let i=0;i<n;i++){if(miss(i,j))continue;const e0=j/4*Math.PI/2,e1=(j+1)/4*Math.PI/2,a0=i/n*6.2832,a1=(i+1)/n*6.2832,
   P_=(a,e,rr)=>[Math.sin(a)*Math.cos(e)*rr,dy+Math.sin(e)*rr,Math.cos(a)*Math.cos(e)*rr],q=[P_(a0,e0,RD),P_(a1,e0,RD),P_(a1,e1,RD),P_(a0,e1,RD)],c0=mix(lt,TS[(i+j)%4],.35),c=j>=2?mix(c0,mo,.45):c0;sheet(t,q,mul(add(q[0],q[2]),.5).map((v,ii)=>ii===1?v-dy:v),c,scl(c,.32),.95+.1*r())}
  lathe(t,r,[0,dy+RD-.05,0],[[0,.5],[.2,.32],[.45,.12],[.7,.02]],8,lt,{});}
 /* the altar under the dome, a fire on it; a hooded figure of stone behind it */
 box(t,r,[0,Y0+.55,-.2],[1.3,1.1,.85],[0,0,0],lt,{jt:.03});lathe(t,r,[0,Y0+1.1,-.2],[[0,.2],[.12,.42],[.24,.48]],8,C('#3a3e34'),{top:C('#1e2a1e')});tfl.push([0,Y0+1.55,-.2,.95,gk]);
 lathe(t,r,[0,Y0,-1.9],[[0,.62],[.3,.55],[1.5,.4],[2.1,.36],[2.3,.22]],8,TS[2],{});lump(t,r,[0,Y0+2.55,-1.9],[.3,.36,.32],TS[0],10,1);
 for(const s of[-1,1]){lathe(t,r,[s*3.6,Y0,3.6],[[0,.32],[.5,.24],[.62,.42]],8,lt,{top:C('#1e2a1e')});tfl.push([s*3.6,Y0+.95,3.6,.75,gk])}
 /* vines hanging from the ring */
 for(let i=0;i<14;i++){const a=r()*6.2832,sec=a/6.2832*8;if(sec<2.4||sec>7.6)continue;const x=Math.sin(a)*(CR+.2),z=Math.cos(a)*(CR+.2),L_=.8+r()*1.8;log(t,r,[x,ringY+.4,z],[x+(r()-.5)*.2,ringY+.4-L_,z+(r()-.5)*.2],.035,.02,3,VN[i%2],{jt:0})}
 ivy(t,r,[-PW,1.0,PW-.6],10,[.3,1.6,2.4],VN);ivy(t,r,[PW,.8,-1.2],10,[.3,1.4,3],VN);
 /* the temple sinks, leaning */
 const ROT=[.035,0,-.03],RR=rotf(ROT);putR(o,t.geo(),[0,-.05,0],ROT);for(const f of tfl){const p=add([0,-.05,0],RR([f[0],f[1],f[2]]));fl.push([p[0],p[1],p[2],f[3],f[4]])}
 /* the fallen column's drums and the stumps of an outer ring of columns, in the water */
 for(let i=0;i<3;i++)log(o,r,[5.0+i*.95,.3,3.0-i*.3],[5.85+i*.95,.32,2.75-i*.3],.33,.33,8,TS[i%4],{capA:true,capB:true,jt:.02});lathe(o,r,[8.2,.0,1.9],[[0,.5],[.3,.42],[.42,.32]],8,lt,{top:mix(lt,mo,.5)});coll.push([6.1,2.6,1.1]);
 for(const[x,z,h]of[[-7.2,3.6,2.6],[7.4,4.8,1.4],[-6.2,-5.6,3.4],[6.6,-6.4,.9]]){lathe(o,r,[x,-.2,z],[[0,.5],[.35,.4],[h,.33]],8,TS[Math.floor(r()*4)],{top:mix(TS[0],mo,.5)});if(h>2.5){lathe(o,r,[x,h-.25,z],[[0,.34],[.2,.5],[.32,.55]],8,lt,{top:mix(lt,mo,.5)})}coll.push([x,z,.55])}
 /* the mire: dark water, reeds, lily pads */
 pool(o,r,-6.0,7.4,2.4,1.6,WAT,MUD);pool(o,r,6.6,8.4,1.8,1.4,WAT,MUD);pool(o,r,-6.8,-1.6,1.6,2.6,WAT,MUD);pool(o,r,7.0,1.8,1.3,1.8,WAT,MUD);
 for(const[x,z]of[[-4.6,6.4],[-7.8,8.6],[5.2,9.4],[8.2,7.6],[-7.9,.2],[-5.8,-3.4],[8.1,3.2],[5.6,.6]])reeds(o,r,x,z,8,REED);
 for(let i=0;i<9;i++){const[x,z]=i<5?[-6+(r()-.5)*3,7.4+(r()-.5)*1.8]:[6.6+(r()-.5)*2.4,8.4+(r()-.5)*1.6];lathe(o,r,[x,.04,z],[[0,.22+.1*r()],[.02,.22]],7,C('#4a6a2a'),{top:C('#5a7a32')})}
 coll.push([-2.4,-2.4,3.2],[2.4,-2.4,3.2],[-2.7,1.8,2.2],[2.7,1.8,2.2],[0,-.8,3.2],[-2.95,5.6,1.4],[2.95,5.6,1.4],[-2.95,6.9,.6],[2.95,6.9,.6]);
 return{geo:o.geo(),coll,fl,door:5.2,pave:[7.2,3.4],pv:[[-6.0,7.4,3.0],[6.6,8.4,2.4],[-6.8,-1.6,3.0],[7.0,1.8,2.4]]}}

G.GATES2={dwarf,cave,barrow,iron,warren,toll,vault,temple};
})(window);
