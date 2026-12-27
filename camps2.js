/* camps2.js: the camps and outposts of the world's foes in the new look (world pass round 4, 10 Dec 2026), after the user's pictures of
   the Salt-Reach outpost and the terrace arena: palisades of sharpened logs lashed with rope and braced from behind, timber watchtowers on
   cross-braced legs with a parapet of stakes and a planked roof, gate frames with torches, spiked barricades, tattered banners on cross-poles,
   ridge tents and hide lodges, iron braziers, carts, barrels, crates and sacks. Each foe keeps its own wood, cloth and colours (the kit of the
   game's SKIT): rough and leaning for goblins and orcs, pale and iced for the frost-folk, black iron for the Black Guard, stilts in the mire,
   broken stone for the dead.
   Every builder returns a BufferGeometry (no index, flat faces, vertex colours in the working colour space) about its own origin, with y 0 on
   the ground. CAMPS2.* is called by world.js. It uses the shared kit of land2.js (LAND2.kit). */
(function(G){'use strict';
const L2=G.LAND2;if(!L2||!L2.kit)return;
const {Out,crag,rngf,add,sub,mul,dot,cross,len,nrm,cl,sm,col,mix,scl}=L2.kit;
const lerp3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];

/* ---- faces: a part's colour turns with its face (light on top, mid at the sides, dark below), with a little jitter */
function face(o,p,hint,c,j){let n=[0,0,0];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1])}
 if(len(n)<1e-9)return;n=nrm(n);if(hint&&dot(n,hint)<0)n=mul(n,-1);const t=n[1];let k=t>.55?1.1:t>-.3?.86+.16*(t+.3)/.85:.66;k*=(j||1)*(n[0]*-.4+n[2]*.3>.2?1.05:1);
 o.poly(p,n,[c[0]*k,c[1]*k,c[2]*k])}
/* both sides of a thin thing (cloth, hide): the back a little darker */
function sheet(o,p,hint,c,cb,j){face(o,p,hint,c,j);face(o,p.slice().reverse(),mul(hint,-1),cb||scl(c,.82),j)}
function rotf(r3){const[rx,ry,rz]=r3,cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz);
 return v=>{let x=v[0]*cz-v[1]*sz,y=v[0]*sz+v[1]*cz,z=v[2];const y2=y*cx-z*sx,z2=y*sx+z*cx;y=y2;z=z2;return[x*cy+z*sy,y,-x*sy+z*cy]}}
/* a log or timber from a to b: ns sides, radius r0 at a and r1 at b; a pointed tip, a sawn cap, or open */
function log(o,r,a,b,r0,r1,ns,c,opt){opt=opt||{};const d=nrm(sub(b,a)),u=nrm(Math.abs(d[1])<.95?cross(d,[0,1,0]):cross(d,[1,0,0])),w=cross(d,u),tw=opt.tw===undefined?r()*6.2832:opt.tw,jt=opt.jt===undefined?.12:opt.jt;
 const ring=(p,rad)=>{const R=[];for(let k=0;k<ns;k++){const t=tw+k/ns*6.2832,q=rad*(1+(r()-.5)*jt);R.push(add(p,add(mul(u,Math.cos(t)*q),mul(w,Math.sin(t)*q))))}return R};
 const A=ring(a,r0),B=ring(b,r1),jj=(opt.j||1)*(.92+.16*r());
 for(let k=0;k<ns;k++){const k2=(k+1)%ns,m=mul(add(add(A[k],A[k2]),add(B[k],B[k2])),.25),ax=add(a,mul(d,dot(sub(m,a),d)));face(o,[A[k],A[k2],B[k2],B[k]],sub(m,ax),c,jj*(.95+.1*r()))}
 if(opt.tip){const tp=add(b,add(mul(d,opt.tip),opt.tipOff||[0,0,0])),tc=opt.tc||c;for(let k=0;k<ns;k++){const k2=(k+1)%ns;face(o,[B[k],B[k2],tp],sub(mul(add(add(B[k],B[k2]),tp),1/3),b),tc,jj)}}
 else if(opt.capB!==false)face(o,B,d,opt.cc||c,jj);
 if(opt.capA)face(o,A,mul(d,-1),opt.cc||c,jj);
 if(opt.tipA){const tp=sub(a,mul(d,opt.tipA));for(let k=0;k<ns;k++){const k2=(k+1)%ns;face(o,[A[k],A[k2],tp],sub(mul(add(add(A[k],A[k2]),tp),1/3),a),opt.tc||c,jj)}}}
/* a box (a plank, a block, a crate), turned by Euler angles (x, y, z as the world's YXZ) and a little uneven */
function box(o,r,ctr,s,rot,c,opt){opt=opt||{};const R=rotf(rot||[0,0,0]),jt=opt.jt===undefined?.06:opt.jt,V=[];
 for(const sx of[-1,1])for(const sy of[-1,1])for(const sz of[-1,1])V.push(add(ctr,R([sx*s[0]/2*(1+(r()-.5)*jt),sy*s[1]/2*(1+(r()-.5)*jt),sz*s[2]/2*(1+(r()-.5)*jt)])));
 const F=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]],N=[[-1,0,0],[1,0,0],[0,-1,0],[0,1,0],[0,0,-1],[0,0,1]].map(R),jj=(opt.j||1)*(.92+.16*r());
 F.forEach((f,i)=>{if(opt.nobot&&i===2)return;face(o,f.map(k=>V[k]),N[i],opt.top&&i===3?opt.top:c,jj*(.96+.08*r()))})}
/* a turned shape round the y axis (a barrel, a drum, a bowl): profile [[y,radius],...] from the bottom up */
function lathe(o,r,ctr,prof,ns,c,opt){opt=opt||{};const tw=r()*6.2832,R=[],jj=.93+.14*r(),cs=opt.cols;
 for(const[y,rad]of prof){const q=[];for(let k=0;k<ns;k++){const t=tw+k/ns*6.2832;q.push([ctr[0]+Math.cos(t)*rad,ctr[1]+y,ctr[2]+Math.sin(t)*rad])}R.push(q)}
 for(let i=0;i<R.length-1;i++)for(let k=0;k<ns;k++){const k2=(k+1)%ns,m=mul(add(add(R[i][k],R[i][k2]),add(R[i+1][k],R[i+1][k2])),.25);face(o,[R[i][k],R[i][k2],R[i+1][k2],R[i+1][k]],[m[0]-ctr[0],(prof[i+1][1]<prof[i][1]?.6:prof[i+1][1]>prof[i][1]?-.6:0),m[2]-ctr[2]],cs?cs[i]:c,jj)}
 if(opt.top)face(o,R[R.length-1],[0,1,0],opt.top,jj);if(opt.bot)face(o,R[0],[0,-1,0],c,jj)}
