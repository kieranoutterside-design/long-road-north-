/* land2.js: the land in the new look (world pass, round 1, 10 Dec 2026), after the user's nine world pictures: rocks cleaved in large flat
   faces, heaped and capped with moss; broadleaf trees with thick flared trunks, spreading limbs and heaped crowns of leaf clumps, green or
   in autumn gold. LAND2.geo(kind) returns a THREE.BufferGeometry (no index, flat faces, vertex colours in the working colour space),
   the same every time it is asked for. Kinds: rock, boulder, tallrock, spire (and their far copies with an F), oak, round, oakA, roundA
   (autumn), oakF, roundF, oakAF, roundAF. */
(function(G){'use strict';
const T=G.THREE;
const rngf=seed=>{let s=((seed+1)*2654435761)>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}};
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},
 lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],cl=(x,a,b)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const col=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],scl=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
/* the output: triangles with a colour each, wound to face along the normal given */
function Out(){const P=[],N=[],C=[];return{P,N,C,
 tri(a,b,c,n,cc){let ab=sub(b,a),ac=sub(c,a),fn=cross(ab,ac);const fl=len(fn);if(fl<1e-10)return;if(n&&dot(fn,n)<0){const t=b;b=c;c=t;fn=mul(fn,-1)}fn=mul(fn,1/fl);
  for(const p of[a,b,c]){P.push(p[0],p[1],p[2]);N.push(fn[0],fn[1],fn[2]);C.push(cc[0],cc[1],cc[2])}},
 poly(pts,n,cc){for(let i=1;i<pts.length-1;i++)this.tri(pts[0],pts[i],pts[i+1],n,cc)},
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeBoundingSphere();g.computeBoundingBox();return g}}}

/* ================= rocks ================= */
/* a convex stone: a box cut again and again by planes, so it has a few large flat faces and crisp edges, like cleaved rock */
function boxPoly(sx,sy,sz){const P=(x,y,z)=>[x*sx,y*sy,z*sz];return[
 {n:[1,0,0],p:[P(1,-1,-1),P(1,1,-1),P(1,1,1),P(1,-1,1)]},{n:[-1,0,0],p:[P(-1,-1,1),P(-1,1,1),P(-1,1,-1),P(-1,-1,-1)]},
 {n:[0,1,0],p:[P(-1,1,-1),P(-1,1,1),P(1,1,1),P(1,1,-1)]},{n:[0,-1,0],p:[P(-1,-1,1),P(-1,-1,-1),P(1,-1,-1),P(1,-1,1)]},
 {n:[0,0,1],p:[P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1)]},{n:[0,0,-1],p:[P(1,-1,-1),P(-1,-1,-1),P(-1,1,-1),P(1,1,-1)]}]}
function clip(F,n,d){const out=[],cut=[];
 for(const f of F){const q=[],m=f.p.length;for(let i=0;i<m;i++){const a=f.p[i],b=f.p[(i+1)%m],da=dot(a,n)-d,db=dot(b,n)-d;if(da<=0)q.push(a);if((da<0&&db>0)||(da>0&&db<0)){const p=lerp(a,b,da/(da-db));q.push(p);cut.push(p)}}
  if(q.length>=3)out.push({n:f.n,p:q})}
 if(cut.length>=3){const c=mul(cut.reduce((s,p)=>add(s,p),[0,0,0]),1/cut.length),u=nrm(Math.abs(n[1])<.9?cross(n,[0,1,0]):cross(n,[1,0,0])),w=cross(n,u);
  const pts=cut.map(p=>{const r=sub(p,c);return[Math.atan2(dot(r,w),dot(r,u)),p]}).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),uq=[];
  for(const p of pts)if(!uq.length||len(sub(p,uq[uq.length-1]))>1e-5)uq.push(p);if(uq.length>2&&len(sub(uq[0],uq[uq.length-1]))<1e-5)uq.pop();if(uq.length>=3)out.push({n:n.slice(),p:uq})}
 return out}
function cleave(r,sx,sy,sz,nc,dmin,dmax,up){let F=boxPoly(sx,sy,sz);
 /* a few deep cuts give the stone its character, then shallow ones take off the corners (never from below, so no face looks at the ground) */
 const cut=(lo,hi)=>{let n;do{n=[r()*2-1,(r()*2-1)*.85+(up||0),r()*2-1]}while(len(n)<.25||n[1]<-.3*len(n));n=nrm(n);let sup=-1e9;for(const f of F)for(const p of f.p)sup=Math.max(sup,dot(p,n));F=clip(F,n,sup*(lo+(hi-lo)*r()))};
 const deep=Math.max(2,Math.round(nc*.35));for(let i=0;i<deep;i++)cut(dmin,dmin+(dmax-dmin)*.45);for(let i=deep;i<nc+4;i++)cut(Math.max(dmin,dmax-.14),Math.min(.95,dmax+.05));
 return F}
