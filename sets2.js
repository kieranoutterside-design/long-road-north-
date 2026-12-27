/* sets2.js: the landmarks as set pieces (world pass round 2, 10 Dec 2026), after the user's nine world pictures: ruined arches over paved
   ways with statues and braziers either side, a great tree in a ring of broken columns, a domed shrine on its steps, a fallen king, stone
   circles, ruined towers, wells and cairns, all of weathered ashlar with chipped edges, moss on the ledges and creeping up from the ground.
   SETS2.build(kind, reg, seed) returns {geo, col:[[x,z,r]], fires:[[x,y,z,s]], pave:[[x,z,r]], clear, free, flat} in metres about the
   landmark's centre (y 0 is the ground), or null for a kind it does not make (the game keeps its older piece for those).
   It uses the shared kit of land2.js (LAND2.kit). */
(function(G){'use strict';
const L2=G.LAND2;if(!L2||!L2.kit)return;
const {Out,clip,boxPoly,crag,clump,tube,rngf,add,sub,mul,dot,cross,len,nrm,cl,sm,col,mix,scl,BARK,PAL}=L2.kit;

/* stone by region: light, mid, dark, and how mossy (1 Greenmarch, 2 Mirkwold, 3 Stonereach, 4 Duskmoor, 5 Rimefells, 6 Sallowmire, 7 Fairweald, 8 Blackreach) */
const SP={1:['#d2c8b2','#aca290','#7e7666',.45],2:['#c4c6b2','#9ea28e','#6e7464',.8],3:['#d6cebe','#b2aa9a','#847c70',.2],4:['#aaa4aa','#8c8692','#64606a',.25],
 5:['#d4dae0','#acb4bc','#7c848e',0],6:['#aaae96','#8c9078','#606452',.9],7:['#dcd9d0','#b6b3aa','#86837a',.6],8:['#5c5654','#464242','#2e2a2a',0]};
const palOf=reg=>{const s=SP[reg]||SP[1];return{lt:col(s[0]),md:col(s[1]),dk:col(s[2]),moss:s[3],snow:reg===5}},SNOW=col('#eef3f8');
const MOSS=[col('#5a7a2a'),col('#76963a'),col('#48662a'),col('#6a8a30')],WOOD=col('#6a4a30'),WOODL=col('#8a6a46'),IRON=col('#3a3836'),EMBER=col('#3a2418'),
 CLOTH={1:col('#8a3a2a'),2:col('#3a5a2e'),3:col('#6a4a2a'),4:col('#4a3a5a'),5:col('#2e4a6a'),6:col('#5a6a2a'),7:col('#9a5a1e'),8:col('#2a2a2a')};

/* ---- faces: emit a convex part, coloured by how its faces turn (light tops, mid sides, dark undersides), each part its own shade */
function emit(o,F,P,r,opt){opt=opt||{};const wv=r(),bri=(opt.bri||1)*(.9+.16*r()),tint=opt.col?[1,1,1]:wv<.35?[1.04,1,.94]:wv<.6?[.96,.98,1.03]:[1,1,1],
  moss=opt.moss===undefined?P.moss:opt.moss,low=opt.low||0;
 let C0=[0,0,0],nv=0;for(const f of F)for(const q of f.p){C0=add(C0,q);nv++}C0=mul(C0,1/(nv||1));
 for(const f of F){const p=f.p;if(p.length<3)continue;let n=[0,0,0];
  for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1])}
  if(len(n)<1e-9)continue;n=nrm(n);let c0=[0,0,0];for(const q of p)c0=add(c0,q);c0=mul(c0,1/p.length);if(dot(n,sub(c0,C0))<0)n=mul(n,-1);
  if(opt.nobot&&n[1]<-.85)continue;
  const t=n[1];let cc=opt.col?scl(opt.col,t>.5?1.1:t>-.35?.92:.72):t>.5?mix(P.md,P.lt,sm(.5,.92,t)):t>-.35?mix(P.dk,P.md,sm(-.35,.5,t)):P.dk;
  cc=scl(cc,bri*(.95+.08*r()));cc=[cc[0]*tint[0],cc[1]*tint[1],cc[2]*tint[2]];
  if(moss>0&&!opt.col){let m=0;if(t>.42)m=sm(.42,.8,t)*moss*(.45+.6*r());if(low>0&&c0[1]<low&&t>-.2)m=Math.max(m,(1-Math.max(0,c0[1])/low)*moss*.8*r());if(m>.06)cc=mix(cc,MOSS[Math.floor(r()*4)],cl(m,0,.88))}
  if(P.snow&&!opt.col&&t>.45)cc=mix(cc,SNOW,sm(.45,.75,t)*.94);   /* snow lies on every ledge in the Rimefells */
  o.poly(p,n,cc)}}
/* move a part: scale, tilt about x then z, turn about y, then shift */
function xf(F,at,ry,k,rx,rz){const cy=Math.cos(ry||0),sy=Math.sin(ry||0),cx=Math.cos(rx||0),sx=Math.sin(rx||0),cz=Math.cos(rz||0),sz=Math.sin(rz||0),K=typeof k==='number'?[k,k,k]:k||[1,1,1];
 const tp=q=>{let x=q[0]*K[0],y=q[1]*K[1],z=q[2]*K[2];const y1=y*cx-z*sx,z1=y*sx+z*cx;y=y1;z=z1;const x2=x*cz-y*sz,y2=x*sz+y*cz;x=x2;y=y2;return[x*cy+z*sy+at[0],y+at[1],-x*sy+z*cy+at[2]]};
 return F.map(f=>({n:f.n,p:f.p.map(tp)}))}
/* a whole assembly built at the origin, moved as one */
function group(o,at,ry,k,rx,rz){const out={poly(p,n,cc){const P_=xf([{p}],at,ry,k,rx,rz)[0].p;const N_=xf([{p:[[0,0,0],n]}],[0,0,0],ry,1,rx,rz)[0].p[1];o.poly(P_,N_,cc)},
  tri(a,b,c,n,cc){this.poly([a,b,c],n,cc)}};return out}