/* a lumpy thing (a sack, a stone, a mound): a hull of points */
function lump(o,r,ctr,s,c,np,flat){const F=crag(r,s[0],s[1],s[2],np||12,flat===undefined?1:flat),jj=.92+.16*r();for(const f of F)face(o,f.p.map(p=>add(ctr,p)),f.n,c,jj*(.95+.1*r()))}
const C=h=>col(h),CUT=C('#cdb08a'),ROPE=C('#b49a6a'),IRON=C('#3c3a38'),IRONL=C('#5a5856'),BONE=C('#ddd4bc'),SACK=C('#b0a07c'),EARTH=C('#5a4c38'),EMBER=C('#c0441a'),ICE=C('#d8eef8'),SNOW=C('#eef3f8');
/* a foe's palette from its kit (SKIT): bark, sawn wood, cloth, banner, roof */
function pal(K){const w=C(K.w);return{w,wd:scl(w,.78),cut:mix(w,CUT,.55),t0:C(K.t[0]),t1:C(K.t[1]),b0:C(K.b[0]),b1:C(K.b[1]),rf:C(K.rf),ice:!!K.ice,rope:K.ice?mix(ROPE,SNOW,.3):ROPE}}
const seedOf=s=>{let q=7;for(const ch of String(s))q=(q*31+ch.charCodeAt(0))%2147483647;return q||7};

/* ================= palisades ================= */
/* a ring of sharpened stakes: list of [x,y,z,h,ox,oz] (where it stands, how tall, the way out); rails and lashing between near neighbours */
function stakes(list,K,seed){const o=Out(),r=rngf(seed||3),P=pal(K);
 for(let i=0;i<list.length;i++){const[x,y,z,h,ox,oz]=list[i],rad=.21+.08*r(),a=[x,y-.4,z],t=[x+ox*.06*h+(r()-.5)*.1,y+h,z+oz*.06*h+(r()-.5)*.1];
  log(o,r,a,t,rad,rad*.9,6,P.w,{tip:rad*2.6,tc:K.ice?mix(P.cut,SNOW,.5):P.cut});
  if(i%2===0){const q=lerp3(a,t,.5);log(o,r,sub(q,[0,.08,0]),add(q,[0,.08,0]),rad*1.14,rad*1.14,6,P.rope,{capB:false,jt:.03})}
  if(K.spike&&i%3===0)log(o,r,[x-ox*.3,y+.75,z-oz*.3],[x+ox*.5,y+.95,z+oz*.5],.05,.04,4,IRON,{tip:.42});
}
 return o.geo()}
/* one length of log wall (outposts): x along the wall, z outward; logs tight together, beams and a prop behind; or black iron, or broken stone */
function wallSeg(K,L,h,kind,seed){const o=Out(),r=rngf(seed||5),P=pal(K);
 if(kind==='stone'){const SC=C('#8e8a82');let x=-L/2;while(x<L/2-.2){const wd=Math.min(L/2-x,.8+r()*.9),hh=(h*.45+r()*h*.55);box(o,r,[x+wd/2,hh/2-.25,0],[wd,hh+.5,.9],[0,0,(r()-.5)*.05],mix(SC,C('#a8a296'),r()*.5),{jt:.12});x+=wd+.02}
  if(r()<.5)box(o,r,[(r()-.5)*L*.5,.2,.9+r()*.6],[.7,.45,.6],[r()*.4,r()*3,r()*.3],SC,{jt:.2});return o.geo()}
 if(kind==='iron'){for(let i=0;i<5;i++){const x=-L/2+(i+.5)*L/5;log(o,r,[x,-.3,0],[x,h+.2,0],.07,.06,4,IRON,{tip:.5,tc:IRONL,jt:.02})}
  for(const y of[.6,h*.7])log(o,r,[-L/2,y,-.05],[L/2,y,-.05],.06,.06,4,IRON,{jt:.02});log(o,r,[-L/2+.2,.4,-.1],[L/2-.2,h*.7,-.1],.05,.05,4,IRON,{jt:.02});return o.geo()}
 const n=Math.max(3,Math.round(L/.6));for(let i=0;i<n;i++){const x=-L/2+(i+.5)*L/n+(r()-.5)*.06,hh=h+r()*.55,rad=.26+.05*r();
  log(o,r,[x,-.45,0],[x+(r()-.5)*.08,hh,(r()-.5)*.08],rad,rad*.92,6,P.w,{tip:rad*2.3,tc:K.ice?mix(P.cut,SNOW,.5):P.cut});
  if(i%2)log(o,r,[x,h*.68-.09,0],[x,h*.68+.09,0],rad*1.12,rad*1.12,6,P.rope,{capB:false,jt:.03})}
 for(const y of[.75,h*.68])log(o,r,[-L/2-.1,y,-.34],[L/2+.1,y,-.34],.11,.11,5,P.wd,{capA:true,cc:P.cut});
 log(o,r,[(r()-.5)*.6,h*.6,-.42],[(r()-.5)*.6,-.2,-1.7],.1,.1,5,P.wd,{capA:true,cc:P.cut});
 return o.geo()}

