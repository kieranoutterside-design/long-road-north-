/* people2.js: the people of the Long Road North in the faceted low-poly manner (v2).
   Every part is a small solid of its own, cut in few large faces: boots, trouser legs, a pelvis, the tunic's skirt, a belt with its buckle,
   the tunic's body, sleeves with rolled cuffs, forearms, hands, a neck and a head with its hair. Parts overlap where they meet (a sleeve runs
   into the tunic, a leg into the pelvis), so a joint bends without stretching anything, and the line where two parts meet reads as a seam.
   One colour a face. LP2.build(o) returns plain arrays: positions (three points a face), colours (linear), two bones a point with their share,
   a material code a point (0 cloth, 11 skin, 12 leather, 13 metal, 14 hair, 15 eyes), and whether a point's outer side can be trusted (a solid)
   or it belongs to a thin sheet seen from both sides. LP2.rig(o) gives where each of the game's eighteen bones rests. */
(function(G){'use strict';
const PI=Math.PI,PI2=PI*2,HP=PI/2;
const BN=['root','hips','spine','chest','neck','head','armL','foreL','handL','armR','foreR','handR','legL','shinL','footL','legR','shinR','footR','cape'],BI={};BN.forEach((n,i)=>BI[n]=i);
const s2l=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
const col=(h,mt,j)=>{const n=parseInt(h.slice(1),16),c=[s2l((n>>16&255)/255),s2l((n>>8&255)/255),s2l((n&255)/255)];c.mt=mt||0;if(j!==undefined)c.j=j;return c};
const dk=(c,k,mt)=>{const d=[c[0]*k,c[1]*k,c[2]*k];d.mt=mt===undefined?c.mt:mt;d.j=c.j;return d};
const mixc=(a,b,t)=>{const d=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];d.mt=a.mt;d.j=a.j;return d};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},
 lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},cl=(x,a,b)=>Math.min(b,Math.max(a,x));
const hash=(x,y,z)=>{const h=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return h-Math.floor(h)};
const W1=n=>[BI[n],BI[n],1],W2=(a,b,t)=>t>=1?W1(a):t<=0?W1(b):[BI[a],BI[b],t];

/* where the bones rest. A man stands 1.78 m, a woman 1.727 m; arms hang out from the shoulder in an A */
function rig(o){const f=!!o.fem;
 const R=f?{root:[0,0,0],hips:[0,.895,0],spine:[0,1.02,0],chest:[0,1.17,0],neck:[0,1.405,-.03],head:[0,1.478,-.014],
   armL:[-.125,1.338,-.004],foreL:[-.174,1.128,-.008],handL:[-.235,.95,.012],legL:[-.088,.875,0],shinL:[-.088,.5,.004],footL:[-.088,.095,0]}
  :{root:[0,0,0],hips:[0,.9,0],spine:[0,1.04,0],chest:[0,1.2,0],neck:[0,1.45,-.022],head:[0,1.538,-.014],
   armL:[-.155,1.385,-.004],foreL:[-.25,1.163,-.008],handL:[-.315,.995,.014],legL:[-.092,.88,0],shinL:[-.092,.5,.004],footL:[-.092,.1,0]};
 for(const n of['arm','fore','hand','leg','shin','foot']){const p=R[n+'L'];R[n+'R']=[-p[0],p[1],p[2]]}R.cape=[0,.92,-.19];/* the cape bone: at the back of the waist, where a cloak's lower part swings from */return R}

/* ---------- the races: an elf, a dwarf or a hobbit is the man's (or the woman's) figure drawn to its own proportions. Each bone's part is scaled
   about its joint, along its length and across it; the joints move with the parts above them, and each point follows its bones by their shares, so
   clothes, armour, hair and beard all go with the body. limbs [length, girth]; trunk [width, height, depth]; foot [width, height, length]; head and
   hand alike every way. RACED: what each race has unless the game asks otherwise; RACEF: what it always has ---------- */
const RACE={
 elf:{leg:[1.08,.9],shin:[1.09,.89],foot:[.93,.96,.97],hips:[.93,1.02,.93],spine:[.9,1.05,.9],chest:[.92,1.03,.91],neck:[.88,1.17,.88],head:.955,arm:[1.06,.88],fore:[1.07,.88],hand:.95},
 dwarf:{leg:[.6,1.27],shin:[.6,1.25],foot:[1.22,1.02,1.08],hips:[1.27,.86,1.26],spine:[1.33,.86,1.38],chest:[1.32,.86,1.32],neck:[1.3,.45,1.28],head:1.06,arm:[.72,1.32],fore:[.7,1.3],hand:1.16},
 hobbit:{leg:[.53,.9],shin:[.53,.88],foot:[1.08,.84,1.02],hips:[.9,.64,.98],spine:[.92,.64,1.12],chest:[.86,.64,.94],neck:[.86,.55,.86],head:.84,arm:[.57,.86],fore:[.57,.86],hand:.77}};
const RACED={elf:f=>({bs:0,eyeT:'almond',noseT:'small',brow:'thin',hs:'long'}),dwarf:f=>({bs:4,noseT:'broad',brow:'heavy',hw:1.06,headT:'square',hs:'long'}),
 hobbit:f=>({bs:0,noseT:'button',eyeT:'wide',hw:1.04,headT:'round',hs:f?'long':'short'})},RACEF={elf:{ears:'elf'},dwarf:{},hobbit:{ears:'hob',bare:1}};
function build(o){o=o||{};if(o.race&&RACE[o.race]){const n=RACED[o.race](!!o.fem);for(const k in o)if(o[k]!==undefined)n[k]=o[k];o=Object.assign(n,RACEF[o.race])}if(o.kit&&G.LP2KIT)o=G.LP2KIT(o);const KT=o.kit||null,fem=!!o.fem,R=rig(o),q=(m,f)=>fem?f:m;
 const P=[],C=[],SI=[],SW=[],MA=[],TRU=[],PT=o.parts?[]:null,X5=KT&&KT.x5&&G.LP5?KT.x5:null,PQ=X5?[]:null,S5=X5?[]:null;let PTV=0;let trust=1,JIT=o.jit===undefined?.03:o.jit,KJ=o.kj===undefined?1:o.kj;
 const tri=(a,b,c,cf,ref)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(nx*nx+ny*ny+nz*nz<1e-16)return;
   const gx=(a[0]+b[0]+c[0])/3,gy=(a[1]+b[1]+c[1])/3,gz=(a[2]+b[2]+c[2])/3;if(ref&&nx*(gx-ref[0])+ny*(gy-ref[1])+nz*(gz-ref[2])<0){const t=b;b=c;c=t}
   const k=1+(hash(Math.abs(gx)*9.1+.3,gy*7.3,gz*11.7)-.5)*2*(cf.j===undefined?JIT:cf.j);
   for(const p of[a,b,c]){P.push(p[0],p[1],p[2]);C.push(cf[0]*k,cf[1]*k,cf[2]*k);const w=p[3];if(w.length>3){SI.push(w[0],w[1],w[3],w[5]||0);SW.push(w[2],1-w[2]-w[4]-(w[6]||0),w[4],w[6]||0)}else{SI.push(w[0],w[1],0,0);SW.push(w[2],1-w[2],0,0)}MA.push(cf.mt||0);TRU.push(trust);if(PT)PT.push(PTV);if(PQ){PQ.push(PTV);S5.push(0)}}};
 const put5=(D,C5,pt,kd)=>{const t0=P.length/3,n=D.P.length/3,R=D.R,T=D.T;for(let v=0;v<n;v++){const t=v/3|0,c=C5[R[t]],q=v*4;P.push(D.P[v*3],D.P[v*3+1],D.P[v*3+2]);C.push(c[0]*T[t*3],c[1]*T[t*3+1],c[2]*T[t*3+2]);SI.push(D.SI[q],D.SI[q+1],D.SI[q+2],D.SI[q+3]);SW.push(D.SW[q],D.SW[q+1],D.SW[q+2],D.SW[q+3]);MA.push((c.mt||0)+(D.U&&D.U[t]&1?.003:0));TRU.push(D.U&&D.U[t]&1?0:1);if(PT)PT.push(pt||8);if(PQ){PQ.push(8);S5.push(D.U&&D.U[t]&2?kd===3?2:1:kd===3?3:0)}}return t0};
 const quad=(a,b,c,d,cf,ref,flip)=>{if(flip){tri(a,b,d,cf,ref);tri(b,c,d,cf,ref)}else{tri(a,b,c,cf,ref);tri(a,c,d,cf,ref)}};
 const cen=r=>{let x=0,y=0,z=0;for(const p of r){x+=p[0];y+=p[1];z+=p[2]}return[x/r.length,y/r.length,z/r.length]};
 /* a skin through rings of equal count. O: open (not closed round), col(i,j) a colour for a face, diag(i,j), cap0/cap1 (close an end with a fan), ref (a point inside) */
 const loft=(RG,cf,O)=>{O=O||{};for(let i=0;i<RG.length-1;i++){const A=RG[i],B=RG[i+1],n=A.length,ca=cen(A),cb=cen(B),ref=O.ref||[(ca[0]+cb[0])/2,(ca[1]+cb[1])/2,(ca[2]+cb[2])/2];
   for(let j=0;j<(O.open?n-1:n);j++){if(O.skip&&O.skip(i,j))continue;const j2=(j+1)%n,c_=O.col?O.col(i,j)||cf:cf;quad(A[j],A[j2],B[j2],B[j],c_,ref,O.diag?O.diag(i,j):((i+j)&1))}}
  const cap=(r,cc)=>{const c0=cen(r),w=r[0][3],ap=[c0[0],c0[1],c0[2],r.capw||w],ref=O.ref||cen(RG[Math.floor(RG.length/2)]);for(let j=0;j<r.length;j++)tri(ap,r[j],r[(j+1)%r.length],cc||cf,ref)};
  if(O.cap0)cap(RG[0],O.capc0);if(O.cap1)cap(RG[RG.length-1],O.capc1)};
 /* a ring about a centre in a level plane: an oval squared by e (1 round .. .5 boxy), rf/rb its reach before and behind, a0 turns it by a share of a step, m(t,j) swells it, w a bone share or (x,y,z)=>share */
 const ring=(n,cx,y,cz,rx,rz,w,O)=>{O=O||{};const e=O.e||1,r=[];for(let j=0;j<n;j++){const t=(j+(O.a0||0))/n*PI2,c=Math.cos(t),s=Math.sin(t),ux=Math.sign(c)*Math.pow(Math.abs(c),e),uz=Math.sign(s)*Math.pow(Math.abs(s),e),m=O.m?O.m(t,j):1,
    x=cx+ux*(O.rxi!==undefined&&c*O.inner>0?O.rxi:rx)*m,z=cz+uz*(s>=0?(O.rf===undefined?rz:O.rf):(O.rb===undefined?rz:O.rb))*m,yy=y+(O.dy?O.dy(t,j):0);r.push([x,yy,z,typeof w==='function'?w(x,yy,z,t):w])}return r};
 /* a ring about an axis that need not be upright: P0 a point on it, d along it, f its "front", rv/rf its reach to the side and before/behind */
 const ringA=(n,P0,d,f,rv,rf,w,O)=>{O=O||{};const v=cross(d,f),r=[];for(let j=0;j<n;j++){const t=(j+(O.a0||0))/n*PI2,c=Math.cos(t),s=Math.sin(t),m=O.m?O.m(t,j):1,sl=O.sl?O.sl(t,j):0;
    const p=[P0[0]+(v[0]*c*rv+f[0]*s*(s>=0?rf:(O.rb===undefined?rf:O.rb)))*m+d[0]*sl,P0[1]+(v[1]*c*rv+f[1]*s*(s>=0?rf:(O.rb===undefined?rf:O.rb)))*m+d[1]*sl,P0[2]+(v[2]*c*rv+f[2]*s*(s>=0?rf:(O.rb===undefined?rf:O.rb)))*m+d[2]*sl];p.push(typeof w==='function'?w(p[0],p[1],p[2],t):w);r.push(p)}return r};
 /* a block: eight corners from a centre, three half-axes (vectors) */
 const block=(c,ax,ay,az,cf,w,O)=>{O=O||{};const k=(sx,sy,sz)=>{const p=[c[0]+ax[0]*sx+ay[0]*sy+az[0]*sz,c[1]+ax[1]*sx+ay[1]*sy+az[1]*sz,c[2]+ax[2]*sx+ay[2]*sy+az[2]*sz];p.push(typeof w==='function'?w(p[0],p[1],p[2]):w);return p},
   t=O.top===undefined?1:O.top,q0=[k(-1,-1,-1),k(1,-1,-1),k(1,-1,1),k(-1,-1,1)],q1=[k(-t,1,-t),k(t,1,-t),k(t,1,t),k(-t,1,t)];
   for(let j=0;j<4;j++)quad(q0[j],q0[(j+1)%4],q1[(j+1)%4],q1[j],cf,c);quad(q0[0],q0[1],q0[2],q0[3],O.c0||cf,c);quad(q1[0],q1[1],q1[2],q1[3],O.c1||cf,c)};
 const jig=(seed,a)=>(hash(seed*1.7+.13,seed*.61+2.1,seed*3.3)-.5)*2*a*KJ;

 /* ---------- colours ---------- */
 const K={tunic:col(o.tunic||'#845a42',o.tunicMt||0),trous:col(o.legs||'#8e654b',0),boot:col(o.boots||'#80533a',12),belt:col(o.belt||'#784a34',12),buckle:col('#a59585',13.2,.02),
  skin:col(o.skin||'#e6b189',11,.012),hair:col(o.hair||(fem?'#8e6549':'#a87959'),14,.04),linen:col('#dcc8ad',0,.02),lace:col('#62402c',12,.03),sole:col('#5f3d2b',12,.03),glove:col(o.glove||'#86604a',12)};
 K.tunicD=dk(K.tunic,.72);K.sleeve=o.sleeve?col(o.sleeve,o.sleeveMt||0):K.tunic;if(KT&&KT.fore)K.fore=col(KT.fore,KT.foreMt===undefined?12:KT.foreMt);K.skinD=dk(K.skin,.82);K.bootD=dk(K.boot,.8);

 /* ---------- legs: boots, trouser legs ---------- */
 const hx=R.legR[0],kY=R.shinR[1],aY=R.footR[1],hY=R.legR[1];
 const LG=q({ft:[.074,.2,.052,.05],sh:[[.1,.041,.05,.056],[.132,.0455,.056,.06],[.168,.0405,.05,.058],[.215,.0435,.054,.065],[.3,.055,.064,.074],[.366,.066,.075,.083]],
   cf:[[.358,.07,.082,.086],[.365,.086,.095,.097],[.415,.09,.098,.1],[.446,.081,.089,.091],[.455,.07,.078,.081],[.43,.064,.072,.076]],
   tr:[[.428,.059,.067,.071],[.46,.066,.079,.08],[.5,.073,.088,.083],[.545,.071,.088,.08],[.585,.0665,.082,.081],[.62,.0675,.08,.083],[.68,.0735,.083,.088],[.76,.0765,.088,.1],[.82,.0755,.092,.105],[.875,.074,.09,.1]]},
  {ft:[.064,.166,.043,.042],sh:[[.094,.035,.042,.046],[.122,.039,.047,.05],[.154,.0345,.041,.048],[.2,.036,.043,.052],[.28,.043,.05,.06],[.348,.0535,.058,.067]],
   cf:[[.34,.062,.068,.072],[.347,.076,.079,.081],[.405,.08,.082,.084],[.446,.0715,.074,.076],[.456,.061,.064,.067],[.432,.056,.06,.063]],
   tr:[[.43,.05,.055,.058],[.462,.056,.062,.062],[.5,.061,.072,.066],[.54,.059,.072,.064],[.578,.056,.066,.064],[.62,.058,.068,.07],[.69,.0645,.076,.078],[.76,.07,.082,.09],[.81,.0695,.085,.093],[.865,.068,.078,.085]]});
 const legW=s=>(x,y)=>{const L=s<0?'L':'R';return y>kY+.07?W1('leg'+L):y>kY-.07?W2('leg'+L,'shin'+L,(y-(kY-.07))/.14):y>aY+.06?W1('shin'+L):y>aY-.03?W2('shin'+L,'foot'+L,(y-(aY-.03))/.09):W1('foot'+L)};
 for(const s of[-1,1]){PTV=1;const cx=s*hx,L=s<0?'L':'R',wf=legW(s),wFoot=W1('foot'+L),TO=q(.17,.15)*s,ct=Math.cos(TO),st=Math.sin(TO);
  /* the foot: sections from heel to toe, each flat below, upright at the sides, bevelled over the top; turned a little out */
  const[hb,tl,bw,hw_]=LG.ft,FS=[[-hb,.52,.08],[-hb*.66,.86,.104],[-.004,.98,.118],[tl*.24,1.0,.096],[tl*.5,1.15,.076],[tl*.74,1.13,.066],[tl*.92,.9,.056],[tl,.6,.034]],ys=.024,fp=(xl,y,zl)=>[cx+xl*ct+zl*st,y,-xl*st+zl*ct,wFoot];
  if(o.bare){/* bare (a hobbit's): a broad rounded foot, flat beneath, the instep high at the ankle; five toes, the great toe on the inner side; curls of hair over the instep; the calf bare to the breeches */
   const tb=tl*.76,ST=[[-hb*.86,.62,.05],[-hb*.5,.9,.068],[-.002,.95,.09],[tb*.24,1,.077],[tb*.44,1.07,.056],[tb*.6,1.12,.04],[tb*.68,1.08,.031]],
    fh=zl=>{let i=0;while(i<ST.length-2&&ST[i+1][0]<zl)i++;const a=ST[i],b=ST[i+1];return lerp(a[2],b[2],cl((zl-a[0])/(b[0]-a[0]),0,1))},
    sec=([zl,wk,h])=>{const w=hw_*wk,y0=.002,r=[];for(const[a,b]of[[-1,0],[-1.05,.36],[-.86,.74],[-.4,1],[.4,1],[.86,.74],[1.05,.36],[1,0]])r.push(fp(w*a,y0+(h-y0)*b,zl));return r};
   loft(ST.map(sec),K.skin,{cap0:1,cap1:1,col:(i,j)=>j===7?dk(K.skin,.74):j===0||j===6?dk(K.skin,.94):j===3?dk(K.skin,1.03):null});
   for(const[xs,rT,lT,dz]of[[-.64,.0118,.034,.004],[-.25,.0088,.029,0],[.08,.0082,.026,-.002],[.38,.0074,.023,-.004],[.66,.0066,.019,-.007]]){const xl=s*xs*hw_*1.1,z0=tb*.66+dz,y0=rT*.95+.002,
     R_=(zl,rr,yl)=>{const r=[];for(let k=0;k<6;k++){const a=k/6*PI2;r.push(fp(xl+Math.cos(a)*rr,yl+Math.sin(a)*rr*.8,zl))}return r};
    loft([R_(z0-.008,rT*.95,y0),R_(z0+lT*.5,rT*1.02,y0+.001),R_(z0+lT*.9,rT*.8,y0-.001)],xs<-.5?K.skin:dk(K.skin,.98),{cap1:1,col:(i,j)=>j===4||j===5?dk(K.skin,.8):null})}
   {const hc=dk(K.hair,.97),knob=(c,n,h,rr,sd)=>{const t1=nrm(cross(n,Math.abs(n[1])<.9?[0,1,0]:[1,0,0])),t2=cross(n,t1),a0=hash(sd*1.3,2.1,.7)*PI2,R1=[],R2=[],m=5,P_=v=>[v[0],v[1],v[2],wFoot];
     for(let k=0;k<m;k++){const a=a0+k/m*PI2,b=a0+(k+.5)/m*PI2;R1.push(P_(add(add(c,mul(n,h*.6)),add(mul(t1,Math.cos(b)*rr*.74),mul(t2,Math.sin(b)*rr*.74)))));R2.push(P_(add(add(c,mul(n,-h*.25)),add(mul(t1,Math.cos(a)*rr),mul(t2,Math.sin(a)*rr)))))}
     const top=P_(add(c,mul(n,h)));for(let k=0;k<m;k++){const k2=(k+1)%m;tri(top,R1[k],R1[k2],dk(hc,1.1),c);tri(R2[k],R2[k2],R1[k],dk(hc,.97),c);tri(R1[k],R2[k2],R1[k2],dk(hc,.88),c)}};
    let sd=s*7;for(const[xs,zs,r_]of[[-.24,.16,.016],[.2,.14,.015],[-.02,.3,.0155],[.3,.33,.012]]){const zl=tb*zs,xl=s*xs*hw_,c=fp(xl,fh(zl)-.003,zl);knob([c[0],c[1],c[2]],nrm([st*.3,1,ct*.3]),r_*.85,r_,sd++)}}
   loft(q([[.07,.038,.044,.048],[.1,.036,.041,.046],[.15,.039,.045,.05],[.22,.048,.055,.062],[.29,.055,.062,.068],[.358,.056,.063,.069]],[[.066,.033,.038,.042],[.094,.031,.035,.04],[.14,.033,.039,.044],[.21,.041,.047,.053],[.28,.047,.053,.059],[.344,.048,.054,.06]]).map(([y,rx,rf,rb])=>ring(8,cx,y,0,rx,rf,wf,{rb,e:.84,a0:.5})),K.skin,{col:(i)=>i===0?dk(K.skin,.9):null});
  }else{
  const FR=FS.map(([zl,wk,h],i)=>{const w=hw_*wk*(fem?1:1);return[fp(-w,ys,zl),fp(-w,ys+(h-ys)*.5,zl),fp(-w*.52,h,zl),fp(w*.52,h,zl),fp(w,ys+(h-ys)*.5,zl),fp(w,ys,zl)]});
  loft(FR,K.boot,{cap0:1,cap1:1,diag:(i,j)=>j<3});
  /* the sole: a slab a little wider than the boot, with a heel that stands deeper than the tread */
  const SR=FS.map(([zl,wk],i)=>{const w=hw_*wk+.003,y0=zl<tl*.1?0:zl<tl*.3?.014:i===FS.length-1?.007:0,zz=i===0?zl-.004:i===FS.length-1?zl+.004:zl;return[fp(-w,y0,zz),fp(-w,ys+.004,zz),fp(w,ys+.004,zz),fp(w,y0,zz)]});
  loft(SR,K.sole,{cap0:1,cap1:1});
  /* the shaft: narrow at the ankle with two creases, widening to the knee; then the turned-down cuff, wider below than above */
  loft(LG.sh.map(([y,rx,rf,rb],i)=>ring(8,cx,y,0,rx,rf,wf,{rb,e:.82,a0:.5,m:(t,j)=>1+(i<3?jig(i*8+j+s*40,.03):jig(i*8+j+s*40,.012)),dy:(t,j)=>i===1||i===2?jig(i*8+j+s*47,.006):0})),K.boot,{diag:(i,j)=>i<3?hash(i*5.1,j*2.3,s)>.5:false,col:(i)=>i===4?dk(K.boot,.84):null});
  if(!(KT&&KT.noCuff))loft(LG.cf.map(([y,rx,rf,rb],i)=>ring(8,cx,y,0,rx,rf,wf,{rb,e:.8,a0:.5,m:(t,j)=>1+(i===1||i===2?jig(i*8+j+s*90,.025):0),dy:(t,j)=>i===1?jig(j+s*7,.006):0})),K.boot,{col:(i)=>i>=3?K.bootD:null});
  }
  PTV=2;/* the trouser leg: tucked into the boot, bunched above it, easing to the thigh (bare: breeches ending below the knee in a band) */
  if(o.bare){const TRL=q([[.35,.062,.07,.074],[.357,.068,.077,.081],[.388,.068,.077,.081],[.396,.064,.073,.077],[.45,.066,.077,.08]],[[.336,.053,.06,.063],[.343,.058,.066,.069],[.372,.058,.066,.069],[.38,.055,.062,.065],[.44,.056,.065,.066]]).concat(LG.tr.slice(2));
   loft(TRL.map(([y,rx,rf,rb],i)=>ring(8,cx,y,0,rx,rf,wf,{rb,e:.86,a0:.5,inner:-s,rxi:i>=10?rx+(Math.abs(cx)+.004-rx)*(i===10?.25:1):undefined,m:(t,j)=>1+(i>=4&&i<=8?jig(i*8+j+s*33,.008):0)})),K.trous,{col:(i,j)=>i<=2?dk(K.trous,i===1?.86:.8):i>=11?dk(K.trous,.82):i===10?dk(K.trous,.93):(j&1)?dk(K.trous,.965):null})}
  else loft(LG.tr.map(([y,rx,rf,rb],i)=>ring(8,cx,y,i>=2&&i<=3?.006:0,rx,rf,wf,{rb,e:.86,a0:i===2||i===3?.0:.5,inner:-s,rxi:i>=7?rx+(Math.abs(cx)+.004-rx)*(i===7?.25:1):undefined,m:(t,j)=>1+(i>=1&&i<=3?jig(i*8+j+s*33,.021):i>=6?0:jig(i*8+j+s*33,.006))})),K.trous,{diag:(i,j)=>i>=1&&i<=3?((i+j)&1):false,col:(i,j)=>i>=8?dk(K.trous,.82):i===7?dk(K.trous,.93):i>=1&&i<=3?((i+j)&1?dk(K.trous,.91):dk(K.trous,1.04)):(j&1)?dk(K.trous,.965):null});
 }
 /* ---------- the pelvis, the tunic's skirt, the belt ---------- */PTV=2;
 const wT=(x,y)=>y<.97?W1('hips'):y<1.09?W2('spine','hips',(y-.97)/.12):y<1.16?W1('spine'):y<1.27?W2('chest','spine',(y-1.16)/.11):W1('chest');
 const PV=q([[.85,.16,.096,.11],[.9,.154,.102,.116],[.96,.138,.104,.11],[1.01,.124,.1,.1]],[[.846,.15,.082,.104],[.9,.142,.092,.116],[.95,.122,.09,.1],[1.0,.104,.082,.086]]);
 loft(PV.map(([y,rx,rf,rb])=>ring(12,0,y,0,rx,rf,wT,{rb,e:.8})),K.trous,{cap0:1});
 const SK=q({y:[1.0,.94,.872],hw:[.129,.148,.17],rf:[.108,.117,.127],rb:[.104,.115,.125],nt:.022,ny:.93},{y:[.985,.93,.866],hw:[.112,.135,.162],rf:[.09,.1,.112],rb:[.09,.112,.128],nt:.018,ny:.925});
 PTV=3;if(!(KT&&KT.noSkirt)){trust=0;const n=14,RS=SK.y.map((y,i)=>{const r=ring(n,0,y,0,SK.hw[i],SK.rf[i],wT,{rb:SK.rb[i],e:i===2?.66:.74,a0:.5,m:(t,j)=>1+(i?jig(i*20+j,.02):0),dy:(t,j)=>i===2?jig(j*3+5,.006)-.01*Math.pow(Math.abs(Math.cos(t)),3):0});return r});
  /* the front is parted in a notch: the ring is cut at the front and its two ends drawn apart toward the hem */
  const cut=RS.map((r,i)=>{const jf=r.reduce((b,p,j)=>p[2]>r[b][2]?j:b,0),o_=[];for(let k=0;k<=r.length;k++){const p=r[(jf+k)%r.length].slice();if(k===0||k===r.length){const sgn=k===0?1:-1,g=i===0?0:i===1?SK.nt*.35:SK.nt;p[0]=sgn*g*(i===0?0:1);if(i===2)p[1]+=.012;p[3]=r[jf][3]}o_.push(p)}return o_});
  /* which way round the ring runs decides the sign above: make the first step go to +x */
  for(const r of cut)if(r[1][0]<0)for(const k of[0,r.length-1])r[k][0]=-r[k][0];
  loft(cut,K.tunic,{open:1,ref:[0,.95,0],col:(i,j)=>dk(K.tunic,(j%2?1.05:.93)*(i===1?.97:1))});trust=1}
 PTV=4;const BL=q({y0:.986,y1:1.054,hw:.138,rf:.116,rb:.112},{y0:.972,y1:1.034,hw:.119,rf:.098,rb:.098});
 if(!(KT&&KT.noBelt))loft([[BL.y0-.004,-.012],[BL.y0+.004,0],[BL.y1-.004,0],[BL.y1+.004,-.012]].map(([y,d])=>ring(12,0,y,0,BL.hw+d,BL.rf+d,wT,{rb:BL.rb+d,e:.8})),K.belt,{});
 if(!(KT&&KT.noBelt)){const z=BL.rf+.004,ym=(BL.y0+BL.y1)/2,a=q(.038,.034),b=q(.037,.033),t=.009,dz=.009,w=W2('spine','hips',.4);for(const[dx,dy,bx,by]of[[0,b-t,a,t],[0,-b+t,a,t],[-a+t,0,t,b-2*t],[a-t,0,t,b-2*t]])block([dx,ym+dy,z],[bx,0,0],[0,by,0],[0,0,dz],K.buckle,w);block([-(a-t)*.5,ym,z+.003],[(a-t)*.5,0,0],[0,.0042,0],[0,0,.005],dk(K.buckle,.9),w)}

 PTV=3;/* ---------- the tunic's body: belt to shoulders, opened in a V at the breast ---------- */
 const TB=q([[1.0,.127,.105,.1],[1.06,.133,.108,.102],[1.13,.129,.106,.098],[1.2205,.139,.119,.108],[1.262,.149,.128,.117],[1.305,.16,.135,.126],[1.36,.18,.114,.129],[1.404,.19,.094,.122],[1.409,.1895,.092,.121],[1.43,.182,.082,.114],[1.452,.142,.07,.102],[1.468,.096,.06,.09]],
  [[.985,.1,.08,.076],[1.04,.104,.084,.073],[1.1,.089,.082,.068],[1.15,.087,.092,.073],[1.196,.094,.11,.09],[1.24,.106,.122,.1],[1.281,.1235,.118,.106],[1.318,.146,.1,.108],[1.354,.154,.078,.1],[1.376,.128,.064,.09],[1.398,.076,.05,.074]]);
 const VB=q({w:[[1.2205,0],[1.404,.0495],[1.409,0]],lace:[[1.287,1.323]],bow:1.262},{w:[[1.196,0],[1.376,.0485],[1.398,.056]],lace:[[1.331,1.352],[1.273,1.297]],bow:1.2346});
 const vw=y=>{const w=VB.w;if(KT&&KT.closed)return 0;if(y<=w[0][0])return 0;for(let i=0;i<w.length-1;i++)if(y<=w[i+1][0])return lerp(w[i][1],w[i+1][1],(y-w[i][0])/(w[i+1][0]-w[i][0]));return w[w.length-1][1]};
 {const n=12,nR=TB.length,yq=q(1.38,1.31),yF=q(1.305,1.281),RT=TB.map(([y,rx,rf,rb],i)=>{const dip=i===nR-1?q(.026,.012):i===nR-2?q(.012,.004):0,r=ring(n,0,y,0,rx,rf,wT,{rb,e:y>=yq?.82:.78,a0:0,m:(t,j)=>1+(i>0&&y<yq&&j!==3?jig(i*12+j+300,i===1?.024:.01):0),dy:dip?t=>-dip*Math.pow(Math.max(0,Math.sin(t)),2):undefined});
    /* the front-middle point (j=3, t=90 deg) is doubled: left and right edges of the opening */
    const w=vw(y),f=r[3],L_=[-w,f[1],f[2]-w*w*3.2,f[3]],R_=[w,f[1],f[2]-w*w*3.2,f[3]];return{r,L:L_,R:R_,w,y,in:[[-w,f[1],f[2]-w*w*3.2-.012,f[3]],[w,f[1],f[2]-w*w*3.2-.012,f[3]]]}});
  for(let i=0;i<RT.length-1;i++){const A=RT[i],B=RT[i+1],ref=[0,(A.y+B.y)/2,0];
   for(let j=0;j<n;j++){const j2=(j+1)%n;let a=A.r[j],b=A.r[j2],c=B.r[j2],d=B.r[j];if(j===2){b=A.R;c=B.R}else if(j===3){a=A.L;d=B.L}quad(a,b,c,d,A.y>=yF-.001?dk(K.tunic,1.07):B.y>=yF-.001?dk(K.tunic,.93):i===1?dk(K.tunic,.92):K.tunic,ref,(i+j)&1)}
   /* inside the opening: a linen shirt on a man, bare skin on a woman, set back from the tunic's edge; and the edge's own thickness */
   if(B.w>0){if(fem&&A.y>=1.3755){const w_=A.in[0][3];quad(A.in[0],A.in[1],[.043,B.y+.006,.017,w_],[-.043,B.y+.006,.017,w_],dk(K.skin,.97),[0,A.y,-1])}else quad(A.in[0],A.in[1],B.in[1],B.in[0],K.linen,[0,A.y,-1]);quad(A.L,A.in[0],B.in[0],B.L,K.tunicD,[-.2,A.y,.3]);quad(A.in[1],A.R,B.R,B.in[1],K.tunicD,[.2,A.y,.3])}
   else if(A.w>0)quad(A.L,A.R,A.in[1],A.in[0],K.tunicD,[0,A.y-.2,.3])}
  /* laces across the opening */
  if(!(KT&&KT.closed))for(const[ya,yb]of VB.lace)for(const sg of[-1,1]){const y0=sg>0?ya:yb,y1=sg>0?yb:ya,zA=k=>{const y=k?y1:y0,rw=RT.find((r,i)=>i===RT.length-1||RT[i+1].y>=y),i=RT.indexOf(rw),nx=RT[Math.min(RT.length-1,i+1)],t=nx===rw?0:(y-rw.y)/(nx.y-rw.y);return lerp(rw.R[2],nx.R[2],t)},
    a=[-vw(y0)-.004,y0,zA(0)+.001],b=[vw(y1)+.004,y1,zA(1)+.001],d=nrm(sub(b,a)),up=nrm(cross([0,0,1],d)),h=.0042,w=W1('chest'),pt=(p,u,z)=>[p[0]+up[0]*u,p[1]+up[1]*u,p[2]+z,w];
    quad(pt(a,-h,0),pt(b,-h,0),pt(b,h,0),pt(a,h,0),K.lace,[0,y0,-1]);quad(pt(a,h,0),pt(b,h,0),pt(b,h,-.008),pt(a,h,-.008),K.lace,[0,y0-.05,-1]);quad(pt(a,-h,0),pt(b,-h,0),pt(b,-h,-.008),pt(a,-h,-.008),K.lace,[0,y0+.05,-1])}
  if(!(KT&&KT.closed)){const yb=VB.bow,rw=RT.find((r,i)=>i===RT.length-1||RT[i+1].y>=yb),z=rw.r[3][2]+.004,w=W1('chest'),c=K.lace;for(const sg of[-1,1]){tri([0,yb,z,w],[sg*.015,yb+.008,z,w],[sg*.016,yb-.004,z,w],c,[0,yb,-1]);tri([0,yb,z,w],[sg*.006,yb-.016,z,w],[sg*.011,yb-.013,z,w],c,[0,yb,-1])}}
  /* the collar: a band standing round the neck and turned down, open before, its ends falling in points beside the opening */
  const top=RT[RT.length-1],yc=top.y,NK=q([.071,.069,.076],[.046,.045,.05]),nz=R.neck[2],a0=HP+q(.92,.95),a1=HP+PI2-q(.92,.95),NS=10,wc=W2('neck','chest',.35),dT=q(.026,.012);
  const cp=(t,r,y,dz)=>[Math.cos(t)*r*(NK[0]/NK[1]),y,nz+.004+Math.sin(t)*r*(Math.sin(t)>0?1:NK[2]/NK[1])+(dz||0),wc],rows=[];
  for(let k=0;k<=NS;k++){const t=a0+(a1-a0)*k/NS,e=Math.min(k,NS-k)/NS*2,pk=0,bk=Math.max(0,-Math.sin(t)),yb=yc-dT*Math.pow(Math.max(0,Math.sin(t)),2);
   rows.push([cp(t,NK[1]+.012,yb-.014,0),cp(t,NK[1]+.016,yb+q(.01,.009)+q(.012,.009)*bk-.004*pk,0),cp(t,NK[1]+.034+.008*pk-.012*bk,yb+.002*bk-.008*pk,.006*pk),cp(t,NK[1]+.05+.024*pk-.03*bk,yb-.014-.018*bk-.02*pk,.012*pk),cp(t,NK[1]+.043+.02*pk-.03*bk,yb-.021-.018*bk-.02*pk,.006*pk)])}
  if(!(KT&&KT.noCollar)){trust=0;for(let k=0;k<NS;k++){const A=rows[k],B=rows[k+1],ref=[0,yc+.01,nz];for(let m=0;m<4;m++)quad(A[m],B[m],B[m+1],A[m+1],m===0?K.tunicD:m===2?dk(K.tunic,1.06):m===3?dk(K.tunic,.8):K.tunic,m===0?[0,yc+.3,nz]:m===3?[0,yc+.4,nz]:ref,(k+m)&1)}
  for(const k of[0,NS]){const A=rows[k];quad(A[1],A[2],A[3],A[4],dk(K.tunic,.9),[0,yc,nz-.3])}trust=1}}
 /* the collar's points: a flap each side, laid open from the neck onto the breast and shoulder, thick enough to show its edge */
 if(!(KT&&KT.noCollar)){const wc=W2('neck','chest',.3),w2=W1('chest'),F_=q({A:[.066,1.45,.071],B:[.083,1.482,.032],C:[.108,1.47,.03],T:[.119,1.431,.083]},{A:[.056,1.394,.048],B:[.053,1.416,.026],C:[.08,1.404,.02],T:[.094,1.37,.067]});
  for(const s of[-1,1]){const P_=(p,w,d)=>[s*p[0],p[1]-(d?.003:0),p[2]-(d?.0045:0),w],A=P_(F_.A,w2),B=P_(F_.B,wc),C_=P_(F_.C,wc),T=P_(F_.T,w2),A2=P_(F_.A,w2,1),C2=P_(F_.C,wc,1),T2=P_(F_.T,w2,1),up=[s*.1,3,.6],c1=dk(K.tunic,1.1),c2=dk(K.tunic,1.0);
   trust=0;tri(A,B,T,c1,[s*.09,1,-.5]);tri(B,C_,T,dk(c1,.96),[s*.09,1,-.5]);quad(A,T,T2,A2,c2,[s*.05,1.6,0]);quad(T,C_,C2,T2,c2,[0,1.6,0]);trust=1}}

 /* ---------- arms: the sleeve with its rolled cuff, the forearm, the hand ---------- */
 const HDQ=q({pl:.124,pw:.0415,pt:.0165,fw:.0096,fl:[.031,.025,.02],gl:1,rh:.016},{pl:.094,pw:.031,pt:.012,fw:.007,fl:[.032,.027,.021],gl:0,rh:.013});
 for(const s of[-1,1]){PTV=3;const L=s<0?'L':'R',S=R['arm'+L],E=R['fore'+L],Wr=R['hand'+L],wa=W1('arm'+L),wfo=W1('fore'+L),wh=W1('hand'+L);
  const d1=nrm(sub(E,S)),f1=nrm(sub([0,0,1],mul(d1,d1[2]))),l1=len(sub(E,S)),d2=nrm(sub(Wr,E)),f2=nrm(sub([0,0,1],mul(d2,d2[2]))),l2=len(sub(Wr,E));
  const at1=(t,rv,rf,O)=>ringA(8,add(S,mul(d1,t)),d1,f1,rv,rf,wa,O),at2=(t,rv,rf,O,n)=>ringA(n||8,add(E,mul(d2,t)),d2,f2,rv,rf,wfo,O);
  const SL=q([[-.04,.02,.022],[-.02,.046,.05],[.02,.063,.066],[.08,.066,.068],[.15,.062,.064],[l1-.03,.059,.061]],[[-.03,.014,.016],[-.014,.033,.034],[.018,.046,.046],[.07,.048,.047],[.125,.045,.044],[l1-.03,.044,.043]]);
  loft(SL.map(([t,rv,rf],i)=>at1(t,rv,rf,{a0:.5,m:(a,j)=>1+(i>2?jig(i*8+j+s*17+500,.035):0),sl:(a,j)=>i>=3&&i<=4?jig(i*8+j+s*29+540,.012):0})),K.sleeve,{cap0:1,diag:(i,j)=>i>=3?((i+j)&1):false,col:(i,j)=>i>=3&&((i+j)&1)?dk(K.sleeve,.93):null});
  /* the cuff: the sleeve rolled back on itself above the elbow, a thick band a little wider at its lower edge */
  const CU=q([[l1-.052,.056,.06],[l1-.046,.066,.072],[l1-.005,.069,.075],[l1+.008,.063,.068],[l1+.006,.052,.054],[l1-.02,.05,.052]],[[l1-.046,.04,.042],[l1-.04,.05,.052],[l1-.004,.053,.055],[l1+.008,.047,.049],[l1+.006,.036,.038],[l1-.02,.034,.036]]);
  if(!(KT&&KT.noCuffS))loft(CU.map(([t,rv,rf],i)=>at1(t,rv,rf,{a0:.5,sl:(a,j)=>(i===1||i===2)?jig(j+s*3+i*9+700,.004):0})),dk(K.sleeve,.97),{col:(i)=>i>=3?dk(K.sleeve,.9):null});
  PTV=5;/* the forearm: thick below the elbow, tapering fast to the wrist; six flat sides */
  const FA=q([[-.03,.049,.047],[.02,.053,.053],[.075,.047,.046],[.125,.038,.038],[l2-.004,.032,.034]],[[-.03,.034,.032],[.02,.038,.037],[.07,.033,.032],[.12,.027,.027],[l2-.004,.023,.025]]);
  loft(FA.map(([t,rv,rf],i)=>at2(t,rv,rf,{a0:.25+(i%2?.12:0)},6)),K.fore||K.skin,{cap0:1,col:(i)=>i===0?dk(K.fore||K.skin,.84):null});
  PTV=6;/* the hand (open; a closed hand is made later, where the arm comes to rest) */
  if(!o.fist)hand(s,L,Wr,d2,wh);
 }
 function hand(s,L,Wr,dA,wh,FX){
  /* its own frame: dh down the hand, nb out of its back (turned a little forward), wa across the knuckles (toward the thumb, forward) */
  const dh=FX?FX.dh:nrm(add(mul(dA,.55),[s*.03,-.45,.02])),out=[s,0,0],b0=nrm(add(mul(out,Math.cos(.75)),mul([0,0,1],Math.sin(.75)))),nb=FX?FX.nb:nrm(sub(b0,mul(dh,dot(b0,dh)))),wa=nrm(cross(nb,dh)),wv=mul(wa,s<0?1:-1); /* wv points to the thumb's side */
  const HD=KT&&KT.glove&&!HDQ.gl?Object.assign({},HDQ,{gl:1}):HDQ,AN=FX?[.575,1.615,2.45]:null;
  const cg=HD.gl?K.glove:K.skin,pp=(u,v,w_)=>{const p=add(Wr,add(mul(dh,u),add(mul(wv,v),mul(nb,w_))));p.push(wh);return p};
  /* wrist band, then the palm: a slab that widens to the knuckles */
  const sec=(u,hw,ht,sh)=>[pp(u,-hw+sh,-ht),pp(u,-hw+sh,ht*.6),pp(u,-hw*.4+sh,ht),pp(u,hw*.5+sh,ht),pp(u,hw+sh,ht*.5),pp(u,hw+sh,-ht)];
  loft([sec(-.012,HD.pw*.62,HD.pt*1.05,0),sec(.012,HD.pw*.7,HD.pt*1.1,0),sec(.03,HD.pw*.82,HD.pt,.002),sec(HD.pl*.62,HD.pw,HD.pt,.004),sec(HD.pl,HD.pw*.96,HD.pt*.86,.004)],cg,{cap0:1,cap1:1});
  if(HD.gl)loft([sec(-.014,HD.pw*.64,HD.pt*1.12,0),sec(.008,HD.pw*.7,HD.pt*1.16,0)],dk(K.glove,.95),{cap0:1,cap1:1});
  /* four fingers, each of three short lengths curling toward the palm; a fingerless glove covers the first */
  for(let k=0;k<4;k++){const v0=(-HD.pw*.96+.004)+HD.fw+k*(HD.pw*1.92-HD.fw*2)/3+.004,lk=[.9,1,.96,.8][k],cu=[.12,.16,.2,.26][k];let o_=pp(HD.pl-.004,v0,FX?-.003:0).slice(0,3),ang=AN?AN[0]:.06+cu*.35,prev=null;
   for(let g=0;g<3;g++){const L_=HD.fl[g]*lk,dir=add(mul(dh,Math.cos(ang)),mul(nb,-Math.sin(ang))),nn=add(mul(nb,Math.cos(ang)),mul(dh,Math.sin(ang))),fw=HD.fw*(g===2?.76:1-.06*g),ft=HD.pt*(.78-.1*g),e=add(o_,mul(dir,L_)),
      rg=(c0)=>[[-fw,0],[-fw*.6,ft],[fw*.6,ft],[fw,0],[fw*.6,-ft],[-fw*.6,-ft]].map(([a,b])=>{const p=add(c0,add(mul(wv,a),mul(nn,b)));p.push(wh);return p}),r0=prev||rg(o_),r1=rg(e);
     loft([r0,r1],g===0&&HD.gl?K.glove:K.skin,{cap0:g===0,cap1:g===2});prev=r1;o_=e;ang=AN?AN[g+1]||0:ang+cu+.07}}
  /* the thumb: from the ball at the side of the palm, forward and down */
  {const base=pp(HD.pl*.3,HD.pw*.86,-HD.pt*.2).slice(0,3),d0=FX?nrm(add(mul(dh,.7),add(mul(wv,.3),mul(nb,-.65)))):nrm(add(mul(dh,.86),add(mul(wv,.42),mul(nb,-.28)))),d1_=FX?nrm(add(mul(dh,.62),add(mul(wv,-.25),mul(nb,-.75)))):nrm(add(mul(dh,.97),add(mul(wv,.06),mul(nb,-.3)))),tw=HD.fw*1.05,
    rg=(c0,d,k)=>{const a=nrm(cross(d,nb)),b=cross(a,d);return[[-tw*k,-tw*k],[-tw*k,tw*k],[tw*k,tw*k],[tw*k,-tw*k]].map(([u,v])=>{const p=add(c0,add(mul(a,u),mul(b,v)));p.push(wh);return p})},m=add(base,mul(d0,HD.pl*.33)),e=add(m,mul(d1_,HD.pl*.27));
   loft([rg(add(base,mul(d0,-.012)),d0,1.2),rg(m,d0,.98)],cg,{cap0:1});loft([rg(m,d0,.98),rg(e,d1_,.62)],K.skin,{cap1:1})}
 }

 /* ---------- neck and head ---------- */PTV=7;
 const wN=(x,y)=>{const a=R.neck[1],b=R.head[1];return y<a-.02?W1('chest'):y<a+.03?W2('neck','chest',(y-(a-.02))/.05):y<b-.02?W1('neck'):y<b+.02?W2('head','neck',(y-(b-.02))/.04):W1('head')};
 {const NKR=q([[1.41,.104,.07,.07,-.024],[1.445,.09,.07,.07,-.024],[1.475,.076,.068,.07,-.022],[1.53,.064,.062,.058,-.008],[1.59,.062,.056,.05,0]],[[1.345,.076,.046,.056,-.03],[1.385,.064,.044,.05,-.028],[1.42,.043,.041,.043,-.016],[1.455,.04,.04,.042,-.006],[1.505,.04,.04,.042,.004]]);
  loft(NKR.map(([y,rx,rf,rb,z],i)=>ring(8,0,y,z,rx,rf,wN,{rb,e:.9,a0:.5})),K.skin,{col:(i)=>i>=2?dk(K.skin,q(.84,.9)):null})}
 PTV=8;if(KT&&G.LP2ARM)G.LP2ARM({put5,PB:P,SIB:SI,SWB:SW,o,KT,fem,R,K,q,tri,quad,loft,ring,ringA,block,cen,jig,W1,W2,BI,col,dk,mixc,setTrust:v=>{trust=v},add,sub,mul,dot,cross,nrm,len,lerp,sm,cl,hash,PI,PI2,HP,TB,BL,LG,SK,PV,wT,legW});
 PTV=9;if(G.LP2HEAD)G.LP2HEAD({PB:P,zN:R.neck[2],o,fem,R,K,q,tri,quad,loft,ring,ringA,block,cen,jig,W1,W2,col,dk,mixc,setTrust:v=>{trust=v},add,sub,mul,dot,cross,nrm,len,lerp,sm,cl,hash,PI,PI2,HP});
 /* ---------- for the game: the head's shape, the build of the body, and the pose the bones rest in ---------- */
 const NV=P.length/3,dom=v=>{let b=SI[v*4],w=SW[v*4];for(let q_=1;q_<4;q_++)if(SW[v*4+q_]>w){w=SW[v*4+q_];b=SI[v*4+q_]}return b},ARMB={},LEGB={};for(const n of['armL','foreL','handL'])ARMB[BI[n]]=-1;for(const n of['armR','foreR','handR'])ARMB[BI[n]]=1;
 for(const n of['legL','shinL','footL'])LEGB[BI[n]]=-1;for(const n of['legR','shinR','footR'])LEGB[BI[n]]=1;
 const wOf=(v,T)=>(T[SI[v*4]]?SW[v*4]:0)+(T[SI[v*4+1]]?SW[v*4+1]:0)+(T[SI[v*4+2]]?SW[v*4+2]:0)+(T[SI[v*4+3]]?SW[v*4+3]:0);
 {/* the head: its breadth (hw) and its shape (oval as drawn, round, square, long, heart): the whole head is drawn out or in, hair and beard with it */
  const hw=o.hw||1,ht=o.headT||'oval',Y=q({c:1.534,j:1.572,e:1.634,t:1.747},{c:1.458,j:1.499,e:1.566,t:1.707}),hb=BI.head;
  if(hw!==1||ht!=='oval')for(let v=0;v<NV;v++){if(SI[v*4]!==hb&&SI[v*4+1]!==hb)continue;const w=(SI[v*4]===hb?SW[v*4]:0)+(SI[v*4+1]===hb?SW[v*4+1]:0);if(w<.5)continue;let x=P[v*3],y=P[v*3+1],z=P[v*3+2];
   const lo=1-sm(Y.j,Y.e+.012,y),up=sm(Y.e,Y.t,y);let kx=1,dy=0;
   if(ht==='round')kx=1+.075*(1-sm(Y.e+.02,Y.t,y))*sm(Y.c-.02,Y.j,y)+.03*lo;else if(ht==='square')kx=1+.12*lo*sm(Y.c-.03,Y.c+.012,y)+.05*lo;else if(ht==='heart')kx=1-.1*lo+.025*up;else if(ht==='long')dy=(y-Y.e)*.065;
   kx*=hw;P[v*3]=x*(1+(kx-1)*w);P[v*3+1]=y+dy*w;P[v*3+2]=z*(1+(hw-1)*.5*w)}}
 {/* the build: shoulders, waist and hips each broader or narrower, and the limbs thicker or thinner (1 is as drawn) */
  const sh=o.sh||1,ws=o.ws||1,hp_=o.hp||1,ms=o.ms||1;
  if(sh!==1||ws!==1||hp_!==1||ms!==1){const yH=q(.95,.93),yW=q(1.09,1.07),yS=q(1.37,1.315),yT=q(1.47,1.4),TB_={};for(const n of['hips','spine','chest'])TB_[BI[n]]=1;
   const f3=(y,a,b,c)=>y<=yH?a:y<=yW?lerp(a,b,sm(yH,yW,y)):y<=yS?lerp(b,c,sm(yW,yS,y)):lerp(c,1,sm(yS,yT,y)),dxA=(sh-1)*Math.abs(R.armL[0])*.9,
    seg=(a,b,p)=>{const d=sub(b,a),t=cl(dot(sub(p,a),d)/(dot(d,d)||1),0,1);return add(a,mul(d,t))};
   for(let v=0;v<NV;v++){const b=dom(v),p=[P[v*3],P[v*3+1],P[v*3+2]],wt=wOf(v,TB_),wa=wOf(v,ARMB);
    if(wt>0){const kx=f3(p[1],hp_,ws,sh),kz=f3(p[1],1+(hp_-1)*.7,1+(ws-1)*.9,1+(sh-1)*.3+(ms-1)*.2);p[0]*=1+(kx-1)*wt;p[2]*=1+(kz-1)*wt}
    if(ARMB[b]){const sg=ARMB[b],S=sg<0?'L':'R',n=BN[b].slice(0,-1);if(n!=='hand'){const a=R[n+S],e=R[(n==='arm'?'fore':'hand')+S],c=seg(a,e,p),k=1+(ms-1)*.85;p[0]=c[0]+(p[0]-c[0])*k;p[1]=c[1]+(p[1]-c[1])*k;p[2]=c[2]+(p[2]-c[2])*k}}
    else if(LEGB[b]){const sg=LEGB[b],S=sg<0?'L':'R',n=BN[b].slice(0,-1);if(n!=='foot'){const a=R[n+S],e=R[(n==='leg'?'shin':'foot')+S],c=seg(a,e,p),t=n==='leg'?cl((a[1]-p[1])/(a[1]-e[1]),0,1):1,k=1+(ms-1)*.55+(hp_-1)*.6*(1-t);p[0]=c[0]+(p[0]-c[0])*k;p[2]=c[2]+(p[2]-c[2])*k}}
    if(wa>0)p[0]+=Math.sign(p[0]||1)*dxA*wa;
    P[v*3]=p[0];P[v*3+1]=p[1];P[v*3+2]=p[2]}
   for(const n of['arm','fore','hand']){R[n+'L']=[R[n+'L'][0]-dxA,R[n+'L'][1],R[n+'L'][2]];R[n+'R']=[R[n+'R'][0]+dxA,R[n+'R'][1],R[n+'R'][2]]}}}
 const NKS=!fem&&(!o.race||o.race==='elf')?.8:1;
 if(NKS<1){/* a man's neck a little shorter: the neck NKS of its height, the head and all it carries down with it */
  const a_=R.neck[1],dh=(R.head[1]-a_)*(1-NKS);
  for(let v=0;v<NV;v++){let wn=0,wh=0;for(let q_=0;q_<4;q_++){const w=SW[v*4+q_];if(!w)continue;const n=BN[SI[v*4+q_]];if(n==='neck')wn+=w;else if(n==='head')wh+=w}
   if(wn+wh>0)P[v*3+1]-=wh*dh+wn*(P[v*3+1]-a_)*(1-NKS)}
  R.head=[R.head[0],R.head[1]-dh,R.head[2]]}
 const RP=o.race&&RACE[o.race]?RACE[o.race]:null;let RMX=null;
 if(RP){/* the race's proportions (see RACE): each point to where its bones carry it, then the figure stood on the ground */
  const PAR={hips:'root',spine:'hips',chest:'spine',neck:'chest',head:'neck',armL:'chest',foreL:'armL',handL:'foreL',armR:'chest',foreR:'armR',handR:'foreR',legL:'hips',shinL:'legL',footL:'shinL',legR:'hips',shinR:'legR',footR:'shinR',cape:'hips'},
   KID={armL:'foreL',foreL:'handL',armR:'foreR',foreR:'handR',legL:'shinL',shinL:'footL',legR:'shinR',shinR:'footR'},dg=(a,b,c)=>[a,0,0,0,b,0,0,0,c],
   ax=(L,Gg,a)=>{const d=L-Gg;return[Gg+d*a[0]*a[0],d*a[0]*a[1],d*a[0]*a[2],d*a[1]*a[0],Gg+d*a[1]*a[1],d*a[1]*a[2],d*a[2]*a[0],d*a[2]*a[1],Gg+d*a[2]*a[2]]},
   ap=(S,v)=>[S[0]*v[0]+S[1]*v[1]+S[2]*v[2],S[3]*v[0]+S[4]*v[1]+S[5]*v[2],S[6]*v[0]+S[7]*v[1]+S[8]*v[2]],M={},J={},J2={root:R.root.slice(0,3)};
  for(const n of BN){const k=n.replace(/[LR]$/,'');let S_=dg(1,1,1);
   if(n==='hips'||n==='spine'||n==='chest'||n==='neck'){const v=RP[n]||[1,1,1];S_=dg(v[0],v[1],v[2])}
   else if(n==='head'||k==='hand'){const h=RP[k]||1;S_=dg(h,h,h)}
   else if(k==='foot'){const v=RP.foot||[1,1,1];S_=dg(v[0],v[1],v[2])}
   else if(n==='cape'){const h=RP.hips||[1,1,1],l=(RP.leg[0]+RP.shin[0])/2;S_=dg(h[0],l,h[2])}
   else if(KID[n]){const v=RP[k]||[1,1];S_=ax(v[0],v[1],nrm(sub(R[KID[n]],R[n])))}
   M[n]=S_;J[n]=R[n].slice(0,3)}
  for(const n of['hips','spine','chest','neck','head','armL','foreL','handL','armR','foreR','handR','legL','shinL','footL','legR','shinR','footR','cape']){const p_=PAR[n];J2[n]=add(J2[p_],ap(M[p_],sub(J[n],J[p_])))}
  for(let v=0;v<NV;v++){const x=[P[v*3],P[v*3+1],P[v*3+2]];let a0=0,a1=0,a2=0;for(let q_=0;q_<4;q_++){const w=SW[v*4+q_];if(!w)continue;const n=BN[SI[v*4+q_]],t=ap(M[n],sub(x,J[n]));a0+=(J2[n][0]+t[0])*w;a1+=(J2[n][1]+t[1])*w;a2+=(J2[n][2]+t[2])*w}P[v*3]=a0;P[v*3+1]=a1;P[v*3+2]=a2}
  for(const n of BN)R[n]=J2[n];RMX=M;
  {let m=1e9;for(let v=0;v<NV;v++)if(P[v*3+1]<m)m=P[v*3+1];for(let v=0;v<NV;v++)P[v*3+1]-=m;for(const n of BN)if(n!=='root')R[n]=[R[n][0],R[n][1]-m,R[n][2]]}}
 if(o.rest){/* the arms as the game's bones rest: drawn in an A, they are turned at the shoulder and the elbow to hang as o.rest (a set of bone places) has them */
  const rot=(d0,d1)=>{const ax=cross(d0,d1),s_=len(ax),c_=dot(d0,d1);if(s_<1e-6)return p=>p;const k=mul(ax,1/s_);return p=>{const kp=cross(k,p),kd=dot(k,p)*(1-c_);return[p[0]*c_+kp[0]*s_+k[0]*kd,p[1]*c_+kp[1]*s_+k[1]*kd,p[2]*c_+kp[2]*s_+k[2]*kd]}};
  for(const S of['L','R']){const A=R['arm'+S],E=R['fore'+S],H=R['hand'+S],ua=nrm(sub(o.rest['fore'+S],o.rest['arm'+S])),fa=nrm(sub(o.rest['hand'+S],o.rest['fore'+S]));
   const M1=rot(nrm(sub(E,A)),ua),T1=p=>add(A,M1(sub(p,A))),E1=T1(E),H1=T1(H),M2=rot(nrm(sub(H1,E1)),fa),T2=p=>add(E1,M2(sub(T1(p),E1))),bA=BI['arm'+S],bF=BI['fore'+S],bH=BI['hand'+S];
   for(let v=0;v<NV;v++){let w1=0,w2=0;for(let q_=0;q_<4;q_++){const b=SI[v*4+q_],w=SW[v*4+q_];if(b===bA)w1+=w;else if(b===bF||b===bH)w2+=w}if(w1+w2<=0)continue;
    const p=[P[v*3],P[v*3+1],P[v*3+2]],a=T1(p),b=T2(p),w0=1-w1-w2;for(let c=0;c<3;c++)P[v*3+c]=p[c]*w0+a[c]*w1+b[c]*w2}
   R['fore'+S]=E1;R['hand'+S]=T2(H)}}
 /* the grip: where a hilt lies in the closed hand, from the hand's bone (the game hangs what is held there). The closed hand itself (o.fist) is made here,
    where the arm has come to rest: knuckles down the line of the forearm, the hilt level and pointing forward, the back of the hand outward */
 const GRIP={};for(const s of[-1,1]){const L=s<0?'L':'R',Wr=R['hand'+L],fa=sub(Wr,R['fore'+L]),dh=nrm([fa[0],fa[1],0]),nb=mul([dh[1],-dh[0],0],-s);
  const hk=RP?RP.hand||1:1;GRIP[L]=mul(add(mul(dh,HDQ.pl-.002),mul(nb,-(HDQ.pt*.86+HDQ.rh))),hk);if(o.fist){PTV=6;const n0=P.length;hand(s,L,Wr,null,W1('hand'+L),{dh,nb});if(hk!==1)for(let i=n0;i<P.length;i+=3)for(let c=0;c<3;c++)P[i+c]=Wr[c]+(P[i+c]-Wr[c])*hk}}
 if(o.stance){/* the legs a little apart: each turned out at the hip, the foot turned back to stand flat */
  for(const S of['L','R']){const sg=S==='L'?-1:1,a=o.stance*sg,ca=Math.cos(a),sa=Math.sin(a),Hp=R['leg'+S],bL=BI['leg'+S],bS=BI['shin'+S],bF=BI['foot'+S],rz=(p,c,t)=>{const x=p[0]-c[0],y=p[1]-c[1],ct=Math.cos(t),st=Math.sin(t);return[c[0]+x*ct-y*st,c[1]+x*st+y*ct,p[2]]},
    F0=R['foot'+S],F1=rz(F0,Hp,a),T1=p=>rz(p,Hp,a),T2=p=>{const r=rz(p,F0,0);return[r[0]+F1[0]-F0[0],r[1]+F1[1]-F0[1],r[2]]};
   for(let v=0;v<NV;v++){let w1=0,w2=0;for(let q_=0;q_<4;q_++){const b=SI[v*4+q_],w=SW[v*4+q_];if(b===bL||b===bS)w1+=w;else if(b===bF)w2+=w}if(w1+w2<=0)continue;
    const p=[P[v*3],P[v*3+1],P[v*3+2]],a_=T1(p),b_=T2(p),w0=1-w1-w2;for(let c=0;c<3;c++)P[v*3+c]=p[c]*w0+a_[c]*w1+b_[c]*w2}
   R['shin'+S]=T1(R['shin'+S]);R['foot'+S]=F1}
  {const n2=P.length/3;let m=1e9;for(let v=0;v<n2;v++)if(P[v*3+1]<m)m=P[v*3+1];if(m>1e-4){for(let v=0;v<n2;v++)P[v*3+1]-=m;for(const n in R)if(n!=='root')R[n]=[R[n][0],R[n][1]-m,R[n][2]]}}}
 if(PQ){/* what finished pieces take the place of */const n=PQ.length;let yb=-9;if(X5.feet&&!X5.legs&&PT){/* shoes without the leggings that belong to them: the older boots' shafts stand in the shoes */for(let v=0;v<n;v++)if(PQ[v]===8&&PT[v]===1&&P[v*3+1]>yb)yb=P[v*3+1]}const hd=t=>{const q=PQ[t];if(q===1&&yb>0&&Math.min(P[t*3+1],P[t*3+4],P[t*3+7])>yb-.05){for(let v=t;v<t+3;v++)if(P[v*3+1]<yb+.004){const m=P[v*3]<0?-.115:.115;P[v*3]=m+(P[v*3]-m)*.86;P[v*3+2]=-.005+(P[v*3+2]+.005)*.86}return false}return X5.chest&&(q===3||q===4)||X5.hands&&q===5||X5.legs&&q===2||X5.feet&&q===1};let j=0;for(let t=0;t<n;t+=3){if(hd(t))continue;if(j!==t)for(let v=0;v<3;v++){const a=t+v,b=j+v;for(let c=0;c<3;c++){P[b*3+c]=P[a*3+c];C[b*3+c]=C[a*3+c]}for(let c=0;c<4;c++){SI[b*4+c]=SI[a*4+c];SW[b*4+c]=SW[a*4+c]}MA[b]=MA[a];TRU[b]=TRU[a];if(PT)PT[b]=PT[a];S5[b]=S5[a]}j+=3}P.length=C.length=j*3;SI.length=SW.length=j*4;MA.length=TRU.length=j;if(PT)PT.length=j;S5.length=j}
 return{P,C,SI,SW,MA,TRU,PT,rig:R,BN,grip:GRIP,raceM:RMX,x5:X5&&Object.keys(KT.SL).every(s=>X5[s])?1:0,s5:S5}}
G.LP2={build,rig,BN,BI};
})(typeof window!=='undefined'?window:globalThis);

/* head2.js: the head of an LP2 figure: a skull cut in planes (a flat face with cheek corners, a jaw that narrows to the chin), eyes laid on
   the face under a brow, a wedge nose, large ears, and hair cut in big swept chunks. A man: a full beard, a heavy moustache, hair swept up
   and back over short sides. A woman: large eyes with a dark upper lid, thin arched brows, hair drawn back from a parting to a bun, with a
   long lock left hanging before each ear. All measures are metres on the standing figure (a man 1.78 m, a woman 1.727 m). */
(function(G){'use strict';
G.LP2HEAD=function(X){const{o,fem,R,K,q,tri,quad,loft,ring,block,cen,jig,W1,W2,col,dk,mixc,setTrust,add,sub,mul,dot,cross,nrm,len,lerp,sm,cl,hash,PI,PI2,HP}=X;
 const wh=W1('head'),hp=(x,y,z)=>[x,y,z,wh];
 /* what the game may ask for: a beard (0 none, 1 stubble, 2 short, 3 full, 4 long), the hair's cut, an elf's ears, and the cast of eyes, brows, nose and mouth */
 /* the races (11 Dec 2026): an elf's or a dwarf's long hair falls behind the ears; a hobbit's hair is curls, long or short; a dwarf's long beard is braided */
 const RC=o.race||null,HOB=RC==='hobbit',BS=fem?0:o.bs===undefined?(o.beard?3:2):o.bs|0,LB=BS===4&&RC==='dwarf',BSb=LB?3:BS,
  HS=fem&&o.hs==='hood'?(o.hsU==='bald'?'bald':'hood'):o.hs==='bald'?'bald':!fem&&(o.hs==='crop'||o.hs==='mohawk')?o.hs:RC&&o.hs==='long'?'long':HOB&&!fem?'curls':'std',ELF=o.ears==='elf',HOBE=o.ears==='hob';
 /* the skull: rows from chin to crown, each of fourteen points: 0 the middle of the face, 1-6 round the right side, 7 the middle of the back, 8-13 the left */
 const zc=q(.014,.004),TX=q([0,.034,.061,.0745,.077,.067,.036,0],[0,.035,.062,.0745,.0765,.066,.035,0]),TZ=q([.099,.0905,.071,.04,-.012,-.064,-.092,-.098],[.092,.084,.0655,.036,-.012,-.06,-.085,-.091]);
 /* rows: [y, width, the face's own shift forward, how far back the row reaches (the jaw's underside cuts the lower rows short), how much the crown draws in] */
 const ROW=q([[1.534,.4,-.006,.058,1],[1.548,.64,-.003,.028,1],[1.572,.86,-.001,-.01,1],[1.598,.97,0,-.058,1],[1.634,1,0,-9,1],[1.657,1.02,.004,-9,1],[1.706,.99,-.009,-9,1],[1.733,.8,-.014,-9,.8],[1.747,.42,-.02,-9,.45]],
  [[1.458,.27,-.012,.05,1],[1.47,.5,-.008,.024,1],[1.499,.83,-.004,-.012,1],[1.524,.955,-.002,-.056,1],[1.566,1,-.003,-9,1],[1.598,1.02,.004,-9,1],[1.652,.985,-.003,-9,1],[1.69,.82,-.012,-9,.8],[1.707,.44,-.02,-9,.45]]);
 /* each race's face: an elf's jaw narrow and its chin long, a dwarf's jaw broad, a hobbit's cheeks full and its chin small */
 if(RC==='elf'){ROW[0][1]*=.88;ROW[1][1]*=.92;ROW[2][1]*=.96;ROW[0][0]-=.005;ROW[1][0]-=.003}
 else if(RC==='dwarf'){ROW[0][1]*=1.1;ROW[1][1]*=1.08;ROW[2][1]*=1.05;ROW[3][1]*=1.02}
 else if(HOB){ROW[0][1]*=.9;ROW[1][1]*=1.02;ROW[2][1]*=1.07;ROW[3][1]*=1.06;ROW[4][1]*=1.02}
 const RL=q({3:[0,.002,.004,0],4:[0,-.004,-.002,0],5:[.003,.006,.004,0]},{3:[0,.001,.004,.001],4:[0,-.003,-.001,0],5:[.001,.003,.002,0]});
 const HR=ROW.map(([y,sx,dz,zb,kt],ri)=>{const r=[];for(let j=0;j<14;j++){const k=j<=7?j:14-j,sg=j<=7?1:-1;let x=TX[k]*sx*sg,z=TZ[k]*kt+(k<=3?dz+((RL[ri]||[])[k]||0):0);if(z<zb){const t=cl((zb-z)/.08,0,1);z=zb;x*=1-.45*t}r.push(hp(x,y,z+zc))}return r});
 const stubC=BS===1?mixc(K.skin,dk(K.hair,.55),.2):null;if(stubC)stubC.mt=11;
 loft(HR,K.skin,{cap0:1,cap1:1,diag:(i,j)=>j<7,capc0:stubC,col:(i,j)=>stubC&&i<=2&&(j<=3||j>=10)?stubC:null});
 /* the face's own surface: how far forward it lies at (x,y) */
 const fz=(x,y)=>{let i=0;while(i<HR.length-2&&HR[i+1][0][1]<y)i++;const A=HR[i],B=HR[i+1],t=cl((y-A[0][1])/(B[0][1]-A[0][1]),0,1),ax=Math.abs(x),zr=r=>{for(let k=0;k<3;k++){const p=r[k],n=r[k+1];if(ax<=n[0]||k===2)return lerp(p[2],n[2],cl((ax-p[0])/((n[0]-p[0])||1),0,1.4))}};return lerp(zr(A),zr(B),t)};
 const fp=(x,y,off)=>hp(x,y,fz(x,y)+(off||0));
 const F=q({ey:1.634,ex:.0378,ew:.0208,eh:.0113,kt:.88,kb:1,tilt:0,ir:.0108,pu:.0054,gz:.1,by:1.6565,ny0:1.632,ny1:1.599,nw:.0178,nz:.0235,my:1.57},{ey:1.5655,ex:.0394,ew:.0232,eh:.0143,kt:1,kb:.94,tilt:.16,ir:.0152,pu:.0084,gz:.2,by:1.5945,ny0:1.546,ny1:1.527,nw:.0128,nz:.009,my:1.499});
 {const et=o.eyeT,nt=o.noseT;if(et==='almond'){F.tilt+=.13;F.eh*=.9}else if(et==='narrow'){F.eh*=.78;F.kt*=.92}else if(et==='hooded')F.kt*=.7;else if(et==='wide')F.ex*=1.075;
  if(nt==='small'){F.nw*=.84;F.nz*=.78;F.ny1+=.004}else if(nt==='broad'){F.nw*=1.3;F.nz*=1.05}else if(nt==='hooked'){F.nz*=1.32;F.ny1-=.003}else if(nt==='long'){F.ny1-=.008;F.nz*=1.08}else if(nt==='button'){F.nz*=.72;F.ny1+=.006;F.nw*=.92}
  if(RC==='elf'){F.eh*=1.04;F.ew*=1.03}else if(RC==='dwarf'){F.nw*=1.16;F.nz*=1.28;F.ny1-=.005;F.eh*=.9;F.by-=.002}else if(HOB){F.ew*=1.07;F.eh*=1.1;F.ir*=1.08;F.pu*=1.05}}
 const hairC=K.hair,hairD=dk(K.hair,.95),hairL=dk(K.hair,1.07),browC=o.brow==='none'?mixc(dk(K.hair,.9),K.skin,.6):dk(K.hair,fem?.9:.92),white=col(fem?'#ece2da':'#f1e4d6',15,0),iris=col(o.eye||(fem?'#514037':'#4d3524'),15,0),irisL=mixc(iris,col('#b89270',15,0),.3),pupil=col('#17110d',15,0),lash=col('#2a1a13',14,0),lip=fem?col('#b58a76',11,.012):mixc(K.skin,col('#c08872',11),.55);if(!fem)lip.j=.015;
 const skL=dk(K.skin,1.03),skS=dk(K.skin,.93);
 /* ---------- eyes: an almond of white laid on the face, a large iris, a pupil, a light in it; an upper lid over the top ---------- */
 for(const s of[-1,1]){const cx=s*F.ex,cy=F.ey,w=F.ew,h=F.eh,E=(u,v,off)=>fp(cx+s*u*w,cy+(v+u*F.tilt)*h,off),ref=[cx,cy,-1];
  const NO=12,OUT=[];for(let k=0;k<NO;k++){const a=k/NO*PI2,c=Math.cos(a),sn=Math.sin(a);OUT.push([Math.sign(c)*Math.pow(Math.abs(c),.9),sn*(sn>0?F.kt:F.kb)])}
  /* the lids: skin a shade darker above the eye, up toward the brow; a thin rim below */
  for(let k=0;k<NO/2;k++){const a=OUT[k],b=OUT[k+1],d=fem?.36:.5;quad(E(a[0],a[1],.0008),E(b[0],b[1],.0008),E(b[0]*1.07,b[1]+d,.0004),E(a[0]*1.07,a[1]+d,.0004),dk(K.skin,fem?.84:.87),ref)}
  for(let k=NO/2;k<NO;k++){const a=OUT[k],b=OUT[(k+1)%NO];quad(E(a[0],a[1],.0008),E(b[0],b[1],.0008),E(b[0]*1.05,b[1]-.2,.0004),E(a[0]*1.05,a[1]-.2,.0004),dk(K.skin,.92),ref)}
  const c0=E(0,0,.0017);for(let k=0;k<NO;k++){const a=OUT[k],b=OUT[(k+1)%NO];tri(c0,E(a[0],a[1],.0017),E(b[0],b[1],.0017),white,ref)}
  /* the iris: large, as tall as the eye, set a little toward the nose and cut by the lids; a dark pupil; a light on the side the light comes from */
  const iu=-F.gz,iv=fem?-.02:0,pt=(u,v,off)=>{u=cl(u,-.96,.96);const m=Math.sqrt(Math.max(0,1-Math.pow(Math.abs(u),2.22)))*.97;return E(u,cl(v,-F.kb*m,F.kt*m),off)},
   disc=(r,off,c,n,du,dv,c2)=>{const u0=iu+(du||0),v0=iv+(dv||0),cc=pt(u0,v0,off);for(let k=0;k<n;k++){const a=k/n*PI2,b=(k+1)/n*PI2;tri(cc,pt(u0+Math.cos(a)*r/w,v0+Math.sin(a)*r/h,off),pt(u0+Math.cos(b)*r/w,v0+Math.sin(b)*r/h,off),c2&&k>=n/2?c2:c,ref)}};
  disc(F.ir,.0025,iris,12,0,0,irisL);disc(F.pu,.0032,pupil,8);disc(F.ir*(fem?.27:.26),.0039,white,6,-s*.36*F.ir/w,.4*F.ir/h);
  /* the upper lid's edge: a dark line along the top of the eye; on a woman thick and black, ending in a flick past the outer corner */
  {const lc=fem?lash:col('#4b3122',14,0),TP=OUT.slice(0,NO/2+1),lt=k=>fem?[.26,.27,.26,.22,.18,.13,.1][k]:[.1,.15,.17,.17,.15,.12,.08][k];
   for(let k=0;k<NO/2;k++){const a=TP[k],b=TP[k+1],la=lt(k),lb=lt(k+1);quad(E(a[0],a[1]-la*.3,.0041),E(b[0],b[1]-lb*.3,.0041),E(b[0]*1.02,b[1]+lb,.0047),E(a[0]*1.02,a[1]+la,.0047),lc,ref)}
   if(fem)tri(E(1,-.12,.0041),E(1.02,.26,.0047),E(1.34,.46,.003),lc,ref)}
  /* brows: a bar that rises from beside the nose to its peak and falls away; thick and low on a man, thin and arched on a woman */
  const BR=fem?[[.021,-.001,.005],[.036,.002,.0052],[.05,.0035,.0044],[.06,-.0005,.003],[.066,-.006,.0016]]:[[.018,-.0025,.0052],[.034,.0015,.0056],[.05,.0035,.005],[.062,-.002,.0036],[.069,-.0085,.002]],bo=fem?.004:.0055;{const bt=o.brow,n_=BR.length-1,kt_=bt==='heavy'?1.42:bt==='thin'?.6:bt==='none'?.6:1;BR.forEach((p_,k)=>{p_[2]*=kt_;if(bt==='straight')p_[1]*=.3;else if(bt==='arched')p_[1]=p_[1]*1.5+.0018*Math.sin(k/n_*PI);else if(bt==='angled')p_[1]+=(k/n_-.45)*.0085})}
  for(let k=0;k<BR.length-1;k++){const a=BR[k],b=BR[k+1],P_=(p,v,off)=>fp(s*p[0],F.by+p[1]+v*p[2],off);
   quad(P_(a,-1,bo),P_(b,-1,bo),P_(b,1,bo),P_(a,1,bo),browC,ref);quad(P_(a,1,bo),P_(b,1,bo),P_(b,1.5,0),P_(a,1.5,0),dk(browC,1.05),[cx,F.by-.05,-1]);quad(P_(a,-1,bo),P_(b,-1,bo),P_(b,-1.35,0),P_(a,-1.35,0),dk(browC,.9),[cx,F.by+.05,-1])}
  {const a=BR[0],b=BR[BR.length-1],P_=(p,v,off)=>fp(s*p[0],F.by+p[1]+v*p[2],off);quad(P_(a,-1,bo),P_(a,1,bo),fp(s*(a[0]-.005),F.by+a[1]+a[2]*.9,0),fp(s*(a[0]-.005),F.by+a[1]-a[2]*.9,0),browC,[cx,F.by,-1]);quad(P_(b,-1,bo),P_(b,1,bo),fp(s*(b[0]+.004),F.by+b[1]+b[2],0),fp(s*(b[0]+.004),F.by+b[1]-b[2],0),browC,[cx,F.by,-1])}
  /* ears: large, standing out from the head: a rim of five points about a hollow */
  {const EA=q({y0:1.594,y1:1.656,z0:.02,z1:-.021,x0:.0755,x1:.099},{y0:1.52,y1:1.59,z0:.008,z1:-.036,x0:.075,x1:.097}),h_=EA.y1-EA.y0,ym=(EA.y0+EA.y1)/2,P_=(u,v,xo)=>hp(s*(EA.x0+(EA.x1-EA.x0)*xo),EA.y0+h_*v,EA.z0+(EA.z1-EA.z0)*u);
   const RM=HOBE?[P_(0,.2,0),P_(.02,.84,.12),P_(.3,1.04,.6),P_(.8,1.2,1.03),P_(1.02,.7,1),P_(.92,.28,.8),P_(.5,-.02,.42)]:ELF?[P_(0,.2,0),P_(.02,.84,.12),P_(.36,1.12,.62),P_(1.12,1.56,1.12),P_(1.04,.72,1),P_(.92,.28,.8),P_(.5,-.02,.42)]:[P_(0,.2,0),P_(.02,.82,.12),P_(.28,1.02,.6),P_(.68,.98,.95),P_(1,.66,1),P_(.92,.28,.8),P_(.5,-.02,.42)],I=P_(.42,.55,.25),bk=P_(1.12,.5,-.1),rf=[s*EA.x0*.6,ym,(EA.z0+EA.z1)/2],e2=dk(K.skin,.83),e3=dk(K.skin,.95);
   const RI=RM.map(p_=>hp(lerp(p_[0],I[0],.48)-s*.003,lerp(p_[1],I[1],.48),lerp(p_[2],I[2],.48))),I2=hp(I[0]-s*.006,I[1],I[2]);
   for(let k=0;k<7;k++){const k2=(k+1)%7;quad(RM[k],RM[k2],RI[k2],RI[k],k%2?K.skin:skL,rf);tri(RI[k],RI[k2],I2,dk(K.skin,k<4?.7:.78),rf)}for(let k=1;k<6;k++)tri(RM[k],bk,RM[k+1],e3,[s*EA.x0,ym,EA.z0+.05])}
 }
 /* ---------- nose: a wedge: a flat ridge that broadens to a blunt tip, wings, a flat underside ---------- */
 {const y0=F.ny0,y1=F.ny1,nw=F.nw,zt=fz(0,y1)+F.nz,ref=[0,(y0+y1)/2,zc],T1=s=>fp(s*q(.008,.0045),y0,.0006),T2=s=>hp(s*q(.0125,.0072),y1+.007,zt),T3=s=>hp(s*q(.0118,.0068),y1-.0035,zt-.003),Wg=s=>fp(s*nw,y1-.001,q(.007,.005)),Sr=s=>fp(s*(nw+q(.009,.014)),y1+(y0-y1)*.5,.0003),Bs=s=>fp(s*nw*.5,y1-.0085,.001);
  const Tp=hp(0,y1+.0015,zt+q(.0045,.003)),tc=fem?dk(K.skin,.95):K.skin;quad(T1(-1),T1(1),T2(1),T2(-1),fem?dk(K.skin,.97):K.skin,ref);tri(T2(-1),T2(1),Tp,tc,ref);tri(T3(1),T3(-1),Tp,dk(tc,.95),ref);for(const s of[-1,1])tri(T2(s),T3(s),Tp,dk(tc,.98),ref);
  for(const s of[-1,1]){quad(T1(s),Sr(s),Wg(s),T2(s),K.skin,ref);tri(T2(s),Wg(s),T3(s),dk(K.skin,.97),ref);tri(T3(s),Wg(s),Bs(s),dk(K.skin,.84),[0,y1+.03,zc]);tri(T1(s),fp(s*.016,y0+.006,0),Sr(s),K.skin,ref)}
  quad(T3(-1),T3(1),Bs(1),Bs(-1),dk(K.skin,.84),[0,y1+.03,zc])}
 /* paint and scars: thin patches laid on the skin (a point's third number lifts it over a brow or an eye) */
 {const PCc={band:'#8e2a22',woad:'#2f5a9a',dark:'#151313',ash:'#d6d2c8'}[o.paint],strip=(pts,hw,c,off)=>{for(let k=0;k<pts.length-1;k++){const a=pts[k],b=pts[k+1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*hw,ny=dx/l*hw,oa=a[2]===undefined?off:a[2],ob=b[2]===undefined?off:b[2];
    quad(fp(a[0]-nx,a[1]-ny,oa),fp(b[0]-nx,b[1]-ny,ob),fp(b[0]+nx,b[1]+ny,ob),fp(a[0]+nx,a[1]+ny,oa),c,[0,a[1],-1])}},ey=F.ey,ex=F.ex,
   /* a patch that follows the face closely: a grid of small faces (rnd: its corners cut off) */
   patch=(x0,x1,y0,y1,nx,ny,c,off,rnd)=>{for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){if(rnd&&(i===0||i===nx-1)&&(j===0||j===ny-1))continue;const xa=lerp(x0,x1,i/nx),xb=lerp(x0,x1,(i+1)/nx),ya=lerp(y0,y1,j/ny),yb=lerp(y0,y1,(j+1)/ny);quad(fp(xa,ya,off),fp(xb,ya,off),fp(xb,yb,off),fp(xa,yb,off),c,[0,ya,-1])}};
  if(PCc){const c=col(PCc,11,0),k=fem?1.12:1;
   if(o.paint==='band')patch(-.073,.073,ey-.014*k,ey+.014*k,22,4,c,.0012);
   else if(o.paint==='woad')for(const s of[-1,1])strip([[s*ex*1.02,ey+.036],[s*ex*1.02,ey+.014,.0052],[s*ex*1.02,ey-.014,.0052],[s*ex*1.04,ey-.03],[s*ex*1.08,ey-.05]],.0044,c,.0012);
   else if(o.paint==='dark')for(const s of[-1,1])patch(s*ex-.027,s*ex+.027,ey-.016*k,ey+.016*k,9,5,c,.0012,1);
   else if(o.paint==='ash')for(const s of[-1,1])for(const t of[-.024,-.035,-.046])strip([[s*.03,ey+t],[s*.046,ey+t],[s*.061,ey+t-.001]],.0027,c,.0008)}
  if(o.scar){const c=col('#c98a7c',11,0);
   if(o.scar==='brow')strip([[-ex-.005,F.by+.016,.0012],[-ex-.002,F.by+.004,.0066],[-ex,F.by-.006,.0066],[-ex+.003,F.by-.016,.0012]],.0022,c,.001);
   else if(o.scar==='cheek')strip([[-.06,ey-.03],[-.042,ey-.034],[-.024,ey-.041]],.0023,c,.001);
   else if(o.scar==='eye')strip([[ex+.003,F.by+.018,.0012],[ex+.002,F.by,.0066],[ex+.001,ey+.012,.0058],[ex,ey-.012,.0058],[ex-.002,ey-.028,.0012],[ex-.006,ey-.046,.0012]],.0023,c,.001)}
  if(HOB){/* a hobbit's cheeks a little ruddy */const c=mixc(K.skin,col('#d07a62',11),.16);c.j=.004;for(const s of[-1,1])patch(s*ex*1.05-.019,s*ex*1.05+.019,ey-.044,ey-.024,4,3,c,.0009,1)}}
 /* a strip of chunks: rows of points [x,y,z] from one side to the other, zipped row to row */
 const zip=(A,B,c,ref,s)=>{let i=0,j=0;const P_=p=>hp(s*p[0],p[1],p[2]);while(i<A.length-1||j<B.length-1){const ta=(i+1)/(A.length-1||1),tb=(j+1)/(B.length-1||1);if(j>=B.length-1||(i<A.length-1&&ta<=tb)){tri(P_(A[i]),P_(A[i+1]),P_(B[j]),typeof c==='function'?c(i,j):c,ref);i++}else{tri(P_(A[i]),P_(B[j+1]),P_(B[j]),typeof c==='function'?c(i,j):c,ref);j++}}};
 /* hair over the top: arches from the brow to the nape, each [z, [[x,y]...]] or points given whole; ridged like strands */
 const arches=(AR,c,ref,O)=>{O=O||{};const n=AR[0].length,rg=O.ridge||[.006,.004];
  for(let i=0;i<AR.length;i++){const k0=i===0?.35:i===AR.length-1?.3:1;for(let j=1;j<n-1;j++){const p=AR[i][j],dx=p[0],dy=p[1]-(O.yc||ref[1]),l=Math.hypot(dx,dy)||1,a=(j%2?rg[0]:-rg[1])*k0;p[0]+=dx/l*a;p[1]+=dy/l*a}}
  loft(AR,c,{open:1,ref,diag:(i,j)=>O.diag?O.diag(i,j):(i+j)%2===0,col:(i,j)=>{if(O.tone)return dk(hairC,O.tone(i,j));const k=O.band?O.band(i,j):j%3;return k===0?dk(hairC,.94):k===1?null:dk(hairC,1.04)}});
  /* the long hair's own under edge: it stands a little clear of what is below it */
  for(let i=(O.e0||1);i<AR.length-1;i++)for(const j of[0,n-1]){const a=AR[i][j],b=AR[i+1][j],k=O.ek||.86,ai=hp(a[0]*k,a[1]+.006,a[2]),bi=hp(b[0]*k,b[1]+.006,b[2]);quad(a,b,bi,ai,dk(hairC,.82),[0,ref[1]+.1,ref[2]])}};
 /* ---------- the races' hair (11 Dec 2026) ----------
    C0 the head's middle; skT finds how far a line from it runs to the skull's surface. ENV: how far out from the neck's upright line anything already
    built (the body, its clothes, its armour) reaches at a height and an angle (0 before, 180 behind), so long hair and a long beard lie over it. */
 const C0=[0,F.ey,zc],zN=X.zN===undefined?zc-.036:X.zN,l3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)],SKT=[];
 for(let i=0;i<HR.length-1;i++)for(let j=0;j<14;j++){const a=HR[i][j],b=HR[i][(j+1)%14],c=HR[i+1][(j+1)%14],d=HR[i+1][j];if(j<7)SKT.push([a,b,d],[b,c,d]);else SKT.push([a,b,c],[a,c,d])}/* split as the skull's own faces are */
 {const tp=cen(HR[HR.length-1]);for(let j=0;j<14;j++)SKT.push([HR[HR.length-1][j],HR[HR.length-1][(j+1)%14],tp])}
 /* the skull's own grid pushed out along its normals: hair laid on it can never be cut by the skull's corners */
 const CR=cen(HR[HR.length-1]),skN=(r,j)=>{const J=(j+14)%14,p=HR[r][J],t1=sub(HR[r][(J+1)%14],HR[r][(J+13)%14]),t2=r===HR.length-1?sub(CR,HR[r-1][J]):r===0?sub(HR[1][J],HR[0][J]):sub(HR[r+1][J],HR[r-1][J]);let n=nrm(cross(t1,t2));if(dot(n,sub(p,C0))<0)n=mul(n,-1);return n},
  skO=(r,j,off)=>{const J=(j+14)%14,p=HR[r][J],n=skN(r,J);return[p[0]+n[0]*off,p[1]+n[1]*off,p[2]+n[2]*off,wh]},
  /* SHELL: a thin layer of hair on that grid, from a row that may differ column by column (rs(k), k 0 before .. 7 behind) to the crown */
  SHELL=(rs,off,cf)=>{const CRo=add(CR,mul(nrm(sub(CR,C0)),off));CRo.push(wh);for(let j=0;j<14;j++){const j2=(j+1)%14,ra=rs(j<=7?j:14-j),rb=rs(j2<=7?j2:14-j2);
   for(let r=Math.min(ra,rb);r<HR.length-1;r++){const a0=skO(Math.max(r,ra),j,off),b0=skO(Math.max(r,rb),j2,off),a1=skO(Math.max(r+1,ra),j,off),b1=skO(Math.max(r+1,rb),j2,off);quad(a0,b0,b1,a1,(r+j)%2?cf:dk(cf,.94),C0,(r+j)&1)}
   tri(skO(HR.length-1,j,off),skO(HR.length-1,j2,off),CRo,j%2?cf:dk(cf,.94),C0)}};
 const skT=d=>{let best=0;for(const T of SKT){const a=T[0],e1=sub(T[1],a),e2=sub(T[2],a),pv=cross(d,e2),det=dot(e1,pv);if(Math.abs(det)<1e-12)continue;const iv=1/det,tv=sub(C0,a),u=dot(tv,pv)*iv;if(u<-1e-6||u>1+1e-6)continue;
   const qv=cross(tv,e1),v=dot(d,qv)*iv;if(v<-1e-6||u+v>1+1e-6)continue;const t=dot(e2,qv)*iv;if(t>best)best=t}return best||.085},
  dirOf=(phi,e,s)=>{const p=phi*PI/180,el=e*PI/180;return[s*Math.sin(p)*Math.cos(el),Math.sin(el),Math.cos(p)*Math.cos(el)]},
  onSk=(d,off,w)=>{const t=skT(d)+off;return[C0[0]+d[0]*t,C0[1]+d[1]*t,C0[2]+d[2]*t,w||wh]},
  slerp=(a,b,t)=>{const c_=cl(dot(a,b),-1,1),om=Math.acos(c_);if(om<1e-4)return nrm(l3(a,b,t));const so=Math.sin(om);return add(mul(a,Math.sin((1-t)*om)/so),mul(b,Math.sin(t*om)/so))};
 let ENV_=null;const ENV=(y,phi,da)=>{if(!ENV_){const PB=X.PB;if(!PB||!PB.length)ENV_=()=>0;else{const Y0=.9,NY=95,NA=37,A=new Float32Array(NY*NA),
   put=(x,y_,z)=>{const yb=Math.round((y_-Y0)/.01);if(yb<0||yb>=NY)return;const r=Math.hypot(x,z-zN),k=yb*NA+Math.round(Math.atan2(Math.abs(x),z-zN)*36/PI);if(r>A[k])A[k]=r};
   for(let i=0;i<PB.length;i+=9){const ax=PB[i],ay=PB[i+1],az=PB[i+2],bx=PB[i+3],by=PB[i+4],bz=PB[i+5],cx=PB[i+6],cy=PB[i+7],cz=PB[i+8],L_=Math.max(Math.hypot(ax-bx,ay-by,az-bz),Math.hypot(bx-cx,by-cy,bz-cz),Math.hypot(ax-cx,ay-cy,az-cz)),n=Math.min(16,Math.max(1,Math.ceil(L_/.011)));
    for(let u=0;u<=n;u++)for(let v=0;v<=n-u;v++){const w=n-u-v;put((ax*u+bx*v+cx*w)/n,(ay*u+by*v+cy*w)/n,(az*u+bz*v+cz*w)/n)}}
   ENV_=(y_,ph,dA,y2)=>{const ya=Math.min(y_,y2===undefined?y_:y2),yz=Math.max(y_,y2===undefined?y_:y2),ab=Math.round(ph/5);let m=0;for(let p=Math.round((ya-Y0)/.01)-1;p<=Math.round((yz-Y0)/.01)+1;p++){if(p<0||p>=NY)continue;for(let q_=ab-dA;q_<=ab+dA;q_++){if(q_<0||q_>=NA)continue;const v=A[p*NA+q_];if(v>m)m=v}}return m}}}
  return ENV_(y,phi,da===undefined?2:da)},ENVr=(y0,y1,phi,da)=>{ENV(y0,phi,da);return ENV_(y0,phi,da===undefined?2:da,y1)};
 /* a curl: a low knob of facets standing on a surface at c along n */
 const lump=(c,n,h,rr,cf,w,sd)=>{const t1=nrm(cross(n,Math.abs(n[1])<.9?[0,1,0]:[1,0,0])),t2=cross(n,t1),a0=hash(sd*1.3,2.1,.7)*PI2,R1=[],R2=[],m=5,P_=(v)=>[v[0],v[1],v[2],w];
  for(let k=0;k<m;k++){const a=a0+k/m*PI2,b=a0+(k+.5)/m*PI2;R1.push(P_(add(add(c,mul(n,h*.6)),add(mul(t1,Math.cos(b)*rr*.74),mul(t2,Math.sin(b)*rr*.74)))));R2.push(P_(add(add(c,mul(n,-h*.2)),add(mul(t1,Math.cos(a)*rr),mul(t2,Math.sin(a)*rr)))))}
  const top=P_(add(c,mul(n,h)));for(let k=0;k<m;k++){const k2=(k+1)%m;tri(top,R1[k],R1[k2],dk(cf,1.1),c);tri(R2[k],R2[k2],R1[k],dk(cf,.97),c);tri(R1[k],R2[k2],R1[k2],dk(cf,.9),c)}};
 /* LONG HAIR: columns of hair from a parting over the top of the head, round the skull to behind the ears, and falling from there, lying on what is
    under it (ENV); each second column stands proud, a strand; the ends cut in points; a shell beneath where it hangs. O: N columns a side, M rows hanging,
    aF/aK the parting's ends (degrees up from the front), px its gap, ph0 the foremost column's angle (behind the ear), eQ/eW where the columns turn and
    fall, T thickness, yT(angle) where the ends come to, zz the points, gap over the body, fl its flare, wc the chest's share at the ends, th the shell,
    curl: a hobbit's (the top is curls, the hanging part waves and ends in curls) */
 const LONGH=O=>{const N=O.N,M=O.M,cols=[],tops=[],NT=6;if(!O.curl)SHELL(k=>k<=3?6:k===4?5:2,.0036,dk(hairC,.86));
  /* a column; cutMax: where the middle one passes under something, all do (the curtain stays whole) */
  const mkCol=(cc,cutMax)=>{const s=cc<N?-1:1,c=cc<=N?cc:2*N-cc,u=c/N,odd=cc%2,rg=odd?O.rg[0]:-O.rg[1],aS=lerp(O.aF,O.aK,u)*PI/180,dS=nrm([s*O.px*(1-u),Math.sin(aS),Math.cos(aS)]),
    phi=lerp(O.ph0,180,u),dQ=dirOf(phi,lerp(O.eQ[0],O.eQ[1],u),s),dW=dirOf(phi,O.eW,s),pts=[],dl=[];
   for(let k=0;k<=3;k++){const d=slerp(dS,dQ,k/3);dl.push(d);pts.push(onSk(d,k===0?O.Tp:O.T+rg*k/3+(O.vol||0)*Math.sin(k/3*PI)))}
   {const d=slerp(dQ,dW,.5);dl.push(d);pts.push(onSk(d,O.T+rg))}dl.push(dW);pts.push(onSk(dW,O.T+rg));
   const W_=pts[NT-1],phW=Math.atan2(Math.abs(W_[0]),W_[2]-zN),phD=phW*180/PI,yt=O.yT(phD)-(odd?O.zz:0)+jig(cc*7+300,.005);let r=Math.hypot(W_[0],W_[2]-zN)+(O.rg0||0);
   const YS=[W_[1]];for(let k=1;k<=M;k++)YS.push(lerp(W_[1],yt,k/M));
   /* it lies on what is under it; but where something stands out sharply (a pauldron, a high mantle) it pushes the hair out no further and the hair
      falls on, under it */
   const rW=r,cap=phD>150?.2:phD>112?.12:.045,mp=phD>150?1:phD>112?O.mp*1.7:O.mp;let cut=0;
   for(let k=1;k<=M;k++){const f=k/M,y=YS[k],e=ENVr(k<M?YS[k+1]:y-.008,YS[k-1],phD)+O.gap,wv=O.curl?.0055*Math.sin(k*1.9+cc*1.37):0;
    if(!cut&&(k>=cutMax||(k>1&&(e-r>mp||e>rW+cap))))cut=k;
    r=cut?r+O.fl/M:Math.max(r+O.fl/M,e);const rr=r+wv+(odd?O.rg[0]:-O.rg[1])*.6;
    pts.push([s*Math.sin(phW)*rr,y,zN+Math.cos(phW)*rr,W2('head','chest',k===1?.45:k===2?.12:0)])}
   return{pts,dl,cut}};
  const cutC=mkCol(N,99).cut||99;for(let cc=0;cc<=2*N;cc++){const C_=mkCol(cc,cutC);cols.push(C_.pts);tops.push(C_.dl)}
  const n=cols[0].length,NC=cols.length,tone=(i,j)=>dk(hairC,(i%2?1.06:.92)*(j>=n-2?.93:1)*(j===0?.74:1));
  for(let i=0;i<NC-1;i++)for(let j=O.curl?3:0;j<n-1;j++){const a=cols[i][j],b=cols[i+1][j],c=cols[i+1][j+1],d=cols[i][j+1];quad(a,b,c,d,tone(i,j),j<NT-1?C0:[0,(a[1]+c[1])/2,zN],(i+j)&1)}
  /* the hairline's edge, from the parting to behind the ear: the hair's thickness, dark */
  if(!O.curl)for(const i of[0,NC-1]){const i2=i?i-1:1;for(let j=0;j<NT-1;j++){const a=cols[i][j],b=cols[i][j+1],a0=onSk(tops[i][j],.0004),b0=onSk(tops[i][j+1],.0004);quad(a,b,b0,a0,dk(hairC,.72),cols[i2][j])}}
  /* beneath where it hangs: a shell a little inside, its ends and its front edges closed */
  setTrust(0);const IN=cols.map(cl_=>cl_.map((p,j)=>{if(j<NT-1)return null;const dx=p[0],dz=p[2]-zN,r=Math.hypot(dx,dz)||1,k=Math.max(.3,(r-O.th)/r);return[dx*k,p[1]+(j===n-1?.004:0),zN+dz*k,p[3]]}));
  for(let i=0;i<NC-1;i++)for(let j=NT-1;j<n-1;j++){const a=IN[i][j],b=IN[i+1][j],c=IN[i+1][j+1],d=IN[i][j+1];quad(a,b,c,d,dk(hairC,.6),[a[0]*3,(a[1]+c[1])/2,zN+(a[2]-zN)*3])}
  for(let i=0;i<NC-1;i++){const a=cols[i][n-1],b=cols[i+1][n-1];quad(a,b,IN[i+1][n-1],IN[i][n-1],dk(hairC,.7),[0,a[1]+.2,zN])}
  for(const i of[0,NC-1])for(let j=NT-1;j<n-1;j++){const a=cols[i][j],b=cols[i][j+1];quad(a,b,IN[i][j+1],IN[i][j],dk(hairC,.68),[a[0]*(i?.6:.6),a[1],a[2]-.2])}
  setTrust(1);
  if(O.curl){/* a hobbit's: curls over the top, and the ends of the hanging hair curled */
   CURLS({nape:1});for(let i=0;i<NC;i+=1){const p=cols[i][n-1],dn=nrm([p[0],0,p[2]-zN]),c=[p[0],p[1]+.008,p[2]];lump(c,nrm(add(dn,[0,-.6,0])),.018,.019,dk(hairC,i%2?1.04:.94),p[3],i*3+11)}
   for(let i=1;i<NC-1;i+=2){const j=NT-1+Math.round((n-NT)*.5),p=cols[i][j],dn=nrm([p[0],0,p[2]-zN]);lump([p[0],p[1],p[2]],dn,.012,.018,dk(hairC,1.02),p[3],i*5+3)}}};
 /* A WOMAN'S HAIR UNDER A HOOD: a parting and two sweeps of hair across the top of the brow to the temples (their lower edge rolled under);
    nothing hangs out of the hood below (locks falling from it over the cowl looked silly, 11 Dec 2026); a halfling's is curls */
 const HOODH=()=>{const U=o.hsU||'std';
  if(HOB){CURLS({hood:1});return}
  SHELL(k=>k<=3?6:k===4?5:3,.005,dk(hairC,.86));
  if(U!=='crop'&&U!=='mohawk'){const px=-.012,NU=7,ref=C0;
   /* each sweep in three bands from its rolled lower edge up under the hood's edge; strands by turns lighter and darker */
   for(const s of[-1,1]){const X0=s*.073,B=[[],[],[],[]],sk=[];
    for(let u=0;u<=NU;u++){const t=u/NU,x=lerp(px,X0,t),yl=lerp(1.646,1.603,Math.pow(t,1.1))-.007*Math.sin(t*PI),yu=lerp(1.692,1.652,t),bulge=Math.sin(t*PI);
     B[0].push(fp(x,yl,.004));B[1].push(fp(x,lerp(yl,yu,.28),.0125+.003*bulge));B[2].push(fp(x,lerp(yl,yu,.62),.0115+.002*bulge));B[3].push(fp(x,yu,.0075));sk.push(fp(x,yl+.0035,.0004))}
    for(let u=0;u<NU;u++){for(let b=0;b<3;b++)quad(B[b][u],B[b][u+1],B[b+1][u+1],B[b+1][u],dk(hairC,(b===0?1.06:b===1?.97:.88)*(u%2?1.05:.95)),ref,(u+b)&1);
     quad(B[0][u],B[0][u+1],sk[u+1],sk[u],dk(hairC,.6),[B[0][u][0],B[0][u][1]+.03,B[0][u][2]-.03])}
    quad(sk[NU],B[0][NU],B[1][NU],B[2][NU],dk(hairC,.72),[0,1.64,C0[2]]);tri(sk[NU],B[2][NU],B[3][NU],dk(hairC,.72),[0,1.64,C0[2]])}}};
 const MANL=x=>Object.assign({mp:.03,N:7,M:4,aF:37,aK:128,px:.022,ph0:116,eQ:[26,30],eW:-2,T:.0095,Tp:.0045,rg:[.0034,.002],vol:.003,zz:.022,gap:.012,fl:.006,wc:.8,th:.011,
   yT:p=>p<=100?1.5:p<=150?lerp(1.5,1.425,(p-100)/50):lerp(1.425,1.4,(p-150)/30)},x),
  WOML=x=>Object.assign({mp:.03,N:7,M:6,aF:40,aK:128,px:.02,ph0:118,eQ:[24,30],eW:-2,T:.009,Tp:.004,rg:[.0032,.002],vol:.003,zz:.03,gap:.012,fl:.01,wc:.85,th:.011,
   yT:p=>p<=110?1.42:p<=150?lerp(1.42,1.28,(p-110)/40):lerp(1.28,1.2,(p-150)/30)},x.curl?{M:4,zz:.014,yT:p=>p<=110?1.44:p<=150?lerp(1.44,1.37,(p-110)/40):lerp(1.37,1.34,(p-150)/30)}:{},x);
 /* the locks before the ears, falling over the shoulders onto the breast (a woman's long hair) */
 const LOCKS=(cu,LL)=>{const L=LL?LL:cu?[[.076,1.628,.05,.013],[.088,1.585,.046,.013],[.098,1.535,.041,.012],[.104,1.49,.04,.011],[.109,1.452,.05,.009],[.108,1.43,.058,.006]]
   :[[.074,1.632,.052,.0155],[.084,1.588,.049,.0165],[.093,1.538,.043,.0158],[.1,1.492,.04,.0148],[.108,1.447,.046,.0138],[.114,1.402,.058,.0126],[.112,1.358,.07,.011],[.104,1.318,.078,.008],[.096,1.29,.081,.004]];
  let end=L.length;for(let i=0;i<L.length;i++){const[x,y,z]=L[i];if(y<C0[1]-.1){const z_=z+zc,ph=Math.atan2(x,z_-zN),r=Math.hypot(x,z_-zN),e=ENVr(i<L.length-1?L[i+1][1]:y-.01,i?L[i-1][1]:y,ph*180/PI,1)+.012+L[i][3];if(e-r>.03){end=i;break}}}
  const L2=L.slice(0,Math.max(3,end));if(L2.length<L.length)L2[L2.length-1]=L2[L2.length-1].slice(0,3).concat([.002]);
  for(const s of[-1,1]){const RG=L2.map(([x,y,z,w],i)=>{z+=zc;if(y<C0[1]-.1){const ph=Math.atan2(x,z-zN),r=Math.hypot(x,z-zN),e=ENVr(i<L2.length-1?L2[i+1][1]:y-.01,i?L2[i-1][1]:y,ph*180/PI,1)+.012+w;if(e>r){x=Math.sin(ph)*e;z=zN+Math.cos(ph)*e}}
    const wt=y>C0[1]-.08?wh:W2('head','chest',cl(1-(C0[1]-.08-y)/.12,.15,1)),wa=cu?w*(1+.25*Math.sin(i*2.1)):w;return[[s*(x-wa),y,z+wa*.7,wt],[s*(x+wa),y,z+wa*.1,wt],[s*(x-wa*.1),y,z-wa*.8,wt]]});
   loft(RG,hairC,{cap0:1,cap1:1,col:(i,j)=>j===1?dk(hairC,.9):j===0?hairL:null})}};
 /* A HOBBIT'S CURLS: a dark cap on the skull from the hairline up, and knobs of curls over it in rows, the lowest standing out over the brow, the ears
    and the nape. nape: the long hair hangs from the back (its curls stop short of the nape) */
 const HAT=!!(o.kit&&o.kit.SL&&o.kit.SL.head&&o.kit.SL.head.t==='hat');
 const CURLS=O=>{const hf=O.hf||29,ht=23,he=17,hn=O.nape?8:-14,hl=phi=>phi<=40?hf:phi<=78?lerp(hf,ht,(phi-40)/38):phi<=112?lerp(ht,he,(phi-78)/34):phi<=132?lerp(he,hn,(phi-112)/20):hn,T=.006,cap=dk(hairC,.78);
  SHELL(k=>k<=3?6:k===4?5:O.nape?3:2,.0062,cap);
  let sd=1;const put=(phi,e,h,rr,dn)=>{if(HAT&&e>14)return;const s=phi<0?-1:1,ph=Math.abs(phi),d=dirOf(ph,e,s),c=onSk(d,.0078),k=1+jig(sd*13+400,.12);lump(c.slice(0,3),nrm(add(d,[0,-(dn||0),0])),h*k,rr*k,dk(hairC,1+jig(sd*7+90,.05)),wh,sd++)};
  if(O.hood){for(const ph of[-78,-58,-39,-20,0,20,39,58,78])put(ph,hl(Math.abs(ph))+2,.017,.022,.55);for(const s of[-1,1]){put(s*82,-2,.015,.019,.5);put(s*84,-16,.014,.018,.6);put(s*83,-29,.012,.016,.7)}return}/* under a hood: a curly fringe at the brow, curls before the ears */
  for(const ph of[-74,-50,-25,0,25,50,74])put(ph,hl(Math.abs(ph))+4,.016,.02,.5);
  for(const ph of[-95,95])put(ph,hl(95)+5,.015,.019,.3);
  if(O.nape)for(const s of[-1,1]){put(s*84,4,.014,.017,.5);put(s*86,-10,.013,.016,.6)}/* curls before the ears, where a long-haired hobbit's hair frames the face */
  if(!O.nape)for(const ph of[-116,-138,-160,180,160,138,116])put(ph,hl(Math.abs(ph))+6,.016,.02,.25);
  for(const ph of[-127,-150,-172,150,127])put(ph,O.nape?20:12,.015,.019,.1);
  for(let k=0;k<11;k++)put(-165+k*33,40,.015,.02,0);
  for(let k=0;k<6;k++)put(-150+k*60,63,.014,.019,0);
  put(0,84,.013,.018,0)};
 /* A DWARF'S LONG BEARD: from under the full beard it falls over the breast, broad, then narrows and parts into two braids bound with metal, each
    ending in a tuft; its back lies on whatever is worn (ENV) and it goes with the breast more than the head the lower it hangs */
 const LBEARD=()=>{const gap=.006,mt=col('#c4a35e',13.2,.02),
   bz=(x,y,y2)=>{let z=zN+.1;for(let it=0;it<3;it++){const ph=Math.atan2(Math.abs(x),Math.max(z-zN,.01))*180/PI,r=ENVr(y,y2===undefined?y:y2,ph,1);z=zN+Math.sqrt(Math.max(r*r-x*x,0))}return z+gap},
   /* rings: [y, half breadth, least thickness, where its middle comes forward to, the head's share]; only the top, narrow where it meets the chin,
      goes with the head: the rest lies on the breast, so a nod tucks the chin into the beard instead of swinging the beard into the breast */
   RB=[[1.524,.036,.03,.074,1],[1.478,.067,.05,.124,.3],[1.43,.072,.048,.13,.1],[1.375,.066,.044,.128,0],[1.32,.057,.04,.122,0],[1.278,.045,.034,.115,0],[1.25,.031,.028,.108,0]],NK=12;
  let prev=null;const MID=[];
  const RG=RB.map(([y,hw,th,zf,t],i)=>{const w=t>=1?wh:W2('head','chest',t),zb0=i===0?.03+zc:-9,ZB=[];
   const yLo=i<RB.length-1?RB[i+1][0]:y-.02,yHi=i?RB[i-1][0]:y;for(let k=0;k<=NK+2;k++){const x=k<=NK?-hw*Math.cos(k/NK*PI)*(i%2?.97:1.02):(k===NK+1?hw*.5:-hw*.5);let zb=Math.max(zb0,i?bz(x,yLo,yHi):bz(x,y));if(prev)zb=Math.max(zb,prev[k]-.004);ZB.push(zb)}prev=ZB;
   const zc_=Math.max(zb0,i?bz(0,yLo,yHi):bz(0,y)),thc=Math.max(th,zf-zc_),r=[];
   for(let k=0;k<=NK;k++){const a=k/NK*PI,x=-hw*Math.cos(a)*(i%2?.97:1.02),sn=Math.pow(Math.sin(a),.7);r.push([x,y+(k%2&&i>0&&i<RB.length-1?-.005:0),ZB[k]+thc*(.22+.78*sn)+(k%2?.0045:-.001),w])}
   r.push([hw*.5,y,ZB[NK+1],w],[0,y,zc_-.003,w],[-hw*.5,y,ZB[NK+2],w]);MID.push([y,zc_,thc]);return r});
  loft(RG,hairC,{cap1:1,capc1:dk(hairC,.7),col:(i,j)=>j>NK?dk(hairC,.6):dk(hairC,(j%2?1.05:.92)*(i===RB.length-2?.95:1))});
  const yB=RB[RB.length-1][0],mB=MID[MID.length-1];
  for(const s of[-1,1]){const x0=s*.017,RGb=[];let zp=mB[1]+mB[2]*.45;
   for(let k=0;k<=7;k++){const y=yB+.012-k*.022,rr=lerp(.0115,.0082,k/7)*(k%2?.86:1),z0=Math.max(zp-.003,bz(x0,y-.011,y+.011)+rr*1.05);zp=z0;const xo=x0+(k%2?.0035:-.0035)*s,w=W1('chest'),r=[];
    for(let j=0;j<6;j++){const a=j/6*PI2+(k%2?.5:0);r.push([xo+Math.cos(a)*rr,y,z0+Math.sin(a)*rr*.85,w])}RGb.push(r)}
   loft(RGb,hairC,{cap0:1,cap1:1,col:(i,j)=>dk(hairC,i%2?1.05:.9)});
   const zAt=y=>{const k=cl(Math.round((yB+.012-y)/.022),0,7);return cen(RGb[k])[2]};
   for(const[y0,y1,rr]of[[yB+.008,yB-.01,.0128],[yB-.126,yB-.142,.0102]]){const w=W1('chest'),zc0=zAt((y0+y1)/2),mk=y=>{const r=[];for(let j=0;j<6;j++){const a=j/6*PI2;r.push([x0+Math.cos(a)*rr,y,zc0+Math.sin(a)*rr*.85,w])}return r};
    loft([mk(y0),mk(y1)],mt,{cap0:1,cap1:1,col:(i,j)=>dk(mt,j%2?1.1:.86)})}
   {const y=yB-.146,rr=.0095,zc0=zAt(y),w=W1('chest'),r=[];for(let j=0;j<6;j++){const a=j/6*PI2;r.push([x0+Math.cos(a)*rr,y,zc0+Math.sin(a)*rr*.85,w])}const tip=[x0+s*.002,y-.03,zc0+.002,w];
    for(let j=0;j<6;j++)tri(r[j],r[(j+1)%6],tip,dk(hairC,j%2?1.04:.88),[x0,y+.02,zc0])}}};
 /* two lips, the lower fuller (a woman's, and a man's when no moustache hides them): thin, full, wide, smiling or stern as asked */
 const lips=(kw,kh)=>{const my=F.my,ref=[0,my,zc],mT=o.mouth,mh=(mT==='thin'?.62:mT==='full'?1.3:1)*kh,lw=.0245*kw*(mT==='wide'?1.17:mT==='full'?1.04:1),cr=mT==='smile'?.0034:mT==='stern'?-.0026:0,yb=u=>my+cr*u*u,
   U=[[-1,0],[-.5,.0048],[-.14,.0066],[0,.005],[.14,.0066],[.5,.0048],[1,0]],Lw=[[-1,0],[-.5,-.0068],[0,-.009],[.5,-.0068],[1,0]],ll=dk(lip,1.06);
  for(let k=0;k<U.length-1;k++){const a=U[k],b=U[k+1];quad(fp(a[0]*lw,yb(a[0])+.0004,.0044),fp(b[0]*lw,yb(b[0])+.0004,.0044),fp(b[0]*lw,yb(b[0])+.0004+b[1]*mh,.0016),fp(a[0]*lw,yb(a[0])+.0004+a[1]*mh,.0016),dk(lip,.86),ref)}
  for(let k=0;k<Lw.length-1;k++){const a=Lw[k],b=Lw[k+1],u0=a[0]*.9,u1=b[0]*.9;quad(fp(u0*lw,yb(u0)-.0004,.005),fp(u1*lw,yb(u1)-.0004,.005),fp(u1*lw,yb(u1)-.0004+b[1]*mh,.002),fp(u0*lw,yb(u0)-.0004+a[1]*mh,.002),ll,ref)}
  /* a soft shade under the lower lip */
  quad(fp(-.012*kw,my-.0096*mh,.0012),fp(.012*kw,my-.0096*mh,.0012),fp(.007*kw,my-.0145*mh,.0006),fp(-.007*kw,my-.0145*mh,.0006),dk(K.skin,.93),ref)};
 if(!fem){
  const my=F.my,ref=[0,my,zc];
  if(BS>=2){
  /* a man's mouth is all but hidden: a lower lip under a heavy moustache whose ends droop past the corners of the mouth */
  quad(fp(-.016,my+.002,.006),fp(.016,my+.002,.006),fp(.012,my-.0085,.008),fp(-.012,my-.0085,.008),lip,ref);
  const MS=[[0,.0205,.0015,.024],[.014,.0215,-.002,.0245],[.03,.0175,-.0065,.0225],[.044,.009,-.009,.0175],[.055,.001,-.005,.011]];
  for(const s of[-1,1])for(let k=0;k<MS.length-1;k++){const a=MS[k],b=MS[k+1],P_=(p,t,off)=>fp(s*p[0],my+(t?p[1]:p[2]),off===undefined?p[3]:off);
   quad(P_(a,0),P_(b,0),P_(b,1),P_(a,1),k%2?dk(hairC,1.16):dk(hairC,1.24),ref);quad(P_(a,1),P_(b,1),P_(b,1,.003),P_(a,1,.003),dk(hairC,1.2),[0,my-.06,zc]);quad(P_(a,0),P_(b,0),P_(b,0,.003),P_(a,0,.003),dk(hairC,.78),[0,my+.06,zc])}
  /* the beard: from the sideburns down the cheek and jaw to a point under the chin. Rows run from the ear to the middle, each row lower than the last */
  const bT=(p_,r)=>BSb<3?p_:[p_[0]*(BSb===4&&r===5?.62:1.05),p_[1]-(BSb===4?[0,0,.004,.014,.04,.075]:[0,0,0,.003,.009,.016])[r],p_[2]+(r>=2?.005:.002)],bz=(x,y,off)=>fz(x,Math.max(y,1.537))+off,side=xs=>xs.map(([x,y,z,off])=>z===null?[x,y,bz(x,y,off)]:[x,y,z+zc]);
  const RW=[[[.078,1.64,.01],[.0765,1.636,.036]],
   [[.0815,1.606,.008],[.083,1.602,.032],[.069,1.6,null,.011]],
   [[.079,1.574,-.01],[.081,1.576,.03],[.066,1.576,null,.016],[.054,1.577,null,.013]],
   [[.068,1.548,.02],[.067,1.55,.046],[.05,1.56,null,.021],[.03,1.5625,null,.02],[0,1.562,null,.019]],
   [[.058,1.526,.046],[.056,1.527,.07],[.034,1.523,.1],[0,1.524,.111]],
   [[.042,1.505,.07],[.036,1.501,.09],[0,1.497,.108]]].map(side).map((rw,r)=>rw.map(p_=>bT(p_,r)));
  for(const s of[-1,1]){for(let r=0;r<RW.length-1;r++)zip(RW[r],RW[r+1],(i,j)=>(i+j+r)%2?dk(hairC,.97):dk(hairC,.94),[0,1.58,zc-.02],s);
   /* behind the jaw the beard turns in under it */
   for(let r=0;r<2;r++){const a=RW[r][0],b=RW[r+1][0];quad(hp(s*a[0],a[1],a[2]),hp(s*b[0],b[1],b[2]),hp(s*(b[0]-.008),b[1],b[2]-.004),hp(s*(a[0]-.008),a[1],a[2]-.004),hairD,[0,1.6,zc+.06])}
   {const T=hp(0,1.514,zc+.034);for(let r=2;r<RW.length-1;r++){const a=RW[r][0],b=RW[r+1][0];tri(hp(s*a[0],a[1],a[2]),hp(s*b[0],b[1],b[2]),T,dk(hairD,.9),[0,1.62,zc+.05])}}}
  {const a=RW[5][0],b=RW[5][2],a1=RW[5][1];tri(hp(-a[0],a[1],a[2]),hp(a[0],a[1],a[2]),hp(0,b[1],b[2]),hairD,[0,1.6,zc]);tri(hp(-a[0],a[1],a[2]),hp(a[0],a[1],a[2]),hp(0,1.514,zc+.034),dk(hairD,.9),[0,1.62,zc+.05]);tri(hp(-a1[0],a1[1],a1[2]),hp(-a[0],a[1],a[2]),hp(0,b[1],b[2]),hairD,[0,1.6,zc]);tri(hp(a1[0],a1[1],a1[2]),hp(a[0],a[1],a[2]),hp(0,b[1],b[2]),hairD,[0,1.6,zc])}
  /* under the lip the beard is darker in a point */
  {const A=hp(0,1.551,fz(0,1.551)+.0215),c5=bT([0,1.499,zc+.1095],5),C_=hp(c5[0],c5[1],c5[2]),c=dk(hairC,.8);for(const s of[-1,1]){const c4=bT([s*.0125,1.523,zc+.1095],4);tri(A,hp(c4[0]/(BS<3?1:1.05),c4[1],c4[2]),C_,c,[0,1.52,zc])}}
  if(LB)LBEARD();
  }else lips(1.12,.7);
  if(HS!=='bald'&&HS!=='mohawk'&&HS!=='long'&&HS!=='curls'){
  /* short hair at the sides and back: a thin darker layer over the skull, from the temple round to the nape, its lower edge slanting down behind the ear */
  const yl=j=>{const k=j<=7?j:14-j;return k<=3?1.64:k===4?1.657:k===5?1.585:1.562},sh=(j,r,off)=>{const p=HR[r][j],n=nrm([p[0],0,p[2]-zc]),y_=yl(j);return hp(p[0]+n[0]*off,r===3&&y_<p[1]?y_:Math.max(p[1],y_),p[2]+n[2]*off)};
  for(let r=3;r<7;r++)for(let j=3;j<11;j++){quad(sh(j,r,.0055),sh(j+1,r,.0055),sh(j+1,r+1,.0055),sh(j,r+1,.0055),(r+j)%2?hairD:dk(hairD,.94),[0,1.66,zc],(r+j)&1)}
  for(let j=3;j<11;j++)quad(sh(j,3,.0055),sh(j+1,3,.0055),sh(j+1,3,-.002),sh(j,3,-.002),hairD,[0,1.9,zc]);
  for(const j of[3,11])quad(sh(j,3,.0055),sh(j,6,.0055),sh(j,6,-.002),sh(j,3,-.002),hairD,[0,1.66,zc-.3]);
  if(HS==='crop'){/* cropped: the same short layer carried on over the crown, with a hairline above the brow */
   const s2=(j,r,off)=>sh((j+14)%14,r,off),top=hp(0,HR[8][0][1]+.011,zc-.012);
   for(let j=3;j<11;j++)quad(sh(j,7,.0055),sh(j+1,7,.0055),sh(j+1,8,.0055),sh(j,8,.0055),(7+j)%2?hairD:dk(hairD,.94),[0,1.66,zc],(7+j)&1);
   for(let r=6;r<8;r++)for(let j=-3;j<3;j++)quad(s2(j,r,.0055),s2(j+1,r,.0055),s2(j+1,r+1,.0055),s2(j,r+1,.0055),(r+j+14)%2?hairD:dk(hairD,.94),[0,1.66,zc],(r+j+14)&1);
   for(let j=0;j<14;j++)tri(s2(j,8,.0055),s2(j+1,8,.0055),top,j%2?hairD:dk(hairD,.94),[0,1.66,zc]);
   for(let j=-3;j<3;j++)quad(s2(j,6,.0055),s2(j+1,6,.0055),s2(j+1,6,-.002),s2(j,6,-.002),dk(hairD,.88),[0,1.9,zc])}
  }
  if(HS==='std'||HS==='mohawk'){
  /* the long hair on top: up from the brow in a quiff, over, and back to a point; parted to one side */
  const px=-.016,HL=[[-.078,1.692],[-.071,1.7],[-.054,1.704],[-.027,1.706],[px*.5,1.707],[.03,1.706],[.055,1.704],[.072,1.7],[.079,1.692]].map(([x,y])=>{const p=fp(x,y,.0025);return[p[0],p[1],p[2]-zc]}),
   ARm=[HL,
   [[-.083,1.704,.03],[-.085,1.728,.048],[-.068,1.764,.07],[-.044,1.772,.087],[px,1.773,.096],[.034,1.766,.087],[.072,1.754,.07],[.086,1.728,.048],[.084,1.704,.03]],
   [[-.085,1.697,-.012],[-.087,1.728,-.008],[-.071,1.766,.004],[-.046,1.777,.026],[px+.002,1.781,.03],[.036,1.771,.026],[.075,1.757,.004],[.088,1.728,-.008],[.086,1.698,-.012]],
   [[-.087,1.687,-.056],[-.085,1.718,-.052],[-.07,1.74,-.046],[-.04,1.76,-.032],[px,1.768,-.03],[.05,1.761,-.032],[.072,1.741,-.046],[.086,1.719,-.052],[.088,1.688,-.056]],
   [[-.071,1.676,-.094],[-.069,1.703,-.092],[-.056,1.723,-.088],[-.03,1.743,-.083],[px-.004,1.749,-.082],[.04,1.744,-.083],[.058,1.724,-.088],[.07,1.704,-.092],[.072,1.677,-.094]],
   [[-.052,1.666,-.11],[-.05,1.69,-.112],[-.04,1.708,-.112],[-.02,1.72,-.11],[px-.01,1.725,-.11],[.027,1.721,-.11],[.042,1.709,-.112],[.051,1.691,-.112],[.053,1.666,-.11]],
   [[-.024,1.652,-.112],[-.023,1.668,-.117],[-.018,1.681,-.118],[-.008,1.689,-.118],[.002,1.692,-.118],[.012,1.689,-.118],[.02,1.681,-.118],[.025,1.668,-.117],[.026,1.652,-.112]]].map(r=>r.map(([x,y,z])=>hp(x,y,z+zc)));
  arches(ARm,hairC,[0,1.7,zc],{e0:4,yc:1.69,ridge:[-.0035,-.006],diag:(i,j)=>true,tone:(i,j)=>i===0?(j%2?1.03:.95):j%2?1.07:.9});
  {const t=ARm[ARm.length-1],c=hp(0,1.65,zc-.1);for(let j=0;j<8;j++)tri(t[j],t[j+1],c,hairD,[0,1.7,zc]);
   const E_=[ARm[3][0],ARm[4][0],ARm[5][0],ARm[6][0],ARm[6][8],ARm[5][8],ARm[4][8],ARm[3][8]],D_=[.014,.02,.026,.034,.026,.02,.014];setTrust(0);
   for(let m=0;m<7;m++){const a=E_[m],b=E_[m+1],tip=hp((a[0]+b[0])/2,Math.min(a[1],b[1])-D_[m],(a[2]+b[2])/2+.005);tri(a,b,tip,m%2?dk(hairC,.9):dk(hairC,1.05),[0,1.7,zc])}setTrust(1)}
  }
  if(HS==='long')LONGH(RC==='dwarf'?MANL({vol:.006,T:.009,zz:.016}):HOB?MANL({curl:1}):MANL({}));else if(HS==='curls')CURLS({});
 }else{
  lips(1,1);
  if(HS==='long'){LONGH(WOML(HOB?{curl:1}:{}));if(!HOB)LOCKS(0)}
  else if(HS==='hood')HOODH();
  else if(HS!=='bald'){
  /* hair: drawn back from a parting over the brow, over the ears, to a bun high at the back; nine points an arch */
  /* hair: drawn from a parting over the brow back to the bun, in strands: bands that fan out from the parting, each a ridge with a groove
     beside it, lit on its upper side and darker under; over the ear and behind it the hair is thick, with a rounded lower edge */
  const HC=[0,1.64,zc-.012],hrx=.109,hryU=.082,hrzF=.104,hrzB=.112,DG=PI/180,TH=[0,20,33,46,68,90,110,124,136,156],PE=[100,80,104,120,127,112,109,131,180,180],NM=7,px=-.012,nT=TH.length,FRK={'-1':[0,.1,.25,.42,.6,.78,.9,1],'1':[0,.17,.33,.5,.66,.81,.92,1]},RGH={'-1':[0,.072,0,.046,0,.06],'1':[0,.05,0,.066,0,.046]};
  const rdg=k=>k===0?-1:k>=NM-1?0:k%2?1:-1;
  const hs=(i,k,s)=>{const th=TH[i]*DG,ph=PE[i]*FRK[s][k]*DG,st=Math.sin(th),ct=Math.cos(th),sp=Math.sin(ph),cp=Math.cos(ph),ryD=lerp(.06,.19,sm(40,140,TH[i])),r_=rdg(k),hug=TH[i]<=46&&k>=NM-1,
    g=1+(hug?0:r_>0?RGH[s][k]:r_<0?(k===0?(TH[i]<70?-.035:-.012):-.042):0)+(k>0&&k<NM-1?jig(i*9+k*3+700,.008):0);
   let x=k===0?px*cl(1-TH[i]/100,0,1):s*hrx*st*(cp>=0?Math.pow(sp,.9):Math.max(sp,0))*g;if(k===NM&&TH[i]>=60&&TH[i]<=112)x=s*Math.max(Math.abs(x),.084);const y=HC[1]+st*(cp>=0?(hryU+.012*sm(60,125,TH[i]))*cp*g:ryD*cp);let z=HC[2]+(ct>0?hrzF:hrzB)*ct*g;
   if(TH[i]<=46){const zs=fp(x,y,0)[2];z=k>=NM-1?zs+.0095:Math.max(z,zs+.0095)}return hp(x,y,z)};
  {const P0=fp(px,1.651,.0035),Pb=hp(0,HC[1],HC[2]-hrzB*.9),tone=k=>k===NM-1?dk(hairC,.96):rdg(k)<0?dk(hairC,1.055):dk(hairC,.91);
   for(const s of[-1,1]){const Gd=[];for(let k=0;k<=NM;k++){Gd.push([]);for(let i=1;i<nT;i++)Gd[k].push(hs(i,k,s))}
    for(let k=0;k<NM;k++){const c=tone(k);tri(P0,Gd[k][0],Gd[k+1][0],c,HC);for(let i=0;i<nT-2;i++)quad(Gd[k][i],Gd[k][i+1],Gd[k+1][i+1],Gd[k+1][i],c,HC,s>0);tri(Gd[k][nT-2],Gd[k+1][nT-2],Pb,c,HC)}
    /* the edge: by the brow it lies close on the skin; from the temple back it is rolled under, thick, with a dark under side */
    const lip=p_=>hp(p_[0]*.9,p_[1]-.009,HC[2]+(p_[2]-HC[2])*.93),und=p_=>hp(p_[0]*.7,p_[1]+.006,HC[2]+(p_[2]-HC[2])*.8),sk=p_=>hp(p_[0],p_[1]-.003,p_[2]-.007);
    for(let i=0;i<nT-2;i++){const a=Gd[NM][i],b=Gd[NM][i+1],da=i>=3,db=i>=2;
     if(da&&db){quad(a,b,lip(b),lip(a),dk(hairC,.84),[0,HC[1]+.2,HC[2]]);quad(lip(a),lip(b),und(b),und(a),dk(hairC,.66),[0,HC[1]+.2,HC[2]])}
     else quad(a,b,db?und(b):sk(b),da?und(a):sk(a),dk(hairC,.76),[0,HC[1]+.2,HC[2]])}}}
  /* the bun: a large faceted ball set into the back of the head */
  {const bc=[0,1.592,zc-.168],br=[.076,.082,.076],n=7,rows=[[-.95,.36],[-.52,.86],[0,1],[.52,.86],[.95,.36]],RG=rows.map(([v,k],i)=>{const r=[];for(let j=0;j<n;j++){const a=(j+(i%2?.5:0))/n*PI2,m=1+jig(i*7+j+900,.05);r.push(hp(bc[0]+Math.cos(a)*br[0]*k*m,bc[1]+v*br[1],bc[2]+Math.sin(a)*br[2]*k*m))}return r});
   loft(RG,hairC,{cap0:1,cap1:1,col:(i,j)=>(i+j)%3===0?dk(hairC,.9):(i+j)%3===1?null:hairL})}
  /* the hanging locks: they leave the hair at the temple, fall before the ear in a slow curve and thin to a point below the jaw */
  for(const s of[-1,1]){const pts=[[.076,1.628,.05,.013],[.086,1.585,.046,.013],[.096,1.535,.04,.0105],[.099,1.49,.035,.0078],[.094,1.455,.031,.0042],[.088,1.436,.029,.0015]],RG=pts.map(([x,y,z,w],i)=>[hp(s*(x-w),y,z+zc+w*.7),hp(s*(x+w),y,z+zc+w*.1),hp(s*(x-w*.1),y,z+zc-w*.8)]);
   loft(RG,hairC,{cap0:1,cap1:1,col:(i,j)=>j===1?dk(hairC,.9):j===0?hairL:null})}
  }
 }
};
})(typeof window!=='undefined'?window:globalThis);

/* armour4.js: the armoury for the people of the new make (people2.js): every kind of piece the game's armours are made of, in the manner settled in the
   armour samples of 9 Dec 2026 (round 3): thick plates with a broad raised rim and an edge you can see; a roof plate over the shoulder with lames that
   flare like tiles; cloth in broad bordered panels; a thick cowl; a broad belt with a big buckle, pouches and a second strap.
   A FIGURE'S KIT is eight slots (head, sh, chest, hands, belt, legs, feet, back). Each slot holds one piece: its kind (t), a few options, and the palette
   P of the set it belongs to, so pieces of different sets can be worn together. The sets themselves are data (kits4.js: G.LP2KITS).
   A palette's roles: cl cloth, cl2 its lining, ck cloak, cw cowl or hood, tr trim metal, pl bright plate, pl2 dark plate, en enamelled plate, ma mail or
   quilting (maMt its kind), le leather, le2 dark leather, jk a jerkin's leather, dk the dark cloth under it all, dev a device, ac a stone, fu fur,
   pp piping, bd a cloth band, sl a sleeve's cloth, pn a panel's cloth.
   Our own devices only: a tree in leaf under three stars; a sprig; a chevron with a leaf; a sun of eight rays; a star of eight points; runes of plain strokes. */
(function(G){'use strict';
const SLOTS=['head','sh','chest','hands','belt','legs','feet','back'];
/* round 1 of 17 Dec 2026 (p_arm1.py) */
const AR1=Object.assign({AT_K:.86,AT_D:.25,PL_K:.8,PL_D:0,SH_K:1.16,RW_K:1.2,TH_K:1.35,HM_K:.86,KN_K:.78,KN_B:.85,MAIL_N:12,MAIL_DT:.0145,MAIL_MT:[1.16,.9,.78,1.02],EL_K:1.22,TC_K:2,MA_K:.8,CAP:0,BP_K:1.5,BP_R:.006,ZIG:1,HB_W:1.07,CG_T:.1,CR_K:.7,FIN_K:.8,FIN_RIM:.9,RK:1},(typeof window!=='undefined'&&window.__AR1)||{});
const{AT_K,AT_D,PL_K,PL_D,SH_K,RW_K,TH_K,HM_K,KN_K,KN_B,MAIL_N,MAIL_DT,MAIL_MT,EL_K,TC_K,MA_K,CAP,BP_K,BP_R,ZIG,HB_W,CG_T,CR_K,FIN_K,FIN_RIM,RK}=AR1;
const AR2=Object.assign({TS:1,PLK:1,GV:1,PKP:1,VF:1,WG_K:1.3,WG_A:24},(typeof window!=='undefined'&&window.__AR2)||{});const{TS,PLK,GV,PKP,VF,WG_K,WG_A}=AR2;
const AR3=Object.assign({UPK:.76,KO:1,SHR:1,SHX:1.04,SHD:.01,LW:1,SLT:0,LK:1},(typeof window!=='undefined'&&window.__AR3)||{});const{UPK,SHR,SHX,SHD,LW,SLT,LK}=AR3;
const LT2=Object.assign({ON:1,G:.006,GC:.013},(typeof window!=='undefined'&&window.__LT2)||{});
const LT1=Object.assign({ON:1},(typeof window!=='undefined'&&window.__LT1)||{});
const MD1=Object.assign({ON:1,HR:1,LT:.06},(typeof window!=='undefined'&&window.__MD1)||{});
const hx2=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]},xh=c=>'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join(''),shade=(h,k)=>xh(hx2(h).map(v=>v*k));
/* before the body is built: each slot's piece is found (o.kit: a set's name, or {set, head:..., chest:...} naming a set or giving a piece for a slot),
   the body's own clothes take the colours of what is worn over them, and what the pieces replace is left out */
G.LP2KIT=function(o){let k=o.kit;if(typeof k==='string')k={set:k};const n=Object.assign({},o),SL={},KS=G.LP2KITS||{},R_={SL};
 for(const s of SLOTS){let v=k[s];if(v===undefined&&k.set)v=k.set;if(!v)continue;let id=null,ov=null;if(typeof v==='string')id=v;else{id=v.set||k.set;ov=v}
  const K_=id&&KS[id],base=K_&&K_[s];if(!base&&!(ov&&ov.t))continue;SL[s]=Object.assign({},base||{},ov||{});SL[s].P=(ov&&ov.P)||(K_&&K_.pal)||{};if(SL[s].x)SL[s].P5=(K_&&K_.pal5)||SL[s].P;if(o.ornMax!==undefined)SL[s].orn=Math.min(SL[s].orn===undefined?2:SL[s].orn,o.ornMax)}
 if(o.bare)delete SL.feet;/* nothing is worn on a bare foot */
 for(const s in SL)if(SL[s].x){if(o.m5&&(!G.LP5||!G.LP5.has||G.LP5.has(SL[s].x,s)))(R_.x5=R_.x5||{})[s]=1;else delete SL[s].x}
 n.kit=R_;const ch=SL.chest,lg=SL.legs,ft=SL.feet,hn=SL.hands,hd=SL.head,pk=(S,key,d1,d2)=>{const v=S.P[S[key]]||S.P[d1]||S.P[d2];return Array.isArray(v)?v[0]:v};
 if(ch){const t=ch.t,plate=t==='tabard'||t==='cuirass',lea=t==='jerkin',sl=ch.sl||(plate?'mail':lea?'quilt':'cloth');ch.sl=sl;
  n.tunic=(plate?pk(ch,'bc','pl2','pl'):lea?pk(ch,'c','jk','le2'):pk(ch,'c','cl'))||'#6a6a70';n.tunicMt=plate?13.15:lea?12:0;
  if(sl==='mail'||sl==='scale'||sl==='quilt'){n.sleeve=ch.P.ma||'#857c74';n.sleeveMt=sl==='quilt'?(ch.P.maMt===undefined?12:ch.P.maMt):17}else{n.sleeve=(ch.slc?pk(ch,'slc','cl'):ch.P.sl?pk(ch,'_','sl'):plate||lea?pk(ch,'_','cl'):n.tunic)||n.tunic;n.sleeveMt=0}
  R_.closed=1;R_.noCollar=1;R_.noSkirt=1;R_.noCuffS=1;if(!lg)n.legs=ch.P.lg||ch.P.dk||'#24262f'}
 if(SL.belt)R_.noBelt=1;
 if(lg&&lg.x){n.legs=lg.P5.dk||'#24262f';R_.noCuff=1}else if(lg){n.legs=pk(lg,'tc','lg','dk')||'#24262f';if(lg.t==='greave'||lg.x)R_.noCuff=1}
 if(ft&&ft.x)n.boots=ft.P5.le2||'#4a3830';else if(ft){if(ft.t==='sabaton'||ft.x){n.boots=ft.P.dk||'#24262f';R_.noCuff=1}else{n.boots=pk(ft,'c','le')||'#5e4232';if(ft.t==='shoes')R_.noCuff=1}}
 if(hn&&hn.x){R_.glove=1;R_.fore=hn.P5.cl2||'#24262f';R_.foreMt=0;n.glove=hn.P5[hn.gl]||hn.P5.le2||'#4a3830'}else if(hn){const t=hn.t;R_.glove=1;if(t==='wraps'){R_.fore=pk(hn,'c','sl','cl')||'#cfc3a8';R_.foreMt=0;R_.glove=0}else if(t==='glove'){R_.fore=n.sleeve||hn.P.cl;R_.foreMt=n.sleeveMt===17?0:(n.sleeveMt||0);n.glove=pk(hn,'c','le')}
   else{R_.fore=hn.t==='bands'?(hn.P.le2||shade(hn.P.le||'#70493a',.6)):(hn.P.cl2||hn.P.dk||'#24262f');R_.foreMt=hn.t==='bands'?12:0;n.glove=hn.gl?pk(hn,'gl','le'):hn.gaunt?(hn.P.dk||'#24262f'):(hn.P.le||'#70493a')}}
 if(hd){if(hd.t==='hood'){n.hsU=n.hs===undefined?'std':n.hs;n.hs=n.fem?'hood':'crop'}else if(hd.t==='helm'||hd.t==='kettle')n.hs=n.fem?'bald':'crop';else if(hd.t==='hat'&&!n.fem)n.hs='crop';if(hd.mask){n.bs=0;n.hmask=1}}
 return n};

G.LP2ARM=function(X){
 const{o,KT,fem,R,K,q,tri,quad,loft,ring,block,cen,jig,W1,W2,col,dk,mixc,setTrust,add,sub,mul,dot,cross,nrm,len,lerp,sm,cl,PI,PI2,TB,BL,LG,wT}=X;
 const SL=KT.SL||{},x5=s=>SL[s]&&SL[s].x?SL[s]:null,o5=s=>SL[s]&&!SL[s].x?SL[s]:null,DG=PI/180,BN_=Object.keys(X.BI).sort((a,b)=>X.BI[a]-X.BI[b]);
 /* a palette's colours, made once */
 const ant=(h,k,ds)=>{const c=hx2(h),l=c[0]*.3+c[1]*.59+c[2]*.11;return xh(c.map(v=>(v+(l-v)*ds)*k))},trk=h=>{const c=hx2(h).map(v=>v/255),st=sm(.06,.2,Math.max(...c)-Math.min(...c));return ant(h,lerp(.96,AT_K,st),AT_D*st)},plk=h=>{const c=hx2(h).map(v=>v/255);return lerp(PL_K,.95,sm(.7,.85,c[0]*.3+c[1]*.59+c[2]*.11))};
 const paint=P=>{if(P.__c)return P.__c;const g=(k,d)=>P[k]||d,cl_=g('cl','#6a6a70'),le=g('le','#70493a'),pl=g('pl','#888386'),tr=g('tr','#c6a562'),le2=g('le2',shade(le,.7)),cl2=g('cl2',shade(cl_,.55));
   const c={cl:col(cl_,0),cl2:col(cl2,0),ck:col(g('ck',cl_),0),cw:col(g('cw',cl_),0),tr:col(trk(tr),13.35,.02),pl:col(ant(pl,plk(pl),PL_D),13.15,.03),pl2:col(ant(g('pl2',pl),plk(g('pl2',pl)),PL_D),13.15,.03),en:col(g('en',cl_),13.1,.03),
     ma:col(ant(g('ma','#857c74'),MA_K,0),P.maMt===undefined?17:P.maMt,.02),le:col(le,12,.03),le2:col(le2,12,.03),jk:col(g('jk',le2),12,.03),dk:col(g('dk','#24262f'),0),dev:col(g('dev','#e0dad2'),0,0),ac:col(g('ac','#58c890'),15,0),
     fu:col(g('fu','#8a765e'),0,.07),pp:col(g('pp',tr),P.pp?0:13.35,.02),bd:col(g('bd',tr),P.bd?0:13.35,.02),sl:col(g('sl',cl_),0),pn:col(g('pn',cl2),0)};
   for(const k in P)if(Array.isArray(P[k]))c[k]=col(P[k][0],P[k][1]||0,P[k][2]||0);
   Object.defineProperty(P,'__c',{value:c,enumerable:false});return c};
 const kc=(C,key,d)=>C[key]||C[d]||C.cl;
 const w5=s=>{const S=x5(s),D=S&&G.LP5&&G.LP5.get(S.x,s,fem);if(!D)return;const L=D.roles.map(r=>{const m=G.LP5.MT[r]||0,h=(S.P5||S.P)[r];return col(Array.isArray(h)?h[0]:h||'#808080',m,0)});const t0=X.put5(D,L,s==='legs'?2:s==='feet'?1:8,s==='belt'?3:0);(G.LP5.log=G.LP5.log||[]).push([S.x,s,t0])};
 /* how richly a piece is worked: 0 plain, 1 rivets and buckles, 2 (the usual) inlaid lines and small parts as well, 3 the most */
 const ornOf=S=>S.orn===undefined?2:S.orn,RIV=(S,rc,step,sides)=>ornOf(S)>=1?{c:dk(rc,1.16),step:step||.04,sides:sides||null}:null,INL=(S,rc,g,w)=>ornOf(S)>=2?{c:rc,g:g||.009,w:w||.005}:null;

 /* ================= tools ================= */
 const frame=(P0,d,f,flip)=>{d=nrm(d);f=nrm(sub(f,mul(d,dot(f,d))));return{P0,d,f,v:mul(cross(d,f),flip?-1:1)}};
 const arcRow=(A,t,rv,rf,a0,a1,n,w,O)=>{O=O||{};const r=[];for(let j=0;j<=n;j++){const ad=a0+(a1-a0)*j/(n||1),a=ad*DG,c=Math.cos(a),s=Math.sin(a),tt=t+(O.sl?O.sl(ad,j):0),m=O.m?O.m(ad,j):1,
   p=[A.P0[0]+A.d[0]*tt+(A.v[0]*c*rv+A.f[0]*s*rf)*m,A.P0[1]+A.d[1]*tt+(A.v[1]*c*rv+A.f[1]*s*rf)*m,A.P0[2]+A.d[2]*tt+(A.v[2]*c*rv+A.f[2]*s*rf)*m];p.push(typeof w==='function'?w(p[0],p[1],p[2]):w);r.push(p)}return r};
 /* A THICK PLATE from a grid of corners: a raised rim (rc) along chosen sides, an edge, and (under) a dark underside. rim {r0,r1,c0,c1}: breadth along the first/last row and
    first/last column (-1: the whole first band as given); h the rim's rise, th the plate's thickness, tone(r,c,nr,nc) a shade for a face, ref a point under the plate.
    inl {c,g,w}: a thin line of colour c inside each rim, a gap g from it and w broad (an engraved or inlaid line). riv {c,step,s}: rivets along the rims, one each step. */
 const patch=(G0,O)=>{O=O||{};const rim=O.rim||{},h=O.h===undefined?.006:O.h,th=O.th||0,c=O.c,rc=O.rc||c,ref=O.ref,
   mixp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]],tt=(a,b,w)=>Math.min(.72,w/(len(sub(b,a))||1));
  const Gd=G0.map(r=>r.slice()),oR=G0.map(()=>1),oC=G0[0].map(()=>1);let f0=0,f1=0,g0=0,g1=0;
  if(rim.r0){f0=1;if(rim.r0>0){Gd.splice(1,0,Gd[0].map((p,j)=>mixp(p,Gd[1][j],tt(p,Gd[1][j],rim.r0))));oR.splice(1,0,0)}}
  if(rim.r1){f1=1;if(rim.r1>0){const n=Gd.length;Gd.splice(n-1,0,Gd[n-1].map((p,j)=>mixp(p,Gd[n-2][j],tt(p,Gd[n-2][j],rim.r1))));oR.splice(n-1,0,0)}}
  if(rim.c0){g0=1;if(rim.c0>0){for(const r of Gd)r.splice(1,0,mixp(r[0],r[1],tt(r[0],r[1],rim.c0)));oC.splice(1,0,0)}}
  if(rim.c1){g1=1;if(rim.c1>0){const n0=Gd[0].length;for(const r of Gd){const n=r.length;r.splice(n-1,0,mixp(r[n-1],r[n-2],tt(r[n-1],r[n-2],rim.c1)))}oC.splice(n0-1,0,0)}}
  const nrO=Gd.length,ncO=Gd[0].length,cR=[],cC=[],inl=O.inl||null;for(let i=0;i<nrO-1;i++)cR.push(i);for(let i=0;i<ncO-1;i++)cC.push(i);
  if(inl){const g=inl.g===undefined?.009:inl.g,w=inl.w||.0055,t2=(a,b,d,mx)=>Math.min(mx,d/(len(sub(b,a))||1));
   if(f0&&Gd.length>2){const A_=Gd[1],B_=Gd[2];Gd.splice(2,0,A_.map((p,j)=>mixp(p,B_[j],t2(p,B_[j],g,.3))),A_.map((p,j)=>mixp(p,B_[j],t2(p,B_[j],g+w,.5))));cR.splice(1,1,cR[1],cR[1],cR[1]);oR.splice(2,0,0,0)}
   if(f1&&Gd.length>2){const n=Gd.length,A_=Gd[n-2],B_=Gd[n-3];Gd.splice(n-2,0,A_.map((p,j)=>mixp(p,B_[j],t2(p,B_[j],g+w,.5))),A_.map((p,j)=>mixp(p,B_[j],t2(p,B_[j],g,.3))));const k=cR.length-2;cR.splice(k,1,cR[k],cR[k],cR[k]);oR.splice(n-2,0,0,0)}
   if(g0&&Gd[0].length>2){for(const r of Gd){const a=r[1],b=r[2];r.splice(2,0,mixp(a,b,t2(a,b,g,.3)),mixp(a,b,t2(a,b,g+w,.5)))}cC.splice(1,1,cC[1],cC[1],cC[1]);oC.splice(2,0,0,0)}
   if(g1&&Gd[0].length>2){for(const r of Gd){const n=r.length,a=r[n-2],b=r[n-3];r.splice(n-2,0,mixp(a,b,t2(a,b,g+w,.5)),mixp(a,b,t2(a,b,g,.3)))}const k=cC.length-2;cC.splice(k,1,cC[k],cC[k],cC[k]);oC.splice(oC.length-2,0,0,0)}}
  const nr=Gd.length,nc=Gd[0].length,isR=(r,j)=>(f0&&r===0)||(f1&&r===nr-2)||(g0&&j===0)||(g1&&j===nc-2),CN=[],CC=[],
   inJ=j=>j>=(g0?2:0)&&j<=(g1?nc-4:nc-2),inR=r=>r>=(f0?2:0)&&r<=(f1?nr-4:nr-2),isI=(r,j)=>inl&&(((f0&&r===2||f1&&r===nr-4)&&inJ(j))||((g0&&j===2||g1&&j===nc-4)&&inR(r)));
  for(let r=0;r<nr-1;r++){CN.push([]);CC.push([]);for(let j=0;j<nc-1;j++){const a=Gd[r][j],b=Gd[r][j+1],c_=Gd[r+1][j+1],d=Gd[r+1][j],ce=[(a[0]+b[0]+c_[0]+d[0])/4,(a[1]+b[1]+c_[1]+d[1])/4,(a[2]+b[2]+c_[2]+d[2])/4];
    let n=cross(sub(c_,a),sub(d,b));const l=len(n);n=l>1e-12?mul(n,1/l):[0,0,0];if(dot(n,sub(ce,ref))<0)n=mul(n,-1);CN[r].push(n);CC[r].push(ce)}}
  const VN=Gd.map((row,r)=>row.map((p,j)=>{let n=[0,0,0];for(const[dr,dj]of[[-1,-1],[-1,0],[0,-1],[0,0]]){const rr=r+dr,jj=j+dj;if(rr>=0&&rr<nr-1&&jj>=0&&jj<nc-1)n=add(n,CN[rr][jj])}return nrm(n)}));
  const up=(r,j,d)=>{const p=Gd[r][j],n=VN[r][j];return[p[0]+n[0]*d,p[1]+n[1]*d,p[2]+n[2]*d,p[3]]};
  setTrust(O.under?1:0);
  for(let r=0;r<nr-1;r++)for(let j=0;j<nc-1;j++){const R_=isR(r,j),d=R_?h:0,cn=CN[r][j],ce=CC[r][j],below=sub(ce,mul(cn,.25)),above=add(ce,mul(cn,.25)),
     cc=R_?(O.rtone?dk(rc,O.rtone(cR[r],cC[j])):rc):isI(r,j)?inl.c:(O.tone?dk(c,1+(O.tone(cR[r],cC[j],nrO,ncO)-1)*TC_K):c);
    quad(up(r,j,d),up(r,j+1,d),up(r+1,j+1,d),up(r+1,j,d),UPK<1&&cn[1]>.5?dk(cc,1-(1-UPK)*Math.min(1,(cn[1]-.5)/.4)):cc,below,(r+j)&1);
    for(const[r1,j1,r2,j2,rn,jn]of[[r,j,r,j+1,r-1,j],[r+1,j,r+1,j+1,r+1,j],[r,j,r+1,j,r,j-1],[r,j+1,r+1,j+1,r,j+1]]){const out=rn<0||rn>=nr-1||jn<0||jn>=nc-1;
     if(out){if(th>0||d>0)quad(up(r1,j1,d),up(r2,j2,d),up(r2,j2,-th),up(r1,j1,-th),R_?dk(rc,.5):dk(c,.44),ce)}
     else if(R_&&!isR(rn,jn))quad(up(r1,j1,h),up(r2,j2,h),up(r2,j2,0),up(r1,j1,0),dk(rc,.68),ce)}}
  if(O.under){const RI_=[],CI_=[];oR.forEach((v,i)=>{if(v)RI_.push(i)});oC.forEach((v,i)=>{if(v)CI_.push(i)});
   for(let a=0;a<RI_.length-1;a++)for(let b=0;b<CI_.length-1;b++){const r0=RI_[a],r1=RI_[a+1],j0=CI_[b],j1=CI_[b+1];quad(up(r0,j0,-th),up(r0,j1,-th),up(r1,j1,-th),up(r1,j0,-th),O.uc||dk(c,.42),add(CC[r0][j0],mul(CN[r0][j0],.25)),(a+b)&1)}}
  if(O.riv){const rv=O.riv,rcol=rv.c||dk(rc,1.2),step=rv.step||.04,sd=rv.sides||null;setTrust(1);
   for(let r=0;r<nr-1;r++)for(let j=0;j<nc-1;j++){if(!isR(r,j))continue;const rowR=(f0&&r===0)||(f1&&r===nr-2),colR=(g0&&j===0)||(g1&&j===nc-2);
    if(sd&&!((sd.r0&&f0&&r===0)||(sd.r1&&f1&&r===nr-2)||(sd.c0&&g0&&j===0)||(sd.c1&&g1&&j===nc-2)))continue;if(rowR&&colR&&rv.corners===0)continue;
    const a=up(r,j,h),b=up(r,j+1,h),c_=up(r+1,j+1,h),d=up(r+1,j,h),md=(p,q_)=>[(p[0]+q_[0])/2,(p[1]+q_[1])/2,(p[2]+q_[2])/2],A0=rowR?md(a,d):md(a,b),B0=rowR?md(b,c_):md(d,c_),wd=len(sub(rowR?a:a,rowR?d:b)),L=len(sub(B0,A0)),
     n=rowR&&colR?1:Math.max(1,Math.round(L/step)),s_=Math.min(rv.s||.0044,wd*.32),cn=CN[r][j],e1=mul(nrm(sub(B0,A0)),s_),e2=mul(nrm(cross(cn,e1)),s_);if(s_<.0018)continue;
    for(let i=0;i<n;i++){const f=(i+.5)/n,p=[lerp(A0[0],B0[0],f),lerp(A0[1],B0[1],f),lerp(A0[2],B0[2],f)],W_=v=>[v[0],v[1],v[2],a[3]],ap=W_(add(p,mul(cn,s_*.85))),q1=W_(add(p,e1)),q2=W_(add(p,e2)),q3=W_(sub(p,e1)),q4=W_(sub(p,e2)),rf=sub(p,mul(cn,.1));
     tri(q1,q2,ap,dk(rcol,1.1),rf);tri(q2,q3,ap,dk(rcol,1.0),rf);tri(q3,q4,ap,dk(rcol,.74),rf);tri(q4,q1,ap,dk(rcol,.86),rf)}}}
  setTrust(1);return{G:Gd,VN,up}};
 /* a plate that wraps part-way round an axis: rows of [t,rv,rf,a0,a1,slide's share]; rim {t0,t1,s (side edges),w,sw,h,c} */
 const plateA=(A,rows,n,c,w,O)=>{O=O||{};const RG=rows.map(([t,rv,rf,a0,a1,slk])=>arcRow(A,t,rv,rf,a0,a1,n,w,slk===undefined||!O.sl?O:Object.assign({},O,{sl:(ad,j)=>O.sl(ad,j)*slk}))),tm=(rows[0][0]+rows[rows.length-1][0])/2,rm=O.rim||{},ww=rm.w||.012;
  patch(RG,{c,rc:rm.c||O.rc,ref:O.ref||add(A.P0,mul(A.d,tm)),rim:{r0:rm.t0?ww:0,r1:rm.t1?ww:0,c0:rm.s?rm.sw||ww:0,c1:rm.s?rm.sw||ww:0},h:rm.h,th:O.th,under:O.under,tone:O.tone,rtone:O.rtone,uc:O.uc,riv:O.riv,inl:O.inl});return RG};
 const strap=(A,t,r,rf,wd,c,w,n)=>{loft([arcRow(A,t-wd,r-.004,rf-.004,-180,180,n||8,w),arcRow(A,t-wd*.8,r,rf,-180,180,n||8,w),arcRow(A,t+wd*.8,r,rf,-180,180,n||8,w),arcRow(A,t+wd,r-.004,rf-.004,-180,180,n||8,w)],c,{open:1,ref:add(A.P0,mul(A.d,t)),col:i=>i===1?null:dk(c,.72)})};
 /* the trunk's own surface, for what is laid on the breast or the back */
 const tzr=y=>{let i=0;while(i<TB.length-2&&TB[i+1][0]<y)i++;const a=TB[i],b=TB[i+1],t=cl((y-a[0])/(b[0]-a[0]),0,1);return[lerp(a[1],b[1],t),lerp(a[2],b[2],t),lerp(a[3],b[3],t)]},
  tz=(x,y,off)=>{const[rx,rf]=tzr(y),c=Math.pow(cl(Math.abs(x)/rx,0,1),1/.8),s=Math.sqrt(Math.max(0,1-c*c));return Math.pow(s,.8)*rf+(off||0)},tp=(x,y,off)=>[x,y,tz(x,y,off),wT(x,y)],
  tpb=(x,y,off)=>{const[rx,,rb]=tzr(y),c=Math.pow(cl(Math.abs(x)/rx,0,1),1/.8),s_=Math.sqrt(Math.max(0,1-c*c));return[x,y,-(Math.pow(s_,.8)*rb+(off||0)),wT(x,y)]};
 const sband=(pf,pts,hw,c,off,refz)=>{for(let k=0;k<pts.length-1;k++){const A_=pts[k],B_=pts[k+1],dx=B_[0]-A_[0],dy=B_[1]-A_[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*hw,ny=dx/l*hw,n=Math.max(1,Math.ceil(l/.028));
   for(let i=0;i<n;i++){const a=[A_[0]+dx*i/n,A_[1]+dy*i/n],b=[A_[0]+dx*(i+1)/n,A_[1]+dy*(i+1)/n];quad(pf(a[0]-nx,a[1]-ny,off),pf(b[0]-nx,b[1]-ny,off),pf(b[0]+nx,b[1]+ny,off),pf(a[0]+nx,a[1]+ny,off),c,[0,a[1],refz===undefined?-1:refz])}}};
 const facets=(pts,faces,rims,ref,rc,ww,h,th)=>{setTrust(0);for(const[i,j,k,c]of faces)tri(pts[i],pts[j],pts[k],c,ref);
   for(const[i,j,k]of rims||[]){const a=pts[i],b=pts[j],c_=pts[k],n0=nrm(cross(sub(b,a),sub(c_,a))),n=dot(n0,sub(a,ref))<0?mul(n0,-1):n0,e=nrm(sub(b,a)),in0=nrm(sub(sub(c_,a),mul(e,dot(sub(c_,a),e)))),W_=(p,q_)=>[p[0],p[1],p[2],q_[3]],
     a1=W_(add(a,mul(n,h)),a),b1=W_(add(b,mul(n,h)),b),a2=W_(add(add(a,mul(in0,ww)),mul(n,h)),a),b2=W_(add(add(b,mul(in0,ww)),mul(n,h)),b),a3=W_(add(add(a,mul(in0,ww)),mul(n,h*.1)),a),b3=W_(add(add(b,mul(in0,ww)),mul(n,h*.1)),b),
     a0=W_(sub(a,mul(n,th||0)),a),b0=W_(sub(b,mul(n,th||0)),b);
    quad(a1,b1,b2,a2,rc,ref);quad(a0,b0,b1,a1,dk(rc,.74),ref);quad(a2,b2,b3,a3,dk(rc,.68),ref)}setTrust(1)};
 const kite=(A,t,a,da,L1,L2,r,rise,w,c,O)=>{O=O||{};const pt=(tt,aa,rr)=>arcRow(A,tt,rr,rr,aa,aa,0,w)[0],T0=pt(t-L1,a,O.r0||r),T1=pt(t+L2,a,O.r1||r),Lf=pt(t+(O.ts||0),a-da,O.rs||r),Rt=pt(t+(O.ts||0),a+da,O.rs||r),Cn=pt(t+(O.tc||0),a,r+rise),ref=add(A.P0,mul(A.d,t));
  facets([T0,Rt,T1,Lf,Cn],[[0,1,4,dk(c,1.1)],[1,2,4,dk(c,.86)],[2,3,4,dk(c,.74)],[3,0,4,dk(c,.98)]],[[0,1,4],[1,2,4],[2,3,4],[3,0,4]],ref,O.rc||c,O.rw||.02,O.h||.006,O.th||.008)};
 /* a round boss: a low cone of n sides about centre c0, facing along nn, with a raised rim */
 const disc=(c0,nn,r,rise,c,rc,n,w,O)=>{O=O||{};nn=nrm(nn);const u=nrm(cross(nn,Math.abs(nn[1])<.9?[0,1,0]:[1,0,0])),v=cross(nn,u),P_=(a,rr,d)=>{const p=add(c0,add(add(mul(u,Math.cos(a)*rr),mul(v,Math.sin(a)*rr)),mul(nn,d)));p.push(w);return p},ce=P_(0,0,rise),ref=sub(c0,mul(nn,.2)),ri=r*(O.ri||.72),h=O.h||.005,a0=O.a0||0;
  setTrust(0);for(let i=0;i<n;i++){const a=a0+i/n*PI2,b=a0+(i+1)/n*PI2;tri(ce,P_(a,ri,0),P_(b,ri,0),dk(c,i%2?.9:1.06),ref);quad(P_(a,ri,h),P_(b,ri,h),P_(b,r,h),P_(a,r,h),rc,ref);quad(P_(a,ri,h),P_(b,ri,h),P_(b,ri,0),P_(a,ri,0),dk(rc,.7),add(c0,mul(nn,.3)));quad(P_(a,r,h),P_(b,r,h),P_(b,r,-(O.th||.006)),P_(a,r,-(O.th||.006)),dk(rc,.62),c0)}setTrust(1)};
 /* one rivet: a low four-sided stud at p, standing along n */
 const rivet=(p,n,s,c,w)=>{n=nrm(n);const u=nrm(cross(n,Math.abs(n[1])<.9?[0,1,0]:[1,0,0])),v=cross(n,u),W_=q_=>[q_[0],q_[1],q_[2],w],ap=W_(add(p,mul(n,s*.85))),q1=W_(add(p,mul(u,s))),q2=W_(add(p,mul(v,s))),q3=W_(sub(p,mul(u,s))),q4=W_(sub(p,mul(v,s))),rf=sub(p,mul(n,.1));tri(q1,q2,ap,dk(c,1.1),rf);tri(q2,q3,ap,c,rf);tri(q3,q4,ap,dk(c,.74),rf);tri(q4,q1,ap,dk(c,.86),rf)};
 const kY=R.shinR[1],hx=R.legR[0],NK=R.neck,H=R.head,kcw=q(1,.8);
 /* the head's own space: x across, dy above the head's bone, dz before it. A woman's features sit lower and her crown higher than a man's */
 const HYT=[[-.2,-.216],[-.004,-.02],[.062,.042],[.11,.085],[.19,.195],[.209,.229],[.4,.42]],hy=dy=>{if(!fem)return dy;let i=0;while(i<HYT.length-2&&HYT[i+1][0]<dy)i++;const a=HYT[i],b=HYT[i+1];return lerp(a[1],b[1],(dy-a[0])/(b[0]-a[0]))},
  WHD=W1('head'),hp=(x,dy,dz,w)=>[x*q(1,.98),H[1]+hy(dy),H[2]+dz*q(1,.96),w||WHD];

 /* ---------- our devices, laid on a surface pf(x,y,off): y0 its foot, k its height ---------- */
 const device=(kind,pf,y0,k,off,dv,rzIn,seg)=>{const rz=rzIn||[0,y0,-1],Pt=(u,v)=>pf(u*k,y0+v*k,off),
   leaf=(cu,cv,ang,L,W)=>{const a=ang*DG,dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx;
    if(seg>1){/* in pieces: [place along the leaf, half breadth there] */const F=[[0,0],[.21,.5],[.42,1],[.61,.67],[.8,.34],[1,0]],E=F.map(([f,wk])=>{const e=(f-.5)*L,h=W*.5*wk;return[Pt(cu+dx*e+nx*h,cv+dy*e+ny*h),Pt(cu+dx*e-nx*h,cv+dy*e-ny*h)]});for(let i=0;i<F.length-1;i++)quad(E[i][0],E[i+1][0],E[i+1][1],E[i][1],dv,rz);return}
    const t0=Pt(cu-dx*L*.5,cv-dy*L*.5),t1=Pt(cu+dx*L*.5,cv+dy*L*.5),s0=Pt(cu+nx*W*.5-dx*L*.08,cv+ny*W*.5-dy*L*.08),s1=Pt(cu-nx*W*.5-dx*L*.08,cv-ny*W*.5-dy*L*.08);tri(t0,s0,t1,dv,rz);tri(t0,t1,s1,dv,rz)},
   bar=(u0,v0,u1,v1,w0,w1)=>{const dx=u1-u0,dy=v1-v0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,n=seg>1?Math.max(1,Math.min(seg,Math.ceil(l*k/.05))):1;
    for(let i=0;i<n;i++){const f0=i/n,f1=(i+1)/n,ua=u0+dx*f0,va=v0+dy*f0,ub=u0+dx*f1,vb=v0+dy*f1,wa=lerp(w0,w1,f0),wb=lerp(w0,w1,f1);quad(Pt(ua-nx*wa,va-ny*wa),Pt(ub-nx*wb,vb-ny*wb),Pt(ub+nx*wb,vb+ny*wb),Pt(ua+nx*wa,va+ny*wa),dv,rz)}},
   star4=(su,sv,r)=>{tri(Pt(su,sv+r),Pt(su+r*.6,sv),Pt(su-r*.6,sv),dv,rz);tri(Pt(su,sv-r),Pt(su-r*.6,sv),Pt(su+r*.6,sv),dv,rz)};
  if(kind==='tree'){bar(0,.03,0,.47,.034,.02);bar(-.115,0,0,.07,.014,.026);bar(.115,0,0,.07,.014,.026);
   for(const[ang,r0]of[[90,.5],[52,.47],[128,.47],[14,.42],[166,.42]]){const a=ang*DG;bar(0,.4,Math.cos(a)*r0*.52,.4+Math.sin(a)*r0*.52+.02,.016,.009);leaf(Math.cos(a)*r0*.86,.42+Math.sin(a)*r0*.86,ang,.3,.15)}
   for(const[ang,r0]of[[71,.3],[109,.3],[33,.27],[147,.27]]){const a=ang*DG;leaf(Math.cos(a)*r0,.42+Math.sin(a)*r0,ang,.17,.085)}
   for(const[su,sv]of[[-.2,1.0],[0,1.075],[.2,1.0]])star4(su,sv,.036)}
  else if(kind==='sun'){const c0=Pt(0,.5);for(let i=0;i<8;i++){const a=i/8*PI2,b=(i+1)/8*PI2;tri(c0,Pt(Math.cos(a)*.2,.5+Math.sin(a)*.2),Pt(Math.cos(b)*.2,.5+Math.sin(b)*.2),dv,rz);const m=(a+b)/2-PI/8;leaf(Math.cos(m)*.36,.5+Math.sin(m)*.36,m/DG,.22,.09)}}
  else if(kind==='star'){for(let i=0;i<8;i++){const a=i/8*PI2;leaf(Math.cos(a)*.2,.5+Math.sin(a)*.2,a/DG,i%2?.3:.46,i%2?.1:.13)}}
  else if(kind==='leaf'){leaf(0,.5,90,.8,.34);bar(0,.02,0,.5,.02,.012)}
  else if(kind==='harp'){/* a lyre: a foot, two arms bowed out and in again, a yoke across them, strings between */bar(0,.02,0,.15,.15,.1);for(const s of[-1,1]){bar(s*.09,.13,s*.26,.42,.034,.03);bar(s*.26,.4,s*.24,.7,.03,.026);bar(s*.24,.68,s*.14,.96,.026,.018)}
   bar(-.3,.79,.3,.79,.026,.026);for(const u of[-.11,0,.11])bar(u,.15,u,.77,.013,.013)}};
 const sprig=(pf,off,c,sc)=>{const rz=[0,1.3,-1],k=sc||1,Pt=(u,v)=>pf(u*k,v*k,off),
   leaf=(cu,cv,ang,L,W)=>{const a=ang*DG,dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx,t0=Pt(cu-dx*L*.5,cv-dy*L*.5),t1=Pt(cu+dx*L*.5,cv+dy*L*.5),s0=Pt(cu+nx*W*.5-dx*L*.1,cv+ny*W*.5-dy*L*.1),s1=Pt(cu-nx*W*.5-dx*L*.1,cv-ny*W*.5-dy*L*.1);tri(t0,s0,t1,c,rz);tri(t0,t1,s1,c,rz)};
  leaf(0,.03,90,.062,.026);for(const s of[-1,1]){leaf(s*.022,.016,90-s*42,.05,.021);leaf(s*.05,.024,90-s*60,.046,.019);leaf(s*.08,.042,90-s*50,.042,.017);leaf(s*.106,.066,90-s*38,.036,.015)}};
 /* runes: plain upright strokes with a slanted limb, along a line on a surface from (x0,y) to (x1,y); n of them, h tall */
 const runes=(pf,x0,x1,y,n,h,c,off,rz)=>{const ref=[0,y,rz===undefined?-1:rz];for(let i=0;i<n;i++){const x=lerp(x0,x1,(i+.5)/n),w=h*.11,k=i%4,st=(xa,ya,xb,yb)=>{const dx=xb-xa,dy=yb-ya,l=Math.hypot(dx,dy)||1,nx=-dy/l*w,ny=dx/l*w;quad(pf(xa-nx,ya-ny,off),pf(xb-nx,yb-ny,off),pf(xb+nx,yb+ny,off),pf(xa+nx,ya+ny,off),c,ref)};
   st(x,y-h/2,x,y+h/2);if(k===0)st(x,y+h*.1,x+h*.32,y+h*.42);else if(k===1){st(x,y+h/2,x+h*.3,y+h*.2);st(x+h*.3,y+h*.2,x,y-h*.05)}else if(k===2)st(x-h*.26,y+h*.3,x+h*.26,y-h*.1);else{st(x,y+h*.5,x+h*.28,y+h*.18);st(x,y+h*.08,x+h*.28,y-h*.24)}}};

 /* ================= neck: the cowl, a mantle, a standing collar, a scarf =================
    rings about the neck: each [y, rx, rf, rb, dz, the front's dip, the back's dip, how sharply each dips] (a man's, y as he stands) */
 /* AENV: how far out from the neck's upright line the body and what is worn on it reach, at a height and an angle (0 before, 180 behind); the arms
    (and the pauldrons on them) and the head are left out, so a cowl laid by it passes under the pauldrons */
 let AENV=null;const ARMS=[0,0];/* ARMS: the run of points the arms and what is on them (the pauldrons) were built in */
 const aEnv=(y0,y1,ph)=>{if(!AENV){const PB=X.PB||[],SI_=X.SIB||[],SW_=X.SWB||[],BIx=X.BI,skip={};for(const n of['armL','foreL','handL','armR','foreR','handR','head'])skip[BIx[n]]=1;
   const Y0=.9,NY=90,NA=37,AR=new Float32Array(NY*NA),zN=R.neck[2],keep=v=>{let b=SI_[v*4],w=SW_[v*4];for(let k=1;k<4;k++)if(SW_[v*4+k]>w){w=SW_[v*4+k];b=SI_[v*4+k]}return!skip[b]},
    put=(x,y,z)=>{const yb=Math.round((y-Y0)/.01);if(yb<0||yb>=NY)return;const r=Math.hypot(x,z-zN),k=yb*NA+Math.round(Math.atan2(Math.abs(x),z-zN)*36/PI);if(r>AR[k])AR[k]=r};
   for(let i=0;i<PB.length;i+=9){const v=i/3;if(i>=ARMS[0]&&i<ARMS[1])continue;if(!keep(v)||!keep(v+1)||!keep(v+2))continue;const ax=PB[i],ay=PB[i+1],az=PB[i+2],bx=PB[i+3],by=PB[i+4],bz=PB[i+5],cx=PB[i+6],cy=PB[i+7],cz=PB[i+8],
     L_=Math.max(Math.hypot(ax-bx,ay-by,az-bz),Math.hypot(bx-cx,by-cy,bz-cz),Math.hypot(ax-cx,ay-cy,az-cz)),n=Math.min(16,Math.max(1,Math.ceil(L_/.011)));
    for(let u=0;u<=n;u++)for(let w=0;w<=n-u;w++){const t=n-u-w;put((ax*u+bx*w+cx*t)/n,(ay*u+by*w+cy*t)/n,(az*u+bz*w+cz*t)/n)}}
   AENV=(ya,yb,phd)=>{const ab=Math.round(phd/5);let m=0;for(let p=Math.round((Math.min(ya,yb)-Y0)/.01)-1;p<=Math.round((Math.max(ya,yb)-Y0)/.01)+1;p++){if(p<0||p>=NY)continue;for(let q_=ab-1;q_<=ab+1;q_++){if(q_<0||q_>=NA)continue;const v=AR[p*NA+q_];if(v>m)m=v}}return m}}
  return AENV(y0,y1,ph)},
  /* a ring laid on what is under it: each point pushed out from the neck's line until it clears what is worn there */
  layOn=(r,gap,yr)=>{const zN=R.neck[2];for(const p of r){const dx=p[0],dz=p[2]-zN,rr=Math.hypot(dx,dz)||1e-6,e=aEnv(p[1]-(yr||.012),p[1]+(yr||.012),Math.atan2(Math.abs(dx),dz)*180/PI)+gap;if(e>rr){p[0]=dx*e/rr;p[2]=zN+dz*e/rr}}return r};
 const n12=12,rp=(sp,t)=>{const[y,rx,rf,rb,dz,dF,dB,pF,pB]=sp,c=Math.cos(t),s=Math.sin(t),e=.9,ux=Math.sign(c)*Math.pow(Math.abs(c),e),uz=Math.sign(s)*Math.pow(Math.abs(s),e);
    return[ux*rx*kcw,NK[1]+(y-1.45)*kcw-(s>0?dF*(sp.lowF?q(1,.8):1)*Math.pow(s,pF||2.2):dB*Math.pow(-s,pB||2.2))*kcw,NK[2]+(dz||0)+uz*(s>=0?rf*(sp.lowF?q(1,1.2):1):rb)*kcw]},
  wCw=p=>p[1]>NK[1]+.02?W2('neck','chest',.5):W1('chest'),rgc=sp=>{const r=[];for(let j=0;j<n12;j++){const p=rp(sp,j/n12*PI2);p.push(wCw(p));r.push(p)}return r},
  CW={A0:[1.484,.08,.072,.086,0,.052,0,1.6],A:[1.534,.092,.082,.098,0,.074,0,1.6],B:[1.526,.126,.118,.13,0,.082,.004,1.6],C:[1.47,.158,.146,.144,0,.054,.03,1.9],
   B2:[1.5,.132,.123,.134,0,.086,.01,1.7],C0:[1.491,.151,.14,.142,0,.07,.022,1.8],
   /* where a mantle is worn the cowl ends lying on the mantle's top, with no hem of its own */ T1:[1.44,.189,.187,.149,0,.121,.07,2.3,2.6],T0:[1.4496,.1791,.1739,.1474,0,.0996,.0572,2.172,2.47],
   D1:[1.452,.17,.17,.134,0,.126,.07,2.3,2.6],Dm:[1.438,.18,.186,.14,0,.14,.082,2.3,2.6],D:[1.428,.174,.18,.134,0,.146,.086,2.3,2.6],E:[1.434,.158,.162,.12,0,.142,.083,2.3,2.6],
   /* under a hood that is up: the cowl narrows about the neck below the hood and flares from there */ H1:[1.506,.1,.098,.104,0,.05,0,1.6],H2:[1.486,.124,.116,.124,0,.064,.008,1.7],
   HC0:[1.474,.145,.136,.14,0,.068,.02,1.8],HC:[1.462,.158,.146,.145,0,.056,.03,1.9],
   /* a short collar where a hood ends at the base of the neck */ S1:[1.462,.15,.14,.14,0,.05,.02,1.9],S2:[1.44,.158,.15,.146,0,.062,.03,1.9],S3:[1.446,.146,.136,.134,0,.06,.028,1.9]};
 for(const n of['C0','C','D1','Dm','D','E','S1','S2','S3','T1','T0','HC0','HC'])CW[n].lowF=1;
 /* O: hood 'up' (only the mantle), 'back' (the hood hangs behind), short (a collar only), c colour, trim colour for its hem */
 const cowl=(O)=>{O=O||{};const up_=O.hood==='up',cb=O.trim||null,cc=O.c,tk=SL.sh&&(SL.sh.t==='mantle'||SL.sh.t==='fur'),L=up_?(O.short?['H1','H2','S1','S2','S3']:tk?(cb?['H1','H2','HC0','HC','T0','T1']:['H1','H2','HC0','HC','T1']):['H1','H2','HC0','HC','D1','Dm','D','E'])
    :(O.short?['A0','A','B','S1','S2','S3']:tk?(cb?['A0','A','B','B2','C0','C','T0','T1']:['A0','A','B','B2','C0','C','T1']):['A0','A','B','B2','C0','C','D1','Dm','D','E']),
   /* the rings that rest on the shoulders and breast lie on what is worn there; each no further in than the one above it */
   RS=L.map(n=>rgc(CW[n]));{let prev=null;for(let i=0;i<RS.length;i++){const n=L[i];if(n==='A0'||n==='A'||n==='B'||n==='H1'||n==='H2'){prev=null;continue}layOn(RS[i],.007);
    if(prev){const zN=R.neck[2];for(let j=0;j<RS[i].length;j++){const p=RS[i][j],q_=prev[j],r1=Math.hypot(p[0],p[2]-zN),r0=Math.hypot(q_[0],q_[2]-zN)-.004;if(r1<r0&&r1>1e-6){p[0]*=r0/r1;p[2]=zN+(p[2]-zN)*r0/r1}}}prev=RS[i]}}
   setTrust(0);loft(RS,cc,{ref:[0,NK[1]-.05,NK[2]],col:(i,j)=>{const n=L[i],a=j%2;return n==='H1'?dk(cc,a?.84:.9):n==='H2'?dk(cc,a?1.04:1.1):n==='HC0'?dk(cc,a?.86:.93):n==='HC'?dk(cc,a?.95:1.02):n==='A0'?dk(cc,.5):n==='A'?dk(cc,a?1.1:1.02):n==='B'?dk(cc,a?.8:.88):n==='B2'?dk(cc,a?1.04:1.12):n==='C0'?dk(cc,a?.82:.9):n==='C'?dk(cc,a?.94:1.02):n==='T0'?cb:n==='D1'||n==='S1'?(cb||dk(cc,a?1.02:1.1)):n==='Dm'?(cb?dk(cb,.78):dk(cc,.76)):dk(cc,.46)}});setTrust(1);
   if(O.clasp){const w=W1('chest'),P_=(n,dg,o_)=>{const p=rp(CW[n],dg*DG);return[p[0],p[1],p[2]+o_,w]},a=P_('B',78,.014),b=P_('B',102,.014),c0=P_(O.short?'S1':'C',90,.012),m=u=>[lerp(a[0],b[0],u),a[1]-.012*kcw,a[2]+.012,w];tri(m(0),m(1),[c0[0],lerp(a[1],c0[1],.92),c0[2]+.004,w],O.clasp,[0,NK[1],-1])}
   if(O.hood==='back'){const w=W1('chest'),hr=[[1.512,.1,.024,-.1],[1.486,.152,.05,-.128],[1.448,.154,.066,-.15],[1.408,.112,.06,-.16],[1.37,.03,.024,-.152]];
    loft(hr.map(([y,rx,rz,z],i)=>ring(8,0,NK[1]+(y-1.45)*kcw,z*q(1,.86),rx*kcw,rz,w,{a0:.5,dy:t=>-(i===1||i===2?.012:0)*Math.pow(Math.abs(Math.cos(t)),2)})),cc,{cap0:1,cap1:1,col:(i,j)=>dk(cc,[1.08,.86,1.0,.8][i]*(j%2?.94:1.03))})}
   return{pt:(n,t)=>rp(CW[n],t)}};
 /* a cape over the shoulders: rings below the cowl out to the upper arm; pts>0 cuts its hem in that many points; fur makes it shaggy */
 const mantle=(O)=>{O=O||{};const cc=O.c,M0=[[1.446,.178,.176,.14,0,.12,.07],[1.414,.226,.17,.158,0,.1,.05],[1.35,.268,.172,.172,0,.07,.03],[1.3-(O.len||0),.284,.174,.178,0,.05,.02]],ln=O.line&&O.trim&&!O.fur?1:0,mx_=(a,b,f)=>a.map((v,i)=>lerp(v,b[i],f)),
   M=ln?[M0[0],M0[1],mx_(M0[1],M0[2],.6),mx_(M0[1],M0[2],.78),M0[2],M0[3]]:M0,WK=ln?[.2,.5,.68,.734,.8,.92]:[.2,.5,.8,.92],nl=M.length-1,n=16,
   rg=(sp,i)=>{const r=[];for(let j=0;j<n;j++){const t=j/n*PI2,p=rp(Object.assign(sp.slice(),{lowF:1}),t),ax=Math.abs(p[0]),sd=p[0]<0?'L':'R';if(i===nl&&O.pts)p[1]-=(j%2?0:.05)*kcw;if(O.fur&&i>=2){const m=1+jig(i*20+j+900,.05);p[0]*=m;p[2]*=m;p[1]+=jig(i*31+j+950,.012)}if(O.sc){p[0]*=O.sc;p[2]*=O.sc}if(O.vf&&i>=nl-1){const fz=Math.max(0,Math.cos(t-PI/2));p[1]-=O.vf*Math.pow(fz,3)*(i===nl?1:.9)}p.push(ax>.13*kcw?W2('arm'+sd,'chest',sm(.13,.24,ax/kcw)*WK[i]):W1('chest'));r.push(p)}return r},RS=M.map(rg);
   setTrust(0);loft(RS,cc,{ref:[0,1.3,0],col:(i,j)=>(i===nl-1||(ln&&i===2))&&O.trim?O.trim:dk(cc,(j%2?.9:1.05)*(i===0?1.06:i===1?.98:.9))});
   if(O.dots&&O.trim&&!O.fur){/* lozenges of the cloth's colour set along the band of trim */const dc=dk(cc,.86);for(let j=0;j<n;j++){const a=RS[nl-1][j],b=RS[nl-1][(j+1)%n],c_=RS[nl][(j+1)%n],d=RS[nl][j],m=[0,1,2].map(i=>(a[i]+b[i]+c_[i]+d[i])/4),e1=[0,1,2].map(i=>(b[i]+c_[i]-a[i]-d[i])/2),e2=[0,1,2].map(i=>(d[i]+c_[i]-a[i]-b[i])/2);
     let nn=nrm(cross(e1,e2));if(dot(nn,sub(m,[0,1.3,0]))<0)nn=mul(nn,-1);const P_=(f1,f2)=>[m[0]+e1[0]*f1+e2[0]*f2+nn[0]*.0028,m[1]+e1[1]*f1+e2[1]*f2+nn[1]*.0028,m[2]+e1[2]*f1+e2[2]*f2+nn[2]*.0028,a[3]],kk=j%2?.7:1,T=P_(0,-.3*kk),Rt=P_(.2*kk,0),B=P_(0,.3*kk),Lf=P_(-.2*kk,0);tri(T,Rt,B,dc,[0,1.3,0]);tri(T,B,Lf,dc,[0,1.3,0])}}
   {const I=RS[nl].map(p=>[p[0]*.94,p[1]+.004,p[2]*.94,p[3]]);loft([RS[nl],I],dk(cc,.5),{ref:[0,1.5,0]})}setTrust(1)};
 /* a soft drape at the neck and shoulders (light armour round 2): rings about the neck laid on what is worn there, folded, trimmed at the hem */
 /* round 4: a short cape cut into overlapping pointed flaps, laid in one or two rings (the second shorter, further out and turned half a flap), each flap trimmed at its hem */
 const drapeF=(O)=>{const K_=kcw,zN=NK[2],N=O.n||6,RINGS=O.layers||1,sc=O.sc||1,dg=O.diag||0,len=O.len||0,pt=O.pt===undefined?.05:O.pt,m=6,tc=O.trim||null;
   const RW=[[1.492,.096,.092,0,0],[1.468,.148,.136,.008,0],[1.438,.196,.168,.024,.006],[1.402,.23,.184,.042,.016],[1.386-len,.24,.188,.052,.024],[1.36-len,.247,.192,.06,.03]],nl=RW.length-1,WK=[0,.15,.42,.7,.84,.9];
   setTrust(0);
   for(let ri=0;ri<RINGS;ri++){const up=RINGS-1-ri,sh=up?.5:0,lenK=up*.045,scK=1+ri*.03,cc=ri?dk(O.c,1.1):O.c;
    const order=[...Array(N).keys()].sort((a,b)=>{const f=k=>Math.abs(Math.sin((k+sh)/N*PI2));return f(a)-f(b)});/* front and back flaps first, the shoulder flaps over them */
    order.forEach((fi,oi)=>{const tc0=(fi+sh)/N*PI2,half=PI/N*1.2,RS=[];
     for(let i=0;i<RW.length;i++){const[y,rx,rz,dF,dB]=RW[i],v=i/nl,r=[];
      for(let c_=0;c_<=m;c_++){const u=c_/m,t=tc0-half+2*half*u,c=Math.cos(t),s_=Math.sin(t),fr=Math.max(0,s_),bk=Math.max(0,-s_),tip=Math.pow(1-Math.abs(2*u-1),1.3);
       const x=c*rx*sc*scK*K_,z=zN+s_*rz*sc*scK*K_;let yy=NK[1]+(y+(i>=nl-1?lenK:lenK*v)-1.45)*K_-dF*Math.pow(fr,2.4)*K_-dB*bk*bk*K_-(i>=nl-1?pt*tip*K_:pt*tip*K_*Math.max(0,v-.55)*1.6);
       if(dg&&i>=2){const side=.5+.5*c;yy-=dg*K_*Math.pow(side,1.6)*(.35+.65*fr)*Math.pow(v,1.1);yy+=dg*.18*K_*Math.pow(1-side,2)*v}
       const ax=Math.abs(x),sd=x<0?'L':'R';r.push([x,yy,z,ax>.13*K_?W2('arm'+sd,'chest',sm(.13,.26,ax/K_)*WK[i]):W1('chest')])}
      RS.push(r)}
     for(let i=1;i<RS.length;i++)layOn(RS[i],(O.gap||LT2.GC)+ri*.012+(oi/N)*.006);
     for(let i=2;i<RS.length;i++)for(let c_=0;c_<=m;c_++){const p=RS[i][c_],q_=RS[i-1][c_],r1=Math.hypot(p[0],p[2]-zN),r0=Math.hypot(q_[0],q_[2]-zN)-.003;if(r1<r0&&r1>1e-6){p[0]*=r0/r1;p[2]=zN+(p[2]-zN)*r0/r1}}
     loft(RS,cc,{open:1,ref:[0,NK[1]-.06,zN],col:(i,j)=>{if(tc&&i===nl-1)return dk(tc,j%2?.92:1.02);const a=j%2;return dk(cc,(i===0?.66:(a?.9:1.04))*(1-.08*i/nl)*(.94+.06*Math.cos((j/m-.5)*2.4)))}});
     {const I=RS[nl].map(p=>[p[0]*.95,p[1]+.004,zN+(p[2]-zN)*.95,p[3]]);loft([RS[nl],I],dk(cc,.42),{open:1,ref:[0,NK[1]+.2,zN]})}
     })}
   setTrust(1)};
 const drape=(O)=>{if(O.k==='flaps')return drapeF(O);const NL=O.k==='cape'?(O.layers||1):1;for(let li=0;li<NL;li++)drape1(Object.assign({},O,{len:(O.len||0)-li*.05,sc:(O.sc||1)*(1+li*.035),dip:(O.dip===undefined?1:O.dip)*(1-li*.25),gap:O.k==='cape'?(O.gap||LT2.GC)+li*.012:O.gap,li,brooch:li===NL-1?O.brooch:null}))};
 const drape1=(O)=>{const cc=O.li?dk(O.c,1+.05*O.li):O.c,tc=O.trim||null,K_=kcw,len=O.len||0,sc=O.sc||1,dg=O.diag||0,dp=O.dip===undefined?1:O.dip,fd=O.fold===undefined?(O.k==='cowl'?.055:.03):O.fold,n=28,zN=NK[2],cw_=O.k==='cowl',
   RW=cw_?[[1.512,.07,.068,0,-.004],[1.498,.122,.112,.004,-.008],[1.474,.17,.15,.02,-.01],[1.448,.194,.166,.046,-.006],[1.428,.19,.16,.074,0],[1.414,.172,.146,.094,.006]]
     :[[1.5,.08,.078,0,0],[1.478,.132,.124,.006,0],[1.448,.184,.16,.02,.006],[1.414,.218,.176,.036,.016],[1.388-len*.6,.232,.184,.05,.026],[1.372-len,.236,.186,.058,.032]],
   nl=RW.length-1,WK=cw_?[0,.1,.3,.5,.55,.55]:[0,.15,.42,.7,.84,.9],
   RS=RW.map(([y,rx,rz,dF,dB],i)=>{const r=[];for(let j=0;j<n;j++){const t=j/n*PI2,c=Math.cos(t),s_=Math.sin(t),v=i/nl,fo=i>=2?1+fd*(j%2?1:-1)*v:1,
     x=c*rx*sc*K_*fo,z=zN+s_*rz*sc*K_*fo,fr=Math.max(0,s_),bk=Math.max(0,-s_);
     let yy=NK[1]+(y-1.45)*K_-dF*dp*Math.pow(fr,2.4)*K_-dB*bk*bk*K_;if(dg&&i>=2){const side=.5+.5*c;yy-=dg*K_*Math.pow(side,1.6)*(.35+.65*fr)*Math.pow(v,1.1)*(1-.3*(O.li||0));yy+=dg*.18*K_*Math.pow(1-side,2)*v}
     const ax=Math.abs(x),sd=x<0?'L':'R';r.push([x,yy,z,ax>.13*K_?W2('arm'+sd,'chest',sm(.13,.26,ax/K_)*WK[i]):W1('chest')])}return r});
   {let prev=null;for(let i=1;i<RS.length;i++){layOn(RS[i],(O.gap||(cw_?LT2.G:LT2.GC))*(i>=2?1:.6));if(prev){for(let j=0;j<n;j++){const p=RS[i][j],q_=prev[j],r1=Math.hypot(p[0],p[2]-zN),r0=Math.hypot(q_[0],q_[2]-zN)-(cw_?.002:.004);if(r1<r0&&r1>1e-6){p[0]*=r0/r1;p[2]=zN+(p[2]-zN)*r0/r1}}}prev=RS[i]}}
   setTrust(0);loft(RS,cc,{ref:[0,NK[1]-.06,zN],col:(i,j)=>{const a=j%2;if(tc&&(cw_?i===nl-1:i===nl))return dk(tc,a?.92:1);if(tc&&!cw_&&i===nl-1)return dk(tc,a?.9:1);
     return dk(cc,cw_?[.6,a?.92:1.0,a?1.08:1.18,a?.96:1.06,a?.82:.9,a?.7:.76][i]:(i===0?.62:(a?.9:1.05)*(1-.1*i/nl)))}});
   {const I=RS[nl].map(p=>[p[0]*.94,p[1]+.004,zN+(p[2]-zN)*.94,p[3]]);loft([RS[nl],I],dk(cc,.45),{ref:[0,NK[1]+.2,zN]})}
   if(cw_&&O.hood!==0){const w=W1('chest'),hr=[[1.53,.09,.03,-.085],[1.5,.14,.06,-.118],[1.455,.15,.075,-.142],[1.41,.11,.066,-.155],[1.372,.03,.026,-.15]];
     loft(hr.map(([y,rx,rz,z],i)=>ring(8,0,NK[1]+(y-1.45)*K_,zN+z*K_*sc,rx*K_*sc,rz*K_,w,{a0:.5})),cc,{cap0:1,cap1:1,col:(i,j)=>dk(cc,[1.06,.9,1.0,.82,.7][i]*(j%2?.94:1.03))})}
   if(cw_&&O.tail){/* the hood's or scarf's end hanging before the left breast */const w=W1('chest'),j0=Math.round(n*.2),p0=RS[3][j0],x0=p0[0],yT=p0[1]-.004,L_=(O.tail===1?.15:O.tail)*K_,hw=.026*K_,TR=[0,.25,.5,.75,1].map(f=>{const y=yT-L_*f,dx=.012*K_*f;return layOn([[x0+dx-hw,y,zN+.2,w],[x0+dx+hw,y,zN+.2,w]].map(p=>{p[2]=zN+.03;return p}),.01,.02)});
     for(const r of TR){const zz=Math.max(r[0][2],r[1][2]);r[0][2]=r[1][2]=zz}TR[4][0][1]-=.012*K_;TR[4][1][1]+=.006*K_;
     for(let r=0;r<TR.length-1;r++){quad(TR[r][0],TR[r][1],TR[r+1][1],TR[r+1][0],dk(cc,r%2?.95:1.04),[x0,TR[r][0][1],zN-1]);if(tc){const e=(a,b,f)=>[lerp(a[0],b[0],f),lerp(a[1],b[1],f),lerp(a[2],b[2],f)+.001,a[3]];quad(e(TR[r][0],TR[r][1],0),e(TR[r][0],TR[r][1],.18),e(TR[r+1][0],TR[r+1][1],.18),e(TR[r+1][0],TR[r+1][1],0),tc,[x0,TR[r][0][1],zN-1]);quad(e(TR[r][0],TR[r][1],.82),e(TR[r][0],TR[r][1],1),e(TR[r+1][0],TR[r+1][1],1),e(TR[r+1][0],TR[r+1][1],.82),tc,[x0,TR[r][0][1],zN-1])}}}
   if(O.brooch){const p=RS[cw_?3:2][Math.round(n*.21)],w=W1('chest');disc([p[0],p[1],p[2]+.006],[0,.25,1],.017*K_,.01,O.brooch,dk(O.brooch,.75),4,w,{ri:.55,h:.004,th:.006,a0:PI/4})}
   setTrust(1)};
 /* a collar standing about the neck, open before, rising behind; h its height */
 const collar=(c,rc,h)=>{const hh=h||.07,rows=[[1.452,.1,.086,.1,0,.03,0,2],[1.452+hh*.6,.108,.094,.112,0,.07,0,1.4],[1.452+hh,.122,.1,.128,0,.12,0,1.2]];
   setTrust(0);const RS=rows.map(sp=>{const r=[];for(let j=0;j<=10;j++){const t=(125+j*29)*DG,p=rp(sp,t);p.push(W2('neck','chest',.5));r.push(p)}return r});
   patch(RS,{c,rc:rc||c,ref:[0,NK[1]+.02,NK[2]],rim:rc?{r1:.011,c0:.011,c1:.011}:null,h:.004,th:.006,under:1,uc:dk(c,.6),tone:(r,j)=>j%2?.9:1.04});setTrust(1)};

 const gorget=(c,rc,S)=>{const s1=[[1.502,.098,.086,.1,0,.03,0,1.6],[1.478,.104,.093,.106,0,.026,0,1.6],[1.458,.112,.1,.112,0,.022,0,1.8]],s2=[[1.464,.118,.104,.114,0,.024,0,1.8],[1.447,.134,.116,.124,0,.03,.004,2],[1.428,.15,.128,.132,0,.044,.012,2.2]];for(const sp of s2)sp.lowF=1;
   const mk=sps=>sps.map(sp=>{const r=rgc(sp);return r.concat([r[0]])});
   patch(mk(s2),{c,rc,ref:[0,NK[1]-.02,NK[2]],rim:{r1:.012},h:.004,th:.007,riv:RIV(S,rc,.04),tone:(r,j)=>j%2?.9:1.05});
   patch(mk(s1),{c,rc,ref:[0,NK[1]+.02,NK[2]],rim:{r0:.011},h:.004,th:.007,tone:(r,j)=>(j%2?.92:1.04)*(r?.9:1)})};
 /* ================= the chest ================= */
 /* WHAT HANGS FROM THE WAIST follows the leg on its side, as the game's older skirts did, so a stride does not come through it: from the belt down
    it eases from the hips to the thigh (less near the middle, where the two sides part), and below the knee it goes with the shin */
 /* A CLOAK'S LOWER PART swings on the cape bone (at the back of the waist; the game swings it back as the body runs), easing onto it from the hips
    above. BEHIND, UNDER A CLOAK (z given), a skirt hangs as the cloak over it does, so the two swing together and a stride never pushes the one
    through the other; round the sides it eases from following the legs to following the cloak (up to four bones a point) */
 const UCK=!!(SL.back&&(SL.back.t==='cloak'||SL.back.x))&&!G.__NOUCK,CAPEL=G.__CAPEL||.35,wCape=y=>{const t=cl((.92-y)/CAPEL,0,1);return W2('cape','hips',t*t*(3-2*t))},
  wMix=(A,B,t)=>{const m=new Map(),put=(w,k)=>{const L=w.length>3?[[w[0],w[2]],[w[1],1-w[2]-w[4]-(w[6]||0)],[w[3],w[4]],[w[5],w[6]||0]]:[[w[0],w[2]],[w[1],1-w[2]]];for(const[b,v]of L)if(v>1e-6)m.set(b,(m.get(b)||0)+v*k)};
   put(A,1-t);put(B,t);const E=[...m.entries()].sort((p,q)=>q[1]-p[1]).slice(0,4),S=E.reduce((a,e)=>a+e[1],0)||1;for(const e of E)e[1]/=S;
   if(E.length===1)return W1(BN_[E[0][0]]);if(E.length===2)return[E[0][0],E[1][0],E[0][1]];return[E[0][0],E[1][0],E[0][1],E[2][0],E[2][1],E[3]?E[3][0]:0,E[3]?E[3][1]:0]},
  wSk0=(x,y)=>{if(y>.955)return wT(x,y);const sd=x<0?'L':'R',km=cl(Math.abs(x)/.045,.35,1);
   if(y>.56){const f=cl((.955-y)/.265,0,1);return W2('leg'+sd,'hips',.72*f*f*(3-2*f)*km)}
   if(y>.46)return W2('leg'+sd,'hips',lerp(.72*km,1,(.56-y)/.1));
   return W2('shin'+sd,'leg'+sd,.65*cl((.46-y)/.12,0,1))},
  wSk=(x,y,z)=>{const w=wSk0(x,y);if(y>.955||!UCK||z===undefined)return w;const bk=cl((-z-.03)/.07,0,1);return bk>0?wMix(w,wCape(y),bk*bk*(3-2*bk)):w},
  /* a thing hung from the belt goes a little with the thigh under it, all of a piece */ wHang=p=>wSk(p[0],.84,p[2]);
 let PLINE=0,PROW=0,BPCOV=0;/* BPCOV: a cowl or a hood's mantle lies over the top of the breastplate */
 const yb0=BL.y1+.004,
  hipR=(a,y,g)=>{const c=Math.cos(a),s=Math.sin(a),rx=BL.hw+.014+g,rz=(s>=0?BL.rf:BL.rb)+.014+g;return[Math.sign(c)*Math.pow(Math.abs(c),.8)*rx,y,Math.sign(s)*Math.pow(Math.abs(s),.8)*rz]},y0s=BL.y0-.002,
  /* a skirt panel hung from under the belt between angles a0 and a1 (degrees, 90 before) down to y1.
     O: c colour, b border colour (0 none), pt how far its middle hangs below its corners, sk a slant of the hem (+ toward a1), fl flare, out stand-off, bw/bh the border's breadth, lin a lining, quilt, plate (a thick plate with a rim) */
  panel=(a0,a1,y1,O)=>{O=O||{};const bw=O.bw||.11,bh=O.bh||.07,US=[0,bw,.5,1-bw,1],VS=[0,.42,.76,1-bh,1],cb=O.b===0?null:O.b,fl=O.fl===undefined?.034:O.fl,yT=O.y0===undefined?y0s:O.y0,
     hem=u=>y1+(O.pt||0)*Math.abs(u-.5)*2+(O.sk||0)*(O.sk>0?1-u:-u),
     S_=(u,v,off)=>{const a=(a0+(a1-a0)*u)*DG,yy=lerp(yT,hem(u),v),p=hipR(a,yy,fl*Math.pow(v,.8)+(O.out||0)+(off||0));p.push(wSk(p[0],p[1],p[2]));return p},G_=VS.map(v=>US.map(u=>S_(u,v))),base=O.c,ref=[0,(yT+y1)/2,0];
    S_.vy=(u,y)=>cl((yT-y)/Math.max(.01,yT-hem(u)),0,1);
    if(O.plate){patch([0,.5,1].map(v=>[0,.5,1].map(u=>S_(u,v))),{c:base,rc:cb||base,ref,rim:O.prim||{r1:.016,c0:.014,c1:.014},h:.005,th:O.pth||.007,under:O.pth?1:0,riv:O.riv,inl:O.inl,tone:O.ptone||((r,j)=>(r===0?.74:1)*(j%2?.92:1.04))});return S_}
    setTrust(0);for(let r=0;r<4;r++)for(let c_=0;c_<4;c_++){const edge=cb&&(c_===0||c_===3||r===3);quad(G_[r][c_],G_[r][c_+1],G_[r+1][c_+1],G_[r+1][c_],edge?cb:dk(base,(c_===1?.94:1.02)*(r===0?.8:1)),ref,(r+c_)&1)}
    const am_=(((a0+a1)/2)%360+360)%360,hid=SL.back&&SL.back.t==='cloak'&&am_>194&&am_<346;/* behind, under a cloak: nothing worked on it, which the cloak's folds would cut */
    if(cb&&!O.quilt&&!hid&&(O.line===undefined?PLINE:O.line)){/* a second, thin line inside the border */const g=.055,lw=.03,ua=bw+g,ub=1-bw-g,vb=1-bh-.034,Q_=(u0,v0,u1,v1,du,dv)=>quad(S_(u0,v0,.0024),S_(u1,v1,.0024),S_(u1+du,v1+dv,.0024),S_(u0+du,v0+dv,.0024),cb,ref),VS2=[.08,.36,.66,vb];
     for(let i=0;i<3;i++){Q_(ua,VS2[i],ua,VS2[i+1],lw,0);Q_(ub-lw,VS2[i],ub-lw,VS2[i+1],lw,0)}Q_(ua,vb,.5,vb,0,.017);Q_(.5,vb,ub,vb,0,.017)}
    if(cb&&!O.quilt&&!hid&&(O.row===undefined?(PROW&&Math.abs(a1-a0)>=44):O.row)){/* a row of lozenges above the hem, large and small by turns */const vr=1-bh-.135,wd=len(sub(S_(1-bw,vr),S_(bw,vr))),hh=len(sub(S_(.5,0),S_(.5,1))),n=O.rowN||Math.max(3,Math.min(5,Math.round(wd/.04))),du=.0105/Math.max(.02,wd)*(1-2*bw),dv=.0165/Math.max(.05,hh);
     for(let i=0;i<n;i++){const u=lerp(bw+.14,1-bw-.14,i/(n-1)),kk=i%2?.6:1,a=S_(u,vr-dv*kk,.003),b=S_(u+du*kk,vr,.003),c_=S_(u,vr+dv*kk,.003),d=S_(u-du*kk,vr,.003);tri(a,b,c_,cb,ref);tri(a,c_,d,cb,ref)}}
    if(O.quilt){const hi=dk(base,1.3),lo=dk(base,.72),nq=O.nq||3,mq=O.mq||4;for(let i=0;i<nq;i++)for(let j=0;j<mq;j++){const u0=bw+(1-2*bw)*i/nq,u1=bw+(1-2*bw)*(i+1)/nq,v0=.04+(.86-bh)*j/mq,v1=.04+(.86-bh)*(j+1)/mq,um=(u0+u1)/2,vm=(v0+v1)/2,T=S_(um,v0,.002),B=S_(um,v1,.002),Lf=S_(u0,vm,.002),Rt=S_(u1,vm,.002),Cn=S_(um,vm,.008);
      tri(T,Rt,Cn,hi,ref);tri(Lf,T,Cn,dk(base,1.08),ref);tri(Rt,B,Cn,dk(base,.88),ref);tri(B,Lf,Cn,lo,ref)}}
    if(O.lin)for(let r=0;r<4;r++)for(let c_=0;c_<4;c_++){const I=p_=>[p_[0]*.972,p_[1],p_[2]*.972,p_[3]];quad(I(G_[r][c_]),I(G_[r][c_+1]),I(G_[r+1][c_+1]),I(G_[r+1][c_]),O.lin,ref,(r+c_)&1)}
    setTrust(1);return S_},
  /* lozenges raised on the trunk between yb and yt, before and behind */
  quiltT=(c,yb,yt,d,skipF)=>{const xw=q(.132,.102),hi=dk(c,1.26),lo=dk(c,.7),md=dk(c,1.04),m2=dk(c,.86);for(const[pf,rz]of[[tp,-1],[tpb,1]]){const nx=Math.round(2*xw/d),ny=Math.round((yt-yb)/(d*.86)),dx=2*xw/nx,dy=(yt-yb)/ny;
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const cx=-xw+(i+.5)*dx,cy=yb+(j+.5)*dy;if(skipF&&(typeof skipF==='function'?rz<0&&skipF(cx,cy):Math.abs(cx)<skipF))continue;const T=pf(cx,cy+dy*.5,.003),B=pf(cx,cy-dy*.5,.003),Lf=pf(cx-dx*.5,cy,.003),Rt=pf(cx+dx*.5,cy,.003),Cn=pf(cx,cy,.0105),ref=[0,cy,rz];tri(T,Rt,Cn,hi,ref);tri(Lf,T,Cn,md,ref);tri(Rt,B,Cn,m2,ref);tri(B,Lf,Cn,lo,ref)}}},
  /* two straps crossed on the breast with a buckle where they meet */
  xstraps=(c,bc,pf,o0)=>{pf=pf||tp;o0=o0===undefined?.0125:o0;for(const s of[-1,1])sband(pf,[[s*q(.14,.108),q(1.37,1.31)],[s*q(.07,.054),q(1.27,1.22)],[0,q(1.19,1.15)],[-s*q(.07,.054),q(1.12,1.085)],[-s*q(.118,.092),q(1.07,1.04)]],.0125,dk(c,s>0?1:.9),o0+(s>0?.003:0));
    block(pf(0,q(1.19,1.15),o0+.0075),[.017,0,0],[0,.017,0],[0,0,.004],bc,W1('chest'));block(pf(0,q(1.19,1.15),o0+.0115),[.009,0,0],[0,.009,0],[0,0,.003],dk(c,.7),W1('chest'))},
  /* a strap from one shoulder to the other hip set with throwing knives */
  bandolier=(c,kc_,tc,n,pf,o0)=>{pf=pf||tp;o0=o0===undefined?0:o0-.0165;const a=[q(.13,.1),q(1.38,1.32)],b=[-q(.12,.094),q(1.075,1.045)];sband(pf,[a,[lerp(a[0],b[0],.33),lerp(a[1],b[1],.33)],[lerp(a[0],b[0],.66),lerp(a[1],b[1],.66)],b],.019,c,o0+.0165);sband(pf,[a,[lerp(a[0],b[0],.33),lerp(a[1],b[1],.33)],[lerp(a[0],b[0],.66),lerp(a[1],b[1],.66)],b],.012,dk(c,1.16),o0+.0172);
    for(let i=0;i<n;i++){const t=(i+.8)/(n+.6),x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t),w=wT(x,y),p=pf(x,y,o0+.026);block([p[0],p[1]+.016,p[2]],[.0065,0,0],[0,.02,0],[0,0,.005],dk(c,.5),w);block([p[0],p[1]-.026,p[2]],[.0072,0,0],[0,.026,0],[0,0,.003],kc_,w,{top:.3});block([p[0],p[1]-.002,p[2]+.001],[.012,0,0],[0,.0036,0],[0,0,.006],tc,w)}};
 const breastplate=(S,C)=>{const k=q(1,.8),pc=kc(C,S.bpc,'pl'),rc=kc(C,S.rim,'tr'),yw=q(1.078,1.05),yn=q(1.405,1.335),US=[-1,-.55,0,.55,1],hw=y=>lerp(q(.132,.104),q(.168,.128),sm(yw,q(1.3,1.25),y))*(1-.3*sm(q(1.33,1.27),yn,y)),
   rowY=[0,.26,.52,.78,1],G_=rowY.map(v=>US.map(u=>{const au=Math.abs(u),y=lerp(yw-.032*(1-au)*k,yn-.04*(1-au)*k,v),x=u*hw(y);return tp(x,y,.011+(.012*BP_K*(1-au)+(au<.01?BP_R:0))*(S.breast==='flat'?0:1)*Math.sin(Math.min(1,v*1.1)*PI*.5+.4)*(BPCOV?(v>=1?.2:v>=.78?.7:1):1))}));
  patch(G_,{c:pc,rc,ref:[0,1.22,0],rim:BPCOV?{r0:.014*k,c0:.011*k,c1:.011*k}:{r0:.014*k,r1:.014*k,c0:.011*k,c1:.011*k},h:.0045,th:.009,riv:RIV(S,rc,.042,BPCOV?{r0:1,c0:1,c1:1}:null),inl:INL(S,rc),tone:(r,j)=>(j<2||j>=4&&j<5?.97:1.03)*(j>=3?.92:1.04)*(r<=1?.9:1)});
  const bt=S.breast||'keel',yr0=u=>yw-.032*(1-Math.abs(u))*k,yr1=u=>yn-.04*(1-Math.abs(u))*k,
   /* a point on the plate's own facets (between the grid's corners), so what is laid on it neither sinks nor floats */
   on=(x,y,off)=>{const u=cl(x/hw(y),-1,1),v=cl((y-yr0(u))/(yr1(u)-yr0(u)),0,1);let c=0;while(c<3&&US[c+1]<u)c++;let r=0;while(r<3&&rowY[r+1]<v)r++;const fu=(u-US[c])/(US[c+1]-US[c]),fv=(v-rowY[r])/(rowY[r+1]-rowY[r]),A_=G_[r][c],B_=G_[r][c+1],C_=G_[r+1][c],D_=G_[r+1][c+1],L_=i=>lerp(lerp(A_[i],B_[i],fu),lerp(C_[i],D_[i],fu),fv);return[L_(0),L_(1),L_(2)+.0018+(off||0),wT(x,y)]};
  if(bt==='chev'||bt==='vlames'){const n=3;for(let i=0;i<n;i++){const y=lerp(q(1.15,1.11),q(1.3,1.24),i/(n-1)),w=hw(y)*.82;sband(on,[[-w,y+.03*k],[-w*.5,y+.004*k],[0,y-.026*k],[w*.5,y+.004*k],[w,y+.03*k]],bt==='chev'?.0085:.012,bt==='chev'?rc:dk(pc,1.16),.004);if(bt==='vlames')sband(on,[[-w,y+.014*k],[-w*.5,y-.012*k],[0,y-.042*k],[w*.5,y-.012*k],[w,y+.014*k]],.004,dk(pc,.5),.003)}}
  else if(bt==='flute'){for(const u of[-.62,-.3,.3,.62])sband(on,[[u*q(.1,.078),yw+.03],[u*q(.13,.1),q(1.2,1.16)],[u*q(.16,.124),q(1.33,1.27)]],.005,dk(pc,1.24),.003)}
  else if(bt==='tband'){sband(on,[[-q(.13,.1),q(1.3,1.245)],[0,q(1.3,1.245)],[q(.13,.1),q(1.3,1.245)]],.014,rc,.004);sband(on,[[0,q(1.3,1.245)],[0,q(1.18,1.14)],[0,yw+.02]],.012,rc,.004);disc(on(0,q(1.3,1.245),.006),[0,.1,1],.03*k,.01,rc,dk(rc,1.08),8,W1('chest'))}
  else if(bt==='quilt'){const d=q(.05,.04);for(let i=-2;i<=2;i++)for(let j=0;j<5;j++){const cx=i*d,cy=q(1.13,1.1)+j*d*.9;if(Math.abs(cx)>hw(cy)*.8)continue;const T=on(cx,cy+d*.45,.001),B=on(cx,cy-d*.45,.001),Lf=on(cx-d*.5,cy,.001),Rt=on(cx+d*.5,cy,.001),Cn=on(cx,cy,.008),ref=[0,cy,-1];tri(T,Rt,Cn,dk(pc,1.2),ref);tri(Lf,T,Cn,dk(pc,1.05),ref);tri(Rt,B,Cn,dk(pc,.86),ref);tri(B,Lf,Cn,dk(pc,.72),ref)}}
  {const orn=ornOf(S);
   if(orn>=1&&(bt==='keel'||bt==='flute'))for(const[dx,kk]of[[-.0042,1.22],[.0042,.78]])sband(on,[[dx,yn-.075*k],[dx,q(1.22,1.18)],[dx,yw+.024]],.0042,dk(pc,kk),.003);
   if(orn>=1&&!S.straps&&!S.band&&bt!=='tband')for(const s of[-1,1]){const bx=s*q(.094,.072),by=q(1.34,1.278);sband(on,[[bx,by],BPCOV?[s*q(.102,.079),by+.02*k]:[s*q(.116,.09),by+.05*k]],.0085,C.le,.003);disc(on(bx,by,.005),[0,.15,1],.015*k,.007,rc,dk(rc,1.1),6,W1('chest'),{ri:.55,h:.002,th:.003})}
   if(orn>=2&&SL.back&&(SL.back.t==='cloak'||SL.back.t==='cape')&&!BPCOV&&!S.straps&&!S.band&&bt!=='tband'&&!S.dev&&S.chain!==0){/* the cloak's chain, from boss to boss */const bx=q(.094,.072),by=q(1.34,1.278);
    const N=13,w_=W1('chest');for(let i=0;i<N;i++){const f=i/(N-1),x=lerp(-bx+.014,bx-.014,f),y=by-.008-.046*(1-Math.pow(2*f-1,2)),p=on(x,y,.0046),sl_=-.046*4*(1-2*f)/(bx-.014),ca=1/Math.hypot(1,sl_),sa=sl_*ca,L=i%2?.0034:.0062;
     block(p,[ca*L,sa*L,0],[-sa*.0036,ca*.0036,0],[0,0,.0026],dk(rc,i%2?.74:1.02),w_)}}
   if(orn>=1)for(const s of[-1,1])for(const yy of[q(1.14,1.105),q(1.235,1.19)]){const p=on(s*hw(yy)*.97,yy,.004),w=W1('spine');block([p[0]+s*.007,p[1],p[2]-.014],[.006,0,0],[0,.0085,0],[0,0,.018],dk(C.le,.9),w);block([p[0]+s*.004,p[1],p[2]+.003],[.0045,0,0],[0,.0115,0],[0,0,.0045],rc,w)}}
  if(S.rivets&&ornOf(S)<1)for(const s of[-1,1])for(let i=0;i<4;i++){const y=lerp(yw+.03,yn-.05,i/3);block(on(s*hw(y)*.86,y,.004),[.0055,0,0],[0,.0055,0],[0,0,.003],kc(C,S.rvc,'tr'),W1('chest'))}
  if(ZIG&&ornOf(S)>=3&&!BPCOV&&bt!=='quilt'&&bt!=='chev'&&!S.dev){const y0=yn-.085*k,N=8,w=hw(y0)*.8,P_=[];for(let i=0;i<=N;i++){const x=-w+2*w*i/N;P_.push([x,y0+(i%2?.016:-.004)*k])}sband(on,P_,.0055,rc,.0035);const P2=P_.map(([x,y])=>[x,y-.024*k]);sband(on,P2,.0035,dk(rc,.8),.003)}
  const plk=PLK&&S.plk!==0&&bt!=='quilt'&&ornOf(S)>=1;
  if(plk){const yS=S.dev?q(1.135,1.105):q(1.16,1.125),yC=S.dev?q(1.19,1.155):q(1.255,1.21),NU=7,G2=[0,.5,1].map(v=>{const r=[];for(let j=0;j<NU;j++){const u=-1+2*j/(NU-1),au=Math.abs(u),y0_=yr0(u)+.001,y1_=lerp(yC,yS,au),y=lerp(y0_,y1_,v);r.push(on(u*hw(y)*.995,y,.0062+.0025*Math.sin(v*PI)))}return r});
   patch(G2,{c:pc,rc,ref:[0,1.22,0],rim:{r0:.012*k,r1:.014*k,c0:.011*k,c1:.011*k},h:.0045,th:.008,under:1,riv:RIV(S,rc,.045,{r1:1}),inl:INL(S,rc),tone:(r,j)=>(j<2?1.08:j<3?1.02:j<4?.97:.9)*(r===0?.9:1.02)})}
  if(S.dev)device(S.dev,on,q(1.13,1.1)+(S.devY||0)+(plk?.085:0),q(.17,.134)*(S.devK||1)*(plk?.86:1),.004,kc(C,S.devc,'dev'));
  if(S.gem)disc(on(0,q(1.32,1.26),.006),[0,.1,1],.016*k,.012,C.ac,rc,6,W1('chest'));
  /* behind: a plainer plate */
  {const Gb=[0,.5,1].map(v=>[-1,0,1].map(u=>{const y=lerp(yw,yn-.02,v),x=u*hw(y)*.94;return tpb(x,y,.011+.008*(1-Math.abs(u)))}));patch(Gb,{c:pc,rc,ref:[0,1.22,0],rim:BPCOV?{r0:.014*k,c0:.011*k,c1:.011*k}:{r0:.014*k,r1:.014*k,c0:.011*k,c1:.011*k},h:.0045,th:.009,riv:RIV(S,rc,.045,BPCOV?{r0:1,c0:1,c1:1}:null),inl:INL(S,rc),tone:(r,j)=>j%2?.92:1.04})}
  return on};
 const chest=(S)=>{let bpOn=null;PLINE=ornOf(S)>=2;PROW=ornOf(S)>=3;const C=paint(S.P),t=S.t,k=q(1,.8),cc=kc(C,S.c,t==='jerkin'?'jk':'cl'),bord=S.b===0?null:kc(C,S.b,'tr'),lin=kc(C,S.lin,'cl2'),hoodUp=SL.head&&SL.head.t==='hood',neck=hoodUp?0:(S.neck===undefined?(t==='tabard'?'cowl':0):S.neck);BPCOV=neck==='cowl'||(hoodUp&&!SL.head.short)?1:0;
  if(t==='tabard'){const yt=q(1.372,1.306),bx=q(.094,.073);
   {const XS=[-1,-.5,0,.5,1].map(u=>u*bx),YS=[yb0];for(const r of TB)if(r[0]>yb0+.02&&r[0]<yt-.01)YS.push(r[0]);YS.push(yt);
    patch(YS.map(y=>XS.map(x=>tp(x,y,.007))),{c:cc,rc:bord||cc,ref:[0,1.2,0],rim:bord?{c0:.016*k,c1:.016*k}:null,h:.0032,th:.007,inl:bord?INL(S,bord,.008,.0045):null,tone:(r,j,nr)=>((r+j)%2?.95:1.03)*(r>=nr-2?.66:r>=nr-3?.84:1)})}
   if(S.dev!==0)device(S.dev||'tree',tp,q(1.082,1.047),q(.156,.124),.0118,kc(C,S.devc,'dev'));
   for(const s of[-1,1]){{const x0=bx+.003,x1=q(.139,.106),y1_=q(1.118,1.082),XS_=[0,.34,.68,1].map(u=>s*lerp(x0,x1,u));patch([XS_.map(x=>tp(x,yb0+.002,.0055)),XS_.map(x=>tp(x,y1_,.0055))],{c:dk(kc(C,S.bc,'pl2'),1.12),rc:kc(C,S.rim,'tr'),ref:[0,1.1,0],rim:{r1:.011},h:.0035,th:.006,tone:(r,j)=>j%2?.92:1.04})}
    sband(tp,[[s*q(.128,.1),q(1.385,1.32)],[s*q(.132,.104),q(1.33,1.27)],[s*q(.13,.102),q(1.275,1.225)]],.0105,C.le,.006)}}
  else if(t==='cuirass'){bpOn=breastplate(S,C)}
  else if(t==='jerkin'){const yt=q(1.275,1.225);if(!S.plain)quiltT(cc,yb0+.004,yt,q(.056,.046));if(MD1.ON&&S.breast)bpOn=breastplate(Object.assign({},S,{breast:S.breast===1?'keel':S.breast}),C);
   else{for(const[pf,rz]of[[tp,-1],[tpb,1]])for(const sg of[-1,1])sband(pf,[[sg*q(.07,.054),yb0],[sg*q(.076,.058),q(1.14,1.1)],[sg*q(.088,.068),yt]],.0035,dk(cc,.66),.004,rz)}
   if(S.studsB){const sc_=kc(C,S.studC,'tr'),w=W1('spine');for(const pf of[tp,tpb])for(let j=0;j<4;j++){const y=lerp(yb0+.03,yt-.02,j/3),n=j%2?3:4;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*q(.052,.04);block(pf(x,y,.006),[.0058,0,0],[0,.0058,0],[0,0,.0036],sc_,wT(x,y))}}}
   if(S.yoke!==0){const XS=[-1,-.6,-.2,.2,.6,1].map(u=>u*q(.134,.104)),top=q(1.41,1.345),bot=x=>q(1.2,1.16)+.52*Math.abs(x);
    patch([XS.map(x=>tp(x,top,.009)),XS.map(x=>tp(x,(top+bot(x))/2,.0105)),XS.map(x=>tp(x,bot(x),.009))],{c:dk(cc,1.2),rc:S.yokeRim?kc(C,S.yokeRim,'tr'):dk(cc,1.5),ref:[0,1.25,0],rim:{r1:.014},h:.004,th:.008,tone:(r,j)=>j%2?.92:1.04});
    if(S.sprigs!==0)for(const s of[-1,1])sprig((u,v,off)=>tp(s*(q(.078,.06)+u),q(1.272,1.222)+v,off),.0128,C.tr,.5)}
   if(!S.straps&&!S.band){sband(tp,[[0,yb0],[0,q(1.14,1.1)],[0,q(1.2,1.16)]],.006,dk(cc,.62),.0112);if(ornOf(S)>=1){for(let i=0;i<4;i++){const y=lerp(yb0+.034,q(1.185,1.145),i/3);for(const sg of[-1,1])sband(tp,[[-sg*.017,y-.015],[sg*.017,y+.015]],.003,dk(cc,1.7),.0128)}}
    else for(let i=0;i<3;i++)block(tp(0,lerp(yb0+.03,q(1.17,1.13),i/2),.014),[.0055,0,0],[0,.0055,0],[0,0,.003],C.tr,W1('spine'))}}
  else{/* coat, robe, doublet: cloth on the trunk */
   if(S.quilt)quiltT(cc,yb0+.004,q(1.36,1.3),q(.052,.042),S.breast?q(.125,.098):S.dev?((x,y)=>{const y0=q(1.1,1.07)+(S.devY||0),kk=q(.15,.12)*(S.devK||1);return Math.abs(x)<kk*.5+.03&&y>y0-.03&&y<y0+kk*1.16+.02}):0);
   if(S.front){/* a facing down the breast: two bands of the lining's colour or the piping's, meeting at the belt */const fc=kc(C,S.front,'cl2');for(const s of[-1,1])sband(tp,[[s*q(.05,.04),q(1.4,1.335)],[s*q(.034,.028),q(1.25,1.2)],[s*.012,yb0]],.014,fc,.0045);if(S.pipe){const pc=kc(C,S.pipe,'pp');for(const s of[-1,1])sband(tp,[[s*q(.066,.052),q(1.4,1.335)],[s*q(.05,.04),q(1.25,1.2)],[s*.028,yb0]],.004,pc,.006)}}
   if(S.runes)runes(tp,-q(.05,.04),q(.05,.04),q(1.3,1.25),4,.03,kc(C,S.runes,'tr'),.006);
   if((t==='doublet'||t==='coat')&&!S.breast&&!S.dev&&S.buttons!==0&&ornOf(S)>=1){const bc_=kc(C,S.butC,'tr'),n=5;for(let i=0;i<n;i++){const y=lerp(yb0+.03,q(1.35,1.29),i/(n-1)),p=tp(0,y,.0128);rivet([p[0],p[1],p[2]],[0,0,1],.0068,bc_,p[3]);if(S.frog)sband(tp,[[-q(.052,.04),y],[q(.052,.04),y]],.0034,bc_,.012)}}
   if(S.amulet){/* a chain about the neck, a stone hanging on the breast */const ac_=kc(C,S.amulet,'tr'),yb_=q(1.3,1.245),xs=q(.064,.05),yt_=q(1.435,1.368);for(const sg of[-1,1])sband(tp,[[sg*xs,yt_],[sg*xs*.6,lerp(yt_,yb_,.55)],[0,yb_]],.0034,ac_,.0125);const p=tp(0,yb_-.014,.014);disc([p[0],p[1],p[2]],[0,.12,1],.0175,.008,C.ac,ac_,6,p[3])}
   if(S.orph&&t==='robe'){/* a worked band down the breast */const oc=kc(C,S.orph,'bd'),ec=kc(C,S.b===0?'tr':S.b,'tr'),hw_=q(.026,.02);sband(tp,[[0,q(1.4,1.335)],[0,q(1.2,1.16)],[0,yb0]],hw_,oc,.0046);for(const sg of[-1,1])sband(tp,[[sg*hw_,q(1.4,1.335)],[sg*hw_,q(1.2,1.16)],[sg*hw_,yb0]],.0036,ec,.0058);
    for(let i=0;i<4;i++){const y=lerp(yb0+.04,q(1.36,1.3),i/3),a=tp(0,y+.016,.0062),b=tp(hw_*.6,y,.0062),c_=tp(0,y-.016,.0062),d=tp(-hw_*.6,y,.0062);tri(a,b,c_,ec,[0,y,-1]);tri(a,c_,d,ec,[0,y,-1])}}
   if(S.dev&&!S.breast)device(S.dev,tp,q(1.1,1.07)+(S.devY||0),q(.15,.12)*(S.devK||1),.006,kc(C,S.devc,'tr'));
   if(S.breast){bpOn=breastplate(Object.assign({},S,{breast:S.breast===1?'keel':S.breast}),C)}
   if(S.stole){const sc=kc(C,S.stole,'bd');for(const s of[-1,1]){sband(tp,[[s*q(.09,.07),q(1.42,1.35)],[s*q(.075,.058),q(1.25,1.2)],[s*q(.07,.054),yb0]],.02,sc,.007);for(let i=0;i<3;i++)disc(tp(s*q(.078,.06),lerp(q(1.34,1.28),q(1.12,1.09),i/2),.012),[0,0,1],.011,.006,C.ac,dk(sc,.8),6,W1('chest'))}}}
  if(S.straps)xstraps(kc(C,S.strapC,'le'),kc(C,S.buckC,'tr'),bpOn,bpOn?.005:undefined);
  if(S.band)bandolier(C.le,dk(C.pl,1.5),C.tr,S.band===1?5:S.band,bpOn,bpOn?.006:undefined);
  if(MD1.ON&&(S.cross||S.baldric)){const pf=bpOn||tp,o0=bpOn?.006-.0165:0,sg=S.cross?-1:1,a=[sg*q(.13,.1),q(1.38,1.32)],b=[-sg*q(.12,.094),q(1.075,1.045)],P4=[a,[lerp(a[0],b[0],.33),lerp(a[1],b[1],.33)],[lerp(a[0],b[0],.66),lerp(a[1],b[1],.66)],b],lc_=dk(C.le,S.cross?.92:1);sband(pf,P4,.019,lc_,o0+.0165+(S.cross?.003:0));sband(pf,P4,.012,dk(lc_,1.16),o0+.0172+(S.cross?.003:0));{const t=.3,x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t),w=wT(x,y),p=pf(x,y,o0+.026+(S.cross?.003:0));block(p,[.013,0,0],[0,.012,0],[0,0,.003],kc(C,S.buckC||'tr','tr'),w);block([p[0],p[1],p[2]+.002],[.007,0,0],[0,.006,0],[0,0,.003],dk(lc_,.7),w)}}
  /* the neck */
  if(neck==='cowl'){cowl({hood:S.hoodBack===0?null:'back',c:C.cw,trim:S.cowlTrim?kc(C,S.cowlTrim,'tr'):null,clasp:S.clasp===0?null:C.tr,short:S.cowlShort})}
  else if(neck==='collar'&&t==='cuirass'&&ornOf(S)>=1)gorget(kc(C,S.colC,S.bpc||'pl'),kc(C,S.colRim||S.rim,'tr'),S)
  else if(neck==='collar')collar(kc(C,S.colC,S.c||'cl'),S.colRim===0?null:kc(C,S.colRim,'tr'),S.colH)
  else if(neck==='scarf'){const sc=kc(C,S.scarfC,'sl');cowl({c:sc,short:1});if(S.scarfEnd!==0){const w=W1('chest');patch([[tp(q(.03,.024),q(1.4,1.335),.02),tp(q(.075,.058),q(1.4,1.335),.02)],[tp(q(.036,.028),q(1.26,1.21),.016),tp(q(.086,.066),q(1.27,1.22),.016)],[tp(q(.04,.03),q(1.14,1.1),.014),tp(q(.09,.07),q(1.16,1.12),.014)]],{c:sc,ref:[0,1.25,0],th:.006,tone:(r,j)=>r%2?.9:1.04})}}
  /* skirts */
  const sk=S.skirt===undefined?(t==='tabard'?'tabard':t==='jerkin'?'points':t==='cuirass'?'tassets':t==='coat'?'coat':t==='robe'?'robe':'short'):S.skirt,sc=S.skc?kc(C,S.skc,'cl'):(t==='tabard'?mixc(cc,C.ck,.62):cc);
  if(sk==='tabard'){const yc=q(.535,.52),ys=q(.64,.625),sc2=t==='tabard'?mixc(cc,C.ck,.45):sc;
   panel(-26,26,ys+.01,{c:sc,b:bord,fl:.1,sk:-.03,lin});panel(154,206,ys+.01,{c:sc,b:bord,fl:.1,sk:.03,lin});panel(204,268,ys,{c:sc,b:bord,fl:.03,pt:-.02,lin});panel(272,336,ys,{c:sc,b:bord,fl:.03,pt:-.02,lin});
   const SL1=panel(18,68,ys,{c:sc,b:bord,fl:.094,sk:-.06,lin,row:0}),SL2=panel(112,162,ys,{c:sc,b:bord,fl:.094,sk:.06,lin,row:0}),S_=panel(62,118,yc,{c:sc2,b:bord,pt:.075,out:.016,fl:.062,bw:.1,bh:.06,lin,row:0});
   if(S.stars!==0&&bord){const star=(S2,u,v,r)=>{const a=S2(u,v-r*1.6,.003),b=S2(u+r,v,.003),c_=S2(u,v+r*1.6,.003),d=S2(u-r,v,.003);tri(a,b,c_,bord,[0,.8,0]);tri(a,c_,d,bord,[0,.8,0])};for(const[S2,u]of[[SL1,.3],[SL2,.7]]){star(S2,u,.8,.03);star(S2,u+.2*(u<.5?1:-1),.86,.02)}}
   {const sd=S.skDev===undefined?(S.dev===undefined?'tree':S.dev):S.skDev;if(sd)device(sd,(x,y,off)=>{const u=.5-x/(2*q(.086,.072));return S_(u,S_.vy(u,y),off)},q(.612,.597),q(.17,.14),.004,kc(C,S.skDevC||S.devc,'dev'))}}
  else if(sk==='points'){const yj=q(.61,.6)+(S.skLen||0),ys=q(.7,.685),O1={c:dk(sc,.96),b:bord,quilt:S.skQuilt===0?0:1,lin:dk(C.cl,.7),fl:.062,pt:.21,bw:.15,bh:.11,nq:2,mq:4},O2={c:dk(C.cl,.82),b:0,lin:dk(C.cl2,1),fl:.04};
   panel(-40,22,ys,Object.assign({sk:-.04},O2));panel(158,220,ys,Object.assign({sk:.04},O2));panel(18,87,yj,O1);panel(93,162,yj,O1);panel(216,266,yj+.03,O1);panel(274,324,yj+.03,O1)}
  else if(sk==='tassets'||sk==='ranks'){const pc=kc(C,S.tac,S.bpc||'pl'),rc=kc(C,S.rim,'tr'),y1=q(.72,.705);
   /* cloth or mail under the plates */
   if(S.under!==0){const uc=S.under==='mail'?C.ma:kc(C,S.under,'cl'),yu=q(.66,.645);for(const[a0,a1]of[[-30,30],[30,90],[90,150],[150,210],[210,270],[270,330]])panel(a0,a1,yu,{c:uc,b:S.under==='mail'?0:(S.underB?kc(C,S.underB,'tr'):0),fl:.05,pt:S.under==='mail'?-.02:0,lin:dk(uc,.6),row:0,line:0})}
   if(TS){const H_=y0s-y1,PO={c:pc,b:rc,plate:1,riv:RIV(S,rc,.04),inl:null,prim:{r1:.015,c0:.007,c1:.007},pth:.009,ptone:(r,j)=>(r===0?.92:1)*(j%2?.93:1.05)},lame=(a0,a1,t,b,out,fl,pt)=>panel(a0,a1,b,Object.assign({},PO,{y0:t,out,fl,pt:pt||0})),rk=sk==='ranks'?1:0;
    lame(72,108,y0s,y0s-H_*.4,.013,.012);lame(73,107,y0s-H_*.32,y1-.012,.022,.016,.05);
    for(const[a0,a1]of[[23,70],[110,157]]){let o=.011;for(let i=0;i<3;i++){const t=y0s-H_*.31*i,b=i<2?y0s-H_*(.37+.31*i):y1+.012;lame(a0-i*1.5,a1+i*1.5,t,b,o,.014,i===2&&rk?.03:0);o+=.0095}}
    for(const[a0,a1]of[[-17,21],[159,197]]){let o=.01;for(let i=0;i<2;i++){const t=y0s-H_*.38*i,b=i<1?y0s-H_*.46:y1+.04;lame(a0,a1,t,b,o,.016,0);o+=.011}}}
   else if(sk==='ranks'){for(const[a0,a1,yy]of[[24,62,y1+.06],[62,90,y1+.02],[90,118,y1+.02],[118,156,y1+.06],[-24,24,y1+.08],[156,204,y1+.08]])panel(a0,a1,yy,{c:pc,b:rc,plate:1,riv:RIV(S,rc,.036),inl:ornOf(S)>=3?INL(S,rc,.007,.0045):null,fl:.066,pt:.05,out:.012});
    for(const[a0,a1,yy]of[[30,76,y1+.17],[76,104,y1+.15],[104,150,y1+.17]])panel(a0,a1,yy,{c:pc,b:rc,plate:1,riv:RIV(S,rc,.036),inl:ornOf(S)>=3?INL(S,rc,.007,.0045):null,fl:.05,pt:.04,out:.024})}
   else{panel(52,89,y1,{c:pc,b:rc,plate:1,riv:RIV(S,rc,.036),inl:ornOf(S)>=3?INL(S,rc,.007,.0045):null,fl:.07,pt:.07,out:.014});panel(91,128,y1,{c:pc,b:rc,plate:1,riv:RIV(S,rc,.036),inl:ornOf(S)>=3?INL(S,rc,.007,.0045):null,fl:.07,pt:.07,out:.014});panel(8,48,y1+.08,{c:pc,b:rc,plate:1,riv:RIV(S,rc,.036),inl:ornOf(S)>=3?INL(S,rc,.007,.0045):null,fl:.07,pt:.04,out:.01});panel(132,172,y1+.08,{c:pc,b:rc,plate:1,riv:RIV(S,rc,.036),inl:ornOf(S)>=3?INL(S,rc,.007,.0045):null,fl:.07,pt:.04,out:.01})}}
  else if(sk==='strips'){const lc=kc(C,S.skc,'le');for(let i=0;i<12;i++){const a0=-45+i*30+2;if(a0>215&&a0<290)continue;panel(a0,a0+26,q(.68,.665)-(i%2?.02:0),{c:dk(lc,i%2?.9:1.04),b:bord,fl:.07,pt:.03,bw:.16,bh:.1})}
   for(const[a0,a1]of[[-30,90],[90,210],[210,330]])panel(a0,a1,q(.62,.61),{c:C.cl,b:0,fl:.03,lin:dk(C.cl,.6),y0:y0s-.002})}
  else if(sk==='coat'||sk==='long'){/* a long coat's skirts: parted before, its edges piped or bound, the facing showing at the front edges */
   const y1=S.len===undefined?q(.5,.49):S.len,pt=S.tails?.1:0,pp=S.pipe?kc(C,S.pipe,'pp'):bord,O_={c:sc,b:pp,fl:.085,lin,bw:.07,bh:.045,quilt:S.quilt&&S.skQuilt!==0?1:0,nq:2,mq:5};
   {const gp=LT1.ON&&S.gap?S.gap:0;panel(95+gp,170,y1,Object.assign({pt,sk:.02},O_));panel(10,85-gp,y1,Object.assign({pt,sk:-.02},O_))}if(LT1.ON&&S.tab){const T_=S.tab,tw=T_.w||20,TS=panel(90-tw,90+tw,T_.len===undefined?q(.45,.44):T_.len,{c:kc(C,T_.c,'cl2'),b:T_.b===0?0:(T_.b?kc(C,T_.b,'tr'):(bord||0)),pt:T_.pt||0,fl:T_.fl===undefined?.05:T_.fl,out:T_.out===undefined?-.006:T_.out,bw:.12,bh:.05});if(T_.dev&&TS){const hw_=Math.pow(Math.cos((90-tw)*DG),.8)*(BL.hw+.03);device(T_.dev,(x,y,off)=>{const u=.5-x/(2*hw_);return TS(u,TS.vy(u,y),off)},T_.devY||.62,T_.devK||.12,.004,kc(C,T_.devc,'dev'))}}{const ck_=SL.back&&SL.back.t==='cloak',fb=ck_?.02:.05,ob=ck_?-.014:0;panel(166,268,y1+.012,Object.assign({pt,fl:fb,out:ob},O_));panel(272,374,y1+.012,Object.assign({pt,fl:fb,out:ob},O_))}
   if(S.runes)for(const s of[-1,1]){const S2=s>0?[10,85]:[95,170];runes((x,y,off)=>{const p=hipR((s>0?82-x*300:98-x*300)*DG,y,.085*Math.pow(cl((y0s-y)/(y0s-y1),0,1),.8)+off);p.push(wSk(p[0],p[1],p[2]));return p},-.012,.012,lerp(y0s,y1,.5),1,.05,kc(C,S.runes,'tr'),.004,0)}}
  else if(sk==='robe'){/* a robe to the ankle: a closed skirt in folds, a band at its hem; parted before over a darker robe if asked */
   const y1=q(.13,.125),n=14,hem=S.hem===0?null:kc(C,S.hem,'bd'),hl=hem&&ornOf(S)>=2?1:0,RW=[[y0s,.152,.13,.126],[.86,.178,.152,.152],[.7,.2,.172,.176],[.5,.22,.19,.196],[.3,.238,.204,.212]].concat(hl?[[y1+.092,.2472,.2098,.2192],[y1+.078,.2482,.2106,.2202]]:[],[[y1+.05,.25,.212,.222],[y1,.254,.216,.226]]),kx=q(1,.9),
    RG=RW.map(([y,rx,rf,rb],i)=>{const v=i/(RW.length-1),r=[];for(let j=0;j<n;j++){const t=(j+.5)/n*PI2,c=Math.cos(t),s=Math.sin(t),fold=1+v*(.06*(j%2?1:-1)),x=Math.sign(c)*Math.pow(Math.abs(c),.85)*rx*kx*fold,z=Math.sign(s)*Math.pow(Math.abs(s),.85)*(s>=0?rf:rb)*kx*fold,sd=x<0?'L':'R';
      r.push([x,y,z,wSk(x,y,z)])}return r});
   const robeP=(ad,y,off)=>{let i=0;while(i<RW.length-2&&RW[i+1][0]>y)i++;const A_=RW[i],B_=RW[i+1],f=cl((A_[0]-y)/(A_[0]-B_[0]),0,1),v=(i+f)/(RW.length-1),t_=ad*DG,c=Math.cos(t_),s=Math.sin(t_),fo=1+v*(.06-.12*Math.min(1,Math.abs(ad-90)/25.7)),x=Math.sign(c)*Math.pow(Math.abs(c),.85)*(lerp(A_[1],B_[1],f)*kx*fo+(off||0)),z=Math.sign(s)*Math.pow(Math.abs(s),.85)*(lerp(s>=0?A_[2]:A_[3],s>=0?B_[2]:B_[3],f)*kx*fo+(off||0)),sd=x<0?'L':'R';return[x,y,z,wSk(x,y,z)]};
   setTrust(0);loft(RG,sc,{ref:[0,.5,0],col:(i,j)=>(i>=RW.length-2||(hl&&i===RW.length-4))&&hem?hem:dk(sc,(j%2?.84:1.07)*(i===0?.8:1)*(1-.12*i/(RW.length-1)))});
   if(S.part){/* parted before over an under-robe: a wedge of the under colour from the belt to the hem, piped down both edges */const ic=kc(C,S.part,'cl2'),pc_=S.pipe?kc(C,S.pipe,'pp'):bord,VS=[0,.2,.4,.6,.8,1],ya=y0s-.012,yb_=y1+.002,ha=v=>lerp(2.5,15,Math.pow(v,.9));
    for(let r=0;r<VS.length-1;r++){const v0=VS[r],v1=VS[r+1],ya_=lerp(ya,yb_,v0),yb2=lerp(ya,yb_,v1);for(const sg of[-1,1]){quad(robeP(90,ya_,.006),robeP(90+sg*ha(v0),ya_,.006),robeP(90+sg*ha(v1),yb2,.006),robeP(90,yb2,.006),dk(ic,(sg>0?1.04:.9)*(r===0?.8:1)),[0,ya_,0]);
      if(pc_)quad(robeP(90+sg*(ha(v0)-1.6),ya_,.0085),robeP(90+sg*(ha(v0)+1.6),ya_,.0085),robeP(90+sg*(ha(v1)+1.6),yb2,.0085),robeP(90+sg*(ha(v1)-1.6),yb2,.0085),pc_,[0,ya_,0])}}}
   {const I=RG[RG.length-1].map(p=>[p[0]*.95,p[1]+.004,p[2]*.95,p[3]]);loft([RG[RG.length-1],I],dk(sc,.4),{ref:[0,1,0]})}setTrust(1);
   if(S.runes||S.braid){const rr=RW[RW.length-2];for(let j=0;j<n;j+=1){const t=(j+1)/n*PI2;if(Math.sin(t)<-.2)continue;const a=RG[RG.length-2][j],b=RG[RG.length-2][(j+1)%n],m=[(a[0]+b[0])/2*1.012,y1+.028,(a[2]+b[2])/2*1.012],dx=nrm([b[0]-a[0],0,b[2]-a[2]]),w=a[3],rc_=kc(C,S.runes===1?'tr':S.runes,'tr');if(S.runes==='braid'||S.braid){for(const e of[-.022,.022]){const c0=[m[0]+dx[0]*e,m[1],m[2]+dx[2]*e];tri([c0[0],c0[1]+.016,c0[2],w],[c0[0]+dx[0]*.02,c0[1],c0[2]+dx[2]*.02,w],[c0[0]-dx[0]*.02,c0[1],c0[2]-dx[2]*.02,w],kc(C,S.braid||'tr','tr'),[0,y1,0]);tri([c0[0],c0[1]-.016,c0[2],w],[c0[0]-dx[0]*.02,c0[1],c0[2]-dx[2]*.02,w],[c0[0]+dx[0]*.02,c0[1],c0[2]+dx[2]*.02,w],kc(C,S.braid||'tr','tr'),[0,y1,0])}continue}
     quad([m[0]-dx[0]*.004,m[1]-.016,m[2]-dx[2]*.004,w],[m[0]+dx[0]*.004,m[1]-.016,m[2]+dx[2]*.004,w],[m[0]+dx[0]*.004,m[1]+.016,m[2]+dx[2]*.004,w],[m[0]-dx[0]*.004,m[1]+.016,m[2]-dx[2]*.004,w],rc_,[0,y1,0]);quad([m[0],m[1]+.004,m[2],w],[m[0]+dx[0]*.014,m[1]+.014,m[2]+dx[2]*.014,w],[m[0]+dx[0]*.014,m[1]+.019,m[2]+dx[2]*.014,w],[m[0],m[1]+.009,m[2],w],rc_,[0,y1,0])}}
   if(S.orph&&!S.part&&!S.panel){const oc=kc(C,S.orph,'bd'),ec=kc(C,S.b===0?'tr':S.b,'tr'),VS=[0,.2,.4,.6,.8,1],ya=y0s-.012,yb_=y1+.052,ha=v=>lerp(7.5,6.2,v);setTrust(0);
    for(let r=0;r<5;r++){const ya_=lerp(ya,yb_,VS[r]),yb2=lerp(ya,yb_,VS[r+1]),h0=ha(VS[r]),h1=ha(VS[r+1]);quad(robeP(90-h0,ya_,.0062),robeP(90+h0,ya_,.0062),robeP(90+h1,yb2,.0062),robeP(90-h1,yb2,.0062),dk(oc,r%2?.94:1.04),[0,ya_,0]);
     for(const sg of[-1,1])quad(robeP(90+sg*(h0-.9),ya_,.0082),robeP(90+sg*(h0+.9),ya_,.0082),robeP(90+sg*(h1+.9),yb2,.0082),robeP(90+sg*(h1-.9),yb2,.0082),ec,[0,ya_,0]);
     const ym_=(ya_+yb2)/2,hm=(h0+h1)/2*.56;tri(robeP(90,ym_+.022,.0084),robeP(90+hm,ym_,.0084),robeP(90,ym_-.022,.0084),ec,[0,ym_,0]);tri(robeP(90,ym_+.022,.0084),robeP(90,ym_-.022,.0084),robeP(90-hm,ym_,.0084),ec,[0,ym_,0])}setTrust(1)}
   if(S.panel){/* a long panel before, to a point */panel(66,114,q(.3,.29),{c:kc(C,S.panel,'pn'),b:bord,pt:.09,fl:.12,out:.022,bw:.1,bh:.05})}
   if(S.over){/* an over-robe cut in long points */const oc=kc(C,S.over,'cl2'),yy=q(.46,.45);for(const[a0,a1]of(SL.back&&SL.back.t==='cloak'?[[-14,30],[30,84],[96,150],[150,194]]:[[-40,30],[30,84],[96,150],[150,220],[220,268],[272,320]]))panel(a0,a1,yy,{c:oc,b:bord,pt:.16,fl:.13,out:.02,bw:.09,bh:.06})}}
  else if(sk==='short'){const y1=q(.82,.8)-(S.skLen||0);for(const[a0,a1]of[[-30,30],[30,88],[92,150],[150,210],[210,268],[272,330]])panel(a0,a1,y1,{c:sc,b:bord,fl:.06,pt:S.skPt||0,lin,bw:.1,bh:.14,quilt:S.quilt?1:0,nq:2,mq:2});
   if(S.skDev)device(S.skDev,(x,y,off)=>{const p=hipR((90-x*320)*DG,y,.05+off);p.push(wSk(p[0],p[1],p[2]));return p},q(.84,.82),q(.11,.09),.004,kc(C,S.devc,'tr'))}};

 /* ================= the belt ================= */
 const belt=(S)=>{const C=paint(S.P),d=.017,b0=BL.y0-.014,b1=BL.y1+.014,ym=(b0+b1)/2,w=W2('spine','hips',.4),t=S.t||'h',z=BL.rf+d+.004,lc=kc(C,S.c,t==='sash'?'bd':'le'),
   at=(deg,g)=>{const a=deg*DG,c=Math.cos(a),sn=Math.sin(a),rx=BL.hw+d+g,rz=(sn>=0?BL.rf:BL.rb)+d+g,p=[Math.sign(c)*Math.pow(Math.abs(c),.8)*rx,ym,Math.sign(sn)*Math.pow(Math.abs(sn),.8)*rz],n=nrm([c/rx,0,sn/rz]);return{p,n,t:[-n[2],0,n[0]]}};
  if(t==='sash'){/* a broad sash of cloth wound twice, knotted at one hip, its two ends hanging */
   loft([[b0-.012,d-.012],[b0,d+.004],[ym-.004,d+.008],[ym+.004,d+.002],[b1,d+.006],[b1+.012,d-.012]].map(([y,dd])=>ring(12,0,y,0,BL.hw+dd,BL.rf+dd,wT,{rb:BL.rb+dd,e:.8})),lc,{col:(i,j)=>dk(lc,i===2?.7:(i%2?.94:1.06))});
   const{p,n,t:tt}=at(S.knot||42,.006);block(add(p,mul(n,.012)),mul(tt,.022),[0,.024,0],mul(n,.014),dk(lc,1.08),w,{top:.8});
   for(const[da,L]of[[-4,.26],[5,.2]]){const a0=(S.knot||42)+da,S2=panel(a0-5,a0+5,ym-L,{c:lc,b:S.sashB?kc(C,S.sashB,'tr'):0,fl:.03,pt:-.03,out:.03,bw:.2,bh:.12,y0:ym,line:0});
    if(ornOf(S)>=1){const b=S2(.5,1,.004);block([b[0],b[1]-.02,b[2]],[.011,0,0],[0,.02,0],[0,0,.008],kc(C,S.sashB,'tr'),b[3],{top:.35})}}}
  else if(t==='cord'){/* a braided cord: two strands, a tassel hanging */
   for(const[dy,k_]of[[-.012,1.06],[.012,.9]])loft([-.011,-.004,.004,.011].map((e,i)=>ring(12,0,ym+dy+e,0,BL.hw+d+(i%3?.012:.004),BL.rf+d+(i%3?.012:.004),wT,{rb:BL.rb+d+(i%3?.012:.004),e:.8})),lc,{col:(i,j)=>dk(lc,k_*(j%2?.8:1.1))});
   const{p,n,t:tt}=at(S.knot||60,.01);block(add(p,mul(n,.008)),mul(tt,.014),[0,.02,0],mul(n,.012),lc,w);block(add(p,add([0,-.07,0],mul(n,.012))),mul(tt,.009),[0,.05,0],mul(n,.008),dk(lc,.86),w,{top:1.5})}
  else{loft([[b0-.004,d-.012],[b0+.004,d],[b0+.011,d+.003],[b0+.016,d],[b1-.016,d],[b1-.011,d+.003],[b1-.004,d],[b1+.004,d-.012]].map(([y,dd])=>ring(12,0,y,0,BL.hw+dd,BL.rf+dd,wT,{rb:BL.rb+dd,e:.8})),lc,{col:i=>i===1||i===5?dk(lc,1.14):i===0||i===6?dk(lc,.74):null});
   const bk=kc(C,S.buckC,t==='m'?'pl':'tr');
   if(t==='m'){const bc=S.buckC?bk:dk(C.pl,1.3),a=q(.047,.04),b=q(.04,.035),tt=.0095,dz=.01;for(const[dx,dy,bx,by]of[[0,b-tt,a,tt],[0,-b+tt,a,tt],[-a+tt,0,tt,b-2*tt],[a-tt,0,tt,b-2*tt]])block([dx,ym+dy,z+.004],[bx,0,0],[0,by,0],[0,0,dz],bc,w,{c1:dk(bc,1.1)});
    block([.006,ym,z+.012],[a*.72,0,0],[0,.0052,0],[0,0,.004],dk(bc,.9),w);block([-a*.2,ym,z+.004],[a*.62,0,0],[0,b*.56,0],[0,0,.006],dk(lc,.86),w)}
   else{const hxg=(r1,r2,zz)=>{const r=[];for(let k=0;k<6;k++){const a=k*PI/3;r.push([Math.cos(a)*r1,ym+Math.sin(a)*r2,zz,w])}return r};
    loft([hxg(.06,.052,z-.004),hxg(.06,.052,z+.012),hxg(.037,.031,z+.012),hxg(.037,.031,z)],bk,{col:i=>i===1?dk(bk,1.06):dk(bk,.74),ref:[0,ym,z-.05]});
    block([0,ym,z+.006],[.037,0,0],[0,.0066,0],[0,0,.0052],dk(bk,.9),w);block([0,ym,z+.001],[.03,0,0],[0,.027,0],[0,0,.002],dk(lc,.6),w)}
   if(S.gem)disc([0,ym,z+.016],[0,0,1],.016,.01,C.ac,dk(bk,.9),6,w)}
  const pouch=(deg,sw,sh_,sd)=>{const{p,n,t:tt}=at(deg,.004),c0=add(p,add([0,-sh_*.9,0],mul(n,sd))),pc=C.le;
   block(c0,mul(tt,sw),[0,sh_,0],mul(n,sd),dk(pc,.9),w,{top:.9});block(add(c0,add([0,sh_*.5,0],mul(n,.004))),mul(tt,sw*1.06),[0,sh_*.56,0],mul(n,sd+.002),dk(pc,1.08),w,{c0:dk(pc,.6)});
   block(add(c0,add([0,-sh_*.02,0],mul(n,sd+.006))),mul(tt,.007),[0,.008,0],mul(n,.003),C.tr,w);block(add(p,add([0,.004,0],mul(n,.006))),mul(tt,sw*.3),[0,(b1-b0)*.56,0],mul(n,.006),dk(pc,.76),w)};
  const stud=(deg)=>{const{p,n,t:tt}=at(deg,.002);block(add(p,mul(n,.003)),mul(tt,.0062),[0,.0062,0],mul(n,.003),C.tr,w)};
  for(const pd of S.pouch===undefined?(t==='h'?[38,142]:t==='m'?[36]:[]):S.pouch)pouch(pd,pd<90?.044:.042,pd<90?.05:.046,.022);
  if(t==='h'||t==='m')for(const sd of S.studs||[66,114,-14,194])stud(sd);
  if(S.strap2===undefined?(t==='h'||t==='m'):S.strap2){const N=7,pts=[],sc=dk(C.le,1.04);for(let i=0;i<=N;i++){const u=i/N,deg=lerp(168,6,u),a=deg*DG,y=ym-.012-.092*Math.pow(u,1.15),g=.03+.014*u+(S.strapOut||0),c=Math.cos(a),sn=Math.sin(a),rx=BL.hw+.014+g,rz=BL.rf+.014+g;pts.push([Math.sign(c)*Math.pow(Math.abs(c),.8)*rx,y,Math.pow(Math.abs(sn),.8)*rz])}
   setTrust(0);for(let i=0;i<N;i++){const a=pts[i],b=pts[i+1],hw=.0135,wa=wT(a[0],a[1]),wb=wT(b[0],b[1]),ref=[0,a[1],0];
    quad([a[0],a[1]+hw,a[2],wa],[b[0],b[1]+hw,b[2],wb],[b[0],b[1]-hw,b[2],wb],[a[0],a[1]-hw,a[2],wa],i%2?dk(sc,1.08):sc,ref);
    quad([a[0],a[1]-hw,a[2],wa],[b[0],b[1]-hw,b[2],wb],[b[0]*.985,b[1]-hw-.002,b[2]*.975,wb],[a[0]*.985,a[1]-hw-.002,a[2]*.975,wa],dk(sc,.6),[0,a[1]+.3,0])}setTrust(1);
   const m=pts[5],wm=wT(m[0],m[1]),nn=nrm([m[0],0,m[2]]),tt_=[-nn[2],0,nn[0]];block(add(m,mul(nn,.004)),mul(tt_,.013),[0,.019,0],mul(nn,.005),t==='m'?dk(C.pl,1.3):C.tr,wm);block(add(m,mul(nn,.006)),mul(tt_,.007),[0,.012,0],mul(nn,.005),dk(sc,.7),wm)}
  if((t==='h'||t==='m')&&S.tail!==0&&ornOf(S)>=1){/* the belt's end hangs beside the buckle, tipped with metal; a keeper holds it */
   const tc=t==='m'&&!S.buckC?dk(C.pl,1.3):kc(C,S.buckC,t==='m'?'pl':'tr'),{p,n,t:tt}=at(72,.006),P_=(dy,o_,hw)=>[1,-1].map(sg=>{const v=add(p,add([0,dy,0],add(mul(n,o_),mul(tt,hw*sg))));return[v[0],v[1],v[2],wSk(v[0],v[1])]}),
    T0=P_(.012,.008,.0115),T1=P_(-.07,.04,.0115),T2=P_(-.15,.076,.0115),T3=P_(-.172,.084,.011),T4=P_(-.192,.09,.004);
   setTrust(0);quad(T0[0],T0[1],T1[1],T1[0],dk(lc,1.06),[0,ym,0]);quad(T1[0],T1[1],T2[1],T2[0],dk(lc,.94),[0,ym,0]);quad(T2[0],T2[1],T3[1],T3[0],tc,[0,ym,0]);quad(T3[0],T3[1],T4[1],T4[0],dk(tc,.8),[0,ym,0]);setTrust(1);
   const kp=at(106,.004);block(add(kp.p,mul(kp.n,.006)),mul(kp.t,.0055),[0,(b1-b0)*.56,0],mul(kp.n,.006),dk(lc,.66),w)}
  if(S.scroll){/* a scroll case slung at the hip */const{p,n,t:tt}=at(S.scroll===1?140:S.scroll,.02),w=wHang(p),c0=add(p,add([0,-.07,0],mul(n,.018))),ax=nrm(add(mul(tt,.92),[0,.4,0])),u=nrm(cross(ax,n)),v=cross(ax,u),rg=(e,r)=>{const o_=[];for(let j=0;j<6;j++){const a=j/6*PI2,q_=add(add(c0,mul(ax,e)),add(mul(u,Math.cos(a)*r),mul(v,Math.sin(a)*r)));q_.push(w);o_.push(q_)}return o_};
   loft([rg(-.078,.015),rg(-.064,.0195),rg(-.052,.0165),rg(.052,.0165),rg(.064,.0195),rg(.078,.015)],dk(C.le,1.12),{cap0:1,cap1:1,col:(i,j)=>i===0||i===4?C.tr:i===1||i===3?dk(C.tr,.78):(j%2?dk(C.le,.95):null)});block(add(p,add([0,-.03,0],mul(n,.012))),mul(tt,.004),[0,.032,0],mul(n,.004),dk(C.le,.8),w)}
  if(S.book){/* a book hung from the belt by a strap: boards, a spine, pages between, metal at the corners and a stone on the board */
   const{p,n,t:tt}=at(S.book===1?140:S.book,.02),w=wHang(p),sn_=Math.sin(.2),cs_=Math.cos(.2),bx=add(mul(tt,cs_),[0,sn_,0]),by=add(mul(tt,-sn_),[0,cs_,0]),c0=add(p,add([0,-.094,0],mul(n,.024))),cv=kc(C,S.bookC,'le2'),pg=col('#e2d6b8',0,.02),B_=(c,hx_,hy_,hz_,cf)=>block(c,mul(bx,hx_),mul(by,hy_),mul(n,hz_),cf,w);
   B_(c0,.034,.046,.011,pg);B_(add(c0,mul(n,.0125)),.038,.05,.0028,cv);B_(add(c0,mul(n,-.0125)),.038,.05,.0028,dk(cv,.8));B_(add(c0,mul(bx,-.0365)),.0042,.05,.0155,dk(cv,.86));B_(add(c0,mul(bx,.0372)),.0026,.011,.0162,C.tr);
   for(const sx of[-1,1])for(const sy of[-1,1])B_(add(c0,add(mul(n,.0158),add(mul(bx,sx*.0305),mul(by,sy*.0425)))),.0075,.0075,.0012,C.tr);
   {const cg=add(c0,mul(n,.0156));disc([cg[0],cg[1],cg[2]],n,.0125,.005,C.ac,C.tr,6,w)}block(add(p,add([0,-.034,0],mul(n,.013))),mul(tt,.0055),[0,.03,0],mul(n,.004),dk(C.le,.8),w)}
  if(S.flask){/* a leather flask */const{p,n}=at(S.flask===1?146:S.flask,.02),w=wHang(p),c0=add(p,add([0,-.08,0],mul(n,.014)));loft([[.05,.007],[.036,.008],[.022,.02],[-.01,.026],[-.036,.022],[-.046,.012]].map(([dy,r])=>ring(6,c0[0],c0[1]+dy,c0[2],r,r*.8,w)),dk(C.le2,1.25),{cap0:1,cap1:1,col:(i,j)=>i===0?C.dev:(j%2?dk(C.le2,1.05):null)});block(add(c0,[0,.064,0]),[.006,0,0],[0,.014,0],[0,0,.006],dk(C.le,.8),w)}
  if(S.knives){for(let i=0;i<3;i++){const a=(112+i*12)*DG,c=Math.cos(a),sn=Math.sin(a),rx=BL.hw+.04,rz=BL.rf+.04,p=[Math.sign(c)*Math.pow(Math.abs(c),.8)*rx,ym-.05-i*.004,Math.pow(sn,.8)*rz],n=nrm([c/rx,0,sn/rz]),tt=[-n[2],0,n[0]],w=wHang(p);
    block(p,mul(tt,.008),[0,.034,0],mul(n,.007),dk(C.le,.74),w);block(add(p,[0,-.082,0]),mul(tt,.0085),[0,.05,0],mul(n,.0035),dk(C.pl,1.6),w,{top:.25});block(add(p,[0,-.03,0]),mul(tt,.013),[0,.0045,0],mul(n,.008),C.tr,w);block(add(p,[0,.012,0]),mul(tt,.011),[0,.009,0],mul(n,.009),dk(C.le,1.1),w)}}
  if(S.dagger){const{p,n,t:tt}=at(S.dagger===1?126:S.dagger,.02),w=wHang(p),c0=add(p,[0,-.1,0]);block(c0,mul(tt,.012),[0,.1,0],mul(n,.008),dk(C.le,.8),w,{top:1.5});block(add(c0,[0,.115,0]),mul(tt,.028),[0,.006,0],mul(n,.008),C.tr,w);block(add(c0,[0,.15,0]),mul(tt,.008),[0,.03,0],mul(n,.007),dk(C.le,.6),w);block(add(c0,[0,-.104,0]),mul(tt,.009),[0,.01,0],mul(n,.007),C.tr,w)}
  if(S.roundPouch){const{p,n}=at(S.roundPouch===1?62:S.roundPouch,.02),w=wHang(p),c0=add(p,add([0,-.085,0],mul(n,.012)));const pc_=dk(C.le,1.12);loft([[.05,.017],[.036,.011],[.026,.013],[.008,.034],[-.02,.036],[-.04,.016]].map(([dy,r])=>ring(6,c0[0],c0[1]+dy,c0[2],r,r,w)),pc_,{cap0:1,cap1:1,col:(i,j)=>i<=1?dk(pc_,j%2?.8:.92):dk(pc_,(j%2?.9:1.05)*(i>=3?.84:1))});
   loft([[.034,.0135],[.028,.0135]].map(([dy,r])=>ring(6,c0[0],c0[1]+dy,c0[2],r,r,w)),C.tr,{});block(add(c0,add([0,.02,0],mul(n,.016))),[.003,0,0],[0,.012,0],[0,0,.003],C.tr,w,{top:.5})}};

 /* ================= arms: the sleeve's stuff, the shoulder, the forearm and hand ================= */
 const arms=()=>{const ch=o5('chest'),sh=o5('sh'),hn=o5('hands');
  for(const s of[-1,1]){const L=s<0?'L':'R',S=R['arm'+L],E=R['fore'+L],Wr=R['hand'+L],d1=nrm(sub(E,S)),d2=nrm(sub(Wr,E)),l1=len(sub(E,S)),l2=len(sub(Wr,E)),wa=W1('arm'+L),wf=W1('fore'+L),k=q(1,.8);
   const A1=frame(S,d1,[0,0,1],s>0),A2=frame(E,d2,[0,0,1],s>0),pa=sh&&(sh.t==='pauld'||sh.t==='roundel'),nl=pa?(sh.lames===undefined?2:sh.lames):0,tL=nl===3?.15:nl===2?.15:nl===1?.09:pa?.03:(sh?.1:0);
   /* the sleeve */
   if(ch&&(ch.sl==='mail'||ch.sl==='quilt'||ch.sl==='scale')){const C=paint(ch.P),qu=ch.sl==='quilt',scl=ch.sl==='scale',MT=qu?[1.36,.98,.7,1.1]:scl?[1.2,1.08,.6,.92]:MAIL_MT,n=qu?7:scl?7:MAIL_N,st=360/n,r0=q(.07,.051),dt=(qu?.027:scl?.03:MAIL_DT)*k,i0_=Math.max(0,Math.round(tL*k/dt)-1),nr=Math.floor((l1-.004)/dt),pt=(i,j,rr)=>arcRow(A1,i*dt,rr,rr,(j+(i%2)*.5)*st,(j+(i%2)*.5)*st,0,wa)[0],rA=i=>lerp(r0,r0*.9,i/nr),ref=E,rise=qu?.008:scl?.007:.0048;
    for(let i=i0_+1;i<nr;i++)for(let j=0;j<n;j++){const o_=i%2?1:0,lf=pt(i,j,rA(i)),rt=pt(i,j+1,rA(i)),tp_=pt(i-1,j+o_,rA(i-1)),bt=pt(i+1,j+o_,rA(i+1)),cn=arcRow(A1,i*dt+(scl?dt*.3:0),rA(i)+rise,rA(i)+rise,(j+.5+o_*.5)*st,(j+.5+o_*.5)*st,0,wa)[0];
     tri(tp_,rt,cn,dk(C.ma,MT[0]),ref);tri(rt,bt,cn,dk(C.ma,MT[1]),ref);tri(bt,lf,cn,dk(C.ma,MT[2]),ref);tri(lf,tp_,cn,dk(C.ma,MT[3]),ref)}}
   else if(ch&&ch.sl==='puff'){const C=paint(ch.P),sc=kc(C,ch.slc,'sl'),s2=kc(C,ch.puffC,'cl2'),rr=[[.0,.064],[.03,.084],[.09,.09],[.15,.082],[.185,.06]];loft(rr.map(([t,r],i)=>arcRow(A1,t*k+tL*.3,r*k,r*k,-180,180,8,wa,{m:(ad,j)=>1+(j%2?.05:-.03)*(i>0&&i<4?1:0)})),sc,{open:1,ref:add(S,mul(d1,.1)),col:(i,j)=>j%2?dk(s2,1.1):dk(sc,1.04)});strap(A1,.19*k+tL*.3,.064*k,.064*k,.012,kc(C,ch.b,'tr'),wa)}
   if(ch&&ch.bell){/* a wide sleeve's mouth at the wrist */const C=paint(ch.P),sc=kc(C,ch.slc,ch.c||'cl'),r0=q(.05,.038);plateA(A2,[[l2*.25,r0+.004,r0+.004,-180,180],[l2*.7,r0+.026,r0+.03,-180,180],[l2+.01,r0+.05,r0+.058,-180,180,1]],8,sc,wf,{sl:ad=>ch.bell===2?.07*Math.max(0,-Math.sin(ad*DG)):0,th:.004,under:1,uc:dk(kc(C,ch.lin,'cl2'),1),rim:ch.b===0?null:{t1:1,w:.014,h:.003,c:kc(C,ch.b,'tr')},tone:(r,j)=>j%2?.88:1.05})}
   if(ch&&(!ch.sl||ch.sl==='cloth')&&ch.armband!==0&&(ch.armband||(ornOf(ch)>=3&&ch.b))){/* a band of trim about the upper arm of a cloth sleeve */const C=paint(ch.P),ac_=kc(C,ch.armband&&ch.armband!==1?ch.armband:ch.b,'tr'),r=q(.063,.048),t0=Math.max(.2*k,tL*k+.045);strap(A1,t0,r,r*.98,.0095,ac_,wa);strap(A1,t0+.024*k,r*.98,r*.97,.004,ac_,wa)}
   if(LT1.ON&&ch&&ch.half){/* a short over-sleeve to the elbow */const C=paint(ch.P),hc=kc(C,ch.half,'cl'),tc=ch.halfB===0?null:kc(C,ch.halfB||'tr','tr'),r0=q(.074,.056);plateA(A1,[[tL*k*.5,r0+.008,r0+.008,-180,180],[l1*.5,r0+.004,r0+.004,-180,180],[l1*.84,r0+.009,r0+.009,-180,180]],10,hc,wa,{th:.004,rim:tc?{t1:1,w:.015*k,h:.004,c:tc}:null,tone:(r,j)=>j%2?.9:1.04})}
   /* the shoulder */
   if(sh){const hr_=MD1.ON&&sh.cape&&!sh.cape.vf&&MD1.HR!==0,C=paint(sh.P),t=sh.t,rc=kc(C,sh.rim,'tr'),CR=kc(C,sh.roof,'pl'),ks=k*(sh.k||SH_K),wr=W2('arm'+L,'chest',.3),Wb=p=>[S[0]+s*p[0]*ks,S[1]+p[1]*ks,S[2]+p[2]*ks,wr],rf_=[S[0]+s*.04*k,S[1]-.05*k,S[2]];
    if(t==='pauld'){const fin=(sh.fin===undefined?1:sh.fin)*FIN_K,fw=sh.finW===undefined?1:sh.finW,fh=(sh.finH||0),fo=sh.finOut||0,tu=sh.tipUp||0,tl=sh.tipL||0,dome=1-cl(fin,0,1),
      RI=[[-.012,.006,.102],[-.022,lerp(.07,.104,fin)+fh*.4,.058],[-.006+fo,lerp(.096,.176,fin)+fh,-.004],[-.022,lerp(.07,.104,fin)+fh*.4,-.066],[-.012,.006,-.110]],
      RR=[[.042,-.010,.116],[.036,.092,.068],[.044,.130,-.004],[.036,.092,-.076],[.042,-.010,-.124]],
      RM=[[.100,-.002,.104],[.096,.070,.058],[.102,.096+dome*.012,-.004],[.096,.070,-.066],[.100,-.002,-.112]],
      RT=[[.152+tl*.6,.016+tu*.6,.05-tl*.2],[.166+tl*.8,.034+tu*.8,.026-tl*.1],[.182+tl,.04+tu,-.004],[.166+tl*.8,.034+tu*.8,-.034+tl*.1],[.152+tl*.6,.016+tu*.6,-.058+tl*.2]];
     if(sh.flat){for(const rr of[RR,RM]){rr[1][1]-=.02;rr[2][1]-=.034;rr[3][1]-=.02}for(const p of RT){p[1]-=.034;p[0]-=.018}for(const j of[1,2,3])RI[j][1]*=.66}
     for(let j=0;j<5;j++)for(let c_=0;c_<3;c_++)RR[j][c_]=lerp(RI[j][c_],RR[j][c_],c_===0?fw:lerp(1,fw,.5));
     if(SHR){for(const p of RT){p[0]*=SHX;p[1]-=SHD}for(const p of RM){p[0]*=lerp(1,SHX,.5);p[1]-=SHD*.4}}
     if(PKP&&!sh.flat){RM[2][1]+=.017*PKP;RM[2][0]+=.004*PKP;RT[2][1]+=.012*PKP;RT[2][0]+=.008*PKP}
     if(!hr_)patch([RI,RR,RM,RT].map(r=>r.map(Wb)),{c:CR,rc,ref:rf_,rim:{r0:FIN_RIM?(sh.rw||.03)*ks*FIN_RIM:-1,r1:(sh.rw||.03)*ks*RW_K,c0:(sh.rw||.03)*1.2*ks*RW_K,c1:(sh.rw||.03)*1.2*ks*RW_K},h:.0085*TH_K,th:.02*TH_K,under:1,riv:RIV(sh,rc,.034,{r1:1,c0:1,c1:1}),inl:INL(sh,rc,.008,.005),tone:(r,j)=>[1.1,.98,.9,.8,.76][Math.min(4,Math.max(0,j-1))]*(r%2?.94:1.03),rtone:(r,j)=>r===0?(sh.finT||1):1});
     if(CAP&&fin>.35&&!sh.flat){const md=(a,b,f)=>a.map((v,i)=>lerp(v,b[i],f)),U_=p=>[p[0]+.007,p[1]+.017,p[2]*.94],C0=RI.map(U_),C1=RR.map(U_),C2=RR.map((p,j)=>U_(md(p,RM[j],.62)));
      patch([C0,C1,C2].map(r=>r.map(Wb)),{c:dk(CR,1.08),rc,ref:rf_,rim:{r0:-1,r1:(sh.rw||.03)*ks*RW_K,c0:(sh.rw||.03)*ks,c1:(sh.rw||.03)*ks},h:.0085*TH_K,th:.016*TH_K,under:1,riv:RIV(sh,rc,.03,{r1:1}),inl:INL(sh,rc,.007,.004),tone:(r,j)=>[1.12,1.02,.92,.84,.8][Math.min(4,Math.max(0,j-1))]*(r%2?.95:1.03)})}
     if(sh.lugs!==0&&!hr_)for(const z of[.11,-.118]){const c0=Wb([.016,.008,z]),sg=Math.sign(z);block(c0,[s*.023*k,0,0],[0,.021*k,0],[0,0,.012*k],rc,wr,{c1:dk(rc,1.06)});block([c0[0],c0[1],c0[2]+sg*.014*k],[s*.0095*k,0,0],[0,.0095*k,0],[0,0,.004*k],dk(C.pl2,.8),wr)}
     if(sh.studs&&!hr_){const GR=[RR,RM,RT].map(r=>r.map(Wb));for(const[i,j]of[[0,1],[1,1],[0,3],[1,3]]){const p=GR[i][j],n=nrm(sub(p,rf_));block([p[0]+n[0]*.006+s*.02*k,p[1]+n[1]*.006-.012,p[2]+n[2]*.006],[.007,0,0],[0,.007,0],[0,0,.007],rc,wr)}}
     if((sh.mark||sh.boss)&&!hr_){const GR=[RR,RM,RT].map(r=>r.map(Wb));for(const fb of[0,1]){const cj=j=>fb?4-j:j,mc=kc(C,sh.markC,'tr'),
        pt=(u,v)=>{const i=Math.min(1,Math.max(0,Math.floor(u))),j=Math.min(1,Math.max(0,Math.floor(v))),fu=u-i,fv=v-j,a=GR[i][cj(j)],b=GR[i+1][cj(j)],c_=GR[i+1][cj(j+1)],d=GR[i][cj(j+1)],p=[0,1,2].map(q_=>lerp(lerp(a[q_],b[q_],fu),lerp(d[q_],c_[q_],fu),fv));
          let n=nrm(cross(sub(c_,a),sub(d,b)));if(dot(n,sub(p,rf_))<0)n=mul(n,-1);return[p[0]+n[0]*.0045,p[1]+n[1]*.0045,p[2]+n[2]*.0045,wr]},
        bar=(u0,v0,u1,v1,hw)=>{const du=u1-u0,dv=v1-v0,l=Math.hypot(du,dv)||1,nu=-dv/l*hw,nv=du/l*hw,N=3;for(let q_=0;q_<N;q_++){const f0=q_/N,f1=(q_+1)/N,ua=u0+du*f0,va=v0+dv*f0,ub=u0+du*f1,vb=v0+dv*f1;quad(pt(ua-nu,va-nv),pt(ub-nu,vb-nv),pt(ub+nu,vb+nv),pt(ua+nu,va+nv),mc,rf_)}},
        leaf=(u,v,hu,hv)=>{const a=pt(u,v+hv),b=pt(u+hu,v),c_=pt(u,v-hv),d=pt(u-hu,v);tri(a,b,c_,mc,rf_);tri(a,c_,d,mc,rf_)};
       if(sh.mark){bar(.2,1.72,.72,.82,.1);bar(.72,.82,1.24,1.6,.1);leaf(.72,1.5,.15,.34)}
       if(sh.boss){leaf(.74,1.2,.2,.3);leaf(.74,1.2,.34,.1)}}}}
    else if(t==='roundel'){/* a round (or many-sided) plate on the point of the shoulder */
     const c0=Wb([.092,.01,.004]),nn=[s*.9,.36,.24];disc(c0,nn,(sh.r||.116)*k,.034,CR,rc,sh.sides||10,wr,{ri:.76,h:.008,th:.016,a0:PI/(sh.sides||10)});
     if(sh.boss!==0)disc(add(c0,mul(nrm(nn),.032)),nn,.03*k,.014,rc,dk(rc,1.1),6,wr,{ri:.6,h:.003,th:.004})}
    /* lames under it: each a short cone that flares to its lower edge, longest at the outer side */
    if(pa&&nl){const LT=SHR&&SLT?(nl===3?[[-.004,.055,.09,.086,.112,.098,120,.048],[.042,.095,.098,.092,.118,.1,117,.052],[.082,.132,.104,.096,.122,.102,114,.054]]:nl===2?[[-.004,.07,.09,.086,.114,.1,120,.052],[.058,.128,.1,.094,.122,.104,116,.058]]:[[-.004,.09,.09,.086,.118,.1,120,.056]]):nl===3?[[-.004,.05,.086,.083,.134,.104,118,.052],[.05,.092,.082,.08,.12,.096,114,.05],[.094,.13,.077,.075,.106,.088,110,.048]]:nl===2?[[-.004,.064,.086,.083,.132,.104,118,.064],[.066,.126,.08,.078,.11,.091,113,.06]]:[[-.004,.07,.086,.083,.126,.1,118,.06]],lc=sh.lc||['pl','en'];
     LT.forEach(([t0,t1,rv0,rf0,rv1,rf1,sp,amp],i)=>{const cc=kc(C,lc[Math.min(i,lc.length-1)],'pl'),last=i===LT.length-1,ww=W2('arm'+L,'chest',nl===3?[.45,.75,1][i]:nl===2?[.6,1][i]:.8),a_=amp*(sh.lameAmp||1);
      const kL=SHR?k*LK:ks,dT=hr_?MD1.LT:0;t0+=dT;t1+=dT;plateA(A1,[[t0*kL,rv0*kL,rf0*kL,-sp,sp,0],[lerp(t0,t1,.6)*kL,lerp(rv0,rv1,.45)*kL,lerp(rf0,rf1,.45)*kL,-sp,sp,.5],[t1*kL,rv1*kL,rf1*kL,-sp,sp,1]],6,cc,ww,{sl:ad=>a_*kL*Math.pow(1-Math.abs(ad)/sp,1.2),th:.01*(SHR?1:TH_K),under:1,
       rim:(sh.lameRim===0||(last&&sh.lastPlain&&!SHR))?null:{t1:1,w:(nl===3?.013:.022)*(SHR?LW:1)*k,h:.0075,c:rc},riv:ornOf(sh)>=2&&!(sh.lameRim===0||(last&&sh.lastPlain))?{c:dk(rc,1.16),step:.05,s:.0036}:null,tone:(r,j)=>r===0?.62:SHR?(r===1?.9-i*.04:.82-i*.04)*(j%2?.95:1.03):(j%2?.92:1.02)})})}
    if(sh.armStrap){strap(A1,(nl===3?.165:.16)*k,.068*k,.068*k,.011,C.le,wa);const p=arcRow(A1,.16*k,.074*k,.074*k,50,50,0,wa)[0];block(p,mul(A1.d,.011),mul(A1.f,.004),mul(A1.v,.011),rc,wa)}}
   /* the forearm and the hand */
   if(hn){const C=paint(hn.P),t=hn.t,rc=kc(C,hn.rim,'tr'),rF=q(.066,.049),wE=W2('fore'+L,'arm'+L,.5),rAt=tt=>lerp(rF,rF*.8,cl(tt/l2,0,1)),r0=q(.05,.038),rW=tt=>lerp(r0,r0*.66,cl(tt/l2,0,1));
    if(t==='bracer'||t==='bands'){const pc=kc(C,hn.c,'en'),ec=kc(C,hn.elbow,t==='bands'?'tr':'pl');
     if(hn.cop!==0)kite(A2,-.004,-28,54,.112*k*EL_K,.074*k*EL_K,.08*k*EL_K,.034,wE,t==='bands'?dk(ec,.62):ec,{r0:.092*k,rw:.017*k,h:.007,th:.011,rc});
     if(t==='bands'){plateA(A2,[[.014*k,rAt(.014*k)+.003,rAt(.014*k)+.003,-180,180],[l2-.012,rAt(l2)+.004,rAt(l2)+.004,-180,180]],8,dk(C.le,.6),wf,{th:.004,tone:(r,j)=>j%2?.9:1.04});
      {const r_=tt=>rAt(tt)+.01,t0=.012*k,t1=l2*.5,t2=l2-.014;patch([arcRow(A2,t0,r_(t0)+.01,r_(t0)+.01,14,34,4,wf),arcRow(A2,t1,r_(t1),r_(t1),-70,112,4,wf),arcRow(A2,t2,r_(t2),r_(t2),-58,100,4,wf)],{c:dk(kc(C,hn.c,'pl'),1.1),rc,ref:add(A2.P0,mul(A2.d,t1)),rim:{r1:.013*k,c0:.013*k,c1:.013*k},h:.005,th:.007,riv:RIV(hn,rc,.032),tone:(r,j)=>j%2?.9:1.06})}
      for(const tt of[.05,.104,.154]){if(MD1.ON&&MD1.BS!==0){const T=tt*k,R=rAt(T)+.0085,sc_=dk(C.le,.9);plateA(A2,[[T-.0065,R,R,104,296],[T+.0065,R,R,104,296]],8,sc_,wf,{th:.003,tone:(r,j)=>j%2?.86:1});if(ornOf(hn)>=1){const p=arcRow(A2,T,R+.004,R+.004,118,118,1,wf)[0];block(p,mul(A2.d,.0085),mul(A2.f,.0035),mul(A2.v,.0075),rc,wf);block([p[0],p[1],p[2]],mul(A2.d,.0045),mul(A2.f,.004),mul(A2.v,.004),dk(sc_,.6),wf)}}else{strap(A2,tt*k,rAt(tt*k)+.02,rAt(tt*k)+.02,.007,dk(C.le,.9),wf);if(ornOf(hn)>=1){const p=arcRow(A2,tt*k,rAt(tt*k)+.024,rAt(tt*k)+.024,150,150,1,wf)[0];block(p,mul(A2.d,.009),mul(A2.f,.004),mul(A2.v,.008),rc,wf)}}}}
     else{plateA(A2,[[.022*k,rAt(.022*k)+.005,rAt(.022*k)+.005,-180,180],[l2*.5,rAt(l2*.5)+.006,rAt(l2*.5)+.006,-180,180],[l2-.012,rAt(l2)+.008,rAt(l2)+.008,-180,180]],8,dk(pc,.74),wf,{th:.005,rim:{t1:1,w:.013*k,h:.005,c:rc},tone:(r,j)=>j%2?.9:1.02});
      {const r_=tt=>rAt(tt)+.013,t0=.014*k,t1=l2*.48,t2=l2-.03;patch([arcRow(A2,t0,r_(t0)+.01,r_(t0)+.01,14,34,4,wf),arcRow(A2,t1,r_(t1)+.002*VF,r_(t1)+.002*VF,-72,112,4,wf),arcRow(A2,t2,r_(t2)+.009*VF,r_(t2)+.009*VF,-62-6*VF,100+8*VF,4,wf)],{c:pc,rc,ref:add(A2.P0,mul(A2.d,t1)),rim:{r1:.014*k,c0:.014*k,c1:.014*k},h:.0055,th:.008,riv:RIV(hn,rc,.032),tone:(r,j)=>j%2?.9:1.06});
       if(ornOf(hn)>=2){/* a ridge down the plate, and a second plate lapping over the wrist */const P_=(tt,a)=>arcRow(A2,tt,r_(tt)+.0045,r_(tt)+.0045,a,a,1,wf)[0],ta=t0+.05*k,tb=t2-.03;quad(P_(ta,14),P_(ta,26),P_(tb,24),P_(tb,16),dk(pc,1.26),add(A2.P0,mul(A2.d,t1)));
        plateA(A2,[[l2-.062,rAt(l2-.062)+.019,rAt(l2-.062)+.019,-64,112],[l2-.008,rAt(l2)+.021,rAt(l2)+.021,-64,112]],4,dk(pc,.9),wf,{th:.006,rim:{t1:1,w:.011*k,h:.004,c:rc},tone:(r,j)=>j%2?.9:1.05})}}
      strap(A2,.046*k,rAt(.046*k)+.022,rAt(.046*k)+.022,.009,C.le,wf)}
     if(hn.gaunt){/* a plate over the back of the hand, a cuff where it meets the forearm, a bar with four studs over the knuckles */const wh=W1('hand'+L),gc=kc(C,hn.gc,hn.c||'pl'),a=40;plateA(A2,[[l2-.012,rAt(l2)+.012,rAt(l2)+.012,a-100,a+100],[l2+.03,q(.04,.031),q(.04,.031),a-74,a+74],[l2+.076,q(.042,.032),q(.036,.028),a-60,a+60]],4,gc,wh,{th:.006,rim:{t1:1,w:.009,h:.004,c:rc},tone:(r,j)=>(r?1:.8)*(j%2?.9:1.05)});
      if(ornOf(hn)>=1)for(const da of[-42,-14,14,42]){const p=arcRow(A2,l2+.07,q(.047,.036),q(.041,.032),a+da,a+da,1,wh)[0],c0=add(A2.P0,mul(A2.d,l2+.07));rivet([p[0],p[1],p[2]],sub(p,c0),.0052,dk(rc,1.12),wh)}}}
    else if(t==='glove'){/* a leather cuff flaring up the forearm, a strap at the wrist */const gc=kc(C,hn.c,'le');plateA(A2,[[l2*.42,rW(l2*.42)+.022,rW(l2*.42)+.022,-180,180],[l2*.74,rW(l2*.74)+.012,rW(l2*.74)+.012,-180,180],[l2+.004,rW(l2)+.009,rW(l2)+.009,-180,180]],8,gc,wf,{th:.005,under:1,rim:hn.rim?{t0:1,w:.011,h:.004,c:rc}:null,tone:(r,j,nr)=>(r===0?1.12:1)*(j%2?.88:1.04)});strap(A2,l2-.02,rW(l2)+.014,rW(l2)+.014,.007,dk(gc,.7),wf);
     if(ornOf(hn)>=1){const p=arcRow(A2,l2-.02,rW(l2)+.018,rW(l2)+.018,140,140,1,wf)[0];block(p,mul(A2.d,.009),mul(A2.f,.004),mul(A2.v,.008),hn.rim?rc:dk(gc,1.4),wf);
      /* stitching round the cuff */strap(A2,l2*.5,rW(l2*.5)+.0215,rW(l2*.5)+.0215,.003,dk(gc,1.32),wf)}}
    else if(t==='wraps'){/* bands of cloth wound up the forearm */const wc=kc(C,hn.c,'sl');for(let i=0;i<4;i++){const t0=l2*(.18+i*.2),t1=t0+l2*.24;plateA(A2,[[t0,rW(t0)+.007,rW(t0)+.007,-180,180,0],[t1,rW(t1)+.005,rW(t1)+.005,-180,180,1]],8,dk(wc,i%2?.9:1.04),wf,{sl:ad=>.016*Math.sin(ad*DG),th:.003,tone:(r,j)=>j%2?.92:1.03})}}}}};

 /* ================= legs and feet ================= */
 const legs=(S)=>{const C=paint(S.P),t=S.t,rc=kc(C,S.rim,'tr');
  for(const s of[-1,1]){const cx=s*hx,L=s<0?'L':'R',wS=W1('shin'+L),wK=W2('leg'+L,'shin'+L,.5),wL=W1('leg'+L),A=frame([cx,kY,0],[0,-1,0],[0,0,1],s>0),k=q(1,.84),rs=q(.086,.072),rf=q(.1,.084),pt=(tt,aa,dr)=>arcRow(A,tt,rs+dr,rf+dr,aa,aa,0,wK)[0];
   if(t==='greave'){const GC=kc(C,S.c,'pl2'),cK=kc(C,S.knee,'pl');
    const LM=[[.05,.172,.08,.092,.068,.08],[.15,.268,.066,.078,.055,.067],[.246,.352,.055,.067,.052,.064]];
    if(GV){const GO=(ex)=>Object.assign({sl:ad=>.05*Math.pow(Math.max(0,1-Math.abs(ad-90)/100),1.1),m:ad=>1+.085*Math.max(0,1-Math.abs(ad-90)/24),th:.008,tone:(r,j)=>(j<5?1.07:.88)*(j%2?.95:1.02)},ex);
     /* the lower plate, down to the instep */plateA(A,[[.15,.069*k,.081*k,-14,194,.4],[.26,.062*k,.074*k,-14,194,.45],[.352,.054*k,.067*k,-14,194,.75]],10,GC,wS,GO({rim:{t1:1,s:1,w:.016,sw:.013,h:.006,c:rc},riv:ornOf(S)>=2?{c:dk(rc,1.16),step:.05,s:.004}:null}));
     /* over it the upper plate, rising to a point under the knee and coming down to a point before the shin */plateA(A,[[.05,.09*k,.103*k,-16,196,-1.1],[.12,.083*k,.096*k,-16,196,0],[.19,.077*k,.09*k,-16,196,1.35]],10,GC,wS,GO({rim:{t0:1,t1:1,s:1,w:.017,sw:.014,h:.0065,c:rc},inl:ornOf(S)>=2?{c:rc,g:.008,w:.0045}:null,riv:ornOf(S)>=1?{c:dk(rc,1.16),step:.045,s:.0042}:null,tone:(r,j)=>(j<5?1.1:.9)*(j%2?.95:1.02)}))}
    else LM.forEach(([t0,t1,ra,fa,rb,fb],i)=>{plateA(A,[[t0,ra*k,fa*k,-12,192],[(t0+t1)/2,(ra+rb)/2*k,(fa+fb)/2*k,-12,192],[t1,rb*k,fb*k,-12,192]],8,GC,wS,{sl:ad=>.052*Math.pow(Math.max(0,1-Math.abs(ad-90)/104),1.15),th:.007,rim:{t1:1,w:.022,h:.0065,c:rc},riv:ornOf(S)>=2?{c:dk(rc,1.16),step:.046,s:.004}:null,tone:(r,j)=>r===0?.66:(j%2?.9:1.02)})});
    {const kk=k*KN_K,T=pt(-.094*kk,90,.016),TL=pt(-.078*kk,128,.01),TR=pt(-.078*kk,52,.01),ML=pt(-.006*kk,146,.006),MR=pt(-.006*kk,34,.006),B=pt(.094*kk,90,.0),Cn=pt(-.012*kk,90,.042*KN_B),C2=pt(.04*kk,90,.03*KN_B);
     if(RK){const NR=5,NC=7,KG=[];for(let r=0;r<NR;r++){const v=r/(NR-1)*2-1,row=[];for(let j=0;j<NC;j++){const u=j/(NC-1)*2-1,cr=Math.max(0,Math.abs(u)*Math.abs(v)-.25),uu=u*(1-cr*.5),vv=v*(1-cr*.5),b=Math.max(0,1-.85*(uu*uu+vv*vv));row.push(pt(vv*.086*kk,90+uu*54,.005+.04*KN_B*Math.pow(b,.75)))}KG.push(row)}
      patch(KG,{c:cK,rc,ref:[cx,kY,0],rim:{r0:.015*k,r1:.015*k,c0:.015*k,c1:.015*k},h:.006,th:.009,under:1,inl:INL(S,rc,.006,.0035),tone:(r,j)=>(j<=1?1.1:j>=4?.84:j===2?1.02:.94)*(r===0?1.08:r>=3?.84:1)})}
     else facets([T,TR,MR,B,ML,TL,Cn,C2],[[0,1,6,dk(cK,1.02)],[1,2,6,dk(cK,.92)],[2,7,6,dk(cK,.84)],[2,3,7,dk(cK,.74)],[3,4,7,dk(cK,.8)],[4,6,7,dk(cK,.96)],[4,5,6,dk(cK,1.04)],[5,0,6,dk(cK,1.1)]],[[0,1,6],[1,2,6],[2,3,7],[3,4,7],[4,5,6],[5,0,6]],[cx,kY,0],rc,.024*k,.0085,.01);
     if(ornOf(S)>=1)for(const p of[ML,MR]){const m=[lerp(p[0],Cn[0],.2),lerp(p[1],Cn[1],.2),lerp(p[2],Cn[2],.2)],n=[m[0]-cx,0,m[2]];rivet(add(m,mul(nrm(n),.01)),n,.0055,dk(rc,1.16),wK)}
     if(ornOf(S)>=2){/* a wing at the knee's outer side */const H_=pt(-.004*k,30,.012),W0=pt(-.052*k,8,.014),W1_=pt(-.008*k,-16,.058),W2_=pt(.044*k,8,.01);facets([H_,W0,W1_,W2_],[[0,1,2,dk(cK,1.06)],[0,2,3,dk(cK,.8)]],[[1,2,0],[2,3,0]],[cx,kY,0],rc,.013*k,.006,.008)}}
    if(S.cuisse){/* a plate on the thigh, rising to a point */plateA(A,[[-.3,q(.094,.082),q(.108,.094),30,150,1],[-.18,q(.09,.078),q(.104,.09),18,162,.3],[-.055,q(.087,.075),q(.101,.087),14,166,0]],6,GC,wL,{sl:ad=>-.05*Math.pow(Math.max(0,1-Math.abs(ad-90)/70),1.2),th:.007,rim:{t0:1,w:.018,h:.006,c:rc},tone:(r,j)=>j%2?.9:1.03})}
    if(!GV){strap(A,.115,q(.07,.058),q(.086,.07),.011,C.le,wS);strap(A,.3,q(.05,.042),q(.066,.054),.01,C.le,wS)}strap(A,-.14,q(.081,.066),q(.094,.078),.011,dk(C.le,.9),wL)}
   else if(t==='breech'){/* hardened leather at the knee with studs, a strap above and below */const lc=kc(C,S.knee,'le');
    if(MD1.ON&&S.kneeT==='oct'){const N=8,r0=.05*k,Cn=pt(-.006*k,90,.024),P8=[];for(let i=0;i<N;i++){const th=(i+.5)/N*PI2;P8.push(pt(-.006*k+Math.sin(th)*r0,90+Math.cos(th)*44,.006+.004*Math.max(0,-Math.sin(th))))}
     const PP=P8.concat([Cn]);facets(PP,P8.map((_,i)=>[i,(i+1)%N,N,dk(lc,1-.17*Math.sin((i+1)/N*PI2))]),P8.map((_,i)=>[i,(i+1)%N,N]),[cx,kY,0],S.rim?rc:dk(lc,1.3),.012*k,.005,.008);
     if(S.studs!==0)for(const i of[0,2,4,6]){const p=P8[i],n=nrm(sub(p,[cx,p[1],0]));block([lerp(p[0],Cn[0],.25)+n[0]*.007,lerp(p[1],Cn[1],.25),lerp(p[2],Cn[2],.25)+n[2]*.007],[.0045,0,0],[0,.0045,0],[0,0,.0045],rc,wK)}}
    else{const T=pt(-.08*k,90,.012),TL=pt(-.06*k,126,.008),TR=pt(-.06*k,54,.008),ML=pt(.0,140,.005),MR=pt(.0,40,.005),B=pt(.074*k,90,.0),Cn=pt(-.008*k,90,.034);
     facets([T,TR,MR,B,ML,TL,Cn],[[0,1,6,dk(lc,1.06)],[1,2,6,dk(lc,.94)],[2,3,6,dk(lc,.76)],[3,4,6,dk(lc,.82)],[4,5,6,dk(lc,1.0)],[5,0,6,dk(lc,1.12)]],[[0,1,6],[1,2,6],[2,3,6],[3,4,6],[4,5,6],[5,0,6]],[cx,kY,0],S.rim?rc:dk(lc,1.3),.016*k,.006,.009);
     if(S.studs!==0)for(const p of[TL,TR,ML,MR]){const n=nrm(sub(p,[cx,p[1],0]));block([lerp(p[0],Cn[0],.3)+n[0]*.008,lerp(p[1],Cn[1],.3),lerp(p[2],Cn[2],.3)+n[2]*.008],[.005,0,0],[0,.005,0],[0,0,.005],rc,wK)}}
    strap(A,-.11,q(.08,.066),q(.094,.078),.01,dk(C.le,.9),wL);strap(A,.1,q(.07,.058),q(.084,.07),.009,dk(C.le,.9),wS);
    if(MD1.ON&&S.thighP&&s<0){strap(A,-.27,q(.097,.083),q(.109,.093),.01,dk(C.le,.9),wL);strap(A,-.18,q(.092,.078),q(.104,.088),.01,dk(C.le,.9),wL);const p0=arcRow(A,-.225,q(.108,.094),q(.12,.104),MD1.PA||165,MD1.PA||165,1,wL)[0];block(p0,[.013,0,0],[0,.037,0],[0,0,.032],dk(C.le,.82),wL,{top:1.1});block([p0[0],p0[1]+.028,p0[2]],[.015,0,0],[0,.014,0],[0,0,.034],dk(C.le,1.12),wL);block([p0[0],p0[1]+.012,p0[2]],[.014,0,0],[0,.004,0],[0,0,.006],C.tr,wL)}
    if(S.sheath&&s>0){/* a knife strapped to the thigh */strap(A,-.25,q(.096,.082),q(.108,.092),.009,dk(C.le,.9),wL);strap(A,-.17,q(.092,.078),q(.104,.088),.009,dk(C.le,.9),wL);const p0=arcRow(A,-.21,q(.104,.09),q(.116,.1),12,12,1,wL)[0];block(p0,[.008,0,0],[0,.052,0],[0,0,.012],dk(C.le,.66),wL,{top:1.25});block([p0[0],p0[1]+.07,p0[2]],[.007,0,0],[0,.018,0],[0,0,.008],dk(C.le,1.2),wL);block([p0[0],p0[1]+.053,p0[2]],[.009,0,0],[0,.004,0],[0,0,.017],C.tr,wL)}}
   else if(t==='trews'&&S.wound){/* bands wound crosswise up the calf */const wc=kc(C,S.wound===1?'le':S.wound,'le');for(let i=0;i<4;i++){const t0=.1+i*.062,rr=lerp(q(.072,.06),q(.052,.044),i/3);loft([arcRow(A,t0,rr,rr+.012,-180,180,8,wS,{sl:ad=>.03*Math.sin(ad*DG)*(i%2?1:-1)}),arcRow(A,t0+.016,rr,rr+.012,-180,180,8,wS,{sl:ad=>.03*Math.sin(ad*DG)*(i%2?1:-1)})],wc,{open:1,ref:[cx,kY-t0,0],col:(i_,j)=>j%2?dk(wc,.86):null})}}}};
 const feet=(S)=>{const C=paint(S.P),t=S.t,rc=kc(C,S.rim,'tr');
  for(const s of[-1,1]){const cx=s*hx,L=s<0?'L':'R',wFt=W1('foot'+L),wS=W1('shin'+L),TO=q(.17,.15)*s,ct=Math.cos(TO),st=Math.sin(TO),[hb,tl,bw,hw_]=LG.ft,ys=.024,A=frame([cx,kY,0],[0,-1,0],[0,0,1],s>0),
    FS=[[-hb,.52,.08],[-hb*.66,.86,.104],[-.004,.98,.118],[tl*.24,1.0,.096],[tl*.5,1.15,.076],[tl*.74,1.13,.066],[tl*.92,.9,.056],[tl,.6,.034]],
    fs=zl=>{let i=0;while(i<FS.length-2&&FS[i+1][0]<zl)i++;const a=FS[i],b=FS[i+1],tt=cl((zl-a[0])/(b[0]-a[0]),0,1);return[lerp(a[1],b[1],tt)*hw_,lerp(a[2],b[2],tt)]},
    fp=(xl,y,zl)=>[cx+xl*ct+zl*st,y,-xl*st+zl*ct,wFt],arc=(zl,g,kk)=>{const[w,h]=fs(Math.min(zl,tl)),r=[];for(let j=0;j<=6;j++){const a=j/6*PI;r.push(fp(-Math.cos(a)*(w+g)*(kk||1),ys+.004+Math.pow(Math.sin(a),.75)*(h+g-ys)*(kk||1),zl))}return r};
   if(t==='sabaton'){const SC=kc(C,S.c,'pl2'),lame=(z0,z1,c,g,rimc)=>{patch([arc(z0,g),arc((z0+z1)/2,g+.002),arc(z1,g)],{c,rc:rimc||c,ref:fp(0,ys,(z0+z1)/2),rim:rimc?{r1:.014}:null,h:.005,th:.005,riv:rimc&&ornOf(S)>=2?{c:dk(rimc,1.16),step:.03,s:.0034}:null,tone:(r,j)=>r===0?.7:(j%2?.9:1.02)})};
    lame(-hb*.3,tl*.3,SC,.008,rc);lame(tl*.2,tl*.58,dk(SC,.92),.007,rc);lame(tl*.5,tl*.86,SC,.006,null);
    setTrust(0);{const rf=fp(0,ys,tl*.8),A_=arc(tl*.8,.0075),B_=arc(tl*.93,.0075),C_=arc(tl+.008,.0055,.86),tip=fp(0,ys+.02,tl+.02);loft([A_,B_],SC,{open:1,ref:rf,col:(i,j)=>j%2?dk(SC,.88):null});loft([B_,C_],rc,{open:1,ref:rf,col:(i,j)=>j%2?dk(rc,.9):null});for(let j=0;j<6;j++)tri(C_[j],C_[j+1],tip,dk(rc,j<3?.92:.78),rf)}setTrust(1)}
   else{/* boots or shoes of leather: straps with buckles, a toe-cap if asked, fur at the top if asked */const lc=kc(C,S.c,'le'),nst=S.straps===undefined?(t==='boots'?2:0):S.straps;
    for(let i=0;i<nst;i++){const tt=i?.19:.33,rr=i?q(.058,.048):q(.05,.042),rz=i?q(.07,.058):q(.062,.052);strap(A,tt,rr,rz,.011,dk(lc,.72),wS);const p=arcRow(A,tt,rr+.006,rz+.006,40,40,0,wS)[0];block(p,[.011,0,0],[0,.011,0],[0,0,.004],S.buck===0?dk(lc,1.3):rc,wS)}
    if(t==='boots'&&S.lace!==0&&ornOf(S)>=1){/* laces crossed up the shin */const l2_=dk(lc,1.36),rr=tt=>lerp(q(.064,.053),q(.05,.042),cl((tt-.14)/.2,0,1))+.0045,rz=tt=>lerp(q(.076,.063),q(.062,.052),cl((tt-.14)/.2,0,1))+.0045,P_=(tt,a)=>arcRow(A,tt,rr(tt),rz(tt),a,a,1,wS)[0];
     for(let i=0;i<3;i++){const t0=.222+i*.036;for(const sg of[-1,1])quad(P_(t0-.015,90-sg*12),P_(t0-.009,90-sg*12),P_(t0+.015,90+sg*12),P_(t0+.009,90+sg*12),l2_,[cx,kY-t0,0])}}
    if(S.cap){patch([arc(tl*.56,.006),arc(tl*.8,.007),arc(tl+.004,.004,.84)],{c:kc(C,S.capC,'pl'),rc,ref:fp(0,ys,tl*.8),rim:{r0:.012},h:.004,th:.005,tone:(r,j)=>j%2?.9:1.04})}
    if(MD1.ON&&S.cuff){const cc_=dk(lc,1.08),R=[[.035,.07,.082],[.06,.083,.095],[.105,.087,.099]].map(([tt,rx,rz])=>arcRow(A,tt,q(rx,rx*.86),q(rz,rz*.86),-180,180,12,wS));loft(R,cc_,{open:1,ref:[cx,kY-.07,0],col:(i,j)=>dk(cc_,(j%2?.9:1.04)*(i===0?1.08:1))});loft([R[2],R[2].map(p=>{const m=.92;return[cx+(p[0]-cx)*m,p[1]+.004,p[2]*m,p[3]]})],dk(lc,.55),{open:1,ref:[cx,kY,0]})}
    if(MD1.ON&&S.shin){const sc_=kc(C,S.shinC,'kn'),g2=S.shin===2,rr=tt=>lerp(q(.064,.053),q(.05,.042),cl((tt-.14)/.2,0,1))+.009,rz=tt=>lerp(q(.076,.063),q(.062,.052),cl((tt-.14)/.2,0,1))+.009,TT=g2?[.07,.17,.27,.36]:[.13,.23,.35],a0=g2?34:44,a1=180-a0,rows=TT.map((tt,ri)=>{const r=arcRow(A,tt,rr(tt),rz(tt),a0,a1,4,wS);if(g2)r[2]=arcRow(A,tt-(ri===0?.045:0),rr(tt)+.008,rz(tt)+.008,90,90,0,wS)[0];return r});patch(rows,{c:sc_,rc,ref:[cx,kY-.2,0],rim:{r0:.01,r1:.008,c0:.008,c1:.008},h:.004,th:.006,under:1,tone:(r,j)=>(j%2?.9:1.05)*(j===2&&g2?1.06:1)});if(g2&&MD1.CHV!==0){const P_=(tt,a,o)=>arcRow(A,tt,rr(tt)+o,rz(tt)+o,a,a,0,wS)[0],w=.013,ref=[cx,kY-.22,0];for(const t0 of[.15,.245]){for(const[a0,a1]of[[50,90],[90,130]]){const ta=a0===50?t0+.05:t0,tb=a1===130?t0+.05:t0,o=.0095;quad(P_(ta,a0,o),P_(tb,a1,o),P_(tb+w,a1,o),P_(ta+w,a0,o),rc,ref)}}}}
    if(S.fur){const y=q(.44,.43);loft([[y-.04,.086,.096],[y-.01,.098,.108],[y+.02,.09,.1]].map(([yy,rx,rz],i)=>ring(8,cx,yy,0,rx*q(1,.86),rz*q(1,.86),W2('leg'+L,'shin'+L,.3),{a0:.5,m:(tt,j)=>1+jig(i*9+j+s*77,.07),dy:(tt,j)=>jig(i*13+j+s*71,.012)})),C.fu,{col:(i,j)=>dk(C.fu,j%2?.84:1.08)})}}}};

 /* ================= the back: a cloak, a short cape, a quiver ================= */
 const back=(S)=>{const C=paint(S.P),t=S.t,cc=kc(C,S.c,'ck'),k=q(1,.93),kx=q(1,.84),yT=NK[1]+.03*kcw;
  if(t==='cloak'||t==='cape'){const yH=S.len===undefined?(t==='cape'?.94:.31):S.len,cw_=t==='cape'?.7:1,ROW0=[[yT,.15,-.112,.05,.055],[yT-.09,.2,-.136,.07,.03],[1.2*k,.24,-.158,.08],[1.0*k,.272,-.178,.085],[.8*k,.298,-.196,.088],[.6*k,.318,-.212,.09],[.44*k,.33,-.224,.09],[.31*k,.338,-.232,.09]],ROW=[];
   for(const r of ROW0){if(r[0]>yH*k+.04)ROW.push(r);else{const p=ROW[ROW.length-1],f=(p[0]-yH*k)/(p[0]-r[0]);ROW.push([yH*k,lerp(p[1],r[1],f),lerp(p[2],r[2],f),lerp(p[3],r[3],f)]);break}}
   const NC=8,nR=ROW.length,wC0=y=>y>1.3?W1('chest'):y>1.08?W2('chest','spine',(y-1.08)/.22):y>.92?W2('spine','hips',(y-.92)/.16):W1('hips'),wC=(y,x)=>y>.92?wC0(y):wCape(y),
    sheet=(dz,sc)=>ROW.map(([y,hw,z,bow,drop],r)=>{const row=[],v=r/(nR-1);for(let j=0;j<=NC;j++){const u=[-1,-.76,-.5,-.28,-.04,.22,.5,.76,1][j],in_=j>0&&j<NC,fold=in_?v*(((j%2)?.011:-.032)+.007*Math.sin(j*2.4+r*.9)):0;row.push([u*hw*kx*sc*cw_,y-(drop||0)*u*u,z+bow*u*u*cw_+fold+dz+R.chest[2],wC(y,u)])}return row}),trim=S.trim===0?null:kc(C,S.trim,'tr'),SH=sheet(0,1);
   patch(SH,{c:cc,rc:trim||dk(cc,.8),ref:[0,1,.6],rim:{c0:.026,c1:.026,r1:S.band||.03},h:.002,th:0,inl:trim&&ornOf(S)>=2?{c:trim,g:.016,w:.0075}:null,tone:(r,j,nr,nc)=>(j%2?1.06:.89)*(1.1-.3*Math.pow(r/(nr-1),1.2))*(1-.1*Math.abs(j-(nc-2)/2)/((nc-2)/2))});
   setTrust(0);{const I=sheet(.012,.985),lc=kc(C,S.lin,'cl2');for(let r=0;r<nR-1;r++)for(let j=0;j<NC;j++)quad(I[r][j],I[r][j+1],I[r+1][j+1],I[r+1][j],dk(lc,j%2?.7:.84),[0,I[r][j][1],-2],(r+j)&1)}setTrust(1);
   const pf=(x,y,off)=>{let r=0;while(r<nR-2&&ROW[r+1][0]>y)r++;const a=ROW[r],b=ROW[r+1],f=cl((a[0]-y)/(a[0]-b[0]),0,1),hw=lerp(a[1],b[1],f)*kx*cw_,u=cl(-x/hw,-1,1),UU=[-1,-.76,-.5,-.28,-.04,.22,.5,.76,1],j0=Math.max(0,Math.min(NC-1,UU.findIndex(v=>v>u)-1)),fj=cl((u-UU[j0])/(UU[j0+1]-UU[j0]),0,1),A_=SH[r][j0],B_=SH[r][j0+1],C_=SH[r+1][j0],D_=SH[r+1][j0+1],L_=(i)=>lerp(lerp(A_[i],B_[i],fj),lerp(C_[i],D_[i],fj),f);return[L_(0),L_(1),L_(2)-.005-off,wC(y,L_(0))]};
   if(S.dev){/* a device on the cloak's back */const y0_=t==='cape'?1.12:.62,hgt=t==='cape'?.2:.36;device(S.dev,pf,y0_,hgt,.004,kc(C,S.devc,'tr'),[0,y0_,1],4)}
   if(S.row&&trim){/* a row of lozenges above the hem, large and small by turns */const n=S.rowN||(t==='cape'?5:7),yb=yH*k+(S.band||.03)+.07,hwb=ROW[nR-1][1]*kx*cw_*.8,rc_=kc(C,S.rowC,'tr'),rf=[0,yb,1];
    for(let i=0;i<n;i++){const x=lerp(-hwb,hwb,i/(n-1)),a=i%2?.012:.02,b=i%2?.017:.029,T=pf(x,yb+b,.003),Rr=pf(x+a,yb,.003),B=pf(x,yb-b,.003),Lf=pf(x-a,yb,.003);tri(T,Rr,B,rc_,rf);tri(T,B,Lf,rc_,rf)}}
   if(S.brooch){const w=W1('chest');disc([q(.1,.08),yT-.05,q(.1,.085)],[.3,.3,1],.02,.01,S.brooch==='leaf'?C.ac:C.tr,C.tr,6,w)}}
  if(t==='quiver'||S.quiver){const w=W1('chest'),c0=[q(.07,.056),1.26*k,-q(.155,.14)],ax=nrm([.34,1,-.06]),u=nrm(cross(ax,[0,0,1])),v=cross(ax,u),rg=(tt,r)=>{const o_=[];for(let j=0;j<6;j++){const a=j/6*PI2,p=add(add(c0,mul(ax,tt)),add(mul(u,Math.cos(a)*r),mul(v,Math.sin(a)*r)));p.push(w);o_.push(p)}return o_},qc=dk(C.le,.9);
   loft([rg(-.22,.03),rg(-.06,.038),rg(.16,.042),rg(.2,.044)],qc,{cap0:1,col:(i,j)=>i===2?C.tr:(j%2?dk(qc,.86):null)});
   for(let i=0;i<4;i++){const a=i/4*PI2+.4,b0=add(add(c0,mul(ax,.2)),add(mul(u,Math.cos(a)*.02),mul(v,Math.sin(a)*.02))),b1=add(b0,mul(ax,.1));b0.push(w);b1.push(w);const sd=mul(add(mul(u,Math.cos(a+1.2)),mul(v,Math.sin(a+1.2))),.016);quad(b0,b1,[b1[0]+sd[0],b1[1]+sd[1]-.01,b1[2]+sd[2],w],[b0[0]+sd[0],b0[1]+sd[1],b0[2]+sd[2],w],i%2?C.dev:dk(C.cl,1.2),add(c0,mul(ax,.25)))}}};

 /* ================= the head: a hood, a helm, a kettle hat, a circlet, a mask ================= */
 const head=(S)=>{const C=paint(S.P),t=S.t,wh=W1('head'),wn=W2('neck','head',.5),rc=kc(C,S.rim,'tr');
  /* a ring of n points about the head at dy: from angle a0 to a1 (degrees; 90 the face) */
  const hr=(dy,rx,rf,rb,a0,a1,n,w,dz)=>{const r=[];for(let j=0;j<=n;j++){const a=(a0+(a1-a0)*j/n)*DG,c=Math.cos(a),s=Math.sin(a),e=.88;r.push(hp(Math.sign(c)*Math.pow(Math.abs(c),e)*rx,dy,(dz||0)+Math.sign(s)*Math.pow(Math.abs(s),e)*(s>=0?rf:rb),w||wh))}return r};
  if(t==='hood'){const hc=kc(C,S.c,'cw'),
    /* hoops from the face's edge to the back of the head (11 Dec 2026: drawn close about the head, about an inch of cloth over the skull and clear of
       the ears; the lip small; a soft point above the crown; the back rounded), each from the crown down the side to under the chin: the lining's
       edge, the lip, then the hood over the head and round the back */
    HP_=[[[0,.204,.108],[.052,.18,.1],[.083,.124,.091],[.09,.056,.08],[.083,-.014,.076],[.054,-.06,.084],[0,-.08,.094]],
     [[0,.215,.118],[.058,.19,.11],[.093,.129,.1],[.1,.058,.088],[.093,-.016,.083],[.062,-.064,.092],[0,-.086,.102]],
     [[0,.224,.1],[.064,.199,.094],[.103,.134,.084],[.11,.06,.074],[.102,-.018,.07],[.071,-.068,.078],[0,-.092,.088]],
     [[0,.234,.042],[.071,.214,.036],[.112,.145,.026],[.118,.064,.018],[.108,-.02,.012],[.082,-.072,.02],[0,-.098,.03]],
     [[0,.25,-.044],[.068,.21,-.046],[.108,.143,-.054],[.114,.064,-.056],[.104,-.016,-.05],[.08,-.068,-.04],[0,-.094,-.028]],
     [[0,.206,-.093],[.055,.18,-.092],[.092,.123,-.097],[.099,.058,-.099],[.091,-.012,-.091],[.07,-.062,-.078],[0,-.088,-.064]],
     [[0,.146,-.108],[.035,.136,-.112],[.06,.098,-.116],[.066,.05,-.118],[.06,-.004,-.112],[.047,-.048,-.1],[0,-.078,-.088]]],kH=q(1,.95),
    /* a woman's crown stands higher, so the hood is raised over it; but its edge and lip are not, and come down to the top of her brow */
    hoop=(h,hi)=>{const r=[],P_=(p,sg,w)=>{const dy=p[1]*kH+(fem?(hi<=1?-.004*sm(.12,.2,p[1]):(hi===2?.5:1)*(p[1]>.1?.02:p[1]>0?.02*p[1]/.1:0)):0);return[sg*p[0]*kH,H[1]+dy,H[2]+p[2]*kH,w]},bw=hi<=2?1:hi===3?.7:.4,wo=i=>i===5&&bw<1?W2('head','neck',1-(1-bw)*.6):wh;r.push(P_(h[0],1,wh));for(let i=1;i<=5;i++)r.push(P_(h[i],1,wo(i)));r.push(P_(h[6],1,bw<1?W2('head','neck',bw):wh));for(let i=5;i>=1;i--)r.push(P_(h[i],-1,wo(i)));return r},HS=HP_.map(hoop);
   setTrust(0);loft([HS[0],HS[1]],dk(hc,.42),{ref:[0,H[1]+.09,H[2]+.3]});
   loft([HS[1],HS[2]],S.trim?kc(C,S.trim,'tr'):dk(hc,1.16),{ref:[0,H[1]+.08,H[2]],col:(i,j)=>S.trim?null:(j%2?dk(hc,1.08):null)});
   loft([HS[2],HS[3],HS[4],HS[5],HS[6]],hc,{ref:[0,H[1]+.08,H[2]],cap1:1,col:(i,j)=>dk(hc,(j%2?.9:1.04)*(i===0?1:i===1?.95:i===2?.9:.86))});setTrust(1);
   if(ornOf(S)>=1&&S.seam!==0){/* a seam over the crown and down the back of the hood */const sc_=dk(hc,.68),c0=[0,H[1]+.08,H[2]],cb_=cen(HS[6]),PT=[HS[2][0],HS[3][0],HS[4][0],HS[5][0],HS[6][0],[cb_[0],cb_[1],cb_[2]-.004,HS[6][0][3]],HS[6][6]],hw_=.0045;
    const up_=p=>{const d=nrm([0,p[1]-c0[1],p[2]-c0[2]]);return[p[0],p[1]+d[1]*.0035,p[2]+d[2]*.0035,p[3]]},Q=PT.map(up_);for(let i=0;i<Q.length-1;i++){const A_=Q[i],B_=Q[i+1];quad([A_[0]-hw_,A_[1],A_[2],A_[3]],[A_[0]+hw_,A_[1],A_[2],A_[3]],[B_[0]+hw_,B_[1],B_[2],B_[3]],[B_[0]-hw_,B_[1],B_[2],B_[3]],sc_,c0)}}
   cowl({hood:'up',c:hc,trim:S.mantleTrim?kc(C,S.mantleTrim,'tr'):null,short:S.short});
   if(S.short&&S.brooch!==0)disc(add(rp(CW.S1,PI/2),[0,-.006,.012]),[0,.2,1],.017*kcw,.008,S.brooch==='gem'?C.ac:rc,rc,6,W1('chest'));
   if(!S.short&&S.brooch!==0&&ornOf(S)>=2&&!S.mask)disc(add(rp(CW.H2,PI/2),[0,.004,.016]),[0,.2,1],.015*kcw,.008,S.brooch==='gem'?C.ac:rc,rc,6,W2('neck','chest',.5));
   if(S.sprig&&!S.short){const cw=n=>(t_)=>rp(CW[n],t_),mf=(u,v,off)=>{const t_=PI/2-u/(CW.D1[1]*kcw),a=rp(CW.C,t_),b=rp(CW.D1,t_),f=cl(.82-v/.075,0,1),p=[lerp(a[0],b[0],f),lerp(a[1],b[1],f),lerp(a[2],b[2],f)+off];p.push(wCw(p));return p};sprig(mf,.006,kc(C,S.sprig===1?'tr':S.sprig,'tr'),q(.62,.5))}}
  else if(t==='helm'||t==='kettle'){const pc=kc(C,S.c,'pl'),deep=S.deep?1:0,kh=(S.squat?.82:S.tall?1.22:1)*HM_K,kw=S.squat?.006:0,br=deep?.138:.15,ctr=hp(0,br+.03,0),
    /* the bowl: rings from the brow up to a blunt point, each [dy, rx, rf, rb] */
    BT=S.bowl==='conic'?[[0,.1,.132,.1,0],[.04,.095,.122,.097,0],[.078,.08,.1,.084,0],[.11,.058,.07,.062,0],[.136,.03,.036,.034,0],[.152,.005,.007,.007,0]]
      :S.bowl==='elven'?[[0,.1,.132,.1,0],[.038,.098,.126,.102,-.002],[.072,.088,.108,.098,-.008],[.102,.068,.082,.086,-.02],[.126,.04,.05,.064,-.038],[.144,.006,.01,.014,-.066]]
      :[[0,.1,.132,.1,0],[.034,.104,.133,.106,0],[.064,.097,.121,.1,0],[.088,.08,.098,.084,0],[.106,.05,.06,.056,0],[.117,.008,.01,.01,0]],
    BR=BT.map(([d,rx,rf,rb,dz])=>[br+d*kh,(rx+kw)*HB_W,(rf+kw)*HB_W,(rb+kw)*HB_W,dz]);
   setTrust(1);loft(BR.map(([dy,rx,rf,rb,dz])=>{const r=hr(dy,rx,rf,rb,0,360,12,wh,dz);r.pop();return r}),pc,{cap1:1,ref:ctr,col:(i,j)=>dk(pc,(j%2?.92:1.05)*[.94,1,1.05,1.1,1.14][i])});
   /* a band about the brow */
   {const b=(dy,g)=>{const r=hr(dy,BR[0][1]+g,BR[0][2]+g,BR[0][3]+g,0,360,12);r.pop();return r};loft([b(br-.008,.002),b(br-.006,.007),b(br+.02,.007),b(br+.024,.001)],rc,{ref:ctr,col:(i,j)=>i===1?(j%2?dk(rc,.92):null):dk(rc,.7)})}
   if(ornOf(S)>=1){const N=10,c0=hp(0,br+.007,0);for(let i=0;i<N;i++){const a=(i+.5)/N*360,p=hr(br+.007,BR[0][1]+.0078,BR[0][2]+.0078,BR[0][3]+.0078,a,a,1)[0];rivet([p[0],p[1],p[2]],[p[0]-c0[0],0,p[2]-c0[2]],.0042,dk(rc,1.18),wh)}}
   if(S.bands){/* bands of the trim metal over the crown, fore and aft and from side to side */setTrust(0);const P_=(R_,a,g)=>hr(R_[0],R_[1]+g,R_[2]+g,R_[3]+g,a,a,1,wh,R_[4])[0];
    for(const a0 of[90,270,0,180])for(let i=0;i<BR.length-1;i++){const A_=BR[i],B_=BR[i+1],wA=6+i*2.4,wB=6+(i+1)*2.4;quad(P_(A_,a0-wA,.0035),P_(A_,a0+wA,.0035),P_(B_,a0+wB,.0035),P_(B_,a0-wB,.0035),dk(rc,i%2?.9:1.04),ctr)}setTrust(1)}
   if(t==='kettle'){/* a broad sloping brim in place of the guards */const b0=hr(br+.006,.1,.13,.104,0,360,12),b1=hr(br-.03,.166,.196,.17,0,360,12);b0.pop();b1.pop();patch([b0.concat([b0[0]]),b1.concat([b1[0]])],{c:pc,rc,ref:hp(0,.05,0),rim:{r1:.013},h:.004,th:.008,under:1,riv:RIV(S,rc,.04),tone:(r,j)=>j%2?.9:1.05})}
   else{/* a guard over each cheek, hung from the brow: it swells forward at the cheekbone and draws back to the jaw; its fore and lower edges rimmed */
    const sq=S.squat?6:0,CG=[[br-.004,.103,.135,-6,52+sq],[.105,.106,.136,-6,60+sq],[.06,.1,.132,-4,62+sq],[.02,.09,.122,6,56+sq],[-.012,.08,.108,16,44+sq]];
    for(const s of[-1,1]){const rows=CG.map(([dy,rx,rf,a0,a1],i)=>{const f=HB_W*(1-CG_T*i/4);return hr(dy,(rx+kw)*f,(rf+kw)*f,.1,s>0?a0:180-a0,s>0?a1:180-a1,4)});
     patch(rows,{c:pc,rc,ref:hp(0,.06,0),rim:{c1:.011,r1:.011},h:.004,th:.007,riv:RIV(S,rc,.03),inl:INL(S,rc,.006,.004),tone:(r,j)=>(j%2?.9:1.04)*(r>=3?.92:1)})}
    /* the nape: a shell from ear to ear down to the neck, then a tail that flares out, rimmed at its foot */
    {const NG=[[br-.004,.103*HB_W,.103*HB_W],[.09,.107*HB_W,.108*HB_W],[.03,.106,.11],[-.02,.107,.114]],TL=deep?[[-.012,.114,.122],[-.05,.124,.146],[-.085,.136,.172]]:[[-.012,.112,.12],[-.036,.116,.127],[-.058,.12,.136]];
     patch(NG.map(([dy,rx,rb])=>hr(dy,rx+kw,.1,rb+kw,188,352,8)),{c:pc,ref:hp(0,.06,0),th:.007,tone:(r,j)=>(j%2?.92:1.04)*(r===2?.94:1)});
     /* two lames, the lower tucked under the upper */const row_=([dy,rx,rb],i)=>hr(dy,rx+kw,.1,rb+kw,190,350,8,i?wn:wh);
     patch([row_(TL[0],0),row_(TL[1],1)],{c:pc,rc,ref:hp(0,-.02,0),rim:{r1:.008},h:.003,th:.007,under:1,tone:(r,j)=>(j%2?.9:1.04)*(r===0?.8:1)});
     patch([row_([TL[1][0]+.01,TL[1][1]-.005,TL[1][2]-.007],1),row_(TL[2],1)],{c:pc,rc,ref:hp(0,-.04,0),rim:{r1:.012},h:.004,th:.008,under:1,riv:RIV(S,rc,.034),tone:(r,j)=>(j%2?.9:1.04)*(r===0?.74:1)})}
    /* a bar down over the nose */
    if(S.nasal!==0){const z0=BR[0][2]+.008,a=hp(-.015,br+.002,z0),b=hp(.015,br+.002,z0),c=hp(.008,.074,.158),d=hp(-.008,.074,.158),m0=hp(0,br+.002,z0+.008),m1=hp(0,.07,.167),rf=hp(0,.1,0);quad(a,m0,m1,d,dk(rc,1.06),rf);quad(m0,b,c,m1,dk(rc,.84),rf);tri(d,m1,c,dk(rc,.7),hp(0,.2,0))}}
   /* along the crown: a comb of plate (ridge), or a crest of horsehair that falls behind (plume) */
   if(S.crest==='ridge'||S.crest==='plume'){const pl=S.crest==='plume',cc=kc(C,S.crestC,pl?'ac':'tr'),nB=BR.length,PT=[];
    for(let i=0;i<nB-1;i++)PT.push([BR[i][0],BR[i][4]+BR[i][2]]);PT.push([BR[nB-1][0]+.003,BR[nB-1][4]]);for(let i=nB-2;i>=0;i--)PT.push([BR[i][0],BR[i][4]-BR[i][3]]);
    if(pl){PT.push([br-.05,-BR[0][3]-.03]);PT.push([br-.12,-BR[0][3]-.045])}
    const n=PT.length,HT=pl?[0,0,.01,.03,.05,.062,.064,.06,.054,.046,.04,.034,.012]:[0,.007,.014,.018,.02,.021,.02,.019,.017,.012,.003].map(v=>v*CR_K),w0=pl?.021:.009,w1=pl?.018:.0045,TP=[];
    for(let k=0;k<n;k++){const a=PT[Math.max(0,k-1)],b=PT[Math.min(n-1,k+1)];let ny=-(b[1]-a[1]),nz=b[0]-a[0];const l=Math.hypot(ny,nz)||1;ny/=l;nz/=l;if(ny*(PT[k][0]-(br+.03))+nz*PT[k][1]<0){ny=-ny;nz=-nz}const h=HT[Math.min(k,HT.length-1)];TP.push([PT[k][0]+ny*h,PT[k][1]+nz*h])}
    setTrust(1);for(let k=0;k<n-1;k++){const A=PT[k],B=PT[k+1],TA=TP[k],TB_=TP[k+1],mid=hp(0,(A[0]+B[0])/2,(A[1]+B[1])/2);if(pl&&k<1)continue;
     for(const s of[-1,1])quad(hp(s*w0,A[0],A[1]),hp(s*w0,B[0],B[1]),hp(s*w1,TB_[0],TB_[1]),hp(s*w1,TA[0],TA[1]),dk(cc,(s>0?1:.82)*(pl&&k%2?.9:1)),mid);
     quad(hp(-w1,TA[0],TA[1]),hp(-w1,TB_[0],TB_[1]),hp(w1,TB_[0],TB_[1]),hp(w1,TA[0],TA[1]),dk(cc,1.12),mid)}}
   if(S.wings){/* a small wing swept back from each temple: one blade with three feather tips along its trailing edge */const wc=kc(C,S.wingC,'tr');setTrust(0);
    for(const s of[-1,1]){const x0=BR[0][1]+.009,y0=br+.006,z0=.045,P_=(dy,dz,dx)=>hp(s*(x0+(dx||0)),y0+dy,z0+dz),a0=P_(.03,0),b0=P_(-.02,-.03),tip=i=>{const th=(4+WG_A+i*15)*DG,L=(.16-i*.02)*WG_K;return P_(Math.sin(th)*L+.01*i,-.03-Math.cos(th)*L,.004+.004*i)},
      T=[tip(0),tip(1),tip(2)],nt=(i)=>{const A_=T[i],B_=T[i+1],m=[(A_[0]+B_[0])/2,(A_[1]+B_[1])/2,(A_[2]+B_[2])/2];return[lerp(m[0],a0[0],.34),lerp(m[1],a0[1],.34),lerp(m[2],a0[2],.34),wh]},N01=nt(0),N12=nt(1),top=P_(.05*WG_K+.02*(WG_A/24),-.05*WG_K+.02*(WG_A/24),.004);
     tri(a0,b0,T[0],dk(wc,.8),ctr);tri(a0,T[0],N01,dk(wc,.9),ctr);tri(a0,N01,T[1],dk(wc,1.0),ctr);tri(a0,T[1],N12,dk(wc,.92),ctr);tri(a0,N12,T[2],dk(wc,1.08),ctr);tri(a0,T[2],top,dk(wc,1.12),ctr)}setTrust(1)}
   if(S.horns){/* a short horn curving up from each temple */const hc=kc(C,S.hornC,'dev');for(const s of[-1,1]){const P_=[[.096,br+.02,0,.019],[.134,br+.034,.004,.016],[.158,br+.072,.012,.011],[.162,br+.118,.024,.004]];loft(P_.map(([x,dy,dz,r])=>{const c0=hp(s*x,dy,dz),o_=[];for(let j=0;j<5;j++){const a=j/5*PI2;o_.push([c0[0]+Math.cos(a)*r*.6,c0[1]+Math.sin(a)*r,c0[2]+Math.cos(a+1.6)*r,wh])}return o_}),hc,{cap1:1,col:(i,j)=>j%2?dk(hc,.84):null})}}
   if(S.crown){/* points standing on the brow band */setTrust(0);for(const a of[42,66,90,114,138]){const p=hr(br+.018,BR[0][1]+.007,BR[0][2]+.007,.1,a-8,a+8,2);tri(p[0],p[2],[p[1][0],p[1][1]+(a===90?.058:.04),p[1][2]-.004,wh],rc,ctr)}setTrust(1)}
   if(S.gem)disc(hp(0,br+.008,BR[0][2]+.009),[0,.1,1],.014,.008,C.ac,rc,6,wh);
   if(S.coif||t==='kettle'){/* mail about the face and neck, falling on the shoulders */const mc=kc(C,S.coifC,'ma'),wsh=W2('neck','chest',.4),rows=[hr(br-.002,.092,.12,.094,128,412,10),hr(.09,.098,.116,.1,122,418,10),hr(.02,.094,.11,.1,116,424,10),hr(-.05,.098,.104,.106,105,435,10,wn),hr(-.1,.134,.124,.128,98,442,10,wsh)];
    patch(rows,{c:mc,ref:hp(0,.05,0),th:.005,tone:(r,j)=>(r+j)%2?.8:1.12});patch([hr(-.1,.134,.124,.128,98,442,10,wsh),hr(-.135,.158,.15,.146,92,448,10,W1('chest'))],{c:mc,ref:hp(0,-.05,0),th:.005,tone:(r,j)=>j%2?.8:1.12})}}
  else if(t==='circlet'){/* a band about the brow coming to a point, a stone set in it */const cc=kc(C,S.c,'tr'),a=hr(.17,.094,.118,.106,0,360,12),b=hr(.19,.092,.114,.104,0,360,12);a.pop();b.pop();a[3][1]-=.018;setTrust(0);loft([a,b],cc,{ref:hp(0,.18,0),col:(i,j)=>j%2?dk(cc,.9):null});if(ornOf(S)>=2){const pk=hr(.19,.092,.114,.104,78,102,2);tri(pk[0],pk[2],hp(0,.232,.112),cc,hp(0,.18,0));for(const a0 of[34,146]){const lf=hr(.19,.093,.115,.105,a0-10,a0+10,2),m=hr(.218,.096,.112,.104,a0+(a0<90?-6:6),a0,1)[0];tri(lf[0],lf[2],m,dk(cc,.92),hp(0,.18,0))}}
   setTrust(1);if(S.gem!==0)disc(hp(0,.166,.124),[0,.1,1],.012,.008,C.ac,cc,6,wh)}
  else if(t==='hat'){/* a felt hat: a low crown, a brim turned up at one side, a band, a feather swept back */const hc=kc(C,S.c,'cw'),bc=kc(C,S.band,'tr'),
    cr=[[.148,.1,.126,.106],[.2,.095,.114,.1],[.243,.07,.08,.076]].map(([dy,rx,rf,rb])=>{const r=hr(dy,rx,rf,rb,0,360,12);r.pop();return r});
   setTrust(1);loft(cr,hc,{cap1:1,ref:hp(0,.12,0),col:(i,j)=>dk(hc,(j%2?.9:1.05)*(i?1.05:.95))});
   {const b0=hr(.152,.1,.128,.106,0,360,12),b1=hr(.14,.168,.2,.172,0,360,12);for(const r of[b0,b1]){r.pop()}for(let j=0;j<12;j++){const c=Math.cos(j/12*PI2);if(c>.2)b1[j][1]+=.07*sm(.2,.9,c);else if(c<-.5)b1[j][1]-=.012}
    patch([b0.concat([b0[0]]),b1.concat([b1[0]])],{c:hc,rc:S.brimRim?bc:dk(hc,1.16),ref:hp(0,.05,0),rim:{r1:.012},h:.003,th:.008,under:1,uc:dk(hc,.56),tone:(r,j)=>j%2?.88:1.05})}
   {const a=hr(.154,.103,.129,.109,0,360,12),b=hr(.178,.1,.122,.105,0,360,12);a.pop();b.pop();setTrust(0);loft([a,b],bc,{ref:hp(0,.16,0),col:(i,j)=>j%2?dk(bc,.88):null});setTrust(1)}
   if(S.feather!==0){const fc=kc(C,S.feather,'dev'),b0=hp(.1,.168,.02),tip=hp(.15,.34,-.2),m1=hp(.15,.3,-.06),m2=hp(.1,.24,-.14);setTrust(0);tri(b0,m1,tip,dk(fc,1.06),hp(0,.2,0));tri(b0,tip,m2,dk(fc,.84),hp(0,.2,0));setTrust(1)}}
  if(S.mask){const Y=y=>H[1]+(y-1.538)*q(1,.93),hz=H[2]+.014,kH=q(1,.93),MR=[[1.63,[.142,.13,.104,.058]],[1.596,[.16,.138,.108,.058]],[1.556,[.15,.134,.104,.058]],[1.522,[.138,.124,.096,.052]],[1.486,[.114,.104,.084,.046]],[1.45,[.1,.094,.08,.05]],[1.412,[.104,.098,.084,.058]]],hm_=t==='helm'||t==='kettle',XM=hm_?[0,.026,.05,.074]:[0,.03,.058,.09],mc=kc(C,S.maskC,S.c||'cw'),nR=t==='hood'?7:5,
    G_=MR.slice(0,nR).map(([y,zs])=>{const row=[];for(let j=-3;j<=3;j++){const a=Math.abs(j);row.push([Math.sign(j)*XM[a]*kH,Y(y),hz+zs[a]*kH,wh])}return row});
   for(let r=0;r<G_.length-1;r++)for(let j=0;j<6;j++)quad(G_[r][j],G_[r][j+1],G_[r+1][j+1],G_[r+1][j],dk(mc,.92*(j<3?1.06:.9)*(r===0?1.08:1)),[0,Y(1.56),hz],(r+j)&1)}};

 /* ================= in order ================= */
 if(o5('chest'))chest(SL.chest);
 if(o5('sh')&&(SL.sh.t==='mantle'||SL.sh.t==='fur')){const C=paint(SL.sh.P);mantle({c:SL.sh.t==='fur'?C.fu:kc(C,SL.sh.c,'cw'),trim:SL.sh.trim?kc(C,SL.sh.trim,'tr'):null,pts:SL.sh.pts,fur:SL.sh.t==='fur',len:SL.sh.len,line:ornOf(SL.sh)>=2,dots:ornOf(SL.sh)>=3&&SL.sh.dots!==0})}
 if(LT2.ON&&o5('chest')&&SL.chest.drape){const C=paint(SL.chest.P);for(const d of[].concat(SL.chest.drape))drape(Object.assign({},d,{c:kc(C,d.c,'cw'),trim:d.trim?kc(C,d.trim,'tr'):null,brooch:d.brooch?kc(C,d.brooch,'tr'):null}))}
 if(MD1.ON&&o5('sh')&&SL.sh.cape){const C=paint(SL.sh.P),cp=SL.sh.cape;mantle({c:kc(C,cp.c,'cw'),trim:cp.trim?kc(C,cp.trim,'tr'):null,len:cp.len||0,sc:cp.sc||1.08,vf:cp.vf||0,line:ornOf(SL.sh)>=2,dots:ornOf(SL.sh)>=3&&cp.dots!==0})}
 if(o5('belt'))belt(SL.belt);
 ARMS[0]=X.PB?X.PB.length:0;arms();ARMS[1]=X.PB?X.PB.length:0;
 if(o5('legs'))legs(SL.legs);
 if(o5('feet'))feet(SL.feet);
 if(o5('back')&&!o.__noBack)back(SL.back);/* __noBack: for tools/w57/poke4.js, which finds what shows through a cloak */
 if(o5('head'))head(SL.head);
 for(const s of SLOTS)w5(s);
};
})(typeof window!=='undefined'?window:globalThis);

/* kits4.js: written by mk4.js, do not edit by hand. Every armour look the game has, as kits of armour4.js:
   a palette of roles and a piece for each slot. */
(function(G){G.LP2KITS={"kn":{"name":"Knight of the samples","group":"sample","pal":{"cl":"#6073a4","ck":"#3a4f84","cw":"#42567f","cl2":"#202d50","tr":"#c6a562","pl":"#888386","pl2":"#74768a","en":"#485a84","ma":"#9c938b","le":"#724d40","dk":"#24262f","dev":"#e6e0d8","gv":["#505872",13.15,0.03],"kn":["#6d696b",13.15,0.03]},
"chest":{"t":"tabard","orn":2},
"sh":{"t":"pauld","lames":2,"lastPlain":1,"orn":2},
"hands":{"t":"bracer","orn":2},
"belt":{"t":"h","orn":2},
"legs":{"t":"greave","c":"gv","knee":"kn","orn":2},
"feet":{"t":"sabaton","c":"gv","orn":2},
"back":{"t":"cloak","orn":2}},
"rg":{"name":"Ranger of the samples","group":"sample","pal":{"cl":"#567a5f","ck":"#3d5f48","cw":"#4c6e55","cl2":"#2b3a2c","tr":"#c59676","pl":"#6b6a6c","pl2":"#505156","en":"#5c7060","ma":"#574f47","maMt":12,"le":"#7f6253","dk":"#22201f","dev":"#cfa882","jk":"#4b4642"},
"head":{"t":"hood","c":"cl","mask":1,"mantleTrim":"tr","sprig":1,"orn":2},
"chest":{"t":"jerkin","orn":2},
"sh":{"t":"pauld","roof":"en","lc":["en","en","en"],"lames":3,"finW":0.6,"finT":0.74,"finH":0.03,"finOut":0.014,"mark":1,"orn":2},
"hands":{"t":"bands","gl":"dk","orn":2},
"belt":{"t":"m","knives":1,"orn":2},
"legs":{"t":"greave","knee":"pl2","orn":2},
"feet":{"t":"sabaton","orn":2},
"back":{"t":"cloak","trim":0,"orn":2}},
"h1":{"name":"Iron harness","group":"heavy tier","tier":1,"zone":"Greenmarch","pal":{"pl":"#878682","pl2":"#7b7975","en":"#878581","tr":"#9c9a97","ma":"#9c958d","cl":"#756d65","cl2":"#665c53","ck":"#756d65","cw":"#756d65","le":"#7e5a48","le2":"#674838","dk":"#26262a","dev":"#bab8b4","ac":"#58c890","hm":["#7c5e49",12,0.03]},
"head":{"t":"helm","c":"pl","rim":"tr","crest":0,"crestC":"tr","wings":0,"wingC":"tr","horns":0,"hornC":"dev","crown":0,"gem":0,"coif":0,"bands":1,"orn":1},
"sh":{"t":"pauld","roof":"pl","rim":"tr","fin":0,"lames":1,"lc":["pl","pl"],"lastPlain":1,"lameRim":0,"studs":0,"mark":0,"orn":1},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"keel","rivets":0,"rvc":"tr","dev":0,"devc":"tr","devY":0.02,"devK":0.95,"gem":0,"sl":"mail","skirt":"tassets","tac":"pl","under":"cl","underB":0,"neck":"collar","colC":"pl2","colRim":0,"colH":0.05,"orn":1},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","gaunt":0,"gc":"pl","orn":1},
"belt":{"t":"m","buckC":0,"pouch":[38],"orn":1},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","cuisse":0,"orn":1},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":1},
"back":{"t":"cloak","c":"ck","trim":"hm","lin":"cl2","row":0,"dev":0,"devc":"tr","orn":1}},
"h2":{"name":"Bronze harness","group":"heavy tier","tier":2,"zone":"Mirkwold","pal":{"pl":"#999795","pl2":"#7c7a76","en":"#898682","tr":"#b08848","ma":"#9c958d","cl":"#756d65","cl2":"#665c53","ck":"#756d65","cw":"#756d65","le":"#7e5a48","le2":"#674838","dk":"#26262a","dev":"#bebcb8","ac":"#58c890","hm":["#7c5e49",12,0.03]},
"head":{"t":"helm","c":"pl","rim":"tr","crest":"ridge","crestC":"tr","wings":0,"wingC":"tr","horns":0,"hornC":"dev","crown":0,"gem":0,"coif":0,"bands":1,"orn":1},
"sh":{"t":"pauld","roof":"pl","rim":"tr","fin":0,"lames":2,"lc":["pl","pl"],"lastPlain":1,"studs":0,"mark":0,"orn":1},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"keel","rivets":1,"rvc":"tr","dev":0,"devc":"tr","devY":0.02,"devK":0.95,"gem":0,"sl":"mail","skirt":"tassets","tac":"pl","under":"cl","underB":0,"neck":"collar","colC":"pl2","colRim":0,"colH":0.05,"orn":1},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","gaunt":0,"gc":"pl","orn":1},
"belt":{"t":"m","buckC":0,"pouch":[38],"orn":1},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","cuisse":0,"orn":1},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":1},
"back":{"t":"cloak","c":"ck","trim":"hm","lin":"cl2","row":0,"dev":0,"devc":"tr","orn":1}},
"h3":{"name":"Steel harness","group":"heavy tier","tier":3,"zone":"Stonereach","pal":{"pl":"#adaba8","pl2":"#7d7b78","en":"#908e8a","tr":"#c1bfbb","ma":"#9c958d","cl":"#746c64","cl2":"#645b51","ck":"#746c64","cw":"#746c64","le":"#7e5a48","le2":"#674838","dk":"#26262a","dev":"#c1bfbb","ac":"#58c890","hm":["#7c5e49",12,0.03]},
"head":{"t":"helm","c":"pl","rim":"tr","crest":"ridge","crestC":"tr","wings":0,"wingC":"tr","horns":0,"hornC":"dev","crown":0,"gem":0,"coif":0,"bowl":"conic","orn":2},
"sh":{"t":"pauld","roof":"pl","rim":"tr","fin":0.25,"lames":2,"lc":["pl","en","pl"],"lastPlain":0,"studs":0,"mark":0,"orn":2},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"vlames","rivets":0,"rvc":"tr","dev":0,"devc":"tr","devY":0.02,"devK":0.95,"gem":0,"sl":"mail","skirt":"tassets","tac":"pl","under":"cl","underB":0,"neck":"collar","colC":"pl","colRim":"tr","colH":0.05,"orn":2},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","gaunt":1,"gc":"pl","orn":2},
"belt":{"t":"m","buckC":0,"pouch":[38],"orn":2},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","cuisse":0,"orn":2},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":2},
"back":{"t":"cloak","c":"ck","trim":"hm","lin":"cl2","row":0,"dev":0,"devc":"tr","orn":2}},
"h4":{"name":"Blackened harness","group":"heavy tier","tier":4,"zone":"Duskmoor","pal":{"pl":"#5f626a","pl2":"#494b52","en":"#494b52","tr":"#cac9c6","ma":"#9c958d","cl":"#746c64","cl2":"#645b51","ck":"#746c64","cw":"#746c64","le":"#7e5a48","le2":"#674838","dk":"#26262a","dev":"#d7d6d3","ac":"#58c890","hm":["#7c5e49",12,0.03]},
"head":{"t":"helm","c":"pl","rim":"tr","crest":"ridge","crestC":"tr","wings":0,"wingC":"tr","horns":0,"hornC":"dev","crown":0,"gem":0,"coif":0,"orn":2},
"sh":{"t":"pauld","roof":"pl","rim":"tr","fin":0.45,"lames":2,"lc":["pl","en","pl"],"lastPlain":0,"studs":0,"mark":0,"orn":2},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"flute","rivets":0,"rvc":"tr","dev":0,"devc":"tr","devY":0.02,"devK":0.95,"gem":0,"sl":"mail","skirt":"tassets","tac":"pl","under":"cl","underB":0,"neck":"collar","colC":"pl","colRim":"tr","colH":0.05,"orn":2},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","gaunt":1,"gc":"pl","orn":2},
"belt":{"t":"h","buckC":"tr","pouch":[38],"orn":2},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","cuisse":1,"orn":2},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":2},
"back":{"t":"cloak","c":"ck","trim":"hm","lin":"cl2","row":0,"dev":0,"devc":"tr","orn":2}},
"h5":{"name":"Rimesteel harness","group":"heavy tier","tier":5,"zone":"Rimefells","pal":{"pl":"#afb9c6","pl2":"#626d80","en":"#6c788d","tr":"#cfd6df","ma":"#9aa2ad","cl":"#697380","cl2":"#5b6470","ck":"#697380","cw":"#697380","le":"#7e5a48","le2":"#674838","dk":"#26262a","dev":"#cfd6df","ac":"#58c890","hm":["#abb2bd",0,0.03]},
"head":{"t":"helm","c":"pl","rim":"tr","crest":"ridge","crestC":"tr","wings":1,"wingC":"tr","horns":0,"hornC":"dev","crown":0,"gem":0,"coif":0,"orn":2},
"sh":{"t":"pauld","roof":"pl","rim":"tr","fin":0.6,"lames":3,"lc":["pl","en","pl"],"lastPlain":0,"studs":0,"mark":0,"orn":2},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"chev","rivets":0,"rvc":"tr","dev":0,"devc":"tr","devY":0.02,"devK":0.95,"gem":0,"sl":"mail","skirt":"ranks","tac":"pl","under":"cl","underB":"tr","neck":"collar","colC":"pl","colRim":"tr","colH":0.05,"orn":2},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","gaunt":1,"gc":"pl","orn":2},
"belt":{"t":"h","buckC":"tr","pouch":[38],"orn":2},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","cuisse":1,"orn":2},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":2},
"back":{"t":"cloak","c":"ck","trim":"hm","lin":"cl2","row":1,"dev":0,"devc":"tr","orn":2}},
"h6":{"name":"Fenforged harness","group":"heavy tier","tier":6,"zone":"Sallowmire","pal":{"pl":"#a9afb7","pl2":"#797f87","en":"#868c94","tr":"#b97b50","ma":"#9c958d","cl":"#697080","cl2":"#59606d","ck":"#697080","cw":"#697080","le":"#7e5a48","le2":"#674838","dk":"#26262a","dev":"#c2c7ce","ac":"#58c890"},
"head":{"t":"helm","c":"pl","rim":"tr","crest":"ridge","crestC":"tr","wings":0,"wingC":"tr","horns":0,"hornC":"dev","crown":0,"gem":0,"coif":0,"bowl":"conic","orn":3},
"sh":{"t":"pauld","roof":"pl","rim":"tr","fin":0.7,"lames":3,"lc":["pl","en","pl"],"lastPlain":0,"studs":1,"mark":0,"orn":3},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"tband","rivets":1,"rvc":"tr","dev":0,"devc":"tr","devY":0.02,"devK":0.95,"gem":0,"sl":"mail","skirt":"ranks","tac":"pl","under":"cl","underB":"tr","neck":"collar","colC":"pl","colRim":"tr","colH":0.05,"orn":3},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","gaunt":1,"gc":"pl","orn":3},
"belt":{"t":"h","buckC":"tr","pouch":[38],"orn":3},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","cuisse":1,"orn":3},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","lin":"cl2","row":1,"dev":0,"devc":"tr","orn":3}},
"h7":{"name":"Gilded harness","group":"heavy tier","tier":7,"zone":"Fairweald","pal":{"pl":"#969ca5","pl2":"#6e747d","en":"#7a8089","tr":"#c9a24e","ma":"#91969e","cl":"#646b78","cl2":"#525863","ck":"#646b78","cw":"#646b78","le":"#7e5a48","le2":"#674838","dk":"#26262a","dev":"#acb2ba","ac":"#58c890"},
"head":{"t":"helm","c":"pl","rim":"tr","crest":"ridge","crestC":"tr","wings":0,"wingC":"tr","horns":1,"hornC":"dev","crown":0,"gem":0,"coif":1,"bands":1,"orn":3},
"sh":{"t":"pauld","roof":"pl","rim":"tr","fin":0.85,"lames":3,"lc":["pl","en","pl"],"lastPlain":0,"studs":0,"mark":1,"orn":3},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"vlames","rivets":0,"rvc":"tr","dev":0,"devc":"tr","devY":0.02,"devK":0.95,"gem":1,"sl":"mail","skirt":"ranks","tac":"pl","under":"mail","underB":"tr","neck":"collar","colC":"pl","colRim":"tr","colH":0.05,"orn":3},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","gaunt":1,"gc":"pl","orn":3},
"belt":{"t":"h","buckC":"tr","pouch":[38],"orn":3},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","cuisse":1,"orn":3},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","lin":"cl2","row":1,"dev":"sun","devc":"tr","orn":3}},
"h8":{"name":"Starforged harness","group":"heavy tier","tier":8,"zone":"Blackreach","pal":{"pl":"#d3a86a","pl2":"#9f7643","en":"#bf8e50","tr":"#d6dae0","ma":"#787d85","cl":"#49494f","cl2":"#36363a","ck":"#e3e0d8","cw":"#49494f","le":"#7e5a48","le2":"#674838","dk":"#26262a","dev":"#d6dae0","ac":"#bfe2ff"},
"head":{"t":"helm","c":"pl","rim":"tr","crest":"ridge","crestC":"tr","wings":0,"wingC":"tr","horns":0,"hornC":"dev","crown":1,"gem":1,"coif":1,"orn":3},
"sh":{"t":"pauld","roof":"pl","rim":"tr","fin":1,"lames":3,"lc":["pl","en","pl"],"lastPlain":0,"studs":0,"mark":1,"orn":3},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"chev","rivets":0,"rvc":"tr","dev":"star","devc":"tr","devY":0.02,"devK":0.95,"gem":0,"sl":"mail","skirt":"ranks","tac":"pl","under":"mail","underB":"tr","neck":"collar","colC":"pl","colRim":"tr","colH":0.05,"orn":3},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","gaunt":1,"gc":"pl","orn":3},
"belt":{"t":"h","buckC":"tr","pouch":[38],"orn":3},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","cuisse":1,"orn":3},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","lin":"cl2","row":1,"dev":"star","devc":"pl","rowC":"pl","orn":3}},
"lr1":{"name":"Linen robes","group":"light tier (robe)","tier":1,"zone":"Greenmarch","pal":{"cl":"#748664","cl2":"#647455","pn":"#cec0a8","bd":"#d5c6a9","tr":"#94918c","cw":"#d5c5ae","sl":"#748664","ck":"#6e805e","le":"#72584a","le2":"#5a4539","ac":"#4a8a5a","lg":"#505d44","dk":"#2a2a2c","dev":"#d5c6a9","sa":["#c7b796",0,0.03],"br":["#72584a",12,0.03],"sc":["#d5c5ae",0,0.03],"bd2":["#9c805c",0,0.03]},
"head":{"t":"hood","c":"cw","orn":1},
"sh":{"t":"mantle","c":"cw","trim":0,"pts":0,"len":0,"orn":1},
"chest":{"t":"robe","c":"cl","hem":"bd","braid":0,"runes":0,"front":0,"pipe":0,"part":0,"panel":0,"over":0,"stole":0,"dev":0,"devc":"tr","devY":0.12,"devK":0.5,"neck":"cowl","cowlTrim":0,"clasp":0,"sl":"cloth","bell":0,"b":0,"orph":0,"orn":1},
"hands":{"t":"wraps","c":"sa","orn":1},
"belt":{"t":"sash","c":"sa","orn":1},
"legs":{"t":"trews","wound":"le","orn":1},
"feet":{"t":"shoes","c":"le","orn":1},
"back":{"t":"cloak","c":"ck","trim":0,"lin":"pn","len":0.31,"row":0,"dev":0,"devc":"tr","orn":1}},
"lr2":{"name":"Woollen robes","group":"light tier (robe)","tier":2,"zone":"Mirkwold","pal":{"cl":"#728565","cl2":"#617554","pn":"#cdbea4","bd":"#d5c6a9","tr":"#94918c","cw":"#d5c5ae","sl":"#728565","ck":"#6b815d","le":"#72584a","le2":"#5a4539","ac":"#4a9a64","lg":"#4e5e43","dk":"#2a2a2c","dev":"#d5c6a9","sa":["#bfae8d",0,0.03],"br":["#72584a",12,0.03],"sc":["#d5c5ae",0,0.03],"bd2":["#93754e",0,0.03]},
"head":{"t":"hat","c":"cl2","band":"le","feather":0,"orn":1},
"sh":{"t":"mantle","c":"cw","trim":0,"pts":0,"len":0,"orn":1},
"chest":{"t":"robe","c":"cl","hem":"bd2","braid":0,"runes":0,"front":"pn","pipe":0,"part":0,"panel":0,"over":0,"stole":0,"dev":0,"devc":"tr","devY":0.12,"devK":0.5,"neck":"cowl","cowlTrim":0,"clasp":0,"sl":"cloth","bell":0,"b":0,"orph":0,"orn":1},
"hands":{"t":"wraps","c":"sa","orn":1},
"belt":{"t":"sash","c":"sa","knot":138,"orn":1},
"legs":{"t":"trews","wound":"le","orn":1},
"feet":{"t":"shoes","c":"le","orn":1},
"back":{"t":"cloak","c":"ck","trim":0,"lin":"pn","len":0.31,"row":0,"dev":0,"devc":"tr","orn":1}},
"lr3":{"name":"Braided robes","group":"light tier (robe)","tier":3,"zone":"Stonereach","pal":{"cl":"#485c9a","cl2":"#34447c","pn":"#59527d","tr":"#c9a24e","cw":"#4a5f9c","sl":"#485c9a","ck":"#4a5f9c","le":"#705645","le2":"#584437","ac":"#3a78c8","lg":"#2a3663","dk":"#2a2a2c","dev":"#c9a24e","sa":["#5168a9",0,0.03],"br":["#50485a",12,0.03],"sc":["#4a5f9c",0,0.03],"bd2":["#a7843e",13.35,0.03]},
"head":{"t":"circlet","c":"tr","orn":2},
"sh":{"t":"mantle","c":"cw","trim":"tr","pts":0,"len":0,"orn":2},
"chest":{"t":"robe","c":"cl","hem":"cl2","braid":"tr","runes":0,"front":0,"pipe":0,"part":0,"panel":0,"over":0,"stole":0,"dev":0,"devc":"tr","devY":0.12,"devK":0.5,"neck":"cowl","cowlTrim":0,"clasp":1,"sl":"cloth","bell":1,"b":"tr","orph":"pn","orn":2},
"hands":{"t":"glove","c":"br","rim":"tr","orn":2},
"belt":{"t":"cord","c":"tr","scroll":1,"orn":2},
"legs":{"t":"trews","wound":0,"orn":2},
"feet":{"t":"shoes","c":"le","orn":2},
"back":{"t":"cloak","c":"ck","trim":"tr","lin":"pn","len":0.31,"row":0,"dev":0,"devc":"tr","orn":2}},
"lr4":{"name":"Embroidered robes","group":"light tier (robe)","tier":4,"zone":"Duskmoor","pal":{"cl":"#485c9a","cl2":"#34447c","pn":"#605683","tr":"#c9a24e","cw":"#4a5f9c","sl":"#485c9a","ck":"#4a5f9c","le":"#705645","le2":"#584437","ac":"#3a78c8","lg":"#2a3663","dk":"#2a2a2c","dev":"#c9a24e","sa":["#5168a9",0,0.03],"br":["#50485a",12,0.03],"sc":["#4a5f9c",0,0.03],"bd2":["#a7843e",13.35,0.03]},
"head":{"t":"circlet","c":"tr","orn":2},
"sh":{"t":"mantle","c":"cw","trim":"tr","pts":0,"len":0,"orn":2},
"chest":{"t":"robe","c":"cl","hem":"cl2","braid":0,"runes":"tr","front":"pn","pipe":"tr","part":"pn","panel":0,"over":0,"stole":0,"dev":0,"devc":"tr","devY":0.12,"devK":0.5,"neck":"cowl","cowlTrim":"tr","clasp":1,"sl":"cloth","bell":1,"b":"tr","orph":0,"orn":2},
"hands":{"t":"glove","c":"br","rim":"tr","orn":2},
"belt":{"t":"sash","c":"sa","sashB":"tr","book":1,"orn":2},
"legs":{"t":"trews","wound":0,"orn":2},
"feet":{"t":"shoes","c":"le","orn":2},
"back":{"t":"cloak","c":"ck","trim":"tr","lin":"pn","len":0.31,"row":0,"dev":0,"devc":"tr","orn":2}},
"lr5":{"name":"Rime-silk robes","group":"light tier (robe)","tier":5,"zone":"Rimefells","pal":{"cl":"#465b95","cl2":"#324379","pn":"#59527d","tr":"#c9a24e","cw":"#495e9a","sl":"#465b95","ck":"#495e9a","le":"#705645","le2":"#584437","ac":"#38a8a0","lg":"#283561","dk":"#2a2a2c","dev":"#c9a24e","sa":["#5168a9",0,0.03],"br":["#50485a",12,0.03],"sc":["#495e9a",0,0.03],"bd2":["#a7843e",13.35,0.03]},
"head":{"t":"hood","c":"cw","trim":"tr","orn":2},
"sh":{"t":"mantle","c":"cw","trim":"tr","pts":1,"len":0,"orn":2},
"chest":{"t":"robe","c":"cl","hem":"tr","braid":"cl2","runes":0,"front":0,"pipe":"tr","part":0,"panel":"pn","over":0,"stole":0,"dev":"star","devc":"tr","devY":0.12,"devK":0.5,"neck":"cowl","cowlTrim":"tr","clasp":1,"sl":"cloth","bell":1,"b":"tr","orph":0,"orn":2},
"hands":{"t":"glove","c":"br","rim":"tr","orn":2},
"belt":{"t":"sash","c":"sa","gem":1,"sashB":"tr","scroll":1,"orn":2},
"legs":{"t":"trews","wound":0,"orn":2},
"feet":{"t":"shoes","c":"le","orn":2},
"back":{"t":"cloak","c":"ck","trim":"tr","lin":"pn","len":0.31,"row":0,"dev":0,"devc":"tr","orn":2}},
"lr6":{"name":"Fen-silk robes","group":"light tier (robe)","tier":6,"zone":"Sallowmire","pal":{"cl":"#497d6a","cl2":"#396a59","pn":"#5d886f","tr":"#c9a24e","cw":"#497d6a","sl":"#497d6a","ck":"#487b66","le":"#705645","le2":"#584437","ac":"#2fb070","lg":"#2e5547","dk":"#2a2a2c","dev":"#c9a24e","sa":["#d8cbac",0,0.03],"br":["#705645",12,0.03],"sc":["#487b66",0,0.03],"bd2":["#a7843e",13.35,0.03]},
"head":{"t":"circlet","c":"tr","orn":3},
"sh":{"t":"mantle","c":"sc","trim":"tr","pts":0,"len":0.06,"orn":3},
"chest":{"t":"robe","c":"cl","hem":"tr","braid":0,"runes":0,"front":"pn","pipe":"tr","part":0,"panel":0,"over":0,"stole":0,"dev":0,"devc":"tr","devY":0.12,"devK":0.5,"neck":"cowl","cowlTrim":"tr","clasp":1,"sl":"cloth","bell":1,"b":"tr","orph":0,"orn":3},
"hands":{"t":"glove","c":"br","rim":"tr","orn":3},
"belt":{"t":"sash","c":"sa","roundPouch":1,"book":1,"orn":3},
"legs":{"t":"trews","wound":0,"orn":3},
"feet":{"t":"shoes","c":"le","orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","lin":"pn","len":0.2,"row":1,"dev":0,"devc":"tr","orn":3}},
"lr7":{"name":"Gold-thread robes","group":"light tier (robe)","tier":7,"zone":"Fairweald","pal":{"cl":"#3e7469","cl2":"#2d5a50","pn":"#85804f","tr":"#c9a24e","cw":"#3e7469","sl":"#3e7469","ck":"#3e7469","le":"#705645","le2":"#584437","ac":"#2fb070","lg":"#244840","dk":"#2a2a2c","dev":"#c9a24e","sa":["#407e6d",0,0.03],"br":["#535d4d",12,0.03],"sc":["#3e7469",0,0.03],"bd2":["#a7843e",13.35,0.03]},
"head":{"t":"circlet","c":"tr","orn":3},
"sh":{"t":"mantle","c":"sc","trim":"tr","pts":1,"len":0.06,"orn":3},
"chest":{"t":"robe","c":"cl","hem":"cl2","braid":"tr","runes":0,"front":0,"pipe":"tr","part":0,"panel":0,"over":"pn","stole":0,"dev":0,"devc":"tr","devY":0.12,"devK":0.5,"neck":"cowl","cowlTrim":"tr","clasp":1,"sl":"cloth","bell":2,"b":"tr","orph":"pn","orn":3},
"hands":{"t":"glove","c":"br","rim":"tr","orn":3},
"belt":{"t":"cord","c":"tr","gem":1,"scroll":1,"orn":3},
"legs":{"t":"trews","wound":0,"orn":3},
"feet":{"t":"shoes","c":"le","orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","lin":"pn","len":0.31,"row":1,"dev":"sun","devc":"tr","orn":3}},
"lr8":{"name":"Starweave robes","group":"light tier (robe)","tier":8,"zone":"Blackreach","pal":{"cl":"#805d76","cl2":"#664760","pn":"#6d7b95","tr":"#c9a24e","cw":"#6d7b95","sl":"#805d76","ck":"#6b7993","le":"#705645","le2":"#584437","ac":"#9a4ad0","lg":"#52394d","dk":"#2a2a2c","dev":"#c9a24e","sa":["#8d7b95",0,0.03],"br":["#705645",12,0.03],"sc":["#6b7993",0,0.03],"bd2":["#a7843e",13.35,0.03]},
"head":{"t":"circlet","c":"tr","orn":3},
"sh":{"t":"mantle","c":"sc","trim":"tr","pts":0,"len":0.06,"orn":3},
"chest":{"t":"robe","c":"cl","hem":"tr","braid":"cl2","runes":0,"front":0,"pipe":"tr","part":0,"panel":"pn","over":0,"stole":"tr","dev":0,"devc":"tr","devY":0.12,"devK":0.5,"neck":"cowl","cowlTrim":"tr","clasp":1,"sl":"cloth","bell":2,"b":"tr","orph":0,"orn":3},
"hands":{"t":"glove","c":"br","rim":"tr","orn":3},
"belt":{"t":"sash","c":"sa","sashB":"tr","gem":1,"book":1,"orn":3},
"legs":{"t":"trews","wound":0,"orn":3},
"feet":{"t":"shoes","c":"le","orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","lin":"pn","len":0.2,"row":1,"dev":"star","devc":"tr","orn":3}},
"lt1":{"name":"Linen tunic","group":"light tier (tunic)","tier":1,"zone":"Greenmarch","pal":{"cl":"#748664","cl2":"#647455","le":"#755b4a","le2":"#5e4a38","en":"#9d9b97","pl":"#9d9b97","pl2":"#7a7774","tr":"#b1afab","sl":"#748664","cw":"#6f805b","ck":"#6e805e","ac":"#58c890","pn":"#647455","lg":"#505d44","dk":"#2a2a2c","dev":"#b1afab","bt":["#685040",12,0.03],"br":["#72584a",12,0.03],"kn":["#755b4a",12,0.03],"sc":["#647455",0,0.03],"fe":["#d8cdb4",0,0.03]},
"head":{"t":"hood","c":"cw","short":1,"brooch":0,"orn":1},
"sh":{"t":"pauld","k":0.84,"roof":"le","rim":"le2","fin":0,"flat":1,"lames":0,"lc":["le"],"lameRim":0,"studs":1,"lugs":0,"orn":1},
"chest":{"t":"doublet","c":"cl","quilt":0,"neck":0,"colC":"le","colRim":0,"scarfC":"sc","scarfEnd":0,"breast":0,"bpc":"en","rim":"tr","straps":1,"strapC":"le","buckC":"tr","sl":"cloth","slc":"cl","puffC":"cl2","skirt":"short","b":0,"dev":0,"devc":"tr","devY":0.06,"devK":0.6,"skPt":0,"orn":1},
"hands":{"t":"glove","c":"br","orn":1},
"belt":{"t":"m","buckC":0,"pouch":[36],"orn":1},
"legs":{"t":"trews","wound":"le","orn":1},
"feet":{"t":"boots","c":"bt","straps":2,"cap":0,"capC":"en","orn":1},
"back":{"t":"cape","c":"ck","trim":0,"lin":"cl2","row":0,"dev":0,"devc":"tr","orn":1}},
"lt2":{"name":"Woollen tunic","group":"light tier (tunic)","tier":2,"zone":"Mirkwold","pal":{"cl":"#718565","cl2":"#617554","le":"#785b4a","le2":"#614839","en":"#a2a09c","pl":"#a2a09c","pl2":"#7b7975","tr":"#b7b5b1","sl":"#718565","cw":"#718565","ck":"#6b815d","ac":"#58c890","pn":"#617554","lg":"#4e5e43","dk":"#2a2a2c","dev":"#b7b5b1","bt":["#6b5341",12,0.03],"br":["#72584a",12,0.03],"kn":["#785b4a",12,0.03],"sc":["#617554",0,0.03],"fe":["#d8cdb4",0,0.03]},
"head":{"t":"hat","c":"cl2","band":"le","feather":0,"orn":1},
"sh":{"t":"pauld","k":0.84,"roof":"le","rim":"le2","fin":0,"flat":1,"lames":1,"lc":["le"],"lameRim":0,"studs":1,"lugs":0,"orn":1},
"chest":{"t":"doublet","c":"cl","quilt":0,"neck":"collar","colC":"le","colRim":0,"scarfC":"sc","scarfEnd":0,"breast":0,"bpc":"en","rim":"tr","straps":1,"strapC":"le","buckC":"tr","sl":"cloth","slc":"cl","puffC":"cl2","skirt":"short","b":0,"dev":0,"devc":"tr","devY":0.06,"devK":0.6,"skPt":0,"orn":1},
"hands":{"t":"glove","c":"br","orn":1},
"belt":{"t":"m","buckC":0,"pouch":[36],"orn":1},
"legs":{"t":"breech","knee":"kn","rim":0,"orn":1},
"feet":{"t":"boots","c":"bt","straps":2,"cap":0,"capC":"en","orn":1},
"back":{"t":"cape","c":"ck","trim":0,"lin":"cl2","row":0,"dev":0,"devc":"tr","orn":1}},
"lt3":{"name":"Braided tunic","group":"light tier (tunic)","tier":3,"zone":"Stonereach","pal":{"cl":"#5370ac","cl2":"#4561a0","le":"#705645","le2":"#584437","en":"#5879ac","pl":"#6185bd","pl2":"#48669b","tr":"#c9a24e","sl":"#5370ac","cw":"#526fab","ck":"#4e6cab","ac":"#3a78c8","pn":"#4561a0","lg":"#374d80","dk":"#2a2a2c","dev":"#c9a24e","bt":["#654e3e",12,0.03],"br":["#705645",12,0.03],"kn":["#705645",12,0.03],"sc":["#526fab",0,0.03],"fe":["#d8cdb4",0,0.03]},
"head":{"t":"hat","c":"cl2","band":"tr","feather":"fe","orn":2},
"sh":{"t":"pauld","k":0.86,"roof":"en","rim":"tr","fin":0.2,"lames":1,"lc":["en","en"],"lugs":0,"mark":0,"orn":2},
"chest":{"t":"doublet","c":"cl","quilt":0,"neck":"scarf","colC":"le","colRim":0,"scarfC":"sc","scarfEnd":0,"breast":"keel","bpc":"en","rim":"tr","straps":0,"strapC":"le","buckC":"tr","sl":"cloth","slc":"cl","puffC":"cl2","skirt":"short","b":"tr","dev":0,"devc":"tr","devY":0.06,"devK":0.6,"skPt":0,"orn":2},
"hands":{"t":"bands","c":"en","rim":"tr","gl":"le","orn":2},
"belt":{"t":"m","buckC":"tr","pouch":[36],"flask":1,"orn":2},
"legs":{"t":"breech","knee":"kn","rim":0,"orn":2},
"feet":{"t":"boots","c":"bt","straps":2,"cap":0,"capC":"en","orn":2},
"back":{"t":"cape","c":"ck","trim":"tr","lin":"cl2","row":0,"dev":0,"devc":"tr","orn":2}},
"lt4":{"name":"Embroidered tunic","group":"light tier (tunic)","tier":4,"zone":"Duskmoor","pal":{"cl":"#5370ac","cl2":"#4561a0","le":"#705645","le2":"#584437","en":"#5879ac","pl":"#6185bd","pl2":"#48669b","tr":"#c9a24e","sl":"#5370ac","cw":"#526fab","ck":"#4e6cab","ac":"#3a78c8","pn":"#505467","lg":"#505467","dk":"#2a2a2c","dev":"#c9a24e","bt":["#654e3e",12,0.03],"br":["#705645",12,0.03],"kn":["#705645",12,0.03],"sc":["#526fab",0,0.03],"fe":["#d8cdb4",0,0.03]},
"head":{"t":"circlet","c":"tr","orn":2},
"sh":{"t":"pauld","k":0.86,"roof":"en","rim":"tr","fin":0.3,"lames":1,"lc":["en","en"],"lugs":0,"mark":0,"orn":2},
"chest":{"t":"doublet","c":"cl","quilt":1,"neck":"scarf","colC":"le","colRim":0,"scarfC":"sc","scarfEnd":0,"breast":"keel","bpc":"en","rim":"tr","straps":0,"strapC":"le","buckC":"tr","sl":"cloth","slc":"cl","puffC":"pn","skirt":"short","b":"tr","dev":0,"devc":"tr","devY":0.06,"devK":0.6,"skPt":0,"orn":2},
"hands":{"t":"bands","c":"en","rim":"tr","gl":"le","orn":2},
"belt":{"t":"m","buckC":"tr","pouch":[36],"flask":1,"orn":2},
"legs":{"t":"breech","knee":"kn","rim":0,"orn":2},
"feet":{"t":"boots","c":"bt","straps":2,"cap":0,"capC":"en","orn":2},
"back":{"t":"cape","c":"ck","trim":"tr","lin":"cl2","row":0,"dev":0,"devc":"tr","orn":2}},
"lt5":{"name":"Rime-silk tunic","group":"light tier (tunic)","tier":5,"zone":"Rimefells","pal":{"cl":"#42517c","cl2":"#303c63","le":"#645246","le2":"#4e4035","en":"#505f81","pl":"#58688e","pl2":"#3d4a6b","tr":"#c9a24e","sl":"#42517c","cw":"#485789","ck":"#3d4b79","ac":"#3a78c8","pn":"#303c63","lg":"#26304f","dk":"#2a2a2c","dev":"#c9a24e","bt":["#494547",12,0.03],"br":["#554a51",12,0.03],"kn":["#444855",13.15,0.03],"sc":["#485789",0,0.03],"fe":["#e6dcc0",0,0.03]},
"head":{"t":"hat","c":"cl2","band":"tr","feather":"fe","orn":2},
"sh":{"t":"pauld","k":0.86,"roof":"en","rim":"tr","fin":0.4,"lames":2,"lc":["en","en"],"mark":0,"orn":2},
"chest":{"t":"coat","c":"cl","len":0.6,"tails":1,"pipe":"tr","front":"cl2","breast":"keel","bpc":"en","rim":"tr","neck":"scarf","scarfC":"sc","scarfEnd":0,"sl":"puff","slc":"cl","b":"tr","orn":2},
"hands":{"t":"bands","c":"en","rim":"tr","gl":"le","orn":2},
"belt":{"t":"h","pouch":[38],"dagger":0,"flask":1,"scroll":186,"orn":2},
"legs":{"t":"breech","knee":"kn","rim":0,"orn":2},
"feet":{"t":"boots","c":"bt","straps":2,"cap":1,"capC":"en","orn":2},
"back":{"t":"cape","c":"ck","trim":"tr","lin":"cl2","row":0,"dev":0,"devc":"tr","orn":2}},
"lt6":{"name":"Fen-silk tunic","group":"light tier (tunic)","tier":6,"zone":"Sallowmire","pal":{"cl":"#497d6a","cl2":"#396a59","le":"#705645","le2":"#584437","en":"#3f6d5c","pl":"#467865","pl2":"#305a4c","tr":"#c9a24e","sl":"#497d6a","cw":"#497d6a","ck":"#417a67","ac":"#2fb070","pn":"#ded2b4","lg":"#2e5547","dk":"#2a2a2c","dev":"#c9a24e","bt":["#645446",12,0.03],"br":["#705645",12,0.03],"kn":["#705645",12,0.03],"sc":["#497d6a",0,0.03],"fe":["#e6dcc0",0,0.03]},
"head":{"t":"circlet","c":"tr","orn":3},
"sh":{"t":"pauld","k":0.86,"roof":"en","rim":"tr","fin":0.5,"lames":2,"lc":["en","en"],"mark":0,"orn":3},
"chest":{"t":"doublet","c":"cl","quilt":1,"neck":"scarf","colC":"le","colRim":0,"scarfC":"sc","scarfEnd":0,"breast":"keel","bpc":"en","rim":"tr","straps":0,"strapC":"le","buckC":"tr","sl":"puff","slc":"cl","puffC":"pn","skirt":"short","b":"tr","dev":0,"devc":"tr","devY":0.06,"devK":0.6,"skPt":0.05,"orn":3},
"hands":{"t":"bands","c":"en","rim":"tr","gl":"le","orn":3},
"belt":{"t":"h","pouch":[38],"dagger":0,"flask":1,"scroll":186,"orn":3},
"legs":{"t":"breech","knee":"kn","rim":"tr","orn":3},
"feet":{"t":"boots","c":"bt","straps":2,"cap":1,"capC":"en","orn":3},
"back":{"t":"cape","c":"ck","trim":"tr","lin":"cl2","row":1,"dev":0,"devc":"tr","orn":3}},
"lt7":{"name":"Gold-thread tunic","group":"light tier (tunic)","tier":7,"zone":"Fairweald","pal":{"cl":"#407e6d","cl2":"#306658","le":"#705645","le2":"#584437","en":"#447b71","pl":"#4b877c","pl2":"#36685f","tr":"#c9a24e","sl":"#407e6d","cw":"#407e6d","ck":"#377566","ac":"#2fb070","pn":"#67675c","lg":"#67675c","dk":"#2a2a2c","dev":"#c9a24e","bt":["#684e3e",12,0.03],"br":["#705645",12,0.03],"kn":["#705645",12,0.03],"sc":["#407e6d",0,0.03],"fe":["#e6dcc0",0,0.03]},
"head":{"t":"hat","c":"cl2","band":"tr","feather":"fe","brimRim":1,"orn":3},
"sh":{"t":"pauld","k":0.86,"roof":"en","rim":"tr","fin":0.6,"lames":2,"lc":["en","en"],"mark":1,"orn":3},
"chest":{"t":"doublet","c":"cl","quilt":0,"neck":"scarf","colC":"le","colRim":0,"scarfC":"sc","scarfEnd":0,"breast":"keel","bpc":"en","rim":"tr","straps":0,"strapC":"le","buckC":"tr","sl":"puff","slc":"cl","puffC":"pn","skirt":"short","b":"tr","dev":"harp","devc":"tr","devY":0.03,"devK":0.85,"skPt":0.05,"orn":3},
"hands":{"t":"bands","c":"en","rim":"tr","gl":"le","orn":3},
"belt":{"t":"h","pouch":[38],"dagger":1,"flask":1,"scroll":186,"orn":3},
"legs":{"t":"breech","knee":"kn","rim":"tr","orn":3},
"feet":{"t":"boots","c":"bt","straps":2,"cap":1,"capC":"en","orn":3},
"back":{"t":"cape","c":"ck","trim":"tr","lin":"cl2","row":1,"dev":"harp","devc":"tr","orn":3}},
"lt8":{"name":"Starweave tunic","group":"light tier (tunic)","tier":8,"zone":"Blackreach","pal":{"cl":"#805d76","cl2":"#664760","le":"#705645","le2":"#584437","en":"#5a6a89","pl":"#637496","pl2":"#4b5775","tr":"#c9a24e","sl":"#805d76","cw":"#6b7993","ck":"#6b7b98","ac":"#9a4ad0","pn":"#ded2b4","lg":"#52394d","dk":"#2a2a2c","dev":"#c9a24e","bt":["#594e4a",12,0.03],"br":["#705645",12,0.03],"kn":["#705645",12,0.03],"sc":["#6b7993",0,0.03],"fe":["#e6dcc0",0,0.03]},
"head":{"t":"circlet","c":"tr","orn":3},
"sh":{"t":"pauld","k":0.86,"roof":"en","rim":"tr","fin":0.7,"lames":2,"lc":["en","en"],"mark":1,"orn":3},
"chest":{"t":"doublet","c":"cl","quilt":1,"neck":"scarf","colC":"le","colRim":0,"scarfC":"sc","scarfEnd":0,"breast":"keel","bpc":"en","rim":"tr","straps":0,"strapC":"le","buckC":"tr","sl":"puff","slc":"cl","puffC":"pn","skirt":"short","b":"tr","dev":"star","devc":"tr","devY":0.06,"devK":0.6,"skPt":0.05,"orn":3},
"hands":{"t":"bands","c":"en","rim":"tr","gl":"le","orn":3},
"belt":{"t":"h","pouch":[38],"dagger":1,"flask":1,"scroll":186,"orn":3},
"legs":{"t":"breech","knee":"kn","rim":"tr","orn":3},
"feet":{"t":"boots","c":"bt","straps":2,"cap":1,"capC":"en","orn":3},
"back":{"t":"cape","c":"ck","trim":"tr","lin":"cl2","row":1,"dev":"star","devc":"tr","orn":3}},
"mr1":{"name":"Leather harness","group":"medium tier (ranger)","tier":1,"zone":"Greenmarch","pal":{"cl":"#748157","cl2":"#65734a","cw":"#8e6950","ck":"#748455","le":"#715b4c","le2":"#5d493b","jk":"#4f3f35","tr":"#a8a6a2","pl":"#b3b3b1","pl2":"#7d7d7c","ma":"#715442","maMt":12,"dk":"#25221f","lg":"#2c2824","dev":"#b68d4a","ac":"#58c890","pd":["#7a6253",12,0.03],"pdr":["#9a7b68",12,0.03],"kn":["#675042",12,0.03],"mk":["#785640",0,0.03],"bt":["#5f4735",12,0.03],"br":["#695144",12,0.03]},
"head":{"t":"hood","c":"cw","short":1,"brooch":1,"trim":0,"mask":0,"maskC":"mk","orn":1},
"sh":{"t":"pauld","flat":1,"fin":0,"finH":0,"finW":1,"roof":"pd","rim":"pdr","rw":0.03,"studs":1,"lugs":0,"lames":2,"lc":["pd","pd","pd"],"mark":0,"orn":1},
"chest":{"t":"jerkin","c":"jk","plain":1,"studsB":0,"studC":"tr","yokeRim":0,"sprigs":0,"sl":"cloth","slc":"jk","skirt":"points","skQuilt":0,"skc":"jk","b":0,"orn":1},
"hands":{"t":"glove","c":"br","orn":1},
"belt":{"t":"m","buckC":0,"pouch":[36],"roundPouch":0,"dagger":0,"orn":1},
"legs":{"t":"breech","knee":"kn","rim":0,"orn":1},
"feet":{"t":"boots","c":"bt","straps":2,"cap":0,"capC":"kn","orn":1},
"back":{"t":"cloak","c":"ck","trim":0,"lin":"cl2","len":0.5,"row":0,"dev":0,"devc":"tr","orn":1}},
"mr2":{"name":"Studded harness","group":"medium tier (ranger)","tier":2,"zone":"Mirkwold","pal":{"cl":"#748156","cl2":"#647249","cw":"#758052","ck":"#738354","le":"#715b4c","le2":"#5d493b","jk":"#4f3f35","tr":"#a8a6a2","pl":"#b3b3b1","pl2":"#7d7d7c","ma":"#715442","maMt":12,"dk":"#25221f","lg":"#2c2824","dev":"#b68d4a","ac":"#58c890","pd":["#7a6253",12,0.03],"pdr":["#9a7b68",12,0.03],"kn":["#675042",12,0.03],"mk":["#617342",0,0.03],"bt":["#5f4735",12,0.03],"br":["#695144",12,0.03]},
"head":{"t":"hood","c":"cw","short":1,"brooch":1,"trim":0,"mask":0,"maskC":"mk","orn":1},
"sh":{"t":"pauld","flat":1,"fin":0,"finH":0,"finW":1,"roof":"pd","rim":"pdr","rw":0.03,"studs":1,"lugs":0,"lames":3,"lc":["pd","pd","pd"],"mark":0,"orn":1},
"chest":{"t":"jerkin","c":"jk","plain":1,"studsB":1,"studC":"tr","yokeRim":0,"sprigs":0,"sl":"quilt","slc":"jk","skirt":"points","skQuilt":0,"skc":"jk","b":0,"orn":1},
"hands":{"t":"glove","c":"br","orn":1},
"belt":{"t":"m","buckC":0,"pouch":[36],"roundPouch":0,"dagger":0,"orn":1},
"legs":{"t":"breech","knee":"kn","rim":0,"orn":1},
"feet":{"t":"boots","c":"bt","straps":2,"cap":0,"capC":"kn","orn":1},
"back":{"t":"cloak","c":"ck","trim":0,"lin":"cl2","len":0.5,"row":0,"dev":0,"devc":"tr","orn":1}},
"mr3":{"name":"Quilted harness","group":"medium tier (ranger)","tier":3,"zone":"Stonereach","pal":{"cl":"#738055","cl2":"#647148","cw":"#737f53","ck":"#737f53","le":"#725848","le2":"#5b4638","jk":"#503e32","tr":"#a8a6a2","pl":"#b3b3b1","pl2":"#7d7d7c","ma":"#715442","maMt":12,"dk":"#25221f","lg":"#2c2824","dev":"#b68d4a","ac":"#58c890","pd":["#7b604e",12,0.03],"pdr":["#9c7963",12,0.03],"kn":["#675042",12,0.03],"mk":["#647148",0,0.03],"bt":["#5f4735",12,0.03],"br":["#695144",12,0.03]},
"head":{"t":"hood","c":"cw","short":1,"brooch":1,"trim":0,"mask":0,"maskC":"mk","orn":2},
"sh":{"t":"pauld","flat":1,"fin":0,"finH":0,"finW":1,"roof":"pd","rim":"pdr","rw":0.03,"studs":1,"lugs":0,"lames":3,"lc":["pd","pd","pd"],"mark":0,"orn":2},
"chest":{"t":"jerkin","c":"jk","plain":0,"studsB":0,"studC":"tr","yokeRim":0,"sprigs":0,"sl":"quilt","slc":"jk","skirt":"points","skQuilt":1,"skc":"jk","b":0,"orn":2},
"hands":{"t":"glove","c":"br","orn":2},
"belt":{"t":"m","buckC":0,"pouch":[36],"roundPouch":1,"dagger":0,"flask":1,"orn":2},
"legs":{"t":"breech","knee":"kn","rim":0,"orn":2},
"feet":{"t":"boots","c":"bt","straps":2,"cap":0,"capC":"kn","orn":2},
"back":{"t":"cloak","c":"ck","trim":0,"lin":"cl2","len":0.5,"row":0,"dev":0,"devc":"tr","orn":2}},
"mr4":{"name":"Bronze-bound harness","group":"medium tier (ranger)","tier":4,"zone":"Duskmoor","pal":{"cl":"#677153","cl2":"#545c45","cw":"#6b645b","ck":"#6b645b","le":"#654e42","le2":"#4d3c32","jk":"#565a61","tr":"#b68d4a","pl":"#adadab","pl2":"#6c6e75","ma":"#7c5d46","maMt":12,"dk":"#25221f","lg":"#2c2824","dev":"#b68d4a","ac":"#58c890","pd":["#605148",12,0.03],"pdr":["#7a665b",12,0.03],"kn":["#6c6e75",13.15,0.03],"mk":["#58585b",0,0.03],"bt":["#5f4735",12,0.03],"br":["#52443e",12,0.03]},
"head":{"t":"hood","c":"cw","short":1,"brooch":1,"trim":"tr","mask":1,"maskC":"mk","orn":2},
"sh":{"t":"pauld","flat":1,"fin":0,"finH":0,"finW":1,"roof":"pd","rim":"tr","rw":0.03,"studs":1,"lugs":0,"lames":3,"lc":["pd","pd","pd"],"mark":0,"orn":2},
"chest":{"t":"jerkin","c":"jk","plain":0,"studsB":0,"studC":"tr","yokeRim":"tr","sprigs":0,"sl":"quilt","slc":"jk","skirt":"points","skQuilt":1,"skc":"jk","b":"tr","orn":2},
"hands":{"t":"bands","c":"kn","rim":"tr","gl":"dk","orn":2},
"belt":{"t":"m","buckC":"tr","pouch":[36],"roundPouch":1,"dagger":0,"flask":1,"orn":2},
"legs":{"t":"breech","knee":"kn","rim":"tr","orn":2},
"feet":{"t":"boots","c":"bt","straps":2,"cap":0,"capC":"kn","orn":2},
"back":{"t":"cloak","c":"ck","trim":"tr","lin":"cl2","len":0.31,"row":0,"dev":0,"devc":"tr","orn":2}},
"mr5":{"name":"Rime-tanned harness","group":"medium tier (ranger)","tier":5,"zone":"Rimefells","pal":{"cl":"#5a746a","cl2":"#495c54","cw":"#5b6b66","ck":"#5b6b66","le":"#654e42","le2":"#4d3c32","jk":"#505c59","tr":"#bc9350","pl":"#adadab","pl2":"#636a6d","ma":"#7c5d46","maMt":12,"dk":"#25221f","lg":"#2c2824","dev":"#bc9350","ac":"#58c890","pd":["#605148",12,0.03],"pdr":["#7a665b",12,0.03],"kn":["#636a6d",13.15,0.03],"mk":["#505b5b",0,0.03],"bt":["#5f4735",12,0.03],"br":["#52443e",12,0.03]},
"head":{"t":"hood","c":"cw","short":1,"brooch":1,"trim":"tr","mask":1,"maskC":"mk","orn":2},
"sh":{"t":"pauld","flat":1,"fin":0,"finH":0,"finW":1,"roof":"pd","rim":"tr","rw":0.03,"studs":1,"lugs":0,"lames":3,"lc":["pd","pd","pd"],"mark":0,"orn":2},
"chest":{"t":"jerkin","c":"jk","plain":0,"studsB":0,"studC":"tr","yokeRim":"tr","sprigs":1,"sl":"quilt","slc":"jk","skirt":"points","skQuilt":1,"skc":"jk","b":"tr","orn":2},
"hands":{"t":"bands","c":"kn","rim":"tr","gl":"dk","orn":2},
"belt":{"t":"m","buckC":"tr","pouch":[36],"roundPouch":1,"dagger":1,"flask":1,"orn":2},
"legs":{"t":"breech","knee":"kn","rim":"tr","sheath":1,"orn":2},
"feet":{"t":"boots","c":"bt","straps":2,"cap":0,"capC":"kn","orn":2},
"back":{"t":"cloak","c":"ck","trim":"tr","lin":"cl2","len":0.31,"row":0,"dev":0,"devc":"tr","orn":2}},
"mr6":{"name":"Fenhide harness","group":"medium tier (ranger)","tier":6,"zone":"Sallowmire","pal":{"cl":"#677d99","cl2":"#576d88","cw":"#677d99","ck":"#677d99","le":"#744a4c","le2":"#5c393c","jk":"#513435","tr":"#b68d4a","pl":"#b68d4a","pl2":"#65778f","ma":"#7f5153","maMt":12,"dk":"#25221f","lg":"#2c2824","dev":"#b68d4a","ac":"#58c890","pd":["#6b7e97",13.1,0.03],"pdr":["#798fab",13.1,0.03],"kn":["#65778f",13.15,0.03],"mk":["#607089",0,0.03],"bt":["#5f4735",12,0.03],"br":["#6a4446",12,0.03]},
"head":{"t":"hood","c":"cw","short":1,"brooch":"gem","trim":"tr","mask":1,"maskC":"mk","orn":3},
"sh":{"t":"pauld","flat":1,"fin":0,"finH":0,"finW":1,"roof":"pd","rim":"tr","rw":0.03,"studs":1,"lugs":0,"lames":3,"lc":["pd","pd","pd"],"mark":0,"orn":3},
"chest":{"t":"jerkin","c":"jk","plain":0,"studsB":0,"studC":"tr","yokeRim":"tr","sprigs":1,"sl":"quilt","slc":"jk","skirt":"points","skQuilt":1,"skc":"jk","b":"tr","orn":3},
"hands":{"t":"bands","c":"kn","rim":"tr","gl":"dk","orn":3},
"belt":{"t":"m","buckC":"tr","pouch":[36],"roundPouch":1,"dagger":1,"flask":1,"orn":3},
"legs":{"t":"breech","knee":"kn","rim":"tr","sheath":1,"orn":3},
"feet":{"t":"boots","c":"bt","straps":2,"cap":1,"capC":"kn","orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","lin":"cl2","len":0.31,"row":1,"dev":0,"devc":"tr","orn":3}},
"mr7":{"name":"Gilt-edged harness","group":"medium tier (ranger)","tier":7,"zone":"Fairweald","pal":{"cl":"#6a7f9d","cl2":"#596d8e","cw":"#6a7f9d","ck":"#6a7f9d","le":"#71524b","le2":"#5b4039","jk":"#5b677a","tr":"#c9a24e","pl":"#c9a24e","pl2":"#647691","ma":"#7f5153","maMt":12,"dk":"#25221f","lg":"#2c2824","dev":"#c9a24e","ac":"#3a78c8","pd":["#6a7e9a",13.1,0.03],"pdr":["#788eae",13.1,0.03],"kn":["#647691",13.15,0.03],"mk":["#60708c",0,0.03],"bt":["#5f4735",12,0.03],"br":["#5c6d86",13.1,0.03]},
"head":{"t":"hood","c":"cw","short":1,"brooch":"gem","trim":"tr","mask":1,"maskC":"mk","orn":3},
"sh":{"t":"pauld","flat":0,"fin":1,"finH":0.03,"finW":0.7,"roof":"pd","rim":"tr","rw":0.04,"studs":1,"lugs":0,"lames":3,"lc":["pd","pd","pd"],"mark":1,"orn":3},
"chest":{"t":"jerkin","c":"jk","plain":0,"studsB":0,"studC":"tr","yokeRim":"tr","sprigs":1,"sl":"quilt","slc":"jk","skirt":"points","skQuilt":1,"skc":"jk","b":"tr","orn":3},
"hands":{"t":"bands","c":"kn","rim":"tr","gl":"dk","orn":3},
"belt":{"t":"m","buckC":"tr","pouch":[36],"roundPouch":1,"dagger":1,"flask":1,"orn":3},
"legs":{"t":"breech","knee":"kn","rim":"tr","sheath":1,"orn":3},
"feet":{"t":"boots","c":"bt","straps":2,"cap":1,"capC":"kn","orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","lin":"cl2","len":0.31,"row":1,"dev":"leaf","devc":"tr","orn":3}},
"mr8":{"name":"Shadowweave harness","group":"medium tier (ranger)","tier":8,"zone":"Blackreach","pal":{"cl":"#5c8559","cl2":"#4d7149","cw":"#5c8559","ck":"#5c8559","le":"#684e40","le2":"#533e32","jk":"#54614c","tr":"#c9a24e","pl":"#c9a24e","pl2":"#52764f","ma":"#5c6b54","maMt":12,"dk":"#25221f","lg":"#2c2824","dev":"#c9a24e","ac":"#2fb070","pd":["#567e54",13.1,0.03],"pdr":["#628e5f",13.1,0.03],"kn":["#52764f",13.15,0.03],"mk":["#516b4e",0,0.03],"bt":["#554232",12,0.03],"br":["#4b6d49",13.1,0.03]},
"head":{"t":"hood","c":"cw","short":1,"brooch":"gem","trim":"tr","mask":1,"maskC":"mk","orn":3},
"sh":{"t":"pauld","flat":0,"fin":1,"finH":0.03,"finW":0.7,"roof":"pd","rim":"tr","rw":0.04,"studs":1,"lugs":0,"lames":3,"lc":["pd","pd","pd"],"mark":1,"orn":3},
"chest":{"t":"jerkin","c":"jk","plain":0,"studsB":0,"studC":"tr","yokeRim":"tr","sprigs":1,"sl":"quilt","slc":"jk","skirt":"points","skQuilt":1,"skc":"jk","b":"tr","orn":3},
"hands":{"t":"bands","c":"kn","rim":"tr","gl":"dk","orn":3},
"belt":{"t":"m","buckC":"tr","pouch":[36],"roundPouch":1,"dagger":1,"flask":1,"orn":3},
"legs":{"t":"breech","knee":"kn","rim":"tr","sheath":1,"orn":3},
"feet":{"t":"boots","c":"bt","straps":2,"cap":1,"capC":"kn","orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","lin":"cl2","len":0.31,"row":1,"dev":"tree","devc":"tr","orn":3}},
"mb1":{"name":"Leather harness","group":"medium tier (burglar)","tier":1,"zone":"Greenmarch","pal":{"cl":"#665a4f","cl2":"#4c4440","cw":"#786151","ck":"#706457","le":"#685242","le2":"#513e32","jk":"#4b3b2f","tr":"#a8a6a2","pl":"#a0a4aa","pl2":"#707377","ma":"#5b4a3f","maMt":12,"dk":"#232021","lg":"#2a2626","dev":"#b68d4a","pd":["#775b49",12,0.03],"pdr":["#96735c",12,0.03],"kn":["#5d4a3b",12,0.03],"mk":["#5a473b",0,0.03],"br":["#5f4b3d",12,0.03],"bt":["#574537",12,0.03]},
"head":{"t":"hood","c":"cw","short":1,"brooch":1,"trim":0,"mask":0,"maskC":"mk","orn":1},
"sh":{"t":"pauld","flat":1,"fin":0,"finH":0,"finW":1,"roof":"pd","rim":"pdr","rw":0.03,"studs":1,"lugs":0,"lames":1,"lc":["pd","pd"],"mark":0,"orn":1},
"chest":{"t":"jerkin","c":"jk","plain":1,"studsB":0,"studC":"tr","yoke":0,"band":4,"sl":"cloth","slc":"jk","skirt":"points","skQuilt":0,"skc":"jk","b":0,"orn":1},
"hands":{"t":"glove","c":"br","orn":1},
"belt":{"t":"m","buckC":0,"pouch":[36],"knives":1,"orn":1},
"legs":{"t":"breech","knee":"kn","rim":0,"orn":1},
"feet":{"t":"boots","c":"bt","straps":2,"orn":1},
"back":{"t":"cape","c":"ck","trim":0,"lin":"cl2","orn":1}},
"mb2":{"name":"Studded harness","group":"medium tier (burglar)","tier":2,"zone":"Mirkwold","pal":{"cl":"#5f544c","cl2":"#494139","cw":"#6e5c51","ck":"#695c54","le":"#654e40","le2":"#4d3c32","jk":"#48382e","tr":"#a8a6a2","pl":"#a0a4aa","pl2":"#707377","ma":"#5b4a3f","maMt":12,"dk":"#232021","lg":"#2a2626","dev":"#b68d4a","pd":["#735d4b",12,0.03],"pdr":["#91755f",12,0.03],"kn":["#5b4639",12,0.03],"mk":["#52443c",0,0.03],"br":["#5d483b",12,0.03],"bt":["#544236",12,0.03]},
"head":{"t":"hood","c":"cw","short":1,"brooch":1,"trim":0,"mask":0,"maskC":"mk","orn":1},
"sh":{"t":"pauld","flat":1,"fin":0,"finH":0,"finW":1,"roof":"pd","rim":"pdr","rw":0.03,"studs":1,"lugs":0,"lames":2,"lc":["pd","pd"],"mark":0,"orn":1},
"chest":{"t":"jerkin","c":"jk","plain":1,"studsB":1,"studC":"tr","yoke":0,"band":4,"sl":"quilt","slc":"jk","skirt":"points","skQuilt":0,"skc":"jk","b":0,"orn":1},
"hands":{"t":"glove","c":"br","orn":1},
"belt":{"t":"m","buckC":0,"pouch":[36],"knives":1,"orn":1},
"legs":{"t":"breech","knee":"kn","rim":0,"orn":1},
"feet":{"t":"boots","c":"bt","straps":2,"orn":1},
"back":{"t":"cape","c":"ck","trim":0,"lin":"cl2","orn":1}},
"mb3":{"name":"Quilted harness","group":"medium tier (burglar)","tier":3,"zone":"Stonereach","pal":{"cl":"#595149","cl2":"#423a36","cw":"#6e5c51","ck":"#625951","le":"#654e40","le2":"#4d3c32","jk":"#48382e","tr":"#b1afab","pl":"#a0a4aa","pl2":"#707377","ma":"#5b4a3f","maMt":12,"dk":"#232021","lg":"#2a2626","dev":"#b68d4a","pd":["#735d4b",12,0.03],"pdr":["#91755f",12,0.03],"kn":["#5b4639",12,0.03],"mk":["#59514d",0,0.03],"br":["#5d483b",12,0.03],"bt":["#544236",12,0.03]},
"head":{"t":"hood","c":"cw","short":1,"brooch":1,"trim":0,"mask":1,"maskC":"mk","orn":2},
"sh":{"t":"pauld","flat":1,"fin":0,"finH":0,"finW":1,"roof":"pd","rim":"pdr","rw":0.03,"studs":1,"lugs":0,"lames":2,"lc":["pd","pd"],"mark":0,"orn":2},
"chest":{"t":"jerkin","c":"jk","plain":0,"studsB":0,"studC":"tr","yoke":0,"band":5,"sl":"quilt","slc":"jk","skirt":"points","skQuilt":0,"skc":"jk","b":0,"orn":2},
"hands":{"t":"glove","c":"br","orn":2},
"belt":{"t":"m","buckC":0,"pouch":[36],"knives":1,"orn":2},
"legs":{"t":"breech","knee":"kn","rim":0,"sheath":1,"orn":2},
"feet":{"t":"boots","c":"bt","straps":2,"orn":2},
"back":{"t":"cape","c":"ck","trim":0,"lin":"cl2","orn":2}},
"mb4":{"name":"Bronze-bound harness","group":"medium tier (burglar)","tier":4,"zone":"Duskmoor","pal":{"cl":"#585450","cl2":"#3e3c3a","cw":"#676460","ck":"#615d58","le":"#5a4840","le2":"#463932","jk":"#40342e","tr":"#b68d4a","pl":"#a0a4aa","pl2":"#707377","ma":"#675349","maMt":12,"dk":"#232021","lg":"#2a2626","dev":"#b68d4a","pd":["#5f4d44",12,0.03],"pdr":["#786155",12,0.03],"kn":["#585552",13.15,0.03],"mk":["#515155",0,0.03],"br":["#52433b",12,0.03],"bt":["#4b3d36",12,0.03]},
"head":{"t":"hood","c":"cw","short":1,"brooch":1,"trim":0,"mask":1,"maskC":"mk","orn":2},
"sh":{"t":"pauld","flat":1,"fin":0,"finH":0,"finW":1,"roof":"pd","rim":"tr","rw":0.03,"studs":1,"lugs":0,"lames":2,"lc":["pd","pd"],"mark":0,"orn":2},
"chest":{"t":"jerkin","c":"jk","plain":0,"studsB":0,"studC":"tr","yoke":0,"band":5,"sl":"quilt","slc":"jk","skirt":"strips","skQuilt":0,"skc":"jk","b":"tr","orn":2},
"hands":{"t":"bands","c":"kn","rim":"tr","gl":"dk","orn":2},
"belt":{"t":"m","buckC":"tr","pouch":[36],"knives":1,"flask":12,"orn":2},
"legs":{"t":"breech","knee":"kn","rim":"tr","sheath":1,"orn":2},
"feet":{"t":"boots","c":"bt","straps":2,"orn":2},
"back":{"t":"cape","c":"ck","trim":0,"lin":"cl2","orn":2}},
"mb5":{"name":"Rime-tanned harness","group":"medium tier (burglar)","tier":5,"zone":"Rimefells","pal":{"cl":"#8c484b","cl2":"#653439","cw":"#635f5f","ck":"#9a4f53","le":"#5a4840","le2":"#463932","jk":"#40342e","tr":"#bc9350","pl":"#a7abb1","pl2":"#75787c","ma":"#675349","maMt":12,"dk":"#232021","lg":"#2a2626","dev":"#bc9350","pd":["#5f4d44",12,0.03],"pdr":["#786155",12,0.03],"kn":["#5a5151",13.15,0.03],"mk":["#8c484b",0,0.03],"br":["#52433b",12,0.03],"bt":["#4b3d36",12,0.03]},
"head":{"t":"hood","c":"cw","short":1,"brooch":1,"trim":0,"mask":1,"maskC":"mk","orn":2},
"sh":{"t":"pauld","flat":1,"fin":0,"finH":0,"finW":1,"roof":"pd","rim":"tr","rw":0.03,"studs":1,"lugs":0,"lames":2,"lc":["pd","pd"],"mark":0,"orn":2},
"chest":{"t":"jerkin","c":"jk","plain":0,"studsB":0,"studC":"tr","yoke":0,"band":5,"sl":"quilt","slc":"jk","skirt":"strips","skQuilt":0,"skc":"jk","b":"tr","orn":2},
"hands":{"t":"bands","c":"kn","rim":"tr","gl":"dk","orn":2},
"belt":{"t":"m","buckC":"tr","pouch":[36],"knives":1,"flask":12,"orn":2},
"legs":{"t":"breech","knee":"kn","rim":"tr","sheath":1,"orn":2},
"feet":{"t":"boots","c":"bt","straps":2,"orn":2},
"back":{"t":"cloak","c":"ck","trim":0,"lin":"cl2","orn":2}},
"mb6":{"name":"Fenhide harness","group":"medium tier (burglar)","tier":6,"zone":"Sallowmire","pal":{"cl":"#8e4d58","cl2":"#6b3840","cw":"#9c505e","ck":"#9c5460","le":"#664448","le2":"#503537","jk":"#493134","tr":"#b68d4a","pl":"#a0a4aa","pl2":"#707377","ma":"#754e53","maMt":12,"dk":"#232021","lg":"#2a2626","dev":"#b68d4a","pd":["#7a4e54",12,0.03],"pdr":["#9b636b",12,0.03],"kn":["#5c3d41",12,0.03],"mk":["#783e4a",0,0.03],"br":["#5e3f42",12,0.03],"bt":["#55393d",12,0.03]},
"head":{"t":"hood","c":"cw","short":1,"brooch":1,"trim":0,"mask":1,"maskC":"mk","orn":3},
"sh":{"t":"pauld","flat":1,"fin":0,"finH":0,"finW":1,"roof":"pd","rim":"tr","rw":0.03,"studs":1,"lugs":0,"lames":2,"lc":["pd","pd"],"mark":0,"orn":3},
"chest":{"t":"jerkin","c":"jk","plain":0,"studsB":0,"studC":"tr","yoke":0,"band":6,"sl":"quilt","slc":"jk","skirt":"strips","skQuilt":0,"skc":"jk","b":"tr","orn":3},
"hands":{"t":"bands","c":"kn","rim":"tr","gl":"dk","orn":3},
"belt":{"t":"m","buckC":"tr","pouch":[36],"knives":1,"flask":12,"orn":3},
"legs":{"t":"breech","knee":"kn","rim":"tr","sheath":1,"orn":3},
"feet":{"t":"boots","c":"bt","straps":2,"orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","lin":"cl2","orn":3}},
"mb7":{"name":"Gilt-edged harness","group":"medium tier (burglar)","tier":7,"zone":"Fairweald","pal":{"cl":"#744f74","cl2":"#553855","cw":"#82547e","ck":"#805780","le":"#5a4455","le2":"#463544","jk":"#41313d","tr":"#c9a24e","pl":"#a7abb1","pl2":"#75787c","ma":"#674e62","maMt":12,"dk":"#232021","lg":"#2a2626","dev":"#c9a24e","pd":["#764c72",13.1,0.03],"pdr":["#855681",13.1,0.03],"kn":["#6f486c",13.15,0.03],"mk":["#5b3f5e",0,0.03],"br":["#523f4e",12,0.03],"bt":["#4b3948",12,0.03]},
"head":{"t":"hood","c":"cw","short":1,"brooch":1,"trim":"tr","mask":1,"maskC":"mk","orn":3},
"sh":{"t":"pauld","flat":0,"fin":1,"finH":0.03,"finW":0.7,"roof":"pd","rim":"tr","rw":0.04,"studs":1,"lugs":0,"lames":2,"lc":["pd","pd"],"mark":1,"orn":3},
"chest":{"t":"jerkin","c":"jk","plain":0,"studsB":0,"studC":"tr","yoke":0,"band":6,"sl":"quilt","slc":"jk","skirt":"strips","skQuilt":0,"skc":"jk","b":"tr","orn":3},
"hands":{"t":"bands","c":"kn","rim":"tr","gl":"dk","orn":3},
"belt":{"t":"m","buckC":"tr","pouch":[36],"knives":1,"flask":12,"orn":3},
"legs":{"t":"breech","knee":"kn","rim":"tr","sheath":1,"orn":3},
"feet":{"t":"boots","c":"bt","straps":2,"orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","lin":"cl2","row":1,"orn":3}},
"mb8":{"name":"Shadowweave harness","group":"medium tier (burglar)","tier":8,"zone":"Blackreach","pal":{"cl":"#4b4b52","cl2":"#36363e","cw":"#515159","ck":"#52525b","le":"#494547","le2":"#373537","jk":"#353133","tr":"#c9a24e","pl":"#a7abb1","pl2":"#75787c","ma":"#544f52","maMt":12,"dk":"#232021","lg":"#2a2626","dev":"#c9a24e","pd":["#4f4f59",13.1,0.03],"pdr":["#595965",13.1,0.03],"kn":["#4a4a54",13.15,0.03],"mk":["#3e3e46",0,0.03],"br":["#433f41",12,0.03],"bt":["#3e3a3c",12,0.03]},
"head":{"t":"hood","c":"cw","short":1,"brooch":1,"trim":"tr","mask":1,"maskC":"mk","orn":3},
"sh":{"t":"pauld","flat":0,"fin":1,"finH":0.03,"finW":0.7,"roof":"pd","rim":"tr","rw":0.04,"studs":1,"lugs":0,"lames":2,"lc":["pd","pd"],"mark":1,"orn":3},
"chest":{"t":"jerkin","c":"jk","plain":0,"studsB":0,"studC":"tr","yoke":0,"band":6,"sl":"quilt","slc":"jk","skirt":"strips","skQuilt":0,"skc":"jk","b":"tr","orn":3},
"hands":{"t":"bands","c":"kn","rim":"tr","gl":"dk","orn":3},
"belt":{"t":"m","buckC":"tr","pouch":[36],"knives":1,"flask":12,"orn":3},
"legs":{"t":"breech","knee":"kn","rim":"tr","sheath":1,"orn":3},
"feet":{"t":"boots","c":"bt","straps":2,"orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","lin":"cl2","row":1,"orn":3}},
"mk":{"name":"Marchknight's harness","group":"heavy set","pal":{"pl":"#8c8c88","pl2":"#6e6e6c","en":"#7a7a78","tr":"#b8995a","cl":"#6b8243","cl2":"#3b4726","ck":"#6b8243","cw":"#6b8243","ma":"#8a8058","maMt":0,"le":"#7a5238","le2":"#553826","dk":"#2a2622","dev":"#dcc58a"},
"sh":{"t":"pauld","fin":0,"roof":"pl","rim":"tr","lames":3,"lc":["pl","pl","pl"],"boss":1,"studs":1,"orn":2},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"chev","rivets":1,"rvc":"tr","neck":"collar","colC":"pl","sl":"quilt","skirt":"tabard","c":"cl","b":"tr","orn":2},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","orn":2},
"belt":{"t":"m","buckC":"tr","pouch":[38],"orn":2},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","orn":2},
"feet":{"t":"boots","c":"le","straps":2,"cap":1,"capC":"pl","rim":"tr","orn":2}},
"bs":{"name":"Bluecrest Sentinel","group":"heavy set","pal":{"cl":"#4c63b7","cl2":"#394a9c","ck":"#4c63b7","cw":"#465ba9","en":"#44589f","pl":"#828faa","pl2":"#66728f","tr":"#c9a24e","ma":"#808fb2","le":"#7b5a41","le2":"#664835","dk":"#404458","dev":"#d9dce1"},
"head":{"t":"helm","c":"pl","rim":"tr","crest":"ridge","crestC":"tr","orn":3},
"sh":{"t":"pauld","fin":0.1,"roof":"pl","rim":"tr","lames":2,"lc":["en","en"],"boss":1,"orn":3},
"chest":{"t":"tabard","c":"cl","bc":"en","b":"tr","sl":"scale","orn":3},
"hands":{"t":"bracer","c":"en","rim":"tr","elbow":"pl","orn":3},
"belt":{"t":"h","orn":3},
"legs":{"t":"greave","c":"pl2","knee":"pl","rim":"tr","orn":3},
"feet":{"t":"sabaton","c":"pl2","rim":"tr","orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","dev":"tree","devc":"dev","row":1,"orn":3}},
"ro":{"name":"Red Oath","group":"heavy set","pal":{"cl":"#ac3139","cl2":"#a72931","ck":"#a02d35","cw":"#9b2c33","en":"#b33c41","pl":"#6d7480","pl2":"#575f6c","tr":"#c1c6cd","gd":["#c9a24e",13.35,0.03],"ma":"#8d8a8c","le":"#7b5a41","le2":"#664835","dk":"#4c4453","dev":"#d1d5db"},
"head":{"t":"helm","c":"pl","rim":"tr","crest":"ridge","crestC":"tr","bowl":"conic","orn":3},
"sh":{"t":"pauld","fin":0.4,"finW":0.8,"roof":"pl","rim":"tr","lames":3,"lc":["en","en","en"],"mark":1,"orn":3},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"vlames","neck":"cowl","sl":"mail","skirt":"tabard","c":"cl","b":"tr","orn":3},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","orn":3},
"belt":{"t":"h","buckC":"gd","orn":3},
"legs":{"t":"greave","c":"pl2","knee":"pl","rim":"tr","orn":3},
"feet":{"t":"sabaton","c":"pl2","rim":"tr","orn":3},
"back":{"t":"cloak","c":"ck","trim":"cl2","band":0.06,"row":1,"orn":3}},
"mw":{"name":"Marchwarden","group":"heavy set","pal":{"cl":"#6f7e4c","cl2":"#5e6c3d","cw":"#7f9057","en":"#6a7647","pl":"#848992","pl2":"#696f79","tr":"#a7acb3","ma":"#667446","maMt":0,"ml":["#9298a2",17,0.03],"le":"#775843","le2":"#5d4333","rp":["#926c4e",12,0.03],"dk":"#515349"},
"head":{"t":"kettle","c":"pl","rim":"tr","coifC":"ml","orn":2},
"sh":{"t":"pauld","fin":0,"roof":"en","rim":"tr","lames":2,"lc":["en","en"],"studs":1,"orn":2},
"chest":{"t":"doublet","c":"cl","quilt":1,"breast":"keel","bpc":"pl","rim":"tr","rivets":1,"rvc":"tr","sl":"quilt","skirt":"short","b":0,"neck":0,"orn":2},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","orn":2},
"belt":{"t":"cord","c":"rp","pouch":[38],"orn":2},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","orn":2},
"feet":{"t":"boots","c":"le","straps":2,"cap":1,"capC":"pl","rim":"tr","orn":2}},
"ww":{"name":"Whitewing Guard","group":"heavy set","pal":{"pl":"#d3d8e0","pl2":"#a2aab7","en":"#404e8c","tr":"#959da9","sv":["#eaedf2",13.35,0.03],"cl":"#495aa9","cl2":"#344288","ck":"#495aa9","cw":"#495aa9","ma":"#aeb4be","le":"#7b5a41","le2":"#664835","dk":"#22243a","dev":"#e2e6ec","ac":"#47b36a","mk":["#344288",0,0.03]},
"head":{"t":"helm","c":"pl","rim":"tr","wings":1,"wingC":"pl","mask":1,"maskC":"mk","crest":"ridge","crestC":"tr","orn":3},
"sh":{"t":"pauld","fin":0.3,"roof":"pl","rim":"tr","lames":3,"lc":["pl","pl","pl"],"mark":1,"orn":3},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"vlames","neck":"collar","colC":"pl","sl":"mail","skirt":"tabard","c":"cl","b":"sv","orn":3},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","gaunt":1,"gc":"pl","orn":3},
"belt":{"t":"h","buckC":"sv","orn":3},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","cuisse":1,"orn":3},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":3},
"back":{"t":"cloak","c":"ck","trim":"sv","dev":"tree","devc":"dev","row":1,"orn":3}},
"ac":{"name":"Ashcrest Ward","group":"heavy set","pal":{"pl":"#657791","pl2":"#52627b","en":"#af3d4c","tr":"#bd8b51","cl":"#bb3f54","cl2":"#902f3e","ck":"#bb3f54","cw":"#bb3f54","ma":"#8f8a88","le":"#7b5a41","le2":"#664835","dk":"#26202a","dev":"#c4c8cf","ac":"#47b36a"},
"head":{"t":"helm","c":"pl","rim":"tr","crest":"plume","crestC":"cl","nasal":0,"bowl":"elven","tall":0,"orn":3},
"sh":{"t":"pauld","fin":0.55,"finW":0.65,"roof":"pl","rim":"tr","lames":2,"lc":["en","en"],"boss":1,"orn":3},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"keel","straps":1,"strapC":"le","buckC":"tr","neck":"collar","colC":"pl","sl":"mail","skirt":"tassets","tac":"en","under":"cl","underB":"tr","orn":3},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","orn":3},
"belt":{"t":"h","gem":1,"orn":3},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","orn":3},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","dev":"tree","devc":"dev","row":1,"orn":3}},
"el":{"name":"Emberleaf Warden","group":"heavy set","pal":{"pl":"#3c7a63","pl2":"#464a53","en":"#397760","tr":"#cf8f3f","cl":"#448a70","cl2":"#37755e","ck":"#448a70","cw":"#448a70","or":["#a66129",0,0.03],"ma":"#77726c","le":"#7b5a41","le2":"#664835","dk":"#1f2226","ac":"#e8922c","dev":"#cf8f3f","mk":["#3d424a",0,0.03]},
"head":{"t":"helm","c":"pl2","rim":"tr","mask":1,"maskC":"mk","crest":"ridge","crestC":"tr","bowl":"elven","tall":0,"orn":3},
"sh":{"t":"pauld","fin":0.65,"finW":0.65,"roof":"pl","rim":"tr","lames":3,"lc":["pl","pl","pl"],"mark":1,"orn":3},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"chev","gem":1,"neck":"collar","colC":"pl2","sl":"mail","skirt":"ranks","tac":"pl","under":"cl","underB":"tr","orn":3},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl2","orn":3},
"belt":{"t":"h","orn":3},
"legs":{"t":"greave","c":"pl2","knee":"pl","rim":"tr","orn":3},
"feet":{"t":"sabaton","c":"pl2","rim":"tr","orn":3},
"back":{"t":"cloak","c":"ck","lin":"or","trim":"tr","row":1,"dev":"leaf","devc":"dev","orn":3}},
"sg":{"name":"Starwing Vanguard","group":"heavy set","pal":{"pl":"#455180","pl2":"#323c5f","en":"#455180","tr":"#c7cdd6","cu":["#ba6c41",13.35,0.03],"cs":["#c76e41",12,0.03],"cl":"#515f96","cl2":"#c76e41","ck":"#515f96","cw":"#515f96","ma":"#8b8f9c","le":"#7b5a41","le2":"#664835","dk":"#1c1e2a","ac":"#47b36a","dev":"#c7cdd6","mk":["#3b4771",0,0.03]},
"head":{"t":"helm","c":"pl","rim":"tr","wings":1,"wingC":"tr","mask":1,"maskC":"mk","orn":3},
"sh":{"t":"roundel","sides":8,"roof":"pl","rim":"tr","lames":2,"lc":["pl","pl"],"orn":3},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"keel","straps":1,"strapC":"cs","buckC":"tr","neck":"collar","colC":"pl","sl":"mail","skirt":"tassets","tac":"pl","under":"cl","underB":"cu","orn":3},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","orn":3},
"belt":{"t":"h","buckC":"cu","orn":3},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","orn":3},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":3},
"back":{"t":"cloak","c":"ck","lin":"cl2","trim":"cu","row":1,"dev":"star","devc":"tr","orn":3}},
"ss":{"name":"Sunspire Knight","group":"heavy set","pal":{"pl":"#3f5bc2","pl2":"#3249a0","en":"#dbd1b8","tr":"#d2a44c","cl":"#4869de","cl2":"#3b55bc","ck":"#4869de","cw":"#4869de","ma":"#9a958c","le":"#7b5a41","le2":"#664835","dk":"#1e2238","dev":"#d8b35b","ac":"#47b36a"},
"head":{"t":"helm","c":"pl","rim":"tr","crown":1,"nasal":0,"gem":1,"bowl":"elven","tall":0,"orn":3},
"sh":{"t":"pauld","fin":0.4,"roof":"en","rim":"tr","lames":3,"lc":["en","en","en"],"mark":1,"orn":3},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"keel","dev":"sun","devc":"dev","devY":0.03,"devK":0.9,"neck":"collar","colC":"pl","sl":"mail","skirt":"tassets","tac":"pl","under":"cl","underB":"tr","orn":3},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"en","gaunt":1,"gc":"pl","orn":3},
"belt":{"t":"h","orn":3},
"legs":{"t":"greave","c":"pl","knee":"en","rim":"tr","cuisse":1,"orn":3},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","dev":"tree","devc":"dev","row":1,"orn":3}},
"sb":{"name":"Sunward","group":"heavy set","pal":{"pl":"#9c6c37","pl2":"#91602e","en":"#9f6933","tr":"#d3a958","cl":"#cfa862","cl2":"#98632d","ck":"#af7234","cw":"#cfa862","ma":"#9c6c37","le":"#74563d","le2":"#5b422e","dk":"#553d29","dev":"#d3a958"},
"head":{"t":"helm","c":"pl","rim":"tr","crest":"ridge","crestC":"tr","bowl":"conic","orn":3},
"sh":{"t":"pauld","fin":0.2,"roof":"pl","rim":"tr","lames":2,"lc":["pl","en"],"boss":1,"orn":3},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"chev","neck":"collar","colC":"pl","sl":"scale","skirt":"tabard","c":"cl","b":"tr","skDev":"sun","skDevC":"cl2","orn":3},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","orn":3},
"belt":{"t":"h","orn":3},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","orn":3},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":3},
"back":{"t":"cape","c":"ck","trim":"tr","row":1,"dev":"sun","devc":"dev","orn":3}},
"sl":{"name":"Silverleaf","group":"heavy set","pal":{"pl":"#b5bdc8","pl2":"#8a94a1","en":"#8a94a1","tr":"#dee3ea","cl":"#408787","cl2":"#327272","ck":"#408787","cw":"#408787","ma":"#a9b0b8","le":"#484f4f","le2":"#383f3f","dk":"#1c2426","ac":"#3fb6a2","dev":"#dee3ea"},
"head":{"t":"helm","c":"pl","rim":"tr","crest":"ridge","crestC":"tr","tall":0,"gem":1,"bowl":"elven","orn":3},
"sh":{"t":"pauld","fin":0.25,"roof":"pl","rim":"tr","lames":3,"lc":["pl","pl","pl"],"boss":1,"orn":3},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"flute","dev":"leaf","devc":"cl","devY":0.02,"devK":0.8,"neck":"cowl","sl":"mail","skirt":"tabard","c":"cl","b":"tr","skDev":0,"orn":3},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","orn":3},
"belt":{"t":"h","buckC":"tr","gem":1,"orn":3},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","orn":3},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":3},
"back":{"t":"cloak","c":"ck","trim":"pl2","row":1,"dev":"leaf","devc":"dev","orn":3}},
"dt":{"name":"Duskthorn","group":"heavy set","pal":{"pl":"#6e4e6b","pl2":"#533b53","en":"#6e4e6b","tr":"#c4cad2","cl":"#be375d","cl2":"#922747","ck":"#be375d","cw":"#be375d","ma":"#847f86","le":"#654a39","le2":"#4d3a32","dk":"#241c24","dev":"#c4cad2"},
"head":{"t":"helm","c":"pl","rim":"tr","wings":1,"wingC":"tr","crest":"ridge","crestC":"tr","orn":3},
"sh":{"t":"pauld","fin":0.35,"roof":"pl","rim":"tr","lames":3,"lc":["pl","pl","pl"],"mark":1,"orn":3},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"vlames","neck":"collar","colC":"pl","sl":"mail","skirt":"points","skc":"cl","b":"tr","skQuilt":0,"orn":3},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","orn":3},
"belt":{"t":"h","buckC":"tr","orn":3},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","orn":3},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","row":1,"orn":3}},
"ag":{"name":"Amberguard","group":"heavy set","pal":{"pl":"#a0384a","pl2":"#7c2b3b","en":"#a0384a","tr":"#c9a24e","cl":"#e7d6af","cl2":"#bfad89","ck":"#bd3956","cw":"#bd3956","ma":"#8e8a80","le":"#654a39","le2":"#4d3a32","dk":"#2a1c20","dev":"#c9a24e"},
"head":{"t":"helm","c":"pl","rim":"tr","crest":"ridge","crestC":"tr","tall":0,"bowl":"elven","orn":3},
"sh":{"t":"pauld","fin":0.3,"roof":"pl","rim":"tr","lames":2,"lc":["pl","pl"],"boss":1,"orn":3},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"quilt","neck":"collar","colC":"pl","sl":"mail","skirt":"tassets","tac":"pl","under":"cl","underB":"tr","orn":3},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","orn":3},
"belt":{"t":"h","orn":3},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","orn":3},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":3}},
"lg":{"name":"Leafguard of Elderglade","group":"heavy set","pal":{"pl":"#2a7e65","pl2":"#226a5a","en":"#2a7e65","tr":"#d9c488","cl":"#31816c","cl2":"#23624e","ck":"#31816c","cw":"#31816c","ma":"#8e8f86","le":"#564739","dk":"#374945","ac":"#58e6a8","dev":"#e5d69e"},
"head":{"t":"helm","c":"pl","rim":"tr","tall":0,"crest":"ridge","crestC":"tr","wings":1,"wingC":"tr","bowl":"elven","orn":3},
"sh":{"t":"pauld","fin":0.8,"finW":0.7,"finH":0.01,"roof":"pl","rim":"tr","lames":2,"lc":["pl","pl"],"boss":1,"orn":3},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"keel","dev":"leaf","devc":"tr","devY":0.02,"devK":0.8,"neck":"collar","colC":"pl","sl":"mail","skirt":"tassets","tac":"pl","under":"cl","underB":"tr","orn":3},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","orn":3},
"belt":{"t":"h","gem":1,"orn":3},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","cuisse":1,"orn":3},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":3}},
"df":{"name":"Deepforge war-plate","group":"heavy set","pal":{"pl":"#626873","pl2":"#535965","en":"#606774","tr":"#cc8c53","cl":"#c83b32","cl2":"#962a24","ck":"#c83b32","cw":"#c83b32","ma":"#808691","le":"#463c3a","dk":"#221c1c","ac":"#fab247","dev":"#cc8c53"},
"head":{"t":"helm","c":"pl","rim":"tr","squat":1,"crest":"ridge","crestC":"tr","bands":1,"orn":3},
"sh":{"t":"pauld","fin":0,"flat":1,"roof":"pl","rim":"tr","lames":1,"lc":["pl"],"studs":1,"orn":3},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"tband","rivets":1,"rvc":"tr","neck":"collar","colC":"pl","sl":"mail","skirt":"tassets","tac":"pl","under":"cl","underB":"tr","orn":3},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","gaunt":1,"gc":"pl","orn":3},
"belt":{"t":"h","gem":1,"orn":3},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","orn":3},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":3}},
"lw":{"name":"Lantern-warden's plate","group":"heavy set","pal":{"pl":"#505664","pl2":"#404550","en":"#464c58","tr":"#adb6c5","cl":"#746b9b","cl2":"#625886","ck":"#746b9b","cw":"#746b9b","ma":"#696d7d","le":"#3d393f","dk":"#1c1a20","ac":"#fac058","dev":"#adb6c5"},
"head":{"t":"helm","c":"pl","rim":"tr","deep":1,"nasal":0,"orn":3},
"sh":{"t":"pauld","fin":1,"finH":0.045,"finW":0.7,"tipUp":0.035,"tipL":0.03,"roof":"pl","rim":"tr","lames":2,"lc":["pl","pl"],"mark":1,"orn":3},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"flute","gem":1,"neck":"collar","colC":"pl","sl":"mail","skirt":"tabard","c":"cl","b":"tr","skDev":0,"orn":3},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","gaunt":1,"gc":"pl","orn":3},
"belt":{"t":"h","gem":1,"buckC":"tr","orn":3},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","cuisse":1,"orn":3},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":3}},
"wr":{"name":"Wold-reeve's harness","group":"heavy set","pal":{"pl":"#a98546","pl2":"#91703b","en":"#a07c40","tr":"#ceac66","cl":"#d8c596","cl2":"#a89771","ck":"#5b814b","cw":"#5b814b","ma":"#a38043","le":"#875e44","le2":"#724e38","lt":["#aa8464",12,0.03],"dk":"#2a241c","fu":"#a58d70","hp":["#f0e7cb",0,0.03],"dev":"#ceac66"},
"head":{"t":"helm","c":"pl","rim":"tr","crest":"plume","crestC":"hp","bands":1,"orn":2},
"sh":{"t":"roundel","roof":"pl","rim":"tr","lames":1,"lc":["pl"],"orn":2},
"chest":{"t":"cuirass","bpc":"pl","rim":"tr","breast":"quilt","neck":"collar","colC":"le","colRim":0,"sl":"scale","skirt":"strips","skc":"le","b":"tr","orn":2},
"hands":{"t":"bands","c":"pl","rim":"tr","orn":2},
"belt":{"t":"m","buckC":"tr","orn":2},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","orn":2},
"feet":{"t":"boots","c":"le","straps":2,"fur":1,"orn":2}},
"gw":{"name":"Slatecloak","group":"medium set","pal":{"cl":"#5772aa","cl2":"#486195","ck":"#5772aa","cw":"#5772aa","pl":"#546c9b","pl2":"#465b83","en":"#546c9b","tr":"#d1d6db","le":"#705541","le2":"#5a4233","jk":"#5a4233","ma":"#4e679b","maMt":0,"dk":"#3b4150","mk":["#475571",0,0.03],"dev":"#d1d6db"},
"head":{"t":"mask","mask":1,"maskC":"mk","orn":3},
"sh":{"t":"pauld","fin":0.3,"roof":"pl","rim":"tr","lames":3,"lc":["pl","pl","pl"],"orn":3},
"chest":{"t":"coat","c":"cl","quilt":1,"len":0.6,"neck":"cowl","sl":"quilt","b":0,"orn":3},
"hands":{"t":"bands","c":"pl","rim":"tr","gl":"dk","orn":3},
"belt":{"t":"m","pouch":[36],"dagger":1,"orn":3},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","orn":3},
"feet":{"t":"boots","c":"le","straps":2,"orn":3},
"back":{"t":"cloak","c":"ck","trim":"cl2","band":0.05,"row":1,"orn":3}},
"wh":{"name":"Wold-hunter's leathers","group":"medium set","pal":{"cl":"#5f7f4e","cl2":"#4f6d40","ck":"#5f7f4e","cw":"#5f7f4e","jk":"#60824f","le":"#735841","le2":"#5e4634","lt":["#91785c",12,0.03],"pl":"#8f9297","tr":"#b9985a","ma":"#674f3a","maMt":12,"dk":"#3f4533"},
"sh":{"t":"pauld","fin":0,"flat":1,"roof":"lt","rim":"le2","lames":2,"lc":["lt","lt"],"studs":1,"lugs":0,"orn":2},
"chest":{"t":"jerkin","c":"jk","straps":1,"strapC":"le","buckC":"tr","neck":"cowl","sl":"quilt","skirt":"points","skc":"jk","b":0,"orn":2},
"hands":{"t":"glove","c":"le","orn":2},
"belt":{"t":"m","pouch":[36],"dagger":1,"flask":1,"orn":2},
"legs":{"t":"breech","knee":"lt","sheath":1,"orn":2},
"feet":{"t":"boots","c":"le","straps":2,"orn":2},
"back":{"t":"cloak","c":"ck","trim":"cl2","band":0.05,"orn":2},
"head":{"t":"hood","c":"cw","orn":2}},
"tc":{"name":"Copperleaf","group":"medium set","pal":{"cl":"#3b6e57","cl2":"#294f3f","ck":"#3b6e57","cw":"#3b6e57","jk":"#494340","le":"#5f5654","le2":"#342f2e","pd":["#5c5350",12,0.03],"pl":"#555c69","pl2":"#444a56","tr":"#c0804d","go":["#cfa64e",13.35,0.03],"ma":"#514947","maMt":12,"dk":"#292b2d","dev":"#cfa64e"},
"head":{"t":"hood","c":"cw","mask":1,"mantleTrim":"tr","sprig":"go","orn":3},
"sh":{"t":"pauld","fin":0.2,"roof":"pd","rim":"tr","lames":3,"lc":["pd","pd","pd"],"lugs":0,"studs":1,"orn":3},
"chest":{"t":"jerkin","c":"jk","sl":"quilt","orn":3},
"hands":{"t":"bands","c":"pl","rim":"tr","gl":"dk","orn":3},
"belt":{"t":"m","knives":1,"flask":1,"orn":3},
"legs":{"t":"greave","c":"pl","knee":"pl2","rim":"tr","orn":3},
"feet":{"t":"sabaton","c":"pl","rim":"tr","orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","row":1,"dev":"leaf","devc":"go","orn":3}},
"cp":{"name":"Footpad","group":"medium set","pal":{"cl":"#60646d","cl2":"#474b53","ck":"#60646d","cw":"#60646d","jk":"#674f40","le":"#775b49","le2":"#503e32","lt":["#846a52",12,0.03],"pl":"#8f9297","tr":"#8f9297","ma":"#604a3c","maMt":12,"dk":"#36383e","mk":["#545861",0,0.03]},
"head":{"t":"hood","c":"cw","mask":1,"maskC":"mk","orn":2},
"sh":{"t":"pauld","fin":0.3,"roof":"lt","rim":"le2","lames":3,"lc":["lt","lt","lt"],"studs":1,"lugs":0,"orn":2},
"chest":{"t":"jerkin","c":"jk","yoke":0,"band":5,"sl":"quilt","skirt":"strips","skc":"le","b":0,"orn":2},
"hands":{"t":"glove","c":"le","orn":2},
"belt":{"t":"m","pouch":[36],"knives":1,"orn":2},
"legs":{"t":"breech","knee":"lt","sheath":1,"orn":2},
"feet":{"t":"boots","c":"le","straps":2,"orn":2},
"back":{"t":"cape","c":"ck","trim":0,"orn":2}},
"gs":{"name":"Greenshade","group":"medium set","pal":{"cl":"#778541","cl2":"#667337","ck":"#778541","cw":"#778541","jk":"#7b5a42","le":"#876348","le2":"#664935","lt":["#9e7e5f",12,0.03],"tr":"#c9a24e","pl":"#9e7e5f","ma":"#7a5840","maMt":12,"dk":"#403c32","ac":"#3fae6a","mk":["#916342",0,0.03],"dev":"#c9a24e"},
"head":{"t":"hood","c":"cw","trim":"tr","mask":1,"maskC":"mk","orn":3},
"sh":{"t":"pauld","fin":0.2,"roof":"lt","rim":"tr","lames":3,"lc":["lt","lt","lt"],"lugs":0,"orn":3},
"chest":{"t":"jerkin","c":"jk","sl":"quilt","skirt":"coat","skc":"cl","len":0.42,"b":"tr","orn":3},
"hands":{"t":"bands","c":"lt","rim":"tr","gl":"dk","orn":3},
"belt":{"t":"m","buckC":"tr","gem":1,"pouch":[36],"flask":1,"orn":3},
"legs":{"t":"breech","knee":"lt","rim":"tr","orn":3},
"feet":{"t":"boots","c":"le","straps":2,"orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","row":1,"orn":3}},
"ms":{"name":"Mistshade","group":"medium set","pal":{"cl":"#5d708a","cl2":"#4c5e77","ck":"#5d708a","cw":"#5d708a","pn":"#45868c","jk":"#45454c","le":"#60606a","le2":"#35353b","pl":"#556172","pl2":"#454f5f","tr":"#c0804d","ma":"#52525b","maMt":12,"dk":"#1c1c21","mk":["#4c5e77",0,0.03]},
"head":{"t":"hood","c":"cw","mask":1,"maskC":"mk","orn":3},
"sh":{"t":"pauld","fin":0.5,"finW":0.7,"roof":"pl","rim":"tr","lames":2,"lc":["pl","pl"],"orn":3},
"chest":{"t":"coat","c":"cl","len":0.55,"tails":1,"front":"pn","pipe":"tr","sl":"quilt","b":"tr","frog":1,"orn":3},
"hands":{"t":"bands","c":"pl","rim":"tr","gl":"dk","orn":3},
"belt":{"t":"m","buckC":"tr","orn":3},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","orn":3},
"feet":{"t":"boots","c":"le","straps":2,"orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","row":1,"orn":3}},
"ds":{"name":"Duskwood","group":"medium set","pal":{"cl":"#5d626d","cl2":"#454953","jk":"#5d626d","le":"#645d5a","le2":"#332f2e","pl":"#575d68","pl2":"#444953","tr":"#b27f4e","ma":"#55504d","maMt":12,"dk":"#1c1918"},
"head":{"t":"helm","c":"pl","rim":"tr","crest":"ridge","crestC":"tr","wings":1,"wingC":"tr","bowl":"elven","tall":0,"orn":3},
"sh":{"t":"pauld","fin":0.3,"roof":"pl","rim":"tr","lames":3,"lc":["pl","pl","pl"],"orn":3},
"chest":{"t":"jerkin","c":"jk","straps":1,"strapC":"le","buckC":"tr","sl":"quilt","skirt":"points","skc":"jk","b":"tr","orn":3},
"hands":{"t":"bands","c":"pl","rim":"tr","gl":"dk","orn":3},
"belt":{"t":"m","knives":1,"buckC":"tr","orn":3},
"legs":{"t":"greave","c":"pl","knee":"pl","rim":"tr","orn":3},
"feet":{"t":"boots","c":"le","straps":2,"orn":3}},
"gh":{"name":"Gilded Shade","group":"medium set","pal":{"cl":"#413f49","cl2":"#292730","ck":"#413f49","cw":"#413f49","jk":"#3c3b46","le":"#71533d","le2":"#5b4230","pd":["#454451",12,0.03],"pl":"#42414d","tr":"#c9a24e","ma":"#42414d","maMt":12,"dk":"#17161a","mk":["#3a3840",0,0.03],"dev":"#c9a24e"},
"head":{"t":"hood","c":"cw","trim":"tr","mask":1,"maskC":"mk","mantleTrim":"tr","sprig":"tr","orn":3},
"sh":{"t":"pauld","fin":0.5,"finW":0.7,"roof":"pd","rim":"tr","lames":2,"lc":["pd","pd"],"mark":1,"orn":3},
"chest":{"t":"jerkin","c":"jk","straps":1,"strapC":"le","buckC":"tr","yokeRim":"tr","sl":"quilt","skirt":"points","skc":"jk","b":"tr","orn":3},
"hands":{"t":"bands","c":"pd","rim":"tr","gl":"dk","orn":3},
"belt":{"t":"h","buckC":"tr","pouch":[38],"flask":1,"orn":3},
"legs":{"t":"breech","knee":"pd","rim":"tr","orn":3},
"feet":{"t":"boots","c":"le","straps":2,"cap":1,"capC":"tr","orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","dev":"leaf","devc":"dev","row":1,"orn":3}},
"nw":{"name":"Night-walker's coat","group":"medium set","pal":{"cl":"#5a5e6e","cl2":"#e73542","ck":"#5a5e6e","cw":"#5a5e6e","pn":"#e73542","pp":"#ada89d","jk":"#464147","le":"#625c64","le2":"#332f35","pl":"#828996","tr":"#828996","ma":"#544f55","maMt":12,"dk":"#1c191d","mk":["#404450",0,0.03]},
"head":{"t":"hood","c":"cw","mask":1,"maskC":"mk","orn":2},
"sh":{"t":"pauld","fin":1,"finH":0.03,"finW":0.65,"roof":"le","rim":"pp","lames":1,"lc":["le"],"lugs":0,"orn":2},
"chest":{"t":"coat","c":"cl","len":0.34,"front":"pn","pipe":"pp","sl":"cloth","b":"pp","orn":2},
"hands":{"t":"glove","c":"le","rim":"pp","orn":2},
"belt":{"t":"m","knives":1,"orn":2},
"legs":{"t":"breech","knee":"le","sheath":1,"orn":2},
"feet":{"t":"boots","c":"le","straps":2,"orn":2},
"back":{"t":"cape","c":"ck","lin":"cl2","trim":"pp","orn":2}},
"hp":{"name":"Harpwright","group":"light set","pal":{"cl":"#a1487f","cl2":"#7b3360","sl":"#a1487f","cw":"#e1d2b0","pn":"#eddfbf","sc":["#eddfbf",0,0.03],"tr":"#c9a24e","le":"#7c5a41","le2":"#634a35","dk":"#2a1e26","lg":"#6f2e56","ac":"#a04a8e","dev":"#c9a24e","fe":["#e9dfc4",0,0.03],"sa":["#cbb894",0,0.03]},
"head":{"t":"hat","c":"cl2","band":"tr","feather":"fe","orn":3},
"sh":{"t":"mantle","c":"cl2","trim":"tr","len":-0.04,"orn":3},
"chest":{"t":"doublet","c":"cl","quilt":1,"neck":"scarf","scarfC":"sc","scarfEnd":0,"sl":"puff","slc":"cl","puffC":"pn","skirt":"short","b":"tr","dev":"harp","devc":"tr","devY":0.03,"devK":0.95,"orn":3},
"hands":{"t":"glove","c":"le","rim":"tr","orn":3},
"belt":{"t":"sash","c":"sa","scroll":1,"orn":3},
"legs":{"t":"trews","wound":"le","orn":3},
"feet":{"t":"shoes","c":"le","orn":3}},
"gl":{"name":"Greenlay","group":"light set","pal":{"cl":"#458b5b","cl2":"#38764d","sl":"#458b5b","cw":"#eddfbf","pn":"#eddfbf","sc":["#eddfbf",0,0.03],"ck":"#438d5c","tr":"#c9a24e","le":"#7c5a41","le2":"#634a35","dk":"#1e2a22","lg":"#326a45","ac":"#4fb070","dev":"#c9a24e"},
"head":{"t":"circlet","c":"tr","orn":3},
"sh":{"t":"mantle","c":"cl2","trim":"tr","len":-0.04,"orn":3},
"chest":{"t":"doublet","c":"cl","quilt":1,"neck":"scarf","scarfC":"sc","scarfEnd":0,"sl":"cloth","skirt":"short","b":"tr","dev":"tree","devc":"tr","devY":0.02,"devK":0.7,"skPt":0.04,"orn":3},
"hands":{"t":"glove","c":"le","rim":"tr","orn":3},
"belt":{"t":"cord","c":"tr","flask":1,"orn":3},
"legs":{"t":"trews","orn":3},
"feet":{"t":"boots","c":"le","straps":1,"orn":3},
"back":{"t":"cape","c":"ck","trim":"tr","row":1,"dev":"tree","devc":"tr","orn":3}},
"rs":{"name":"Runeshroud","group":"light set","pal":{"cl":"#646c83","cl2":"#50586b","ck":"#646c83","cw":"#646c83","sl":"#646c83","pl":"#c1c7d1","pl2":"#9198a4","en":"#9198a4","tr":"#d5dbe5","le":"#554a4a","le2":"#413a3a","dk":"#1e2026","ac":"#9cd0fa","dev":"#d5dbe5","lg":"#50586b","sa":["#68728b",0,0.03]},
"head":{"t":"hood","c":"cw","trim":"tr","orn":3},
"sh":{"t":"pauld","fin":0,"roof":"pl","rim":"tr","lames":1,"lc":["pl"],"orn":3},
"chest":{"t":"coat","c":"cl","len":0.16,"runes":"tr","pipe":"tr","front":"cl2","sl":"cloth","b":"tr","buttons":0,"orn":3},
"hands":{"t":"bracer","c":"pl","rim":"tr","elbow":"pl","orn":3},
"belt":{"t":"sash","c":"sa","gem":1,"book":1,"orn":3},
"legs":{"t":"trews","orn":3},
"feet":{"t":"boots","c":"le","straps":1,"orn":3},
"back":{"t":"cloak","c":"ck","trim":"pl2","row":1,"orn":3}},
"cr":{"name":"Crimson Vesture","group":"light set","pal":{"cl":"#ac3050","cl2":"#8f2641","pn":"#8f2641","sl":"#ac3050","cw":"#b73858","en":"#b13451","pl":"#b13451","pl2":"#8c2741","tr":"#c9a24e","si":["#c1c7d1",13.35,0.03],"le":"#654a39","dk":"#2a141c","ac":"#d23a4a","dev":"#c1c7d1","sa":["#b9bec8",0,0.03],"lg":"#8f2641"},
"head":{"t":"circlet","c":"si","orn":3},
"sh":{"t":"pauld","fin":0.9,"finW":0.6,"finH":0.02,"roof":"en","rim":"tr","lames":1,"lc":["en"],"k":0.9,"lugs":0,"orn":3},
"chest":{"t":"robe","c":"cl","part":"pn","pipe":"tr","hem":"tr","neck":"collar","colC":"cl","colRim":"tr","colH":0.11,"sl":"cloth","bell":1,"b":"tr","amulet":"si","braid":"cl2","orn":3},
"hands":{"t":"glove","c":"le","rim":"tr","orn":3},
"belt":{"t":"sash","c":"sa","gem":1,"book":1,"orn":3},
"legs":{"t":"trews","orn":3},
"feet":{"t":"shoes","c":"le","orn":3}},
"tw":{"name":"Tidewarden","group":"light set","pal":{"cl":"#308c8c","cl2":"#267676","pn":"#eadcba","sl":"#308c8c","cw":"#308c8c","en":"#2b7c7c","pl":"#2b7c7c","pl2":"#206565","tr":"#c9a24e","le":"#465553","dk":"#142a2a","ac":"#8a4bb0","dev":"#c9a24e","lg":"#267676"},
"head":{"t":"circlet","c":"tr","orn":3},
"sh":{"t":"pauld","fin":0.15,"tipL":0.03,"tipUp":0.01,"roof":"en","rim":"tr","lames":0,"k":0.95,"lugs":0,"orn":3},
"chest":{"t":"robe","c":"cl","panel":"pn","hem":"tr","neck":"collar","colC":"cl","colRim":"tr","colH":0.1,"sl":"cloth","bell":2,"b":"tr","amulet":"tr","braid":"cl2","orn":3},
"hands":{"t":"glove","c":"le","rim":"tr","orn":3},
"belt":{"t":"cord","c":"tr","gem":1,"scroll":1,"orn":3},
"legs":{"t":"trews","orn":3},
"feet":{"t":"shoes","c":"le","orn":3}},
"dr":{"name":"Duskveil robe","group":"light set","pal":{"cl":"#8e5b81","cl2":"#76486a","pn":"#7e91ae","sl":"#8e5b81","cw":"#7e91ae","en":"#71839d","pl":"#71839d","pl2":"#5b6c87","tr":"#cad0d9","le":"#5a4840","le2":"#463932","dk":"#221a22","ac":"#a9c6ec","mk":["#778ba8",0,0.03],"dev":"#cad0d9","ck":"#8d567f","sa":["#995e8a",0,0.03],"lg":"#76486a"},
"head":{"t":"circlet","c":"tr","mask":1,"maskC":"mk","orn":3},
"sh":{"t":"pauld","fin":0.5,"roof":"en","rim":"tr","lames":2,"lc":["en","en"],"k":0.9,"orn":3},
"chest":{"t":"robe","c":"cl","over":"pn","hem":"tr","neck":"cowl","hoodBack":0,"sl":"cloth","bell":1,"b":"tr","orph":"pn","braid":"cl2","orn":3},
"hands":{"t":"glove","c":"le","rim":"tr","orn":3},
"belt":{"t":"sash","c":"sa","knot":140,"scroll":1,"orn":3},
"legs":{"t":"trews","orn":3},
"feet":{"t":"shoes","c":"le","orn":3},
"back":{"t":"cloak","c":"ck","trim":"tr","len":0.2,"row":1,"dev":"star","devc":"tr","orn":3}},
"mf":{"name":"Mistfern vestment","group":"light set","pal":{"cl":"#53907b","cl2":"#467e6a","pn":"#e6eaee","sl":"#53907b","cw":"#655ab1","en":"#486fbf","pl":"#486fbf","pl2":"#3d5fa5","tr":"#cfd5dd","gd":["#d3a958",13.35,0.03],"le":"#71543f","le2":"#5b4230","dk":"#1e2a26","mk":["#648e7a",0,0.03],"ck":"#e6eaee","dev":"#cfd5dd","w2":["#c1c8cf",0,0.03],"sa":["#655bba",0,0.03],"lg":"#467e6a"},
"head":{"t":"mask","mask":1,"maskC":"mk","orn":3},
"sh":{"t":"pauld","fin":0.4,"roof":"en","rim":"tr","lames":2,"lc":["en","en"],"k":0.92,"orn":3},
"chest":{"t":"robe","c":"cl","panel":"pn","hem":"tr","neck":"cowl","sl":"cloth","b":"tr","braid":"cl2","orn":3},
"hands":{"t":"bracer","c":"en","rim":"tr","elbow":"en","orn":3},
"belt":{"t":"sash","c":"sa","book":1,"orn":3},
"legs":{"t":"greave","c":"en","knee":"en","rim":"tr","orn":3},
"feet":{"t":"shoes","c":"le","orn":3},
"back":{"t":"cloak","c":"ck","trim":"w2","row":1,"orn":3}},
"sw":{"name":"Starweaver's raiment","group":"light set","pal":{"cl":"#dfe3e9","cl2":"#b4bcca","pn":"#4d69bc","sl":"#dfe3e9","cw":"#dfe3e9","tr":"#c7ced9","le":"#8a8f9c","dk":"#232a44","ac":"#a5d4fa","dev":"#c7ced9","sa":["#4d69bc",0,0.03],"lg":"#3d5baa"},
"head":{"t":"circlet","c":"tr","orn":3},
"sh":{"t":"mantle","c":"cw","trim":"tr","pts":1,"len":0.03,"orn":3},
"chest":{"t":"robe","c":"cl","over":"pn","hem":"tr","dev":"star","devc":"tr","devY":0.1,"devK":0.5,"neck":"cowl","hoodBack":0,"cowlTrim":"tr","sl":"cloth","bell":2,"b":"tr","braid":"pn","orn":3},
"hands":{"t":"wraps","c":"sa","orn":3},
"belt":{"t":"sash","c":"sa","sashB":"tr","gem":1,"scroll":1,"orn":3},
"legs":{"t":"trews","orn":3},
"feet":{"t":"shoes","c":"le","orn":3}},
"rw":{"name":"Runewright's vestments","group":"light set","pal":{"cl":"#b53c50","cl2":"#882d43","pn":"#846145","sl":"#b53c50","cw":"#b53c50","um":["#846145",0,0.03],"tr":"#bb954b","le":"#564537","dk":"#2a1e18","ac":"#fa8939","dev":"#bb954b","lg":"#654a34"},
"head":{"t":"hood","c":"cw","trim":"tr","orn":3},
"sh":{"t":"mantle","c":"um","trim":"tr","len":0.03,"orn":3},
"chest":{"t":"robe","c":"cl","hem":"cl2","runes":"tr","stole":"tr","sl":"cloth","bell":1,"b":"tr","orn":3},
"hands":{"t":"glove","c":"le","rim":"tr","orn":3},
"belt":{"t":"h","buckC":"tr","gem":1,"pouch":[38],"book":1,"orn":3},
"legs":{"t":"trews","orn":3},
"feet":{"t":"boots","c":"le","straps":1,"orn":3}}};
})(typeof window!=='undefined'?window:globalThis);

/* light armour round 1: the robe and tunic tiers shaped and coloured after the user's nine pictures */
(function(G){const K=G.LP2KITS,A=(G.__LT1||{});if(!K||A.ON===0)return;const set=(k,sl,o)=>{if(!K[k])return;if(!K[k][sl]||o.t&&K[k][sl].t!==o.t)K[k][sl]={};Object.assign(K[k][sl],o)},del=(k,sl)=>{if(K[k])delete K[k][sl]};
 const PAL={
  lr1:{cl:'#4e6a40',cl2:'#3e5634',iv:['#c8bca0',0,.03],cw:'#c4b898',ck:'#4a6440',sa:['#bcae8c',0,.03],tr:'#b8aa86',le:'#6a4a32',le2:'#52392a',lg:'#3e3026',br:['#6a4a32',12,.03],bt:['#6a4a32',12,.03]},
  lr2:{cl:'#47603c',cl2:'#3a5032',iv:['#c4b898',0,.03],cw:'#4a6440',ck:'#425a3a',sa:['#bcae8c',0,.03],tr:'#b8aa86',le:'#5e4230',le2:'#4a3426',lg:'#3a2e26',br:['#5e4230',12,.03],bt:['#5e4230',12,.03]},
  lr3:{cl:'#2e3a5e',cl2:'#262f4c',iv:['#3a3456',0,.03],pn:'#3a3456',cw:'#303c60',ck:'#2c3658',sa:['#3a4670',0,.03],tr:'#b89650',le:'#4e3a30',le2:'#3a2c26',lg:'#262a3a',br:['#4a3a40',12,.03],bt:['#4e3a30',12,.03],sv:['#2e3658',0,.03]},
  lr4:{cl:'#2e3a5e',cl2:'#262f4c',iv:['#bcae88',0,.03],pn:'#bcae88',cw:'#303c60',ck:'#2c3658',sa:['#3a4670',0,.03],tr:'#b89650',le:'#4e3a30',le2:'#3a2c26',lg:'#262a3a',br:['#4a3a40',12,.03],bt:['#4e3a30',12,.03]},
  lr5:{cl:'#2e5048',cl2:'#264238',iv:['#6e7448',0,.03],pn:'#6e7448',cw:'#2e5048',ck:'#2a483e',sa:['#2e5048',0,.03],tr:'#b89650',le:'#5a4230',le2:'#443226',lg:'#262c28',br:['#4a3e34',12,.03],bt:['#4e3a2c',12,.03]},
  lr6:{cl:'#2e5a46',cl2:'#26483a',iv:['#c8bca0',0,.03],pn:'#3e6e56',cw:'#2e5a46',ck:'#2a5240',sa:['#c8bca0',0,.03],tr:'#c0a050',le:'#5a4230',le2:'#443226',lg:'#2a3028',br:['#5a4632',12,.03],bt:['#4e3a2c',12,.03],en:'#2e5a46'},
  lr7:{cl:'#4e3448',cl2:'#3e2a3a',iv:['#6e6478',0,.03],pn:'#5e6a80',cw:'#5e6a80',ck:'#4a3244',sa:['#6e6478',0,.03],tr:'#c0a050',le:'#5a4230',le2:'#443226',lg:'#2e2630',br:['#5a4632',12,.03],bt:['#4e3a2c',12,.03],en:'#4e3448'},
  lr8:{cl:'#3e5a96',cl2:'#304878',iv:['#dcdfe6',0,.03],pn:'#dcdfe6',cw:'#d0d4dc',ck:'#d0d4dc',sa:['#3e5a96',0,.03],tr:'#c8ccd4',en:'#3e5a96',le:'#4e3a30',le2:'#3a2c26',lg:'#2a3048',br:['#3e5a96',13.1,.03],bt:['#3a3634',12,.03],kn:['#3e5a96',13.1,.03]},
  lt1:{cl:'#4a6a3e',cl2:'#3e5634',iv:['#bcae88',0,.03],le:'#6a4a32',le2:'#52392a',lg:'#3e3026',cw:'#4a6440',pl:'#8a8e94',pl2:'#6a6e74',tr:'#9a9ea4',bt:['#6a4a32',12,.03],br:['#6a4a32',12,.03],kn:['#6a4a32',12,.03]},
  lt2:{cl:'#3e5a36',cl2:'#34502e',iv:['#bcae88',0,.03],le:'#5e4030',le2:'#4a3226',lg:'#3a2e26',cw:'#3e5a36',ck:'#3e5a36',pl:'#8a8e94',pl2:'#6a6e74',tr:'#9a9ea4',bt:['#5e4030',12,.03],br:['#5e4030',12,.03],kn:['#6a6e74',13.1,.03]},
  lt3:{cl:'#34477a',cl2:'#2e3044',iv:['#2e3044',0,.03],sv:['#2e3044',0,.03],le:'#5a4232',le2:'#443226',lg:'#262c40',cw:'#34477a',pl:'#3a4e80',pl2:'#2e3e66',tr:'#b89650',sc:['#34477a',0,.03],bt:['#5a4232',12,.03],br:['#5a4232',12,.03]},
  lt4:{cl:'#34477a',cl2:'#2c3c68',iv:['#34477a',0,.03],le:'#5a4232',le2:'#443226',lg:'#262c40',cw:'#34477a',pl:'#3a4e80',pl2:'#2e3e66',tr:'#b89650',sc:['#34477a',0,.03],ma:'#34477a',bt:['#5a4232',12,.03],br:['#5a4232',12,.03]},
  lt5:{cl:'#2e5446',cl2:'#264638',iv:['#2e5446',0,.03],le:'#5a4232',le2:'#443226',lg:'#262c28',cw:'#2e5446',ck:'#2a4c40',pl:'#2e5a48',pl2:'#24483a',tr:'#c0a050',sc:['#2e5446',0,.03],ma:'#2e5446',bt:['#5a4232',12,.03],br:['#5a4232',12,.03]},
  lt6:{cl:'#2e5a46',cl2:'#26483a',iv:['#c8bca0',0,.03],le:'#5a4232',le2:'#443226',lg:'#2a3028',cw:'#2e5a46',ck:'#2a5240',pl:'#2e5a48',pl2:'#24483a',tr:'#c0a050',sc:['#c8bca0',0,.03],ma:'#2e5a46',bt:['#4e463a',12,.03],br:['#5a4232',12,.03],en:'#2e5a48'},
  lt7:{cl:'#54384c',cl2:'#44303e',iv:['#c8bca0',0,.03],le:'#5a4232',le2:'#443226',lg:'#2e2630',cw:'#5e6a80',ck:'#4a3244',pl:'#5e6a80',pl2:'#4a5468',tr:'#c0a050',sc:['#c8bca0',0,.03],ma:'#54384c',bt:['#4e463a',12,.03],br:['#5a4232',12,.03],en:'#5e6a80'},
  lt8:{cl:'#6e4a2c',cl2:'#5a3c24',iv:['#8a5e2c',0,.03],en:'#86592a',pl:'#86592a',pl2:'#664424',tr:'#7a4e30',le:'#4e3a2c',le2:'#3a2c22',lg:'#3a2e26',cw:'#8e6428',ck:'#7e5826',ma:'#5e4030',sc:['#8e6428',0,.03],bt:['#86592a',12.6,.03],br:['#86592a',12.6,.03],kn:['#86592a',12.6,.03],dev:'#b88a40'}};
 for(const k in PAL)if(K[k]&&K[k].pal)Object.assign(K[k].pal,PAL[k]);
 const robe=(o)=>Object.assign({t:'coat',c:'cl',skirt:'long',len:.3,gap:7,tab:{c:'iv',len:.44,w:22},neck:'cowl',cowlTrim:0,clasp:0,sl:'cloth',slc:'iv',bell:0,half:'cl',halfB:'tr',b:'tr',pipe:'tr',front:'iv',quilt:0,buttons:0},o||{});
 const R={
  lr1:{head:{t:'circlet',c:'tr'},sh:null,chest:robe({halfB:'iv',b:'iv',pipe:'iv'}),hands:{t:'wraps',c:'sa'},belt:{t:'sash',c:'sa'},legs:{t:'trews',wound:'le'},feet:{t:'boots',c:'bt',straps:2,cuff:1},back:null},
  lr2:{head:{t:'circlet',c:'tr'},sh:{t:'pauld',k:.8,flat:1,fin:0,lames:2,roof:'le',rim:'tr',lc:['le','le'],studs:1,lugs:0},chest:robe({baldric:1,cowlTrim:'tr'}),hands:{t:'bands',c:'br',rim:'le2',gl:'dk'},belt:{t:'sash',c:'sa'},legs:{t:'trews',wound:'le'},feet:{t:'boots',c:'bt',straps:2,cuff:1},back:{t:'cloak',c:'ck',trim:'tr',len:.31}},
  lr3:{head:{t:'circlet',c:'tr'},sh:{t:'pauld',k:.82,flat:1,fin:0,lames:2,roof:'le',rim:'tr',lc:['le','le'],studs:1,lugs:0},chest:robe({baldric:1,cross:1,cowlTrim:'tr',slc:'sv',tab:{c:'pn',len:.44,w:22}}),hands:{t:'bands',c:'br',rim:'tr',gl:'dk'},belt:{t:'sash',c:'sa',sashB:'tr'},legs:{t:'trews',wound:0},feet:{t:'boots',c:'bt',straps:3,cuff:1},back:{t:'cloak',c:'ck',trim:'tr',len:.31}},
  lr4:{head:{t:'circlet',c:'tr'},sh:{t:'pauld',k:.84,flat:1,fin:0,lames:2,roof:'le',rim:'tr',lc:['le','le'],studs:1,lugs:0},chest:robe({baldric:1,cross:1,cowlTrim:'tr',tab:{c:'pn',len:.42,w:20}}),hands:{t:'bands',c:'br',rim:'tr',gl:'dk'},belt:{t:'sash',c:'sa',sashB:'tr'},legs:{t:'trews',wound:0},feet:{t:'boots',c:'bt',straps:3,cuff:1},back:{t:'cloak',c:'ck',trim:'tr',len:.31}},
  lr5:{head:{t:'circlet',c:'tr'},sh:{t:'pauld',k:.86,flat:0,fin:.2,lames:2,roof:'cl',rim:'tr',lc:['cl','cl'],studs:0,lugs:0},chest:robe({baldric:1,cowlTrim:'tr',slc:'iv',tab:{c:'pn',len:.4,w:20,pt:.08}}),hands:{t:'bands',c:'cl',rim:'tr',gl:'dk'},belt:{t:'sash',c:'sa',sashB:'tr'},legs:{t:'trews',wound:0},feet:{t:'boots',c:'bt',straps:2,cuff:1,shin:1,shinC:'cl'},back:{t:'cloak',c:'ck',trim:'tr',len:.31}},
  lr6:{head:{t:'circlet',c:'tr'},sh:{t:'mantle',c:'cw',trim:'tr',len:.06,pts:0},chest:robe({cowlTrim:'tr',tab:{c:'pn',len:.34,w:20,pt:.1}}),hands:{t:'bands',c:'cl',rim:'tr',gl:'dk'},belt:{t:'sash',c:'sa',sashB:'tr'},legs:{t:'trews',wound:0},feet:{t:'boots',c:'bt',straps:2,shin:1,shinC:'en'},back:{t:'cloak',c:'ck',trim:'tr',len:.25}},
  lr7:{head:{t:'circlet',c:'tr'},sh:{t:'mantle',c:'cw',trim:'tr',len:.06,pts:0},chest:robe({cowlTrim:'tr',tab:{c:'pn',len:.34,w:20,pt:.1}}),hands:{t:'bands',c:'pn',rim:'tr',gl:'dk'},belt:{t:'sash',c:'sa',sashB:'tr'},legs:{t:'trews',wound:0},feet:{t:'boots',c:'bt',straps:2,shin:1,shinC:'en'},back:{t:'cloak',c:'ck',trim:'tr',len:.25}},
  lr8:{head:{t:'circlet',c:'tr'},sh:{t:'pauld',k:1.0,fin:.75,finH:.02,tipUp:.02,lames:3,roof:'en',rim:'tr',lc:['en','en','en'],studs:0,lugs:0},chest:robe({breast:'vlames',bpc:'en',rim:'tr',len:.26,tails:1,gap:4,neck:0,half:0,slc:'iv',front:0,tab:{c:'iv',len:.2,w:15,pt:.12,out:.014}}),hands:{t:'bands',c:'en',rim:'tr',gl:'dk'},belt:{t:'h',buckC:'tr',gem:1},legs:{t:'breech',knee:'kn',rim:'tr',kneeT:'oct'},feet:{t:'boots',c:'bt',straps:1,shin:2,shinC:'en'},back:{t:'cloak',c:'ck',trim:'tr',len:.2}},
  lt1:{head:{t:'helm',c:'pl',rim:'pl2',crest:'ridge',crestC:'pl2'},sh:{t:'pauld',k:.82,flat:1,fin:0,lames:1,roof:'le',rim:'le2',lc:['le'],studs:1,lugs:0},chest:{t:'jerkin',c:'le',plain:1,skirt:'long',len:.58,skc:'le',gap:3,b:'le2',pipe:'le2',neck:'cowl',sl:'cloth',slc:'iv',half:'cl',halfB:'le2',straps:0,band:0},hands:{t:'bands',c:'br',rim:'le2',gl:'dk'},belt:{t:'m',pouch:[36]},legs:{t:'trews',wound:0},feet:{t:'boots',c:'bt',straps:2,cuff:1},back:null},
  lt2:{head:{t:'helm',c:'pl',rim:'pl2',crest:'ridge',crestC:'pl2'},sh:{t:'pauld',k:.86,flat:1,fin:0,lames:2,roof:'le',rim:'le2',lc:['le','le'],studs:1,lugs:0},chest:{t:'jerkin',c:'le',plain:0,skirt:'long',len:.56,skc:'le',gap:3,b:'le2',pipe:'le2',neck:'cowl',sl:'cloth',slc:'iv',half:'cl',halfB:'le2',straps:0,band:0,baldric:1,cross:1},hands:{t:'bands',c:'br',rim:'le2',gl:'dk'},belt:{t:'m',pouch:[36],dagger:1},legs:{t:'breech',knee:'kn',kneeT:'oct',rim:0},feet:{t:'boots',c:'bt',straps:2,cuff:1,shin:1,shinC:'bt'},back:{t:'cloak',c:'ck',trim:0,len:.4}},
  lt3:{head:{t:'helm',c:'pl',rim:'tr',crest:'ridge',crestC:'tr',bands:1},sh:{t:'pauld',k:.84,flat:1,fin:0,lames:1,roof:'le',rim:'tr',lc:['le'],studs:1,lugs:0},chest:{t:'doublet',c:'cl',quilt:0,breast:0,skirt:'long',len:.56,gap:4,b:'tr',pipe:'tr',neck:'scarf',scarfC:'sc',scarfEnd:0,sl:'cloth',slc:'sv',frog:1,straps:0},hands:{t:'bands',c:'br',rim:'tr',gl:'dk'},belt:{t:'m',pouch:[36],dagger:1},legs:{t:'trews',wound:0},feet:{t:'boots',c:'bt',straps:2,cuff:1},back:{t:'cape',c:'cl2',trim:'tr'}},
  lt4:{head:{t:'helm',c:'pl',rim:'tr',crest:'ridge',crestC:'tr',bands:1},sh:{t:'pauld',k:.86,flat:1,fin:0,lames:2,roof:'le',rim:'tr',lc:['le','le'],studs:1,lugs:0},chest:{t:'doublet',c:'cl',quilt:0,breast:0,skirt:'long',len:.56,gap:4,b:'tr',pipe:'tr',neck:'scarf',scarfC:'sc',scarfEnd:0,sl:'quilt',frog:1,straps:0,baldric:1},hands:{t:'bands',c:'br',rim:'tr',gl:'dk'},belt:{t:'m',pouch:[36],dagger:1,knives:1},legs:{t:'trews',wound:'le'},feet:{t:'boots',c:'bt',straps:2,cuff:1},back:{t:'cape',c:'cl2',trim:'tr'}},
  lt5:{head:{t:'helm',c:'pl',rim:'tr',crest:0,bowl:'elven',wings:1,wingC:'tr'},sh:{t:'pauld',k:.88,fin:.3,lames:2,roof:'pl',rim:'tr',lc:['pl','pl'],studs:0,lugs:0},chest:{t:'doublet',c:'cl',quilt:0,breast:0,skirt:'long',len:.46,gap:3,tails:1,b:'tr',pipe:'tr',neck:'scarf',scarfC:'sc',scarfEnd:0,sl:'quilt',frog:1,straps:0},hands:{t:'bands',c:'br',rim:'tr',gl:'dk'},belt:{t:'m',pouch:[36],dagger:1},legs:{t:'trews',wound:'le'},feet:{t:'boots',c:'bt',straps:2,cuff:1},back:{t:'cloak',c:'ck',trim:'tr',len:.35}},
  lt6:{head:{t:'helm',c:'pl',rim:'tr',crest:0,bowl:'elven',wings:1,wingC:'tr'},sh:{t:'pauld',k:.88,fin:.3,lames:2,roof:'pl',rim:'tr',lc:['pl','pl'],studs:0,lugs:0},chest:{t:'doublet',c:'cl',quilt:1,breast:0,skirt:'long',len:.54,gap:3,b:'tr',pipe:'tr',neck:'scarf',scarfC:'sc',sl:'quilt',frog:1,straps:0},hands:{t:'bands',c:'br',rim:'tr',gl:'dk'},belt:{t:'m',pouch:[36],dagger:1},legs:{t:'trews',wound:'iv'},feet:{t:'boots',c:'bt',straps:2,cuff:1,shin:1,shinC:'en'},back:{t:'cloak',c:'ck',trim:'tr',len:.35}},
  lt7:{head:{t:'helm',c:'pl',rim:'tr',crest:0,bowl:'elven',wings:1,wingC:'tr'},sh:{t:'pauld',k:.88,fin:.3,lames:2,roof:'pl',rim:'tr',lc:['pl','pl'],studs:0,lugs:0},chest:{t:'doublet',c:'cl',quilt:1,breast:0,skirt:'long',len:.54,gap:3,b:'tr',pipe:'tr',neck:'scarf',scarfC:'sc',sl:'quilt',frog:1,straps:0},hands:{t:'bands',c:'pl',rim:'tr',gl:'dk'},belt:{t:'m',pouch:[36],dagger:1},legs:{t:'trews',wound:'iv'},feet:{t:'boots',c:'bt',straps:2,cuff:1,shin:1,shinC:'en'},back:{t:'cloak',c:'ck',trim:'tr',len:.35}},
  lt8:{head:null,sh:{t:'pauld',k:.95,fin:.4,lames:3,roof:'en',rim:'tr',lc:['en','en','en'],studs:0,lugs:0},chest:{t:'doublet',c:'cl',quilt:0,breast:'chev',bpc:'en',rim:'tr',skirt:'long',len:.36,gap:3,tails:1,b:'tr',pipe:'tr',neck:'collar',colC:'cw',colRim:'tr',colH:.09,sl:'mail',straps:0,tab:{c:'en',len:.24,w:14,pt:.12,out:.014}},hands:{t:'bands',c:'en',rim:'tr',gl:'dk'},belt:{t:'h',buckC:'tr',dagger:1},legs:{t:'breech',knee:'kn',kneeT:'oct',rim:'tr'},feet:{t:'boots',c:'bt',straps:1,shin:2,shinC:'en'},back:{t:'cape',c:'ck',trim:'tr'}}};
 for(const k in R)for(const sl in R[k]){if(R[k][sl]===null)del(k,sl);else set(k,sl,R[k][sl])}
 const ORN=[1,2,2,2,3,3,3,3];for(let i=1;i<=8;i++)for(const ln of['lr','lt']){const k=ln+i;if(!K[k])continue;for(const sl in K[k])if(K[k][sl]&&typeof K[k][sl]==='object'&&sl!=='pal')K[k][sl].orn=ORN[i-1]}
})(typeof window!=='undefined'?window:globalThis);

/* light armour round 2: drapes at the neck and shoulders after the pictures, small pads worn over them */
(function(G){const K=G.LP2KITS,A=(G.__LT2||{});if(!K||A.ON===0)return;const set=(k,sl,o)=>{if(!K[k])return;if(!K[k][sl]||o.t&&K[k][sl].t!==o.t)K[k][sl]={};Object.assign(K[k][sl],o)},del=(k,sl)=>{if(K[k])delete K[k][sl]};
 const pad=(o)=>Object.assign({t:'pauld',k:.8,flat:1,fin:0,lames:2,roof:'le',rim:'tr',lc:['le','le'],studs:1,lugs:0},o||{});
 const R={
  lr1:{chest:{neck:0,drape:[{k:'cape',c:'cw',len:-.035,sc:1.02,fold:.045},{k:'cowl',c:'cw',sc:1.06,fold:.05}]}},
  lr2:{chest:{neck:0,drape:[{k:'flaps',c:'cw',trim:'tr',len:-.01,n:6,pt:.08,layers:2},{k:'cowl',c:'cw',trim:'tr',sc:.86,gap:.024,brooch:'tr',tail:1}]},sh:pad({k:.8})},
  lr3:{chest:{neck:0,drape:[{k:'flaps',c:'cw',trim:'tr',len:-.01,n:6,pt:.08,layers:2},{k:'cowl',c:'cw',trim:'tr',sc:.86,gap:.024,brooch:'tr',tail:1}]},sh:pad({k:.82})},
  lr4:{chest:{neck:0,drape:[{k:'flaps',c:'cw',trim:'tr',len:-.005,n:6,pt:.08,layers:2},{k:'cowl',c:'cw',trim:'tr',sc:.86,gap:.024,brooch:'tr',tail:1}]},sh:pad({k:.84,lames:2})},
  lr5:{chest:{neck:0,drape:[{k:'flaps',c:'cw',trim:'tr',len:0,n:6,pt:.085,layers:2},{k:'cowl',c:'cw',trim:'tr',sc:.86,gap:.024,brooch:'tr',tail:1}]},sh:pad({k:.86,flat:0,fin:.2,roof:'cl',lc:['cl','cl'],studs:0})},
  lr6:{chest:{neck:0,drape:[{k:'flaps',c:'cw',trim:'tr',len:.05,sc:1.06,n:6,pt:.09,layers:2},{k:'cowl',c:'cw',sc:.86,gap:.026,brooch:'tr',tail:1}]},sh:pad({k:.76,flat:1,lames:1,roof:'cw',lc:['cw'],studs:0})},
  lr7:{chest:{neck:0,drape:[{k:'flaps',c:'cw',trim:'tr',len:.05,sc:1.06,n:6,pt:.09,layers:2},{k:'cowl',c:'cw',sc:.86,gap:.026,brooch:'tr',tail:1}]},sh:pad({k:.76,flat:1,lames:1,roof:'cl',lc:['cl'],studs:0})},
  lt1:{chest:{neck:0,drape:[{k:'flaps',c:'le',trim:'le2',len:.01,n:6,pt:.05,layers:2},{k:'cowl',c:'cl',sc:.86,gap:.022}]},sh:pad({k:.8,lames:1,rim:'le2',lc:['le']})},
  lt2:{chest:{neck:0,drape:[{k:'cape',c:'cl',len:-.05,sc:.98},{k:'cowl',c:'cl',sc:.96}]},sh:pad({k:.88,flat:1,lames:2,rim:'le2'})},
  lt3:{chest:{neck:0,drape:[{k:'cowl',c:'sc',sc:.96,fold:.06,tail:1}]}},
  lt4:{chest:{neck:0,drape:[{k:'cowl',c:'sc',sc:.96,fold:.06,brooch:'tr',tail:1}]}},
  lt5:{chest:{neck:0,drape:[{k:'cowl',c:'sc',sc:.96,fold:.06,brooch:'tr',tail:1}]}},
  lt6:{chest:{neck:0,drape:[{k:'flaps',c:'iv',trim:'tr',len:0,sc:1.04,diag:.22,n:7,pt:.07,layers:2},{k:'cowl',c:'cw',sc:.92,fold:.06,brooch:'tr',gap:.05,hood:0,tail:.13}]}},
  lt7:{chest:{neck:0,drape:[{k:'flaps',c:'iv',trim:'tr',len:0,sc:1.04,diag:.22,n:7,pt:.07,layers:2},{k:'cowl',c:'cw',sc:.92,fold:.06,brooch:'tr',gap:.05,hood:0,tail:.13}]}},
  lt8:{chest:{neck:'collar',colC:'cw',colRim:'tr',colH:.1,drape:[{k:'flaps',c:'cw',trim:'tr',len:0,sc:1.06,diag:.28,n:7,pt:.05,layers:2}]}}};
 for(const k in R)for(const sl in R[k])set(k,sl,R[k][sl]);
 for(const k of['lt6','lt7'])set(k,'chest',{scarfC:0});
})(typeof window!=='undefined'?window:globalThis);

/* light armour, finishing pieces: the tier 8 tabard devices and mask, and the nine light sets in the tiers' language */
(function(G){const K=G.LP2KITS,A=(G.__LT4||{});if(!K||A.ON===0)return;const set=(k,sl,o)=>{if(!K[k])return;if(!K[k][sl]||o.t&&K[k][sl].t!==o.t)K[k][sl]={};Object.assign(K[k][sl],o)},del=(k,sl)=>{if(K[k])delete K[k][sl]};
 if(K.lr8){K.lr8.chest.tab=Object.assign({},K.lr8.chest.tab,{dev:'tree',devc:'en',devY:.6,devK:.15});set('lr8','head',{mask:1,maskC:'tr'})}
 if(K.lt8){K.lt8.chest.tab=Object.assign({},K.lt8.chest.tab,{w:19,fl:.09,out:.016,dev:'sun',devc:'dev',devY:.64,devK:.13})}
 /* every worn place keeps a piece of its own, so that a figure wearing it stays on the new make (the game has an item for each place):
    tier 1 robe's mantle and cloak, tier 1 tunic's cape, tier 8 tunic's circlet */
 if(K.lr1){if(!K.lr1.sh)K.lr1.sh={t:'mantle',c:'cw',trim:0,pts:0,len:-.03,orn:1};if(!K.lr1.back)K.lr1.back={t:'cloak',c:'ck',trim:0,lin:'pn',len:.31,row:0,dev:0,devc:'tr',orn:1}}
 if(K.lt1&&!K.lt1.back)K.lt1.back={t:'cape',c:'ck',trim:0,lin:'cl2',row:0,dev:0,devc:'tr',orn:1};
 if(K.lt8&&!K.lt8.head)K.lt8.head={t:'circlet',c:'dev',orn:3};
 /* the sets: colours taken down a little (darker, a touch greyer), then the tiers' language */
 const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),th=(h,k,d)=>{const c=hx(h),l=c[0]*.3+c[1]*.59+c[2]*.11;return'#'+c.map(v=>Math.round(Math.max(0,Math.min(255,(v+(l-v)*d)*k))).toString(16).padStart(2,'0')).join('')},
  tone=(P,k,d)=>{for(const key of['cl','cl2','sl','cw','ck','pn','en','pl','pl2','lg','sa','sc','mk','um','iv','w2']){const v=P[key];if(!v)continue;P[key]=Array.isArray(v)?[th(v[0],k,d),v[1],v[2]]:th(v,k,d)}};
 const bands=c=>({t:'bands',c,rim:'tr',gl:'dk'}),boots=(c,st)=>({t:'boots',c,straps:st||2,cuff:1});
 const SET={
  hp:{tone:[.84,.16],chest:{skirt:'long',len:.56,gap:3,pipe:'tr',frog:1,neck:0,scarfC:0,drape:[{k:'cowl',c:'sc',sc:.96,fold:.06,tail:1}]},hands:bands('le'),feet:boots('le'),belt:{sashB:'tr'}},
  gl:{tone:[.86,.14],chest:{skirt:'long',len:.56,gap:3,pipe:'tr',frog:1,neck:0,scarfC:0,drape:[{k:'cowl',c:'sc',sc:.96,fold:.06}]},hands:bands('le'),feet:boots('le',1)},
  rs:{tone:[.92,.1],feet:boots('le'),belt:{sashB:'tr'}},
  cr:{tone:[.84,.16],hands:bands('en'),feet:boots('le'),belt:{sashB:'tr'}},
  tw:{tone:[.84,.16],hands:bands('en'),feet:boots('le')},
  dr:{tone:[.86,.14],hands:bands('en'),feet:boots('le'),belt:{sashB:'tr'}},
  mf:{tone:[.86,.14],feet:boots('le')},
  sw:{tone:[.92,.08],hands:bands('pn'),feet:boots('le'),belt:{sashB:'tr'}},
  rw:{tone:[.84,.14],hands:bands('le'),feet:boots('le',2)}};
 for(const k in SET){if(!K[k])continue;const S_=SET[k];if(S_.tone)tone(K[k].pal,S_.tone[0],S_.tone[1]);if(S_.pal)Object.assign(K[k].pal,S_.pal);
  for(const sl in S_){if(sl==='tone'||sl==='pal'||sl==='del')continue;set(k,sl,S_[sl])}for(const sl of(S_.del||[]))del(k,sl);
  for(const sl in K[k])if(K[k][sl]&&typeof K[k][sl]==='object'&&sl!=='pal'&&!Array.isArray(K[k][sl]))K[k][sl].orn=3}
})(typeof window!=='undefined'?window:globalThis);
/* medium armour round 1: the ranger and burglar tiers shaped after the user's pictures */
(function(G){const K=G.LP2KITS,A=(G.__MD1||{});if(!K||A.ON===0)return;const set=(k,sl,o)=>{if(!K[k])return;if(!K[k][sl])K[k][sl]={};Object.assign(K[k][sl],o)},del=(k,sl)=>{if(K[k])delete K[k][sl]};
 const R={mr1:{sh:{flat:1,lames:2,k:.92},chest:{plain:0,skirt:'long',len:.62,baldric:1},legs:{kneeT:'oct'},feet:{cuff:1,straps:1},back:{len:.42}},
  mr2:{head:{mask:1},sh:{flat:1,lames:3,k:.95},chest:{plain:0,skirt:'long',len:.56,baldric:1},legs:{kneeT:'oct'},feet:{cuff:1,shin:1,straps:1},back:{len:.36}},
  mr3:{head:{mask:1},sh:{flat:1,lames:3,k:.95},chest:{plain:0,skirt:'long',len:.54,baldric:1},legs:{kneeT:'oct'},feet:{cuff:1,shin:1,straps:1},back:{len:.34}},
  mr4:{head:{mask:1},sh:{flat:1,lames:3,k:.97},chest:{plain:0,skirt:'long',len:.52,baldric:1},legs:{kneeT:'oct'},feet:{cuff:1,shin:1,straps:1},back:{len:.31}},
  mr5:{head:{mask:1},sh:{flat:0,fin:.55,finH:.01,tipUp:.02,lames:3,k:1.02},chest:{plain:0,skirt:'long',len:.5,baldric:1},legs:{kneeT:'oct'},feet:{cuff:1,shin:1,straps:1},back:{len:.3}},
  mr6:{head:{mask:1},sh:{flat:0,fin:.9,finH:.025,tipUp:.03,tipL:.012,lames:3,k:1.06},chest:{plain:0,skirt:'long',len:.5,tails:1},legs:{kneeT:'oct'},feet:{shin:2,straps:1},back:{len:.31}},
  mr7:{head:{mask:1},sh:{flat:0,fin:1,finH:.03,tipUp:.034,tipL:.016,lames:3,k:1.1},chest:{plain:0,skirt:'long',len:.48,tails:1},legs:{kneeT:'oct'},feet:{shin:2,straps:1},back:{len:.31}},
  mr8:{head:{mask:1},sh:{flat:0,fin:1,finH:.04,tipUp:.04,tipL:.022,lames:3,k:1.14},chest:{plain:0,skirt:'long',len:.46,tails:1},legs:{kneeT:'oct'},feet:{shin:2,straps:1},back:{len:.3}},
  mb1:{sh:{flat:1,lames:2,k:.95},chest:{band:1,cross:1,skirt:'points',skLen:.06},legs:{kneeT:'oct',thighP:1},feet:{straps:3}},
  mb2:{head:{mask:1},sh:{flat:1,lames:2,k:.96},chest:{band:5,cross:1,skirt:'points',skLen:.06},legs:{kneeT:'oct',thighP:1},feet:{straps:3,cuff:1}},
  mb3:{head:{mask:1},sh:{flat:1,lames:3,k:.97},chest:{band:5,cross:1,skirt:'points',skLen:.06},legs:{kneeT:'oct',thighP:1},feet:{straps:3,cuff:1}},
  mb4:{head:{mask:1},sh:{flat:0,fin:.3,lames:3,k:.98},chest:{band:6,cross:1,skirt:'points',skLen:.06},legs:{kneeT:'oct',thighP:1},feet:{straps:3,cuff:1}},
  mb5:{head:{mask:1},sh:{flat:0,fin:.6,finH:.012,tipUp:.02,lames:3,k:1.02},chest:{band:6,cross:1,skirt:'points',skLen:.06},legs:{kneeT:'oct',thighP:1},feet:{straps:3,cuff:1}},
  mb6:{head:{mask:1},sh:{flat:0,fin:.15,lames:2,k:1.02},chest:{breast:'keel',bpc:'kn',rim:'tr',band:6,cross:1,skirt:'points',skLen:.06},legs:{kneeT:'oct',thighP:1},feet:{straps:2,shin:2}},
  mb7:{head:{mask:1},sh:{flat:0,fin:.5,finH:.01,lames:3,k:1.04},chest:{band:0,cross:1,baldric:1,skirt:'long',len:.3,tails:1},legs:{kneeT:'oct'},feet:{straps:2,shin:2}},
  mb8:{head:{mask:1},sh:{flat:0,fin:.8,finH:.02,tipUp:.02,lames:3,k:1.08,cape:{c:'cw',trim:'tr',len:0,sc:.86,vf:.1}},chest:{band:0,cross:1,baldric:1,skirt:'long',len:.28,tails:1},legs:{kneeT:'oct'},feet:{straps:2,shin:2}}};
 for(const k in R)for(const sl in R[k]){if(R[k][sl]===null)del(k,sl);else set(k,sl,R[k][sl])}

 /* round 2: colours after the pictures, trims and ornament growing by tier */
 const PAL={
  mr1:{cw:'#4c5533',ck:'#434d2e',jk:'#533c2a',cl:'#4c5533',cl2:'#3d4628',sv:['#a8946c',0,.03],le:'#62442e',le2:'#483223',lg:'#413021',tr:'#b89a62',bt:['#62442c',12,.03],br:['#533927',12,.03],pd:['#563f2c',12,.03],pdr:['#7a5a40',12,.03],kn:['#533b2c',12,.03],mk:['#4a5432',0,.03]},
  mr2:{cw:'#413833',ck:'#37302c',jk:'#413731',cl:'#3e4635',cl2:'#373e30',le:'#563f2e',le2:'#402e23',lg:'#412a2a',tr:'#a8784a',bt:['#563f2e',12,.03],br:['#48352a',12,.03],pd:['#483d37',12,.03],pdr:['#a8784a',13.05,.03],kn:['#3f424a',13.1,.03],mk:['#3a3634',0,.03]},
  mr3:{cw:'#414c5c',ck:'#3e485d',jk:'#533330',cl:'#414c5d',cl2:'#373f4d',le:'#563b2c',le2:'#402c21',lg:'#452a2a',tr:'#aa8250',bt:['#563b2c',12,.03],br:['#48352c',12,.03],pd:['#484f60',12,.03],pdr:['#aa8250',13.05,.03],kn:['#444d5e',13.1,.03],mk:['#3a4252',0,.03]},
  mr4:{cw:'#374f3a',ck:'#334835',jk:'#374a38',cl:'#374f3a',cl2:'#2e3f33',le:'#533f2c',le2:'#3f2e23',lg:'#333328',tr:'#c8a050',bt:['#53402c',12,.03],br:['#394437',12,.03],pd:['#39533f',13.05,.03],pdr:['#c8a050',13.1,.03],kn:['#39533f',13.1,.03],mk:['#2e3a30',0,.03]},
  mr5:{cw:'#415464',ck:'#3c4d5d',jk:'#414f5f',cl:'#415464',cl2:'#374553',le:'#563f30',le2:'#402e23',lg:'#45282c',tr:'#c8a050',bt:['#563b2c',12,.03],br:['#3f4a56',12,.03],pd:['#445869',13.1,.03],pdr:['#c8a050',13.1,.03],kn:['#445869',13.1,.03],mk:['#3a4654',0,.03]},
  mr6:{cw:'#295338',ck:'#274d35',jk:'#282727',cl:'#295338',cl2:'#252323',le:'#53392a',le2:'#3d2a1f',lg:'#252321',tr:'#c07a4e',bt:['#35373f',13.05,.03],br:['#2a2828',12,.03],pd:['#2b563b',13.05,.03],pdr:['#c07a4e',13.15,.03],kn:['#35373f',13.15,.03],mk:['#2f5e40',0,.03]},
  mr7:{cw:'#27543c',ck:'#254f38',jk:'#252527',cl:'#27543c',cl2:'#232323',le:'#53392a',le2:'#3d2a1f',lg:'#232120',tr:'#c8845a',bt:['#34353d',13.05,.03],br:['#272728',12,.03],pd:['#28583f',13.1,.03],pdr:['#c8845a',13.2,.03],kn:['#34353d',13.2,.03],mk:['#2c6044',0,.03]},
  mr8:{cw:'#255d3f',ck:'#23583c',jk:'#252527',cl:'#255d3f',cl2:'#212121',le:'#563b2c',le2:'#3f2a1f',lg:'#21201e',tr:'#d08c5c',bt:['#32343b',13.1,.03],br:['#272728',12,.03],pd:['#276242',13.15,.03],pdr:['#d08c5c',13.25,.03],kn:['#32343b',13.25,.03],mk:['#2a6a48',0,.03]},
  mb1:{cw:'#372a25',ck:'#372c27',jk:'#453328',cl:'#372c27',cl2:'#28211e',le:'#563f30',le2:'#402e23',lg:'#252120',tr:'#9a9a96',bt:['#352a25',12,.03],br:['#48352a',12,.03],pd:['#533d2e',12,.03],pdr:['#6e5240',12,.03],kn:['#44352a',12,.03],mk:['#2a2624',0,.03]},
  mb2:{cw:'#282523',ck:'#2a2521',jk:'#372c27',cl:'#2a2521',cl2:'#211e1c',le:'#4f3b2a',le2:'#3b2a1f',lg:'#211f1e',tr:'#8a6a4a',bt:['#302721',12,.03],br:['#392e28',12,.03],pd:['#44352c',12,.03],pdr:['#8a6a4a',13.05,.03],kn:['#392c25',12,.03],mk:['#262322',0,.03]},
  mb3:{cw:'#412831',ck:'#37232a',jk:'#45282e',cl:'#37232a',cl2:'#281c21',le:'#48302c',le2:'#35231f',lg:'#251e20',tr:'#8e6a4a',bt:['#352725',12,.03],br:['#442a2e',12,.03],pd:['#482c32',12,.03],pdr:['#8e6a4a',13.05,.03],kn:['#442a30',12,.03],mk:['#3a2430',0,.03]},
  mb4:{cw:'#252527',ck:'#252528',jk:'#28282a',cl:'#252528',cl2:'#1e1e20',le:'#44352a',le2:'#34271f',lg:'#1e1e20',tr:'#b8964c',bt:['#272728',12,.03],br:['#2a2a2c',12,.03],pd:['#2a2a2e',12.4,.03],pdr:['#b8964c',13.1,.03],kn:['#2a2a2e',12.4,.03],mk:['#222224',0,.03]},
  mb5:{cw:'#412a38',ck:'#37232e',jk:'#3e2a33',cl:'#37232e',cl2:'#281c23',le:'#48342e',le2:'#352521',lg:'#211e21',tr:'#c09a50',bt:['#2a2325',12,.03],br:['#402c35',12,.03],pd:['#442e3b',12.4,.03],pdr:['#c09a50',13.1,.03],kn:['#442e3b',12.4,.03],mk:['#3a2632',0,.03]},
  mb6:{cw:'#252528',ck:'#21252e',jk:'#283348',cl:'#283348',cl2:'#212838',le:'#48352a',le2:'#35271f',lg:'#212123',tr:'#a8683e',bt:['#27272a',12,.03],br:['#2a354b',12,.03],pd:['#744630',13.1,.03],pdr:['#3e4a62',13.1,.03],kn:['#744630',13.1,.03],mk:['#56667c',13.15,.03],pl:'#7e4c34',pl2:'#5e3c2a'},
  mb7:{cw:'#211e1c',ck:'#25201e',jk:'#28211e',cl:'#28211e',cl2:'#1e1a19',le:'#533d2e',le2:'#3f2e23',lg:'#251e1c',tr:'#c8a24e',bt:['#27211f',12,.03],br:['#2a231f',12,.03],pd:['#2a2523',12.4,.03],pdr:['#c8a24e',13.15,.03],kn:['#2a2523',12.4,.03],mk:['#221e1c',0,.03]},
  mb8:{cw:'#201c1a',ck:'#231e1b',jk:'#27201c',cl:'#27201c',cl2:'#1c1917',le:'#563f30',le2:'#402e23',lg:'#231c1a',tr:'#d4aa52',bt:['#251f1d',12,.03],br:['#28211d',12,.03],pd:['#28231f',12.5,.03],pdr:['#d4aa52',13.2,.03],kn:['#28231f',12.5,.03],mk:['#201c1a',0,.03]}};
 for(const k in PAL)if(K[k]&&K[k].pal)Object.assign(K[k].pal,PAL[k]);
 const ORN=[1,2,2,3,3,3,3,3];for(let i=1;i<=8;i++)for(const ln of['mr','mb']){const k=ln+i;if(!K[k])continue;for(const sl in K[k])if(K[k][sl]&&typeof K[k][sl]==='object'&&sl!=='pal')K[k][sl].orn=ORN[i-1]}
 for(let i=1;i<=8;i++){set('mr'+i,'chest',{b:'tr',pipe:'tr'});if(i>=4)set('mr'+i,'head',{trim:'tr'});if(i>=4)set('mb'+i,'head',{trim:'tr'})}
 set('mr1','chest',{sl:'cloth',slc:'sv'});set('mb6','chest',{bpc:'pl',rim:'tr'});

 /* medium sets, round 1: the sets given the same language as the tiers (coats, bracers, eight-sided knees, shin plates and greaves, straps), each kept to its own look, colours taken down toward the pictures */
 const SP={
  gw:{pal:{cl:'#4a5a76',cl2:'#3c4a62',ck:'#46566f',cw:'#46566f',pl:'#56647c',pl2:'#465268',en:'#56647c',tr:'#c4c9cf',ma:'#3e4c64',le:'#5e4838',le2:'#4a382c',jk:'#4a382c',dk:'#2e3340',mk:['#3e4a60',0,.03]},
   chest:{skirt:'long',len:.5,tails:1,pipe:'tr',b:'tr',baldric:1},legs:{t:'breech',knee:'pl',rim:'tr',kneeT:'oct'},feet:{shin:2,shinC:'pl',straps:1}},
  wh:{pal:{cl:'#4e6a40',cl2:'#3e5634',ck:'#4a6340',cw:'#4e6a40',jk:'#5a4432',le:'#674e3a',le2:'#523c2c',lt:['#7e664c',12,.03],tr:'#a88a52',ma:'#4e5a3a',dk:'#363b2c',sv:['#8e7c5a',0,.03]},
   sh:{k:.95},chest:{plain:0,skirt:'long',len:.6,b:'tr',pipe:'tr',baldric:1,straps:0,sl:'cloth',slc:'sv'},hands:{t:'bands',c:'lt',rim:'le2',gl:'dk'},legs:{kneeT:'oct'},feet:{cuff:1,straps:1}},
  tc:{pal:{cl:'#2f5a48',cl2:'#22433a',ck:'#2f5a48',cw:'#2f5a48',jk:'#2c2a2a',le:'#56463e',le2:'#2e2928',pd:['#2f5a48',13.05,.03],pl:'#3a3e48',pl2:'#2e323a',tr:'#b0744a',ma:'#2a2828',dk:'#222326'},
   sh:{fin:.9,finH:.025,tipUp:.03,tipL:.012,k:1.08,mark:1},chest:{plain:0,skirt:'long',len:.48,tails:1,b:'tr',pipe:'tr',sprigs:1,sl:'quilt'},legs:{t:'breech',knee:'pl',rim:'tr',kneeT:'oct'},feet:{t:'boots',c:'le',straps:1,shin:2,shinC:'pl'},belt:{knives:1,roundPouch:1,dagger:1}},
  cp:{pal:{cl:'#4a4c52',cl2:'#383a40',ck:'#46484e',cw:'#46484e',jk:'#4e3c30',le:'#644c3c',le2:'#44352a',lt:['#6e5844',12,.03],pl:'#8a8d92',tr:'#8a8d92',ma:'#3e3a38',dk:'#2a2b30',mk:['#3a3c42',0,.03]},
   sh:{flat:1,fin:0,lames:2,k:.95},chest:{skirt:'points',skLen:.06,band:5,cross:1,sl:'cloth',slc:'ma'},hands:{t:'bands',c:'lt',rim:'le2',gl:'dk'},legs:{kneeT:'oct',thighP:1},feet:{straps:3,cuff:1}},
  gs:{pal:{cl:'#56622f',cl2:'#46512a',ck:'#56622f',cw:'#56622f',jk:'#5e4532',le:'#6e523c',le2:'#523c2c',lt:['#7e664c',12,.03],tr:'#c09a4c',pl:'#7e664c',ma:'#4a5430',dk:'#34322a',mk:['#4a5430',0,.03]},
   sh:{fin:.45,finH:.01,tipUp:.016,k:1.0},chest:{skirt:'long',len:.5,b:'tr',pipe:'tr',baldric:1,runes:'tr'},legs:{kneeT:'oct'},feet:{shin:1,shinC:'lt',cuff:1,straps:1}},
  ms:{pal:{cl:'#4c5a6e',cl2:'#3e4a5c',ck:'#4a586c',cw:'#4a586c',pn:'#3a6a6e',jk:'#3a3a40',le:'#54545c',le2:'#2e2e34',pl:'#4a5464',pl2:'#3c4452',tr:'#b0744a',ma:'#3e3e46',dk:'#1c1c21',mk:['#3e4a5c',0,.03]},
   chest:{cross:1},legs:{t:'breech',knee:'pl',rim:'tr',kneeT:'oct'},feet:{shin:2,shinC:'pl',straps:1}},
  ds:{pal:{cl:'#4c4e5a',cl2:'#3a3c46',jk:'#4c4e5a',le:'#5a5250',le2:'#2e2a2a',pl:'#4e5460',pl2:'#3e434e',tr:'#a8784a',ma:'#46423f',dk:'#1c1918'},
   chest:{skirt:'long',len:.5,tails:1,b:'tr',pipe:'tr',straps:0,baldric:1},legs:{t:'breech',knee:'pl',rim:'tr',kneeT:'oct'},feet:{shin:2,shinC:'pl',straps:1}},
  gh:{pal:{cl:'#2e2a26',cl2:'#221f1c',ck:'#2e2a26',cw:'#2a2624',jk:'#2c2622',le:'#5e4434',le2:'#463226',pd:['#2e2a28',12.4,.03],pl:'#2e2a28',tr:'#c8a24e',ma:'#2a2622',dk:'#17161a',mk:['#24201e',0,.03]},
   chest:{skirt:'long',len:.3,tails:1,b:'tr',pipe:'tr',straps:0,cross:1,baldric:1,runes:'tr'},legs:{kneeT:'oct',rim:'tr'},feet:{shin:2,shinC:'pd',straps:2,cap:0}},
  nw:{pal:{cl:'#44464e',cl2:'#9a2e36',ck:'#44464e',cw:'#44464e',pn:'#9a2e36',pp:'#a8a398',jk:'#3c383e',le:'#56505a',le2:'#2e2a30',pl:'#7a808c',tr:'#a8a398',ma:'#46424a',dk:'#1c191d',mk:['#383c46',0,.03]},
   chest:{cross:1},hands:{t:'bands',c:'le',rim:'pp',gl:'dk'},legs:{kneeT:'oct',rim:'pp'},feet:{cuff:1,straps:1}}};
 if(A.SETS!==0)for(const k in SP){if(!K[k])continue;Object.assign(K[k].pal,SP[k].pal);for(const sl in SP[k])if(sl!=='pal')set(k,sl,SP[k][sl])}

 /* round 3: details (sleeves after the pictures, bracers, rimmed knee pads, marked shoulders, leaf sprigs, tools at the belt, worked coat edges) */
 const SV={mr1:'#a8946c',mr2:'#46503c',mr3:'#4a566a',mr4:'#3e5a42',mr5:'#4a5e72',mr6:'#2c2a2a',mr7:'#2a2828',mr8:'#282626',mb1:'#3e302a',mb2:'#302a26',mb3:'#3e2830',mb4:'#2a2a2c',mb5:'#3e2834',mb6:'#2e3a52',mb7:'#262220',mb8:'#24201e'};
 for(const k in SV){if(!K[k]||!K[k].pal)continue;K[k].pal.sv=[SV[k],0,.03];K[k].pal.ma=SV[k]}
 for(let i=1;i<=8;i++){for(const ln of['mr','mb']){const k=ln+i;if(!K[k])continue;
   set(k,'hands',i<=3?{t:'bands',c:'br',rim:'pdr',gl:'dk'}:{t:'bands',c:'kn',rim:'tr',gl:'dk'});
   if(i>=4)set(k,'legs',{rim:'tr'});if(i>=5)set(k,'sh',{mark:1})}
  set('mr'+i,'chest',i>=6?{sl:'quilt',slc:'sv'}:{sl:'cloth',slc:'sv'});set('mb'+i,'chest',i>=7?{sl:'quilt',slc:'sv'}:{sl:'cloth',slc:'sv'})}
 for(const k of['mr6','mr7','mr8']){set(k,'chest',{sprigs:1});set(k,'belt',{knives:1,roundPouch:1,dagger:1})}
 if(A.RUNES!==0)for(const k of['mr4','mr5','mr6','mr7','mr8','mb7','mb8'])set(k,'chest',{runes:'tr'});
})(typeof window!=='undefined'?window:globalThis);
/* armour round 3: the heavy tiers made more distinct */
(function(G){const K=G.LP2KITS,A=(G.__AR3||{});if(!K||A.KO===0)return;const set=(k,sl,o)=>{if(K[k]&&K[k][sl])Object.assign(K[k][sl],o)},del=(k,sl,f)=>{if(K[k]&&K[k][sl])delete K[k][sl][f]};
 const T={h1:{head:{t:'helm',coif:1,nasal:1,bands:1,crest:0},sh:{k:.97,fin:.15,lames:1,studs:1,armStrap:1},chest:{plk:0}},
  h2:{head:{bowl:'conic',bands:1,nasal:1},sh:{k:1.0,fin:0,lames:2,lc:['pl','pl'],rw:.034},chest:{plk:0,sl:'scale'}},
  h3:{head:{deep:1,bands:0,nasal:1},sh:{k:1.03,fin:.4,finH:.008,lames:2,lc:['pl','pl'],boss:1},chest:{plk:0}},
  h4:{head:{squat:1,mask:1},sh:{k:1.05,fin:.55,finH:.012,tipUp:.022,tipL:.012,lames:3,lc:['pl','pl','pl']}},
  h5:{head:{nasal:1},sh:{k:1.08,fin:.8,finH:.03,tipUp:.01,lames:3,lc:['pl','pl','pl']},chest:{plk:0}},
  h6:{head:{bowl:'elven',crest:'plume'},sh:{k:1.1,fin:.7,finOut:.012,tipL:.03,lames:3,lc:['pl','pl','pl'],studs:1}},
  h7:{head:{},sh:{k:1.13,fin:.9,finH:.03,tipUp:.024,tipL:.012,lames:3,lc:['pl','pl','pl'],boss:1}},
  h8:{head:{tall:1},sh:{k:1.16,fin:1,finH:.045,tipUp:.03,tipL:.02,lames:3,lc:['pl','pl','pl']}}};
 for(const k in T){for(const sl in T[k])set(k,sl,T[k][sl]);set(k,'legs',{cuisse:1})}del('h3','head','bowl');del('h1','head','bowl');
})(typeof window!=='undefined'?window:globalThis);