/* ---- parts */
function chipped(F,r,n,amt,wx,wy,wz){for(let i=0;i<n;i++){const s=[r()<.5?-1:1,r()<.5?-1:1,r()<.5?-1:1],d=nrm([s[0]/(wx||1),s[1]/(wy||1)*.8,s[2]/(wz||1)]);let sup=-1e9;
  for(const f of F)for(const p of f.p)sup=Math.max(sup,dot(p,d));F=clip(F,d,sup*(1-amt*(.6+.6*r())))}return F}
const block=(r,w,h,d,chip)=>chipped(boxPoly(w/2,h/2,d/2),r,chip===undefined?2:chip,.1,w,h,d);
function frustum(rb,rt,h,n,rot){const F=[],B=[],Tp=[];for(let i=0;i<n;i++){const a=i/n*6.2832+(rot||0);B.push([Math.cos(a)*rb,-h/2,Math.sin(a)*rb]);Tp.push([Math.cos(a)*rt,h/2,Math.sin(a)*rt])}
 F.push({p:B});F.push({p:Tp});for(let i=0;i<n;i++){const j=(i+1)%n;F.push({p:[B[i],B[j],Tp[j],Tp[i]]})}return F}
/* an annular sector about the y axis (tower courses, steps, paving rings) */
function sector(r0,r1,a0,a1,y0,y1){const P=(r,a,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];return[
 {p:[P(r0,a0,y0),P(r1,a0,y0),P(r1,a1,y0),P(r0,a1,y0)]},{p:[P(r0,a0,y1),P(r0,a1,y1),P(r1,a1,y1),P(r1,a0,y1)]},
 {p:[P(r0,a0,y0),P(r0,a1,y0),P(r0,a1,y1),P(r0,a0,y1)]},{p:[P(r1,a0,y0),P(r1,a0,y1),P(r1,a1,y1),P(r1,a1,y0)]},
 {p:[P(r0,a0,y0),P(r0,a0,y1),P(r1,a0,y1),P(r1,a0,y0)]},{p:[P(r0,a1,y0),P(r1,a1,y0),P(r1,a1,y1),P(r0,a1,y1)]}]}
/* a voussoir: an annular sector in the x-y plane, depth along z (arches) */
function vous(r0,r1,a0,a1,d){const P=(r,a,z)=>[Math.cos(a)*r,Math.sin(a)*r,z],z0=-d/2,z1=d/2;return[
 {p:[P(r0,a0,z0),P(r1,a0,z0),P(r1,a1,z0),P(r0,a1,z0)]},{p:[P(r0,a0,z1),P(r0,a1,z1),P(r1,a1,z1),P(r1,a0,z1)]},
 {p:[P(r0,a0,z0),P(r0,a1,z0),P(r0,a1,z1),P(r0,a0,z1)]},{p:[P(r1,a0,z0),P(r1,a0,z1),P(r1,a1,z1),P(r1,a1,z0)]},
 {p:[P(r0,a0,z0),P(r0,a0,z1),P(r1,a0,z1),P(r1,a0,z0)]},{p:[P(r0,a1,z0),P(r1,a1,z0),P(r1,a1,z1),P(r0,a1,z1)]}]}
/* a limb between two points, a frustum of n sides */
function limb(a,b,ra,rb,n){const d=sub(b,a),L=len(d),u=nrm(d),v=nrm(Math.abs(u[1])<.9?cross(u,[0,1,0]):cross(u,[1,0,0])),w=cross(u,v),A=[],B=[];
 for(let i=0;i<n;i++){const t=i/n*6.2832,e=add(mul(v,Math.cos(t)),mul(w,Math.sin(t)));A.push(add(a,mul(e,ra)));B.push(add(b,mul(e,rb)))}
 const F=[{p:A},{p:B}];for(let i=0;i<n;i++){const j=(i+1)%n;F.push({p:[A[i],A[j],B[j],B[i]]})}return F}
/* a lump: the convex hull of points scattered over an ellipsoid (heads, hands, rubble) */
const lump=(r,sx,sy,sz,np)=>crag(r,sx,sy,sz,np||12,0,0,1);

/* ---- pieces */
/* a column: foot, plinth, drums and a capital, or broken off with a slanting break */
function column(o,r,P,x,z,H,broken,R_){const R=R_||.34;
 emit(o,xf(block(r,1.12,.9,1.12,1),[x,-.3,z],r()*.2),P,r,{low:.9,nobot:1});emit(o,xf(block(r,.98,.3,.98,2),[x,.3,z],r()*.3),P,r,{low:.9,nobot:1});
 let y=.45;const top=broken?H*(.35+.4*r()):H-.5;
 while(y<top-.05){const h=Math.min(.66,top-y),last=y+h>=top-.05;let F=frustum(R*(.98+.04*r()),R*(.98+.04*r()),h,8,r()*.8);
  if(last&&broken){const a=r()*6.28;F=clip(F,nrm([Math.cos(a)*.6,1,Math.sin(a)*.6]),h*.05)}
  emit(o,xf(F,[x+(r()-.5)*.03,y+h/2,z+(r()-.5)*.03],r()*.4),P,r,{low:.9,nobot:1});y+=h}
 if(!broken){emit(o,xf(frustum(R,R*1.35,.22,8,.39),[x,y+.11,z],0),P,r,{nobot:1});emit(o,xf(block(r,1.02,.24,1.02,2),[x,y+.34,z],r()*.1),P,r,{})}
 return broken?top:y+.46}
/* a brazier: a stone foot, a shaft, a wide bowl of embers; the flame is the game's own */
function brazier(o,r,P,x,z,s,fires,y0){s=s||1;const Y=y0||0,E=(F,y)=>emit(o,xf(F,[x,Y+y*s,z],0,s),P,r,{low:.5});
 E(frustum(.52,.44,.3,8,.2),.13);E(frustum(.2,.17,.82,8),.69);E(frustum(.22,.34,.12,8),1.15);E(frustum(.32,.66,.4,10),1.41);E(frustum(.68,.64,.07,10),1.64);
 emit(o,xf(frustum(.56,.4,.08,10),[x,Y+1.62*s,z],0,s),P,r,{col:EMBER});fires.push([x,Y+1.68*s,z,1.25*s])}