/* stone colours: warm light grey, lighter where a face looks up, darker beneath; moss on the faces that look up */
const RP={lt:col('#cec7b8'),md:col('#9d978b'),dk:col('#6b6b66'),ms:col('#5f8a2c'),ms2:col('#86a83a')};
const RPG=col('#827f78');
function stone(o,r,F,at,ry,k,moss){const wv=r(),tint=wv<.4?[1.05,1,.93]:wv<.7?[.95,.98,1.03]:[1,1,1],bri=.88+.2*r(),tx=(r()-.5)*.24,tz=(r()-.5)*.24,c=Math.cos(ry),s=Math.sin(ry),cx=Math.cos(tx),sx=Math.sin(tx),cz=Math.cos(tz),sz=Math.sin(tz),
  Rt=p=>{let q=[p[0],p[1]*cx-p[2]*sx,p[1]*sx+p[2]*cx];q=[q[0]*cz-q[1]*sz,q[0]*sz+q[1]*cz,q[2]];return[q[0]*c+q[2]*s,q[1],-q[0]*s+q[2]*c]},X=p=>{const q=Rt(p);return[at[0]+q[0]*k[0],at[1]+q[1]*k[1],at[2]+q[2]*k[2]]};
 for(const f of F){const q=Rt(f.n),n=nrm([q[0]/k[0],q[1]/k[1],q[2]/k[2]]),t=sm(-.6,.92,n[1]);let cc=mix(G.LAND2GM?RPG:RP.dk,RP.lt,t);cc=mix(cc,RP.md,.45*(1-Math.abs(t-.5)*2));
  cc=scl(cc,(G.LAND2GM?.74+.42*r():.86+.22*r())*bri*(r()<.12?.8:1));cc=[cc[0]*tint[0],cc[1]*tint[1],cc[2]*tint[2]];if(n[0]*-.5+n[2]*.4>.3)cc=scl(cc,1.05);
  if(moss&&n[1]>.36&&r()<.92){const m=sm(.36,.7,n[1])*Math.min(1,moss*2)*(.7+.4*r());cc=mix(cc,mix(RP.ms,RP.ms2,r()),cl(m,0,.95))}
  o.poly(f.p.map(X),n,cc)}}
/* a hull of rock: the convex hull of points scattered over a lumpy ellipsoid, so it has many triangular facets of different sizes and an
   irregular outline (the faceted crags of the user's pictures); a few points are pulled toward a plane to leave larger flat faces */
function hull(V){const F=[],n=V.length;
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++){const a=V[i],nn=cross(sub(V[j],a),sub(V[k],a));if(len(nn)<1e-9)continue;let pos=0,neg=0;
  for(let m=0;m<n&&!(pos&&neg);m++){if(m===i||m===j||m===k)continue;const d=dot(sub(V[m],a),nn);if(d>1e-9)pos++;else if(d<-1e-9)neg++}
  if(!pos)F.push({n:nrm(nn),p:[V[i],V[j],V[k]]});else if(!neg)F.push({n:nrm(mul(nn,-1)),p:[V[i],V[k],V[j]]})}
 return F}
function crag(r,sx,sy,sz,np,flat,top,pe){const V=[],e=pe||.6,sp=x=>Math.sign(x)*Math.pow(Math.abs(x),e);
 for(let i=0;i<np;i++){let u=r()*2-1,a=r()*6.2832;if(top&&i<4)u=.55+r()*.4;const q=Math.sqrt(1-u*u),k=.84+.26*r();let p=[sp(Math.cos(a)*q)*sx*k,sp(u)*sy*k,sp(Math.sin(a)*q)*sz*k];
  if(p[1]<-sy*.55)p[1]=-sy*.55-r()*.04*sy;V.push(p)}
 for(const[x,z]of[[1,1],[-1,1],[1,-1],[-1,-1]])V.push([x*sx*(.5+.3*r()),-sy*.56,z*sz*(.5+.3*r())]);
 for(let f=0;f<flat;f++){let pn;do{pn=nrm([r()*2-1,r()*1.6-.3,r()*2-1])}while(pn[1]<-.2);let sup=-1e9;for(const p of V)sup=Math.max(sup,dot(p,pn));const cut=sup*(.74+.12*r());
  for(let i=0;i<V.length;i++){const d=dot(V[i],pn);if(d>cut)V[i]=sub(V[i],mul(pn,(d-cut)*.96))}}
 return hull(V)}