/* ================= towers ================= */
/* returns {geo,H}: H is the height of the floor */
function tower(K,seed){const o=Out(),r=rngf(seed||9),P=pal(K),tw=K.tw;let H=9;
 const ladder=(x0,z0,h,ang)=>{const dx=Math.sin(ang),dz=Math.cos(ang);for(const s of[-1,1])log(o,r,[x0+dz*.32*s,-.2,z0-dx*.32*s],[x0+dz*.32*s-dx*.35,h+.9,z0-dx*.32*s-dz*.35],.05,.05,4,P.wd,{capA:true});
  for(let y=.45;y<h;y+=.42){const t=y/(h+1.1),px=x0-dx*.35*t,pz=z0-dz*.35*t;box(o,r,[px,y,pz],[.68,.06,.07],[0,ang,0],P.cut,{jt:0})}};
 const deck=(h,s,col_)=>{for(let i=0;i<6;i++){const z=-s+(i+.5)*2*s/6;box(o,r,[(r()-.5)*.08,h,z],[2*s+.25+(r()-.5)*.2,.11,2*s/6-.05],[0,(r()-.5)*.03,0],col_||P.cut,{jt:.03})}
  for(const sx of[-1,1])box(o,r,[sx*(s-.2),h-.16,0],[.2,.2,2*s+.1],[0,0,0],P.wd,{jt:0})};
 const parapet=(h,s,gapSide,ht)=>{for(let side=0;side<4;side++){if(side===gapSide)continue;const ang=side*Math.PI/2,ca=Math.cos(ang),sa=Math.sin(ang);
   for(let k=0;k<7;k++){const t=-s+(k+.5)*2*s/7,px=ca*s-sa*t,pz=sa*s+ca*t,hh=ht*(.85+.3*r());log(o,r,[px,h-.1,pz],[px+ca*.04,h+hh,pz+sa*.04],.095,.085,5,P.w,{tip:.22,tc:P.ice?SNOW:P.cut})}
   log(o,r,[ca*s-sa*-s,h+ht*.6,sa*s+ca*-s],[ca*s-sa*s,h+ht*.6,sa*s+ca*s],.05,.05,4,P.rope,{capB:false})}};
 const roofPyr=(h0,s,ap,c1,c2)=>{const A=[0,h0+ap,0],Cn=[[-s,h0,-s],[s,h0,-s],[s,h0,s],[-s,h0,s]];
  for(let i=0;i<4;i++){const a=Cn[i],b=Cn[(i+1)%4],m=mul(add(a,b),.5),hint=[m[0],1.6,m[2]];
   for(let k=0;k<3;k++){const p0=lerp3(a,b,k/3),p1=lerp3(a,b,(k+1)/3);sheet(o,[p0,p1,A],hint,k%2?c1:c2,scl(c1,.6))}}};
 if(tw==='stone'){const SC=C('#8e8a82'),Hs=[7.6,7,6.4,4.8,3.2,1.2,.7,1.6,2.8,4.2,5.4,6.6,7.4,8.1,8.4,8];
  const S0=C('#6c6860'),S1=C('#8c877c'),MS=C('#5a7a34');let course=0;
  for(let i=0;i<16;i++){if(i===6)continue;const h=Hs[i];let y=0,c=0;while(y<h-.2){const hh=Math.min(h-y,.5+r()*.18),a=(i+(c%2?.5:0))/16*6.283,top=y+hh>=h-.2;
    box(o,r,[Math.cos(a)*2.7,y+hh/2,Math.sin(a)*2.7],[1.08,hh-.04,.78],[0,-a+1.5708,(r()-.5)*.04],scl(mix(S0,S1,r()),y<.6?.85:1),{jt:.12,top:top?mix(MS,S1,.35+.3*r()):undefined});y+=hh;c++}}
  lathe(o,r,[0,0,0],[[0,2.5],[.22,2.5]],12,mix(S0,EARTH,.3),{top:S0});for(let i=0;i<6;i++){const a=r()*6.283,d=3.4+r()*1.6;box(o,r,[Math.cos(a)*d,.2,Math.sin(a)*d],[.9,.42,.62],[r()*.3,r()*6,r()*.3],mix(S0,S1,r()),{jt:.2,top:r()<.5?mix(MS,S1,.5):undefined})}return{geo:o.geo(),H:8}}
 if(tw==='iron'){H=10;for(const sx of[-1,1])for(const sz of[-1,1])log(o,r,[sx*1.65,-.4,sz*1.65],[sx*1.4,H,sz*1.4],.15,.13,4,IRON,{tw:.785,jt:.02});
  for(let side=0;side<4;side++){const ang=side*Math.PI/2,ca=Math.cos(ang),sa=Math.sin(ang);for(const[y0,y1]of[[.5,H*.5],[H*.5,H-.3]]){const s0=1.6-(y0/H)*.25,s1=1.6-(y1/H)*.25;for(const d of[-1,1])log(o,r,[ca*s0-sa*s0*d,y0,sa*s0+ca*s0*d],[ca*s1+sa*s1*d,y1,sa*s1-ca*s1*d],.05,.05,4,IRON,{jt:0})}}
  box(o,r,[0,H,0],[4.2,.3,4.2],[0,0,0],IRON,{jt:0});for(let i=0;i<14;i++){const a=i/14*6.283;log(o,r,[Math.cos(a)*2,H,Math.sin(a)*2],[Math.cos(a)*2.15,H+1.1,Math.sin(a)*2.15],.07,.05,4,IRON,{tip:.45,tc:IRONL})}
  lathe(o,r,[0,H+.1,0],[[0,.2],[.25,.55],[.45,.62]],8,IRON,{});log(o,r,[1.5,H,1.5],[1.5,H+3,1.5],.05,.05,4,IRON,{tip:.3});banner3(o,r,[1.5,H+2.85,1.5],.85,1.1,P.b0,P.b1,0);ladder(0,1.75,H,0);return{geo:o.geo(),H}}
 if(tw==='stilt'){H=7;for(const sx of[-1,1])for(const sz of[-1,1])log(o,r,[sx*1.45,-.5,sz*1.45],[sx*1.35,H,sz*1.35],.13,.12,5,P.w,{});
  for(let side=0;side<4;side++){const ang=side*Math.PI/2,ca=Math.cos(ang),sa=Math.sin(ang);log(o,r,[ca*1.45-sa*1.45,.6,sa*1.45+ca*1.45],[ca*1.4+sa*1.4,H*.55,sa*1.4-ca*1.4],.06,.06,4,P.wd,{})}
  deck(H,1.8);for(let i=0;i<10;i++){const a=i/10*6.283;if(i===2)continue;const c_=i%2?P.t0:P.t1;box(o,r,[Math.sin(a)*1.55,H+.75,Math.cos(a)*1.55],[1.02,1.4,.1],[0,a,(r()-.5)*.06],c_,{jt:.08})}
  lathe(o,r,[0,H+1.35,0],[[0,2.35],[.35,1.9],[1.5,.25],[1.7,.05]],10,P.rf,{});ladder(0,2.1,H,0);return{geo:o.geo(),H}}
 if(tw==='tree'){H=8.5;const BK=C('#4a3626');for(const sx of[-1,1])for(const sz of[-1,1])log(o,r,[sx*1.85,-.5,sz*1.85],[sx*1.7+(r()-.5)*.3,H+1.4,sz*1.7+(r()-.5)*.3],.25,.19,6,BK,{});
  deck(H,2.3);parapet(H,2.3,1,.9);const LF=[C('#3e6e2e'),C('#4e7e36'),C('#36602a'),C('#5a8a3a')];
  for(let i=0;i<9;i++){const a=i/9*6.283;lump(o,r,[Math.cos(a)*2.3,H+2.4+(i%3)*.45,Math.sin(a)*2.3],[1.6,1.1,1.6],LF[i%4],14,0)}lump(o,r,[0,H+3.4,0],[2.2,1.3,2.2],LF[1],16,0);
  ladder(0,2.35,H,0);return{geo:o.geo(),H}}
 /* timber watchtowers: wood (Men of the Wild, the East), crude (goblins, orcs), ice (the frost-folk) */
 const crude=tw==='crude',ice=tw==='ice';H=crude?7.5:9;const s0=crude?1.95:1.75,s1=crude?1.25:1.42;
 for(const sx of[-1,1])for(const sz of[-1,1])log(o,r,[sx*s0,-.45,sz*s0],[sx*s1+(crude?(r()-.5)*.3:0),H+.1,sz*s1+(crude?(r()-.5)*.3:0)],crude?.17:.16,crude?.14:.15,crude?6:4,P.w,{tw:crude?undefined:.785,jt:crude?.14:.03,capB:true,cc:P.cut});
 for(let side=0;side<4;side++){const ang=side*Math.PI/2,ca=Math.cos(ang),sa=Math.sin(ang);const lv=crude?[[.6,H*.55]]:[[.6,H*.5],[H*.5,H-.35]];
  for(const[y0,y1]of lv){const q0=s0-(s0-s1)*(y0/H),q1=s0-(s0-s1)*(y1/H);for(const d of crude?[1]:[-1,1])log(o,r,[ca*q0-sa*q0*d,y0,sa*q0+ca*q0*d],[ca*q1+sa*q1*d,y1,sa*q1-ca*q1*d],.07,.07,4,P.wd,{})}}
 deck(H,crude?1.85:2.05,P.cut);parapet(H,crude?1.85:2.05,1,crude?1.05:1.15);
 if(crude){/* a lodge of hides on the floor: a cone on a pole, skulls on the corners */for(let i=0;i<7;i++){const a0=i/7*6.283,a1=(i+1)/7*6.283;sheet(o,[[Math.cos(a0)*2.05,H+1.3,Math.sin(a0)*2.05],[Math.cos(a1)*2.05,H+1.3,Math.sin(a1)*2.05],[0,H+3.1,0]],[Math.cos(a0+.45),1,Math.sin(a0+.45)],i%2?P.t0:P.t1,scl(P.t0,.6))}
  for(const sx of[-1,1])for(const sz of[-1,1])log(o,r,[sx*1.75,H,sz*1.75],[sx*1.9,H+1.5,sz*1.9],.06,.05,4,P.wd,{});log(o,r,[0,H,0],[0,H+3.7,0],.06,.05,4,P.wd,{tip:.2});
  if(K.skull)for(const sx of[-1,1])for(const sz of[-1,1])lump(o,r,[sx*1.92,H+1.68,sz*1.92],[.17,.19,.2],BONE,10,1)}
 else{for(const sx of[-1,1])for(const sz of[-1,1])log(o,r,[sx*1.85,H,sz*1.85],[sx*1.85,H+2.2,sz*1.85],.09,.09,4,P.w,{tw:.785,jt:.02,capB:true,cc:P.cut});
  roofPyr(H+2.15,2.45,1.35,ice?SNOW:P.rf,ice?mix(SNOW,P.rf,.35):scl(P.rf,.86));
  if(ice)for(let i=0;i<14;i++){const a=i/14*6.283,rr=2.1+r()*.3;log(o,r,[Math.cos(a)*rr,H-.1,Math.sin(a)*rr],[Math.cos(a)*rr,H-.5-r()*.7,Math.sin(a)*rr],.07,.02,4,ICE,{tip:.15})}
  log(o,r,[0,H+3.4,0],[0,H+4.9,0],.04,.04,4,P.wd,{tip:.15});banner3(o,r,[0,H+4.75,0],.9,.55,P.b0,P.b1,1)}
 ladder(0,crude?2.05:2.2,H,0);return{geo:o.geo(),H}}