/* a stone circle of paving: rings of curved flagstones out from r0 to r1, a few missing; they are bedded deep so slopes do not show daylight under them */
function paveDisc(o,r,P,cx,cz,R0,R1,miss,top,y0){const W=.92,TP=top||.08,Y=y0||0;
 for(let rr=R0;rr<R1-.2;rr+=W){const r1=Math.min(R1,rr+W),rm=(rr+r1)/2,n=Math.max(3,Math.round(6.2832*rm/1.0)),g=.045/rm,off=r()*6.28;
  for(let i=0;i<n;i++){if(r()<(miss||0))continue;const a0=off+i/n*6.2832+g,a1=off+(i+1)/n*6.2832-g,h=TP+r()*.03;
   emit(o,xf(sector(rr+.025,r1-.025,a0,a1,-.4,h),[cx,Y,cz],0),P,r,{nobot:1,bri:.96,moss:P.moss*.5})}}}
/* a paved way along z from z0 to z1, w wide: rows of slabs of uneven length */
function paveWay(o,r,P,w,z0,z1,miss){for(let z=z0;z<z1-.2;z+=.82){const z2=Math.min(z1,z+.82);let x=-w/2+(r()-.5)*.4;
  while(x<w/2-.2){const L=Math.min(w/2-x,.7+r()*.6);if(r()>(miss||0))emit(o,xf(boxPoly(L/2-.025,.24,(z2-z)/2-.025),[x+L/2,-.16+r()*.03,(z+z2)/2],0),P,r,{nobot:1,bri:.96,moss:P.moss*.5});x+=L}}}
/* a round arch on two piers: coursed piers, voussoirs and a keystone, a cornice; ruined drops two voussoirs to the ground */
function arch(o,r,P,span,pierH,D,ruin,fallen){const pw=1.35,R0=span/2,R1=R0+.95,hx=R0+pw/2;
 for(const s of[-1,1]){let y=-.6;emit(o,xf(block(r,pw+.4,1.1,D+.4,2),[s*hx,y+.55,0],0),P,r,{low:1.2,nobot:1});y=.5;
  const top=pierH+(ruin&&s>0?-0:0);while(y<top-.05){const h=Math.min(.56,top-y);emit(o,xf(block(r,pw*(.98+.04*r()),h-.03,D*(.98+.04*r()),2),[s*hx+(r()-.5)*.03,y+h/2,(r()-.5)*.03],0),P,r,{low:1.4,nobot:1});y+=h}
  emit(o,xf(block(r,pw+.24,.26,D+.22,2),[s*hx,pierH+.13,0],0),P,r,{});
  for(const zz of[-1,1]){emit(o,xf(frustum(.26,.26,pierH-.6,8,.39),[s*hx,.3+(pierH-.6)/2,zz*(D/2+.18)],0),P,r,{low:1.4,nobot:1});emit(o,xf(block(r,.7,.3,.5,2),[s*hx,.3,zz*(D/2+.18)],0),P,r,{low:1});emit(o,xf(frustum(.27,.38,.22,8,.39),[s*hx,pierH-.19,zz*(D/2+.18)],0),P,r,{})}}
 const N=11,gap=.012;for(let i=0;i<N;i++){const a0=Math.PI*i/N+gap,a1=Math.PI*(i+1)/N-gap,key=i===(N>>1);
  if(ruin&&(i===2||i===3)){fallen.push([hx*.4+i*.35,.3,D*.9+i*.2,i]);continue}
  emit(o,xf(vous(R0,key?R1+.2:R1,a0,a1,key?D+.08:D),[0,pierH+.26,0],0),P,r,{})}
 /* the spandrels and a cornice over the whole */
 const yc=pierH+.26+R1;for(const s of[-1,1]){emit(o,xf(block(r,pw+.2,R1*.55,D-.04,1),[s*(hx+.05),pierH+.26+R1*.3,0],0),P,r,{});if(!(ruin&&s>0))emit(o,xf(block(r,.9,R1*.35,D-.06,1),[s*(R0*.62+.25),pierH+.26+R1*.78,0],0),P,r,{})}
 if(!ruin){let x=-(hx+pw/2+.1);while(x<hx+pw/2+.1){const L=Math.min(hx+pw/2+.1-x,1.2+r()*.6);emit(o,xf(block(r,L-.03,.36,D+.18,2),[x+L/2,yc+.2,0],0),P,r,{});x+=L}}
 else{let x=-(hx+pw/2+.1);while(x<-.6){const L=Math.min(-.6-x,1.2+r()*.6);emit(o,xf(block(r,L-.03,.36,D+.18,2),[x+L/2,yc+.2,0],0),P,r,{});x+=L}}
 return{hx,yc}}
/* a figure in stone: a hooded warden resting both hands on a sword set point-down before him, or a crowned king; on a plinth */
function figure(o,r,P,crown,broken){const g=o,E=(F,opt)=>emit(g,F,P,r,opt||{});
 const y0=0;if(broken!=='upper'){
  /* robe in folds: twelve sides, every other one drawn in */
  const fold=(rb,rt,h,y)=>{const n=12,B=[],T_=[];for(let i=0;i<n;i++){const a=i/n*6.2832,k=i%2?.9:1;B.push([Math.cos(a)*rb*k,y-h/2,Math.sin(a)*rb*k]);T_.push([Math.cos(a)*rt*(i%2?.94:1),y+h/2,Math.sin(a)*rt*(i%2?.94:1)])}
   const F=[{p:B},{p:T_}];for(let i=0;i<n;i++){const j=(i+1)%n;F.push({p:[B[i],B[j],T_[j],T_[i]]})}return F};
  if(broken==='stand'){E(clip(fold(.64,.46,1.6,y0+.8),nrm([.5,1,.3]),1.42),{low:1});return}E(fold(.64,.46,1.6,y0+.8),{low:1});E(xf(frustum(.46,.45,.14,10),[0,1.62,0],0),{});}
 const up=F=>xf(F,[0,y0,0],0);
 E(up(xf(frustum(.44,.54,.74,10),[0,1.98,0],0)));E(up(xf(block(r,1.22,.3,.6,2),[0,2.42,-.02],0)));
  if(broken!=='upper')E(up(xf(clip(frustum(.6,.5,2.06,10,.31),[0,0,1],.12),[0,1.38,-.12],0,[1,1,.62],.05)));   /* the cloak hangs round the back from the shoulders */                       /* the cloak down the back */
 E(up(xf(lump(r,.26,.32,.28,14),[0,2.78,.08],0)));                                 /* the head */
 if(crown){E(up(xf(frustum(.29,.31,.16,8),[0,3.04,.02],0)));for(let i=0;i<5;i++){const a=i/5*6.2832;E(up(xf(frustum(.06,.0,.22,4),[Math.cos(a)*.27,3.22,Math.sin(a)*.27+.02],0)))}
  E(up(xf(block(r,.3,.34,.14,2),[0,2.56,.24],0)))}                                /* a beard */
 else{E(up(xf(lump(r,.36,.42,.34,16),[0,2.84,-.1],0)));E(up(xf(frustum(.2,.0,.34,6),[0,3.22,-.2],0,1,-.5)))}
 for(const s of[-1,1]){E(up(limb([s*.52,2.36,0],[s*.4,2.0,.42],.15,.12,6)));E(up(limb([s*.4,2.0,.42],[s*.1,1.8,.74],.12,.1,6)));E(up(xf(lump(r,.12,.1,.12,10),[s*.08,1.78,.76],0)))}
 /* the sword: blade, guard, grip and pommel */
 E(up(xf(boxPoly(.07,.78,.018),[0,.86,.78],0)));E(up(xf(block(r,.78,.08,.12,0),[0,1.68,.78],0)));E(up(xf(frustum(.045,.045,.26,6),[0,1.84,.78],0)));E(up(xf(lump(r,.07,.07,.07,8),[0,2.0,.78],0)))}