function rockKind(kind,far){const o=Out(),r=rngf({rock:11,boulder:23,tallrock:37,spire:53}[kind]+(far?100:0));
 /* every stone is set so its flat foot lies a little below the ground */
 if(kind==='rock'){stone(o,r,crag(r,.6,.42,.52,far?10:16,1),[0,.18,0],.3,[1,1,1],.35);if(!far){stone(o,r,crag(r,.3,.22,.28,10,1),[.5,.06,.3],1.2,[1,1,1],.3);stone(o,r,crag(r,.24,.18,.22,9,1),[-.42,.04,-.32],2.1,[1,1,1],.2)}}
 else if(kind==='boulder'){stone(o,r,crag(r,1.05,.82,.92,far?12:34,3),[0,.36,0],.35,[1,1,1],.55);stone(o,r,crag(r,.62,.5,.56,far?9:15,1),[.66,.2,.38],1.1,[1,1,1],.45);
  stone(o,r,crag(r,.56,.44,.5,far?9:15,1),[-.68,.16,-.3],2.2,[1,1,1],.45);if(!far){stone(o,r,crag(r,.3,.22,.28,10,1),[.3,.06,.9],2.6,[1,1,1],.3);stone(o,r,crag(r,.22,.16,.2,9,1),[-.52,.03,.66],.4,[1,1,1],.2)}}
 else if(kind==='tallrock'){/* a crag: a tall faceted mass with a broad, broken top, a lower shoulder beside it and fallen blocks at its foot */
  stone(o,r,crag(r,.66,1.3,.6,far?14:36,3,1,.5),[0,1.06,0],.3,[1,1,1],.5);stone(o,r,crag(r,.52,.82,.48,far?11:18,2,1,.5),[.64,.6,.2],1.4,[1,1,1],.45);
  stone(o,r,crag(r,.44,.5,.42,far?9:14,1,0,.55),[-.6,.36,-.2],2.6,[1,1,1],.4);if(!far){stone(o,r,crag(r,.34,.24,.3,10,1),[.24,.1,-.66],.7,[1,1,1],.5);stone(o,r,crag(r,.26,.2,.24,9,1),[-.36,.06,.6],1.9,[1,1,1],.4)}}
 else{/* the spires of the Blackreach: a sharp needle and a shorter one, broken blocks round them */
  stone(o,r,crag(r,.3,1.25,.28,far?10:16,1,1,.9),[0,1.1,0],.4,[1,1,1],.15);stone(o,r,crag(r,.24,.78,.22,far?8:13,1,1,.9),[.36,.66,.12],1.7,[1,1,1],.15);
  stone(o,r,crag(r,.4,.3,.36,far?8:12,1),[-.24,.14,-.26],.8,[1,1,1],.2)}
 return o.geo()}

/* ================= broadleaf trees ================= */
/* bark: dark at the root, warmer up the trunk; leaves by palette (dark beneath and inside, light on top and outside) */
const BARK={dk:col('#5a4434'),lt:col('#8e735c'),gr:col('#6e5a48')};
const PAL={gm:[[col('#33561c'),col('#5c8c2e'),col('#9cc24c')],[col('#2f5a22'),col('#52903a'),col('#8ac452')],[col('#3a5e1e'),col('#6a9634'),col('#accc56')]],green:[[col('#2c4418'),col('#4d742a'),col('#8cb046')],[col('#2a4a1e'),col('#467a30'),col('#7cb24c')],[col('#34501c'),col('#5c8230'),col('#9cba52')]],
 autumn:[[col('#8e4418'),col('#d87a22'),col('#fcb844')],[col('#8e5a18'),col('#e0a030'),col('#ffd660')],[col('#8c5018'),col('#d88a26'),col('#ffc04c')],[col('#7c3418'),col('#c45a22'),col('#f49440')],[col('#8a5e1c'),col('#d0a832'),col('#f8de6a')]]};