/* ================= cloth ================= */
/* a banner of cloth hanging from y0 down by h, w wide, along x; ragged at the foot; a pennant (kind 1) points out from the pole instead */
function banner3(o,r,top,w,h,c0,c1,kind){if(kind===1){const p0=top,p1=add(top,[0,-.5,0]);sheet(o,[p0,p1,add(top,[w,-.32+(r()-.5)*.1,.05])],[0,0,1],c0,scl(c0,.8));return}
 const nu=3,nv=4,Pt=(i,j)=>{const u=i/nu,v=j/nv,rag=j===nv?(i%2?.22:-.05)+(r()-.5)*.12:0;return[top[0]-w/2+u*w,top[1]-v*h-rag,top[2]+Math.sin(u*3.1+v*2)*.07]};
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)sheet(o,[Pt(i,j),Pt(i+1,j),Pt(i+1,j+1),Pt(i,j+1)],[0,0,1],j===0?scl(c0,1.05):c0,scl(c0,.78));
 const zc=top[2]+Math.sin(.5*3.1+.45*2)*.07,m=[top[0],top[1]-h*.45],d=Math.min(w,h)*.22;for(const sd of[1,-1]){const z=zc+sd*.025,q=[[m[0],m[1]+d,z],[m[0]+d*.8,m[1],z],[m[0],m[1]-d,z],[m[0]-d*.8,m[1],z]];face(o,q,[0,0,sd],c1,1)}}
function banner(K,seed){const o=Out(),r=rngf(seed||11),P=pal(K);log(o,r,[0,-.3,0],[0,4.6,0],.065,.055,5,P.wd,{tip:.2,tc:IRONL});log(o,r,[-.66,4.3,0],[.66,4.3,0],.045,.045,4,P.wd,{capA:true,cc:P.cut});
 banner3(o,r,[0,4.25,0],1.12,1.65,P.b0,P.b1,0);for(const s of[-1,1])log(o,r,[s*.5,4.3,.02],[s*.5,4.12,.02],.025,.025,4,P.rope,{capB:false});return o.geo()}