function statue(o,r,P,x,z,ry,s,crown,broken){const g=group(o,[x,0,z],ry,1);
 emit(g,block(r,2.5,1.3,2.5,2).map(f=>({p:f.p.map(q=>[q[0],q[1]-.25,q[2]])})),P,r,{low:1.2,nobot:1});emit(g,xf(block(r,2.0,1.0,2.0,2),[0,.9,0],0),P,r,{low:1.2,nobot:1});
 emit(g,xf(block(r,2.2,.2,2.2,2),[0,1.5,0],0),P,r,{});emit(g,xf(block(r,1.7,.12,1.7,2),[0,1.66,0],0),P,r,{});
 figure(group(o,[x+Math.cos(ry)*0,1.72,z],ry,s),r,P,crown,broken)}
/* a balustrade from x0 to x1 (along x): a plinth, turned balusters, a rail, posts at the ends; ruin leaves a gap */
function balustrade(o,r,P,x0,x1,z,gapAt){const L=x1-x0,E=(F,opt)=>emit(o,F,P,r,opt||{});
 for(let x=x0;x<x1-.1;){const l=Math.min(x1-x,1.6+r()*.5);E(xf(block(r,l-.03,.5,.5,1),[x+l/2,-.05,z],0),{low:.6,nobot:1});x+=l}
 for(const px of[x0,x1]){E(xf(block(r,.46,1.2,.46,2),[px,.6,z],0),{low:.6});E(xf(block(r,.56,.14,.56,2),[px,1.25,z],0),{})}
 const nb=Math.floor((L-.5)/.3);for(let i=1;i<nb;i++){const x=x0+.25+i*(L-.5)/nb;if(gapAt!==undefined&&Math.abs(x-gapAt)<.9)continue;
  E(xf(frustum(.07,.12,.36,6),[x,.38,z],0),{});E(xf(frustum(.12,.06,.36,6),[x,.74,z],0),{})}
 for(let x=x0+.2;x<x1-.3;){const l=Math.min(x1-.2-x,1.5+r()*.6);if(gapAt===undefined||Math.abs(x+l/2-gapAt)>1.1)E(xf(block(r,l-.03,.14,.36,1),[x+l/2,.99,z],0),{});x+=l}}
/* a great tree: a broad trunk on buttress roots, limbs reaching out, a heaped crown, gold in autumn */
const GOLD=[[col('#8a5a14'),col('#d29a22'),col('#f2c84a')],[col('#7a4c12'),col('#c88a1c'),col('#eab83e')],[col('#94621a'),col('#daa42a'),col('#f6d25a')]];
function greatTree(o,r,autumn,S){const pals=autumn==='gold'?GOLD:autumn?PAL.autumn:PAL.green,bark=(p,j)=>{const t=sm(0,6,p[1]);let c=mix(BARK.dk,BARK.lt,t*.8);if(j%2)c=mix(c,BARK.gr,.35);return scl(c,.88+.18*r())};
 const TP=[],TR=[];for(let i=0;i<=6;i++){const t=i/6;TP.push([Math.sin(t*2)*.3,t*6.2*S,Math.cos(t*1.6)*.2-.2]);TR.push((1.05-.45*t)*S+(i===0?.6*S:i===1?.18*S:0))}
 tube(o,r,TP,TR,10,bark);
 for(let k=0;k<7;k++){const a=k/7*6.2832+r()*.5,d=[Math.cos(a),0,Math.sin(a)],L=(2+r()*1.2)*S;tube(o,r,[[d[0]*.7*S,1.1*S,d[2]*.7*S],[d[0]*L*.55,.35*S,d[2]*L*.55],[d[0]*L,-.12,d[2]*L]],[.5*S,.32*S,.1*S],5,bark)}
 const top=TP[TP.length-1],ends=[];for(let k=0;k<6;k++){const a=k/6*6.2832+r()*.6,pit=.62+r()*.4,Lm=(3.4+r()*1.4)*S,d=[Math.cos(a)*Math.sin(pit),Math.cos(pit),Math.sin(a)*Math.sin(pit)],
   p0=[top[0]*.8,top[1]-(1.2+r()*.8)*S,top[2]*.8],p1=add(p0,add(mul(d,Lm*.55),[0,.6*S,0])),p2=add(p0,add(mul(d,Lm),[0,Lm*.35,0]));ends.push(p2);tube(o,r,[p0,p1,p2],[.42*S,.28*S,.1*S],6,bark)}
 const ctr=add(top,[0,1.6*S,0]),cr=5.8*S,put=(c,rad,det)=>{const pal=pals[Math.floor(r()*pals.length)],inner=1-cl(len(sub(c,ctr))/cr,0,1);clump(o,r,c,rad,pal,det,.72,inner,ctr)};
 put(ctr,cr*.55,1);put(add(ctr,[0,cr*.36,0]),cr*.42,1);for(const e of ends){put(add(e,[0,.4*S,0]),cr*.36,1);const b=r()*6.28;put(add(e,[Math.cos(b)*cr*.25,(r()-.3)*cr*.2,Math.sin(b)*cr*.25]),cr*.26,1)}
 for(let q=0;q<9;q++){const a=q/9*6.2832+r()*.5,el=r()*.8-.2,c=add(ctr,[Math.cos(a)*Math.cos(el)*cr*.8,Math.sin(el)*cr*.5,Math.sin(a)*Math.cos(el)*cr*.8]);put(c,cr*(.22+.08*r()),q%2)}
 return top}