/* a tube along a path of points with radii, n sides, coloured by height; caps the far end */
function tube(o,r,pts,rad,n,ccf,cap){const rings=[];for(let i=0;i<pts.length;i++){const d=nrm(sub(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)])),u=nrm(Math.abs(d[1])<.95?cross(d,[0,1,0]):cross(d,[1,0,0])),w=cross(d,u),R=[];
  for(let j=0;j<n;j++){const a=j/n*6.2832+i*.35,rr=rad[i]*(1+(r()-.5)*.12);R.push(add(pts[i],add(mul(u,Math.cos(a)*rr),mul(w,Math.sin(a)*rr))))}rings.push(R)}
 for(let i=0;i<rings.length-1;i++){const A=rings[i],B=rings[i+1],c0=mul(add(pts[i],pts[i+1]),.5);for(let j=0;j<n;j++){const j2=(j+1)%n,mid=mul(add(add(A[j],A[j2]),add(B[j],B[j2])),.25),nn=nrm(sub(mid,c0)),cc=ccf(mid,j);o.tri(A[j],A[j2],B[j2],nn,cc);o.tri(A[j],B[j2],B[j],nn,cc)}}
 if(cap){const E=rings[rings.length-1],ce=pts[pts.length-1];for(let j=0;j<n;j++)o.tri(ce,E[j],E[(j+1)%n],nrm(sub(ce,pts[pts.length-2])),ccf(ce,0))}}
/* a clump of leaves: a rounded lump of large faces (an icosahedron, roughened), lighter on its upper faces */
const ICO=[];{const g0=new T.IcosahedronGeometry(1,0),g1=new T.IcosahedronGeometry(1,1);for(const g of[g0,g1]){const p=g.attributes.position.array,f=[];for(let i=0;i<p.length;i+=9)f.push([[p[i],p[i+1],p[i+2]],[p[i+3],p[i+4],p[i+5]],[p[i+6],p[i+7],p[i+8]]]);ICO.push(f)}}
function clump(o,r,c,rad,pal,det,sq,inner,ctr){const jit=new Map(),J=v=>{const k=Math.round(v[0]*1e3)+','+Math.round(v[1]*1e3)+','+Math.round(v[2]*1e3);if(!jit.has(k))jit.set(k,1+(r()-.5)*.36);return jit.get(k)};
 const ry=r()*6.2832,cy=Math.cos(ry),sy=Math.sin(ry);
 for(const f of ICO[det]){const P=f.map(v0=>{const v=[v0[0]*cy-v0[2]*sy,v0[1],v0[0]*sy+v0[2]*cy],k=J(v0);return add(c,[v[0]*rad*k,v[1]*rad*k*sq,v[2]*rad*k])}),m=mul(add(add(P[0],P[1]),P[2]),1/3),n=nrm(cross(sub(P[1],P[0]),sub(P[2],P[0]))),
   up=sm(-.6,.85,n[1]),out=sm(-.2,.9,dot(nrm(sub(m,ctr)),n)),t=cl(up*.62+out*.38-inner*.25,0,1);let cc=t<.5?mix(pal[0],pal[1],t*2):mix(pal[1],pal[2],(t-.5)*2);
  cc=scl(cc,.86+.26*r());o.tri(P[0],P[1],P[2],n,cc)}}