/* ================= tents ================= */
function tent(K,s,seed){const o=Out(),r=rngf(seed||13),P=pal(K),c1=P.t0,c2=P.t1;
 if(K.tent==='canvas'){/* a ridge tent: two sagging slopes of canvas, a closed back, the front flaps tied open, guy ropes to pegs */
  const L=2.2*s,W=1.75*s,Ht=2.35*s,sag=.12*s,slope=(sd)=>{const pts=[];for(let i=0;i<=3;i++)for(let j=0;j<=2;j++){const u=i/3,v=j/2,x=-L+u*2*L,y=Ht-(Ht-.12)*v-Math.sin(u*Math.PI)*Math.sin(v*Math.PI)*sag,z=sd*W*v*(1+.04*Math.sin(u*5))*(1-(i===0||i===3?0:0));pts.push([x,y,z])}return pts};
  for(const sd of[-1,1]){const p=slope(sd);for(let i=0;i<3;i++)for(let j=0;j<2;j++){const a=p[i*3+j],b=p[(i+1)*3+j],c=p[(i+1)*3+j+1],d=p[i*3+j+1];sheet(o,[a,b,c,d],[0,.6,sd],(i+j)%2?c1:mix(c1,c2,.25),scl(c1,.62))}
   for(let i=0;i<=3;i++){const x=-L+i*2*L/3;log(o,r,[x,-.15,sd*(W+.9*s)],[x,.16,sd*(W+.9*s)],.035,.035,4,P.wd,{tip:.08});if(i===0||i===3)log(o,r,[x,.14,sd*W],[x,-.02,sd*(W+.9*s)],.012,.012,3,P.rope,{capB:false})}}
  if(G.LAND2GM){const PCH=[C('#6e5236'),C('#8a6a44'),C('#5a4630'),C('#a08a5c')];for(const sd of[-1,1])for(let k=0;k<3;k++){const u=.14+.72*r(),v=.22+.5*r(),du=.07+.05*r(),dv=.1+.07*r(),P_=(uu,vv)=>[-L+uu*2*L,Ht-(Ht-.12)*vv-Math.sin(uu*Math.PI)*Math.sin(vv*Math.PI)*sag+.035,sd*(W*vv+.03)];
    sheet(o,[P_(u-du,v-dv*.8),P_(u+du*.9,v-dv),P_(u+du,v+dv*.9),P_(u-du*.8,v+dv)],[0,.6,sd],PCH[Math.floor(r()*4)],scl(c1,.6))}}
  sheet(o,[[-L,.12,-W],[-L,Ht,0],[-L,.12,W]],[-1,0,0],c2,scl(c2,.6));
  for(const sd of[-1,1])sheet(o,[[L,Ht,0],[L,.12,sd*W],[L+.35*s,.15,sd*W*.55],[L+.12*s,Ht*.55,sd*.12]],[1,0,sd*.3],c2,scl(c2,.65));
  for(const x of[-L-.1,L+.1])log(o,r,[x,-.2,0],[x,Ht+.25,0],.06,.06,5,P.wd,{capB:true,cc:P.cut});log(o,r,[-L-.15,Ht+.05,0],[L+.15,Ht+.05,0],.05,.05,4,P.wd,{capA:true,cc:P.cut});
  for(const x of[-L-.1,L+.1])log(o,r,[x,Ht,0],[x+Math.sign(x)*1.2*s,-.05,0],.012,.012,3,P.rope,{capB:false});
  box(o,r,[-L*.3,.03,0],[L*1.4,.06,W*1.4],[0,0,0],scl(EARTH,.9),{jt:.05});return o.geo()}
 if(K.tent==='hide'){/* a lodge of hides sewn in panels on crossed poles, a flap thrown back, smoke-blackened at the top */
  const n=7,R0=2.15*s,Hh=3.1*s,cs=[c1,c2,mix(c1,c2,.5)];for(let i=0;i<n;i++){const a0=i/n*6.283,a1=(i+1)/n*6.283;if(i===0)continue;const b0=[Math.cos(a0)*R0,0,Math.sin(a0)*R0],b1=[Math.cos(a1)*R0,0,Math.sin(a1)*R0],tp=[0,Hh,0],m0=lerp3(b0,tp,.62),m1=lerp3(b1,tp,.62),hint=[Math.cos(a0+.45),.45,Math.sin(a0+.45)];
   sheet(o,[b0,b1,m1,m0],hint,cs[i%3],scl(cs[i%3],.6));sheet(o,[m0,m1,tp],hint,scl(cs[i%3],.62),scl(cs[i%3],.5))}
  {const a0=0,a1=6.283/n,b0=[Math.cos(a0)*R0,0,Math.sin(a0)*R0],tp=[0,Hh,0],m0=lerp3(b0,tp,.55);sheet(o,[b0,[Math.cos(a1*.45)*R0*1.25,.05,Math.sin(a1*.45)*R0*1.25],m0],[1,.3,.3],scl(c2,.9),scl(c2,.6))}
  for(let i=0;i<5;i++){const a=i/5*6.283+.2;log(o,r,[Math.cos(a)*R0*1.02,-.2,Math.sin(a)*R0*1.02],[-Math.cos(a)*.5*s,Hh+.9*s,-Math.sin(a)*.5*s],.05,.04,4,P.wd,{tip:.1})}
  if(K.skull){lump(o,r,[0,Hh+.35*s,0],[.17,.19,.2],BONE,10,1);for(const sx of[-1,1])log(o,r,[sx*.1,Hh+.45*s,0],[sx*.4,Hh+.75*s,0],.04,.02,4,BONE,{tip:.08})}
  if(K.ice)box(o,r,[0,.05,0],[3.4*s,.1,3.4*s],[0,.4,0],SNOW,{jt:.08});return o.geo()}
 if(K.tent==='rag'){/* a rotten frame hung with grey rags */
  for(const[ax,az]of[[-1.3,-1],[1.3,-1],[-1.3,1],[1.3,1]])log(o,r,[ax*s,-.3,az*s],[ax*s*1.02+(r()-.5)*.15,2.15*s,az*s*1.02],.07,.06,5,P.wd,{capB:true,cc:P.cut});
  log(o,r,[0,2.1*s,-1.1*s],[0,2.1*s,1.1*s],.06,.06,4,P.wd,{capA:true});
  const rag=(x0,x1,y0,z,len_,c)=>{const n=4;for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,xa=x0+(x1-x0)*t0,xb=x0+(x1-x0)*t1,la=len_*(.6+.5*r()),lb=len_*(.6+.5*r());sheet(o,[[xa,y0,z],[xb,y0,z],[xb+(r()-.5)*.1,y0-lb,z+(r()-.5)*.15],[xa,y0-la,z+(r()-.5)*.15]],[0,0,1],c,scl(c,.7))}};
  for(let k=0;k<3;k++){const z=-1+k;sheet(o,[[-1.3*s,1.5*s,z*s],[0,2.1*s,z*s],[0,2.1*s,(z+1)*s],[-1.3*s,1.5*s,(z+1)*s]].map(q=>q),[-.6,1,0],k%2?c1:c2,scl(c1,.6))}
  rag(-1.3*s,1.3*s,2.05*s,-1.02*s,1.4*s,c1);rag(1.3*s,1.3*s+.01,2.05*s,1*s,.1,c2);sheet(o,[[1.32*s,2.05*s,-1*s],[1.32*s,2.05*s,1*s],[1.3*s,.6*s,1*s],[1.36*s,.9*s,-1*s]],[1,0,0],c2,scl(c2,.65));
  return o.geo()}
 /* stilts: a hut of reeds over the wet, a thatch cone */
 for(const[ax,az]of[[-1.2,-1.2],[1.2,-1.2],[-1.2,1.2],[1.2,1.2]])log(o,r,[ax*s,-.5,az*s],[ax*s,1.85*s,az*s],.1,.09,5,P.wd,{});
 box(o,r,[0,1.85*s,0],[2.9*s,.14,2.9*s],[0,0,0],P.w,{jt:.04});for(let i=0;i<8;i++){const a=i/8*6.283;if(i===0)continue;box(o,r,[Math.sin(a)*1.25*s,2.45*s,Math.cos(a)*1.25*s],[1.06*s,1.15*s,.09],[0,a,0],i%2?c1:c2,{jt:.06})}
 lathe(o,r,[0,3*s,0],[[0,2.05*s],[.3*s,1.65*s],[1.25*s,.2*s],[1.4*s,.04]],8,P.rf,{});box(o,r,[0,.95*s,1.75*s],[.55,.06,2.1*s],[1.05,0,0],P.w,{jt:.05});return o.geo()}