/* a dome of stone tiles over a ring, some tiles fallen */
function dome(o,r,P,R,y,gapA){const NA=16,NE=4;for(let e=0;e<NE;e++){const e0=e/NE*Math.PI/2*.92,e1=(e+1)/NE*Math.PI/2*.92;
  for(let i=0;i<NA;i++){const a0=i/NA*6.2832+.01,a1=(i+1)/NA*6.2832-.01,am=(a0+a1)/2;if(gapA!==undefined&&e>=1&&Math.abs(((am-gapA+9.42)%6.2832)-3.14)<.5+e*.08)continue;
   const Pt=(rr,a,el)=>[Math.cos(a)*Math.cos(el)*rr,y+Math.sin(el)*rr,Math.sin(a)*Math.cos(el)*rr],R2=R-.22;
   emit(o,[{p:[Pt(R,a0,e0),Pt(R,a1,e0),Pt(R,a1,e1),Pt(R,a0,e1)]},{p:[Pt(R2,a0,e0),Pt(R2,a0,e1),Pt(R2,a1,e1),Pt(R2,a1,e0)]},{p:[Pt(R,a0,e0),Pt(R2,a0,e0),Pt(R2,a1,e0),Pt(R,a1,e0)]},
    {p:[Pt(R,a0,e1),Pt(R,a1,e1),Pt(R2,a1,e1),Pt(R2,a0,e1)]},{p:[Pt(R,a0,e0),Pt(R,a0,e1),Pt(R2,a0,e1),Pt(R2,a0,e0)]},{p:[Pt(R,a1,e0),Pt(R2,a1,e0),Pt(R2,a1,e1),Pt(R,a1,e1)]}],P,r,{})}}
 const ce=Math.PI/2*.92;emit(o,xf(frustum(R*Math.cos(ce)+.1,R*Math.cos(ce)*.6,.3,10),[0,y+Math.sin(ce)*R+.1,0],0),P,r,{});emit(o,xf(frustum(.22,0,.9,6),[0,y+Math.sin(ce)*R+.7,0],0),P,r,{})}
/* a ring of coursed ashlar (a tower, a well): profile(a) gives the number of courses at an angle; skip(a,c) leaves a block out */
function ringWall(o,r,P,R0,R1,N,ch,profile,skip,y0){for(let c=0;;c++){let any=false;const off=(c%2)*.5;
  for(let i=0;i<N;i++){const a0=(i+off)/N*6.2832+.008,a1=(i+1+off)/N*6.2832-.008,am=(a0+a1)/2;if(c>=profile(am))continue;any=true;if(skip&&skip(am,c))continue;
   const y=(y0||0)+c*ch;emit(o,sector(R0+(r()-.5)*.03,R1+(r()-.5)*.04,a0,a1,y+.012,y+ch-.012),P,r,{low:1.6,nobot:c>0})}
  if(!any||c>60)break}}
function rubble(o,r,P,n,cx,cz,rad){for(let i=0;i<n;i++){const a=r()*6.28,d=rad*(.3+.7*Math.sqrt(r())),s=.35+r()*.5;emit(o,xf(block(r,s*1.4,s*.8,s,3),[cx+Math.cos(a)*d,s*.25,cz+Math.sin(a)*d],r()*3,1,(r()-.5)*.5,(r()-.5)*.5),P,r,{})}}

/* ---- the set pieces */

/* ---- round 7: the ruins as places: walls running off the arches, ivy, steps, lantern posts, arcades, leaf litter */
const lrp=(a,b,t)=>a+(b-a)*t;
/* a run of coursed ashlar along x (x0 < x1) at z, its top falling from h0 to h1 in ragged steps */
function wallRun(o,r,P,x0,x1,z,h0,h1,D){D=D||1.1;
 for(let x=x0;x<x1-.15;){const l=Math.min(x1-x,.9+r()*.7),t=(x+l/2-x0)/(x1-x0),H=Math.max(.55,lrp(h0,h1,t)*(.82+.3*r()));let y=-.3,c=0;
  while(y<H-.15){const h=Math.min(.56,H-y);emit(o,xf(block(r,l-.04,h-.03,D*(.9+.12*r()),2),[x+l/2+(c%2?.05:-.05),y+h/2,z+(r()-.5)*.08],(r()-.5)*.03),P,r,{low:1.3,nobot:1});y+=h;c++}
  x+=l}}
/* ivy hanging down a face that looks along n: a strand of small leaves, gold and rust in the Fairweald, green elsewhere */
function ivyHang(o,r,at,n,L,reg){const cs=reg===7?[col('#c8a02a'),col('#a48c2a'),col('#76822c'),col('#b8782a')]:[col('#4a6a26'),col('#5e7e2e'),col('#3e5a22'),col('#6a8a34')];
 const sd=Math.abs(n[0])>.5?[0,0,1]:[1,0,0];let p=at.slice();
 for(let i=0;i<L*5;i++){const c=scl(cs[Math.floor(r()*cs.length)],.85+.25*r()),s=.1+.07*r(),q=add(p,mul(n,.05+.03*r())),a=r()*6.28,
   u=add(mul(sd,Math.cos(a)*s),[0,Math.sin(a)*s,0]),v=add(mul(sd,-Math.sin(a)*s*.7),[0,Math.cos(a)*s*.7,0]),pts=[add(q,u),add(q,v),sub(q,u),sub(q,v)];
  o.poly(pts,n,c);o.poly(pts.slice().reverse(),mul(n,-1),c);p=add(p,[(r()-.5)*.14*sd[0],-.19,(r()-.5)*.14*sd[2]]);if(p[1]<.1)break}}