/* a broadleaf tree in about 550 triangles near (100 far): a flared trunk with a few roots, four straight limbs, and a crown of heaped lumps */
function treeKind(kind){const gm=!!G.LAND2GM,autumn=/A/.test(kind),lite=/L$/.test(kind),far=/[FL]$/.test(kind),round=/^round/.test(kind),o=Out(),r=rngf({oak:5,round:9,oakA:15,roundA:19}[kind.replace(/[FL]$/,'')]+(far?1:0)),pals=autumn?PAL.autumn:gm?PAL.gm:PAL.green;
 const bark=(p,j)=>{const t=sm(0,.6,p[1]);let c=mix(BARK.dk,BARK.lt,t);if(j%2)c=mix(c,BARK.gr,.35);return scl(c,.9+.18*r())};
 const H=round?.5:.46,lean=[(r()-.5)*.05,0,(r()-.5)*.05],TP=[],TR=[],NS=far?1:4;
 for(let i=0;i<=NS;i++){const t=i/NS,y=t*H;TP.push([lean[0]*t*t,y,lean[2]*t*t]);TR.push((round?.066:.084)*(1-.34*t)+(i===0?(round?.05:.075):i===1&&!far?(round?.012:.018):0))}
 tube(o,r,TP,TR,lite?4:far?5:6,bark);
 if(!far)for(let k=0;k<4;k++){const a=k/4*6.2832+r()*.7,d=[Math.cos(a),0,Math.sin(a)],L=round?.13:.17;tube(o,r,[[d[0]*.05,.07,d[2]*.05],[d[0]*L,-.01,d[2]*L]],[.045,.012],3,bark)}
 const top=TP[TP.length-1],NL=far?0:round?3:4,ends=[];
 for(let k=0;k<(round?3:4);k++){const a=k/(round?3:4)*6.2832+r()*.9,pit=(gm?(round?.4:.52):(round?.5:.75))+r()*.3,L=(round?.26:.34)+r()*.08,d=[Math.cos(a)*Math.sin(pit),Math.cos(pit),Math.sin(a)*Math.sin(pit)],
   p2=add(add(top,mul(d,L)),[0,L*.22,0]),p0=add(top,[0,-.04,0]);ends.push([p2,a]);if(k<NL)tube(o,r,[p0,p2],[far?.03:.05,.018],far?3:4,bark)}
 const ctr=add(top,[0,gm?(round?.42:.4):(round?.36:.3),0]),cr=round?.42:.5;
 const put=(c,rad,det)=>{const pal=pals[Math.floor(r()*pals.length)],inner=1-cl(len(sub(c,ctr))/cr,0,1);clump(o,r,c,rad,pal,det,gm?.9:.74,inner,ctr)};/* the Greenmarch sample (16 Dec): a round, full crown: one great faceted ball, a second on top, a lump on each limb and a few about the middle */
 if(gm){const big=cr*(round?.9:.82);
  if(lite){put(add(ctr,[0,.04,0]),big,0);put(add(ctr,[cr*.4,.3*cr,cr*.14]),cr*.56,0);put(add(ctr,[-cr*.4,.36*cr,-cr*.12]),cr*.56,0);return o.geo()}
  if(far){put(add(ctr,[0,.02,0]),big,0);put(add(ctr,[cr*.42,.2*cr,cr*.14]),cr*.56,0);put(add(ctr,[-cr*.4,.3*cr,-cr*.12]),cr*.56,0);put(add(ctr,[0,cr*.62,0]),cr*.6,0);return o.geo()}
  put(ctr,big,1);put(add(ctr,[cr*.1,cr*.6,-cr*.06]),cr*.6,1);
  for(const[e,a]of ends)put(add(e,[0,.07,0]),cr*(.46+.1*r()),0);
  for(let q=0;q<4;q++){const a=q/4*6.2832+r()*.9,el=r()*.5-.05,c=add(ctr,[Math.cos(a)*Math.cos(el)*cr*.66,Math.sin(el)*cr*.6,Math.sin(a)*Math.cos(el)*cr*.66]);put(c,cr*(.34+.1*r()),0)}
  return o.geo()}
 if(lite){put(add(ctr,[0,.02,0]),cr*.9,0);put(add(ctr,[cr*.46,.02,cr*.16]),cr*.58,0);put(add(ctr,[-cr*.44,.08,-cr*.14]),cr*.58,0);return o.geo()}
 if(far){put(add(ctr,[0,-.02,0]),cr*.84,0);put(add(ctr,[cr*.44,.04,cr*.14]),cr*.56,0);put(add(ctr,[-cr*.42,.08,-cr*.12]),cr*.56,0);put(add(ctr,[0,cr*.44,0]),cr*.52,0);return o.geo()}
 put(ctr,cr*.66,1);put(add(ctr,[0,cr*.42,0]),cr*.48,0);put(add(ctr,[cr*.25,cr*.3,-cr*.2]),cr*.4,0);put(add(ctr,[-cr*.25,cr*.28,cr*.2]),cr*.4,0);
 for(const[e,a]of ends){put(add(e,[0,.05,0]),cr*.46,0);const b=a+(r()-.5)*1.2,dd=cr*(.55+.25*r());put(add(e,[Math.cos(b)*dd*.5,(r()-.35)*cr*.3,Math.sin(b)*dd*.5]),cr*(.34+.1*r()),0)}
 for(let q=0;q<(round?5:6);q++){const a=q/(round?5:6)*6.2832+r()*.8,el=r()*.9-.25,c=add(ctr,[Math.cos(a)*Math.cos(el)*cr*.82,Math.sin(el)*cr*.55,Math.sin(a)*Math.cos(el)*cr*.82]);put(c,cr*(.28+.1*r()),0)}
 return o.geo()}

/* a willow in about 430 triangles near (about 90 far): a thick leaning trunk with a flared foot, limbs arching out, a low heaped dome, and
   long strands of leaf hanging all round it, light outside and deeper green within */
