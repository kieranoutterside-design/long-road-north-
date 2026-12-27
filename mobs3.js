/* mobs3.js: the foes in the new look (foes pass, 10 Dec 2026), after the user's enemy sheets (tools/ref/mobs): faceted low-poly bodies sculpted
   ring by ring (torso, limbs, heads), dressed in layered gear (hoods, mantles, cloaks, jerkins, tattered skirts, belts and straps, bracers,
   boots with cuffs, pauldrons, helms), with weapons of their own, painted facet by facet. Each is one skinned mesh on the game's bones (the
   same eighteen as the people, plus a cloak bone and a jaw), so the game's own gait drives the legs; the foes' own moves (stance, wind-up,
   blow, recovery) are laid over it here. Material codes are the character material's: 0 cloth, 11 skin, 12 leather, 13 metal, 14 hair,
   15 eyes, 16 glow, 18 fur. The model faces +z; its +x hand (handR) holds the weapon, as the game's people do. */
(function(G){'use strict';
const T=G.THREE;if(!T)return;
const PI=Math.PI,TAU=PI*2;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
 dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 len=a=>Math.hypot(a[0],a[1],a[2]),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],
 cl=(x,a,b)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)},lr=(a,b,t)=>a+(b-a)*t;
function rng(s){let x=Math.floor(Math.abs(s)*9301+49297)%2147483647;if(x<=0)x+=2147483646;return()=>(x=x*16807%2147483647)/2147483647}
const col=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},shade=(c,k)=>[c[0]*k,c[1]*k,c[2]*k],mixc=(a,b,t)=>lerp(a,b,t);
/* rotate by Euler angles in the order Y, X, Z (as the world's M()) */
function rot(rx,ry,rz){const cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz);
 return p=>{let x=p[0]*cz-p[1]*sz,y=p[0]*sz+p[1]*cz,z=p[2];let y2=y*cx-z*sx,z2=y*sx+z*cx;return[x*cy+z2*sy,y2,-x*sy+z2*cy]}}
const xf=(at,rx,ry,rz,s)=>{const R=rot(rx||0,ry||0,rz||0),S=s===undefined?[1,1,1]:typeof s==='number'?[s,s,s]:s;return p=>add(at,R([p[0]*S[0],p[1]*S[1],p[2]*S[2]]))};
/* material codes of the character material */
const CLOTH=0,SKIN=11,LEATH=12,HAIR=14,EYE=15,GLOW=16,FUR=18,MET=p=>13+(cl(p,0,1)-.5)*.9;
/* bones: the game's eighteen, a cloak bone (from the hips) and a jaw */
const BN=['root','hips','spine','chest','neck','head','armL','foreL','handL','armR','foreR','handR','legL','shinL','footL','legR','shinR','footR','cape','jaw'];
const BP={hips:'root',spine:'hips',chest:'spine',neck:'chest',head:'neck',armL:'chest',foreL:'armL',handL:'foreL',armR:'chest',foreR:'armR',handR:'foreR',legL:'hips',shinL:'legL',footL:'shinL',legR:'hips',shinR:'legR',footR:'shinR',cape:'hips',jaw:'head'};
const BI={};BN.forEach((n,i)=>BI[n]=i);
let CBI=BI;const bi_=n=>{const v=CBI[n];if(v===undefined)throw Error('no bone '+n);return v};
const K=(a,b,w)=>b===undefined||w<=0?[bi_(a)]:w>=1?[bi_(b)]:[bi_(a),bi_(b),w];

/* ---------------- the builder: triangles, each vertex with a colour, a material code and two bones ---------------- */
function Mk(seed){const P=[],Cc=[],Mt=[],SI=[],SW=[],OR=[],r=rng(seed||7);
 const o={r,hint:null,
  tri(a,b,c,cc,mt,ka,kb,kc){kb=kb||ka;kc=kc||ka;const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(nx*nx+ny*ny+nz*nz<1e-16)return;const cen=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3];
   /* turn the face outward when its shape knows where its inside is */let ori=0;if(o.hint){const h=typeof o.hint==='function'?o.hint(cen):o.hint;if(h){ori=1;if(nx*(cen[0]-h[0])+ny*(cen[1]-h[1])+nz*(cen[2]-h[2])<0){const t_=b;b=c;c=t_;const tk=kb;kb=kc;kc=tk;nx*=-1;ny*=-1;nz*=-1}}}
   if(o.tint)cc=o.tint(cc,nrm([nx,ny,nz]),cen);
   P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);OR.push(ori);Cc.push(cc[0],cc[1],cc[2],cc[0],cc[1],cc[2],cc[0],cc[1],cc[2]);Mt.push(mt,mt,mt);
   {const a_=ka[0],la=ka.length>1,wa=la?ka[2]:0,b_=kb[0],lb=kb.length>1,wb=lb?kb[2]:0,c_=kc[0],lc=kc.length>1,wc=lc?kc[2]:0;SI.push(a_,la?ka[1]:a_,0,0,b_,lb?kb[1]:b_,0,0,c_,lc?kc[1]:c_,0,0);SW.push(1-wa,wa,0,0,1-wb,wb,0,0,1-wc,wc,0,0)}},
  /* a quad as two triangles, each its own shade: the painted facets of the sheets */
  quad(a,b,c,d,cc,mt,ka,kb,kc,kd,j){kb=kb||ka;kc=kc||kb;kd=kd||ka;o.tri(a,b,c,o.jit(cc,j),mt,ka,kb,kc);o.tri(a,c,d,o.jit(cc,j),mt,ka,kc,kd)},
  poly(pts,cc,mt,k,j){const ph=o.hint;if(!ph)o.hint=c_=>sub(c_,[0,.1,0]);for(let i=1;i<pts.length-1;i++)o.tri(pts[0],pts[i],pts[i+1],o.jit(cc,j),mt,k,k,k);o.hint=ph},
  /* shade it as the sheets do: crevices and the undersides of things darker (a light baked in from what is near each face, its own sides
     open or hemmed in), the glowing parts left as they are */
  /* v11.26: the same sums in the same order, over a grid of whole numbers in plain arrays (it used to look each cell up by a text key) */
  bake(R_){const nT=P.length/9;if(!nT)return;const rr=R_||.09,inv=1/rr,C=new Float32Array(nT*3),N=new Float32Array(nT*3),Ar=new Float32Array(nT),AO=new Float32Array(nT).fill(1),G3=new Int32Array(nT*3);let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;
   for(let i=0;i<nT;i++){const q=i*9,ax=P[q],ay=P[q+1],az=P[q+2],ux=P[q+3]-ax,uy=P[q+4]-ay,uz=P[q+5]-az,vx=P[q+6]-ax,vy=P[q+7]-ay,vz=P[q+8]-az,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,nl=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;
    C[i*3]=ax+(ux+vx)/3;C[i*3+1]=ay+(uy+vy)/3;C[i*3+2]=az+(uz+vz)/3;N[i*3]=nx/nl;N[i*3+1]=ny/nl;N[i*3+2]=nz/nl;Ar[i]=nl/2;
    const gx=Math.floor(C[i*3]*inv),gy=Math.floor(C[i*3+1]*inv),gz=Math.floor(C[i*3+2]*inv);G3[i*3]=gx;G3[i*3+1]=gy;G3[i*3+2]=gz;if(gx<x0)x0=gx;if(gx>x1)x1=gx;if(gy<y0)y0=gy;if(gy>y1)y1=gy;if(gz<z0)z0=gz;if(gz>z1)z1=gz}
   const sa=Float32Array.from(Ar).sort(),am=sa[sa.length>>1]||1e-4,WA=new Float64Array(nT);for(let i=0;i<nT;i++)WA[i]=Math.min(3,Ar[i]/am);
   const nx_=x1-x0+3,ny_=y1-y0+3,nz_=z1-z0+3,nc=nx_*ny_*nz_,CS=new Int32Array(nc+1),CI=new Int32Array(nT),CE=new Int32Array(nT);
   for(let i=0;i<nT;i++){const c=(G3[i*3]-x0+1)*ny_*nz_+(G3[i*3+1]-y0+1)*nz_+(G3[i*3+2]-z0+1);CE[i]=c;CS[c+1]++}for(let c=0;c<nc;c++)CS[c+1]+=CS[c];{const at_=CS.slice(0,nc);for(let i=0;i<nT;i++)CI[at_[CE[i]]++]=i}
   const QX=new Float32Array(nT),QY=new Float32Array(nT),QZ=new Float32Array(nT),QW=new Float64Array(nT),r2=rr*rr*1.000001;for(let p=0;p<nT;p++){const j=CI[p];QX[p]=C[j*3];QY[p]=C[j*3+1];QZ[p]=C[j*3+2];QW[p]=WA[j]}
   for(let i=0;i<nT;i++){if(Mt[i*3]===16)continue;const cx=C[i*3],cy=C[i*3+1],cz=C[i*3+2],nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2],c0=CE[i];let f=0,b=0;
    for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const c1=c0+dx*ny_*nz_+dy*nz_;for(let p=CS[c1-1],pe=CS[c1+2];p<pe;p++){const ex=QX[p]-cx,ey=QY[p]-cy,ez=QZ[p]-cz,d2=ex*ex+ey*ey+ez*ez;if(d2>r2)continue;const dl=Math.sqrt(d2);if(dl<1e-4||dl>rr)continue;/* itself too: it is no way off */
     const cs=(ex*nx+ey*ny+ez*nz)/dl,w=(1-dl/rr)*QW[p];if(cs>.12)f+=cs*w;else if(cs<-.12)b-=cs*w}}
    const oc=OR[i]?f:Math.min(f,b);AO[i]=1-Math.min(.5,oc*.05)-(ny<-.4?.06*(-ny-.4)/.6:0)}
   /* smoothed across neighbouring faces that bend gently into one another, so the shade runs across a surface as a painted gradient */
   const nv=nT*3;let cap=1;while(cap<nv*1.6)cap<<=1;const HT=new Int32Array(cap).fill(-1),K3=new Int32Array(nv*3),bid=new Int32Array(nv);let nb=0;const KX=new Int32Array(nv),KY=new Int32Array(nv),KZ=new Int32Array(nv);
   for(let v=0;v<nv;v++){const x=Math.round(P[v*3]*500),y=Math.round(P[v*3+1]*500),z=Math.round(P[v*3+2]*500);let h=(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))&(cap-1),c;
    for(;;){c=HT[h];if(c<0){c=nb++;HT[h]=c;KX[c]=x;KY[c]=y;KZ[c]=z;break}if(KX[c]===x&&KY[c]===y&&KZ[c]===z)break;h=(h+1)&(cap-1)}bid[v]=c}
   const BS=new Int32Array(nb+1),BF=new Int32Array(nv);for(let v=0;v<nv;v++)BS[bid[v]+1]++;for(let c=0;c<nb;c++)BS[c+1]+=BS[c];{const at_=BS.slice(0,nb);for(let v=0;v<nv;v++)BF[at_[bid[v]]++]=(v/3)|0}
   for(let i=0;i<nT;i++){if(Mt[i*3]===16)continue;const ax=N[i*3],ay=N[i*3+1],az=N[i*3+2];for(let k=0;k<3;k++){const c=bid[i*3+k];let sw=0,sa=0;for(let p=BS[c],pe=BS[c+1];p<pe;p++){const j=BF[p];if(j!==i&&ax*N[j*3]+ay*N[j*3+1]+az*N[j*3+2]<.35)continue;sw+=1;sa+=AO[j]}const ao=sa/sw,q=(i*3+k)*3;Cc[q]*=ao;Cc[q+1]*=ao;Cc[q+2]*=ao}}},
  jit(c,a){const k=1+(r()*2-1)*(a===undefined?.07:a)*1.35;return[c[0]*k,c[1]*k,c[2]*k]},
  count:()=>P.length/9,
  geo(){const g=new T.BufferGeometry(),n=P.length/3;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(Cc,3));
   g.setAttribute('mt',new T.Float32BufferAttribute(Mt,1));g.setAttribute('v2f',new T.Float32BufferAttribute(new Float32Array(n),1));g.setAttribute('wuv',new T.Float32BufferAttribute(new Float32Array(n*2),2));
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g},
  /* a plain mesh (no skin), for what is held */
  mesh(mat){const g=new T.BufferGeometry(),n=P.length/3;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(Cc,3));
   g.setAttribute('mt',new T.Float32BufferAttribute(Mt,1));g.setAttribute('v2f',new T.Float32BufferAttribute(new Float32Array(n),1));g.setAttribute('wuv',new T.Float32BufferAttribute(new Float32Array(n*2),2));
   g.computeVertexNormals();g.computeBoundingSphere();const m=new T.Mesh(g,mat);m.castShadow=true;return m}};
 return o}

/* ---------------- shapes ---------------- */
/* a loft: rings round a path. Each ring {c, rx, rz, k (bones), cc, mt (for the faces up to the next ring), pr (a=>radius factor), zig (a
   jagged edge: alternate points pushed along the path), off (a=>[dx,dy,dz])}. Angle 0 lies along opt.side (default +x), a quarter turn
   along opt.fwd (default +z, the front). opt.arc=[a0,a1] leaves the ring open (a hood); opt.cap0/cap1 close the ends (a number pushes the
   middle point out along the path). */
function loft(o,L,opt={}){const n=opt.n||8,m=L.length,side=opt.side||[1,0,0],fwd=opt.fwd||[0,0,1],arc=opt.arc,R=[];
 for(let i=0;i<m;i++){const q=L[i],a=L[Math.max(0,i-1)].c,b=L[Math.min(m-1,i+1)].c;let t=sub(b,a);t=len(t)>1e-9?nrm(t):(opt.t||[0,1,0]);
  let X=sub(side,mul(t,dot(side,t)));if(len(X)<1e-4)X=sub([0,1,0],mul(t,dot([0,1,0],t)));X=nrm(X);let Z=sub(fwd,add(mul(t,dot(fwd,t)),mul(X,dot(fwd,X))));if(len(Z)<1e-4)Z=cross(t,X);Z=nrm(Z);
  const pts=[],cnt=arc?n+1:n;for(let j=0;j<cnt;j++){const an=arc?lr(arc[0],arc[1],j/n):j/n*TAU+(opt.tw||0)+(q.tw||0),pr=q.pr?q.pr(an):1,pz=Array.isArray(pr)?pr:[pr,pr],jr=opt.jr?1+(o.r()*2-1)*opt.jr:1;
   let p=add(q.c,add(mul(X,Math.cos(an)*q.rx*pz[0]*jr),mul(Z,Math.sin(an)*q.rz*pz[1]*jr)));if(q.zig)p=add(p,mul(t,(j%2?1:-1)*q.zig*(.6+.8*o.r())));if(q.off)p=add(p,q.off(an));pts.push(p)}
  R.push(pts)}
 const cnt=arc?n+1:n;
 const ph=o.hint;
 for(let i=0;i<m-1;i++){const A=R[i],B=R[i+1],q=L[i],ka=L[i].k,kb=L[i+1].k;if(!opt.open)o.hint=lerp(L[i].c,L[i+1].c,.5);for(let j=0;j<(arc?n:n);j++){const j2=arc?j+1:(j+1)%cnt;o.quad(A[j],B[j],B[j2],A[j2],q.cc,q.mt,ka,kb,kb,ka,opt.j)}}
 const cap=(i,dir,v)=>{const A=R[i],q=L[i],c0=q.c,t=nrm(sub(L[Math.min(m-1,i+1)].c,L[Math.max(0,i-1)].c)),c=add(c0,mul(t,dir*(typeof v==='number'?v:0)));o.hint=sub(c0,mul(t,dir*.03));for(let j=0;j<(arc?n:cnt);j++){const j2=arc?j+1:(j+1)%cnt;o.tri(c,A[j],A[j2],o.jit(q.cc,opt.j),q.mt,q.k,q.k,q.k)}};
 if(opt.cap0!==undefined&&opt.cap0!==false)cap(0,-1,opt.cap0);if(opt.cap1!==undefined&&opt.cap1!==false)cap(m-1,1,opt.cap1);
 o.hint=ph;return R}
/* a limb or a trunk in layers: shape rings at ts along path(t) of radius prof(t) (and pr(a,t) for the cross-section), dressed in covers
   [{t0,t1,cc,mt,th (thickness), zig0/zig1 (jagged edges), fl0/fl1 (a flare at the ends: cuffs, sleeves)}]; bare stretches are skin.
   Where a cover starts or ends the ring is doubled, so the edge of the cloth or leather stands proud as a ledge. kf(t) gives the bones. */
function seg(o,S){const cov=S.cov||[],ts=S.ts.slice();for(const c of cov)ts.push(c.t0,c.t1);
 const U=[...new Set(ts.map(t=>Math.round(cl(t,0,1)*1e4)/1e4))].sort((a,b)=>a-b),at=t=>{let L=null;for(const c of cov)if(t>=c.t0-1e-5&&t<c.t1-1e-5)L=c;return L},
  ring=(t,L,edge)=>{const p=S.prof(t),th=L?L.th||0:0,fl=L?(edge==='a'&&Math.abs(t-L.t0)<1e-4?L.fl0||0:edge==='b'&&Math.abs(t-L.t1)<1e-4?L.fl1||0:0):0;
   const zig=L&&((edge==='a'&&Math.abs(t-L.t0)<1e-4&&L.zig0)||(edge==='b'&&Math.abs(t-L.t1)<1e-4&&L.zig1))||0;
   return{c:S.path(t),rx:p[0]+th+fl,rz:p[1]+th+fl,k:S.kf(t),cc:L?L.cc:S.skin,mt:L?(L.mt===undefined?CLOTH:L.mt):SKIN,pr:S.pr?(a=>S.pr(a,t)):null,zig}};
 const Lr=[];for(let i=0;i<U.length;i++){const t=U[i],Lb=i?at(U[i-1]):null,La=i<U.length-1?at(t):Lb;
  if(i===0)Lr.push(ring(t,La,'a'));else if(i===U.length-1)Lr.push(ring(t,Lb,'b'));
  else if(Lb!==La){const rb=ring(t,Lb,'b'),ra=ring(t,La,'a'),thick=(Lb?Lb.th||0:0)>=(La?La.th||0:0)?rb:ra;rb.cc=shade(thick.cc,1.17);rb.mt=thick.mt;Lr.push(rb,ra)}else Lr.push(ring(t,La,'m'))}
 const RR=loft(o,Lr,{n:S.n||8,side:S.side,fwd:S.fwd,cap0:S.cap0,cap1:S.cap1,j:S.j,tw:S.tw});if(S.keep)S.keep.push({R:RR,L:Lr});return RR}
/* a convex lump: the hull of points scattered over an ellipsoid (heads of clubs, stone on a troll's back, muscles of rock) */
function hullPts(V){const F=[],n=V.length,X=new Float64Array(n),Y=new Float64Array(n),Z=new Float64Array(n);for(let i=0;i<n;i++){X[i]=V[i][0];Y[i]=V[i][1];Z[i]=V[i][2]}
 for(let i=0;i<n;i++){const ax=X[i],ay=Y[i],az=Z[i];for(let j=i+1;j<n;j++){const ux=X[j]-ax,uy=Y[j]-ay,uz=Z[j]-az;for(let k=j+1;k<n;k++){const vx=X[k]-ax,vy=Y[k]-ay,vz=Z[k]-az,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(nx*nx+ny*ny+nz*nz<1e-20)continue;let pos=0,neg=0;
  for(let m=0;m<n;m++){if(m===i||m===j||m===k)continue;const d=(X[m]-ax)*nx+(Y[m]-ay)*ny+(Z[m]-az)*nz;if(d>1e-10){pos=1;if(neg)break}else if(d<-1e-10){neg=1;if(pos)break}}if(!pos)F.push([V[i],V[j],V[k]]);else if(!neg)F.push([V[i],V[k],V[j]])}}}return F}
function lump(o,place,rx,ry,rz,np,cc,mt,k,opt={}){const V=[],r=o.r,e=opt.pe||.8,sp=x=>Math.sign(x)*Math.pow(Math.abs(x),e);
 for(let i=0;i<np;i++){const u=r()*2-1,a=r()*TAU,q=Math.sqrt(1-u*u),s=1-(opt.jag||.12)*r();V.push([sp(Math.cos(a)*q)*rx*s,sp(u)*ry*s,sp(Math.sin(a)*q)*rz*s])}
 if(opt.flat!==undefined)for(const p of V)if(p[1]<-ry*opt.flat)p[1]=-ry*opt.flat;
 const ph_=o.hint;o.hint=place([0,0,0]);for(const f of hullPts(V)){const w=f.map(place),nn=nrm(cross(sub(w[1],w[0]),sub(w[2],w[0]))),up=opt.lit?cl(nn[1]*.5+.5,0,1):.5;const c=opt.top?mixc(cc,opt.top,sm(.25,.9,nn[1])):cc;o.tri(w[0],w[1],w[2],o.jit(shade(c,opt.lit?lr(.9,1.08,up):1),opt.j),mt,typeof k==='function'?k(w[0]):k,typeof k==='function'?k(w[1]):k,typeof k==='function'?k(w[2]):k)};o.hint=ph_}
/* a flat shape of given outline [[u,v]..] and thickness, its rim bevelled; place maps [u,v,w] into the model */
function slab(o,poly,th,place,cc,mt,k,opt={}){const n=poly.length,h=th/2,bv=opt.bv||0,c0=poly.reduce((s,p)=>[s[0]+p[0]/n,s[1]+p[1]/n],[0,0]),inset=p=>bv?[p[0]+(c0[0]-p[0])*bv,p[1]+(c0[1]-p[1])*bv]:p;
 const top=poly.map(p=>place([...inset(p),h])),bot=poly.map(p=>place([...inset(p),-h])),mid=poly.map(p=>place([p[0],p[1],0])),ct=opt.ct||cc,cs=opt.cs||shade(cc,.85),ph=o.hint;o.hint=place([c0[0],c0[1],0]);
 o.poly(top,ct,mt,k,opt.j);o.poly(bot.slice().reverse(),opt.cb||cc,mt,k,opt.j);
 for(let i=0;i<n;i++){const i2=(i+1)%n;if(bv){o.quad(top[i],mid[i],mid[i2],top[i2],cs,mt,k,k,k,k,opt.j);o.quad(mid[i],bot[i],bot[i2],mid[i2],cs,mt,k,k,k,k,opt.j)}else o.quad(top[i],bot[i],bot[i2],top[i2],cs,mt,k,k,k,k,opt.j)};o.hint=ph}
/* a box (sizes sx,sy,sz about its middle), placed */
function box(o,place,sx,sy,sz,cc,mt,k,opt={}){const x=sx/2,y=sy/2,z=sz/2,tp=opt.tp||1,P_=(a,b,c)=>place([a*x*(b>0?tp:1),b*y,c*z*(b>0?tp:1)]);
 const F=[[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]],[[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,-1,-1]],[[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]],[[-1,-1,1],[-1,-1,-1],[1,-1,-1],[1,-1,1]],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]];
 const ph=o.hint;o.hint=place([0,0,0]);F.forEach((f,i)=>{if(opt.skip&&opt.skip.includes(i))return;const q=f.map(v=>P_(v[0],v[1],v[2]));o.quad(q[0],q[1],q[2],q[3],i===2&&opt.ctop?opt.ctop:cc,mt,k,k,k,k,opt.j)});o.hint=ph}
/* rows of points (each row the same count) sewn into a sheet: a skirt, a cloak; kf(p,i,j) gives each point's bones */
function rows(o,Rw,cc,mt,kf,opt={}){const m=Rw.length,n=Rw[0].length,cl_=opt.closed,ph=o.hint;o.hint=opt.hint||(c_=>o.axis==='z'?[0,o.axisY||0,c_[2]]:[0,c_[1],0]);for(let i=0;i<m-1;i++)for(let j=0;j<(cl_?n:n-1);j++){const j2=(j+1)%n,a=Rw[i][j],b=Rw[i+1][j],c=Rw[i+1][j2],d=Rw[i][j2];
  const cc_=opt.ccf?opt.ccf(i,j):cc;o.quad(a,b,c,d,cc_,mt,kf(a,i,j),kf(b,i+1,j),kf(c,i+1,j2),kf(d,i,j2),opt.j)}o.hint=ph}

/* ---------------- builds of body: where the joints are ---------------- */
const MIR=R=>{for(const s of['arm','fore','hand','leg','shin','foot']){const p=R[s+'R'];R[s+'L']=[-p[0],p[1],p[2]]}return R};
const RIG={
 man:MIR({root:[0,0,0],hips:[0,.93,0],spine:[0,1.07,0],chest:[0,1.23,0],neck:[0,1.47,0],head:[0,1.585,.008],armR:[.246,1.41,-.012],foreR:[.29,1.13,-.03],handR:[.312,.882,0],legR:[.1,.905,0],shinR:[.104,.5,.012],footR:[.106,.088,-.01],cape:[0,1.4,-.13],jaw:[0,1.56,.03]}),
 orc:MIR({root:[0,0,0],hips:[0,.9,0],spine:[0,1.05,.005],chest:[0,1.22,.015],neck:[0,1.455,.045],head:[0,1.575,.075],armR:[.285,1.405,-.01],foreR:[.335,1.1,-.03],handR:[.355,.82,.0],legR:[.122,.875,0],shinR:[.13,.48,.018],footR:[.134,.085,-.01],cape:[0,1.38,-.16],jaw:[0,1.52,.11]}),
 troll:MIR({root:[0,0,0],hips:[0,.82,0],spine:[0,.98,.01],chest:[0,1.16,.03],neck:[0,1.36,.1],head:[0,1.43,.16],armR:[.34,1.33,-.0],foreR:[.4,.98,.0],handR:[.43,.6,.05],legR:[.13,.79,0],shinR:[.142,.43,.03],footR:[.146,.08,-.0],cape:[0,1.3,-.2],jaw:[0,1.4,.2]}),
 wraith:MIR({root:[0,0,0],hips:[0,.95,0],spine:[0,1.09,0],chest:[0,1.25,.005],neck:[0,1.49,.02],head:[0,1.6,.035],armR:[.215,1.44,-.012],foreR:[.255,1.15,-.03],handR:[.275,.89,.0],legR:[.095,.925,0],shinR:[.1,.5,.012],footR:[.102,.088,-.01],cape:[0,1.42,-.13],jaw:[0,1.57,.05]})};

/* ---------------- the body of a man (and the frame the others are cut on) ---------------- */
/* D: {R, skin, build (muscle 0..1), torso covers, arm covers, leg covers, hand colour, boot, ...} */
function manBody(o,D){const R=D.R,sk=D.skin,b=D.build||0;
 /* trunk: from the fork to the neck, rings by height. pr shapes the cross-section: a fuller chest in front (two pectoral planes), a flatter back */
 const y0=R.hips[1]-.085,y1=R.neck[1]+.02,Y=t=>lr(y0,y1,t),Tk=D.Tk||[[0,1.0,0],[.12,1,0],[.24,.94,0],[.36,.97,0],[.5,1.08,0],[.66,1.16,0],[.8,1.1,0],[.92,.86,0],[1,.42,0]];D.segs=D.segs||[];
 const tw=(D.trunkW||1),td=(D.trunkD||1),tR=t=>{let i=0;while(i<Tk.length-2&&t>Tk[i+1][0])i++;const a=Tk[i],c=Tk[i+1],u=cl((t-a[0])/(c[0]-a[0]),0,1);return lr(a[1],c[1],u)};
 const ch=(D.chest||1),tPath=t=>[0,Y(t),lr(0,.012,sm(.4,.8,t))-.01*sm(.85,1,t)],tProf=t=>{const k=tR(t),c=1+(ch-1)*sm(.45,.7,t)*(1-sm(.85,.95,t));return[.168*k*tw*c,.118*k*td*(1+.06*b*sm(.5,.7,t))]};
 D.trunk=y=>{const t=cl((y-y0)/(y1-y0),0,1),p=tProf(t);return[p[0],p[1],tPath(t)[2]]};
 /* the true surface of the trunk at (x, y), in front (sd 1) or behind (-1), with its section's bulges: for straps and plates laid on it */
 D.surfZ=(x,y,sd)=>{const t=cl((y-y0)/(y1-y0),0,1),p=tProf(t),zc=tPath(t)[2];let best=null;for(let i=0;i<=48;i++){const a=sd>0?i/48*PI:PI+i/48*PI,f=D.tpr(a,t),px=Math.cos(a)*p[0]*f[0],pz=Math.sin(a)*p[1]*f[1];if(best===null||Math.abs(px-x)<best[0])best=[Math.abs(px-x),pz]}return zc+best[1]};
 seg(o,{n:12,keep:D.segs,path:tPath,prof:tProf,
  pr:D.tpr=(a,t)=>{const s=Math.sin(a),c=Math.cos(a),q=D.box===undefined?2.3:D.box,se=1/Math.pow(Math.pow(Math.abs(c),q)+Math.pow(Math.abs(s),q),1/q),back=s<0?1-.1*sm(.4,.8,t):1,pec=s>0?1+(.06+.08*b)*(D.pec===undefined?((D.torsoCov||[]).some(c_=>c_.t1>.7&&c_.t0<.55)?.35:1):D.pec)*sm(.48,.62,t)*(1-sm(.74,.84,t))*(1-.7*Math.pow(Math.abs(c)-.55,2)*4):1,mid=s>.9?1-.035*sm(.45,.6,t)*(1-sm(.8,.9,t)):1;return[se,se*back*pec*mid]},
  ts:[0,.06,.14,.24,.36,.46,.56,.66,.76,.86,.93,1],cov:D.torsoCov||[],kf:t=>t<.18?K('hips'):t<.34?K('hips','spine',sm(.18,.34,t)):t<.5?K('spine'):t<.62?K('spine','chest',sm(.5,.62,t)):t<.9?K('chest'):K('chest','neck',sm(.9,1,t)),skin:sk,cap0:-.04,j:D.j});
 /* neck */
 seg(o,{n:8,path:t=>[0,lr(R.neck[1]-.02,R.head[1]+.02,t),lr(.0,.012,t)],prof:t=>[lr(.064,.056,t)*(D.neckW||1),lr(.07,.058,t)*(D.neckW||1)],ts:[0,.5,1],cov:D.neckCov||[],kf:t=>t<.5?K('neck'):K('neck','head',sm(.5,1,t)),skin:sk});
 /* arms */
 for(const s of[1,-1]){const S_=s>0?'R':'L',A=R['arm'+S_],E=R['fore'+S_],W=R['hand'+S_],ab=D.armB||1;
  if(D.boneArms)boneArm(o,D,s);else{
  seg(o,{n:8,keep:D.segs,path:t=>lerp(add(A,[s*-.012,.035,0]),E,t),prof:t=>{const del=1+.2*Math.exp(-Math.pow((t-.13)/.12,2)),bic=1+(.1+.22*b)*Math.exp(-Math.pow((t-.5)/.17,2));return[lr(.072,.048,sm(0,1,t))*ab*del,lr(.076,.05,t)*ab*Math.max(del*.96,bic)]},
   pr:(a_,t)=>{const s_=Math.sin(a_),c_=Math.cos(a_);return[c_*s>0?1+.1*Math.exp(-Math.pow((t-.12)/.12,2))*Math.abs(c_):1,s_>0?1+.05*Math.exp(-Math.pow((t-.5)/.2,2))*s_:1+.07*Math.exp(-Math.pow((t-.42)/.2,2))*(-s_)]},
   ts:[0,.12,.24,.38,.52,.7,.86,1],cov:D.armCov||[],kf:t=>t<.12?K('chest','arm'+S_,.55+.45*t/.12):t>.9?K('arm'+S_,'fore'+S_,sm(.9,1,t)*.5):K('arm'+S_),skin:sk,j:D.j});
  seg(o,{n:8,keep:D.segs,path:t=>lerp(E,W,t),prof:t=>[lr(.056,.031,sm(.12,1,t))*ab*(1+(.1+.2*b)*Math.exp(-Math.pow((t-.22)/.16,2))),lr(.055,.027,sm(.18,1,t))*ab*(1+(.06+.14*b)*Math.exp(-Math.pow((t-.26)/.17,2)))],
   ts:[0,.12,.26,.45,.7,.88,1],cov:D.foreCov||[],kf:t=>t<.12?K('arm'+S_,'fore'+S_,.5+.5*t/.12):t>.92?K('fore'+S_,'hand'+S_,.4):K('fore'+S_),skin:sk,j:D.j})}
  (D.handF||(s>0||D.off||D.offGrip?fist:openHand))(o,W,s,D.handC||sk,D.handMt===undefined?SKIN:D.handMt,K('hand'+S_),D);
 }
 /* legs */
 for(const s of[1,-1]){const S_=s>0?'R':'L',H=R['leg'+S_],Kn=R['shin'+S_],A=R['foot'+S_],lb=D.legB||1;
  seg(o,{n:9,keep:D.segs,path:t=>lerp(add(H,[s*.004,.075,0]),Kn,t),prof:t=>[lr(.106,.06,sm(0,1,t))*lb*(D.thF?D.thF(t):1)*(1+.05*Math.exp(-Math.pow((t-.3)/.2,2))),lr(.112,.064,sm(0,1,t))*lb*(D.thF?D.thF(t):1)*(1+.06*b+.06*Math.exp(-Math.pow((t-.35)/.22,2)))],
   pr:(a_,t)=>{const s_=Math.sin(a_);return[1,s_>0?1+.06*Math.exp(-Math.pow((t-.4)/.25,2))*s_:1]},ts:[0,.16,.34,.55,.78,1],cov:D.thighCov||[],
   kf:t=>t<.18?K('hips','leg'+S_,.45+.55*t/.18):t>.9?K('leg'+S_,'shin'+S_,sm(.9,1,t)*.5):K('leg'+S_),skin:sk,j:D.j});
  seg(o,{n:9,keep:D.segs,path:t=>lerp(Kn,add(A,[0,.03,-.012]),t),prof:t=>[lr(.062,.04,sm(.25,1,t))*lb*(D.shF?D.shF(t):1),lr(.066,.042,sm(.2,1,t))*lb*(D.shF?D.shF(t):1)],pr:(a,t)=>{const s_=Math.sin(a);return[1,s_<0?1+.16*Math.exp(-Math.pow((t-.3)/.18,2)):1]},
   ts:[0,.15,.32,.6,.85,1],cov:D.shinCov||[],kf:t=>t<.1?K('leg'+S_,'shin'+S_,.5+.5*t/.1):t>.9?K('shin'+S_,'foot'+S_,sm(.9,1,t)*.6):K('shin'+S_),skin:sk,j:D.j});
  (D.footF||boot)(o,A,s,D,K('foot'+S_));
 }}
/* a closed fist round a grip (the weapon hand): the back of the hand, four fingers wrapped round (the knuckles proud, each finger its own
   block), the thumb laid over them */
function fist(o,W,s,cc,mt,k,D){const sc=D.handS||1,at=add(W,[s*.004*sc,-.03*sc,.002*sc]),dk=shade(cc,.86);
 box(o,xf(at,0,0,s*.06,sc),.032,.062,.078,cc,mt,k,{tp:.9,j:.05});
 for(let i=0;i<4;i++){const z=lr(.03,-.03,i/3)*sc,ln=(i===0||i===3?.92:1);const k0=add(W,[s*.018*sc,-.066*sc,z]);
  box(o,xf(k0,0,0,s*.25,sc),.026*ln,.024,.019,i%2?cc:shade(cc,1.06),mt,k,{j:.05});box(o,xf(add(k0,[s*-.016*sc,-.012*sc,0]),0,0,s*.9,sc),.022*ln,.02,.018,dk,mt,k,{j:.05})}
 loft(o,[{c:add(W,[s*-.014*sc,-.024*sc,.03*sc]),rx:.012*sc,rz:.012*sc,k,cc,mt},{c:add(W,[s*-.008*sc,-.05*sc,.044*sc]),rx:.011*sc,rz:.01*sc,k,cc:dk,mt},{c:add(W,[s*.008*sc,-.066*sc,.04*sc]),rx:.009*sc,rz:.009*sc,k,cc,mt}],{n:5,cap1:.004})}
/* an open hand, loose at the side: the palm, four fingers a little curled and spread, the thumb forward */
function openHand(o,W,s,cc,mt,k,D){const sc=D.handS||1,at=add(W,[s*.002*sc,-.036*sc,.004*sc]),dk=shade(cc,.88);
 box(o,xf(at,0,0,s*.04,sc),.028,.066,.074,cc,mt,k,{tp:.88,j:.05});
 for(let i=0;i<4;i++){const z=lr(.028,-.03,i/3)*sc,L=(i===1?.05:i===0||i===2?.046:.038)*sc,b0=add(W,[s*.002*sc,-.07*sc,z]),cu=.25+.1*i;
  const b1=add(b0,[s*-.006*sc,-L*.55,z*.08+.004]),b2=add(b1,[s*-.012*sc,-L*.45*Math.cos(cu),L*.2]);
  loft(o,[{c:b0,rx:.0095*sc,rz:.0105*sc,k,cc,mt},{c:b1,rx:.0088*sc,rz:.0095*sc,k,cc:i%2?cc:dk,mt},{c:b2,rx:.006*sc,rz:.007*sc,k,cc,mt}],{n:5,cap1:.003})}
 loft(o,[{c:add(W,[s*-.012*sc,-.022*sc,.03*sc]),rx:.012*sc,rz:.012*sc,k,cc,mt},{c:add(W,[s*-.016*sc,-.048*sc,.05*sc]),rx:.01*sc,rz:.01*sc,k,cc:dk,mt},{c:add(W,[s*-.012*sc,-.066*sc,.062*sc]),rx:.0075*sc,rz:.0075*sc,k,cc,mt}],{n:5,cap1:.003})}
/* studs down the outer forearm, over a bracer */
function armStuds(o,D,cc,opt={}){const R=D.R,ab=D.armB||1;for(const s of[1,-1]){const S_=s>0?'R':'L',E=R['fore'+S_],W=R['hand'+S_],k=K('fore'+S_);for(const t of opt.ts||[.36,.5,.64,.78]){const p=lerp(E,W,t),r=lr(.056,.031,sm(.12,1,t))*ab*(1+(.1+.2*(D.build||0))*Math.exp(-Math.pow((t-.22)/.16,2)))+(opt.th||.016);
 for(const dz of opt.dz||[-.022,.022])lump(o,xf(add(p,[s*r*.96,0,dz])),.009,.009,.009,6,cc,MET(.55),k)}}}
/* a boot round the foot: heel, instep and toe, a darker sole */
function boot(o,A,s,D,k){const c=D.bootC||col('#5a3e28'),so=shade(c,.55),fx=A[0]+s*.004,y=A[1],ln=D.footL||1;
 loft(o,[{c:[fx,y-.06,-.075*ln],rx:.046,rz:.035,k,cc:c,mt:LEATH},{c:[fx,y-.04,-.02],rx:.054,rz:.06,k,cc:c,mt:LEATH},{c:[fx,y-.055,.075*ln],rx:.05,rz:.045,k,cc:c,mt:LEATH},{c:[fx,y-.066,.15*ln],rx:.042,rz:.028,k,cc:c,mt:LEATH}],
  {n:8,side:[1,0,0],fwd:[0,1,0],cap0:.01,cap1:.02,j:.04});
 box(o,p=>add([fx,y-.083,.035*ln],p),.098,.016,.25*ln,so,LEATH,k)}

/* ---------------- heads ---------------- */
/* a man's head ring by ring: a square jaw, cheekbones, eye sockets under a heavy brow, forehead and crown; a wedge of a nose, a moustache
   and a full beard (a hull round the jaw), eyes dark or glowing */
/* ---------------- heads: a surface over rows set at the heights of the face's landmarks, its columns gathered at the front where the
   face is, pushed in and out by the features (brow, sockets, cheekbones, chin) and coloured by region ---------------- */
/* S.rows [[dy,hw (half-width),zf (depth in front of zo),zb (behind),zo,p (squareness, 2 round)]], chin to crown; S.feat [[x0,y0,sx,sy,amt,
   all]]: a bump amt along the surface at |x|=x0, dy=y0 (a pair, or one in the middle when x0 is 0), on the face only unless all */
function headSurf(S){const R=S.rows,FT=S.feat||[];
 let rwD=NaN,rwQ=null;const rowAt=dy=>{if(dy===rwD)return rwQ;let i=0;while(i<R.length-2&&dy>R[i+1][0])i++;const a=R[i],b=R[i+1],t=cl((dy-a[0])/(b[0]-a[0]),0,1);rwD=dy;return rwQ=[lr(a[0],b[0],t),lr(a[1],b[1],t),lr(a[2],b[2],t),lr(a[3],b[3],t),lr(a[4],b[4],t),lr(a[5],b[5],t)]};
 const base=(a,dy)=>{const r=rowAt(dy),c=Math.cos(a),s=Math.sin(a),p=r[5],q=Math.pow(Math.pow(Math.abs(c),p)+Math.pow(Math.abs(s),p),-1/p);return[c*r[1]*q,dy,r[4]+s*(s>0?r[2]:r[3])*q]};
 const bump=(x,dy,a)=>{let d=S.fn?S.fn(x,dy,a):0;const fr=sm(-.15,.4,Math.sin(a));for(const f of FT){const u=(Math.abs(x)-f[0])/f[2],v=(dy-f[1])/f[3];if(u*u+v*v>9)continue;d+=f[4]*Math.exp(-u*u-v*v)*(f[5]?1:fr)}return d};
 const nB=(a,dy)=>{const e=.004,pa=sub(base(a+e,dy),base(a-e,dy)),py=sub(base(a,dy+e),base(a,dy-e));return nrm(cross(py,pa))};
 const P=(a,dy)=>{const b=base(a,dy);return add(b,mul(nB(a,dy),bump(b[0],dy,a)))};
 const N=(a,dy)=>{const e=.004,pa=sub(P(a+e,dy),P(a-e,dy)),py=sub(P(a,dy+e),P(a,dy-e));return nrm(cross(py,pa))};
 /* the angle round the head at which the face is x across (the right side for x>0) */
 const ang=(x,dy)=>{const ax=Math.abs(x);let lo=0,hi=PI/2;for(let i=0;i<22;i++){const m=(lo+hi)/2;if(base(m,dy)[0]>ax)lo=m;else hi=m}const a=(lo+hi)/2;return x<0?PI-a:a};
 /* a point on the face at x, dy, off along the surface's normal */
 const at=(x,dy,off)=>{const a=ang(x,dy),p=P(a,dy);return off?add(p,mul(N(a,dy),off)):p};
 return{P,N,ang,at,base,rowAt,bump}}
/* the head's mesh: rows Ys, columns As (a closed ring of angles); colf(centre,a,dy) gives [colour,material] for each face; kf(dy) its bones;
   W maps the head's own space into the model's */
function headMesh(o,H,As,Ys,W,colf,kf,opt={}){const G=Ys.map(dy=>As.map(a=>W(H.P(a,dy)))),n=As.length,ph=o.hint;
 for(let i=0;i<Ys.length-1;i++){const dm=(Ys[i]+Ys[i+1])/2,rm=H.rowAt(dm);o.hint=W([0,dm,rm[4]]);
  for(let j=0;j<n;j++){const j2=(j+1)%n;let a2=As[j2];if(a2<As[j])a2+=TAU;const am=(As[j]+a2)/2,cf=colf(H.P(am,dm),am,dm);o.quad(G[i][j],G[i+1][j],G[i+1][j2],G[i][j2],cf[0],cf[1],kf(Ys[i]),kf(Ys[i+1]),kf(Ys[i+1]),kf(Ys[i]),opt.j===undefined?.035:opt.j)}}
 const yt=Ys[Ys.length-1],rt=H.rowAt(yt),top=W([0,yt+(opt.dome||.008),rt[4]]);o.hint=W([0,yt-.03,rt[4]]);const T_=G[G.length-1];
 for(let j=0;j<n;j++){const j2=(j+1)%n,cf=colf(H.P(As[j],yt),As[j],yt+.004);o.tri(T_[j],T_[j2],top,o.jit(cf[0],.035),cf[1],kf(yt),kf(yt),kf(yt))}
 o.hint=ph;return G}
/* columns round a head: a pair of each front angle given (right and left), the side, the back */
const headCols=(fr,bk)=>{const A=[-PI/2];for(const b of bk.slice().reverse())A.push(-b);A.push(0);for(const f of fr)A.push(f);A.push(PI/2);for(const f of fr.slice().reverse())A.push(PI-f);A.push(PI);for(const b of bk)A.push(PI+b);return A};
/* a strip along a path of points pts (each [p, half-height, half-depth]) bent round an axis: brows, lips, moustaches */
function strip(o,pts,up,fw,cc,mt,k,opt={}){const ph=o.hint,R_=pts.map(([p,h,d])=>[add(p,mul(up,h)),add(p,mul(fw,d)),add(p,mul(up,-h)),add(p,mul(fw,-d*(opt.back||.3)))]);
 for(let i=0;i<R_.length-1;i++){o.hint=lerp(add(pts[i][0],mul(fw,-pts[i][2]*.3)),add(pts[i+1][0],mul(fw,-pts[i+1][2]*.3)),.5);for(let j=0;j<4;j++){const j2=(j+1)%4;o.quad(R_[i][j],R_[i+1][j],R_[i+1][j2],R_[i][j2],j===0?shade(cc,1.08):j===1?cc:j===2?shade(cc,.8):shade(cc,.7),mt,k,k,k,k,opt.j===undefined?.04:opt.j)}}
 for(const[i,d]of[[0,-1],[R_.length-1,1]]){const c_=pts[i][0];o.hint=add(c_,mul(nrm(sub(pts[Math.max(0,i-d)][0],c_)),.01));o.poly(R_[i],shade(cc,.85),mt,k)}o.hint=ph}

/* a man's head: a long lean face, the jaw square, cheekbones high, the eyes deep under a heavy brow drawn down in a scowl; a straight
   nose with a strong tip; a beard laid over the jaw from the sideburns, a moustache round the mouth into it */
const MANROWS=[[-.058,.043,.03,.044,.0,2],[-.044,.054,.066,.054,.012,2.2],[-.02,.062,.086,.066,.01,2.7],[.006,.066,.093,.076,.006,2.5],[.028,.068,.097,.084,.004,2.3],[.048,.071,.097,.09,.002,2.2],
 [.066,.075,.094,.094,0,2.1],[.084,.077,.092,.097,0,2.1],[.099,.079,.091,.098,0,2.1],[.11,.08,.093,.099,0,2.1],[.121,.081,.094,.1,-.001,2.1],[.134,.081,.092,.1,-.002,2.05],[.155,.08,.086,.099,-.004,2],[.178,.076,.076,.094,-.008,2],[.2,.066,.058,.08,-.012,2],[.217,.044,.034,.052,-.016,2]];
const MANFEAT=[[.033,.1,.015,.01,-.015],[.031,.121,.03,.0065,.011],[.012,.114,.01,.006,.004],[0,.12,.005,.012,-.004],[.058,.076,.013,.012,.008],[.055,.044,.014,.012,-.006],[.074,.128,.01,.02,-.006],
 [0,.034,.028,.02,.006],[0,-.024,.022,.014,.008],[.06,-.012,.012,.014,.005]];
function manHead(o,D){const R=D.R,h=R.head,k=K('head'),sk=D.skin,hc=D.hairC||col('#3a2a1c'),E=D.eyeC,glow=!!D.eyeGlow,hs=D.headS||1,J=D.jawW||1,at0=[0,h[1]-.035,h[2]+.004];
 const rows=MANROWS.map(r=>r[0]<.05?[r[0],r[1]*J,r[2],r[3],r[4],r[5]]:r),H=headSurf({rows,feat:D.feat||MANFEAT}),W=p=>add(at0,mul(p,hs)),A=(x,dy,off)=>W(H.at(x,dy,off||0));D.face=H;D.faceW=W;
 const kf=dy=>dy<-.05?K('neck','head',.7):k,Ys=MANROWS.map(r=>r[0]);
 headMesh(o,H,headCols([.318,.535,.738,.927,1.093,1.266,1.43],[.45,.95,1.35]),Ys,W,(p,a,dy)=>{if(D.hairTop&&dy>.15)return[hc,HAIR];const x=Math.abs(p[0]),u=(x-.033)/.022,v=(dy-.1)/.014,dk=Math.sin(a)>.2?lr(.62,1,sm(.4,1.6,u*u+v*v)):1;return[shade(sk,(dy<-.03?.9:1)*dk),SKIN]},kf);
 const kS=k;
 /* the nose: a straight bridge from between the brows, the tip strong and blocky, the wings flared, dark beneath */
 if(!D.masked){const ph=o.hint;o.hint=A(0,.08,-.016);const nb0=A(0,.114,-.001),M=A(0,.088,.011),T=A(0,.062,.029),U=A(0,.05,.021),S=A(0,.045,.005);
  for(const s of[-1,1]){const BT=A(s*.011,.11,-.002),BS=A(s*.02,.084,-.003),MS=A(s*.012,.085,.002),TS=A(s*.016,.059,.017),WG=A(s*.024,.053,.006),WB=A(s*.02,.046,.004),NS=A(s*.01,.047,.012),lit=s<0?1.06:.9;
   o.quad(nb0,M,MS,BT,shade(sk,lit*1.04),SKIN,kS,kS,kS,kS,.02);o.quad(M,T,TS,MS,shade(sk,lit),SKIN,kS,kS,kS,kS,.02);o.quad(BT,MS,WG,BS,shade(sk,lit*.9),SKIN,kS,kS,kS,kS,.02);o.tri(MS,TS,WG,shade(sk,lit*.94),SKIN,kS);
   o.tri(T,TS,U,shade(sk,lit*.96),SKIN,kS);o.tri(U,TS,NS,shade(sk,.62),SKIN,kS);o.tri(TS,WG,NS,shade(sk,.7),SKIN,kS);o.tri(U,NS,S,shade(sk,.55),SKIN,kS);o.tri(WG,WB,NS,shade(sk,.6),SKIN,kS)}o.hint=ph}
 /* eyes deep in their sockets under the lids: a dark slit, the iris and a glint (or a glow) */
 for(const s of[-1,1]){const ec=glow?E:col('#9a8a7c'),em=glow?GLOW:EYE,f=glow?1.15:1,ph=o.hint;o.hint=A(s*.033,.099,-.02);
  const ei=A(s*.019,.1,.002),et=A(s*.031,glow?.1065:.1058,.004),eo=A(s*.047,.1018,.001),eb=A(s*.034,.0938,.003);o.poly([ei,et,eo,eb],ec,em,kS,.0);
  if(!glow){const ic=A(s*.031,.1,.0045);box(o,xf(ic,0,s*.3,0),.0095*hs,.0095*hs,.003,col('#2a1a12'),EYE,kS);box(o,xf(add(ic,[0,0,.0012]),0,s*.3,0),.0045*hs,.0045*hs,.003,col('#0a0605'),EYE,kS);box(o,xf(add(ic,[-s*.0022*hs,.0022*hs,.0025]),0,0,0),.0026*hs,.0022*hs,.002,col('#f4efe6'),EYE,kS)}
  /* the upper lid, low and heavy */const li=A(s*.018,.105,.003),lm=A(s*.032,.109,.008),lo=A(s*.049,.106,.003),lb=A(s*.033,.1035,.0055);o.tri(li,lm,lb,shade(sk,.86),SKIN,kS);o.tri(lm,lo,lb,shade(sk,.8),SKIN,kS);o.hint=ph}
 /* brows: thick, drawn down toward the nose */
 {const bc=D.browC||shade(hc,.9);for(const s of[-1,1]){const pts=[[A(s*.008,.113,.004),.0055*hs,.006*hs],[A(s*.025,.12,.006),.0065*hs,.007*hs],[A(s*.045,.126,.005),.006*hs,.006*hs],[A(s*.062,.124,.002),.004*hs,.004*hs]];strip(o,pts,[0,1,0],[0,0,1],bc,HAIR,kS)}}
 /* ears, set back at the sides */
 if(D.ears!==false)for(const s of[-1,1]){const e=A(s*.079,.083,.004);lump(o,xf(add(e,[0,0,-.012*hs]),0,s*-.3,0),.011*hs,.027*hs,.019*hs,9,shade(sk,.92),SKIN,kS,{pe:.7,j:.04})}
 /* the mouth: a dark line, the lower lip under it */
 if(!D.masked){const ph=o.hint;o.hint=A(0,.03,-.02);strip(o,[[A(-.017,.0305,.0),.0022*hs,.003*hs],[A(0,.031,.0035),.0026*hs,.003*hs],[A(.017,.0305,.0),.0022*hs,.003*hs]],[0,1,0],[0,0,1],shade(sk,.42),SKIN,kS,{j:0});
  strip(o,[[A(-.013,.0245,.0005),.0024*hs,.003*hs],[A(0,.024,.003),.0036*hs,.0038*hs],[A(.013,.0245,.0005),.0024*hs,.003*hs]],[0,1,0],[0,0,1],shade(sk,.96),SKIN,kS,{j:.02});o.hint=ph}
 if(D.beard)manBeard(o,D,H,W,kS);
 if(D.hairSide)for(const s of[-1,1])for(let i=0;i<3;i++){const b0=A(s*.076,.15-.03*i,.004);loft(o,[{c:b0,rx:.014*hs,rz:.012*hs,k,cc:hc,mt:HAIR},{c:add(b0,[s*.012*hs,-.05*hs,.012*hs]),rx:.002,rz:.002,k,cc:shade(hc,1.1),mt:HAIR}],{n:4})}}
/* the beard: a shell laid over the face from the sideburns down, thin at its upper edge (a crisp line across the cheek from the ear to
   the wing of the nose), thick at the jaw, hanging to a point under the chin, its hem in tufts; the moustache from under the nose round
   the mouth into it */
function manBeard(o,D,H,W,k){const bc=D.beardC||D.hairC||col('#4a3020'),bl=D.beard,hs=D.headS||1,n=18,a0=-.12,a1=PI+.12,ph=o.hint,Y0=-.03;
 const topY=a=>{const x=Math.abs(Math.cos(a))*.08,s=Math.sin(a);if(s<0)return .11;return lr(.014,.052,sm(.012,.04,x))+lr(0,.056,sm(.045,.08,x))*1},
  V=[0,.3,.65,1],th=(a,v)=>{const fr=sm(.1,1,Math.sin(a));return lr(.0015,.006+.012*Math.pow(fr,2),sm(0,.5,v))*bl},Pp=(a,dy,t)=>add(H.P(a,dy),mul(H.N(a,dy),t));
 const G=V.map(v=>{const row=[];for(let j=0;j<=n;j++){const a=lr(a0,a1,j/n),dy=lr(topY(a),Y0,Math.pow(v,1.1));row.push(Pp(a,dy,th(a,v)))}return row});
 const L=G[G.length-1],H1=[],H2=[],tuck=[];for(let j=0;j<=n;j++){const a=lr(a0,a1,j/n),fr=Math.max(0,Math.sin(a)),c_=Math.pow(fr,4),jg=j%2?1:0,hl=(.014+.05*Math.pow(c_,1.4)*bl)*(jg?1:.75),b=L[j];
  H1.push(add(b,[0,-hl*.5,.002*c_]));H2.push(add(b,[0,-hl,.004*c_-.003]));tuck.push(add(H.P(a,Y0-.026),[0,.004,-.004]))}
 const GG=G.concat([H1,H2]).map(r=>r.map(W)),TK=tuck.map(W);
 o.hint=c_=>{const q=sub(c_,W([0,0,0]));return W([0,q[1]/hs+.015,-.02])};
 for(let i=0;i<GG.length-1;i++)for(let j=0;j<n;j++){const v=i/(GG.length-1);o.quad(GG[i][j],GG[i+1][j],GG[i+1][j+1],GG[i][j+1],shade(bc,lr(1.06,.86,v)*(j%2?.97:1.02)),HAIR,k,k,k,k,.05)}
 const B=GG[GG.length-1];for(let j=0;j<n;j++)o.quad(B[j],TK[j],TK[j+1],B[j+1],shade(bc,.75),HAIR,k,k,k,k,.04);
 /* the moustache: from under the nose out over the corners of the mouth and down into the beard */
 const A=(x,dy,off)=>W(H.at(x,dy,off||0));for(const s of[-1,1]){const pts=[[A(s*.001,.041,.009),.0075*hs,.009*hs],[A(s*.015,.039,.012),.0085*hs,.011*hs],[A(s*.027,.031,.011),.008*hs,.009*hs],[A(s*.033,.016,.01),.007*hs,.008*hs],[A(s*.035,.0,.009),.006*hs,.007*hs]];
  strip(o,pts,[0,1,0],[0,0,1],shade(bc,1.04),HAIR,k,{j:.05})}
 o.hint=ph}

/* ---------------- orcs ---------------- */
/* the muscles of a bare trunk: pectorals, the six of the belly, the trapezius up to the neck, the lats behind */
function muscles(o,D,sk,opt={}){const R=D.R,T_=D.trunk,kc=K('chest'),ks=K('spine'),kh=K('hips','spine',.5),sc=opt.s||1,dk=shade(sk,.86);
 const yc=R.chest[1]+.07,tc=T_(yc);for(const s of[-1,1])lump(o,xf([s*tc[0]*.44,yc,tc[2]+tc[1]*.9],0,s*.25,s*.08),.115*sc,.075*sc,.036*sc,16,sk,SKIN,kc,{pe:.62,lit:1,j:.035});
 for(let r=0;r<3;r++){const y=lr(R.spine[1]+.07,R.hips[1]+.12,r/2),t=T_(y);for(const s of[-1,1])lump(o,xf([s*.047*sc,y,t[2]+t[1]*.92]),.044*sc,.042*sc,.026*sc,9,r===2?dk:sk,SKIN,r?kh:ks,{pe:.7,j:.045})}
 for(const s of[-1,1])for(let r=0;r<3;r++){const y=R.chest[1]-.03-.045*r,t=T_(y),x=s*t[0]*.8,z=t[2]+t[1]*.5;lump(o,xf([x,y,z],0,s*.9,s*.4),.028*sc,.018*sc,.016*sc,7,shade(sk,.95),SKIN,kc,{pe:.7,j:.04})}
 for(const s of[-1,1]){lump(o,xf([s*.12*sc,R.neck[1]-.045,-.025],0,0,s*-.35),.085*sc,.04*sc,.06*sc,12,sk,SKIN,K('chest','neck',.2),{pe:.7,j:.04});const yb=R.chest[1]-.02,tb=T_(yb);lump(o,xf([s*tb[0]*.62,yb,tb[2]-tb[1]*.72]),.09*sc,.15*sc,.05*sc,12,dk,SKIN,kc,{pe:.75,j:.04})}}
/* glowing cracks over the skin (the cinder kind): short branching walks over the rings of the body, laid a hair proud of the skin */
function cracks(o,D,cc,n,len){const S=D.segs.filter(q=>q.L.some(r=>r.mt===SKIN));if(!S.length)return;const core=mixc(cc,[1,.86,.42],.5),dim=shade(cc,.62);
 /* jagged lines of fire: each walks mostly on the slant over the skin, now and then turning, sometimes forking, wide at its start and thinning;
    a dim glow under a bright core */
 const draw=(q,path,w0)=>{const R=q.R,Lr=q.L;for(let p_=0;p_<path.length-1;p_++){const[a1,b1]=path[p_],[a2,b2]=path[p_+1],A=R[a1][b1],B=R[a2][b2],na=nrm(sub(A,Lr[a1].c)),nb=nrm(sub(B,Lr[a2].c)),dir=nrm(sub(B,A)),sd=nrm(cross(dir,na)),f=1-.6*p_/path.length;
   for(const[ww,dz,c_]of[[w0*2.1*f,.003,dim],[w0*f,.0045,core]]){const A2=add(A,mul(na,dz)),B2=add(B,mul(nb,dz)),w2=ww*(1-.6*(p_+1)/path.length)/f;o.quad(add(A2,mul(sd,ww)),add(B2,mul(sd,w2)),add(B2,mul(sd,-w2)),add(A2,mul(sd,-ww)),c_,GLOW,Lr[a1].k,Lr[a2].k,Lr[a2].k,Lr[a1].k,.06)}}};
 const walk=(q,i,j,steps,w0,depth)=>{const R=q.R,Lr=q.L,m=R.length,N=R[0].length,path=[[i,j]];let di=o.r()<.5?1:-1,dj=o.r()<.5?1:-1;
  for(let st=0;st<steps;st++){const r_=o.r(),ni=cl(i+(r_<.8?di:0),0,m-1),nj=(j+(r_>.2?dj:0)+N)%N;if(Lr[ni].mt!==SKIN||(ni===i&&nj===j))break;i=ni;j=nj;path.push([i,j]);if(o.r()<.22)dj=-dj;if(o.r()<.1)di=-di;
   if(depth<1&&st>0&&o.r()<.18)walk(q,i,j,Math.max(2,Math.floor(steps*.5)),w0*.6,depth+1)}
  if(path.length>1)draw(q,path,w0)};
 const B_=S.filter(q=>!q.face),F_=S.filter(q=>q.face);
 for(let c=0;c<n+5;c++){const fc=c>=n,P_=fc?F_:B_;if(!P_.length)continue;const q=P_[Math.floor(o.r()*P_.length)],m=q.R.length,N=q.R[0].length,i=1+Math.floor(o.r()*Math.max(1,m-2)),j=fc?Math.floor(N*lr(.3,.7,o.r())):Math.floor(o.r()*N);if(q.L[i].mt!==SKIN)continue;walk(q,i,j,fc?5:len,.0042*lr(.8,1.3,o.r())*(fc?.6:1),fc?1:0)}}
/* the front of a head of rings [dy,rx,rz,dz] at height dy (and at x, across the curve of the face) */
function headFront(rings,dy,x,hs,zc){let i=0;while(i<rings.length-2&&dy>rings[i+1][0])i++;const a=rings[i],b=rings[i+1],t=cl((dy-a[0])/(b[0]-a[0]),0,1),rx=lr(a[1],b[1],t),rz=lr(a[2],b[2],t),dz=lr(a[3],b[3],t),u=cl((x||0)/(rx*hs),-.95,.95);return zc+(dz+rz*Math.sqrt(1-u*u))*hs}
/* an orc's head: a heavy undershot jaw with tusks, a broad flat nose, a ridge of brow over small glowing eyes, long ears swept out and back,
   a topknot and a beard */
/* an orc's head: narrow at the temples and broad at the jaw, a heavy brow drawn down in a scowl over small glowing eyes, furrows across
   the brow, a short broad flat nose, an undershot jaw with its teeth bared and tusks up past the lip, long ears swept up and back, a
   ridge of hair to a topknot, a beard down the jaw */
const ORCROWS=[[-.07,.066,.034,.06,.0,2],[-.052,.084,.084,.07,.02,2.3],[-.028,.095,.108,.078,.02,2.5],[-.004,.1,.114,.085,.016,2.5],[.018,.099,.112,.09,.012,2.6],[.036,.1,.106,.093,.009,2.5],[.052,.102,.1,.095,.006,2.4],
 [.068,.102,.096,.097,.003,2.3],[.083,.097,.092,.099,0,2.2],[.097,.093,.09,.1,0,2.2],[.109,.091,.092,.1,0,2.2],[.121,.09,.097,.1,-.002,2.3],[.134,.088,.09,.1,-.004,2.2],[.148,.085,.084,.099,-.006,2.2],[.165,.08,.074,.096,-.009,2.2],[.184,.07,.058,.086,-.013,2.3],[.2,.05,.036,.066,-.017,2.3],[.211,.028,.018,.04,-.02,2]];
const ORCFEAT=[[.036,.096,.014,.009,-.017],[.034,.122,.03,.0065,.016],[.011,.115,.01,.006,.006],[0,.12,.004,.012,-.004],[.068,.066,.018,.014,.012],[.064,.03,.016,.014,-.006],[0,.024,.042,.024,.012],[.088,-.024,.014,.016,.01],[0,-.032,.034,.014,.01],[.08,.13,.012,.02,-.008],
 [0,.136,.06,.0035,-.0025],[0,.148,.06,.0035,-.002]];
function orcHead(o,D){const R=D.R,h=R.head,k=K('head'),sk=D.skin,hs=D.headS||1,E=D.eyeC||col('#ffa030'),hc=D.hairC||col('#1c1a18'),tk=D.tuskC||col('#e4dcc0'),at0=[0,h[1]-.045,h[2]-.02];
 const cr=D.crown||.88,rows=(D.rows||ORCROWS).map(r=>r[0]>.12?[.12+(r[0]-.12)*cr,r[1],r[2],r[3],r[4],r[5]]:r),H=headSurf({rows,feat:D.feat||ORCFEAT}),W=p=>add(at0,mul(p,hs)),A=(x,dy,off)=>W(H.at(x,dy,off||0));D.face=H;D.faceW=W;
 const kf=dy=>dy<-.06?K('neck','head',.75):k,Ys=rows.map(r=>r[0]),ph=o.hint;
 const HG=headMesh(o,H,headCols([.3,.52,.72,.9,1.06,1.22,1.4],[.45,.95,1.35]),Ys,W,(p,a,dy)=>{const x=Math.abs(p[0]),u=(x-.036)/.024,v=(dy-.097)/.014,dk=Math.sin(a)>.2?lr(.58,1,sm(.4,1.6,u*u+v*v)):1;return[shade(sk,(dy<-.05?.88:1)*dk),SKIN]},kf);
 /* the head's skin, for what is laid over it (cracks of fire) */if(D.segs)D.segs.push({face:1,R:HG,L:Ys.map(dy=>({c:W([0,dy,H.rowAt(dy)[4]]),k:kf(dy),mt:SKIN}))});
 /* the nose: a broad flat bridge, a blunt tip, wide flared nostrils */
 {o.hint=A(0,.075,-.02);const bs=D.noseS||1,nb0=A(0,.11,.0),M=A(0,.086,.008*bs),T=A(0,.064,.02*bs),U=A(0,.053,.016*bs),S=A(0,.047,.004);
  for(const s of[-1,1]){const BT=A(s*.014,.106,-.001),MS=A(s*.017,.083,.004*bs),TS=A(s*.022,.062,.014*bs),WG=A(s*.034,.055,.008),WB=A(s*.03,.046,.004),NS=A(s*.014,.05,.01*bs),BS=A(s*.028,.082,-.003),lit=s<0?1.05:.9;
   o.quad(nb0,M,MS,BT,shade(sk,lit*1.03),SKIN,k,k,k,k,.02);o.quad(M,T,TS,MS,shade(sk,lit),SKIN,k,k,k,k,.02);o.quad(BT,MS,WG,BS,shade(sk,lit*.9),SKIN,k,k,k,k,.02);o.tri(MS,TS,WG,shade(sk,lit*.95),SKIN,k);
   o.tri(T,TS,U,shade(sk,lit*.96),SKIN,k);o.tri(U,TS,NS,shade(sk,.6),SKIN,k);o.tri(TS,WG,NS,shade(sk,.68),SKIN,k);o.tri(U,NS,S,shade(sk,.5),SKIN,k);o.tri(WG,WB,NS,shade(sk,.58),SKIN,k)}}
 /* eyes: small, slanted, glowing, deep under the brow; the lid over each */
 for(const s of[-1,1]){const f=D.eyeS||1;o.hint=A(s*.036,.096,-.02);const ei=A(s*.02,.094,.002),et=A(s*.035,.101+.003*(f-1),.003),eo=A(s*.053,.1005,.001),eb=A(s*.037,.0905-.003*(f-1),.002);o.poly([ei,et,eo,eb],E,GLOW,k,0);
  const li=A(s*.02,.0985,.004),lm=A(s*.035,.104,.008),lo=A(s*.052,.103,.003),lb=A(s*.036,.1005,.006);o.tri(li,lm,lb,shade(sk,.8),SKIN,k);o.tri(lm,lo,lb,shade(sk,.74),SKIN,k)}
 /* the mouth: a wide dark line, its corners turned down; the lower teeth bared over the lip; tusks up from the jaw past the upper lip */
 {o.hint=A(0,.02,-.03);const mw=D.mouthW||1,mo=D.mouthOpen||0,ML=[];for(let i=0;i<=6;i++){const t=i/6*2-1,x=t*.052*mw,dy=.022-.012*Math.pow(Math.abs(t),2.2)-.002*mo;ML.push([A(x,dy,.002+.004*(1-t*t)),(.003+.004*mo*(1-t*t))*hs,.004*hs])}strip(o,ML,[0,1,0],[0,0,1],col('#2a1410'),SKIN,k,{j:0});
  /* the heavy upper lip over it, drooping at the corners */const UL=[];for(let i=0;i<=6;i++){const t=i/6*2-1,x=t*.05*mw,dy=.03-.012*Math.pow(Math.abs(t),2.2);UL.push([A(x,dy,.004+.004*(1-t*t)),.006*hs,.006*hs])}strip(o,UL,[0,1,0],[0,0,1],shade(sk,.96),SKIN,k,{j:.03});
  const nt=D.teeth===undefined?4:D.teeth;for(let i=0;i<nt;i++){const t=(i+.5)/nt*2-1,x=t*.03*mw,b=A(x,.011,.007+.003*(1-t*t)),tw=.0115*hs,th_=(.013+.002*((i+1)%2))*hs;box(o,xf(add(b,[0,th_/2,0]),-.12,t*.35,0),tw,th_,.008*hs,shade(tk,.94+.08*(i%2)),EYE,k,{tp:.75})}
  if(D.fangs)for(const s_ of[-1,1]){const b=A(s_*.027*mw,.028,.009);box(o,xf(add(b,[0,-.008*hs,0]),.1,0,PI),.009*hs,.016*hs,.008*hs,shade(tk,1.02),EYE,k,{tp:.35})}
  /* the lower lip, thick and thrust forward under the teeth */const LL=[];for(let i=0;i<=6;i++){const t=i/6*2-1,x=t*.046*mw,dy=.008-.006*Math.pow(Math.abs(t),2);LL.push([A(x,dy,.006+.005*(1-t*t)),.0065*hs,.007*hs])}strip(o,LL,[0,1,0],[0,0,1],shade(sk,1.02),SKIN,k,{j:.03});
  const tl=D.tuskL||1;for(const s of[-1,1]){const x=s*.05*mw,b0=A(x,.004,.006),up=[s*.18,1,.25],L1=add(b0,mul(nrm(up),.04*tl*hs)),L2=add(b0,add(mul(nrm(up),.07*tl*hs),[s*.006*hs,0,.004*hs]));o.hint=null;
   loft(o,[{c:b0,rx:.012*hs*tl,rz:.012*hs*tl,k,cc:shade(tk,.9),mt:EYE},{c:L1,rx:.009*hs*tl,rz:.01*hs*tl,k,cc:tk,mt:EYE},{c:L2,rx:.0015,rz:.0015,k,cc:shade(tk,1.06),mt:EYE}],{n:5,j:.03})}}
 /* ears: long and pointed, swept up and back; a hollow in each */
 if(D.ears!==false){const eL=D.earL||1;for(const s of[-1,1]){o.hint=null;const b0=A(s*.095,.112,-.004),b1=A(s*.098,.064,-.004),bb=add(A(s*.1,.088,-.004),[0,0,-.022*hs]),t=add(b0,[s*.082*eL*hs,.066*eL*hs,-.08*eL*hs]),m=add(lerp(b0,t,.45),[s*.006*hs,.012*hs,.016*hs]),m2=add(lerp(b1,t,.5),[s*.004*hs,-.004*hs,.004*hs]),ic=add(lerp(lerp(b0,b1,.5),t,.32),[s*.01*hs,0,.008*hs]);
  const ec=D.earC?(typeof D.earC==='string'?col(D.earC):D.earC):sk;o.tri(b0,m,ic,shade(ec,1.0),SKIN,k);o.tri(m,t,ic,shade(ec,.92),SKIN,k);o.tri(t,m2,ic,shade(ec,.8),SKIN,k);o.tri(m2,b1,ic,shade(ec,.74),SKIN,k);o.tri(b1,b0,ic,shade(ec,.6),SKIN,k);
  o.tri(b0,t,m,shade(sk,.95),SKIN,k);o.tri(b0,bb,t,shade(sk,.86),SKIN,k);o.tri(bb,b1,m2,shade(sk,.78),SKIN,k);o.tri(bb,m2,t,shade(sk,.82),SKIN,k)}}
 /* the hair: a ridge from the brow over the crown to a knot bound with leather, its tail sprayed up and back */
 if(D.topknot!==false){o.hint=W([0,.12,-.01]);const top=rows[rows.length-1],RP=[];for(const dy of[.148,.165,.182,.198])RP.push([H.P(PI/2,dy),H.N(PI/2,dy)]);RP.push([[0,top[0]+.008,top[4]],[0,1,0]]);for(const dy of[.198,.18])RP.push([H.P(-PI/2,dy),H.N(-PI/2,dy)]);
  const w=.017,hh_=.013,X=[1,0,0],Q=RP.map(([p,nn])=>[W(add(p,mul(X,-w))),W(add(add(p,mul(nn,hh_)),mul(X,-w*.45))),W(add(add(p,mul(nn,hh_)),mul(X,w*.45))),W(add(p,mul(X,w)))]);
  for(let i=0;i<Q.length-1;i++)for(let j=0;j<3;j++)o.quad(Q[i][j],Q[i+1][j],Q[i+1][j+1],Q[i][j+1],shade(hc,j===1?1:j===0?.9:.8),HAIR,k,k,k,k,.05);
  const kn=W([0,top[0]+.03,top[4]-.022]),bd=D.bandC||col('#8a5a30');lump(o,xf(kn),.027*hs,.024*hs,.027*hs,10,hc,HAIR,k,{j:.06});loft(o,[{c:add(kn,[0,.014*hs,0]),rx:.019*hs,rz:.019*hs,k,cc:bd,mt:LEATH},{c:add(kn,[0,.026*hs,-.002*hs]),rx:.018*hs,rz:.018*hs,k,cc:bd,mt:LEATH}],{n:7});
  for(let i=0;i<5;i++){const a_=(i-2)*.5,d=nrm([Math.sin(a_)*.6,1,-.5-.3*Math.abs(Math.cos(a_))]),b0=add(kn,[0,.03*hs,-.002*hs]),L_=(.06+.02*o.r())*hs;loft(o,[{c:b0,rx:.012*hs,rz:.012*hs,k,cc:hc,mt:HAIR},{c:add(b0,add(mul(d,L_*.5),[0,.006*hs,0])),rx:.009*hs,rz:.009*hs,k,cc:shade(hc,1.08),mt:HAIR},{c:add(b0,add(mul(d,L_),[0,-.022*hs,-.012*hs])),rx:.002,rz:.002,k,cc:shade(hc,1.15),mt:HAIR}],{n:4,j:.05})}}
 if(D.beard)bruteBeard(o,D,H,W,k);
 if(D.browHair)for(const s of[-1,1]){const bc=D.beardC||hc,pts=[[A(s*.012,.116,.012),.008*hs,.008*hs],[A(s*.032,.124,.014),.011*hs,.01*hs],[A(s*.056,.128,.01),.01*hs,.009*hs],[A(s*.076,.13,.004),.006*hs,.006*hs]];strip(o,pts,[0,1,0],[0,0,1],bc,HAIR,k,{j:.06})}
 o.hint=ph}
/* an orc's or a troll's beard: a shell from the sideburns down the jaw, thick, its hem hanging in long jagged points, longest at the
   chin; braids for some */
function bruteBeard(o,D,H,W,k){const bc=D.beardC||D.hairC||col('#2a2420'),bl=D.beard,hs=D.headS||1,n=20,a0=-.2,a1=PI+.2,ph=o.hint,Y0=D.beardY0||-.036;
 const topY=a=>{const x=Math.abs(Math.cos(a))*.1,s=Math.sin(a);if(s<0)return .095;return lr(-.004,.02,sm(.02,.07,x))+lr(0,.07,sm(.078,.1,x))},V=[0,.3,.6,1],
  th=(a,v)=>{const fr=sm(.1,1,Math.sin(a));return lr(.002,.007+.012*fr,sm(0,.45,v))*Math.min(1.3,bl)},Pp=(a,dy,t)=>add(H.P(a,dy),mul(H.N(a,dy),t));
 const G=V.map((v,i)=>{const row=[];for(let j=0;j<=n;j++){const a=lr(a0,a1,j/n),zz=i===0&&j>0&&j<n?(j%2?.013:-.004)*sm(.05,.6,Math.abs(Math.cos(a))+.3):0,dy=lr(topY(a)+zz,Y0,v);row.push(Pp(a,dy,th(a,v)+(i===0&&j%2?.003:0)))}return row});
 /* below the jaw the beard falls as a curtain: straight down from the jawline, longest at the chin, its hem in points */
 const L=G[G.length-1],H1=[],H2=[],tuck=[];for(let j=0;j<=n;j++){const a=lr(a0,a1,j/n),fr=Math.max(0,Math.sin(a)),c_=Math.pow(fr,4),jg=j%2?1:0,hl=(.014+.095*c_*bl)*(jg?1:.66)+o.r()*.008,b=L[j],tx=1-.3*sm(.2,1,fr);
  H1.push(add([b[0]*lr(1,tx,.5),b[1],b[2]],[0,-hl*.45,.003*c_]));H2.push(add([b[0]*tx,b[1],b[2]],[0,-hl,(.006*c_-.004)*(jg?1:.5)]));tuck.push(add(H.P(a,Y0-.03),[0,.004,-.004]))}
 const GG=G.concat([H1,H2]).map(r=>r.map(W)),TK=tuck.map(W);
 o.hint=c_=>{const q=sub(c_,W([0,0,0]));return W([0,q[1]/hs+.02,-.02])};
 for(let i=0;i<GG.length-1;i++)for(let j=0;j<n;j++){const v=i/(GG.length-1);o.quad(GG[i][j],GG[i+1][j],GG[i+1][j+1],GG[i][j+1],shade(bc,lr(1.06,.82,v)*(j%2?.94:1.04)),HAIR,k,k,k,k,.06)}
 const B=GG[GG.length-1];for(let j=0;j<n;j++)o.quad(B[j],TK[j],TK[j+1],B[j+1],shade(bc,.72),HAIR,k,k,k,k,.04);
 if(D.braids)for(const s of[-1,1]){const b0=W(add(Pp(s>0?1.25:PI-1.25,Y0,.02),[0,-.03,0]));loft(o,[{c:b0,rx:.014,rz:.014,k,cc:bc,mt:HAIR},{c:add(b0,[0,-.07,.012]),rx:.012,rz:.012,k,cc:shade(bc,.9),mt:HAIR},{c:add(b0,[0,-.13,.016]),rx:.008,rz:.008,k,cc:bc,mt:HAIR}],{n:5,cap1:.01});lump(o,xf(add(b0,[0,-.12,.016])),.013,.011,.013,6,D.beadC||col('#b09060'),MET(.4),k)}
 o.hint=ph}

/* the orcs' and trolls' beards: a mass laid over the jaw from ear to ear (mutton-chops down the cheeks, under the lower lip in front),
   deepest at the chin, its lower edge broken into jagged tufts; braids with beads for some; brows of hair */
function orcTufts(o,D,F,y,zc,hs,hc,k){if(!(D.beard&&D.tufts))return;const bc=D.beardC||hc,bl=D.beard,V=[];
 for(let i=0;i<=10;i++){const a=lr(-.12,PI+.12,i/10),s=Math.sin(a),c=Math.cos(a),fr=sm(.2,1,s),xr=c*.1*hs;
  for(const[dy,rr,dd]of[[lr(.085,-.004,Math.pow(fr,.7)),1.0,.004],[lr(.05,-.026,fr),1.06,.008],[lr(.0,-.06-.03*bl,fr),1.04,.004],[lr(-.03,-.075-.07*bl,fr),.55+.25*(1-fr),-.01]]){const x=xr*rr;V.push([x,y+dy*hs,(s>.15?F(Math.max(-.05,dy),x*.95):zc+s*.1*hs)+dd*hs])}}
 V.push([0,y-.02*hs,zc+.02*hs]);for(const f of hullPts(V))o.tri(f[0],f[1],f[2],o.jit(shade(bc,lr(.82,1.08,o.r())),.05),HAIR,k);
 for(let i=0;i<11;i++){const t=i/10,a=lr(.15,PI-.15,t),c_=1-Math.abs(t*2-1),x=Math.cos(a)*lr(.09,.03,Math.pow(c_,1.3))*hs,dy0=lr(-.02,-.06-.06*bl,Math.pow(c_,.8)),b0=[x,y+dy0*hs,F(Math.max(-.05,dy0),x)-(.012+.02*(1-c_))*hs],
  L_=(.025+.05*c_*bl)*hs*lr(.8,1.2,o.r()),d=nrm([Math.cos(a)*.3,-1,.25]),w=(.022+.012*c_)*hs,tc=shade(bc,lr(.84,1.06,o.r()));
  loft(o,[{c:b0,rx:w,rz:w*.7,k,cc:tc,mt:HAIR},{c:add(b0,mul(d,L_)),rx:.003,rz:.003,k,cc:shade(tc,1.08),mt:HAIR}],{n:4})}
 if(D.braids)for(const s of[-1,1]){const b0=[s*.035*hs,y-.06*hs,F(-.05,0)-.01];loft(o,[{c:b0,rx:.014,rz:.014,k,cc:bc,mt:HAIR},{c:add(b0,[0,-.07,.01]),rx:.012,rz:.012,k,cc:shade(bc,.9),mt:HAIR},{c:add(b0,[0,-.13,.012]),rx:.008,rz:.008,k,cc:bc,mt:HAIR}],{n:5,cap1:.01});lump(o,xf(add(b0,[0,-.12,.012])),.013,.011,.013,6,D.beadC||col('#b09060'),MET(.4),k)}
 if(D.browHair)for(const s of[-1,1]){const x=s*.045*hs,b0=[x,y+.122*hs,F(.122,x)+.004];loft(o,[{c:b0,rx:.034*hs,rz:.012*hs,k,cc:bc,mt:HAIR},{c:add(b0,[s*.05*hs,.014*hs,-.03*hs]),rx:.003,rz:.003,k,cc:shade(bc,1.06),mt:HAIR}],{n:4,side:[0,1,0],fwd:[0,0,1]})}}
/* a flap of leather or cloth from the belt: centred on angle a0 (front pi/2, back -pi/2), hw half-width in radians; jagged hem */
function flap(o,D,cc,a0,hw,y0,y1,opt={}){const n=opt.n||6,m=4,Rw=[],fl=opt.fl||.05,T_=D.trunk,mt=opt.mt===undefined?LEATH:opt.mt;
 for(let i=0;i<m;i++){const t=i/(m-1),y=lr(y0,y1,t),tr=T_(Math.max(y0,D.R.hips[1]-.04)),row=[];for(let j=0;j<=n;j++){const a=a0-hw+2*hw*j/n;let yy=y;if(i===m-1){yy+=(j%2?(opt.zz||.06):0)+o.r()*.025;if(opt.point)yy-=(1-Math.abs(j/n*2-1))*opt.point}
   row.push([Math.cos(a)*(tr[0]+.012+fl*t),yy,tr[2]+Math.sin(a)*(tr[1]+.012+fl*t)])}Rw.push(row)}
 rows(o,Rw,cc,mt,(p,i)=>{const t=i/(m-1);return t<.01?K('hips'):K('hips',p[0]>0?'legR':'legL',t*(opt.sway||.75)*sm(.0,.08,Math.abs(p[0])+.04))},{j:.06,ccf:(i)=>shade(cc,1-.05*i)})}
/* a big axe: a long hafted single blade, a spike behind; held a third of the way up the haft */
function wAxe(o,opt={}){const k=[0],wd=opt.wood||col('#5e4028'),hb=opt.head||STEEL,eg=opt.edge||shade(hb,1.15),emt=opt.edgeMt===undefined?EYE:opt.edgeMt,L0=opt.butt||-.42,L1=opt.top||.82;
 loft(o,[{c:[0,L0,0],rx:.022,rz:.022,k,cc:shade(wd,.85),mt:LEATH},{c:[0,(L0+L1)/2,0],rx:.024,rz:.024,k,cc:wd,mt:LEATH},{c:[0,L1+.05,0],rx:.022,rz:.022,k,cc:wd,mt:LEATH}],{n:6,cap0:0,cap1:0,j:.06});
 for(const y of[-.08,.08])loft(o,[{c:[0,y-.04,0],rx:.027,rz:.027,k,cc:col('#3a2a1c'),mt:LEATH},{c:[0,y+.04,0],rx:.027,rz:.027,k,cc:col('#3a2a1c'),mt:LEATH}],{n:6});
 /* the head: a socket, a broad crescent blade forward (+z), a spike back */const hy=L1-.06,bh=opt.bh||.26,bw=opt.bw||.22;
 box(o,p=>add([0,hy,0],p),.05,.13,.07,shade(hb,.75),MET(.5),k,{tp:.9});
 const blade=[[0,-.035],[.06,-.07],[bw*.8,-bh*.55],[bw,-bh*.2],[bw*1.05,bh*.15],[bw*.85,bh*.48],[.06,.07],[0,.04]];slab(o,blade.map(p=>[p[1],p[0]]),.022,p=>[p[2],hy+p[0],.03+p[1]],hb,EYE,k,{bv:.18,ct:hb,cs:eg});
 /* the edge picked out */for(let i=2;i<5;i++){const a=blade[i],b=blade[i+1];o.quad([.0115,hy+a[1],.03+a[0]],[.0115,hy+b[1],.03+b[0]],[.0115,hy+b[1]*.96,.03+b[0]-.025],[.0115,hy+a[1]*.96,.03+a[0]-.025],eg,emt,k,k,k,k);o.quad([-.0115,hy+a[1],.03+a[0]],[-.0115,hy+a[1]*.96,.03+a[0]-.025],[-.0115,hy+b[1]*.96,.03+b[0]-.025],[-.0115,hy+b[1],.03+b[0]],eg,emt,k,k,k,k)}
 loft(o,[{c:[0,hy,-.03],rx:.024,rz:.03,k,cc:shade(hb,.85),mt:MET(.6)},{c:[0,hy-.02,-.14],rx:.004,rz:.004,k,cc:shade(hb,.85),mt:MET(.6)}],{n:5,side:[1,0,0],fwd:[0,1,0]});
 lump(o,xf([0,L1+.06,0]),.026,.02,.026,8,shade(hb,.8),MET(.5),k)}
/* an orcish blade: broad and heavy, a clipped tip and notches along the back */
function wCleaver(o,opt={}){const k=[0],L=opt.len||.78,bc=opt.blade||STEEL,eg=shade(bc,1.15),th=.012,N=6,emt=opt.edgeMt===undefined?EYE:opt.edgeMt;
 for(let i=0;i<N;i++){const t0=i/N,t1=(i+1)/N,y0=.07+t0*L,y1=.07+t1*L,w0=lr(.05,.07,t0),w1=lr(.05,.07,t1),c0=t0>.8?(t0-.8)/.2:0,c1=t1>.8?(t1-.8)/.2:0;
  const A=[[th,y0,-.03],[0,y0,-.035],[-th,y0,-.03],[-th*.5,y0,w0*(1-c0*.6)],[th*.5,y0,w0*(1-c0*.6)]],B=[[th,y1,-.03+c1*.05],[0,y1,-.035+c1*.05],[-th,y1,-.03+c1*.05],[-th*.5,y1,w1*(1-c1*.6)],[th*.5,y1,w1*(1-c1*.6)]];
  o.quad(A[0],B[0],B[4],A[4],bc,EYE,k,k,k,k,.04);o.quad(A[2],A[3],B[3],B[2],shade(bc,.9),EYE,k,k,k,k,.04);o.quad(A[4],B[4],B[3],A[3],eg,emt,k,k,k,k,.03);o.quad(A[0],A[1],B[1],B[0],shade(bc,.8),MET(.6),k,k,k,k);o.quad(A[1],A[2],B[2],B[1],shade(bc,.8),MET(.6),k,k,k,k);
  if(i%2===1)o.tri([0,y0,-.036],[0,(y0+y1)/2,-.012],[0,y1,-.036],shade(bc,.5),MET(.4),k)}
 const yt=.07+L;o.poly([[th,yt,.02],[-th,yt,.02],[-th*.5,yt,.028],[th*.5,yt,.028]],eg,EYE,k);
 box(o,p=>add([0,.058,0],p),.04,.03,.2,opt.guard||col('#4a4440'),MET(.4),k,{tp:.85});loft(o,[{c:[0,-.1,0],rx:.02,rz:.02,k,cc:WRAP,mt:LEATH},{c:[0,.045,0],rx:.018,rz:.018,k,cc:WRAP,mt:LEATH}],{n:6,j:.08});lump(o,xf([0,-.115,0]),.028,.024,.028,8,opt.guard||col('#4a4440'),MET(.4),k)}

/* an orc: bare-chested and heavy, crossed straps with a ring where they meet, a spiked pauldron on the shoulder away from the weapon,
   bracers studded with spikes, a wide belt with a six-sided buckle and teeth hung from it, a tattered loincloth, legs bound in wraps
   with fur at the top */
function dressOrc(o,D,c){const R=D.R,sk=c('skin');D.skin=sk;D.hairC=c('hair');D.beardC=c('beard');D.eyeC=c('eye');D.beard=D.beard||.8;
 D.torsoCov=[];D.armCov=[];const br=c('bracer');
 D.foreCov=[{t0:.2,t1:.3,cc:shade(br,.72),mt:LEATH,th:.02},{t0:.3,t1:.78,cc:br,mt:LEATH,th:.016},{t0:.78,t1:.86,cc:c('rim'),mt:MET(.45),th:.02}];
 const wr=c('wrap'),wr2=shade(wr,.78);D.thighCov=[];D.shinCov=[{t0:.08,t1:.2,cc:c('fur'),mt:FUR,th:.036,zig0:.02},{t0:.2,t1:.34,cc:wr,mt:LEATH,th:.02},{t0:.34,t1:.42,cc:wr2,mt:LEATH,th:.022},{t0:.42,t1:.56,cc:wr,mt:LEATH,th:.02},{t0:.56,t1:.64,cc:wr2,mt:LEATH,th:.022},{t0:.64,t1:1,cc:c('boot'),mt:LEATH,th:.02}];
 D.handC=sk;D.handMt=SKIN;D.bootC=c('boot');D.handS=D.handS||1.3;D.footL=1.12;
 manBody(o,D);muscles(o,D,sk,{s:1.0});orcHead(o,D);
 if(D.cracks)cracks(o,D,c('crack'),D.cracks,7);
 /* one strap from the pauldron's shoulder across the chest to the far hip, an iron ring on it */const st=c('strap'),a0=[-.21,R.chest[1]+.21],b0=[.2,R.hips[1]+.07];strap(o,D,st,a0,b0,{w:.075});
 {const rx_=lr(a0[0],b0[0],.3),ry_=lr(a0[1],b0[1],.3),rz_=D.surfZ?D.surfZ(rx_,ry_,1)+.024:D.trunk(ry_)[1]+.03;loft(o,Array.from({length:9},(_,j)=>{const a=j/8*TAU;return{c:[rx_+Math.cos(a)*.04,ry_+Math.sin(a)*.04,rz_],rx:.01,rz:.01,k:K('chest'),cc:c('rim'),mt:MET(.5)}}),{n:4,side:[0,0,1],fwd:[1,0,0]})}
 /* the pauldron: a great rounded shell (leather or iron) over the shoulder, rimmed in iron, riveted, spiked */pauldron(o,D,-1,'steel',D.pk==='wood'?c('pad'):c('steel'),{sz:1.38,trim:c('rim'),spikes:3,spikeC:shade(c('rim'),1.15),rivets:1,mt:D.pk==='wood'?LEATH:undefined});
 /* spikes on the bracers */for(const s_ of[1,-1]){const S_=s_>0?'R':'L',E=R['fore'+S_],W=R['hand'+S_];for(const t of[.4,.62]){const p_=lerp(E,W,t),b0=add(p_,[s_*.07,0,0]);loft(o,[{c:b0,rx:.014,rz:.014,k:K('fore'+S_),cc:c('rim'),mt:MET(.55)},{c:add(b0,[s_*.045,.01,0]),rx:.002,rz:.002,k:K('fore'+S_),cc:c('rim'),mt:MET(.55)}],{n:5,side:[0,0,1],fwd:[0,1,0]})}}
 /* the loincloth in strips: a dark cloth under, strips of leather and cloth over it, front and back longest, each hem in points */{const cl_=c('cloth'),y0=R.hips[1]+.03,dk=shade(cl_,.68);
  flap(o,D,dk,PI/2,.95,y0,R.hips[1]-.36,{zz:.06,point:.03,fl:.06,n:8});flap(o,D,dk,-PI/2,.95,y0,R.hips[1]-.34,{zz:.06,fl:.06,n:8});
  const F_=[[-.62,-.3,.9],[-.31,-.38,1.06],[0,-.44,1],[.31,-.37,.86],[.62,-.29,1.04]],B_=[[-.5,-.33,.92],[0,-.4,1.02],[.5,-.34,.86]];
  for(const[da,ln,sh]of F_)flap(o,D,shade(cl_,sh),PI/2+da,.17,y0+.004,R.hips[1]+ln,{zz:.04,point:.06,fl:.05+Math.abs(da)*.02,n:3,sway:.8});
  for(const[da,ln,sh]of B_)flap(o,D,shade(cl_,sh*.92),-PI/2+da,.24,y0+.004,R.hips[1]+ln,{zz:.04,point:.06,fl:.055,n:3,sway:.8});
  for(const a_ of[0,PI])flap(o,D,shade(cl_,.8),a_,.45,y0,R.hips[1]-.2,{zz:.05,fl:.05,n:5})}
 if(D.furCollar)for(const a_ of[PI/2,-PI/2])flap(o,D,c('fur'),a_,.62,R.hips[1]+.05,R.hips[1]-.02,{zz:.03,fl:.03,mt:FUR});
 const T_=D.trunk(R.hips[1]+.03);belt(o,D,R.hips[1]+.03,c('belt'),{rx:T_[0]+.02,rz:T_[1]+.02,h:.07});
 /* the six-sided buckle */slab(o,Array.from({length:6},(_,i)=>[Math.cos(i/6*TAU)*.06,Math.sin(i/6*TAU)*.052]),.02,p=>add([0,R.hips[1]+.03,T_[1]+.03],p),c('rim'),MET(.5),K('hips'),{bv:.25});
 /* teeth hung from the belt */for(let i=0;i<5;i++){const a=lr(.95,2.2,i/4),x=Math.cos(a)*(T_[0]+.03),z=Math.sin(a)*(T_[1]+.03),y=R.hips[1]-.0;loft(o,[{c:[x,y,z],rx:.011,rz:.011,k:K('hips'),cc:c('tooth'),mt:EYE},{c:[x,y-.08-.02*(i%2),z+.01],rx:.002,rz:.002,k:K('hips'),cc:c('tooth'),mt:EYE}],{n:5})}
 if(D.furCollar)furCollar(o,D,c('fur'),{w:1.25});
 if(D.ice)iceShards(o,D,c('ice'),D.ice)}
/* shards of ice on the shoulders and back (the frost kind) */
function iceShards(o,D,cc,n){const R=D.R;for(let i=0;i<n;i++){const s=i%2?1:-1,a=o.r(),p=[s*lr(.08,.26,a),R.chest[1]+lr(.08,.2,o.r()),-lr(.06,.14,o.r())],d=nrm([s*.4,1,-.6]),l=lr(.06,.13,o.r());
 loft(o,[{c:p,rx:.022,rz:.022,k:K('chest'),cc,mt:EYE},{c:add(p,mul(d,l)),rx:.002,rz:.002,k:K('chest'),cc:shade(cc,1.1),mt:EYE}],{n:4,side:[1,0,0],fwd:[0,0,1]})}}


/* ---------------- trolls ---------------- */
/* a great open hand: a heavy palm, four thick fingers of two joints curled a little, a thumb, claws */
function clawHand(o,W,s,cc,mt,k,D){const sc=D.handS||1,cw=D.clawC||col('#3a342c'),at=add(W,[s*.01*sc,-.055*sc,.01*sc]);box(o,xf(at,0,0,s*.08,sc),.09,.1,.1,cc,mt,k,{tp:.9,j:.04});
 for(let i=0;i<4;i++){const z=lr(.04,-.036,i/3)*sc,b0=add(at,[s*.004*sc,-.05*sc,z]),b1=add(b0,[s*.004*sc,-.06*sc,.012*sc]),b2=add(b1,[s*-.004*sc,-.045*sc,.028*sc]);
  loft(o,[{c:b0,rx:.016*sc,rz:.017*sc,k,cc,mt},{c:b1,rx:.014*sc,rz:.015*sc,k,cc,mt},{c:b2,rx:.011*sc,rz:.012*sc,k,cc:shade(cc,.95),mt}],{n:5,j:.05});loft(o,[{c:b2,rx:.009*sc,rz:.009*sc,k,cc:cw,mt:EYE},{c:add(b2,[0,-.03*sc,.02*sc]),rx:.002,rz:.002,k,cc:cw,mt:EYE}],{n:4})}
 const t0=add(at,[s*-.04*sc,-.01*sc,.045*sc]);loft(o,[{c:t0,rx:.017*sc,rz:.017*sc,k,cc,mt},{c:add(t0,[s*-.02*sc,-.05*sc,.03*sc]),rx:.012*sc,rz:.012*sc,k,cc,mt},{c:add(t0,[s*-.02*sc,-.08*sc,.05*sc]),rx:.003,rz:.003,k,cc:cw,mt:EYE}],{n:5})}
/* a bare foot, broad and long-toed, with claws */
function bareFoot(o,A,s,D,k){const c=D.skin,cw=D.clawC||col('#3a342c'),fx=A[0]+s*.004,y=A[1],ln=D.footL||1,w=D.footW||1;
 loft(o,[{c:[fx,y-.05,-.08*ln],rx:.05*w,rz:.04,k,cc:c,mt:SKIN},{c:[fx,y-.03,-.02],rx:.06*w,rz:.065,k,cc:c,mt:SKIN},{c:[fx,y-.055,.08*ln],rx:.07*w,rz:.04,k,cc:c,mt:SKIN},{c:[fx,y-.07,.12*ln],rx:.07*w,rz:.022,k,cc:shade(c,.92),mt:SKIN}],{n:8,side:[1,0,0],fwd:[0,1,0],cap0:.01,j:.04});
 for(let i=0;i<4;i++){const x=fx+lr(-.05,.05,i/3)*w,b0=[x,y-.07,.12*ln];loft(o,[{c:b0,rx:.017*w,rz:.014,k,cc:c,mt:SKIN},{c:add(b0,[0,-.005,.05*ln]),rx:.014*w,rz:.012,k,cc:shade(c,.95),mt:SKIN}],{n:5,side:[1,0,0],fwd:[0,1,0],t:[0,0,1]});loft(o,[{c:add(b0,[0,-.005,.05*ln]),rx:.009,rz:.008,k,cc:cw,mt:EYE},{c:add(b0,[0,-.02,.085*ln]),rx:.002,rz:.002,k,cc:cw,mt:EYE}],{n:4,side:[1,0,0],fwd:[0,1,0]})}}
/* a frame: p in local axes ax, ay, az about the point at */
const frame=(at,ax,ay,az)=>p=>add(add(add(at,mul(ax,p[0])),mul(ay,p[1])),mul(az,p[2]));
/* a pauldron of stone: three slabs stacked down the shoulder, each tilted further out */
function stonePauldron(o,D,s,cc,opt={}){const R=D.R,S_=s>0?'R':'L',A=R['arm'+S_],sz=opt.sz||1,mt=opt.mt===undefined?SKIN:opt.mt,top=opt.top?opt.top:shade(cc,1.15);
 /* three slabs of stone laid like shingles over the shoulder, each thick at its edge, the top ones the largest */
 const at=add(A,[s*.02*sz,.05*sz,-.005]);
 for(let i=0;i<3;i++){const k=K('chest','arm'+S_,.3+.22*i),dy=-i*.075*sz,r0=(.16-.02*i)*sz,RR=[.35,.78,1,1.05,.94],YY=[.06,.046,.012,-.028,-.04],L=[];
  for(let j=0;j<5;j++){const e=j>=3;L.push({c:add(at,[s*(.035*i+.008*j)*sz,YY[j]*sz+dy,0]),rx:r0*RR[j],rz:(r0+.022*sz)*RR[j],k,cc:j===4?shade(cc,.62):e?shade(cc,.8-.05*i):mixc(top,cc,j/3*.7+.15*i),mt})}
  loft(o,L,{n:8,arc:[s>0?-PI*.64:PI*.36,s>0?PI*.64:PI*1.64],side:[1,0,0],fwd:[0,0,1],j:.09,jr:.07,open:1})}}
/* knobs of stone (or ice, or embers) grown out of the back and shoulders */
function stoneKnobs(o,D,cc,n,opt={}){const R=D.R;for(let i=0;i<n;i++){const s=i%2?1:-1,y=R.chest[1]+lr(-.1,.1,o.r()),t_=D.trunk(y),x=s*lr(.04,.85,o.r())*t_[0],u=x/t_[0],z=t_[2]-t_[1]*Math.sqrt(Math.max(0,1-u*u))*.9;
  lump(o,xf([x,y,z],o.r()*.8,o.r()*3,o.r()*.8),lr(.045,.075,o.r())*(opt.sz||1),lr(.04,.065,o.r())*(opt.sz||1),lr(.045,.07,o.r())*(opt.sz||1),11,cc,opt.mt===undefined?SKIN:opt.mt,K('chest'),{lit:1,pe:.6,jag:.15,top:opt.top})}}
/* a bracer of stone (or iron): a slab on the outer forearm, bound on with the bands */
function slabBracer(o,D,s,cc,opt={}){const R=D.R,S_=s>0?'R':'L',E=R['fore'+S_],W=R['hand'+S_],k=K('fore'+S_),ab=D.armB||1;
 const ay=nrm(sub(W,E)),az=nrm(cross([s,0,0],ay)),ax=nrm(cross(ay,az)),at=add(lerp(E,W,.5),mul(ax,.046*ab));
 box(o,frame(at,ax,ay,az),.05,len(sub(W,E))*.82,.1*ab*.6,cc,opt.mt===undefined?SKIN:opt.mt,k,{tp:.85,j:.05});
 if(opt.studs)for(const t of[-.25,.05,.3])lump(o,xf(add(at,add(mul(ax,.03),mul(ay,t*len(sub(W,E)))))),.014,.014,.014,7,shade(cc,1.25),opt.mt===undefined?SKIN:opt.mt,k)}
/* ice grown in shards out of the back and shoulders */
function iceCrust(o,D,cc,n){const R=D.R;for(let i=0;i<n;i++){const s=i%2?1:-1,y=R.chest[1]+lr(-.04,.22,o.r()),t_=D.trunk(y),x=s*lr(.1,.95,o.r())*t_[0],u=x/t_[0],z=t_[2]-t_[1]*Math.sqrt(Math.max(0,1-u*u))*.85,p=[x,y,z],d=nrm([s*lr(.2,.7,o.r()),lr(.6,1,o.r()),-lr(.3,.8,o.r())]),l=lr(.07,.16,o.r()),w=lr(.022,.036,o.r());
  loft(o,[{c:p,rx:w,rz:w,k:K('chest'),cc:shade(cc,.92),mt:EYE},{c:add(p,mul(d,l*.7)),rx:w*.8,rz:w*.8,k:K('chest'),cc,mt:EYE},{c:add(p,mul(d,l)),rx:.002,rz:.002,k:K('chest'),cc:shade(cc,1.08),mt:EYE}],{n:4,side:[1,0,0],fwd:[0,0,1]})}}
/* a troll: huge in the shoulders and arms, a head low and forward on no neck, a heavy jaw with tusks, small glowing eyes under a shelf of
   brow; bare but for a loincloth, a strap across the chest from the pauldron, banded bracers; one hand a fist round the club, the
   other open and clawed; bare feet */
function dressTroll(o,D,c){const R=D.R,sk=c('skin');D.skin=sk;D.eyeC=c('eye');D.beardC=c('beard');D.hairC=c('beard');D.clawC=c('claw');D.tuskC=c('bone');
 D.torsoCov=[];D.armCov=[];const bd=c('band'),bd2=shade(bd,.74);
 D.foreCov=[{t0:.2,t1:.3,cc:bd,mt:LEATH,th:.03},{t0:.3,t1:.35,cc:bd2,mt:LEATH,th:.034},{t0:.62,t1:.67,cc:bd2,mt:LEATH,th:.034},{t0:.67,t1:.79,cc:bd,mt:LEATH,th:.03}];
 if(D.furTrim)D.foreCov=[{t0:.14,t1:.2,cc:c('fur'),mt:FUR,th:.044,zig0:.025},...D.foreCov,{t0:.79,t1:.84,cc:c('fur'),mt:FUR,th:.04,zig1:.02}];
 D.thighCov=[];D.shinCov=[];D.handC=sk;D.handMt=SKIN;D.handS=1.65;D.footL=1.3;D.footW=1.3;
 D.handF=(o_,W,s,cc,mt,k,D_)=>s>0?fist(o_,W,s,cc,mt,k,D_):clawHand(o_,W,s,cc,mt,k,D_);D.footF=(o_,A,s,D_,k)=>bareFoot(o_,A,s,D_,k);
 manBody(o,D);muscles(o,D,sk,{s:1.5});D.topknot=false;orcHead(o,D);
 if(D.cracks)cracks(o,D,c('crack'),D.cracks,8);
 if(D.paul==='stone')stonePauldron(o,D,1,c('plate'),{top:c('plateTop'),mt:D.plateMt});
 if(D.paul==='steel')pauldron(o,D,1,'steel',c('steel'),{sz:D.paulS||1.6,trim:shade(c('steel'),.72),spikes:1,spikeC:shade(c('steel'),1.1),rivets:1});
 if(D.knobs)stoneKnobs(o,D,c('plate'),D.knobs,{top:c('plateTop'),mt:D.plateMt});
 if(D.embers)stoneKnobs(o,D,c('ember'),D.embers,{top:c('emberTop'),mt:GLOW,sz:1.1});
 if(D.ice)iceCrust(o,D,c('plate'),D.ice);
 if(D.bracer)for(const s_ of[1,-1])slabBracer(o,D,s_,D.bracer==='steel'?c('steel'):c('plate'),{mt:D.bracer==='steel'?MET(.45):D.plateMt,studs:D.bracer==='steel'});
 /* the strap from the pauldron across the chest to the far hip, with a ring at the shoulder */strap(o,D,c('strap'),[.27,R.chest[1]+.21],[-.25,R.hips[1]+.1],{w:.08});
 /* the belt, the loincloth tied in front with a toggle of bone */const yb=R.hips[1]+.05,T_=D.trunk(yb);belt(o,D,yb,c('strap'),{rx:T_[0]+.028,rz:T_[1]+.028,h:.075,buckle:D.buckle?c('steel'):undefined});
 if(D.furTrim)belt(o,D,yb-.055,c('fur'),{rx:T_[0]+.04,rz:T_[1]+.04,h:.04});
 {const cl_=c('cloth'),dk=shade(cl_,.66);flap(o,D,dk,PI/2,.85,yb-.02,R.hips[1]-.36,{zz:.08,point:.04,fl:.06,n:8});flap(o,D,dk,-PI/2,.9,yb-.02,R.hips[1]-.34,{zz:.08,fl:.06,n:8});
  for(const[da,ln,sh]of[[-.5,-.36,.92],[-.17,-.46,1.04],[.17,-.42,.96],[.5,-.34,1.02]])flap(o,D,shade(cl_,sh),PI/2+da,.19,yb-.016,R.hips[1]+ln,{zz:.05,point:.07,fl:.06+Math.abs(da)*.02,n:3,sway:.8});
  for(const[da,ln,sh]of[[-.45,-.36,.88],[0,-.42,.94],[.45,-.35,.86]])flap(o,D,shade(cl_,sh),-PI/2+da,.25,yb-.016,R.hips[1]+ln,{zz:.05,point:.07,fl:.06,n:3,sway:.8});
  for(const a_ of[0,PI])flap(o,D,shade(cl_,.78),a_,.45,yb-.02,R.hips[1]-.24,{zz:.06,fl:.05,n:5})}
 {const z=T_[2]+T_[1]+.045,kb=K('hips');box(o,xf([-.04,yb-.01,z],0,0,.5),.03,.11,.026,c('bone'),EYE,kb,{tp:.7});box(o,xf([.035,yb-.02,z],0,0,-.4),.028,.09,.026,c('bone'),EYE,kb,{tp:.7});
  lump(o,xf([0,yb+.005,z-.004]),.03,.026,.02,8,c('rope'),CLOTH,kb)}}
/* a club: a log, thin at the grip and swelling to the head, a branch stub, the grip bound; then a head of stone lashed on with rope, or a
   smouldering end, or ice grown through it */
function wClub(o,opt={}){const k=[0],wd=opt.wood||col('#6a4a2e'),dk=shade(wd,.78),L0=-.24,L1=opt.top||.66;
 loft(o,[{c:[0,L0,0],rx:.036,rz:.034,k,cc:dk,mt:LEATH},{c:[0,L0+.05,0],rx:.041,rz:.039,k,cc:wd,mt:LEATH},{c:[0,.12,.006],rx:.042,rz:.04,k,cc:wd,mt:LEATH},{c:[.004,.38,-.006],rx:.056,rz:.052,k,cc:shade(wd,1.04),mt:LEATH},{c:[0,L1,0],rx:.074,rz:.07,k,cc:shade(wd,1.08),mt:LEATH}],{n:7,cap0:.012,cap1:opt.ember?false:.008,jr:.08,j:.07});
 loft(o,[{c:[.035,.28,0],rx:.02,rz:.02,k,cc:wd,mt:LEATH},{c:[.08,.33,.004],rx:.013,rz:.013,k,cc:dk,mt:LEATH}],{n:5,cap1:.004,side:[0,0,1],fwd:[1,0,0]});
 for(const y of[-.17,-.07,.03])loft(o,[{c:[0,y-.03,0],rx:.046,rz:.044,k,cc:opt.wrap||WRAP,mt:LEATH},{c:[0,y+.03,0],rx:.046,rz:.044,k,cc:opt.wrap||WRAP,mt:LEATH}],{n:7});
 const rp=opt.rope||col('#c8b48a');
 if(opt.stone){const sc=opt.stone,y0=L1-.1,y1=L1+.2,R0=.105;
  loft(o,[{c:[0,y0,0],rx:R0*.8,rz:R0*.77,k,cc:shade(sc,.82),mt:SKIN},{c:[0,y0+.035,0],rx:R0,rz:R0*.96,k,cc:sc,mt:SKIN},{c:[0,y1-.035,0],rx:R0,rz:R0*.96,k,cc:shade(sc,1.05),mt:SKIN},{c:[0,y1,0],rx:R0*.78,rz:R0*.75,k,cc:shade(sc,1.15),mt:SKIN}],{n:6,cap0:0,cap1:0,j:.08});
  for(const y of[y0+.06,y1-.08])loft(o,[{c:[0,y-.016,0],rx:R0*1.04,rz:R0*1.0,k,cc:rp,mt:CLOTH},{c:[0,y+.016,0],rx:R0*1.04,rz:R0*1.0,k,cc:rp,mt:CLOTH}],{n:6});
  for(const a of[.3,.3+PI])loft(o,[{c:[Math.cos(a)*R0*.92,y0+.05,Math.sin(a)*R0*.88],rx:.013,rz:.013,k,cc:rp,mt:CLOTH},{c:[Math.cos(a)*.07,y0-.12,Math.sin(a)*.066],rx:.012,rz:.012,k,cc:rp,mt:CLOTH}],{n:4})}
 if(opt.ember){const y=L1,R0=.074;loft(o,[{c:[0,y,0],rx:R0,rz:R0*.95,k,cc:col('#3a2416'),mt:LEATH},{c:[0,y+.01,0],rx:R0*.82,rz:R0*.78,k,cc:col('#ff8a1e'),mt:GLOW},{c:[0,y+.016,0],rx:.004,rz:.004,k,cc:col('#ffd060'),mt:GLOW}],{n:7});
  for(let i=0;i<11;i++){const a=i/11*TAU+o.r()*.3,y_=L1-.22+o.r()*.2,r_=lr(.052,.07,(y_-(L1-.22))/.22)+.001,b0=[Math.cos(a)*r_,y_,Math.sin(a)*r_*.95],l=lr(.06,.12,o.r()),w=.008,tn=[-Math.sin(a),0,Math.cos(a)];
   o.quad(add(b0,mul(tn,-w)),add(b0,add([0,l,0],mul(tn,-w*.4))),add(b0,add([0,l,0],mul(tn,w*.4))),add(b0,mul(tn,w)),col('#ff7a1a'),GLOW,k,k,k,k)}}
 if(opt.ice){const ic=opt.ice;for(let i=0;i<8;i++){const a=i/8*TAU+o.r()*.5,y_=L1-.2+o.r()*.24,b0=[Math.cos(a)*.05,y_,Math.sin(a)*.048],d=nrm([Math.cos(a),lr(.3,1.1,o.r()),Math.sin(a)]),l=lr(.07,.13,o.r()),w=lr(.016,.026,o.r());
   loft(o,[{c:b0,rx:w,rz:w,k,cc:shade(ic,.9),mt:EYE},{c:add(b0,mul(d,l*.7)),rx:w*.75,rz:w*.75,k,cc:ic,mt:EYE},{c:add(b0,mul(d,l)),rx:.002,rz:.002,k,cc:shade(ic,1.1),mt:EYE}],{n:4,side:[0,0,1],fwd:[1,0,0]})}
  for(const y of[L1-.26,L1-.02])loft(o,[{c:[0,y-.016,0],rx:.068,rz:.065,k,cc:rp,mt:CLOTH},{c:[0,y+.016,0],rx:.07,rz:.067,k,cc:rp,mt:CLOTH}],{n:7})}}
/* ---------------- the dead ---------------- */
/* a skull in a hood: brow, deep sockets with a glow in them, cheekbones, a nose hole, teeth in two rows */
/* a skull, modelled face by face as the sheets draw it: the cranium round over the brow; a heavy brow ridge drawn down in a V over
   angular sockets slanted like a scowl, a glow in each; the cheekbones standing out as broad lit planes over dark hollows; the nose an
   inverted heart; a grin of big square teeth, upper and lower; the lower jaw (on its own bone) square at the chin */
const SKULLROWS=[[.012,.044,.083,.05,.02,2.4],[.032,.054,.086,.066,.012,2.3],[.052,.068,.084,.08,.006,2.2],[.072,.076,.084,.09,.002,2.2],[.092,.076,.086,.095,0,2.2],[.11,.077,.089,.098,0,2.2],
 [.126,.078,.089,.1,-.002,2.1],[.148,.079,.084,.1,-.004,2],[.172,.074,.072,.096,-.008,2],[.194,.06,.052,.082,-.012,2],[.211,.036,.03,.052,-.016,2]];
/* the face's own surface: its depth at the middle by height, curving back to the sides */
const SKZ=[[-.04,.066],[-.034,.072],[-.022,.086],[0,.094],[.016,.098],[.034,.097],[.053,.094],[.087,.09],[.1,.088],[.117,.088],[.128,.089],[.14,.084]];
/* the face as named points (x, dy, out from the surface; b: on the edge, laid on the skull) and the faces between them, the right half */
const SKV={C0:[0,.14,0,1],C1:[0,.118,-.001],C2:[0,.1,.002],C3:[0,.087,.003],C4:[0,.054,.006],C5:[0,.045,.006],C6:[0,.035,.006],
 F1:[.025,.141,0,1],F2:[.05,.138,0,1],F3:[.068,.132,0,1],B1:[.011,.122,.004],B2:[.03,.131,.01],B3:[.053,.13,.007],B4:[.07,.121,0,1],
 S1:[.012,.107,.002],S2:[.028,.12,.005],S3:[.05,.122,.004],S4:[.061,.107,.001],S5:[.055,.088,0],S6:[.035,.08,.001],S7:[.017,.089,.002],
 Z1:[.072,.1,0,1],Z2:[.074,.08,0,1],K1:[.062,.071,.009],K2:[.042,.067,.005],K3:[.026,.073,.003],K4:[.068,.058,0,1],
 N1:[.008,.08,.003],N2:[.014,.068,.003],N3:[.013,.057,.004],N4:[.007,.05,.005],
 M1:[.018,.046,.004],M2:[.034,.05,.003],M3:[.048,.047,-.001],M4:[.056,.043,0,1],G1:[.016,.035,.006],G2:[.03,.034,.004],G3:[.039,.032,.001],G4:[.046,.029,0,1]};
const SKF=[['C0','F1','B2','B1','C1',1.05],['F1','F2','B3','B2',1.04],['F2','F3','B4','B3',1],['C1','B1','S1',.86],['B1','B2','S2','S1',.8],['B2','B3','S3','S2',.78],['B3','B4','S4','S3',.74],
 ['C1','S1','C2',.95],['C2','S1','S7',.9],['C2','S7','N1','C3',.98],['B4','Z1','S4',.8],['Z1','Z2','S5','S4',.86],['S5','Z2','K1',.92],['S5','K1','K2','S6',1.02],['S6','K2','K3','S7',1],['S7','K3','N2','N1',.96],
 ['Z2','K4','K1',.84],['K1','K4','M4','M3',.62],['K1','M3','M2','K2',.86],['K2','M2','M1','K3',.92],['K3','M1','N3','N2',.9],['N3','M1','N4',.88],['C4','N4','M1','C5',.95],
 ['C5','M1','G1','C6',1],['M1','M2','G2','G1',.96],['M2','M3','G3','G2',.88],['M3','M4','G4','G3',.7]];
function skullHead(o,D){const R=D.R,h=R.head,k=K('head'),kj=K('head','jaw',.85),bn=D.bone||col('#d8d0b6'),hs=D.headS||1,E=D.eyeC||col('#80ff9a'),dk=col('#121010'),at0=[0,h[1]-.035,h[2]+.0],ph=o.hint;
 const xl=dy=>lr(.046,.062,sm(.04,.07,dy)),rec=(x,dy)=>sm(xl(dy)+.008,xl(dy)-.004,Math.abs(x))*sm(.137,.125,dy);
 const Hb=headSurf({rows:SKULLROWS,feat:[]}),H=headSurf({rows:SKULLROWS,feat:[[.072,.12,.01,.025,-.011],[.068,.045,.01,.012,-.009]],fn:(x,dy,a)=>Math.sin(a)>0?-.04*rec(x,dy)*Math.min(1,Math.sin(a)*2):0});
 const W=p=>add(at0,mul(p,hs));D.face=Hb;D.faceW=W;
 /* the cranium: round over the top and back; behind the face it falls away into the dark of the sockets */
 headMesh(o,H,headCols([.3,.52,.72,.9,1.06,1.22,1.4],[.45,.95,1.35]),SKULLROWS.map(r=>r[0]),W,(p,a,dy)=>{const r_=Math.sin(a)>0?rec(p[0],dy):0,x=Math.abs(p[0]),hol=Math.sin(a)>.1&&dy>.025&&dy<.066&&x>.05?.72:1;
  return[mixc(shade(bn,(dy<.03?.84:lr(.9,1.04,sm(.03,.16,dy)))*hol),dk,sm(.15,.5,r_)),EYE]},()=>k,{j:.04});
 const zc=dy=>{let i=0;while(i<SKZ.length-2&&dy>SKZ[i+1][0])i++;const a=SKZ[i],b=SKZ[i+1],t=cl((dy-a[0])/(b[0]-a[0]),0,1);return lr(a[1],b[1],t)},Kc=dy=>dy>.06?8.5:dy>.03?lr(10,8.5,(dy-.03)/.03):lr(12,10,cl(dy/.03,0,1)),
  fz=(x,dy)=>zc(dy)-x*x*Kc(dy),fn_=(x,dy)=>{const e=.002;return nrm(cross([2*e,0,fz(x+e,dy)-fz(x-e,dy)],[0,2*e,fz(x,dy+e)-fz(x,dy-e)]))},
  V=(x,dy,off,b)=>b?Hb.at(x,dy,.0016):add([x,dy,fz(x,dy)],mul(fn_(x,dy),off||0)),P=(n,s)=>{const v=SKV[n];return W(V(s*v[0],v[1],v[2],v[3]))};
 /* the face, both halves */
 for(const s of[1,-1])for(const f of SKF){const sh=f[f.length-1],ids=f.slice(0,-1),pts=ids.map(n=>P(n,s)),cy=ids.reduce((q,n)=>q+SKV[n][1],0)/ids.length;o.hint=W([0,cy,.0]);
  const cc=o.jit(shade(bn,sh),.03);for(let i=1;i<pts.length-1;i++)o.tri(pts[0],pts[i],pts[i+1],cc,EYE,k,k,k)}
 /* the sockets: walls falling back from the rim into the dark; deep in each a glow, slanted like a scowl, a spark at its heart */
 for(const s of[1,-1]){const RIM=['S1','S2','S3','S4','S5','S6','S7'],cx=s*.036,cy=.1,rim=RIM.map(n=>{const v=SKV[n];return[s*v[0],v[1]]}),
   inr=rim.map(([x,dy])=>{const x2=lr(x,cx,.38),y2=lr(dy,cy,.38);return[x2,y2,fz(x2,y2)-.024]}),Ro=RIM.map(n=>P(n,s)),Ri=inr.map(W);
  for(let i=0;i<RIM.length;i++){const i2=(i+1)%RIM.length,mid=lerp(lerp(Ro[i],Ro[i2],.5),lerp(Ri[i],Ri[i2],.5),.5),ax=W([cx,cy,fz(cx,cy)-.012]);o.hint=add(mid,sub(mid,ax));const top=rim[i][1]>.1&&rim[i2][1]>.1;
   o.quad(Ro[i],Ro[i2],Ri[i2],Ri[i],shade(bn,top?.34:.5),EYE,k,k,k,k,.03)}
  o.hint=W([cx,cy,0]);o.poly(Ri,dk,SKIN,k,0);
  const gl=(sc,dz,c_)=>{const P_=[[.021,.0955],[.03,.104],[.04,.1075],[.051,.1085],[.046,.098],[.036,.0925]].map(([x,dy])=>{const x2=lr(.036,x,sc),y2=lr(.1,dy,sc);return W([s*x2,y2,fz(x2,y2)-.015+dz])});o.poly(P_,c_,GLOW,k,0)};
  gl(1.3,.0,shade(E,.36));gl(1.0,.0015,E);gl(.42,.003,mixc(E,[1,1,1],.6))}
 /* the nose: an inverted heart, its walls falling back into the dark */
 {const RN=[['C3',0],['N1',1],['N2',1],['N3',1],['N4',1],['C4',0],['N4',-1],['N3',-1],['N2',-1],['N1',-1]],No=RN.map(([n,s])=>P(n,s||1)),cn=[0,.067],
   Ni=RN.map(([n,s])=>{const v=SKV[n],x=(s||1)*v[0],x2=lr(x,cn[0],.4),y2=lr(v[1],cn[1],.4);return W([x2,y2,fz(x2,y2)-.018])});
  for(let i=0;i<RN.length;i++){const i2=(i+1)%RN.length,mid=lerp(lerp(No[i],No[i2],.5),lerp(Ni[i],Ni[i2],.5),.5),ax=W([0,.067,fz(0,.067)-.01]);o.hint=add(mid,sub(mid,ax));o.quad(No[i],No[i2],Ni[i2],Ni[i],shade(bn,.38),EYE,k,k,k,k,.03)}
  o.hint=W([0,.067,0]);o.poly(Ni,dk,SKIN,k,0);
  /* a sliver of bone down the middle */box(o,xf(W([0,.064,fz(0,.064)-.003]),0,0,0),.0026*hs,.022*hs,.006*hs,shade(bn,.75),EYE,k)}
 /* the teeth: a grin of big square teeth, the upper row on the skull and the lower on the jaw, a dark gap behind */
 const TW=[.0062,.0068,.0074,.0082,.0092,.0092,.0082,.0074,.0068,.0062],tx=[];{let x=-TW.reduce((a,b)=>a+b,0)/2;for(const w of TW){tx.push([x+w/2,w]);x+=w}}
 {o.hint=W([0,.02,.0]);const back=[];for(let i=0;i<=8;i++){const x=lr(-.046,.046,i/8);back.push([W([x,.036,fz(x,.026)-.012]),W([x,.0,fz(x,.008)-.012])])}for(let i=0;i<8;i++)o.quad(back[i][0],back[i+1][0],back[i+1][1],back[i][1],dk,SKIN,k,k,k,k,0)}
 for(const[x,w]of tx){const ax=Math.abs(x),t0=lr(.0355,.031,ax/.04),t1=.0172+.002*ax/.04,mid=(t0+t1)/2,ry=Math.atan(2*x*Kc(mid)),c_=W([x,mid,fz(x,mid)+.0015]);o.hint=null;
  box(o,xf(c_,0,ry,0),(w-.0011)*hs,(t0-t1)*hs,.008*hs,shade(bn,lr(1.1,.94,ax/.04)*(1+.04*o.r())),EYE,k,{tp:.9,j:.02})}
 for(const[x,w]of tx){const ax=Math.abs(x),t0=.0158+.002*ax/.04,t1=lr(.002,.006,ax/.04),mid=(t0+t1)/2,ry=Math.atan(2*x*Kc(mid)),c_=W([x*.97,mid,fz(x*.97,mid)+.0002]);
  box(o,xf(c_,0,ry,0),(w-.0013)*hs*.94,(t0-t1)*hs,.0075*hs,shade(bn,lr(1.04,.9,ax/.04)*(1+.04*o.r())),EYE,kj,{tp:1.1,j:.02})}
 /* the lower jaw: the gum along the teeth, a square chin, the body back to the angle and up behind the cheek */
 {const JV={L0:[0,.0,.004],L1:[.018,.0,.004],L2:[.032,.003,.002],L3:[.043,.008,-.001],Q0:[0,-.024,.009],Q1:[.016,-.027,.006],Q2:[.032,-.021,.002],Q3:[.044,-.01,-.002]},
   JX={T1:[.05,.012,.046],A1:[.052,-.008,.036],R1:[.056,.04,.032],A2:[.058,.03,.014],U0:[0,-.036,.07],U1:[.02,-.037,.062],U2:[.04,-.03,.05],U3:[.05,-.022,.034]},
   JP=(n,s)=>{if(JV[n]){const v=JV[n];return W(add([s*v[0],v[1],fz(s*v[0],v[1])],mul(fn_(s*v[0],v[1]),v[2])))}const v=JX[n];return W([s*v[0],v[1],v[2]])},
   JF=[['L0','L1','Q1','Q0',1.02],['L1','L2','Q2','Q1',.96],['L2','L3','Q3','Q2',.88],['Q0','Q1','U1','U0',.6],['Q1','Q2','U2','U1',.58],['L3','T1','A1','Q3',.74],['Q3','A1','U3','U2',.56],['T1','R1','A2','A1',.66]];
  for(const s of[1,-1])for(const f of JF){const sh=f[f.length-1],pts=f.slice(0,-1).map(n=>JP(n,s));o.hint=W([0,-.01,.02]);const cc=o.jit(shade(bn,sh),.03);for(let i=1;i<pts.length-1;i++)o.tri(pts[0],pts[i],pts[i+1],cc,EYE,kj,kj,kj)}}
 o.hint=ph}

/* a bone arm (the dead's forearms and hands): two thin bones and a knobbed wrist, a hand of long fingers */
/* a dead man's arm: the bone of the upper arm, knobbed at the shoulder and elbow; the two bones of the forearm side by side, a plate
   bracer over them, strapped */
function boneArm(o,D,s){const R=D.R,S_=s>0?'R':'L',A=R['arm'+S_],E=R['fore'+S_],W=R['hand'+S_],bn=D.skin,ka=K('arm'+S_),kf=K('fore'+S_),sh=add(A,[s*-.01,.015,0]);
 lump(o,xf(sh),.03,.028,.03,10,bn,EYE,K('chest','arm'+S_,.6),{lit:1,pe:.8});
 loft(o,[{c:lerp(sh,E,.06),rx:.02,rz:.02,k:K('chest','arm'+S_,.8),cc:bn,mt:EYE},{c:lerp(sh,E,.18),rx:.014,rz:.015,k:ka,cc:bn,mt:EYE},{c:lerp(sh,E,.55),rx:.0145,rz:.015,k:ka,cc:shade(bn,.94),mt:EYE},{c:lerp(sh,E,.88),rx:.017,rz:.014,k:ka,cc:bn,mt:EYE},{c:E,rx:.023,rz:.016,k:K('arm'+S_,'fore'+S_,.5),cc:shade(bn,.96),mt:EYE}],{n:6,cap1:.006,j:.04});
 lump(o,xf(E),.022,.018,.02,8,bn,EYE,K('arm'+S_,'fore'+S_,.5),{lit:1,pe:.8});
 const fd=nrm(sub(W,E)),sd=nrm(cross(fd,[0,0,1]));for(const q of[-1,1]){const o0=mul(sd,q*.0085);loft(o,[{c:add(E,o0),rx:.0095,rz:.0095,k:kf,cc:bn,mt:EYE},{c:add(lerp(E,W,.5),mul(o0,.75)),rx:.007,rz:.007,k:kf,cc:shade(bn,.9),mt:EYE},{c:add(W,mul(o0,1.15)),rx:.009,rz:.009,k:K('fore'+S_,'hand'+S_,.3),cc:bn,mt:EYE}],{n:5,j:.03})}
 if(D.vamb){const vc=D.vamb,IM=D.ironMt===undefined?LEATH:D.ironMt,P_=t=>lerp(E,W,t),Rg=[[.14,.044,.6],[.19,.048,.85],[.46,.043,1],[.7,.038,.9],[.75,.04,.6]];
  loft(o,Rg.map(([t,r,sh_])=>({c:P_(t),rx:r,rz:r*.86,k:kf,cc:shade(vc,sh_),mt:IM})),{n:5,j:.05,side:[s,0,0],fwd:[0,0,1]});
  loft(o,[{c:P_(.76),rx:.033,rz:.031,k:kf,cc:D.vambS||shade(vc,.6),mt:LEATH},{c:P_(.83),rx:.031,rz:.029,k:kf,cc:D.vambS||shade(vc,.6),mt:LEATH}],{n:6,j:.04})}}
/* a dead man's hand: the wrist knobbed, the small bones of the palm, long fingers of three bones each (round the grip in the weapon hand,
   spread and hooked in the other), the thumb */
function boneHand(o,W,s,cc,mt,k,D){const sc=D.handS||1,grip=s>0||D.off||D.offGrip,dk=shade(cc,.85);
 lump(o,xf(add(W,[0,-.006*sc,0])),.016*sc,.012*sc,.018*sc,7,cc,EYE,k,{lit:1});box(o,xf(add(W,[s*.002*sc,-.024*sc,.002*sc]),0,0,s*.05,sc),.02,.026,.05,shade(cc,.95),EYE,k,{tp:.9,j:.04});
 for(let i=0;i<4;i++){const z=lr(.024,-.024,i/3)*sc,b0=add(W,[s*.003*sc,-.036*sc,z*.85]),kn=add(W,[s*.006*sc,-.06*sc,z]);loft(o,[{c:b0,rx:.005*sc,rz:.005*sc,k,cc,mt:EYE},{c:kn,rx:.0045*sc,rz:.0045*sc,k,cc,mt:EYE}],{n:4});lump(o,xf(kn),.0075*sc,.0075*sc,.0075*sc,6,cc,EYE,k);
  const L=(i===1?1:i===3?.8:.92)*sc,ph=grip?[[s*-.016,-.01,0],[s*-.012,.008,0],[s*-.002,.011,0]]:[[s*-.004,-.024,.006],[s*-.007,-.018,.012],[s*-.004,-.012,.012]];
  let p0=kn;for(let j=0;j<3;j++){const p1=add(p0,mul(ph[j],L*(grip?1.05:1)));loft(o,[{c:p0,rx:.0042*sc,rz:.0042*sc,k,cc:j%2?dk:cc,mt:EYE},{c:p1,rx:.0034*sc,rz:.0034*sc,k,cc,mt:EYE}],{n:4,cap1:.002});if(j<2)lump(o,xf(p1),.0052*sc,.0052*sc,.0052*sc,6,cc,EYE,k);p0=p1}}
 {const t0=add(W,[s*-.012*sc,-.02*sc,.026*sc]),t1=add(t0,grip?[s*-.004*sc,-.022*sc,.016*sc]:[s*-.008*sc,-.024*sc,.018*sc]),t2=add(t1,grip?[s*.008*sc,-.016*sc,.006*sc]:[s*-.004*sc,-.016*sc,.012*sc]);
  loft(o,[{c:t0,rx:.0055*sc,rz:.0055*sc,k,cc,mt:EYE},{c:t1,rx:.0045*sc,rz:.0045*sc,k,cc:dk,mt:EYE},{c:t2,rx:.0035*sc,rz:.0035*sc,k,cc,mt:EYE}],{n:4,cap1:.002});lump(o,xf(t1),.0055*sc,.0055*sc,.0055*sc,6,cc,EYE,k)}}
/* a polearm: a long shaft, wrapped; at the head a great crescent of a blade forward, notched at the back, a spike on top and a hook behind */
function wPolearm(o,opt={}){const k=[0],wd=opt.wood||col('#4a3a2a'),hb=opt.head||col('#a8b6b0'),L0=opt.butt||-.5,L1=opt.top||.86,eg=opt.edge||shade(hb,1.18),emt=opt.edgeMt===undefined?EYE:opt.edgeMt;
 loft(o,[{c:[0,L0,0],rx:.019,rz:.019,k,cc:shade(wd,.9),mt:LEATH},{c:[0,L1+.06,0],rx:.019,rz:.019,k,cc:wd,mt:LEATH}],{n:6,cap0:0,j:.06});
 loft(o,[{c:[0,L0-.06,0],rx:.004,rz:.004,k,cc:shade(hb,.8),mt:MET(.5)},{c:[0,L0+.01,0],rx:.024,rz:.024,k,cc:shade(hb,.8),mt:MET(.5)}],{n:5});
 for(const y of[-.12,.1,L1-.2])loft(o,[{c:[0,y-.035,0],rx:.024,rz:.024,k,cc:col('#5a4030'),mt:LEATH},{c:[0,y+.035,0],rx:.024,rz:.024,k,cc:col('#5a4030'),mt:LEATH}],{n:6});
 const hy=L1-.04,bh=opt.bh||.4,bw=opt.bw||.27;box(o,p=>add([0,hy,0],p),.044,.17,.06,shade(hb,.72),MET(.5),k,{tp:.9});
 const blade=[[0,-.07],[.05,-.085],[bw*.5,-bh*.34],[bw*.86,-bh*.62],[bw*.98,-bh*.3],[bw*1.05,0],[bw*.98,bh*.3],[bw*.88,bh*.56],[bw*.62,bh*.42],[bw*.5,bh*.3],[bw*.4,bh*.36],[.05,.085],[0,.07]];
 slab(o,blade.map(p=>[p[1],p[0]]),.02,p=>[p[2],hy+p[0],.024+p[1]],hb,EYE,k,{bv:.16,ct:hb,cs:eg});
 for(let i=3;i<7;i++){const a=blade[i],b=blade[i+1];for(const sd of[1,-1]){const q=[[sd*.0105,hy+a[1],.024+a[0]],[sd*.0105,hy+b[1],.024+b[0]],[sd*.0105,hy+b[1]*.93,.024+b[0]-.035],[sd*.0105,hy+a[1]*.93,.024+a[0]-.035]];if(sd<0)q.reverse();o.quad(q[0],q[1],q[2],q[3],eg,emt,k,k,k,k)}}
 loft(o,[{c:[0,hy+.06,0],rx:.018,rz:.018,k,cc:shade(hb,.9),mt:EYE},{c:[0,hy+.28,0],rx:.002,rz:.002,k,cc:eg,mt:emt}],{n:4});
 loft(o,[{c:[0,hy+.01,-.02],rx:.012,rz:.03,k,cc:shade(hb,.85),mt:MET(.6)},{c:[0,hy+.06,-.11],rx:.006,rz:.012,k,cc:shade(hb,.85),mt:MET(.6)},{c:[0,hy+.02,-.16],rx:.002,rz:.002,k,cc:shade(hb,.85),mt:MET(.6)}],{n:4,side:[1,0,0],fwd:[0,1,0]})}
/* a wraith: a skull in a deep hood and a ragged mantle, a breastplate of old iron in bands over the robe, a pauldron each side, crossed
   belts, the robe long and in tatters to the shins, a cape behind; bone arms in iron bracers, iron boots */
/* a breastplate: a shell over the front of the chest, a ridge down its middle, its edge turned; lames over the belly below it */
function breastplate(o,D,cc,opt={}){const R=D.R,mt=opt.mt===undefined?MET(.5):opt.mt,kk=y=>y>R.chest[1]-.04?K('chest'):y>R.spine[1]?K('spine','chest',.5):K('hips','spine',.6),y0=opt.y0||R.chest[1]+.17,y1=opt.y1||R.chest[1]-.07,nr=5,nc=10,ph=o.hint;
 const sz=(x,y)=>D.surfZ?D.surfZ(x,y,1):D.trunk(y)[2]+D.trunk(y)[1],G=[];
 for(let i=0;i<=nr;i++){const t=i/nr,y=lr(y0,y1,t),tr=D.trunk(y),w=tr[0]*(.86+.08*Math.sin(t*PI)),row=[];
  for(let j=0;j<=nc;j++){const u=j/nc*2-1,x=u*w;row.push([x,y,sz(x,y)+.017+.011*Math.max(0,1-Math.abs(x)/.04)-.01*Math.pow(Math.abs(u),3)+(i===0?.004:0)])}G.push(row)}
 o.hint=c_=>[0,c_[1],D.trunk(c_[1])[2]];
 for(let i=0;i<nr;i++)for(let j=0;j<nc;j++){const lit=(j<nc/2?1.05:.9)*(i===0?.8:1);o.quad(G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1],shade(cc,lit),mt,kk(G[i][j][1]),kk(G[i+1][j][1]),kk(G[i+1][j][1]),kk(G[i][j][1]),.03)}
 /* the lames: bands overlapping downward, each standing a little further out at its lower edge */
 for(let l=0;l<(opt.lames===undefined?3:opt.lames);l++){const ya=y1+.012-l*.048,yb=ya-.056,A_=[],B_=[];for(let j=0;j<=nc;j++){const u=j/nc*2-1,wa=D.trunk(ya)[0]*.9,wb=D.trunk(yb)[0]*.92,xa=u*wa,xb=u*wb;
   A_.push([xa,ya,sz(xa,ya)+.014+.003*l-.008*Math.pow(Math.abs(u),3)]);B_.push([xb,yb,sz(xb,yb)+.024+.003*l-.008*Math.pow(Math.abs(u),3)])}
  for(let j=0;j<nc;j++)o.quad(A_[j],B_[j],B_[j+1],A_[j+1],shade(cc,(j<nc/2?1:.86)*(.92-.05*l)),mt,kk(ya),kk(yb),kk(yb),kk(ya),.03);
  for(let j=0;j<nc;j++){const d=[0,-.006,-.012];o.quad(B_[j],add(B_[j],d),add(B_[j+1],d),B_[j+1],shade(cc,.55),mt,kk(yb),kk(yb),kk(yb),kk(yb))}}
 o.hint=ph}
function dressWraith(o,D,c){const R=D.R,rb=c('robe'),bn=c('bone');D.skin=bn;D.hoodIn=col('#0d0c10');D.eyeC=c('eye');D.bone=bn;D.headS=.95;
 const ir=c('iron'),ir2=shade(ir,.82),IM=D.ironMt===undefined?LEATH:D.ironMt;D.torsoCov=[{t0:0,t1:.93,cc:shade(rb,.72),mt:CLOTH,th:.012}];
 D.armCov=[{t0:0,t1:.55,cc:rb,mt:CLOTH,th:.016,zig1:.03,fl1:.02}];
 D.foreCov=[{t0:.2,t1:.7,cc:ir,mt:IM,th:.012,fl0:.008},{t0:.7,t1:.78,cc:c('belt'),mt:LEATH,th:.014}];D.thighCov=[{t0:0,t1:1,cc:shade(rb,.8),mt:CLOTH,th:.01}];D.shinCov=[{t0:0,t1:.12,cc:shade(rb,.8),mt:CLOTH,th:.01},{t0:.12,t1:1,cc:ir,mt:IM,th:.018,fl0:.014}];
 D.handC=bn;D.handMt=EYE;D.bootC=ir;D.handF=boneHand;D.boneArms=1;D.vamb=ir;D.vambS=c('belt');
 manBody(o,D);skullHead(o,D);hood(o,D,c('hood'),{low:2,peak:.035,room:1.3});mantle(o,D,c('hood'),{drop:.18,len:.75,w:1,cape:1,y0:.0});
 breastplate(o,D,ir,{mt:IM});pauldron(o,D,-1,'plate',ir,{sz:1.06,trim:shade(ir,.68),rim:shade(ir,.75),mt:IM,noSpike:1,lames:3});
 const bl=c('belt');strap(o,D,bl,[.17,R.chest[1]+.16],[-.15,R.hips[1]+.12],{w:.05,up:.034});
 belt(o,D,R.hips[1]+.07,bl,{buckle:shade(ir,1.15),h:.05});belt(o,D,R.hips[1]+.0,shade(bl,.85),{h:.04,rx:.19,rz:.145});
 /* the robe below the belt in long tattered strips, parted in front over the legs */{const y0=R.hips[1]+.05;for(const[a_,hw,y1,sh]of[[PI/2-.42,.26,.2,1.06],[PI/2+.42,.26,.24,.84],[PI/2-.95,.3,.16,.8],[PI/2+.95,.3,.18,1.02],[0,.34,.2,.9],[PI,.34,.17,.78],[-PI/2-.5,.34,.13,.94],[-PI/2+.5,.34,.15,.8],[-PI/2,.3,.11,.86]])flap(o,D,shade(rb,sh),a_,hw,y0,y1,{zz:.1,point:.08,fl:.055,n:4,sway:.7,mt:CLOTH})}
 flap(o,D,ir2,PI/2,.36,R.hips[1]+.04,R.hips[1]-.2,{zz:.03,fl:.03,mt:LEATH,point:.05});
 cloak(o,D,shade(rb,.88),{rag:1,hem:.06,w0:.21,w1:.46})}


/* ---------------- beasts: their own skeletons ---------------- */
const mkSkel=(N,P)=>{const I={};N.forEach((n,i)=>I[n]=i);return{BN:N,BP:P,BI:I}};
const SKEL={man:{BN,BP,BI},
 quad:mkSkel(['root','body','chest','neck','head','tail','legFL','shinFL','pawFL','legFR','shinFR','pawFR','legBL','shinBL','pawBL','legBR','shinBR','pawBR','jaw'],
  {body:'root',chest:'body',neck:'chest',head:'neck',tail:'body',legFL:'chest',shinFL:'legFL',pawFL:'shinFL',legFR:'chest',shinFR:'legFR',pawFR:'shinFR',legBL:'body',shinBL:'legBL',pawBL:'shinBL',legBR:'body',shinBR:'legBR',pawBR:'shinBR',jaw:'head'}),
 bird:mkSkel(['root','body','neck','head','jaw','wingL','handL','wingR','handR','tail','legL','footL','legR','footR'],
  {body:'root',neck:'body',head:'neck',jaw:'head',wingL:'body',handL:'wingL',wingR:'body',handR:'wingR',tail:'body',legL:'body',footL:'legL',legR:'body',footR:'legR'})};
/* a table of rings along z [z, y, half-width, half-height]: the ring at any z */
const ringAt=(S,z)=>{let i=0;while(i<S.length-2&&z>S[i+1][0])i++;const a=S[i],b=S[i+1],t=cl((z-a[0])/(b[0]-a[0]),0,1);return[lr(a[1],b[1],t),lr(a[2],b[2],t),lr(a[3],b[3],t)]};
/* a feather: a long flat blade from B along d, w across; its tip in another colour (glowing embers) when tipC is given */
function feather(o,B,d,wv,L,W,cc,mt,k,tipC,tipMt){const P=t=>add(B,mul(d,L*t)),w=f=>mul(wv,W*f);
 const p0=add(P(0),w(-.25)),p1=add(P(.2),w(-.5)),p2=add(P(.75),w(-.42)),p3=P(1),p4=add(P(.75),w(.42)),p5=add(P(.2),w(.5)),p6=add(P(0),w(.25));
 if(!tipC){o.poly([p0,p1,p2,p3,p4,p5,p6],cc,mt,k,.07);return}
 const m0=add(P(.62),w(-.46)),m1=add(P(.62),w(.46));o.poly([p0,p1,m0,m1,p5,p6],cc,mt,k,.07);o.poly([m0,p2,p3,p4,m1],tipC,tipMt===undefined?mt:tipMt,k,.05)}
/* a bear: one loft from the tail to the nose (the rump high, a hump of muscle over the shoulders, a long neck, a long narrow head), thick
   legs, broad paws with black claws, small round ears, a black nose, eyes that glow; spiky fur on the hump and along the belly; the jaw
   drops for the roar */
const BEAR=[[-.82,.6,.04,.04],[-.77,.63,.15,.17],[-.66,.645,.24,.27],[-.48,.63,.285,.315],[-.26,.6,.295,.315],[-.04,.6,.29,.33],[.14,.66,.285,.365],[.3,.66,.25,.315],[.43,.685,.2,.235],[.56,.722,.172,.185],[.66,.75,.178,.18],[.75,.768,.19,.178],[.83,.772,.182,.166],[.9,.752,.146,.134],[.96,.736,.104,.096],[1.01,.727,.084,.076],[1.05,.72,.066,.06],[1.076,.716,.048,.044]];
function bearPaw(o,P,s,bn,fu,cw,sz){const k=K(bn);lump(o,xf(add(P,[0,-.03,.045*sz])),.1*sz,.048*sz,.125*sz,14,fu,FUR,k,{lit:1,pe:.6,flat:.9});
 for(let i=0;i<5;i++){const x=lr(-.072,.072,i/4)*sz,b0=add(P,[x,-.045*sz,(.152-Math.abs(x)*.6)*sz]);
  loft(o,[{c:b0,rx:.012,rz:.012,k,cc:cw,mt:EYE},{c:add(b0,[0,-.012,.03*sz]),rx:.009,rz:.009,k,cc:cw,mt:EYE},{c:add(b0,[0,-.034,.046*sz]),rx:.002,rz:.002,k,cc:cw,mt:EYE}],{n:4})}}
function bearBody(o,D,c){const R=D.R,fu=c('fur'),un=c('under'),E=c('eye'),cw=c('claw'),ns=c('nose'),dk=col('#1a1c20');
 o.tint=(cc,n)=>n[1]<-.15?mixc(cc,un,sm(-.15,-.85,n[1])*.8):n[1]<.25?mixc(cc,un,sm(.25,-.15,n[1])*.25):cc;
 const kz=z=>z<-.08?K('body'):z<.14?K('body','chest',sm(-.08,.14,z)):z<.42?K('chest'):z<.56?K('chest','neck',sm(.42,.56,z)):z<.7?K('neck'):z<.79?K('neck','head',sm(.7,.79,z)):K('head');
 loft(o,BEAR.map(([z,y,rx,ry],i)=>({c:[0,y,z],rx,rz:ry,k:kz(z),cc:fu,mt:FUR,pr:a=>{const s_=Math.sin(a);if(i>=3&&i<=7&&s_<-.3)return 1+.06*(-s_-.3);if(i>=5&&i<=7&&s_>.6)return 1+.05*(s_-.6)/.4;return 1}})),{n:10,side:[1,0,0],fwd:[0,1,0],cap0:-.01,cap1:.008,j:.05});
 /* the ruff over the shoulders and the back of the neck: tufts of fur */for(let i=0;i<7;i++){const t=i/6,z=lr(.12,.6,t),[y,rx,ry]=ringAt(BEAR,z),x=(i%2?1:-1)*rx*.3,b0=[x,y+ry*.88-.012,z],d=nrm([x*.8,.5,-1]),l=lr(.05,.08,o.r());
  loft(o,[{c:b0,rx:.045,rz:.03,k:kz(z),cc:fu,mt:FUR},{c:add(b0,mul(d,l)),rx:.003,rz:.003,k:kz(z),cc:shade(fu,1.04),mt:FUR}],{n:4,side:[1,0,0],fwd:[0,1,0]})}
 /* a short fringe along the belly */for(const s of[-1,1]){const Rw=[[],[]];for(let j=0;j<=8;j++){const z=lr(-.42,.26,j/8),[y,rx,ry]=ringAt(BEAR,z),a=-1.05,p0=[s*Math.cos(a)*rx*1.0,y+Math.sin(a)*ry*1.0,z];Rw[0].push(p0);Rw[1].push(add(p0,[s*.01,-(j%2?.04:.018)-o.r()*.01,-.015]))}
  rows(o,Rw,shade(fu,.96),FUR,p=>kz(p[2]),{j:.06})}
 /* legs: the front straight and thick out of the shoulder; the hind a big haunch, the thigh to the knee, the shank back to the heel */
 for(const s of[-1,1]){const S_=s>0?'R':'L',A=R['legF'+S_],Kn=R['shinF'+S_],P=R['pawF'+S_],kA='legF'+S_,kS='shinF'+S_,kP='pawF'+S_;
  loft(o,[{c:add(A,[s*-.02,.15,-.04]),rx:.13,rz:.17,k:K('chest',kA,.4),cc:fu,mt:FUR},{c:add(A,[s*.01,0,0]),rx:.17,rz:.19,k:K(kA),cc:fu,mt:FUR},{c:lerp(A,Kn,.55),rx:.155,rz:.165,k:K(kA),cc:fu,mt:FUR},{c:Kn,rx:.132,rz:.138,k:K(kA,kS,.5),cc:fu,mt:FUR},{c:lerp(Kn,P,.5),rx:.12,rz:.124,k:K(kS),cc:fu,mt:FUR},{c:add(P,[0,.03,0]),rx:.115,rz:.12,k:K(kS,kP,.6),cc:shade(fu,.97),mt:FUR}],{n:8,j:.05});
  /* a fringe of fur down the back of the foreleg */{const Rw=[[],[]];for(let j=0;j<=4;j++){const p=lerp(add(A,[0,-.05,0]),add(Kn,[0,-.05,0]),j/4);Rw[0].push(add(p,[s*.03,0,-.09]));Rw[1].push(add(p,[s*.03,-.02,-.14-(j%2?.03:0)]))}rows(o,Rw,fu,FUR,p=>K(kA),{j:.06})}
  bearPaw(o,P,s,kP,fu,cw,1.15);
  const H=R['legB'+S_],Kb=R['shinB'+S_],Pb=R['pawB'+S_],hA='legB'+S_,hS='shinB'+S_,hP='pawB'+S_;
  loft(o,[{c:add(H,[s*-.02,.13,.03]),rx:.14,rz:.19,k:K('body',hA,.4),cc:fu,mt:FUR},{c:H,rx:.18,rz:.22,k:K(hA),cc:fu,mt:FUR},{c:lerp(H,Kb,.6),rx:.15,rz:.165,k:K(hA),cc:fu,mt:FUR},{c:Kb,rx:.124,rz:.132,k:K(hA,hS,.5),cc:fu,mt:FUR},{c:lerp(Kb,Pb,.55),rx:.112,rz:.118,k:K(hS),cc:fu,mt:FUR},{c:add(Pb,[0,.03,0]),rx:.11,rz:.116,k:K(hS,hP,.6),cc:shade(fu,.97),mt:FUR}],{n:8,j:.05});
  bearPaw(o,Pb,s,hP,fu,cw,1.18)}
 /* the tail: a stub */lump(o,xf([0,.645,-.81]),.05,.05,.05,8,fu,FUR,K('tail'),{lit:1});
 /* the head: ears, eyes, nose, the line of the mouth; the lower jaw on its own bone, teeth inside */
 const kh=K('head');for(const s of[-1,1]){const b0=[s*.118,.912,.75];lump(o,xf(b0,-.2,s*.4,s*.35),.042,.04,.024,10,fu,FUR,kh,{lit:1,pe:.75});box(o,xf(add(b0,[s*.004,-.004,.016]),-.2,s*.4,s*.35),.034,.03,.006,col('#59616b'),SKIN,kh)}
 for(const s of[-1,1]){const z=.872,[y,rx,ry]=ringAt(BEAR,z),ex=rx*.84,ey=y+ry*.4;box(o,xf([s*ex,ey,z+.008],0,s*.6,s*.12),.044,.03,.014,dk,SKIN,kh);box(o,xf([s*(ex+.006),ey,z+.013],0,s*.6,s*.12),.034,.02,.012,E,GLOW,kh);box(o,xf([s*(ex+.002),ey+.024,z+.002],-.3,s*.6,s*.18),.05,.014,.026,shade(fu,1.02),FUR,kh)}
 lump(o,xf([0,.73,1.08]),.046,.036,.033,10,ns,EYE,kh,{lit:1});for(const s of[-1,1])box(o,xf([s*.019,.72,1.108],0,s*.4,0),.015,.009,.006,col('#0a0a0c'),SKIN,kh);
 for(const s of[-1,1])for(let j=0;j<3;j++){const z0=lr(.93,1.05,j/3),z1=lr(.93,1.05,(j+1)/3),[y0,r0,h0]=ringAt(BEAR,z0),[y1,r1,h1]=ringAt(BEAR,z1);o.quad([s*r0*.82,y0-h0*.62,z0],[s*r1*.82,y1-h1*.62,z1],[s*r1*.84,y1-h1*.68,z1],[s*r0*.84,y0-h0*.68,z0],col('#30343a'),SKIN,kh,kh,kh,kh)}
 const kj=K('jaw');loft(o,[{c:[0,.645,.86],rx:.085,rz:.038,k:kj,cc:fu,mt:FUR},{c:[0,.648,.96],rx:.064,rz:.032,k:kj,cc:fu,mt:FUR},{c:[0,.656,1.045],rx:.04,rz:.023,k:kj,cc:fu,mt:FUR}],{n:7,side:[1,0,0],fwd:[0,1,0],cap1:.008,j:.05});
 box(o,p=>add([0,.654,.95],p),.075,.012,.13,col('#3a1c1c'),SKIN,kj);for(const s of[-1,1]){loft(o,[{c:[s*.026,.66,1.005],rx:.007,rz:.007,k:kj,cc:col('#eeeadc'),mt:EYE},{c:[s*.026,.684,1.008],rx:.001,rz:.001,k:kj,cc:col('#eeeadc'),mt:EYE}],{n:4});loft(o,[{c:[s*.03,.676,.995],rx:.008,rz:.008,k:kh,cc:col('#eeeadc'),mt:EYE},{c:[s*.03,.65,1.0],rx:.001,rz:.001,k:kh,cc:col('#eeeadc'),mt:EYE}],{n:4})}
 o.tint=null}
/* a crow: a heavy body, a thick hooked beak, a scowling brow over eyes that glow, shaggy throat; wings of long fingered primaries,
   secondaries and coverts, a long wedge of a tail; scaled legs and talons (tucked in flight) */
const CROW=[[-.2,.012,.03,.025],[-.16,.006,.062,.056],[-.1,-.002,.092,.09],[-.02,-.008,.108,.108],[.06,-.004,.11,.114],[.12,.014,.094,.1],[.17,.042,.072,.076],[.21,.072,.064,.068],[.25,.09,.068,.07],[.29,.092,.062,.064],[.318,.092,.044,.048]];
function crowBody(o,D,c){const R=D.R,bd=c('body'),wg=c('wing'),cv=c('covert'),bk=c('beak'),lg=c('leg'),E=c('eye'),cw=c('claw'),ch=c('chest'),tp=D.pal.tip?c('tip'):null;
 const kz=z=>z<.08?K('body'):z<.17?K('body','neck',sm(.08,.17,z)):z<.22?K('neck'):z<.26?K('neck','head',sm(.22,.26,z)):K('head'),un=shade(bd,.78);
 o.tint=(cc,n)=>n[1]<-.3?mixc(cc,un,sm(-.3,-.9,n[1])*.6):cc;
 loft(o,CROW.map(([z,y,rx,ry],i)=>({c:[0,y,z],rx,rz:ry,k:kz(z),cc:i>=2&&i<=5?ch:bd,mt:HAIR,pr:a=>{const s_=Math.sin(a);return i>=2&&i<=5&&s_<-.2?1.05:1}})),{n:9,side:[1,0,0],fwd:[0,1,0],cap0:-.005,j:.08});
 o.tint=null;
 /* chest feathers in rows of points */for(let r_=0;r_<3;r_++)for(let i=0;i<3;i++){const z=lr(.1,-.06,r_/2),[y,rx,ry]=ringAt(CROW,z),x=(i-1)*rx*.42,b0=[x,y-ry*.92,z+.02],d=nrm([x*.4,-.25,-1]);feather(o,b0,d,[1,0,0],.075,.05,shade(ch,lr(.9,1.06,o.r())),HAIR,kz(z))}
 /* the beak: a thick upper bill hooked at the tip, the lower on the jaw */{const k=K('head');loft(o,[[.098,.3,.026,.022],[.095,.35,.021,.018],[.086,.395,.014,.013],[.072,.43,.007,.008],[.055,.448,.002,.002]].map(([y,z,rx,ry])=>({c:[0,y,z],rx,rz:ry,k,cc:bk,mt:EYE})),{n:4,side:[1,0,0],fwd:[0,1,0]});
  const kj=K('jaw');loft(o,[[.072,.3,.021,.012],[.067,.35,.016,.01],[.063,.4,.008,.006],[.061,.425,.002,.002]].map(([y,z,rx,ry])=>({c:[0,y,z],rx,rz:ry,k:kj,cc:shade(bk,.82),mt:EYE})),{n:4,side:[1,0,0],fwd:[0,1,0]});
  box(o,p=>add([0,.076,.34],p),.022,.008,.07,col('#2a0e10'),SKIN,kj)}
 /* eyes under a scowling brow */for(const s of[-1,1]){const k=K('head'),[y,rx,ry]=ringAt(CROW,.272),ex=rx*.93;box(o,xf([s*ex,y+.014,.272],0,s*.5,0),.024,.015,.008,E,GLOW,k);box(o,xf([s*(ex-.004),y+.03,.27],.15,s*.42,s*-.38),.048,.012,.03,shade(bd,.82),HAIR,k)}
 /* the shaggy throat and nape */for(let i=0;i<6;i++){const t=i/5,z=lr(.2,.27,1-Math.abs(t*2-1)),[y,rx,ry]=ringAt(CROW,z),x=lr(-.6,.6,t)*rx,b0=[x,y-ry*.8,z],d=nrm([x*.8,-1,-.35]);loft(o,[{c:b0,rx:.016,rz:.012,k:kz(z),cc:bd,mt:HAIR},{c:add(b0,mul(d,lr(.04,.06,o.r()))),rx:.002,rz:.002,k:kz(z),cc:shade(bd,1.1),mt:HAIR}],{n:4})}
 for(let i=0;i<3;i++){const z=.21-.02*i,[y,rx,ry]=ringAt(CROW,z),b0=[(i-1)*.02,y+ry*.85,z],d=nrm([(i-1)*.3,.35,-1]);loft(o,[{c:b0,rx:.016,rz:.012,k:kz(z),cc:bd,mt:HAIR},{c:add(b0,mul(d,.06)),rx:.002,rz:.002,k:kz(z),cc:shade(bd,1.1),mt:HAIR}],{n:4})}
 /* wings */for(const s of[-1,1]){const S_=s>0?'R':'L',W0=R['wing'+S_],H0=R['hand'+S_],kw=K('wing'+S_),kh=K('hand'+S_),kwh=K('wing'+S_,'hand'+S_,.5),tip=add(H0,[s*.15,-.004,-.06]),up=[0,1,0];
  loft(o,[{c:add(W0,[s*-.025,0,.0]),rx:.034,rz:.024,k:K('body','wing'+S_,.6),cc:bd,mt:HAIR},{c:lerp(W0,H0,.5),rx:.026,rz:.017,k:kw,cc:wg,mt:HAIR},{c:H0,rx:.019,rz:.013,k:kwh,cc:wg,mt:HAIR},{c:tip,rx:.006,rz:.005,k:kh,cc:wg,mt:HAIR}],{n:5,side:[0,0,1],fwd:[0,1,0]});
  for(let i=0;i<7;i++){const t=i/6,b=lerp(add(W0,[s*.015,-.006,-.012]),add(H0,[0,-.006,-.012]),t),d=nrm([s*.14*t,0,-1]);feather(o,add(b,[0,-.002*(i%2),0]),d,nrm(cross(up,d)),.19+.03*t,.062,shade(wg,i%2?.94:1),HAIR,t<.8?kw:kwh,tp,GLOW)}
  for(let i=0;i<7;i++){const t=i/6,b=lerp(add(H0,[s*-.006,-.008,-.012]),add(tip,[s*-.02,-.006,.0]),t*.86),ang=lr(.3,1.2,t),d=nrm([s*Math.sin(ang),0,-Math.cos(ang)]);feather(o,add(b,[0,-.002*i,0]),d,nrm(cross(up,d)),lr(.22,.27,t)-(i===6?.03:0),lr(.056,.046,t),shade(wg,i%2?.92:1),HAIR,kh,tp,GLOW)}
  for(let i=0;i<9;i++){const t=i/8,b=lerp(add(W0,[0,.006,.0]),add(H0,[s*.015,.006,0]),t),d=nrm([s*.15*t,0,-1]);feather(o,b,d,nrm(cross(up,d)),.1+.02*Math.sin(t*PI),.058,shade(cv,lr(.92,1.06,o.r())),HAIR,t<.85?kw:kwh)}
  for(let i=0;i<5;i++){const t=i/4,b=lerp(add(H0,[0,.004,-.004]),add(tip,[s*-.04,.003,.008]),t),ang=lr(.35,1.05,t),d=nrm([s*Math.sin(ang),0,-Math.cos(ang)]);feather(o,b,d,nrm(cross(up,d)),.1,.05,shade(cv,lr(.92,1.06,o.r())),HAIR,kh)}}
 /* the tail: a wedge of feathers, the coverts over them */{const T0=R.tail,k=K('tail'),up=[0,1,0];for(let i=0;i<9;i++){const t=i/8,a=lr(-.32,.32,t),d=nrm([Math.sin(a),0,-Math.cos(a)]),b=add(T0,[Math.sin(a)*.012,-.002*Math.abs(i-4),0]);feather(o,b,d,nrm(cross(up,d)),.26-.07*Math.abs(t*2-1),.062,shade(wg,i%2?.93:1),HAIR,k,tp,GLOW)}
  for(let i=0;i<5;i++){const a=lr(-.25,.25,i/4),d=nrm([Math.sin(a),0,-Math.cos(a)]);feather(o,add(T0,[0,.01,.035]),d,nrm(cross(up,d)),.13,.056,shade(cv,lr(.92,1.05,o.r())),HAIR,k)}}
 /* legs: a feathered thigh, a scaled shank, three toes forward and one back, black talons */for(const s of[-1,1]){const S_=s>0?'R':'L',A=R['leg'+S_],F_=R['foot'+S_],kl=K('leg'+S_),kf=K('foot'+S_);
  lump(o,xf(add(A,[0,.008,0])),.032,.03,.038,9,un,HAIR,K('body','leg'+S_,.5));loft(o,[{c:add(A,[0,-.02,0]),rx:.011,rz:.011,k:kl,cc:lg,mt:SKIN},{c:F_,rx:.009,rz:.009,k:K('leg'+S_,'foot'+S_,.5),cc:lg,mt:SKIN}],{n:5});
  for(const a of[-.5,0,.5,PI]){const d=[Math.sin(a),0,Math.cos(a)],L_=a===PI?.032:.048,b1=add(F_,add(mul(d,L_*.55),[0,-.004,0])),b2=add(F_,add(mul(d,L_),[0,-.01,0]));
   loft(o,[{c:F_,rx:.008,rz:.008,k:kf,cc:lg,mt:SKIN},{c:b1,rx:.006,rz:.006,k:kf,cc:lg,mt:SKIN},{c:b2,rx:.004,rz:.004,k:kf,cc:lg,mt:SKIN}],{n:4});loft(o,[{c:b2,rx:.0045,rz:.0045,k:kf,cc:cw,mt:EYE},{c:add(b2,add(mul(d,.016),[0,-.013,0])),rx:.001,rz:.001,k:kf,cc:cw,mt:EYE}],{n:4})}}}
RIG.bear=(R=>{for(const s of['legF','shinF','pawF','legB','shinB','pawB']){const p=R[s+'R'];R[s+'L']=[-p[0],p[1],p[2]]}return R})({root:[0,0,0],body:[0,.66,-.34],chest:[0,.66,.24],neck:[0,.69,.52],head:[0,.73,.8],jaw:[0,.655,.86],tail:[0,.66,-.76],
 legFR:[.18,.6,.33],shinFR:[.2,.34,.31],pawFR:[.2,.075,.35],legBR:[.18,.64,-.45],shinBR:[.2,.37,-.37],pawBR:[.19,.075,-.5]});
RIG.crow=(R=>{for(const s of['wing','hand','leg','foot']){const p=R[s+'R'];R[s+'L']=[-p[0],p[1],p[2]]}return R})({root:[0,0,0],body:[0,0,0],neck:[0,.045,.15],head:[0,.085,.23],jaw:[0,.07,.3],tail:[0,.01,-.18],
 wingR:[.07,.055,.06],handR:[.3,.062,.01],legR:[.045,-.05,.02],footR:[.05,-.13,.02]});

/* ---------------- dress ---------------- */
/* a hood: an open shell round the head, deep enough that the face sits in its shadow; a soft peak behind; dark inside; it runs down
   into the mantle */
function headOf(D){if(D.face)return[D.face,D.faceW];const h=D.R.head,hs=D.headS||1,at0=[0,h[1]-.035,h[2]+.004];return[headSurf({rows:MANROWS,feat:[]}),p=>add(at0,mul(p,hs))]}
/* a ring round the head at dy, gap out from it (more behind by gb), open in front where |x| < ex (no opening when ex is 0): n+1 points */
function headRing(H,dy,gap,ex,n,gb,fold,fw){const r=H.rowAt(dy),hw=r[1]+gap,zf=r[2]+gap,zb=r[3]+gap+(gb||0),ae=ex?Math.acos(cl(ex/hw,-1,1)):PI/2,pts=[];
 for(let j=0;j<=n;j++){const a=lr(ae,-PI-ae,j/n),c=Math.cos(a),s=Math.sin(a),p=r[5],q=Math.pow(Math.pow(Math.abs(c),p)+Math.pow(Math.abs(s),p),-1/p)*(fold&&j>0&&j<n?1+fold*(j%2?1:-.35):1);pts.push([c*hw*q,dy,r[4]+s*(s>0?zf:zb)*q+(fw&&s>0?fw*Math.sqrt(s):0)])}return pts}
/* a hood: close over the skull and roomy behind, its rim framing the face from the brow (a soft point over the forehead) down the cheeks
   to the jaw, the inside dark, a seam over the crown; it falls to the shoulders below */
function hood(o,D,cc,opt={}){const[H,W]=headOf(D),k=K('head'),ins=D.hoodIn||shade(cc,.3),n=16,ph=o.hint,lo=opt.low;
 const HR=[[-.135,.105,.074,.065,K('neck','head',.1),.06],[-.095,.074,.075,.052,K('neck','head',.35),.05],[-.055,.052,.077,.042,K('neck','head',.7),.04],[-.01,.042,.078,.036,k,.03],[.035,.038,.08,.035,k,.025],[.08,.037,.081,.035,k,.02],[.12,.038,lo>1?.062:.075,.035,k,.02],
  [.15,.04,lo>1?.022:lo?.03:.056,.035,k,.016],[.175,.041,lo?0:.032,.034,k,.012],[.196,.039,lo?0:.012,.032,k,.01],[.214,.034,0,.028,k,.008],[.228,.022,0,.02,k,0]];
 const rm=opt.room||1,ring=(sc)=>HR.map(([dy,gap,ex,gb,kk,fd])=>headRing(H,dy,gap*rm*sc-(sc<1?.006:0),ex*(ex?Math.min(rm,1.12):1),n,gb,fd,dy>-.07?.022*sm(-.07,.0,dy):0).map(W));
 const pk=opt.peak===undefined?.02:opt.peak,O=ring(1),I=ring(.66),top=W([0,.25+pk,-.03+pk*.4]),topI=W([0,.236+pk*.8,-.028+pk*.35]);
 o.hint=c_=>{const q=c_;return[0,q[1],W([0,0,-.01])[2]]};
 for(const[R2,cc_,tp]of[[O,cc,top],[I,ins,topI]]){for(let i=0;i<R2.length-1;i++)for(let j=0;j<n;j++){const sh=(i===0?.9:1)*(j%2?1.03:.95);o.quad(R2[i][j],R2[i+1][j],R2[i+1][j+1],R2[i][j+1],shade(cc_,sh),CLOTH,HR[i][4],HR[i+1][4],HR[i+1][4],HR[i][4],.05)}
  const L_=R2[R2.length-1];for(let j=0;j<n;j++)o.tri(L_[j],tp,L_[j+1],o.jit(shade(cc_,.96)),CLOTH,k,k,k)}
/* the rim: the cloth folded at the edge stands proud */
 const rimC=shade(cc,.84);for(let i=0;i<O.length-1;i++){if(!HR[i][2]&&!HR[i+1][2])continue;for(const j of[0,n])o.quad(O[i][j],O[i+1][j],I[i+1][j],I[i][j],rimC,CLOTH,HR[i][4],HR[i+1][4],HR[i+1][4],HR[i][4],.03)}
 o.hint=ph}
/* a mantle (a short cape over the shoulders, round the neck) dipping to a point in front, its hem jagged */
function mantle(o,D,cc,opt={}){const T_=D.trunk||(y_=>[.168,.118,0]);const R=D.R,y0=R.neck[1]+(opt.y0===undefined?.06:opt.y0),n=20,rows_=[],ln=opt.len||1,W=opt.w||1,nr=5,cp=opt.cape?1:0;
 /* a cowl: snug round the neck, over the tops of the shoulders, falling lowest in front in heavy folds (a capelet over the shoulders
    when cape) */
 const yEnd=a=>{const s=Math.sin(a),c=Math.abs(Math.cos(a)),fr=Math.max(0,s),bk=Math.max(0,-s);return lr(R.neck[1]-.035-.13*cp,R.chest[1]+(opt.drop||.06)+.02,fr*fr*ln)-bk*bk*(.03+.12*cp)-cp*c*.02};
 for(let i=0;i<nr;i++){const t=i/(nr-1),row=[];for(let j=0;j<n;j++){const a=j/n*TAU,s=Math.sin(a),c=Math.cos(a),fr=Math.max(0,s),y=lr(y0,yEnd(a),Math.pow(t,.9)),tr=T_(y),pl=1+(j%2?.06:-.012)*t*(1+.6*fr),
   rx=Math.max(lr(.1,.15*W,t),tr[0]*1.04+.02+.035*cp*t),rz=Math.max(lr(.104,.13*W,t),tr[1]*1.12+.026+.02*cp*t);let yy=y;if(i===nr-1)yy-=(j%2?.03+.06*cp:0)*ln+o.r()*(.01+.03*cp);row.push([c*rx*pl,yy,(s*rz*(s<0?1.05:1))*pl+tr[2]+.012])}rows_.push(row)}
 rows(o,rows_,cc,CLOTH,(p,i)=>{const ax=Math.abs(p[0]);if(i<1)return K('chest','neck',.35);if(ax>.15&&i>=2)return K('chest',p[0]>0?'armR':'armL',.3*sm(.15,.24,ax));return K('chest')},{closed:true,j:.06,ccf:(i)=>shade(cc,i===0?.88:1-.035*i)});
 /* the lip of the cowl rolled over at the neck */{const Ln=[];for(let j=0;j<=n;j++){const a=j/n*TAU;Ln.push({c:[Math.cos(a)*.104,y0-.004,Math.sin(a)*.108+.014],rx:.011,rz:.011,k:K('chest','neck',.4),cc:shade(cc,.95),mt:CLOTH})}loft(o,Ln,{n:5,j:.05,side:[0,1,0],fwd:[0,0,1]})}
 if(opt.clasp){const yc=R.chest[1]+(opt.drop||.06)+.05;lump(o,xf([-.07,yc,T_(yc)[1]+.05]),.026,.026,.014,10,opt.clasp,MET(.4),K('chest'),{lit:1})}}
/* a cloak down the back to the calves: rows from the shoulders, wider and further back as they fall; the hem tattered */
function cloak(o,D,cc,opt={}){const T_=D.trunk||(y_=>[.168,.118,0]);const R=D.R,y0=R.neck[1]-.03,y1=opt.hem||.34,n=9,m=7,Rw=[],wk=Math.max(1,T_(R.chest[1]+.1)[0]/.19),w0=(opt.w0||.19)*wk,w1=(opt.w1||.33)*wk,bk=Math.max(.13,T_(R.chest[1]+.1)[1]+.03);
 for(let i=0;i<m;i++){const t=i/(m-1),y=lr(y0,y1,t),hw=lr(w0,w1,Math.pow(t,.7)),bz=-lr(bk,bk+.11,Math.pow(t,.8)),row=[];
  for(let j=0;j<n;j++){const u=j/(n-1)*2-1,a=u*1.25;let p=[Math.sin(a)*hw,y,bz-Math.cos(a)*.06*(1-.3*t)+(Math.abs(u)>.8?.06*(Math.abs(u)-.8)/.2*t:0)-(j%2?.028:0)*sm(.1,1,t)];
   if(i===m-1){p[1]+=(j%2?.07:0)+o.r()*.03;if(opt.rag)p[1]+=(o.r()<.3?.06:0)}if(i===0)p[2]+=.03;row.push(p)}Rw.push(row)}
 rows(o,Rw,cc,CLOTH,(p,i)=>i===0?K('chest'):K('chest','cape',sm(0,.75,i/(m-1))*.92),{j:.06,ccf:(i)=>shade(cc,1-.04*i)})}
/* a skirt (a tunic's lower part, a loincloth): rows round the hips; open at the sides when split; the hem jagged */
function skirt(o,D,cc,opt={}){const T_=D.trunk||(y_=>[.168,.118,0]);const R=D.R,y0=opt.y0||R.hips[1]+.04,y1=opt.y1||R.hips[1]-.3,m=4,n=opt.n||14,Rw=[],r0x=Math.max(opt.r0x||.178,T_(y0)[0]*1.07+.012),r0z=Math.max(opt.r0z||.125,T_(y0)[1]*1.07+.012),fl=opt.fl||.06,gap=opt.gap||0;
 for(let i=0;i<m;i++){const t=i/(m-1),y=lr(y0,y1,t),row=[];for(let j=0;j<=n;j++){const pl=1+(j%2?.07:-.015)*t*(opt.pleat===undefined?1:opt.pleat),rx=(r0x+fl*t)*pl,rz=(r0z+fl*.8*t)*pl,a=-PI/2+gap+(TAU-2*gap)*j/n;let yy=y;
  if(i===m-1){yy+=(j%2?(opt.zz||.05):0)+o.r()*.02;const s=Math.sin(a);if(opt.front)yy+=s>0?-opt.front:0;if(opt.back)yy+=s<0?-opt.back:0}row.push([Math.cos(a)*rx,yy,Math.sin(a)*rz])}Rw.push(row)}
 /* split into panels: front, back and sides each sway with its own leg */
 rows(o,Rw,cc,opt.mt===undefined?LEATH:opt.mt,(p,i)=>{const t=i/(m-1);if(t<.01)return K('hips');const sd=p[0]>0?'legR':'legL',w=t*(opt.sway||.7)*sm(.02,.12,Math.abs(p[0]));return K('hips',sd,w)},{j:.06,ccf:opt.ccf});
 return Rw}
/* a belt: a band round the waist, a buckle, pouches */
function belt(o,D,y,cc,opt={}){const T_=D.trunk||(y_=>[.168,.118,0]);const k=K('hips'),rx=opt.rx||Math.max(.172,T_(y)[0]*1.07+.01),rz=opt.rz||Math.max(.122,T_(y)[1]*1.07+.01),h=opt.h||.045;
 loft(o,[{c:[0,y-h/2,.004],rx,rz,k,cc,mt:LEATH},{c:[0,y+h/2,.004],rx,rz,k,cc,mt:LEATH}],{n:14});
 if(opt.buckle)slab(o,[[-1,-1],[1,-1],[1,1],[-1,1]].map(p=>[p[0]*.028,p[1]*.024]),.012,p=>add([0,y,rz+.008],p),opt.buckle,MET(.6),k,{bv:.3});
 if(opt.buckle)box(o,p=>add([0,y,rz+.016],p),.03,.022,.006,shade(cc,.7),LEATH,k);
 for(const pp of opt.pouch||[]){const a=pp[0],x=Math.cos(a)*(rx+.02),z=Math.sin(a)*(rz+.02);box(o,xf([x,y-.03,z],0,-a+PI/2,0),.06,.065,.035,pp[1]||shade(cc,1.1),LEATH,k,{tp:.9})}}
/* a strap laid over the front of the trunk from a (x,y) to b (x,y): points on the line are set onto the trunk's surface (D.trunk(y) gives
   its half-widths and middle), a little proud; w wide */
function strap(o,D,cc,a,b,opt={}){const n=opt.n||7,w=(opt.w||.042)/2,up=opt.up||.012,mt=opt.mt===undefined?LEATH:opt.mt,P_=[],k=opt.k||(p=>p[1]>D.R.chest[1]-.05?K('chest'):p[1]>D.R.spine[1]?K('spine','chest',.5):K('hips','spine',.5));
 const surf=(x,y,sd)=>{if(D.surfZ)return[x,y,D.surfZ(x,y,sd)+sd*(up+.004)];const T_=D.trunk(y),u=cl(x/T_[0],-.97,.97),z=T_[2]+sd*T_[1]*Math.sqrt(1-u*u)*1.02;return[x,y,z+sd*up]};
 const sd=opt.back?-1:1,d=[b[0]-a[0],b[1]-a[1]],dl=Math.hypot(d[0],d[1])||1,nx=-d[1]/dl*w,ny=d[0]/dl*w;
 for(let i=0;i<=n;i++){const t=i/n,x=lr(a[0],b[0],t),y=lr(a[1],b[1],t);P_.push([surf(x+nx,y+ny,sd),surf(x-nx,y-ny,sd)])}
 for(let i=0;i<n;i++){const A=P_[i],B=P_[i+1];o.quad(A[0],B[0],B[1],A[1],cc,mt,k(A[0]),k(B[0]),k(B[1]),k(A[1]),.05)}
 return P_}
/* a cloth mask over the nose and mouth, wrapped round to the ears, its lower edge falling to a point */
function mask(o,D,cc){const[H,W]=headOf(D),k=K('head'),n=16,a0=-.3,a1=PI+.3,ph=o.hint;
 const tent=(x,dy)=>{const nh=dy>.1?0:dy>.062?lr(0,.031,(.1-dy)/.038):dy>.045?lr(.031,.024,(.062-dy)/.017):lr(.024,0,cl((.045-dy)/.06,0,1));return Math.max(0,nh-Math.abs(x)*.9)};
 const Vy=[.086,.07,.05,.025,0,-.025,-.045],G=Vy.map((dy,i)=>{const P_=[];for(let j=0;j<=n;j++){const a=lr(a0,a1,j/n),p=H.P(a,dy),nn=H.N(a,dy),fr=Math.max(0,Math.sin(a)),last=i===Vy.length-1;
   let q=add(p,mul(nn,.008+tent(p[0],dy)));if(last)q=add(q,[0,-.03*fr*fr-.006,.01*fr]);P_.push(W(q))}return P_});
 o.hint=c_=>[0,c_[1],W([0,0,-.02])[2]];
 for(let i=0;i<G.length-1;i++)for(let j=0;j<n;j++)o.quad(G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1],shade(cc,1-.03*i),CLOTH,k,k,k,k,.06);
 /* a fold over the bridge */const t=G[0];for(let j=3;j<n-2;j++)o.quad(t[j],t[j+1],add(t[j+1],[0,.008,-.003]),add(t[j],[0,.008,-.003]),shade(cc,.8),CLOTH,k,k,k,k);
 o.hint=ph}
/* a helm with a nose guard: a dome from the brow up, a raised band round the brow, a strip down the front over the nose */
function helmNasal(o,D,cc,opt={}){const[H,W]=headOf(D),k=K('head'),c2=opt.band||shade(cc,.75),n=20,ph=o.hint,mt=MET(.45);
 const bot=a=>{const s=Math.sin(a);return s>0?.112+.006*Math.pow(1-s,2):.118-.058*Math.pow(-s,.8)},V=[0,.22,.45,.68,.86,1],G=[];
 for(const v of V){const row=[];for(let j=0;j<n;j++){const a=-PI/2+j/n*TAU,b=bot(a),dy=lr(b,.222,v),r=H.rowAt(Math.min(dy,.217)),g=.013+.004*(1-v),hw=r[1]+g,zf=r[2]+g,zb=r[3]+g,c=Math.cos(a),s=Math.sin(a),
   sh=dy>.217?Math.sqrt(Math.max(0,1-Math.pow((dy-.217)/.016,2))):1;row.push(W([c*hw*sh,dy,r[4]+s*(s>0?zf:zb)*sh]))}G.push(row)}
 o.hint=c_=>[0,c_[1]-.03,W([0,0,-.01])[2]];
 for(let i=0;i<G.length-1;i++)for(let j=0;j<n;j++){const j2=(j+1)%n;o.quad(G[i][j],G[i+1][j],G[i+1][j2],G[i][j2],cc,mt,k,k,k,k,.04)}
 const tp=W([0,.236,-.014]);for(let j=0;j<n;j++)o.tri(G[G.length-1][j],tp,G[G.length-1][(j+1)%n],o.jit(cc,.04),mt,k,k,k);
 /* the band round the edge, standing proud */{const B0=[],B1=[];for(let j=0;j<n;j++){const a=-PI/2+j/n*TAU,b=bot(a),r=H.rowAt(b+.012),c=Math.cos(a),s=Math.sin(a),f=(dy,g)=>W([c*(r[1]+g),dy,r[4]+s*((s>0?r[2]:r[3])+g)]);B0.push(f(b-.004,.02));B1.push(f(b+.026,.02))}
  for(let j=0;j<n;j++){const j2=(j+1)%n;o.quad(B0[j],B1[j],B1[j2],B0[j2],c2,MET(.35),k,k,k,k,.03);o.quad(G[0][j],B0[j],B0[j2],G[0][j2],shade(c2,.7),MET(.35),k,k,k,k,.02)}}
 /* the crest: along the dome's middle from the brow over the crown to the nape, standing proud */{const cen=W([0,.1,-.005]),Cl=[];for(let i=1;i<G.length;i++)Cl.push(G[i][n/2]);Cl.push(tp);for(let i=G.length-1;i>=2;i--)Cl.push(G[i][0]);
  const up=p=>add(p,mul(nrm(sub(p,cen)),.009));for(let i=0;i<Cl.length-1;i++){const a_=Cl[i],b_=Cl[i+1],ua=up(a_),ub=up(b_);o.hint=cen;o.quad(add(a_,[-.007,0,0]),add(ua,[-.003,0,0]),add(ub,[-.003,0,0]),add(b_,[-.007,0,0]),c2,MET(.4),k,k,k,k,.02);o.quad(add(ua,[.003,0,0]),add(a_,[.007,0,0]),add(b_,[.007,0,0]),add(ub,[.003,0,0]),shade(c2,.85),MET(.4),k,k,k,k,.02);o.quad(add(ua,[-.003,0,0]),add(ua,[.003,0,0]),add(ub,[.003,0,0]),add(ub,[-.003,0,0]),shade(c2,1.1),MET(.4),k,k,k,k,.02)}}
 /* the nose guard, broad at the band and narrowing over the bridge to the tip */{const pts=[[.135,.016,.01],[.11,.013,.008],[.088,.011,.014],[.066,.009,.026]].map(([dy,w,off])=>[W(H.at(-w,dy,off)),W(H.at(w,dy,off)),W(H.at(0,dy,off+.005))]);
  o.hint=W(H.at(0,.09,-.02));for(let i=0;i<pts.length-1;i++){const A_=pts[i],B_=pts[i+1];o.quad(A_[0],A_[2],B_[2],B_[0],cc,MET(.55),k,k,k,k,.02);o.quad(A_[2],A_[1],B_[1],B_[2],shade(cc,.85),MET(.55),k,k,k,k,.02)}
  const e=pts[pts.length-1];o.tri(e[0],e[2],add(e[2],[0,-.004,-.004]),shade(cc,.7),MET(.55),k);o.tri(e[2],e[1],add(e[2],[0,-.004,-.004]),shade(cc,.6),MET(.55),k)}
 if(opt.cheek)for(const s of[-1,1]){const Ay=[.122,.1,.075,.05],Aa=[.78,.45,.12,-.2],Gc=Ay.map((dy,i)=>Aa.map((a,j)=>{const aa=s>0?a:PI-a,p=H.P(aa,dy),nn=H.N(aa,dy),tp_=i===Ay.length-1&&j===0?.012:0;return W(add(add(p,mul(nn,.022)),[0,tp_,0]))}));
  o.hint=W([0,.09,-.01]);for(let i=0;i<Ay.length-1;i++)for(let j=0;j<Aa.length-1;j++)o.quad(Gc[i][j],Gc[i+1][j],Gc[i+1][j+1],Gc[i][j+1],shade(cc,1-.05*i),mt,k,k,k,k,.03);
  for(let i=0;i<Ay.length-1;i++){const a_=Gc[i][0],b_=Gc[i+1][0];o.quad(a_,b_,add(b_,mul(nrm(sub(b_,W([0,.08,0]))),-.006)),add(a_,mul(nrm(sub(a_,W([0,.08,0]))),-.006)),shade(cc,.7),mt,k,k,k,k)}}
 o.hint=ph}
/* a leather cap lined with fur: a crown, a thick band of fur round the face, flaps over the ears */
function capFur(o,D,cc,fur){const[H,W]=headOf(D),k=K('head'),n=16,ph=o.hint;
 const CR=[[-.016,.03,.068],[.02,.026,.072],[.06,.024,.075],[.1,.022,.075],[.128,.022,.068],[.146,.022,.05],[.16,.022,.0],[.18,.021,0],[.2,.02,0],[.217,.018,0]];
 const O=CR.map(([dy,g,ex])=>headRing(H,dy,g,ex,n,.004,0).map(W)),I=CR.map(([dy,g,ex])=>headRing(H,dy,g-.01,ex,n,0,0).map(W)),tp=W([0,.234,-.018]);
 o.hint=c_=>[0,c_[1]-.02,W([0,0,-.01])[2]];
 for(const[R2,c_]of[[O,cc],[I,shade(cc,.45)]]){for(let i=0;i<R2.length-1;i++)for(let j=0;j<n;j++)o.quad(R2[i][j],R2[i+1][j],R2[i+1][j+1],R2[i][j+1],shade(c_,(1-.02*i)*(j%2?1.02:.97)),LEATH,k,k,k,k,.05);if(R2===O){const L_=R2[R2.length-1];for(let j=0;j<n;j++)o.tri(L_[j],tp,L_[j+1],o.jit(c_,.05),LEATH,k,k,k)}}
 /* a seam over the crown */for(let i=4;i<O.length-1;i++){const a_=O[i][n/2],b_=O[i+1][n/2];o.quad(add(a_,[-.004,0,0]),add(b_,[-.004,0,0]),add(b_,[.004,.003,0]),add(a_,[.004,.003,0]),shade(cc,.7),LEATH,k,k,k,k)}
 /* the fur: a thick shaggy roll round the face from jaw to jaw over the brow, and along the lower edge behind */
 const ed=[];for(let i=0;i<CR.length;i++)if(CR[i][2])ed.push(O[i][0]);const top_=[];for(const x of[.046,.023,0,-.023,-.046])top_.push(W(H.at(x,.153,.028)));
 const path=ed.slice().concat(top_,ed.slice().reverse().map(p=>[2*W([0,0,0])[0]-p[0],p[1],p[2]])),cen=W([0,.07,-.01]);
 const L=path.map((p,i)=>{const t=i/(path.length-1),out=nrm(sub(p,cen));return{c:add(p,mul(out,.01)),rx:.024,rz:.019,k,cc:shade(fur,lr(.9,1.05,o.r())),mt:FUR,zig:.004}});
 loft(o,L,{n:7,j:.08,jr:.3,cap0:.01,cap1:.01});
 {const B=headRing(H,-.016,.034,.068,10,.006,0).map(W);loft(o,B.map(p=>({c:p,rx:.016,rz:.014,k,cc:shade(fur,.95),mt:FUR})),{n:5,j:.07,jr:.2})}
 o.hint=ph}
/* a scarf wound about the neck, its end hanging in front */
function scarf(o,D,cc,opt={}){const R=D.R,y=R.neck[1],k=K('neck','chest',.4),n=12;
 loft(o,[{c:[0,y-.04,.012],rx:.13,rz:.13,k,cc,mt:CLOTH},{c:[0,y+.0,.016],rx:.118,rz:.124,k,cc:shade(cc,1.04),mt:CLOTH,zig:.006},{c:[0,y+.05,.018],rx:.094,rz:.1,k,cc:shade(cc,.94),mt:CLOTH},{c:[0,y+.09,.018],rx:.08,rz:.088,k:K('neck'),cc,mt:CLOTH}],{n,j:.07,jr:.05});
 if(opt.tail!==false){const x=opt.tx||-.05;loft(o,[{c:[x,y-.02,.13],rx:.04,rz:.012,k:K('chest'),cc,mt:CLOTH},{c:[x-.01,y-.16,.15],rx:.038,rz:.012,k:K('chest'),cc:shade(cc,.92),mt:CLOTH},{c:[x-.015,y-.22,.15],rx:.034,rz:.01,k:K('chest'),cc:shade(cc,.88),mt:CLOTH,zig:.012}],{n:6,j:.06})}}
/* a collar of shaggy fur over the shoulders */
function furCollar(o,D,fur,opt={}){const T_=D.trunk||(y_=>[.168,.118,0]);const R=D.R,y0=R.neck[1]+.0,n=20,W=opt.w||1,tr=T_(R.neck[1]-.08),wx=Math.max(1,tr[0]/.2),wz=Math.max(1,tr[1]/.15);
 for(const[dy,rx,rz,z]of[[0,.2*W*wx,.16*wz,.012],[-.05,.24*W*wx,.18*wz,.006]]){const rows_=[],k=K('chest');for(let i=0;i<3;i++){const row=[];for(let j=0;j<n;j++){const a=j/n*TAU,sp=i===1?(j%2?1.12:.94):i===2?.86:.78;row.push([Math.cos(a)*rx*sp,y0+dy+(i===0?.05:i===1?.0:-.05)+(i===2&&j%2?-.04:0)+(o.r()-.5)*.02,Math.sin(a)*rz*sp+z])}rows_.push(row)}
  rows(o,rows_,fur,FUR,(p)=>{const ax=Math.abs(p[0]);return ax>.17?K('chest',p[0]>0?'armR':'armL',.3*sm(.17,.26,ax)):K('chest')},{closed:true,j:.09})}}
/* a tabard: a panel hanging in front from the belt, cut to a point */
function tabard(o,D,cc,opt={}){const T_=D.trunk||(y_=>[.168,.118,0]);const R=D.R,y0=opt.y0||R.hips[1]+.05,y1=opt.y1||R.hips[1]-.42,w=opt.w||.085,Rw=[],z0=Math.max(.135,T_(y0)[1]*1.07+.025);
 for(let i=0;i<5;i++){const t=i/4,y=lr(y0,y1,t),z=z0+.03*t,row=[];for(const u of[-1,-.5,0,.5,1]){let yy=y;if(i===4)yy+= (1-Math.abs(u))*-.06+Math.abs(u)*.02;row.push([u*w*(1-.15*t),yy,z+(1-u*u)*.012])}Rw.push(row)}
 rows(o,Rw,cc,CLOTH,(p,i)=>i===0?K('hips'):K('hips',p[0]>0?'legR':'legL',.45*i/4),{j:.05,ccf:(i)=>shade(cc,1-.03*i)});
 if(opt.trim){const tr=opt.trim;for(let i=0;i<4;i++)for(const sd of[0,4]){const a=Rw[i][sd],b=Rw[i+1][sd];box(o,p=>add(lerp(a,b,.5),p),.012,Math.abs(a[1]-b[1])+.01,.008,tr,CLOTH,K('hips'))}}}
/* a shoulder guard: plates (leather, two or three layers) or a steel dome with a rim, rivets or spikes; on the upper arm */
function pauldron(o,D,s,kind,cc,opt={}){const Mo=opt.mt,MT=v=>Mo===undefined?MET(v):Mo;const R=D.R,S_=s>0?'R':'L',A=R['arm'+S_],k=K('chest','arm'+S_,.75),sz=opt.sz||1,tr=opt.trim||shade(cc,.7);
 const at=add(A,[s*.025*sz,.03*sz,-.005]);
 if(kind==='plate'){const cm=opt.wood?LEATH:MT(.55),rim=opt.rim||tr,k=K('chest','arm'+S_,.32);for(let i=0;i<(opt.lames||2);i++){const dy=-i*.078*sz,r0=(.14-.014*i)*sz,L=[];const RR=i?[.86,.97,1.03,1.06]:[.5,.84,1,1.04],YY=i?[-.005,-.035,-.07,-.085]:[.055,.042,.012,-.01];for(let j=0;j<4;j++){const e=j===3;L.push({c:add(at,[s*(.02+.004*j)*sz,(YY[j]+dy*.4)*sz,0]),rx:r0*RR[j]+(e?.012:0),rz:(r0+.02*sz)*RR[j]+(e?.012:0),k,cc:e?rim:(i?shade(cc,.88):cc),mt:e?MT(.5):cm})}
   loft(o,L,{n:7,arc:[s>0?-PI*.62:PI*.38,s>0?PI*.62:PI*1.62],side:[1,0,0],fwd:[0,0,1],j:.04,open:1});
   if(!i)for(const a of[-.75,-.25,.25,.75]){const an=(s>0?0:PI)+a*s,p_=add(at,[s*.04*sz+Math.cos(an)*r0*1.0,-.006*sz,Math.sin(an)*(r0+.02*sz)*1.02]);lump(o,xf(p_),.011*sz,.011*sz,.011*sz,6,shade(rim,1.2),MT(.6),k)}}
  if(opt.noSpike)return;const sp=add(at,[s*.06*sz,.055*sz,-.01*sz]);loft(o,[{c:sp,rx:.03*sz,rz:.03*sz,k,cc:rim,mt:MT(.6)},{c:add(sp,[s*.05*sz,.1*sz,0]),rx:.016*sz,rz:.016*sz,k,cc:shade(rim,1.1),mt:MT(.6)},{c:add(sp,[s*.075*sz,.17*sz,-.01*sz]),rx:.002,rz:.002,k,cc:shade(rim,1.2),mt:MT(.7)}],{n:6});return}
 if(kind==='leather'){for(let i=0;i<3;i++){const dy=-i*.045*sz,r=(.11-.01*i)*sz,L=[];for(let j=0;j<4;j++){const t=j/3;L.push({c:add(at,[s*.01*j*sz,dy-t*.05*sz,0]),rx:r*(1-.15*t),rz:(r+.012)*(1-.1*t),k,cc:j===3?tr:shade(cc,1-.06*i),mt:LEATH})}
   loft(o,L,{n:10,arc:[s>0?-PI*.55:PI*.45,s>0?PI*.55:PI*1.55],side:[1,0,0],fwd:[0,0,1],j:.05})}}
 else{/* steel: a dome over the shoulder and a lame below it */const L=[{c:add(at,[s*.02*sz,.06*sz,0]),rx:.03*sz,rz:.03*sz,k,cc,mt:MT(.55)},{c:add(at,[s*.01*sz,.035*sz,0]),rx:.1*sz,rz:.105*sz,k,cc,mt:MT(.55)},{c:add(at,[0,-.02*sz,0]),rx:.125*sz,rz:.13*sz,k,cc:tr,mt:MT(.45)},{c:add(at,[s*-.005*sz,-.04*sz,0]),rx:.128*sz,rz:.133*sz,k,cc:tr,mt:MT(.45)}];
  loft(o,L,{n:12,arc:[s>0?-PI*.62:PI*.38,s>0?PI*.62:PI*1.62],j:.04});
  loft(o,[{c:add(at,[s*.0,-.055*sz,0]),rx:.12*sz,rz:.126*sz,k,cc,mt:MT(.5)},{c:add(at,[s*-.01*sz,-.1*sz,0]),rx:.112*sz,rz:.118*sz,k,cc:tr,mt:MT(.45)}],{n:12,arc:[s>0?-PI*.55:PI*.45,s>0?PI*.55:PI*1.55],j:.04});
  if(opt.spikes)for(let i=0;i<opt.spikes;i++){const a=lr(-.7,.7,opt.spikes>1?i/(opt.spikes-1):.5),b_=add(at,[s*(.06+.02*Math.cos(a))*sz,.05*sz,Math.sin(a)*.06*sz]);loft(o,[{c:b_,rx:.02*sz,rz:.02*sz,k,cc:opt.spikeC||cc,mt:MT(.6)},{c:add(b_,[s*.05*sz,.06*sz,0]),rx:.002,rz:.002,k,cc:opt.spikeC||cc,mt:MT(.6)}],{n:5,side:[0,0,1],fwd:[1,0,0]})}
  if(opt.rivets)for(const a of[-.6,0,.6])lump(o,xf(add(at,[s*Math.cos(a)*.105*sz,-.0,Math.sin(a)*.11*sz])),.009,.009,.009,7,shade(cc,1.2),MT(.6),k)}}
/* a knee guard of steel over the knee */
function kneeGuard(o,D,s,cc){const R=D.R,S_=s>0?'R':'L',Kn=R['shin'+S_],k=K('shin'+S_);loft(o,[{c:add(Kn,[0,.07,.035]),rx:.05,rz:.03,k,cc:shade(cc,.75),mt:MET(.45)},{c:add(Kn,[0,.03,.06]),rx:.064,rz:.034,k,cc,mt:MET(.5)},{c:add(Kn,[0,-.03,.06]),rx:.06,rz:.032,k,cc,mt:MET(.5)},{c:add(Kn,[0,-.06,.045]),rx:.045,rz:.025,k,cc:shade(cc,.75),mt:MET(.45)}],{n:8,arc:[-.35,PI+.35],fwd:[0,0,1],j:.04})}
/* a sheathed dagger, a pouch: small things on the belt */
function beltKnife(o,D,x,y,cc,hc){const k=K('hips'),z=D.trunk(y)[1]+.03;loft(o,[{c:[x,y+.02,z],rx:.016,rz:.01,k,cc,mt:LEATH},{c:[x+.02,y-.16,z+.02],rx:.012,rz:.008,k,cc,mt:LEATH}],{n:6,cap1:.012});loft(o,[{c:[x,y+.02,z],rx:.012,rz:.012,k,cc:hc,mt:LEATH},{c:[x-.006,y+.09,z-.004],rx:.012,rz:.012,k,cc:hc,mt:LEATH}],{n:5});box(o,p=>add([x,y+.025,z],p),.06,.014,.02,STEELD,MET(.5),k)}
function ropeCoil(o,D,x,y,cc){const k=K('hips'),z=D.trunk(y)[1]*.55+.03;for(let i=0;i<3;i++){const c=[x,y-.02*i,z+.004*i],pts=[];loft(o,Array.from({length:9},(_,j)=>{const a=j/8*TAU;return{c:[c[0]+Math.cos(a)*.05,c[1]+Math.sin(a)*.05,c[2]],rx:.008,rz:.008,k,cc:shade(cc,1-.05*i),mt:CLOTH}}),{n:4,side:[0,0,1],fwd:[1,0,0]})}}

/* ---------------- weapons (each its own mesh, in the hand; grip at the origin, the blade along +y) ---------------- */
const STEEL=col('#c9cfd5'),STEELD=col('#8a9198'),WOOD=col('#6a4a2e'),WRAP=col('#4a3220'),BRASS=col('#b08a48');
function wScimitar(o,opt={}){const L=opt.len||.74,bc=opt.blade||STEEL,ed=opt.edge||shade(bc,1.15),k=[0],th=.009;
 /* the blade in the y-z plane (edge toward +z, the spine behind), thin in x; it broadens toward the tip and sweeps back */
 const N=9,pts=[];for(let i=0;i<=N;i++){const t=i/N,y=.075+t*L,cz=-Math.pow(t,2)*.12*(opt.curve||1),w=lr(.05,.09,sm(0,.8,t))*(t>.82?1-(t-.82)/.18*.72:1);pts.push({y,cz,w})}
 const sec=q=>[[0,q.y,q.cz],[th,q.y,q.cz+q.w*.55],[0,q.y,q.cz+q.w],[-th,q.y,q.cz+q.w*.55]];
 for(let i=0;i<N;i++){const A=sec(pts[i]),B=sec(pts[i+1]);o.quad(A[0],B[0],B[1],A[1],shade(bc,1.0),EYE,k,k,k,k,.03);o.quad(A[1],B[1],B[2],A[2],ed,EYE,k,k,k,k,.03);o.quad(A[0],A[3],B[3],B[0],shade(bc,.9),EYE,k,k,k,k,.03);o.quad(A[3],A[2],B[2],B[3],shade(ed,.92),EYE,k,k,k,k,.03)}
 const tp=pts[N],S=sec(tp),tip=[0,tp.y+.07,tp.cz+tp.w*.2];for(let i=0;i<4;i++)o.tri(S[i],S[(i+1)%4],tip,i===1||i===2?ed:bc,EYE,k);
 /* guard (along the edge line), grip, pommel */const gc=opt.guard||STEELD;box(o,p=>add([0,.062,.022],p),.03,.024,.15,gc,MET(.5),k,{tp:.9});for(const s of[-1,1])box(o,xf([0,.05,.022+s*.08],s*.55,0,0),.026,.02,.03,gc,MET(.5),k);
 loft(o,[{c:[0,-.09,.022],rx:.019,rz:.019,k,cc:WRAP,mt:LEATH},{c:[0,.05,.022],rx:.017,rz:.017,k,cc:WRAP,mt:LEATH}],{n:6,j:.08});
 lump(o,xf([0,-.105,.022]),.025,.022,.025,10,gc,MET(.5),k)}
/* a straight sword: a diamond blade with a fuller */
function wSword(o,opt={}){const L=opt.len||.85,w=opt.w||.05,bc=opt.blade||STEEL,k=[0],th=.012,bmt=opt.glow?GLOW:EYE;
 const Y=[.07,.07+L*.85,.07+L];for(const[a,b,wa,wb]of[[Y[0],Y[1],w,w*.88],[Y[1],Y[2],w*.88,0.002]]){const A=[[th,a,0],[0,a,wa],[-th,a,0],[0,a,-wa]],B=[[th*(wb>.01?1:.2),b,0],[0,b,wb],[-th*(wb>.01?1:.2),b,0],[0,b,-wb]];
  for(let i=0;i<4;i++){const i2=(i+1)%4;o.quad(A[i],B[i],B[i2],A[i2],i%2?shade(bc,1.06):shade(bc,.92),bmt,k,k,k,k,.04)}}
 if(opt.notch)for(let i=0;i<opt.notch;i++){const y=.2+i*.11;o.tri([0,y,-w*1.02],[0,y+.025,-w*.6],[0,y+.05,-w*1.02],shade(bc,.6),MET(.5),k)}
 box(o,p=>add([0,.058,0],p),.036,.024,opt.gw||.19,opt.guard||STEELD,MET(.5),k,{tp:.85});
 loft(o,[{c:[0,-.1,0],rx:.018,rz:.018,k,cc:opt.grip||WRAP,mt:LEATH},{c:[0,.046,0],rx:.016,rz:.016,k,cc:opt.grip||WRAP,mt:LEATH}],{n:6,j:.08});
 lump(o,xf([0,-.115,0]),.026,.024,.026,10,opt.guard||STEELD,MET(.5),k)}

/* a curved knife with a notched back and a brass guard */
function wDagger(o,opt={}){const L=opt.len||.42,bc=opt.blade||STEEL,ed=shade(bc,1.15),k=[0],th=.008,N=6,pts=[];
 for(let i=0;i<=N;i++){const t=i/N;pts.push({y:.05+t*L,cz:-Math.pow(t,1.8)*.09,w:lr(.04,.058,sm(0,.6,t))*(t>.7?1-(t-.7)/.3*.75:1)})}
 const sec=q=>[[0,q.y,q.cz],[th,q.y,q.cz+q.w*.55],[0,q.y,q.cz+q.w],[-th,q.y,q.cz+q.w*.55]];
 for(let i=0;i<N;i++){const A=sec(pts[i]),B=sec(pts[i+1]);o.quad(A[0],B[0],B[1],A[1],bc,EYE,k,k,k,k,.03);o.quad(A[1],B[1],B[2],A[2],ed,EYE,k,k,k,k,.03);o.quad(A[0],A[3],B[3],B[0],shade(bc,.9),EYE,k,k,k,k,.03);o.quad(A[3],A[2],B[2],B[3],shade(ed,.92),EYE,k,k,k,k,.03)}
 const tp=pts[N],S=sec(tp),tip=[0,tp.y+.06,tp.cz+tp.w*.9];for(let i=0;i<4;i++)o.tri(S[i],S[(i+1)%4],tip,i===1||i===2?ed:bc,EYE,k);
 if(opt.notch!==false)for(let i=1;i<4;i++){const q=pts[i];o.tri([.0,q.y,q.cz+.002],[0,q.y+.02,q.cz-.012],[0,q.y+.04,q.cz+.002],shade(bc,.55),MET(.5),k)}
 const gc=opt.guard||BRASS;box(o,p=>add([0,.044,.016],p),.026,.02,.09,gc,MET(.6),k,{tp:.8});lump(o,xf([0,.044,.064]),.014,.014,.014,8,gc,MET(.6),k);
 loft(o,[{c:[0,-.07,.018],rx:.016,rz:.016,k,cc:opt.grip||col('#3a2a20'),mt:LEATH},{c:[0,.034,.018],rx:.015,rz:.015,k,cc:opt.grip||col('#3a2a20'),mt:LEATH}],{n:6,j:.08});lump(o,xf([0,-.084,.018]),.017,.016,.017,8,gc,MET(.6),k)}
/* a spear: an ash shaft held at its middle, a leaf blade, a binding and a streamer of cloth or feathers */
function wSpear(o,opt={}){const k=[0],wd=opt.wood||col('#7a5a3a'),hb=opt.head||STEEL,L0=opt.butt||-.85,L1=opt.top||1.05;
 loft(o,[{c:[0,L0,0],rx:.017,rz:.017,k,cc:shade(wd,.9),mt:LEATH},{c:[0,(L0+L1)/2,0],rx:.019,rz:.019,k,cc:wd,mt:LEATH},{c:[0,L1,0],rx:.016,rz:.016,k,cc:wd,mt:LEATH}],{n:6,cap0:0,j:.06});
 box(o,p=>add([0,L0-.02,0],p),.034,.05,.034,STEELD,MET(.5),k,{tp:.7});
 /* the head: a leaf of steel with a ridge */const H=[[0,0],[.03,.05],[.038,.11],[.026,.18],[0,.27]];for(const sd of[-1,1])for(let i=0;i<H.length-1;i++){const a=H[i],b=H[i+1];const A=[0,L1+a[1],sd*a[0]],B=[0,L1+b[1],sd*b[0]],Ar=[.012*(1-i/4),L1+a[1],0],Br=[.012*(1-(i+1)/4),L1+b[1],0],Al=[-.012*(1-i/4),L1+a[1],0],Bl=[-.012*(1-(i+1)/4),L1+b[1],0];o.quad(Ar,A,B,Br,shade(hb,1.06),EYE,k,k,k,k,.03);o.quad(Al,Bl,B,A,shade(hb,.92),EYE,k,k,k,k,.03)}
 loft(o,[{c:[0,L1-.07,0],rx:.022,rz:.022,k,cc:opt.bind||col('#c8b48a'),mt:CLOTH},{c:[0,L1-.0,0],rx:.022,rz:.022,k,cc:opt.bind||col('#c8b48a'),mt:CLOTH}],{n:6});
 if(opt.tails!==false)for(const[dx,dz,cc_]of[[.01,.02,opt.tail||col('#d8cfb4')],[-.012,-.01,shade(opt.tail||col('#d8cfb4'),.85)]]){const pts=[[dx,L1-.06,dz],[dx+.02,L1-.2,dz+.03],[dx+.05,L1-.26,dz+.02],[dx+.015,L1-.08,dz]];o.poly(pts,cc_,CLOTH,k,.06)}}
/* a bow: two limbs swept back from a bound grip, a string */
function wBow(o,opt={}){const k=[0],wd=opt.wood||col('#6e4a2c'),L=opt.len||.62,N=6,P_=[];for(let i=-N;i<=N;i++){const t=i/N,y=t*L,z=-Math.pow(Math.abs(t),1.6)*.13+(Math.abs(t)>.85?(Math.abs(t)-.85)*.4:0);P_.push({c:[0,y,z],rx:lr(.02,.009,Math.abs(t)),rz:lr(.022,.01,Math.abs(t)),k,cc:Math.abs(t)<.15?col('#3a2a1c'):wd,mt:LEATH})}
 loft(o,P_,{n:5,cap0:0,cap1:0,j:.06});const a=P_[0].c,b=P_[P_.length-1].c;box(o,p=>add(lerp(a,b,.5),p),.004,b[1]-a[1],.004,col('#d8d0c0'),CLOTH,k)}
/* a quiver of arrows */
function quiver(o,k,at,ry,rz,cc){const X=xf(at,0,ry,rz);loft(o,[{c:X([0,-.28,0]),rx:.05,rz:.04,k,cc,mt:LEATH},{c:X([0,.12,0]),rx:.055,rz:.045,k,cc,mt:LEATH},{c:X([0,.15,0]),rx:.058,rz:.048,k,cc:shade(cc,.7),mt:LEATH}],{n:8,cap0:0});
 for(let i=0;i<5;i++){const dx=(i%3-1)*.025,dz=(Math.floor(i/3)-.5)*.025,b=X([dx,.1,dz]),t=X([dx*1.3,.3+.02*(i%2),dz*1.3]);loft(o,[{c:b,rx:.005,rz:.005,k,cc:col('#8a6a44'),mt:LEATH},{c:t,rx:.005,rz:.005,k,cc:col('#8a6a44'),mt:LEATH}],{n:4});
  const f0=X([dx*1.3,.24,dz*1.3]);o.tri(f0,t,add(f0,[.03,.03,0]),col('#e6e0d0'),CLOTH,k);o.tri(f0,t,add(f0,[-.03,.03,0]),col('#c8beaa'),CLOTH,k)}}
/* a round shield: planks in a rim of iron, a domed boss */
function wShield(o,opt={}){const k=[0],r=opt.r||.3,wd=opt.wood||col('#6e4a2c'),rim=opt.rim||col('#8a9096'),n=14,th=.03,P_=[];for(let i=0;i<n;i++){const a=i/n*TAU;P_.push([Math.cos(a)*r,Math.sin(a)*r])}
 slab(o,P_,th,p=>[p[0],p[1],p[2]],wd,LEATH,k,{ct:wd,cs:shade(wd,.7)});
 for(let i=-2;i<=2;i++){const x=i*r*.36;const hh=Math.sqrt(Math.max(0,r*r-x*x))*.94;box(o,p=>add([x+r*.18,0,th/2+.002],p),.008,hh*2,.004,shade(wd,.6),LEATH,k)}
 const R_=[];for(let i=0;i<=n;i++){const a=i/n*TAU;R_.push({c:[0,0,0],a})}
 loft(o,[{c:[0,0,-.02],rx:r*1.02,rz:r*1.02,k,cc:rim,mt:MET(.45)},{c:[0,0,.03],rx:r*1.04,rz:r*1.04,k,cc:rim,mt:MET(.45)},{c:[0,0,.03],rx:r*.93,rz:r*.93,k,cc:rim,mt:MET(.45)}],{n,side:[1,0,0],fwd:[0,1,0],t:[0,0,1]});
 lump(o,xf([0,0,.03]),.07*r/.3,.07*r/.3,.035*r/.3,14,opt.boss||rim,MET(.55),k,{lit:1,pe:.9,flat:.05});
 for(let i=0;i<8;i++){const a=i/8*TAU+.2;lump(o,xf([Math.cos(a)*r*.98,Math.sin(a)*r*.98,.04]),.012,.012,.01,6,shade(rim,1.15),MET(.6),k)}}

/* ---------------- designs ---------------- */
/* each design: its family and build, a palette, a dress (covers on the body, then the pieces over it), and what it carries: wpn in the
   weapon hand, off in the other (a knife, a buckler), back (a shield, a bow and quiver) */
const DES={};
const brig=(o,D,c)=>{D.skin=c('skin');D.hairC=c('hair');D.beardC=c('beard')};
/* the sheets' men: broad in the shoulder and narrow in the waist, heavy arms and big hands, a small head */
const HERO={armB:1.3,legB:1.1,build:.75,trunkW:1.06,trunkD:1.0,chest:1.08,headS:.93,handS:1.1,Tk:[[0,1.0],[.12,.95],[.24,.84],[.36,.86],[.5,1.0],[.66,1.15],[.8,1.18],[.92,.93],[1,.46]]};
/* the Road-Reaver: green hood and mantle, a jerkin with a sash, short sleeves, bracers, a brown skirt, boots with cuffs, a green cloak */
function dressReaver(o,D,c){const R=D.R;brig(o,D,c);D.beard=1;
 const J=c('jerk');D.torsoCov=[{t0:0,t1:.17,cc:J,mt:LEATH,th:.006},{t0:.17,t1:.25,cc:c('sash'),mt:CLOTH,th:.016},{t0:.25,t1:.93,cc:J,mt:LEATH,th:.012}];
 D.armCov=[{t0:0,t1:.44,cc:c('sleeve'),mt:CLOTH,th:.014,zig1:.022,fl1:.006}];
 D.foreCov=[{t0:.2,t1:.26,cc:shade(c('bracer'),.72),mt:LEATH,th:.013,fl0:.008},{t0:.26,t1:.5,cc:c('bracer'),mt:LEATH,th:.01},{t0:.5,t1:.55,cc:shade(c('bracer'),.72),mt:LEATH,th:.012},{t0:.55,t1:.86,cc:c('bracer'),mt:LEATH,th:.01},{t0:.86,t1:.92,cc:shade(c('bracer'),.72),mt:LEATH,th:.012},{t0:.92,t1:1,cc:c('glove'),mt:LEATH,th:.005}];
 D.thighCov=[{t0:0,t1:1,cc:c('pants'),mt:CLOTH,th:.012}];D.shinCov=[{t0:0,t1:.12,cc:c('pants'),mt:CLOTH,th:.012},{t0:.12,t1:.22,cc:shade(c('boot'),.82),mt:LEATH,th:.024,fl0:.02,zig0:.012},{t0:.22,t1:1,cc:c('boot'),mt:LEATH,th:.016}];
 D.handC=c('glove');D.handMt=LEATH;D.bootC=c('boot');
 manBody(o,D);manHead(o,D);armStuds(o,D,col('#a8a8a0'));
 if(!D.noHood)hood(o,D,c('hood'));mantle(o,D,c('hood'),{clasp:c('clasp'),drop:.14,len:.8,w:1});for(const s_ of[1,-1])pauldron(o,D,s_,'leather',c('jerk'),{sz:1.0,trim:shade(c('jerk'),.75)});if(!D.noCloak)cloak(o,D,c('cloak'),{rag:1,hem:.16,w0:.2,w1:.35});
 for(const a_ of[PI/2+.45,PI/2-.45])flap(o,D,c('skirt'),a_,.42,R.hips[1]+.04,R.hips[1]-.32,{zz:.03,point:.03,fl:.13,mt:LEATH});flap(o,D,shade(c('skirt'),.85),-PI/2,.9,R.hips[1]+.04,R.hips[1]-.26,{zz:.04,fl:.07,mt:LEATH});
 belt(o,D,R.hips[1]+.035,c('belt'),{buckle:c('buckle'),pouch:[[2.3],[.75]],h:.055});belt(o,D,R.hips[1]-.03,shade(c('belt'),.85),{h:.035});
 const sk_=K('hips');loft(o,[{c:[-.19,R.hips[1]+.0,.04],rx:.026,rz:.014,k:sk_,cc:c('belt'),mt:LEATH},{c:[-.25,R.hips[1]-.55,-.2],rx:.02,rz:.012,k:sk_,cc:c('belt'),mt:LEATH}],{n:6,cap1:.02});
 if(D.quiver)quiver(o,K('chest'),[.09,R.chest[1]+.06,-.2],0,-.45,c('belt'))}
DES.roadreaver=Object.assign({},HERO,{atk:'slash',fam:'man',rig:'man',seed:11,dress:dressReaver,wpn:'scimitar',
 pal:{skin:'#c58c64',hair:'#4e3220',beard:'#5a3a22',hood:'#4d5e36',jerk:'#7a5236',sash:'#4a5c32',belt:'#5a3c26',buckle:'#b8bcc0',pants:'#3e4c2e',boot:'#6c4a30',bracer:'#6a4630',glove:'#4c3222',sleeve:'#4d5e36',cloak:'#4b5c35',skirt:'#6e4a30',clasp:'#9a9e9c'}});
/* the Mire-Shadow cutthroat: black hood and mask, glowing eyes, layered leather on the shoulders, knives on crossed straps, a rope at the
   hip, a long tattered skirt and cloak; a notched knife in each hand */
function dressCutthroat(o,D,c){const R=D.R;brig(o,D,c);D.eyeGlow=1;D.eyeC=c('eye');D.masked=1;
 const tu=c('tunic');D.torsoCov=[{t0:0,t1:.93,cc:tu,mt:CLOTH,th:.01}];
 D.armCov=[{t0:0,t1:.86,cc:shade(tu,.92),mt:CLOTH,th:.012,zig1:.016}];
 D.foreCov=[{t0:.12,t1:.22,cc:shade(c('bracer'),.7),mt:LEATH,th:.017},{t0:.22,t1:.5,cc:c('bracer'),mt:LEATH,th:.014},{t0:.5,t1:.58,cc:shade(c('bracer'),.7),mt:LEATH,th:.017},{t0:.58,t1:.88,cc:c('bracer'),mt:LEATH,th:.014},{t0:.88,t1:1,cc:c('glove'),mt:LEATH,th:.006}];
 D.thighCov=[{t0:0,t1:1,cc:c('pants'),mt:CLOTH,th:.016}];D.shinCov=[{t0:0,t1:.34,cc:c('pants'),mt:CLOTH,th:.014},{t0:.34,t1:1,cc:c('boot'),mt:LEATH,th:.018,fl0:.02}];
 D.handC=c('glove');D.handMt=LEATH;D.bootC=c('boot');
 manBody(o,D);manHead(o,D);mask(o,D,c('mask'));hood(o,D,c('hood'),{low:1});
 mantle(o,D,c('cowl'),{drop:.13,len:.6,w:.92});
 for(const s_ of[1,-1])pauldron(o,D,s_,'leather',c('pad'),{sz:1.02,trim:shade(c('pad'),.72)});
 const st=c('strap');strap(o,D,st,[-.16,R.chest[1]+.2],[.14,R.hips[1]+.08],{w:.05});strap(o,D,st,[.16,R.chest[1]+.2],[-.13,R.hips[1]+.06],{w:.04});
 /* throwing knives in the strap */for(let i=0;i<3;i++){const x=lr(-.08,.03,i/2),y=lr(R.chest[1]+.1,R.chest[1]-.04,i/2),z=D.trunk(y)[1]+.025,k=K('chest');box(o,xf([x,y-.04,z],.1,0,.45),.018,.1,.008,STEEL,MET(.8),k,{tp:.3});box(o,xf([x-.02,y+.035,z],.1,0,.45),.016,.05,.012,c('strap'),LEATH,k)}
 skirt(o,D,shade(tu,.9),{y0:R.hips[1]+.04,y1:R.hips[1]-.4,zz:.08,fl:.08,ccf:(i)=>shade(tu,.9-.05*i)});
 belt(o,D,R.hips[1]+.025,st,{buckle:c('buckle'),pouch:[[2.4],[2.0]],h:.055});ropeCoil(o,D,.19,R.hips[1]-.04,shade(c('rope'),.82));beltKnife(o,D,-.06,R.hips[1]+.0,st,col('#2a2018'));
 cloak(o,D,c('cloak'),{rag:1,hem:.3,w0:.17,w1:.31})}
DES.cutthroat=Object.assign({},HERO,{atk:'stab',fam:'man',rig:'man',seed:23,dress:dressCutthroat,wpn:'dagger',off:'dagger',
 pal:{skin:'#c4936e',hair:'#2a2420',beard:'#2a2420',eye:'#eef4ff',hood:'#2e3034',mask:'#1c1d20',cowl:'#4a3a2c',pad:'#5c4232',tunic:'#34373c',strap:'#4a3326',buckle:'#a4aab0',bracer:'#5a4030',glove:'#2a2622',pants:'#3c3a30',boot:'#4e3a2a',rope:'#a08050',cloak:'#45372c'}});
/* the Crag-Iron mercenary: a helm with a nose guard, a scarf, a leather cuirass under crossed straps, steel shoulders, vambraces, knee
   guards and greaves, a tattered skirt over leather; a broadsword and a round shield on the back */
function dressMerc(o,D,c){const R=D.R;brig(o,D,c);D.beard=1;
 const cu=c('cuir'),stl=c('steel');D.torsoCov=[{t0:0,t1:.93,cc:cu,mt:LEATH,th:.014}];
 D.armCov=[{t0:0,t1:.36,cc:c('tunic'),mt:CLOTH,th:.014,zig1:.02}];
 D.foreCov=[{t0:.24,t1:.86,cc:stl,mt:EYE,th:.014,fl0:.008},{t0:.86,t1:1,cc:c('glove'),mt:LEATH,th:.008}];
 D.thighCov=[{t0:0,t1:1,cc:c('pants'),mt:CLOTH,th:.016}];D.shinCov=[{t0:0,t1:.22,cc:c('pants'),mt:CLOTH,th:.014},{t0:.22,t1:.8,cc:stl,mt:EYE,th:.018,fl0:.006},{t0:.8,t1:1,cc:c('boot'),mt:LEATH,th:.018,fl0:.012}];
 D.handC=c('glove');D.handMt=LEATH;D.bootC=c('boot');
 manBody(o,D);manHead(o,D);helmNasal(o,D,stl,{band:shade(stl,.72),cheek:1});scarf(o,D,c('scarf'),{tx:.04});
 const st=c('strap');strap(o,D,st,[-.17,R.chest[1]+.2],[.15,R.hips[1]+.06],{w:.05});strap(o,D,st,[.17,R.chest[1]+.2],[-.15,R.hips[1]+.06],{w:.05});
 lump(o,xf([0,R.chest[1]+.0,D.trunk(R.chest[1])[1]+.03]),.024,.024,.01,8,c('buckle'),MET(.6),K('chest'));
 for(const s_ of[1,-1])pauldron(o,D,s_,'plate',stl,{sz:1.02,trim:shade(stl,.72),rim:shade(stl,.8),lames:3,noSpike:1});
 for(const s_ of[1,-1])kneeGuard(o,D,s_,stl);
 skirt(o,D,c('cuir'),{y0:R.hips[1]+.04,y1:R.hips[1]-.32,zz:.04,fl:.06});skirt(o,D,c('tunic'),{y0:R.hips[1]+.045,y1:R.hips[1]-.26,zz:.06,fl:.075,r0x:.186,r0z:.133,mt:CLOTH,ccf:(i)=>shade(c('tunic'),1-.05*i)});
 belt(o,D,R.hips[1]+.025,st,{buckle:c('buckle'),pouch:[[2.2],[1.15],[2.65]],h:.05});beltKnife(o,D,.1,R.hips[1]+.0,st,col('#3a2a1c'))}
DES.mercenary=Object.assign({},HERO,{atk:'slash',fam:'man',rig:'man',seed:31,dress:dressMerc,wpn:'sword',back:'shield',
 pal:{skin:'#c9956c',hair:'#4a3020',beard:'#5a3a22',steel:'#b2b9c0',scarf:'#5c6644',cuir:'#6e4a30',strap:'#4a3020',buckle:'#b0b6bc',tunic:'#5c6644',glove:'#4a3222',pants:'#2f3a2a',boot:'#5e4028',shieldW:'#6e4a2c'}});
/* the Frost-Rime outrider: a fur-lined cap with ear flaps, a scarf, a shaggy fur collar, leather with shoulder pads, a blue tabard and
   cape, fur at the wrists and boot-tops; a spear, a bow and a quiver on the back */
function dressOutrider(o,D,c){const R=D.R;brig(o,D,c);D.beard=1;const fur=c('fur');
 const le=c('leather');D.torsoCov=[{t0:0,t1:.93,cc:le,mt:LEATH,th:.013}];
 D.armCov=[{t0:0,t1:.4,cc:c('blue'),mt:CLOTH,th:.014,zig1:.018}];
 D.foreCov=[{t0:.22,t1:.8,cc:c('bracer'),mt:LEATH,th:.013,fl0:.005},{t0:.8,t1:.9,cc:fur,mt:FUR,th:.024,zig0:.012},{t0:.9,t1:1,cc:c('glove'),mt:LEATH,th:.007}];
 D.thighCov=[{t0:0,t1:1,cc:c('pants'),mt:CLOTH,th:.016}];D.shinCov=[{t0:0,t1:.3,cc:c('pants'),mt:CLOTH,th:.014},{t0:.3,t1:.42,cc:fur,mt:FUR,th:.03,zig0:.014},{t0:.42,t1:1,cc:c('boot'),mt:LEATH,th:.018}];
 D.handC=c('glove');D.handMt=LEATH;D.bootC=c('boot');
 manBody(o,D);manHead(o,D);capFur(o,D,c('cap'),fur);scarf(o,D,c('blue'),{tx:-.03});furCollar(o,D,fur,{w:1.02});
 for(const s_ of[1,-1])pauldron(o,D,s_,'leather',c('pad'),{sz:1.02,trim:c('padE')});
 tabard(o,D,c('blue'),{w:.09,y1:R.hips[1]-.45});
 skirt(o,D,le,{y0:R.hips[1]+.04,y1:R.hips[1]-.28,zz:.04,fl:.06,ccf:(i)=>shade(le,1-.05*i)});
 belt(o,D,R.hips[1]+.025,c('belt'),{buckle:c('buckle'),pouch:[[2.2],[.9],[2.6]],h:.05});
 cloak(o,D,c('cape'),{rag:1,hem:.36,w0:.2,w1:.34});
 quiver(o,K('chest'),[.1,R.chest[1]+.04,-.21],0,-.5,c('belt'))}
DES.outrider=Object.assign({},HERO,{atk:'thrust',fam:'man',rig:'man',seed:41,dress:dressOutrider,wpn:'spear',back:'bow',
 pal:{skin:'#c4906a',hair:'#4a3020',beard:'#5a3a22',cap:'#6e4c32',fur:'#e6e2d8',blue:'#566f8c',leather:'#6a4a34',pad:'#6a4a34',padE:'#a08a6a',bracer:'#5e4230',glove:'#4a3222',pants:'#5a4030',boot:'#5e4028',belt:'#4a3020',buckle:'#b0b6bc',cape:'#6d87a6'}});
DES.forestorc={atk:'chop',fam:'orc',rig:'orc',seed:51,h:1.2,tufts:1,hunch:.3,armB:1.24,legB:1.08,build:1,trunkW:1.02,trunkD:1.0,chest:1.12,neckW:1.35,headS:.9,handS:1.32,pk:'wood',dress:dressOrc,wpn:'axe',
 Tk:[[0,.96],[.12,.96],[.24,.78],[.36,.8],[.5,.98],[.66,1.18],[.8,1.2],[.92,.88],[1,.46]],
 pal:{skin:'#56703a',hair:'#1e1c1a',beard:'#302a24',eye:'#ffa030',bracer:'#5e4028',rim:'#7c8288',steel:'#7c8288',pad:'#7a5232',wrap:'#6a4a30',fur:'#a8926a',boot:'#4e3826',strap:'#5a3e28',cloth:'#6a4a30',belt:'#4e3624',tooth:'#e2d8bc'},wopt:{}};
DES.raider=Object.assign({},DES.forestorc,{seed:61,wpn:'cleaver',atk:'slash',pk:'steel',pal:Object.assign({},DES.forestorc.pal,{skin:'#666b6c',eye:'#ffb040',cloth:'#6a5a44',strap:'#4a3626',steel:'#9ca3aa'})});
DES.flameorc=Object.assign({},DES.forestorc,{seed:71,cracks:40,pk:'steel',pal:Object.assign({},DES.forestorc.pal,{skin:'#3e4148',crack:'#ff5a12',eye:'#ffb040',steel:'#4a4e56',rim:'#5a5e66',cloth:'#4e3a2c',fur:'#6a5a48',tooth:'#d8ccb0'}),wopt:{head:col('#4a4e56'),edge:col('#ff8a2a'),edgeMt:GLOW}});
DES.snoworc=Object.assign({},DES.forestorc,{seed:81,pk:'steel',beard:1.4,tufts:1,browHair:1,braids:1,furCollar:1,ice:6,pal:Object.assign({},DES.forestorc.pal,{skin:'#93b2c8',hair:'#eef2f6',beard:'#eef2f6',eye:'#8fe8ff',fur:'#eceae4',cloth:'#6a5a4a',steel:'#9aa4ae',ice:'#cfeeff'}),wopt:{head:col('#a8c4d8'),edge:col('#bff0ff'),edgeMt:GLOW}});
DES.cavetroll={atk:'smash',fam:'troll',rig:'troll',seed:91,h:1.8,hunch:.3,armB:1.85,legB:1.38,build:1,trunkW:1.45,trunkD:1.34,chest:1.14,neckW:2.1,headS:1.25,dress:dressTroll,wpn:'club',
 paul:'stone',knobs:2,bracer:'stone',beard:1.1,tufts:1,earL:.68,eyeS:1.2,crown:.96,fangs:1,mouthOpen:1,earC:'#8a7a80',
 Tk:[[0,1.0],[.12,1.02],[.24,.96],[.36,1.0],[.5,1.08],[.66,1.14],[.8,1.12],[.92,.9],[1,.5]],
 pal:{skin:'#68767f',eye:'#ffb836',beard:'#3e474f',claw:'#2e2a26',band:'#6a4a2e',rope:'#c4b088',plate:'#76818a',plateTop:'#949ea5',cloth:'#6e4e30',bone:'#d8ccae',strap:'#5e4028',steel:'#5a5e66',fur:'#e8e6e0'},
 wopt:{stone:col('#7a848c')}};
DES.flametroll=Object.assign({},DES.cavetroll,{seed:101,paul:'steel',paulS:1.55,knobs:0,embers:5,bracer:'steel',cracks:64,buckle:1,
 pal:Object.assign({},DES.cavetroll.pal,{skin:'#38393f',eye:'#ff9a2a',crack:'#ff6a14',beard:'#1e2024',band:'#5a3c26',cloth:'#5a4430',steel:'#4a4d54',ember:'#ff7a1a',emberTop:'#3a3532',strap:'#4e3424'}),
 wopt:{wood:col('#6a4a2e'),ember:1}});
DES.frosttroll=Object.assign({},DES.cavetroll,{seed:111,paul:'stone',plateMt:EYE,knobs:0,ice:9,bracer:0,furTrim:1,beard:1.5,browHair:1,
 pal:Object.assign({},DES.cavetroll.pal,{skin:'#93afc2',eye:'#a8f4ff',beard:'#eef3f6',plate:'#c6e6fa',plateTop:'#effaff',band:'#5e4632',cloth:'#4e4440',strap:'#5a4434'}),
 wopt:{wood:col('#7a5638'),ice:col('#cdeeff')}});
DES.swampwraith={atk:'sweep',fam:'wraith',rig:'wraith',seed:121,h:1.05,armB:.85,legB:.85,build:.1,trunkW:.95,dress:dressWraith,wpn:'polearm',float:.18,
 pal:{robe:'#4c5e34',hood:'#4a5c32',bone:'#d6ceb2',eye:'#7dff8a',iron:'#6c7466',belt:'#5a4028'},wopt:{head:col('#c4d4ce'),edge:col('#eefaf4')}};
DES.snowwraith=Object.assign({},DES.swampwraith,{seed:131,wpn:'sword',atk:'slash',pal:{robe:'#8ea6bc',hood:'#9ab0c4',bone:'#e2e6e6',eye:'#8ff2ff',iron:'#8e9aa4',belt:'#6a5a4a'},wopt:{blade:col('#8fe6ff'),glow:1,len:.95}});
DES.flamewraith=Object.assign({},DES.swampwraith,{seed:141,wpn:'sword',atk:'slash',pal:{robe:'#3e3c40',hood:'#4a1e1c',bone:'#d8ccb0',eye:'#ffa030',iron:'#5c5e62',belt:'#4a3426'},wopt:{blade:col('#ff8a2a'),glow:1,len:.95}});
DES.nightwraith=Object.assign({},DES.swampwraith,{seed:151,wpn:'sword',atk:'slash',pal:{robe:'#3c3848',hood:'#423c52',bone:'#d6d0c6',eye:'#c48aff',iron:'#5e5c68',belt:'#4a3a30'},wopt:{blade:col('#b070ff'),glow:1,len:.95}});
DES.polarbear={fam:'bear',rig:'bear',skel:'quad',seed:161,h:1.5,dress:(o,D,c)=>bearBody(o,D,c),pal:{fur:'#e9eef1',under:'#a6b6c3',eye:'#7ef2ff',claw:'#363a40',nose:'#1c2024'}};
DES.nightcrow={fam:'crow',rig:'crow',skel:'bird',seed:171,h:1,dress:(o,D,c)=>crowBody(o,D,c),pal:{body:'#24222e',chest:'#2a2636',wing:'#2a2740',covert:'#322e48',beak:'#3e3c46',leg:'#2c2a32',claw:'#121216',eye:'#c27aff'}};
DES.snowcrow=Object.assign({},DES.nightcrow,{seed:181,pal:{body:'#dfe7ed',chest:'#d2dde5',wing:'#c4d2dc',covert:'#e4ecf1',beak:'#7d8b98',leg:'#66727e',claw:'#2a3038',eye:'#7ff0ff'}});
DES.embercrow=Object.assign({},DES.nightcrow,{seed:191,pal:{body:'#26242a',chest:'#5a2824',wing:'#2a272e',covert:'#33302f',beak:'#4a4448',leg:'#3a3232',claw:'#141214',eye:'#ff8a2a',tip:'#ff6a1a'}});
DES.swampcrow=Object.assign({},DES.nightcrow,{seed:201,pal:{body:'#3c4430',chest:'#4a5038',wing:'#46503a',covert:'#525c40',beak:'#6a6450',leg:'#4a4438',claw:'#1a1a14',eye:'#7dff8a'}});
/* ---------------- parts2 (v11.03, 17 Dec 2026): goblins, orcs, skeletons, spiders and three bosses, from the samples the player rated 8/10 ---------------- */
/* shared small shapes */
const W2={};
const tube=(o,P,r,cc,mt,k,opt={})=>loft(o,P.map((p,i)=>({c:p,rx:Array.isArray(r)?r[i]:r,rz:Array.isArray(r)?r[i]:r,k:typeof k==='function'?k(i):k,cc:opt.ccf?opt.ccf(i):cc,mt})),Object.assign({n:5,j:.05},opt));
const cone=(o,b,d,L,r,cc,mt,k,n)=>loft(o,[{c:b,rx:r,rz:r,k,cc,mt},{c:add(b,mul(nrm(d),L)),rx:r*.06,rz:r*.06,k,cc:shade(cc,1.1),mt}],{n:n||5,j:.04});
const ball=(o,at,r,cc,mt,k,np)=>{const m=np&&np<10?3:4,n=np&&np<10?5:7,L=[];for(let i=0;i<=m;i++){const a=-PI/2+PI*i/m,rr=Math.max(.0015,Math.cos(a)*r);L.push({c:add(at,[0,Math.sin(a)*r,0]),rx:rr,rz:rr,k,cc:shade(cc,.82+.26*i/m),mt})}loft(o,L,{n,j:.05})};
/* a bone: a shaft with a knob at each end */
function boneRod(o,a,b,r,cc,k){tube(o,[a,lerp(a,b,.5),b],[r,r*.8,r],cc,EYE,k,{n:5,j:.04});for(const p of[a,b])lump(o,xf(p),r*1.6,r*1.4,r*1.6,8,cc,EYE,k,{lit:1,j:.04})}
/* the skull of a horned beast (worn on a head or a shoulder, hung on a back): local +z is the snout, +y up; pl maps it into the model */
function beastSkull(o,pl,cc,k,opt={}){const dk=col('#17120e'),hc=opt.hornC||col('#6b5a48'),P=p=>pl(p),ph=o.hint;
 lump(o,p=>P(add([0,.018,-.02],p)),.066,.052,.074,16,cc,EYE,k,{lit:1,flat:.55,j:.05,jag:.06});
 box(o,p=>P(xf([0,-.004,.075],PI/2,0,0)(p)),.085,.11,.05,shade(cc,.97),EYE,k,{tp:.62,j:.05});
 for(const s of[-1,1]){lump(o,p=>P(add([s*.034,.018,.038],p)),.02,.019,.016,8,dk,CLOTH,k,{j:0});lump(o,p=>P(add([s*.014,.0,.118],p)),.008,.008,.007,6,dk,CLOTH,k,{j:0});
  for(const z of[.05,.085,.115])cone(o,P([s*(.036-.012*(z-.05)/.065),-.026,z]),sub(P([0,-1,.1]),P([0,0,0])),.026,.009,shade(cc,1.06),EYE,k,4);
  if(opt.horns!==0){const L=opt.horns||1,Q=[[s*.05,.04,-.03],[s*(.05+.07*L),.065,-.045],[s*(.05+.1*L),.065+.075*L,-.03],[s*(.05+.075*L),.065+.15*L,-.005]].map(P);tube(o,Q,[.024,.02,.013,.003].map(r=>r*(opt.hornR||1)),hc,LEATH,k,{n:5,ccf:i=>shade(hc,1+.1*i)})}}
 o.hint=ph}
/* a point on the face of the head just made (x across, dy up, off proud of it) */
const faceAt=D=>(x,dy,off)=>D.faceW(D.face.at(x,dy,off||0));
/* ears: a leaf standing out from the side of the head, up and back; narrow at the root, widest a third of the way out; the inside in another colour */
function bigEars(o,D,eL,inC,opt={}){const A=faceAt(D),hs=D.headS||1,sk=D.skin,k=K('head'),ph=o.hint,up=opt.up===undefined?.5:opt.up,bk=opt.back===undefined?.35:opt.back,y0=opt.y0||.135,y1=opt.y1||.08;
 for(const s of[-1,1]){const b0=A(s*.09,y0,-.008),b1=A(s*.094,y1,-.008),m=lerp(b0,b1,.5),L=.2*eL*hs,ax=nrm([s,up,-bk]),t=add(m,mul(ax,L)),
   pu=nrm(sub([0,1,0],mul(ax,ax[1]))),w=L*.26,e0=add(add(m,mul(ax,L*.34)),mul(pu,w)),e1=add(add(m,mul(ax,L*.4)),mul(pu,-w*.7)),f0=add(add(m,mul(ax,L*.68)),mul(pu,w*.55)),
   bb=add(m,[s*.012*hs,0,-.03*hs]),dp=mul(nrm(cross(pu,ax)),.012*hs*s),ic=add(add(m,mul(ax,L*.36)),dp);
  o.hint=add(add(m,mul(ax,L*.36)),mul(dp,-3));for(const[a1,a2,f]of[[b0,e0,1],[e0,f0,.95],[f0,t,.9],[t,e1,.8],[e1,b1,.72],[b1,b0,.62]])o.tri(a1,a2,ic,shade(inC,f),SKIN,k);
  for(const[a1,a2,f]of[[b0,e0,.92],[e0,f0,.88],[f0,t,.84],[t,e1,.78],[e1,b1,.76],[b1,b0,.82]])o.tri(a2,a1,bb,shade(sk,f),SKIN,k)}o.hint=ph}
/* a goblin's nose: long, broad at the bridge, hanging down and hooked at its end */
function gobNose(o,D,nc,L){const A=faceAt(D),hs=D.headS||1,k=K('head'),b=A(0,.1,-.008),sk=D.skin;L=L||1;
 loft(o,[{c:b,rx:.026*hs,rz:.03*hs,k,cc:sk,mt:SKIN},{c:add(b,[0,-.018*hs,.034*hs*L]),rx:.024*hs,rz:.024*hs,k,cc:mixc(sk,nc,.5),mt:SKIN},{c:add(b,[0,-.042*hs,.06*hs*L]),rx:.019*hs,rz:.017*hs,k,cc:nc,mt:SKIN},
  {c:add(b,[0,-.066*hs,.068*hs*L]),rx:.012*hs,rz:.011*hs,k,cc:shade(nc,1.05),mt:SKIN},{c:add(b,[0,-.08*hs,.06*hs*L]),rx:.002,rz:.002,k,cc:shade(nc,.95),mt:SKIN}],{n:6,side:[1,0,0],fwd:[0,1,0],j:.04})}
/* a big hand closed round a haft that runs fore and aft under the wrist (as a suitcase handle is held): the back of the hand on the outside,
   four thick fingers down round the outside, under the haft and up the inside, each its own block with a knuckle; the thumb over the top */
function bigFist(o,W,s,cc,mt,k,D){const sc=D.handS||1,P=(x,y,z)=>add(W,[s*x*sc,y*sc,z*sc]),dk=shade(cc,.82),nl=D.nailC||shade(cc,.62),cy=-.064,R_=.027,C=(a,z)=>P(Math.cos(a)*R_,cy+Math.sin(a)*R_,z);
 loft(o,[{c:P(.004,.004,0),rx:.022*sc,rz:.034*sc,k,cc:shade(cc,.95),mt},{c:P(.016,-.022,0),rx:.022*sc,rz:.046*sc,k,cc,mt},{c:P(.026,-.046,0),rx:.019*sc,rz:.05*sc,k,cc:shade(cc,1.04),mt}],{n:7,side:[1,0,0],fwd:[0,0,1],j:.05,cap0:0,cap1:.004});
 for(let i=0;i<4;i++){const z=lr(.036,-.036,i/3),r=(i===3?.0105:.0125)*sc,f=i===3?.9:1,As=[.55,-.25,-1.1,-1.9,-2.65,-3.1].map(a=>a*f+(1-f)*.4);
  loft(o,As.map((a,j)=>({c:C(a,z),rx:r*(j?1:1.15),rz:r*(j?1:1.1),k,cc:j===1?shade(cc,1.08):j===5?nl:j%2?cc:dk,mt})),{n:5,side:[0,0,1],fwd:[1,0,0],j:.05,cap1:.003})}
 loft(o,[{c:P(-.012,-.012,.03),rx:.016*sc,rz:.016*sc,k,cc,mt},{c:P(-.03,-.036,.042),rx:.014*sc,rz:.014*sc,k,cc:dk,mt},{c:C(2.2,.05),rx:.012*sc,rz:.012*sc,k,cc,mt},{c:C(1.25,.05),rx:.009*sc,rz:.009*sc,k,cc:nl,mt}],{n:5,j:.05,cap1:.003})}
/* ---- what they hold ---- */
/* a staff: a crooked shaft bound with wraps, a horned skull at its head with feathers hung under it, and over it a crystal or a toadstool that glows */
W2.staff=(o,opt={})=>{const k=[0],wd=opt.wood||col('#7a5234'),bn=opt.bone||col('#e0d6b8'),L0=opt.butt||-.84,S=opt.s||1,y1=.74*S,gl=opt.glow||col('#56f06a'),dk=col('#17120e');
 tube(o,[[0,L0,0],[.012,L0*.5,.004],[-.01,0,0],[.012,y1*.5,-.004],[0,y1,0]],[.019,.022,.021,.02,.018],wd,LEATH,k,{n:6,cap0:.004});
 for(const y of[L0*.45,-.02,y1*.45,y1*.8])tube(o,[[0,y-.03,0],[0,y+.03,0]],.026,opt.wrap||col('#b89a6e'),LEATH,k,{n:6});
 const sy=y1+.07*S;lump(o,xf([0,sy,0]),.062*S,.066*S,.068*S,16,bn,EYE,k,{lit:1,jag:.05,j:.05});box(o,xf([0,sy-.062*S,.03*S]),.062*S,.034*S,.05*S,shade(bn,.92),EYE,k,{tp:.8});
 for(const s of[-1,1]){lump(o,xf([s*.024*S,sy+.004*S,.052*S]),.018*S,.019*S,.014*S,8,dk,CLOTH,k,{j:0});
  tube(o,[[s*.04*S,sy+.03*S,0],[s*.105*S,sy+.07*S,0],[s*.125*S,sy+.16*S,0],[s*.09*S,sy+.25*S,0]],[.021*S,.018*S,.012*S,.003],opt.hornC||col('#6b5a48'),LEATH,k,{n:5})}
 lump(o,xf([0,sy-.008*S,.066*S]),.008*S,.012*S,.006*S,6,dk,CLOTH,k,{j:0});
 for(const[x,c1,c2]of[[-.05,'#c9c4b8','#b8482e'],[0,'#8a8e94','#e8e4d8'],[.05,'#e8e4d8','#6a6e74']]){const y0=sy-.07*S;tube(o,[[x*S,y0,.01],[x*S,y0-.05*S,.012]],.003,col('#5a4030'),LEATH,k,{n:3});
  slab(o,[[0,0],[.014,-.03],[.011,-.085],[0,-.12],[-.011,-.085],[-.014,-.03]].map(p=>[p[0]*S,p[1]*S]),.004,p=>[x*S+p[0],y0-.05*S+p[1],.012+p[2]],col(c1),CLOTH,k,{cs:col(c2)})}
 const ty=sy+.13*S;if(opt.top==='shroom'){tube(o,[[0,sy+.05*S,0],[.006,ty,0],[0,ty+.05*S,0]],[.02*S,.016*S,.017*S],shade(gl,.9),GLOW,k,{n:6});const cp=opt.cap||col('#8a4ec0');
   loft(o,[{c:[0,ty+.03*S,0],rx:.075*S,rz:.075*S,k,cc:shade(cp,.8),mt:CLOTH},{c:[0,ty+.075*S,0],rx:.052*S,rz:.052*S,k,cc:cp,mt:CLOTH},{c:[0,ty+.125*S,0],rx:.004,rz:.004,k,cc:shade(cp,1.2),mt:CLOTH}],{n:6,cap0:-.01,j:.06});
   tube(o,[[.03*S,sy+.05*S,-.02],[.06*S,ty-.03*S,-.03]],.008*S,shade(gl,.9),GLOW,k,{n:4});loft(o,[{c:[.06*S,ty-.035*S,-.03],rx:.028*S,rz:.028*S,k,cc:shade(cp,.85),mt:CLOTH},{c:[.062*S,ty+.01*S,-.03],rx:.003,rz:.003,k,cc:cp,mt:CLOTH}],{n:5,cap0:0})}
 else loft(o,[{c:[0,ty-.04*S,0],rx:.002,rz:.002,k,cc:shade(gl,.8),mt:GLOW},{c:[0,ty+.03*S,0],rx:.034*S,rz:.034*S,k,cc:gl,mt:GLOW},{c:[0,ty+.14*S,0],rx:.002,rz:.002,k,cc:mixc(gl,[1,1,1],.4),mt:GLOW}],{n:6,j:.1})};
/* a great hammer: a block of stone bound in iron on a thick haft */
W2.hammer=(o,opt={})=>{const k=[0],wd=opt.wood||col('#6a4a30'),st=opt.stone||col('#8a8a80'),ir=opt.iron||col('#5a5e62');tube(o,[[0,-.34,0],[0,.2,0],[0,.74,0]],[.034,.032,.034],wd,LEATH,k,{n:6,cap0:.006});
 for(const y of[-.3,-.05,.5])tube(o,[[0,y-.03,0],[0,y+.03,0]],.04,ir,MET(.4),k,{n:6});
 box(o,xf([0,.8,0]),.25,.27,.46,st,LEATH,k,{j:.07,ctop:shade(st,1.1)});for(const z of[-.13,.13])box(o,xf([0,.8,z]),.27,.29,.05,ir,MET(.4),k,{j:.05});
 for(const z of[-.235,.235])lump(o,xf([0,.8,z]),.05,.05,.02,8,shade(ir,1.1),MET(.5),k,{j:.04});lump(o,xf([0,-.36,0]),.045,.04,.045,8,ir,MET(.4),k)};
/* a scythe: a long haft knobbed like a spine near its head, a great curved blade with glowing marks, a crystal set where they meet, a spike on top */
W2.scythe=(o,opt={})=>{const k=[0],wd=opt.wood||col('#5a4030'),bl=opt.blade||col('#8e959a'),gl=opt.glow||col('#5ef0d0'),bn=opt.bone||col('#d8cca8');
 tube(o,[[0,-.8,0],[0,0,0],[0,.82,0]],[.02,.021,.02],wd,LEATH,k,{n:6});cone(o,[0,-.8,0],[0,-1,0],.09,.024,shade(bl,.8),MET(.5),k,5);
 for(const y of[-.1,.15])tube(o,[[0,y-.03,0],[0,y+.03,0]],.026,col('#3a2c22'),LEATH,k,{n:6});
 for(let i=0;i<5;i++){const y=.58+i*.065;lump(o,xf([0,y,0]),.034,.024,.034,9,bn,EYE,k,{lit:1,j:.05});cone(o,[0,y,-.025],[0,.2,-1],.04,.01,bn,EYE,k,4)}
 {const N=8,C=t=>[.6*Math.sin(t*1.7),.9+.11*Math.sin(t*2.6)-.44*t*t],Wd=t=>.17*Math.pow(1-t,.75)+.004,O=[],I=[];for(let q=0;q<=N;q++){const t=q/N,p=C(t),w=Wd(t);O.push([p[0],p[1]+w*.45]);I.push([p[0]-(t>.02?w*.25:0),p[1]-w*.55])}
  for(let q=0;q<N;q++)slab(o,[O[q],O[q+1],I[q+1],I[q]],.02,p=>[p[2],p[1],p[0]+.01],bl,EYE,k,{cs:shade(bl,1.2),j:.07})}
 for(const[z,y]of[[.16,.95],[.27,.93],[.37,.87],[.45,.78]])for(const s of[-1,1])box(o,xf([s*.012,y,z],0,0,.5),.004,.03,.022,gl,GLOW,k,{j:.1});
 loft(o,[{c:[0,.83,.0],rx:.002,rz:.002,k,cc:gl,mt:GLOW},{c:[0,.9,0],rx:.04,rz:.03,k,cc:gl,mt:GLOW},{c:[0,.97,0],rx:.002,rz:.002,k,cc:mixc(gl,[1,1,1],.4),mt:GLOW}],{n:4,j:.1});
 cone(o,[0,.97,0],[0,1,0],.16,.022,bl,MET(.55),k,4);cone(o,[0,.9,-.02],[0,.3,-1],.12,.02,bl,MET(.55),k,4)};
/* a torch: a stick, its head bound in rag, burning */
W2.torch=(o,opt={})=>{const k=[0];tube(o,[[0,-.2,0],[0,.1,0],[0,.36,0]],[.018,.02,.026],col('#6a4428'),LEATH,k,{n:6,cap0:.004});tube(o,[[0,.3,0],[0,.4,0]],[.034,.038],col('#4a3020'),LEATH,k,{n:6,cap1:.01});
 lump(o,xf([0,.47,0]),.06,.08,.06,10,col('#ff7a1e'),GLOW,k,{j:.12});lump(o,xf([0,.52,0]),.036,.07,.036,8,col('#ffc040'),GLOW,k,{j:.1});cone(o,[0,.54,0],[.1,1,0],.16,.03,col('#ffb030'),GLOW,k,4);cone(o,[.03,.5,.02],[.4,1,.2],.1,.018,col('#ff8a20'),GLOW,k,4)};
/* a bomb in the hand: a black iron ball, a rope fuse, a spark */
W2.bomb=(o,opt={})=>{const k=[0],c=[0,.035,.07];lump(o,xf(c),.1,.1,.1,18,col('#34343a'),MET(.35),k,{lit:1,jag:.03,pe:.95,j:.06});tube(o,[add(c,[0,.08,-.04]),add(c,[0,.1,-.06])],.03,col('#4a4a52'),MET(.4),k,{n:6,cap1:0});
 tube(o,[add(c,[0,.1,-.06]),add(c,[.02,.14,-.1]),add(c,[.05,.15,-.14])],[.01,.009,.008],col('#b89a6e'),LEATH,k,{n:4});ball(o,add(c,[.055,.152,-.15]),.016,col('#ffd060'),GLOW,k,7)};

/* a shoulder guard that hugs the shoulder: a rounded cap over it, tilted out, its inner edge riding up towards the neck and its outer edge down the arm; a turned rim;
   under it lames round the outside of the upper arm (and a strip of cloth showing below); spikes and rivets if asked. Returns where it sits. */
function capPauldron(o,D,s,cc,opt={}){const R=D.R,S_=s>0?'R':'L',A=R['arm'+S_],E=R['fore'+S_],ab=D.armB||1,sz=opt.sz||1,r=.118*ab*sz,k=K('chest','arm'+S_,.5),ka=K('arm'+S_),mt=opt.mt===undefined?MET(.45):opt.mt,tr=opt.trim||shade(cc,.7),
  c0=add(A,[s*-.012*ab,-.004*ab,0]),d=nrm([s*.6,.8,0]),ex=nrm([s*-.8,.6,0]),ez=[0,0,1],ring=(th,f,c_,m)=>({c:add(c0,mul(d,r*Math.cos(th)*f*.96)),rx:r*Math.sin(th)*f,rz:r*Math.sin(th)*f*1.12,k,cc:c_,mt:m===undefined?mt:m});
 loft(o,[ring(.16,1,shade(cc,1.12)),ring(.6,1,shade(cc,1.05)),ring(1.05,1,cc),ring(1.42,1.01,shade(cc,.92)),ring(1.6,1.05,tr),ring(1.66,1.0,shade(tr,.85))],{n:9,side:ex,fwd:ez,cap0:r*.03,j:.07});
 const at=(th,ph,out)=>add(c0,mul(add(mul(d,Math.cos(th)*.96),mul(add(mul(ex,Math.cos(ph)),mul(ez,Math.sin(ph)*1.12)),Math.sin(th))),r*(out||1)));
 if(opt.rivets)for(let i=0;i<6;i++){const ph=-1.25+i*.5+(s>0?PI:0);lump(o,xf(at(1.5,ph,1.07)),.011*sz,.011*sz,.011*sz,6,shade(tr,1.3),MET(.6),k)}
 for(let i=0;i<(opt.spikes||0);i++){const th=[.2,.75,.75][i],ph=[0,PI-.9,PI+.9][i]+(s>0?0:PI),p=at(th,ph,.96),n=nrm(sub(p,c0));cone(o,p,n,(opt.spikeL||.11)*sz*(i?.75:1),.032*sz,opt.spikeC||shade(tr,1.2),opt.spikeMt===undefined?MET(.55):opt.spikeMt,k,4)}
 /* lames down the outside of the arm */
 const ay=nrm(sub(E,A)),ar=.08*ab,arc=s>0?[-PI*.6,PI*.6]:[PI*.4,PI*1.6];for(let i=0;i<(opt.lames===undefined?1:opt.lames);i++){const t0=.2+.13*i,f=1.3-.07*i;
  loft(o,[{c:add(A,mul(ay,(t0-.03)*len(sub(E,A)))),rx:ar*f,rz:ar*f*1.05,k:ka,cc:shade(cc,.86-.06*i),mt},{c:add(A,mul(ay,(t0+.1)*len(sub(E,A)))),rx:ar*(f+.04),rz:ar*(f+.04)*1.05,k:ka,cc:shade(cc,.96-.06*i),mt},{c:add(A,mul(ay,(t0+.125)*len(sub(E,A)))),rx:ar*(f+.07),rz:ar*(f+.07)*1.05,k:ka,cc:tr,mt}],{n:8,arc,side:[1,0,0],fwd:[0,0,1],j:.06})}
 if(opt.cloth){const n=opt.lames===undefined?1:opt.lames,t0=.2+.13*n;loft(o,[{c:add(A,mul(ay,(t0-.02)*len(sub(E,A)))),rx:ar*1.16,rz:ar*1.2,k:ka,cc:opt.cloth,mt:CLOTH},{c:add(A,mul(ay,(t0+.1)*len(sub(E,A)))),rx:ar*1.2,rz:ar*1.24,k:ka,cc:shade(opt.cloth,.85),mt:CLOTH,zig:.012}],{n:8,arc,side:[1,0,0],fwd:[0,0,1],j:.06})}
 return{c0,d,ex,ez,r,at,k}}

/* a war axe for one hand: a short thick haft bound with leather, a broad bearded blade (two for the double axe), a spike behind */
W2.waraxe=(o,opt={})=>{const k=[0],wd=opt.wood||col('#6a4a30'),hb=opt.head||col('#8e9296'),S=opt.s||1,dbl=opt.double;
 tube(o,[[0,-.2,0],[0,.1,0],[0,.46*S,0]],[.026,.024,.027],wd,LEATH,k,{n:6,cap0:.006,cap1:.006});for(const y of[-.16,-.02,.2*S])tube(o,[[0,y-.025,0],[0,y+.025,0]],.031,col('#4a3424'),LEATH,k,{n:6});
 lump(o,xf([0,-.21,0]),.036,.03,.036,8,shade(hb,.8),MET(.45),k);box(o,xf([0,.36*S,0]),.05,.14*S,.075,shade(hb,.75),MET(.45),k,{j:.05});
 for(const sd of dbl?[1,-1]:[1]){slab(o,[[.03,.3],[.2,.19],[.275,.36],[.21,.53],[.03,.43]].map(p=>[p[0]*S*sd,p[1]*S]),.026,p=>[p[2],p[1],p[0]],hb,EYE,k,{bv:.25,cs:shade(hb,1.25),j:.08});
  slab(o,[[.2,.19],[.275,.36],[.21,.53],[.235,.36]].slice(0,3).map(p=>[p[0]*S*sd,p[1]*S]).concat([[.22*S*sd,.36*S]]),.012,p=>[p[2],p[1],p[0]],shade(hb,1.3),EYE,k,{j:.05});
  for(const[z,y]of[[.1,.3],[.16,.42]])lump(o,xf([.016,y*S,z*S*sd]),.012,.012,.012,5,shade(hb,.6),MET(.5),k)}
 if(!dbl)cone(o,[0,.36*S,-.03],[0,.1,-1],.1*S,.03,hb,MET(.5),k,4);cone(o,[0,.46*S,0],[0,1,0],.07*S,.022,hb,MET(.5),k,4)};

/* a cowl: one smooth piece of cloth from the shoulders up round the head to a point behind the crown, open in front over the face; a darker
   lining inside, the cloth folded back at the edge of the opening */
function cowl2(o,D,cc,opt={}){const R=D.R,hs=D.headS||1,at0=[0,R.head[1]-.035,R.head[2]],k=K('head'),kn=K('neck','head',.5),kc=K('chest'),ins=opt.lin||shade(cc,.32),n=14,W=opt.w||1,
  RW=[[-.17,.19,.17,-.04,.55,kc],[-.11,.15,.15,-.03,.7,kn],[-.04,.122,.136,-.02,.8,k],[.04,.118,.134,-.018,.82,k],[.11,.118,.132,-.024,.72,k],[.17,.104,.12,-.036,.5,k],[.225,.074,.092,-.055,.22,k],[.265,.036,.052,-.08,0,k],[.29,.004,.006,-.1,0,k]];
 const ring=(sc,ex)=>RW.map(([dy,rx,rz,zc,op])=>{const row=[];for(let j=0;j<=n;j++){const a=PI/2+op+(TAU-2*op)*j/n,f=1+.03*Math.sin(j*2.1);row.push(add(at0,mul([Math.cos(a)*(rx*W*sc+ex)*f,dy+(sc<1?.004:0),zc+Math.sin(a)*(rz*sc+ex)*f],hs)))}return row});
 const O=ring(1,0),I=ring(.9,-.002),kf=(p,i)=>RW[i][5];
 rows(o,O,cc,CLOTH,kf,{j:.06,ccf:i=>shade(cc,i===0?.86:1)});rows(o,I,ins,CLOTH,kf,{j:.04,hint:c_=>add(c_,mul(sub(c_,add(at0,[0,.06*hs,-.03*hs])),4))});
 for(let i=0;i<RW.length-1;i++){if(!RW[i][4]&&!RW[i+1][4])continue;for(const j of[0,n])o.quad(O[i][j],O[i+1][j],I[i+1][j],I[i][j],shade(cc,.8),CLOTH,RW[i][5],RW[i+1][5],RW[i+1][5],RW[i][5],.03)}}

/* a horned skull, worn (on a shoulder, on a head): a round cranium, a face with two deep sockets and a nose hole, a row of teeth with fangs,
   cheekbones; horns from the temples out, up and curling forward. Local +z is the way the face looks, +y up; place maps it into the model. */
function hornSkull(o,place,cc,k,opt={}){const P=place,dk=col('#1b1612'),hc=opt.hornC||shade(cc,.95),hl=opt.horns===undefined?1:opt.horns,ph=o.hint;
 lump(o,p=>P(add([0,.03,-.012],p)),.078,.07,.078,18,cc,EYE,k,{lit:1,jag:.05,pe:.85,j:.05});
 lump(o,p=>P(add([0,-.022,.04],p)),.064,.05,.05,14,shade(cc,.97),EYE,k,{lit:1,jag:.06,j:.05});
 for(const s of[-1,1]){lump(o,p=>P(add([s*.05,-.012,.045],p)),.022,.018,.026,8,shade(cc,1.04),EYE,k,{lit:1,j:.04});
  lump(o,p=>P(add([s*.03,.012,.076],p)),.022,.024,.012,9,dk,CLOTH,k,{j:0,pe:1})}
 slab(o,[[0,.012],[.012,-.012],[-.012,-.012]],.01,p=>P(add([0,-.025,.088],p)),dk,CLOTH,k);
 box(o,p=>P(add([0,-.06,.07],p)),.07,.02,.02,shade(cc,.92),EYE,k,{j:.04});
 for(let i=0;i<6;i++){const x=lr(-.03,.03,i/5),L=(i===0||i===5)?.036:.018;cone(o,P([x,-.066,.076+.004*(1-Math.abs(x)/.03)]),sub(P([x,-1,.1]),P([x,0,0])),L,.006,shade(cc,1.06),EYE,k,4)}
 if(hl)for(const s of[-1,1]){const Q=[[s*.064,.05,0],[s*(.07+.06*hl),.075,-.01],[s*(.07+.1*hl),.12*hl+.06,.0],[s*(.07+.09*hl),.17*hl+.05,.035*hl]].map(P);
  tube(o,Q,[.024,.02,.013,.003].map(r=>r*(opt.hornR||1)),hc,EYE,k,{n:6,ccf:i=>shade(hc,1-.06*i)})}
 o.hint=ph}

/* a hand closed round a staff that stands upright: the wrist bent back so the hand reaches forward level, the back of the hand on top and
   outside, four fingers round the front of the staff one under another, the thumb round the inside. The staff runs through (0,·,.075) of
   the hand's own size (D.wpos = [0,-.03,.075] holds it there). Flesh (bone false) or bones (bone true). */
function vFist(o,W,s,cc,mt,k,D,bone){const sc=D.handS||1,P=(x,y,z)=>add(W,[s*x*sc,y*sc,z*sc]),dk=shade(cc,.82),R_=bone?.02:.027,C=(a,y)=>P(Math.cos(a)*R_,y,.075+Math.sin(a)*R_),nl=shade(cc,.62);
 if(bone){const r=.0055*sc,J=p=>lump(o,xf(p),r*1.45,r*1.45,r*1.45,7,cc,EYE,k,{lit:1,j:.03});lump(o,xf(P(0,-.004,0)),.016*sc,.012*sc,.02*sc,8,cc,EYE,k,{lit:1});lump(o,xf(P(.004,-.016,.022)),.014*sc,.009*sc,.016*sc,8,dk,EYE,k,{lit:1});
  for(let i=0;i<4;i++){const y=lr(-.006,-.046,i/3),kn=C(-.75,y);tube(o,[P(.004,-.016-.004*i,.03),kn],[r*.9,r],shade(cc,.96),EYE,k,{n:4});J(kn);let p0=kn;for(const[j,a]of[[1,.25],[2,1.25],[3,2.15]]){const p1=C(a,y);tube(o,[p0,p1],[r,r*.85],j%2?cc:dk,EYE,k,{n:4});if(j<3)J(p1);p0=p1}}
  const t0=P(-.012,-.02,.024),t1=C(-2.3,-.03),t2=C(-3.0,-.04);tube(o,[t0,t1],[r*1.1,r],cc,EYE,k,{n:4});J(t1);tube(o,[t1,t2],[r,r*.6],dk,EYE,k,{n:4});return}
 loft(o,[{c:P(0,.002,.0),rx:.034*sc,rz:.024*sc,k,cc:shade(cc,.95),mt},{c:P(.006,-.02,.025),rx:.04*sc,rz:.024*sc,k,cc,mt},{c:P(.01,-.028,.048),rx:.036*sc,rz:.022*sc,k,cc:shade(cc,1.04),mt}],{n:7,side:[1,0,0],fwd:[0,1,0],j:.05,cap0:0,cap1:.004});
 for(let i=0;i<4;i++){const y=lr(-.008,-.058,i/3),r=(i===3?.0105:.0125)*sc,As=[-.8,.05,.85,1.65,2.35].map(a=>i===3?a*.92:a);
  loft(o,As.map((a,j)=>({c:C(a,y),rx:r*(j?1:1.15),rz:r*(j?1:1.1),k,cc:j===1?shade(cc,1.08):j===4?nl:j%2?cc:dk,mt})),{n:5,side:[0,1,0],fwd:[1,0,0],j:.05,cap1:.003})}
 loft(o,[{c:P(-.024,-.02,.03),rx:.016*sc,rz:.016*sc,k,cc,mt},{c:C(-2.4,-.03),rx:.014*sc,rz:.014*sc,k,cc:dk,mt},{c:C(-3.05,-.04),rx:.012*sc,rz:.012*sc,k,cc,mt},{c:C(2.75,-.05),rx:.009*sc,rz:.009*sc,k,cc:nl,mt}],{n:5,j:.05,cap1:.003})}
/* ---- goblins and the new orcs (the user's sheets of 17 Dec): one dress, told what to wear by its design ---- */
RIG.orc2=MIR({root:[0,0,0],hips:[0,.8,0],spine:[0,.95,.005],chest:[0,1.13,.015],neck:[0,1.37,.05],head:[0,1.5,.09],armR:[.375,1.31,-.01],foreR:[.455,1.03,-.03],handR:[.49,.77,.0],legR:[.15,.775,0],shinR:[.2,.42,.02],footR:[.225,.085,-.01],cape:[0,1.3,-.18],jaw:[0,1.45,.125]});
const THF=t=>lr(.78,1,sm(0,.3,t))*(1+.14*Math.exp(-Math.pow((t-.4)/.26,2)))-.1*sm(.72,1,t),SHF=t=>1+.24*Math.exp(-Math.pow((t-.3)/.22,2));
RIG.gob=MIR({root:[0,0,0],hips:[0,.5,0],spine:[0,.62,.008],chest:[0,.77,.02],neck:[0,.95,.05],head:[0,1.05,.085],armR:[.235,.92,-.005],foreR:[.3,.7,-.02],handR:[.33,.47,.01],legR:[.095,.48,0],shinR:[.135,.27,.03],footR:[.152,.07,-.005],cape:[0,.9,-.14],jaw:[0,1.0,.13]});
const GOBROWS=ORCROWS.map(r=>{const f=lr(.4,1.24,sm(-.07,.1,r[0]))*(1-.1*sm(.15,.21,r[0]));return[r[0]*.94,r[1]*f,r[2]*lr(.8,1,sm(-.07,.04,r[0])),r[3],r[4],lr(2,r[5],sm(-.07,.05,r[0]))]});
const ORC2ROWS=ORCROWS.map(r=>{const f=1.08*lr(1.13,1.0,sm(-.03,.12,r[0]))*lr(1,.84,sm(.11,.21,r[0]));return[r[0]>.1?.1+(r[0]-.1)*.78:r[0],r[1]*f,r[2]*lr(1.12,1,sm(-.03,.08,r[0])),r[3]*lr(.92,1.06,sm(-.07,.06,r[0])),r[4],lr(2.15,1.9,sm(.06,.16,r[0]))]});
/* a mantle over the shoulders: fur (or a leather cowl), its hem hanging in points */
function shMantle(o,D,cc,opt={}){const R=D.R,mt=opt.mt===undefined?FUR:opt.mt,n=opt.n||22,ax=R.armR[0],ny=R.neck[1]+(opt.lift===undefined?(D.gob?0:-.05):opt.lift),tr=D.trunk(R.chest[1]+.1),dr=opt.drop||.2,W=opt.w||1,zc=tr[2],ys=Math.min(R.armR[1]+.05*(D.armB||1),ny-.01),zg=opt.zig===undefined?.05:opt.zig;
 const yF=[ny+.015,ny-.03,ny-.5*dr-.04,ny-dr-.05],yS=[ny+.03,ys+.02,ys-.04,ys-dr+.03],RX=[tr[0]*.62,ax*.84*W,(ax+.085)*W,(ax+.1)*W],RZ=[tr[1]*.66,tr[1]*1.12+.01,tr[1]*1.3+.03,tr[1]*1.36+.045];
 const Rw=RX.map((rx,i)=>{const row=[];for(let j=0;j<n;j++){const a=j/n*TAU,c=Math.cos(a),s=Math.sin(a),q=1/Math.pow(Math.pow(Math.abs(c),2.6)+Math.pow(Math.abs(s),2.6),1/2.6),sd=Math.pow(Math.abs(c*q),1.5);
   row.push([c*rx*q,lr(yF[i],yS[i],sd)+(i===3?(j%2?-zg*(1+.5*o.r()):zg*.4):i===2&&j%2?.012:0),zc+s*RZ[i]*q*(s<0?1.06:1)+(i>0&&s<0?-.01:0)])}return row});
 const kf=p=>{const x_=Math.abs(p[0]);return x_>ax*.7?K('chest',p[0]>0?'armR':'armL',.35*sm(ax*.7,ax+.08,x_)):K('chest')};rows(o,Rw,cc,mt,kf,{closed:true,j:.14,ccf:i=>shade(cc,[1.04,.86,.96][i])});
 /* tufts standing off it, and a shorter lighter layer over the top */
 if(mt===FUR){for(let j=0;j<n;j++){const a=Rw[2][j],b=Rw[3][j],d=nrm([a[0],-.6,a[2]-zc]);cone(o,lerp(a,b,.3),d,.07+.04*o.r(),.03,shade(cc,j%2?1.1:.8),FUR,kf(a),4)}
  if(!opt.top)shMantle(o,D,opt.c2||shade(cc,1.16),{drop:dr*.45,w:.96,zig:zg*.8,top:1,n:n-4})}}
/* a wooden crate of bombs strapped to the back: planks, bands, black iron bombs with their fuses on top, sticks of blasting powder tied to its side */
function packCrate(o,D,c){const R=D.R,k=K('chest'),cy=R.chest[1]+.0,sx=.5,sy=.46,sz=.27,bz=D.surfZ(0,cy,-1)-sz/2-.012,wd=c('crate'),dk=shade(wd,.66),ir=col('#34343a');
 box(o,xf([0,cy,bz]),sx,sy,sz,wd,LEATH,k,{j:.1,ctop:shade(wd,.55)});for(const y of[-.17,.17])box(o,xf([0,cy+y,bz]),sx+.03,.06,sz+.03,dk,LEATH,k,{j:.06});for(const x of[-.235,.235])box(o,xf([x,cy,bz]),.05,sy+.03,sz+.03,dk,LEATH,k,{j:.06});
 for(const x of[-.12,0,.12])box(o,xf([x,cy,bz-sz/2-.002]),.012,sy-.1,.006,shade(wd,.5),LEATH,k);box(o,xf([0,cy+.02,bz-sz/2-.008],0,0,.5),.6,.045,.012,dk,LEATH,k,{j:.05});
 for(const[x,z,r]of[[-.13,.02,.105],[.1,.03,.095],[0,-.06,.085]]){const by=cy+sy/2+r*.55;ball(o,[x,by,bz+z],r,ir,MET(.35),k,16);tube(o,[[x,by+r*.8,bz+z],[x,by+r*1.05,bz+z]],r*.3,col('#4a4a52'),MET(.4),k,{n:6});
  tube(o,[[x,by+r*1.05,bz+z],[x+.02,by+r*1.3,bz+z-.02],[x+.05,by+r*1.45,bz+z-.03]],.008,col('#c0a274'),LEATH,k,{n:4});ball(o,[x+.055,by+r*1.48,bz+z-.03],.014,col('#ffd060'),GLOW,k,6)}
 for(const s of[-1,1]){for(const z of[-.07,0,.07])tube(o,[[s*(sx/2+.03),cy-.16,bz+z],[s*(sx/2+.03),cy+.06,bz+z]],.028,col('#b23a2c'),CLOTH,k,{n:6,cap0:0,cap1:0});box(o,xf([s*(sx/2+.03),cy-.05,bz]),.07,.035,.22,col('#c0a274'),LEATH,k)}
 for(const s of[-1,1])strap(o,D,c('strap'),[s*.13,R.chest[1]+.18],[s*.14,R.hips[1]+.12],{w:.055})}
/* a wicker basket on the back, bones standing in it */
function packBasket(o,D,c){const R=D.R,k=K('chest'),cy=R.chest[1]-.02,bz=D.surfZ(0,cy,-1)-.13,wv=c('basket');
 loft(o,[{c:[0,cy-.17,bz],rx:.11,rz:.09,k,cc:shade(wv,.78),mt:LEATH},{c:[0,cy-.08,bz],rx:.15,rz:.115,k,cc:wv,mt:LEATH},{c:[0,cy+.0,bz],rx:.165,rz:.125,k,cc:shade(wv,.82),mt:LEATH},{c:[0,cy+.08,bz],rx:.175,rz:.13,k,cc:wv,mt:LEATH},{c:[0,cy+.15,bz],rx:.18,rz:.135,k,cc:shade(wv,.86),mt:LEATH}],{n:9,cap0:.01,j:.13});
 loft(o,[{c:[0,cy+.14,bz],rx:.195,rz:.15,k,cc:shade(wv,.62),mt:LEATH},{c:[0,cy+.175,bz],rx:.195,rz:.15,k,cc:shade(wv,.7),mt:LEATH}],{n:9,cap1:-.03});
 for(const[x,z,L,tx]of[[-.09,0,.34,-.13],[-.02,-.03,.42,-.02],[.07,.02,.32,.1],[.03,.04,.26,.2]])boneRod(o,[x,cy+.1,bz+z],[x+tx,cy+.1+L,bz+z-.05],.02,c('bone'),k);
 for(const[x,cc]of[[.12,'#8a4ec0'],[-.13,'#4f9a94']])cone(o,[x,cy+.16,bz-.02],[x*1.5,1,-.3],.2,.022,col(cc),CLOTH,k,4);
 strap(o,D,c('strap'),[.15,R.chest[1]+.17],[-.15,R.hips[1]+.1],{w:.05})}
function packBones(o,D,c){const R=D.R,k=K('chest'),cy=R.chest[1],bz=D.surfZ(0,cy,-1)-.05;
 for(const[x,L,tx]of[[-.16,.5,-.14],[-.08,.58,-.06],[-.22,.4,-.24]])boneRod(o,[x,cy+.04,bz],[x+tx,cy+.04+L,bz-.06],.024,c('bone'),k);
 beastSkull(o,p=>add([.13,cy+.05,bz-.03],[-p[0]*1.9,-p[2]*1.9,-p[1]*1.9]),c('bone'),k,{horns:0});strap(o,D,c('strap'),[.17,R.chest[1]+.2],[-.17,R.hips[1]+.1],{w:.06})}
/* a heavy boot: a broad rounded foot under a thick ankle, a dark sole */
function bigBoot(o,A,s,D,k){const c=D.bootC,so=shade(c,.5),fx=A[0]+s*.004,y=A[1],ln=D.footL||1,w=D.footW||1.4;
 loft(o,[{c:[fx,y-.045,-.085*ln],rx:.055*w,rz:.045,k,cc:shade(c,.86),mt:LEATH},{c:[fx,y-.02,-.02],rx:.07*w,rz:.07,k,cc:c,mt:LEATH},{c:[fx,y-.04,.075*ln],rx:.078*w,rz:.052,k,cc:shade(c,1.06),mt:LEATH},{c:[fx,y-.055,.135*ln],rx:.07*w,rz:.036,k,cc:c,mt:LEATH},{c:[fx,y-.066,.17*ln],rx:.045*w,rz:.02,k,cc:shade(c,.9),mt:LEATH}],{n:8,side:[1,0,0],fwd:[0,1,0],cap0:.01,cap1:.012,j:.05});
 box(o,xf([fx,y-.078,.035*ln]),.14*w,.02,.26*ln,so,LEATH,k,{j:.04})}
function greenskin(o,D,c){const R=D.R,sk=c('skin'),hs=D.headS||1;D.skin=sk;D.hairC=c('hair');D.beardC=c('hair');D.eyeC=c('eye');D.tuskC=c('tooth');D.rows=D.gob?GOBROWS:ORC2ROWS;if(D.wrot&&!D.wpos)D.wpos=[0,-.03,.075];D.handF=(o_,W,s,cc,mt,k,D_)=>s>0&&D_.wrot?vFist(o_,W,s,cc,mt,k,D_):bigFist(o_,W,s,cc,mt,k,D_);
 const br=c('bracer'),rim=c('rim'),bt=c('boot'),wr=c('wrap'),kH=K('hips'),kC=K('chest');
 D.torsoCov=D.vest?[{t0:.3,t1:.86,cc:c('vest'),mt:LEATH,th:.016,zig0:.02}]:D.tunic?[{t0:.02,t1:.82,cc:c('robe'),mt:CLOTH,th:.012}]:[];
 D.armCov=D.tattoo?[{t0:.4,t1:.48,cc:shade(sk,.5),mt:SKIN,th:.002},{t0:.54,t1:.6,cc:shade(sk,.5),mt:SKIN,th:.002}]:[];
 D.foreCov=D.wraps?[{t0:.36,t1:.54,cc:wr,mt:LEATH,th:.016},{t0:.54,t1:.7,cc:shade(wr,.8),mt:LEATH,th:.02},{t0:.7,t1:.86,cc:wr,mt:LEATH,th:.016}]
  :[{t0:.16,t1:.28,cc:shade(br,.72),mt:LEATH,th:.024},{t0:.28,t1:.76,cc:D.plateBr?c('steel'):br,mt:D.plateBr?MET(.45):LEATH,th:.022},{t0:.76,t1:.88,cc:D.plateBr?c('red'):rim,mt:D.plateBr?CLOTH:MET(.45),th:.026}];
 D.thighCov=D.pants?[{t0:0,t1:1,cc:c('pants'),mt:CLOTH,th:.012}]:[];
 D.shinCov=D.barefoot?[{t0:.36,t1:.56,cc:wr,mt:LEATH,th:.016},{t0:.56,t1:.74,cc:shade(wr,.8),mt:LEATH,th:.02},{t0:.74,t1:1,cc:wr,mt:LEATH,th:.016}]
  :(D.pants?[{t0:0,t1:.1,cc:c('pants'),mt:CLOTH,th:.012}]:[]).concat([{t0:.08,t1:.24,cc:D.furBoot?c('fur'):shade(bt,1.18),mt:D.furBoot?FUR:LEATH,th:.03,zig0:D.furBoot?.025:0},{t0:.24,t1:1,cc:bt,mt:LEATH,th:.018}]);
 if(D.shinPlate)D.shinCov=[{t0:.1,t1:.2,cc:shade(c('steel'),.7),mt:MET(.4),th:.03},{t0:.2,t1:.8,cc:c('steel'),mt:MET(.42),th:.034},{t0:.8,t1:.9,cc:shade(c('steel'),.7),mt:MET(.4),th:.03}];
 D.handC=sk;D.handMt=SKIN;D.bootC=bt;D.footF=D.barefoot?bareFoot:bigBoot;
 manBody(o,D);if(!D.vest&&!D.tunic)muscles(o,D,sk,{s:1});
 if(!D.gob){const ny=R.neck[1],ax=R.armR[0];for(const s of[-1,1]){const z=D.trunk(ny-.06)[2]-D.trunk(ny-.06)[1]*.35;loft(o,[{c:[s*.02,ny+.07,z-.01],rx:.05,rz:.05,k:K('neck','chest',.5),cc:sk,mt:SKIN},{c:[s*ax*.42,ny+.0,z],rx:.085,rz:.075,k:K('chest'),cc:shade(sk,1.04),mt:SKIN},{c:[s*ax*.8,ny-.05,z+.02],rx:.06,rz:.07,k:K('chest','arm'+(s>0?'R':'L'),.3),cc:sk,mt:SKIN}],{n:7,cap0:.01,cap1:.01,j:.05})}}orcHead(o,D);const A=faceAt(D),kh=K('head'),H=D.face,Wf=D.faceW;
 if(D.gob)bigEars(o,D,D.earBig||1,c('earIn'),{up:.72,back:.4,y0:.14,y1:.08});
 /* a heavy brow drawn down over the eyes */
 for(const s of[-1,1]){const li=A(s*.008,.103,.014),lm=A(s*.04,.123,.018),lo=A(s*.078,.119,.01),lb=A(s*.04,.107,.014);o.hint=A(s*.04,.11,-.03);o.tri(li,lm,lb,shade(sk,.94),SKIN,kh);o.tri(lm,lo,lb,shade(sk,.88),SKIN,kh);o.tri(li,lb,A(s*.03,.1,.008),shade(sk,.8),SKIN,kh);o.hint=null}
 if(D.crest){const rw=D.rows,top=rw[rw.length-1][0];for(let i=0;i<7;i++){const a=i<3?PI/2:-PI/2,dy=i<3?top-.03+.012*i:top-.004-.022*(i-3),q=i===3?[0,top+.006,rw[rw.length-1][4]]:H.P(a,dy),nn=i===3?[0,1,0]:H.N(a,dy),d=nrm(add(nn,[0,.4,-.35]));cone(o,Wf(q),d,(.05+.02*Math.sin(i/6*PI))*hs,.022*hs,shade(c('hair'),.9+.06*(i%2)),HAIR,kh,4)}}
 if(D.gob){gobNose(o,D,c('nose'),D.noseL);
  /* big round eyes standing out of the sockets, a dark pupil, a thin lid over the top */
  for(const s of[-1,1]){const ce=[s*.042,.097],N=9,P_=(r,a,off)=>A(ce[0]+Math.cos(a)*r,ce[1]+Math.sin(a)*r*.92,off);o.hint=A(ce[0],ce[1],-.03);
   for(let i=0;i<N;i++){const a0=i/N*TAU,a1=(i+1)/N*TAU;o.tri(A(ce[0],ce[1],.02),P_(.024,a0,.013),P_(.024,a1,.013),shade(c('eye'),.9+.12*Math.sin(a0+.6)),GLOW,kh)}
   for(let i=0;i<7;i++){const a0=i/7*TAU,a1=(i+1)/7*TAU,q=(r,a)=>A(ce[0]+s*.002+Math.cos(a)*r,ce[1]-.001+Math.sin(a)*r,.0215);o.tri(A(ce[0]+s*.002,ce[1]-.001,.022),q(.0095,a0),q(.0095,a1),col('#1a1408'),SKIN,kh)}
   lump(o,xf(A(ce[0]-s*.006,ce[1]+.006,.023)),.003,.003,.002,5,col('#fff6d0'),GLOW,kh);
   const l0=P_(.029,s>0?PI-.05:.05,.015),l1=P_(.029,PI/2+s*.25,.022),l2=P_(.029,s>0?.1:PI-.1,.013),l3=P_(.02,PI/2,.024);o.tri(l0,l1,l3,shade(sk,.9),SKIN,kh);o.tri(l1,l2,l3,shade(sk,.82),SKIN,kh);o.hint=null}
  /* the grin: a wide dark mouth turned up at the corners, a row of sharp teeth above and below */
  if(D.grin){const mw=D.mouthW||1,N=8,U=t=>A(t*.056*mw,.026+.018*t*t,.012),Lw=t=>A(t*.056*mw,.0+.044*t*t,.012),dk=col('#2a1410');o.hint=A(0,.02,-.04);
   for(let i=0;i<N;i++){const t0=i/N*2-1,t1=(i+1)/N*2-1;o.quad(U(t0),U(t1),Lw(t1),Lw(t0),dk,SKIN,kh,kh,kh,kh,0)}o.hint=null;
   for(let i=0;i<7;i++){const t=(i+.5)/7*2-1,g=(.026+.018*t*t)-(.044*t*t);if(g<.006)continue;cone(o,A(t*.054*mw,.026+.018*t*t,.014),[0,-1,.1],g*.62*hs,.0085*hs,c('tooth'),EYE,kh,4)}
   for(let i=0;i<6;i++){const t=(i+.5)/6*2-1,g=(.026+.018*t*t)-(.044*t*t);if(g<.006)continue;cone(o,A(t*.05*mw,.044*t*t,.015),[0,1,.1],g*.5*hs,.008*hs,shade(c('tooth'),.94),EYE,kh,4)}}}
 /* straps across the chest, a buckle on each */
 for(const s of D.strapS||[]){const a0=[s*R.armR[0]*.72,R.chest[1]+.2],b0=[-s*R.armR[0]*.66,R.hips[1]+.08];strap(o,D,c('strap'),a0,b0,{w:.075});const x=lr(a0[0],b0[0],.42),y=lr(a0[1],b0[1],.42),z=D.surfZ(x,y,1)+.03;
  slab(o,[[-.045,-.04],[.045,-.04],[.045,.04],[-.045,.04]],.02,p=>add([x,y,z],rot(0,0,s*.7)([p[0],p[1],p[2]])),rim,MET(.5),kC,{bv:.3});box(o,xf([x,y,z+.008],0,0,s*.7),.05,.045,.012,shade(c('strap'),.8),LEATH,kC)}
 /* shoulders */
 for(const s of D.paul||[]){const S_=s>0?'R':'L',A_=R['arm'+S_],kp=K('chest','arm'+S_,.75),ab=D.armB||1;
  if(D.paulKind==='skull'){const P=capPauldron(o,D,s,c('pad'),{sz:D.paulS||1,mt:LEATH,trim:shade(c('pad'),.68),lames:1}),az=nrm([s*.9,.0,.42]),ay=nrm(sub([0,1,0],mul(az,az[1]))),ax=cross(ay,az),S=1.55*(D.skullS||1)*ab/1.55*1.0,p0=add(P.c0,add(mul(P.d,P.r*.95),mul(az,.0)));
   hornSkull(o,p=>add(p0,add(add(mul(ax,p[0]*S),mul(ay,p[1]*S)),mul(az,p[2]*S))),c('bone'),kp,{horns:.75,hornC:shade(c('bone'),.95),hornR:1.2})}
  else capPauldron(o,D,s,c('steel'),{sz:D.paulS||1,trim:rim,spikes:D.paulSp===undefined?1:D.paulSp,spikeC:shade(rim,1.2),rivets:1,lames:D.paulL===undefined?1:D.paulL,cloth:D.plateBr?c('red'):null})}
 if(D.brSpikes)for(const s_ of[1,-1]){const S_=s_>0?'R':'L',E=R['fore'+S_],W=R['hand'+S_],ab=D.armB||1;for(const t of[.34,.5,.66]){const p_=lerp(E,W,t);for(const dz of[-.035,.035])cone(o,add(p_,[s_*.05*ab,0,dz*ab]),[s_,.1,dz*5],.05,.016,rim,MET(.55),K('fore'+S_),4)}}
 /* below the belt */
 const y0=R.hips[1]+.03,hy=R.hips[1],lg=(R.hips[1]-R.shinR[1])/.42;
 if(D.robe){const rb=c('robe'),ap=c('apron'),g0=R.footR[1]+.1;for(const[a_,hw,y1,sh]of[[PI/2-.42,.26,.1,1.06],[PI/2+.42,.26,.13,.84],[PI/2-.95,.3,.07,.8],[PI/2+.95,.3,.09,1.02],[0,.34,.1,.9],[PI,.34,.08,.78],[-PI/2-.5,.34,.05,.94],[-PI/2+.5,.34,.07,.8],[-PI/2,.3,.04,.86]])flap(o,D,shade(rb,sh),a_,hw,y0+.02,g0+y1*lg,{zz:.08*lg,point:.07*lg,fl:D.robeFl||.07,n:4,sway:.7,mt:CLOTH});
  flap(o,D,ap,PI/2,.5,y0+.03,hy-.36*lg,{zz:.05*lg,point:.08*lg,fl:.08,n:5,mt:LEATH});flap(o,D,shade(ap,.88),-PI/2,.85,y0+.03,hy-.32*lg,{zz:.06*lg,point:.05*lg,fl:.08,n:6,mt:LEATH})}
 else{const cl_=c('cloth'),dk=shade(cl_,.68);flap(o,D,dk,PI/2,.95,y0,hy-.33*lg,{zz:.06*lg,point:.03,fl:.06,n:8});flap(o,D,dk,-PI/2,.95,y0,hy-.34*lg,{zz:.06*lg,fl:.06,n:8});
  for(const[da,ln,sh]of[[-.62,-.3,.9],[-.31,-.38,1.06],[0,-.46,1],[.31,-.37,.86],[.62,-.29,1.04]])flap(o,D,D.loinC&&da===0?c('loin'):shade(cl_,sh),PI/2+da,.17,y0+.004,hy+ln*lg,{zz:.04*lg,point:.06*lg,fl:.055+Math.abs(da)*.02,n:3,sway:.8,mt:D.loinC&&da===0?CLOTH:LEATH});
  for(const[da,ln,sh]of[[-.5,-.33,.92],[0,-.4,1.02],[.5,-.34,.86]])flap(o,D,shade(cl_,sh*.92),-PI/2+da,.24,y0+.004,hy+ln*lg,{zz:.04*lg,point:.06*lg,fl:.06,n:3,sway:.8});
  for(const a_ of[0,PI])flap(o,D,shade(cl_,.8),a_,.62,y0,hy-.27*lg,{zz:.06*lg,point:.03,fl:.05,n:6});
  if(D.loinRed)for(const da of[-.5,.5])flap(o,D,c('red'),PI/2+da,.2,y0+.008,hy-.2*lg,{zz:.03,point:.04,fl:.08,n:3,mt:CLOTH});
  if(D.furLoin)for(const a_ of[PI/2,-PI/2])flap(o,D,c('fur'),a_,1.5,y0+.03,hy-.07,{zz:.035,fl:.05,mt:FUR,n:12})}
 const T_=D.trunk(y0);belt(o,D,y0+.01,c('belt'),{rx:T_[0]+.024,rz:T_[1]+.024,h:.11*Math.sqrt(lg)});const bz=T_[2]+T_[1]+.034;
 if(D.buckle==='skull'){lump(o,xf([0,y0+.005,bz]),.075,.078,.036,14,col('#a2a29c'),MET(.4),kH,{lit:1});for(const s of[-1,1])lump(o,xf([s*.03,y0+.014,bz+.03]),.021,.021,.012,7,col('#17120e'),CLOTH,kH,{j:0});box(o,xf([0,y0-.06,bz]),.06,.04,.036,col('#8e8e88'),MET(.4),kH,{tp:.7})}
 else if(D.buckle==='plate')slab(o,[[-.1,.065],[.1,.065],[.115,-.01],[0,-.1],[-.115,-.01]],.034,p=>add([0,y0-.005,bz],p),c('steel'),MET(.45),kH,{bv:.25});
 else if(D.buckle!==0)slab(o,Array.from({length:6},(_,i)=>[Math.cos(i/6*TAU)*.06,Math.sin(i/6*TAU)*.052]),.02,p=>add([0,y0,bz],p),rim,MET(.5),kH,{bv:.25});
 const beltP=a=>[Math.cos(a)*(T_[0]+.06),y0-.055,T_[2]+Math.sin(a)*(T_[1]+.055)];
 if(D.pouch)for(const a of D.pouch){const p=beltP(a);lump(o,xf(p),.058,.066,.05,12,c('pouch'),LEATH,kH,{lit:1,j:.06});lump(o,xf(add(p,[0,.062,0])),.026,.018,.024,7,shade(c('pouch'),.8),LEATH,kH)}
 if(D.beltBombs)for(const a of D.beltBombs){const p=beltP(a);ball(o,add(p,[0,-.02,0]),.06,col('#34343a'),MET(.35),kH,14);tube(o,[add(p,[0,.03,0]),add(p,[.01,.06,0])],.008,col('#c0a274'),LEATH,kH,{n:4})}
 if(D.charms)for(const a of D.charms){const p=beltP(a);boneRod(o,add(p,[0,.03,0]),add(p,[0,-.13*lg,.01]),.014,c('bone'),kH)}
 if(D.keys)for(const a of D.keys){const p=beltP(a);tube(o,[add(p,[0,.02,0]),add(p,[0,-.1,.005])],.007,col('#9a9a96'),MET(.5),kH,{n:4});box(o,xf(add(p,[0,-.115,.005])),.03,.03,.01,col('#9a9a96'),MET(.5),kH)}
 if(D.teethB)for(let i=0;i<7;i++){const a=lr(.75,PI-.75,i/6),x=Math.cos(a)*(T_[0]+.035),z=T_[2]+Math.sin(a)*(T_[1]+.035);cone(o,[x,hy-.005,z],[0,-1,.1],.1+.03*(i%2),.016,c('tooth'),EYE,kH,5)}
 if(D.furCol)shMantle(o,D,c('fur'),{drop:D.furCol,lift:D.gob?0:-.08});
 if(D.cowl){shMantle(o,D,c('hood'),{mt:LEATH,drop:D.cowl,zig:.035});lump(o,xf([0,R.neck[1]+.0,D.surfZ(0,R.neck[1]-.04,-1)-.07]),.14,.1,.1,12,shade(c('hood'),.86),LEATH,kC,{lit:1,j:.06})}
 if(D.neckT){const yn=R.neck[1]-(D.furCol||.2)-.0,tr=D.trunk(yn);for(let i=0;i<7;i++){const a=lr(.5,PI-.5,i/6),x=Math.cos(a)*(tr[0]+.03),z=tr[2]+Math.sin(a)*(tr[1]*1.36+.06);cone(o,[x,yn+.03-.02*Math.sin(a),z],[0,-1,.2],.06+.04*Math.sin(a),.014,c('tooth'),EYE,kC,4)}}
 /* on the head */
 const at0=[0,R.head[1]-.045,R.head[2]-.02];
 if(D.skullHat){const hl=c('hoodL');lump(o,xf(add(at0,[0,(D.gob?.15:.13)*hs,-.04*hs])),(D.gob?.118:.112)*hs,.1*hs,(D.gob?.118:.125)*hs,16,hl,LEATH,kh,{lit:1,j:.06});
  slab(o,[[-.07,.04],[.07,.04],[.06,-.1],[.025,-.13],[0,-.1],[-.025,-.13],[-.06,-.1]].map(p=>[p[0]*hs,p[1]*hs]),.014*hs,p=>add(at0,[p[0],.09*hs+p[1],-.1*hs-.02*hs*(.04-p[1]/hs)+p[2]]),shade(hl,.8),LEATH,kh,{bv:.15,j:.06});const sh_=(D.gob?1.15:1.2)*hs;hornSkull(o,xf(add(at0,[0,(D.gob?.205:.2)*hs,(D.gob?.035:.04)*hs]),.12,0,0,sh_),c('bone'),kh,{horns:1.15,hornC:c('horn'),hornR:1.3})}
 if(D.goggles){const bc=col('#8a6a3a'),dy=.15;for(const s of[-1,1]){const ce=A(s*.044,dy,.004),cz=nrm(sub(ce,Wf([0,dy,0])));loft(o,[{c:ce,rx:.04*hs,rz:.04*hs,k:kh,cc:shade(bc,.7),mt:MET(.45)},{c:add(ce,mul(cz,.026*hs)),rx:.038*hs,rz:.038*hs,k:kh,cc:bc,mt:MET(.5)},{c:add(ce,mul(cz,.03*hs)),rx:.03*hs,rz:.03*hs,k:kh,cc:shade(bc,1.2),mt:MET(.55)}],{n:8,side:[1,0,0],fwd:cz,t:cz,cap1:-.004});
   lump(o,xf(add(ce,mul(cz,.024*hs))),.029*hs,.029*hs,.01*hs,9,c('lens'),EYE,kh,{j:.1,lit:1})}
  const P=[];for(let i=0;i<=14;i++){const a=i/14*TAU;P.push(Wf(add(H.P(a,dy),mul(H.N(a,dy),.006))))}tube(o,P,.014*hs,col('#4a3424'),LEATH,kh,{n:4})}
 if(D.dreads){const hc=c('hair');lump(o,xf(add(at0,[0,.19*hs,-.05*hs]),-.35,0,0),.06*hs,.03*hs,.085*hs,12,hc,HAIR,kh,{lit:1,j:.07});
  for(let i=0;i<9;i++){const th=(i-4)*.3,x=Math.sin(th)*.07*hs,z=-.04*hs-Math.cos(th)*.08*hs,y=at0[1]+.17*hs,L=(.3+.07*(i%3))*hs;
   tube(o,[[x*.8,y+.03*hs,z*.7],[x*1.2,y-.06*hs,z*1.25],[x*1.3,y-L*.6,z*1.4-.02],[x*1.25,y-L,z*1.45-.03]],[.024*hs,.024*hs,.019*hs,.006],hc,HAIR,i_=>i_<2?kh:K('head','chest',.6),{n:4,ccf:i_=>shade(hc,1+.07*i_),j:.07});
   if(i%2===0)tube(o,[[x*1.28,y-L*.72,z*1.42-.022],[x*1.27,y-L*.8,z*1.43-.025]],.024*hs,c('red'),CLOTH,K('head','chest',.6),{n:4})}
  for(const s of[-1,1]){const b=A(s*.088,.1,.0),zc=D.surfZ(s*.14,R.chest[1]+.08,1)+.035;tube(o,[b,[s*.15,R.neck[1]+.02,zc-.04],[s*.14,R.chest[1]+.1,zc],[s*.13,R.chest[1]-.06,zc+.005]],[.022*hs,.024,.022,.007],hc,HAIR,i_=>i_<1?kh:kC,{n:4,j:.07});tube(o,[[s*.134,R.chest[1]-.01,zc+.004],[s*.132,R.chest[1]-.035,zc+.005]],.024,c('red'),CLOTH,kC,{n:4})}}
 if(D.paint){const rd=c('red');for(const s of[-1,1]){o.quad(A(s*.048,.088,.004),A(s*.08,.094,.004),A(s*.074,.058,.004),A(s*.052,.064,.004),rd,SKIN,kh,kh,kh,kh,.03);const ax=R.armR[0];strap(o,D,rd,[s*ax*.25,R.chest[1]+.16],[s*ax*.72,R.chest[1]+.1],{w:.028,up:.004});strap(o,D,rd,[s*ax*.3,R.chest[1]+.03],[s*ax*.68,R.chest[1]-.03],{w:.024,up:.004})}}
 if(D.cracks){const sg=D.segs;D.segs=sg.filter(q=>!q.face);cracks(o,D,c('crack'),D.cracks,7);D.segs=sg}if(D.extra)D.extra(o,D,c);
 if(D.pack==='crate')packCrate(o,D,c);else if(D.pack==='basket')packBasket(o,D,c);else if(D.pack==='bones')packBones(o,D,c)}
const GSPAL={earIn:'#9a8a4a',skin:'#7fa43c',hair:'#3a3026',eye:'#f2c030',tooth:'#e8dfc2',bracer:'#7a5236',rim:'#8a8e92',steel:'#9a9ea2',pad:'#7a5236',wrap:'#7a5a40',fur:'#a89a80',boot:'#6b4a34',strap:'#7a5034',cloth:'#8a6a4a',belt:'#6a4630',red:'#a8443a',bone:'#e0d6b8',horn:'#6b5a48',pouch:'#7a5638',shieldW:'#6e4a2c'};
const ORCTK=[[0,1.1],[.07,1.2],[.15,1.16],[.25,1.0],[.36,.92],[.5,1.04],[.66,1.2],[.8,1.22],[.92,.9],[1,.48]];
DES.orcgrunt={crest:1,topknot:false,mouthOpen:1,teeth:6,mouthW:1.12,eyeS:.85,wopt:{s:1.15},atk:'chop',fam:'orc',rig:'orc2',seed:311,h:1.05,hunch:.3,box:2.0,thF:THF,shF:SHF,armB:1.85,legB:1.5,build:1,trunkW:1.42,trunkD:1.36,chest:1.14,neckW:1.4,crown:.9,tuskL:.9,headS:1.42,handS:1.75,footL:1.5,footW:1.75,dress:greenskin,wpn:'waraxe',off:'shield',shOpt:{r:.34},Tk:ORCTK,
 paul:[1],paulS:1.05,paulSp:1,paulL:2,strapS:[1],plateBr:1,loinRed:1,buckle:'plate',fangs:0,pal:Object.assign({},GSPAL)};
DES.orcberserk=Object.assign({},DES.orcgrunt,{seed:321,h:1.09,armB:1.92,off:'waraxe',wopt:{s:1.1,double:1},skullS:.85,paul:[1,-1],paulKind:'skull',paulS:.98,crest:0,strapS:[1,-1],plateBr:0,brSpikes:1,loinRed:0,buckle:'skull',teethB:1,charms:[.4,PI-.4],furBoot:1,furLoin:1,topknot:false,dreads:1,paint:1,fangs:1,mouthOpen:1,
 pal:Object.assign({},GSPAL,{skin:'#74a03a',bracer:'#6a4a32',pad:'#6a4a32',cloth:'#7a5a40',fur:'#c4b490',hair:'#3a3028',red:'#b8402e'})});
DES.orcshaman=Object.assign({},DES.orcgrunt,{atk:'smash',seed:331,h:1.04,build:.6,armB:1.6,legB:1.3,robeFl:.15,off:null,wpn:'staff',wrot:[.1,0,0],wopt:{butt:-.72,s:1.25},paul:[],strapS:[],plateBr:0,wraps:1,barefoot:1,footW:1.3,tattoo:1,tunic:1,robe:1,loinRed:0,buckle:0,pouch:[.5,PI-.5],charms:[2.75,-2.3,-.85],furCol:.24,neckT:1,topknot:false,skullHat:1,pack:'bones',
 pal:Object.assign({},GSPAL,{skin:'#5f9a3c',robe:'#7a2e3c',apron:'#8a6a48',hoodL:'#6a4a34',wrap:'#7a5a3e',fur:'#a4967c'})});
const GOB={atk:'slash',fam:'orc',rig:'gob',h:.74,gob:1,ears:false,topknot:false,hunch:.3,box:2.0,earBig:.95,armB:1.32,legB:1.2,build:.6,trunkW:1.0,trunkD:1.05,chest:1.04,neckW:1.1,headS:1.8,handS:1.85,footL:1.5,footW:1.5,crown:.9,thF:THF,shF:SHF,grin:1,teeth:0,mouthW:1.3,mouthOpen:0,tuskL:.01,noseS:.5,noseL:1.3,dress:greenskin,Tk:[[0,1.08],[.08,1.18],[.18,1.12],[.3,.96],[.5,1.02],[.68,1.1],[.82,1.08],[.93,.82],[1,.44]],
 pal:Object.assign({},GSPAL,{skin:'#a6ae36',earIn:'#b8924a',nose:'#c9a052',eye:'#ffd21e',cloth:'#7a5a40',loin:'#4f7a74',hood:'#7a5a42',wrap:'#7a5c40',strap:'#7a5034',belt:'#6a4630'})};
DES.gobskirm=Object.assign({},GOB,{seed:341,paul:[1],paulSp:0,paulS:1.2,paulL:2,plateBr:1,strapS:[1],cowl:.085,barefoot:1,loinC:1,pouch:[.2,PI-.2,-1.2,-1.95],keys:[1.0,2.2],wpn:'cleaver',off:'shield',shOpt:{r:.33},wopt:{len:.62}});
DES.gobsapper=Object.assign({},GOB,{seed:351,atk:'smash',vest:1,pants:1,goggles:1,pack:'crate',beltBombs:[.25,PI-.25],pouch:[-.5,-2.6],charms:[1.1],wpn:'torch',wrot:[.55,0,0],off:'bomb',wrot2:[PI/2-.15,0,0],
 pal:Object.assign({},GOB.pal,{skin:'#9aa83a',vest:'#7a4e30',pants:'#5e5a4c',boot:'#6e4a32',crate:'#8a6642',lens:'#3fae6a',cloth:'#7a4a30'})});
DES.gobshaman=Object.assign({},GOB,{seed:361,atk:'smash',h:.78,wraps:1,barefoot:1,tattoo:1,tunic:1,robe:1,buckle:0,pouch:[.5,PI-.5],charms:[2.75,-2.3,-.85],furCol:.17,neckT:1,skullHat:1,pack:'basket',wpn:'staff',wrot:[.1,0,0],wopt:{butt:-.5,top:'shroom',s:1.3,glow:col('#7df59a')},grin:0,teeth:0,tuskL:.5,mouthOpen:0,
 pal:Object.assign({},GOB.pal,{skin:'#a6a830',robe:'#6e4a7e',apron:'#b08a4a',hoodL:'#7a5a3c',fur:'#a4967c',basket:'#9a7448'})});
/* ---- the walking dead (the user's sheets of 17 Dec): bare bones, armour hung on them ---- */
RIG.skel=MIR({root:[0,0,0],hips:[0,.75,0],spine:[0,.87,0],chest:[0,1.0,0],neck:[0,1.2,0],head:[0,1.29,.008],armR:[.225,1.15,-.01],foreR:[.275,.9,-.025],handR:[.3,.68,0],legR:[.09,.73,0],shinR:[.1,.4,.012],footR:[.105,.07,-.008],cape:[0,1.14,-.12],jaw:[0,1.27,.03]});
function boneArm2(o,D,s){const R=D.R,S_=s>0?'R':'L',A=R['arm'+S_],E=R['fore'+S_],W=R['hand'+S_],bn=D.bone,ab=D.armB||1,ka=K('arm'+S_),kf=K('fore'+S_),sh=add(A,[s*-.01,.015,0]);
 lump(o,xf(sh),.036*ab,.034*ab,.036*ab,10,bn,EYE,K('chest','arm'+S_,.6),{lit:1});tube(o,[sh,lerp(sh,E,.5),E],[.026*ab,.018*ab,.025*ab],bn,EYE,ka,{n:5,ccf:j=>shade(bn,1-.05*j)});
 lump(o,xf(E),.03*ab,.026*ab,.03*ab,8,bn,EYE,K('arm'+S_,'fore'+S_,.5),{lit:1});
 const fd=nrm(sub(W,E)),sd=nrm(cross(fd,[0,0,1]));for(const q of[-1,1]){const o0=mul(sd,q*.013*ab);tube(o,[add(E,o0),add(lerp(E,W,.5),mul(o0,.8)),add(W,mul(o0,1.1))],[.014*ab,.0105*ab,.013*ab],q>0?bn:shade(bn,.9),EYE,kf,{n:4})}
 lump(o,xf(W),.022*ab,.016*ab,.026*ab,7,bn,EYE,K('fore'+S_,'hand'+S_,.4),{lit:1});
 if(D.vamb){const vc=D.vamb,IM=D.ironMt||LEATH,P_=t=>lerp(E,W,t);loft(o,[[.14,.05,.6],[.2,.056,.88],[.48,.05,1],[.74,.044,.9],[.8,.047,.6]].map(([t,r,sh_])=>({c:P_(t),rx:r*ab*.74,rz:r*ab*.7,k:kf,cc:shade(vc,sh_),mt:IM})),{n:7,j:.06});
  for(const t of[.3,.64])loft(o,[{c:P_(t-.025),rx:.044*ab,rz:.041*ab,k:kf,cc:D.vambS,mt:LEATH},{c:P_(t+.025),rx:.043*ab,rz:.04*ab,k:kf,cc:D.vambS,mt:LEATH}],{n:6,j:.05});
  if(D.studs)for(const t of[.3,.64])for(const a of[0,1.2,-1.2]){const p=P_(t),d=[s*Math.cos(a),0,Math.sin(a)];cone(o,add(p,mul(d,.04*ab)),d,.035,.012,shade(vc,1.3),MET(.55),kf,4)}}}
/* a dead man's hand closed round a haft: the wrist knob, the small bones of the palm, four fingers of three bones each round the haft, the thumb over it */
function boneFist(o,W,s,cc,mt,k,D){const sc=D.handS||1,P=(x,y,z)=>add(W,[s*x*sc,y*sc,z*sc]),dk=shade(cc,.84),cy=-.064,R_=.021,C=(a,z)=>P(Math.cos(a)*R_,cy+Math.sin(a)*R_,z),r=.0055*sc,J=(p,f)=>lump(o,xf(p),r*1.45*(f||1),r*1.45*(f||1),r*1.45*(f||1),7,cc,EYE,k,{lit:1,j:.03});
 lump(o,xf(P(0,-.004,0)),.016*sc,.012*sc,.02*sc,8,cc,EYE,k,{lit:1,j:.03});lump(o,xf(P(.006,-.02,0)),.014*sc,.01*sc,.026*sc,8,dk,EYE,k,{lit:1,j:.03});
 for(let i=0;i<4;i++){const z=lr(.027,-.027,i/3),kn=C(.55,z*1.05),b0=P(.006,-.026,z*.7);tube(o,[b0,kn],[r*.9,r],shade(cc,.96),EYE,k,{n:4});J(kn,1.1);
  const As=[.55,-.55,-1.6,-2.55].map(a=>i===3?a*.9:a);let p0=kn;for(let j=1;j<4;j++){const p1=C(As[j],z);tube(o,[p0,p1],[r,r*.85],j%2?cc:dk,EYE,k,{n:4,cap1:j===3?r*.6:undefined});if(j<3)J(p1);p0=p1}}
 const t0=P(-.01,-.026,.024),t1=P(-.026,-.044,.034),t2=C(2.4,.036),t3=C(1.55,.034);tube(o,[t0,t1],[r*1.1,r],cc,EYE,k,{n:4});J(t1);tube(o,[t1,t2],[r,r*.9],dk,EYE,k,{n:4});J(t2);tube(o,[t2,t3],[r*.9,r*.6],cc,EYE,k,{n:4,cap1:r*.5})}
/* a skeleton: the spine, the cage of ribs and the breastbone, the hips, collarbones and shoulder blades, the bones of the arms and legs.
   Sets D.trunk (the cage's outline by height) so belts, straps, flaps and mantles can be hung on it as on a living body. */
function boneBody(o,D){const R=D.R,bn=D.bone,S=D.ribS||1,hy=R.hips[1],cy=R.chest[1],ny=R.neck[1],ax=R.armR[0],zc=-.005,kc=K('chest'),kh=K('hips'),lb=D.legB||1;D.skin=bn;D.segs=[];
 const y0=hy+.15,y1=ny-.03,env=y=>{const t=cl((y-y0)/(y1-y0),0,1),f=.6+.4*Math.sin(PI*Math.pow(t,.6)*.9+.14);return[.168*S*f,.118*S*f]},e0=env(y0);
 D.trunk=y=>{if(y<=hy+.08)return[.132*S,.09*S,zc];const b=sm(hy+.08,y0,y),e=env(Math.max(y,y0));return[lr(.132*S,e[0],b)+.006,lr(.09*S,e[1],b)+.006,zc]};
 const kY=y=>y>cy-.05?kc:y>R.spine[1]-.03?K('spine','chest',sm(R.spine[1]-.03,cy-.05,y)):y>hy+.04?K('hips','spine',sm(hy+.04,R.spine[1]-.03,y)):kh,spZ=y=>y>y0?zc-env(y)[1]*.74:lr(zc-.025,zc-e0[1]*.74,sm(hy,y0,y));
 for(let y=hy+.03;y<ny+.005;y+=.05){const z=spZ(y);lump(o,xf([0,y,z]),.03,.021,.03,8,shade(bn,.9),EYE,kY(y),{lit:1,j:.04});cone(o,[0,y,z-.02],[0,-.3,-1],.035,.011,shade(bn,.8),EYE,kY(y),4)}
 for(let y=ny+.03;y<R.head[1]-.005;y+=.036)lump(o,xf([0,y,zc-.012]),.024,.017,.024,7,shade(bn,.9),EYE,K('neck'),{lit:1});
 /* ribs: from the spine round to the breastbone, sloping down to the front; the lowest two stop short */
 const NR=6;for(let i=0;i<NR;i++){const yi=lr(y0+.025,y1-.02,i/(NR-1)),e=env(yi),fl=i<2;for(const s of[-1,1]){const As=fl?[-1.38,-.85,-.2,.45,.95]:[-1.38,-.85,-.2,.5,1.1,1.42],P=As.map(a=>[s*Math.cos(a)*e[0],yi+.03*S-.06*S*(Math.sin(a)*.5+.5),zc+Math.sin(a)*e[1]]);
   tube(o,P,P.map((_,j)=>(.0155-.001*j)*S),bn,EYE,kY(yi),{n:4,ccf:j=>shade(bn,j%2?.94:1.02),cap1:.004})}}
 {const ya=y1-.045*S,yb=lr(y0+.025,y1-.02,2/(NR-1))-.035*S,ez=zc+env(cy+.05)[1]*.99;box(o,xf([0,(ya+yb)/2,ez],0,0,PI),.062*S,ya-yb+.03,.022,shade(bn,1.03),EYE,kc,{tp:.55,j:.04})}
 /* the hips: two wings and the sacrum between them */
 for(const s of[-1,1]){lump(o,xf([s*.078*S,hy+.035,zc-.005],0,0,s*-.4),.08*S,.066*S,.052*S,12,bn,EYE,kh,{lit:1,j:.05,flat:.5});lump(o,xf([s*.045*S,hy-.045,zc+.02]),.04*S,.028,.03,8,shade(bn,.92),EYE,kh,{lit:1})}
 box(o,xf([0,hy+.01,zc-.035]),.075*S,.1,.045,shade(bn,.94),EYE,kh,{tp:1.3,j:.04});
 for(const s of[-1,1]){const S_=s>0?'R':'L',sh=R['arm'+S_];
  tube(o,[[s*.025,y1-.03,zc+env(y1-.04)[1]*.95],[s*ax*.55,sh[1]+.045,zc+.055],[s*(ax-.012),sh[1]+.03,zc+.005]],[.015,.013,.016],bn,EYE,kc,{n:4});
  slab(o,[[0,.02],[.1*S,.03],[.085*S,-.03],[.03*S,-.14*S]],.014,p=>[s*(.05*S+p[0]),sh[1]+p[1],zc-env(cy+.08)[1]-.014+p[2]*s],shade(bn,.96),EYE,kc,{cs:shade(bn,.8)});
  boneArm2(o,D,s);if(s>0&&D.wrot){if(!D.wpos)D.wpos=[0,-.03,.075];vFist(o,R['hand'+S_],s,bn,EYE,K('hand'+S_),D,1)}else(s>0||D.off?boneFist:boneHand)(o,R['hand'+S_],s,bn,EYE,K('hand'+S_),D);
  /* legs */const H=R['leg'+S_],Kn=R['shin'+S_],A=R['foot'+S_],kl=K('leg'+S_),kn=K('shin'+S_),kf=K('foot'+S_);
  lump(o,xf(add(H,[0,.01,0])),.036*lb,.034*lb,.036*lb,9,bn,EYE,K('hips','leg'+S_,.7),{lit:1});tube(o,[add(H,[0,.0,0]),lerp(H,Kn,.5),Kn],[.026*lb,.019*lb,.027*lb],bn,EYE,kl,{n:5,ccf:j=>shade(bn,1-.05*j)});
  lump(o,xf(Kn),.034*lb,.03*lb,.034*lb,9,bn,EYE,K('leg'+S_,'shin'+S_,.5),{lit:1});lump(o,xf(add(Kn,[0,.005,.03*lb])),.02*lb,.022*lb,.012*lb,7,shade(bn,1.04),EYE,kn,{lit:1});
  const A2=add(A,[0,.02,-.005]);tube(o,[Kn,lerp(Kn,A2,.5),A2],[.024*lb,.016*lb,.02*lb],bn,EYE,kn,{n:5});tube(o,[add(Kn,[s*.026*lb,-.03,-.008]),add(A2,[s*.022*lb,.01,-.008])],.009*lb,shade(bn,.88),EYE,kn,{n:4});
  if(D.greave){const gc=D.greave,IM=D.greaveMt||MET(.4),P_=t=>lerp(Kn,A2,t);loft(o,[[.16,.05,.62],[.22,.058,.9],[.5,.052,1],[.86,.046,.9],[.92,.05,.6]].map(([t,r,sh_])=>({c:add(P_(t),[0,0,.012*lb]),rx:r*lb*.84,rz:r*lb*.88,k:kn,cc:shade(gc,sh_),mt:IM})),{n:7,arc:[PI*.5-2.2,PI*.5+2.2],side:[1,0,0],fwd:[0,0,1],j:.06});
   for(const t of[.34,.7])loft(o,[{c:P_(t-.03),rx:.049*lb,rz:.053*lb,k:kn,cc:D.greaveS,mt:LEATH},{c:P_(t+.03),rx:.048*lb,rz:.052*lb,k:kn,cc:D.greaveS,mt:LEATH}],{n:6,j:.05});
   if(D.greaveStud)for(const t of[.34,.7])for(const a of[.5,1.57,2.64]){const p=P_(t);cone(o,[p[0]+Math.cos(a)*.042*lb,p[1],p[2]+.012*lb+Math.sin(a)*.046*lb],[Math.cos(a),0,Math.sin(a)],.03,.011,shade(D.vamb||gc,1.2),MET(.55),kn,4)}}
  /* the foot: the heel, the bones of the instep, four toes */
  lump(o,xf(add(A,[0,-.035,-.03])),.032*lb,.03,.04*lb,8,bn,EYE,kf,{lit:1,flat:.9});box(o,xf(add(A,[0,-.034,.045]),.22,0,0),.075*lb,.032,.12*lb,shade(bn,.96),EYE,kf,{tp:.8,j:.04});
  for(let i=0;i<4;i++){const x=(i-1.5)*.024*lb*s;tube(o,[add(A,[x*.8,-.048,.1*lb]),add(A,[x*1.25,-.056,.15*lb]),add(A,[x*1.4,-.062,.19*lb])],[.013,.0115,.008],i%2?bn:shade(bn,.9),EYE,kf,{n:4,cap1:.004})}}}
/* an open helm: a dome, a flared brim riveted round the brow, flaps over the cheeks and the nape */
function helmOpen(o,D,cc,opt={}){const R=D.R,hs=D.headS||1,k=K('head'),c0=add([0,R.head[1]-.035,R.head[2]],[0,.138*hs,-.016*hs]),rx=.086*hs,rz=.102*hs,mt=MET(.42),rim=opt.rim||shade(cc,.72);
 loft(o,[[-.008,1.1,rim],[.008,1.11,rim],[.012,1.04,cc],[.04,.98,cc],[.07,.86,shade(cc,1.04)],[.095,.64,shade(cc,1.08)],[.11,.34,shade(cc,1.1)],[.117,.04,shade(cc,1.12)]].map(([dy,f,c_])=>({c:add(c0,[0,dy*hs,0]),rx:rx*f,rz:rz*f,k,cc:c_,mt})),{n:10,j:.07});
 loft(o,[[.0,1.06],[-.04,1.08],[-.07,1.06]].map(([dy,f])=>({c:add(c0,[0,dy*hs,-.008*hs]),rx:rx*f,rz:rz*f,k,cc:shade(cc,.88),mt})),{n:6,arc:[PI*1.2,PI*1.8],j:.07,open:1});
 box(o,xf(add(c0,[0,-.03*hs,rz*1.08])),.022*hs,.07*hs,.012*hs,shade(cc,.85),mt,k,{tp:.7});
 for(let i=0;i<8;i++){const a=i/8*TAU+.39;lump(o,xf(add(c0,[Math.cos(a)*rx*1.11,.0,Math.sin(a)*rz*1.11])),.01*hs,.012*hs,.012*hs,6,shade(cc,1.2),MET(.55),k)}}
function boneRags(o,D,cl_,opt={}){const R=D.R,y0=R.hips[1]+.07,hy=R.hips[1],L=opt.len||1,dk=shade(cl_,.7);
 flap(o,D,dk,PI/2,.95,y0,hy-.24*L,{zz:.07,point:.03,fl:.05,n:8,mt:CLOTH});flap(o,D,dk,-PI/2,.95,y0,hy-.26*L,{zz:.07,fl:.05,n:8,mt:CLOTH});
 for(const[da,ln,sh]of[[-.62,-.26,.9],[-.31,-.34,1.06],[0,-.42,1],[.31,-.33,.86],[.62,-.25,1.04]])flap(o,D,shade(cl_,sh),PI/2+da,.17,y0+.004,hy+ln*L,{zz:.04,point:.07,fl:.06+Math.abs(da)*.02,n:3,sway:.8,mt:CLOTH});
 for(const[da,ln,sh]of[[-.5,-.3,.92],[0,-.38,1.02],[.5,-.31,.86]])flap(o,D,shade(cl_,sh*.92),-PI/2+da,.24,y0+.004,hy+ln*L,{zz:.04,point:.07,fl:.065,n:3,sway:.8,mt:CLOTH});
 for(const a_ of[0,PI])flap(o,D,shade(cl_,.8),a_,.45,y0,hy-.2*L,{zz:.06,fl:.05,n:5,mt:CLOTH})}
function dressSkel(o,D,c){const R=D.R,bn=c('bone');D.bone=bn;D.eyeC=c('eye');const ir=c('iron'),lt=c('leather'),rim=shade(ir,.72),kC=K('chest'),kH=K('hips'),hs=D.headS||1,kh=K('head'),hd0=[0,R.head[1]-.035,R.head[2]];
 if(D.bracers){D.vamb=D.bracers==='leather'?lt:ir;D.vambS=shade(lt,.7);D.ironMt=D.bracers==='leather'?LEATH:MET(.4)}if(D.greaves){D.greave=D.greaves==='leather'?lt:ir;D.greaveMt=D.greaves==='leather'?LEATH:MET(.4);D.greaveS=shade(lt,D.greaves==='leather'?.7:.9);D.greaveStud=D.studs}
 boneBody(o,D);
 /* bigger, rounder sockets than the wraiths' (the sheets' skulls stare out of them) */const SK0={};if(D.sock)for(const n of['S1','S2','S3','S4','S5','S6','S7']){const v=SKV[n];SK0[n]=v.slice();v[0]=.036+(v[0]-.036)*D.sock;v[1]=.1+(v[1]-.1)*D.sock}
 try{skullHead(o,D)}finally{for(const n in SK0){SKV[n][0]=SK0[n][0];SKV[n][1]=SK0[n][1]}}const cy=R.chest[1],ax=R.armR[0],y0=R.hips[1]+.07,T_=D.trunk(y0),bz=T_[2]+T_[1]+.034;
 if(D.robe){const rb=c('robe'),ap=c('apron'),g0=R.footR[1]+.06,tp=R.neck[1]-.035,bt=R.hips[1]+.04;
  /* a sleeveless robe, open down the breast over the ribs */
  loft(o,[0,.2,.45,.7,.9,1].map(t=>{const y=lr(bt,tp,t),tr=D.trunk(y),f=t>.95?.8:1;return{c:[0,y,tr[2]],rx:(tr[0]+.014)*f,rz:(tr[1]+.016)*f,k:y>cy-.05?kC:y>R.spine[1]?K('spine','chest',.5):K('hips','spine',.5),cc:shade(rb,.8+.2*t),mt:CLOTH}}),{n:12,arc:[PI/2+.5,PI/2+TAU-.5],j:.08,open:1});
  for(const[a_,hw,y1,sh]of[[PI/2-.42,.26,.1,1.06],[PI/2+.42,.26,.13,.84],[PI/2-.95,.3,.07,.8],[PI/2+.95,.3,.09,1.02],[0,.34,.1,.9],[PI,.34,.08,.78],[-PI/2-.5,.34,.05,.94],[-PI/2+.5,.34,.07,.8],[-PI/2,.3,.04,.86]])flap(o,D,shade(rb,sh),a_,hw,y0-.02,g0+y1,{zz:.08,point:.07,fl:.11,n:4,sway:.7,mt:CLOTH});
  flap(o,D,ap,PI/2,.55,y0,R.hips[1]-.3,{zz:.05,point:.09,fl:.09,n:5,mt:LEATH});flap(o,D,shade(ap,.88),-PI/2,.9,y0,R.hips[1]-.3,{zz:.07,point:.05,fl:.09,n:7,mt:LEATH})}
 else boneRags(o,D,c('cloth'),{len:D.ragL||1});
 belt(o,D,y0,c('belt'),{rx:T_[0]+.024,rz:T_[1]+.024,h:.075});if(D.belt2)belt(o,D,y0-.035,shade(c('belt'),.82),{rx:T_[0]+.034,rz:T_[1]+.034,h:.04});
 if(D.buckle==='skull'){lump(o,xf([0,y0-.01,bz]),.07,.074,.034,14,col('#9a9a94'),MET(.4),kH,{lit:1});for(const s of[-1,1])lump(o,xf([s*.028,y0-.002,bz+.028]),.02,.02,.012,7,col('#17120e'),CLOTH,kH,{j:0});box(o,xf([0,y0-.07,bz]),.056,.036,.034,col('#8a8a84'),MET(.4),kH,{tp:.7})}
 else{slab(o,[[-.05,-.04],[.05,-.04],[.05,.04],[-.05,.04]],.022,p=>add([0,y0,bz],p),col('#9a9a94'),MET(.5),kH,{bv:.3});box(o,xf([0,y0,bz+.008]),.05,.045,.012,shade(c('belt'),.75),LEATH,kH)}
 const beltP=a=>[Math.cos(a)*(T_[0]+.06),y0-.05,T_[2]+Math.sin(a)*(T_[1]+.055)];
 if(D.teethB)for(let i=0;i<7;i++){const a=lr(.7,PI-.7,i/6),x=Math.cos(a)*(T_[0]+.04),z=T_[2]+Math.sin(a)*(T_[1]+.04);if(i!==3)cone(o,[x,y0-.04,z],[0,-1,.1],.09+.03*(i%2),.015,c('tooth'),EYE,kH,5)}
 if(D.pouch)for(const a of D.pouch){const p=beltP(a);lump(o,xf(p),.05,.058,.044,12,c('pouch'),LEATH,kH,{lit:1,j:.06});lump(o,xf(add(p,[0,.055,0])),.022,.016,.02,7,shade(c('pouch'),.8),LEATH,kH)}
 if(D.charms)for(const a of D.charms){const p=beltP(a);boneRod(o,add(p,[0,.02,0]),add(p,[0,-.12,.01]),.012,bn,kH)}
 /* straps, plates */
 for(const s of D.strapS||[]){const a0=[s*ax*.78,cy+.17],b0=[-s*ax*.55,R.hips[1]+.14];strap(o,D,lt,a0,b0,{w:.06,up:.02});if(D.strapBack!==0)strap(o,D,lt,a0,b0,{w:.06,up:.02,back:1});
  const x=lr(a0[0],b0[0],.45),y=lr(a0[1],b0[1],.45),tr=D.trunk(y),z=tr[2]+tr[1]*Math.sqrt(1-Math.pow(x/tr[0],2))+.03;slab(o,[[-.036,-.032],[.036,-.032],[.036,.032],[-.036,.032]],.018,p=>add([x,y,z],rot(0,0,s*.7)([p[0],p[1],p[2]])),col('#9a9a94'),MET(.5),kC,{bv:.3})}
 if(D.chestPlate){const s=D.chestPlate,tr=D.trunk(cy+.08);slab(o,[[-.035,.09],[.115,.1],[.125,.0],[.07,-.075],[-.03,-.05]],.028,p=>add([s*.02,cy+.07,tr[2]+tr[1]+.012],rot(0,s*.5,0)([s*p[0],p[1],p[2]])),ir,MET(.4),kC,{bv:.12,cs:rim,j:.08})}
 for(const s of D.paul||[]){const pl=D.paulKind==='plate',P=capPauldron(o,D,s,ir,{sz:D.paulS||1,trim:pl?c('gold'):rim,spikes:D.paulSp||0,spikeC:pl?c('gold'):c('horn'),spikeMt:pl?MET(.6):EYE,spikeL:D.paulHorn?.2:.12,rivets:!pl,lames:D.paulL===undefined?1:D.paulL,mt:MET(.4)})}
 /* on the head */
 if(D.helm)helmOpen(o,D,ir,{rim});
 if(D.horns)for(const s of[-1,1])tube(o,[add(hd0,[s*.07*hs,.16*hs,.01*hs]),add(hd0,[s*.115*hs,.2*hs,.012*hs]),add(hd0,[s*.125*hs,.265*hs,.02*hs])],[.024*hs,.017*hs,.003],c('horn'),EYE,kh,{n:5});
 if(D.hood)cowl2(o,D,c('hood'),{lin:col('#16121c')})
 if(D.cowl)shMantle(o,D,c('mantle'),{mt:LEATH,drop:D.cowl,zig:.05});
 if(D.neckT){const yn=R.neck[1]-(D.cowl||.1)-.02,tr=D.trunk(yn);for(let i=0;i<5;i++){const a=lr(.9,PI-.9,i/4),x=Math.cos(a)*(tr[0]+.02),z=tr[2]+Math.sin(a)*(tr[1]*1.36+.055);cone(o,[x,yn+.02-.03*Math.sin(a),z],[0,-1,.2],.05+.05*Math.sin(a),.013,c('tooth'),EYE,kC,4)}}
 if(D.extra)D.extra(o,D,c);
 if(D.pack==='bones'){D.surfZ=(x,y,sd)=>{const tr=D.trunk(y);return tr[2]+sd*tr[1]};packBones(o,D,c);delete D.surfZ}}
const SKPAL={bone:'#d9c896',eye:'#1a1410',iron:'#9c9ea0',leather:'#7a5236',belt:'#6e4a30',cloth:'#6e675e',tooth:'#e6dcc0',horn:'#cdbb8c',pouch:'#7a5638',shieldW:'#6e4a2c',strap:'#7a5236'};
DES.skelwar={sock:1.2,atk:'slash',fam:'wraith',rig:'skel',seed:411,h:1.24,headS:1.28,handS:1.6,armB:1.6,legB:1.7,ribS:1.14,dress:dressSkel,wpn:'sword',off:'shield',shOpt:{r:.27},wopt:{blade:col('#8e8a84'),len:.72},helm:1,paul:[1],paulS:.78,chestPlate:1,strapS:[1],bracers:'iron',greaves:'iron',belt2:1,pal:Object.assign({},SKPAL)};
DES.skelbrute=Object.assign({},DES.skelwar,{atk:'chop',seed:421,h:1.42,ribS:1.34,armB:1.85,legB:1.95,headS:1.28,handS:1.8,wpn:'waraxe',off:'waraxe',wopt:{s:1,double:1},helm:0,horns:1,paul:[1,-1],paulS:.82,paulSp:3,paulHorn:1,paulL:2,chestPlate:0,strapS:[1,-1],bracers:'leather',greaves:'leather',studs:1,buckle:'skull',teethB:1,ragL:1.1,
 pal:Object.assign({},SKPAL,{iron:'#8a7466',cloth:'#7a5a40',leather:'#7a5238'})});
DES.skelnecro=Object.assign({},DES.skelwar,{atk:'smash',seed:431,h:1.32,wpn:'staff',off:null,wrot:[.1,0,0],wopt:{butt:-.62,s:1.05},helm:0,paul:[],chestPlate:0,strapS:[],bracers:0,greaves:0,robe:1,hood:1,cowl:.15,neckT:1,pouch:[.45,PI-.45,-.6,-2.5],charms:[1.15,2.0,-1.2,-1.95],pack:'bones',
 pal:Object.assign({},SKPAL,{eye:'#4dff6a',robe:'#5e4a78',apron:'#8a6240',hood:'#66507e',mantle:'#8a6240',belt:'#7a5236'})});
/* ---- three lords (the user's sheets of 17 Dec) ---- */
/* a thin skin seen from both sides */
const skin2=(o,a,b,c,cc,mt,k,n)=>{const ph=o.hint,m=lerp(lerp(a,b,.5),c,.33);o.hint=sub(m,mul(n,.2));o.tri(a,b,c,cc,mt,k,k,k);o.hint=add(m,mul(n,.2));o.tri(a,b,c,shade(cc,.8),mt,k,k,k);o.hint=ph};
/* a great jagged cleaver, runes of fire down the blade */
W2.hellblade=(o,opt={})=>{const k=[0],bl=opt.blade||col('#4e4244'),gl=opt.glow||col('#ff7a20'),S=opt.s||1;
 tube(o,[[0,-.16,0],[0,0,0],[0,.1,0]],[.024,.022,.024],col('#3a2a26'),LEATH,k,{n:6,cap0:.006});lump(o,xf([0,-.18,0]),.035,.03,.035,8,col('#5a5052'),MET(.4),k);box(o,xf([0,.1,.01]),.05,.05,.2,col('#5a5052'),MET(.45),k,{j:.05});
 {const Y=[.12,.3,.5,.7,.86,.98,1.07],Rt=[.06,.1,.14,.155,.13,.085,.02],Lf=[-.035,-.07,-.08,-.07,-.035,-.005,.015];for(let q=0;q<Y.length-1;q++)slab(o,[[Lf[q],Y[q]],[Rt[q],Y[q]],[Rt[q+1],Y[q+1]],[Lf[q+1],Y[q+1]]].map(p=>[p[0]*S,p[1]*S]),.026,p=>[p[2],p[1],p[0]],bl,EYE,k,{cs:shade(bl,1.25),j:.07});
  for(const y of[.3,.5,.7])cone(o,[0,(y+.02)*S,-.07*S],[0,.5,-1],.07*S,.03*S,shade(bl,1.1),EYE,k,4)}
 for(const sd of[-1,1]){let y=.22*S,i=0;while(y<.9*S){const a=(i%2?.7:-.7);box(o,xf([sd*.016,y,.035*S+.012*S*(i%3)],a*sd,0,0),.004,.09*S,.022*S,gl,GLOW,k,{j:.1});y+=.075*S;i++}}
 {const Y=[.14,.3,.5,.7,.86,.98,1.06],Rt=[.06,.1,.14,.155,.13,.085,.025];for(let q=0;q<Y.length-1;q++)slab(o,[[Rt[q]-.012,Y[q]],[Rt[q]+.008,Y[q]],[Rt[q+1]+.008,Y[q+1]],[Rt[q+1]-.012,Y[q+1]]].map(p=>[p[0]*S,p[1]*S]),.03,p=>[p[2],p[1],p[0]],gl,GLOW,k,{j:.1})}};
/* --- the lich: over the skeleton's dress --- */
function lichParts(o,D,c){const R=D.R,hs=D.headS||1,kh=K('head'),kC=K('chest'),kH=K('hips'),gl=c('glow'),gd=c('gold'),dk=c('rags'),cy=R.chest[1],hy=R.hips[1],hd0=[0,R.head[1]-.035,R.head[2]],tr=D.trunk(cy+.05);
 /* the light in the cage of the ribs, a gem on the breastbone */
 lump(o,xf([0,cy+.04,tr[2]]),tr[0]*.62,.11,tr[1]*.6,12,gl,GLOW,kC,{j:.1});
 {const z=tr[2]+tr[1]+.02;slab(o,[[0,.055],[.035,0],[0,-.055],[-.035,0]],.02,p=>add([0,cy+.07,z],p),gl,GLOW,kC,{j:.08});slab(o,[[0,.075],[.05,0],[0,-.075],[-.05,0]],.012,p=>add([0,cy+.07,z-.006],p),gd,MET(.6),kC)}
 /* the crown: a band round the hood, tall spikes, a cold flame between them */
 {const c0=add(hd0,[0,.19*hs,-.012*hs]),rx=.1*hs,rz=.112*hs;loft(o,[{c:c0,rx:rx*1.02,rz:rz*1.02,k:kh,cc:shade(gd,.8),mt:MET(.6)},{c:add(c0,[0,.045*hs,0]),rx:rx*1.06,rz:rz*1.06,k:kh,cc:gd,mt:MET(.6)}],{n:10,j:.06});
  for(let i=0;i<8;i++){const a=i/8*TAU+PI/2,p=add(c0,[Math.cos(a)*rx*1.04,.04*hs,Math.sin(a)*rz*1.04]),L=(i%2?.1:.17)*hs*(Math.sin(a)>.5?1.2:1);cone(o,p,[Math.cos(a)*.25,1,Math.sin(a)*.25],L,.022*hs,shade(gd,1.1),MET(.6),kh,4)}
  for(let i=0;i<5;i++){const a=i/5*TAU+.3,p=add(c0,[Math.cos(a)*rx*.5,.03*hs,Math.sin(a)*rz*.5]);cone(o,p,[Math.cos(a)*.2,1,Math.sin(a)*.2],(.2+.08*(i%2))*hs,.04*hs,i%2?gl:mixc(gl,[1,1,1],.3),GLOW,kh,4)}}
 /* long black tatters over the robe, to the ground */
 {const y0=hy+.05,g0=R.footR[1]-.04;for(const[a_,hw,sh]of[[.35,.3,1],[PI-.35,.3,.9],[-.5,.36,.8],[PI+.5,.36,1.05],[-PI/2,.4,.9],[1.05,.2,.8],[PI-1.05,.2,1.1]])flap(o,D,shade(dk,sh),a_,hw,y0,g0+.05*o.r(),{zz:.16,point:.14,fl:.24,n:5,sway:.7,mt:CLOTH});
  for(const s of[-1,1]){const A_=R[s>0?'armR':'armL'];for(let i=0;i<3;i++){const x=s*(A_[0]+.02-.05*i),z=-.05-.05*i;skin2(o,[x-.06,A_[1]+.02,z],[x+.06,A_[1]+.02,z],[x+s*.03,A_[1]-.5-.12*i,z-.05],shade(dk,.9+.1*i),CLOTH,K('chest',s>0?'armR':'armL',.3),[0,0,1])}}}
 /* a chain from the belt, a lantern of the same cold fire hung at the hip */
 {const y0=hy+.07,T_=D.trunk(y0),P=[];for(let i=0;i<=8;i++){const t=i/8,a=lr(.5,2.2,t);P.push([Math.cos(a)*(T_[0]+.05),y0-.03-.13*Math.sin(PI*t),T_[2]+Math.sin(a)*(T_[1]+.06)])}tube(o,P,.011,col('#4a4a50'),MET(.4),kH,{n:4,ccf:i=>shade(col('#4a4a50'),i%2?1.25:.8)});
  const L=[-(T_[0]+.07),y0-.03,T_[2]+.06];tube(o,[L,add(L,[-.01,-.1,0])],.008,col('#4a4a50'),MET(.4),kH,{n:4});const lc=add(L,[-.01,-.18,0]);
  box(o,xf(lc),.06,.1,.06,gl,GLOW,kH,{j:.1});for(const[x,z]of[[-1,-1],[1,-1],[1,1],[-1,1]])box(o,xf(add(lc,[x*.036,0,z*.036])),.014,.12,.014,c('iron'),MET(.4),kH);box(o,xf(add(lc,[0,.066,0])),.1,.02,.1,c('iron'),MET(.4),kH,{tp:.6});box(o,xf(add(lc,[0,-.064,0])),.095,.018,.095,c('iron'),MET(.4),kH);cone(o,add(lc,[0,.075,0]),[0,1,0],.05,.03,c('iron'),MET(.4),kH,4)}
 /* the belt's gem */{const y0=hy+.07,T_=D.trunk(y0),z=T_[2]+T_[1]+.055;slab(o,[[0,.045],[.03,0],[0,-.045],[-.03,0]],.02,p=>add([0,y0-.005,z],p),gl,GLOW,kH,{j:.08})}}
DES.lich=Object.assign({},DES.skelnecro,{seed:511,h:1.75,ribS:1.15,armB:1.4,legB:1.5,headS:1.15,handS:1.5,wpn:'scythe',wrot:[.1,PI/2,0],wopt:{},cowl:0,neckT:0,pack:null,paul:[1,-1],paulS:.95,paulKind:'plate',paulSp:3,paulL:2,bracers:'iron',pouch:[],charms:[2.6,-2.3],extra:lichParts,buckle:0,
 pal:Object.assign({},SKPAL,{bone:'#cfc49a',eye:'#5ef0d0',glow:'#4fe8c8',gold:'#a8905a',robe:'#54406e',apron:'#5e4a7c',hood:'#58447a',rags:'#34323c',iron:'#5a5864',leather:'#4a3a34',belt:'#5a4032',horn:'#a8a08a'})});
/* --- the stone colossus --- */
function dressColossus(o,D,c){const R=D.R,st=c('stone'),s2=c('stone2'),gl=c('glow'),ms=c('moss'),kC=K('chest'),kH=K('hips'),kh=K('head'),hs=D.headS||1;D.skin=st;D.torsoCov=[];D.armCov=[];D.foreCov=[];D.thighCov=[];D.shinCov=[];D.handC=shade(st,.9);D.handMt=SKIN;D.clawC=shade(st,.62);D.box=3.6;D.j=.1;
 D.handF=(o_,W,s,cc,mt,k,D_)=>bigFist(o_,W,s,cc,mt,k,D_);D.footF=(o_,A,s,D_,k)=>bareFoot(o_,A,s,D_,k);manBody(o,D);muscles(o,D,st,{s:1.4});
 const rock=(at,rx,ry,rz,k,cc,rz_)=>lump(o,xf(at,0,0,rz_||0),rx,ry,rz,12,cc||s2,SKIN,k,{lit:1,jag:.1,pe:.42,j:.1}),cy=R.chest[1],hy=R.hips[1],ab=D.armB||1,lb=D.legB||1;
 /* slabs of stone over the limbs: the upper arms, great blocks on the forearms, the thighs, the knees, the shins */
 for(const s of[-1,1]){const S_=s>0?'R':'L',A=R['arm'+S_],E=R['fore'+S_],W=R['hand'+S_],H=R['leg'+S_],Kn=R['shin'+S_],F=R['foot'+S_];
  rock(add(lerp(A,E,.55),[s*.05*ab,0,0]),.05*ab,.1,.07*ab,K('arm'+S_),shade(s2,.95));
  rock(add(lerp(E,W,.42),[s*.03*ab,0,0]),.075*ab,.13,.08*ab,K('fore'+S_),s2);rock(add(lerp(E,W,.78),[s*.02*ab,0,.01]),.06*ab,.05,.066*ab,K('fore'+S_),shade(s2,.8));
  for(const dz of[-.03,.03])cone(o,add(lerp(E,W,.4),[s*.1*ab,0,dz*ab]),[s,.15,dz*4],.07,.03,shade(s2,1.1),SKIN,K('fore'+S_),4);
  rock(add(lerp(H,Kn,.45),[s*.02,0,.07*lb]),.085*lb,.12,.05*lb,K('leg'+S_),shade(s2,.96));rock(add(Kn,[0,.0,.06*lb]),.07*lb,.07,.05*lb,K('leg'+S_,'shin'+S_,.5),shade(s2,1.08));
  rock(add(lerp(Kn,F,.55),[0,0,.02]),.085*lb,.14,.09*lb,K('shin'+S_),s2);rock(add(lerp(Kn,F,.9),[0,0,.01]),.09*lb,.045,.095*lb,K('shin'+S_),shade(s2,.8));
  /* the shoulders: stacked slabs, spikes of stone, moss on top */
  const kp=K('chest','arm'+S_,.6),pt=add(A,[s*.07,.2,0]);rock(add(A,[s*.09,.11,0]),.21,.1,.2,kp,s2);rock(add(A,[s*.19,-.02,0]),.1,.12,.18,kp,shade(s2,.86));rock(add(A,[s*.02,.19,-.02]),.13,.06,.14,kp,shade(s2,1.1));
  for(const[dx,dz,L]of[[.1,-.04,.22],[.03,.09,.15]])cone(o,add(pt,[s*dx,-.02,dz]),[s*.5,1,dz*2],L,.07,shade(s2,1.12),SKIN,kp,4);
  lump(o,xf(add(pt,[s*-.03,.05,-.03])),.1,.02,.09,9,ms,CLOTH,kp,{lit:1,jag:.1,pe:.5,j:.12})}
 /* plates of the belly, the back */
 for(const[x,y,w]of[[-.08,-.05,.07],[.08,-.05,.07],[-.075,-.19,.065],[.075,-.19,.065]])rock([x,cy+y,D.surfZ(x,cy+y,1)+.012],w,.06,.03,y<-.1?K('spine'):K('spine','chest',.5),shade(st,1.08));
 for(const[x,y,w,h]of[[-.13,.1,.11,.12],[.13,.1,.11,.12],[0,-.1,.12,.1]])rock([x,cy+y,D.surfZ(x,cy+y,-1)-.01],w,h,.035,kC,shade(s2,.92));
 /* the fire in it: cracks over the chest, a heart of light, a square mark on each breast */
 cracks(o,D,gl,D.cracks||36,7);
 {const z=D.surfZ(0,cy+.05,1)+.018;slab(o,Array.from({length:6},(_,i)=>[Math.cos(i/6*TAU+PI/6)*.085,Math.sin(i/6*TAU+PI/6)*.095]),.04,p=>add([0,cy+.03,z],p),gl,GLOW,kC,{j:.1});
  for(const s of[-1,1]){const x=s*.15,y=cy+.14,zz=D.surfZ(x,y,1)+.016;for(const[dx,dy,w,h]of[[0,.055,.13,.026],[0,-.055,.13,.026],[-.052,0,.026,.084],[.052,0,.026,.084],[.0,.0,.04,.04]])box(o,xf([x+dx*s,y+dy,zz],0,s*.3,0),w,h,.012,gl,GLOW,kC,{j:.1})}}
 /* the head: a block of stone carved into a face: a heavy brow drawn down in a V, deep sockets with fire in them, a broad nose, cheekbones,
    a grim mouth, a long beard of stacked stone; a mark of fire on the brow, a crown of standing stones */
 {const hc=add(R.head,[0,.1*hs,.0]),B=(at,sx,sy,sz,cc,opt)=>box(o,xf(add(hc,mul(at,hs)),(opt&&opt.rx)||0,(opt&&opt.ry)||0,(opt&&opt.rz)||0),sx*hs,sy*hs,sz*hs,cc,SKIN,kh,Object.assign({j:.09},opt||{}));
  B([0,.03,-.01],.28,.24,.28,st,{tp:.86});B([0,-.11,.02],.25,.1,.25,shade(st,.94),{tp:1.08});
  for(const s of[-1,1]){B([s*.068,.072,.145],.13,.05,.07,shade(s2,.86),{rz:s*-.32});B([s*.07,.012,.15],.085,.06,.02,col('#2a2420'));
   slab(o,[[-.034,-.012],[.034,.012],[.03,-.016]].map(p=>[p[0]*s*hs,p[1]*hs]),.014,p=>add(add(hc,mul([s*.07,.014,.162],hs)),p),gl,GLOW,kh,{j:.05});
   B([s*.1,-.045,.12],.06,.06,.07,shade(st,1.06),{rz:s*.2});B([s*.15,-.0,.02],.04,.15,.18,shade(s2,.9))}
  B([0,-.01,.172],.075,.12,.08,shade(st,1.06),{tp:.62});B([0,-.07,.172],.11,.035,.04,shade(st,.98));B([0,-.112,.165],.15,.016,.02,col('#2a2622'));
  /* the beard */for(const[y,w,d,z]of[[-.15,.22,.06,.14],[-.205,.18,.06,.15],[-.255,.13,.055,.155],[-.3,.08,.05,.15]])B([0,y,z],w,d,.08,shade(s2,.92+.04*(y*10%2)),{tp:.9});
  for(const s of[-1,1])B([s*.09,-.17,.12],.06,.1,.08,shade(s2,.86),{rz:s*.15});
  slab(o,[[0,.035],[.026,0],[0,-.035],[-.026,0]].map(p=>[p[0]*hs,p[1]*hs]),.016,p=>add(add(hc,mul([0,.125,.14],hs)),p),gl,GLOW,kh,{j:.05});
  for(const[x,z,L,w]of[[0,.08,.19,.08],[-.09,.05,.14,.07],[.09,.05,.14,.07],[-.12,-.06,.11,.065],[.12,-.06,.11,.065],[0,-.1,.12,.065]])B([x,.13+L/2,z],w,L+.04,w,shade(s2,1.05+(x?0:.06)),{tp:.35,rz:-x*1.3})}
 /* the belt: leather, a plate of stone with a mark of fire; rags */
 const yb=hy+.05,T_=D.trunk(yb);belt(o,D,yb,c('strap'),{rx:T_[0]+.03,rz:T_[1]+.03,h:.1});{const z=T_[2]+T_[1]+.05;slab(o,[[-.1,.09],[.1,.09],[.12,-.02],[0,-.13],[-.12,-.02]],.05,p=>add([0,yb-.01,z],p),s2,SKIN,kH,{bv:.2,j:.08});slab(o,[[0,.05],[.045,.005],[0,-.06],[-.045,.005]],.02,p=>add([0,yb-.01,z+.03],p),gl,GLOW,kH,{j:.1})}
 {const cl_=c('cloth'),dk=shade(cl_,.66);flap(o,D,dk,PI/2,.85,yb-.02,hy-.36,{zz:.08,point:.04,fl:.07,n:8});flap(o,D,dk,-PI/2,.9,yb-.02,hy-.36,{zz:.08,fl:.07,n:8});
  for(const[da,ln,sh]of[[-.5,-.36,.92],[-.17,-.5,1.04],[.17,-.46,.96],[.5,-.34,1.02]])flap(o,D,shade(cl_,sh),PI/2+da,.19,yb-.016,hy+ln,{zz:.05,point:.08,fl:.07+Math.abs(da)*.02,n:3,sway:.8});
  for(const[da,ln,sh]of[[-.45,-.38,.88],[0,-.46,.94],[.45,-.37,.86]])flap(o,D,shade(cl_,sh),-PI/2+da,.25,yb-.016,hy+ln,{zz:.05,point:.08,fl:.07,n:3,sway:.8});
  for(const a_ of[0,PI])flap(o,D,shade(cl_,.78),a_,.45,yb-.02,hy-.26,{zz:.06,fl:.06,n:5});for(const s of[-1,1])rock([s*(T_[0]+.06),yb-.12,T_[2]+.02],.035,.1,.09,K('hips',s>0?'legR':'legL',.4),shade(s2,.9))}
 /* the ruin it carries: broken arches standing on its back, moss on them */
 {const bz=D.surfZ(0,cy+.15,-1)-.1,rc=c('ruin'),arch=(x,y,w,h,ry,brk)=>{const P=p=>add([x,y,bz],rot(-.12,ry,0)(p));for(const s of[-1,1])if(!(brk&&s>0)){box(o,p=>P(add([s*w/2,h/2,0],p)),.07,h,.07,rc,SKIN,kC,{j:.1});box(o,p=>P(add([s*w/2,h+.02,0],p)),.1,.04,.1,shade(rc,1.1),SKIN,kC,{j:.08})}else box(o,p=>P(add([s*w/2,h*.3,0],p)),.07,h*.6,.07,rc,SKIN,kC,{j:.1,tp:.7});
   if(!brk){const n=5;for(let i=0;i<n;i++){const a=PI*(i+.5)/n;box(o,p=>P(add([Math.cos(a)*w/2*.92,h+.04+Math.sin(a)*w*.4,0],rot(0,0,a-PI/2)(p))),w*.34,.06,.075,shade(rc,i%2?1.06:.94),SKIN,kC,{j:.08})}}
   lump(o,p=>P(add([-w/2,h+.05,0],p)),.07,.025,.06,7,ms,CLOTH,kC,{lit:1,jag:.3,j:.12})};
  arch(-.24,cy+.2,.2,.34,.25);arch(-.02,cy+.26,.17,.28,-.1);arch(.24,cy+.2,.18,.3,-.3,1)}}
DES.colossus={atk:'smash',fam:'troll',rig:'troll',seed:521,h:2.0,hunch:.25,armB:1.95,legB:1.6,build:1,trunkW:1.5,trunkD:1.36,chest:1.15,neckW:2.2,headS:1.15,handS:1.9,footL:1.4,footW:1.6,paulS:1.6,dress:dressColossus,wpn:'hammer',wopt:{},cracks:36,
 Tk:[[0,1.02],[.12,1.02],[.24,.94],[.36,.94],[.5,1.04],[.66,1.18],[.8,1.2],[.92,.92],[1,.5]],pal:{stone:'#74787c',stone2:'#8b9096',glow:'#ff8a1e',moss:'#6f8a3a',strap:'#6e4a30',cloth:'#7a5a3c',ruin:'#858a8e'}};
/* --- the pit lord: the greenskins' dress, and what a demon has besides --- */
function demonParts(o,D,c){const R=D.R,hs=D.headS||1,kh=K('head'),kC=K('chest'),kH=K('hips'),sk=D.skin,hn=c('horn'),cy=R.chest[1],hy=R.hips[1],hd0=[0,R.head[1]-.045,R.head[2]-.02],A=faceAt(D);
 /* ram's horns: out from the temples, curled back, down and forward again */
 for(const s of[-1,1]){const P=[],Rr=[],N=10;for(let i=0;i<=N;i++){const th=-.4+5.2*i/N,rho=.095*hs*(1-.55*i/N);P.push(add(hd0,[s*(.1*hs+.016*hs*th),.15*hs+rho*Math.cos(th),-.035*hs-rho*Math.sin(th)*1.05]));Rr.push(lr(.05,.008,Math.pow(i/N,.9))*hs)}
  tube(o,P,Rr,hn,EYE,kh,{n:6,ccf:i=>shade(hn,i%2?1.08:.86),j:.05})}
 for(const[x,L]of[[-.035,.05],[0,.075],[.035,.05]])cone(o,A(x,-.03,.004),[x*3,-1,.5],L*hs,.014*hs,shade(sk,.7),SKIN,kh,4);
 for(const s of[-1,1])cone(o,A(s*.06,.135,.004),[s*.4,1,.5],.05*hs,.016*hs,hn,EYE,kh,4);
 /* wings: an arm of bone from the back, three long fingers, torn skin between them */
 const bz=D.surfZ(0,cy+.15,-1),mb=c('wing'),wb=shade(sk,.72);
 for(const s of[-1,1]){const P=p=>[s*p[0],cy+p[1],bz+p[2]],rt=P([.13,.2,-.02]),rl=P([.14,-.12,-.02]),el=P([.5,.66,-.3]),wr=P([.9,.92,-.36]),f1=P([1.34,.2,-.42]),f2=P([1.02,-.3,-.36]),f3=P([.6,-.5,-.26]),n=[0,0,1];
  tube(o,[rt,lerp(rt,el,.5),el],[.055,.04,.038],wb,SKIN,kC,{n:5});tube(o,[el,wr],[.038,.03],wb,SKIN,kC,{n:5});cone(o,wr,[s*.2,1,-.2],.2,.035,hn,EYE,kC,4);
  for(const f of[f1,f2,f3])tube(o,[wr,lerp(wr,f,.5),f],[.026,.018,.006],wb,SKIN,kC,{n:4});tube(o,[el,lerp(el,rl,.6)],[.02,.008],wb,SKIN,kC,{n:4});
  const in_=(a,b,t)=>lerp(lerp(a,b,.5),wr,t),m1=in_(f1,f2,.22),m2=in_(f2,f3,.25),m3=lerp(lerp(f3,rl,.5),el,.3);
  for(const[a,b,cc_]of[[f1,m1,1],[m1,f2,.92],[f2,m2,1.04],[m2,f3,.9]])skin2(o,wr,a,b,shade(mb,cc_),CLOTH,kC,n);
  skin2(o,wr,f3,el,shade(mb,.96),CLOTH,kC,n);skin2(o,el,f3,m3,shade(mb,.88),CLOTH,kC,n);skin2(o,el,m3,rl,shade(mb,1.02),CLOTH,kC,n);skin2(o,el,rl,rt,shade(mb,.84),CLOTH,kC,n)}
 /* the tail: thick at the root, down to the ground and away, spines along it */
 {const z0=D.surfZ(0,hy,-1),P=[[0,hy-.02,z0+.04],[0,hy-.2,z0-.2],[0,hy-.48,z0-.42],[0,.2,z0-.7],[0,.1,z0-.98],[0,.12,z0-1.22],[0,.2,z0-1.4]],Rr=[.13,.12,.1,.08,.058,.036,.006],kk=i=>i<2?kH:K('hips','cape',Math.min(.9,.25*i));
  tube(o,P,Rr,sk,SKIN,kk,{n:7,ccf:i=>shade(sk,1-.05*i),j:.06});for(let i=1;i<6;i++)cone(o,add(P[i],[0,Rr[i]*.8,0]),[0,1,-.5],.06+.03*(6-i)/5,.022,hn,EYE,kk(i),4)}
 /* spines down the back */for(let i=0;i<4;i++){const y=cy+.2-.13*i;cone(o,[0,y,D.surfZ(0,y,-1)+.01],[0,.3,-1],.07,.024,hn,EYE,y>cy-.05?kC:K('spine'),4)}}
DES.pitlord=Object.assign({},DES.orcgrunt,{seed:531,h:1.62,armB:1.85,legB:1.5,headS:1.25,off:null,wpn:'hellblade',wopt:{},wrot:null,paul:[1,-1],paulS:1.05,paulSp:3,paulL:2,strapS:[1,-1],plateBr:0,brSpikes:1,loinRed:0,buckle:'skull',teethB:1,barefoot:1,shinPlate:1,footW:1.4,footL:1.4,topknot:false,fangs:1,mouthOpen:1.8,teeth:8,mouthW:1.25,tuskL:.01,earL:1.15,noseS:.8,eyeS:1.6,cracks:44,extra:demonParts,
 pal:Object.assign({},GSPAL,{skin:'#8c2f2a',eye:'#ff9a1e',tooth:'#eadfc0',bracer:'#5a4640',rim:'#8e8a86',steel:'#807a78',strap:'#5e4638',cloth:'#4a3e3a',belt:'#5a4034',horn:'#8f7c58',wing:'#93382c',crack:'#ff7a1e',wrap:'#5a4640'})});
/* ---- spiders (the user's sheets of 17 Dec): their own skeleton, eight legs of three bones ---- */
const SPN=['root','body','abdomen','jaw'],SPP={body:'root',abdomen:'body',jaw:'body'};for(let i=1;i<=4;i++)for(const S_ of['L','R']){SPN.push('leg'+i+S_,'shin'+i+S_,'tip'+i+S_);SPP['leg'+i+S_]='body';SPP['shin'+i+S_]='leg'+i+S_;SPP['tip'+i+S_]='shin'+i+S_}
SKEL.spider=mkSkel(SPN,SPP);
const spiderRig=q=>{const R={root:[0,0,0],body:[0,q.by,0],abdomen:[0,q.by+.04,-q.bl*.8],jaw:[0,q.by-.05,q.bl*.9]},A=q.A||[1.0,.38,-.28,-.9];
 for(let i=0;i<4;i++)for(const s of[-1,1]){const a=A[i],S_=s>0?'R':'L',c=Math.cos(a),sn=Math.sin(a),n=i+1,hz=sn*q.bw*.9+(1.5-i)*q.bl*.3;R['leg'+n+S_]=[s*c*q.bw,q.by,hz];
  R['shin'+n+S_]=[s*c*(q.bw+q.r1),q.ky,hz+sn*q.r1];R['tip'+n+S_]=[s*c*(q.bw+q.r2),q.ay,hz+sn*q.r2];R['end'+n+S_]=[s*c*(q.bw+q.r3),0,hz+sn*q.r3]}return R};
RIG.spider1=spiderRig({by:.42,bl:.3,bw:.2,r1:.27,ky:.8,r2:.44,ay:.42,r3:.5});
RIG.spider2=spiderRig({by:.5,bl:.36,bw:.26,r1:.28,ky:.84,r2:.46,ay:.44,r3:.48,A:[1.05,.42,-.25,-.85]});
RIG.spider3=spiderRig({by:.5,bl:.26,bw:.15,r1:.32,ky:1.0,r2:.56,ay:.52,r3:.7});
/* an egg of rings along z (tilted up by tilt), each ring its own colour: bodies, bellies with bands */
function orb(o,c,r,colf,mt,k,opt={}){const n=opt.n||9,m=opt.m||7,L=[],tl=opt.tilt||0;for(let i=0;i<=m;i++){const a=-PI/2+PI*i/m,cs=Math.max(.03,Math.cos(a)),z=Math.sin(a)*r[2];L.push({c:add(c,[0,z*Math.sin(tl),z*Math.cos(tl)]),rx:r[0]*cs,rz:r[1]*cs,k,cc:colf(i,m),mt})}return loft(o,L,{n,side:[1,0,0],fwd:[0,1,0],j:opt.j===undefined?.08:opt.j})}
/* a glowing death's head laid on a surface at P (ax across, ay up, n out) */
function skullMark(o,P,ax,ay,n,S,gl,dk,k){const pl=off=>p=>add(P,add(add(mul(ax,p[0]*S),mul(ay,p[1]*S)),mul(n,p[2]+off))),G=(pts,c_)=>slab(o,pts,.008,pl(.012),c_||gl,GLOW,k,{j:.06}),Dk=pts=>slab(o,pts,.008,pl(.02),dk,CLOTH,k);
 G(Array.from({length:8},(_,i)=>[Math.cos(i/8*TAU+PI/8)*.105,.035+Math.sin(i/8*TAU+PI/8)*.09]));G([[-.06,-.04],[.06,-.04],[.045,-.105],[-.045,-.105]]);
 for(const s of[-1,1]){G([[s*.085,.07],[s*.06,.115],[s*.2,.2]],mixc(gl,[.6,.4,1],.4));G([[s*.1,.01],[s*.09,.05],[s*.19,.03]],mixc(gl,[.6,.4,1],.4));G([[s*.05,-.105],[s*.028,-.105],[s*.04,-.2]]);Dk(Array.from({length:5},(_,i)=>[s*.045+Math.cos(i/5*TAU+.3)*.03,.04+Math.sin(i/5*TAU+.3)*.03]))}
 G([[-.012,-.105],[.012,-.105],[0,-.26]]);Dk([[0,.005],[.014,-.03],[-.014,-.03]]);for(const x of[-.025,0,.025])Dk([[x-.004,-.05],[x+.004,-.05],[x+.004,-.1],[x-.004,-.1]])}
function spiderBody(o,D,c){const R=D.R,kb=K('body'),ka=K('abdomen'),kj=K('jaw'),bc=c('body'),lc=c('leg'),ac=c('abd'),a2=c('abd2'),sp=c('spike'),lt=D.legT||.05,tr=D.thor||[.2,.15,.34],ar=D.abd||[.36,.33,.42],tl=D.tilt===undefined?.3:D.tilt;
 const tc=add(R.body,[0,.02,.06]),acn=add(R.abdomen,[0,ar[1]*.3+Math.sin(tl)*ar[2]*.8+(D.abdUp||0),-ar[2]*.72*Math.cos(tl)]),ct=Math.cos(tl),st=Math.sin(tl);
 orb(o,tc,tr,(i,m)=>shade(bc,.82+.3*Math.sin(PI*i/m)),SKIN,kb,{n:8,m:6});lump(o,xf(lerp(tc,acn,.42)),tr[0]*.6,tr[1]*.7,.1,8,shade(bc,.7),SKIN,K('body','abdomen',.5),{lit:1});
 orb(o,acn,ar,(i,m)=>D.stripes?(i%2?a2:ac):shade(ac,.8+.3*Math.sin(PI*i/m)),SKIN,ka,{n:D.abdN||10,m:D.stripes?8:7,tilt:tl});
 /* a point on the belly's skin towards d (and the way out there) */
 const abP=d=>{d=nrm(d);const l=[d[0],d[1]*ct+d[2]*st,-d[1]*st+d[2]*ct],t=1/Math.sqrt(Math.pow(l[0]/ar[0],2)+Math.pow(l[1]/ar[1],2)+Math.pow(l[2]/ar[2],2)),q=mul(l,t);return[add(acn,[q[0],q[1]*ct-q[2]*st,q[1]*st+q[2]*ct]),d]};
 const thP=(x,y)=>add(tc,[x,y,tr[2]*Math.sqrt(Math.max(.02,1-Math.pow(x/tr[0],2)-Math.pow(y/tr[1],2)))]);
 /* eyes: two great ones, a cluster of small ones round them */
 const ec=c('eye'),em=D.eyeGlow?GLOW:EYE,es=D.eyeS||1;for(const s of[-1,1]){ball(o,thP(s*.045*es,.035),.036*es,ec,em,kb,12);ball(o,thP(s*.105*es,.06),.024*es,ec,em,kb,8);ball(o,thP(s*.03*es,.095),.02*es,ec,em,kb,8);ball(o,thP(s*.085*es,.105),.017*es,ec,em,kb,8)}
 /* the jaws: two heavy blocks hanging under the eyes, a curved fang on each (venom on its point); the feelers beside them */
 const jc=c('jaw'),fs=D.fangS||1;for(const s of[-1,1]){const b0=add(tc,[s*.055*fs,-.05,tr[2]*.82]),b1=add(b0,[s*.004,-.13*fs,.05]);tube(o,[b0,lerp(b0,b1,.5),b1],[.05*fs,.048*fs,.036*fs],jc,SKIN,kj,{n:6,j:.06});
  const f1=add(b1,[s*-.012,-.07*fs,.012]),f2=add(b1,[s*-.035,-.14*fs,-.02]);tube(o,[b1,f1,f2],[.026*fs,.016*fs,.003],c('fang'),EYE,kj,{n:5});if(D.venom)cone(o,f1,[s*-.25,-1,-.2],.13*fs,.012*fs,c('venom'),GLOW,kj,4);
  const p0=add(tc,[s*.12,-.04,tr[2]*.6]),p1=add(p0,[s*.07,.02,.2]),p2=add(p1,[s*-.02,-.16,.07]);tube(o,[p0,p1],[.032,.026],lc,SKIN,kb,{n:5});tube(o,[p1,p2],[.024,.006],shade(lc,.85),SKIN,kb,{n:5});lump(o,xf(p1),.03,.03,.03,7,shade(lc,1.1),SKIN,kb,{lit:1})}
 /* legs: up from the body to a high knee, down to the ankle, the last joint to a point on the ground */
 for(let i=1;i<=4;i++)for(const s of[-1,1]){const S_=s>0?'R':'L',H=R['leg'+i+S_],Kn=R['shin'+i+S_],A=R['tip'+i+S_],E=R['end'+i+S_],kl=K('leg'+i+S_),ks=K('shin'+i+S_),kt=K('tip'+i+S_),out=nrm([H[0],0,H[2]-(1.5-(i-1))*.09]),tp=c('tip');
  tube(o,[H,lerp(H,Kn,.5),Kn],[lt*1.05,lt*1.15,lt*.9],lc,SKIN,kl,{n:5,ccf:j=>shade(lc,1-.08*j),j:.06});lump(o,xf(Kn),lt*1.2,lt*1.1,lt*1.2,8,shade(lc,1.15),SKIN,K('leg'+i+S_,'shin'+i+S_,.5),{lit:1,jag:.1});
  tube(o,[Kn,lerp(Kn,A,.5),A],[lt*.9,lt*.95,lt*.7],shade(lc,.9),SKIN,ks,{n:5,j:.06});lump(o,xf(A),lt*.9,lt*.85,lt*.9,7,shade(lc,1.1),SKIN,K('shin'+i+S_,'tip'+i+S_,.5),{lit:1,jag:.1});
  tube(o,[A,lerp(A,E,.55),E],[lt*.68,lt*.5,.006],tp,D.tipMt===undefined?SKIN:D.tipMt,kt,{n:5,ccf:j=>shade(tp,1+.12*j),j:.06});
  if(D.legSp){const up=[0,1,0];for(const[a,b,k,ts]of[[H,Kn,kl,[.5,.85]],[Kn,A,ks,[.25,.6]],[A,E,kt,[.3]]])for(const t of ts.slice(0,D.legSp>1?2:1)){const p=lerp(a,b,t),d=nrm(add(mul(out,.9),mul(up,.5)));cone(o,add(p,mul(d,lt*.7)),d,lt*(D.legSp>1?2.2:1.5),lt*.42,sp,EYE,k,4)}}}
 /* on the belly */
 const spikeAt=(d,L,r,cc_)=>{const[p,n]=abP(d);cone(o,sub(p,mul(n,.02)),n,L,r,cc_||sp,EYE,ka,4)};
 for(const d of[[0,-.5,-1],[.25,-.7,-1],[-.25,-.7,-1]])spikeAt(d,.1,.03,shade(ac,.6));
 if(D.backSp)for(let i=0;i<D.backSp;i++){const a=lr(.5,2.6,i/(D.backSp-1));for(const x of i%2?[0]:[-.5,.5])spikeAt([x,Math.sin(a),Math.cos(a)],D.spL||.09,.022)}
 if(D.plates){const pc=c('plate');for(let i=0;i<4;i++){const z0=lr(.72,-.5,i/3),z1=z0-.3,L=[];for(const[z,f]of[[z0,1.03],[lr(z0,z1,.5),1.08],[z1,1.1]]){const cs=Math.sqrt(Math.max(.02,1-z*z));L.push({c:add(acn,[0,z*ar[2]*st,z*ar[2]*ct]),rx:ar[0]*cs*f,rz:ar[1]*cs*f,k:ka,cc:shade(pc,i%2?1.06:.92),mt:MET(.35)})}
   loft(o,L,{n:8,arc:[PI*.08,PI*.92],side:[1,0,0],fwd:[0,1,0],j:.1});spikeAt([0,1,z0-.12],.14,.04);for(const x of[-.75,.75])spikeAt([x,.75,z0-.15],.12,.035)}
  for(let i=0;i<3;i++){const z=.28-.2*i;for(const s of[-1,1]){const p=thP(s*.09,.1);cone(o,add(tc,[s*.1,tr[1]*.8,z]),[s*.4,1,-.2],.09,.028,sp,EYE,kb,4)}}}
 if(D.eggs){const egc=c('egg');for(const[x,y,z,r]of[[0,1,-.55,.085],[.3,.95,-.5,.075],[-.3,.95,-.5,.08],[.15,.85,-.85,.07],[-.17,.85,-.85,.075],[0,.7,-1.05,.065],[.42,.75,-.75,.06],[-.42,.75,-.72,.062],[.1,1,-.3,.06],[-.14,1,-.28,.055]]){const[p,n]=abP([x,y,z]);ball(o,add(p,mul(n,r*.3)),r,shade(egc,.9+.2*o.r()),SKIN,ka,12)}}
 if(D.mark){const gl=c('mark'),dk=shade(ac,.5);for(const[d,up]of[[[0,.3,.95],[0,1,0]],[[0,.3,-.95],[0,1,0]]]){const[p,n]=abP(d),ax=nrm(cross(up,n)),ay=nrm(cross(n,ax));skullMark(o,p,ax,ay,n,D.mark,gl,dk,ka)}}}
DES.skitterer={fam:'spider',rig:'spider1',skel:'spider',seed:611,h:.8,dress:spiderBody,legT:.062,thor:[.25,.19,.38],stripes:1,legSp:1,backSp:7,venom:1,abd:[.4,.37,.46],tilt:.3,fangS:1.25,eyeS:1.2,pal:{body:'#6a5a3a',leg:'#4e4a34',tip:'#3e3a2c',abd:'#3c3a30',abd2:'#6f9a34',spike:'#2e2a22',eye:'#15151a',jaw:'#7a4a3a',fang:'#3a3028',venom:'#8dfa3a'}};
DES.broodmother={fam:'spider',rig:'spider2',skel:'spider',seed:621,h:1.5,dress:spiderBody,legT:.105,legSp:2,plates:1,eggs:1,thor:[.3,.22,.42],abd:[.52,.5,.54],tilt:.35,fangS:1.4,eyeS:1.1,tipMt:13,pal:{body:'#9a4e3c',leg:'#9a4a38',tip:'#7a746c',abd:'#8a4434',abd2:'#8a4434',plate:'#7e7470',spike:'#cdbf9a',eye:'#141216',jaw:'#6e3a2e',fang:'#b8ae96',egg:'#d8cda8'}};
DES.cryptwidow={fam:'spider',rig:'spider3',skel:'spider',seed:631,h:1.05,dress:spiderBody,legT:.042,legSp:1,thor:[.18,.14,.3],abd:[.33,.38,.44],tilt:1.0,abdUp:.16,abdN:11,mark:1.5,eyeGlow:1,eyeS:.85,fangS:.8,venom:1,pal:{body:'#2a2832',leg:'#2c2a36',tip:'#8a5ad0',abd:'#24222c',abd2:'#24222c',spike:'#8a5ad0',eye:'#a8c4ff',jaw:'#2e2a38',fang:'#8a5ad0',venom:'#b9a0ff',mark:'#e2d4ff'}};
/* ---- the game's own variants of the approved designs (v11.03): weapons and colours for the foes they stand in for ---- */
DES.gobcapt=Object.assign({},DES.gobskirm,{seed:371,h:.84,paul:[1,-1],paulS:1.25,paulL:2,strapS:[1,-1],cowl:.09,wpn:'waraxe',wopt:{s:.85},keys:[],pouch:[.2,PI-.2],
 pal:Object.assign({},DES.gobskirm.pal,{cloth:'#5a3a2a',loin:'#8a2e24',red:'#8a2e24',hood:'#5a3e2c'})});
DES.gobzerk=Object.assign({},DES.gobskirm,{seed:381,paul:[],strapS:[1,-1],cowl:0,paint:1,teethB:1,furLoin:1,wpn:'cleaver',off:'cleaver',wopt:{len:.6},keys:[],pouch:[],
 pal:Object.assign({},DES.gobskirm.pal,{skin:'#9aa232',red:'#b8402e',fur:'#8a7a5c',cloth:'#6a4a32'})});
DES.gobfrost=Object.assign({},DES.gobskirm,{seed:391,atk:'thrust',wpn:'spear',off:null,wopt:{},cowl:.1,keys:[],
 pal:Object.assign({},DES.gobskirm.pal,{skin:'#9ab4b0',earIn:'#b89c9c',nose:'#c4a0a0',hood:'#d8d6cc',cloth:'#6a5a4a',loin:'#3a5a74',wrap:'#8a8070'})});
DES.gobmire=Object.assign({},DES.gobskirm,{seed:401,off:null,keys:[],
 pal:Object.assign({},DES.gobskirm.pal,{skin:'#7e8a38',earIn:'#8a7a40',nose:'#9a8a48',hood:'#4a3e2a',cloth:'#4a4a2a',loin:'#3e4a2a',wrap:'#5a4a34'})});
DES.gobmirewitch=Object.assign({},DES.gobshaman,{seed:411,pal:Object.assign({},DES.gobshaman.pal,{skin:'#7e8a38',robe:'#3e5a3a',apron:'#6a5a3a',basket:'#6a5a38'})});
DES.orcspear=Object.assign({},DES.orcgrunt,{seed:421,atk:'thrust',wpn:'spear',wopt:{},paul:[],strapS:[1],crest:1});
DES.orcpriest=Object.assign({},DES.orcshaman,{seed:431,pal:Object.assign({},DES.orcshaman.pal,{skin:'#7a8a5a',robe:'#3e3e46',apron:'#7a6a5a'})});
DES.orcfrostshaman=Object.assign({},DES.orcshaman,{seed:441,pal:Object.assign({},DES.orcshaman.pal,{skin:'#93b2c8',robe:'#3a5a7a',apron:'#8a7a6a',fur:'#e2e0da',hoodL:'#5a6a7a'}),wopt:{butt:-.72,s:1.25,glow:col('#8ae0ff')}});
/* ---- spiders on the move: the legs in two sets of four stepping in turn, each lifting as it swings forward; the front pair raised and the
   fangs open to bite; the legs curled under in death ---- */
function spiderAnim(g,dt,e,run,now){const u=g.userData,B=u.bones;if(!B)return;dt=Math.min(dt,.05);const k=1-Math.exp(-dt*16),to=(b,ax,v)=>{b.rotation[ax]+=(v-b.rotation[ax])*k},st=e.st,t=now*.001+u.seed;
 u.qp=(u.qp||0)+dt*(3+7*run)*(run>.02?1:0);const ph=u.qp,amp=Math.min(1,run*1.2),dead=st==='dead';
 let rw=0;if(st==='wind'){rw=cl(1-e.t/(e.wT||.6),0,1)}else if(st==='strike'){rw=1-cl(1-e.t/.24,0,1)}u.rw=(u.rw||0)+(rw-(u.rw||0))*(1-Math.exp(-dt*12));const r=u.rw;
 for(let i=1;i<=4;i++)for(const s of[-1,1]){const S_=s>0?'R':'L',set=(i+(s>0?1:0))%2,p=ph+set*PI,sw=Math.sin(p)*.32*amp,lift=Math.max(0,Math.cos(p))*.35*amp;
  let ly=sw*s,lz=s*lift,sz=0,tz=0;if(i===1&&r>0){lz+=s*.75*r;ly+=s*-.2*r;sz=s*-.3*r}if(dead){lz=s*.55;sz=s*-1.1;tz=s*-.9;ly=0}
  to(B['leg'+i+S_],'y',ly);to(B['leg'+i+S_],'z',lz);to(B['shin'+i+S_],'z',sz);to(B['tip'+i+S_],'z',tz)}
 to(B.body,'x',dead?0:-.25*r+Math.sin(ph*2)*.03*amp);to(B.abdomen,'x',dead?.2:Math.sin(t*1.6)*.05+.12*r);B.root.position.y=dead?-.12:Math.abs(Math.sin(ph))*.02*amp;
 to(B.jaw,'x',st==='wind'||st==='strike'?.5:0)}
/* ---------------- parts3 (v11.04, 17 Dec 2026: cairn-wights, trolls, bears, boars, worms, bog-slugs, the men's worn pieces) ---------------- */
/* ---- parts3a (17 Dec 2026, samples round 1): men of the hills and the roads, and the hosts of the south and east ---- */
/* a wide-brimmed hat: a soft crown, a broad brim turned up at the sides, a band and a feather */
function brimHat(o,D,cc,opt={}){const[H,W]=headOf(D),k=K('head'),n=18,ph=o.hint,band=opt.band||shade(cc,.6),y0=.15;
 const R0=headRing(H,y0,.018,0,n,.012).map(W),R1=headRing(H,.2,.02,0,n,.01).map(W),top=W([0,.275,-.02]),mid=headRing(H,.215,.024,0,n,.01).map(p=>W(add(p,[0,.035,0])));
 o.hint=W([0,.18,-.01]);
 for(let j=0;j<n;j++){o.quad(R0[j],R1[j],R1[j+1],R0[j+1],band,CLOTH,k,k,k,k,.02);o.quad(R1[j],mid[j],mid[j+1],R1[j+1],shade(cc,j%2?1:.95),CLOTH,k,k,k,k,.04);o.tri(mid[j],top,mid[j+1],shade(cc,1.05),CLOTH,k,k,k)}
 /* the dent along the crown */o.quad(mid[Math.round(n*.25)],top,mid[Math.round(n*.75)],W([0,.262,.03]),shade(cc,.85),CLOTH,k,k,k,k);
 /* the brim: an ellipse round the crown, curled up at the sides, dipping front and back */
 const B_=[],B2=[];for(let j=0;j<=n;j++){const a=j/n*TAU,c=Math.cos(a),s=Math.sin(a),r=.2*(opt.brim||1),up=Math.pow(Math.abs(c),2)*.05-Math.pow(Math.max(0,s),2)*.012;B_.push(W([c*r,y0+.005+up,.01+s*r*.95]));B2.push(W([c*r*1.03,y0+.017+up*1.15,.01+s*r*.98]))}
 const C0=headRing(H,y0,.017,0,n,.012).map(W);
 for(let j=0;j<n;j++){const jj=(j+Math.round(n*.75))%n,jn=(jj+1)%n;}
 const cen=W([0,y0,0]);for(let j=0;j<n;j++){const a=j/n*TAU,a2=(j+1)/n*TAU;const p0=W([Math.cos(a)*.11,y0+.004,Math.sin(a)*.1+.01]),p1=W([Math.cos(a2)*.11,y0+.004,Math.sin(a2)*.1+.01]);
  o.hint=add(cen,[0,-.05,0]);o.quad(p0,B_[j],B_[j+1],p1,shade(cc,.82),CLOTH,k,k,k,k,.02);o.hint=add(cen,[0,.1,0]);o.quad(p1,B2[j+1],B2[j],p0,shade(cc,1.02),CLOTH,k,k,k,k,.02);o.quad(B_[j],B2[j],B2[j+1],B_[j+1],shade(cc,.7),CLOTH,k,k,k,k)}
 if(opt.feather){const fc=opt.featherC||col('#e8e2d2'),b0=W([-.1,.19,-.03]);o.hint=null;loft(o,[{c:b0,rx:.006,rz:.004,k,cc:fc,mt:CLOTH},{c:add(b0,[-.03,.08,-.05]),rx:.028,rz:.006,k,cc:fc,mt:CLOTH},{c:add(b0,[-.05,.16,-.1]),rx:.018,rz:.004,k,cc:shade(fc,.92),mt:CLOTH},{c:add(b0,[-.055,.2,-.15]),rx:.002,rz:.002,k,cc:shade(fc,.85),mt:CLOTH}],{n:4,side:[0,0,1],fwd:[1,0,0]})}
 o.hint=ph}
/* a patch over the left eye on a strap round the head */
function eyePatch(o,D,cc){const[H,W]=headOf(D),k=K('head'),ph=o.hint,n=16;const P_=[];for(let j=0;j<=n;j++){const a=lr(.2,PI+.2+TAU*.0,j/n)*2-.4;}
 const R_=headRing(H,.12,.006,0,n,.004).map((p,j)=>W(add(p,[0,(p[0]>0?-.004:.012)*(p[2]>0?1:-.2),0])));o.hint=W([0,.12,-.01]);for(let j=0;j<n;j++)o.quad(R_[j],add(R_[j],[0,.008,0]),add(R_[j+1],[0,.008,0]),R_[j+1],cc,LEATH,k,k,k,k);
 const e=W(H.at(-.031,.1,.011));lump(o,xf(e,0,-.3,0),.022*(D.headS||1),.018*(D.headS||1),.006,8,cc,LEATH,k,{flat:.6});o.hint=ph}
/* a wolf's head worn as a hood: the hood itself, the muzzle and brow over the forehead, ears up, fangs down over the brow */
function wolfHood(o,D,fur,opt={}){const[H,W]=headOf(D),k=K('head'),ph=o.hint,dk=shade(fur,.7),te=col('#ece6d6');hood(o,D,fur,{peak:.03});
 const s0=W([0,.25,.06]),s1=W([0,.235,.16]),s2=W([0,.215,.25]);loft(o,[{c:W([0,.25,-.04]),rx:.09,rz:.05,k,cc:fur,mt:FUR},{c:s0,rx:.092,rz:.06,k,cc:fur,mt:FUR},{c:s1,rx:.062,rz:.048,k,cc:shade(fur,1.04),mt:FUR},{c:s2,rx:.034,rz:.03,k,cc:shade(fur,.95),mt:FUR}],{n:8,side:[1,0,0],fwd:[0,1,0],cap1:.01});
 lump(o,xf(add(s2,[0,.005,.025])),.02,.016,.014,8,col('#1e1a18'),EYE,k,{lit:1});
 for(const s of[-1,1]){lump(o,xf(W([s*.055,.265,.11]),0,0,0),.016,.009,.012,6,col('#d8c070'),GLOW,k);
  loft(o,[{c:W([s*.07,.28,.0]),rx:.035,rz:.018,k,cc:fur,mt:FUR},{c:W([s*.09,.37,-.01]),rx:.003,rz:.003,k,cc:dk,mt:FUR}],{n:4,side:[1,0,0],fwd:[0,0,1]});
  loft(o,[{c:W([s*.03,.2,.24]),rx:.008,rz:.008,k,cc:te,mt:EYE},{c:W([s*.032,.15,.245]),rx:.001,rz:.001,k,cc:te,mt:EYE}],{n:4});
  loft(o,[{c:W([s*.075,.17,.1]),rx:.007,rz:.007,k,cc:te,mt:EYE},{c:W([s*.08,.13,.1]),rx:.001,rz:.001,k,cc:te,mt:EYE}],{n:4})}
 /* the lower jaw of the pelt hangs at the sides of the face */for(const s of[-1,1])loft(o,[{c:W([s*.08,.14,.07]),rx:.012,rz:.03,k,cc:dk,mt:FUR},{c:W([s*.085,.06,.06]),rx:.01,rz:.022,k,cc:dk,mt:FUR},{c:W([s*.08,-.01,.05]),rx:.003,rz:.008,k,cc:dk,mt:FUR}],{n:5});
 o.hint=ph}
/* a cloth wrapped round the head in bands, its tail knotted at the back; worn with a veil over the face */
function turban(o,D,cc,opt={}){const[H,W]=headOf(D),k=K('head'),n=18,ph=o.hint;o.hint=W([0,.15,-.01]);
 const ys=[.1,.13,.16,.19,.215],Rr=ys.map((y,i)=>headRing(H,Math.min(y,.2),.02+.012*Math.sin(i*1.3)+(y>.2?.0:0),0,n,.012).map(p=>W(add(p,[0,y-Math.min(y,.2),0]))));
 for(let i=0;i<Rr.length-1;i++)for(let j=0;j<n;j++)o.quad(Rr[i][j],Rr[i+1][j],Rr[i+1][j+1],Rr[i][j+1],shade(cc,(i%2?.9:1.02)*(j%2?1:.96)),CLOTH,k,k,k,k,.04);
 const tp=W([0,.255,-.01]);const L_=Rr[Rr.length-1];for(let j=0;j<n;j++)o.tri(L_[j],tp,L_[j+1],shade(cc,1.06),CLOTH,k,k,k);
 /* folds across the bands */for(let i=0;i<3;i++){const a=.6+i*.9,p=W(add(H.P(a,.15+i*.02),[0,0,0]));lump(o,xf(p,0,a,0),.05,.012,.02,6,shade(cc,.86),CLOTH,k)}
 /* the knot and the tail behind */{const b=W([0,.18,-.12]);lump(o,xf(b),.035,.03,.03,8,shade(cc,.9),CLOTH,k);loft(o,[{c:add(b,[0,-.01,-.02]),rx:.04,rz:.012,k:K('head'),cc:shade(cc,.92),mt:CLOTH},{c:add(b,[0,-.14,-.05]),rx:.035,rz:.01,k:K('neck','head',.3),cc:shade(cc,.85),mt:CLOTH},{c:add(b,[0,-.25,-.07]),rx:.025,rz:.008,k:K('neck'),cc:shade(cc,.8),mt:CLOTH}],{n:4,side:[1,0,0],fwd:[0,0,-1]})}
 if(opt.gem){const g=W([0,.17,.12]);lump(o,xf(g,0,0,0),.02,.022,.008,8,opt.gem,MET(.6),k);lump(o,xf(add(g,[0,0,.006])),.009,.01,.005,6,col('#c84030'),EYE,k)}
 o.hint=ph}
/* a cloth cap tied behind (a bandana) */
function bandana(o,D,cc){const[H,W]=headOf(D),k=K('head'),n=18,ph=o.hint;o.hint=W([0,.15,-.01]);
 const ys=[.115,.15,.185,.21],Rr=ys.map((y,i)=>headRing(H,y,.01+.002*i,0,n,.006).map(W));
 for(let i=0;i<Rr.length-1;i++)for(let j=0;j<n;j++)o.quad(Rr[i][j],Rr[i+1][j],Rr[i+1][j+1],Rr[i][j+1],shade(cc,(i===0?.85:1)*(j%2?1:.95)),CLOTH,k,k,k,k,.04);
 const tp=W([0,.238,-.01]),L_=Rr[Rr.length-1];for(let j=0;j<n;j++)o.tri(L_[j],tp,L_[j+1],shade(cc,1.04),CLOTH,k,k,k);
 const b=W([0,.13,-.11]);lump(o,xf(b),.022,.02,.018,6,shade(cc,.85),CLOTH,k);for(const s of[-1,1])loft(o,[{c:b,rx:.018,rz:.006,k,cc:shade(cc,.88),mt:CLOTH},{c:add(b,[s*.04,-.08,-.03]),rx:.012,rz:.005,k:K('neck','head',.4),cc:shade(cc,.82),mt:CLOTH}],{n:4,side:[1,0,0],fwd:[0,0,-1]});o.hint=ph}
/* a helm of gilt bronze: a tall dome on a brow band, a face plate with eye slits over a veil of mail, cheek guards, and three prongs on the
   crown (a spike in the middle, a hooked horn each side) */
function hornHelm(o,D,cc,opt={}){helmNasal(o,D,cc,{band:shade(cc,.7),cheek:1});const[H,W]=headOf(D),k=K('head'),ph=o.hint,mt=MET(.55),dk=shade(cc,.6),ml=opt.mail||col('#6a6a6c');
 /* the face plate */{const ys=[.135,.11,.085,.06,.035],xs=[-.05,-.025,0,.025,.05],G=ys.map(dy=>xs.map(x=>W(H.at(x,dy,.03+(dy>.1?.004:0)))));o.hint=W(H.at(0,.08,-.05));
  for(let i=0;i<ys.length-1;i++)for(let j=0;j<xs.length-1;j++){const slit=i===1&&(j===0||j===3);o.quad(G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1],slit?col('#141210'):shade(cc,j<2?1.04:.9),slit?SKIN:mt,k,k,k,k,.02)}
  /* a ridge down the middle */const rd=ys.map(dy=>W(H.at(0,dy,.042)));for(let i=0;i<rd.length-1;i++)o.quad(G[i][2],rd[i],rd[i+1],G[i+1][2],shade(cc,1.12),mt,k,k,k,k)}
 /* the mail veil below the plate */{const ys=[.04,.0,-.04,-.08],n=12,G=ys.map((dy,i)=>{const r=[];for(let j=0;j<=n;j++){const a=lr(-.2,PI+.2,j/n);r.push(W(add(H.P(a,Math.max(dy,-.02)),add(mul(H.N(a,Math.max(dy,-.02)),.03+.01*i),[0,dy<-.02?dy+.02:0,0]))))}return r});
  o.hint=W([0,.02,-.04]);for(let i=0;i<ys.length-1;i++)for(let j=0;j<n;j++)o.quad(G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1],shade(ml,(i+j)%2?.85:1),MET(.4),k,k,k,k,.04)}
 /* the prongs */o.hint=null;{const b=W([0,.23,.0]);loft(o,[{c:b,rx:.02,rz:.016,k,cc,mt},{c:add(b,[0,.09,.02]),rx:.012,rz:.01,k,cc,mt},{c:add(b,[0,.15,.03]),rx:.002,rz:.002,k,cc:shade(cc,1.1),mt}],{n:5});
  for(const s of[-1,1]){const p0=W([s*.08,.2,.0]);loft(o,[{c:p0,rx:.018,rz:.014,k,cc,mt},{c:add(p0,[s*.06,.05,0]),rx:.014,rz:.011,k,cc,mt},{c:add(p0,[s*.08,.13,.01]),rx:.01,rz:.008,k,cc,mt},{c:add(p0,[s*.05,.17,.02]),rx:.002,rz:.002,k,cc:shade(cc,1.1),mt}],{n:5});
   loft(o,[{c:add(p0,[s*.07,.1,0]),rx:.008,rz:.006,k,cc,mt},{c:add(p0,[s*.12,.13,0]),rx:.002,rz:.002,k,cc,mt}],{n:4})}}
 o.hint=ph}
/* rows of scales over the trunk: each band a little proud of the one below, its lower edge cut in points */
function scaleCovers(cc,t0,t1,nb,mt){const out=[];for(let i=0;i<nb;i++){const a=lr(t0,t1,i/nb),b=lr(t0,t1,(i+1)/nb);out.push({t0:a,t1:b+.012,cc:shade(cc,i%2?.93:1.03),mt,th:.016+.002*(nb-i),zig0:.014})}return out}
/* scale or lamellar plates over the shoulder: three curved lames stepping down the arm */
function lamShoulder(o,D,s,cc,opt={}){const R=D.R,S_=s>0?'R':'L',A=R['arm'+S_],k=K('chest','arm'+S_,.6),sz=opt.sz||1,mt=opt.mt===undefined?MET(.5):opt.mt,ab=D.armB||1;
 for(let i=0;i<(opt.n||3);i++){const y=A[1]+(.05-i*.055)*sz,r=(.105+i*.012)*ab*sz,cx=A[0]+s*(.0+i*.014)*sz,P_=[];const n=7,a0=-PI*.62,a1=PI*.62;const Rw=[[],[]];
  for(let j=0;j<=n;j++){const a=lr(a0,a1,j/n),c=Math.cos(a),sn=Math.sin(a);Rw[0].push([cx-s*r*.35+s*c*r*.75,y+.03*sz,A[2]+sn*r*.95]);Rw[1].push([cx+s*c*r*1.0+s*.012,y-.035*sz,A[2]+sn*r*1.15])}
  rows(o,Rw,shade(cc,1-.06*i),mt,()=>k,{hint:add(A,[s*-.1,.02,0])});
  for(let j=0;j<n;j+=2)lump(o,xf(lerp(Rw[1][j],Rw[0][j],.3)),.008,.008,.008,5,shade(cc,1.25),MET(.7),k)}}
/* a sash wound round the waist, its end hanging */
function sash(o,D,y,cc,opt={}){belt(o,D,y,cc,{h:opt.h||.07});const T_=D.trunk,z=T_(y)[1]*1.08+.01,k=K('hips'),x=opt.x||.09;loft(o,[{c:[x,y,z],rx:.035,rz:.01,k,cc:shade(cc,.92),mt:CLOTH},{c:[x+.02,y-.2,z+.02],rx:.032,rz:.008,k,cc:shade(cc,.86),mt:CLOTH},{c:[x+.03,y-.32,z+.025],rx:.028,rz:.007,k,cc:shade(cc,.8),mt:CLOTH}],{n:4,side:[1,0,0],fwd:[0,0,1]})}
/* a fur pelt over the shoulders and down the back, its edge in tufts */
function peltCape(o,D,fur,opt={}){shMantle(o,D,fur,{mt:FUR,drop:opt.drop||.1,w:opt.w||1.08,zig:.05,n:22});const R=D.R,T_=D.trunk,k=K('chest');
 const y0=R.neck[1]-.02,y1=opt.y1||R.hips[1]+.06,Rw=[];for(let i=0;i<=4;i++){const y=lr(y0,y1,i/4),t=T_(Math.max(y,R.hips[1])),row=[];for(let j=0;j<=8;j++){const a=lr(-PI*.85,-PI*.15,j/8),c=Math.cos(a),s=Math.sin(a);row.push([c*(t[0]*1.12+.03),y-(i===4?(j%2?.05:.0):0),t[2]+s*(t[1]*1.15+.035)])}Rw.push(row)}
 rows(o,Rw,fur,FUR,p=>p[1]>R.chest[1]?K('chest'):K('spine','chest',.5),{ccf:i=>shade(fur,1-.04*i),hint:[0,R.chest[1],.2]})}
/* a spiked club: a rough knotted head with iron studs */
W2.spikeclub=(o,opt={})=>{wClub(o,Object.assign({top:.56},opt));const k=[0],ir=opt.iron||col('#6a6c6e');for(let i=0;i<7;i++){const a=i*2.4,y=.36+(i%3)*.08,r=.06;const b=[Math.cos(a)*r,y,Math.sin(a)*r];loft(o,[{c:b,rx:.012,rz:.012,k,cc:ir,mt:MET(.5)},{c:add(b,[Math.cos(a)*.04,0,Math.sin(a)*.04]),rx:.001,rz:.001,k,cc:shade(ir,1.2),mt:MET(.5)}],{n:4})}
 for(const y of[.3,.5])loft(o,[{c:[0,y,0],rx:.068,rz:.068,k,cc:ir,mt:MET(.45)},{c:[0,y+.025,0],rx:.068,rz:.068,k,cc:ir,mt:MET(.45)}],{n:8})};
/* a cutlass: a broad curved blade, a basket guard */
W2.cutlass=(o,opt={})=>{wScimitar(o,Object.assign({len:.7},opt));const k=[0],g=opt.guard||col('#8a8e92');loft(o,[{c:[0,.02,.0],rx:.006,rz:.006,k,cc:g,mt:MET(.6)},{c:[0,-.05,.05],rx:.006,rz:.006,k,cc:g,mt:MET(.6)},{c:[0,-.12,.02],rx:.006,rz:.006,k,cc:g,mt:MET(.6)}],{n:5})};
/* a hand axe with a bearded head */
W2.handaxe=(o,opt={})=>wAxe(o,Object.assign({top:.62,butt:-.3},opt));
/* the hosts' halberd: an axe blade, a back hook and a spike */
W2.halberd=(o,opt={})=>{const k=[0],wd=opt.wood||col('#4a3626'),hb=opt.head||col('#b8bcbe'),L0=-.75,L1=1.15;loft(o,[{c:[0,L0,0],rx:.018,rz:.018,k,cc:shade(wd,.8),mt:LEATH},{c:[0,L1-.1,0],rx:.016,rz:.016,k,cc:wd,mt:LEATH}],{n:6});
 for(const y of[-.2,.2,.5])loft(o,[{c:[0,y,0],rx:.021,rz:.021,k,cc:col('#6a4a2e'),mt:LEATH},{c:[0,y+.06,0],rx:.021,rz:.021,k,cc:col('#6a4a2e'),mt:LEATH}],{n:6});
 slab(o,[[0,L1-.3],[.2,L1-.38],[.27,L1-.22],[.26,L1-.04],[.2,L1+.04],[0,L1-.1]],.014,xf([0,0,0],0,PI/2,0),hb,MET(.55),k,{bv:.006});
 slab(o,[[0,L1-.28],[-.08,L1-.24],[-.14,L1-.12],[-.06,L1-.16],[0,L1-.14]],.012,xf([0,0,0],0,PI/2,0),shade(hb,.9),MET(.55),k,{bv:.004});
 loft(o,[{c:[0,L1-.1,0],rx:.022,rz:.012,k,cc:hb,mt:MET(.55)},{c:[0,L1+.12,0],rx:.002,rz:.002,k,cc:shade(hb,1.1),mt:MET(.55)}],{n:4})};
/* a round shield faced with bronze: a sun of our own (a ring with rays) */
W2.sunshield=(o,opt={})=>{wShield(o,Object.assign({r:.3},opt));const k=[0],g=opt.gold||col('#c49a48'),z=.032;
 for(let i=0;i<12;i++){const a=i/12*TAU;slab(o,[[-.016,.11],[.016,.11],[0,.2]],.006,xf([0,0,z],0,0,a),g,MET(.6),k)}
 lump(o,xf([0,0,z]),.085,.085,.02,12,g,MET(.6),k,{flat:.6});lump(o,xf([0,0,z+.01]),.05,.05,.02,10,shade(g,.7),MET(.6),k,{flat:.6})};
const MANPAL={skin:'#b8866a',hair:'#4a3020',beard:'#4e3420'};
/* round 2: the trunk round in section (not boxed), the pelvis carried wider than the waist and the thighs drawn in where they meet it (as
   the orcs were fixed); the shoulder a round cap of muscle over the joint, a sloped trapezius from the neck down to it */
const BANDTK=[[0,1.08],[.07,1.12],[.15,1.06],[.25,.97],[.36,.94],[.5,1.02],[.66,1.12],[.8,1.08],[.92,.8],[1,.44]];
const BANDIT=Object.assign({},HERO,{fam:'man',rig:'man',armB:1.2,legB:1.12,build:.7,trunkW:1.08,chest:1.1,headS:1.1,handS:1.2,box:2.0,Tk:BANDTK,thF:THF,shF:SHF});
function covAt(cov,t){for(const c_ of cov||[])if(t>=c_.t0&&t<=c_.t1)return c_;return null}
function manShoulders(o,D){const R=D.R,sk=D.skin,ny=R.neck[1],ax=R.armR[0],ab=D.armB||1,tc=covAt(D.torsoCov,.95)||covAt(D.torsoCov,.9),tcc=tc?tc.cc:sk,tmt=tc?tc.mt:SKIN;
 for(const s of[-1,1]){const S_=s>0?'R':'L',A=R['arm'+S_],ac=covAt(D.armCov,.05),acc=ac?ac.cc:sk,amt=ac?ac.mt:SKIN,tr=D.trunk(ny-.06),z=tr[2]-tr[1]*.25;
  loft(o,[{c:[s*.02,ny+.05,z-.005],rx:.045,rz:.045,k:K('neck','chest',.5),cc:tcc,mt:tmt},{c:[s*ax*.45,ny-.02,z],rx:.06,rz:.058,k:K('chest'),cc:tcc,mt:tmt},{c:[s*ax*.82,ny-.065,z+.01],rx:.05,rz:.06,k:K('chest','arm'+S_,.3),cc:tcc,mt:tmt}],{n:7,cap0:.01,cap1:.01,j:.04});
  lump(o,xf(add(A,[s*.012,.008,-.004])),.07*ab,.068*ab,.074*ab,30,acc,amt,K('chest','arm'+S_,.62),{lit:1,j:.03})}}
function manBody2(o,D){manBody(o,D);manShoulders(o,D)}
/* an upright pole (a halberd, a staff) is held in a fist round it, the pole standing in front of the knuckles */
function upright(D){if(D.wrot){if(!D.wpos)D.wpos=[0,-.03,.075];D.handF=(o_,W,s,cc,mt,k,D_)=>s>0?vFist(o_,W,s,cc,mt,k,D_):(D_.off?fist:openHand)(o_,W,s,cc,mt,k,D_)}}
/* the hill brigand: long hair braided back under a headband, a full beard, a ragged fur pelt over a sacking tunic and a leather jerkin
   bound with crossed straps and a rope, fur at the boot-tops over wrapped legs; a broad axe */
function dressBrigand(o,D,c){const R=D.R;brig(o,D,c);D.beard=1.25;D.hairSide=1;D.hairTop=1;
 const tu=c('tunic'),le=c('leather');D.torsoCov=[{t0:0,t1:.2,cc:tu,mt:CLOTH,th:.008},{t0:.2,t1:.93,cc:le,mt:LEATH,th:.014}];
 D.armCov=[{t0:0,t1:.42,cc:tu,mt:CLOTH,th:.014,zig1:.02}];
 D.foreCov=[{t0:.3,t1:.84,cc:c('bracer'),mt:LEATH,th:.014,fl0:.01},{t0:.84,t1:1,cc:c('wrap'),mt:CLOTH,th:.006}];
 D.thighCov=[{t0:0,t1:1,cc:c('pants'),mt:CLOTH,th:.016}];D.shinCov=[{t0:0,t1:.26,cc:c('fur'),mt:FUR,th:.036,zig0:.02,zig1:.016},{t0:.26,t1:.82,cc:c('wrap'),mt:CLOTH,th:.018},{t0:.82,t1:1,cc:c('boot'),mt:LEATH,th:.02}];
 D.handC=c('skin');D.handMt=SKIN;D.bootC=c('boot');
 manBody2(o,D);manHead(o,D);
 /* the headband and hair down the back in braids */{const[H,W]=headOf(D),k=K('head');const Rb=headRing(H,.17,.012,0,16,.01).map(W);o.hint=W([0,.17,-.01]);for(let j=0;j<16;j++)o.quad(Rb[j],add(Rb[j],[0,.016,0]),add(Rb[j+1],[0,.016,0]),Rb[j+1],c('band'),LEATH,k,k,k,k);o.hint=null;
  for(const x of[-.05,0,.05]){const b0=W([x,.14,-.1]);loft(o,[{c:b0,rx:.02,rz:.016,k,cc:D.hairC,mt:HAIR},{c:add(b0,[x*.4,-.14,-.03]),rx:.016,rz:.013,k:K('neck','head',.4),cc:D.hairC,mt:HAIR},{c:add(b0,[x*.6,-.3,-.02]),rx:.006,rz:.006,k:K('neck'),cc:shade(D.hairC,1.1),mt:HAIR}],{n:5})}
  for(const s of[-1,1]){const b0=W([s*.07,.12,.0]);loft(o,[{c:b0,rx:.012,rz:.012,k,cc:D.hairC,mt:HAIR},{c:add(b0,[s*.01,-.14,.01]),rx:.01,rz:.01,k,cc:D.hairC,mt:HAIR},{c:add(b0,[s*.012,-.2,.0]),rx:.004,rz:.004,k,cc:shade(D.hairC,1.1),mt:HAIR}],{n:5})}}
 peltCape(o,D,c('fur'),{y1:R.hips[1]+.02,w:1.1});
 const st=c('strap');strap(o,D,st,[-.17,R.chest[1]+.2],[.15,R.hips[1]+.06],{w:.05});strap(o,D,st,[.17,R.chest[1]+.2],[-.15,R.hips[1]+.06],{w:.05});lump(o,xf([.1,R.chest[1]+.14,D.trunk(R.chest[1]+.14)[1]+.04]),.022,.022,.008,8,c('buckle'),MET(.6),K('chest'));
 skirt(o,D,tu,{y0:R.hips[1]+.04,y1:R.hips[1]-.24,zz:.05,fl:.07,mt:CLOTH,ccf:i=>shade(tu,1-.05*i)});for(const a_ of[PI/2+.5,PI/2-.5])flap(o,D,le,a_,.38,R.hips[1]+.06,R.hips[1]-.3,{zz:.03,point:.03,fl:.12,mt:LEATH});
 belt(o,D,R.hips[1]+.06,c('belt'),{buckle:c('buckle'),pouch:[[2.3]],h:.05});belt(o,D,R.hips[1]+.0,c('rope'),{h:.03});beltKnife(o,D,-.12,R.hips[1]+.02,st,col('#3a2a1c'))}
DES.hillbrigand=Object.assign({},BANDIT,{atk:'chop',seed:2101,dress:dressBrigand,wpn:'handaxe',wopt:{},
 pal:Object.assign({},MANPAL,{hair:'#3e2a1a',beard:'#3e2a1a',tunic:'#8a7a5c',leather:'#6a4630',bracer:'#5a3c28',wrap:'#7a6a50',pants:'#5a4632',fur:'#8a7a62',boot:'#4e3424',strap:'#4a3020',buckle:'#a8a8a2',belt:'#4a3020',rope:'#a08a5c',band:'#5a3c28'})});
/* the wolf-hooded outlaw: a wolf's head for a hood, a cloth over the mouth, a fur pelt over a studded leather jerkin and a ragged grey-green
   coat to the knee, a quiver on the back; a bow in the left hand, a short sword in the right */
function dressWolfOutlaw(o,D,c){const R=D.R;brig(o,D,c);D.masked=1;
 const co=c('coat'),le=c('leather');D.torsoCov=[{t0:0,t1:.25,cc:co,mt:CLOTH,th:.01},{t0:.25,t1:.93,cc:le,mt:LEATH,th:.016}];
 D.armCov=[{t0:0,t1:.86,cc:co,mt:CLOTH,th:.014}];
 D.foreCov=[{t0:.3,t1:.86,cc:c('bracer'),mt:LEATH,th:.016,fl0:.012},{t0:.86,t1:1,cc:c('glove'),mt:LEATH,th:.008}];
 D.thighCov=[{t0:0,t1:1,cc:c('pants'),mt:CLOTH,th:.016}];D.shinCov=[{t0:0,t1:.24,cc:c('fur'),mt:FUR,th:.034,zig0:.02,zig1:.016},{t0:.24,t1:1,cc:c('boot'),mt:LEATH,th:.02}];
 D.handC=c('glove');D.handMt=LEATH;D.bootC=c('boot');
 manBody2(o,D);manHead(o,D);mask(o,D,c('mask'));wolfHood(o,D,c('wolf'));
 shMantle(o,D,c('fur'),{mt:FUR,drop:.1,w:1.1,zig:.05,n:22});
 const st=c('strap');strap(o,D,st,[-.17,R.chest[1]+.2],[.15,R.hips[1]+.06],{w:.05});strap(o,D,st,[.17,R.chest[1]+.2],[-.15,R.hips[1]+.06],{w:.05});
 for(let i=0;i<8;i++){const y=R.chest[1]+lr(-.12,.12,(i>>1)/3),x=(i%2?1:-1)*.07;lump(o,xf([x,y,D.trunk(y)[1]+.02]),.01,.01,.006,5,c('stud'),MET(.6),K('chest'))}
 skirt(o,D,co,{y0:R.hips[1]+.05,y1:R.hips[1]-.42,zz:.07,fl:.09,mt:CLOTH,ccf:i=>shade(co,1-.05*i)});cloak(o,D,co,{rag:1,hem:.38,w0:.2,w1:.34});
 belt(o,D,R.hips[1]+.06,c('belt'),{buckle:c('buckle'),pouch:[[2.2],[.85]],h:.055});
 quiver(o,K('chest'),[.1,R.chest[1]+.05,-.22],0,-.5,c('quiver'))}
DES.wolfoutlaw=Object.assign({},BANDIT,{atk:'slash',seed:2111,dress:dressWolfOutlaw,wpn:'sword',wopt:{len:.62},off:'bow',wrot2:[0,0,0],wopt2:{len:.66},
 pal:Object.assign({},MANPAL,{wolf:'#7a7268',fur:'#8a8070',mask:'#4a4238',coat:'#56604e',leather:'#6a4a34',bracer:'#5e4430',glove:'#3e2e22',pants:'#4a4034',boot:'#4e3424',strap:'#4a3020',stud:'#9a9a96',belt:'#4a3020',buckle:'#a8a8a2',quiver:'#6a4630'})});
/* the thug: bare muscled arms, a patched leather vest over a rough shirt, a cloth cap tied behind and a cloth over the mouth, wrapped
   hands and wrists, a belt of pouches and a knife; a spiked club */
function dressThug(o,D,c){const R=D.R;brig(o,D,c);D.masked=1;D.beard=.5;
 const ve=c('vest');D.torsoCov=[{t0:0,t1:.93,cc:ve,mt:LEATH,th:.016}];
 D.armCov=[];D.foreCov=[{t0:.55,t1:.92,cc:c('wrap'),mt:CLOTH,th:.012,fl0:.006},{t0:.92,t1:1,cc:c('wrap'),mt:CLOTH,th:.006}];
 D.thighCov=[{t0:0,t1:1,cc:c('pants'),mt:CLOTH,th:.018}];D.shinCov=[{t0:0,t1:.25,cc:c('pants'),mt:CLOTH,th:.02,zig1:.012},{t0:.25,t1:1,cc:c('boot'),mt:LEATH,th:.022,fl0:.016}];
 D.handC=c('skin');D.handMt=SKIN;D.bootC=c('boot');
 manBody2(o,D);muscles(o,D,c('skin'),{s:.8});manHead(o,D);mask(o,D,c('mask'));bandana(o,D,c('cap'));
 /* the vest's open front: the shirt shows down the middle; patches */const y0=R.chest[1]+.2,y1=R.hips[1]+.08;
 {const k=K('chest');const Rw=[[],[]];for(let i=0;i<=5;i++){const y=lr(y0,y1,i/5),z=D.trunk(y)[1]+.018;Rw[0].push([-.035,y,z]);Rw[1].push([.035,y,z])}rows(o,Rw,c('shirt'),CLOTH,p=>p[1]>R.chest[1]-.04?K('chest'):K('spine'),{hint:[0,R.chest[1],-.1]})}
 for(const[x,y]of[[.1,R.chest[1]+.05],[-.12,R.spine[1]+.02]]){const z=D.trunk(y)[1]+.02;box(o,xf([x,y,z],0,0,.2),.06,.06,.006,c('patch'),CLOTH,K('chest'))}
 for(const[x,y]of[[.06,R.chest[1]],[-.04,R.spine[1]]]){const z=-D.trunk(y)[1]-.02;box(o,xf([x,y,z],0,0,-.15),.07,.07,.006,c('patch'),CLOTH,K('chest'))}
 skirt(o,D,c('pants'),{y0:R.hips[1]+.03,y1:R.hips[1]-.12,zz:.03,fl:.04,mt:CLOTH});
 belt(o,D,R.hips[1]+.05,c('belt'),{buckle:c('buckle'),pouch:[[2.3],[1.05],[.6]],h:.055});beltKnife(o,D,-.14,R.hips[1]+.03,c('belt'),col('#3a2a1c'));
 lump(o,xf([.11,R.hips[1]-.05,D.trunk(R.hips[1])[1]+.04]),.014,.014,.004,8,c('coin'),MET(.7),K('hips'))}
DES.thug=Object.assign({},BANDIT,{atk:'smash',seed:2121,dress:dressThug,wpn:'spikeclub',armB:1.32,build:.95,trunkW:1.14,
 pal:Object.assign({},MANPAL,{vest:'#7a4a30',shirt:'#8a7a5c',patch:'#a08a62',wrap:'#b0a080',pants:'#6a5a42',boot:'#5a3c28',mask:'#7a6a52',cap:'#7a5034',belt:'#4a3020',buckle:'#a8a8a2',coin:'#d4b040'})});
/* the archer: a hood and a cloth over the mouth, a short leather cape on the shoulders, a green tunic laced down the front, crossed straps,
   bracers and fingerless gloves, pouches; a bow in the left hand and a quiver on the back */
function dressArcher(o,D,c){const R=D.R;brig(o,D,c);D.masked=1;
 const gr=c('tunic'),le=c('leather');D.torsoCov=[{t0:0,t1:.93,cc:gr,mt:CLOTH,th:.012}];
 D.armCov=[{t0:0,t1:.4,cc:le,mt:LEATH,th:.016,zig1:.014}];
 D.foreCov=[{t0:.3,t1:.86,cc:c('bracer'),mt:LEATH,th:.016,fl0:.012},{t0:.86,t1:1,cc:c('glove'),mt:LEATH,th:.008}];
 D.thighCov=[{t0:0,t1:1,cc:c('pants'),mt:CLOTH,th:.016}];D.shinCov=[{t0:0,t1:.25,cc:c('pants'),mt:CLOTH,th:.016},{t0:.25,t1:.34,cc:shade(c('boot'),.85),mt:LEATH,th:.03,fl0:.02,zig0:.012},{t0:.34,t1:1,cc:c('boot'),mt:LEATH,th:.02}];
 D.handC=c('glove');D.handMt=LEATH;D.bootC=c('boot');
 manBody2(o,D);manHead(o,D);mask(o,D,c('mask'));hood(o,D,c('hood'));mantle(o,D,le,{drop:.1,len:.55,w:1.05});
 /* the lacing */{const k=K('chest');for(let i=0;i<5;i++){const y=R.chest[1]+.14-i*.05,z=D.trunk(y)[1]+.016;box(o,xf([0,y,z],0,0,i%2?.6:-.6),.05,.006,.004,c('lace'),CLOTH,k)}}
 const st=c('strap');strap(o,D,st,[-.17,R.chest[1]+.2],[.15,R.hips[1]+.06],{w:.05});strap(o,D,st,[.17,R.chest[1]+.2],[-.15,R.hips[1]+.06],{w:.05});lump(o,xf([-.08,R.chest[1]+.1,D.trunk(R.chest[1]+.1)[1]+.035]),.02,.02,.008,8,c('buckle'),MET(.6),K('chest'));
 skirt(o,D,gr,{y0:R.hips[1]+.04,y1:R.hips[1]-.24,zz:.05,fl:.07,mt:CLOTH,ccf:i=>shade(gr,1-.05*i)});
 belt(o,D,R.hips[1]+.05,c('belt'),{buckle:c('buckle'),pouch:[[2.3],[.8],[1.3]],h:.055});beltKnife(o,D,.15,R.hips[1]+.03,c('belt'),col('#3a2a1c'));
 quiver(o,K('chest'),[.1,R.chest[1]+.05,-.22],0,-.5,c('quiver'))}
DES.bandarcher=Object.assign({},BANDIT,{atk:'slash',seed:2131,dress:dressArcher,wpn:null,off:'bow',wrot2:[0,0,0],wopt2:{len:.66},
 pal:Object.assign({},MANPAL,{tunic:'#4e5a3e',leather:'#6a4630',hood:'#5a5040',mask:'#4e4436',lace:'#3a2a1c',bracer:'#5e4430',glove:'#3e2e22',pants:'#5a4632',boot:'#5a3c28',strap:'#4a3020',belt:'#4a3020',buckle:'#a8a8a2',quiver:'#6a4630'})});
/* the highwayman captain: a broad hat with a feather, a patch over one eye, a short beard; a long coat with a fur collar over a laced
   shirt, steel shoulder plates, studded steel bracers, a baldric and belts, a purse; a cutlass */
function dressCaptain(o,D,c){const R=D.R;brig(o,D,c);D.beard=.8;
 const coat=c('coat');D.torsoCov=[{t0:0,t1:.93,cc:coat,mt:LEATH,th:.016}];
 D.armCov=[{t0:0,t1:.86,cc:coat,mt:LEATH,th:.016}];
 D.foreCov=[{t0:.4,t1:.86,cc:c('steel'),mt:MET(.5),th:.022,fl0:.016},{t0:.86,t1:1,cc:c('glove'),mt:LEATH,th:.008}];
 D.thighCov=[{t0:0,t1:1,cc:c('pants'),mt:CLOTH,th:.016}];D.shinCov=[{t0:0,t1:.22,cc:c('pants'),mt:CLOTH,th:.016},{t0:.22,t1:.32,cc:shade(c('boot'),.85),mt:LEATH,th:.034,fl0:.024,zig0:.014},{t0:.32,t1:1,cc:c('boot'),mt:LEATH,th:.022}];
 D.handC=c('glove');D.handMt=LEATH;D.bootC=c('boot');
 manBody2(o,D);manHead(o,D);brimHat(o,D,c('hat'),{band:c('band'),feather:1});eyePatch(o,D,col('#1e1a18'));
 /* the shirt open at the neck under the coat's lapels */{const k=K('chest'),y0=R.chest[1]+.22,y1=R.chest[1]-.02;const Rw=[[],[]];for(let i=0;i<=4;i++){const y=lr(y0,y1,i/4),z=D.trunk(y)[1]+.02,w=lr(.07,.02,i/4);Rw[0].push([-w,y,z]);Rw[1].push([w,y,z])}rows(o,Rw,c('shirt'),CLOTH,()=>k,{hint:[0,R.chest[1],-.1]})}
 furCollar(o,D,c('fur'),{w:1.06});for(const s_ of[1,-1])capPauldron(o,D,s_,c('steel'),{sz:1.0,trim:shade(c('steel'),.7),rivets:1,lames:2});
 strap(o,D,c('strap'),[.17,R.chest[1]+.2],[-.15,R.hips[1]+.0],{w:.055});
 for(const a_ of[PI/2+.62,PI/2-.62,-PI/2+.35,-PI/2-.35,-PI/2])flap(o,D,coat,a_,a_<0?.5:.45,R.hips[1]+.06,R.hips[1]-.52,{zz:.04,point:.02,fl:.12,mt:LEATH});
 belt(o,D,R.hips[1]+.06,c('belt'),{buckle:c('buckle'),pouch:[[2.3],[.85]],h:.06});belt(o,D,R.hips[1]+.0,shade(c('belt'),.85),{h:.04});
 lump(o,xf([.15,R.hips[1]-.05,D.trunk(R.hips[1])[1]+.05]),.04,.05,.035,8,c('purse'),CLOTH,K('hips'))}
DES.highwayman=Object.assign({},BANDIT,{atk:'slash',seed:2141,dress:dressCaptain,wpn:'cutlass',wopt:{},
 pal:Object.assign({},MANPAL,{beard:'#5a3c26',hair:'#5a3c26',coat:'#6a5440',shirt:'#9a8a6a',steel:'#9aa0a6',glove:'#3e2e22',pants:'#4a3c30',boot:'#5a3c28',hat:'#6a5440',band:'#4a3424',fur:'#a8987a',strap:'#4a3020',belt:'#4a3020',buckle:'#b0b0aa',purse:'#a08a5c'})});
/* the southern raider: a wrapped head and a veil to the eyes, a long scarf down the back; a coat of bronze scales with gilt shoulder plates,
   a red sash, a leather skirt with a red apron, bronze bracers, wrapped legs and sandals; a spear and a round shield with our own sun */
function dressRaider(o,D,c){const R=D.R;brig(o,D,c);D.masked=1;
 const sc=c('scale');D.torsoCov=scaleCovers(sc,0,.93,6,MET(.5));
 D.armCov=[{t0:0,t1:.45,cc:c('cloth'),mt:CLOTH,th:.014,zig1:.016}];
 D.foreCov=[{t0:.3,t1:.86,cc:c('bronze'),mt:MET(.55),th:.018,fl0:.012},{t0:.86,t1:1,cc:c('wrap'),mt:CLOTH,th:.006}];
 D.thighCov=[{t0:0,t1:1,cc:c('pants'),mt:CLOTH,th:.018}];D.shinCov=[{t0:0,t1:.82,cc:c('wrap'),mt:CLOTH,th:.018},{t0:.82,t1:1,cc:c('sandal'),mt:LEATH,th:.012}];
 D.handC=c('skin');D.handMt=SKIN;D.bootC=c('sandal');
 manBody2(o,D);manHead(o,D);mask(o,D,c('red'));turban(o,D,c('red'),{gem:c('bronze')});
 for(const s_ of[1,-1])capPauldron(o,D,s_,c('bronze'),{sz:1.0,trim:shade(c('bronze'),.7),rivets:1,lames:2});
 /* the scarf over the shoulders and down the back */cloak(o,D,c('red'),{rag:1,hem:.6,w0:.18,w1:.26});
 sash(o,D,R.hips[1]+.07,c('red'),{h:.075});belt(o,D,R.hips[1]+.0,c('belt'),{buckle:c('bronze'),h:.04});
 skirt(o,D,c('leather'),{y0:R.hips[1]+.02,y1:R.hips[1]-.3,zz:.05,fl:.07,mt:LEATH,ccf:i=>shade(c('leather'),1-.05*i)});
 tabard(o,D,c('red'),{w:.085,y0:R.hips[1]+.03,y1:R.hips[1]-.36});beltKnife(o,D,-.13,R.hips[1]+.02,c('belt'),c('bronze'))}
DES.southraider=Object.assign({},BANDIT,{atk:'thrust',seed:2151,dress:dressRaider,wpn:'spear',wopt:{head:col('#c4a050')},off:'shield',shKind:'sunshield',shOpt:{},
 pal:Object.assign({},MANPAL,{skin:'#9a6a48',red:'#b04a30',scale:'#8a6a3a',bronze:'#b8904a',cloth:'#7a3a28',wrap:'#8a7a5c',pants:'#6a5038',sandal:'#5a3c28',leather:'#6a4a30',belt:'#4a3020',shieldW:'#9a7a44'})});
/* the eastern soldier: a tall gilt helm with a face plate, mail and three prongs; a red scarf; a coat of gilt lamellar to the knee over red
   cloth, layered shoulder plates, gilt bracers and greaves; a halberd, a sword on the hip and a shield with our own sun */
function dressEastSoldier(o,D,c){const R=D.R;brig(o,D,c);D.masked=1;upright(D);
 const g=c('gold');D.torsoCov=scaleCovers(g,0,.93,7,MET(.55));
 D.armCov=[{t0:0,t1:.86,cc:c('under'),mt:CLOTH,th:.016}];
 D.foreCov=[{t0:.25,t1:.86,cc:g,mt:MET(.55),th:.024,fl0:.016},{t0:.86,t1:1,cc:c('glove'),mt:LEATH,th:.01}];
 D.thighCov=[{t0:0,t1:1,cc:c('under'),mt:CLOTH,th:.02}];D.shinCov=[{t0:0,t1:.2,cc:c('under'),mt:CLOTH,th:.02},{t0:.2,t1:.85,cc:g,mt:MET(.55),th:.026,fl0:.016},{t0:.85,t1:1,cc:shade(g,.8),mt:MET(.55),th:.024}];
 D.handC=c('glove');D.handMt=LEATH;D.bootC=shade(g,.8);
 manBody2(o,D);manHead(o,D);hornHelm(o,D,g,{mail:c('mail')});scarf(o,D,c('red'),{tx:.0});
 for(const s_ of[1,-1])capPauldron(o,D,s_,g,{sz:1.18,trim:shade(g,.68),rivets:1,lames:3});
 /* lamellar tassets over a red skirt */skirt(o,D,c('red'),{y0:R.hips[1]+.03,y1:R.hips[1]-.42,zz:.06,fl:.06,mt:CLOTH});
 for(const a_ of[PI/2,PI/2+.6,PI/2-.6,-PI/2,-PI/2+.6,-PI/2-.6])flap(o,D,g,a_,.32,R.hips[1]+.06,R.hips[1]-.32,{zz:.02,fl:.08,mt:MET(.55)});
 sash(o,D,R.hips[1]+.08,c('red'),{h:.06,x:-.1});belt(o,D,R.hips[1]+.03,c('belt'),{buckle:g,pouch:[[2.3],[.9]],h:.05});
 for(const s_ of[1,-1])kneeGuard(o,D,s_,g);
 /* the sword in its scabbard on the left hip */{const k=K('hips'),y=R.hips[1];loft(o,[{c:[-.2,y+.02,.02],rx:.022,rz:.012,k,cc:c('belt'),mt:LEATH},{c:[-.25,y-.6,-.12],rx:.02,rz:.01,k,cc:c('belt'),mt:LEATH}],{n:6,cap1:.02});loft(o,[{c:[-.2,y+.02,.02],rx:.012,rz:.012,k,cc:g,mt:MET(.6)},{c:[-.19,y+.14,.06],rx:.012,rz:.012,k,cc:shade(g,.7),mt:LEATH}],{n:5})}}
DES.eastsoldier=Object.assign({},BANDIT,{atk:'chop',seed:2161,dress:dressEastSoldier,wpn:'halberd',wopt:{},wrot:[.1,0,0],off:'shield',shKind:'sunshield',shOpt:{},trunkW:1.16,armB:1.45,
 pal:Object.assign({},MANPAL,{skin:'#b88a5e',gold:'#b08a42',red:'#8a2a22',under:'#3e3430',mail:'#6a6a6c',glove:'#4a3424',belt:'#4a3020',shieldW:'#a8843e'})});
/* ---- parts3b: the cairn-wights (old armour rusting on the bones, rags of the grave-cloth, a cold blue light in the eyes) ---- */
/* shoulder lames that hang down over the arm (three plates, each lower and a little wider), rivets along their edges */
function lames3(o,D,s,ir,rv,opt={}){const R=D.R,S_=s>0?'R':'L',A=R['arm'+S_],ka=K('chest','arm'+S_,.6),z=opt.sz||1,n=8;for(let i=0;i<(opt.n||3);i++){const y=A[1]+(.06-i*.06)*z,cx=A[0]+s*(.005+i*.014)*z,r0=(.058+i*.006)*z,r1=(.088+i*.007)*z,Rw=[[],[]];
  for(let j=0;j<=n;j++){const a=lr(-PI*.66,PI*.66,j/n),c_=Math.cos(a),sn=Math.sin(a);Rw[0].push([cx+s*c_*r0-s*.008*z,y+.035*z,A[2]+sn*r0*1.05]);Rw[1].push([cx+s*c_*r1,y-.045*z,A[2]+sn*r1*1.12])}
  if(i===0){const T_=[];for(let j=0;j<=n;j++){const a=lr(-PI*.66,PI*.66,j/n),c_=Math.cos(a),sn=Math.sin(a);T_.push([cx+s*c_*r0*.35-s*.02*z,y+.06*z,A[2]+sn*r0*.6])}Rw.unshift(T_)}
  rows(o,Rw,shade(ir,1-.07*i),opt.mt||MET(.45),()=>ka,{hint:add(A,[s*-.15,0,0]),ccf:opt.rust?((q,j)=>mixc(shade(ir,1-.07*i),opt.rust,j%2?.3:.1)):undefined});if(rv)for(let j=1;j<n;j+=2)lump(o,xf(lerp(Rw[1][j],Rw[0][j],.25)),.008*z,.008*z,.006*z,5,rv,MET(.6),ka)}}
function wightGear(o,D,c){if(D.lam)for(const s_ of[1,-1])lames3(o,D,s_,c('iron'),c('gold'),{n:D.lam,sz:D.lamS||1,mt:MET(.4),rust:c('rust')});const R=D.R,cy=R.chest[1],hy=R.hips[1],kC=K('chest'),kH=K('hips'),hs=D.headS||1,kh=K('head'),hd0=[0,R.head[1]-.035,R.head[2]],ir=c('iron'),gd=c('gold');
 /* round 2: a breastplate shaped as a plate of its own: it swells over the breast to a keel down the middle, narrows to the waist and stands
   off the ribs; a smaller back plate over the shoulder blades (it does not wrap round like a barrel) */if(D.plate){const kz=y=>y>cy-.04?kC:K('spine','chest',.5),Rw=[];
  for(let i=0;i<=5;i++){const t=i/5,y=lr(cy+.14,cy-.1,t),tr=D.trunk(y),w=lr(.9,.74,t*t),row=[];for(let j=0;j<=10;j++){const a=lr(.48,PI-.48,j/10),sn=Math.sin(a),kl=1+.12*Math.pow(sn,6)*(1-.4*t);row.push([Math.cos(a)*(tr[0]+.02)*w,y,tr[2]+sn*(tr[1]+.025)*kl])}Rw.push(row)}
  rows(o,Rw,ir,MET(.4),p=>kz(p[1]),{ccf:i=>mixc(shade(ir,1-.04*i),c('rust'),i%2?.3:.12),hint:[0,cy,-.1]});
  /* the rim along its lower edge */{const L=Rw[Rw.length-1];tube(o,L.map(p=>add(p,[0,-.004,.006])),.012,shade(ir,.8),MET(.4),kz(cy-.1),{n:4})}
  if(D.plate>1){const Bw=[];for(let i=0;i<=3;i++){const y=lr(cy+.15,cy+.0,i/3),t=D.trunk(y),row=[];for(let j=0;j<=6;j++){const a=lr(-.45,-PI+.45,j/6);row.push([Math.cos(a)*(t[0]+.03),y,t[2]+Math.sin(a)*(t[1]+.03)])}Bw.push(row)}rows(o,Bw,shade(ir,.9),MET(.4),()=>kC,{hint:[0,cy,.1]})}}
 /* a mail shirt's skirt below the belt */if(D.mail){const ml=c('mail'),t0=D.trunk(hy+.06);skirt(o,D,ml,{y0:hy+.06,y1:hy-D.mail,zz:.03,fl:.03,r0x:t0[0]*1.05+.03,r0z:t0[1]*1.05+.03,mt:MET(.35),ccf:i=>shade(ml,i%2?.85:1.02)})}
 /* a gilt torc round the neck */if(D.torc){const y=R.neck[1]-.07,t=D.trunk(y);loft(o,Array.from({length:13},(_,j)=>{const a=lr(.1,PI-.1,j/12)+PI;return{c:[Math.cos(a)*(t[0]*.7+.01),y+.01*Math.abs(Math.cos(a)),t[2]-Math.sin(a)*(t[1]+.03)],rx:.018,rz:.018,k:kC,cc:gd,mt:MET(.6)}}),{n:6});
  for(let i=0;i<3;i++){const a=PI/2+(i-1)*.5;lump(o,xf([Math.cos(a)*(t[0]*.7+.02),y-.01,t[2]+Math.sin(a)*(t[1]+.05)]),.022,.022,.01,8,gd,MET(.6),kC,{flat:.5})}}
 /* a gold chain hung across the breast */if(D.chain){const P=[];for(let i=0;i<=10;i++){const t=i/10,x=lr(-.15,.15,t),y=cy+.15-.13*Math.sin(PI*t),tr=D.trunk(y);P.push([x,y,tr[2]+tr[1]*Math.sqrt(Math.max(0,1-Math.pow(x/(tr[0]+.04),2)))+.05])}tube(o,P,.012,gd,MET(.6),kC,{n:4,ccf:i=>shade(gd,i%2?1.15:.85)})}
 /* a hanging cape, ragged at the hem */if(D.cape)cloak(o,D,c('cape'),{rag:1,hem:D.capeHem||.2,w0:.2,w1:.36});
 /* a crown of iron spikes over a hood */if(D.crown){const c0=add(hd0,[0,.2*hs,-.01*hs]),rx=.1*hs,rz=.11*hs;loft(o,[{c:c0,rx:rx*1.02,rz:rz*1.02,k:kh,cc:shade(gd,.8),mt:MET(.6)},{c:add(c0,[0,.04*hs,0]),rx:rx*1.05,rz:rz*1.05,k:kh,cc:gd,mt:MET(.6)}],{n:10,j:.06});
  for(let i=0;i<7;i++){const a=i/7*TAU+PI/2,p=add(c0,[Math.cos(a)*rx*1.04,.035*hs,Math.sin(a)*rz*1.04]),L=(i===0?.2:i%2?.1:.15)*hs;cone(o,p,[Math.cos(a)*.12,1,Math.sin(a)*.12],L,.02*hs,shade(gd,1.05),MET(.6),kh,4)}
  slab(o,[[0,.028],[.02,0],[0,-.028],[-.02,0]],.012,p=>add(add(c0,[0,.03*hs,rz*1.06+.004]),p),c('glow'),GLOW,kh)}
 /* a necklace of teeth and charms, bone tokens at the belt */if(D.teethN){const y=R.neck[1]-.08,t=D.trunk(y);for(let i=0;i<7;i++){const a=lr(.8,PI-.8,i/6),x=Math.cos(a)*(t[0]+.01),z=t[2]+Math.sin(a)*(t[1]+.05);cone(o,[x,y-.03*Math.sin(a),z],[0,-1,.15],.05+.03*Math.sin(a),.012,c('tooth'),EYE,kC,4)}
  tube(o,Array.from({length:9},(_,i)=>{const a=lr(.6,PI-.6,i/8);return[Math.cos(a)*(t[0]+.02),y-.03*Math.sin(a)+.01,t[2]+Math.sin(a)*(t[1]+.045)]}),.006,c('rope'),CLOTH,kC,{n:4})}
 if(D.rope){const y=hy+.04,t=D.trunk(y);belt(o,D,y,c('rope'),{rx:t[0]+.035,rz:t[1]+.035,h:.04});for(let i=0;i<2;i++)loft(o,[{c:[.06+.03*i,y-.02,t[2]+t[1]+.04],rx:.012,rz:.012,k:kH,cc:c('rope'),mt:CLOTH},{c:[.07+.03*i,y-.26,t[2]+t[1]+.06],rx:.008,rz:.008,k:kH,cc:c('rope'),mt:CLOTH}],{n:4})}}
const WIGHTPAL={bone:'#bfb393',eye:'#8af4ff',iron:'#7a7e7c',rust:'#8a5a34',mail:'#6a6e6c',leather:'#6a4a30',belt:'#5e4028',cloth:'#5a6a66',tooth:'#e6dcc0',horn:'#cdbb8c',pouch:'#6a4c34',gold:'#b8943e',glow:'#8af4ff',cape:'#5a3a3e',hood:'#4a4256',mantle:'#5a5244',rope:'#8a7450',strap:'#5e4028'};
const WIGHT={sock:1.1,fam:'wraith',rig:'skel',h:1.12,headS:1.14,handS:1.35,armB:1.35,legB:1.45,ribS:1.06,dress:dressSkel,extra:wightGear,pal:Object.assign({},WIGHTPAL)};
DES.wightsentinel=Object.assign({},WIGHT,{atk:'slash',seed:2201,wpn:'sword',wopt:{blade:col('#8a6a4a'),len:.8},helm:1,plate:2,mail:.2,torc:1,lam:3,lamS:1,bracers:'iron',greaves:'leather',belt2:1,ragL:1.1});
DES.moundlord=Object.assign({},WIGHT,{atk:'chop',seed:2211,h:1.18,wpn:'sword',wopt:{blade:col('#8a6a4a'),len:1.08,w:.07},hood:1,crown:1,plate:2,mail:.3,torc:1,chain:1,cape:1,capeHem:.12,lam:3,lamS:1.12,bracers:'iron',greaves:'iron',belt2:1,ragL:1.3,
 pal:Object.assign({},WIGHTPAL,{cloth:'#4e3e58',hood:'#48405a',cape:'#6a3440'})});
DES.spellweaver=Object.assign({},WIGHT,{atk:'smash',seed:2221,wpn:'staff',wrot:[.1,0,0],wopt:{butt:-.7,s:1.1,glow:col('#8af4ff'),wood:col('#6a4a2e')},off:'dagger',hood:1,cowl:.16,teethN:1,rope:1,pouch:[.5,PI-.5,-.7],charms:[1.2,-1.4,-2.2],greaves:'leather',bracers:'leather',ragL:1.35,
 pal:Object.assign({},WIGHTPAL,{cloth:'#5e564a',hood:'#5a5246',mantle:'#5e5648'})});
/* ---- parts3c: trolls (the cave troll, the mountain stone troll, the armoured war troll), cut on the approved greenskin frame ---- */
/* stone growths: knobs over the shoulders and arms, a row of nubs down the spine, boulders grown over the back (moss on their tops) */
function trollStone(o,D,c){const R=D.R,sk=D.skin,kC=K('chest'),cy=R.chest[1],st=c('stone'),ms=c('moss');
 if(D.spine)for(let i=0;i<D.spine;i++){const y=lr(R.neck[1]-.04,R.hips[1]+.12,i/(D.spine-1)),t=D.trunk(y),z=t[2]-t[1]-.01,r=lr(.05,.03,i/(D.spine-1));lump(o,xf([0,y,z]),r,r*1.1,r*.8,8,shade(sk,1.06),SKIN,y>cy-.04?kC:y>R.spine[1]?K('spine','chest',.5):K('hips','spine',.5),{lit:1,pe:.6})}
 if(D.knobs2)for(let i=0;i<D.knobs2;i++){const s=i%2?1:-1,S_=s>0?'R':'L',A=R['arm'+S_],E=R['fore'+S_],t=o.r(),p=i<D.knobs2*.5?add(A,[s*(.04+.06*o.r()),.06+.05*o.r(),lr(-.08,.08,o.r())]):lerp(A,E,.3+.5*t),r=lr(.03,.055,o.r());
  lump(o,xf(add(p,[s*.05,.02,lr(-.04,.04,o.r())])),r,r,r,7,shade(sk,1.08),SKIN,i<D.knobs2*.5?K('chest','arm'+S_,.6):K('arm'+S_),{lit:1,pe:.7})}
 if(D.boulders)for(let i=0;i<D.boulders;i++){const a=lr(-PI*.9,-PI*.1,o.r()),y=lr(cy-.1,R.neck[1]+.02,o.r()),t=D.trunk(Math.min(y,R.neck[1]-.02)),x=Math.cos(a)*t[0]*.95,z=t[2]+Math.sin(a)*t[1]*.95,r=lr(.07,.13,o.r())*(D.bSz||1);
  lump(o,xf([x,y,z]),r,r*.9,r,8,mixc(st,ms,.15),EYE,kC,{lit:1,flat:.35,j:.1});lump(o,xf([x,y+r*.6,z-r*.1]),r*.8,r*.35,r*.75,7,ms,FUR,kC,{lit:1,flat:.5})}
 /* moss patches over the shoulders */if(D.mossP)for(let i=0;i<D.mossP;i++){const s=i%2?1:-1,A=R[s>0?'armR':'armL'];lump(o,xf(add(A,[s*-.04,.09,lr(-.06,.06,o.r())])),.08,.03,.07,7,ms,FUR,K('chest','arm'+(s>0?'R':'L'),.6),{lit:1,flat:.6})}
 /* wrist and ankle bands of hide */if(D.hideBands){const bd=c('band');for(const s of[-1,1]){const S_=s>0?'R':'L',F=R['fore'+S_],H_=R['hand'+S_],Sh=R['shin'+S_],Fo=R['foot'+S_],kf=K('fore'+S_),ks=K('shin'+S_);
   const pw=lerp(F,H_,.78),pa=lerp(Sh,Fo,.8);loft(o,[{c:add(pw,[0,.04,0]),rx:.085*(D.armB||1)*.7,rz:.08*(D.armB||1)*.7,k:kf,cc:bd,mt:LEATH},{c:add(pw,[0,-.03,0]),rx:.09*(D.armB||1)*.7,rz:.085*(D.armB||1)*.7,k:kf,cc:shade(bd,.85),mt:LEATH}],{n:8,j:.06});
   loft(o,[{c:add(pa,[0,.04,0]),rx:.08*(D.legB||1)*.72,rz:.08*(D.legB||1)*.72,k:ks,cc:bd,mt:LEATH},{c:add(pa,[0,-.03,0]),rx:.088*(D.legB||1)*.72,rz:.088*(D.legB||1)*.72,k:ks,cc:shade(bd,.85),mt:LEATH}],{n:8,j:.06})}}}
/* the war troll's harness: plates over the breast and the back joined by a chain, a helm with a face plate, spiked bracers and greaves, a
   skirt of riveted strips; all iron, darkened and rusted */
function warTrollArmour(o,D,c){trollStone(o,D,c);const R=D.R,ir=c('iron'),dk=shade(ir,.72),kC=K('chest'),cy=R.chest[1],hy=R.hips[1],hs=D.headS||1,kh=K('head'),rv=c('rivet');
 for(const fr of[1,-1]){const Rw=[];for(let i=0;i<=4;i++){const y=lr(cy+.24,cy-.1,i/4),t=D.trunk(y),row=[];for(let j=0;j<=8;j++){const a=fr>0?lr(.15,PI-.15,j/8):lr(-.15,-PI+.15,j/8);row.push([Math.cos(a)*(t[0]+.035),y,t[2]+Math.sin(a)*(t[1]+.045)])}Rw.push(row)}
  rows(o,Rw,ir,MET(.45),p=>p[1]>cy-.04?kC:K('spine','chest',.5),{ccf:i=>i%2?shade(ir,.92):ir,hint:[0,cy,fr>0?-.2:.2]});
  for(let i=0;i<5;i++){const a=(fr>0?1:-1)*lr(.5,PI-.5,i/4),y=cy+.1,t=D.trunk(y);lump(o,xf([Math.cos(a)*(t[0]+.045),y,t[2]+Math.sin(a)*(t[1]+.055)]),.014,.014,.01,5,rv,MET(.6),kC)}}
 /* the chain across the breast */{const P=[];for(let i=0;i<=10;i++){const t=i/10,a=lr(.35,PI-.35,t),y=cy+.2-.12*Math.sin(PI*t),tr=D.trunk(y);P.push([Math.cos(a)*(tr[0]+.06),y,tr[2]+Math.sin(a)*(tr[1]+.075)])}tube(o,P,.02,c('chain'),MET(.45),kC,{n:5,ccf:i=>shade(c('chain'),i%2?1.2:.8)});
  const m=P[5];loft(o,Array.from({length:9},(_,i)=>{const a=i/8*TAU;return{c:add(m,[Math.cos(a)*.035,Math.sin(a)*.035,.01]),rx:.01,rz:.01,k:kC,cc:c('chain'),mt:MET(.5)}}),{n:4})}
 /* spiked shoulder plates: three lames stepping down the arm, spikes on the top one */for(const s of[1,-1]){const S_=s>0?'R':'L',A=R['arm'+S_],ka=K('chest','arm'+S_,.6);for(let i=0;i<3;i++){const y=A[1]+.1-i*.095,cx=A[0]+s*(.01+i*.03),r0=.17+i*.015,r1=.25+i*.012,n=8,Rw=[[],[]];for(let j=0;j<=n;j++){const a=lr(-PI*.66,PI*.66,j/n),c_=Math.cos(a),sn=Math.sin(a);Rw[0].push([cx+s*c_*r0-s*.03,y+.06,A[2]+sn*r0*1.05]);Rw[1].push([cx+s*c_*r1,y-.07,A[2]+sn*r1*1.12])}
   rows(o,Rw,shade(ir,1-.07*i),MET(.45),()=>ka,{hint:add(A,[s*-.15,.0,0])});for(let j=1;j<n;j+=2)lump(o,xf(lerp(Rw[1][j],Rw[0][j],.25)),.013,.013,.01,5,rv,MET(.6),ka)}
  for(const[dx,dy,dz,l]of[[.08,.13,0,.17],[.2,.08,.08,.13],[.2,.08,-.08,.13]])cone(o,add(A,[s*dx,dy,dz]),[s*.55,1,dz*2],l,.035,shade(ir,1.18),MET(.5),ka,4)}
 /* the helm: a bucket over the head with a face plate down over the nose and a slit for the eyes */{const[H,W]=headOf(D);const n=18,ys=[-.1,-.05,.0,.05,.1,.15,.19,.225],G=ys.map(dy=>headRing(H,Math.min(dy,.22),.02,0,n,.015).map(p=>W(add(p,[0,dy-Math.min(dy,.22),0]))));o.hint=W([0,.12,-.01]);
  for(let i=0;i<G.length-1;i++)for(let j=0;j<n;j++){const front=Math.abs(j-n/2)<=1.6&&i===4;o.quad(G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1],front?col('#141210'):shade(ir,i%2?.94:1.04),front?SKIN:MET(.45),kh,kh,kh,kh,.03)}
  /* a face plate standing off the face, the eye slit across it */{const ys2=[-.13,-.06,.02,.06,.09,.14],F=ys2.map(dy=>headRing(H,dy,.075,0,n,.015).map(p=>W(p)));for(let i=0;i<F.length-1;i++)for(let j=n/2-3;j<n/2+3;j++){const sl=i===3;o.quad(F[i][j],F[i+1][j],F[i+1][j+1],F[i][j+1],sl?col('#141210'):shade(ir,(j%2?.96:1.06)*(i===0?.85:1)),sl?SKIN:MET(.45),kh,kh,kh,kh,.03)}
   for(let i=0;i<F.length-1;i+=2)lump(o,xf(F[i][n/2]),.012,.012,.008,5,rv,MET(.6),kh)}
  const tp=W([0,.245,-.01]),L_=G[G.length-1];for(let j=0;j<n;j++)o.tri(L_[j],tp,L_[j+1],shade(ir,1.08),MET(.45),kh,kh,kh);
  for(let i=0;i<n;i+=3)lump(o,xf(G[3][i]),.012,.012,.008,5,rv,MET(.6),kh);o.hint=null}
 /* the skirt of strips, riveted */{const y0=hy+.06,y1=hy-.36;for(let i=0;i<10;i++){const a=i/10*TAU+.15;flap(o,D,i%2?shade(c('leather'),.9):c('leather'),a,.34,y0,y1+(i%2?.04:0),{zz:.05,fl:.06,n:3,mt:LEATH})}
  for(const a of[PI/2,-PI/2])flap(o,D,ir,a,.6,y0+.02,hy-.25,{zz:.02,fl:.05,n:4,mt:MET(.45)});belt(o,D,y0,c('leather'),{h:.09,buckle:ir})}
 /* bracers and greaves with spikes */for(const s of[-1,1]){const S_=s>0?'R':'L',F=R['fore'+S_],H_=R['hand'+S_],Sh=R['shin'+S_],Fo=R['foot'+S_],ab=D.armB||1,lb=D.legB||1;
  for(const[a,b,k,r,sp]of[[lerp(F,H_,.15),lerp(F,H_,.8),K('fore'+S_),.085*ab*.75,1],[lerp(Sh,Fo,.1),lerp(Sh,Fo,.85),K('shin'+S_),.085*lb*.78,1]]){loft(o,[{c:a,rx:r,rz:r,k,cc:ir,mt:MET(.45)},{c:b,rx:r*1.08,rz:r*1.08,k,cc:shade(ir,.92),mt:MET(.45)}],{n:8,j:.05});
   if(sp)for(let i=0;i<3;i++){const p=lerp(a,b,.2+.3*i);cone(o,add(p,[s*r*.9,0,0]),[s,0,0],.07,.022,shade(ir,1.15),MET(.5),k,4)}}}}

/* a troll's body sculpted from great faceted masses (hips, belly, chest, the hump of the back, the pectorals, the shoulders) and limbs that
   swell at the biceps, the forearms, the thighs and the calves; the head is the orcs' head made broad and heavy */
const TRTK=[[.72,.22,.18,.0],[.84,.26,.2,.02],[.98,.29,.25,.07],[1.12,.35,.25,.09],[1.24,.33,.23,.08],[1.32,.2,.16,.16]];
function trollSculpt(o,D,c){const R=D.R,sk=c('skin'),dk=shade(sk,.9),hs=D.headS||1,M=D.mass||1;D.skin=sk;D.hairC=c('hair');D.beardC=c('hair');D.eyeC=c('eye');D.tuskC=c('tooth');D.clawC=c('claw');D.rows=ORC2ROWS;
 D.trunk=y=>{let i=0;while(i<TRTK.length-2&&y>TRTK[i+1][0])i++;const a=TRTK[i],b=TRTK[i+1],t=cl((y-a[0])/(b[0]-a[0]),0,1);return[lr(a[1],b[1],t)*M,lr(a[2],b[2],t)*M,lr(a[3],b[3],t)]};
 const L=(at,rx,ry,rz,k,cc,np)=>lump(o,xf(at),rx*M,ry*M,rz*M,np||72,cc||sk,SKIN,k,{lit:1,j:.04});
 /* round 4: one continuous trunk from the hips to the neck (a V from the great shoulders down to the waist, the belly hung forward), the masses over it */
 {const kt=y=>y<.86?K('hips'):y<.94?K('hips','spine',sm(.86,.94,y)):y<1.06?K('spine'):y<1.14?K('spine','chest',sm(1.06,1.14,y)):y<1.3?K('chest'):K('chest','neck',.5),q_=sqr(2.1);
  loft(o,[[.76,.25,.19,.02],[.86,.28,.23,.08],[.96,.3,.27,.13],[1.06,.31,.27,.13],[1.16,.35,.27,.09],[1.24,.37,.27,.06],[1.3,.31,.24,.07],[1.35,.19,.16,.13]].map(([y,rx,rz,z])=>({c:[0,y,z],rx:rx*M,rz:rz*M,k:kt(y),cc:sk,mt:SKIN,pr:q_})),{n:14,cap0:.01,cap1:.01,j:.04})}
 L([0,.84,0],.23,.15,.18,K('hips'));L([0,.96,.17],.27,.2,.25,K('spine'));L([0,1.13,.11],.29,.2,.24,K('chest'));L([0,1.24,-.02],.33,.23,.26,K('chest'),shade(sk,1.03));L([0,1.26,.14],.19,.11,.16,K('neck','chest',.5));
 for(const s of[-1,1]){const S_=s>0?'R':'L',A=R['arm'+S_],E=R['fore'+S_],H=R['hand'+S_],Lg=R['leg'+S_],Sh=R['shin'+S_],F=R['foot'+S_],ka=K('arm'+S_),kf=K('fore'+S_),kl=K('leg'+S_),ks=K('shin'+S_);
  L([s*.15,1.16,.25],.15,.11,.09,K('chest'));L([s*.2,.99,.16],.1,.12,.12,K('spine'),dk,24);
  L(add(A,[s*.0,-.03,0]),.15,.15,.155,K('chest','arm'+S_,.55));for(const t_ of[0,1])L([s*lr(.08,.24,t_),lr(1.3,1.25,t_),.06],.11,.09,.12,K('chest'));
  loft(o,[{c:add(A,[0,-.02,0]),rx:.15*M,rz:.15*M,k:K('chest','arm'+S_,.3),cc:sk,mt:SKIN},{c:lerp(A,E,.4),rx:.16*M,rz:.155*M,k:ka,cc:sk,mt:SKIN},{c:lerp(A,E,.82),rx:.125*M,rz:.13*M,k:ka,cc:sk,mt:SKIN},{c:E,rx:.115*M,rz:.12*M,k:K('arm'+S_,'fore'+S_,.5),cc:sk,mt:SKIN},
   {c:lerp(E,H,.3),rx:.135*M,rz:.13*M,k:kf,cc:sk,mt:SKIN},{c:lerp(E,H,.8),rx:.1*M,rz:.095*M,k:kf,cc:dk,mt:SKIN},{c:add(H,[0,.03,0]),rx:.085*M,rz:.08*M,k:K('fore'+S_,'hand'+S_,.5),cc:dk,mt:SKIN}],{n:9,j:.06});
  loft(o,[{c:add(Lg,[0,.05,0]),rx:.15*M*1.2,rz:.17*M*1.2,k:K('hips',kl.length?'leg'+S_:'leg'+S_,.5),cc:sk,mt:SKIN},{c:lerp(Lg,Sh,.35),rx:.16*M*1.2,rz:.16*M*1.2,k:kl,cc:sk,mt:SKIN},{c:lerp(Lg,Sh,.85),rx:.125*M*1.2,rz:.13*M*1.2,k:kl,cc:sk,mt:SKIN},{c:Sh,rx:.115*M*1.2,rz:.12*M*1.2,k:K('leg'+S_,'shin'+S_,.5),cc:sk,mt:SKIN},
   {c:lerp(Sh,F,.3),rx:.13*M*1.2,rz:.135*M*1.2,k:ks,cc:sk,mt:SKIN},{c:lerp(Sh,F,.8),rx:.095*M*1.2,rz:.1*M*1.2,k:ks,cc:dk,mt:SKIN},{c:add(F,[0,.05,0]),rx:.09*M*1.2,rz:.095*M*1.2,k:K('shin'+S_,'foot'+S_,.5),cc:dk,mt:SKIN}],{n:9,j:.06});
  bigFist(o,H,s,sk,SKIN,K('hand'+S_),D);bareFoot(o,F,s,D,K('foot'+S_))}
 orcHead(o,D);
 /* the brow ridge, heavy over the eyes */{const[H_,W]=headOf(D),kh=K('head');for(const s of[-1,1])lump(o,xf(W(H_.at(s*.03,.125,.01)),0,0,s*-.25),.045*hs,.016*hs,.02*hs,8,shade(sk,1.04),SKIN,kh,{lit:1})}}
function trollLoin(o,D,c){const R=D.R,yb=R.hips[1]+.06,T_=D.trunk(yb),cl_=c('loin'),dk=shade(cl_,.7),kb=K('hips');
 belt(o,D,yb,c('rope'),{rx:T_[0]+.03,rz:T_[1]+.03,h:.05});belt(o,D,yb-.04,shade(c('rope'),.85),{rx:T_[0]+.035,rz:T_[1]+.035,h:.03});
 flap(o,D,dk,PI/2,.8,yb-.03,R.hips[1]-.38,{zz:.08,point:.08,fl:.06,n:6});flap(o,D,dk,-PI/2,.95,yb-.03,R.hips[1]-.36,{zz:.08,point:.05,fl:.06,n:7});
 for(const[da,ln,sh]of[[-.45,-.34,.95],[0,-.44,1.04],[.45,-.36,.9]])flap(o,D,shade(cl_,sh),PI/2+da,.24,yb-.02,R.hips[1]+ln,{zz:.05,point:.07,fl:.07,n:3,sway:.8});
 for(const[da,ln,sh]of[[-.4,-.36,.9],[.4,-.34,.86]])flap(o,D,shade(cl_,sh),-PI/2+da,.3,yb-.02,R.hips[1]+ln,{zz:.05,point:.07,fl:.06,n:3,sway:.8});
 const z=T_[2]+T_[1]+.05;for(const[x,r]of[[-.1,.5],[.1,-.4],[.0,.1]])boneRod(o,[x,yb+.02,z],[x+r*.04,yb-.14,z+.01],.018,c('bone'),kb);
 if(D.backBone){const zb=T_[2]-T_[1]-.05;cone(o,[0,yb-.02,zb],[0,-1,-.15],.28,.05,c('bone'),EYE,kb,5)}}
function dressTroll3(o,D,c){trollSculpt(o,D,c);if(!D.noLoin)trollLoin(o,D,c);if(D.extra3)D.extra3(o,D,c)}

RIG.troll2=Object.assign({},RIG.troll,{neck:[0,1.24,.27],head:[0,1.27,.38],jaw:[0,1.24,.45],armR:[.35,1.29,.09],armL:[-.35,1.29,.09],foreR:[.4,.9,.15],foreL:[-.4,.9,.15],handR:[.42,.47,.21],handL:[-.42,.47,.21],
 legR:[.19,.79,0],legL:[-.19,.79,0],shinR:[.205,.43,.03],shinL:[-.205,.43,.03],footR:[.215,.08,0],footL:[-.215,.08,0]});
const TROLLPAL0={claw:'#3a3430',skin:'#6c8286',hair:'#3a3e40',eye:'#d8a040',tooth:'#e2d8bc',stone:'#8a9294',moss:'#6a8a3a',band:'#6a4a30',leather:'#6a4a30',loin:'#7a5a3a',rope:'#b8a070',bone:'#ddd2b4',iron:'#5a5c60',rivet:'#9a9a96',chain:'#6a6a6c',belt:'#5a3c28',strap:'#5a3c28',buckle:'#9a9a96',pouch:'#6a4a30'};
const TROLLPAL=Object.assign({},GSPAL,TROLLPAL0);for(const k of['bracer','rim','wrap'])TROLLPAL[k]=TROLLPAL.skin;
const TROLL2=Object.assign({},DES.orcgrunt,{fam:'troll',rig:'troll2',h:1.7,gs:[.84,1.05,1],hunch:.6,box:2.0,crest:0,topknot:false,mouthOpen:.6,teeth:5,tuskL:.55,earL:.55,eyeS:.75,noseS:1.5,headS:2.1,armB:2.4,legB:2.0,trunkW:1.5,trunkD:1.4,neckW:1.6,handS:2.2,footL:1.4,footW:1.7,
 barefoot:1,paul:[],strapS:[],off:null,plateBr:0,buckle:0,pouch:[],extra:trollStone,dress:greenskin,shinPlate:0,furBoot:0,wraps:0,vest:0,tunic:0,robe:0,pants:0,loinRed:0,furLoin:0});
DES.cavetroll2=Object.assign({},TROLL2,{atk:'smash',seed:2301,dress:dressTroll3,extra3:trollStone,backBone:1,wpn:'hammer',wopt:{s:1.2,stone:col('#7a8084')},spine:8,knobs2:8,pal:Object.assign({},TROLLPAL)});
DES.stonetroll=Object.assign({},TROLL2,{atk:'smash',seed:2311,dress:dressTroll3,extra3:trollStone,wpn:'log',wopt:{},spine:6,knobs2:16,boulders:26,bSz:1.6,mossP:4,hideBands:1,loinC:1,pal:Object.assign({},TROLLPAL,{skin:'#76827e',bracer:'#76827e',rim:'#76827e',wrap:'#76827e',stone:'#808886'})});
DES.wartroll=Object.assign({},TROLL2,{atk:'smash',seed:2321,dress:dressTroll3,noLoin:1,extra3:warTrollArmour,wpn:'morningstar',wopt:{},spine:0,knobs2:0,pal:Object.assign({},TROLLPAL,{skin:'#4a524e',bracer:'#4a524e',rim:'#4a524e',wrap:'#4a524e',leather:'#5a4030',iron:'#8a8c90',rivet:'#b4b2aa',chain:'#7c7c7e'})});
/* a log for a club: bark, a few broken branches, a split end */
W2.log=(o,opt={})=>{const k=[0],wd=opt.wood||col('#7a5636'),dk=shade(wd,.75),L=1.15;loft(o,[{c:[0,-.2,0],rx:.05,rz:.048,k,cc:dk,mt:LEATH},{c:[0,.1,0],rx:.06,rz:.058,k,cc:wd,mt:LEATH},{c:[.01,.5,0],rx:.09,rz:.085,k,cc:shade(wd,1.05),mt:LEATH},{c:[0,L,0],rx:.12,rz:.11,k,cc:shade(wd,1.1),mt:LEATH}],{n:8,cap0:.01,cap1:.01,j:.08});
 lump(o,xf([0,L+.005,0]),.1,.01,.09,8,col('#c8a070'),LEATH,k,{flat:.9});for(const[y,a,l]of[[.55,.4,.22],[.8,2.6,.18],[.95,4.4,.2],[.35,5.2,.14]]){const b=[Math.cos(a)*.07,y,Math.sin(a)*.07];loft(o,[{c:b,rx:.03,rz:.03,k,cc:wd,mt:LEATH},{c:add(b,[Math.cos(a)*l,l*.6,Math.sin(a)*l]),rx:.008,rz:.008,k,cc:dk,mt:LEATH}],{n:5})}};
/* a mace with a spiked iron ball on a banded haft */
W2.morningstar=(o,opt={})=>{const k=[0],wd=opt.wood||col('#4a3626'),ir=opt.iron||col('#5a5c60'),L=.85;loft(o,[{c:[0,-.25,0],rx:.035,rz:.035,k,cc:shade(wd,.8),mt:LEATH},{c:[0,L-.1,0],rx:.04,rz:.04,k,cc:wd,mt:LEATH}],{n:7});
 for(const y of[-.15,.2,.5])loft(o,[{c:[0,y,0],rx:.045,rz:.045,k,cc:ir,mt:MET(.45)},{c:[0,y+.05,0],rx:.045,rz:.045,k,cc:ir,mt:MET(.45)}],{n:7});
 const c0=[0,L+.06,0];lump(o,xf(c0),.14,.14,.14,12,ir,MET(.45),k,{j:.05});for(let i=0;i<14;i++){const u=(i+.5)/14,th=Math.acos(1-2*u),ph=i*2.4,d=[Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)];cone(o,add(c0,mul(d,.12)),d,.11,.03,shade(ir,1.15),MET(.5),k,4)}};
/* ---- parts3d: bears (the grizzly, the armoured war bear, the frost bear) and boars (the razorback, the war boar, the frost boar) ---- */
/* a crystal of ice: a six-sided prism to a point */
function crystal(o,b,d,L,r,cc,k){d=nrm(d);loft(o,[{c:b,rx:r*.7,rz:r*.7,k,cc:shade(cc,.85),mt:EYE},{c:add(b,mul(d,L*.25)),rx:r,rz:r,k,cc,mt:EYE},{c:add(b,mul(d,L*.72)),rx:r*.82,rz:r*.82,k,cc:shade(cc,1.08),mt:EYE},{c:add(b,mul(d,L)),rx:.002,rz:.002,k,cc:shade(cc,1.2),mt:EYE}],{n:6,j:.03})}
/* a bunch of crystals from one root, spread about d */
function iceCluster(o,b,d,L,r,cc,k,n){d=nrm(d);const u=nrm(Math.abs(d[1])>.9?[1,0,0]:[0,1,0]),v=nrm(cross(d,u)),w=cross(v,d);for(let i=0;i<(n||3);i++){const a=i*2.4+o.r(),sp=i?.45:0,dd=nrm(add(d,add(mul(v,Math.cos(a)*sp),mul(w,Math.sin(a)*sp))));crystal(o,b,dd,L*(i?lr(.5,.75,o.r()):1),r*(i?.7:1),cc,k)}}
/* a plate of iron shaped over a ring table's back between z0 and z1, from angle a0 to a1 (0 is the right side, PI/2 the top), standing proud by g */
function backPlate(o,S,z0,z1,a0,a1,g,cc,mt,kz,opt={}){const Rw=[];for(let i=0;i<=4;i++){const z=lr(z0,z1,i/4),[y,rx,ry]=ringAt(S,z),row=[];for(let j=0;j<=8;j++){const a=lr(a0,a1,j/8);row.push([Math.cos(a)*(rx+g),y+Math.sin(a)*(ry+g),z])}Rw.push(row)}
 rows(o,Rw,cc,mt,p=>kz(p[2]),{ccf:i=>shade(cc,i%2?.92:1.02),hint:[0,ringAt(S,(z0+z1)/2)[0],(z0+z1)/2]});
 if(opt.spikes)for(let i=0;i<opt.spikes;i++){const z=lr(z0,z1,(i+.5)/opt.spikes),[y,rx,ry]=ringAt(S,z);cone(o,[0,y+ry+g,z],[0,1,-.15],opt.spL||.1,.028,shade(cc,1.15),mt,kz(z),4)}
 if(opt.rivets)for(let i=0;i<=4;i++){const z=lr(z0,z1,i/4),[y,rx,ry]=ringAt(S,z);for(const a of[a0+.08,a1-.08])lump(o,xf([Math.cos(a)*(rx+g+.006),y+Math.sin(a)*(ry+g+.006),z]),.011,.011,.011,5,opt.rivets,MET(.6),kz(z))}}
/* a guard round a leg: a cylinder of iron from a to b, with spikes out to the side */
function legGuard(o,a,b,r,s,cc,k,sp){loft(o,[{c:a,rx:r,rz:r,k,cc,mt:MET(.45)},{c:b,rx:r*1.06,rz:r*1.06,k,cc:shade(cc,.9),mt:MET(.45)}],{n:8,j:.05});for(const t of[.25,.75]){const p=lerp(a,b,t);loft(o,[{c:add(p,[0,.012,0]),rx:r*1.1,rz:r*1.1,k,cc:col('#5a3c28'),mt:LEATH},{c:add(p,[0,-.012,0]),rx:r*1.1,rz:r*1.1,k,cc:col('#5a3c28'),mt:LEATH}],{n:8})}
 if(sp)for(let i=0;i<sp;i++){const p=lerp(a,b,.3+.4*i/Math.max(1,sp-1));cone(o,add(p,[s*r,0,0]),[s,0,.2],.06,.018,shade(cc,1.15),MET(.5),k,4)}}
/* ---- round 2: a bear's own body, measured from the sheets' side views (the hump over the shoulders, the dip behind it, the high rump,
   the head carried low with a short muzzle), its sections squarer than round so the flanks and the back read as planes ---- */
const BEAR2=[[-.47,.63,.05,.04],[-.455,.63,.16,.12],[-.42,.635,.24,.2],[-.37,.64,.29,.25],[-.3,.645,.32,.27],[-.15,.65,.33,.27],[-.04,.645,.34,.295],[.08,.62,.34,.28],[.19,.665,.35,.325],[.31,.7,.35,.35],[.42,.695,.34,.335],[.48,.685,.31,.305],[.54,.685,.27,.262],[.59,.7,.215,.21],[.64,.695,.21,.2],[.7,.71,.22,.205],[.76,.715,.205,.19],[.81,.687,.152,.144],[.86,.667,.112,.1],[.92,.655,.086,.074],[.97,.651,.062,.05],[1.0,.649,.036,.028]];
RIG.bear2=(R=>{for(const s of['legF','shinF','pawF','legB','shinB','pawB']){const p=R[s+'R'];R[s+'L']=[-p[0],p[1],p[2]]}return R})({root:[0,0,0],body:[0,.64,-.15],chest:[0,.68,.32],neck:[0,.72,.55],head:[0,.74,.74],jaw:[0,.62,.82],tail:[0,.62,-.43],
 legFR:[.22,.62,.45],shinFR:[.23,.34,.45],pawFR:[.23,.075,.49],legBR:[.22,.64,-.29],shinBR:[.23,.36,-.22],pawBR:[.23,.075,-.3]});
const BEAR2KZ=z=>z<-.02?K('body'):z<.18?K('body','chest',sm(-.02,.18,z)):z<.46?K('chest'):z<.58?K('chest','neck',sm(.46,.58,z)):z<.64?K('neck'):z<.7?K('neck','head',sm(.64,.7,z)):K('head');
const sqr=q=>a=>{const c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));return 1/Math.pow(Math.pow(c,q)+Math.pow(s,q),1/q)};
function bearBody2(o,D,c){const R=D.R,S=BEAR2,KZ=BEAR2KZ,fu=c('fur'),un=c('under'),E=c('eye'),cw=c('claw'),ns=c('nose'),dk=col('#1a1c20'),kh=K('head'),qb=sqr(D.sq||1.9),qh=sqr(1.85),qm=sqr(1.8);
 o.tint=(cc,n)=>n[1]<-.15?mixc(cc,un,sm(-.15,-.85,n[1])*.8):cc;
 loft(o,S.map(([z,y,rx,ry],i)=>({c:[0,y,z],rx,rz:ry,k:KZ(z),cc:z>.79?shade(fu,1.14):fu,mt:FUR,pr:z>.79?qm:z>.66||z<-.25?qh:qb})),{n:16,side:[1,0,0],fwd:[0,1,0],cap0:-.01,cap1:.008,j:.06});
 /* the ruff: tufts over the hump and the nape, and a short fringe along the belly */for(let i=0;i<9;i++){const t=i/8,z=lr(.1,.66,t),[y,rx,ry]=ringAt(S,z),x=(i%2?1:-1)*rx*.32,b0=[x,y+ry*.86,z],d=nrm([x*1.2,.6,-1]),l=lr(.05,.1,o.r());
  loft(o,[{c:b0,rx:.05,rz:.03,k:KZ(z),cc:fu,mt:FUR},{c:add(b0,mul(d,l)),rx:.003,rz:.003,k:KZ(z),cc:shade(fu,1.04),mt:FUR}],{n:4,side:[1,0,0],fwd:[0,1,0]})}
 for(const s of[-1,1]){const Rw=[[],[]];for(let j=0;j<=8;j++){const z=lr(-.3,.4,j/8),[y,rx,ry]=ringAt(S,z),p0=[s*rx*.55,y-ry*.94,z];Rw[0].push(p0);Rw[1].push(add(p0,[s*.012,-(j%2?.05:.022)-o.r()*.01,-.015]))}rows(o,Rw,shade(fu,.96),FUR,p=>KZ(p[2]),{j:.06})}
 /* legs: thick columns, the fore straight down out of the shoulder, the hind a great haunch */
 for(const s of[-1,1]){const S_=s>0?'R':'L';for(const f of['F','B']){const A=R['leg'+f+S_],Kn=R['shin'+f+S_],P=R['paw'+f+S_],kA='leg'+f+S_,kS='shin'+f+S_,kP='paw'+f+S_,hb=f==='B';
   loft(o,[{c:add(A,[s*-.03,.16,hb?.04:-.02]),rx:hb?.15:.14,rz:hb?.22:.18,k:K(hb?'body':'chest',kA,.4),cc:fu,mt:FUR,pr:qb},{c:add(A,[s*.01,0,0]),rx:hb?.18:.17,rz:hb?.22:.19,k:K(kA),cc:fu,mt:FUR,pr:qm},{c:lerp(A,Kn,.55),rx:hb?.14:.145,rz:hb?.16:.155,k:K(kA),cc:fu,mt:FUR,pr:qm},{c:Kn,rx:.12,rz:.125,k:K(kA,kS,.5),cc:fu,mt:FUR,pr:qm},{c:add(lerp(Kn,P,.5),[0,0,hb?-.035:.0]),rx:.11,rz:.115,k:K(kS),cc:fu,mt:FUR,pr:qm},{c:add(P,[0,.035,0]),rx:.115,rz:.12,k:K(kS,kP,.6),cc:shade(fu,.97),mt:FUR,pr:qm}],{n:9,j:.05});
   if(!hb){const Rw=[[],[]];for(let j=0;j<=4;j++){const p=lerp(add(A,[0,-.05,0]),add(Kn,[0,-.05,0]),j/4);Rw[0].push(add(p,[s*.03,0,-.1]));Rw[1].push(add(p,[s*.03,-.02,-.15-(j%2?.03:0)]))}rows(o,Rw,fu,FUR,p=>K(kA),{j:.06})}
   bearPaw(o,P,s,kP,fu,cw,1.38)}}
 lump(o,xf([0,.64,-.45]),.05,.05,.05,8,fu,FUR,K('tail'),{lit:1});
 /* the head: round ears, small eyes under the brow, the nose, the mouth; the lower jaw open on its own bone, teeth in both */
 for(const s of[-1,1]){const b0=[s*.135,0.910,.69];lump(o,xf(b0,-.2,s*.4,s*.35),.045,.044,.026,10,fu,FUR,kh,{lit:1,pe:.75});box(o,xf(add(b0,[s*.004,-.004,.018]),-.2,s*.4,s*.35),.036,.032,.006,col('#59616b'),SKIN,kh)}
 for(const s of[-1,1]){const z=.83,[y,rx,ry]=ringAt(S,z),ex=rx*.82,ey=y+ry*.42;box(o,xf([s*ex,ey,z+.008],0,s*.6,s*.12),.044,.03,.014,dk,SKIN,kh);box(o,xf([s*(ex+.006),ey,z+.013],0,s*.6,s*.12),.032,.02,.012,E,GLOW,kh);box(o,xf([s*(ex+.002),ey+.026,z+.0],-.35,s*.6,s*.18),.056,.016,.03,shade(fu,1.03),FUR,kh)}
 lump(o,xf([0,0.657,.998]),.046,.036,.032,10,ns,EYE,kh,{lit:1});for(const s of[-1,1])box(o,xf([s*.02,0.649,1.024],0,s*.4,0),.015,.009,.006,col('#0a0a0c'),SKIN,kh);
 const kj=K('jaw');loft(o,[{c:[0,0.575,.8],rx:.1,rz:.045,k:kj,cc:fu,mt:FUR},{c:[0,0.575,.9],rx:.075,rz:.036,k:kj,cc:fu,mt:FUR},{c:[0,0.590,.975],rx:.045,rz:.025,k:kj,cc:fu,mt:FUR}],{n:7,side:[1,0,0],fwd:[0,1,0],cap1:.008,j:.05});
 box(o,p=>add([0,0.603,.9],p),.09,.012,.15,col('#3a1c1c'),SKIN,kj);for(const s of[-1,1]){loft(o,[{c:[s*.03,0.605,.95],rx:.008,rz:.008,k:kj,cc:col('#eeeadc'),mt:EYE},{c:[s*.03,0.640,.955],rx:.001,rz:.001,k:kj,cc:col('#eeeadc'),mt:EYE}],{n:4});loft(o,[{c:[s*.034,0.635,.96],rx:.009,rz:.009,k:kh,cc:col('#eeeadc'),mt:EYE},{c:[s*.034,0.603,.965],rx:.001,rz:.001,k:kh,cc:col('#eeeadc'),mt:EYE}],{n:4})}
 o.tint=null}
const BEARKZ=z=>z<-.08?K('body'):z<.14?K('body','chest',sm(-.08,.14,z)):z<.42?K('chest'):z<.56?K('chest','neck',sm(.42,.56,z)):z<.7?K('neck'):z<.79?K('neck','head',sm(.7,.79,z)):K('head');
function bear2(o,D,c){bearBody2(o,D,c);const R=D.R,fu=c('fur'),kh=K('head'),BEAR=BEAR2,BEARKZ=BEAR2KZ;
 /* a crest of shaggy fur over the hump and the nape */if(D.mane)for(let i=0;i<D.mane;i++){const t=i/(D.mane-1),z=lr(-.05,.62,t),[y,rx,ry]=ringAt(BEAR,z),x=(i%3-1)*rx*.28,b0=[x,y+ry*.9-.01,z],d=nrm([x*1.2,.8,-.7]),l=lr(.08,.15,o.r())*Math.sin(PI*lr(.15,.95,t));
  loft(o,[{c:b0,rx:.055,rz:.035,k:BEARKZ(z),cc:fu,mt:FUR},{c:add(b0,mul(d,l)),rx:.003,rz:.003,k:BEARKZ(z),cc:shade(fu,1.06),mt:FUR}],{n:4,side:[1,0,0],fwd:[0,1,0]})}
 /* a leather collar set with teeth */if(D.collar){const z=.56,[y,rx,ry]=ringAt(BEAR,z),k=BEARKZ(z),cl_=c('collar'),N=14;loft(o,Array.from({length:N+1},(_,i)=>{const a=i/N*TAU;return{c:[Math.cos(a)*(rx+.012),y+Math.sin(a)*(ry+.012),z],rx:.022,rz:.03,k,cc:cl_,mt:LEATH}}),{n:5,side:[0,0,1],fwd:[0,1,0]});
  for(let i=0;i<9;i++){const a=-PI/2+(i-4)*.42,p=[Math.cos(a)*(rx+.03),y+Math.sin(a)*(ry+.03),z];cone(o,p,[Math.cos(a),Math.sin(a),.1],.09,.018,c('tooth'),EYE,k,4)}}
 /* the war bear's harness */if(D.armour){const ir=c('iron'),rv=c('rivet'),lt=c('strap');
  backPlate(o,BEAR,-.18,.36,PI*.16,PI*.84,.035,ir,MET(.45),BEARKZ,{spikes:3,spL:.13,rivets:rv});backPlate(o,BEAR,-.4,-.2,PI*.22,PI*.78,.04,lt,LEATH,BEARKZ,{});
  /* the head: a plate down the brow to the nose, a spike on top */{const Rw=[];for(let i=0;i<=3;i++){const z=lr(.68,.93,i/3),[y,rx,ry]=ringAt(BEAR,z),row=[];for(let j=0;j<=6;j++){const a=lr(PI*.2,PI*.8,j/6);row.push([Math.cos(a)*(rx+.015),y+Math.sin(a)*(ry+.015),z])}Rw.push(row)}rows(o,Rw,ir,MET(.45),()=>kh,{hint:[0,.7,.8]});cone(o,[0,ringAt(BEAR,.74)[0]+ringAt(BEAR,.74)[2]+.01,.74],[0,1,.2],.1,.03,shade(ir,1.15),MET(.5),kh,4)}
  /* the shoulders: a great plate over each foreleg, spiked */for(const s of[-1,1]){const S_=s>0?'R':'L',A=R['legF'+S_],k=K('chest','legF'+S_,.5),c0=add(A,[s*.06,.08,.02]),Rw=[];for(let i=0;i<=4;i++){const t=i/4,row=[];for(let j=0;j<=6;j++){const a=lr(-PI*.45,PI*.45,j/6);row.push(add(c0,[s*(.13+.05*Math.cos(a))*(1-.2*t)+s*.03,.12-.32*t,Math.sin(a)*.2]))}Rw.push(row)}
   rows(o,Rw,ir,MET(.45),()=>k,{ccf:i=>shade(ir,i%2?.9:1.04),hint:add(c0,[-s*.3,0,0])});cone(o,add(c0,[s*.2,-.05,0]),[s,.3,0],.12,.03,shade(ir,1.15),MET(.5),k,4);
   legGuard(o,lerp(R['shinF'+S_],R['pawF'+S_],.05),lerp(R['shinF'+S_],R['pawF'+S_],.8),.13,s,ir,K('shinF'+S_),2);legGuard(o,lerp(R['shinB'+S_],R['pawB'+S_],.1),lerp(R['shinB'+S_],R['pawB'+S_],.8),.12,s,ir,K('shinB'+S_),0);
   /* bones hung from the harness */for(let i=0;i<2;i++){const z=.0-.12*i,[y,rx,ry]=ringAt(BEAR,z),p=[s*(rx+.05),y+.05,z];boneRod(o,p,add(p,[s*.02,-.16,0]),.016,c('tooth'),BEARKZ(z))}}
  /* straps under the belly */for(const z of[-.1,.22]){const[y,rx,ry]=ringAt(BEAR,z),k=BEARKZ(z);loft(o,Array.from({length:9},(_,i)=>{const a=lr(PI*.2,-PI*1.2,i/8);return{c:[Math.cos(a)*(rx+.02),y+Math.sin(a)*(ry+.02),z],rx:.04,rz:.012,k,cc:lt,mt:LEATH}}),{n:4,side:[0,0,1],fwd:[0,1,0]})}}
 /* the frost bear's ice: clusters along the back, at the shoulders and haunches, on the legs and cheeks */if(D.ice){const ic=c('ice');for(let i=0;i<D.ice;i++){const t=i/(D.ice-1),z=lr(-.35,.66,t),[y,rx,ry]=ringAt(BEAR,z),x=(i%2?1:-1)*rx*.2,L=lr(.12,.24,Math.sin(PI*lr(.1,.9,t)))*(1+.3*o.r());iceCluster(o,[x,y+ry*.88,z],[x*2,1,-.4],L,.035,ic,BEARKZ(z),3)}
  for(const s of[-1,1]){const S_=s>0?'R':'L';for(const[n,pt]of[['legF',.3],['shinF',.5],['legB',.2],['shinB',.5]]){const p=lerp(R[n+S_],R[(n.startsWith('leg')?'shin':'paw')+n.slice(-1)+S_],pt);iceCluster(o,add(p,[s*.12,0,-.05]),[s,.4,-.5],.13,.026,ic,K(n+S_),2)}
   iceCluster(o,[s*.17,.76,.72],[s,.2,-.6],.08,.02,ic,kh,2)}}}
DES.grizzly=Object.assign({},DES.polarbear,{gs:[.9,1,.9],zs:{c:.32,k:1.3},seed:2401,h:1.55,rig:'bear2',dress:bear2,mane:16,collar:1,pal:{fur:'#6a4a32',under:'#5a3e2a',eye:'#3a2010',claw:'#e2d8c0',nose:'#181818',collar:'#5a3a24',tooth:'#e8e0c8'}});
/* the grizzly's coat for the other bears of the land: the dark forest bear, the tawny bear of the plains, the moss-backed bear of the Fairweald */
DES.forestbear=Object.assign({},DES.grizzly,{seed:2403,collar:0,pal:Object.assign({},DES.grizzly.pal,{fur:'#3e2e24',under:'#33261e'})});
DES.plainsbear=Object.assign({},DES.grizzly,{seed:2405,collar:0,mane:10,pal:Object.assign({},DES.grizzly.pal,{fur:'#94683c',under:'#7a5632'})});
DES.mossbear=Object.assign({},DES.grizzly,{seed:2407,collar:0,pal:Object.assign({},DES.grizzly.pal,{fur:'#56522e',under:'#46422a'})});
DES.warbear=Object.assign({},DES.polarbear,{gs:[.88,1,.9],zs:{c:.32,k:1.3},seed:2411,h:1.6,rig:'bear2',dress:bear2,mane:0,armour:1,pal:{fur:'#4a3a30',under:'#3e3028',eye:'#ff8a30',claw:'#d8d0bc',nose:'#141414',iron:'#6a6c70',rivet:'#a0a09a',strap:'#5a3c28',tooth:'#e8e0c8'}});
DES.frostbear=Object.assign({},DES.polarbear,{gs:[.9,1,.9],zs:{c:.32,k:1.3},seed:2421,h:1.6,rig:'bear2',dress:bear2,mane:8,ice:12,pal:{fur:'#a6caf2',under:'#7aa2d6',eye:'#7ef2ff',claw:'#a8c8dc',nose:'#2a3440',ice:'#a8dcf4'}});
/* ---- boars ---- */
/* round 2: measured from the razorback's side view: the high shoulder, the back sloping to a lower rump, the deep chest, the wedge of the head
   from the shoulder down to the snout's disc */
const BOAR=[[-.47,.5,.012,.01],[-.44,.51,.09,.06],[-.38,.525,.16,.13],[-.3,.53,.2,.18],[-.2,.535,.22,.22],[-.08,.54,.23,.245],[.05,.555,.24,.27],[.18,.575,.245,.29],[.28,.59,.24,.29],[.36,.595,.222,.262],[.44,.6,.2,.26],[.52,.585,.178,.235],[.6,.555,.148,.198],[.68,.52,.114,.15],[.76,.492,.086,.108],[.84,.466,.07,.066],[.9,.46,.062,.056],[.92,.46,.03,.026]];
RIG.boar=(R=>{for(const s of['legF','shinF','pawF','legB','shinB','pawB']){const p=R[s+'R'];R[s+'L']=[-p[0],p[1],p[2]]}return R})({root:[0,0,0],body:[0,.55,-.15],chest:[0,.58,.18],neck:[0,.6,.38],head:[0,.6,.52],jaw:[0,.43,.64],tail:[0,.6,-.44],
 legFR:[.15,.38,.31],shinFR:[.16,.2,.32],pawFR:[.16,.04,.34],legBR:[.16,.42,-.28],shinBR:[.17,.22,-.25],pawBR:[.17,.04,-.29]});
const BOARKZ=z=>z<-.05?K('body'):z<.12?K('body','chest',sm(-.05,.12,z)):z<.32?K('chest'):z<.42?K('chest','neck',sm(.32,.42,z)):z<.46?K('neck'):z<.52?K('neck','head',sm(.46,.52,z)):K('head');
function boarBody(o,D,c){const R=D.R,fu=c('fur'),un=c('under'),E=c('eye'),hv=c('hoof'),sn=c('snout'),tk=c('tusk'),kh=K('head'),dk=col('#141210');
 o.tint=(cc,n)=>n[1]<-.2?mixc(cc,un,sm(-.2,-.85,n[1])*.7):cc;
 const qb=sqr(1.9),qh=sqr(1.85);loft(o,BOAR.map(([z,y,rx,ry],i)=>({c:[0,y,z],rx,rz:ry,k:BOARKZ(z),cc:fu,mt:FUR,pr:z>.5?qh:qb})),{n:16,side:[1,0,0],fwd:[0,1,0],cap0:-.01,cap1:.004,j:.06});
 /* the bristle mane down the spine: stiff tufts, tallest over the shoulders */for(let i=0;i<(D.mane||14);i++){const t=i/((D.mane||14)-1),z=lr(.5,-.3,t),[y,rx,ry]=ringAt(BOAR,z),x=(i%2?1:-1)*.03*(1+o.r()),b0=[x,y+ry*.9,z],l=lr(.04,.14,Math.pow(Math.sin(PI*lr(.12,.88,t)),.7))*(.7+.5*o.r())*(D.maneL||1),d=nrm([x*4+lr(-.2,.2,o.r()),1,-.7-.3*o.r()]);
  loft(o,[{c:b0,rx:.04,rz:.03,k:BOARKZ(z),cc:shade(fu,.9),mt:FUR},{c:add(b0,mul(d,l)),rx:.003,rz:.003,k:BOARKZ(z),cc:shade(fu,.8),mt:FUR}],{n:4,side:[1,0,0],fwd:[0,1,0]})}
 /* shaggy cheeks */for(const s of[-1,1])for(let i=0;i<3;i++){const z=.54+.05*i,[y,rx,ry]=ringAt(BOAR,z),b0=[s*rx*.9,y-ry*.3,z];loft(o,[{c:b0,rx:.03,rz:.03,k:kh,cc:fu,mt:FUR},{c:add(b0,[s*.05,-.05,-.03]),rx:.003,rz:.003,k:kh,cc:shade(fu,.9),mt:FUR}],{n:4})}
 /* legs: a thick haunch and shoulder, a slim shank to the cloven hoof */for(const s of[-1,1]){const S_=s>0?'R':'L';for(const f of['F','B']){const A=R['leg'+f+S_],Kn=R['shin'+f+S_],P=R['paw'+f+S_],kA='leg'+f+S_,kS='shin'+f+S_,kP='paw'+f+S_,th=f==='B'?1.15:1;
   loft(o,[{c:add(A,[s*-.02,.12,f==='B'?.02:-.02]),rx:.13*th,rz:.18*th,k:K(f==='B'?'body':'chest',kA,.4),cc:fu,mt:FUR},{c:A,rx:.13*th,rz:.15*th,k:K(kA),cc:fu,mt:FUR},{c:Kn,rx:.085,rz:.09,k:K(kA,kS,.5),cc:fu,mt:FUR},{c:add(lerp(Kn,P,.6),[0,0,f==='B'?-.01:0]),rx:.062,rz:.066,k:K(kS),cc:shade(fu,.92),mt:FUR},{c:add(P,[0,.04,0]),rx:.058,rz:.062,k:K(kS,kP,.6),cc:shade(fu,.85),mt:FUR}],{n:7,j:.05});
   for(const t of[-1,1])loft(o,[{c:add(P,[t*.026,.035,.0]),rx:.03,rz:.04,k:K(kP),cc:hv,mt:EYE},{c:add(P,[t*.028,-.035,.02]),rx:.027,rz:.042,k:K(kP),cc:shade(hv,.8),mt:EYE}],{n:5,cap0:.004,cap1:.004})}}
 /* the tail: a thin rope ending in a tuft */{const k=K('tail');tube(o,[[0,.58,-.45],[0,.5,-.52],[0,.36,-.55]],[.02,.014,.01],fu,FUR,k,{n:4});lump(o,xf([0,.32,-.55]),.025,.05,.02,6,shade(fu,.8),FUR,k)}
 /* the head: the snout's disc, nostrils; small fierce eyes under a heavy brow; pointed ears; tusks curling up from the jaw */
 lump(o,xf([0,.46,.915]),.064,.056,.02,12,sn,SKIN,kh,{flat:.8});for(const s of[-1,1])box(o,xf([s*.024,.46,.933]),.016,.022,.006,dk,SKIN,kh);
 for(const s of[-1,1]){const z=.6,[y,rx,ry]=ringAt(BOAR,z);box(o,xf([s*rx*.92,y+ry*.35,z],0,s*.5,0),.03,.022,.012,dk,SKIN,kh);box(o,xf([s*(rx*.92+.004),y+ry*.35,z+.004],0,s*.5,0),.02,.014,.012,E,GLOW,kh);
  box(o,xf([s*rx*.9,y+ry*.62,z-.005],-.4,s*.5,s*.2),.05,.014,.03,shade(fu,.82),FUR,kh);
  const e0=[s*.1,.82,.5];loft(o,[{c:e0,rx:.045,rz:.02,k:kh,cc:fu,mt:FUR},{c:add(e0,[s*.05,.1,-.03]),rx:.003,rz:.003,k:kh,cc:shade(fu,.9),mt:FUR}],{n:4,side:[1,0,0],fwd:[0,0,1]});
  /* the tusk: out of the corner of the mouth, curving up and back */const t0=[s*.065,.43,.8],L=D.tuskL||1;tube(o,[t0,add(t0,[s*.03,.0,.04*L]),add(t0,[s*.06,.07*L,.04*L]),add(t0,[s*.07,.12*L,.0])],[.02,.018,.012,.002],tk,EYE,kh,{n:5})}
 /* the jaw: under the snout, teeth along it */{const kj=K('jaw');loft(o,[{c:[0,.42,.62],rx:.09,rz:.045,k:kj,cc:fu,mt:FUR},{c:[0,.415,.75],rx:.065,rz:.032,k:kj,cc:fu,mt:FUR},{c:[0,.42,.85],rx:.042,rz:.02,k:kj,cc:shade(fu,.9),mt:FUR}],{n:7,cap1:.006,j:.05});box(o,xf([0,.437,.78]),.075,.01,.14,col('#3a1c1c'),SKIN,kj)}
 o.tint=null}
function boar2(o,D,c){boarBody(o,D,c);const R=D.R,kh=K('head');
 /* a cord round the neck strung with teeth */if(D.charm){const z=.42,[y,rx,ry]=ringAt(BOAR,z),k=BOARKZ(z);tube(o,Array.from({length:13},(_,i)=>{const a=i/12*TAU;return[Math.cos(a)*(rx+.015),y+Math.sin(a)*(ry+.015),z]}),.009,c('cord'),CLOTH,k,{n:4});for(let i=0;i<5;i++){const a=-PI/2+(i-2)*.4;cone(o,[Math.cos(a)*(rx+.02),y+Math.sin(a)*(ry+.02),z+.01],[0,-1,.2],.07,.014,c('tusk'),EYE,k,4)}}
 if(D.armour){const ir=c('iron'),rv=c('rivet'),lt=c('strap');backPlate(o,BOAR,-.15,.36,PI*.16,PI*.84,.03,ir,MET(.45),BOARKZ,{spikes:4,spL:.1,rivets:rv});backPlate(o,BOAR,-.38,-.16,PI*.22,PI*.78,.035,lt,LEATH,BOARKZ,{});
  {const Rw=[];for(let i=0;i<=3;i++){const z=lr(.48,.82,i/3),[y,rx,ry]=ringAt(BOAR,z),row=[];for(let j=0;j<=6;j++){const a=lr(PI*.12,PI*.88,j/6);row.push([Math.cos(a)*(rx+.015),y+Math.sin(a)*(ry+.015),z])}Rw.push(row)}rows(o,Rw,ir,MET(.45),()=>kh,{hint:[0,.5,.6]});cone(o,[0,ringAt(BOAR,.52)[0]+ringAt(BOAR,.52)[2]+.01,.52],[0,1,-.1],.09,.025,shade(ir,1.15),MET(.5),kh,4)}
  for(const s of[-1,1]){const S_=s>0?'R':'L',A=R['legF'+S_],k=K('chest','legF'+S_,.5),c0=add(A,[s*.05,.07,.02]),Rw=[];for(let i=0;i<=4;i++){const t=i/4,row=[];for(let j=0;j<=6;j++){const a=lr(-PI*.45,PI*.45,j/6);row.push(add(c0,[s*(.1+.04*Math.cos(a))*(1-.2*t)+s*.02,.1-.24*t,Math.sin(a)*.16]))}Rw.push(row)}
   rows(o,Rw,ir,MET(.45),()=>k,{ccf:i=>shade(ir,i%2?.9:1.04),hint:add(c0,[-s*.3,0,0])});cone(o,add(c0,[s*.15,-.04,0]),[s,.3,0],.09,.024,shade(ir,1.15),MET(.5),k,4);
   legGuard(o,lerp(R['shinF'+S_],R['pawF'+S_],.0),lerp(R['shinF'+S_],R['pawF'+S_],.7),.06,s,ir,K('shinF'+S_),2);legGuard(o,lerp(R['shinB'+S_],R['pawB'+S_],.05),lerp(R['shinB'+S_],R['pawB'+S_],.7),.058,s,ir,K('shinB'+S_),0);
   for(let i=0;i<2;i++){const z=-.02-.1*i,[y,rx,ry]=ringAt(BOAR,z),p=[s*(rx+.04),y+.04,z];boneRod(o,p,add(p,[s*.02,-.14,0]),.014,c('tusk'),BOARKZ(z))}}
  for(const z of[-.05,.2]){const[y,rx,ry]=ringAt(BOAR,z),k=BOARKZ(z);loft(o,Array.from({length:9},(_,i)=>{const a=lr(PI*.15,-PI*1.15,i/8);return{c:[Math.cos(a)*(rx+.015),y+Math.sin(a)*(ry+.015),z],rx:.035,rz:.01,k,cc:lt,mt:LEATH}}),{n:4,side:[0,0,1],fwd:[0,1,0]})}}
 if(D.ice){const ic=c('ice');for(let i=0;i<D.ice;i++){const t=i/(D.ice-1),z=lr(-.35,.5,t),[y,rx,ry]=ringAt(BOAR,z),x=(i%2?1:-1)*rx*.15,L=lr(.1,.2,Math.sin(PI*lr(.1,.9,t)))*(1+.3*o.r());iceCluster(o,[x,y+ry*.88,z],[x*2,1,-.5],L,.03,ic,BOARKZ(z),3)}
  for(const s of[-1,1]){const S_=s>0?'R':'L';for(const f of['F','B']){const p=lerp(R['shin'+f+S_],R['paw'+f+S_],.2);iceCluster(o,add(p,[s*.05,0,-.02]),[s,.3,-.4],.09,.02,ic,K('shin'+f+S_),2)}
   iceCluster(o,[s*.14,.54,.62],[s,.2,-.5],.07,.018,ic,kh,2);for(const z of[-.15,.15]){const[y,rx,ry]=ringAt(BOAR,z);iceCluster(o,[s*rx*.95,y,z],[s,.2,0],.08,.02,ic,BOARKZ(z),2)}}}}
const BOARD={fam:'bear',rig:'boar',skel:'quad',h:1.3,dress:boar2};
DES.razorback=Object.assign({},BOARD,{gs:[.86,1,.84],zs:{c:.3,k:1.35},seed:2501,mane:16,maneL:1.1,charm:1,pal:{fur:'#6a4a34',under:'#5a3e2c',eye:'#c03a20',hoof:'#2e2622',snout:'#9a6a5a',tusk:'#e8e0c8',cord:'#a08a5c'}});
DES.warboar=Object.assign({},BOARD,{gs:[.86,1,.84],zs:{c:.3,k:1.35},seed:2511,h:1.35,mane:10,maneL:.7,armour:1,tuskL:1.1,pal:{fur:'#4a3a32',under:'#3e3028',eye:'#ff7a30',hoof:'#2a2420',snout:'#8a5a50',tusk:'#e0d6bc',iron:'#6a6c70',rivet:'#a0a09a',strap:'#5a3c28'}});
DES.frostboar=Object.assign({},BOARD,{gs:[.86,1,.84],zs:{c:.3,k:1.35},seed:2521,h:1.35,mane:10,maneL:.8,ice:12,pal:{fur:'#a6caf2',under:'#7aa2d6',eye:'#7ef2ff',hoof:'#7a94a8',snout:'#a8b8c4',tusk:'#f0f4f6',ice:'#a8dcf4'}});
/* ---- parts3e: worms (low drakes on four legs, a long spiked tail, a horned head with a gaping jaw): acid, magma and frost ---- */
SKEL.drake=mkSkel(['root','body','chest','neck','head','tail','tail2','tail3','tail4','legFL','shinFL','pawFL','legFR','shinFR','pawFR','legBL','shinBL','pawBL','legBR','shinBR','pawBR','jaw'],
 {body:'root',chest:'body',neck:'chest',head:'neck',tail:'body',tail2:'tail',tail3:'tail2',tail4:'tail3',legFL:'chest',shinFL:'legFL',pawFL:'shinFL',legFR:'chest',shinFR:'legFR',pawFR:'shinFR',legBL:'body',shinBL:'legBL',pawBL:'shinBL',legBR:'body',shinBR:'legBR',pawBR:'shinBR',jaw:'head'});
RIG.drake=(R=>{for(const s of['legF','shinF','pawF','legB','shinB','pawB']){const p=R[s+'R'];R[s+'L']=[-p[0],p[1],p[2]]}return R})({root:[0,0,0],body:[0,.56,-.18],chest:[0,.63,.22],neck:[0,.82,.44],head:[0,.92,.62],jaw:[0,.78,.7],tail:[0,.58,-.45],tail2:[-.04,.42,-.72],tail3:[-.25,.2,-.95],tail4:[-.5,.1,-1.12],
 legFR:[.27,.6,.24],shinFR:[.47,.36,.3],pawFR:[.53,.04,.38],legBR:[.27,.54,-.3],shinBR:[.47,.32,-.25],pawBR:[.53,.04,-.31]});
/* the body's rings along z [z, y, half-width, half-height] from the tip of the tail to the snout */
/* round 2: the worm's body after the acid worm's side and back views: a massive chest high at the shoulder, a short thick neck, a big head;
   the tail thick at the root, curling round to one side on the ground */
const DRAKE=[[-1.25,.06,.015,.012],[-1.15,.09,.06,.05],[-1.0,.15,.1,.085],[-.85,.3,.14,.12],[-.68,.43,.18,.17],[-.5,.54,.23,.22],[-.32,.61,.27,.27],[-.12,.63,.27,.3],[.08,.62,.28,.32],[.24,.66,.27,.32],[.36,.73,.25,.27],[.44,.81,.2,.22],[.52,.88,.22,.23],[.6,.94,.25,.24],[.68,.945,.24,.21],[.76,.925,.2,.16],[.84,.9,.155,.115],[.92,.885,.11,.08],[.98,.875,.06,.045],[1.0,.87,.03,.02]];
/* the tail sweeps round to one side */const DTX=z=>-.82*Math.pow(sm(-.5,-1.25,z),1.1);
const DRAKEKZ=z=>z<-1.05?K('tail4'):z<-.85?K('tail3','tail4',sm(-.95,-1.05,z)):z<-.6?K('tail2','tail3',sm(-.72,-.85,z)):z<-.4?K('tail','tail2',sm(-.45,-.62,z)):z<-.3?K('body','tail',sm(-.3,-.4,z)):z<.0?K('body'):z<.16?K('body','chest',sm(0,.16,z)):z<.36?K('chest'):z<.46?K('chest','neck',sm(.36,.46,z)):z<.52?K('neck'):z<.58?K('neck','head',sm(.52,.58,z)):K('head');
function drakeBody(o,D,c){const R=D.R,sk=c('skin'),bl=c('belly'),E=c('eye'),cw=c('claw'),sp=c('spike'),gl=c('glow'),kh=K('head'),kj=K('jaw'),dk=col('#1a1210'),te=c('tooth');
 o.tint=(cc,n)=>n[1]<-.3?mixc(cc,bl,sm(-.3,-.9,n[1])*.75):cc;
 const qb=sqr(2.2);loft(o,DRAKE.map(([z,y,rx,ry])=>({c:[DTX(z),y,z],rx,rz:ry,k:DRAKEKZ(z),cc:sk,mt:SKIN,pr:qb})),{n:12,side:[1,0,0],fwd:[0,1,0],cap0:.002,cap1:.004,j:.07});
 /* plates down the back and the tail, a spike on each */for(let i=0;i<(D.spines||18);i++){const t=i/((D.spines||18)-1),z=lr(.52,-1.15,t),[y,rx,ry]=ringAt(DRAKE,z),L=lr(.2,.1,t)*(1+.3*Math.sin(i*1.7))*(D.spL||1),k=DRAKEKZ(z),b0=[DTX(z),y+ry*.92,z];
  if(D.iceSp)iceCluster(o,b0,[0,1,-.5],L*1.3,.035*lr(1,.5,t),sp,k,2);else{loft(o,[{c:b0,rx:.04*lr(1,.45,t),rz:.06*lr(1,.45,t),k,cc:sp,mt:EYE},{c:add(b0,[0,L,-L*.5]),rx:.003,rz:.003,k,cc:shade(sp,1.15),mt:EYE}],{n:4,side:[1,0,0],fwd:[0,0,1]})}
  if(D.seam&&z>-1.2)box(o,xf([DTX(z),y+ry*.95,z],0,0,0),.03,.012,.09,gl,GLOW,k)}
 /* side spikes along the tail's edges */for(let i=0;i<8;i++){const z=lr(-.55,-1.15,i/7),[y,rx,ry]=ringAt(DRAKE,z),k=DRAKEKZ(z);for(const s of[-1,1]){const b=[DTX(z)+s*rx*.95,y+ry*.1,z];if(D.iceSp)crystal(o,b,[s,.3,-.4],.08,.018,sp,k);else cone(o,b,[s,.25,-.4],.07*lr(1,.5,i/7),.02,sp,EYE,k,4)}}
 /* scales: raised plates over the shoulders, the flanks and the haunches */for(let i=0;i<(D.plates||16);i++){const s=i%2?1:-1,z=lr(-.5,.35,o.r()),[y,rx,ry]=ringAt(DRAKE,z),a=lr(.2,1.1,o.r()),p=[s*Math.cos(a)*rx,y+Math.sin(a)*ry,z],k=DRAKEKZ(z);lump(o,xf(p,0,0,s*-a*.6),.06,.03,.06,6,shade(sk,1.06),SKIN,k,{flat:.6,j:.05})}
 /* glowing spots (acid) or cracks of fire (magma) on the flanks */if(D.spots)for(let i=0;i<D.spots;i++){const s=i%2?1:-1,z=lr(-.4,.3,o.r()),[y,rx,ry]=ringAt(DRAKE,z),a=lr(.3,.9,o.r()),p=[s*Math.cos(a)*(rx+.004),y+Math.sin(a)*(ry+.004),z],r=lr(.02,.04,o.r());lump(o,xf(p),r,r,r*.6,6,gl,GLOW,DRAKEKZ(z),{flat:.5})}
 if(D.cracks2)for(let i=0;i<D.cracks2;i++){const s=i%2?1:-1,z=lr(-.9,.5,o.r()),[y,rx,ry]=ringAt(DRAKE,z),a=lr(-.4,1.0,o.r()),p=[s*Math.cos(a)*(rx+.003),y+Math.sin(a)*(ry+.003),z],k=DRAKEKZ(z);box(o,xf(p,lr(-.6,.6,o.r()),s*a*.0,s*(PI/2-a)),.02,.01,lr(.09,.2,o.r()),gl,GLOW,k)}
 /* legs: bowed out from the body, thick at the shoulder and haunch, four claws */for(const s of[-1,1]){const S_=s>0?'R':'L';for(const f of['F','B']){const A=R['leg'+f+S_],Kn=R['shin'+f+S_],P=R['paw'+f+S_],kA='leg'+f+S_,kS='shin'+f+S_,kP='paw'+f+S_,th=f==='B'?1.12:1;
   loft(o,[{c:add(A,[s*-.06,-.01,0]),rx:.165*th,rz:.19*th,k:K(f==="B"?"body":"chest",kA,.4),cc:sk,mt:SKIN},{c:lerp(A,Kn,.4),rx:.17*th,rz:.16*th,k:K(kA),cc:sk,mt:SKIN},{c:Kn,rx:.125,rz:.125,k:K(kA,kS,.5),cc:sk,mt:SKIN},{c:lerp(Kn,P,.6),rx:.088,rz:.09,k:K(kS),cc:shade(sk,.95),mt:SKIN},{c:add(P,[0,.04,.02]),rx:.095,rz:.11,k:K(kS,kP,.6),cc:shade(sk,.9),mt:SKIN}],{n:7,j:.06});
   lump(o,xf(add(lerp(A,Kn,.45),[s*.06,.03,0])),.07,.05,.08,6,shade(sk,1.08),SKIN,K(kA),{flat:.5});if(D.iceSp)iceCluster(o,add(lerp(Kn,P,.3),[s*.05,0,-.03]),[s,.3,-.5],.1,.02,sp,K(kS),2);
   for(let i=0;i<4;i++){const x=lr(-.05,.05,i/3),b0=add(P,[x,0,.08]);loft(o,[{c:b0,rx:.016,rz:.016,k:K(kP),cc:shade(sk,.9),mt:SKIN},{c:add(b0,[x*.4,-.02,.05]),rx:.012,rz:.012,k:K(kP),cc:cw,mt:EYE},{c:add(b0,[x*.6,-.04,.08]),rx:.002,rz:.002,k:K(kP),cc:cw,mt:EYE}],{n:4})}}}
 /* the head: a heavy brow over glowing eyes, horns swept back (a pair of great ones, lesser behind), a frill of spikes down the cheeks */
 for(const s of[-1,1]){const z=.68,[y,rx,ry]=ringAt(DRAKE,z);box(o,xf([s*rx*.85,y+ry*.35,z],0,s*.5,s*.15),.034,.02,.016,dk,SKIN,kh);box(o,xf([s*(rx*.85+.004),y+ry*.35,z+.004],0,s*.5,s*.15),.024,.012,.016,E,GLOW,kh);
  box(o,xf([s*rx*.8,y+ry*.62,z-.01],-.3,s*.4,s*.25),.06,.02,.05,shade(sk,1.05),SKIN,kh);
  const h0=[s*.11,1.090,.6],H_=(D.hornL||1)*1.5;tube(o,[h0,add(h0,[s*.05,.1*H_,-.06*H_]),add(h0,[s*.09,.2*H_,-.16*H_]),add(h0,[s*.09,.26*H_,-.28*H_])],[.05,.04,.022,.002],c('horn'),EYE,kh,{n:5});
  const h1=[s*.18,1.030,.55];tube(o,[h1,add(h1,[s*.06,.06,-.06]),add(h1,[s*.1,.08,-.14])],[.025,.016,.002],c('horn'),EYE,kh,{n:4});
  for(let i=0;i<3;i++){const b=[s*(.15-.01*i),.72-.03*i,.72-.06*i];if(D.iceSp)crystal(o,b,[s,-.1,-.5],.08,.016,sp,kh);else cone(o,b,[s,-.1,-.6],.08,.02,sp,EYE,kh,4)}
  /* a spike or two between the horns */}
 if(D.iceSp)iceCluster(o,[0,1.150,.58],[0,1,-.3],.16,.034,sp,kh,3);else cone(o,[0,1.150,.58],[0,1,-.4],.12,.035,sp,EYE,kh,4);
 for(const s of[-1,1]){lump(o,xf([s*.11,1.050,.72],0,0,s*-.3),.085,.042,.095,10,shade(sk,1.06),SKIN,kh,{lit:1});lump(o,xf([s*.19,0.880,.64],0,s*.3,0),.05,.09,.1,10,shade(sk,.96),SKIN,kh,{lit:1});lump(o,xf([s*.08,0.990,.88]),.045,.03,.08,8,shade(sk,1.04),SKIN,kh,{lit:1})}
 /* the mouth: the upper jaw's teeth, the gaping lower jaw on its own bone with its own teeth, the tongue dark inside */
 {const z0=.72,z1=.96;for(let i=0;i<6;i++)for(const s of[-1,1]){const z=lr(z0,z1,i/5),[y,rx,ry]=ringAt(DRAKE,z),b=[s*rx*.8,y-ry*.7,z];cone(o,b,[0,-1,.1],.05*(i%2?.7:1),.012,te,EYE,kh,4)}
  loft(o,[{c:[0,0.740,.6],rx:.18,rz:.08,k:kj,cc:sk,mt:SKIN},{c:[0,0.680,.76],rx:.14,rz:.06,k:kj,cc:sk,mt:SKIN},{c:[0,0.630,.92],rx:.08,rz:.04,k:kj,cc:shade(sk,.95),mt:SKIN}],{n:7,cap1:.008,j:.05});
  box(o,xf([0,0.730,.78],.3,0,0),.18,.015,.27,col('#4a1a18'),SKIN,kj);for(let i=0;i<5;i++)for(const s of[-1,1]){const z=lr(.7,.9,i/4),b=[s*lr(.12,.06,i/4),lr(.73,.67,i/4),z];cone(o,b,[0,1,.1],.045*(i%2?.7:1),.011,te,EYE,kj,4)}
  if(D.drool){const dc=c('glow');for(const[x,z,l]of[[.04,.9,.16],[-.06,.84,.22],[.0,.94,.12]]){tube(o,[[x,.6,z],[x,.6-l*.6,z+.01],[x,.6-l,z+.01]],[.012,.008,.004],dc,GLOW,kj,{n:4});lump(o,xf([x,.6-l,z+.01]),.014,.02,.014,5,dc,GLOW,kj)}}}
 o.tint=null}
const DRAKED={fam:'bear',rig:'drake',skel:'drake',h:1.25,dress:drakeBody};
DES.acidworm=Object.assign({},DRAKED,{gs:[1.08,1.0,1.0],zs:{c:.22,k:1.75,z1:-.55},spL:1.7,seed:2601,spines:20,spots:10,drool:1,pal:{skin:'#5e6a44',belly:'#7a7a52',eye:'#c8f040',claw:'#2e2a22',spike:'#4a5236',horn:'#4a4a36',tooth:'#e6e0c8',glow:'#8ef040'}});
DES.magmaworm=Object.assign({},DRAKED,{gs:[1.08,1.0,1.0],zs:{c:.22,k:1.75,z1:-.55},spL:1.7,seed:2611,spines:20,cracks2:58,seam:1,spL:1.1,pal:{skin:'#3a302c',belly:'#2e2624',eye:'#ffa030',claw:'#241c18',spike:'#3e322c',horn:'#4a3a30',tooth:'#e8d8c0',glow:'#ff6a1a'}});
DES.frostworm=Object.assign({},DRAKED,{gs:[1.08,1.0,1.0],zs:{c:.22,k:1.75,z1:-.55},spL:1.7,seed:2621,spines:16,iceSp:1,hornL:1.1,pal:{skin:'#88b6ea',belly:'#b6d6f6',eye:'#7ef2ff',claw:'#7a94a8',spike:'#a8dcf4',horn:'#c8e4f4',tooth:'#f0f4f6',glow:'#7ef2ff'}});
/* ---- parts3f: bog-slugs (a long foot trailing behind, the fore-body reared up under a shell or a hide of boils, eye-stalks, a trunk
   and tusks for a mouth): the marsh slug, the blighted slug and the cavern slug ---- */
SKEL.slug=mkSkel(['root','body','tail','front','head','jaw'],{body:'root',tail:'body',front:'body',head:'front',jaw:'head'});
RIG.slug={root:[0,0,0],body:[0,.3,-.2],tail:[0,.12,-.65],front:[0,.55,.12],head:[0,.88,.3],jaw:[0,.8,.38]};
/* round 4: the body arches up into a hump over the middle and bows forward and down to the face, as the sheets draw it */
const SLUGP=[[-1.05,.04,.03,.02],[-.85,.08,.12,.07],[-.6,.15,.2,.13],[-.36,.24,.27,.21],[-.14,.35,.31,.29],[.02,.48,.32,.33],[.1,.62,.3,.31],[.16,.75,.27,.27],[.22,.85,.24,.22],[.28,.91,.2,.18],[.34,.92,.15,.13],[.38,.9,.08,.07]];
/* the direction along the spine at t, and the back's side of it (away from the belly) */
const slugTan=t=>{const a=slugAt(Math.max(0,t-.02)).c,b=slugAt(Math.min(1,t+.02)).c;return nrm(sub(b,a))},slugBack=t=>{const g=slugTan(t);return nrm([0,g[2],-g[1]])};
const slugRX=z=>{const P=SLUGP;if(z<=P[0][0])return P[0][2];for(let i=0;i<P.length-1;i++)if(z<=P[i+1][0]){const u=(z-P[i][0])/(P[i+1][0]-P[i][0]);return lr(P[i][2],P[i+1][2],u)}return P[P.length-1][2]};
/* the body's spine from the tail's tip (t=0) up into the reared head (t=1): centre, half-width, half-height */
function slugAt(t){const P=SLUGP;
 const f=t*(P.length-1),i=Math.min(P.length-2,Math.floor(f)),u=f-i,a=P[i],b=P[i+1];return{c:[0,lr(a[1],b[1],u),lr(a[0],b[0],u)],rx:lr(a[2],b[2],u),ry:lr(a[3],b[3],u)}}
const SLUGK=t=>t<.25?K('tail'):t<.42?K('tail','body',sm(.25,.42,t)):t<.55?K('body'):t<.68?K('body','front',sm(.55,.68,t)):t<.8?K('front'):t<.86?K('front','head',sm(.8,.86,t)):K('head');
function slugBody(o,D,c){const R=D.R,sk=c('skin'),bl=c('belly'),E=c('eye'),gl=c('glow'),sp=c('spike'),kh=K('head'),kj=K('jaw'),dk=col('#141210'),N=16;
 o.tint=(cc,n)=>n[1]<-.4?mixc(cc,bl,sm(-.4,-.9,n[1])*.6):cc;
 const L=[];for(let i=0;i<=N;i++){const t=i/N,s=slugAt(t);L.push({c:s.c,rx:s.rx,rz:s.ry,k:SLUGK(t),cc:shade(sk,i%2?.97:1.02),mt:SKIN})}loft(o,L,{n:12,cap0:.004,cap1:.01,j:.06});
 /* the sole: flat along the ground under the whole body, its rim frilled, little spines along it */{const F=[];for(let i=0;i<=12;i++){const z=lr(-1.02,.36,i/12),rx=Math.max(.03,slugRX(Math.min(z,.25))*1.12+.03);F.push({c:[0,.035,z],rx,rz:.035,k:z<-.4?K('tail'):z<0?K('tail','body',sm(-.4,0,z)):K('body'),cc:bl,mt:SKIN})}
  loft(o,F,{n:12,side:[1,0,0],fwd:[0,1,0],cap0:.002,cap1:.002,j:.05});for(const sd of[-1,1])for(let i=1;i<12;i++){const f=F[i];cone(o,[sd*f.rx,.04,f.c[2]],[sd*.5,1,0],.045,.011,sp,EYE,f.k,4)}}
 /* the shell or the hide over the back and the reared front: a dome of plates with a spined ridge */
 if(D.shell){const sh=c('shell'),Rw=[];for(let i=0;i<=7;i++){const t=lr(.5,.98,i/7),s=slugAt(t),nb=slugBack(t),row=[];for(let j=0;j<=10;j++){const a=lr(-.3,PI+.3,j/10),c_=Math.cos(a),sn=Math.sin(a);row.push(add(s.c,add([c_*(s.rx+.05)*1.14,0,0],mul(nb,sn*(s.ry+.05)+.02))))}Rw.push(row)}
  rows(o,Rw,sh,EYE,p=>SLUGK(cl((p[2]+1.05)/1.35,0,1)),{ccf:i=>mixc(shade(sh,i%2?.92:1.04),c('shellB'),i%3===0?.4:0),hint:[0,.5,0]});
  /* the rim of the shell, a lip standing out over the face */for(let j=0;j<=10;j+=2){const a=lr(-.3,PI+.3,j/10),s=slugAt(.98),nb=slugBack(.98);lump(o,xf(add(add(s.c,[Math.cos(a)*(s.rx+.06)*1.14,0,0]),add(mul(nb,Math.sin(a)*(s.ry+.05)+.02),[0,0,.03]))),.03,.02,.03,5,shade(sh,.85),EYE,kh)}}
 for(let i=0;i<(D.ridge||12);i++){const t=lr(.2,.86,i/((D.ridge||12)-1)),s=slugAt(t),nb=slugBack(t),up=nrm(add(nb,[0,.4,-.4])),b=add(s.c,mul(nb,s.ry+(D.shell&&t>.48?.08:0)));cone(o,b,up,lr(.07,.16,Math.sin(PI*lr(.1,.9,(t-.2)/.64)))*(D.spL||1),.022,sp,EYE,SLUGK(t),4)}
 /* boils (blighted) or studs and glowing pores (cavern) */if(D.boils)for(let i=0;i<D.boils;i++){const t=lr(.3,.88,o.r()),s=slugAt(t),a=lr(-.1,PI+.1,o.r()),p=[Math.cos(a)*s.rx,s.c[1]+Math.sin(a)*s.ry,s.c[2]],r=lr(.03,.065,o.r());lump(o,xf(p),r,r,r*.7,8,c('boil'),EYE,SLUGK(t),{lit:1});lump(o,xf(add(p,[0,r*.4,0])),r*.5,r*.4,r*.4,6,shade(c('boil'),1.2),EYE,SLUGK(t))}
 if(D.studs)for(let i=0;i<D.studs;i++){const t=lr(.35,.9,o.r()),s=slugAt(t),a=lr(.3,PI-.3,o.r()),p=[Math.cos(a)*s.rx,s.c[1]+Math.sin(a)*s.ry,s.c[2]];lump(o,xf(p),.03,.03,.022,6,shade(sk,.9),EYE,SLUGK(t),{flat:.5})}
 if(D.pores)for(let i=0;i<D.pores;i++){const t=lr(.2,.85,o.r()),s=slugAt(t),a=lr(-.2,PI+.2,o.r()),p=[Math.cos(a)*(s.rx+.003),s.c[1]+Math.sin(a)*(s.ry+.003),s.c[2]];lump(o,xf(p),.016,.016,.01,5,gl,GLOW,SLUGK(t))}
 /* the face: eyes under the shell's lip, four eye-stalks with balls on top, a trunk hanging and curling, two tusks either side */
 {const s=slugAt(.9),c0=s.c,zf=.43;for(const sd of[-1,1]){box(o,xf([sd*.075,c0[1]+.03,zf-.02],0,sd*.3,0),.024,.018,.01,E,GLOW,kh);
   for(const[x,h,z]of[[.05,.14,0],[.11,.11,-.03]]){const b=[sd*x,c0[1]+s.ry*1.05,c0[2]-.04+z],tp=add(b,[sd*.05,h,.06]);tube(o,[b,lerp(b,tp,.5),tp],[.016,.012,.01],c('stalk'),SKIN,kh,{n:4});lump(o,xf(tp),.022,.022,.022,6,D.stalkGlow?gl:c('stalk'),D.stalkGlow?GLOW:SKIN,kh)}
   /* tusks (mandibles) curving down and in */const t0=[sd*.09,c0[1]-.06,zf-.04];tube(o,[t0,add(t0,[sd*.05,-.1,.08]),add(t0,[sd*.0,-.22,.12]),add(t0,[-sd*.03,-.28,.08])],[.028,.022,.014,.002],c('tusk'),EYE,kj,{n:5})}
  if(D.trunk){const t0=[0,c0[1]-.03,zf],P=[t0,add(t0,[0,-.08,.1]),add(t0,[0,-.2,.16]),add(t0,[0,-.32,.14]),add(t0,[0,-.38,.18])];tube(o,P,[.05,.045,.04,.035,.04],c('trunk'),SKIN,kj,{n:7,ccf:i=>shade(c('trunk'),i%2?.9:1.04)});
   lump(o,xf(add(P[4],[0,-.01,.01])),.03,.012,.03,6,dk,SKIN,kj);if(D.drip){tube(o,[add(P[4],[0,-.02,.01]),add(P[4],[0,-.12,.01])],[.012,.004],gl,GLOW,kj,{n:4});lump(o,xf(add(P[4],[0,-.13,.01])),.014,.02,.014,5,gl,GLOW,kj)}}
  if(D.tentacles)for(let i=0;i<5;i++){const x=lr(-.07,.07,i/4),t0=[x,c0[1]-.04,zf],l=lr(.2,.3,1-Math.abs(x)/.07);tube(o,[t0,add(t0,[x*.8,-l*.4,.08]),add(t0,[x*1.4,-l*.8,.1]),add(t0,[x*1.8,-l,.04])],[.022,.018,.012,.003],c('trunk'),SKIN,kj,{n:5})}}
 o.tint=null}
const SLUGD={fam:'bear',rig:'slug',skel:'slug',h:1.4,gs:[1.15,1,.84],dress:slugBody};
DES.marshslug=Object.assign({},SLUGD,{seed:2701,shell:1,trunk:1,ridge:18,spL:1.3,pal:{skin:'#7a7a44',belly:'#a89a6a',eye:'#c03a20',glow:'#a0e040',spike:'#a08a5a',shell:'#4a8a7a',shellB:'#7a5a3a',stalk:'#4a3a2e',tusk:'#b88a7a',trunk:'#a07a6a'}});
DES.blightslug=Object.assign({},SLUGD,{seed:2711,trunk:1,drip:1,ridge:10,spL:1.3,boils:22,pal:{skin:'#4e5a32',belly:'#6a4a4a',eye:'#ffb030',glow:'#c8e040',spike:'#c8b890',boil:'#b8b840',stalk:'#3a3226',tusk:'#d8c8a0',trunk:'#7a5a4a'}});
DES.cavernslug=Object.assign({},SLUGD,{seed:2721,tentacles:1,stalkGlow:1,ridge:12,studs:20,pores:26,pal:{skin:'#c8d4e4',belly:'#b4c0d4',eye:'#7ef2ff',glow:'#7ee8ff',spike:'#a8d8f0',stalk:'#c8ccd8',tusk:'#c8b8c8',trunk:'#c8b0c0'}});
/* the slug's own way of moving: the body swells and slackens in a wave as it crawls, the tail sways, the reared front rocks back to wind up and
   lunges down to strike, the mouth opens; in death it settles flat */
function slugAnim3(g,dt,e,run,now){const u=g.userData,B=u.bones;if(!B||!B.front)return;dt=Math.min(dt,.05);const t=now*.001+(u.seed||0),k=1-Math.exp(-dt*8),st=e.st,
  wv=run>.05?Math.sin(t*4.5):Math.sin(t*1.2)*.3,fr=st==='wind'?-.32:st==='strike'?.28:0,hd=st==='wind'?-.18:st==='strike'?.3:0,jw=st==='wind'?.45:st==='strike'?.15:.05+.04*Math.sin(t*2);
 B.front.rotation.x+=(fr+.05*wv-B.front.rotation.x)*k;B.head.rotation.x+=(hd+.05*Math.sin(t*1.7)-B.head.rotation.x)*k;if(B.jaw)B.jaw.rotation.x+=(jw-B.jaw.rotation.x)*k;
 B.tail.rotation.y=Math.sin(t*3)*(run>.05?.16:.05);B.body.scale.set(1-.03*wv,1+.04*wv,1+.06*wv);
 const ys=st==='dead'?Math.max(.4,B.root.scale.y-dt*.8):1;B.root.scale.set(1,ys,1)}
/* ---- parts3g: things worn over the player's body that its armour set lacks, built in the head bone's own frame (y up, z forward, the head's
   centre about [0,.11,.02], its crown about .24 up): a wolf's head over the hood, a patch over the left eye, a wrapped head-cloth, horns on a helm ---- */
const FX3={};
FX3.wolf=(o,p)=>{const k=[0],fu=col(p.fur||'#7a7268'),dk=shade(fu,.7),te=col('#ece6d6');
 /* a wolf's skull over the crown, its muzzle out over the brow, nose a little down */
 loft(o,[{c:[0,.225,-.1],rx:.11,rz:.07,k,cc:dk,mt:FUR},{c:[0,.275,-.02],rx:.125,rz:.085,k,cc:fu,mt:FUR},{c:[0,.29,.07],rx:.115,rz:.08,k,cc:fu,mt:FUR},{c:[0,.275,.15],rx:.075,rz:.062,k,cc:shade(fu,1.05),mt:FUR},{c:[0,.255,.215],rx:.056,rz:.06,k,cc:shade(fu,1.02),mt:FUR},{c:[0,.243,.27],rx:.042,rz:.05,k,cc:shade(fu,.95),mt:FUR},{c:[0,.236,.3],rx:.024,rz:.03,k,cc:shade(fu,.9),mt:FUR}],{n:8,side:[1,0,0],fwd:[0,1,0],cap0:.01,cap1:.004});
 lump(o,xf([0,.252,.302]),.026,.022,.018,8,col('#1e1a18'),EYE,k,{lit:1});
 /* the lower jaw, open a little under the muzzle */loft(o,[{c:[0,.2,.14],rx:.045,rz:.02,k,cc:dk,mt:FUR},{c:[0,.19,.22],rx:.032,rz:.016,k,cc:dk,mt:FUR},{c:[0,.188,.265],rx:.016,rz:.008,k,cc:dk,mt:FUR}],{n:6});
 /* the brow ridge over the eyes */lump(o,xf([0,.315,.1]),.085,.028,.06,8,shade(fu,1.08),FUR,k);
 for(const s of[-1,1]){lump(o,xf([s*.066,.288,.155],0,s*.5,0),.016,.01,.008,6,col('#d8b860'),GLOW,k);
  /* ears up and a little back */loft(o,[{c:[s*.072,.33,.03],rx:.04,rz:.02,k,cc:fu,mt:FUR},{c:[s*.085,.39,.015],rx:.024,rz:.012,k,cc:fu,mt:FUR},{c:[s*.092,.445,0],rx:.002,rz:.002,k,cc:dk,mt:FUR}],{n:4,side:[1,0,0],fwd:[0,0,1]});
  lump(o,xf([s*.075,.36,.035]),.016,.03,.006,6,col('#5a4a44'),SKIN,k);
  /* the upper fangs, hanging at the muzzle's front and over the brow */
  loft(o,[{c:[s*.026,.215,.275],rx:.009,rz:.009,k,cc:te,mt:EYE},{c:[s*.027,.175,.28],rx:.001,rz:.001,k,cc:te,mt:EYE}],{n:4});
  loft(o,[{c:[s*.045,.235,.24],rx:.007,rz:.007,k,cc:te,mt:EYE},{c:[s*.047,.2,.245],rx:.001,rz:.001,k,cc:te,mt:EYE}],{n:4});
  /* the pelt's cheeks and jaws hang beside the face */
  loft(o,[{c:[s*.11,.24,.08],rx:.02,rz:.05,k,cc:fu,mt:FUR},{c:[s*.12,.15,.05],rx:.016,rz:.04,k,cc:dk,mt:FUR},{c:[s*.115,.05,.03],rx:.006,rz:.016,k,cc:dk,mt:FUR}],{n:5})}
 /* the pelt down the back of the head to the shoulders */loft(o,[{c:[0,.24,-.1],rx:.11,rz:.05,k,cc:fu,mt:FUR},{c:[0,.12,-.14],rx:.13,rz:.05,k,cc:dk,mt:FUR},{c:[0,0,-.15],rx:.14,rz:.04,k,cc:dk,mt:FUR}],{n:6})};
FX3.patch=(o,p)=>{const k=[0],cc=col(p.c||'#1e1a18'),n=18,R_=[];for(let j=0;j<=n;j++){const a=j/n*TAU,c=Math.cos(a),s=Math.sin(a);R_.push({c:[c*.115,.125+(s>0?-.015:.02)+(c>0?.008:-.004),.02+s*.122],rx:.006,rz:.006,k,cc,mt:LEATH})}loft(o,R_,{n:4});
 lump(o,xf([-.042,.092,.158],0,-.28,0),.032,.026,.012,8,cc,LEATH,k,{flat:.6})};
FX3.turban=(o,p)=>{const k=[0],cc=col(p.c||'#b04a30');for(let i=0;i<3;i++){const y=.15+i*.03,r=.128-.012*i,rz=r*1.1,P=[];for(let j=0;j<=16;j++){const a=j/16*TAU+i*.4;P.push({c:[Math.cos(a)*r,y+.012*Math.sin(a+i)+(Math.sin(a)>0?-.008:.006),.012+Math.sin(a)*rz],rx:.017,rz:.017,k,cc:shade(cc,(i%2?.9:1.04)),mt:CLOTH})}loft(o,P,{n:5})}
 lump(o,xf([0,.235,.01]),.095,.04,.105,12,shade(cc,1.06),CLOTH,k,{lit:1});lump(o,xf([0,.19,-.13]),.035,.03,.03,8,shade(cc,.88),CLOTH,k);
 loft(o,[{c:[0,.17,-.14],rx:.04,rz:.012,k,cc:shade(cc,.9),mt:CLOTH},{c:[0,.06,-.17],rx:.036,rz:.01,k,cc:shade(cc,.85),mt:CLOTH}],{n:4,side:[1,0,0],fwd:[0,0,-1]});
 /* a small curled knot of cloth at the brow */loft(o,[{c:[0,.22,.13],rx:.016,rz:.014,k,cc:shade(cc,1.1),mt:CLOTH},{c:[0,.27,.13],rx:.012,rz:.012,k,cc:shade(cc,1.1),mt:CLOTH},{c:[0,.3,.1],rx:.008,rz:.008,k,cc:shade(cc,1.05),mt:CLOTH},{c:[0,.29,.075],rx:.003,rz:.003,k,cc,mt:CLOTH}],{n:5});
 if(p.gem){const g=col(p.gem);lump(o,xf([0,.185,.15]),.02,.022,.01,8,g,MET(.6),k);lump(o,xf([0,.185,.158]),.009,.01,.006,6,col('#c84030'),EYE,k)}};
FX3.horns=(o,p)=>{const k=[0],cc=col(p.c||'#b08a42'),mt=MET(.55);
 /* a short spike on the crown, and two horns swept out from the helm's sides and up, their tips turning in */
 loft(o,[{c:[0,.26,.03],rx:.02,rz:.016,k,cc,mt},{c:[0,.33,.04],rx:.012,rz:.01,k,cc,mt},{c:[0,.38,.045],rx:.002,rz:.002,k,cc:shade(cc,1.1),mt}],{n:5});
 for(const s of[-1,1]){const b=[s*.11,.2,.0];loft(o,[{c:b,rx:.026,rz:.02,k,cc:shade(cc,.9),mt},{c:add(b,[s*.06,.035,0]),rx:.022,rz:.018,k,cc,mt},{c:add(b,[s*.1,.1,0]),rx:.017,rz:.014,k,cc,mt},{c:add(b,[s*.105,.18,.005]),rx:.012,rz:.01,k,cc,mt},{c:add(b,[s*.08,.245,.01]),rx:.007,rz:.006,k,cc:shade(cc,1.08),mt},{c:add(b,[s*.045,.275,.015]),rx:.001,rz:.001,k,cc:shade(cc,1.12),mt}],{n:6})}};
FX3.w=(o,p)=>{const f={scimitar:wScimitar,dagger:wDagger,spear:wSpear,bow:wBow,axe:wAxe,club:wClub,polearm:wPolearm,sword:wSword}[p.w]||W2[p.w]||wSword;f(o,p.opt||{})};
/* ---- worn over the chest, in the chest bone's frame (y up from the chest joint; the neck's base about .25 up, the shoulder joints about
   [±.155,.185,0], the waist about .27 down; z forward) ---- */
/* a shaggy pelt over the shoulders: a mantle from the neck out over the shoulders, its edge in layers of hanging tufts */
FX3.pelt=(o,p)=>{const k=[0],fu=col(p.fur||'#7a6a52'),dk=shade(fu,.75),S=p.s||1,back=p.back===undefined?.12:p.back,front=p.front===undefined?.05:p.front,n=16;
 const ring=(y,rx,rz,dy)=>Array.from({length:n+1},(_,j)=>{const a=j/n*TAU,c=Math.cos(a),sn=Math.sin(a),drop=sn<0?-back*(-sn):-front*sn;return{c:[c*rx*S,y+(dy||0)*drop/.12,.0+sn*rz*S+(sn<0?-.01:.01)],rx:.0001,rz:.0001,k,cc:fu,mt:FUR}});
 const R0=ring(.255,.1,.09),R1=ring(.21,.19,.15),R2=ring(.13,.255,.185,.06);
 rows(o,[R0.map(r=>r.c),R1.map(r=>r.c),R2.map(r=>r.c)],fu,FUR,()=>k,{hint:[0,0,0]});
 for(let L=0;L<3;L++){const m=L===0?n*2:n+4;for(let j=0;j<m;j++){const a=(j+.5*L)/m*TAU,c=Math.cos(a),sn=Math.sin(a),t=L/2,rx=lr(.255,.2,t)*S,rz=lr(.185,.15,t)*S,y=lr(.13,.2,t)+(sn<0?-back*(-sn):-front*sn)*(L===0?.5:.2);
   const b=[c*rx,y,sn*rz+(sn<0?-.01:.01)],out=nrm([c,0,sn*.8]),l=lr(.11,.07,t)*(.8+.4*Math.abs(Math.sin(j*2.3)))*(p.len||1),d=nrm(add(mul(out,.45),[0,-1,0]));
   cone(o,b,d,l,lr(.035,.03,t),shade(L%2?dk:fu,.95+.1*Math.sin(j*1.7)),FUR,k,4)}}};
/* belts crossing the breast (and back), buckled where they meet */
FX3.straps=(o,p)=>{const k=[0],le=col(p.c||'#4a3020'),bk=col(p.b||'#a8a8a2'),W=p.w||1,one=p.one;
 const path=(s)=>{const P=[];for(let i=0;i<=10;i++){const t=i/10,x=lr(-s*.17,s*.17,t)*W,y=lr(.2,-.24,t),fz=.125+.025*Math.sin(PI*t)-.02*Math.pow(Math.abs(x)/.17,2);P.push([x,y,fz])}return P};
 for(const s of(one?[1]:[1,-1])){const F=path(s);loft(o,F.map(c=>({c,rx:.024,rz:.005,k,cc:le,mt:LEATH})),{n:4,side:[1,0,0],fwd:[0,0,1]});
  const Bk=F.map(([x,y,z])=>[x,y,-(z-.01)]);loft(o,Bk.map(c=>({c,rx:.024,rz:.005,k,cc:shade(le,.9),mt:LEATH})),{n:4,side:[1,0,0],fwd:[0,0,1]});
  /* over the shoulder */loft(o,[{c:F[0],rx:.024,rz:.005,k,cc:le,mt:LEATH},{c:[F[0][0]*1.05,.245,0],rx:.024,rz:.005,k,cc:le,mt:LEATH},{c:Bk[0],rx:.024,rz:.005,k,cc:le,mt:LEATH}],{n:4,side:[1,0,0],fwd:[0,1,0]})}
 if(!one){lump(o,xf([0,-.02,.152]),.03,.03,.01,6,bk,MET(.6),k,{flat:.6});lump(o,xf([0,-.02,-.14]),.026,.026,.01,6,bk,MET(.6),k,{flat:.6})}
 for(let i=1;i<10;i+=3){const P=path(1)[i];lump(o,xf([P[0],P[1],P[2]+.004]),.008,.008,.004,5,bk,MET(.6),k)}};
/* a quiver of arrows on the back, slung from the right shoulder to the left hip */
FX3.quiver=(o,p)=>{const k=[0],le=col(p.c||'#5a3c28'),dk=shade(le,.7),X=xf([.04,.08,-.17],-.15,0,-.45);
 loft(o,[{c:X([0,-.28,0]),rx:.045,rz:.04,k,cc:dk,mt:LEATH},{c:X([0,.1,0]),rx:.05,rz:.045,k,cc:le,mt:LEATH},{c:X([0,.14,0]),rx:.054,rz:.048,k,cc:dk,mt:LEATH}],{n:8,cap0:.01});
 for(let i=0;i<6;i++){const a=i/6*TAU,b=X([Math.cos(a)*.025,.12,Math.sin(a)*.022]),t=X([Math.cos(a)*.03,.27+.02*(i%2),Math.sin(a)*.026]);loft(o,[{c:b,rx:.005,rz:.005,k,cc:col('#8a6a48'),mt:LEATH},{c:t,rx:.005,rz:.005,k,cc:col('#8a6a48'),mt:LEATH}],{n:3});
  lump(o,xf(t),.012,.024,.004,4,col(i%2?'#d8d0c0':'#9a3a2a'),CLOTH,k)}};
/* a cloth over the nose and mouth, tied behind (head bone's frame) */
FX3.mask=(o,p)=>{const k=[0],cc=col(p.c||'#7a6a52'),Rw=[];for(const[y,r,z]of[[.096,1,.0],[.06,1.02,.008],[.025,.96,.0],[-.008,.86,-.01]]){const row=[];for(let j=0;j<=10;j++){const a=lr(-1.75,1.75,j/10),c=Math.sin(a),sn=Math.cos(a);row.push([c*.096*r,y,.018+sn*.128*r+z])}Rw.push(row)}
 rows(o,Rw,cc,CLOTH,()=>k,{hint:[0,.05,0],ccf:i=>shade(cc,i%2?.92:1.04)});loft(o,Array.from({length:9},(_,i)=>{const a=lr(1.75,TAU-1.75,i/8);return{c:[Math.sin(a)*.1,.09,.012+Math.cos(a)*.115],rx:.008,rz:.008,k,cc:shade(cc,.85),mt:CLOTH}}),{n:4});
 lump(o,xf([0,.09,-.105]),.025,.02,.02,6,shade(cc,.85),CLOTH,k);loft(o,[{c:[.01,.085,-.11],rx:.02,rz:.005,k,cc:shade(cc,.85),mt:CLOTH},{c:[.02,.0,-.15],rx:.016,rz:.004,k,cc:shade(cc,.8),mt:CLOTH}],{n:4,side:[1,0,0],fwd:[0,0,-1]})};
function fx3(kind,mat,p){const o=Mk(77);FX3[kind](o,p||{});const m=o.mesh(mat);m.userData.tris=o.count();return m}
/* ---------------- the build ---------------- */
function zsMap(z,Z){if(z>=Z.c)return z;if(Z.z1===undefined||z>=Z.z1)return Z.c+(z-Z.c)*Z.k;return Z.c+(Z.z1-Z.c)*Z.k+(z-Z.z1)}
function zsGeo(g,Z){if(!Z)return g;const P=g.attributes.position;for(let i=0;i<P.count;i++)P.setZ(i,zsMap(P.getZ(i),Z));P.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g}
function zsRig(R,Z){if(!Z)return R;const o={};for(const n in R){const p=R[n];o[n]=[p[0],p[1],zsMap(p[2],Z)]}return o}
function bonesOf(R,S){S=S||SKEL.man;const B={};for(const n of S.BN){const b=new T.Bone();b.name=n;B[n]=b;const p=R[n],pp=n==='root'?[0,0,0]:R[S.BP[n]];b.position.set(p[0]-pp[0],p[1]-pp[1],p[2]-pp[2])}for(const n in S.BP)B[S.BP[n]].add(B[n]);return B}
function weapon(kind,seed,mat,opt={}){const w=Mk(seed);if(kind==='scimitar')wScimitar(w,opt);else if(kind==='dagger')wDagger(w,opt);else if(kind==='spear')wSpear(w,opt);else if(kind==='bow')wBow(w,opt);else if(kind==='shield')wShield(w,opt);else if(kind==='axe')wAxe(w,opt);else if(kind==='cleaver')wCleaver(w,opt);else if(kind==='club')wClub(w,opt);else if(kind==='polearm')wPolearm(w,opt);else if(W2[kind])W2[kind](w,opt);else wSword(w,opt);const m=w.mesh(mat);m.userData.tris=w.count();return m}
const GEOC={};
/* v11.26: what a design holds is the same for every one of its kind: shaped once, the shape shared */
const HELD={};function held(id,mat,mk){const h=HELD[id];if(h){const m=h.clone();m.material=mat;m.userData.tris=h.userData.tris;return m}const m=mk();HELD[id]=m.clone();HELD[id].userData.tris=m.userData.tris;return m}
/* v11.26: a design's body. shape(key) gives its bare numbers (the helper beside the page, shape.js, asks for them); put(key,R) lays such numbers in, as if the
   body had been shaped here. d.bz_: how far behind the chest a shield on the back rides, from the trunk's own shape */
function bodyOf(D,S,c){const o=Mk(D.seed);if(D.skel==='quad'||D.skel==='drake'){o.axis='z';o.axisY=.62}else if(D.skel==='slug'){o.axis='z';o.axisY=.3}else if(D.skel==='spider'){o.axis='z';o.axisY=D.R.body[1]}else if(D.skel==='bird'){o.axis='z';o.axisY=0}CBI=S.BI;try{D.dress(o,D,c)}finally{CBI=BI}if(G.MOB3_AO!==0)o.bake(D.aoR||(D.skel==='bird'?.05:.09));return{geo:zsGeo(o.geo(),D.zs),n:o.count(),D}}
const backZ=D=>D.back==='shield'?(D.trunk?D.trunk(D.R.chest[1]+.05)[1]*1.12+.035:.215):0;
function shape(key){const D0=DES[key];if(!D0)return null;const D=Object.assign({},D0,{R:RIG[D0.rig]}),S=SKEL[D.skel||'man'],q=bodyOf(D,S,k=>col(D.pal[k])),A=q.geo.attributes,b=q.geo.boundingBox,s=q.geo.boundingSphere,d={bz_:backZ(q.D)};
 /* what the dressing added to the design itself (the size of its hand, where it grips) */for(const k in q.D){const v=q.D[k];if(k!=='R'&&v!==D0[k]&&(typeof v==='number'||typeof v==='string'||typeof v==='boolean'||(Array.isArray(v)&&v.length<8&&v.every(x=>typeof x==='number'))))d[k]=v}
 return{p:A.position.array,c:A.color.array,mt:A.mt.array,si:A.skinIndex.array,sw:A.skinWeight.array,nr:A.normal.array,n:q.n,d,ap:D0.skel?null:[atkKey(D0),atkPoses(D0)],bb:[b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z],bs:[s.center.x,s.center.y,s.center.z,s.radius]}}
function put(key,R){if(GEOC[key]||!R)return;if(R.geo){GEOC[key]={geo:R.geo,n:R.n,D:R.d||{}};if(R.ap)ATKC[R.ap[0]]=R.ap[1];return}const g=new T.BufferGeometry(),n=R.p.length/3,A=(k,a,q)=>g.setAttribute(k,new T.BufferAttribute(a,q));A('position',R.p,3);A('color',R.c,3);A('mt',R.mt,1);A('v2f',new Float32Array(n),1);A('wuv',new Float32Array(n*2),2);A('skinIndex',R.si,4);A('skinWeight',R.sw,4);A('normal',R.nr,3);
 g.boundingBox=new T.Box3(new T.Vector3(R.bb[0],R.bb[1],R.bb[2]),new T.Vector3(R.bb[3],R.bb[4],R.bb[5]));g.boundingSphere=new T.Sphere(new T.Vector3(R.bs[0],R.bs[1],R.bs[2]),R.bs[3]);GEOC[key]={geo:g,n:R.n,D:R.d};if(R.ap&&!ATKC[R.ap[0]])ATKC[R.ap[0]]=R.ap[1]}
function build(key,mat){const D0=DES[key];if(!D0||D0.t7&&!GEOC[key])return null;const D=Object.assign({},D0,{R:D0.R7||RIG[D0.rig]}),S=SKEL[D.skel||'man'],c=k=>col(D.pal[k]);let gc=GEOC[key];
 if(!gc){gc=GEOC[key]=bodyOf(D,S,c)}
 Object.assign(D,gc.D);const o={count:()=>gc.n};
 const geo=gc.geo,B=bonesOf(zsRig(D.R,D.zs),S),sm_=new T.SkinnedMesh(geo,mat);sm_.castShadow=true;sm_.frustumCulled=false;if(!geo.boundingSphere)geo.computeBoundingSphere();sm_.boundingSphere=geo.boundingSphere.clone();sm_.add(B.root);sm_.updateMatrixWorld(true);sm_.bind(new T.Skeleton(S.BN.map(n=>B[n])));if(D.gs)sm_.scale.set(D.gs[0],D.gs[1],D.gs[2]);
 const g=new T.Group(),u=g.userData;g.add(sm_);
 if(D.skel){Object.assign(u,{body:sm_,bones:B,seed:Math.random()*6,lp:1,beast:1,mob3:key,tris:o.count(),wtris:0});if(D.skel==='quad'||D.skel==='drake'||D.skel==='wyrm')u.quad=1;else if(D.skel==='slug')u.slug=1;else if(D.skel==='spider')u.spider=1;else{u.bird=1;u.inner=sm_}g.scale.setScalar(D.h||1);return g}Object.assign(u,{body:sm_,bones:B,seed:Math.random()*6,lp:1,flaps:[],capeB:B.cape,mob3:key,tris:o.count(),wtris:0});
 const R=D.R;u.HIPY=R.legL[1];u.TH=R.legL[1]-R.shinL[1];u.SH=R.shinL[1]-R.footL[1];u.ANK=R.footL[1];u.hunch=D.hunch||0;u.gd=null;
 for(const k of['legL','legR','armL','armR'])u[k]=new T.Object3D();
 const put=(m,bone,at,r)=>{m.position.set(at[0],at[1],at[2]);m.rotation.set(r[0],r[1],r[2]);B[bone].add(m);u.wtris+=m.userData.tris;return m};
 if(D.t7){g.scale.setScalar(D.h||1);u.armd=true;u.hxk=D.fam==='troll'?.92:.8;return g}
 if(D.wpn){const w=held(key+'|w',mat,()=>weapon(D.wpn,D.seed+5,mat,D.wopt||{}));const hs_=D.handS||1;u.hand=put(w,'handR',D.wpos?D.wpos.map(v=>v*hs_):[.006*hs_,-.062*hs_,.004],D.wrot||(D.wpn==='spear'||D.wpn==='axe'||D.wpn==='waraxe'||D.wpn==='polearm'?[PI/2-.15,0,0]:[PI/2,0,0]))}
 if(D.off&&D.off!=='dagger'&&D.off!=='shield'){const w=held(key+'|o',mat,()=>weapon(D.off,D.seed+6,mat,D.wopt2||D.wopt||{}));const hs_=D.handS||1;u.hand2=put(w,'handL',[-.006*hs_,-.062*hs_,.004],D.wrot2||[PI/2-.15,0,0])}
 if(D.off==='dagger'){const w=held(key+'|o',mat,()=>weapon('dagger',D.seed+6,mat,D.wopt||{}));u.hand2=put(w,'handL',[-.006,-.062,.004],[PI/2,0,0])}
 if(D.off==='shield'){const w=held(key+'|s',mat,()=>weapon(D.shKind||'shield',D.seed+7,mat,Object.assign({wood:c('shieldW'),r:.27},D.shOpt||{})));u.shieldH=put(w,'foreL',D.shAt||[-.07,-.14,.03],[0,-PI/2+.25,0])}
 if(D.back==='shield'){const w=held(key+'|b',mat,()=>weapon('shield',D.seed+7,mat,{wood:c('shieldW'),r:.27})),bz=D.bz_!==undefined?D.bz_:backZ(D);put(w,'chest',[0,.05,-bz],[0,PI,.1]);u.backS=w}
 if(D.back==='bow'){const w=held(key+'|b',mat,()=>weapon('bow',D.seed+8,mat,{}));put(w,'chest',[-.04,.06,-.19],[0,0,.55])}
 g.scale.setScalar(D.h||1);u.armd=true;return g}
/* ---------------- poses ---------------- */
/* a bird in the air: e.wp the beat; the hand trails the arm and folds on the upstroke, the tail spreads, the legs tucked back (forward and
   open to strike), the beak opens to strike */
function birdPose(g,st,ph,amt){const B=g.userData.bones;if(!B)return;const fl=Math.sin(ph),up=Math.cos(ph);
 let a=st==='strike'?.95:st==='wind'?1.25:st==='dead'?-.2:fl*.62+.05,h=st==='strike'?.45:st==='wind'?.25:st==='dead'?-.1:Math.sin(ph-.8)*.5,fo=st==='strike'||st==='wind'?.35:Math.max(0,up)*.32;
 B.wingR.rotation.set(0,st==='strike'?-.35:0,a);B.wingL.rotation.set(0,st==='strike'?.35:0,-a);B.handR.rotation.set(0,fo,h);B.handL.rotation.set(0,-fo,-h);
 const lg=st==='strike'?-1.05:st==='wind'?-.55:st==='dead'?.4:1.25;B.legR.rotation.x=B.legL.rotation.x=lg;B.footR.rotation.x=B.footL.rotation.x=st==='strike'?-.35:.5;
 B.tail.rotation.x=st==='strike'||st==='wind'?-.25:Math.sin(ph*2)*.05;B.jaw.rotation.x=st==='strike'||st==='wind'?.5:0;B.head.rotation.x=st==='strike'?.25:0;B.neck.rotation.x=st==='strike'?.15:0;
 B.body.position.y=st==='dead'?0:-fl*.025}
function birdAnim(m,dt,e,now){const st=e.st,fl=st==='dead'?0:1;e.wp=(e.wp||Math.random()*6)+dt*(st==='wind'?20:13)*fl;birdPose(m,st==='strike'||st==='wind'||st==='dead'?st:'fly',e.wp)}
/* a bear standing up to roar: the body reared back on the haunches, the forepaws up and out, the jaw wide */
function bearPose(g,st,t){const B=g.userData.bones;if(!B)return;const r=st==='strike'||st==='rear'?1:0;
 B.body.rotation.x=-1.05*r;for(const S_ of['L','R']){const s=S_==='R'?1:-1;B['legB'+S_].rotation.x=1.05*r-.1*r;B['shinB'+S_].rotation.x=-.25*r;B['pawB'+S_].rotation.x=.2*r;
  B['legF'+S_].rotation.set(.2*r,0,s*.95*r);B['shinF'+S_].rotation.set(-.75*r,0,s*-.2*r);B['pawF'+S_].rotation.x=-.6*r}
 B.neck.rotation.x=.5*r;B.head.rotation.x=.25*r;B.jaw.rotation.x=.55*r}
/* the blows, as key poses of the bones (rotations x, y, z): W the top of the wind-up, S the end of the blow. They are laid over the
   game's gait and guard (which keep the feet and the hips), the weight of each pose rising through the wind-up, whipping from W to S in
   the blow and easing out through the recovery. */
const ATK={
 slash:{W:{armR:[-2.55,.15,.5],foreR:[-1.55,0,0],handR:[-.35,0,0],armL:[-.75,0,-.3],foreL:[-.7,0,0],spine:[-.06,.28,0],chest:[-.05,.38,0],neck:[.02,-.32,0],head:[.06,-.22,0]},
  S:{armR:[-.45,-.2,-.55],foreR:[-.2,0,0],handR:[.25,0,0],armL:[.3,0,-.2],foreL:[-.45,0,0],spine:[.2,-.32,0],chest:[.14,-.42,0],neck:[-.12,.36,0],head:[-.06,.26,0]}},
 chop:{W:{armR:[-2.95,.1,.25],foreR:[-1.35,0,0],handR:[-.5,0,0],armL:[-1.0,0,-.15],foreL:[-.9,0,0],spine:[-.16,.15,0],chest:[-.12,.2,0],neck:[.12,-.18,0],head:[.1,-.1,0]},
  S:{armR:[-.6,0,-.15],foreR:[-.15,0,0],handR:[.35,0,0],armL:[.25,0,-.1],foreL:[-.5,0,0],spine:[.38,-.12,0],chest:[.24,-.16,0],neck:[-.26,.12,0],head:[-.12,.08,0]}},
 smash:{W:{armR:[-3.05,0,.18],foreR:[-1.75,0,0],handR:[-.55,0,0],armL:[-2.4,0,-.35],foreL:[-1.2,0,0],spine:[-.22,.12,0],chest:[-.18,.15,0],neck:[.16,-.12,0],head:[.12,-.06,0]},
  S:{armR:[-.35,0,-.1],foreR:[-.1,0,0],handR:[.3,0,0],armL:[-.5,0,-.2],foreL:[-.3,0,0],spine:[.55,-.08,0],chest:[.32,-.1,0],neck:[-.35,.08,0],head:[-.2,.05,0]}},
 thrust:{W:{armR:[-1.05,.1,.25],foreR:[-1.85,0,0],handR:[0,0,0],armL:[-.9,0,-.1],foreL:[-1.3,0,0],spine:[-.05,.4,0],chest:[-.02,.45,0],neck:[0,-.42,0],head:[.02,-.3,0]},
  S:{armR:[-1.5,-.15,-.1],foreR:[-.05,0,0],handR:[.1,0,0],armL:[-1.35,0,-.05],foreL:[-.35,0,0],spine:[.16,-.3,0],chest:[.1,-.36,0],neck:[-.1,.36,0],head:[-.05,.25,0]}},
 stab:{W:{armR:[-.85,.2,.35],foreR:[-1.9,0,0],handR:[.15,0,0],armL:[-.85,-.2,-.35],foreL:[-1.9,0,0],spine:[-.04,.18,0],chest:[-.04,.22,0],neck:[0,-.2,0],head:[0,-.15,0]},
  S:{armR:[-1.55,-.1,-.12],foreR:[-.15,0,0],handR:[.2,0,0],armL:[-1.1,.1,.2],foreL:[-1.1,0,0],spine:[.22,-.25,0],chest:[.16,-.3,0],neck:[-.15,.3,0],head:[-.08,.2,0]}},
 sweep:{W:{armR:[-1.8,.4,.85],foreR:[-.9,0,0],handR:[-.2,0,0],armL:[-1.2,0,-.2],foreL:[-1.2,0,0],spine:[-.05,.5,0],chest:[-.04,.55,0],neck:[0,-.5,0],head:[0,-.35,0]},
  S:{armR:[-1.3,-.35,-.55],foreR:[-.3,0,0],handR:[.2,0,0],armL:[-.9,0,-.4],foreL:[-.5,0,0],spine:[.12,-.5,0],chest:[.1,-.6,0],neck:[-.08,.55,0],head:[-.04,.4,0]}}};
/* ---------------- reaching: the arm's angles that put the hand (and what it holds) where a pose wants it ---------------- */
/* Euler XYZ as three.js has it (the matrix Rx·Ry·Rz), row-major 3×3 */
const eulM=(x,y,z)=>{const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);return[c*e,-c*f,d,a*f+b*e*d,a*e-b*f*d,-b*c,b*f-a*e*d,b*e+a*f*d,a*c]};
const mv3=(M,v)=>[M[0]*v[0]+M[1]*v[1]+M[2]*v[2],M[3]*v[0]+M[4]*v[1]+M[5]*v[2],M[6]*v[0]+M[7]*v[1]+M[8]*v[2]];
const mm3=(A,B)=>{const C=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)C[i*3+j]=A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j];return C};
/* the hand's grip at tgt and the held thing's axis along dir, both in the chest's frame; the elbow out and down. Returns the rotations of
   the arm, the forearm (a hinge) and the hand */
function reach(R,S_,mount,tgt,dir){const s=S_==='R'?1:-1,A=sub(R['arm'+S_],R.chest),of=sub(R['fore'+S_],R['arm'+S_]),oh=sub(R['hand'+S_],R['fore'+S_]),Mm=eulM(mount.r[0],mount.r[1],mount.r[2]),pole=nrm([s*.75,-.55,-.25]);
 const lim=[[-3.4,1],[-1.2,1.2],s>0?[-.8,1.6]:[-1.6,.8],[-2.5,0],[-1.6,1.6],[-1.2,1.2],[-1.1,1.1]];
 const f=q=>{const Ma=eulM(q[0],q[1],q[2]),Maf=mm3(Ma,eulM(q[3],0,0)),Mh=mm3(Maf,eulM(q[4],q[5],q[6]));const el=add(A,mv3(Ma,of)),wr=add(el,mv3(Maf,oh)),gp=add(wr,mv3(Mh,mount.p));
  let e=dot(sub(gp,tgt),sub(gp,tgt))*60;if(dir){const wd=mv3(mm3(Mh,Mm),[0,1,0]),dd=sub(wd,dir);e+=dot(dd,dd)*1.6}
  const mid=lerp(A,wr,.5),ed=sub(el,mid),el_=len(ed);if(el_>1e-3)e+=Math.max(0,.2-dot(mul(ed,1/el_),pole))*.8;
  if(el[1]>A[1]+.04&&wr[1]<el[1])e+=(el[1]-A[1])*.6;
  return e+.002*q[0]*q[0]+.02*q[1]*q[1]+.012*q[2]*q[2]+.01*(q[4]*q[4]+q[5]*q[5]+q[6]*q[6])};
 let best=null,bv=1e9;for(const q0 of[[0,0,0,-1,0,0,0],[-1.5,0,s*.3,-1,0,0,0],[-2.6,0,s*.5,-1.4,0,0,0],[-3.3,0,s*.2,-1,0,0,0],[-1,0,s*1.2,-1.6,0,0,0],[-.6,0,s*-.4,-.4,0,0,0]]){
  const q=q0.slice();let v=f(q);for(const st of[.4,.2,.1,.05,.025,.012,.006])for(let it=0;it<40;it++){let imp=false;for(let i=0;i<7;i++)for(const d of[st,-st]){const o=q[i];q[i]=cl(o+d,lim[i][0],lim[i][1]);const v2=f(q);if(v2<v-1e-9){v=v2;imp=true}else q[i]=o}if(!imp)break}
  if(v<bv){bv=v;best=q.slice()}}
 return{arm:[best[0],best[1],best[2]],fore:[best[3],0,0],hand:[best[4],best[5],best[6]],err:bv}}
/* where the hands go in each blow, as reaches from the shoulder in arm-lengths (x outward from the body on that side, y up, z forward),
   and the axis of what each holds; the body's twist and lean are kept with them */
const AIM={
 slash:{W:{R:[.15,.6,-.2],Rd:[.15,.7,-.7],L:[0,-.05,.6],spine:[-.06,.28,0],chest:[-.05,.38,0],neck:[.02,-.32,0],head:[.06,-.22,0]},
  S:{R:[-.55,-.45,.55],Rd:[-.5,-.35,.8],L:[.2,-.5,-.1],spine:[.2,-.32,0],chest:[.14,-.42,0],neck:[-.12,.36,0],head:[-.06,.26,0]}},
 chop:{W:{R:[.05,.8,-.05],Rd:[0,.45,-.9],L:[-.12,.62,.08],spine:[-.16,.15,0],chest:[-.12,.2,0],neck:[.12,-.18,0],head:[.1,-.1,0]},
  S:{R:[-.05,-.35,.75],Rd:[0,-.75,.65],L:[-.15,-.3,.62],spine:[.38,-.12,0],chest:[.24,-.16,0],neck:[-.26,.12,0],head:[-.12,.08,0]}},
 smash:{W:{R:[.05,.85,-.2],Rd:[0,.3,-.95],L:[-.15,.72,-.06],spine:[-.22,.12,0],chest:[-.18,.15,0],neck:[.16,-.12,0],head:[.12,-.06,0]},
  S:{R:[0,-.45,.72],Rd:[0,-.85,.5],L:[-.1,-.42,.66],spine:[.55,-.08,0],chest:[.32,-.1,0],neck:[-.35,.08,0],head:[-.2,.05,0]}},
 thrust:{W:{R:[.1,-.35,-.35],Rd:[0,.1,1],L:[-.25,-.15,.35],spine:[-.05,.4,0],chest:[-.02,.45,0],neck:[0,-.42,0],head:[.02,-.3,0]},
  S:{R:[-.05,-.05,.85],Rd:[0,0,1],L:[-.2,-.05,.95],spine:[.16,-.3,0],chest:[.1,-.36,0],neck:[-.1,.36,0],head:[-.05,.25,0]}},
 stab:{W:{R:[.25,.2,-.3],Rd:[0,.25,1],L:[.05,-.3,.4],Ld:[0,.1,1],spine:[-.06,.32,0],chest:[-.05,.36,0],neck:[0,-.34,0],head:[.02,-.24,0]},
  S:{R:[-.12,-.08,.88],Rd:[0,-.05,1],L:[.35,-.45,-.15],Ld:[0,.3,1],spine:[.24,-.3,0],chest:[.16,-.36,0],neck:[-.15,.34,0],head:[-.08,.22,0]}},
 sweep:{W:{R:[.55,.35,-.2],Rd:[.4,.6,-.7],L:[.1,.2,.3],spine:[-.05,.5,0],chest:[-.04,.55,0],neck:[0,-.5,0],head:[0,-.35,0]},
  S:{R:[-.45,-.1,.55],Rd:[-.85,.15,.5],L:[.2,-.3,.2],spine:[.12,-.5,0],chest:[.1,-.6,0],neck:[-.08,.55,0],head:[-.04,.4,0]}}};
/* the guard: ready between blows, the weapon held low and forward, the other hand out, the body leaning into it */
const GUARD={slash:{R:[.27,-.8,.32],Rd:[-.3,-.35,.88],L:[.34,-.84,.12],spine:[.08,.14,0],chest:[.05,.12,0],neck:[-.06,-.14,0],head:[-.05,-.1,0]},
 stab:{R:[.36,-.66,.34],Rd:[.45,.2,.87],L:[.36,-.66,.34],Ld:[.45,.2,.87],spine:[.14,.06,0],chest:[.08,.05,0],neck:[-.1,-.06,0],head:[-.08,-.04,0]},
 thrust:{R:[.14,-.52,.3],Rd:[0,.97,.22],L:[-.02,-.3,.6],spine:[.06,.24,0],chest:[.04,.2,0],neck:[-.04,-.24,0],head:[-.03,-.16,0]},
 chop:{R:[.3,-.62,.26],Rd:[0,.96,.25],L:[.48,-.74,.1],spine:[.14,.12,0],chest:[.1,.1,0],neck:[-.12,-.12,0],head:[-.08,-.08,0]},
 smash:{R:[.2,-.86,.2],Rd:[0,-.6,.8],L:[.3,-.88,.08],spine:[.12,.08,0],chest:[.08,.06,0],neck:[-.12,-.08,0],head:[-.08,-.05,0]},
 sweep:{R:[.24,-.62,.32],Rd:[-.3,-.55,.78],L:[.4,-.74,.16],spine:[.06,.16,0],chest:[.04,.14,0],neck:[-.05,-.16,0],head:[-.04,-.1,0]}};
const ATKC={};
/* the key poses of a design's blow, solved once for its frame and its grip */
const atkKey=D=>D.apk||D.rig+'|'+(D.atk||'slash')+'|'+(D.handS||1)+'|'+(D.wpn||'')+'|'+(D.off||'')+'|'+(D.wpos||'')+'|'+(D.wrot||'')+'|g';
function atkPoses(D){const k=atkKey(D);if(ATKC[k])return ATKC[k];const R=RIG[D.rig],Am=AIM[D.atk||'slash'],hs=D.handS||1,out={};
 const reachL=S_=>len(sub(R['fore'+S_],R['arm'+S_]))+len(sub(R['hand'+S_],R['fore'+S_]));
 const mR={p:D.wpos?D.wpos.map(v=>v*hs):[.006*hs,-.062*hs,.004],r:D.wrot||[D.wpn==='spear'||D.wpn==='axe'||D.wpn==='waraxe'||D.wpn==='polearm'?PI/2-.15:PI/2,0,0]},mL={p:[-.006*hs,-.062*hs,.004],r:[PI/2,0,0]};
 for(const kp of['W','S','G']){const P=kp==='G'?GUARD[D.atk||'slash']:Am[kp],o={};for(const n of['spine','chest','neck','head'])o[n]=P[n];
  for(const S_ of['R','L']){const s=S_==='R'?1:-1,at=P[S_];if(!at)continue;const Lr=reachL(S_),A=sub(R['arm'+S_],R.chest),tgt=add(A,mul([at[0]*s,at[1],at[2]],Lr)),d0=P[S_+'d'],dir=d0?nrm(S_==='L'?[-d0[0],d0[1],d0[2]]:d0):null;
   const bw_=S_==='L'&&D.off==='bow'&&!!dir,r_=reach(R,S_,bw_?{p:mL.p,r:D.wrot2||[0,0,0]}:S_==='R'||D.off==='dagger'?(S_==='R'?mR:mL):mL,tgt,(S_==='R'||D.off==='dagger'||bw_)?dir:null);o['arm'+S_]=r_.arm;o['fore'+S_]=r_.fore;o['hand'+S_]=r_.hand}
  out[kp]=o}
 return ATKC[k]=out}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,eout=t=>1-Math.pow(1-t,3);
function layPose(B,P,w,P2,w2){for(const n in P){const b=B[n];if(!b)continue;const a=P[n],q=P2&&P2[n]?P2[n]:a,r=b.rotation;const tx=a[0]+(q[0]-a[0])*(w2||0),ty=a[1]+(q[1]-a[1])*(w2||0),tz=a[2]+(q[2]-a[2])*(w2||0);
 r.set(r.x+(tx-r.x)*w,r.y+(ty-r.y)*w,r.z+(tz-r.z)*w)}}
/* after the game's gait (syncRig): the blow, the stance, and each family's way of moving. e is the foe (st, t), U its unit (wind) */
function act(g,e,U,dt){const u=g.userData,B=u.bones;if(!B||u.beast)return;const D=DES[u.mob3]||{},fa=u.faO,A=fa?{}:atkPoses(D),st=e.st,K_=r=>1-Math.exp(-Math.min(dt,.05)*r);
 let wW=0,wS=0;
 if(st==='wind'){const p=cl(1-e.t/((U&&U.wind)||.6),0,1);wW=ease(Math.min(1,p/.6));e.atp=0}
 else if(st==='strike'){const q=cl(1-e.t/.24,0,1);wW=1;wS=eout(Math.min(1,q/.55));e.atp=1}
 else if(st==='rec'){if(e.rt0===undefined||e.rst!=='rec')e.rt0=e.t;const r=cl(1-e.t/(e.rt0||.6),0,1);wW=1-ease(Math.min(1,r/.8));wS=1;e.atp=0}
 e.rst=st;if(st!=='rec')e.rt0=undefined;
 u.atkW=(u.atkW||0)+(wW-(u.atkW||0))*K_(st==='strike'?60:st==='wind'?14:10);
 /* between blows, the guard */const att=st==='wind'||st==='strike'||st==='rec',gd=att||st==='dead'?0:(u.rd===undefined?1:u.rd)*(u.agg===0?0:1);u.gW=(u.gW===undefined?gd:u.gW+(gd-u.gW)*K_(5));if(u.gW>.01&&A.G&&!fa)layPose(B,A.G,u.gW*.9);
 const w=st==='strike'?1:u.atkW;if(w>.002&&!fa)layPose(B,A.W,w,A.S,wS);
 /* the stance opens for the fight and the body drops into it */const sw_=fa?0:att?1:(D.fam==='troll'?.22:D.fam==='orc'?.36:.5)*u.gW;u.stW=(u.stW||0)+(sw_-(u.stW||0))*K_(6);u.atkS=0;u.atkCr=D.fam==='troll'?(att?.8:.35):D.fam==='orc'?(att?.5:.22):.3;
 /* a wraith floats: the body rides above the ground, bobbing, the legs hang and barely step */
 if(D.float){const t=performance.now()*.001+u.seed;B.root.position.y+=D.float+Math.sin(t*1.7)*.035;for(const n of['legL','legR'])B[n].rotation.x*=.3;for(const n of['shinL','shinR'])B[n].rotation.x=B[n].rotation.x*.3+.25;for(const n of['footL','footR'])B[n].rotation.x=.55}
 /* a troll's arms hang heavy and swing wide */
 if(D.fam==='troll'&&w<.5){B.armL.rotation.z-=.05;B.armR.rotation.z+=.04}}
/* a bear on the move (in place of the game's quad gait): a walking sequence (hind, fore, hind, fore), the shoulders rolling, the head
   low and nodding; to attack it rears up on its haunches through the wind-up, roaring, and comes down with both forepaws in the blow */
const QB=['body','neck','head','legFL','shinFL','legFR','shinFR','legBL','shinBL','legBR','shinBR'];
function quadAnim(g,dt,e,run,now){const u=g.userData,B=u.bones;if(!B)return;if(u.spider)return spiderAnim(g,dt,e,run,now);if(u.q0)for(let i=0;i<QB.length;i++)B[QB[i]].rotation.x=u.q0[i];dt=Math.min(dt,.05);const k=1-Math.exp(-dt*14),to=(b,ax,v,kk)=>{b.rotation[ax]+=(v-b.rotation[ax])*(kk||k)},st=e.st,t=now*.001+u.seed;
 u.qp=(u.qp||0)+dt*(2.2+4.2*run)*(run>.02?1:0);const ph=u.qp,amp=Math.min(1,run*1.15);
 for(const[n,off]of[['BL',0],['FL',1.57],['BR',3.14],['FR',4.71]]){const p2=ph+off,fr=n[0]==='F',sw=Math.sin(p2)*.5*amp,lift=Math.max(0,-Math.cos(p2))*amp;
  to(B['leg'+n],'x',sw);to(B['leg'+n],'z',0);to(B['shin'+n],'x',fr?lift*1.0:-lift*.85);to(B['shin'+n],'z',0);to(B['paw'+n],'x',fr?-lift*.55:lift*.55)}
 to(B.body,'z',Math.sin(ph)*.04*amp);to(B.chest,'z',-Math.sin(ph)*.06*amp);to(B.chest,'x',0);to(B.neck,'x',Math.sin(ph*2)*.05*amp+Math.sin(t*1.3)*.03*(1-amp));to(B.head,'y',Math.sin(t*.6)*.22*(1-amp));to(B.head,'x',Math.sin(ph*2+.6)*.05*amp);
 B.root.position.y=-Math.abs(Math.sin(ph))*.025*amp;
 /* v11.05: a boar lowers its head and gores; a worm draws its neck back and strikes, and breathes with its jaws wide; the rest rear up */
 {const RG=(DES[u.mob3]||{}).rig;if(RG==='wolf'||RG==='warg'||RG==='boar'||RG==='drake'){const q=u.q0||(u.q0=[]);for(let i=0;i<QB.length;i++)q[i]=B[QB[i]].rotation.x}if(RG==='wolf'||RG==='warg'){wolfAtk(B,st,e,u,dt,t);return}if(RG==='boar'||RG==='drake'){const dr=RG==='drake';let w=0,q=0,br=0;if(st==='wind'){const p=cl(1-e.t/(e.wT||.75),0,1);w=ease(Math.min(1,p/.7))}else if(st==='strike'){q=cl(1-e.t/.24,0,1);w=1-eout(q)}else if(st==='breath')br=1;
  u.gw=(u.gw||0)+(w-(u.gw||0))*(st==='strike'?1:1-Math.exp(-dt*10));u.gb=(u.gb||0)+(br-(u.gb||0))*(1-Math.exp(-dt*8));const r=u.gw,sn=Math.sin(PI*q),b2=u.gb;
  if(!dr){B.body.rotation.x=.14*r;B.neck.rotation.x=B.neck.rotation.x*(1-r)+.5*r-.75*sn;B.head.rotation.x=B.head.rotation.x*(1-r)+.15*r-.35*sn;for(const S_ of['L','R']){const F_=B['legF'+S_],H_=B['legB'+S_];F_.rotation.x=F_.rotation.x*(1-r)-(.3-(S_==='R'&&st==='wind'?Math.max(0,Math.sin(t*15))*.45:0))*r;H_.rotation.x=H_.rotation.x*(1-r)+.22*r}}
  else{const m_=Math.max(r,b2);B.body.rotation.x=-.12*r-.08*b2;B.neck.rotation.x=B.neck.rotation.x*(1-m_)-.55*r+.75*sn+.12*b2;B.head.rotation.x=B.head.rotation.x*(1-m_)+.35*r-.2*sn-.25*b2}
  B.jaw.rotation.x+=((dr?(b2>.3?.85+Math.sin(t*40)*.06:st==='wind'?.5:st==='strike'?.65*(1-q):0):st==='wind'||st==='strike'?.35:0)-B.jaw.rotation.x)*(1-Math.exp(-dt*14));return}}
 /* rearing up and coming down */let rw=0,sl=0;if(st==='wind'){const p=cl(1-e.t/(e.wT||.75),0,1);rw=ease(Math.min(1,p/.7))}else if(st==='strike'){const q=cl(1-e.t/.24,0,1);rw=1-eout(q);sl=Math.sin(PI*q)}
 u.rw=(u.rw||0)+(rw-(u.rw||0))*(st==='strike'?1:1-Math.exp(-dt*10));const r=u.rw;
 if(r>.002||sl>.002){B.body.rotation.x=-1.0*r;for(const S_ of['L','R']){const s=S_==='R'?1:-1;B['legB'+S_].rotation.x=.92*r+B['legB'+S_].rotation.x*(1-r);B['shinB'+S_].rotation.x=-.3*r;B['pawB'+S_].rotation.x=.35*r;
   B['legF'+S_].rotation.set(.15*r-.9*sl,0,s*.8*r);B['shinF'+S_].rotation.set(-.8*r+.2*sl,0,s*-.2*r);B['pawF'+S_].rotation.x=-.6*r+.4*sl}
  B.neck.rotation.x=.45*r+.25*sl;B.head.rotation.x=.2*r}
 B.jaw.rotation.x+=((st==='wind'||st==='strike'?.55:Math.max(0,Math.sin(t*.7))>.97?.2:0)-B.jaw.rotation.x)*(1-Math.exp(-dt*12))}
function pose(g,st,t){const u=g.userData;if(u.bird)return birdPose(g,st==='idle'?'fly':st,t*6.28);if(u.quad)return bearPose(g,st,t);
 const D=DES[u.mob3]||{},A=atkPoses(D);if(st==='wind')layPose(u.bones,A.W,1);else if(st==='strike')layPose(u.bones,A.W,1,A.S,1);else if(st==='guard')layPose(u.bones,A.G,.9)}
/* ---- v11.08 samples (the last old enemy models, round 1): archers, the undead goblin and orc, ghouls, and a design of its own for every
   leader and named foe who still wore an old figure: goblin and orc chiefs, the named trolls, the wraith-kings and mire-wights; the boar
   piglet, the Broodwarden, the eagle and the hawk. All are variants of the approved designs (weapons, gear, colours, size); the archers draw
   a bow (a pose of their own, 'shoot'). ---- */
/* the bow drawn: the bow hand out before the face, the string hand back at the cheek; released, the string hand springs back by the ear */
AIM.shoot={W:{R:[-.36,.24,.22],L:[.46,.02,.89],Ld:[0,1,.12],spine:[-.04,.24,0],chest:[-.02,.26,0],neck:[.02,-.28,0],head:[.04,-.2,0]},
 S:{R:[-.06,.3,-.16],L:[.46,.02,.89],Ld:[0,1,.12],spine:[-.04,.24,0],chest:[-.02,.26,0],neck:[.02,-.28,0],head:[.04,-.2,0]}};
GUARD.shoot={R:[.22,-.78,.18],L:[.18,-.5,.46],spine:[.06,.06,0],chest:[.04,.04,0],neck:[-.04,-.06,0],head:[-.03,-.04,0]};
/* a quiver on the back for the archers (as the bandits' archer has it), after the design's own extra parts */
const xQuiver=base=>(o,D,c)=>{if(base)base(o,D,c);const R=D.R,q=D.qPos||[.1,.05,-.22];quiver(o,K('chest'),[q[0],R.chest[1]+q[1],q[2]],0,D.qRz===undefined?-.5:D.qRz,c('quiver'))};
const BOWG={atk:'shoot',wpn:null,off:'bow',wrot2:[0,0,0],wopt2:{len:.58},shOpt:null};
/* goblins */
DES.gobarcher=Object.assign({},DES.gobskirm,BOWG,{seed:5101,paul:[],strapS:[1],cowl:.09,keys:[],pouch:[.2,PI-.2],wopt2:{len:.5},qPos:[.07,.0,-.2],extra:xQuiver(DES.gobskirm.extra),
 pal:Object.assign({},DES.gobskirm.pal,{hood:'#5e4a30',quiver:'#6a4630',cloth:'#6a5236'})});
DES.gobfrostarch=Object.assign({},DES.gobfrost,BOWG,{seed:5111,atk:'shoot',paul:[],keys:[],wopt2:{len:.5},qPos:[.07,.0,-.2],extra:xQuiver(DES.gobfrost.extra),pal:Object.assign({},DES.gobfrost.pal,{quiver:'#8a8070'})});
DES.gobdead=Object.assign({},DES.gobskirm,{seed:5121,paul:[1],off:null,wpn:'cleaver',keys:[],pouch:[],cowl:0,charms:[1.1,-2.4],
 pal:Object.assign({},DES.gobskirm.pal,{skin:'#94a088',earIn:'#7a8270',nose:'#8a9480',eye:'#9fe8ff',cloth:'#4a4640',loin:'#3e3a36',hood:'#4a4640',wrap:'#5a5448',strap:'#4a3e34',belt:'#3e3630'})});
/* goblin chiefs: each its own gear and colours */
DES.gobsnikkit=Object.assign({},DES.gobcapt,{seed:5131,wpn:'spear',atk:'thrust',wopt:{},cowl:.12,charms:[.9,-1.9,2.4],pack:'bones',pal:Object.assign({},DES.gobcapt.pal,{cloth:'#5a4a3a',hood:'#4a3a2e',loin:'#6a5a3a',red:'#6a3a2a'})});
DES.gobgrizzik=Object.assign({},DES.gobskirm,{seed:5141,paul:[1,-1],paulS:1.15,furCol:.2,wpn:'cleaver',off:'cleaver',keys:[],pouch:[.2,PI-.2],pal:Object.assign({},DES.gobskirm.pal,{fur:'#e6dcc4',cloth:'#7a5a3a',hood:'#8a6a44',loin:'#a8843e'})});
DES.gobgrubb=Object.assign({},DES.gobshaman,{seed:5151,pal:Object.assign({},DES.gobshaman.pal,{robe:'#5a3a52',apron:'#8a6a3e',hoodL:'#4a3a2a',fur:'#6a5a48'})});
DES.gobskab=Object.assign({},DES.gobmire,{seed:5161,paul:[1,-1],paulS:1.3,paulL:3,wpn:'waraxe',wopt:{s:.85},off:'shield',shOpt:{r:.36},cowl:.1,pal:Object.assign({},DES.gobmire.pal,{loin:'#6a5a2a',hood:'#3a3020'})});
DES.gobkrug=Object.assign({},DES.gobzerk,{seed:5171,paul:[1,-1],paulS:1.4,paulL:3,paulKind:'skull',skullS:.8,wpn:'waraxe',off:'cleaver',wopt:{s:.9},furLoin:1,pal:Object.assign({},DES.gobzerk.pal,{skin:'#8a9a2e',red:'#9a2a20',fur:'#5a4a38'})});
DES.gobflint=Object.assign({},DES.gobsapper,{seed:5181,pal:Object.assign({},DES.gobsapper.pal,{vest:'#5a5450',pants:'#4a4640',crate:'#6a6260',skin:'#8a9a3a'})});
DES.gobshivvik=Object.assign({},DES.gobfrost,{seed:5191,paul:[1,-1],paulS:1.2,furCol:.22,wpn:'waraxe',wopt:{s:.8},atk:'chop',pal:Object.assign({},DES.gobfrost.pal,{fur:'#eceae4',loin:'#2e4a64'})});
DES.gobsniv=Object.assign({},DES.gobsapper,{seed:5201,pal:Object.assign({},DES.gobsapper.pal,{skin:'#9ab4b0',earIn:'#b89c9c',nose:'#c4a0a0',vest:'#d8d6cc',pants:'#8a8070',cloth:'#6a5a4a'})});
DES.gobsludge=Object.assign({},DES.gobmirewitch,{seed:5211,pal:Object.assign({},DES.gobmirewitch.pal,{robe:'#4a4a2a',apron:'#5a4a30',skin:'#6e7a34',fur:'#5a5a40'})});
DES.gobskreech=Object.assign({},DES.gobmire,BOWG,{seed:5221,cowl:.12,paul:[1],keys:[],wopt2:{len:.52},qPos:[.07,.0,-.2],extra:xQuiver(DES.gobmire.extra),pal:Object.assign({},DES.gobmire.pal,{quiver:'#5a4a30',hood:'#2e3a22'})});
DES.gobleech=Object.assign({},DES.gobmirewitch,{seed:5231,pal:Object.assign({},DES.gobmirewitch.pal,{robe:'#5a2e2a',apron:'#3e3a2a',basket:'#4a3a28'})});
DES.gobgutch=Object.assign({},DES.gobmire,{seed:5241,paul:[1,-1],paulS:1.35,paulL:3,plateBr:1,wpn:'club',off:'shield',shOpt:{r:.4},pal:Object.assign({},DES.gobmire.pal,{loin:'#4a3a22',hood:'#4a3e2a'})});
DES.gobgrub=Object.assign({},DES.gobmire,{seed:5251,wpn:'axe',atk:'chop',off:null,pack:'crate',pal:Object.assign({},DES.gobmire.pal,{crate:'#4a3a28',cloth:'#4a3a28'})});
DES.gobgnashgut=Object.assign({},DES.gobzerk,{seed:5261,paul:[1,-1],paulS:1.5,paulL:3,paulKind:'skull',skullS:.9,paint:1,wpn:'cleaver',off:'cleaver',wopt:{len:.75},pal:Object.assign({},DES.gobzerk.pal,{skin:'#7a8a2a',red:'#7a1a14',fur:'#3a3028'})});
/* orcs */
DES.orcarcher=Object.assign({},DES.orcgrunt,BOWG,{seed:5301,paul:[1],strapS:[1],crest:0,topknot:1,wopt2:{len:.72},qPos:[.12,.05,-.3],extra:xQuiver(DES.orcgrunt.extra),pal:Object.assign({},DES.orcgrunt.pal,{quiver:'#6a4630'})});
DES.orcblackarch=Object.assign({},DES.flameorc,BOWG,{seed:5311,wopt2:{len:.72},qPos:[.12,.05,-.26],extra:xQuiver(DES.flameorc.extra),pal:Object.assign({},DES.flameorc.pal,{quiver:'#3a2e26'})});
DES.orcdead=Object.assign({},DES.orcgrunt,{seed:5321,off:null,paul:[1],crest:0,pal:Object.assign({},DES.orcgrunt.pal,{skin:'#8a9a84',eye:'#9fe8ff',cloth:'#4a4640',fur:'#6a6458',bracer:'#4a4038',pad:'#4a4038',strap:'#4a3e34',belt:'#3e3630'})});
DES.orcushnak=Object.assign({},DES.orcgrunt,{seed:5331,paint:1,charms:[.4,PI-.4],paul:[1,-1],pal:Object.assign({},DES.orcgrunt.pal,{skin:'#6a7a5a',red:'#d8d0c0',cloth:'#4a4440',fur:'#8a8478'})});
DES.orcgharluk=Object.assign({},DES.orcgrunt,{seed:5341,off:'waraxe',wopt:{s:1.2,double:1},paul:[1],furLoin:1,pal:Object.assign({},DES.orcgrunt.pal,{skin:'#5e8a34',cloth:'#5a4a32',fur:'#7a5a3a'})});
DES.orcurzog=Object.assign({},DES.orcberserk,{seed:5351,pal:Object.assign({},DES.orcberserk.pal,{red:'#8a1a14',fur:'#3a3028',skin:'#668a34'})});
DES.orckrull=Object.assign({},DES.orcgrunt,{seed:5361,hunch:.65,paul:[-1],paulS:1.2,pal:Object.assign({},DES.orcgrunt.pal,{skin:'#7a8a3a',cloth:'#6a5a3a'})});
DES.orcyurk=Object.assign({},DES.orcberserk,{seed:5371,paulKind:'plate',furBoot:1,pal:Object.assign({},DES.orcberserk.pal,{fur:'#8a8478',skin:'#6a8a3a',red:'#4a5a6a'})});
DES.orcironjaw=Object.assign({},DES.orcberserk,{seed:5381,paulKind:'plate',paulS:1.1,pal:Object.assign({},DES.orcberserk.pal,{skin:'#5a7a30',red:'#6a6c70',fur:'#4a3e34'})});
DES.orchrok=Object.assign({},DES.snoworc,{wpn:'waraxe',wopt:{s:1.1,double:1},seed:5391,tuskL:1.5,pal:Object.assign({},DES.snoworc.pal,{fur:'#d8d4c8',cloth:'#4a5a6a'})});
DES.orcvorg=Object.assign({},DES.snoworc,{seed:5401,off:'shield',shOpt:{r:.38},pal:Object.assign({},DES.snoworc.pal,{steel:'#6a747e',cloth:'#5a4a3a'})});
DES.orculka=Object.assign({},DES.snoworc,{wpn:'spear',atk:'thrust',wopt:{},beard:0,braids:1,seed:5411,pal:Object.assign({},DES.snoworc.pal,{fur:'#f4f2ee',skin:'#a8c2d4',cloth:'#7a7468'})});
DES.orcgruma=Object.assign({},DES.snoworc,{wpn:'hammer',atk:'smash',wopt:{},seed:5421,pal:Object.assign({},DES.snoworc.pal,{fur:'#6a4a34',cloth:'#4a3a2a',hair:'#d8d4cc'})});
DES.orcgorm=Object.assign({},DES.snoworc,{wpn:'halberd',atk:'sweep',wopt:{},seed:5431,tuskL:1.3,pal:Object.assign({},DES.snoworc.pal,{skin:'#7a9ab0',fur:'#c8c4b8',cloth:'#3a4a5a'})});
DES.orcgashnar=Object.assign({},DES.flameorc,{wpn:'morningstar',atk:'smash',wopt:{},seed:5441,cracks:24,pal:Object.assign({},DES.flameorc.pal,{steel:'#6a6e76',rim:'#8a8e96',crack:'#ff7a2a'})});
DES.orcskarr=Object.assign({},DES.flameorc,{wpn:'hellblade',atk:'slash',wopt:{},seed:5451,cracks:70,pal:Object.assign({},DES.flameorc.pal,{skin:'#2e2a2a',crack:'#ffb030',eye:'#ffe060'})});
DES.orcmurg=Object.assign({},DES.flameorc,{wpn:'hammer',atk:'smash',wopt:{},seed:5461,cracks:30,pal:Object.assign({},DES.flameorc.pal,{skin:'#5a5a5e',cloth:'#6a6a6a',fur:'#8a8a86',crack:'#ff4a12'})});
DES.orcashmaw=Object.assign({},DES.flameorc,{wpn:'scythe',atk:'sweep',wopt:{},furCollar:1,seed:5471,cracks:40,pal:Object.assign({},DES.flameorc.pal,{cloth:'#3a2a22',fur:'#d8ccb0',steel:'#3a3c42'})});
/* the skeleton archer */
DES.skelarcher=Object.assign({},DES.skelwar,BOWG,{seed:5501,helm:0,hood:0,paul:[],chestPlate:0,strapS:[1],wopt2:{len:.66},qPos:[.1,.05,-.18],extra:xQuiver(DES.skelwar.extra),pal:Object.assign({},DES.skelwar.pal,{quiver:'#6a4a30'})});
/* ghouls: the walking dead, stooped and grey, no weapon but their claws */
DES.ghoul=Object.assign({},DES.orcdead,{seed:5511,h:1.0,hunch:.75,handF:openHand,armB:.92,legB:.92,build:.1,trunkW:.88,trunkD:.86,chest:.9,neckW:.9,headS:1.26,handS:1.7,footL:1.3,footW:1.3,
 crest:0,topknot:false,tuskL:.12,teeth:8,fangs:1,mouthOpen:1,eyeS:1.1,paul:[],strapS:[1,-1],plateBr:0,loinRed:0,buckle:0,barefoot:1,wraps:1,wpn:null,off:null,atk:'slash',furLoin:0,charms:[],
 pal:Object.assign({},DES.orcdead.pal,{skin:'#9aa294',eye:'#c8f070',cloth:'#4a4038',hair:'#2a2826',bracer:'#5a5046',pad:'#5a5046',strap:'#6a5a44',wrap:'#6a6052',boot:'#5a5046'})});
DES.ghoulbog=Object.assign({},DES.ghoul,{seed:5521,pal:Object.assign({},DES.ghoul.pal,{skin:'#7a8a5a',cloth:'#2e3424',eye:'#a8f070'})});
DES.ghoulgnaw=Object.assign({},DES.ghoul,{seed:5531,h:1.15,pal:Object.assign({},DES.ghoul.pal,{skin:'#9a9a8a',cloth:'#4a3a36',eye:'#ff7050'})});
/* the named trolls */
DES.trhrimgar=Object.assign({},DES.frosttroll,{seed:5601,pal:Object.assign({},DES.frosttroll.pal,{skin:'#b0c4d0',beard:'#e8eef2'})});
DES.trgharn=Object.assign({},DES.stonetroll,{seed:5611,pal:Object.assign({},DES.stonetroll.pal,{skin:'#3a3c3a',bracer:'#3a3c3a',rim:'#3a3c3a',wrap:'#3a3c3a',stone:'#2e302e'})});
DES.trulgrath=Object.assign({},DES.wartroll,{seed:5621,pal:Object.assign({},DES.wartroll.pal,{skin:'#4a4c46',iron:'#a8904a',rivet:'#d8c070',leather:'#4a2a22'})});
DES.trskaldmaw=Object.assign({},DES.frosttroll,{seed:5631,pal:Object.assign({},DES.frosttroll.pal,{skin:'#8aa4b4',eye:'#7ef2ff'})});
/* the wraith-kings, the drowned and the mire-wights */
DES.kvaelmor=Object.assign({},DES.moundlord,{seed:5701,pal:Object.assign({},DES.moundlord.pal,{cloth:'#2a2638',hood:'#2e2a40',cape:'#3a2a4a',eye:'#c48aff',glow:'#c48aff',gold:'#8a7a9a'}),wopt:{blade:col('#7a5aa8'),len:1.1,w:.07}});
DES.kmorvane=Object.assign({},DES.moundlord,{wpn:'polearm',atk:'sweep',wopt:{head:col('#c8d0d4'),edge:col('#f4fbff')},seed:5711,pal:Object.assign({},DES.moundlord.pal,{bone:'#e2ddd0',cloth:'#c8c4b8',hood:'#d8d4c8',cape:'#a8a49a',eye:'#e8f4ff',glow:'#e8f4ff'})});
DES.kysgrim=Object.assign({},DES.moundlord,{wpn:'staff',atk:'smash',wrot:[.1,0,0],wopt:{butt:-.7,s:1.1,glow:col('#8ff2ff')},seed:5721,pal:Object.assign({},DES.moundlord.pal,{cloth:'#8ea6bc',hood:'#9ab0c4',cape:'#6a8aa8',eye:'#8ff2ff',glow:'#8ff2ff',gold:'#c8d8e8'})});
DES.ksallow=Object.assign({},DES.moundlord,{wpn:'scythe',atk:'sweep',wopt:{},seed:5731,pal:Object.assign({},DES.moundlord.pal,{cloth:'#4c5e34',hood:'#4a5c32',cape:'#3a4a2a',eye:'#7dff8a',glow:'#7dff8a',gold:'#8a9a5a'})});
DES.wdrowned=Object.assign({},DES.swampwraith,{seed:5741,pal:Object.assign({},DES.swampwraith.pal,{robe:'#8ab0b4',hood:'#a8c8c8',eye:'#a8fff0'})});
DES.wdrowncapt=Object.assign({},DES.swampwraith,{seed:5751,wpn:'sword',atk:'slash',wopt:{blade:col('#6a8a7a'),len:.95},pal:Object.assign({},DES.swampwraith.pal,{robe:'#3e5a4a',hood:'#4a6a5a',iron:'#5a6a62'})});
DES.wossian=Object.assign({},DES.spellweaver,{seed:5761,pal:Object.assign({},DES.spellweaver.pal,{cloth:'#4c5e34',hood:'#4a5c32',eye:'#7dff8a',glow:'#7dff8a'})});
DES.wfrostthane=Object.assign({},DES.moundlord,{seed:5771,pal:Object.assign({},DES.moundlord.pal,{cloth:'#6a8aa8',hood:'#8ea6bc',cape:'#4a6a88',eye:'#8ff2ff',glow:'#8ff2ff'}),wopt:{blade:col('#8fe6ff'),len:1.1,w:.07}});
/* beasts */
DES.piglet=Object.assign({},DES.razorback,{seed:5801,mane:6,maneL:.4,charm:0,tuskL:.12,pal:Object.assign({},DES.razorback.pal,{fur:'#9a7452',under:'#c8a882',eye:'#2a1e14',snout:'#c0907a'})});
DES.broodwarden=Object.assign({},DES.broodmother,{seed:5811,pal:Object.assign({},DES.broodmother.pal,{body:'#4a4a3a',leg:'#3e3e30',abd:'#5a5040',abd2:'#c8a848',plate:'#6a6a5a',spike:'#d8cc9a'})});
DES.eagle=Object.assign({},DES.nightcrow,{seed:5821,pal:{body:'#6a3a22',chest:'#8a4a2a',wing:'#5a3020',covert:'#7a4428',beak:'#e0b040',leg:'#d8a838',claw:'#1e1a16',eye:'#ff5030',tip:'#c8b8a0'}});
DES.hawk=Object.assign({},DES.nightcrow,{seed:5831,pal:{body:'#d8dee2',chest:'#eef2f4',wing:'#c8d0d6',covert:'#e0e6ea',beak:'#c8b060',leg:'#c8b060',claw:'#2a2a2a',eye:'#2a2a2a',tip:'#9aa4ac'}});

/* Mossjaw was always a bear (the old model's shape): the moss bear, older, greener, heavier */
DES.mossjawbear=Object.assign({},DES.mossbear,{seed:6071,pal:Object.assign({},DES.mossbear.pal,{fur:'#4a5a26',under:'#3a4420'})});

/* ---- v11.08 samples (round 5, after the user's 'keep working on shape and furs' of 18 Dec): the wolf's shape taken from the outline of the
   user's timber wolf sheet, measured: the back near level from the croup to the withers, the neck rising steeply so the head is carried
   well above them, a deep chest tucking up to a narrow waist, slim straight forelegs set forward under the chest, the hind legs set back
   with the stifle forward and the hock well behind. A smooth faceted body as the sheets have it; the fur in spikes, each a small faceted
   pyramid that stands out from the body: a great mane over the neck and withers, a bib at the throat, cheek ruffs framing the face, a
   short ridge down the back, fringes at the elbows, thighs and belly, a bushy brush of a tail. ---- */
const WPL=(T,z)=>{if(z<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(z<=T[i][0]){const a=T[i-1],b=T[i],t=(z-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t}return T[T.length-1][1]};
/* the profile: [z, back line, belly line, half width] from the croup to the nose */
const WPRO=[[-.5,.665,.605,0.03],[-.485,.72,.585,0.1],[-.455,.765,.568,0.142],[-.41,.795,.56,0.162],[-.35,.81,.556,0.168],[-.27,.82,.553,0.165],[-.19,.828,.546,0.158],[-.11,.835,.525,0.152],[-.03,.843,.5,0.161],[.05,.858,.468,0.183],
 [.12,.88,.44,0.208],[.19,.905,.428,0.223],[.25,.925,.43,0.22],[.31,.945,.46,0.206],[.36,.965,.52,0.185],[.41,.99,.61,0.166],[.46,1.015,.7,0.152],[.5,1.035,.765,0.148],[.54,1.05,.808,0.145],[.58,1.054,.83,0.138],
 [.62,1.04,.842,0.126],[.645,1.004,.843,0.11],[.67,.968,.842,0.094],[.7,.952,.841,0.082],[.73,.94,.842,0.074],[.76,.926,.846,0.066],[.79,.911,.85,0.058],[.815,.896,.853,0.046]];
/* the rings of a design: bulk swells chest and shoulders, hump lifts the withers, headS the head, snout draws the muzzle out */
const wolfRings=D=>WPRO.map(([z,t,b,w])=>{const hy=(D.headY||0)*sm(.28,.5,z),nb=.1*Math.exp(-Math.pow((z-.37)/.12,2));t+=hy;b+=hy;w*=1+nb;{const m=(t+b)/2,h=(t-b)/2*(1+nb*.7);t=m+h;b=m-h}const bk=(D.bulk||0)*Math.exp(-Math.pow((z-.17)/.24,2)),hm=(D.hump||0)*Math.exp(-Math.pow((z-.2)/.13,2));t+=hm;
 let y=(t+b)/2,ry=(t-b)/2;ry*=1+bk*.7;w*=1+bk*.9;if(z>.46){const h=1+((D.headS||1.1)+.05-1)*sm(.46,.54,z);ry*=h;w*=h}
 const zz=z>.655?.655+(z-.655)*(D.snout||1):z;return[zz,y,w,ry]});
RIG.wolf=(R=>{for(const s of['legF','shinF','pawF','legB','shinB','pawB']){const p=R[s+'R'];R[s+'L']=[-p[0],p[1],p[2]]}return R})({root:[0,0,0],body:[0,.68,-.1],chest:[0,.68,.14],
 neck:[0,.82,.36],head:[0,.965,.52],jaw:[0,.835,.585],tail:[0,.765,-.47],legFR:[.142,.47,.3],shinFR:[.146,.17,.31],pawFR:[.146,.045,.312],legBR:[.112,.68,-.33],shinBR:[.128,.23,-.39],pawBR:[.128,.045,-.33]});
/* the wargs carry the head lower and further forward, level with the mane */
RIG.warg=Object.assign({},RIG.wolf,{neck:[0,.8,.37],head:[0,.925,.53],jaw:[0,.79,.595]});
const WOLFKZ=z=>z<-.02?K('body'):z<.12?K('body','chest',sm(-.02,.12,z)):z<.3?K('chest'):z<.4?K('chest','neck',sm(.3,.4,z)):z<.46?K('neck'):z<.53?K('neck','head',sm(.46,.53,z)):K('head');
/* a tuft of fur: a four-sided pyramid from b, pointing along d, broad across, standing out along up. The faces turned to the coat are not
   painted darker: the game's own light and shadow shade them. (Tufts standing well out cast pointed shadows on the coat below, so the mane's
   tufts lie close.) */
const spk=(o,b,d,up,L,W,cc,k,j,tf)=>{d=nrm(d);let sd=cross(d,up);if(len(sd)<1e-4)sd=cross(d,[1,0,0]);sd=nrm(sd);const u2=nrm(cross(sd,d)),T=W*(tf||.5),
 l=add(b,mul(sd,-W/2)),r=add(b,mul(sd,W/2)),tp=add(b,mul(u2,T)),bt=add(b,mul(u2,-T*.35)),x=add(b,mul(d,L)),ph=o.hint,jj=j===undefined?.06:j;
 o.hint=add(b,add(mul(d,L*.25),mul(u2,T*.15)));o.tri(l,tp,x,o.jit(cc,jj),FUR,k);o.tri(tp,r,x,o.jit(shade(cc,1.05),jj),FUR,k);o.tri(r,bt,x,o.jit(shade(cc,1.02),jj),FUR,k);o.tri(bt,l,x,o.jit(shade(cc,.98),jj),FUR,k);o.hint=ph};
/* the body's own section (a rounded square) at angle a, so a spike's root sits on the surface */
const WQB=sqr(2.2),WQH=sqr(1.9);
const wSurf=(S,z,a,f)=>{const[y,rx,ry]=ringAt(S,z),q=(z>.46?WQH:WQB)(a)*(f||.93),ca=Math.cos(a),sa=Math.sin(a);return{b:[ca*rx*q,y+sa*ry*q,z],up:nrm([ca/rx,sa/ry,0]),sa,ca}};
/* a ring of spikes round the body at z from angle a0 to a1 (0 the right side, PI/2 the top, -PI/2 the throat or belly), lying back along the
   body and lifted out by lift; down: how much the lower ones point down instead (a bib, a fringe) */
function spkRing(o,S,z,a0,a1,n,L,W,ccf,lift,k,opt={}){for(let i=0;i<n;i++){const a=lr(a0,a1,(i+.25+.5*(opt.off||0))/n)+(o.r()-.5)*.12,s_=wSurf(S,z+(o.r()-.5)*(opt.zj||0),a,opt.f),sa=s_.sa,lo=sa<-.2?(opt.down||1.3):1,
  dr=(opt.droop===undefined?.28:opt.droop)*(sa>-.3?1-Math.max(0,sa):0),bk=sa<-.45?(opt.bkT===undefined?.55:opt.bkT):1,
  d=add(mul(s_.up,lift*lo*(.9+.2*o.r())),[(o.r()-.5)*.14,-dr+(o.r()-.5)*.12,-bk]),ll=L*(.88+.24*o.r())*(opt.lf?opt.lf(sa):1);spk(o,s_.b,d,s_.up,ll,W*(.85+.3*o.r()),ccf(i,a,sa,s_),k,undefined,opt.tf)}}
/* mirrorX: draws fn's triangles, then their mirror image across the middle (x to -x), so paired features are the same on both sides down
   to their jitter and shade. Only for things on the middle bones (body, chest, neck, head, jaw, tail). */
function mirrorX(o,fn){const T0=o.tri,rec=[];o.tri=(a,b,c,cc,mt,ka,kb,kc)=>{const cen=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3],h=o.hint?(typeof o.hint==='function'?o.hint(cen):o.hint):null;
  rec.push([a,b,c,cc,mt,ka,kb||ka,kc||kb||ka,h,o.tint]);T0(a,b,c,cc,mt,ka,kb,kc)};try{fn()}finally{o.tri=T0}
 const ph=o.hint,pt=o.tint,m=p=>[-p[0],p[1],p[2]];for(const[a,b,c,cc,mt,ka,kb,kc,h,ti]of rec){o.hint=h?m(h):null;o.tint=ti;T0(m(a),m(c),m(b),cc,mt,ka,kc,kb)}o.hint=ph;o.tint=pt}
/* the trunk: rings of the profile each kept upright in its own plane of z (a loft would tilt them where the neck climbs and push the
   throat out in front), sewn together, a cap at each end */
function wolfTrunk(o,S,cc,n,j,jr){const h=n/2,Rw=S.map(([z,y,rx,ry])=>{const pr=z>.46?WQH:WQB,row=[];for(let i=0;i<=h;i++){const a=-PI/2+i/h*PI,q=pr(a)*(i===0||i===h?1:1+(o.r()*2-1)*jr);row.push([Math.cos(a)*rx*q,y+Math.sin(a)*ry*q,z])}return row});
 mirrorX(o,()=>{rows(o,Rw,cc,FUR,p=>WOLFKZ(p[2]),{j,hint:c_=>[0,ringAt(S,c_[2])[0],c_[2]]});
  const cap=(i,dz)=>{const[z,y]=S[i],c=[0,y,z+dz],R_=Rw[i],ph=o.hint;o.hint=[0,y,z-dz*3];for(let q=0;q<h;q++)o.tri(c,R_[q],R_[q+1],o.jit(cc,j),FUR,WOLFKZ(z));o.hint=ph};cap(0,-.012);cap(S.length-1,.004)})}
function wolfLegs(o,D,c,fu,bone){const R=D.R,lg=D.legT||1,cw=c('claw'),lt=c('under'),bkc=D.pal.back?c('back'):shade(fu,.75),sk=D.spkL||1;for(const s of[-1,1]){const S_=s>0?'R':'L';for(const f of['F','B']){const A=R['leg'+f+S_],Kn=R['shin'+f+S_],P=R['paw'+f+S_],kA='leg'+f+S_,kS='shin'+f+S_,kP='paw'+f+S_,St=[A[0]+s*.012,.46,-.235];
  if(bone){const cc=c('bone');if(f==='B'){boneRod(o,A,St,.018,cc,K(kA));boneRod(o,St,Kn,.015,cc,K(kA,kS,.5))}else{boneRod(o,A,lerp(A,Kn,.5),.018,cc,K(kA));boneRod(o,lerp(A,Kn,.5),Kn,.015,cc,K(kA,kS,.5))}boneRod(o,Kn,add(P,[0,-.02,.01]),.012,cc,K(kS));
   for(const t of[-1,0,1])cone(o,add(P,[t*.016,-.03,.02]),[t*.15,-.2,1],.05,.008,cc,EYE,K(kP),4);continue}
  const sh=x=>shade(fu,x);
  if(f==='F'){/* the shoulder blade lying on the chest, the upper arm to the elbow, a slim straight forearm, the wrist, the pastern a little forward */
   loft(o,[{c:add(A,[s*-.028,.19,-.045]),rx:.095*lg,rz:.14*lg,k:K('chest',kA,.3),cc:fu,mt:FUR},{c:add(A,[s*-.006,.08,-.02]),rx:.088*lg,rz:.12*lg,k:K(kA),cc:fu,mt:FUR},{c:add(A,[0,-.025,-.006]),rx:.068*lg,rz:.08*lg,k:K(kA),cc:sh(.97),mt:FUR},
    {c:lerp(A,Kn,.5),rx:.062*lg,rz:.062*lg,k:K(kA),cc:sh(.96),mt:FUR},{c:add(Kn,[0,.02,0]),rx:.055*lg,rz:.054*lg,k:K(kA,kS,.5),cc:sh(.96),mt:FUR},{c:lerp(Kn,P,.55),rx:.05*lg,rz:.046*lg,k:K(kS),cc:mixc(fu,lt,.3),mt:FUR},{c:add(P,[0,.016,.012]),rx:.056*lg,rz:.052*lg,k:K(kS,kP,.6),cc:mixc(fu,lt,.42),mt:FUR}],{n:8,j:.09});
   /* the fringe behind the elbow and down the forearm */for(let i=0;i<3;i++){const p=add(lerp(A,Kn,.02+.17*i),[s*.006*(i-1),.0,-.05*lg]);spk(o,p,[s*.15,-.75,-1],[0,0,-1],(.075-.012*i)*sk,.05,i%2?sh(.86):mixc(fu,lt,.15),K(kA),.08)}}
  else{/* the hind leg: a great thigh from the croup to the stifle (forward), the gaskin back down to the hock (well behind), the hock to the paw */
   loft(o,[{c:add(A,[s*-.012,.07,.0]),rx:.09*lg,rz:.16*lg,k:K('body',kA,.35),cc:fu,mt:FUR},{c:add(A,[s*.006,-.03,.0]),rx:.1*lg,rz:.18*lg,k:K(kA),cc:fu,mt:FUR},{c:lerp(add(A,[0,-.03,0]),St,.55),rx:.088*lg,rz:.15*lg,k:K(kA),cc:sh(.97),mt:FUR},
    {c:St,rx:.072*lg,rz:.098*lg,k:K(kA),cc:sh(.96),mt:FUR},{c:lerp(St,Kn,.45),rx:.06*lg,rz:.078*lg,k:K(kA),cc:sh(.95),mt:FUR},{c:add(Kn,[0,.01,.002]),rx:.048*lg,rz:.062*lg,k:K(kA,kS,.5),cc:sh(.95),mt:FUR},{c:lerp(Kn,P,.5),rx:.041*lg,rz:.045*lg,k:K(kS),cc:mixc(fu,lt,.3),mt:FUR},
    {c:add(P,[0,.016,.012]),rx:.05*lg,rz:.052*lg,k:K(kS,kP,.6),cc:mixc(fu,lt,.42),mt:FUR}],{n:8,j:.09});
   /* the 'breeches': a fringe down the back of the thigh */for(let i=0;i<4;i++){const p=add(lerp(add(A,[0,.02,-.15*lg]),add(St,[0,.02,-.06]),i/3.5),[s*.03,0,0]);spk(o,p,[s*.2,-.9,-.65],[s*.3,0,-1],(.08-.01*i)*sk,.055,i%2?sh(.88):fu,K(kA),.08)}}
  /* the paw: a broad pad, four toes, a hooked claw on each */const pw=(D.pawS||1)*lg*1.1;lump(o,xf(add(P,[0,-.006,.03])),.058*pw,.032,.072*pw,10,mixc(fu,lt,.45),FUR,K(kP),{flat:.6});
  for(const t of[-1.5,-.5,.5,1.5]){const tp=add(P,[t*.024*pw,-.012,.086*pw-Math.abs(t)*.012]);lump(o,xf(tp),.021*pw,.021,.026*pw,6,mixc(fu,lt,.4),FUR,K(kP));cone(o,add(tp,[0,-.004,.02]),[t*.1,-.55,1],.045*pw,.01*pw,cw,D.iceClaw?GLOW:EYE,K(kP),4)}}}}
/* an eye: almond, slanted up at the outer corner, set where the brow meets the muzzle and turned half forward; g lifts it off the face
   (a mask over the face carries its eyes on top) */
function wolfEye(o,S,s,E,kh,g){const z=.652,a=s>0?.72:PI-.72,[y,rx,ry]=ringAt(S,z),q=WQH(a),hp=[Math.cos(a)*rx*q,y+Math.sin(a)*ry*q,z],hn=nrm([Math.cos(a)/rx,Math.sin(a)/ry,0]),
  fn=nrm(add(hn,[0,.05,.95])),u0=nrm(cross([0,1,0],fn)),v0=cross(fn,u0),sl=.3,u=add(mul(u0,Math.cos(sl)),mul(v0,Math.sin(sl)*s)),v=add(mul(v0,Math.cos(sl)),mul(u0,-Math.sin(sl)*s)),
  p=add(hp,mul(hn,.006+g)),dia=(c_,w,hh,off,cc,mt)=>{const q_=add(c_,mul(fn,off)),A=add(q_,mul(u,-w*s*.85)),B=add(q_,mul(v,hh)),C=add(q_,mul(u,w*s*1.15)),Dd=add(q_,mul(v,-hh*.75)),ph=o.hint;o.hint=sub(q_,mul(fn,.02));o.tri(A,C,B,cc,mt,kh);o.tri(A,Dd,C,cc,mt,kh);o.hint=ph};
 dia(p,.043,.022,0,col('#141210'),SKIN);dia(p,.032,.015,.003,E,GLOW);dia(add(p,mul(u,.002*s)),.007,.013,.005,col('#0c0806'),SKIN)}
function wolfHead(o,D,c,S,fu,bone){const kh=K('head'),kj=K('jaw'),E=c('eye'),dk=col('#141210'),tooth=c('tooth'),fc=bone?c('bone'):c('face'),hs=(D.headS||1.1)+.05,zt=S[S.length-1][0],RT=z=>{const[y,rx,ry]=ringAt(S,z);return[y+ry,y-ry,rx,y]};
 const zm=z=>z>.655?.655+(z-.655)*(D.snout||1):z,/* a point along the muzzle given in the design's own measure */
  HS=(z,a,g)=>{const[y,rx,ry]=ringAt(S,z),q=WQH(a)*(1+(g||0));return{p:[Math.cos(a)*rx*q,y+Math.sin(a)*ry*q,z],n:nrm([Math.cos(a)/rx,Math.sin(a)/ry,0])}},/* a point on the head's own surface at angle a */
  gum=col('#241414'),mouth=col('#4a1618');
 /* the nose: a broad black nose on the tip of the muzzle, a little over the lip */{const[t,b]=RT(zt-.01);const nc=bone?col('#2a2420'):c('nose');loft(o,[{c:[0,t-.014,zt-.042],rx:.036*hs,rz:.024*hs,k:kh,cc:nc,mt:SKIN},{c:[0,t-.012,zt-.014],rx:.047*hs,rz:.03*hs,k:kh,cc:nc,mt:SKIN},{c:[0,t-.017,zt+.012],rx:.036*hs,rz:.022*hs,k:kh,cc:shade(nc,1.1),mt:SKIN}],{n:8,cap1:.007,j:0});
}
 mirrorX(o,()=>{const s=1;
  /* the eyes: almond, slanted, set at the front of the skull where the muzzle begins and turned half forward, so they glare out from under the brow */
  {const z=.652,A_=a=>s>0?a:PI-a;wolfEye(o,S,s,E,kh,0);
   if(!bone){/* the brow: a heavy ridge over each eye, its inner end drawn down in a frown, and a pale mark above it */const hb=HS(z-.01,A_(.95));lump(o,xf(add(hb.p,mul(hb.n,.004)),0,s*.45,s*.42),.05*hs,.015,.032,8,shade(fu,.48),FUR,kh,{flat:.5});
    const hp=HS(z-.03,A_(1.08));lump(o,xf(add(hp.p,mul(hp.n,.004)),0,s*.3,s*.35),.026*hs,.009,.022,6,mixc(fc,fu,.15),FUR,kh,{flat:.6});
    /* a dark line from the eye's outer corner back along the cheek */const hl=HS(z-.05,A_(.55));box(o,xf(add(hl.p,mul(hl.n,.004)),0,s*.9,s*-.2),.006,.009,.05,shade(fu,.45),FUR,kh)}}
  if(!bone){/* the pale of the muzzle and cheeks */for(const z0 of[.665,.7,.74]){const z=zm(z0),[t,b,rx,y]=RT(z);lump(o,xf([s*rx*.78,b+(t-b)*.34,z]),.016,(t-b)*.3,.045,7,fc,FUR,kh,{flat:.7})}
   /* the ears: tall, pointed, set back on the skull, a paler inside */{const[t,b,rx]=RT(.55),e0=[s*.074*hs,t-.022,.55],L=(D.earL||1)*hs;loft(o,[{c:e0,rx:.072*hs,rz:.026,k:kh,cc:fu,mt:FUR},{c:add(e0,[s*.028*L,.07*L,-.012]),rx:.047*hs,rz:.018,k:kh,cc:fu,mt:FUR},{c:add(e0,[s*.04*L,.14*L,-.03]),rx:.003,rz:.003,k:kh,cc:shade(fu,.62),mt:FUR}],{n:4,side:[1,0,0],fwd:[0,0,1]});
    loft(o,[{c:add(e0,[0,.012,.022]),rx:.048*hs,rz:.006,k:kh,cc:c('ear'),mt:SKIN},{c:add(e0,[s*.03*L,.105*L,.0]),rx:.003,rz:.003,k:kh,cc:c('ear'),mt:SKIN}],{n:4,side:[1,0,0],fwd:[0,0,1]});
    /* pale tufts within the ear */for(let q=0;q<2;q++)spk(o,add(e0,[s*(.006+.014*q),.008,.024]),[s*(.1+.2*q),1,.12],[0,0,1],(.055-.012*q)*L,.03,mixc(fc,fu,.15*q),kh,.04)}
   /* the cheek ruffs: pale tufts in rows from below the eye back past the jaw's hinge, lying back and out and a little down, framing the face */
   const cl_=(D.cheekL||1);for(let i=0;i<5;i++){const z=lr(.6,.55,i/4),a=lr(.15,-.75,i/4),h=HS(z,s>0?a:PI-a,-.05);spk(o,h.p,[s*1.2,-.25-.35*i/4,-.35],h.n,(.11+.02*Math.sin(PI*i/4))*cl_*(.92+.16*o.r()),.1,mixc(fc,fu,.06+.12*o.r()),kh,.05,.6)}
   for(let r=0;r<3;r++){const z=[.6,.565,.53][r],n=[4,5,5][r];for(let i=0;i<n;i++){const a=lr(.32,-.95,(i+.5*(r%2)+.25)/n),h=HS(z,s>0?a:PI-a,-.04),out=h.n;
    spk(o,h.p,add(mul(out,r===0?1.1:.55),[0,-.5-.25*i/n,r===0?-.6:-1]),out,lr(.078,.098,r/2)*cl_*(.9+.2*o.r()),.088,mixc(fc,fu,(r===2?.3:.1)+.15*o.r()),kh,.05,.72)}}
   /* the crown: short tufts either side of the middle, between the ears, lying back */for(let i=0;i<2;i++){const z=.575-.024*i,[t]=RT(z);spk(o,[.016+.026*i,t-.008,z],[.12+.1*i,.25,-1],[0,1,0],.06,.05,shade(fu,.86+.1*i),kh,.05)}}

  /* the snarl: the dark gum drawn back along the upper jaw, a row of teeth, a fang at the corner of the front */{const za=zm(.64),zb=zm(.79),[t1,b1,r1]=RT(za),[t2,b2,r2]=RT(zb);tube(o,[[s*r1*.9,b1+.01,za-.03],[s*r1*.88,b1+.004,za],[s*lr(r1,r2,.5)*.88,RT(lr(za,zb,.5))[1]+.002,lr(za,zb,.5)],[s*r2*.85,b2+.002,zb]],[.009,.008,.007,.006],gum,SKIN,kh,{n:4});
   for(let i=0;i<6;i++){const z=lr(za+.005,zb-.035,i/5),[t,b,rx]=RT(z);cone(o,[s*rx*.76,b+.004,z],[0,-1,.05],.017+.006*i/5,.006,tooth,EYE,kh,3)}
   const zf=zm(.77),[tf,bf,rf]=RT(zf);cone(o,[s*rf*.72,bf+.006,zf],[0,-1,.12],.042*(D.fangL||1),.0105,tooth,EYE,kh,4);cone(o,[s*.012,RT(zb)[1]+.004,zb+.006],[0,-1,.15],.016,.005,tooth,EYE,kh,3)}})
 /* the lower jaw, dropped wide in the snarl: pale below, a dark gum and a row of teeth along it, a fang, a tongue, the mouth dark red within */
 {const J0=D.R.jaw,a=.42,J=p0=>{const p=sub(p0,J0);return add(J0,[p[0],p[1]*Math.cos(a)-p[2]*Math.sin(a),p[1]*Math.sin(a)+p[2]*Math.cos(a)])},zb=zm(.78),jy=z=>RT(z)[1]-.02,za=zm(.64);
  loft(o,[{c:J([0,jy(.585)-.004,.585]),rx:.08*hs,rz:.046,k:kj,cc:bone?fc:fu,mt:bone?EYE:FUR},{c:J([0,jy(zm(.68)),zm(.68)]),rx:.06*hs,rz:.034,k:kj,cc:fc,mt:bone?EYE:FUR},{c:J([0,jy(zb)+.003,zb]),rx:.045*hs,rz:.019,k:kj,cc:shade(fc,.94),mt:bone?EYE:FUR}],{n:8,cap1:.007,j:0});
  const ym=z=>jy(z)+.028;box(o,p=>add(J([0,ym((.6+zb)/2),(.6+zb)/2]),p),.062*hs,.01,zb-.6,col('#5a1e1e'),SKIN,kj);box(o,p=>add(J([0,ym((.64+zb)/2)+.006,(.64+zb)/2-.01]),p),.036*hs,.008,(zb-.64)*.85,col('#a04a50'),SKIN,kj);
  /* the inside of the mouth: dark red walls from the upper jaw down to the lower, back to the hinge, so the open mouth reads as a cavity */
  {const ph=o.hint,cen=J([0,(RT(za)[1]+jy(za))/2,za]);o.hint=cen;const W0=.05*hs,W1=.03*hs,P_=(x,z,up)=>up?[x,RT(z)[1]+.002,z]:J([x,ym(z)-.002,z]),z0=.6,z1=zb-.01;
   for(const s of[-1,1]){const A=P_(s*W0,z0,1),B=P_(s*W1,z1,1),C=P_(s*W1,z1,0),Dd=P_(s*W0,z0,0);o.tri(A,B,C,mouth,SKIN,kh,kh,kj);o.tri(A,C,Dd,mouth,SKIN,kh,kj,kj)}
   {const A=P_(-W0,z0,1),B=P_(W0,z0,1),C=P_(W0,z0,0),Dd=P_(-W0,z0,0);o.tri(A,B,C,shade(mouth,.7),SKIN,kh,kh,kj);o.tri(A,C,Dd,shade(mouth,.7),SKIN,kh,kj,kj)}o.hint=ph}
  mirrorX(o,()=>{const s=1;tube(o,[J([s*.05*hs,ym(za)-.004,za]),J([s*.046*hs,ym(lr(za,zb,.5))-.004,lr(za,zb,.5)]),J([s*.032*hs,ym(zb)-.004,zb])],.007,gum,SKIN,kj,{n:4});
   for(let i=0;i<5;i++){const z=lr(za+.01,zb-.035,i/4);cone(o,J([s*.045*hs*(1-.18*i/4),ym(z)-.004,z]),[0,1,.05],.016,.005,tooth,EYE,kj,3)}cone(o,J([s*.03*hs,ym(zb-.02),zb-.02]),[0,1,.12],.032*(D.fangL||1),.009,tooth,EYE,kj,4);cone(o,J([s*.01,ym(zb)-.002,zb+.004]),[0,1,.2],.013,.004,tooth,EYE,kj,3);
  
  /* a fringe of pale tufts under the jaw's hinge, into the throat */if(!bone)for(let i=0;i<2;i++){const z=.565+.03*i;spk(o,J([.022+.018*i,jy(z)-.035,z]),[.2,-.8,-.7],[0,-1,0],.065,.05,mixc(fc,fu,.12+.1*i),kj,.05)}})}}
function wolfBody(o,D,c){const R=D.R,fu=c('fur'),un=c('under'),bkc=c('back'),fcc=c('face'),S=wolfRings(D),sk=D.spkL||1;
 if(D.bones){wolfBones(o,D,c,S);return}
 /* two-toned: darker on the back, paler below, the throat and chest pale, the muzzle pale */
 o.tint=(cc,n,p)=>{if(p&&p[2]>.56){const[y,rx,ry]=ringAt(S,p[2]);if(p[1]<y+ry*.05&&!(p[2]<.6&&Math.abs(p[0])<rx*.3)||p[2]>.67&&n[1]<.6)return mixc(cc,fcc,.82);if(p[2]>.66&&n[1]>=.6)return mixc(cc,fcc,.28);if(p[2]<.655&&p[1]>y+ry*.05)return mixc(cc,bkc,.28)}
  if(p&&p[2]>.16&&p[2]<.52){const[y]=ringAt(S,p[2]),f=Math.max(sm(-.1,-.6,n[1]),p[1]<y?sm(.15,.7,n[2])*.9:0);if(f>0)return mixc(cc,un,f*.85)}
  return n[1]>.4?mixc(cc,bkc,sm(.4,.92,n[1])*.75):n[1]<-.25?mixc(cc,un,sm(-.25,-.8,n[1])*.75):cc};
 wolfTrunk(o,S,fu,16,.1,.03);
 wolfLegs(o,D,c,fu,false);const coatT=o.tint;o.tint=null;
 /* the fur: small tufts, many of them, lying close and overlapping like a pelt; each takes the coat's own colour where it grows (dark on the
    back, pale at the throat), a little lighter or darker by chance, so the fur grows out of the coat rather than sitting on it. The faces turned
    to the coat are in shade, so each row reads by the shadow under the row above */
 const rL=D.ruffL||1,rq=Math.min(1.28,Math.sqrt(rL)),lt=mixc(fu,un,.35),coatAt=(s_,v)=>{let c_=shade(coatT(fu,s_.up,s_.b),.93+.15*v);if(v>.9)c_=mixc(c_,un,.14);else if(v<.1)c_=mixc(c_,bkc,.18);return D.ice?mixc(c_,c('ice'),.12+.22*v):c_},
  mc=(i,a,sa,s_)=>coatAt(s_,o.r());
 /* the mane and the rest of the coat's tufts: the right half drawn and mirrored, so both sides match */
 mirrorX(o,()=>{
 /* the mane: eleven close rows from behind the ears to the withers, the tufts longest at the nape and throat and lying flatter toward the back */
 for(let r=0;r<11;r++){const t=r/10,z=lr(.515,.14,t),[y,rx,ry]=ringAt(S,z),half=lr(1.32,.34,sm(.3,1,t))-(t<.2?.08:0),a0=PI*(.5-half),a1=PI*(.5+half),W=.085*rq,
   n=Math.max(4,Math.ceil((a1-a0)*(rx+ry)*.5/(W*.8))),L=lr(.085,.105,Math.sin(PI*Math.min(1,t*1.6)))*(t>.7?lr(1,.72,(t-.7)/.3):1)*rq;
  spkRing(o,S,z,a0,PI/2,Math.ceil(n/2),L,W,mc,lr(.3,.12,t),WOLFKZ(z),{off:r%2,f:.92,zj:.022,tf:.48,lf:sa=>sa>.6?1.12:sa<-.4?1.08:1,down:1.15,droop:.48})}
 /* the bib: pale tufts in close rows down the throat and the front of the chest, hanging down */for(let r=0;r<6;r++){const z=lr(.47,.24,r/5),n=3;for(let i=0;i<n;i++){const a=-PI/2+lr(.12,1,(i+.5*(r%2)+.25)/n)+(o.r()-.5)*.08,s_=wSurf(S,z+(o.r()-.5)*.025,a,.93),sx=Math.cos(a);
  const nb=nrm([sx*.3,-.6,.75]),dn=[sx*.25+(o.r()-.5)*.15,-1,-.1],dt=add(sub(dn,mul(nb,dot(dn,nb))),mul(nb,.3));spk(o,s_.b,dt,nb,lr(.08,.1,Math.sin(PI*r/5))*rq*(.9+.2*o.r()),.09,mixc(coatAt(s_,.4+.6*o.r()),fcc,.3),WOLFKZ(z),.05,.68)}}
 /* the ridge: the mane carried on down the back in small tufts lying flat, a pair at each step */const nr=Math.round((D.ridge===undefined?6:D.ridge)*.8),rgL=Math.min(1.3,D.ridgeL||1);for(let i=0;i<nr;i++){const z=lr(.12,-.28,i/Math.max(1,nr-1)),a=PI/2-.2+(o.r()-.5)*.08,s_=wSurf(S,z,a,.92);
  spk(o,s_.b,add(mul(s_.up,.18*rgL),[0,0,-1]),s_.up,.062*rgL*(1-.4*i/nr)*sk,.06,coatAt(s_,o.r()),WOLFKZ(z),.05,.75)}
 /* the fringe along the belly */for(let i=0;i<3;i++){const z=lr(.08,-.08,i/2),s_=wSurf(S,z,-PI/2+.6);spk(o,s_.b,[.15,-.5,-1],s_.up,.055*sk,.06,coatAt(s_,o.r()),WOLFKZ(z),.05)}
 /* a few tufts over the points of the shoulders, where the mane runs out */for(let i=0;i<4;i++){const z=.25-.04*i,s_=wSurf(S,z,.15+.1*i,.92);spk(o,s_.b,add(mul(s_.up,.25),[0,-.25,-1]),s_.up,(.075-.008*i)*rq,.065,coatAt(s_,o.r()),WOLFKZ(z),.05)}
 });
 /* the brush of the tail: a long tapering core hung down from the croup, its spikes lying down along it, bushiest in the middle, a soft point */
 {const k=K('tail'),tl=D.tailL||1,P=[[0,.765,-.47],[0,.722,-.512],[0,.63,-.54],[0,.52-.04*(tl-1),-.552],[0,.405-.08*(tl-1),-.556],[0,.29-.12*(tl-1),-.555]],tip=mixc(fu,c('tip'),.6);
  loft(o,[{c:P[0],rx:.034,rz:.034,k,cc:fu,mt:FUR},{c:P[1],rx:.046,rz:.05,k,cc:fu,mt:FUR},{c:P[2],rx:.054,rz:.06,k,cc:fu,mt:FUR},{c:P[3],rx:.052,rz:.058,k,cc:shade(fu,.95),mt:FUR},{c:P[4],rx:.04,rz:.044,k,cc:mixc(fu,tip,.5),mt:FUR},{c:P[5],rx:.004,rz:.004,k,cc:tip,mt:FUR}],{n:7,j:.06});
  for(let i=0;i<5;i++){const a_=P[i],b_=P[i+1],d=nrm(sub(b_,a_)),X=[1,0,0],Y=nrm(cross(d,X)),rad=[.034,.05,.056,.052,.04][i];
   for(const an of i===0?[.4,PI-.4,PI/2]:i===4?[.3,PI-.3,-PI/2]:[0,PI,.6,PI-.6,PI/2,-PI/2,-.7,-PI+.7]){const up=nrm(add(mul(X,Math.cos(an)),mul(Y,Math.sin(an)))),p=add(lerp(a_,b_,.3+.25*(Math.abs(Math.cos(an))<.9?1:0)),mul(up,rad*.85)),
    L=[.1,.14,.155,.14,.1][i]*tl*(Math.sin(an)<-.3?.8:1),ti=i>=4?mixc(fu,tip,.6):Math.sin(an)>.4?mixc(fu,un,.3):Math.sin(an)<-.4?mixc(fu,bkc,.4+.2*o.r()):mixc(fu,o.r()<.5?bkc:un,.15);
    spk(o,p,add(d,mul(up,i>=4?.12:.2)),up,L*(.9+.2*o.r()),.12,D.ice?mixc(ti,c('ice'),.25):ti,k,.05)}}
  spk(o,lerp(P[4],P[5],.2),sub(P[5],P[4]),[0,0,-1],.1*tl,.09,tip,k,.05)}
 wolfHead(o,D,c,S,fu,false);wolfGear(o,D,c,S)}
/* a point on a band round the neck, laid across the neck's rise (lower at the throat, further back at the nape) and on its true section */
const neckPt=(S,z0,a,g,tilt)=>{const z=z0-Math.sin(a)*tilt,[y,rx,ry]=ringAt(S,z),q=(z>.46?WQH:WQB)(a);return[Math.cos(a)*(rx*q+g),y+Math.sin(a)*(ry*q+g),z]};
/* scars, gear, crystals and the rest, each the design's choice */
function wolfGear(o,D,c,S){const R=D.R,kh=K('head');
 /* scars: thin red cuts across the flank, the shoulder and the brow */if(D.scars){const sc_=col('#8a2a26');for(let i=0;i<D.scars;i++){const s=i%2?1:-1,z=[.12,-.2,.28,-.05,.04][i%5],[y,rx,ry]=ringAt(S,z),a=[.2,.45,.1,.6,.35][i%5];box(o,xf([s*(rx+.002),y+ry*Math.sin(a)*.6,z],0,0,s*.25),.006,.08,.012,sc_,SKIN,WOLFKZ(z))}
  const[y,rx,ry]=ringAt(S,.63);box(o,xf([.03,y+ry*.8,.63],0,0,.6),.006,.05,.01,sc_,SKIN,kh)}
 /* the moss of the old forest wolves */if(D.moss){const mc=c('moss');for(let i=0;i<D.moss;i++){const z=lr(.3,-.4,o.r()),[y,rx,ry]=ringAt(S,z),a=PI*(.3+.4*o.r());lump(o,xf([Math.cos(a)*rx*.95,y+Math.sin(a)*ry*.95,z]),.04+.03*o.r(),.022,.05+.03*o.r(),8,shade(mc,.85+.3*o.r()),FUR,WOLFKZ(z),{flat:.5})}}
 /* the rot of the undead wolf: ribs showing through torn hide */if(D.ribs){const bc=c('bone');for(const s of[-1,1])for(let i=0;i<4;i++){const z=.16-.075*i,[y,rx,ry]=ringAt(S,z);box(o,xf([s*(rx+.004),y-ry*.1,z],0,0,s*.15),.012,ry*1.1,.022,bc,EYE,WOLFKZ(z));if(!i)lump(o,xf([s*(rx-.005),y-ry*.1,z-.11]),.012,ry*.5,.13,8,col('#3a2020'),SKIN,WOLFKZ(z),{flat:.6})}}
 /* a leather collar set with iron spikes */if(D.collar){const z=.4,[y,rx,ry]=ringAt(S,z),k=WOLFKZ(z),lt=c('strap'),ir=c('iron');loft(o,Array.from({length:17},(_,i)=>{const a=i/16*TAU;return{c:neckPt(S,z,a,.03,.07),rx:.035,rz:.01,k,cc:lt,mt:LEATH}}),{n:4,side:[0,0,1],fwd:[0,1,0]});
  for(let i=0;i<9;i++){const a=PI*1.5+(i-4)*.42,ca=Math.cos(a),sa=Math.sin(a);cone(o,neckPt(S,z,a,.04,.07),[ca,sa,0],.055,.014,ir,MET(.55),k,4)}}
 /* a foreleg bound in leather straps, a bone lashed along it */if(D.wrap){const A=R.shinFR,P=R.pawFR,k=K('shinFR'),lt=c('strap');for(const t of[.2,.38,.56])loft(o,Array.from({length:9},(_,i)=>{const a=i/8*TAU,p=lerp(A,P,t);return{c:[p[0]+Math.cos(a)*.047,p[1]+(i/8-.5)*.02,p[2]+Math.sin(a)*.05],rx:.014,rz:.006,k,cc:lt,mt:LEATH}}),{n:4,side:[0,1,0],fwd:[1,0,0]});boneRod(o,add(lerp(A,P,.1),[.052,0,.01]),add(lerp(A,P,.66),[.052,0,.01]),.012,c('bone'),k)}
 /* a necklace of bones and teeth on a thong, slung over one shoulder */if(D.boneNeck){const z=.4,[y,rx,ry]=ringAt(S,z),k=WOLFKZ(z),lt=c('strap'),bc=c('bone');loft(o,Array.from({length:17},(_,i)=>{const a=i/16*TAU;return{c:add(neckPt(S,z,a,.03,.07),[0,0,Math.cos(a)*.05]),rx:.024,rz:.008,k,cc:lt,mt:LEATH}}),{n:4,side:[0,0,1],fwd:[0,1,0]});
  for(let i=0;i<6;i++){const a=PI*1.5+(i-2.5)*.55,p=add(neckPt(S,z,a,.045,.07),[0,0,Math.cos(a)*.05]);if(i%2)boneRod(o,p,add(p,[Math.cos(a)*.01,-.08,.01]),.009,bc,k);else cone(o,p,[Math.cos(a)*.3,-1,.15],.06,.012,c('tooth'),EYE,k,4)}}
 /* a hunter's cord of teeth */if(D.charm){const z=.42,[y,rx,ry]=ringAt(S,z),k=WOLFKZ(z);tube(o,Array.from({length:13},(_,i)=>{const a=i/12*TAU;return neckPt(S,z,a,.03,.07)}),.008,c('cord'),CLOTH,k,{n:4});for(let i=0;i<5;i++){const a=-PI/2+(i-2)*.38;cone(o,add(neckPt(S,z,a,.035,.07),[0,0,.01]),[0,-1,.2],.06,.012,c('tooth'),EYE,k,4)}}
 /* the raider's tack: straps round the muzzle and over the head, a harness crossing the chest to an iron ring, a saddle on the shoulders */
 if(D.tack){const lt=c('strap'),ir=c('iron'),ring=(p,r,k,ax)=>tube(o,Array.from({length:9},(_,i)=>{const a=i/8*TAU;return ax==='x'?add(p,[0,Math.cos(a)*r,Math.sin(a)*r]):add(p,[Math.cos(a)*r,Math.sin(a)*r,0])}),.006,ir,MET(.55),k,{n:4});
  {const z=.77,[y,rx,ry]=ringAt(S,z);loft(o,Array.from({length:13},(_,i)=>{const a=i/12*TAU;return{c:[Math.cos(a)*(rx+.012),y+Math.sin(a)*(ry+.012),z],rx:.016,rz:.006,k:kh,cc:lt,mt:LEATH}}),{n:4,side:[0,0,1],fwd:[0,1,0]});
   const[yh,rxh,ryh]=ringAt(S,.6);for(const s of[-1,1]){const p0=[s*(rx+.01),y,z],p1=[s*(rxh+.012),yh-.01,.64],p2=[s*rxh*.7,yh+ryh*.8,.55];tube(o,[p0,p1,p2,[0,yh+ryh+.012,.54]],.009,lt,LEATH,kh,{n:4});ring(p1,.018,kh,'x')}}
  {const zc=.38,[y,rx,ry]=ringAt(S,zc),k=WOLFKZ(zc),cr=[0,y-ry-.03,zc+.03];ring(cr,.03,k);for(const s of[-1,1]){const[y2,rx2,ry2]=ringAt(S,.18);tube(o,[cr,[s*rx*.85,y-ry*.3,zc-.02],[s*(rx2+.01),y2+ry2*.5,.18],[s*rx2*.5,y2+ry2+.01,.12]],.012,lt,LEATH,i=>WOLFKZ(lr(zc,.12,i/3)),{n:4})}
   const[y3,rx3,ry3]=ringAt(S,.05);tube(o,[cr,[0,y-ry-.03,.2],[0,y3-ry3-.012,.05]],.013,lt,LEATH,i=>WOLFKZ(lr(zc,.05,i/2)),{n:4})}
  backPlate(o,S,-.06,.2,PI*.16,PI*.84,.035,c('saddle'),LEATH,WOLFKZ,{rivets:ir});{const[y,rx,ry]=ringAt(S,.2);box(o,xf([0,y+ry+.06,.19],.2,0,0),.1,.07,.03,shade(c('saddle'),.9),LEATH,WOLFKZ(.2));const[y2,rx2,ry2]=ringAt(S,-.06);box(o,xf([0,y2+ry2+.05,-.06],-.25,0,0),.16,.06,.03,shade(c('saddle'),.9),LEATH,WOLFKZ(-.06))}
  for(const z of[.0,.16]){const[y,rx,ry]=ringAt(S,z),k=WOLFKZ(z);loft(o,Array.from({length:9},(_,i)=>{const a=lr(PI*.15,-PI*1.15,i/8);return{c:[Math.cos(a)*(rx+.014),y+Math.sin(a)*(ry+.014),z],rx:.028,rz:.008,k,cc:lt,mt:LEATH}}),{n:4,side:[0,0,1],fwd:[0,1,0]})}}
 /* the armoured warg: plates over the shoulders with a spike each, a spiked ridge of plates down the back, a brow plate, iron on the forelegs, bones and a chain hung from the saddle */
 if(D.armour){const ir=c('iron'),M_=MET(.45);backPlate(o,S,.06,.34,PI*.2,PI*.8,.05,ir,M_,WOLFKZ,{spikes:4,spL:.12,rivets:c('rivet')});backPlate(o,S,.36,.48,PI*.25,PI*.75,.04,ir,M_,WOLFKZ,{spikes:2,spL:.09});
  for(const s of[-1,1]){const S_=s>0?'R':'L',A=R['legF'+S_],k=K('chest','legF'+S_,.5),c0=add(A,[s*.1,.1,.0]);
   /* the pauldron: three curved plates overlapping down the shoulder, riveted, a spike from the top one */for(let i=0;i<3;i++){const p=add(c0,[s*(-.005*i),.05-.075*i,.0]);lump(o,xf(p,0,0,s*-(.35+.12*i)),.085-.008*i,.03,.17-.015*i,12,shade(ir,1.06-.08*i),M_,k,{jag:.02,flat:.75});lump(o,xf(add(p,[s*.012,-.022,0]),0,0,s*-(.35+.12*i)),.088-.008*i,.008,.172-.015*i,8,shade(ir,.7),M_,k,{jag:.02,flat:.9});for(const t of[-.6,.6])lump(o,xf(add(p,[s*.07,-.012,t*.11])),.01,.01,.01,5,c('rivet'),MET(.6),k)}cone(o,add(c0,[s*.06,.06,0]),[s,.45,0],.12,.03,shade(ir,1.15),MET(.5),k,4);
   legGuard(o,lerp(R['shinF'+S_],R['pawF'+S_],.05),lerp(R['shinF'+S_],R['pawF'+S_],.68),.062,s,ir,K('shinF'+S_),2)}
  {const[y,rx,ry]=ringAt(S,.6),Rw=[];for(let i=0;i<=3;i++){const z=lr(.52,.68,i/3),[y2,rx2,ry2]=ringAt(S,z),row=[];for(let j=0;j<=3;j++){const a=lr(PI*.2,PI*.5,j/3);row.push([Math.cos(a)*(rx2+.014),y2+Math.sin(a)*(ry2+.014),z])}Rw.push(row)}mirrorX(o,()=>rows(o,Rw,ir,M_,()=>kh,{hint:[0,y,.6]}));cone(o,[0,y+ry+.012,.58],[0,1,-.25],.1,.022,shade(ir,1.15),MET(.5),kh,4)}
  backPlate(o,S,-.08,.1,PI*.18,PI*.82,.07,c('saddle'),LEATH,WOLFKZ,{});{const[y,rx,ry]=ringAt(S,0);for(const s of[-1,1]){const p=[s*(rx+.08),y+ry*.2,0];boneRod(o,p,add(p,[s*.01,-.13,.02]),.011,c('bone'),WOLFKZ(0));tube(o,[add(p,[0,0,-.06]),add(p,[s*.01,-.08,-.07]),add(p,[0,-.16,-.06])],.008,shade(ir,1.1),MET(.55),WOLFKZ(0),{n:4})}}}
 /* ice: crystals breaking from the shoulders, the ruff, the back and the tail */if(D.ice){const ic=c('ice'),nI=Math.ceil(D.ice/2);mirrorX(o,()=>{for(let i=0;i<nI;i++){const t=i/Math.max(1,nI-1),z=lr(.36,-.3,t),[y,rx,ry]=ringAt(S,z),s=1,a=lr(.35,1.1,o.r()),p=[s*Math.cos(a)*rx,y+Math.sin(a)*ry,z];iceCluster(o,p,[s*Math.cos(a),Math.sin(a)+.3,-.4],lr(.09,.17,Math.sin(PI*lr(.1,.9,t)))*(D.iceL||1),.026,ic,WOLFKZ(z),3)}
  {const s=1,A=R.legFR;iceCluster(o,add(A,[s*.14,.14,0]),[s,.45,-.2],.2*(D.iceL||1),.04,ic,K('chest'),4)}});iceCluster(o,[0,.34,-.635],[0,-1,-.3],.1,.02,ic,K('tail'),3)}
 /* the void: purple light in cracks down the flanks and legs, crystals of it at the shoulders, a mask of bare skull over the face */
 if(D.voidL){const gl=c('glow');for(const s of[-1,1]){for(let i=0;i<5;i++){const z=[.22,.1,-.04,-.18,-.3][i],[y,rx,ry]=ringAt(S,z),a=[.15,.45,.05,.35,.2][i];for(let j=0;j<2;j++)box(o,xf([s*(rx+.003),y+ry*(a-.12*j),z+.02*j],0,0,s*(j?-.5:.5)),.006,.06,.014,gl,GLOW,WOLFKZ(z))}
   for(const f of['F','B']){const S_=s>0?'R':'L',p=lerp(R['leg'+f+S_],R['shin'+f+S_],.5);box(o,xf(add(p,[s*.075,0,0]),0,0,s*.3),.006,.08,.012,gl,GLOW,K('leg'+f+S_))}
   }mirrorX(o,()=>iceCluster(o,add(R.legFR,[.13,.16,.02]),[1,.6,-.15],.18,.035,c('ice'),K('chest'),3));
  {const Rw=[];for(let i=0;i<=4;i++){const z=lr(.56,.8,i/4),[y,rx,ry]=ringAt(S,z),row=[];for(let j=0;j<=4;j++){const a=lr(-PI*.08,PI*.5,j/4);row.push([Math.cos(a)*(rx+.008),y+Math.sin(a)*(ry+.008),z])}Rw.push(row)}mirrorX(o,()=>rows(o,Rw,c('bone'),EYE,()=>kh,{hint:[0,ringAt(S,.66)[0],.66]}));
   for(const s of[-1,1])wolfEye(o,S,s,c('eye'),kh,.012)}}}
/* the skeleton wolf: a skull, the spine and its ribs, breastbone, shoulder blades and hip bones, the long bones of the legs, the tail's little bones */
function wolfBones(o,D,c,S){const bc=c('bone'),dk=col('#141210'),E=c('eye'),Y=(z,f)=>{const[y,rx,ry]=ringAt(S,z);return y+ry*f};
 for(let i=0;i<=22;i++){const z=lr(.53,-.44,i/22),k=WOLFKZ(z),yy=Y(z,z>.32?.15:.6);lump(o,xf([0,yy,z]),.03,.026,.028,8,shade(bc,i%2?.92:1),EYE,k,{lit:1});if(i%2===0&&z<.3&&z>-.3)cone(o,[0,yy+.02,z],[0,1,-.4],.06,.013,bc,EYE,k,4)}
 tube(o,Array.from({length:10},(_,i)=>{const z=lr(.53,-.44,i/9);return[0,Y(z,z>.32?.15:.6),z]}),.013,bc,EYE,i=>WOLFKZ(lr(.53,-.44,i/9)),{n:5});
 for(let i=0;i<8;i++){const z=.26-.045*i,[y,rx,ry]=ringAt(S,z),k=WOLFKZ(z),f=(1-.04*i)*.9;for(const s of[-1,1])tube(o,Array.from({length:6},(_,j)=>{const a=lr(PI*.42,-PI*.42,j/5);return[s*(.02+Math.cos(a)*rx*.92*f),y+Math.sin(a)*ry*.88*f,z-.035*j]}),.009,bc,EYE,k,{n:4})}
 tube(o,[.3,.18,.06,-.04].map(z=>[0,Y(z,-.75),z-.06]),.014,bc,EYE,i=>WOLFKZ(lr(.3,-.04,i/3)),{n:4});
 lump(o,xf([0,Y(-.36,.35),-.36]),.075,.045,.1,10,bc,EYE,K('body'),{lit:1});
 for(const s of[-1,1]){const S_=s>0?'R':'L';boneRod(o,D.R['legF'+S_],[s*.09,Y(.2,.8),.2],.022,bc,K('chest'));boneRod(o,[s*.05,Y(-.36,.4),-.36],D.R['legB'+S_],.02,bc,K('body'))}
 for(let i=0;i<10;i++){const t=i/9,p=[0,lr(.765,.33,t),-.47-.165*Math.sqrt(t)];lump(o,xf(p),.022*(1-.5*t),.024*(1-.5*t),.022,7,bc,EYE,K('tail'),{lit:1})}
 /* the skull: a long snout of bone, dark sockets with a cold light, teeth bared */const kh=K('head');loft(o,S.filter(r=>r[0]>.47).map(([z,y,rx,ry])=>({c:[0,y,z],rx:rx*.86,rz:ry*.84,k:kh,cc:bc,mt:EYE})),{n:12,side:[1,0,0],fwd:[0,1,0],cap0:.01,cap1:.004,j:.05});
 for(const s of[-1,1]){const[y,rx,ry]=ringAt(S,.635);box(o,xf([s*rx*.74,y+ry*.4,.64],0,s*.45,0),.045,.034,.02,dk,SKIN,kh);box(o,xf([s*(rx*.74+.006),y+ry*.4,.645],0,s*.45,0),.018,.014,.012,E,GLOW,kh)}
 wolfLegs(o,D,c,bc,true);wolfHead(o,D,c,S,bc,true)}
/* aoR: the baked shade looks only close by, so the crevices between the tufts of the mane darken a little, not to black */
const WOLFD={fam:'bear',rig:'wolf',skel:'quad',h:1,aoR:.05,dress:wolfBody};
const WOLFP={back:'#4a443c',fur:'#6e665c',under:'#b8ac98',face:'#cbbfa8',eye:'#f2b632',nose:'#161414',claw:'#26221e',ear:'#5a4a46',tooth:'#ece4cc',tip:'#e0d8c8',bone:'#d8ceb2',moss:'#5a7a34',ice:'#a8e2f6',iron:'#5e6064',rivet:'#a4a49e',strap:'#6a3e26',saddle:'#7a4a2c',cord:'#8a7450',glow:'#b45aff'};
const WP=o=>Object.assign({},WOLFP,o);
const WARGD=Object.assign({},WOLFD,{rig:'warg',headY:-.045,snout:1.06});
/* the common wolves */
DES.wolfgrey=Object.assign({},WOLFD,{seed:5901,pal:WP({back:'#504c49',fur:'#76706a',under:'#c2baae',face:'#d2cabc',tip:'#3a3734'})});
DES.wolfpup=Object.assign({},WOLFD,{seed:5921,headS:1.22,earL:1.1,snout:.8,ruffL:.55,ridge:3,ridgeL:.5,fangL:.6,tailL:.8,pawS:1.1,pal:WP({tip:'#5a5450',back:'#6e6865',fur:'#8e8680',under:'#d8d0c4',face:'#e2dacc',eye:'#d8b850'})});
DES.wolfhunter=Object.assign({},WOLFD,{seed:5931,charm:1,scars:2,pal:WP({back:'#523f2f',fur:'#7a5e44',under:'#c4a888',face:'#d4bc9a',tip:'#3a2c22',eye:'#e8a030'})});
DES.wolfweald=Object.assign({},WOLFD,{seed:6031,moss:7,pal:WP({back:'#3f392d',fur:'#5e5442',under:'#8a8068',face:'#a49a80',tip:'#2e2a22',eye:'#c8e040'})});
DES.wolfrot=Object.assign({},WOLFD,{seed:6051,ribs:1,ruffL:.8,scars:3,pal:WP({back:'#353631',fur:'#4e5048',under:'#6a6a5e',face:'#8a8a7c',tip:'#6a6a60',eye:'#8ff2ff',ear:'#3a3030'})});
DES.wolfbones=Object.assign({},WOLFD,{seed:6061,bones:1,headS:.95,pal:WP({bone:'#d9c896',eye:'#8ff2ff'})});
/* the timber dire wolf (the user's sheet 1): brown-grey, a spiked collar, a foreleg bound with a bone, scars */
DES.wolfdire=Object.assign({},WOLFD,{hump:0.03,seed:5941,bulk:.12,headS:1.12,ruffL:1.2,ridge:8,ridgeL:1.2,fangL:1.35,legT:1.08,collar:1,wrap:1,scars:4,pal:WP({tip:'#3a3028',back:'#4a3f34',fur:'#6e5e4c',under:'#b4a48a',face:'#c8b89c'})});
DES.wolfgreyjaw=Object.assign({},DES.wolfdire,{seed:5951,wrap:0,pal:WP({tip:'#3a3836',back:'#484542',fur:'#6a6660',under:'#aaa298',face:'#c4bcb0',eye:'#ffb030'})});
/* the frost wolf (sheet 2): pale blue-white, crystals of ice from the shoulders, ruff and back, a cold light in the eyes, icy claws */
DES.wolfsnow=Object.assign({},WOLFD,{seed:6011,ice:4,iceL:.7,pal:WP({back:'#9cbedc',fur:'#c6e0f2',under:'#e6f2fa',face:'#f0f7fc',tip:'#dceef8',eye:'#7ec8ff',ear:'#98aec2',claw:'#8ad0ee',ice:'#a4e8ff'})});
DES.wargsnow=Object.assign({},WARGD,{hump:0.04,seed:5991,bulk:.22,headS:1.14,ruffL:1.25,fangL:1.4,legT:1.12,ice:8,iceClaw:1,pal:WP({back:'#8cb6dc',fur:'#bcdaf2',under:'#e2f0fa',face:'#eef6fc',tip:'#d4ecfa',eye:'#5ef0ff',ear:'#8aa6c0',claw:'#7ad8f4',ice:'#9ae4ff'})});
DES.wargrime=Object.assign({},DES.wargsnow,{hump:0.05,seed:6001,bulk:.3,ice:14,iceL:1.25,ruffL:1.4,fangL:1.6,pal:WP({back:'#7ca8d2',fur:'#aed0ec',under:'#dcecf8',face:'#eaf4fb',tip:'#cce6f8',eye:'#5ef0ff',ear:'#84a2be',claw:'#6ad4f6',ice:'#8ee0ff'})});
/* the shadow wolf (sheet 3): black and purple, the void's light in cracks and crystals, a mask of skull */
DES.wargshadow=Object.assign({},WARGD,{hump:0.04,seed:5981,bulk:.2,headS:1.12,ruffL:1.3,ridge:9,ridgeL:1.4,fangL:1.4,legT:1.1,voidL:1,pal:WP({back:'#231c30',fur:'#3a3048',under:'#4a3e5a',face:'#58506a',tip:'#6a3aa8',eye:'#d08aff',ear:'#3a2a44',claw:'#1a1620',ice:'#9a5ae6',bone:'#6e6478',glow:'#b45aff'})});
/* the raider warg (warg sheet 1): dark grey-brown, straps round the muzzle, a harness across the chest, a saddle */
DES.wargbrown=Object.assign({},WARGD,{hump:0.06,seed:5961,bulk:.3,headS:1.16,ruffL:1.2,ridge:9,ridgeL:1.3,fangL:1.6,legT:1.16,earL:.85,tack:1,scars:3,pal:WP({back:'#393633',fur:'#55504a',under:'#7a7066',face:'#8a8076',tip:'#2a2826',eye:'#f2b632',strap:'#6e3e24',saddle:'#7a4a2c'})});
/* the armoured warg (warg sheet 2): white fur under iron plates and spikes, a saddle hung with bones and chain, scars */
DES.warggrizzle=Object.assign({},WARGD,{hump:0.06,seed:5971,bulk:.32,headS:1.16,ruffL:1.1,ridge:0,fangL:1.6,legT:1.16,armour:1,scars:4,pal:WP({back:'#a5a29f',fur:'#d4d0c8',under:'#e6e2da',face:'#ece8e0',tip:'#c4c0b6',eye:'#e8a030',iron:'#6a6c6e',rivet:'#a8a8a2',strap:'#5a3a24',saddle:'#7a4a2c'})});
/* the alpha (warg sheet 3): a great spiky mane, a necklace of bones, scars, eyes like embers */
DES.wolfmane=Object.assign({},WOLFD,{hump:0.05,seed:6021,bulk:.25,headS:1.14,ruffL:1.6,ridge:11,ridgeL:1.7,fangL:1.6,legT:1.12,cheekL:1.3,boneNeck:1,scars:5,pal:WP({back:'#6b6865',fur:'#8a8680',under:'#b4ada4',face:'#c8c2b8',tip:'#4e4a46',eye:'#ff7a2a'})});
DES.wolflead=Object.assign({},DES.wolfmane,{seed:5911,bulk:.15,ruffL:1.4,ridgeL:1.4,scars:3,pal:WP({back:'#322f2d',fur:'#4a4642',under:'#6e665e',face:'#8a827a',tip:'#222020',eye:'#ff8a30'})});
DES.wolfmossjaw=Object.assign({},DES.wolfdire,{seed:6041,moss:16,bulk:.3,collar:0,wrap:0,pal:WP({tip:'#2a281e',back:'#353226',fur:'#4e4a38',under:'#6e6a52',face:'#8a866a',eye:'#b8f040',moss:'#4e7a2a'})});
/* the wolf's bite: crouched and drawn back through the wind-up, the forepaws reaching and the jaws wide in the lunge */
function wolfAtk(B,st,e,u,dt,t){let w=0,q=0;if(st==='wind'){const p=cl(1-e.t/(e.wT||.5),0,1);w=ease(Math.min(1,p/.7))}else if(st==='strike'){q=cl(1-e.t/.24,0,1);w=1-eout(q)}
 u.gw=(u.gw||0)+(w-(u.gw||0))*(st==='strike'?1:1-Math.exp(-dt*12));const r=u.gw,sn=Math.sin(PI*q);
 B.body.rotation.x=B.body.rotation.x*(1-r)+.1*r-.3*sn;B.neck.rotation.x=B.neck.rotation.x*(1-r)+.38*r-.42*sn;B.head.rotation.x=B.head.rotation.x*(1-r)-.22*r+.3*sn;
 for(const S_ of['L','R']){const F_=B['legF'+S_],H_=B['legB'+S_],Fs=B['shinF'+S_],Hs=B['shinB'+S_];F_.rotation.x=F_.rotation.x*(1-r)-.18*r-.7*sn;Fs.rotation.x=Fs.rotation.x*(1-r)+.25*r+.3*sn;H_.rotation.x=H_.rotation.x*(1-r)-.3*r+.5*sn;Hs.rotation.x=Hs.rotation.x*(1-r)+.2*r}
 B.jaw.rotation.x+=((st==='wind'?.1:st==='strike'?.3*(1-q*.6):Math.max(0,Math.sin(t*.9))>.97?.1:0)-B.jaw.rotation.x)*(1-Math.exp(-dt*16));return true}

/* ---- v11.08 samples (round 2, after the user's sickle-fly sheets of 18 Dec): the sickle-fly. A wasp's long banded abdomen ending in a
   sting, a plated thorax, a head of great compound eyes, feelers and hooked mandibles; two pairs of veined wings; four spiny walking legs;
   and in front two raptorial arms, each a spined forelimb ending in a curved blade, raised and struck down like a mantis's. Built on the
   bird's bones, so it flies, rears its blades in the wind-up and slashes in the blow. ---- */
RIG.fly=(R=>{for(const s of['wing','hand','leg','foot']){const p=R[s+'R'];R[s+'L']=[-p[0],p[1],p[2]]}return R})({root:[0,0,0],body:[0,0,0],neck:[0,.03,.13],head:[0,.05,.19],jaw:[0,.02,.25],tail:[0,0,-.07],
 wingR:[.045,.06,.06],handR:[.24,.075,.02],legR:[.06,-.02,.1],footR:[.125,-.03,.22]});
const FLYTH=[[-.075,0,.03,.03],[-.055,.004,.056,.058],[-.02,.01,.068,.07],[.03,.016,.068,.072],[.075,.02,.06,.064],[.11,.024,.046,.05],[.13,.028,.028,.03]];
const FLYAB=[[-.055,0,.035,.035],[-.085,-.004,.062,.058],[-.13,-.012,.084,.076],[-.19,-.02,.096,.086],[-.25,-.03,.094,.084],[-.31,-.04,.082,.072],[-.36,-.05,.064,.056],[-.405,-.058,.04,.036],[-.435,-.064,.012,.012]];
function flyWing(o,D,c,s,root,span,chord,sweep,lift,fore){const S_=s>0?'R':'L',kw=K('wing'+S_),kh=K('hand'+S_),wc=c('wing'),vc=c('vein');
 const kk=u=>fore?(u<.06?kw:u<.2?K('wing'+S_,'hand'+S_,sm(.06,.2,u)):kh):(u<.14?kw:K('wing'+S_,'hand'+S_,.35));
 const at=(u,v)=>add(root,[s*u,u*lift,v-u*sweep]);
 const OUT=[[0,.012],[.03,.032],[.1,.047],[.18,.05],[.25,.042],[.3,.024],[.32,.002],[.3,-.022],[.22,-.042],[.13,-.046],[.05,-.034],[.012,-.016]].map(([u,v])=>[u*span/.32,v*chord/.05]);
 const P=OUT.map(([u,v])=>at(u,v)),n=P.length,cen=at(span*.45,0);
 /* the membrane, a fan of triangles from its middle, seen from both sides; paler toward the tip */
 const nw=nrm(cross(sub(at(span,0),at(0,0)),[0,0,1])),wn=s>0?nw:mul(nw,-1),ph=o.hint;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],ua=OUT[i][0],ub=OUT[(i+1)%n][0],cc=mixc(wc,c('wingT'),sm(span*.3,span,(ua+ub)/2)),m=lerp(lerp(a,b,.5),cen,.33);
  o.hint=sub(m,mul(wn,.2));o.tri(cen,a,b,cc,CLOTH,kk(span*.45),kk(ua),kk(ub));o.hint=add(m,mul(wn,.2));o.tri(cen,a,b,shade(cc,.9),CLOTH,kk(span*.45),kk(ua),kk(ub))}o.hint=ph;
 /* the veins: a dark leading edge, three more fanning from the root */tube(o,OUT.slice(0,7).map(([u,v])=>add(at(u,v),[0,.002,0])),.0035,vc,EYE,i=>kk(OUT[i][0]),{n:3});
 for(const f of[.55,0,-.5]){const pts=[0,.3,.6,.85].map(t=>{const u=span*t*.95;return add(at(u,chord*f*Math.sin(PI*Math.min(1,t*1.4))*.8),[0,.002,0])});tube(o,pts,.0022,vc,EYE,i=>kk(span*[0,.3,.6,.85][i]*.95),{n:3})}
 for(const t of[.35,.65]){const u=span*t;tube(o,[add(at(u,chord*.8),[0,.002,0]),add(at(u+.01,-chord*.7),[0,.002,0])],.002,vc,EYE,kk(u),{n:3})}}
function flyBody(o,D,c){const R=D.R,bd=c('body'),bn=c('band'),ar=c('arm'),E=c('eye'),cw=c('claw'),kb=K('body'),kn=K('neck'),kh=K('head'),kj=K('jaw'),kt=K('tail'),em=D.eyeGlow?GLOW:EYE;
 o.tint=(cc,n)=>n[1]<-.3?mixc(cc,c('under'),sm(-.3,-.9,n[1])*.6):cc;
 /* the thorax, plated */loft(o,FLYTH.map(([z,y,rx,ry],i)=>({c:[0,y,z],rx,rz:ry,k:kb,cc:i%2?bd:shade(bd,.9),mt:EYE})),{n:10,side:[1,0,0],fwd:[0,1,0],cap0:-.004,cap1:.004,j:.05});
 for(const z of[-.035,.05]){const[y,rx,ry]=ringAt(FLYTH,z);loft(o,[{c:[0,y,z+.006],rx:rx+.006,rz:ry+.006,k:kb,cc:shade(bd,.75),mt:EYE},{c:[0,y,z-.006],rx:rx+.006,rz:ry+.006,k:kb,cc:shade(bd,.75),mt:EYE}],{n:10,side:[1,0,0],fwd:[0,1,0]})}
 if(D.spikes)for(let i=0;i<D.spikes;i++){const z=lr(.09,-.05,i/Math.max(1,D.spikes-1)),[y,rx,ry]=ringAt(FLYTH,z),s=i%2?1:-1;cone(o,[s*rx*.4,y+ry*.9,z],[s*.3,1,-.3],.05,.01,shade(bd,1.15),EYE,kb,4)}
 /* the neck and head: great eyes, feelers or horns, hooked mandibles */tube(o,[[0,.026,.12],[0,.032,.15]],.024,shade(bd,.85),EYE,kn,{n:6});
 loft(o,[[.142,.034,.034,.034],[.168,.046,.05,.046],[.198,.05,.052,.046],[.228,.043,.042,.037],[.252,.031,.026,.022],[.263,.025,.01,.01]].map(([z,y,rx,ry])=>({c:[0,y,z],rx,rz:ry,k:kh,cc:bd,mt:EYE})),{n:9,side:[1,0,0],fwd:[0,1,0],j:.05});
 for(const s of[-1,1]){lump(o,xf([s*.046,.058,.196]),.03,.032,.034,12,E,em,kh,{jag:.05});lump(o,xf([s*.05,.07,.205]),.008,.008,.008,5,shade(E,1.5),GLOW,kh);
  if(D.horns)loft(o,[{c:[s*.02,.085,.2],rx:.014,rz:.014,k:kh,cc:shade(bd,.8),mt:EYE},{c:[s*.04,.14,.19],rx:.009,rz:.009,k:kh,cc:shade(bd,.8),mt:EYE},{c:[s*.045,.18,.15],rx:.002,rz:.002,k:kh,cc:shade(bd,.7),mt:EYE}],{n:5});
  else tube(o,[[s*.015,.082,.215],[s*.045,.15,.235],[s*.085,.2,.195],[s*.11,.222,.13]],[.005,.004,.0035,.002],shade(bd,.8),EYE,kh,{n:3});
  cone(o,[s*.022,.022,.252],[-s*.35,-.35,1],.045,.01,cw,EYE,kj,4);cone(o,[s*.012,.014,.258],[-s*.15,-.6,.6],.03,.006,shade(cw,1.2),EYE,kj,3)}
 lump(o,xf([0,.016,.258]),.018,.012,.016,7,shade(bd,.7),SKIN,kj);
 /* the abdomen: banded segments and a sting; spines along the top for the fiercer kinds */
 loft(o,FLYAB.map(([z,y,rx,ry],i)=>({c:[0,y,z],rx,rz:ry,k:kt,cc:i%2?bn:bd,mt:EYE})),{n:12,side:[1,0,0],fwd:[0,1,0],cap0:.004,cap1:.002,j:.05});
 for(let i=1;i<7;i++){const z=lr(-.11,-.37,(i-1)/5),[y,rx,ry]=ringAt(FLYAB,z);loft(o,[{c:[0,y,z+.005],rx:rx+.004,rz:ry+.004,k:kt,cc:shade(bd,.7),mt:EYE},{c:[0,y,z-.005],rx:rx+.004,rz:ry+.004,k:kt,cc:shade(bd,.7),mt:EYE}],{n:12,side:[1,0,0],fwd:[0,1,0]})}
 cone(o,[0,-.064,-.435],[0,-.25,-1],.06,.012,cw,EYE,kt,4);
 if(D.aspikes)for(let i=0;i<D.aspikes;i++){const z=lr(-.12,-.38,i/Math.max(1,D.aspikes-1)),[y,rx,ry]=ringAt(FLYAB,z),s=i%2?1:-1;cone(o,[s*rx*.45,y+ry*.88,z],[s*.4,1,-.4],.035,.008,shade(bn,1.2),EYE,kt,4)}
 o.tint=null;
 /* four walking legs: out and up to the knee, down to a clawed foot, spined */for(const s of[-1,1])for(const z0 of[.04,-.025]){const A=[s*.04,-.032,z0],B=[s*.17,.045,z0+.012],C=[s*.26,-.16,z0-.04],F=[s*.29,-.25,z0-.08];
  tube(o,[A,B],[.013,.01],ar,EYE,kb,{n:5});tube(o,[B,C],[.01,.007],ar,EYE,kb,{n:5});tube(o,[C,F],[.007,.004],shade(ar,.9),EYE,kb,{n:4});for(const t of[.3,.65])cone(o,lerp(B,C,t),[s,.2,-.4],.025,.005,shade(ar,1.15),EYE,kb,3);cone(o,F,[s*.4,-.3,.6],.025,.005,cw,EYE,kb,3)}
 /* the raptorial arms: a spined forelimb out from the front of the thorax, a curved blade hanging from its end */
 for(const s of[-1,1]){const S_=s>0?'R':'L',kl=K('leg'+S_),kf=K('foot'+S_),A=[s*.05,-.016,.1],J=R['foot'+S_];
  tube(o,[A,lerp(A,J,.5),J],[.019,.022,.016],ar,EYE,i=>i<2?kl:K('leg'+S_,'foot'+S_,.5),{n:6});for(let i=0;i<3;i++)cone(o,add(lerp(A,J,.35+.25*i),[0,-.016,0]),[s*.2,-1,.2],.035,.007,shade(ar,1.15),EYE,kl,3);
  const BL=[J,add(J,[s*.004,-.06,.02]),add(J,[s*.006,-.12,.005]),add(J,[s*.004,-.17,-.04]),add(J,[0,-.2,-.09])];tube(o,BL,[.016,.015,.012,.008,.002],c('blade'),EYE,kf,{n:5});
  for(let i=0;i<4;i++){const p=lerp(BL[1+Math.floor(i/2)],BL[2+Math.floor(i/2)],(i%2)*.5+.25);cone(o,p,[0,.15,-1],.03,.006,shade(c('blade'),1.15),EYE,kf,3)}
  if(D.drip)for(const t of[.4,.8]){const p=lerp(BL[2],BL[4],t);lump(o,xf(add(p,[0,-.012,0])),.008,.016,.008,5,c('drip'),GLOW,kf)}
  /* the wings, the fore pair and the smaller hind */flyWing(o,D,c,s,R['wing'+S_],.32*(D.wingS||1),.05*(D.wingS||1),.1,.12,true);flyWing(o,D,c,s,add(R['wing'+S_],[0,-.006,-.055]),.25*(D.wingS||1),.042*(D.wingS||1),.32,.06,false)}
 if(D.drip)for(const s of[-1,1])lump(o,xf([s*.02,.0,.262]),.006,.014,.006,5,c('drip'),GLOW,kj)}
const FLYD={fam:'crow',rig:'fly',skel:'bird',h:1,dress:flyBody};
/* the swamp sickle-fly (sheet 1): brown, the abdomen banded green, orange eyes, pale amber wings */
DES.flyswamp=Object.assign({},FLYD,{seed:6101,spikes:4,pal:{body:'#7a5832',band:'#7e8a3c',under:'#a08a58',arm:'#8a6238',blade:'#7a5230',eye:'#d0682a',claw:'#3a2818',wing:'#e6dcc0',wingT:'#f2ecdc',vein:'#6a4a2a',drip:'#a8e040'}});
/* the venomous sickle-fly (sheet 2), and the Gloomwing in its colours: dark plum and olive, lime eyes and venom dripping from the blades */
DES.flyvenom=Object.assign({},FLYD,{seed:6111,spikes:6,aspikes:8,drip:1,eyeGlow:1,pal:{body:'#4a3a46',band:'#6a7e2a',under:'#5a6a32',arm:'#4e3a46',blade:'#3e3a34',eye:'#c8ff3a',claw:'#2a2224',wing:'#d4dccb',wingT:'#e8ece0',vein:'#3a3040',drip:'#b6ff2a'}});
/* the blood sickle-fly (sheet 3): dark red and black, horns for feelers, red eyes, spined all over; not used by any foe yet */
DES.flyblood=Object.assign({},FLYD,{seed:6121,spikes:8,aspikes:10,horns:1,eyeGlow:1,pal:{body:'#3e1e1c',band:'#8a2a24',under:'#5a2420',arm:'#5e201e',blade:'#7a2420',eye:'#ff3020',claw:'#1e1212',wing:'#d8aaa2',wingT:'#ecd0ca',vein:'#3a1616',drip:'#ff4a2a'}});
/* the Gloomwing: the venomous kind grown huge, its wings broader */
DES.flygloom=Object.assign({},DES.flyvenom,{seed:6131,wingS:1.35,aspikes:10});
DES.flyswamp.wingS=1.2;

G.MOB3={GUARD,drop:k=>{const g=GEOC[k];delete GEOC[k];return g&&g.geo},fx3,slugAnim3,build,shape,put,ready:k=>!!GEOC[k],DES,RIG,SKEL,AIM,atkPoses,reach,has:k=>!!DES[k],pose,act,birdAnim,quadAnim,_k:{Mk,loft,seg,lump,slab,box,rows,col,K}};
})(window);

/* ---- foe7 (v11.40, 25 Dec 2026): the enemies made anew from the user's own pictures (samples "Enemies 1 .. 40"). Each figure is a file of its own (f7/f7_<key>.js, about 180 KB: its
   shape in three weights, facet by facet the colours of his picture, its bones and the key poses of its blow), fetched when a kind that wears it comes near; until it is there, or when it
   cannot be had, the kind wears its old design. K7: kind of foe -> the figures it may wear, each [figure, how tall it stands in metres, a tint over its colours]; kind@land: what it wears in that land. foe7=0 in the address: off.
   Tools: lrn-tools/tri (pack7.py writes the files, this undoes them). ---- */
(function(G){'use strict';
const T=G.THREE,M=G.MOB3;if(!T||!M||typeof document==='undefined'||typeof DecompressionStream==='undefined'||/[?&](foe7|foes)=0/.test(location.search))return;
const K7={"wolf":[["wtm",1.2]],"wolfL":[["wtm",1.55,[0.78,0.78,0.82]]],"wolfy":[["wtm",0.84,[1.1,1.04,0.95]]],"wolfh":[["wtm",1.26,[0.85,0.76,0.66]]],"direwolf":[["wsh",1.72]],"greymane":[["wfw",2.1,[0.72,0.74,0.78]]],"uwolf":[["wsh",1.3,[1.25,1.3,0.95]]],"snowwolf":[["wfw",1.3]],"wealdwolf":[["wtm",1.28,[0.72,0.64,0.52]]],"dgb_greyjaw":[["wtm",1.45,[0.9,0.9,0.95]]],"warg":[["wrd",1.5],["wag",1.55]],"snowwarg":[["dws",1.6]],"shadowwarg":[["dwf",1.72],["war",1.85,[0.5,0.5,0.56]]],"rimefang":[["dws",2.75]],"cs_grizzle":[["wag",1.6,[0.9,0.88,0.86]]],"bear":[["dbc",1.15]],"grizzly":[["bgz",1.35]],"snowbear":[["dbp",1.3]],"plainsbear":[["bgz",1.15,[1.25,1.15,1.0]]],"whitebear":[["bfr",1.75]],"mossback":[["bgz",1.3,[0.62,0.82,0.42]]],"mossjaw":[["bgz",1.8,[0.55,0.78,0.38]]],"dgb_thornroot":[["bgz",1.35,[0.6,0.7,0.4]]],"warbear":[["bwr",1.6,[0.74,0.72,0.74]]],"boar":[["bab",0.95]],"piglet":[["bab",0.5,[1.2,1.05,0.9]]],"tusk":[["brz",1.4]],"blackboar":[["brz",1.0,[0.5,0.5,0.52]]],"thornboar":[["brz",1.05,[0.8,0.85,0.6]]],"frostboar":[["bfb",1.2],["baf",1.05]],"spider":[["ssk",0.95]],"bogspider":[["swv",1.5]],"skethra":[["sbm",1.9]],"dgb_silkfall":[["sbm",0.75]],"slug":[["slm",1.05]],"slugspit":[["slb",1.0]],"mooze":[["slb",2.5]],"dgb_oozinghollow":[["slc",1.35]],"sicklefly":[["fgr",1.0]],"gloomwing":[["frd",1.9]],"acidworm":[["wra",1.5]],"magmaworm":[["wrm",1.55]],"frostworm":[["wrf",1.5]],"goblin":[["gob",1.42]],"gobscout":[["gob",1.36,[1.0,0.95,0.9]]],"gobchief":[["gobC",1.6]],"gobarcher":[["gobB",1.4]],"gobspear":[["sap",1.38]],"gobwitch":[["gsh",1.5]],"gobzerk":[["gobZ",1.48]],"frostgob":[["gobF",1.42]],"frostgobarch":[["gobX",1.4]],"mudgob":[["gob",1.4,[0.62,0.66,0.46]]],"mudwitch":[["gsh",1.5,[0.66,0.74,0.5]]],"ugob":[["gobU",1.4]],"ld_ratbone":[["gobZ",1.58,[0.9,0.82,0.7]]],"ld_thistleburrow":[["gobC",1.55]],"ld_witchroot":[["gsh",1.6,[1.0,0.9,0.85]]],"ld_mudpot":[["gobC",1.6,[0.9,0.85,0.7]]],"ld_skullcleft":[["gobC",1.7,[1.05,0.9,0.85]]],"ld_flintcamp":[["sap",1.6]],"ld_iciclecamp":[["gobF",1.6]],"ld_snowhollow":[["gobX",1.55]],"ld_stiltcamp":[["gsh",1.6,[0.6,0.7,0.45]]],"ld_reedwatch":[["gobB",1.58,[0.6,0.66,0.46]]],"ld_leechpot":[["gsh",1.62,[0.7,0.62,0.5]]],"ld_mudwall":[["gobC",1.65,[0.62,0.66,0.46]]],"ld_peatthieves":[["gobZ",1.58,[0.66,0.64,0.46]]],"dgb_gutterholt":[["gobC",1.5]],"orcvan":[["gru",2.05],["ogr",2.0]],"orcarch":[["oscA",1.95]],"orcmage":[["sha",2.1]],"orcpriest":[["shaP",2.1]],"orcscout":[["mrd",2.0],["osc",1.92]],"uorc":[["ogrU",2.0]],"skarn":[["obl",2.35]],"blackorc":[["osh",2.12],["ohl",2.05],["orv",2.1]],"blackorcarch":[["orvA",2.05]],"frostorc":[["snw",2.1]],"frostshaman":[["shaF",2.1]],"ld_bonefire":[["bek",2.05]],"ld_splinter":[["frs",2.1]],"ld_blackdrum":[["bek",2.0,[0.85,0.8,0.75]]],"ld_crookback":[["ogr",2.15,[1.1,1.0,0.85]]],"ld_wolfmaw":[["obl",2.0,[1.15,1.05,1.0]]],"dgb_deepdelve":[["obl",1.9]],"ld_frostfang":[["snw",2.15]],"ld_rimegate":[["snw",2.15,[0.85,0.9,1.0]]],"ld_whiteclaw":[["snw",2.0,[1.1,1.1,1.1]]],"cs_ulka_r":[["snw",2.0,[1.1,1.1,1.1]]],"cs_ulka_t":[["snw",2.0,[1.1,1.1,1.1]]],"ld_bearskin":[["snw",2.1,[1.0,0.92,0.85]]],"cs_gorm":[["snw",2.2]],"ld_ironmaw":[["obl",2.1,[0.9,0.9,0.95]]],"ld_cindertower":[["flm",2.1]],"ld_ashpit":[["flm",2.15,[0.9,0.9,0.9]]],"cs_ashmaw":[["osh",2.2]],"troll":[["ctr",2.95],["mst",3.05]],"dgb_thunderdrip":[["mst",3.1]],"gorgath":[["col",3.9]],"bogtroll":[["htf",3.0]],"frosttroll":[["tfr",3.05],["hts",3.0],["twf",3.2]],"hrimgar":[["tic",4.3]],"gharn":[["tws",4.4]],"ulgrath":[["wtr",4.6,[0.66,0.66,0.7]]],"blacktroll":[["wtr",3.2,[0.66,0.66,0.7]],["htc",3.0],["twl",3.3]],"dgb_ashendeep":[["twl",3.3]],"dgb_frozenthroat":[["tis",3.2]],"wight":[["brs",1.95],["wcr",2.0],["brw",1.95]],"ghoul":[["ghl",1.85]],"bogghoul":[["ghM",1.85]],"dgb_ghoulmere":[["ghl",1.9]],"shade":[["rni",1.95]],"wraith":[["rni",2.05]],"gravewraith":[["rem",2.1]],"icewraith":[["rsn",2.05]],"mirewight":[["rsw",2.05]],"drowned":[["brwD",2.0]],"hollowking":[["lic",2.5]],"morthil":[["skn",2.15]],"herald":[["pit",2.7]],"skel":[["skw",1.85]],"skelarch":[["skwB",1.85]],"uman":[["skb",2.0]],"vaelmor":[["brk",2.75,[0.5,0.5,0.62]]],"morvane":[["brk",2.85,[1.15,1.2,1.25]]],"ysgrim":[["wic",2.5]],"sallow":[["wbo",2.5]],"ld_hollowtower":[["wcr",2.1]],"ld_bonepit":[["skn",2.1]],"dgb_ninefold":[["brk",2.1]],"ld_drownedcamp":[["wmi",2.15]],"dgb_drownedtemple":[["skn",1.95,[0.8,1.0,0.75]]],"dgb_rimeholt":[["wfr",1.95]],"spear":[["brg",1.88],["thu",1.88],["hil",1.9]],"outlaw":[["gar",1.88],["wfo",1.9],["ber",1.92]],"cutthroat":[["ctt",1.86]],"poacher":[["arc",1.86]],"thief":[["hig",1.85],["rea",1.86]],"brigchief":[["cpt",1.92]],"varek":[["cptV",2.0]],"ebrig":[["dra",1.87]],"eraid":[["red",1.88]],"escout":[["des",1.85]],"eburg":[["ass",1.84]],"erang":[["desB",1.86]],"epriest":[["desS",1.86]],"emage":[["draS",1.86]],"eguard":[["sol",1.98]],"ezerk":[["redZ",1.92]],"ecapt":[["solC",1.98]],"blackguard":[["dkn",1.98]],"blackcapt":[["dknC",2.05]],"raven":[["crn",0.5]],"raven@5":[["crs",0.5]],"raven@6":[["crm",0.5]],"gorecrow":[["crn",0.5,[1.35,0.85,0.8]]],"gorecrow@4":[["cre",0.5]],"gorecrow@8":[["cre",0.52]],"bloodeagle":[["egl",0.7]],"frosthawk":[["hwk",0.57]],"warg@3":[["wag",1.58]],"warg@4":[["wag",1.55,[0.8,0.8,0.84]]],"wight@5":[["wic",1.95],["wfr",2.0]],"wight@6":[["wbo",1.95],["wmi",2.0]],"wight@8":[["wci",1.95]],"spider@5":[["dss",0.95]],"spider@8":[["dsf",1.0]],"bear@8":[["dbf",1.3]],"boar@8":[["bae",1.0]],"ld_wreckfire":[["hig",1.86,[0.92,0.95,1.05]]],"ld_fleecehollow":[["thu",1.9]],"ld_crowlook":[["brg",1.9,[1.25,0.9,0.8]]],"ld_greywatch":[["mrc",1.9]],"ld_thornwall":[["solC",1.98]],"ld_irongate":[["sol",2.05]],"ld_ashencamp":[["desS",1.9]],"ld_gravecamp":[["des",1.9,[0.8,0.75,0.7]]],"ld_northwatch":[["solC",1.98,[0.9,0.92,1.0]]],"ld_deadlegion":[["brs",2.0]],"ld_foxglove":[["hig",1.88,[1.1,1.0,0.95]]],"ld_poacherglade":[["arc",1.9,[1.1,1.05,0.9]]],"ld_guardcamp":[["dknC",2.0]],"cs_dral_k":[["dknC",2.0]],"ld_palecamp":[["dkn",2.0,[1.5,1.55,1.65]]],"cs_orren":[["red",1.95]],"dgb_tollcellars":[["kml",1.9]],"dgb_gloomhold":[["dknC",1.95,[0.8,0.8,0.85]]],"ld_redhide":[["xis",2.32]],"cs_vashti":[["xva",2.5]],"ld_treehold":[["xwr",2.32]],"ld_cutthroatcamp":[["xma",2.34]],"ld_blackkeep":[["xvk",2.38]],"cs_tam":[["xta",2.45]],"dgb_thievesvault":[["xcv",2.12]],"nettle":[["xne",2.95]],"fairspeech":[["xfs",2.75]],"ld_thievesmarket":[["xli",2.2]],"ld_highstone":[["xco",2.32]],"skelwolf":[["wsk",1.24]]};
/* a dragon: the drake's bones and two wings */
{const D=M.SKEL.drake;if(D&&!M.SKEL.wyrm){const N=D.BN.concat(['wingL','handL','wingR','handR']),P=Object.assign({},D.BP,{wingL:'chest',handL:'wingL',wingR:'chest',handR:'wingR'}),I={};N.forEach((n,i)=>I[n]=i);M.SKEL.wyrm={BN:N,BP:P,BI:I}}}
/* two blows the old designs do not have: a blade in each hand, and bare claws */
Object.assign(M.AIM,{"dual":{"W":{"R":[0.12,0.62,-0.12],"Rd":[0.15,0.7,-0.7],"L":[0.25,0.4,0.3],"Ld":[0.2,0.85,0.35],"spine":[-0.1,0.2,0],"chest":[-0.08,0.26,0],"neck":[0.06,-0.24,0],"head":[0.08,-0.16,0]},"S":{"R":[-0.3,-0.42,0.66],"Rd":[-0.35,-0.5,0.8],"L":[0.34,-0.4,-0.12],"Ld":[0.1,-0.1,1],"spine":[0.28,-0.26,0],"chest":[0.2,-0.32,0],"neck":[-0.18,0.32,0],"head":[-0.1,0.22,0]}},"claw":{"W":{"R":[0.35,0.55,-0.1],"L":[0.3,-0.2,0.5],"spine":[-0.1,0.3,0],"chest":[-0.08,0.36,0],"neck":[0.06,-0.32,0],"head":[0.08,-0.2,0]},"S":{"R":[-0.4,-0.35,0.65],"L":[0.35,-0.3,-0.1],"spine":[0.26,-0.32,0],"chest":[0.18,-0.4,0],"neck":[-0.16,0.36,0],"head":[-0.1,0.26,0]}},"staff":{"W":{"R":[0.24,0.16,0.28],"Rd":[0.04,0.97,-0.22],"L":[0.34,-0.05,0.55],"spine":[-0.08,0.16,0],"chest":[-0.06,0.18,0],"neck":[0.05,-0.16,0],"head":[0.06,-0.1,0]},"S":{"R":[0.24,-0.26,0.66],"Rd":[-0.05,0.36,0.93],"L":[0.4,-0.5,-0.1],"spine":[0.18,-0.18,0],"chest":[0.14,-0.22,0],"neck":[-0.12,0.22,0],"head":[-0.08,0.14,0]}},"great":{"W":{"R":[0.18,0.62,-0.1],"Rd":[0.28,0.78,-0.58],"L":[0.06,0.42,0.28],"spine":[-0.14,0.3,0],"chest":[-0.1,0.36,0],"neck":[0.08,-0.3,0],"head":[0.08,-0.2,0]},"S":{"R":[-0.42,-0.5,0.62],"Rd":[-0.45,-0.55,0.72],"L":[0.15,-0.45,0.2],"spine":[0.34,-0.3,0],"chest":[0.22,-0.4,0],"neck":[-0.2,0.34,0],"head":[-0.1,0.24,0]}},"wall":{"W":{"R":[0.18,0.62,-0.1],"Rd":[0.28,0.78,-0.58],"L":[0.12,-0.3,0.52],"spine":[-0.14,0.3,0],"chest":[-0.1,0.36,0],"neck":[0.08,-0.3,0],"head":[0.08,-0.2,0],"Ld":[0.38,0.1,0.92]},"S":{"R":[-0.1,-0.45,0.72],"Rd":[0,-0.7,0.66],"L":[0.34,-0.45,0.22],"spine":[0.34,-0.3,0],"chest":[0.22,-0.4,0],"neck":[-0.2,0.34,0],"head":[-0.1,0.24,0],"Ld":[0.78,0.0,0.62]}}});Object.assign(M.GUARD,{"dual":{"R":[0.34,-0.66,0.36],"Rd":[0.3,0.3,0.9],"L":[0.34,-0.6,0.42],"Ld":[0.3,0.4,0.87],"spine":[0.14,0.06,0],"chest":[0.1,0.05,0],"neck":[-0.12,-0.06,0],"head":[-0.08,-0.04,0]},"claw":{"R":[0.42,-0.62,0.42],"L":[0.42,-0.62,0.42],"spine":[0.2,0.06,0],"chest":[0.12,0.05,0],"neck":[-0.18,-0.06,0],"head":[-0.1,-0.04,0]},"staff":{"R":[0.24,-0.6,0.34],"Rd":[0,0.985,0.17],"L":[0.34,-0.72,0.22],"spine":[0.08,0.1,0],"chest":[0.05,0.08,0],"neck":[-0.06,-0.09,0],"head":[-0.04,-0.05,0]},"great":{"R":[0.46,-0.5,0.42],"Rd":[0.3,0.93,-0.2],"L":[0.46,-0.78,0.18],"spine":[0.05,0.14,0],"chest":[0.02,0.14,0],"neck":[-0.04,-0.16,0],"head":[-0.04,-0.1,0]},"wall":{"R":[0.36,-0.58,0.3],"Rd":[0.1,0.95,0.26],"L":[-0.02,-0.46,0.56],"spine":[0.06,-0.06,0],"chest":[0.04,-0.05,0],"neck":[-0.05,0.06,0],"head":[-0.04,0.04,0],"Ld":[0.2,0.06,0.98]}});
const ST={},WT={},TRY={},HD={},LV={},WHY={};
const rest=()=>new Promise(r=>setTimeout(r,0));
/* the numbers of a figure into geometries. Once the graphics chip has them the page lets go of its own copy */
const gone=function(){this.array=new this.array.constructor(0)};
function geo(q){const G_=new T.BufferGeometry(),A=(k,a)=>G_.setAttribute(k,a),cb=new T.InterleavedBuffer(q.C,4),nb=new T.InterleavedBuffer(q.N,4),P=new T.BufferAttribute(q.P,3),I=new T.BufferAttribute(q.I,4),W=new T.BufferAttribute(q.W,4,true);
 A('position',P);A('color',new T.InterleavedBufferAttribute(cb,3,0,true));A('normal',new T.InterleavedBufferAttribute(nb,3,0,true));A('v2f',new T.InterleavedBufferAttribute(nb,1,3,true));A('skinIndex',I);A('skinWeight',W);
 for(const a of[cb,nb,P,I,W])a.onUpload(gone);G_.userData.tris=q.P.length/9;return G_}
async function make(k,b){let R=null;if(G.F7&&G.F7.ask)try{R=await G.F7.ask(b)}catch(e){}if(!R)R=await G.LRSHAPE.f7(b);
 const H=R.H,lo=H.b[0],hi=H.b[1],g=[];const D={fam:H.fam,t7:1,h:1,pal:{}};if(H.skel==='spider'){/* where each foot is, for the way it walks (SPD) */const q=R.L[0],P=q.P,I=q.I,W=q.W,F=D.ft={};for(let i=0,n=P.length/3;i<n;i++){let b=0,w=-1;for(let j=0;j<4;j++){const x=W[i*4+j];if(x>w){w=x;b=I[i*4+j]}}b-=4;if(b<0||b%3!==2)continue;const y=P[i*3+1],k_='tip'+((b/6|0)+1)+(b%6>2?'R':'L'),f=F[k_]||(F[k_]=[9,0,0,0]);if(y<f[0]-.02){f[0]=y;f[1]=P[i*3];f[2]=P[i*3+2];f[3]=1}else if(y<f[0]+.02){f[1]+=P[i*3];f[2]+=P[i*3+2];f[3]++;f[0]=Math.min(f[0],y)}}}for(const q of R.L){g.push(geo(q));await rest()}
 const c=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2],r=Math.hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/2;for(const q of g){q.boundingBox=new T.Box3(new T.Vector3(lo[0],lo[1],lo[2]),new T.Vector3(hi[0],hi[1],hi[2]));q.boundingSphere=new T.Sphere(new T.Vector3(c[0],c[1],c[2]),r)}
 const key='t7_'+k;if(H.skel){D.skel=H.skel;D.rig=H.rig;D.R7=H.R;const kn=({"sbm":{"1":[0.521,0.868,0.304],"2":[0.727,1.01,-0.062],"3":[0.739,1.022,-0.317],"4":[0.635,1.024,-0.668]},"swv":{"1":[0.425,0.9,0.49]}})[k];if(kn)for(const i in kn){const q=kn[i];H.R['shin'+i+'R']=q;H.R['shin'+i+'L']=[-q[0],q[1],q[2]]}}else{D.rig=key;M.RIG[key]=H.R;D.atk=H.atk||'slash';D.wpos=H.wpos;D.wrot=H.wrot;D.apk=key;if(H.off)D.off=H.off;if(H.wrot2)D.wrot2=H.wrot2;if(H.float)D.float=H.float}
 if(H.mir)D.gs=[-1,1,1];M.DES[key]=D;HD[k]=H;if(g.length===2){LV[key]=[null,g[0],g[1],g[1]];LV[key].lite=1}else LV[key]=[null,g[1],g[2],g[2]];M.put(key,{geo:g[0],n:H.L[0][1],d:{},ap:H.ap?[key,H.ap]:null})}
/* what no foe has worn for a while is let go again when more than KEEP figures are held (it comes back from the phone's own store when it is needed). used: the figures the living foes wear */
const KEEP=26,LAST={};function tidy(used,now){let n=0;const L=[],out=[];for(const k in ST)if(ST[k]===3){n++;if(used.has('t7_'+k))LAST[k]=now;else L.push(k)}if(n<=KEEP)return out;L.sort((a,b)=>(LAST[a]||0)-(LAST[b]||0));for(const k of L){if(n<=KEEP)break;if(now-(LAST[k]||0)<90000)continue;const key='t7_'+k,g=M.drop(key);if(g)g.dispose();for(const q of new Set(LV[key]||[]))if(q)q.dispose();delete LV[key];ST[k]=0;n--;out.push(k)}return out}
/* the near weight of one who has it in a file of its own: null until it is there; let go when nobody has stood that near for a while */
/* files that hold several people (F7PK says which): fetched once for all who are asked for meanwhile. What nobody asked for is let go again a minute later */
const PKQ={};function grab(id,ok,bad){const has=()=>G.F7D&&G.F7D[id],take=()=>{const b=G.F7D[id];delete G.F7D[id];return b};if(has())return void ok(take());
 const f=G.F7PK&&G.F7PK[id]||'f7_'+id;if(PKQ[f])return void PKQ[f].push([id,ok,bad]);const q=PKQ[f]=[[id,ok,bad]],s=document.createElement('script'),end=w=>{s.remove();delete PKQ[f];for(const[i,o,e]of q){const b=G.F7D&&G.F7D[i];if(b){delete G.F7D[i];o(b)}else e(w)}
  if(G.F7PK&&f.slice(0,3)!=='f7_')setTimeout(()=>{if(!PKQ[f])for(const i in G.F7D)if(G.F7PK[i]===f)delete G.F7D[i]},60000)};
 s.src='f7/'+f+'.js';s.onload=()=>end('empty');s.onerror=()=>end('no file');document.head.appendChild(s)}
const HI={};function hi(k){const n=performance.now(),h=HI[k];if(h){if(h.g){h.t=n;return h.g}return null}const q=HI[k]={t:n},id=k+'_h',bad=e=>{q.no=1;console.warn('foe7',id,String(e&&e.message||e))};
 grab(id,b=>{(async()=>{let R=null;if(G.F7.ask)try{R=await G.F7.ask(b)}catch(e){}if(!R)R=await G.LRSHAPE.f7(b);const g=geo(R.L[0]),f=(LV['t7_'+k]||[])[1];if(f){g.boundingBox=f.boundingBox;g.boundingSphere=f.boundingSphere}else g.computeBoundingSphere();q.g=g;q.t=performance.now()})().catch(bad)},bad);return null}
function hiTidy(now,all){for(const k in HI){const h=HI[k];if(h.g?all||now-h.t>45000:all||h.no&&now-h.t>60000){if(h.g)h.g.dispose();delete HI[k]}}}
/* the phone dropped the graphics: everything is fetched anew */
function lost(){hiTidy(0,1);for(const k in ST)if(ST[k]===3){M.drop('t7_'+k);delete LV['t7_'+k];ST[k]=0}}
function load(k){if(ST[k])return;ST[k]=1;const bad=e=>{WHY[k]=String(e&&e.message||e);TRY[k]=(TRY[k]||0)+1;ST[k]=2;console.warn('foe7',k,WHY[k]);if(TRY[k]<3)setTimeout(()=>{if(ST[k]===2)ST[k]=0},15000*TRY[k])};
 grab(k,b=>{make(k,b).then(()=>{ST[k]=3;LAST[k]=performance.now()},bad)},bad)}
const ready=k=>ST[k]===3,opt=(k,r)=>{const L=r&&K7[k+'@'+r]||K7[k];return L?typeof L[0]==='string'?[L]:L:null},one=(k,key,r)=>{let L=opt(k,r),q=L&&L.find(e=>'t7_'+e[0]===key);if(!q&&key)for(let i=1;i<9&&!q;i++){L=K7[k+'@'+i];q=L&&L.find(e=>'t7_'+e[0]===key)}if(!q){L=opt(k);q=L&&(L.find(e=>'t7_'+e[0]===key)||L[0])}return q};
/* which of its figures a foe of this kind wears at this place (always the same one there); w: the one that another player's phone shows (1, 2 ..) */
function pick(k,x,z,r,w){const L=opt(k,r);if(!L)return null;if(w>0&&L[w-1]&&ready(L[w-1][0]))return L[w-1];const R=L.filter(q=>ready(q[0]));if(!R.length)return null;if(R.length===1||x===undefined)return R[0];return R[((Math.floor(x*7.13)^Math.floor(z*3.71))>>>0)%R.length]}
G.F7={K:K7,ST,HD,WHY,TRY,ask:null,tidy,hi,hiTidy,lost,load,ready,opt,pick,has:k=>!!K7[k],figs:(k,r)=>(opt(k,r)||[]).map(q=>q[0]),
 of:(k,x,z,r,w)=>{const q=pick(k,x,z,r,w);return q?'t7_'+q[0]:null},
 /* for players together: which of its figures it is, told to the others; and whether to wait a moment (4 s at most) for that figure before the foe is drawn */
 idx:(k,key,r)=>{const L=opt(k,r);return L?L.findIndex(q=>'t7_'+q[0]===key)+1:0},
 wait:(k,r,w)=>{const L=opt(k,r);if(!L)return false;const M_=w>0&&L[w-1]?[L[w-1]]:L,n=performance.now();let h=false;for(const q of M_){const f=q[0];if(ready(f)||ST[f]===2)continue;if(!WT[f])WT[f]=n;load(f);if(n-WT[f]<4000)h=true}return h},
 /* the scale that makes a figure stand as tall as the kind should */sc:(k,key)=>{const q=one(k,key),H=q&&HD[q[0]];return H?q[1]/H.h:1},
 tint:(k,key,mat)=>{const q=one(k,key);if(q&&q[2]&&mat)mat.color.setRGB(q[2][0],q[2][1],q[2][2])},
 /* how high its bar floats */bar:(k,key)=>{const q=one(k,key),H=q&&HD[q[0]];return q?q[1]+(H&&H.skel?.18:.28):2},
 lv:key=>LV[key]||null,is:key=>!!(key&&M.DES[key]&&M.DES[key].t7)};
})(window);