/* fallen leaves lying on the paving */
function litter(o,r,cx,cz,R,n,y){const cs=[col('#d8902a'),col('#c86a1e'),col('#e0b040'),col('#a8501a'),col('#b8862a')];
 for(let i=0;i<n;i++){const a=r()*6.28,d=Math.sqrt(r())*R,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d,sz=.1+.07*r(),b=r()*6.28,c=Math.cos(b)*sz,s_=Math.sin(b)*sz,yy=(y||.1)+.012*(1+r());
  o.poly([[x+c,yy,z+s_],[x+s_*.6,yy,z-c*.6],[x-c,yy,z-s_],[x-s_*.6,yy,z+c*.6]],[0,1,0],scl(cs[Math.floor(r()*cs.length)],.85+.3*r()))}}
/* steps rising along +z from z0: n treads, w wide */
function steps(o,r,P,w,z0,n,rise,run,x0){for(let i=0;i<n;i++)emit(o,xf(block(r,w-i*.03,rise*(i+1)+.3,run*(n-i)+.02,1),[x0||0,rise*(i+1)/2-.15,z0+run*i+run*(n-i)/2],0),P,r,{nobot:1,low:.3})}
/* a stone post with an iron lantern on it (its flame is the game's) */
function lanternPost(o,r,P,x,z,fires,H){H=H||1.5;emit(o,xf(block(r,.34,H+.2,.34,1),[x,H/2-.1,z],0),P,r,{low:.6});emit(o,xf(block(r,.48,.12,.48,1),[x,H+.02,z],0),P,r,{});
 const I={col:IRON};for(const[dx,dz]of[[-.15,-.15],[.15,-.15],[.15,.15],[-.15,.15]])emit(o,xf(boxPoly(.022,.22,.022),[x+dx,H+.3,z+dz],0),P,r,I);
 emit(o,xf(frustum(.27,.05,.2,4,.785),[x,H+.62,z],0),P,r,I);emit(o,xf(boxPoly(.2,.025,.2),[x,H+.1,z],.785),P,r,I);fires.push([x,H+.12,z,.42])}
/* an arcade on an arc of radius R about the middle, from angle a0 to a1: n arches on their piers, open toward the middle; their piers
   are added to the colliders */
function arcade(o,r,P,R,a0,a1,n,span,pierH,cols){const hx=span/2+.675;for(let i=0;i<n;i++){const a=lrp(a0,a1,(i+.5)/n),x=Math.cos(a)*R,z=Math.sin(a)*R,ry=Math.atan2(-Math.cos(a),-Math.sin(a)),g=group(o,[x,0,z],ry,1);
  arch(g,r,P,span,pierH,1.2,r()<.3,[]);const tx=-Math.sin(a),tz=Math.cos(a);cols.push([x+tx*hx,z+tz*hx,1],[x-tx*hx,z-tz*hx,1])}}