const WPAL=[[col('#33561f'),col('#5e9234'),col('#9cc456')],[col('#3a5c22'),col('#6a9c3a'),col('#acd060')],[col('#2e4e1c'),col('#55882e'),col('#8eba4c')]];
function willowKind(kind){const lite=/L$/.test(kind),far=/[FL]$/.test(kind),mid=/M$/.test(kind),o=Out(),r=rngf(71+(far?1:0));
 const bark=(p,j)=>{const t=sm(0,.6,p[1]);let c=mix(BARK.dk,BARK.lt,t*.8);if(j%2)c=mix(c,BARK.gr,.35);return scl(c,.88+.18*r())};
 const lean=[.06,0,.02],TP=[],TR=[],NS=far?1:4;
 for(let i=0;i<=NS;i++){const t=i/NS;TP.push([lean[0]*t,t*.56,lean[2]*t]);TR.push(.085*(1-.3*t)+(i===0?.07:i===1&&!far?.02:0))}
 tube(o,r,TP,TR,lite?4:far?5:6,bark);
 const top=TP[TP.length-1],ctr=add(top,[0,.24,0]);
 if(!far){for(let k=0;k<3;k++){const a=k/3*6.2832+.4,p2=add(top,[Math.cos(a)*.3,.2,Math.sin(a)*.3]);tube(o,r,[add(top,[0,-.04,0]),p2],[.045,.02],4,bark)}
  for(let k=0;k<4;k++){const a=k/4*6.2832+r()*.8,d=[Math.cos(a),0,Math.sin(a)];tube(o,r,[[d[0]*.05,.07,d[2]*.05],[d[0]*.16,-.01,d[2]*.16]],[.045,.012],3,bark)}}
 const pal=()=>WPAL[Math.floor(r()*WPAL.length)];
 clump(o,r,ctr,.5,pal(),far?0:1,.46,0,ctr);
 if(!far)for(let q=0;q<(mid?3:5);q++){const a=q/(mid?3:5)*6.2832+r()*.6;clump(o,r,add(ctr,[Math.cos(a)*.3,-.03+r()*.05,Math.sin(a)*.3]),.2+.06*r(),pal(),0,.6,0,ctr)}
 /* the strands: narrow four-sided spindles hanging from the dome's rim, longer on the outside */
 const NSd=lite?6:far?10:mid?20:28;
 for(let i=0;i<NSd;i++){const a=i/NSd*6.2832+(r()-.5)*.25,inn=i%3===1,rr=(inn?.3:.42)+.07*r(),L=(inn?.42:.52)+.2*r(),x=Math.cos(a)*rr,z=Math.sin(a)*rr,y0=ctr[1]-.04,y1=Math.max(.12,y0-L),w=(inn?.06:.075)+.02*r(),pl=pal();
  const T0=[x,y0,z],B=[x*1.08,y1,z*1.08],M=[x*1.04,y0-(y0-y1)*.32,z*1.04],u=[-Math.sin(a),0,Math.cos(a)],v=[Math.cos(a),0,Math.sin(a)];
  const ring=[add(M,mul(u,w)),add(M,mul(v,w*.7)),add(M,mul(u,-w)),add(M,mul(v,-w*.7))];
  for(let j=0;j<4;j++){const A=ring[j],C2=ring[(j+1)%4],mid=mul(add(A,C2),.5),nu=nrm(sub(mid,M)),out=dot(nu,v);
   const cU=mix(pl[1],pl[2],cl(.5+out*.5,0,1)),cD=mix(pl[0],pl[1],cl(.5+out*.5,0,1));o.tri(T0,A,C2,nrm(add(nu,[0,.3,0])),scl(cU,.9+.2*r()));if(!lite||j%2===0)o.tri(A,B,C2,nrm(add(nu,[0,-.2,0])),scl(cD,.9+.2*r()))}}
 return o.geo()}

/* a weeping willow, second try (round 2): a dark dome on a leaning trunk, and a curtain of many thin fronds hanging from its rim nearly to the
   ground, each a narrow three-sided strand that curves out a little and lightens toward its tip (desktop near about 700 triangles; phones
   and far copies carry fewer fronds) */