/* ================= stores and gear ================= */
function crate(o,r,ctr,s,ry,c){box(o,r,ctr,[s,s,s],[0,ry,0],c,{jt:.03});const R=rotf([0,ry,0]),dk=scl(c,.62);
 for(const sz of[-1,1])for(const sx of[-1,1])box(o,r,add(ctr,R([sx*s*.46,0,sz*s*.505])),[s*.1,s*1.01,.04],[0,ry,0],dk,{jt:0});
 for(const sz of[-1,1])box(o,r,add(ctr,R([0,0,sz*s*.51])),[s*.98,s*.1,.035],[0,ry,0],dk,{jt:0})}
function barrel(o,r,ctr,s,c){const h=.95*s,rad=.36*s;lathe(o,r,ctr,[[0,rad*.84],[h*.25,rad*.97],[h*.5,rad],[h*.75,rad*.97],[h,rad*.84]],9,c,{top:mix(c,CUT,.4)});
 for(const y of[.12,.88])lathe(o,r,[ctr[0],ctr[1]+h*y-.035,ctr[2]],[[0,rad*(y<.5?.9:.9)+.012],[.07,rad*(y<.5?.92:.92)+.012]],9,IRON,{});
 lathe(o,r,[ctr[0],ctr[1]+h*.36,ctr[2]],[[0,rad*.99+.012],[.06,rad*1.0+.012]],9,IRON,{})}
function stores(K,seed){const o=Out(),r=rngf(seed||17),P=pal(K),wood=mix(P.cut,C('#8a6a46'),.5);
 crate(o,r,[0,.4,0],.8,r()*.3,wood);crate(o,r,[.88,.33,.18],.66,.3+r()*.4,scl(wood,.92));crate(o,r,[.3,1.06,.1],.52,.6,scl(wood,1.05));
 barrel(o,r,[.15,0,-.9],1,C('#7a5634'));barrel(o,r,[-.65,0,-.75],.9,C('#6e4e30'));
 lump(o,r,[-.9,.32,.3],[.42,.34,.36],SACK,12,1);lump(o,r,[-.7,.3,.85],[.38,.3,.34],scl(SACK,.92),12,1);lump(o,r,[-.95,.75,.45],[.34,.26,.3],scl(SACK,1.05),10,1);return o.geo()}
function rack(K,seed){const o=Out(),r=rngf(seed||19),P=pal(K);for(const s of[-1,1])log(o,r,[s*.85,-.2,0],[s*.85,1.05,0],.06,.06,4,P.wd,{capB:true,cc:P.cut});
 log(o,r,[-1,.95,0],[1,.95,0],.05,.05,4,P.wd,{capA:true,cc:P.cut});log(o,r,[-.95,.35,0],[.95,.35,0],.04,.04,4,P.wd,{capA:true,cc:P.cut});
 for(let i=0;i<4;i++){const x=-.6+i*.4;log(o,r,[x,.05,-.22],[x,2.05,.08],.028,.028,4,C('#6a4a30'),{});log(o,r,[x,2.05,.08],[x,2.32,.12],.06,.005,4,IRONL,{})}
 log(o,r,[.62,.05,.2],[.55,1.05,-.05],.035,.035,4,C('#6a4a30'),{});box(o,r,[.55,1.12,-.08],[.36,.26,.04],[0,0,.15],IRONL,{jt:0});return o.geo()}
function beds(K,seed){const o=Out(),r=rngf(seed||23),P=pal(K);for(let i=0;i<3;i++){const x=i*1.15-1.15;box(o,r,[x,.03,.2],[.95,.05,1.9],[0,(r()-.5)*.2,0],i%2?P.t1:P.t0,{jt:.04});log(o,r,[x-.38,.2,-.72],[x+.38,.2,-.72],.18,.18,7,i%2?P.t0:P.t1,{capA:true})}
 log(o,r,[-1.6,.22,1.45],[1.4,.22,1.55],.2,.18,6,P.w,{capA:true,cc:P.cut});return o.geo()}
function cage(K,seed){const o=Out(),r=rngf(seed||29),P=pal(K);box(o,r,[0,.08,0],[2.05,.16,2.05],[0,0,0],P.wd,{jt:.02});box(o,r,[0,2.1,0],[2.05,.14,2.05],[0,0,0],P.wd,{jt:.02});
 for(const sx of[-1,1])for(const sz of[-1,1])log(o,r,[sx*.98,0,sz*.98],[sx*.98,2.2,sz*.98],.08,.08,4,P.w,{tw:.785,jt:0,capB:true,cc:P.cut});
 for(let side=0;side<4;side++){const ang=side*Math.PI/2,ca=Math.cos(ang),sa=Math.sin(ang);for(let k=1;k<6;k++){const t=-.98+k*1.96/6;log(o,r,[ca*.98-sa*t,.15,sa*.98+ca*t],[ca*.98-sa*t,2.05,sa*.98+ca*t],.028,.028,4,IRON,{jt:0})}}return o.geo()}
function drum(K,seed){const o=Out(),r=rngf(seed||31);lathe(o,r,[0,0,0],[[0,1.05],[.3,1.18],[.9,1.2],[1.4,1.12]],12,C('#4a2a1a'),{top:C('#c8b090')});
 for(const y of[.25,1.3])lathe(o,r,[0,y,0],[[0,1.2],[.09,1.22]],12,IRON,{});for(let i=0;i<12;i++){const a=i/12*6.283,b=(i+.5)/12*6.283;log(o,r,[Math.cos(a)*1.21,.34,Math.sin(a)*1.21],[Math.cos(b)*1.23,1.25,Math.sin(b)*1.23],.018,.018,3,ROPE,{capB:false})}
 log(o,r,[.5,1.45,0],[.95,2.15,.1],.04,.035,4,BONE,{});log(o,r,[-.4,1.45,.3],[-.75,2.05,.5],.04,.035,4,BONE,{});return o.geo()}
function grave(K,seed){const o=Out(),r=rngf(seed||37),P=pal(K);lump(o,r,[0,-.05,0],[.62,.3,1.15],mix(EARTH,C('#4a4436'),.5),12,2);
 log(o,r,[0,-.2,-1.25],[(r()-.5)*.15,1.1,-1.25],.05,.05,4,P.wd,{capB:true,cc:P.cut});log(o,r,[-.3,.82,-1.25],[.3,.82,-1.25],.04,.04,4,P.wd,{capA:true});return o.geo()}