const SETS={
 /* the gate of the user's fifth picture: a ruined arch over a paved way, statues on plinths either side, balustrades running off, braziers at the steps */
 arch(o,r,P,reg,out){const span=5.4,pierH=5.0,D=1.6,hx=span/2+1.35;paveWay(o,r,P,6.2,-15,15,.04);for(const s of[-1,1])paveWay(group(o,[s*5.35,0,0],0,1),r,P,4.4,-8,-3.2,.08);
  const fallen=[];arch(o,r,P,span,pierH,D,true,fallen);for(const f of fallen)emit(o,xf(block(r,.95,.62,D,3),[f[0],f[1],f[2]],f[3]*.7,1,(r()-.5)*.4,(r()-.5)*.6),P,r,{});
  for(const s of[-1,1]){const xa=s*(hx+.05),xb=s*(hx+6.6);wallRun(o,r,P,Math.min(xa,xb),Math.max(xa,xb),.25,s>0?5.3:4.7,s>0?1.7:2.5,1.2);
   statue(o,r,P,s*6.6,-1.9,s>0?-.35:.35,1.15,false);column(o,r,P,s*10.7,-2.8,s>0?3.4:4.3,true);
   balustrade(group(o,[s*3.75,0,0],Math.PI/2,1),r,P,3.7,14.4,0,undefined);
   lanternPost(o,r,P,s*2.75,8.6,out.fires);lanternPost(o,r,P,s*2.85,-13.2,out.fires);brazier(o,r,P,s*2.75,-6.4,1.1,out.fires)}
  steps(o,r,P,4.6,1.9,3,.16,.5);rubble(o,r,P,9,2.5,3,4);
  for(let i=0;i<14;i++){const s=i%2?1:-1,x=s*(hx+.3+r()*5.8);ivyHang(o,r,[x,lrp(1.8,4.9,r()),-.4],[0,0,-1],2+r()*3,reg)}
  for(let i=0;i<6;i++){const a=lrp(.35,2.8,r());ivyHang(o,r,[Math.cos(a)*(span/2+.55),pierH+.4+Math.sin(a)*(span/2+.55),-.86],[0,0,-1],1.4+r()*2.2,reg)}
  if(reg===7){litter(o,r,0,-8,3,70,.1);litter(o,r,0,7,2.8,45,.1);litter(o,r,-5.3,-5.6,2.2,30,.1);litter(o,r,5.3,-5.6,2.2,30,.1)}
  out.col.push([-3.4,0,1.3],[3.4,0,1.3],[-6.6,-1.9,1.6],[6.6,-1.9,1.6],[-10.7,-2.8,.6],[10.7,-2.8,.6]);for(let x=hx+.8;x<hx+6.6;x+=1.6)out.col.push([x,.25,.9],[-x,.25,.9]);
  out.pave.push([0,-13,3.4],[0,-8,4.2],[-5,-5.6,2.8],[5,-5.6,2.8],[0,-2,3.4],[0,4,3.4],[0,10,3.4],[0,14,3]);out.clear=15;out.free=8;out.flat=7},
 /* the first picture: a great tree in a ring of paving, broken columns about it, braziers */
 tree(o,r,P,reg,out){paveDisc(o,r,P,0,0,2.6,13,.05);ringWall(o,r,P,2.1,2.7,14,.42,()=>2,null,-.4);
  /* a kerb round the arena, open at the way in; two steps of seating behind on the far side */
  ringWall(o,r,P,13,13.7,40,.3,()=>1,(a,c)=>Math.sin(a)<-.4,-.2);ringWall(o,r,P,13.7,14.6,40,.62,()=>1,(a,c)=>Math.sin(a)<.05,-.2);ringWall(o,r,P,14.6,15.5,42,.94,()=>1,(a,c)=>Math.sin(a)<.2,-.2);
  if(!(reg===7&&window.W7OAK))greatTree(o,r,reg===7?true:reg===2?'gold':false,1.45);   /* the Elder Oak of the Mirkwold keeps its gold among the green, as it always had */
  const ac=[];arcade(o,r,P,17.3,.42,2.72,6,3.1,4.6,ac);
  for(let i=0;i<8;i++){const a=i/8*6.2832+.2;if(Math.sin(a)>.3)continue;column(o,r,P,Math.cos(a)*11.6,Math.sin(a)*11.6,4.2,i%3===1);out.col.push([Math.cos(a)*11.6,Math.sin(a)*11.6,.6])}
  for(const s of[-1,1]){statue(o,r,P,s*5.4,-12.4,s>0?-.25:.25,1.05,false);brazier(o,r,P,s*3.3,-9.4,1,out.fires);brazier(o,r,P,s*9,4.6,1,out.fires);out.col.push([s*5.4,-12.4,1.4])}
  rubble(o,r,P,10,0,0,12);if(reg===7)litter(o,r,0,-1,12.5,240,.1);
  out.col.push([0,0,1.6]);for(const c of ac)out.col.push(c);out.pave.push([0,0,13.4]);out.clear=18;out.free=10;out.flat=9},
 /* the gazebo of the third picture: a domed shrine of eight columns on its steps, a basin within */
 shrine(o_,r,P,reg,out,lm){const sunk=lm&&lm.id==='lm_sunkshrine',o=sunk?group(o_,[0,-.85,0],.6,1,.05,.07):o_;ringWall(o,r,P,3.5,4.4,18,.4,()=>3,null,-.85);paveDisc(o,r,P,0,0,0,3.5,0,.08,.66);
  const gapA=2.2;let ct=4.36;for(let i=0;i<8;i++){const a=i/8*6.2832,t_=column(o,r,P,Math.cos(a)*2.9,Math.sin(a)*2.9,4.4,Math.abs(((a-gapA+9.42)%6.2832)-3.14)<.4)}
  /* the columns stand on the floor: lift them by the floor height */
  ringWall(o,r,P,2.45,3.35,16,.45,a=>2,(a,c)=>Math.abs(((a-gapA+9.42)%6.2832)-3.14)<.38&&c>0,ct);dome(o,r,P,3.0,ct+.9,gapA);
  emit(o,xf(frustum(.7,.55,.5,10),[0,.99,0],0),P,r,{});emit(o,xf(frustum(.6,.72,.35,10),[0,1.41,0],0),P,r,{});emit(o,xf(frustum(.6,.6,.02,10),[0,1.58,0],0),P,r,{col:reg===6?col('#5a7a2a'):col('#4a7a9a')});
  out.col.push([0,0,1]);for(let i=0;i<8;i++){const a=i/8*6.2832;out.col.push([Math.cos(a)*2.9,Math.sin(a)*2.9,.5])}out.pave.push([0,0,4.6]);out.clear=7;out.free=5;out.flat=5},
 /* the Fallen King (and the Bog-king): a great statue; the king's upper half lies broken at the plinth's foot */
 statue(o,r,P,reg,out){const fall=reg===3;paveDisc(o,r,P,0,0,1.2,6.2,.08);
  statue(o,r,P,0,0,0,1.7,true,fall?'stand':false);
  if(fall){const g=group(o,[-.7,.78,-.4],-2.1,1.7,-1.5708,0);figure(g,r,P,true,'upper');rubble(o,r,P,6,2.4,2.2,2.4)}
  brazier(o,r,P,-3.6,2.8,1.1,out.fires);brazier(o,r,P,3.6,-2.8,1.1,out.fires);out.col.push([0,0,1.8]);if(fall)out.col.push([3.4,3,1.4]);out.pave.push([0,0,6.4]);out.clear=8;out.free=6;out.flat=6},
 /* standing stones: nine tall slabs in a ring, one pair carrying a lintel, an altar stone in the middle */
 stones(o,r,P,reg,out){const R=6.6,LS=[];for(let i=0;i<9;i++){const a=i/9*6.2832+.2,lt=i===2||i===3,h=lt?2.6:1.6+r()*.6,fallen=i===5;
   if(fallen){emit(o,xf(crag(r,.7,h,.42,22,2,1,.6),[Math.cos(a)*(R+1.2),.3,Math.sin(a)*(R+1.2)],-a,1,1.5,.1),P,r,{low:.8});continue}
   let F=xf(crag(r,.78,h,.46,24,2,1,.6),[Math.cos(a)*R,h*.5,Math.sin(a)*R],-a+1.5708,1,lt?0:(r()-.5)*.08,lt?0:(r()-.5)*.08);if(lt){LS.push(F);continue}emit(o,F,P,r,{low:1})}
  const top=F=>Math.max(...F.flatMap(f=>f.p.map(q=>q[1]))),LT=Math.min(top(LS[0]),top(LS[1]))-.05;for(const F of LS)emit(o,clip(F,[0,1,0],LT),P,r,{low:1});
  {const a=.2+2*6.2832/9,b=.2+3*6.2832/9,m=[(Math.cos(a)+Math.cos(b))/2*R,(Math.sin(a)+Math.sin(b))/2*R];emit(o,xf(block(r,5.2,.72,.95,3),[m[0],LT+.34,m[1]],-(a+b)/2+1.5708),P,r,{})}
  emit(o,xf(block(r,2.4,.7,1.3,4),[0,.2,0],.3),P,r,{low:.6});emit(o,xf(block(r,2.0,.2,1.0,3),[0,.62,0],.3),P,r,{});
  for(let i=0;i<14;i++){const a=i/14*6.2832;emit(o,xf(crag(r,.32,.18,.28,9,1),[Math.cos(a)*3.1,.08,Math.sin(a)*3.1],r()*3),P,r,{})}
  for(let i=0;i<9;i++){if(i===5)continue;const a=i/9*6.2832+.2;out.col.push([Math.cos(a)*R,Math.sin(a)*R,.7])}out.col.push([0,0,1.2]);out.clear=9;out.free=7;out.flat=7},
 /* a ruined tower: coursed ashlar round, broken high on one side and low on the other, a door, slits, rubble */
 tower(o,r,P,reg,out,lm){const lean=lm&&lm.id==='lm_leantower',dark=reg===8,hi=r()*6.28,door=hi+2.4,N=15,ch=.56,R1=3.3,R0=2.4;
  const tall=dark?30:reg===6?22:18,low=dark?14:7;
  const g=lean?group(o,[0,-.4,0],0,1,0,.11):o;
  ringWall(g,r,P,R0,R1,N,ch,a=>{const d=Math.cos(a-hi);return Math.max(2,Math.round(low+(tall-low)*(.5+.5*d)+1.1*Math.sin(a*2+hi*3)))},
   (a,c)=>{const dd=Math.abs(((a-door+9.42)%6.2832)-3.14);if(dd<.24&&c<5)return true;if((c===9||c===14)&&Math.abs(((a-hi-1.2+9.42)%6.2832)-3.14)<.12)return true;return false},-.6);ringWall(g,r,P,R0+.5,R1+.35,N+2,.5,()=>1,null,-.75);
  /* the door's head: a lintel block over the gap */
  if(dark)for(let i=0;i<5;i++){const a=hi+(i-2)*.25;emit(g,xf(frustum(.22,0,1.6,5),[Math.cos(a)*2.85,(tall-.6)*ch-1.1+.8,Math.sin(a)*2.85],0),P,r,{})}
  paveDisc(g,r,P,0,0,0,2.4,.15,.05);rubble(o,r,P,12,Math.cos(hi+3.14)*3.6,Math.sin(hi+3.14)*3.6,3.4);rubble(o,r,P,5,0,0,1.8);
  for(let i=0;i<10;i++){const a=i/10*6.2832;out.col.push([Math.cos(a)*2.85,Math.sin(a)*2.85,.6])}out.clear=6.5;out.free=5;out.flat=5},
 /* a well: a coursed ring with a coping, a timber frame with a little roof, a bucket on its rope, flags round it */
 well(o,r,P,reg,out){paveDisc(o,r,P,0,0,1.7,4.2,.08);ringWall(o,r,P,1.0,1.5,12,.4,()=>4,null,-.7);ringWall(o,r,P,.92,1.62,12,.16,()=>1,null,.9);
  emit(o,xf(frustum(1.0,1.0,.04,12),[0,.5,0],0),P,r,{col:col('#1e2a30')});
  for(const s of[-1,1]){emit(o,xf(block(r,.22,2.6,.22,0),[s*1.3,2.25,0],0),P,r,{col:WOOD});emit(o,xf(boxPoly(1.1,.04,.6),[s*.94,3.78,0],0,1,0,-s*.5),P,r,{col:WOODL})}
  emit(o,limb([-1.3,3.1,0],[1.3,3.1,0],.09,.09,6),P,r,{col:WOOD});emit(o,limb([0,3.05,0],[0,2.0,0],.02,.02,4),P,r,{col:col('#b8a070')});emit(o,xf(frustum(.2,.24,.32,8),[0,1.84,0],0),P,r,{col:WOOD});
  emit(o,xf(block(r,1.8,.5,.6,2),[2.6,.2,1.0],.4),P,r,{low:.5});out.col.push([0,0,1.6],[2.6,1,.6]);out.pave.push([0,0,4.3]);out.clear=5;out.free=4;out.flat=4},
 /* a cairn: stacked slabs on a broad foot, a ring of stones, a pole with a banner */
 cairn(o,r,P,reg,out){let y=.1;for(const[sx,sy]of[[1.5,.5],[1.2,.45],[.95,.42],[.72,.38],[.5,.34],[.32,.3]]){emit(o,xf(crag(r,sx,sy,sx*.86,16,2,1,.6),[(r()-.5)*.2,y+sy*.55,(r()-.5)*.2],r()*3),P,r,{low:.6});y+=sy*1.1}
  for(let i=0;i<11;i++){const a=i/11*6.2832;emit(o,xf(crag(r,.36,.22,.3,9,1),[Math.cos(a)*2.6,.1,Math.sin(a)*2.6],r()*3),P,r,{})}
  emit(o,limb([.2,y-.6,0],[.24,y+2.4,0],.06,.05,6),P,r,{col:WOOD});emit(o,xf(boxPoly(.5,.32,.02),[.76,y+1.9,0],0),P,r,{col:CLOTH[reg]||CLOTH[1]});
  out.col.push([0,0,1.7]);out.clear=4;out.free=4;out.flat=4}};

/* how much room each piece needs: the search wants this far from anything solid, and the ground level this far out */
const ROOM={arch:{free:8,flat:7},tree:{free:10,flat:9},shrine:{free:5,flat:4},statue:{free:6,flat:5},stones:{free:7,flat:6},tower:{free:5,flat:4},well:{free:4,flat:3},cairn:{free:3,flat:3}};
const CACHE={};
G.SETS2={room:k=>ROOM[k]||null,build(kind,reg,lm){const f=SETS[kind];if(!f)return null;const key=kind+':'+reg+':'+(lm&&lm.id||'');if(CACHE[key])return CACHE[key];
  const o=Out(),r=rngf(((lm&&lm.id||kind).split('').reduce((s,c)=>s*31+c.charCodeAt(0),7))>>>0),out={col:[],fires:[],pave:[],clear:6,free:5,flat:5};
  f(o,r,palOf(reg),reg,out,lm);out.clear+=6;out.geo=o.geo();out.tris=out.geo.attributes.position.count/3;return CACHE[key]=out},kinds:Object.keys(SETS)};
})(typeof window!=='undefined'?window:globalThis);