const W2PAL=[[col('#1e3614'),col('#3a5e22'),col('#5e8432')],[col('#22381a'),col('#426626'),col('#668c36')],[col('#1a3012'),col('#34561e'),col('#56782c')]];
function willow2Kind(kind){const far=/[FL]$/.test(kind),lite=/L$/.test(kind),mid=/M$/.test(kind),o=Out(),r=rngf(91+(far?1:0));
 const bark=(p,j)=>{const t=sm(0,.6,p[1]);let c=mix(BARK.dk,BARK.lt,t*.7);if(j%2)c=mix(c,BARK.gr,.4);return scl(c,.85+.18*r())};
 const TP=[],TR=[],NS=far?1:4;for(let i=0;i<=NS;i++){const t=i/NS;TP.push([.07*t*t,t*.5,.02*t]);TR.push(.09*(1-.32*t)+(i===0?.07:i===1&&!far?.02:0))}
 tube(o,r,TP,TR,far?4:6,bark);const top=TP[TP.length-1],ctr=add(top,[0,.26,0]);
 if(!far)for(let k=0;k<3;k++){const a=k/3*6.2832+.5,p2=add(top,[Math.cos(a)*.3,.18,Math.sin(a)*.3]);tube(o,r,[add(top,[0,-.05,0]),p2],[.045,.02],4,bark)}
 const pal=()=>W2PAL[Math.floor(r()*W2PAL.length)];clump(o,r,ctr,.46,pal(),far?0:1,.44,0,ctr);
 if(!far)for(let q=0;q<4;q++){const a=q/4*6.2832+r()*.6;clump(o,r,add(ctr,[Math.cos(a)*.3,-.04,Math.sin(a)*.3]),.17+.05*r(),pal(),0,.55,0,ctr)}
 const N=lite?8:far?14:mid?32:48;
 for(let i=0;i<N;i++){const a=i/N*6.2832+(r()-.5)*.35,inn=i%3===2,rr=(inn?.26:.38)+.09*r(),L=(inn?.36:.44)+.16*r(),x=Math.cos(a)*rr,z=Math.sin(a)*rr,y0=ctr[1]-.06-.04*r(),y1=Math.max(.14,y0-L),w=(inn?.015:.019)+.007*r(),pl=pal();
  const v=[Math.cos(a),0,Math.sin(a)],u=[-Math.sin(a),0,Math.cos(a)],P0=[x,y0,z],P1=add([x,(y0+y1)/2,z],mul(v,.05+.03*r())),P2=add([x,y1,z],mul(v,.07+.04*r()));
  const seg=lite||far?[[P0,P2,w,.006]]:[[P0,P1,w,w*.6],[P1,P2,w*.6,.006]];
  for(const[A,B,wa,wb]of seg){const ra=[],rb=[];for(let k=0;k<3;k++){const t=k/3*6.2832+a,e=add(mul(u,Math.cos(t)),mul(v,Math.sin(t)*.6));ra.push(add(A,mul(e,wa)));rb.push(add(B,mul(e,wb)))}
   const ta=cl((ctr[1]-A[1])/.6,0,1),tb=cl((ctr[1]-B[1])/.6,0,1);
   for(let k=0;k<3;k++){const k2=(k+1)%3,mid_=mul(add(add(ra[k],ra[k2]),add(rb[k],rb[k2])),.25),nn=nrm(sub(mid_,mul(add(A,B),.5))),out=cl(.5+.5*dot(nn,v),0,1),
     cA=scl(mix(mix(pl[0],pl[1],out),pl[2],ta*.6),.9+.2*r()),cB=scl(mix(mix(pl[0],pl[1],out),pl[2],tb*.55),.9+.2*r());
    o.tri(ra[k],ra[k2],rb[k2],nn,cA);o.tri(ra[k],rb[k2],rb[k],nn,cB)}}}
 return o.geo()}

/* a pine of the new look (round 2): six tiers, each a skirt of nine long and nine short points with the long ones drooping, lit on top and
   dark beneath, deep blue-green; the far copy keeps four tiers of nine points */