function hides(K,seed){const o=Out(),r=rngf(seed||41),P=pal(K);for(const s of[-1,1])log(o,r,[s*1.05,-.25,0],[s*1,2.35,0],.06,.055,5,P.wd,{capB:true,cc:P.cut});log(o,r,[-1.25,2.25,0],[1.25,2.25,0],.05,.05,4,P.wd,{capA:true,cc:P.cut});
 const hc=K.ice?C('#e8e4dc'):C('#8a6a48'),q=[[-.8,2.1,.02],[-.1,2.18,.02],[.75,2.08,.02],[.88,1.3,.03],[.7,.55,.02],[0,.42,.02],[-.75,.6,.02],[-.9,1.3,.03]];
 for(let i=0;i<8;i++)sheet(o,[[0,1.3,.02],q[i],q[(i+1)%8]],[0,0,1],hc,scl(hc,.75));for(const p of[q[0],q[2],q[4],q[6]])log(o,r,p,[p[0]>0?1:-1,p[1],0],.012,.012,3,P.rope,{capB:false});return o.geo()}
function skulls(K,seed){const o=Out(),r=rngf(seed||43),P=pal(K);log(o,r,[0,-.2,0],[0,3.2,0],.07,.06,5,P.wd,{tip:.25,tc:BONE});for(let i=0;i<3;i++)lump(o,r,[0,2.1+i*.5,.08],[.16,.19,.2],BONE,10,1);
 log(o,r,[.02,3.05,0],[.42,3.4,0],.05,.02,4,BONE,{tip:.1});log(o,r,[-.02,3.05,0],[-.42,3.4,0],.05,.02,4,BONE,{tip:.1});return o.geo()}
/* an iron brazier: three splayed legs, a bowl, a cage of bars, glowing coals */
function brazier(K,seed){const o=Out(),r=rngf(seed||47);for(let i=0;i<3;i++){const a=i/3*6.283;log(o,r,[Math.cos(a)*.55,-.05,Math.sin(a)*.55],[Math.cos(a)*.3,1.0,Math.sin(a)*.3],.04,.035,4,IRON,{jt:0})}
 lathe(o,r,[0,.9,0],[[0,.16],[.12,.38],[.26,.5]],10,IRON,{});for(let i=0;i<10;i++){const a=i/10*6.283;log(o,r,[Math.cos(a)*.5,1.12,Math.sin(a)*.5],[Math.cos(a)*.55,1.6,Math.sin(a)*.55],.018,.018,4,IRON,{jt:0})}
 lathe(o,r,[0,1.55,0],[[0,.56],[.06,.57]],10,IRONL,{});lump(o,r,[0,1.2,0],[.36,.14,.36],EMBER,10,1);return o.geo()}
/* a gate frame: two great posts, a lintel and knee braces, lashings, a board hung from the beam; torches on the posts (their flames are the game's) */
function gate(K,w,seed){const o=Out(),r=rngf(seed||53),P=pal(K),h=5.2;for(const s of[-1,1]){log(o,r,[s*w/2,-.5,0],[s*w/2,h,0],.3,.27,6,P.w,{tip:.5,tc:P.cut});
  log(o,r,[s*w/2,h-1.25,0],[s*(w/2-1.1),h-.62,0],.1,.1,5,P.wd,{});log(o,r,[s*w/2,h-.85,0],[s*w/2,h-.65,0],.34,.34,6,P.rope,{capB:false,jt:.03});
  log(o,r,[s*(w/2+.32),2.6,0],[s*(w/2+.42),3.05,0],.06,.11,6,IRON,{capB:false});lathe(o,r,[s*(w/2+.42),3.0,0],[[0,.1],[.18,.17]],6,IRON,{})}
 log(o,r,[-w/2-.6,h-.6,0],[w/2+.6,h-.55,0],.22,.22,6,P.w,{capA:true,cc:P.cut});log(o,r,[-w/2-.3,h-1.15,-.05],[w/2+.3,h-1.12,-.05],.14,.14,5,P.wd,{capA:true,cc:P.cut});
 for(const s of[-.6,.6])log(o,r,[s,h-.75,.05],[s,h-1.9,.05],.012,.012,3,P.rope,{capB:false});box(o,r,[0,h-2.3,.08],[1.5,.85,.08],[0,0,(r()-.5)*.08],P.cut,{jt:.06});
 if(K.skull)lump(o,r,[0,h-2.3,.25],[.2,.23,.24],BONE,10,1);else box(o,r,[0,h-2.3,.13],[.5,.5,.03],[0,0,.785],P.b0,{jt:0});
 /* goblins and orcs set skulls and horns on the posts; the frost-folk's gate is hung with icicles */
 if(K.skull)for(const s of[-1,1]){lump(o,r,[s*w/2,h+.62,0],[.2,.22,.24],BONE,10,1);for(const t of[-1,1])log(o,r,[s*w/2+t*.12,h+.72,0],[s*w/2+t*.42,h+1.05,0],.05,.02,4,BONE,{tip:.12})}
 if(K.ice)for(let i=0;i<9;i++){const x=-w/2+.2+i*(w-.4)/8;log(o,r,[x,h-.78,(r()-.5)*.1],[x,h-1.05-r()*.6,(r()-.5)*.1],.07,.02,4,ICE,{tip:.15})}
 return{geo:o.geo(),torch:[[-(w/2+.42),3.24],[w/2+.42,3.24]]}}
/* a spiked barricade (cheval-de-frise): a long log run through with crossed stakes, sharpened at both ends */
function spikes(K,L,seed){const o=Out(),r=rngf(seed||59),P=pal(K);log(o,r,[-L/2,.8,0],[L/2,.82,0],.15,.15,6,P.w,{capA:true,cc:P.cut});
 const n=Math.max(2,Math.round(L/1.1));for(let i=0;i<n;i++){const x=-L/2+(i+.5)*L/n;for(const s of[-1,1]){const a=.9*s+(r()-.5)*.1,dz=Math.sin(a),dy=Math.cos(a);log(o,r,[x+s*.08,.8-dy*1.15,-dz*1.15],[x+s*.08,.8+dy*1.15,dz*1.15],.07,.07,5,P.w,{tip:.3,tipA:.3,tc:P.cut})}}
 if(K.spike)for(let i=0;i<n;i++)log(o,r,[-L/2+(i+.5)*L/n,.95,0],[-L/2+(i+.5)*L/n,1.6,0],.04,.03,4,IRON,{tip:.25});return o.geo()}
