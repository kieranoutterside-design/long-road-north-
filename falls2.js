/* falls2.js: the waterfalls' stone and ice (world pass round 3, 10 Dec 2026), after the user's nine world pictures: the faceted rocks that
   frame each fall, stand in its stream and ring its pool; and in the Rimefells the frozen falls, drips of ice draped down the cliff one
   tier over the next, pale where they face out, deep blue in the grooves, with white points.
   FALLS2.rocks(list,reg,seed) and FALLS2.ice(line,seed,sides) return BufferGeometries in world metres (flat faces, vertex colours).
   It uses the shared kit of land2.js (LAND2.kit). */
(function(G){'use strict';
const L2=G.LAND2;if(!L2||!L2.kit)return;
const {Out,crag,stone,tube,rngf,add,sub,mul,dot,len,nrm,cl,sm,col,mix,scl}=L2.kit;

/* each region's stone, tinted as the game tints its other rocks there, and how mossy (1 Greenmarch ... 8 Blackreach) */
const TINT={1:[1,1,1],2:[.88,.93,.86],3:[1.02,1,.95],4:[.9,.87,.95],5:[.66,.71,.79],6:[.82,.92,.72],7:[1.04,1.02,.92],8:[.42,.4,.39]},
 MOSS={1:.45,2:.75,3:.2,4:.25,5:0,6:.85,7:.55,8:0};
/* rocks: a list of [x,y,z,s,sq]: where each stands (its middle), its size (half its width) and how squat it is */
function rocks(list,reg,seed){const o=Out(),r=rngf(seed||7),tn=TINT[reg]||TINT[1];
 for(const q of list){const n0=o.C.length,sq=q[4]||1;
  stone(o,r,crag(r,1,(.58+.2*r())*sq,.82+.26*r(),16+Math.floor(r()*12),2),[q[0],q[1],q[2]],r()*6.2832,[q[3],q[3],q[3]],MOSS[reg]||0);
  for(let i=n0;i<o.C.length;i+=3){o.C[i]*=tn[0];o.C[i+1]*=tn[1];o.C[i+2]*=tn[2]}}
 return o.geo()}

/* ice: line is the frozen curtain's middle from the top down, [x,y,z,w,dx,dz] (y already a little off the rock, w its width, (dx,dz)
   the way down); each tier hangs a row of drips across it, each drip a tube of six facets narrowing to a point, laid along the cliff */
const IC={hi:col('#eaf8fd'),lt:col('#bde4f4'),md:col('#86c6e6'),dk:col('#4a92c6'),tip:col('#f4fbff')};
function ice(line,seed,sides){const o=Out(),r=rngf(seed||5),N=line.length,S=[0],NS=sides||6;
 for(let i=1;i<N;i++)S.push(S[i-1]+len(sub(line[i].slice(0,3),line[i-1].slice(0,3))));
 const tot=S[N-1],at=s=>{s=cl(s,0,tot);let i=1;while(i<N-1&&S[i]<s)i++;const a=line[i-1],b=line[i],t=(s-S[i-1])/Math.max(1e-6,S[i]-S[i-1]);return a.map((v,k)=>v+(b[k]-v)*t)};
 let s0=0,tier=0;
 while(s0<tot-1.5){const q=at(s0),w=q[3],n=Math.max(2,Math.round(w/2.4));
  for(let c=0;c<n;c++){const t=(c+.5)/n-.5+(r()-.5)*.55/n,mid=1-Math.abs(t)*2,Lc=(5+r()*9)*(.6+.4*mid)*(tier?1:1.25),rad=(.8+r()*.8)*(.75+.45*mid),lt=.86+.28*r();
   const pts=[],rr=[],up=[];
   for(let j=0;j<4;j++){const s=s0-.7+Lc*j/3,p=at(s),px=-p[5],pz=p[4],k=[1,.84,.56,.06][j];
    pts.push([p[0]+px*p[3]*t+p[4]*rad*.35,p[1]+rad*.35,p[2]+pz*p[3]*t+p[5]*rad*.35]);rr.push(rad*k);up.push([p[4],.45,p[5]])}
   /* a face is pale where it looks out from the cliff and up, deep blue in the grooves and toward the rock, whiter toward the point */
   const ccf=(m,j)=>{let bi=0,bd=1e9;for(let k=0;k<4;k++){const d=len(sub(m,pts[k]));if(d<bd){bd=d;bi=k}}const nn=nrm(sub(m,pts[bi])),out=dot(nn,nrm(up[bi])),f=sm(-.5,.85,out);
    let cc=f<.5?mix(IC.dk,IC.md,f*2):mix(IC.md,IC.lt,(f-.5)*2);if(f>.88)cc=mix(cc,IC.hi,.55);if(r()<.1)cc=mix(cc,IC.dk,.25);cc=mix(cc,IC.tip,sm(.45,1,bi/3)*.45);return scl(cc,lt*(.93+.12*r()))};
   tube(o,r,pts,rr,NS,ccf,true)}
  s0+=5+r()*3.5;tier++}
 /* where it meets the ground, a mound of ice: short thick drips heaped round the foot */
 {const q=at(tot-1.2),px=-q[5],pz=q[4];for(let k=0;k<7;k++){const t=(k+.5)/7-.5+(r()-.5)*.1,rad=1.2+r()*1.1,a=[q[0]+px*q[3]*t*1.1-q[4]*(1+r()*1.5),q[1]+1.2+r()*1.6,q[2]+pz*q[3]*t*1.1-q[5]*(1+r()*1.5)],
   b=[q[0]+px*q[3]*t*1.25+q[4]*(1.6+r()*1.6),q[1]-.6,q[2]+pz*q[3]*t*1.25+q[5]*(1.6+r()*1.6)],m=[(a[0]+b[0])/2,(a[1]+b[1])/2+rad*.3,(a[2]+b[2])/2],pts=[a,m,b],lt=.9+.2*r();
   tube(o,r,pts,[rad,rad*1.05,rad*.5],NS,(mm,j)=>{const nn=nrm(sub(mm,m)),f=sm(-.4,.9,nn[1]*.7+dot(nn,[q[4],0,q[5]])*.5);return scl(f<.5?mix(IC.dk,IC.md,f*2):mix(IC.md,IC.hi,(f-.5)*2),lt*(.94+.1*r()))},true)}}
 return o.geo()}

G.FALLS2={rocks,ice};
})(window);