const PTN=[[.13,.42,.31],[.3,.4,.27],[.47,.37,.23],[.63,.34,.19],[.78,.31,.145],[.92,.36,.1]],PCN=['#1f4a26','#255629','#2c632e','#347034','#3d7c39','#4a8b40'].map(col);
function pine2Kind(kind){const far=/[FL]$/.test(kind),o=Out(),r=rngf(131+(far?1:0)),tr=col('#5e4230');
 {const pts=[[0,0,0],[0,.3,0]];tube(o,r,pts,[.05,.03],far?4:5,()=>scl(tr,.9+.2*r()))}
 const tiers=far?[0,1,2,4]:[0,1,2,3,4,5],NP=9;
 for(const ti of tiers){const[y,h,R]=PTN[ti],cc=PCN[Math.min(5,ti+(far&&ti===4?1:0))],rot=ti*.9+r()*.3,apex=[0,y+h*(ti===5?1.15:1),0],ring=[],inner=[],K=far?NP:NP*2;
  for(let k=0;k<K;k++){const a=k/K*6.2832+rot,long=far||k%2===0,rr=R*(long?1:.76)*(.94+.12*r()),dy=long?-.045*R/ .3:-.0;ring.push([Math.cos(a)*rr,y+.05*h+dy,Math.sin(a)*rr])}
  for(let k=0;k<6;k++){const a=k/6*6.2832+rot;inner.push([Math.cos(a)*R*.16,y+.22*h,Math.sin(a)*R*.16])}
  const top=n=>scl(mix(cc,scl(cc,1.35),sm(.2,.9,n[1])),.92+.14*r()),bot=()=>scl(cc,.55+.1*r());
  for(let k=0;k<K;k++){const A=ring[k],B=ring[(k+1)%K],n=nrm(cross(sub(B,apex),sub(A,apex)));o.tri(apex,A,B,n[1]<0?mul(n,-1):n,top(n[1]<0?mul(n,-1):n))}
  if(!far){for(let k=0;k<K;k++){const A=ring[k],B=ring[(k+1)%K],I=inner[Math.floor(k/K*6)%6],cen=[0,y+.22*h,0],nd=nrm(sub(mul(add(A,B),.5),[0,y+.6*h,0]));o.tri(A,B,I,[nd[0],-.8,nd[2]],bot())}
   for(let k=0;k<6;k++)o.tri(inner[k],inner[(k+1)%6],[0,y+.2*h,0],[0,-1,0],bot())}}
 return o.geo()}

/* a pine of the Greenmarch sample (16 Dec): six plain tiers, each a seven-sided cone with a ragged rim, every face its own tone, lighter up the tree
   (the tiers stand at the same heights as before, so the snow bands of the north still fall on them) */
const P3C=['#2c6a30','#34773a','#3d8540','#479246','#52a04c','#60ae52'].map(col);
function pine3Kind(kind){const far=/[FL]$/.test(kind),o=Out(),r=rngf(151+(far?1:0)),tr=col('#6a4a32');
 tube(o,r,[[0,0,0],[0,.32,0]],[.055,.035],far?4:6,()=>scl(tr,.88+.22*r()));
 const tiers=far?[0,2,4]:[0,1,2,3,4,5],K=far?5:7;
 for(const ti of tiers){let[y,h,R]=PTN[ti];if(far){h*=1.75;R*=1.05}
  const cc=P3C[ti],rot=ti*1.1+r()*.4,apex=[(r()-.5)*.02,y+h*(ti===5?1.2:1.02),(r()-.5)*.02],ring=[];
  for(let k=0;k<K;k++){const a=k/K*6.2832+rot,rr=R*1.06*(.9+.2*r());ring.push([Math.cos(a)*rr,y+.02*h-(k%2?.1*R:0)-r()*.012,Math.sin(a)*rr])}
  for(let k=0;k<K;k++){const A=ring[k],B=ring[(k+1)%K];let n=nrm(cross(sub(B,apex),sub(A,apex)));if(n[1]<0)n=mul(n,-1);o.tri(apex,A,B,n,scl(cc,(.84+.3*r())*(k%3===0?1.1:1)))}
  const cen=[0,y+.2*h,0];for(let k=0;k<K;k++)o.tri(ring[k],ring[(k+1)%K],cen,[0,-1,0],scl(cc,.5+.1*r()))}
 return o.geo()}
const CACHE={};
G.LAND2={geo(kind){if(CACHE[kind])return CACHE[kind];const far=/[FLM]$/.test(kind),base=far?kind.slice(0,-1):kind;
  return CACHE[kind]=/^(rock|boulder|tallrock|spire)$/.test(base)?rockKind(base,far):base==='willow'?willowKind(kind):base==='willow2'?willow2Kind(kind):base==='pine2'?pine2Kind(kind):base==='pine3'?pine3Kind(kind):treeKind(kind)},
 kinds:['rock','boulder','tallrock','spire','oak','round','oakA','roundA','willow']};
/* the shared kit, for the landmark set pieces (sets2.js, world pass round 2) */
G.LAND2.kit={T,Out,clip,boxPoly,hull,crag,stone,clump,tube,rngf,add,sub,mul,dot,cross,len,nrm,lerp,cl,sm,col,mix,scl,BARK,PAL,ICO,RP};
})(typeof window!=='undefined'?window:globalThis);