/* a cart left in the camp, its shafts on the ground, loaded with sacks and a crate */
function cart(K,seed){const o=Out(),r=rngf(seed||61),P=pal(K),wd=mix(P.cut,C('#7a5a3a'),.5);const tilt=-.12;
 box(o,r,[0,.85,0],[2.3,.1,1.35],[0,0,tilt],wd,{jt:.02});for(const sz of[-1,1])box(o,r,[0,1.12,sz*.64],[2.3,.45,.07],[0,0,tilt],scl(wd,.9),{jt:.02});box(o,r,[-1.12,1.08,0],[.07,.42,1.3],[0,0,tilt],scl(wd,.9),{jt:.02});
 for(const sz of[-1,1]){const c=[.1,.55,sz*.86];
  const ring=[];for(let k=0;k<10;k++){const a=k/10*6.283;ring.push([c[0]+Math.cos(a)*.55,c[1]+Math.sin(a)*.55])}
  for(let k=0;k<10;k++){const a=ring[k],b=ring[(k+1)%10];box(o,r,[(a[0]+b[0])/2,(a[1]+b[1])/2,c[2]],[.36,.09,.1],[0,0,Math.atan2(b[1]-a[1],b[0]-a[0])],scl(wd,.8),{jt:0})}
  for(let k=0;k<5;k++){const a=k/5*6.283;box(o,r,[c[0]+Math.cos(a)*.27,c[1]+Math.sin(a)*.27,c[2]],[.52,.05,.05],[0,0,a],scl(wd,.75),{jt:0})}log(o,r,[c[0],c[1],c[2]-.08],[c[0],c[1],c[2]+.08],.09,.09,6,IRON,{capA:true})}
 log(o,r,[.1,.55,-.9],[.1,.55,.9],.05,.05,5,IRON,{});for(const sz of[-1,1])log(o,r,[1.1,.95,sz*.5],[2.6,.05,sz*.55],.05,.045,5,P.wd,{capB:true,cc:P.cut});
 lump(o,r,[-.3,1.12,-.2],[.4,.3,.35],SACK,12,1);lump(o,r,[.35,1.08,.2],[.38,.28,.34],scl(SACK,.92),12,1);crate(o,r,[-.65,1.18,.3],.5,.3,scl(wd,1.08));return o.geo()}
function barrels(K,seed){const o=Out(),r=rngf(seed||67);barrel(o,r,[0,0,0],1,C('#7a5634'));barrel(o,r,[.78,0,.2],.95,C('#6e4e30'));barrel(o,r,[.35,0,-.72],1.02,C('#80603c'));
 lump(o,r,[-.7,.28,.4],[.4,.3,.34],SACK,12,1);return o.geo()}
/* a torch on a post */
function torch(K,seed){const o=Out(),r=rngf(seed||71),P=pal(K);log(o,r,[0,-.3,0],[0,2.2,0],.07,.06,5,P.wd,{capB:true,cc:P.cut});log(o,r,[0,2.05,0],[0,2.4,0],.07,.12,6,IRON,{capB:false});lump(o,r,[0,2.36,0],[.09,.06,.09],EMBER,8,1);return o.geo()}

/* a fire for a camp: a ring of stones, logs crossed in it, embers; seats round it, and a spit with a pot (the flame is the game's) */
function campfire(K,seed){const o=Out(),r=rngf(seed||73),P=pal(K),SC=C('#8a8378');for(let i=0;i<9;i++){const a=i/9*6.283+r()*.2;lump(o,r,[Math.cos(a)*.72,.06,Math.sin(a)*.72],[.2+.06*r(),.14+.05*r(),.18+.05*r()],mix(SC,C('#6a645c'),r()),10,1)}
 for(let i=0;i<4;i++){const a=i/4*3.1416+r()*.3;log(o,r,[Math.cos(a)*.55,.08,Math.sin(a)*.55],[-Math.cos(a)*.55,.22,-Math.sin(a)*.55],.08,.07,5,scl(P.w,.55),{capA:true,cc:C('#2a2420')})}
 lump(o,r,[0,.05,0],[.42,.08,.42],EMBER,10,1);lump(o,r,[0,.03,0],[.6,.05,.6],C('#3a3430'),10,1);
 const a0=r()*6.283;for(let i=0;i<3;i++){const a=a0+i*2.094+(r()-.5)*.4,cx=Math.cos(a)*2.4,cz=Math.sin(a)*2.4,tx=-Math.sin(a)*.85,tz=Math.cos(a)*.85;log(o,r,[cx-tx,.24,cz-tz],[cx+tx,.26,cz+tz],.22,.2,6,P.w,{capA:true,cc:P.cut})}
 for(const s of[-1,1]){log(o,r,[s*1.05,-.2,0],[s*1.05,1.25,0],.045,.04,4,P.wd,{});log(o,r,[s*1.05,1.1,0],[s*1.2,1.42,0],.03,.025,4,P.wd,{});log(o,r,[s*1.05,1.1,0],[s*.9,1.42,0],.03,.025,4,P.wd,{})}
 log(o,r,[-1.3,1.3,0],[1.3,1.3,0],.03,.03,4,P.wd,{capA:true});log(o,r,[.15,1.3,0],[.15,.95,0],.008,.008,3,IRON,{capB:false});lathe(o,r,[.15,.55,0],[[0,.08],[.08,.22],[.3,.26],[.4,.2]],8,IRON,{top:C('#4a3a2a')});return o.geo()}
/* a stack of firewood */
function woodpile(K,seed){const o=Out(),r=rngf(seed||79),P=pal(K);let k=0;for(let row=0;row<3;row++)for(let i=0;i<4-row;i++){const x=(i-(3-row)/2)*.36,y=.17+row*.31;log(o,r,[x,y,-.75],[x+(r()-.5)*.06,y,.75],.16,.16,6,P.w,{capA:true,cc:P.cut,jt:.08});k++}
 for(const s of[-1,1])log(o,r,[s*.75,-.2,-.8],[s*.8,1.05,-.8],.05,.05,4,P.wd,{});return o.geo()}
/* a few things left by a tent: a crate, a sack or two, a barrel */
function smalls(K,seed){const o=Out(),r=rngf(seed||83),wood=mix(pal(K).cut,C('#8a6a46'),.5);crate(o,r,[0,.32,0],.64,r(),wood);if(r()<.6)barrel(o,r,[.75,0,.25],.9,C('#7a5634'));lump(o,r,[-.62,.27,.3],[.36,.28,.32],SACK,12,1);if(r()<.5)lump(o,r,[-.2,.75,.05],[.3,.22,.26],scl(SACK,.94),10,1);return o.geo()}
G.CAMPS2={kit:{face,sheet,log,box,lathe,lump,rotf,lerp3,pal,C,BONE,IRON,IRONL,EMBER,ICE,SNOW,ROPE,CUT,EARTH,crate,barrel},campfire,woodpile,smalls,stakes,wallSeg,tower,banner,tent,stores,rack,beds,cage,drum,grave,hides,skulls,brazier,gate,spikes,cart,barrels,torch,seedOf};
})(window);
