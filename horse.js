/* The riding horse for The Long Road North: reads the packed files, plays his paces, puts his gear on and seats a rider.
   T is three.js. Metres, y up, everything faces +z. Files: horse-moves.json (bones and paces), horse-<coat>.json, horse-gear.json, rider.json. */
function HorseKit(T){
const V3=T.Vector3,Q4=T.Quaternion,M4=T.Matrix4,X=new V3(1,0,0),Y=new V3(0,1,0),Z=new V3(0,0,1);
const v3=(x,y,z)=>new V3(x,y,z),SRL=new Float32Array(256).map((_,i)=>{const v=i/255;return v<.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)});
const b64=q=>{const s=atob(q),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u},bytes=D=>D.buf||b64(D.b).buffer;
/* the small files (own/pack5.py): {h: what is where, f: the lists of numbers in it, z: all of it, deflated}. A list was put down column after column, each number as the step from the one before; two-byte numbers with all their low bytes first. Gives {h, buf} for moves() and geo() */
/* the same by hand, for browsers that cannot open packed files themselves (before Safari 16.4) */
function inflate(b){const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DX=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
 let o=new Uint8Array(b.length*4+1024),n=0,p=0,w=0,k=0,last=0;const room=q=>{if(n+q>o.length){const t=new Uint8Array(o.length*2+q);t.set(o);o=t}},bits=c=>{while(k<c){w|=b[p++]<<k;k+=8}const v=w&((1<<c)-1);w>>>=c;k-=c;return v},
 tree=L=>{const c=new Uint16Array(16),f=new Uint16Array(16),s=new Uint16Array(L.length);for(const l of L)c[l]++;c[0]=0;for(let i=1;i<15;i++)f[i+1]=f[i]+c[i];L.forEach((l,i)=>{if(l)s[f[l]++]=i});return{c,s}},
 sym=t=>{let c=0,f=0,i=0;for(let l=1;l<16;l++){c|=bits(1);const q=t.c[l];if(c-q<f)return t.s[i+c-f];i+=q;f=(f+q)<<1;c<<=1}throw new Error('packed')};
 while(!last){last=bits(1);const ty=bits(2);if(ty===0){w=k=0;const l=b[p]|b[p+1]<<8;p+=4;room(l);o.set(b.subarray(p,p+l),n);n+=l;p+=l;continue}let lt,dt;if(ty===1){const L=[];for(let i=0;i<288;i++)L.push(i<144?8:i<256?9:i<280?7:8);lt=tree(L);dt=tree(new Array(30).fill(5))}else{const a=bits(5)+257,d=bits(5)+1,e=bits(4)+4,L=new Array(19).fill(0);for(let i=0;i<e;i++)L[[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15][i]]=bits(3);const t=tree(L),A=[];while(A.length<a+d){const q=sym(t);if(q<16)A.push(q);else{const v=q===16?A[A.length-1]:0;let r=q===16?3+bits(2):q===17?3+bits(3):11+bits(7);while(r--)A.push(v)}}lt=tree(A.slice(0,a));dt=tree(A.slice(a))}
  for(;;){const q=sym(lt);if(q<256){room(1);o[n++]=q}else if(q===256)break;else{const l=LB[q-257]+bits(LX[q-257]),e=sym(dt),d=DB[e]+bits(DX[e]);room(l);for(let i=0;i<l;i++,n++)o[n]=o[n-d]}}}
 return o.slice(0,n)}
async function unpack(D){const z=b64(D.z);let b;try{b=new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}catch(e){b=inflate(z)}
 for(const[o,n,w,k]of D.f){const N=n*w,A=k===2?new Uint16Array(b.buffer,o,N):new Uint8Array(b.buffer,o,N),q=b.slice(o,o+N*k);for(let c=0,i=0;c<w;c++){let v=0;for(let r=0;r<n;r++,i++){v+=k===2?q[i]|q[N+i]<<8:q[i];A[r*w+c]=v}}}return{h:D.h,buf:b.buffer}}
/* the same shape in another coat: only its colours are told anew */
function tint(D,g,at){const n=g.attributes.position.count,q=new Uint8Array(D.buf,at,n*3),C=g.attributes.color;for(let i=0;i<n*3;i++)C.array[i]=SRL[q[i]];C.needsUpdate=true;return g}
const lerp=(a,b,k)=>a+(b-a)*k,sat=x=>Math.max(0,Math.min(1,x)),TAU=Math.PI*2;

/* bones and paces, shared by every horse */
function moves(D){const H=D.h,b=bytes(D),ib=new Float32Array(b,H.ibm,H.joints.length*16),clips={};
 for(const c in H.clips){const C=H.clips[c],n=C.n,tm=new Float32Array(n),tr=[];for(let i=0;i<n;i++)tm[i]=C.d*i/(n-1);
  for(const[ni,k,o,sc]of C.tr){if(k==='r'){const v=new Int16Array(b,o,n*4),a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=v[i]/32767;tr.push(new T.QuaternionKeyframeTrack('n'+ni+'.quaternion',tm,a))}
   else{const v=new Int16Array(b,o,n*3),a=new Float32Array(n*3);for(let i=0;i<n*3;i++)a[i]=v[i]*sc;tr.push(new T.VectorKeyframeTrack('n'+ni+'.position',tm,a))}}
  clips[c]=new T.AnimationClip(c,C.d,tr);Object.assign(clips[c],{as:c,speed:C.speed,feet:C.feet||[],legs:C.legs||null,once:C.once,base:C.base,at:C.at,to:C.to,air:C.air,mid:C.mid})}
 /* the canter, the gallop and both leaps are led by the left foreleg. Seen in a mirror they are led by the right one, for turning right */
 const nm=H.nodes.map(q=>q.nm),mi=nm.map(n=>{const o=n.endsWith('.L')?n.slice(0,-1)+'R':n.endsWith('.R')?n.slice(0,-1)+'L':n;return nm.indexOf(o)}),sw=l=>l[0]+(l[1]==='L'?'R':'L');
 for(const c of['canter','gallop','race','jump','leap']){const C=clips[c];if(!C)continue;const tr=C.tracks.map(t=>{const[a,b]=t.name.split('.'),n='n'+mi[+a.slice(1)]+'.'+b,v=new Float32Array(t.values);if(b==='quaternion')for(let i=0;i<v.length;i+=4){v[i+1]*=-1;v[i+2]*=-1}else for(let i=0;i<v.length;i+=3)v[i]*=-1;return new(b==='quaternion'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack)(n,t.times,v)}),Q=clips[c+'R']=new T.AnimationClip(c+'R',C.duration,tr);
  Object.assign(Q,{as:c,speed:C.speed,feet:C.feet.map(([t,l,f])=>[t,sw(l),f]),legs:C.legs&&Object.fromEntries(Object.entries(C.legs).map(([l,[x,z,I]])=>[sw(l),[-x,z,I]])),once:C.once,base:C.base&&C.base+'R',at:C.at,to:C.to,air:C.air,mid:C.mid})}
 return{H,clips,bin:new Uint8Array(b),ibm:H.joints.map((j,i)=>new M4().fromArray(ib,i*16))}}

/* one packed skin */
function geo(D,plus){const H=D.h,b=bytes(D),n=H.nv,q=new Int16Array(b,H.pos,n*3),qn=new Int8Array(b,H.nrm,n*3),qc=new Uint8Array(b,H.col,n*3),km=new Uint8Array(b,H.mt,n),P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),K=new Float32Array(n),SI=new Uint16Array(new Uint8Array(b,H.si,n*4)),SW=new Float32Array(n*4),w=new Uint8Array(b,H.sw,n*4);
 for(let i=0;i<n*3;i++){P[i]=q[i]*H.qs;N[i]=qn[i]/127;C[i]=SRL[qc[i]]}for(let i=0;i<n;i++)K[i]=km[i];for(let i=0;i<n*4;i++)SW[i]=w[i]/255;
 const g=new T.BufferGeometry(),A=(k,a,s)=>g.setAttribute(k,new T.BufferAttribute(a,s));A('position',P,3);A('normal',N,3);A('color',C,3);A('mt',K,1);A('skinIndex',SI,4);A('skinWeight',SW,4);if(plus)plus(A,n);
 g.setIndex(new T.BufferAttribute(new Uint16Array(b,H.ix,H.ni),1));g.computeBoundingSphere();g.userData=H;return g}

/* some of its triangles as a shape of their own (the gear comes in parts: saddle and bridle, packs, reins held, reins loose) */
function part(g,k){const[a,n]=g.userData.parts[k],q=new T.BufferGeometry();for(const x in g.attributes)q.setAttribute(x,g.attributes[x]);q.setIndex(new T.BufferAttribute(g.index.array.slice(a,a+n),1));q.boundingSphere=g.boundingSphere.clone();q.userData=g.userData;return q}
/* a horse: his bones, ready to wear a coat and his gear. g goes where he goes and faces where he faces; tilt, inside it, leans and nods with him, and his rider sits in it too */
function horse(M){const g=new T.Group(),tilt=new T.Group();g.add(tilt);const ns=M.H.nodes.map((q,i)=>{const o=i?new T.Bone():new T.Group();o.name='n'+i;o.position.fromArray(q.t);o.quaternion.fromArray(q.r);return o}),n={};
 M.H.nodes.forEach((q,i)=>{n[q.nm]=ns[i];(q.p<0?tilt:ns[q.p]).add(ns[i])});const sk=new T.Skeleton(M.H.joints.map(j=>ns[j]),M.ibm),mx=new T.AnimationMixer(g),A={};for(const c in M.clips)A[c]=mx.clipAction(M.clips[c]);
 const h={g,tilt,n,rest:Object.fromEntries(M.H.nodes.map(q=>[q.nm,v3(...q.t)])),sk,mx,A,M,cur:null,skins:{},ph:0,rate:1,size:(M.H.size||1.56)/1.56,quick:M.H.quick||1};return h}
function wear(h,key,geometry,mat){if(h.skins[key])h.n.Horse.remove(h.skins[key]);if(!geometry){delete h.skins[key];return null}const m=new T.SkinnedMesh(geometry,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;h.n.Horse.add(m);m.bind(h.sk,new M4());return h.skins[key]=m}
/* change of pace: legs are matched step for step where both paces go round. HOP: how much further on in its round the new pace begins, so that the feet on the ground stay the same ones */
const HOP={'walk>trot':.125,'trot>walk':-.125,'trot>canter':.30,'trot>canterR':-.20,'canter>trot':-.30,'canterR>trot':.20,'canter>gallop':-.04,'canterR>gallopR':-.04,'gallop>canter':.04,'gallopR>canterR':.04,'idle>walk':.55,'graze>walk':.55};
function pace(h,c,fade=.35){if(h.cur===c)return;plain(h);const a=h.A[c],o=h.cur&&h.A[h.cur],one=h.M.clips[c].once;a.reset();a.setLoop(one?T.LoopOnce:T.LoopRepeat,Infinity);a.clampWhenFinished=!!one;a.setEffectiveTimeScale(1);a.setEffectiveWeight(1);if(o){const hp=HOP[h.cur+'>'+c]||0;if(h.M.clips[h.cur].speed&&h.M.clips[c].speed){a.time=((o.time/h.M.clips[h.cur].duration+hp)%1+1)%1*h.M.clips[c].duration;o.setEffectiveTimeScale(h.M.clips[h.cur].duration/h.M.clips[c].duration)}else if(hp)a.time=hp*h.M.clips[c].duration;if(fade>0){a.fadeIn(fade);o.fadeOut(fade)}else o.stop()}a.play();h.cur=c}

/* ---------------------------------------------------------------- the rider
   r = {g: group, B: {hips,spine,chest,neck,head,armL,foreL,handL,...,legL,shinL,footL,...}, cape} with every bone unturned when he stands with his arms down */
const RP={ // how he sits at each pace: up and forward from the saddle, lean of the body (degrees), how he rises and falls, hands up and forward, stirrups back
 idle:  {up:0,   fw:0,   ln:2,  ri:0,   ho:[.080,.262,.318],st:-2,ab:1,  sw:.0, cp:6},
 graze: {up:0,   fw:0,   ln:7,  ri:0,   ho:[.080,.235,.345],st:-2,ab:1,  sw:.0, cp:6},
 walk:  {up:0,   fw:0,   ln:3,  ri:0,   ho:[.080,.262,.322],st:-1,ab:1,  sw:1., cp:9},
 trot:  {up:.004,fw:.010,ln:10, ri:.082,ho:[.080,.258,.345],st:0, ab:.75,sw:.5, cp:16},
 canter:{up:.030,fw:.015,ln:15, ri:.022,ho:[.080,.255,.385],st:1, ab:.65,sw:.6, cp:34},
 gallop:{up:.012,fw:-.088,ln:45,ri:.016,ho:[.085,.165,.540],st:2, ab:.55,sw:.4, cp:62}};
RP.race={up:.018,fw:-.078,ln:44,ri:.018,ho:[.085,.168,.585],st:3,ab:.54,sw:.4,cp:68}; // the long gallop, for the road
RP.swim={up:.010,fw:-.030,ln:21,ri:0,ho:[.080,.300,.430],st:15,ab:.9,sw:.3,cp:58};
RP.mount=RP.dismount=RP.idle;
const inv=new M4(),tm=new M4(),D2R=Math.PI/180;
function rest(r){if(r.R)return;const R=r.R={};for(const k in r.B)R[k]=r.B[k].position.clone();const s=r.s0||r.g.scale.x;r.leg=(R.shinR.length()+R.footR.length())*s;r.arm=(R.foreR.length()+R.handR.length())*s;r.up=(R.spine.y+R.chest.y+R.armR.y)*s}
const MAN={leg:.850,arm:.513,up:.471},TREAD=.1385; // the rider everything was first told for, in metres; and how far under its ring a stirrup is stood on
/* his boots, measured on himself at the ball of the foot, in metres: half their width (w), how far their middle lies outside the ankle (x), how high they are there (t), the ankle above the sole (a) */
function boots(r){if(r.boot)return r.boot;const s=r.s0||r.g.scale.x,o=r.boot={w:.052,x:0,t:.075,a:(r.ank||.084)*s},v=v3(),ball=r.ball||.105;let n=0,x0=9,x1=-9,y0=9,y1=-9;
 r.g.traverse(m=>{const i=m.isSkinnedMesh?m.skeleton.bones.indexOf(r.B.footR):-1,A=m.geometry&&m.geometry.attributes;if(i<0||!A.skinIndex)return;const p=A.position,a=A.skinIndex,b=A.skinWeight,I=m.skeleton.boneInverses[i];
  for(let k=0;k<p.count;k++){const w=(a.getX(k)===i?b.getX(k):0)+(a.getY(k)===i?b.getY(k):0)+(a.getZ(k)===i?b.getZ(k):0)+(a.getW(k)===i?b.getW(k):0);if(w<.6)continue;v.fromBufferAttribute(p,k).applyMatrix4(m.bindMatrix).applyMatrix4(I);if(Math.abs(v.z-ball)>.03)continue;n++;x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}});
 if(n>8){o.w=(x1-x0)/2*s;o.x=(x0+x1)/2*s;o.t=(y1-y0)*s;o.a=-y0*s}return o}
/* how the saddle is set for him. z: how big his hands' and seat's movements are against the man's, zl: the same for what his legs do. The irons are as wide and high as his boots need (ws, hs). For short legs the leathers
   are taken up (len, st) and the feet go out past the pony's round sides (ou, radians), the more so the shorter the leg (sp: how far astride he sits, 0 for the man); short arms hold the reins nearer (dy, dz).
   Leather and ring stay on the inside of his leg while the tread is under the middle of the boot, so the iron leans a little (li) */
function fit(h,r){const gs=h.g.scale.x,key=h.M.H.name+gs;if(r.fit&&r.fit.key===key)return h.set=r.fit;rest(r);const sum=(...a)=>a.reduce((v,k)=>v.add(h.rest[k]),v3(0,0,0)),z=(h.size+r.up/MAN.up)/2,I=h.rest['Iron.L'],S0=sum('Root','Body','Seat'),P=sum('Root','Body','Stir.L'),b=boots(r),t0=h.M.H.tread||TREAD,s=(r.s0||r.g.scale.x)/gs,
  hs=Math.max(1,(b.t/gs+.010)/(t0*.90)),ws=Math.max(1,(b.w/gs+.017)/(t0*.422)),o={key,z,zl:1,sp:0,li:b.x/gs,small:h.size!==1||r.leg<MAN.leg*.93,ws,hs,tr:t0*hs,bx:b.x/gs,ank:b.a/gs,dy:0,dz:0};let ix,iy;
 if(o.small){const N=RP.idle,zl=o.zl=Math.min(z,r.leg/MAN.leg),jt=r.sit||.068,w=(r.bend||.90)*r.leg/gs,hx=Math.abs(r.R.legR.x)*s,hy=S0.y+jt+N.up*zl+r.R.legR.y*s,ax=(h.M.H.side||.300)+Math.max((r.calf||.046)/gs,b.w/gs-o.bx+.012),az=(P.z-.03)-(S0.z+(r.fw||0)/gs+N.fw*z),ay=hy-Math.sqrt(Math.max(.02,w*w-(ax-hx)**2-az*az));
  o.sp=Math.max(0,(ax-hx)/w-.36);o.li=Math.min(.36*o.tr,o.bx+.10*o.sp);ix=ax+o.bx-o.li-P.x;iy=P.y-(ay-o.ank+o.tr);
  const l=N.ln*D2R,A=.86*r.arm/gs,sy=jt+N.up*zl+r.up/gs*Math.cos(l),sz=N.fw*z+r.up/gs*Math.sin(l),dx=Math.abs(r.R.armR.x)*s-N.ho[0]*z,ty=N.ho[1]*z,tz=N.ho[2]*z,d=Math.sqrt(Math.max(.01,A*A-dx*dx));if(Math.hypot(dx,ty-sy,tz-sz)>A){o.dy=sy-.66*d-ty;o.dz=sz+.75*d-tz}}
 else{const L=I.length();ix=L*Math.sin(23*D2R)+o.bx-o.li;iy=L*Math.cos(23*D2R)+t0-o.tr+o.ank-.084*s}
 o.ou=Math.atan2(ix,iy);o.len=Math.hypot(ix,iy);o.st=Math.sqrt(o.len**2-I.x*I.x-I.z*I.z)/Math.abs(I.y);return h.set=r.fit=o}
/* one stirrup. w = 0: it hangs against his side; 1: a foot has it (ir: where its ring is, yaw: which way it faces, pv: the bar of the saddle, qB: how the horse's back is turned) */
function hang(h,sd,F,w,ir,yaw,pv,qB){const St=h.n['Stir.'+sd],Ir=h.n['Iron.'+sd],I=h.rest['Iron.'+sd];
 if(!w){St.quaternion.identity();St.scale.set(1,F.st,1);Ir.matrixAutoUpdate=true;Ir.position.copy(I);Ir.quaternion.identity();Ir.scale.set(1,F.hs/F.st,F.ws);return}
 const qBi=qB.clone().invert(),d=ir.clone().sub(pv),D=d.length(),sy=Math.sqrt(Math.max(1e-4,D*D-I.x*I.x-I.z*I.z))/Math.abs(I.y),qS=new Q4().setFromUnitVectors(v3(I.x,I.y*sy,I.z).divideScalar(D),d.divideScalar(D)),q=new Q4().slerp(qBi.clone().multiply(qS),w),y=lerp(F.st,sy,w),
  qi=q.clone().multiply(new Q4().slerp(qS.invert().multiply(new Q4().setFromEuler(new T.Euler(0,yaw+Math.PI/2,0,'YXZ'))),w)),M=new M4().compose(St.position,q,v3(1,y,1)).invert();
 St.quaternion.copy(q);St.scale.set(1,y,1);Ir.matrixAutoUpdate=false;
 const u=v3(0,1,0).applyQuaternion(qBi),l=v3(Math.cos(yaw),0,-Math.sin(yaw)).multiplyScalar((sd==='L'?1:-1)*w*F.li/F.tr).applyQuaternion(qBi),e=v3(I.x,I.y*y,I.z).applyQuaternion(q).add(St.position);
 Ir.matrix.compose(v3(0,0,0),qi,v3(1,F.hs,F.ws)).premultiply(new M4().set(1-l.x*u.x,-l.x*u.y,-l.x*u.z,e.x,-l.y*u.x,1-l.y*u.y,-l.y*u.z,e.y,-l.z*u.x,-l.z*u.y,1-l.z*u.z,e.z,0,0,0,1)).premultiply(M);Ir.matrixWorldNeedsUpdate=true}
const at=(o,p=v3(0,0,0))=>p.setFromMatrixPosition(tm.multiplyMatrices(inv,o.matrixWorld)),turnOf=o=>{const q=new Q4();tm.multiplyMatrices(inv,o.matrixWorld).decompose(v3(),q,v3());return q};
function basis(x,d){const z=x.clone().cross(d).normalize(),x2=d.clone().cross(z).normalize();return new M4().makeBasis(x2,d.clone().normalize(),z)}
/* two bones reaching for a point; the joint between them points toward `hint`. fold: +1 knee, -1 elbow */
function reach(up,lo,end,pq,p0,goal,hint,s,fold){const a0=lo.position.clone(),b0=end.position.clone(),l1=a0.length()*s,l2=b0.length()*s,d=goal.clone().sub(p0),D=Math.min(d.length(),(l1+l2)*.9985),u=d.normalize(),a=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(1e-8,l1*l1-a*a)),v=hint.clone().addScaledVector(u,-hint.dot(u)).normalize(),k=p0.clone().addScaledVector(u,a).addScaledVector(v,h),e=p0.clone().addScaledVector(u,D),d1=k.clone().sub(p0).normalize(),d2=e.clone().sub(k).normalize(),n=d1.clone().cross(d2).normalize(),x0=v3(fold,0,0),
  q1=new Q4().setFromRotationMatrix(basis(n,d1).multiply(basis(x0,a0.normalize()).transpose())),q2=new Q4().setFromRotationMatrix(basis(n,d2).multiply(basis(x0,b0.normalize()).transpose()));
 up.quaternion.copy(pq.clone().invert().multiply(q1));lo.quaternion.copy(q1.clone().invert().multiply(q2));return{q:q2,p:e,k}}
/* over a fence: the same numbers, told moment by moment (seconds from the start of the leap) */
const JUMPS={jump:{t:[0,.16,.30,.44,.56,.74,.90,1.04,1.16,1.27,1.42,1.60,1.77],up:[.030,.030,.038,.078,.105,.095,.095,.100,.090,.058,.036,.030,.030],fw:[.015,.016,.020,.030,.010,-.060,-.100,-.100,-.075,-.020,.015,.017,.015],ln:[15,19,31,53,64,66,54,33,18,18,23,18,15],
  h0:[.080,.082,.088,.092,.092,.090,.088,.086,.084,.082,.080,.080,.080],h1:[.255,.250,.238,.200,.170,.150,.160,.205,.240,.250,.255,.255,.255],h2:[.385,.390,.405,.465,.525,.560,.530,.460,.400,.375,.380,.385,.385],st:[1,2,4,8,8,5,-2,-10,-14,-9,-2,1,1],ab:[.65,.75,1,1,1,1,1,1,1,1,.85,.68,.65],bh:[0,.3,1,1,1,1,1,1,1,.8,.35,.05,0],sw:[.6,.4,.1,0,0,0,0,0,0,.1,.35,.6,.6],cp:[34,30,18,14,18,34,56,72,66,40,28,32,34]}};
JUMPS.leap=(()=>{const J=JUMPS.jump,a=[0,.213,.285,.545,1.08,1.17,1.434,1.77],b=[0,.108,.235,.366,.935,1.015,1.259,1.475],m=t=>{let i=1;while(i<a.length-1&&t>a[i])i++;return b[i-1]+(b[i]-b[i-1])*(t-a[i-1])/(a[i]-a[i-1])},w=[0,.35,.8,1,1,1,1,1,1,.8,.45,.12,0],G=RP.gallop,o={t:J.t.map(m)},f=(k,v)=>{o[k]=J[k].map((x,i)=>lerp(v,x,w[i]))};f('up',G.up);f('fw',G.fw);f('ln',G.ln);f('h0',G.ho[0]);f('h1',G.ho[1]);f('h2',G.ho[2]);f('st',G.st);f('ab',G.ab);f('sw',G.sw);f('cp',G.cp);o.bh=J.bh;return o})();
/* and when he rears: the seat stays in the saddle (bb), the back goes toward the neck while the horse goes up and a little behind the upright as he comes down, the hands go with the neck */
JUMPS.rear={t:[0,.17,.34,.50,.70,.90,1.10,1.30,1.50,1.70,1.90,2.05,2.18,2.32,2.55,2.90],up:[0,.002,.004,.008,.012,.012,.010,.010,.010,.012,.016,.016,.004,.000,.000,0],fw:[0,0,0,.008,.022,.030,.034,.034,.034,.030,.018,.006,0,0,0,0],ln:[2,0,4,10,17,20,20,20,19,16,8,-2,-7,-1,3,2],
 h0:[.080,.080,.080,.082,.085,.086,.086,.086,.086,.085,.083,.080,.080,.080,.080,.080],h1:[.262,.262,.262,.262,.275,.290,.300,.300,.300,.290,.270,.262,.255,.262,.262,.262],h2:[.318,.318,.322,.345,.400,.440,.450,.450,.445,.420,.380,.340,.310,.312,.318,.318],
 st:[-2,-4,-2,2,7,9,10,10,9,7,2,-6,-12,-7,-3,-2],ab:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],bh:[0,.3,.8,1,1,1,1,1,1,1,1,1,.8,.4,.1,0],bb:[0,.4,.9,1,1,1,1,1,1,1,1,1,.9,.6,.2,0],sw:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],cp:[6,6,8,14,22,26,24,22,22,26,34,38,20,4,6,6]};
/* a smooth line through moments: T times, V values; it starts and ends at rest */
const lines=new Map();
function line(T_,V_,t){let M=lines.get(V_);const n=T_.length;if(!M){M=new Float64Array(n);for(let i=1;i<n-1;i++){const h0=T_[i]-T_[i-1],h1=T_[i+1]-T_[i],d0=(V_[i]-V_[i-1])/h0,d1=(V_[i+1]-V_[i])/h1;M[i]=d0*d1<=0?0:(d0*h1+d1*h0)/(h0+h1);const l=3*Math.min(Math.abs(d0),Math.abs(d1));if(Math.abs(M[i])>l)M[i]=Math.sign(M[i])*l}lines.set(V_,M)}
 if(t<=T_[0])return V_[0];if(t>=T_[n-1])return V_[n-1];let i=0;while(t>T_[i+1])i++;const h=T_[i+1]-T_[i],u=(t-T_[i])/h,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*V_[i]+(u3-2*u2+u)*h*M[i]+(3*u2-2*u3)*V_[i+1]+(u3-u2)*h*M[i+1]}
function numbers(h,c){const n=h.M.clips[c].as,J=JUMPS[n];if(!J)return(h.M.H.sit||RP)[n]||RP[n]||RP.walk;const t=h.A[c].time*J.t[J.t.length-1]/h.M.clips[c].duration,f=k=>line(J.t,J[k],t);return{up:f('up'),fw:f('fw'),ln:f('ln'),ri:0,ho:[f('h0'),f('h1'),f('h2')],st:f('st'),ab:f('ab'),bh:f('bh'),bb:J.bb?f('bb'):0,sw:f('sw'),cp:f('cp')}}
/* where every part of him belongs in the saddle just now. t = where in the round (0..1), T_ = seconds gone by, mix = how much of each pace is playing */
function seated(h,r,t,T_,mix){const B=r.B,s=r.g.scale.x;
 const P={};{const w=mix||{[h.cur]:1};let s=0;for(const c in w)s+=w[c];for(const c in w){const q=numbers(h,c);for(const k in q){if(k==='ho'){P.ho=P.ho||[0,0,0];q.ho.forEach((x,i)=>P.ho[i]+=x*w[c]/s)}else P[k]=(P[k]||0)+q[k]*w[c]/s}}}
 const ft=fit(h,r),z=ft.z,sp=ft.sp,fo=r.F?r.F.on:0;if(fo){const k=fo*sat((P.ln-16)/20)*(r.F.act?1:.45);P.ln=lerp(P.ln,h.M.H.crouch||19,k);P.fw=lerp(P.fw,-.012,k);P.up=lerp(P.up,.018,k)}P.up*=ft.zl;P.fw*=z;P.ri*=ft.zl;P.ho=P.ho.map(x=>x*z);P.ho[1]+=ft.dy;P.ho[2]+=ft.dz;P.fw+=(r.fw||0)/h.g.scale.x;P.bh=P.bh||0;{const sl=h.S&&!(h.leap&&h.leap.on)?clampv(h.S.pit||0,-.6,.6):0;P.ln+=sl*(sl>0?54:32);P.fw+=sl*.05*z;P.up+=Math.max(0,sl)*.05} /* up a bank he leans forward, down it he sits back */ const tu=h.S?(h.S.bend||0)/.66:0,le=h.S?h.S.lean||0:0,cy=(p,n=1)=>Math.cos(TAU*n*(t-p)),br=Math.sin(T_*1.7);
 /* hips: over the saddle, taking up part of the horse's own rise and fall */
 const seat=at(h.n.Seat),s0=v3(0,0,0);for(const k of['Root','Body','Seat'])s0.add(h.rest[k]);const qb=turnOf(h.n.Body),jt=r.sit||.068;
 const post=P.ri>.05*ft.zl,rise=P.ri*(h.cur==='trot'||post?.5-.5*cy(.06):.5-.5*cy(.62)),hip=v3(lerp(0,seat.x,.8),Math.max(seat.y,lerp(s0.y,seat.y,P.ab))+jt+P.up+rise,lerp(s0.z,seat.z,.8)+P.fw+rise*.45);
 if(P.bb>0)hip.lerp(seat.clone().add(rot(qb,v3(0,jt+P.up,P.fw))),P.bb);
 const ln=(P.ln+(post?-6*(rise/P.ri-.5):0)+1.2*P.sw*cy(.30,2)+.5*br)*D2R,qs=new Q4().slerp(qb,.55),roll=new T.Euler().setFromQuaternion(qb,'YXZ').z;
 const qh=qs.clone().multiply(new Q4().setFromAxisAngle(X,ln*.42)),qc=new Q4().setFromAxisAngle(X,ln).multiply(new Q4().setFromAxisAngle(Z,-roll*.35)).multiply(new Q4().setFromAxisAngle(Y,P.sw*2.2*D2R*cy(.30))),qp=qh.clone().slerp(qc,.55);
 /* in a turn he looks to where he is going and keeps his head nearly upright; his shoulders go round with the horse */
 if(tu){const q=new Q4().setFromAxisAngle(Y,tu*7*D2R);qc.premultiply(q);qp.copy(qh).slerp(qc,.55)}
 const look=new Q4().setFromEuler(new T.Euler((P.ln*.10-1)*D2R,(r.look||0)+Math.sin(T_*.45)*.10*(1-sat(P.ln/20))*(1-Math.abs(tu))+tu*.44,le*.48,'YXZ'));
 const bp=at(h.n.Body),b0=v3(0,0,0).add(h.rest.Root).add(h.rest.Body),K={hip,qh,qp,qc,look,foot:{},hand:{},rein:1,P};
 for(const[sd,g1]of[['R',-1],['L',1]]){
  /* the stirrup hangs from the saddle, out past his side; the foot stands in it */
  const bk=(P.st+(post?3*(rise/P.ri-.5):1.2*cy(.4)*P.sw))*D2R,ou=ft.ou+1.2*cy(sd==='L'?.31:.81)*P.sw*D2R,dn=v3(g1*Math.sin(ou),-Math.cos(ou)*Math.cos(bk),-Math.cos(ou)*Math.sin(bk)).normalize();
  K.foot[sd]={dn,yaw:g1*(14+26*sp)*D2R,pit:-(8+P.st*.5)*D2R,iron:1,hint:v3(g1*(.36+2.6*sp),.10+1.5*sp,1)};
  /* the hands hold the reins above the front of the saddle and give a little with his mouth; over a fence they go with his neck */
  const mo=.010*z*P.sw*cy(.12,2),ho=v3(g1*P.ho[0],lerp(s0.y,seat.y,.5)+P.ho[1]+rise*.25+mo*.4,s0.z+P.ho[2]+mo+.018*z*(P.ln>20?cy(.35)*(1-P.bh):0));
  if(P.bh>0)ho.lerp(v3(g1*P.ho[0],s0.y+P.ho[1],s0.z+P.ho[2]).sub(b0).applyQuaternion(qb).add(bp),P.bh);
  if(tu){const inn=g1*tu>0?Math.abs(tu):0;ho.x+=z*(tu*.022+g1*inn*.034);ho.z-=z*inn*.030;ho.z+=z*(g1*tu<0?Math.abs(tu):0)*.030}
  K.hand[sd]={p:ho,hint:v3(g1*.42,-1,-.55),turn:[-.10,-g1*.12,0]}}
 return K}
/* ---------------------------------------------------------------- fighting from the saddle
   The game puts the weapon in the hand on the horse's near (left, +x) side, the shield or the bow on the other arm: so the reins go into the far hand, or onto his neck while he shoots.
   A blow is told from the weapon shoulder in lengths of his own arm, and turns with his chest: x out to the near side, y up, z forward. Each row: seconds, where the hand is (3), how the fist holds the weapon,
   where the elbow points (3), and in degrees: chest round to the near side, leaning out to the near side, leaning forward. The fist is told in one of two ways: how far the forearm is turned over (palm up +, palm down -, never
   past what a wrist can do) and how far the weapon stands off from the line of the forearm (90 square to it, 0 in line with it); or simply the way the weapon has to point (3) */
const line16=(p,b,tw,off,g,e,y)=>[...p,...(b||[0,1,0]),tw,off,g,...e,...y],rows=(hit,top,L)=>({hit,top,end:L[L.length-1][0],t:L.map(r=>r[0]),v:L[0].slice(1).map((_,i)=>L.map(r=>r[i+1]))}),told=(M,t)=>M.v.map(a=>line(M.t,a,t));
const W_=(t,p,[tw,off],e,y)=>[t,...line16(p,null,tw,off,1,e,y)],P_=(t,p,b,e,y,tw=0,off=90)=>[t,...line16(p,b,tw,off,0,e,y)]; // told by the wrist, told by its point
const CARRY={blade:line16([.24,-.62,.38],null,24,106,1,[.55,-1,-.5],[0,0,0]),spear:line16([.40,-.60,.34],[-.13,1,.03],0,90,0,[.60,-1,-.5],[0,0,0])};
const HITS={
 near:rows(.50,.32,[[0,...CARRY.blade],W_(.15,[.38,-.10,.26],[55,88],[.7,-.7,.1],[14,-2,-2]),W_(.32,[.36,.50,-.30],[70,72],[.8,.5,.5],[30,-6,-5]),W_(.42,[.78,.42,.22],[66,62],[.5,-.8,.1],[12,8,3]),W_(.50,[.95,-.10,.24],[62,30],[.3,-1,-.2],[-12,23,11]),
  W_(.58,[.90,-.44,.02],[66,20],[.4,-.6,-.7],[-20,26,13]),W_(.70,[.80,-.56,-.24],[72,20],[.6,-.3,-1],[-18,19,10]),W_(.88,[.72,-.58,.06],[66,38],[.7,-.6,-.8],[-4,6,4]),W_(1.04,[.44,-.62,.30],[44,80],[.6,-1,-.5],[0,1,1]),[1.24,...CARRY.blade]]),
 far:rows(.52,.33,[[0,...CARRY.blade],W_(.16,[.34,-.05,.26],[55,86],[.7,-.7,.1],[12,2,-2]),W_(.33,[.26,.56,-.24],[70,74],[.8,.5,.5],[28,6,-4]),W_(.43,[.02,.72,.50],[40,72],[.8,-.6,.1],[-4,-6,6]),W_(.52,[-.36,.04,.88],[0,34],[.5,-1,.1],[-32,-20,18]),
  W_(.61,[-.42,-.40,.80],[-14,20],[.5,-1,-.1],[-37,-24,22]),W_(.76,[-.32,-.34,.76],[-6,32],[.6,-1,-.2],[-27,-13,12]),W_(.95,[.02,-.34,.62],[14,74],[.6,-1,-.4],[-10,-4,4]),[1.22,...CARRY.blade]]),
 thrust:rows(.62,.40,[[0,...CARRY.spear],P_(.20,[.44,-.64,.18],[0,.55,.84],[.7,-.6,-.8],[6,1,3]),P_(.40,[.42,-.66,.04],[.03,-.13,1],[.5,-.2,-1],[14,3,7]),P_(.52,[.42,-.60,.24],[.05,-.15,1],[.5,-.3,-1],[0,5,11]),P_(.62,[.46,-.46,.66],[.06,-.17,.98],[.6,-.6,-.7],[-24,8,16]),
  P_(.70,[.46,-.50,.44],[.10,-.06,1],[.6,-.5,-.8],[-10,6,11]),P_(.88,[.50,-.54,.14],[.18,.40,.88],[.6,-.6,-.7],[4,4,6]),P_(1.10,[.46,-.60,.24],[0,.90,.42],[.5,-.9,-.5],[2,1,2]),[1.40,...CARRY.spear]])};
/* a foe close beside him: the spear goes down at him from the shoulder */
HITS.stab=rows(.52,.34,[[0,...CARRY.spear],P_(.15,[.46,-.34,.24],[.10,.72,.62],[.7,-.5,-.8],[6,0,1]),P_(.34,[.52,.10,-.16],[.36,-.36,.84],[.8,0,-1],[16,-4,-1]),P_(.44,[.64,.02,.10],[.46,-.62,.58],[.7,-.3,-.9],[4,7,6]),P_(.52,[.80,-.24,.36],[.63,-.64,.31],[.6,-.6,-.7],[-12,19,13]),
  P_(.60,[.80,-.28,.32],[.62,-.66,.29],[.6,-.6,-.7],[-13,20,13]),P_(.76,[.60,-.16,.04],[.42,-.50,.72],[.7,-.4,-.9],[0,9,6]),P_(.96,[.50,-.40,.18],[.14,.40,.86],[.6,-.7,-.7],[5,2,3]),P_(1.16,[.44,-.58,.26],[-.02,.92,.36],[.5,-.9,-.5],[2,1,1]),[1.40,...CARRY.spear]]);HITS.stab.flat=true;
/* raised high for all to see, held until its time is up (strike(h,r,'hail',{in: seconds})) */
HITS.hail=rows(.95,.42,[[0,...CARRY.blade],W_(.20,[.42,-.02,.34],[44,84],[.7,-.7,0],[4,0,0]),W_(.42,[.40,.88,.20],[62,38],[.8,-.4,.3],[8,-3,-2]),W_(.60,[.40,.86,.24],[62,40],[.8,-.4,.3],[7,-3,-2]),W_(.95,[.40,.10,.40],[44,80],[.7,-.7,0],[2,0,0]),[1.35,...CARRY.blade]]);HITS.hail.calm=true;
HITS.thrust.flat=true; // told straight ahead, whatever his chest does: the shaft goes by the horse's neck
/* out of the scabbard at his far hip; told backwards it goes in again */
{const S_=[-.20,-.72,-.66];HITS.draw=rows(9,9,[[0,...line16([.02,-.62,.56],S_,20,90,1,[.5,-1,-.4],[0,0,0])],[.30,...line16([-.80,-.36,.34],S_,-50,60,0,[.6,.1,.8],[-26,-7,11])],[.38,...line16([-.80,-.35,.35],S_,-50,60,0,[.6,.1,.8],[-26,-7,11])],[.50,...line16([-.56,.30,.74],[-.50,-.56,-.66],-40,100,0,[.8,0,.5],[-20,-5,7])],[.60,...line16([-.20,.66,.70],[-.72,-.18,-.67],-30,112,0,[.9,-.2,.3],[-10,-3,4])],
 W_(.71,[-.02,.70,.66],[-10,84],[.9,-.4,.2],[-4,-1,2]),W_(.82,[.12,.60,.62],[36,58],[1,-.4,.1],[4,1,-1]),W_(.97,[.34,.56,.34],[72,56],[1,-.5,0],[10,1,-3]),W_(1.14,[.34,.56,.30],[74,60],[1,-.5,0],[10,1,-3]),[1.55,...CARRY.blade]])}
/* give him a weapon. kind: sword, shortsword, axe, mace, spear, bow. A: the shapes out of arms.json (arms()), mat: what they are drawn with. o.shield: on his rein arm. Anything he already holds is put away */
const EDGE={sword:Math.PI/2,shortsword:Math.PI/2,axe:Math.PI};
function arm(r,kind,A,mat,o={}){if(r.F){for(const m of r.F.has)m.parent&&m.parent.remove(m);r.F=null}if(!kind)return null;rest(r);if(!A)return r.F={kind,has:[],size:o.size||1,on:o.on===undefined?1:o.on,out:true,act:null,T:null,V:null,said:[],long:CARRY[kind==='spear'?'spear':'blade'],tip:o.tip||.75,own:true}; /* what he holds is part of his own body, as with the game's orcs */
 const af=r.arm/(r.s0||r.g.scale.x)/.498,size=o.size||.55+.45*af,F=r.F={kind,has:[],size,on:o.on===undefined?0:o.on,out:true,act:null,T:null,V:null,said:[],long:CARRY[kind==='spear'?'spear':'blade']},put=(b,g,at)=>{const m=new T.Mesh(g,mat);m.castShadow=true;m.frustumCulled=false;if(at)m.position.fromArray(at);r.B[b].add(m);F.has.push(m);return m};
 if(kind==='bow'){const a=A.bow.userData.at;F.bow=put('handL',A.bow,a);F.bow.scale.setScalar(o.bow||.90*Math.min(1,.35+.65*af));F.str=[0,1].map(()=>{const m=new T.Mesh(new T.CylinderGeometry(.0035,.0035,1,4),new T.MeshBasicMaterial({color:'#d8ccb0'}));m.frustumCulled=false;F.bow.add(m);return m});F.arrow=new T.Mesh(A.arrow,mat);F.arrow.frustumCulled=false;F.arrow.visible=false;F.arrow.castShadow=true;r.g.add(F.arrow);F.has.push(F.arrow);const qv=A[o.quiver||'quiver'];if(qv)put('chest',qv,qv.userData.at)}
 else{const a=A[kind].userData.at,p=new T.Group();p.position.set(a[0],a[1]-.045,a[2]);p.scale.setScalar(size);p.rotation.z=EDGE[kind]||0;const m=new T.Mesh(A[kind],mat);m.position.y=.045;m.castShadow=true;m.frustumCulled=false;p.add(m);r.B.handR.add(p);F.has.push(p);F.wp=p;if(o.scabbard!==false&&(kind==='sword'||kind==='shortsword')){const H=o.scabbard||(kind==='sword'?'':'H'),c=new T.Group();c.position.set(-.24,.05,.03);c.rotation.set(.62,0,-.16,'ZXY');F.scab=c;for(const n of['scabbard','hilt']){const k=new T.Mesh(A[n+H],mat);k.position.set(.24,-.05,-.03);k.frustumCulled=false;k.castShadow=true;c.add(k);if(n==='hilt')F.hilt=k}r.B.hips.add(c);F.has.push(c);F.bare=F.on>.5;p.visible=F.bare;F.hilt.visible=!F.bare}m.geometry.computeBoundingBox();F.tip=m.geometry.boundingBox.max.z;if(kind==='spear'){F.flag=flag(p,o.pennon||'#2f5230');const k=F.flag.m=new T.Mesh(F.flag.g,o.cloth||new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));k.frustumCulled=false;k.castShadow=true;p.add(k)}}
 if(o.shield){F.sh=put('foreL',A[o.shield]||A.shield);F.sh.scale.setScalar(o.small||Math.min(1,.4+.6*af));F.shz=o.shield==='shieldD'?.045:0}return F}
/* the shapes out of arms.json */
function arms(D,plus){const H=D.h,b=bytes(D),o={};for(const k in H.parts){const q=H.parts[k],n=q.nv,g=new T.BufferGeometry(),P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),a=new Int16Array(b,q.pos,n*3),c=new Int8Array(b,q.nrm,n*3),e=new Uint8Array(b,q.col,n*3);for(let i=0;i<n*3;i++){P[i]=a[i]*q.qs;N[i]=c[i]/127;C[i]=SRL[e[i]]}
  const A=(k,a,s)=>g.setAttribute(k,new T.BufferAttribute(a,s));A('position',P,3);A('normal',N,3);A('color',C,3);A('mt',Float32Array.from(new Uint8Array(b,q.mt,n)),1);if(plus)plus(A,n);g.setIndex(new T.BufferAttribute(new Uint16Array(b,q.ix,q.ni).slice(),1));g.userData.at=q.at;g.computeBoundingSphere();o[k]=g}return o}
/* a small swallow-tailed pennon under the head of a rider's spear: it streams back as he goes */
const BANDS=[[-1,-.26,0],[-.26,.26,1],[.26,1,0]];
function flag(p,col){const n=6,N=(n+1)*6,C=new Float32Array(N*3),I=[],a=new T.Color(col),e=new T.Color('#cfc39c'),b=[];BANDS.forEach(([u,v,l],k)=>{for(const w of[u,v]){const q=b.length;b.push(w);for(let i=0;i<=n;i++){const c=l?e:a;C.set([c.r,c.g,c.b],(q*(n+1)+i)*3)}}for(let i=0;i<n;i++){const q=k*2*(n+1)+i,t=q+n+1;I.push(q,t,q+1,t,t+1,q+1)}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('mt',new T.BufferAttribute(new Float32Array(N).fill(3),1));g.setIndex(I);return{g,n,b,w:v3(0,-1,0)}}
/* begin a blow. side: 'near', 'far' or, with a spear, 'thrust'; o.in: in how many seconds the blade has to meet the foe (he holds it raised until then); o.low: 0 a head as high as his knee, 1 something small on the ground; o.aim: how far out the spear has to point (both as meet() gives them). Returns the seconds until it lands */
function strike(h,r,side,o={}){const F=r.F;if(!F||F.kind==='bow')return 0;if(!F.out||F.act&&F.act.k==='draw'){draw(h,r,true);F.next=[side,o];return 0}if(F.kind==='spear'&&side!=='hail'&&side!=='stab')side='thrust';const M=HITS[side];if(F.act&&F.act.t<(F.act.M.hit+.16)){F.next=[side,o];return 0}const l=Math.max(.26,o.in===undefined?M.hit:o.in);F.act={k:side,M,t:0,left:l,up:Math.max(.1,Math.min(M.top,l-(M.hit-M.top))),low:o.low||0,aim:o.aim||0,out:o.out||0,turn:o.turn||0};F.V0=F.V;F.fa=0;F.next=null;F.said.push({k:'raise'});return l}
/* he keeps his eye on the one he means to strike: call it every frame while a blow is on its way. As long as the blade is up he may wait for him, let it fall sooner, or change to the other side. foes: whom he may strike, the first one if he can. o as for meet(). Returns the foe he will strike now, or null */
function track(h,r,foes,dt,o={}){const F=r.F,a=F&&F.act;if(!a||!a.M||a.M.calm||a.k==='draw'||a.t>=a.M.hit)return null;const go=a.M.hit-a.M.top;a.held=(a.held||0)+dt;const up=a.t<a.M.top-.004?.09*(1-a.t/a.M.top):0;
 if(a.left>go-.05){let b=null;for(const f of foes){b=meet(h,r,[f],{...o,now:true,most:.95});if(b)break}
  if(b&&(b.side==='thrust')===(a.k==='thrust')&&b.side!=='stab'===(a.k!=='stab')){if(b.side!==a.k){a.k=b.side;a.M=HITS[b.side]}const q=1-Math.exp(-dt*18);a.left=b.in<a.left?Math.max(b.in,Math.min(a.left,go+up)):Math.min(b.in,a.left+dt*3);a.turn+=((b.turn||0)-a.turn)*q;a.out+=((b.out||0)-a.out)*q;a.low+=((b.low||0)-a.low)*q;a.aim+=((b.aim||0)-a.aim)*q;return b.foe}
  if(o.wait&&a.held<1.0&&a.left<go+.10)a.left=go+.10+dt; /* the foe is still coming: he holds it a moment longer */}
 return null}
/* take it in his hand, or put it away again: a sword comes out of its scabbard, anything else is simply there. Until then he has both hands on the reins */
function draw(h,r,out=true){const F=r.F;if(!F||F.out===out&&!(F.act&&F.act.k==='draw'))return 0;F.out=out;F.next=null;if(!F.hilt)return .35;const M=HITS.draw;F.V0=F.V;F.fa=0;F.act={k:'draw',M,t:out?0:M.end,way:out?1:-1.15};F.said.push({k:out?'unsheathe':'sheathe'});return M.end}
/* whom can he strike, on which side, and when? foes: [{x,z, y: the ground there, tall, wide (half), vx,vz: where it is going}, ...] in the world. It looks ahead along the path he is riding and gives {foe, side, in, low, aim} for strike(), or null.
   REACH: where the blade is when it lands, metres to the near side and forward, for a man on a horse; from..to: how far out it still bites */
const REACH={stab:{x:1.02,z:.50,from:.45,to:1.30},near:{x:.98,z:.62,from:.45,to:1.32},far:{x:-.90,z:.52,from:.45,to:1.18},thrust:{x:.50,z:2.40,from:0,to:.42}};
/* the measure of his reach: 1 for a man with a sword on a horse */
const span=(h,r)=>h.g.scale.x/1.05*(.30*h.size+.35*r.F.size+.35*r.arm/MAN.arm);
/* o.now: his blade is up already, it need only fall, so look from this very moment on; o.ease: the bend he is in now ends within so many seconds; o.to: the speed he is changing to; o.side: only on this side (1 near, -1 far) */
/* o.lean: he may lean further out of the saddle for it, LEAN metres; then the answer has out: how much of that he needs (0 to 1), for strike() */
const LEAN=.34;
function meet(h,r,foes,o={}){const F=r.F;if(!F||F.kind==='bow')return null;const D=h.D||{v:0,w:0},g=h.g,K=span(h,r),far_=o.lean&&F.kind!=='spear'?LEAN:0,sides=F.kind==='spear'?o.lean?['thrust','stab']:['thrust']:['near','far'];let best=null;
 for(const f of foes)for(const sd of sides){if(o.side&&sd!=='thrust'&&(sd==='far'?-1:1)!==o.side)continue;const R=REACH[sd],lo=o.now?0:HITS[sd].hit*.62,keep_=o.ease?Math.exp(-.05/o.ease):1;let w_=D.w,v_=D.v,x=g.position.x,z=g.position.z,a=g.rotation.y;for(let t=0;t<=(o.most||1.3);t+=.05){if(t>=lo||D.v<.4&&t>=lo){const dx=f.x+(f.vx||0)*t-x,dz=f.z+(f.vz||0)*t-z,c=Math.cos(a),s=Math.sin(a),lx=dx*c-dz*s,lz=dx*s+dz*c,wd=f.wide||.35,zz=R.z*K+(sd==='thrust'?wd*.5:0),out=sd==='thrust'?Math.abs(lx-R.x*K):sd==='far'?-lx:lx;
    if(sd==='stab'&&D.v>4.5)continue; /* at a run the point goes in front of him */
    if(out>(R.from*K-(sd==='thrust'?1:wd*.5))&&out<(R.to+far_)*K+wd*.7){const e=Math.abs(lz-zz),k=e+Math.abs(out-(sd==='thrust'?0:Math.abs(R.x)*K))*.35+t*.8;const fz=(f.vx||0)*s+(f.vz||0)*c,cl_=v_-fz;if(!(o.lean&&Math.abs(cl_)<1.8)&&e<Math.max(.28,Math.abs(cl_)*.03)&&(!best||k<best.k))best={foe:f,side:sd,in:t+(Math.abs(cl_)>1?(lz-zz)/cl_:0),k,out:far_?sat((out-(R.to-.12)*K-wd*.35)/(.42*K)):0,low:sat((1.25*K-(f.tall||1.7)*.80)/.7+((g.position.y-(f.y===undefined?g.position.y:f.y))/.8)),aim:sd==='thrust'?clampv((lx-R.x*K)/(R.z*K),-.03,.24):0}}}
   if(o.lean&&(t>=lo)){const dx=f.x+(f.vx||0)*t-x,dz=f.z+(f.vz||0)*t-z,c=Math.cos(a),s=Math.sin(a),lx=dx*c-dz*s,lz=dx*s+dz*c,wd=f.wide||.35,cl_=v_-(f.vx||0)*s-(f.vz||0)*c;if(Math.abs(cl_)<1.8){let ok,tn=0,ou=0,k=9; /* standing by him, or level with him: his chest turns to where the foe is (turn: radians, + further back) */
     if(sd==='thrust'){ok=lz>1.25*K&&lz<2.55*K+wd*.6&&Math.abs(lx-.5*K)<.50*K+wd*.7;k=Math.abs(lz-2.1*K)*.4+Math.abs(lx-.5*K)*.5+t*.8}
     else{const out=sd==='far'?-lx:lx,rr=Math.hypot(out,lz),th=Math.atan2(out,lz),far=Math.hypot((R.to+LEAN)*K+wd*.7,R.z*K);tn=th-Math.atan2(Math.abs(R.x),R.z);ok=out>.2&&rr>.62*K&&rr<far&&tn>-.55&&tn<.80;ou=sat((rr-(far-.42*K))/(.42*K));k=Math.abs(tn)*.7+Math.abs(rr-1.2*K)*.35+t*.8+(sd==='far'?.12:0)}
     if(ok&&(!best||k<best.k))best={foe:f,side:sd,in:t,k,turn:tn,out:ou,low:sat((1.25*K-(f.tall||1.7)*.80)/.7+((g.position.y-(f.y===undefined?g.position.y:f.y))/.8)),aim:sd==='thrust'?clampv((lx-R.x*K)/Math.max(1,lz),-.10,.24):0}}}
   if(o.to!==undefined)v_+=clampv(o.to-v_,-.375,v_<2.2?.17:.25);a+=w_*.025;x+=Math.sin(a)*v_*.05;z+=Math.cos(a)*v_*.05;a+=w_*.025;w_*=keep_}}return best}
/* what has happened since this was last asked: raise, swish (the blade comes down), meet (it is where the foe should be), take, draw, loose (p: where the arrow starts, d: which way, v: its speed as a vector, all in the world) */
function deeds(r){if(!r.F)return[];const s=r.F.said;r.F.said=[];return s}
const ease=x=>{x=sat(x);return x*x*(3-2*x)};
function fight(h,r,K,t,T_){const F=r.F,dt=F.T===null?0:Math.max(0,Math.min(.1,T_-F.T)),P=K.P,s=r.g.scale.x;F.T=T_;if(F.scab&&F.scab.rotation.x<.619)F.scab.rotation.x+=(.62-F.scab.rotation.x)*Math.min(1,dt*4);const dr=F.act&&F.act.k==='draw';F.on=clampv(F.on+(F.out||dr&&F.act.t>.30?dt/.30:-dt/.40),0,1);const on=ease(F.on),cy=(p,n=1)=>Math.cos(TAU*n*(t-p));
 if(F.kind==='bow')return bowman(h,r,K,t,T_,dt,on);
 let V=F.long;const a=F.act;if(dr){a.t+=dt*a.way;V=told(a.M,clampv(a.t,0,a.M.end));const b=a.t>.38;if(b!==F.bare){F.bare=b;F.wp.visible=b;F.hilt.visible=!b;F.said.push({k:b?'bare':'home'})}if(a.t>a.M.end||a.t<0||F.next&&a.way>0&&a.t>.9){F.act=null;if(F.next&&a.way>0){const[k,o]=F.next;F.V=V;strike(h,r,k,o)}}}
 else if(a){const M=a.M,L0=a.left;if(a.t<M.hit||a.left>0){a.left-=dt;const go=M.hit-M.top;if(a.left>go)a.t=Math.min(M.top,a.t+dt*M.top/a.up);else{if(L0>go&&!M.calm)F.said.push({k:'swish'});a.t=M.hit-a.left}if(a.left<=0&&!M.calm)F.said.push({k:'meet',side:a.k})}else a.t+=dt;V=told(M,Math.min(a.t,M.end));
  if(a.low){const b=ease(1-Math.abs(a.t-M.hit-.03)/.24)*a.low,sg=a.k==='far'?-1:1;if(sg>0){V[1]-=.03*b;V[0]+=.06*b;V[13]+=11*b;V[14]+=3*b}else{V[0]-=.06*b;V[2]+=.06*b;V[7]-=5*b;V[13]-=9*b;V[14]+=5*b}}
  if(a.turn){const b=ease(1-Math.abs(a.t-M.hit-.03)/.34)*a.turn/D2R*(a.k==='far'?-1:1);V[12]+=.80*b;const q=.20*b*D2R,x=V[0],z=V[2];V[0]=x*Math.cos(q)+z*Math.sin(q);V[2]=z*Math.cos(q)-x*Math.sin(q)}
  if(a.out){const b=ease(1-Math.abs(a.t-M.hit-.02)/.30)*a.out;if(a.k==='far'){V[0]-=.10*b;V[13]-=10*b;V[14]+=4*b}else{V[0]+=.07*b;V[1]-=.05*b;V[13]+=13*b;V[14]+=3*b}} /* he leans right out of the saddle */
  if(a.aim){const b=ease(1-Math.max(0,Math.abs(a.t-M.hit)-.06)/.34)*a.aim;V[3]+=b;V[0]+=.45*b} /* the spear points at him, not only straight ahead */
  if(F.next&&a.t>M.hit+.16){const[k,o]=F.next;F.act=null;F.V=V;strike(h,r,k,o)}else if(a.t>=M.end)F.act=null}
 else{V=V.slice();const b=P.sw*(.5+.5*sat(P.ln/15));V[1]+=.018*b*cy(.22);V[5]+=.05*b*cy(.30);V[7]+=3*b*cy(.30)}
 if(F.V0&&F.fa<1){F.fa+=dt/.12;const k=ease(F.fa);V=V.map((x,i)=>lerp(F.V0[i],x,k))}F.V=V;
 const wide=r.fit.sp*.95;if(wide){if(F.V===V)V=V.slice();const far=a&&a.k==='far';V[0]+=wide*(far?1.1*ease(1-Math.abs(a.t-.36)/.15)-.6*ease(1-Math.abs(a.t-a.M.hit-.05)/.18):1);if(far)V[1]+=wide*.7*ease(1-Math.abs(a.t-.38)/.12)}
 turned(K,V[12]*on,V[13]*on,V[14]*on);
 const q=K.hand.L;q.w=on;q.fr=F.kind==='spear'?new Q4():K.qc;q.rel=v3(V[0],V[1],V[2]);q.aim=rot(q.fr,v3(V[3],V[4],V[5]).normalize());q.wr=[V[6]*D2R,V[7]*D2R,V[8]];q.el=v3(V[9],V[10],V[11]).normalize();
 K.far=on;K.hand.R.p.x=lerp(K.hand.R.p.x,-.012,on*.85);
 if(F.gu)guarding(r,K,dt);
 const w=a&&!dr&&!a.M.calm?ease(1-Math.abs(a.t-a.M.hit)/.34):0;if(w){const sg=a.k==='far'?-1:a.k==='thrust'?.1:1;K.look.slerp(new Q4().setFromEuler(new T.Euler(.32+.15*a.low,sg*.62,0,'YXZ')),w*.85*on)}}
/* chest and back turned (degrees: round to the near side, out to the near side, forward), the hips a little of it */
function turned(K,tu,si,fw){const q=(k,m=1)=>new Q4().setFromAxisAngle(Z,-si*k*D2R).multiply(new Q4().setFromAxisAngle(X,fw*k*D2R)),y=k=>new Q4().setFromAxisAngle(Y,tu*k*D2R);K.qh.premultiply(q(.22)).multiply(y(.14));K.qp.premultiply(q(.62)).multiply(y(.55));K.qc.premultiply(q(1)).multiply(y(1));K.hip.x-=.0011*si}
/* how the fist lies on a haft that points along b, when the forearm is turned q: the thumb toward the point, the knuckles leading */
function held(q,k){const[tw,off,g]=k.wr,a=q.clone().multiply(new Q4().setFromAxisAngle(Y,tw)).multiply(new Q4().setFromAxisAngle(X,Math.PI/2-off));return g>.999?a:g<.001?grasp(q,k.aim):grasp(q,k.aim).slerp(a,g)}
function grasp(q,b){const f=v3(0,1,0).applyQuaternion(q),y=f.addScaledVector(b,-f.dot(b));if(y.lengthSq()<1e-5)y.set(0,0,1).applyQuaternion(q);y.normalize();return new Q4().setFromRotationMatrix(new M4().makeBasis(y.clone().cross(b),y,b))}
/* ---- the bow. It is in the far hand, so he shoots ahead over the horse's neck, all round the far side, and behind him; to the near side only a little past the neck.
   The reins lie on the horse's neck while he shoots, and the horse goes on by himself. The arrow flies in the moment when no hoof is on the ground */
const SHOT={take:.34,have:.42,nock:.78,full:1.18,wait:.10,after:.30},QUIV=rows(0,0,[[0,.20,-.45,.50,.4,-.8,-.4],[.18,.34,.16,.10,.9,-.1,.2],[.34,.10,.36,-.40,.9,.6,.5],[.44,.16,.62,-.16,1,.4,.4],[.62,.10,.02,.56,.8,-.5,-.3],[.78,.02,-.10,.70,.8,-.5,-.3]]);
const REACHY=[-168,30]; // how far round he can shoot, degrees from straight ahead, + to the near side
/* loose an arrow. o.to: a point in the world (a vector that may move: he follows it until the arrow flies), o.vel: how fast it moves ({x,z}, metres a second; he aims ahead of it, and allows for his own speed and for the arrow's drop), or o.yaw and o.pitch in degrees from where the horse looks; o.speed: the arrow's (46). Another call while he shoots: the next one comes after it */
function shoot(h,r,o={}){const F=r.F;if(!F||F.kind!=='bow')return 0;if(F.act&&!(F.act.gone>SHOT.after)){F.next=o;return 0}F.act={k:'shot',t:0,o,gone:-1,from:F.L?F.L.clone():null};F.next=null;return SHOT.full+SHOT.wait}
/* is any hoof on the ground? */
function flying(h){const C=h.cur&&h.M.clips[h.cur];if(!C||!C.legs||!(C.as==='gallop'||C.as==='canter'))return true;const t=h.A[h.cur].time;for(const l in C.legs)if(C.legs[l][2].some(([a,b])=>t>=a-.004&&t<=b+.004))return false;return true}
const wayTo=(yaw,pit)=>v3(Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit));
function bowman(h,r,K,t,T_,dt,on){const F=r.F,B=r.B,s=r.g.scale.x,al=r.arm/r.s0*s,a=F.act,o=a&&a.o,U=SHOT;let w=0,d=0,back=0;
 if(a){a.t+=dt;if(a.gone<0){const v=v3(0,0,1);if(o.to){const e=h.g.position,sp=o.speed||46,fl=Math.hypot(o.to.x-e.x,o.to.z-e.z)/sp,hv=h.D?h.D.v:0;v.set(o.to.x,o.to.y,o.to.z);v.y+=(o.lift||0)+4.905*fl*fl;v.x+=((o.vel?o.vel.x:0)-Math.sin(h.g.rotation.y)*hv)*fl;v.z+=((o.vel?o.vel.z:0)-Math.cos(h.g.rotation.y)*hv)*fl;v.applyMatrix4(inv).sub(K.hip).sub(v3(0,.55*s,0)).normalize();a.yaw=Math.atan2(v.x,v.z);a.pit=Math.asin(clampv(v.y,-.7,.7));if(a.yaw>REACHY[1]*D2R)a.yaw=a.yaw>1.75?a.yaw-TAU:a.yaw}else{a.yaw=(o.yaw||0)*D2R;a.pit=(o.pitch||0)*D2R}
   a.yaw=clampv(a.yaw,REACHY[0]*D2R,REACHY[1]*D2R);if(F.ay===undefined||a.t<=dt*1.5&&F.up<.05){F.ay=a.yaw;F.ap=a.pit;F.ay_=F.ap_=0}spring(F,'ay',a.yaw,dt,11);spring(F,'ap',a.pit,dt,11)}
  if(a.gone<0&&a.t>=U.full+U.wait&&(flying(h)||a.t>U.full+U.wait+.55)){a.gone=0;const p=F.nock.clone().applyMatrix4(h.tilt.matrixWorld),q=wayTo(F.ay,F.ap).transformDirection(h.tilt.matrixWorld);const hv=h.D?h.D.v:0,hx=Math.sin(h.g.rotation.y)*hv,hz=Math.cos(h.g.rotation.y)*hv,sp=o.speed||46;
   /* his hand is never quite where he looks: what he follows he also hits, if the bow points there within a few degrees */
   if(o.to){const w=v3();let t=Math.hypot(p.x-o.to.x,p.y-o.to.y,p.z-o.to.z)/sp;for(let i=0;i<4;i++){w.set(o.to.x+((o.vel?o.vel.x:0)-hx)*t-p.x,o.to.y+(o.lift||0)+4.905*t*t-p.y,o.to.z+((o.vel?o.vel.z:0)-hz)*t-p.z);t=w.length()/sp}w.normalize();if(w.dot(q)>.965)q.copy(w)}
   const vv=q.clone().multiplyScalar(sp);vv.x+=hx;vv.z+=hz;F.said.push({k:'loose',p,d:q,v:vv})}else if(a.gone>=0)a.gone+=dt;
  if(a.t-dt<U.have&&a.t>=U.have)F.said.push({k:'take'});if(a.t-dt<U.nock+.05&&a.t>=U.nock+.05)F.said.push({k:'draw'});
  if(a.gone>U.after){if(F.next){const n=F.next;F.act=null;shoot(h,r,n)}else if(a.gone>U.after+.55)F.act=null}}
 const A=F.act;F.up=F.up||0;const upto=A?(A.gone>U.after?0:A.t>.46||F.up>.55?1:0):0;spring(F,'up',upto,dt,upto?9:7);w=sat(F.up);if(A)d=A.gone<0?ease((A.t-U.nock)/(U.full-U.nock)):0;
 const aim=wayTo(F.ay||0,F.ap||0),deg=(F.ay||0)/D2R,tu=clampv(deg+58,-74,72);turned(K,tu*w*on,-3*w,(5-8*sat((-deg-90)/60))*w);
 if(w>0)K.look.slerp(new Q4().setFromEuler(new T.Euler(-(F.ap||0)*.8,clampv((F.ay||0),(tu-78)*D2R,(tu+70)*D2R),.06,'YXZ')),w*on);
 const L=K.hand.L,R=K.hand.R,busy=A?(A.gone>U.after?1-ease((A.gone-U.after)/.45):ease(A.t/.12+(A.from?1:0))):0;F.busy=busy;K.rein=1-on;K.drop=busy*on;L.p.x=lerp(L.p.x,.012,on*.85);
 /* the bow arm */
 R.w=on;R.fr=new Q4();R.rel=v3(-.42-r.fit.sp*1.1,-.66,.54);R.el=v3(-.5,-1,-.4).normalize();const low=v3(-.12,.50,.86).normalize();
 K.bow=()=>{const SF=at(B.armL),J=at(B.head).add(rot(K.look,v3(...(r.jaw||[.075,.018,.070])).multiplyScalar(s))),gp=.12*s;let D=al*.955+gp+aim.dot(SF.clone().sub(J)),G;for(let i=0;i<5;i++){G=J.clone().addScaledVector(aim,D);const l=G.clone().addScaledVector(aim,-gp).distanceTo(SF);if(l<=al*.965)break;D-=(l-al*.965)*1.15}
  F.J=J;const c=.20+(.30+r.fit.sp)*sat(Math.cos(F.ay||0)),up=Y.clone().addScaledVector(aim,-aim.y).normalize(),sd=up.clone().cross(aim),bu=up.multiplyScalar(Math.cos(c)).addScaledVector(sd,Math.sin(c)*(Math.cos(F.ay||0)>-.3?1:1)).normalize();
  R.rel.lerp(G.clone().addScaledVector(aim,-gp).sub(SF).divideScalar(al),w);{const k=Math.sin(Math.PI*w);R.rel.x-=(.42+r.fit.sp)*k;R.rel.z+=.16*k*Math.cos(F.ay||0)}R.aim=low.clone().lerp(bu,w).normalize();R.el.lerp(v3(-.6,-.7,0),w).normalize()};
 /* the other hand: to the quiver behind his shoulder, to the string, back to his cheek, and away */
 L.find=()=>{r.B.handL.updateWorldMatrix(true,true);const N0=v3(0,.057,0).applyMatrix4(tm.multiplyMatrices(inv,F.bow.matrixWorld)),SN=at(B.armR),J=F.J;let N=N0.clone();if(d>0)N.lerp(J,d);F.nock=N;F.drawn=d>0&&A&&A.gone<0;if(!A){L.w=0;return}
  const g=A.gone,wr=N.clone().addScaledVector(aim,-.10*s),qv=told(QUIV,Math.min(A.t,U.nock)),q1=rot(K.qc,v3(qv[0],qv[1],qv[2]).multiplyScalar(al)).add(SN),k=ease((A.t-.52)/(U.nock-.52)),p=q1.lerp(wr,k);L.el=v3(qv[3],qv[4],qv[5]).normalize();if(k>0)L.el.lerp(rot(K.qc.clone().invert(),aim.clone().multiplyScalar(-1).add(v3(.25,.12,0))),k*(.35+.65*d)).normalize();
  if(g>=0){const e=1-Math.exp(-g/.05);p.copy(J).addScaledVector(aim,-(.10+.17*e)*s).add(v3(.05*e,-.02*e,0));L.el=rot(K.qc.clone().invert(),aim.clone().multiplyScalar(-1).add(v3(.35,.02,0))).normalize()}
  if(A.from&&A.t<.16){const b=ease(A.t/.16);p.lerp(rot(K.qc,A.from.clone().multiplyScalar(al)).add(SN),1-b)}
  F.L=rot(K.qc.clone().invert(),p.clone().sub(SN)).divideScalar(al);L.w=busy*on;L.fr=new Q4();L.rel=p.sub(SN).divideScalar(al);L.el=rot(K.qc,L.el);L.wr=[lerp(lerp(28,34,k),6,ease(d*1.4))*D2R,lerp(lerp(70,88,k),93,d)*D2R,1];L.wa=undefined}}
/* string and arrow, once both hands are where they belong */
function strung(h,r,K){const F=r.F,A=F.act,s=r.g.scale.x,m=tm.copy(inv).multiply(F.bow.matrixWorld).invert().clone(),N=F.drawn?F.nock.clone().applyMatrix4(m):v3(0,.057,0);if(A&&A.gone>=0&&A.gone<.22)N.y+=.012*Math.sin(A.gone*150)*Math.exp(-A.gone*16);
 for(const i of[0,1]){const t=v3(0,.057,i?-.53:.53),d=N.clone().sub(t),l=d.length(),q=F.str[i];q.position.copy(t).addScaledVector(d,.5);q.quaternion.setFromUnitVectors(Y,d.divideScalar(l));q.scale.set(1,l,1)}
 const a=F.arrow;a.visible=!!A&&A.t>=SHOT.have&&A.gone<0;if(a.visible){const hq=turnOf(r.B.handR),f=at(r.B.handR).add(rot(hq,v3(0,-.10*s,.01*s))),k=ease((A.t-SHOT.have-.02)/.26),n=F.drawn?F.nock.clone():f.lerp(F.nock,ease((A.t-SHOT.nock+.10)/.10)),gr=v3(.02,-.045,.02).applyMatrix4(tm.multiplyMatrices(inv,F.bow.matrixWorld)),d=gr.sub(n).normalize(),q0=rot(K.qc,v3(-.45,-.88,-.12).normalize());
  const q=new Q4().slerp(new Q4().setFromUnitVectors(q0,d),k),dd=rot(q,q0);a.position.copy(n).divideScalar(s);a.quaternion.setFromUnitVectors(Y,dd);if(A.t<SHOT.have+.02)a.position.addScaledVector(dd,0)}}
/* what he carries: the shield turns its face outward whatever the arm does, the pennon streams */
function carried(h,r,K){const F=r.F,s=r.g.scale.x,on=ease(F.on);r.g.updateMatrixWorld(true);
 if(F.sh){const qf=turnOf(r.B.foreL),z=v3(-1,.10,.16+(F.gu?1.5*ease(F.gu.k):0)).normalize(),y=v3(0,1,.0).addScaledVector(z,-z.y).normalize(),q=new Q4().setFromRotationMatrix(new M4().makeBasis(y.clone().cross(z),y,z));F.sh.quaternion.copy(qf.clone().invert().multiply(q));const a=F.act,w=a&&a.k==='far'?ease(1-Math.max(0,Math.abs(a.t-a.M.hit-.06)-.16)/.30):0;F.sh.position.copy(v3(0,-.13,0).add(rot(qf.clone().invert(),v3(.045-(F.shz||0),.10-.10*w,-.30*w))))}
 if(F.flag)wave(h,r,F);if(F.bow)strung(h,r,K)}
function wave(h,r,F){const f=F.flag,q=turnOf(F.wp),qi=q.clone().invert(),v=h.D?h.D.v:(h.cur?h.M.clips[h.cur].speed*1.05:0),k=sat(v/6),d=v3(.10*Math.sin(F.T*2.1),-1+k*.86,-k*1.35).normalize(),P=f.g.attributes.position,L=.62,z0=F.tip-.47;f.w.lerp(d,.2).normalize();
 const haft=v3(0,0,1),al=rot(qi,f.w),wv=rot(qi,v3(1,0,0).addScaledVector(f.w,-f.w.x).normalize());al.addScaledVector(haft,-al.z*.55).normalize();
 for(let i=0;i<=f.n;i++){const u=i/f.n,a=(.03+.055*k)*u*Math.sin(F.T*(4+15*k)-u*5.5),hw=.115*(1-.30*u);f.b.forEach((c,j)=>{const l=(i===f.n?u-.26*(1-Math.abs(c)):u)*L;P.setXYZ(j*(f.n+1)+i,al.x*l+wv.x*a,al.y*l+wv.y*a-.045,z0+al.z*l+wv.z*a+c*hw)})}P.needsUpdate=true;f.g.computeVertexNormals()}
/* ---------------------------------------------------------------- being hit, nearly off, and falling (round 6)
   What he does with his head on top of any pace: degrees, told moment by moment. x: nose down, y: to his left (times the side asked for), sh: how much it shakes */
const NODS={
 snap:{t:[0,.12,.21,.265,.40,.64],bite:.255,b:{Neck:{x:[0,-11,13,14,5,0],y:[0,7,21,19,8,0]},Neck2:{x:[0,-7,9,8,2,0],y:[0,6,17,15,6,0]},Neck3:{x:[0,-4,5,4,0,0],y:[0,2,6,5,2,0]},Head:{x:[0,-9,-13,-3,0,0],y:[0,4,15,13,5,0]},Jaw:{x:[0,24,32,-12,-9,0]}}},
 roar:{t:[0,.24,.55,1.15,1.45,1.9],b:{Neck:{x:[0,-11,-10,-8,-3,0]},Neck2:{x:[0,-7,-6,-5,-2,0]},Head:{x:[0,-13,-12,-10,-4,0],sh:[0,2.6,3.2,2.4,0,0]},Jaw:{x:[0,29,34,30,10,0]}}},
 howl:{t:[0,.55,1.0,2.7,3.3],b:{Neck:{x:[0,-26,-34,-33,0]},Neck2:{x:[0,-15,-20,-19,0]},Neck3:{x:[0,-9,-12,-12,0]},Head:{x:[0,-12,-20,-18,0]},Jaw:{x:[0,4,13,10,0]}}},
 sniff:{t:[0,.55,1.05,1.45,1.9,2.3,2.8,3.4],b:{Neck:{x:[0,13,20,18,21,19,12,0]},Neck2:{x:[0,8,13,12,14,12,7,0]},Neck3:{x:[0,3,6,5,7,6,3,0]},Head:{x:[0,-9,-15,-11,-16,-12,-6,0],y:[0,0,3,-2,2,0,0,0]}}},
 toss:{t:[0,.12,.30,.55,.90],b:{Neck:{x:[0,-9,-17,-7,0],y:[0,-5,-8,-3,0]},Neck2:{x:[0,-5,-8,-3,0],y:[0,-4,-6,-2,0]},Head:{x:[0,-5,5,9,0],y:[0,-4,-8,-3,0]},Jaw:{x:[0,3,7,2,0]}}},
 yelp:{t:[0,.09,.26,.50,.80],b:{Neck:{x:[0,-7,6,8,0],y:[0,-16,-26,-11,0]},Neck2:{x:[0,-4,3,3,0],y:[0,-9,-14,-6,0]},Head:{x:[0,-12,-4,4,0],y:[0,-7,-12,-5,0]},Jaw:{x:[0,22,16,2,0]}}}};
for(const k in NODS)NODS[k].end=NODS[k].t[NODS[k].t.length-1];
/* k: snap (he bites; o.side 1 to his left, -1 to his right, 0 straight ahead), roar, howl, toss (a horse throws up his head), yelp. Returns how long it lasts. steer() plays it; h.said tells 'bite' in the moment when the teeth meet */
function nod(h,k,o={}){const M=NODS[k];if(!M)return 0;h.J={k,M,t:0,p:o.power===undefined?1:o.power,sd:o.side===undefined?0:o.side};return M.end}
function nodding(h,dt,keep){const J=h.J,M=J.M,t0=J.t;J.t+=dt;if(M.bite&&t0<M.bite&&J.t>=M.bite)(h.said=h.said||[]).push({k:'bite',side:J.sd});if(J.t>=M.end){h.J=null;return}const q=new Q4();for(const n in M.b){const B=M.b[n],b=h.n[n];if(!b)continue;keep(n);let y=B.y?line(M.t,B.y,J.t)*J.sd:0;if(B.sh)y+=line(M.t,B.sh,J.t)*Math.sin(J.t*58);if(y)b.quaternion.premultiply(q.setFromAxisAngle(Y,y*J.p*D2R));if(B.x)b.quaternion.premultiply(q.setFromAxisAngle(X,line(M.t,B.x,J.t)*J.p*D2R))}}
/* nearly off: he slides to one side, hangs by the mane, and pulls himself up again. out, fwd, tw: degrees to that side, forward, round; x, y: his seat in metres; grab: the hand in the mane; leg: the other leg out of its stirrup; arm: the weapon arm thrown out; bk: thrown back first when the blow comes from in front */
const REEL={t:[0,.09,.22,.40,.62,.88,1.16,1.46,1.80],out:[0,9,28,47,51,41,22,7,0],fwd:[0,-6,0,13,21,20,12,4,0],bk:[0,20,26,10,0,0,0,0,0],tw:[0,7,17,14,0,-9,-7,-2,0],x:[0,.02,.09,.165,.185,.14,.07,.02,0],y:[0,.03,.01,-.05,-.08,-.055,-.02,0,0],grab:[0,.1,.75,1,1,1,.85,.3,0],leg:[0,.05,.4,.9,1,.85,.45,.12,0],arm:[0,.35,.85,1,.9,.6,.28,.08,0]};
const balance=r=>r.Hu||(r.Hu={s:0,f:0,w:0,s_:0,f_:0,w_:0,bal:1,cost:.42,back:.10,T:null,reel:null});
/* a blow lands on him. o.dir {x,z}: which way it pushes him, in the world; o.power: .2 a scratch, .5 a sound blow, .8 he is nearly off, 1 he is off. He has a balance (r.Hu.bal, 1 to 0) that every blow takes from and that comes back in about ten seconds: when there is none left he falls. balance(r).cost and .back say how much a blow takes (.42 of its power) and how much comes back in a second.
   o.off / o.reel: true or false, when the game wants to decide that itself. Returns 'caught' (on his shield), 'hurt', 'reels' or 'off' (then call unseat) */
function hurt(h,r,o={}){const a=h.g.rotation.y,cs=Math.cos(a),sn=Math.sin(a),d=o.dir||{x:0,z:0},n=Math.hypot(d.x,d.z)||1,lx=(d.x*cs-d.z*sn)/n,lz=(d.x*sn+d.z*cs)/n,H=balance(r),p=o.power===undefined?.5:o.power,F=r.F,push=k=>{H.s_+=lx*k*930;H.f_+=lz*k*800;H.w_+=((lz<0?(lx>=0?-1:1)*-lz*420:0)+lx*160)*k};
 if(F&&F.gu&&F.gu.k>.5&&lx>-.5&&o.shield!==false){F.gu.kick=1;push(p*.38);H.bal-=p*.10;return'caught'}
 H.bal-=p*H.cost;if(o.off===undefined?p>=1||H.bal<=0:o.off)return'off';
 if(o.reel===undefined?p>.62||H.bal<.36:o.reel){H.reel={t:0,sg:Math.abs(lx)>.12?Math.sign(lx):1,bk:sat(-lz),p:clampv(.62+.42*p,.7,1.05)};if(F&&!(F.act&&F.act.k==='draw')){F.act=null;F.next=null}push(p*.25);return'reels'}
 push(p);return'hurt'}
/* his shield up (or down again), before the blow comes: it covers him in front and on his far side */
function guard(r,on=true){const F=r.F;if(!F||F.kind==='bow')return;(F.gu=F.gu||{k:0,to:0,kick:0}).to=on?1:0}
function guarding(r,K,dt){const F=r.F,G=F.gu;G.k+=clampv(G.to-G.k,-dt*4.5,dt*6.5);G.kick=Math.max(0,G.kick-dt*3);const g=ease(G.k);if(g<.002)return;const R=K.hand.R,k=G.kick>0?Math.sin(Math.PI*Math.min(1,G.kick))*.9:0;R.w=g;R.fr=K.qc;R.rel=v3(-.30+.14*k,.02-.10*k,.60-.26*k);R.el=v3(-.85,-.62,.10).normalize();R.aim=rot(K.qc,v3(.3,.9,.2).normalize());R.wa=0;K.drop=Math.max(K.drop||0,g);turned(K,-10*g+6*k,-3*g,4*g)}
function shaken(h,r,K,T_){const H=r.Hu,dt=H.T===null?0:clampv(T_-H.T,0,.1),n=Math.max(1,Math.ceil(dt/.006)),e=dt/n;H.T=T_;H.bal=Math.min(1,H.bal+dt*H.back);for(let i=0;i<n;i++)for(const k of['s','f','w']){H[k+'_']+=(-88*H[k]-8.2*H[k+'_'])*e;H[k]+=H[k+'_']*e}
 let si=H.s,fw=H.f,tu=H.w,x=0,y=0,g=0,lg=0,am=0,sg=0;const R=H.reel;if(R){R.t+=dt;if(R.t>=REEL.t[8])H.reel=null;else{const q=n=>line(REEL.t,REEL[n],R.t);sg=R.sg;si+=sg*q('out')*R.p;fw+=q('fwd')*R.p-R.bk*q('bk');tu+=sg*q('tw')*R.p;x=sg*q('x')*R.p;y=q('y')*R.p;g=q('grab');lg=q('leg');am=q('arm')}}
 if(!H.reel&&Math.abs(si)+Math.abs(fw)+Math.abs(tu)+(Math.abs(H.s_)+Math.abs(H.f_))*.02<.05)return;const z=r.fit?r.fit.z:1;turned(K,tu,si,fw);K.qh.premultiply(new Q4().setFromAxisAngle(Z,-si*.22*D2R));K.hip.x+=x*z+.0011*si;K.hip.y+=y*z;
 K.look.premultiply(new Q4().setFromEuler(new T.Euler((fw*.42-clampv(H.f_*.030,-16,16))*D2R,0,-(si*.40-clampv(H.s_*.030,-16,16))*D2R,'YXZ')));
 if(g>0){const c=at(h.n.Neck).add(rot(turnOf(h.n.Neck),v3(-.035,(h.M.H.mane||.19)*h.size,.04))),q=K.hand.R;if(q.w>0)q.w*=1-g;q.p.lerp(c,g);q.hint=q.hint.clone().normalize().lerp(v3(-.7,-.55,-.3),g)}
 if(am>0){const q=K.hand.L;if(q.w>0){q.rel=q.rel.clone().lerp(v3(sg>0?.78:.95,sg>0?.10:.52,.14),am*.85);q.el=q.el.clone().lerp(v3(.5,-.6,-.6),am).normalize();if(q.wr)q.wr=[q.wr[0],q.wr[1],q.wr[2]*(1-am)];q.aim=q.aim.clone().lerp(v3(sg>0?.35:.60,.80,sg>0?.45:-.05),am).normalize()}else q.p.add(v3(.42*am*z,.16*am*z,-.06*am*z))}
 if(lg>0&&r.fit){const sd=sg>0?'R':'L',o=sg>0?-1:1,f=K.foot[sd],pv=at(h.n['Stir.'+sd]).addScaledVector(f.dn,r.fit.len).add(v3(0,r.fit.ank-r.fit.tr,-.10));f.p=pv.add(v3(-o*.05,.24,-.05).multiplyScalar(z*lg)).add(v3(x*.6,0,0));f.iron=1-lg;f.fp=.35*lg;f.rel=0;const u=K.foot[sg>0?'L':'R'];u.dn=u.dn.clone().add(v3(sg*.12*lg,0,0)).normalize()}}
/* ---- off his mount. A body of sixteen points, held at their distances from one another, thrown by the blow and stopped by the ground; the figure is laid on it bone by bone. It works for any figure with the game's bones (hero, orc, goblin) */
const RAGN=['hips','neck','head','armL','foreL','handL','armR','foreR','handR','legL','shinL','footL','legR','shinR','footR'],THICK={hips:.15,neck:.13,head:.12,top:.10,armL:.12,armR:.12,foreL:.06,foreR:.06,handL:.05,handR:.05,legL:.11,legR:.11,shinL:.07,shinR:.07,footL:.05,footR:.05};
const frame3=(x,y)=>{x=x.clone().normalize();const z=x.clone().cross(y).normalize(),y2=z.clone().cross(x);return new Q4().setFromRotationMatrix(new M4().makeBasis(x,y2,z))};
/* o.dir {x,z}: which way he is thrown; o.power: metres a second (3 is much); o.up: how much of it upward (.3); o.vel {x,z}: how fast he was going (his mount's own speed if left out); o.at: where it struck him (a vector in the world; his chest if left out). Afterwards call fallen() every frame. The horse is free */
function unseat(h,r,o={}){const g=r.g,B=r.B,up=h?h.g.parent:g.parent,wq=b=>b.getWorldQuaternion(new Q4()),d=o.dir?v3(o.dir.x,0,o.dir.z).normalize():v3(1,0,0),pw=o.power===undefined?2.6:o.power;g.updateWorldMatrix(true,true);const s=(r.s0||g.scale.x),W={};for(const n in B)if(B[n])W[n]=wq(B[n]);
 const a=h?h.g.rotation.y:g.rotation.y,v=o.vel?v3(o.vel.x,0,o.vel.z):h&&h.D?v3(Math.sin(a)*h.D.v,0,Math.cos(a)*h.D.v):v3(0,0,0),sc=r.R?(r.R.hips.y*s)/.95:s;
 const P={},O={},C=[],add=(p,q,k=1,min=0,l)=>C.push([p,q,l===undefined?P[p].distanceTo(P[q]):l,k,min]);for(const n of RAGN)P[n]=B[n].getWorldPosition(v3());P.top=P.head.clone().add(v3(0,.17*s,.03*s).applyQuaternion(W.head));
 const T_=['hips','neck','armL','armR','legL','legR'];for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)add(T_[i],T_[j]);for(const[p,q]of[['neck','head'],['head','top'],['neck','top'],['armL','foreL'],['foreL','handL'],['armR','foreR'],['foreR','handR'],['legL','shinL'],['shinL','footL'],['legR','shinR'],['shinR','footR']])add(p,q);
 const len=(p,q)=>P[p].distanceTo(P[q]);for(const e of['L','R']){add('head','arm'+e,.30);add('top','arm'+e,.10);add('arm'+e,'hand'+e,1,1,.50*(len('arm'+e,'fore'+e)+len('fore'+e,'hand'+e)));add('leg'+e,'foot'+e,1,1,.52*(len('leg'+e,'shin'+e)+len('shin'+e,'foot'+e)));add('hand'+e,'hips',1,1,.22*sc);add('fore'+e,'hips',1,1,.24*sc);add('shin'+e,'neck',1,1,.45*len('hips','neck')+.25*sc)}add('footL','footR',1,1,.20*sc);add('shinL','shinR',1,1,.16*sc);add('footL','footR',.5,2,.84*sc);add('shinL','shinR',.5,2,.60*sc); /* legs never fly wide apart */
add('top','hips',.6,1,.80*(len('top','neck')+len('neck','hips')));add('neck','footL',.5,1,.95*sc);add('neck','footR',.5,1,.95*sc);
 const side_=Math.abs(d.x*Math.cos(a)-d.z*Math.sin(a)),roll=o.roll===undefined?lerp(.05,.44,side_):o.roll; /* thrown to the side he goes over his shoulder, thrown back he slides off over the croup */
 const hit=o.at?v3(o.at.x,o.at.y,o.at.z):P.neck.clone().lerp(P.hips,.3),st=1/240;let sd=(o.seed||(Math.random()*1e6|0))*2+1;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647-.5};for(const n in P){const w=Math.exp(-((P[n].distanceTo(hit)/(.42*sc))**2)),u=v.clone().multiplyScalar(o.keep===undefined?.80:o.keep).addScaledVector(d,pw*(.50+.75*w));u.y+=pw*(o.up===undefined?.30:o.up)*(.6+.8*w)+(o.lift||0);u.addScaledVector(d,(1.3+.5*pw)*roll*clampv((P[n].y-P.hips.y)/(.55*sc),-.8,1));u.x+=rn()*.5;u.z+=rn()*.5;if(/^(foot|shin)/.test(n))u.lerp(v,.35);O[n]=P[n].clone().addScaledVector(u,-st)}
 const q0=(()=>{const f=v3(0,1,0);for(const n of['spine','chest','neck'])f.add(r.R?r.R[n]:B[n].position);return frame3(v3(1,0,0),f.sub(Y)).invert()})();if(up&&g.parent!==up)up.add(g);g.scale.setScalar(s);g.rotation.set(0,a,0);g.position.set(P.hips.x,0,P.hips.z);g.updateMatrixWorld(true);
 const R=r.off={P,O,C,st,sc,q0,W,t:0,acc:0,k:'air',still:0,said:[],ry:a,inv:g.matrixWorld.clone().invert(),qi:wq(g).invert()};if(r.Hu)r.Hu=null;if(r.F){r.F.act=null;r.F.next=null}if(h&&h.skins){if(h.skins.held)h.skins.held.visible=false;if(h.skins.loose)h.skins.loose.visible=true}if(h)alight(h,null);lay(r,0);return R}
/* the figure laid on the points. w: how much of the way from how he sat to how he lies now */
function lay(r,w){const R=r.off,B=r.B,P=R.P,yT=P.neck.clone().sub(P.hips),qC=frame3(P.armR.clone().sub(P.armL),yT).multiply(R.q0),qH=frame3(P.legR.clone().sub(P.legL).addScaledVector(P.armR.clone().sub(P.armL),.3),yT).multiply(R.q0),G={};
 if(B.root){B.root.position.set(0,0,0);B.root.quaternion.identity()}B.hips.position.copy(P.hips).applyMatrix4(R.inv);const set=(n,par,q)=>{const k=w<1&&R.W[n]?R.W[n].clone().slerp(q,w):q.clone();G[n]=k;B[n].quaternion.copy(par?G[par].clone().invert().multiply(k):R.qi.clone().multiply(k))};
 set('hips',null,qH);const mid=qH.clone().slerp(qC,.5);set('spine','hips',mid);set('chest','spine',qC);
 const limb=(n,par,qp,to,c)=>{const d0=(c?r.R?r.R[c].clone():B[c].position.clone():v3(0,.17,.03)).normalize().applyQuaternion(qp),d1=P[to].clone().sub(P[n]).normalize(),q=new Q4().setFromUnitVectors(d0,d1).multiply(qp);set(n,par,q);return q};
 let q=limb('neck','chest',qC,'head','head');limb('head','neck',q,'top');for(const s of['L','R']){q=limb('arm'+s,'chest',qC,'fore'+s,'fore'+s);limb('fore'+s,'arm'+s,q,'hand'+s,'hand'+s);if(w<1&&B['hand'+s])B['hand'+s].quaternion.slerp(new Q4(),w);q=limb('leg'+s,'hips',qH,'shin'+s,'shin'+s);limb('shin'+s,'leg'+s,q,'foot'+s,'foot'+s);B['foot'+s].quaternion.slerp(new Q4(),.2)}}
/* off the horse the scabbard hangs down along his leg */
const hang_=(r,dt)=>{const c=r.F&&r.F.scab;if(c)c.rotation.x+=(.12-c.rotation.x)*Math.min(1,dt*6)};
/* call every frame after unseat(). ground(x,z); solid: [{x,z,a,len,wide,h}, ...] what he cannot fall through (a horse: half its length, half its width, its height). Returns 'air', 'down' (he slides and rolls), 'lies'. What is heard: r.off.said ('fall' with its force, 'roll') */
function fallen(r,dt,ground,solid=[]){const R=r.off;if(!R)return null;if(R.k==='rise'||R.k==='up')return R.k;hang_(r,dt);R.t+=dt;R.acc+=Math.min(dt,.05);const st=R.st,t=v3(),G=-9.81*st*st,land=(x,z)=>ground?ground(x,z):0;let sum=0,low=0;
 while(R.acc>=st){R.acc-=st;for(const n in R.P){const p=R.P[n],o=R.O[n];t.copy(p).sub(o).multiplyScalar(.9988);o.copy(p);p.add(t);p.y+=G}
  for(let i=0;i<9;i++){for(const[a,b,l,k,min]of R.C){const A=R.P[a],Q=R.P[b];t.copy(Q).sub(A);const d=t.length()||1e-6;if(min===2?d<=l:min&&d>=l)continue;t.multiplyScalar((d-l)/d*.5*k);A.add(t);Q.sub(t)}
   for(const n in R.P){const p=R.P[n],y=land(p.x,p.z)+THICK[n]*R.sc;if(p.y<y){p.y=y;const o=R.O[n];if(i===0){const f=p.y-o.y;if(f<-.0085&&(n==='hips'||n==='neck'||n==='head'||n==='armL'||n==='armR')&&R.t-(R.last||-1)>.16){R.last=R.t;R.said.push({k:R.hit?'roll':'fall',p:sat(-f/st/6)});R.hit=true;if(R.k==='air')R.k='down'}}o.x+=(p.x-o.x)*.035;o.z+=(p.z-o.z)*.035;if(o.y<p.y-.004)o.y+=(p.y-o.y)*.5}}}
  for(const b of solid){const cs=Math.cos(b.a||0),sn=Math.sin(b.a||0);for(const n in R.P){const p=R.P[n],dx=p.x-b.x,dz=p.z-b.z,x=dx*cs-dz*sn,z=dx*sn+dz*cs;if(Math.abs(z)<b.len&&Math.abs(x)<b.wide&&p.y<(b.y||0)+b.h){const k=((x<0?-1:1)*b.wide-x)*.35;p.x+=cs*k;p.z-=sn*k}}}
  const fw=R.P.armR.clone().sub(R.P.armL).cross(R.P.neck.clone().sub(R.P.hips)).normalize();for(const[a,b,c,s]of[['legL','shinL','footL',1],['legR','shinR','footR',1],['armL','foreL','handL',-1],['armR','foreR','handR',-1]]){t.addVectors(R.P[a],R.P[c]).multiplyScalar(.5);const e=R.P[b].clone().sub(t).dot(fw)*s;if(e<.01){const k=(.01-e)*.12*s;R.P[b].addScaledVector(fw,k);R.O[b].addScaledVector(fw,k);R.P[a].addScaledVector(fw,-k*.5);R.O[a].addScaledVector(fw,-k*.5)}}
  if(R.k==='air'&&(R.P.hips.y-land(R.P.hips.x,R.P.hips.z)<.26*R.sc||R.P.neck.y-land(R.P.neck.x,R.P.neck.z)<.24*R.sc)){R.k='down';if(!R.hit){R.hit=true;R.last=R.t;R.said.push({k:'fall',p:.5})}}
  if(R.t>3.2)for(const n in R.P)R.O[n].lerp(R.P[n],.06)}
 for(const n of['hips','neck','footL','footR'])sum=Math.max(sum,R.P[n].distanceTo(R.O[n])/st);R.still=R.k==='down'&&sum<.32?R.still+dt:0;if(R.still>.25)R.k='lies';lay(r,smooth(0,.14,R.t));return R.k}
/* ---- up again: a getting-up move, the game's own (chr/moves.js, clip 'up': on his back, up over one hand). M = moveset(MOVEDATA) */
function moveset(D){const c={};for(const k in D.c){const b=atob(D.c[k].b),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const a=new Int16Array(u.buffer),f=new Float32Array(a.length);for(let i=0;i<a.length;i++)f[i]=a[i]/(i%73<68?32767:4096);c[k]={n:D.c[k].n,f,len:(D.c[k].n-1)/D.fps}}return{c,fps:D.fps,ds:D.ds,hipH:D.hipH,bones:D.bones}}
const OVER=[-1,0,1,2,3,2,5,6,2,8,9,0,11,12,0,14,15];
function moveBody(r,M){if(r.mvC)return r.mvC;rest(r);const C=M.bones.map(()=>new Q4()),pos=n=>{const p=r.R[n].clone();return p};for(const s of['L','R']){for(const[b,ch]of[['arm'+s,'fore'+s],['fore'+s,'hand'+s]])C[M.bones.indexOf(b)].setFromUnitVectors(pos(ch).normalize(),v3(...M.ds[b]).normalize());C[M.bones.indexOf('hand'+s)].copy(C[M.bones.indexOf('fore'+s)])}const y=r.R.hips.y;return r.mvC={C,h0:r.R.hips.clone(),sc:Math.max(.3,y/M.hipH)}}
/* the pose of a move at t seconds: {q: local turns of the 17 bones, hip: where the hips are, tr: the way along the ground} in the figure's own measure */
function movePose(r,M,k,t){const c=M.c[k],f=c.f,B=moveBody(r,M),x=Math.max(0,Math.min(c.n-1.0001,t*M.fps)),i=x|0,al=x-i,a=i*73,b=Math.min(c.n-1,i+1)*73,W=[],q=[];for(let j=0;j<17;j++){const o=a+j*4,e=b+j*4;W.push(new Q4(lerp(f[o],f[e],al),lerp(f[o+1],f[e+1],al),lerp(f[o+2],f[e+2],al),lerp(f[o+3],f[e+3],al)).normalize().multiply(B.C[j]))}for(let j=0;j<17;j++)q.push(OVER[j]<0?W[j]:W[OVER[j]].clone().invert().multiply(W[j]));
 const m=j=>lerp(f[a+j],f[b+j],al);return{q,hip:v3(m(68),m(69),m(70)).multiplyScalar(B.sc).add(B.h0),tr:v3(m(71),0,m(72)).multiplyScalar(B.sc)}}
const wear17=(r,M,p)=>{for(let j=0;j<17;j++){const b=r.B[M.bones[j]];if(b)b.quaternion.copy(p.q[j])}r.B.hips.position.copy(p.hip).add(p.tr)};
/* he gets up from where he lies: call once, then rising() every frame; it returns 'up' when he stands. o.wait: seconds he stays down first */
function rise(r,M,o={}){const R=r.off;if(!R)return;const P=R.P,g=r.g,B=r.B,f=P.hips.clone().sub(P.neck);f.y=0;const a=f.lengthSq()>1e-4?Math.atan2(f.x,f.z):g.rotation.y,s=g.scale.x;g.updateMatrixWorld(true);const W={};for(const n of M.bones)if(B[n])W[n]=B[n].getWorldQuaternion(new Q4());
 const p0=movePose(r,M,'up',0),off=p0.hip.clone().add(p0.tr).multiplyScalar(s),cs=Math.cos(a),sn=Math.sin(a);g.rotation.set(0,a,0);g.position.set(P.hips.x-(off.x*cs+off.z*sn),o.ground?o.ground(P.hips.x,P.hips.z):0,P.hips.z-(off.z*cs-off.x*sn));g.updateMatrixWorld(true);const qi=g.getWorldQuaternion(new Q4()).invert(),L=M.bones.map((n,j)=>{const w=W[n]||new Q4(),p=OVER[j];return p<0?qi.clone().multiply(w):(W[M.bones[p]]||new Q4()).clone().invert().multiply(w)});
 const up=P.armR.clone().sub(P.armL).cross(P.neck.clone().sub(P.hips)).normalize().y;R.k='rise';R.M=M;R.from={q:L,hip:P.hips.clone().applyMatrix4(g.matrixWorld.clone().invert())};R.over=up<.2;R.ut=-(o.wait||0);R.bl=R.over?.85:.45;R.ry=a;rising(r,0,o.ground)} /* he lies just as he lay, from this very frame */
function rising(r,dt,ground){const R=r.off;if(!R||R.k!=='rise')return R?R.k:null;hang_(r,dt);R.ut+=dt;const M=R.M,c=M.c.up,g=r.g,u=R.ut<0?0:R.ut<R.bl?ease(R.ut/R.bl):1,t=Math.max(0,R.ut-R.bl*.55),p=movePose(r,M,'up',Math.min(t,c.len));if(u<1){for(let j=0;j<17;j++)p.q[j]=R.from.q[j].clone().slerp(p.q[j],u);const h=p.hip.clone().add(p.tr);h.lerpVectors(R.from.hip,h,u);h.y+=(R.over?.08:.02)*Math.sin(Math.PI*u)/g.scale.x;p.hip=h;p.tr.set(0,0,0)}wear17(r,M,p);if(ground)g.position.y=ground(g.position.x,g.position.z);
 if(t>=c.len){R.k='up';const a=g.rotation.y,s=g.scale.x,k=p.tr;g.position.x+=(k.x*Math.cos(a)+k.z*Math.sin(a))*s;g.position.z+=(k.z*Math.cos(a)-k.x*Math.sin(a))*s;r.B.hips.position.sub(k);R.end={q:p.q,hip:p.hip.clone()};R.st0=0}return R.k}
/* the sword goes home without ceremony (before he climbs on again) */
function sheathe(r){const F=r.F;if(!F||!F.hilt)return false;F.act=F.next=null;F.out=false;F.on=0;F.bare=false;F.wp.visible=false;F.hilt.visible=true;return true}
/* where his wrist is when he whistles, from the joint of his head, metres */
const CALL=[.040,-.082,.150];
/* a hand to any place in the world: e 'R' or 'L', goal a point, w 0 to 1, on top of any pose */
function touch(r,w,e,goal){const B=r.B,g=r.g,up=B['arm'+e],lo=B['fore'+e],end=B['hand'+e],a0=up.quaternion.clone(),b0=lo.quaternion.clone();g.updateMatrixWorld(true);const cq=B.chest.getWorldQuaternion(new Q4()),m=Math.sign(up.position.x||1),p=up.getWorldPosition(v3()),d=goal.clone().sub(p),L=(lo.position.length()+end.position.length())*g.scale.x*.985;if(d.length()>L)d.setLength(L);reach(up,lo,end,cq,p,p.clone().add(d),v3(m*.35,-1,-.1).applyQuaternion(cq),g.scale.x,-1);up.quaternion.copy(a0.slerp(up.quaternion,w));lo.quaternion.copy(b0.slerp(lo.quaternion,w))}
/* a fist at his lips, to whistle: w 0 to 1, on top of any pose of any figure with the game's bones (r = {g, B}) */
function lips(r,w,hand){const B=r.B,e=hand==='L'?'L':'R',g=r.g,up=B['arm'+e],lo=B['fore'+e],end=B['hand'+e],a0=up.quaternion.clone(),b0=lo.quaternion.clone();g.updateMatrixWorld(true);const wq=b=>b.getWorldQuaternion(new Q4()),wp=b=>b.getWorldPosition(v3()),k=g.scale.x,hq=wq(B.head),m=Math.sign(B['arm'+e].position.x||1),goal=wp(B.head).add(v3(m*CALL[0],CALL[1],CALL[2]).multiplyScalar(k).applyQuaternion(hq)),cq=wq(B.chest);reach(up,lo,end,cq,wp(up),goal,v3(m*.55,-1,.15).applyQuaternion(cq),k,-1);up.quaternion.copy(a0.slerp(up.quaternion,w));lo.quaternion.copy(b0.slerp(lo.quaternion,w))}
/* on his feet: he stands and breathes. o.call: 0 to 1, a hand to his mouth to whistle (o.hand 'R' or 'L'); o.yaw: which way to face */
function onFoot(r,dt,T_,o={}){hang_(r,dt);const R=r.off,M=R&&R.M,B=r.B;rest(r);R.st0=Math.min(1,(R.st0||0)+dt/.55);const u=ease(R.st0),br=Math.sin(T_*1.7),q=(x,y,z)=>new Q4().setFromEuler(new T.Euler(x*D2R,y*D2R,z*D2R,'YXZ')),w=ease(o.call||0);if(o.yaw!==undefined){const d=wrapa(o.yaw-r.g.rotation.y);r.g.rotation.y+=clampv(d,-dt*3.2,dt*3.2)}
 const S={hips:q(0,0,0),spine:q(2+.4*br,0,0),chest:q(2+.8*br,0,0),neck:q(-2,0,0),head:q(-1-.6*br,Math.sin(T_*.5)*9*(1-w),0),armL:q(-4,0,-9),foreL:q(-16,0,0),handL:q(0,0,0),armR:q(-4,0,9),foreR:q(-16,0,0),handR:q(0,0,0),legL:q(-2,0,-3),shinL:q(4,0,0),footL:q(-2,0,3),legR:q(-2,0,3),shinR:q(4,0,0),footR:q(-2,0,-3)};if(w>0)S.head.slerp(q(-7,0,0),w);
 M.bones.forEach((n,j)=>{if(B[n])B[n].quaternion.copy(R.end.q[j]).slerp(S[n]||new Q4(),u)});B.hips.position.lerpVectors(R.end.hip,r.R.hips,u);
 if(w>0)lips(r,w,o.hand)}
/* ---- the horse without his rider: free(h) lets him run on and stand; come(h, spot) brings him to the place where his rider stands, so that he can climb on. Both give what drive() wants */
function free(h,dt){const E=h.E||(h.E={v:Math.max(h.D?h.D.v:0,3),t:0,turn:(Math.random()<.5?-1:1)*(.10+Math.random()*.12)});E.t+=dt;E.v=Math.max(0,E.v-dt*(E.t<1.2?-.6:E.v>5?2.1:1.5));return{v:E.v>.5?E.v:0,turn:E.v>.5?E.turn:0}}
/* spot {x,z}: where he stands. The horse stops with him at his near (left) shoulder, where climb() begins. here: true when he has come */
function come(h,spot,dt,o={}){const g=h.g,k=h.size*1.56*g.scale.x/1.64,E=h.C||(h.C={}),dx=spot.x-g.position.x,dz=spot.z-g.position.z,d=Math.hypot(dx,dz),a=g.rotation.y;h.E=null;if(E.a===undefined||d>4.5*k)E.a=Math.atan2(dx,dz);const sn=Math.sin(E.a),cs=Math.cos(E.a),ax=spot.x-cs*.62*k,az=spot.z+sn*.62*k,ex=ax-g.position.x,ez=az-g.position.z,al=ex*sn+ez*cs-.20*k,la=ex*cs-ez*sn;if(E.done||al<.05&&Math.abs(la)<.6){E.done=true;return{v:0,turn:0,here:!h.D||h.D.v<.06,off:la}}
 const lk=clampv(al*.55,1.0,5),want=Math.atan2(sn*lk+cs*la,cs*lk-sn*la),e=wrapa(want-a);return{v:Math.min((o.most||9.5)*h.quick,Math.sqrt(2*(o.brake||1.7)*Math.max(.02,al))+.12)*(Math.abs(e)>1.2?.4:1),turn:clampv(e*1.9,-1,1),here:false}}
/* ---- a warg brought down (never a horse): his own body of points. fell(h,o) once, then felling(h,dt,ground) every frame; it returns 'air', 'down' or 'lies'. o.dir {x,z}, o.power: the push of the blow (2 to 5); o.trip: how much his forelegs go from under him at a run (1), so that he goes over his head */
const LG=[['L','F',['Arm','Fore','Knee','PastF']],['R','F',['Arm','Fore','Knee','PastF']],['L','B',['Thigh','Shin','HockB','PastB']],['R','B',['Thigh','Shin','HockB','PastB']]];
function fell(h,o={}){plain(h);const g=h.g,k=g.scale.x*h.size*1.56/1.42;g.updateMatrixWorld(true);const P={},O={},C=[],TH={},wp=n=>h.n[n].getWorldPosition(v3()),D=h.D||{v:0},a=g.rotation.y,v=v3(Math.sin(a)*D.v,0,Math.cos(a)*D.v),d=o.dir?v3(o.dir.x,0,o.dir.z).normalize():v3(0,0,0),pw=o.power===undefined?2.4:o.power,tr=(o.trip===undefined?1:o.trip)*sat(D.v/9);
 const pt=(n,p,r)=>{P[n]=p;TH[n]=r*k};pt('hip',wp('Hips').add(v3(0,-.10*k,0)),.27);pt('chest',wp('Chest').add(v3(0,-.16*k,0)),.33);pt('neck',wp('Neck2'),.24);pt('head',wp('Head'),.17);pt('nose',v3(0,-.10,.44).multiplyScalar(k/g.scale.x).applyMatrix4(h.n.Head.matrixWorld),.08);pt('tail',h.n.Tail3?wp('Tail3'):wp('Hips'),.06);pt('back',wp('Seat').add(v3(0,.02*k,0)),.10);for(const[s,e,N]of LG)N.forEach((n,i)=>pt(e+s+i,wp(n+'.'+s),[.17,.10,.065,.06][i]));
 const add=(p,q,w=1,min=0,l)=>C.push([p,q,l===undefined?P[p].distanceTo(P[q]):l,w,min]),len=(p,q)=>P[p].distanceTo(P[q]),TR=['hip','chest','neck','FL0','FR0','back','BL0','BR0'];for(let i=0;i<8;i++)for(let j=i+1;j<8;j++)add(TR[i],TR[j],TR[j][0]==='B'&&TR[i]!=='hip'?.55:1);add('neck','head');add('head','nose');add('neck','nose',1,1,.70*len('neck','nose'));add('chest','head',1,1,.80*len('chest','head'));add('head','FL0',.5,1,.75*len('head','FL0'));add('head','FR0',.5,1,.75*len('head','FR0'));add('hip','tail');
 for(const[s,e]of LG){const q=e+s;for(let i=0;i<3;i++)add(q+i,q+(i+1));add(q+'0',q+'2',1,1,.60*(len(q+'0',q+'1')+len(q+'1',q+'2')));add(q+'1',q+'3',1,1,.55*(len(q+'1',q+'2')+len(q+'2',q+'3')));add(q+'3',e==='F'?'chest':'hip',1,1,.42*k)}for(const e of['F','B'])for(const i of[1,2,3])add(e+'L'+i,e+'R'+i,1,1,.18*k);
 const st=1/240;let sd=(o.seed||(Math.random()*1e6|0))*2+1;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647-.5},y0=P.hip.y;for(const n in P){const u=v.clone(),hi=clampv((P[n].y-y0*.55)/(.5*k),-1,1);u.multiplyScalar(n[0]==='F'&&n!=='FL0'&&n!=='FR0'?1-.75*tr:1);u.addScaledVector(d,pw*(.55+.45*hi));if(n==='hip'||n[0]==='B'||n==='tail')u.y+=2.3*tr+.3*pw;else u.y-=1.0*tr;u.x+=rn()*.7;u.z+=rn()*.7;u.y+=rn()*.4;O[n]=P[n].clone().addScaledVector(u,-st)}
 g.position.set(P.hip.x,0,P.hip.z);h.tilt.position.set(0,0,0);h.tilt.quaternion.identity();g.updateMatrixWorld(true);const R=h.off={P,O,C,TH,st,k,t:0,acc:0,k_:'air',still:0,said:[],inv:g.matrixWorld.clone().invert(),qi:g.getWorldQuaternion(new Q4()).invert(),F:null,sc:g.scale.x},W=R.W={};h.g.traverse(b=>{if(b.isBone)W[b.name]=b.getWorldQuaternion(new Q4())});h.J=null;{const lx=d.x*Math.cos(a)-d.z*Math.sin(a);R.over=(Math.abs(lx)>.15?Math.sign(lx):rn()<0?-1:1);R.lf=v3(Math.cos(a),0,-Math.sin(a))}layBeast(h,0);return R}
const RESTB=new Map();
function layBeast(h,w){const R=h.off,P=R.P,n=h.n,key=h.M.H.name;let F0=RESTB.get(key);if(!F0){const at0=q=>{let p=v3(0,0,0),b=q;for(;;){p.add(h.rest[b]);const o=h.M.H.nodes.find(z=>z.nm===b);if(!o||o.p<=0)break;b=h.M.H.nodes[o.p].nm}return p},A={};for(const q of['Hips','Chest','Neck2','Head','Body','Arm.L','Arm.R','Thigh.L','Thigh.R'])A[q]=at0(q);const fr=(l,r,f,b)=>axesZ(A[l].clone().sub(A[r]),A[f].clone().sub(A[b]));RESTB.set(key,F0={A,f:fr('Arm.L','Arm.R','Neck2','Hips').invert(),b:fr('Thigh.L','Thigh.R','Neck2','Hips').invert(),hp:A.Hips.clone().add(v3(0,-.10*h.size*1.56/1.42,0))})}
 const zz=P.neck.clone().sub(P.hip).add(v3(0,0,0)),qF=axesZ(P.FL0.clone().sub(P.FR0),zz).multiply(F0.f),qB=axesZ(P.BL0.clone().sub(P.BR0),zz).multiply(F0.b),G={},set=(b,par,q)=>{const o=n[b];if(!o)return;const k=w<1&&R.W[o.name]?R.W[o.name].clone().slerp(q,w):q.clone();G[b]=k;o.quaternion.copy(par?G[par].clone().invert().multiply(k):R.qi.clone().multiply(k))};
 n.Horse&&(n.Horse.position.set(0,0,0),n.Horse.quaternion.identity());n.Root.position.copy(h.rest.Root);n.Root.quaternion.identity();const qM=qB.clone().slerp(qF,.55);set('Body',null,qM);n.Body.position.copy(P.hip.clone().sub(rot(qM,F0.hp.clone().sub(F0.A.Body).multiplyScalar(R.sc))).applyMatrix4(R.inv)).sub(h.rest.Root);let q0='Body';if(n.Loin){set('Loin','Body',qB.clone().slerp(qM,.5));q0='Loin'}set('Hips',q0,qB);set('Chest','Body',qF);for(const s of['L','R'])set('Scap.'+s,'Chest',qF);
 const aim=(b,par,qp,ch,from,to)=>{const d0=h.rest[ch].clone().normalize().applyQuaternion(qp),d1=P[to].clone().sub(P[from]).normalize(),q=new Q4().setFromUnitVectors(d0,d1).multiply(qp);set(b,par,q);return q};
 const qn=aim('Neck','Chest',qF,'Neck2','neck','head');set('Neck',"Chest",qF.clone().slerp(qn,.45));set('Neck2','Neck',qF.clone().slerp(qn,.8));set('Neck3','Neck2',qn);{const d0=v3(0,-.2,1).normalize().applyQuaternion(qn),d1=P.nose.clone().sub(P.head).normalize();set('Head','Neck3',new Q4().setFromUnitVectors(d0,d1).multiply(qn))}if(n.Jaw)n.Jaw.quaternion.setFromAxisAngle(X,(6+10*Math.max(0,1-R.t*.6))*D2R);
 for(const[s,e,N]of LG){let q=e==='F'?qF:qB,par=e==='F'?'Scap.'+s:'Hips';for(let i=0;i<3;i++){q=aim(N[i]+'.'+s,par,q,N[i+1]+'.'+s,e+s+i,e+s+(i+1));par=N[i]+'.'+s}n[N[3]+'.'+s].quaternion.slerp(new Q4().setFromAxisAngle(X,.55),.12)}
 if(n.Tail1){const q=aim('Tail1','Hips',qB,'Tail2','hip','tail');set('Tail1','Hips',q);n.Tail2.quaternion.slerp(new Q4(),.1);n.Tail3.quaternion.slerp(new Q4(),.1)}h.tilt.updateMatrixWorld(true)}
function axesZ(x,z){z=z.clone().normalize();const y=z.clone().cross(x).normalize(),x2=y.clone().cross(z);return new Q4().setFromRotationMatrix(new M4().makeBasis(x2,y,z))}
function felling(h,dt,ground){const R=h.off;if(!R||R.k_==='lies')return R?'lies':null;R.t+=dt;R.acc+=Math.min(dt,.05);const st=R.st,t=v3(),G=-9.81*st*st,land=(x,z)=>ground?ground(x,z):0;
 while(R.acc>=st){R.acc-=st;for(const n in R.P){const p=R.P[n],o=R.O[n];t.copy(p).sub(o).multiplyScalar(.9988);o.copy(p);p.add(t);p.y+=G}
  if(R.t<2.2&&R.P.back.y>R.P.chest.y+.06*R.k){const u=axesZ(R.P.FL0.clone().sub(R.P.FR0),R.P.neck.clone().sub(R.P.hip)),x=v3(R.over,0,0).applyQuaternion(u),f=(R.k_==='air'?7:15)*st*st;R.P.back.addScaledVector(x,f*2);for(const n of['FL2','FR2','BL2','BR2','FL3','FR3','BL3','BR3'])R.P[n].addScaledVector(x,-f*.5)} /* he goes over on his side */
  for(let i=0;i<9;i++){for(const[a,b,l,k,min]of R.C){const A=R.P[a],Q=R.P[b];t.copy(Q).sub(A);const d=t.length()||1e-6;if(min===2?d<=l:min&&d>=l)continue;t.multiplyScalar((d-l)/d*.5*k);A.add(t);Q.sub(t)}
   for(const n in R.P){const p=R.P[n],y=land(p.x,p.z)+R.TH[n];if(p.y<y){const o=R.O[n];if(i===0&&(n==='chest'||n==='hip'||n==='neck')&&p.y-o.y<-.006&&R.t-(R.last===undefined?-1:R.last)>.18){R.last=R.t;R.said.push({k:R.hit?'roll':'fall',p:sat((o.y-p.y)/st/6)});R.hit=true}p.y=y;o.x+=(p.x-o.x)*.030;o.z+=(p.z-o.z)*.030;if(o.y<p.y-.004)o.y+=(p.y-o.y)*.5;if(R.k_==='air'&&(n==='chest'||n==='hip'||n==='neck'))R.k_='down'}}}
  if(R.t>2.6)for(const n in R.P)R.O[n].lerp(R.P[n],.05)}
 let sum=0;for(const n of['hip','neck','FL3','BR3'])sum=Math.max(sum,R.P[n].distanceTo(R.O[n])/st);R.still=R.k_==='down'&&sum<.30?R.still+dt:0;if(R.still>.35||R.t>5)R.k_='lies';layBeast(h,smooth(0,.16,R.t));return R.k_}
/* put him there: hips, back and head first, then each foot and hand reaches for its place */
function settle(h,r,K){const g=h.g,B=r.B,s=r.g.scale.x;
 B.root&&B.root.quaternion.identity();B.root&&B.root.position.set(0,0,0);B.hips.position.copy(K.hip).divideScalar(s);B.hips.quaternion.copy(K.qh);B.spine.quaternion.copy(K.qh.clone().invert().multiply(K.qp));B.chest.quaternion.copy(K.qp.clone().invert().multiply(K.qc));
 const qn=K.qc.clone().slerp(K.look,.62);B.neck.quaternion.copy(K.qc.clone().invert().multiply(qn));B.head.quaternion.copy(qn.clone().invert().multiply(K.look));
 r.g.updateMatrixWorld(true);
 const ct=h.n.Body,qBi=turnOf(ct).invert(),chest=h.n.Chest,qCi=turnOf(chest).invert(),grip={};
 if(K.bow)K.bow();
 for(const[sd,g1]of[['R',-1],['L',1]]){const S=sd==='L'?'R':'L',f=K.foot[sd],q=K.hand[sd];if(q.find)q.find(); /* the game calls the arm on the horse's near (left, +x) side "R" */
  const F=r.fit,pv=at(h.n['Stir.'+sd]),i=f.iron,fy=new Q4().setFromEuler(new T.Euler(0,f.yaw,0,'YXZ')),so=v3(-g1*F.bx,F.ank,-(r.ball||.105)*s);let foot,qFo,ir;
  if(i>0){ir=pv.clone().addScaledVector(f.dn,F.len);qFo=fy.clone().multiply(new Q4().setFromAxisAngle(X,f.pit));so.applyQuaternion(qFo).add(v3(g1*F.li*Math.cos(f.yaw),-F.tr,-g1*F.li*Math.sin(f.yaw)));foot=ir.clone().add(so)}
  if(i<1){const q2=fy.clone().multiply(new Q4().setFromAxisAngle(X,f.fp||0));if(foot){foot.lerp(f.p,1-i);qFo.slerp(q2,1-i)}else{foot=f.p;qFo=q2}}
  const hj=at(B['leg'+S]),hi=f.pw>0?f.hint.clone().normalize().multiplyScalar(1-f.pw).addScaledVector(f.pole.clone().sub(hj).normalize(),f.pw):f.hint,k=reach(B['leg'+S],B['shin'+S],B['foot'+S],turnOf(B.hips),hj,foot,hi,s,1),qa=k.q.clone().invert().multiply(qFo);if(f.rel>0)qa.slerp(new Q4().setFromAxisAngle(X,f.bend||0),f.rel);B['foot'+S].quaternion.copy(qa);
  if(i>.8)ir.lerp(k.p.clone().sub(so),sat(i*5-4));hang(h,sd,F,i>0?(f.own===undefined?1:f.own):0,ir,f.yaw,pv,turnOf(ct)); /* the iron goes where his foot is */
  const sh=at(B['arm'+S]);if(q.w>0){q.p.lerp(rot(q.fr,q.rel.clone().multiplyScalar(r.arm/r.s0*s)).add(sh),q.w);q.hint=q.hint.clone().normalize().lerp(rot(q.fr,q.el),q.w)}if(F.small){const d=q.p.clone().sub(sh),l=d.length(),m=r.arm/r.s0*s*.965;if(l>m)q.p.copy(sh).addScaledVector(d,m/l)}const a=reach(B['arm'+S],B['fore'+S],B['hand'+S],turnOf(B.chest),sh,q.p,q.hint,s,-1),qw=a.q.clone().multiply(new Q4().setFromEuler(new T.Euler(...q.turn)));if(q.w>0)qw.slerp(q.wr?held(a.q,q):grasp(a.q,q.aim),q.wa===undefined?q.w:q.wa);{const m=a.q.clone().invert().multiply(qw);if(q.w>0){let y=2*Math.atan2(m.y,m.w);if(r.F&&S==='R'){const l=r.F.twist||0;y+=TAU*Math.round((l-y)/TAU);r.F.twist=Math.abs(y)>4?wrapa(y):y}else y=wrapa(y);y*=.5*q.w;const k=new Q4().setFromAxisAngle(Y,y);B['fore'+S].quaternion.multiply(k);m.premultiply(k.invert());if(r.F&&S==='R'){r.F.half=y;r.F.lw=q.w}}B['hand'+S].quaternion.copy(m)}
  grip[sd]=a.p.clone().add(v3(0,-.078,.012).multiplyScalar(s).applyQuaternion(qw))}
 if(K.rein<1)grip.R.lerp(grip.L.clone().add(v3(-.012,-.004,.006)),1-K.rein); /* both reins in the near hand */
 if(K.far>0)grip.L.lerp(grip.R.clone().add(v3(.012,-.004,.006)),K.far); /* both in the far hand: the other one has the weapon */
 if(K.drop>0){const n=at(h.n.Neck).add(rot(turnOf(h.n.Neck),v3(0,.17*h.size,-.02)));grip.L.lerp(n.clone().add(v3(.035,0,0)),K.drop);grip.R.lerp(n.add(v3(-.035,0,0)),K.drop)} /* both let go: they lie on his neck */
 for(const sd of['R','L']){const rn=h.n['Rein.'+sd];rn.position.copy(grip[sd].sub(at(chest)).applyQuaternion(qCi));rn.quaternion.copy(qCi)}
 g.updateMatrixWorld(true)}
function ready(h,r){rest(r);const g=h.g,t=h.tilt;if(r.g.parent!==t){t.add(r.g);r.g.position.set(0,0,0);r.g.rotation.set(0,0,0);r.s0=r.s0||r.g.scale.x;r.g.scale.setScalar(r.s0/g.scale.x)}g.updateMatrixWorld(true);inv.copy(t.matrixWorld).invert()}
/* cloth the game reckons itself (a tunic's skirt): tell it how much time has passed, or it stays where it was while he climbs. hand(a,b): when one figure takes the place of another of the same make (open hands, closed hands), the cloth goes on from where it was */
function stir(r,T_){const c=r.g.userData.cloth;if(!c)return;const d=T_-(r.clT===undefined?T_:r.clT);r.clT=T_;if(d>0)c.acc=Math.min(1,(c.acc||0)+d)}
function hand(a,b){const A=a&&a.g.userData.cloth,B=b&&b.g.userData.cloth;if(!A||!B||A===B||!A.p)return;for(const k in A){const v=A[k];if(v instanceof Float64Array)B[k]=new Float64Array(v);else if(typeof v==='number')B[k]=v}b.clT=a.clT}
function cloak(r,P,T_){stir(r,T_);if(r.cape)r.cape.rotation.set((P.cp+(3+P.cp*.10)*Math.sin(T_*(5+P.cp*.10)))*D2R,0,3*D2R*Math.sin(T_*3.1)*sat(P.cp/20),'XYZ')}
/* seat him: call each frame after the horse's own clip has moved */
function ride(h,r,t,T_,mix){ready(h,r);const K=seated(h,r,t,T_,mix);if(r.F)fight(h,r,K,t,T_);if(r.Hu)shaken(h,r,K,T_);settle(h,r,K);if(r.F)carried(h,r,K);cloak(r,K.P,T_)}
/* ---------------------------------------------------------------- getting on and off, from his near (left) side
   Told in metres for a horse of 1.64 m and a man of 1.8 m, x out to the horse's left, z toward his head. y is told from where he stands (g), from
   standing in the stirrup (i) or from the saddle (s), so that riders of another height still fit. */
const UP={t:[0,0.13,0.26,0.42,0.56,0.66,0.78,0.94,1.11,1.25,1.39,1.53,1.66,1.8,1.96,2.14,2.33,2.62],
 x:[.600,.616,.655,.700,.720,.728,.720,.655,.520,.415,.336,.244,.134,.044,.006,.000,0,0],
 y:['g-.014','g-.024','g-.022','g-.006','g-.004','g.004','g.075','i-.540','i-.205','i-.050','i-.002','i.010','i.012','i-.004','s.115','s.036','s0','s0'],
 z:[.200,.110,.022,-.018,-.012,.000,.000,-.006,-.020,-.030,-.036,-.030,-.018,-.004,.004,.004,.004,.004],
 yaw:[-90,-93,-99,-104,-104,-102,-98,-93,-87,-79,-64,-46,-31,-17,-7,-2,0,0],lean:[2,3,1,-5,-6,0,8,13,20,27,36,43,41,29,14,6,2,2],roll:[0,1,4,7,7,5,3,2,2,5,13,24,26,14,3,0,0,0],
 cyaw:[-78,-84,-88,-88,-88,-87,-86,-84,-78,-70,-55,-38,-24,-12,-5,-1,0,0],clean:[4,7,9,8,7,12,18,24,34,43,53,58,55,41,23,11,5,3],
 hyaw:[-50,-72,-86,-84,-66,-60,-62,-60,-52,-44,-32,-18,-8,-2,0,0,0,0],hlean:[4,14,26,24,6,0,2,6,12,16,18,16,10,4,1,0,0,0]};
/* near foot, far foot: where the ankle is, how far it is in the stirrup, which way the toes point, how much the foot simply follows the shin */
const UPN={t:[0,.10,.24,.38,.50,.60],x:[.580,.584,.612,.535,.425,.400],y:[0,.02,.36,.80,.93,.93],z:[.330,.325,.272,.195,.118,.110],iron:[0,0,0,.08,1,1],rel:[0,.25,.9,.5,0,0]};
const KN={t:[0,.10,.34,.62,.90,1.12,1.32,1.62],o:[.16,.35,.7,.9,1.1,1.1,.7,.3],u:[.22,.40,1.1,1.4,.6,.4,.3,.15],f:[1,1,.8,.6,.5,.5,.7,1],p:[0,0,.35,1,1,.55,.1,0]},KD={t:[0,.55,.85,1.05,1.22,1.42,1.66],o:[.36,.36,.7,1.1,1.1,.6,.18],u:[.10,.10,.2,.35,.5,.35,.2],f:[1,1,.75,.5,.5,.85,1]}; /* which way the near knee points; while he climbs it stays where it is (p) and he rises past it */
const UPI={t:[0.404,0.48,0.66,0.922,1.25,1.53,1.8,2.14,2.427],yaw:[-90,-90,-90,-88,-80,-54,-24,4,14],out:[24,25,24,27,27,27,25,23,23],back:[0,0,0,2,2,3,3,2,2],pit:[-2,-4,4,14,12,14,8,-4,-7]};
const UPF={t:[0,0.081,0.228,0.56,0.66,0.75,0.851,0.978,1.13,1.27,1.4,1.53,1.66,1.8,1.96,2.14,2.33,2.523],x:[.620,.645,.700,.700,.700,.696,.690,.665,.560,.480,.395,.200,-.060,-.330,-.490,-.500,-.440,-.400],y:[0,.055,0,0,.020,.095,.340,.700,.950,1.180,1.590,1.890,1.960,1.810,1.430,1.130,.985,.955],z:[.080,.010,-.100,-.100,-.100,-.105,-.125,-.160,-.180,-.360,-.660,-.830,-.810,-.640,-.350,-.080,.040,.070],
 rel:[0,.4,0,0,0,.4,1,1,1,1,1,1,1,1,1,1,1,.8],pt:[0,16,0,0,14,36,40,34,30,34,36,36,34,30,24,12,4,0]};
/* hands: near one on his shoulder, then holding the front of the saddle and the reins; far one to the back of the saddle, then to the front as the leg goes over */
const UPL={t:[0,0.179,0.372,0.51,0.833,1.13,1.53,1.81,2.066],x:[.235,.225,.190,.185,.165,.135,.105,.095,.090],y:[1.530,1.560,1.670,1.690,1.735,1.785,1.815,1.830,1.840],z:[.470,.450,.375,.360,.360,.360,.360,.360,.360]};
const UPR={t:[0,0.163,0.34,0.47,0.56,0.833,1.13,1.27,1.41,1.56,1.81,2.066],x:[.680,.680,.560,.340,.290,.255,.215,.185,.120,-.040,-.085,-.090],y:[.930,.950,1.260,1.620,1.690,1.735,1.800,1.860,1.920,1.850,1.835,1.845],z:[-.110,-.250,-.330,-.190,-.150,-.140,-.110,-.020,.150,.300,.340,.350]};
const DN={t:[0,.20,.40,.58,.74,.90,1.05,1.20,1.33,1.47,1.60,1.70,1.82,2.00,2.25,2.50,2.80,3.10,4.0],
 x:[0,.004,.018,.062,.170,.290,.380,.432,.470,.535,.580,.598,.604,.604,.602,.600,.592,.590,.600],
 y:['s0','s.015','s.080','i-.005','i.010','i.008','i-.010','i-.060','i-.215','g.330','g.010','g-.112','g-.146','g-.066','g-.026','g-.018','g-.018','g-.016','g-.014'],
 z:[.004,.022,.030,.012,-.014,-.026,-.022,-.012,-.004,.006,.014,.020,.024,.032,.080,.165,.225,.235,.200],
 yaw:[0,0,-3,-14,-36,-60,-77,-87,-91,-93,-93,-92,-90,-88,-86,-84,-82,-82,-90],lean:[2,8,17,31,40,36,25,16,10,7,9,17,18,10,5,4,6,6,2],roll:[0,0,4,14,22,17,6,2,0,0,0,0,0,0,2,-2,0,0,0],
 cyaw:[0,0,-2,-9,-28,-52,-70,-82,-88,-90,-90,-88,-84,-78,-70,-62,-56,-55,-78],clean:[3,14,30,48,56,48,36,26,18,12,14,26,27,14,7,7,12,12,4],
 hyaw:[0,-4,-8,-14,-26,-42,-58,-72,-80,-80,-76,-70,-64,-54,-42,-32,-26,-26,-50],hlean:[0,8,14,18,18,18,20,24,24,22,18,16,12,6,0,-4,-4,-4,4]};
const DNF={t:[0,.14,.28,.44,.58,.72,.86,1.00,1.14,1.28,1.42,1.51,1.585,1.63,2.40,2.54,2.72,4.0],x:[-.400,-.440,-.500,-.490,-.320,-.050,.220,.400,.470,.500,.560,.592,.614,.620,.620,.624,.620,.620],y:[.955,1.000,1.140,1.440,1.780,1.930,1.850,1.510,1.150,.930,.620,.330,.060,0,0,.050,0,0],z:[.070,.040,-.080,-.360,-.650,-.820,-.810,-.600,-.340,-.200,-.150,-.125,-.108,-.105,-.105,-.010,.080,.080],rel:[.8,1,1,1,1,1,1,1,1,1,1,.7,.1,0,0,.4,0,0],pt:[0,8,20,28,34,36,36,34,34,34,30,22,10,4,0,14,0,0]};
const DNN={t:[1.18,1.32,1.46,1.53,1.59,1.63,2.08,2.24,2.42,4.0],x:[.450,.500,.540,.562,.576,.580,.580,.584,.580,.580],y:[.930,.830,.520,.270,.055,0,0,.055,0,0],z:[.080,.105,.132,.146,.153,.155,.155,.240,.330,.330],iron:[1,.12,0,0,0,0,0,0,0,0],rel:[0,.9,1,.6,.1,0,0,.4,0,0],pt:[10,30,28,20,9,4,0,14,0,0]};
const DNI={t:[0,.30,.60,.90,1.20,1.34],yaw:[14,6,-22,-60,-86,-90],out:[23,24,26,27,27,26],back:[2,2,3,3,2,0],pit:[-7,-2,10,14,12,20]};
const DNL={t:[0,.22,.60,1.05,1.30,1.50,1.66,1.90,2.20,2.55,2.72,2.90,3.06,3.24,3.40,3.60,4.0],x:[.090,.090,.105,.140,.175,.225,.250,.262,.300,.300,.232,.222,.262,.222,.262,.224,.235],y:[1.840,1.830,1.815,1.780,1.735,1.655,1.560,1.540,1.560,1.680,1.690,1.590,1.680,1.590,1.670,1.590,1.530],z:[.360,.360,.360,.360,.360,.360,.370,.400,.500,.640,.660,.610,.660,.610,.650,.590,.470]};
const DNR={t:[0,.22,.60,.80,.95,1.10,1.30,1.46,1.60,1.85,2.20,2.60,4.0],x:[-.090,-.085,-.060,.080,.190,.225,.260,.330,.500,.640,.660,.665,.680],y:[1.845,1.830,1.840,1.920,1.870,1.800,1.735,1.640,1.300,1.060,.960,.935,.930],z:[.350,.340,.300,.160,-.010,-.100,-.140,-.170,-.300,-.300,-.120,-.060,-.110]};
const nums=new Map(),pick=(V,i)=>{let a=nums.get(V);if(!a){a={g:[],i:[],s:[],o:[]};for(const v of V){a.g.push(+(v[0]==='g'));a.i.push(+(v[0]==='i'));a.s.push(+(v[0]==='s'));a.o.push(+v.slice(1))}nums.set(V,a)}return a[i]};
const eul=(x,y,z)=>new Q4().setFromEuler(new T.Euler(x*D2R,y*D2R,z*D2R,'YXZ'));
const iron=(h,r)=>{const y=h.rest.Body.y+h.rest['Stir.L'].y,F=fit(h,r);return .9605*(y-F.len*.891-F.tr)}; // how high the near stirrup hangs with him standing in it
/* getting on (on=true) or off, t seconds into it. The horse plays 'mount' or 'dismount' at the same moment */
function climb(h,r,on,t,T_){ready(h,r);const s=r.g.scale.x,k=h.size/h.g.scale.x,S=on?UP:DN,I=on?UPI:DNI,NF=on?UPN:DNN,FF=on?UPF:DNF,NH=on?UPL:DNL,FH=on?UPR:DNR,R=r.R,f=(o,n)=>line(o.t,o[n],t);
 const K=seated(h,r,0,T_,{idle:1}),len=(R.shinR.length()+R.footR.length())*s,ank=(r.ank||.084)*s,qb=turnOf(h.n.Body),br=Math.sin(T_*1.7);
 const kn=on?KN:KD,lv={g:R.hips.y*s,i:iron(h,r)+ank+len*.988,s:K.hip.y},yv=['g','i','s'].reduce((a,q)=>a+lv[q]*line(S.t,pick(S.y,q),t),0)+line(S.t,pick(S.y,'o'),t)*k;
 /* how much of him already belongs to the saddle: hips, back, near and far foot, near and far hand */
 const e=(a,b)=>{const u=sat((t-a)/(b-a));return u*u*(3-2*u)},w=on?[e(1.86,2.33),e(2.066,2.715),e(1.71,2.378),e(2.288,2.639),e(2.378,2.857),e(2.427,2.905)]:[1-e(0,.42),1-e(0,.36),1-e(0,.50),1-e(.02,.26),1-e(.02,.34),1-e(.04,.36)];
 const G={hip:v3(f(S,'x')*k,yv,f(S,'z')*k),qh:eul(f(S,'lean'),f(S,'yaw'),f(S,'roll')),qc:eul(f(S,'clean')+.5*br,f(S,'cyaw'),f(S,'roll')*.3),look:eul(f(S,'hlean'),f(S,'hyaw'),0)};
 K.hip=G.hip.lerp(K.hip,w[0]);K.qh=G.qh.slerp(K.qh,w[0]);K.qc=G.qc.slerp(K.qc,w[1]);K.look=G.look.slerp(K.look,w[1]);K.qp=K.qh.clone().slerp(K.qc,.55);
 const yq=new Q4().setFromAxisAngle(Y,f(S,'yaw')*D2R),cq=new Q4().setFromAxisAngle(Y,f(S,'cyaw')*D2R);
 {const F0=K.foot.L,wi=f(NF,'iron'),ou=f(I,'out')*D2R,bk=f(I,'back')*D2R,dn=v3(Math.sin(ou),-Math.cos(ou)*Math.cos(bk),-Math.cos(ou)*Math.sin(bk)).normalize(),wa=w[2];
  K.foot.L={pw:on?f(KN,'p'):0,pole:v3(.41*k,1.415*k,.285*k),dn:dn.lerp(F0.dn,wa).normalize(),yaw:lerp(f(I,'yaw')*D2R,F0.yaw,wa),pit:lerp(f(I,'pit')*D2R,F0.pit,wa),iron:wi,own:sat(wi*1.6),hint:v3(f(kn,'o'),f(kn,'u'),f(kn,'f')).normalize().applyQuaternion(yq).lerp(F0.hint,wa),p:v3(f(NF,'x')*k,f(NF,'y')*k+ank,f(NF,'z')*k),rel:f(NF,'rel'),bend:(NF.pt?f(NF,'pt'):18)*D2R};if(wi<1&&K.foot.L.rel<1)K.foot.L.yaw=lerp(-90*D2R,K.foot.L.yaw,wi)}
 {const F0=K.foot.R,wa=w[3],yw=lerp(-94*D2R,F0.yaw,wa);
  K.foot.R={dn:F0.dn,yaw:yw,pit:F0.pit,iron:wa,own:sat(wa*1.4),hint:v3(-.30,.12,1).applyQuaternion(K.qh).lerp(F0.hint,wa),p:v3(f(FF,'x')*k,f(FF,'y')*k+ank,f(FF,'z')*k),rel:f(FF,'rel')*(1-wa),bend:f(FF,'pt')*D2R,fp:f(FF,'pt')*D2R}}
 for(const[sd,g1,H_,wa]of[['L',1,NH,w[4]],['R',-1,FH,w[5]]]){const q=K.hand[sd],hy=f(H_,'y'),p=v3(f(H_,'x')*k,hy*lerp(Math.min(k,R.hips.y*s*1.0607),k,sat((hy-1)/.3)),f(H_,'z')*k); /* a hand at his side hangs as low as he is tall */
 q.p=p.lerp(q.p,wa);q.hint=v3(g1*.55,-1,-.45).applyQuaternion(cq).lerp(q.hint,wa)}
 K.rein=w[5];settle(h,r,K);cloak(r,{cp:lerp(8,K.P.cp,w[1])},T_);
 /* the reins lie on his neck until a hand takes them up */
 const held=on?t>.40:t<1.42;if(h.skins.held)h.skins.held.visible=held;if(h.skins.loose)h.skins.loose.visible=!held}
/* waiting beside him, a hand on his shoulder */
const beside=(h,r,T_)=>climb(h,r,true,0,T_);
/* ---------------------------------------------------------------- moving on, leaping, and what is heard
   a clean change to a clip at a given moment of it (used where two clips are in the very same pose) */
function cut(h,c,t){plain(h);for(const k in h.A)h.A[k].stop();const a=h.A[c],C=h.M.clips[c];a.reset();a.setEffectiveWeight(1);a.setEffectiveTimeScale(1);a.setLoop(C.once?T.LoopOnce:T.LoopRepeat,Infinity);a.clampWhenFinished=!!C.once;a.play();a.time=t;h.cur=c;h.mx.update(0)}
/* a leap out of the canter or the gallop. soon = seconds at least before it begins. Returns how many metres ahead of him (at scale 1) the middle of the obstacle has to be; with ask, it only tells and he does not leap */
function leap(h,soon=0,ask){const R=h.cur&&h.cur.endsWith('R')?'R':'',ga=h.cur&&h.M.clips[h.cur].as==='gallop',b=(ga?'gallop':'canter')+R,c=(ga?'leap':'jump')+R,B=h.M.clips[b],C=h.M.clips[c],d=B.duration;let w=((C.at*d-h.A[b].time)%d+d)%d;while(w<soon)w+=d;if(!ask)h.leap={c,b,wait:w,on:false};return B.speed*(w+C.mid)}
/* time goes by: use this in place of mx.update. It starts a leap at the right moment of the round and goes back into the pace after it. Returns 'up' as he sets off, 'down' when he is back in his pace */
function run(h,dt){dt*=h.rate||1;plain(h);const L=h.leap;if(!L){h.mx.update(dt);return null}const C=h.M.clips[L.c],B=h.M.clips[L.b];
 if(!L.on){if(L.wait>dt){L.wait-=dt;h.mx.update(dt);return null}h.mx.update(L.wait);cut(h,L.c,dt-L.wait);L.on=true;return'up'}
 const left=C.duration-h.A[L.c].time;if(left>dt){h.mx.update(dt);return null}cut(h,L.b,(C.to*B.duration+dt-left)%B.duration);h.leap=null;return'down'}
/* how much of each clip is playing */
function blend(h){const m={};for(const k in h.A){const a=h.A[k];if(a.isRunning()||(h.M.clips[k].once&&h.cur===k)){const w=a.getEffectiveWeight();if(w>.001)m[k]=w}}return m}
/* the hooves that come down between now-dt and now, looked for `ahead` seconds early: [{leg, force, clip, in}] (in = seconds from now) */
const FORCE={walk:.42,trot:.70,canter:.86,gallop:1,race:1.05,swim:0,mount:.3,dismount:.3,idle:.3,graze:.3,jump:.95,leap:1,rear:.9};
function falls(h,dt,ahead=0){const o=[],R=h.rate||1;dt*=R;for(const c in h.A){const a=h.A[c],C=h.M.clips[c];if(!C.feet.length||!(a.isRunning()||h.cur===c)||a.getEffectiveWeight()<.5)continue;const d=C.duration,t=a.time+ahead*R;for(const[e,leg,f]of C.feet)for(const k of C.once?[0]:[-1,0,1]){const x=e+k*d;if(x>t-dt&&x<=t)o.push({leg,force:FORCE[C.as],hard:f,clip:C.as,in:(x-a.time)/R})}}return o}
/* his sounds. buf: the decoded horse-sounds.mp3, D: horse-sounds.json (bank: [[start, length], ...] as in the game's sound.js), out: the node it goes to */
function sounds(ctx,buf,D,out){const last={},S={quiet:false},HF={grass:'hfG',road:'hfD',gravel:'hfR',stone:'hfS',boards:'hfB'},rnd=(a,b)=>a+Math.random()*(b-a);let next=6,leather=0;
 S.play=(k,g,o={})=>{const L=D.takes[k];if(!L||S.quiet||ctx.state!=='running'&&!ctx.startRendering)return;let i=Math.floor(Math.random()*L.length);if(L.length>1&&i===last[k])i=(i+1+Math.floor(Math.random()*(L.length-1)))%L.length;last[k]=i;const s=ctx.createBufferSource(),n=ctx.createGain(),v=o.vr===undefined?.05:o.vr;s.buffer=buf;s.playbackRate.value=(o.rate||1)*rnd(1-v,1+v);n.gain.value=g*rnd(.88,1.06);let e=s;if(o.lp){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;f.Q.value=.4;e.connect(f);e=f}e.connect(n);e=n;if(o.pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=o.pan;e.connect(p);e=p}e.connect(out);s.start(ctx.currentTime+Math.max(0,o.at||0),L[i][0]-.004,L[i][1]+.008)};
 /* one hoof: hind feet a hair before the fore, soft and dull at a walk, hard and bright at a gallop; at a trot the two feet that land together are never quite together, and the fore foot is the one that is heard */
 S.hoof=(gr,q,at=0)=>{const li=S.size||1,f=q.force,hind=q.leg[0]==='B',bright=gr==='stone'||gr==='boards';const gap=q.clip==='trot'?.016:.009;S.play(HF[gr]||'hfD',(.26+.60*f)*q.hard*(hind&&q.clip==='trot'?.45:1)*(.35+.65*li),{at:at+(hind?-gap:gap)+rnd(-.004,.004),rate:(hind?1.03:.98)*(1.03-.05*f)*(1.45-.45*li),lp:bright?7000+9000*f:3000+11000*f*f,pan:q.leg[1]==='L'?.10:-.10});if(q.hard>1.3)S.play('thud',.20*(q.hard-.6),{at:at+.006})};
 /* call each frame after run(): ground, what he wears, whether someone rides */
 S.step=(h,dt,o)=>{if(S.quiet)return;S.size=h.size;const lat=ctx.outputLatency||ctx.baseLatency||.02,ah=Math.min(.25,lat+.03);
  for(const q of falls(h,dt,ah)){const at=q.in-lat;if(o.ground==='water')continue;S.hoof(o.ground,q,at);
   if(q.leg==='FL'){const c=q.clip;const gl=c==='gallop'||c==='race';if((c==='canter'||gl)&&Math.random()<.85)S.play('breath',gl?.30:.19,{at:at+.03,vr:.07,rate:gl?1.10:1});
    if(o.gear){if(c==='walk'?Math.random()<.45:Math.random()<.8)S.play('jing',c==='walk'?.10:.15,{at:at+rnd(.02,.10)});if(o.rider&&(c==='walk'||c==='trot')&&++leather%2)S.play('creak',c==='walk'?.16:.13,{at:at+rnd(0,.08)})}}}
  if(h.cur==='idle'||h.cur==='graze'||h.cur==='walk'){next-=dt;if(next<0){next=rnd(8,17);S.play('snort',h.cur==='graze'?.30:.42);if(o.gear)S.play('jing',.14,{at:.1})}}};
 /* getting on and off: heard at the same moment as it is seen */
 const UPS=[[.10,'boot',.30],[.44,'jing',.26],[.52,'creak',.34],[.72,'boot',.36],[.84,'creak',.42],[1.20,'creak',.30],[2.12,'sit',.62],[2.16,'jing',.34],[2.62,'jing',.18]],DNS=[[.16,'creak',.30],[.50,'creak',.40],[1.10,'creak',.30],[1.30,'jing',.26],[1.53,'boot',.70],[1.57,'boot',.55],[1.62,'thud',.18],[2.42,'boot',.22],[2.70,'boot',.20],[2.90,'pat',.42],[3.24,'pat',.46],[3.60,'pat',.36],[3.05,'nick',.60]];
 S.climb=(on,t,dt)=>{for(const[e,k,g]of on?UPS:DNS)if(e>t-dt&&e<=t)S.play(k,g)};
 /* with fight-sounds.json: what deeds() tells, what was struck (straw, board, arrow), and the water (what splash.js says) */
 const DEED={swish:['swish',.46],bare:['draw',.42],home:['home',.36],loose:['loose',.52],draw:['bend',.20]};
 S.deed=(q,kind)=>{const d=DEED[q.k],hv=kind==='axe'||kind==='mace';if(d)S.play(hv&&q.k==='swish'?'swoosh':d[0],d[1],{rate:kind==='spear'?.86:kind==='shortsword'?1.12:1})};
 S.hit=(k,g=.7)=>S.play(k,g);
 S.wet=q=>{const k={splash:'wade',in:'plunge',out:'pour',stroke:'stroke',drip:'drip'}[q.k];S.play(k,{splash:.62,in:.80,out:.45,stroke:.42,drip:.22}[q.k]*(.45+.55*q.p),{rate:1.35-.35*(S.size||1),pan:q.leg?(q.leg[1]==='L'?.14:-.14):0})};
 S.whinny=()=>S.play('whin',.62,{rate:1.25-.25*(S.size||1)});
 return S}
/* ---------------------------------------------------------------- turning, leaning, slopes, and any speed between the paces
   The clips know only straight on, on the flat, at one speed. steer() works on top of the clip that is playing. Each hoof is put where it has to come down for the
   way he is really going, and stays on that spot of the ground until it lifts again. He bends round the turn from tail to ears, leans into it, and lies along the slope.
   Call it after run() and before ride(): o = {v: metres a second forward, w: turning, radians a second, + to his left, ground: (x,z) => height of the land there (may be left out), wet: how deep his forefeet are in water, in his own heights (may be left out)} */
const LEGN={FL:['Scap','Arm','Fore','Knee','PastF','HoofF'],FR:['Scap','Arm','Fore','Knee','PastF','HoofF'],BL:['Hips','Thigh','Shin','HockB','PastB','HoofB'],BR:['Hips','Thigh','Shin','HockB','PastB','HoofB']},LEGK=['FL','FR','BL','BR'];
const BENDS=[['Hips',-.16],['Chest',.13],['Neck',.20],['Neck2',.17],['Neck3',.13],['Head',.11],['Tail1',-.16],['Tail2',-.12],['Tail3',-.10]],LEANS={idle:0,graze:0,walk:1.5,trot:4,canter:6.5,gallop:8.5,race:8,jump:4,leap:5,mount:0,dismount:0,rear:0,swim:3};
const CHIN=[['Neck',-.30],['Neck2',-.16],['Neck3',-.04],['Head',.14]];
const clampv=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)};
/* a weight on a spring that never swings past */
function spring(S,k,to,dt,f){const v=S[k+'_']||0,x=S[k]||0,e=Math.exp(-f*dt),d=x-to,q=v+f*d;S[k]=to+(d+q*dt)*e;S[k+'_']=(v-f*q*dt)*e;return S[k]}
/* his bones go back to what the clip says: always done before the clip moves on */
function plain(h){const s=h.kept;if(!s)return;for(let i=s.length-1;i>=0;i--)s[i][0].quaternion.copy(s[i][1]);s.length=0}
/* a clean start, as if he had just been made: before he is put in another place at once. Stopping his clips by hand instead can leave him standing with a bent leg */
function fresh(h,c='idle'){plain(h);for(const k in h.A)h.A[k].stop();h.cur=null;h.D=h.S=undefined;h.leap=null;h.up=null;h.J=h.E=h.C=h.off=null;h.rate=1;h.tilt.position.set(0,0,0);h.tilt.quaternion.identity();pace(h,c,0);h.mx.update(0)}
const _m=new M4(),_G=new M4(),_s=v3(1,1,1);
function steer(h,dt,o={}){
 const S=h.S||(h.S={L:{},n:0}),M=h.M,g=h.g,k=g.scale.x,rate=h.rate||1,w=o.w||0,v=o.v===undefined?(h.cur?M.clips[h.cur].speed*k*rate:0):o.v,land=o.ground,kept=h.kept||(h.kept=[]);plain(h);
 const keep=n=>{const b=h.n[n];kept.push([b,b.quaternion.clone()]);return b};
 /* what is playing, and how fast it thinks it goes */
 const m=blend(h);let W=0,vc=0,best=h.cur,bw=0;for(const c in m){W+=m[c];vc+=m[c]*(M.clips[c].speed||0);if(m[c]>bw){bw=m[c];best=c}}if(!W||!M.clips[best].legs)return;vc/=W;const ws=(m.swim||0)/W,dry=1-ws; /* how much he swims */
 const tl=h.tilt;tl.position.set(0,0,0);tl.quaternion.identity();g.updateMatrixWorld(true);_G.copy(g.matrixWorld).invert();
 const look=ob=>{const p=v3(),q=new Q4();_m.multiplyMatrices(_G,ob.matrixWorld).decompose(p,q,_s);return{p,q}};
 const ry=g.rotation.y,cs=Math.cos(ry),sn=Math.sin(ry),gx=g.position.x,gy=g.position.y,gz=g.position.z,out=(x,z)=>[gx+(x*cs+z*sn)*k,gz+(z*cs-x*sn)*k],C=M.clips[best],tb=h.A[best].time,mapd=smooth(.05,.4,vc),still=vc<.05,A={};
 /* 1. where each hoof belongs just now */
 let busy=false;for(const l of LEGK)if(S.L[l]&&S.L[l].st>0)busy=true;
 for(const l of LEGK){const N=LEGN[l],sd='.'+l[1],F=look(h.n[N[4]+sd]),H=look(h.n[N[5]+sd]),to=M.H.toe[l[0]],P_=H.p.clone().add(v3(...to).applyQuaternion(H.q));let x0=0,z0=0;for(const c in m){const q=M.clips[c].legs[l];x0+=m[c]*q[0];z0+=m[c]*q[1]}x0/=W;z0/=W;
  const s=P_.z-z0,T_=vc>.02?s/vc/rate:0,al=w*T_*mapd,dx=P_.x-x0,ca=Math.cos(al),sa=Math.sin(al);let x1,z1;
  if(Math.abs(w)>1e-3){const R=v/k/w;x1=R+(x0-R)*ca+z0*sa;z1=(R-x0)*sa+z0*ca}else{x1=x0;z1=z0+v/k*T_}
  x1=lerp(P_.x,x1+dx*ca,mapd);z1=lerp(P_.z,z1-dx*sa,mapd);
  const E=S.L[l]||(S.L[l]={on:false,x:0,z:0,ex:0,ez:0,ya:0,ey:0,st:0,up:0,over:0}),[wx,wz]=out(x1,z1),says=C.legs[l][2].some(([a,b])=>tb>=a-.001&&tb<=b+.001),ya=ry+al,step=(du,hi)=>{E.st=1e-6;E.du=du;E.hi=hi;E.fx=E.ex;E.fz=E.ez;E.fy=E.ey};
  if(o.fresh||S.n===0||E.on&&Math.hypot(wx+E.ex-E.x,wz+E.ez-E.z)>1.5){E.ex=E.ez=E.ey=E.st=0;E.on=false}
  E.up=0;
  if(E.st>0){ /* a small step of its own, to where the foot belongs */
   E.st+=dt/E.du;const u=Math.min(1,E.st),c=1-smooth(.08,.92,u);E.ex=E.fx*c;E.ez=E.fz*c;E.ey=E.fy*c;E.up=E.hi*Math.sin(Math.PI*u)**1.2;E.on=false;if(E.st>=1)E.st=0}
  else if(says){if(!E.on){E.on=true;E.x=wx+E.ex;E.z=wz+E.ez;E.ya=ya+E.ey}
   E.ex=E.x-wx;E.ez=E.z-wz;E.ey=E.ya-ya;E.ey-=TAU*Math.round(E.ey/TAU);const far=Math.hypot(E.ex,E.ez)/k;
   if(still){if(!busy&&bw/W>.6&&(far>.045||Math.abs(E.ey)>.16)){step(.42,.075);busy=true}} /* standing: one foot at a time */
   else if(far>.32||E.over>.012||far>.03&&E.run>.004&&E.slack<E.run*1.2)step(.24,.055)} /* it can no longer reach, or not a moment longer */
  else{E.on=false;const c=Math.exp(-dt/.075);E.ex*=c;E.ez*=c;E.ey*=c}
  const X=wx+E.ex,Z=wz+E.ez,lx=x1+(E.ex*cs-E.ez*sn)/k,lz=z1+(E.ex*sn+E.ez*cs)/k;A[l]={N,sd,F,H,P:P_,x:lx,z:lz,de:al+E.ey,y:lerp(P_.y,Math.max(0,P_.y),dry)+E.up+(land&&dry?(land(X,Z)-gy)/k*dry:0),up:E.up,X,Z,E,down:E.on}}
 S.n++;
 /* 2. how he leans, bends and lies along the slope */
 const as=C.as,mxl=(()=>{let a=0;for(const c in m)a+=m[c]*(LEANS[M.clips[c].as]||0);return a/W*D2R})(),lt=mxl*Math.tanh(Math.atan2(v*w,9.81)*.42/(mxl||1)),lean=spring(S,'lean',lt,dt,6),
  bt=clampv(w/Math.max(v/k,1.15)*2.0*h.size,-.66,.66),bend=spring(S,'bend',bt,dt,8),lead=spring(S,'lead',clampv(w*.16,-.19,.19),dt,13);
 let pit=0,lift=0;if(land){const at_=l=>{const q=C.legs[l],p=out(q[0],q[1]*1.0);return land(p[0],p[1])},f=(at_('FL')+at_('FR'))/2,b=(at_('BL')+at_('BR'))/2,zf=C.legs.FL[1],zb=C.legs.BL[1];const p1=Math.atan2(f-b,(zf-zb)*k)*dry,h1=((f*(-zb)+b*zf)/(zf-zb)-gy)/k*dry;pit=S.n<2?(S.pit=p1):spring(S,'pit',p1,dt,12);lift=S.n<2?(S.lift=h1):spring(S,'lift',h1,dt,14)}
 const sink=spring(S,'sink',.115*Math.abs(Math.sin(lean))+.030*Math.min(1,Math.abs(bend)/.66)*(still?0:1)+.10*Math.abs(Math.sin(pit)),dt,14);
 tl.rotation.set(-pit*.92,0,-lean,'YXZ');tl.position.y=lift-sink;
 const qy=new Q4();for(const[n,a]of BENDS){keep(n).quaternion.premultiply(qy.setFromAxisAngle(Y,a*bend+(n==='Head'?lead*.45:n==='Neck3'?lead*.30:n==='Neck2'?lead*.25:0)))}
 h.n.Head.quaternion.premultiply(qy.setFromAxisAngle(Z,lean*.40));if(land)h.n.Neck.quaternion.premultiply(qy.setFromAxisAngle(X,pit*.45));
 if(o.wet>.3&&dry){const r=spring(S,'chin',smooth(.36,.84,o.wet),dt,5)*dry;for(const[n,q]of CHIN)h.n[n].quaternion.premultiply(qy.setFromAxisAngle(X,q*r+(n==='Neck'?Math.min(0,pit)*.55*r:0)))}else S.chin=S.chin_=0; /* in deep water he carries his head high */
 if(h.J)nodding(h,dt,keep);
 tl.updateMatrixWorld(true);
 /* 3. the legs reach for those places */
 for(const l of LEGK)limb(h,A[l],keep,l[0]==='F',look,pit,lean,l);
 S.v=v;S.w=w;S.A=A;tl.updateMatrixWorld(true)}
/* one leg, bent the same way as when the paces were made: the fetlock is given, the knee keeps the clip's own bend, shoulder and elbow (or hip, stifle and hock) follow. Pastern and hoof keep the clip's turn */
const rot=(q,a)=>a.clone().applyQuaternion(q),psi=(z,y)=>Math.atan2(-y,z),HK_=.92,laexp=x=>x>30?x:Math.log(1+Math.exp(x)),bones=new Map();
function build(h,l,N,sd){const key=h.M.H.name+l;let B=bones.get(key);if(B)return B;const L=[2,3,4].map(i=>h.rest[N[i]+sd]);B={l:L.map(p=>Math.hypot(p.z,p.y)),a:L.map(p=>psi(p.z,p.y)),yo:L.reduce((a,p)=>a+p.x,0)};bones.set(key,B);return B}
function limb(h,a,keep,fore,look,pit,lean,l){const{N,sd}=a,up=look(h.n[N[0]+sd]||h.n[N[0]]),b=[1,2,3,4,5].map(i=>keep(N[i]+sd)),B=build(h,l,N,sd),[L0,L1,L2]=B.l,[a0,a1,a2]=B.a,p0=up.p.clone().add(rot(up.q,h.rest[N[1]+sd])),kn=fore?Math.max(0,2*Math.atan2(b[2].quaternion.x,b[2].quaternion.w)):0;
 const lie=a.down?1:0,qd=new Q4().setFromAxisAngle(Y,a.de);if(lie&&pit)qd.premultiply(new Q4().setFromAxisAngle(X,-pit));const goal=v3(a.x,a.y,a.z).add(a.F.p.clone().sub(a.P).applyQuaternion(qd));if(a.up)goal.y+=a.up*.25;
 {const d=goal.clone().sub(p0),D=d.length(),mx=h.M.H.reach[fore?'F':'B'];a.E.over=Math.max(0,D-mx);a.E.run=a.E.slack===undefined?0:Math.max(0,a.E.slack-mx+D);a.E.slack=mx-D;if(D>mx)goal.copy(p0).addScaledVector(d,mx/D)}
 /* the plane he swings the leg in: turned a little with the hoof, and leaning out or in to where the fetlock is */
 const qy=new Q4().setFromAxisAngle(Y,a.de*.6),v=goal.sub(p0).applyQuaternion(qy.clone().invert()),rr=Math.hypot(v.x,v.y),ro=Math.atan2(v.y,v.x)+Math.acos(clampv(B.yo/rr,-1,1)),cr=Math.cos(ro),sr=Math.sin(ro),z=v.z,y=-v.x*sr+v.y*cr,d=Math.hypot(z,y);let t0,t1,t2;
 if(fore){const dl=kn+a2-a1,Ls=Math.sqrt(L1*L1+L2*L2+2*L1*L2*Math.cos(dl)),k_=smooth(0,58*D2R,kn),mx=(L0+Ls)*(1-.018*k_),so=.055*(L0+Ls)*k_;let d_=so<1e-6?d:mx-so*laexp((mx-d)/so);d_=clampv(d_,Math.abs(L0-Ls)+1e-3,L0+Ls-1e-4);
  const ar=psi(z,y)+Math.acos(clampv((L0*L0+d_*d_-Ls*Ls)/(2*L0*d_),-1,1)),st=psi(z-L0*Math.cos(ar),y+L0*Math.sin(ar)),fo=st-Math.atan2(L2*Math.sin(dl),L1+L2*Math.cos(dl));t0=ar-a0;t1=fo-a1;t2=fo+dl-a2}
 else{const s0=a1-a0,h0=a2-a1;let lo=-46*D2R,hi=100*D2R,q=0,X_=0,Y_=0;for(let i=0;i<22;i++){q=(lo+hi)/2;const b_=s0+q,c_=b_+h0-q*HK_;X_=L0+L1*Math.cos(b_)+L2*Math.cos(c_);Y_=-(L1*Math.sin(b_)+L2*Math.sin(c_));if(Math.hypot(X_,Y_)>d)lo=q;else hi=q}
  const fe=psi(z,y)-psi(X_,Y_);t0=fe-a0;t1=fe+s0+q-a1;t2=fe+s0+q+h0-q*HK_-a2}
 const qr=qy.multiply(new Q4().setFromAxisAngle(Z,ro)),q3=qr.clone().multiply(new Q4().setFromAxisAngle(X,t2));b[0].quaternion.copy(up.q).invert().multiply(qr).multiply(new Q4().setFromAxisAngle(X,t0));b[1].quaternion.setFromAxisAngle(X,t1-t0);b[2].quaternion.setFromAxisAngle(X,t2-t1);
 const lq=lie?qd:qd.clone().premultiply(new Q4().setFromAxisAngle(Z,-lean*.6)),qp=lq.clone().multiply(a.F.q),qh=lq.clone().multiply(a.H.q);b[3].quaternion.copy(q3.invert().multiply(qp));b[4].quaternion.copy(qp.invert().multiply(qh))}
/* riding: call this once a frame in place of run() and steer(). want = {v: how fast, metres a second, turn: -1 (right) to 1 (left), fence: metres to something to leap over, if there is}. It speeds up and slows down, picks the pace, leads with the
   inner foreleg, turns no harder than the speed allows, and moves h.g over the ground. Returns what run() returns */
/* (all speeds are those of the horse; h.quick makes them the pony's) */
const STEPS=['idle','walk','trot','canter','gallop','race'],UPTO=[.10,2.25,4.45,7.1,13.0],DOWN=[.05,1.85,3.85,6.2,11.8],RATE={walk:[.82,1.5],trot:[.86,1.22],canter:[.90,1.28],gallop:[.80,1.45],race:[.80,1.40]};
/* he rears: from where he stands, or as soon as he has come to a stand. Up, paws the air, and down again on one foot after the other. Returns how many seconds it lasts */
function rear(h){const C=h.M.clips.rear;if(!C||h.leap||h.up||h.D&&h.D.swim)return 0;h.up={on:false,t:0};return C.duration}
/* water: how deep he lies in it when he swims, and at what depth he leaves off and begins (in his own heights at the withers). Told water(x,z) = the height of its surface there (or something very low where there is none), drive() lets him wade, the slower the deeper, and then swim */
const FLOAT=.98,SWIMS=[.82,.90];
function drive(h,dt,want,ground,water){const g=h.g,k=g.scale.x,D=h.D||(h.D={v:0,w:0,i:0,since:9}),M=h.M,fly=h.leap&&h.leap.on;let vt=Math.max(0,want.v||0),tn=clampv(want.turn||0,-1,1);
 const H=1.56*h.size*k,dip=(x,z)=>water?Math.max(0,(water(x,z)-(ground?ground(x,z):0))/H):0,zf=.62*h.size*k,mid=dip(g.position.x,g.position.z),fore=dip(g.position.x+Math.sin(g.rotation.y)*zf,g.position.z+Math.cos(g.rotation.y)*zf),deep=(mid+fore)/2,up_=h.up;D.deep=mid;D.fore=fore; /* how deep he stands, and how deep his forefeet do: they are the first to lose the ground, and the first to find it */
 if(deep>.10)vt=Math.min(vt,(deep<.30?lerp(8,3.8,(deep-.10)/.20):deep<.50?lerp(3.8,1.7,(deep-.30)/.20):D.swim?1.9:1.7)*h.quick*(deep<.30?1:h.wade||1));D.swim=fore>(D.swim?SWIMS[0]:SWIMS[1]);if(D.swim)tn*=.6;
 if(up_){vt=0;tn*=up_.on?0:.3;if(!up_.on&&D.v<.05&&!D.swim){pace(h,'rear',.14);h.rate=1;up_.on=true}else if(up_.on&&(up_.t+=dt)>M.clips.rear.duration-.02){pace(h,'idle',.25);h.up=null;D.i=0}}
 const busy=h.up&&h.up.on;
 if(!h.leap){const up=(D.v<2.2?3.4:5.0)*(h.zip||1),dn=want.hard?14:want.brake||7.5;D.v=vt>D.v?Math.min(vt,D.v+up*dt):Math.max(vt,D.v-dn*dt)}
 const v=D.v,Q_=h.quick,nb=M.H.nimble||1,wm=Math.min(1.75/Math.sqrt(Q_)*nb,(h.grip||8.2)*nb/Math.max(v,.1)),wt=tn*wm*(fly?.15:h.leap?.5:1);spring(D,'w',wt,dt,v>6?6.5:9);const w=D.w,tw=Math.abs(w);
 if(D.swim&&!h.leap){D.i=1;D.since=0;if(h.cur!=='swim')pace(h,'swim',.40);const r=clampv(v/(M.clips.swim.speed*k),.60,1.2);h.rate+=(r-h.rate)*(1-Math.exp(-dt*6))}
 else if(!h.leap&&!busy){D.since+=dt;let i=D.i;if(i<(M.clips.race?5:4)&&(v>UPTO[i]*Q_||i===0&&tw>.12))i++;else if(i>0&&v<DOWN[i-1]*Q_&&!(i===1&&(tw>.07||vt>.05)))i--;if(i!==D.i&&(D.since>.22||i>D.i&&D.since>.12)){D.i=i;D.since=0}
  let c=STEPS[D.i];if(D.i>2){if(w>.16)D.led='';else if(w<-.16)D.led='R';else if(D.led===undefined)D.led='';const now=h.cur,same=now&&M.clips[now].as===c;
   /* he changes the leading foreleg in the moment when no foot carries him */
   if(same&&now!==c+D.led){const p=h.A[now].time/M.clips[now].duration,a=c==='canter'?.76:.69;c=p>a&&p<a+.13?c+D.led:now}else if(same)c=now;else c+=D.led}
  if(c!==h.cur)pace(h,c,h.cur==='swim'?.40:h.cur&&M.clips[h.cur].as===M.clips[c].as?.13:D.i<2?.26:.30);
  const C=M.clips[c],r=C.speed?clampv(D.i===1?Math.max(v/(C.speed*k),.82+.42*tw*(v<1?1:0)):v/(C.speed*k),...RATE[C.as]):1;h.rate=h.rate?h.rate+(r-h.rate)*(1-Math.exp(-dt*9)):r}
 /* a fence ahead (want.fence = metres to the middle of it): he fits his strides to it, a little longer or shorter, and goes up at the right one */
 const fe=want.fence||0;if(h.leap&&!h.leap.on&&h.leap.f){if(fe>0)h.leap.f=1;else if((h.leap.f+=dt*8)>2)h.leap=null} /* he turned away: no leap */
 if(fe>0&&D.i>2&&!fly&&h.cur&&(M.clips[h.cur].as==='canter'||M.clips[h.cur].as==='gallop')){const B=M.clips[h.cur],J=M.clips[(B.as==='gallop'?'leap':'jump')+(h.cur.endsWith('R')?'R':'')],d=B.duration,r0=v/(B.speed*k),w0=h.leap?h.leap.wait:((J.at*d-h.A[h.cur].time)%d+d)%d;let r=(w0+J.mid)*v/fe;
  if(!h.leap){let e=Math.abs(Math.log(r/r0)),n=0;for(let i=1;i<12;i++){const q=(w0+i*d+J.mid)*v/fe,f=Math.abs(Math.log(q/r0));if(f<e){e=f;r=q;n=i}}if(!n){leap(h);if(h.leap)h.leap.f=1}}
  h.rate+=(clampv(r,r0*.80,r0*1.22)-h.rate)*(1-Math.exp(-dt*16))}
 const ev=run(h,dt),a=g.rotation.y+w*dt/2;g.position.x+=Math.sin(a)*v*dt;g.position.z+=Math.cos(a)*v*dt;g.rotation.y+=w*dt;if(ground)g.position.y=water?Math.max(ground(g.position.x,g.position.z),water(g.position.x,g.position.z)-FLOAT*H):ground(g.position.x,g.position.z);
 steer(h,dt,{v,w,ground:water&&ground?(x,z)=>Math.max(ground(x,z),water(x,z)-FLOAT*H):ground,wet:fore});return ev}
/* a thumb on a stick: x to the right, y up (-1 to 1), cam: which way the eye looks (as rotation.y), fast: a full push means the gallop. Gives what drive() wants: a small push walks, more trots, a full one canters */
const wrapa=a=>Math.atan2(Math.sin(a),Math.cos(a));
function rein(h,x,y,cam,fast){const m=Math.min(1,Math.hypot(x,y));if(m<.13)return{v:0,turn:0};const d=wrapa(Math.atan2(-x,y)+cam-h.g.rotation.y),ad=Math.abs(d);let v=m<.42?lerp(1.2,1.9,(m-.13)/.29):m<.74?lerp(2.9,4,(m-.42)/.32):fast?11.3:lerp(5,5.6,(m-.74)/.26);if(ad>1.15)v=Math.min(v,3.4);if(ad>2.1)v=Math.min(v,1.5);return{v:v*h.quick,turn:clampv(d*1.45,-1,1)}}
/* he looks where he is going, as a horse does: goes round what is solid, stops in front of what he cannot pass, and sees a fence he can leap. shut(x,z): 0 open, 1 solid, 2 a fence; fences: [[ax,az,bx,bz], ...], the two ends of each on the ground.
   Give it the wish of the rider before drive(): want = mind(h, dt, want, shut, fences) */
function way(h,k,len,over,shut){let{x,z}=h.g.position,a=h.g.rotation.y,s=0;const no=()=>{const q=shut(x,z);return q===1||q===2&&!over};let within=no();while(s<len){const e=s<2?.2:.4;s+=e;a+=k*e;x+=Math.sin(a)*e;z+=Math.cos(a)*e;if(no()){if(!within)return s;if(s>1.2)return .4}else within=false}return len+9} /* if he already stands in it, he may go on where it lets him out within a step */
function ahead(h,fences,most=24){const{x,z}=h.g.position,a=h.g.rotation.y,dx=Math.sin(a),dz=Math.cos(a),D=h.D,cv=D?D.w/Math.max(D.v,1)/2:0;let b=0; /* where he would cross it if he went straight on, and where if he goes on turning as he does now: both have to be on the fence */
 for(const[ax,az,bx,bz]of fences){const ex=bx-ax,ez=bz-az,L=Math.hypot(ex,ez),c=(dx*ez-dz*ex)/L;if(Math.abs(c)<.72)continue;const s=((ax-x)*ez-(az-z)*ex)/(c*L),u=(ex*(x+dx*s-ax)+ez*(z+dz*s-az))/L,q=u+(dz*ex-dx*ez)/L*cv*s*s;if(s>.2&&s<most&&u>.5&&u<L-.5&&q>.3&&q<L-.3&&(!b||s<b))b=s}return b}
function mind(h,dt,want,shut,fences=[]){const D=h.D||(h.D={v:0,w:0,i:0,since:9});let{v,turn}=want;if(h.leap&&h.leap.on)return{v,turn};const as=h.cur&&h.M.clips[h.cur].as,wm=Math.min(1.75/Math.sqrt(h.quick),(h.grip||8.2)/Math.max(D.v,.5))*(h.M.H.nimble||1),vv=Math.max(D.v,1),fast=Math.max(v,D.v)>11.6*h.quick;let fence=(as==='canter'||as==='gallop'||as==='race')&&D.v>4.2*h.quick&&Math.abs(D.w)<.9?ahead(h,fences,fast?46:24):0;if(fast&&fence){v=Math.min(v,11.3*h.quick);if(fence>24||as==='race')fence=0}if(fence&&!h.leap&&fence<h.M.clips[as==='canter'?'jump':'leap'].mid*D.v*.76)fence=0;/* too near already: he cannot get up in time */ /* out of the long gallop he comes back to the short one first */
 const len=2.6+D.v*(D.v>6?1.05:.85),free=t=>way(h,t*wm/vv,len,fence>0,shut),f0=free(turn);let best=0,hard=false;if(f0<len&&(D.v>.3||v>.3)){let bf=f0;for(const o of[.22,-.22,.45,-.45,.75,-.75,1.1,-1.1]){const f=free(clampv(turn+o,-1,1));if(f>bf+.8){bf=f;best=o;if(f>len)break}}const most=Math.min(Math.sqrt(2*6.2*Math.max(0,bf-.35-1.4*h.size)),Math.max(0,(f0-.35)*2.4)); /* the best way there is, and never faster than he can still turn away */ hard=D.v>most+.3;v=Math.min(v,bf<=.4&&shut(h.g.position.x,h.g.position.z)===1?1.2:most);
  if((D.hem||0)>0||D.v<.6&&v<.6){ /* hemmed in: on the spot he turns to the open way that lies nearest to where he is asked to go, and walks out */if(D.v<.6&&v<.6)D.hem=1.5;else D.hem-=dt;const p=h.g.position,a0=h.g.rotation.y,ask=turn*.69;let to=0,bk=1e9,fr=0;for(let i=0;i<24;i++){const o=(i%2?1:-1)*Math.ceil(i/2)*.2618,s_=Math.sin(a0+o),c_=Math.cos(a0+o);let d=.3,in_=shut(p.x,p.z)>0,deep_=0;for(;d<5;d+=.3){const q=shut(p.x+s_*d,p.z+c_*d);if(q===1||q===2){if(!in_)break;deep_=d;if(d>1.1){d=.3;break}}else in_=false}const k=deep_*4+(3.6-Math.min(d,3.6))*2-Math.min(d,5)*.12+Math.abs(o-ask)*.8-(D.way!==undefined&&Math.abs(wrapa(a0+o-D.way))<.3?.8:0);if(k<bk){bk=k;to=o;fr=d}}D.way=a0+to;D.dodge=0;return{v:Math.abs(to)<.4?Math.min(want.v,fr>2.4?2.0:1.1):0,turn:clampv(to*2,-1,1),fence,hard}}}else D.hem=0;
 D.dodge=(D.dodge||0)+(best-(D.dodge||0))*(1-Math.exp(-dt*(best?9:3.5)));return{v,turn:clampv(turn+D.dodge,-1,1),fence,hard}} /* hard: he has seen it late, and stops as short as a horse can */
/* no rider: the reins and stirrups go back to where the clip has them; the leathers stay as long as they were for the last one */
function alight(h,r){if(r&&r.g.parent)r.g.parent.remove(r.g);for(const k of['Rein.L','Rein.R','Stir.L','Stir.R'])if(h.n[k]){h.n[k].position.copy(h.rest[k]);h.n[k].quaternion.identity()}for(const k of['L','R'])if(h.n['Iron.'+k])hang(h,k,h.set||{st:1,hs:1,ws:1},0)}
return{unpack,tint,rest,lips,touch,moves,geo,part,horse,wear,pace,ride,climb,beside,alight,cut,leap,run,blend,falls,sounds,RP,JUMPS,line,seated,settle,ready,hand,fit,steer,drive,rein,mind,ahead,plain,fresh,LEANS,arm,arms,strike,shoot,draw,meet,track,span,LEAN,deeds,HITS,REACH,rear,FLOAT,SWIMS,NODS,nod,hurt,balance,guard,REEL,unseat,fallen,moveset,movePose,rise,rising,onFoot,sheathe,free,come,fell,felling}}

/* ================================================================ YOUR OWN HORSE
   From level 10 on every hero may have a horse of his own (dwarves and halflings a pony): he is chosen at any stable, named, dressed, whistled for and ridden, everywhere.
   In the first eight zones he is for riding only: no blow and no power from the saddle. RULE.fight is the one place that says where that changes.
   HorseKit (above) moves horse and rider; this part is the game's side of it. world.js calls LRH.start(G) once, LRH.step() instead of the hero's own walking while he is up, and LRH.after() when the hero has been posed. game.js asks LRH for the stable's page.
   Files, fetched when they are first needed: hs/horse.json or hs/pony.json, hs/cloth-horse.json or hs/cloth-pony.json, hs/snd.mp3 */
window.LRH=(()=>{
"use strict";
const TAKES={"hfG":[[0.054,0.197],[0.31,0.2074],[0.5764,0.181],[0.8164,0.1979],[1.0733,0.207],[1.3393,0.1814],[1.5796,0.197],[1.8356,0.2079]],"hfD":[[2.1025,0.173],[2.3345,0.179],[2.5725,0.179],[2.8105,0.189],[3.0585,0.173],[3.2905,0.179],[3.5285,0.179]],"hfR":[[3.7665,0.192],[4.0175,0.202],[4.2785,0.186],[4.5235,0.192],[4.7744,0.192],[5.0254,0.202]],"hfS":[[5.2864,0.248],[5.5934,0.2284],[5.8807,0.248],[6.1877,0.2489],[6.4956,0.138],[6.6926,0.2484],[7.0,0.1306]],"hfB":[[7.1896,0.272],[7.5206,0.272],[7.8515,0.272],[8.1825,0.272],[8.5135,0.272],[8.8445,0.272]],"thud":[[9.1755,0.1814],[9.4159,0.2095],[9.6844,0.2]],"breath":[[9.9434,0.3559],[10.3583,0.375],[10.7923,0.38],[11.2313,0.3478],[11.638,0.38]],"snort":[[12.077,0.72],[12.856,0.66],[13.575,0.72],[14.354,0.58],[14.993,0.72]],"nick":[[15.772,0.5]],"whin":[[16.3311,2.05],[18.4401,2.1],[20.599,1.62]],"creak":[[22.278,0.62],[22.957,0.6],[23.616,0.66],[24.335,0.62],[25.0139,0.48]],"sit":[[25.5529,1.0]],"jing":[[26.6119,0.24],[26.9109,0.22],[27.1899,0.22],[27.4688,0.17],[27.6978,0.2],[27.9568,0.26],[28.2758,0.24]],"boot":[[28.5747,0.237],[28.8707,0.266],[29.1957,0.304]],"pat":[[29.5587,0.166],[29.7837,0.166],[30.0087,0.166]],"whistle":[[30.2337,0.92],[31.2127,0.72],[31.9917,0.66]],"fallen":[[32.7107,0.708],[33.4777,0.6939],[34.2306,1.2043]],"roll":[[35.4938,0.4461],[35.9989,0.4212],[36.4791,0.368]],"hurt":[[36.9061,0.375],[37.3401,0.4948],[37.8939,0.4632],[38.4161,0.4375],[38.9126,0.3789],[39.3505,0.4536]],"wade":[[39.8631,0.625],[40.5471,0.5454],[41.1515,0.5682],[41.7786,0.625],[42.4626,0.625],[43.1466,0.5682],[43.7738,0.5227]],"plunge":[[44.3555,1.7778],[46.1923,1.413]],"stroke":[[47.6643,1.0106],[48.7339,0.9239],[49.7168,0.7],[50.4758,0.7579],[51.2927,0.673]],"pour":[[52.0247,1.5263],[53.61,1.7]],"drip":[[55.3689,0.16],[55.5879,0.16],[55.8069,0.16],[56.0259,0.16]]};
const RULE={level:5,                         // from this level on
 fight:(zone,lvl)=>zone>8&&lvl>=50,          // blows and powers from the saddle: only in the last eight zones, from level 50 on
 v:{walk:[1.3,2.1],trot:[3.1,4.7],canter:[6.4,8.4],gallop:16.5,town:6.8}, // metres a second, for a horse and a pony alike (the hero runs 11)
 grip:11.5,zip:1.55,                         // how hard he can turn, how quickly he gathers speed
 on:2.05,off:1.95,                           // how much faster than in life he is got on and off
 hears:150,                                  // so far away he hears the whistle; from further off he comes out of the land behind you
 clock:.62,                                  // the road takes this much of the time it takes on foot
 throw:.60};                                 // how much of a blow's force goes against his seat
const COATS={horse:[['bay','Bay'],['chestnut','Chestnut'],['dun','Dun'],['grey','Grey'],['black','Black',4],['pale','Pale gold',8]],pony:[['brown','Brown'],['chestnut','Chestnut'],['dun','Dun'],['grey','Grey'],['black','Black',4]]}; // the number: the Epic book that has to be finished first
const CLOTHS=[['','None'],['plain','Plain wool'],['greenmarch','Javarin',1],['mirkwold','Senigir',2],['stonereach','Akmenor',3],['duskmoor','Kapalun',4],['rimefells','Speigar',5],['sallowmire','Balamar',6],['grimweald','Tamsagir',7],['blackreach','Degesar',8]]; // the number: the zone whose Explorer deed earns it
const NAMES=['Ashmane','Barrow','Bracken','Brand','Cobb','Dunstan','Ember','Fallow','Fenwick','Flint','Gale','Garth','Harrow','Hawthorn','Holt','Ironfoot','Kestrel','Oakheart','Old Tom','Reed','Ridge','Rowan','Rush','Sorrel','Stormfoot','Thistle','Thorn','Tolland','Wayland','Yarrow'];
const TAU=Math.PI*2,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),lim=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const u=lim((x-a)/(b-a),0,1);return u*u*(3-2*u)},rnd=(a,b)=>a+Math.random()*(b-a);
let G=null,T=null,HK=null,P=null; // the world's side, three.js, the kit, and where the hero is
let KITD={},h=null,r=null,mat=null,snd=null,sndQ=0,made='',lod=-1,clock=0;
/* A.s: 'none' (nowhere to be seen), 'out' (in the world, nobody on him), 'on' (being got on), 'ride', 'off' (being got off), 'fall' (his rider has come off) */
const A={s:'none',t:0,m:'stand',mt:4,hold:0,camW:0,call:0,callT:0,v:0,w:0,dist:0,cy:0,fov:0,todo:null,slow:0,bend:1,stuck:0,saidT:0,ford:false,fordT:0,last:'',wd:null};
const own=()=>typeof S!=='undefined'&&S&&S.horse||null,kind=()=>own()?own().a:null,forWhom=()=>typeof S!=='undefined'&&S&&(S.anc==='dwarf'||S.anc==='hobbit')?'pony':'horse';
const up=()=>A.s==='on'||A.s==='ride'||A.s==='off'||A.s==='fall';
const say=(t,k='note',id='horse')=>{try{toast(t,k,id)}catch(e){}};

/* ---------------------------------------------------------------- his files */
const J=async f=>{const q=await fetch(f);if(!q.ok)throw new Error(f+' '+q.status);return q.json()};
/* everything of one animal: bones and paces, coats, gear, cloths. what(part, lod) gives a shape, made once */
function need(a){if(KITD[a])return KITD[a].p;const K=KITD[a]={shapes:{},cl:{}};
 K.p=(async()=>{const[D,C]=await Promise.all([J('hs/'+a+'.json').then(HK.unpack),J('hs/cloth-'+a+'.json')]);K.D=D;K.mv=HK.moves({h:D.h.moves,buf:D.buf});K.C=C;
  const plus=(f,n)=>{f('wuv',new Float32Array(n*2),2);f('v2f',new Float32Array(n),1)},L=['near','mid','far'];
  K.what=(p,l)=>{const k=p+l;if(k in K.shapes)return K.shapes[k];let g=null;
   if(p==='coat')g=HK.geo({h:D.h.coat[L[l]],buf:D.buf},plus);
   else if(p.startsWith('cl:')){const c=K.cl[p.slice(3)];if(!c)return null;g=HK.geo({h:c.h[L[l]],buf:c.buf},plus)}
   else{const G0=K.shapes['gear*'+l]||(K.shapes['gear*'+l]=HK.geo({h:D.h.gear[L[l]],buf:D.buf},plus));g=G0.userData.parts[p]?HK.part(G0,p):null}
   return K.shapes[k]=g};
  K.coat=(c,l)=>{const k='c:'+c+l;if(K.shapes[k])return K.shapes[k];const g0=K.what('coat',l),H=D.h.coat[L[l]],g=new T.BufferGeometry();for(const q in g0.attributes)if(q!=='color')g.setAttribute(q,g0.attributes[q]);g.setAttribute('color',new T.BufferAttribute(new Float32Array(g0.attributes.position.count*3),3));g.setIndex(g0.index);g.boundingSphere=g0.boundingSphere.clone();g.userData=g0.userData;return K.shapes[k]=HK.tint({buf:D.buf},g,H.cols[c]===undefined?H.col:H.cols[c])};
  K.cloth=async c=>{if(c&&!K.cl[c]&&C[c])K.cl[c]=await HK.unpack(C[c]);return c};
  return K})().catch(e=>{console.warn('horse',e);delete KITD[a];throw e});return K.p}
/* a horse to look at: coat, saddle, cloth, packs, reins; l: 0 near, 1 middle, 2 far. Used for him in the world and for his picture on the stable's page */
function dress(o,q,l,x,M){q.mv=q.mv||{};const K=KITD[o.a],set=(k,g)=>{const m=x.skins[k];if(!g){if(m)HK.wear(x,k,null);return}if(m){if(m.geometry!==g)m.geometry=g}else HK.wear(x,k,g,M)};
 set('coat',K.coat(o.c,l));set('gear',q.bare?null:K.what('gear',l));set('packs',o.pk&&!q.bare?K.what('packs',l):null);set('cloth',o.cl&&!q.bare?K.what('cl:'+o.cl,l):null);set('loose',q.bare?null:K.what('loose',l));set('held',q.bare?null:K.what('held',l));reins(x,q.held)}
function reins(x,held){if(x.skins.held)x.skins.held.visible=!!held;if(x.skins.loose)x.skins.loose.visible=!held}

/* ---------------------------------------------------------------- him in the world */
async function make(){const o=own();if(!o)return null;const key=[o.a,o.c,o.cl,o.pk].join();if(h&&made===key)return h;const K=await need(o.a);await K.cloth(o.cl);
 if(h&&h.kind!==o.a){G.scene.remove(h.g);h=null}
 if(!h){h=HK.horse(K.mv);h.kind=o.a;h.grip=RULE.grip;h.zip=RULE.zip;h.wade=1.9;h.g.scale.setScalar(1.05);h.g.rotation.order='YXZ';h.g.visible=false;G.scene.add(h.g);HK.fresh(h)}
 if(!mat){mat=G.charMat();const o_=mat.onBeforeCompile,k_=mat.customProgramCacheKey;mat.onBeforeCompile=(q,w)=>{o_.call(mat,q,w);q.uniforms.uGo=GO;q.fragmentShader='uniform float uGo;\n'+q.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/,m=>m+'if(uGo>0.&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<uGo)discard;')};mat.customProgramCacheKey=()=>k_.call(mat)+'go'}made=key;lod=-1;look();return h}
/* how finely he is drawn: near, middle, far */
function look(){if(!h||!own())return;const d=up()?0:Math.hypot(h.g.position.x-G.cam.position.x,h.g.position.z-G.cam.position.z),l=up()?(G.MOBILE&&A.far?1:0):d<(lod===0?19:16)?0:d<(lod===2?46:52)?1:2;if(l!==lod){lod=l;dress(own(),{held:A.s==='ride'},l,h,mat)}}
/* the hero as he sits in the saddle: the same figure with closed hands, his weapon put away */
let rkey='';
function rider(){const o=G.lookOf(),k=JSON.stringify(o);if(r&&k===rkey)return r;const g=G.figure(Object.assign({},o,{_fist:1}));if(r&&r.g.parent)r.g.parent.remove(r.g);const B={};for(const q in g.userData.bones)B[q]=g.userData.bones[q];g.traverse(m=>{m.frustumCulled=false});r={g,B,cape:g.userData.capeB||null};rkey=k;HK.balance(r).cost=RULE.throw;return r}
const spot=(x,z)=>({x,z});
const land=(x,z)=>G.hAt(x,z)-.010,water=()=>G.WATER;
/* what he cannot go through. 1: he goes round it, 2: a rail he can leap */
function solid(x,z,m=.52){if(G.out(x,z))return 1;for(const c of G.cgAt(x,z)){const dx=x-c.x,dz=z-c.z;if(c.rect){const q=c.rect;if(Math.abs(q.c*dx-q.s*dz)<q.hw+m&&Math.abs(q.s*dx+q.c*dz)<q.hd+m)return 1}else if(c.r>0&&dx*dx+dz*dz<(c.r+m)*(c.r+m))return 1}return 0}
const steep=(x,z)=>{const a=G.hAt(x+.7,z)-G.hAt(x-.7,z),b=G.hAt(x,z+.7)-G.hAt(x,z-.7);return Math.sqrt(a*a+b*b)/1.4};
let folkN=[];
function shut(x,z){const q=solid(x,z);if(q)return 1;const y=G.hAt(x,z);if(y<-1.15&&!A.ford)return 1;if(y>-.4&&steep(x,z)>1.05)return 1;for(const f of folkN){const dx=x-f[0],dz=z-f[1];if(dx*dx+dz*dz<f[2])return 1}for(const f of railsN)if(seg(x,z,f)<.45)return 2;return 0}
function seg(x,z,[ax,az,bx,bz]){const dx=bx-ax,dz=bz-az,t=lim(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x-ax-dx*t,z-az-dz*t)}
/* the rails near him (told by the world as it builds its fences), and the people in his way: looked up a few times a second */
let railG=null,railsN=[],nearT=0;
function rails(x,z,R){if(!railG){railG=new Map();for(const f of G.RAILS){const i=Math.floor((f[0]+f[2])/2/40),j=Math.floor((f[1]+f[3])/2/40),k=i*4096+j;let a=railG.get(k);if(!a)railG.set(k,a=[]);a.push(f)}}
 const o=[],i0=Math.floor(x/40),j0=Math.floor(z/40),n=Math.ceil(R/40);for(let i=i0-n;i<=i0+n;i++)for(let j=j0-n;j<=j0+n;j++){const a=railG.get(i*4096+j);if(a)for(const f of a)if(seg(x,z,f)<R)o.push(f)}return o}
/* how many of these rails lie across the way from a to b */
function across(ax,az,bx,bz,L){let n=0;const dx=bx-ax,dz=bz-az;for(const[px,pz,qx,qz]of L){const ex=qx-px,ez=qz-pz,c=dx*ez-dz*ex;if(Math.abs(c)<1e-6)continue;const t=((px-ax)*ez-(pz-az)*ex)/c,u=((px-ax)*dz-(pz-az)*dx)/c;if(t>-.02&&t<1.02&&u>-.04&&u<1.04)n++}return n}
function around(dt){nearT-=dt;if(nearT>0)return;nearT=.3;A.town=G.inTown();const{x,z}=h.g.position;railsN=rails(x,z,52);
 folkN=[];for(const q of G.people()){const d=Math.hypot(q[0]-x,q[1]-z);if(d<30&&d>.5)folkN.push([q[0],q[1],.95*.95])}
 /* deep water: he swims it if there is a bank ahead that he can reach */
 const a=h.g.rotation.y;let wet=0,ok=false;for(let s=3;s<=78&&!ok;s+=3)for(const e of[0,.22,-.22]){const y=G.hAt(x+Math.sin(a+e)*s,z+Math.cos(a+e)*s);if(y<-1.1)wet=1;else if(wet&&y>-.6){ok=true;break}}A.ford=ok||(h.D&&h.D.swim)||G.hAt(x,z)<-1.1}
/* a clear, even spot for him near (x,z), with a way to it that he can run */
function clear(x,z){return G.hAt(x,z)>.02&&!solid(x,z,1.35)&&steep(x,z)<.5}
function path(ax,az,bx,bz){const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/1.6);let bad=0;for(let i=1;i<n;i++){const t=i/n,x=lerp(ax,bx,t),z=lerp(az,bz,t);if(solid(x,z,.6)||G.hAt(x,z)<-.7||steep(x,z)>.9)bad++}return bad/n}
/* where he comes from when he is not in sight: out of the land behind you, or from the side, never out of thin air before your eyes */
function comesFrom(x,z){const back=P.yaw,L=rails(x,z,46);let best=null,bs=9;for(const[d0,d1,wide]of[[30,40,1.0],[22,32,1.5],[16,24,2.2],[9,16,3.14],[5.5,9,3.14]]){for(let i=0;i<26;i++){const a=back+rnd(-wide,wide),d=rnd(d0,d1),X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d;if(!clear(X,Z))continue;const q=path(X,Z,x,z)+(L.length?across(X,Z,x,z,L)*.16:0)+(Math.abs(wrap(a-back))>1.25?.07:0);if(q<bs){bs=q;best=[X,Z]}}if(best&&bs<.08)return best}return best||[x+Math.sin(back)*3.4,z+Math.cos(back)*3.4]}
/* led out for the first time: from in front of you, where you see him come */
function ledOut(x,z){let best=null,bs=9;for(let i=0;i<40;i++){const a=P.yaw+Math.PI+rnd(-1.0,1.0),d=rnd(10,16),X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d;if(!clear(X,Z))continue;const q=path(X,Z,x,z)+Math.abs(wrap(a-P.yaw-Math.PI))*.05;if(q<bs){bs=q;best=[X,Z]}}return best&&bs<.2?best:comesFrom(x,z)}
const GO={value:0},shade=on=>h.g.traverse(m=>{if(m.isMesh)m.castShadow=on});
/* nobody rides him: he runs off by the clearest way, away from you, and is not seen again until you whistle */
function leave(){const p=h.g.position,f=h.g.rotation.y,aw=Math.atan2(p.x-P.x,p.z-P.z),L=rails(p.x,p.z,46);let b=aw,bs=99;for(let i=0;i<24;i++){const a=i/24*TAU,X=p.x+Math.sin(a)*34,Z=p.z+Math.cos(a)*34,q=path(p.x,p.z,X,Z)*4+across(p.x,p.z,X,Z,L)*.25+Math.abs(wrap(a-aw))*.22+Math.abs(wrap(a-f))*.16;if(q<bs){bs=q;b=a}}A.m='leave';A.lt=0;A.la=b;A.want=0;h.E=h.C=null}
function vanish(){h.g.visible=false;A.s='none';A.m='stand';GO.value=0;shade(true)}
function put(x,z,a){GO.value=0;shade(true);HK.fresh(h);h.g.position.set(x,land(x,z),z);h.g.rotation.set(0,a,0);h.g.visible=true;h.E=h.C=null;A.wd=null}

/* ---------------------------------------------------------------- the button: whistle, get on, get off */
const why=()=>{if(!own())return'You have no horse yet. Any stable-master can help you to one.';if(G.DG.on||G.DG.busy)return`${own().n} will not follow you under the ground.`;if(G.SKM.on||G.SKM.busy)return'Not during a skirmish.';if(S.hp<=0)return'-';if(G.CB.on)return`Not while they are after you. ${own().n} keeps well away.`;if(G.hAt(P.x,P.z)<-.55)return'Not in the water.';return''};
async function press(){if(!G||G.paused())return;const o=own();if(A.s==='ride'){off();return}if(up())return;const w=why();if(w){if(w!=='-')say(w);return}
 A.want=1;if(!h||made!==[o.a,o.c,o.cl,o.pk].join()){try{await make()}catch(e){say('He cannot hear you just now.');return}if(!own()||up())return}
 const d=A.s==='out'&&h.g.visible?Math.hypot(h.g.position.x-P.x,h.g.position.z-P.z):1e9;
 if(d<3.6&&A.m!=='flee'){A.s='out';if(near()&&(!h.D||h.D.v<.4)){A.want=0;mount();return}A.m='come';h.C=null;return}
 A.callT=.0001;A.said=0;G.buzz(10);if(d>RULE.hears||path(h.g.position.x,h.g.position.z,P.x,P.z)>.22){const q=comesFrom(P.x,P.z);put(q[0],q[1],Math.atan2(P.x-q[0],P.z-q[1]));h.D={v:7,w:0,i:3,since:9}}
 A.s='out';A.m='wait';A.mt=.55;look()}
/* he stands on the horse's near (left) side, a step or two from the stirrup, and nothing is between them */
function near(){const g=h.g,k=h.size*1.56*g.scale.x/1.64,a=g.rotation.y,dx=P.x-g.position.x,dz=P.z-g.position.z,x=(dx*Math.cos(a)-dz*Math.sin(a))/k,z=(dx*Math.sin(a)+dz*Math.cos(a))/k;return x>.34&&Math.hypot(x-.62,z-.20)<1.45&&G.stick()<.13}
/* up into the saddle. at: how the hero stands just now is carried over into the first moment of it */
function mount(){rider();A.s='on';A.t=0;A.from=[P.x,P.z];A.snap=snap(G.player());{const g=h.g,k=h.size*1.56*g.scale.x/1.64,a=g.rotation.y;A.sw_=.42+.34*Math.hypot(g.position.x+(Math.cos(a)*.62+Math.sin(a)*.20)*k-P.x,g.position.z+(-Math.sin(a)*.62+Math.cos(a)*.20)*k-P.z)}h.C=h.E=null;HK.pace(h,'mount',.22);show(true);G.held(false);if(snd)snd.play('jing',.2)}
/* out of it: he is stopped first. then: what to do once he stands */
function off(then){if(A.s!=='ride')return;if(h.D&&h.D.deep>.42){say(`Not in deep water. Let ${own().n} find the bank.`);return}A.todo=then||null;A.halt=1}
/* at once, wherever he is (a door, a journey, a new place) */
function drop(){if(!up())return;A.todo=null;const q=G.hAt(P.x,P.z)<-.6?bank(P.x,P.z):[P.x,P.z];stand(q[0],q[1],h?h.g.rotation.y:P.face,null)}
/* the hero himself takes over again */
function stand(x,z,a,sn){A.s=h?'out':'none';A.m='stand';A.mt=rnd(4,9);A.halt=0;A.lv=0;A.lw=.9;A.bl=sn?1:0;A.snap=sn;P.x=x;P.z=z;P.face=P.faceV=a;if(r){if(r.g.parent)r.g.parent.remove(r.g);r.off=null}if(h){HK.alight(h,null);reins(h,false)}show(false);A.cy=A.cy;const f=A.todo;A.todo=null;if(f)f()}
function show(on){const H=document.documentElement;H.classList.toggle('riding',on);H.classList.toggle('ridefight',on&&fights());btn()}
const fights=()=>RULE.fight(G.zone(),S.lvl);
/* every bone of a figure as it is this moment, and where its hips are in the world: so that the next figure can start from there */
function snap(g){g.updateMatrixWorld(true);const B=g.userData.bones,o={};if(!B)return null;for(const k in B)if(B[k]&&B[k].quaternion)o[k]=B[k].quaternion.clone();const hp=B.hips;return{o,p:hp.getWorldPosition(new T.Vector3()),q:hp.getWorldQuaternion(new T.Quaternion())}}
function ease(g,B,s,w){if(!s||w<=0)return;const hp=B.hips,par=hp.parent;par.updateWorldMatrix(true,false);const m=new T.Matrix4().copy(par.matrixWorld).invert(),p=s.p.clone().applyMatrix4(m),q=par.getWorldQuaternion(new T.Quaternion()).invert().multiply(s.q);hp.position.lerp(p,w);hp.quaternion.slerp(q,w);for(const k in s.o)if(k!=='hips'&&k!=='root'&&k!=='cape'&&B[k])B[k].quaternion.slerp(s.o[k],w)}

/* ---------------------------------------------------------------- riding */
/* the road under him, if he is on one: the line of it, which way along it he is going, and a point on it some way ahead */
let roadG=null;
/* (in a town the old line of the road can run through a house: there he is not led) */
function roads(){roadG=new Map();const C=24;for(const k in G.RP){const Q=G.RP[k].map((q,i,A)=>{const n=A[Math.min(A.length-1,i+1)],o=[q[0],q[1],0];for(let t=0;t<1&&!o[2];t+=.25)if(solid(lerp(q[0],n[0],t),lerp(q[1],n[1],t),.45)||G.hAt(q[0],q[1])<-1)o[2]=1;return o});for(let i=0;i<Q.length;i++){if(Q[i][2])continue;const c=Math.floor(Q[i][0]/C)*4096+Math.floor(Q[i][1]/C);let a=roadG.get(c);if(!a)roadG.set(c,a=[]);a.push([Q,i])}}}
function along(Q,i,d,L){let x=Q[i][0],z=Q[i][1],s=0;while(s<L&&i+d>=0&&i+d<Q.length&&!Q[i+d][2]){const a=Q[i+d],e=Math.hypot(a[0]-x,a[1]-z);if(s+e>=L){const t=(L-s)/(e||1);return[lerp(x,a[0],t),lerp(z,a[1],t),1]}s+=e;x=a[0];z=a[1];i+=d}return[x,z,s/L]}
/* wish: the way he is asked to go. Gives null, or {a: the way the road goes, bend: how sharply it turns in what he sees of it, metres} */
function road(wish,v){if(!roadG)roads();const{x,z}=h.g.position,C=24,ci=Math.floor(x/C),cj=Math.floor(z/C);let best=null,bs=1e9;const L=5.5+v*.62;
 for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++){const a=roadG.get(i*4096+j);if(!a)continue;for(const[Q,k]of a){const d=Math.hypot(Q[k][0]-x,Q[k][1]-z);if(d>8.5)continue;for(const s of[1,-1]){const q=Q[k+s];if(!q||q[2])continue;const t=Math.atan2(q[0]-Q[k][0],q[1]-Q[k][1]),e=Math.abs(wrap(t-wish));if(e>.95)continue;const c=d+e*7+(A.rd&&A.rd[0]===Q&&A.rd[1]===s?-2.5:0);if(c<bs){bs=c;best=[Q,s,k]}}}}
 if(!best){A.rd=null;return null}A.rd=best;const[Q,s,k]=best;let[X,Z,f]=along(Q,k,s,L);if(f<.55){A.rd=null;return null}
 /* he keeps to the right of the middle a little, as one does */
 let turn=0,p=[Q[k][0],Q[k][1]],a0=null,far=8+v*1.55;for(let d=4;d<=far;d+=4){const q=along(Q,k,s,d);if(q[2]<.98)break;const a=Math.atan2(q[0]-p[0],q[1]-p[1]);if(a0!==null)turn=Math.max(turn,Math.abs(wrap(a-a0))/4);a0=a;p=q}
 return{a:Math.atan2(X-x,Z-z),bend:turn,off:Math.hypot(Q[k][0]-x,Q[k][1]-z)}}
/* what the thumb asks for. x to the right, y up; a small push walks, more trots, a full one canters and then opens out into the long gallop */
function wish(x,y,dt){const m=Math.min(1,Math.hypot(x,y)),D=h.D||{v:0,w:0},V=RULE.v;if(m<.13){A.push=0;return{v:0,turn:0}}
 let a=wrap(Math.atan2(-x,y)+P.yaw+Math.PI);const full=m>.80;A.push=full?(A.push||0)+dt:0;
 let v=m<.42?lerp(V.walk[0],V.walk[1],(m-.13)/.29):m<.80?lerp(V.trot[0],V.trot[1],(m-.42)/.38):V.canter[1]+(V.gallop-V.canter[1])*sm(.35,1.5,A.push);
 if(A.town)v=Math.min(v,V.town);
 /* the road: held straight on, he keeps to it by himself */
 const R=Math.abs(Math.atan2(x,y))<.62?road(a,D.v):null;A.onRoad=!!R;if(R){a=R.a;if(R.bend>.012)v=Math.min(v,Math.max(5.5,Math.sqrt(RULE.grip*.62/R.bend)))}
 const e=wrap(a-h.g.rotation.y),ae=Math.abs(e);if(ae>1.15)v=Math.min(v,3.6);if(ae>2.1)v=Math.min(v,1.5);
 /* down a steep bank he takes his time */
 const p=h.S?h.S.pit||0:0;if(p>.22)v=Math.min(v,lerp(11,3.5,sm(.22,.62,p)));else if(p<-.30)v=Math.min(v,lerp(13,5,sm(.30,.75,-p)));
 return{v,turn:lim(e*(R?1.9:1.45),-1,1)}}
/* one step of time in the saddle, in place of the hero's own walking. Gives the metres gone */
function step(dt,mx,mz){if(!h)return 0;clock+=dt;const g=h.g,p=g.position,x0=p.x,z0=p.z;
 if(A.s==='on'){A.t+=dt*RULE.on;h.mx.update(dt*RULE.on);if(A.t>=2.72){A.s='ride';HK.pace(h,'idle',.16);reins(h,true);h.D={v:0,w:0,i:0,since:9};A.hold=0;A.push=0;hint()}const u=sm(.2,2.3,A.t);P.x=lerp(A.from[0],p.x,u);P.z=lerp(A.from[1],p.z,u);P.face=P.faceV=g.rotation.y;if(snd)snd.climb(true,A.t,dt*RULE.on);return 0}
 if(A.s==='off'){A.t+=dt*RULE.off;h.mx.update(dt*RULE.off);if(snd)snd.climb(false,A.t,dt*RULE.off);const u=sm(.4,1.7,A.t),k=h.size*1.56*g.scale.x/1.64;P.x=lerp(p.x,p.x+Math.cos(g.rotation.y)*.60*k,u);P.z=lerp(p.z,p.z-Math.sin(g.rotation.y)*.60*k,u);A.v=0;return 0}
 if(A.s==='fall')return tumble(dt);
 if(!h.D)h.D={v:0,w:0,i:0,since:9};around(dt);let want=wish(mx,-mz,dt);if(A.halt){want={v:0,turn:0,brake:11};if(!h.leap&&h.D.v<.35&&!(h.up&&h.up.on)){A.halt=0;A.s='off';A.t=0;HK.pace(h,'dismount',.18);return 0}}
 else if(want.v===0){/* let go of the stick, and he slows down in his own time */want.v=Math.max(0,h.D.v-dt*1.2);want.brake=h.D.v>5?6:4.5;if(h.D.v<1)want.v=0}
 /* ridden at a rail without a run-up, he gathers himself and leaps it from where he stands */
 if(A.bd){const b=A.bd;b.t+=dt;if(!h.leap)A.bd=null;else{h.D.v=b.t0<0?lerp(b.v0,Math.max(b.v0,b.v1),sm(b.mid-.1,b.mid+.3,b.t)):Math.max(b.v0*Math.max(0,1-b.t/.2),b.v1*lim((b.t-b.t0)/.38,0,1));if(!b.said&&b.t>.45){b.said=1;G.buzz(8);if(snd)snd.play('breath',.3)}}}else if(!A.halt)bound();
 const q=HK.mind(h,dt,want,shut,railsN);if(want.brake)q.brake=want.brake;const ev=HK.drive(h,dt,q,land,water);
 if(G.out(p.x,p.z)){p.x=x0;p.z=z0;h.D.v=0}
 A.v=h.D.v;const go=Math.hypot(p.x-x0,p.z-z0);P.x=p.x;P.z=p.z;P.face=P.faceV=g.rotation.y;
 /* pushed on and yet not moving: something holds him that he does not see. He is let out */
 if(want.v>1&&go<dt*.25){A.stuck+=dt;if(A.stuck>1.6){A.stuck=0;const n=G.free(p.x,p.z);if(n){p.x=n[0];p.z=n[1]}}}else A.stuck=0;
 shove();eye(dt);if(ev==='up'){G.buzz(8);if(snd)snd.play('breath',.3)}else if(ev==='down'){G.buzz(14);G.dust(p.x,p.z,6,.4,1.4)}
 return go}
function bound(){const D=h.D;if(h.leap||h.up||A.push<.25||D.v>6.6||(D.deep||0)>.08)return;const p=h.g.position,a=h.g.rotation.y,C=h.M.clips.jump,v1=h.M.clips.canter.speed*h.g.scale.x,as=h.cur&&h.M.clips[h.cur].as,far=D.v*C.mid,d=HK.ahead(h,railsN,Math.max(3.1,far));if(!d||d<1.05)return;
 if((as==='canter'||as==='gallop')&&D.v>4.2*h.quick&&d>far*.80)return;/* room enough: he takes it in his stride */
 let ts=0,t0=-1;if(D.v>2.9){ts=C.mid-d/D.v;if(ts<0||ts>.47)return}else t0=Math.max(0,C.mid-.19-(d-D.v*.1)/v1);
 for(let s=d+.9;s<=d+4.3;s+=.45){const x=p.x+Math.sin(a)*s,z=p.z+Math.cos(a)*s;if(shut(x,z)||Math.abs(G.hAt(x,z)-p.y)>1.1)return}
 standing(h,D.led==='R'?'R':'',ts);A.bd={t:ts,v0:D.v,v1,t0,mid:C.mid,said:ts>.4}}
function standing(x,R,ts=0){HK.pace(x,'jump'+R,ts?.12:.20);x.A['jump'+R].time=ts;x.rate=1;x.leap={c:'jump'+R,b:'canter'+R,wait:0,on:true};x.D.i=3;x.D.since=0}
/* whoever stands in his way when he comes at speed is pushed aside; nobody is hurt by it */
function shove(){const D=h.D;if(D.v<4)return;const a=h.g.rotation.y,fx=Math.sin(a),fz=Math.cos(a);for(const e of G.CB.list){if(e.st==='dead'||e.gone||e.hid)continue;const dx=e.x-h.g.position.x,dz=e.z-h.g.position.z,al=dx*fx+dz*fz,la=dx*fz-dz*fx;if(al>-.8&&al<2.1&&Math.abs(la)<.75+(e.rad||.45)){if(e.u&&(e.u.big||e.u.boss)){D.v=Math.min(D.v,3);continue}const s=la<0?-1:1,k=(.8+(e.rad||.45)-Math.abs(la))*.35;e.x+=fz*s*k;e.z-=fx*s*k;if(!(e.shv>clock)){e.shv=clock+1.6;if(e.st!=='stun'){e.st='stag';e.t=.55}G.dust(e.x,e.z,4,.35,1.2);if(snd)snd.play('thud',.4)}}}}
/* the eye swings round behind him by itself; a finger on the picture always goes before it */
function eye(dt){const D=h.D||{v:0,w:0};if(G.looking()){A.hold=1.2;A.camW=0;return}A.hold-=dt;if(A.hold>0||D.v<.7){A.camW*=Math.exp(-dt*8);P.yaw+=A.camW*dt;return}
 const w=wrap(h.g.rotation.y+D.w*.32+Math.PI-P.yaw),k=lim(w*(2.1+D.v*.10),-2.1,2.1);A.camW+=(k-A.camW)*(1-Math.exp(-dt*11));P.yaw+=A.camW*dt;if(D.v>3&&(P.pitch>.27||P.pitch<.10))P.pitch+=((P.pitch>.27?.24:.13)-P.pitch)*(1-Math.exp(-dt*(.35+.06*D.v)))}

/* ---------------------------------------------------------------- struck in the saddle, and coming off
   The blow itself is the game's own (its harm, its sound). Here it goes against his seat: he reels, hangs on, and after a few sound blows he is thrown. The horse is never hurt */
function hit(e,dmg){if(A.s!=='ride'&&A.s!=='on')return;const x=P.x-e.x,z=P.z-e.z,big=e.u&&(e.u.big||e.u.boss||e.u.heavy),k=lim(.30+dmg/Math.max(1,S.hpMax)*2.6+(big?.28:0),.25,1);if(A.s==='on'){A.s='ride';A.t=9}const w=HK.hurt(h,r,{dir:{x,z},power:k});if(snd)snd.play('jing',.24);if(w==='off'||S.hp<=0)thrown({x,z},2.2+k*1.3);else if(w==='reels'){HK.nod(h,'toss');if(snd)snd.play('snort',.5)}}
function thrown(dir,power){if(!r||A.s==='fall')return;HK.unseat(h,r,{dir,power});A.s='fall';A.t=0;A.v=0;A.halt=0;A.m='flee';h.E=null;if(snd)snd.play('whin',.5);G.buzz(40)}
function tumble(dt){A.t+=dt;G.CB.iframe=Math.max(G.CB.iframe,.35);const R=r.off;let k=R?R.k:'up';const Hb={x:h.g.position.x,z:h.g.position.z,y:h.g.position.y,a:h.g.rotation.y,len:1.15*h.size,wide:.34*h.size,h:1.45*h.size};
 if(k==='air'||k==='down'){k=HK.fallen(r,dt,G.hAt,Math.hypot(Hb.x-P.x,Hb.z-P.z)<3.4?[Hb]:[]);for(const q of R.said.splice(0))if(snd)snd.play(q.k==='fall'?'fallen':'roll',.35+.5*q.p);P.x=R.P.hips.x;P.z=R.P.hips.z;if(R.t>1.9||R.t>1.0&&k==='down'&&calm(R))k=R.k='lies'}
 else if(k==='lies'){const M=G.moves();if(S.hp<=0||!M){end();return 0}HK.rise(r,M,{wait:.1,ground:G.hAt})}
 else if(k==='rise'){k=HK.rising(r,dt*1.6,G.hAt);P.x=r.g.position.x;P.z=r.g.position.z}
 if(r.off&&r.off.k==='up')end();roam(dt);return 0;
 function end(){let s=snap(r.g);if(G.hAt(P.x,P.z)<-.6){const q=bank(P.x,P.z);P.x=q[0];P.z=q[1];s=null}stand(P.x,P.z,r.g.rotation.y,s);A.m='flee'}}
/* the nearest ground a man can stand on (he cannot swim) */
function bank(x,z){for(let d=1;d<60;d+=1.5)for(let i=0;i<24;i++){const a=i/24*TAU,X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d;if(G.hAt(X,Z)>-.25&&!solid(X,Z,.4))return[X,Z]}return[x,z]}

/* he has stopped rolling */
const calm=R=>{let m=0;for(const n of['hips','neck'])m=Math.max(m,R.P[n].distanceTo(R.O[n])/R.st);return m<1.1};

/* ---------------------------------------------------------------- without a rider: he stands, grazes, keeps clear of a fight, comes when he is called */
function roam(dt){const g=h.g,p=g.position,d=Math.hypot(p.x-P.x,p.z-P.z),onFoot=!up();let want={v:0,turn:0};
 if(d>RULE.hears+20&&A.s==='out'){g.visible=false;A.s='none';return}
 const fight=G.CB.on;let mind=true;
 if(fight&&(A.m==='stand'||A.m==='come'||A.m==='meet')||A.m==='flee'||A.m==='back')leave();
 if(A.m==='stand'){A.lv=(A.lv||0)+dt;if(A.lv>(A.lw||6))leave()}else if(A.m!=='leave'){A.lv=0;A.lw=6;if(GO.value>0){GO.value=Math.max(0,GO.value-dt*3);if(!GO.value)shade(true)}}
 if(A.m==='leave'){A.lt+=dt;want={v:lerp(4,A.town?6.6:11,sm(.2,1.8,A.lt)),turn:lim(wrap(A.la-g.rotation.y)*1.5,-1,1)};
  if(A.lt>2&&d>(A.town?13:22)||A.lt>4.5){if(!GO.value)shade(false);GO.value+=dt*1.15;if(GO.value>=1){vanish();return}}}
 else if(A.m==='wait'){A.mt-=dt;want={v:Math.max(h.D?h.D.v:0,3),turn:lim(wrap(Math.atan2(P.x-p.x,P.z-p.z)-g.rotation.y)*1.5,-1,1)};if(d<16)want.v=Math.min(want.v,2);if(A.mt<0){A.m='come';h.C=null}}
 else if(A.m==='meet'){want=meet(dt,d);mind=d>4}
 else if(A.m==='come'){if(G.CB.on||S.hp<=0){A.m='stand'}else{const still=G.speed()<.6&&G.stick()<.13,s=HK.come(h,spot(P.x,P.z),dt,{most:14.5,brake:4.6});if(s.here){if(still&&A.want){A.want=0;mount();return}if(!still&&d>2.4)h.C=null}want=s;if(!still)A.cN=A.cF=0;A.cT=(A.cT||0)+dt;A.cN=d<7.5?(A.cN||0)+dt:0;if(A.cN>1.6&&!A.cF){A.cF=1;h.C=null}if(d<2.6||A.cF>1||A.cF&&d<12)mind=false;if(!A.cL)A.cL=3.6+d/9;if(A.cT>A.cL&&d>(A.cF?9:3)){A.cL=0;A.cF=2;/* he cannot find the way: he is let through where nobody looks */const q=comesFrom(P.x,P.z);put(q[0],q[1],Math.atan2(P.x-q[0],P.z-q[1]));A.cT=0}if(s.here&&!A.want){A.m='stand';A.mt=6}}}
 else{A.mt-=dt;if(A.mt<0){const gr=h.cur==='graze';A.mt=gr?rnd(4,9):rnd(9,20);if(!h.D||h.D.v<.05)HK.pace(h,gr||G.roadAt(p.x,p.z)||P.zone===5?'idle':'graze',.7)}}
 if(A.m!=='come')A.cT=A.cL=A.cN=A.cF=0;
 if((A.m==='stand')&&(!h.D||h.D.v<.05)){if(h.cur!=='idle'&&h.cur!=='graze'){HK.pace(h,'idle',.35);h.rate=1;if(h.D)h.D.i=0}HK.run(h,dt);HK.steer(h,dt,{v:0,w:0,ground:land})}
 else{around(dt);const q=mind?HK.mind(h,dt,want,shut,A.m==='come'||A.m==='wait'||A.m==='back'?railsN.filter(f=>across(p.x,p.z,P.x,P.z,[f])):railsN):want;HK.drive(h,dt,q,land,water)}}/* on his way to you he leaps only what stands between you */

/* the first meeting: he walks up to you, stops, and smells your open hand; then he is yours. (Move, and it is simply over) */
function meet(dt,d){const g=h.g,p=g.position,a=Math.atan2(P.x-p.x,P.z-p.z),e=wrap(a-g.rotation.y),stop=2.04*h.size*1.05-.02;A.mt+=dt;if(G.CB.on||S.hp<=0||A.mt>16||A.sn&&G.stick()>.2){A.m='stand';A.mt=5;A.sn=0;return{v:0,turn:0}}
 if(!A.sn){if(G.stick()<.13&&d<14)P.face=Math.atan2(p.x-P.x,p.z-P.z);if(d<stop+.05&&Math.abs(e)<.16&&(!h.D||h.D.v<.08)&&G.stick()<.13){A.sn=.0001;HK.nod(h,'sniff');return{v:0,turn:0}}
  return{v:d<stop?0:Math.min(3.6,Math.sqrt(2*1.5*Math.max(.02,d-stop))+.10)*(Math.abs(e)>.9?.35:1),turn:lim(e*1.8,-1,1)*(d<stop&&Math.abs(e)<.10?0:1)}}
 const t0=A.sn;A.sn+=dt;if(snd){if(t0<1.0&&A.sn>=1.0)snd.play('breath',.34,{rate:.8});if(t0<2.35&&A.sn>=2.35)snd.play('nick',.55)}if(A.sn>3.5){A.sn=0;A.m='stand';A.mt=6;const o=own();say(`<b>${esc(o.n)}</b> has made up his mind.<br><span style="font-size:14px">Tap the horse on your screen, and he is there.</span>`,'quest');B.classList.add('new');setTimeout(()=>B.classList.remove('new'),4200)}
 return{v:0,turn:0}}
/* the hero's hand held out to him, flat, under his nose */
function handOut(pl){const t=A.sn,w=sm(.15,.85,t)*(1-sm(2.75,3.35,t));if(w<=0)return;const n=h.n.Head,q=_p.set(0,-.40,.50).multiplyScalar(h.size);n.localToWorld(q);const a=h.g.rotation.y;q.x+=Math.sin(a)*.05;q.z+=Math.cos(a)*.05;q.y-=.05;const b=pl.userData.bones;HK.touch({g:pl,B:b},w,'R',q);_q.setFromEuler(new T.Euler(-.5,1.3,0,'YXZ'));b.handR.quaternion.slerp(_q,w)}
/* ---------------------------------------------------------------- once a frame, after the hero has been posed */
function after(dt){if(!G)return;const pl=G.player(),o=own();if(!up()&&pl&&!pl.visible)pl.visible=true;btn();if(!h||!o){A.cy=A.dist=A.fov=0;return}
 const D=h.D||{v:0,w:0},go=!G.paused()&&dt>0;
 if(A.s==='out'){if(go)roam(dt);if(up())return after(0)}
 /* the whistle: his free hand to his lips */
 if(A.m==='meet'&&A.sn&&pl&&pl.userData.bones)handOut(pl);
 if(A.callT>0&&!up()){A.callT+=dt;const u=sm(0,.18,A.callT)*(1-sm(.75,1.0,A.callT));if(!A.said&&A.callT>.2){A.said=1;if(snd)snd.play('whistle',.62,{vr:.03});else G.SFX.own&&bringSnd()}if(pl&&pl.userData.bones&&u>0)HK.lips({g:pl,B:pl.userData.bones},u,'L');if(A.callT>1)A.callT=0}
 if(up()){pl.visible=false;const a=h.A[h.cur];
  if(A.s==='on'||A.s==='off')foothold();
  if(A.s==='on'){HK.climb(h,r,true,Math.min(A.t,2.95),clock);ease(r.g,r.B,A.snap,1-sm(0,A.sw_||.42,A.t))}
  else if(A.s==='off'){HK.climb(h,r,false,Math.min(A.t,2.0),clock);if(A.t>=1.92){const s=snap(r.g),q=s.p;stand(q.x,q.z,h.g.rotation.y-Math.PI/2,s)}}
  else if(A.s==='ride'){r.g.position.y=0;HK.ride(h,r,(a.time/a.getClip().duration)%1,clock,HK.blend(h))}
  h.g.updateMatrixWorld(true)}
 if(!up()&&A.bl>0&&A.snap&&pl&&pl.userData.bones){pl.visible=true;ease(pl,pl.userData.bones,A.snap,A.bl=Math.max(0,A.bl-dt*3.6))}
 look();{let e=0;if(up()){const k=G.camD(),gy=Math.max(G.hAt(P.x,P.z),-.5)+1.5+A.cy,sx=Math.sin(P.yaw),cz=Math.cos(P.yaw);for(;e<.72;e+=.06){const p=P.pitch+e,cp=Math.cos(p)*k,sp=Math.sin(p)*k;let ok=true;for(let i=1;i<=6&&ok;i++){const t=i/6;if(G.hAt(P.x+sx*cp*t,P.z+cz*cp*t)>gy+sp*t-(i===6?.62:.42))ok=false}if(ok)break}}A.tilt=(A.tilt||0)+(e-(A.tilt||0))*(1-Math.exp(-(dt||.016)*(e>(A.tilt||0)?7:1.6)))}
 /* what the eye needs: a little higher and further back while he is up, wider at a gallop */
 const w=A.s==='on'?sm(.4,2.2,A.t):A.s==='off'?1-sm(.3,1.7,A.t):A.s==='ride'?1:0,k=1-Math.exp(-(dt||.016)*5),hy=A.s==='ride'?Math.max(0,h.g.position.y-Math.max(G.hAt(P.x,P.z),-.5)):0;A.cy+=(w*(.70*h.size+hy)-A.cy)*k;A.dist+=(w*(1.5+.9*sm(6,15,D.v))*h.size-A.dist)*(1-Math.exp(-(dt||.016)*2.4));A.fov+=((A.s==='ride'?9*sm(6,15.5,D.v):0)-A.fov)*(1-Math.exp(-(dt||.016)*1.8));
 if(!go)return;
 /* what is heard and thrown up by his hooves */
 if(A.s!=='fall'||1){const fl=HK.falls(h,dt),x=h.g.position.x,z=h.g.position.z,dc=Math.hypot(x-P.x,z-P.z);if(dc<45){const deep=G.hAt(x,z)<-.03,gr=deep?'water':G.under(x,z);for(const q of fl)if(!deep&&q.force*q.hard>.8&&D.v>5){h.n[(q.leg[0]==='F'?'HoofF.':'HoofB.')+q.leg[1]].getWorldPosition(_p);G.dust(_p.x,_p.z,gr==='road'?2:1,gr==='road'?.34:.22,gr==='road'?1.1:.8)}
   if(deep)for(const q of fl)if(snd&&dc<25)snd.play('wade',.4*q.force+.1,{vr:.08});if(snd)snd.step(h,dt,{ground:gr,gear:true,rider:A.s==='ride'})}}
 if(D.swim&&!A.sw){A.sw=1;if(snd)snd.play('plunge',.6)}else if(A.sw&&!D.swim){A.sw=0;if(snd)snd.play('pour',.4)}}
/* where the ground is under a man who stands beside him, against the level the horse stands on */
function foothold(){const k=h.size*1.56/1.64,w=A.s==='on'?1-sm(.5,1.05,A.t):sm(1.2,1.62,A.t);HK.ready(h,r);_p.set(.60*k,0,.06*k);h.tilt.localToWorld(_p);r.g.position.y=w*lim(G.hAt(_p.x,_p.z)-_p.y,-.45,.45)/h.g.scale.x}
const pV=()=>new T.Vector3();let _p=null,_q=null;
async function bringSnd(){if(snd||sndQ)return;const q=G.SFX.own&&G.SFX.own();if(!q)return;sndQ=1;try{const ab=await(await fetch('hs/snd.mp3')).arrayBuffer(),b=await new Promise((ok,no)=>q.ctx.decodeAudioData(ab,ok,no));snd=HK.sounds(q.ctx,b,{takes:TAKES},q.out);if(A.callT>0&&A.callT<.7)snd.play('whistle',.62)}catch(e){console.warn('horse sounds',e);sndQ=0}}

/* ---------------------------------------------------------------- the button on the screen */
let B=null,bkey='';
const HEAD='M60.4 37.5 56.2 32.6 55.4 32.3 54.6 30.8 53.9 30.5 52.9 29 49.5 25.6 48.7 25.3 47.7 23.8 46.6 23.5 45.3 21.8 42.6 20.2 40.8 18.4 39.4 18.1 37.6 16.6 36.6 16.5 32.4 14.3 29.8 14.1 28.3 14.7 26.4 10.1 24 7.2 24 12.7 24.7 16.5 21.3 18.3 17 22.7 13.3 28.8 13.6 29.4 12.8 30.5 16.9 34.9 25.1 22.9 21.7 19.9 19.4 21.4 19 20.9 20.4 19.4 23 18.3 26.2 21 28.7 16.5 28.4 15.2 30.2 14.8 30.9 15.9 30.8 17.2 28.2 22 28.1 23.1 27 24 22.8 30.2 23 30.7 21.4 32.2 18.4 36.5 24 42.5 29 40.6 33 38.2 29.3 22.5 31 22 34.8 39.2 38.1 44.5 44.5 56.8 53.5 54.8 62 38.7ZM3.2 43.7 2.1 47.1 2.3 50.6 3.5 52.4 6.9 53.4 8.8 53.1 10.3 52 12 49.4 11.2 49.6 9.9 48.9 9.1 47.7 9.1 46.1 9.9 44.8 11.3 44.1 11.3 43.6 15.5 36.9 11.4 32.5ZM17.9 44.7 21.6 43.3 17 38.5 13.2 44.6 13.9 45.3 14.2 47.2ZM13 46.7 12.8 46 11.5 45.4 10.4 46.5 10.4 47.3 11.5 48.2 12.2 48.1ZM12.2 47.4 11.4 47.6 10.8 47 11.3 46 12.4 46.3Z';
const CSS=`#hrs{display:none;right:var(--skl)!important;bottom:calc(var(--skB) + var(--skb) + var(--sk)*3 + var(--skg)*4)!important;width:var(--sk)!important;height:var(--sk)!important;border-color:#d9b871!important;color:#f3dfae!important;background:rgba(34,26,16,.80)!important;z-index:2;transition:right .28s,bottom .28s,width .28s,height .28s,opacity .2s}
#hrs.on{display:block}#hrs svg{width:78%;height:78%;display:block;margin:0 auto}#hrs.no{opacity:.45}#hrs i{position:absolute;right:-1px;bottom:-1px;width:20px;height:20px;border-radius:50%;background:#1a1610;border:1.5px solid #d9b871;display:none}#hrs i svg{width:12px;height:12px;margin:2.5px auto}
html.riding #hrs i{display:block}html.riding:not(.ridefight) #cbtn .sk,html.riding:not(.ridefight) #bsw{display:none!important}
html.riding:not(.ridefight) #hrs{right:var(--skr)!important;bottom:var(--skB)!important;width:calc(var(--skb)*1.14)!important;height:calc(var(--skb)*1.14)!important}
html.riding #hrs.new{animation:hrsn 1.2s ease-in-out 3}@keyframes hrsn{50%{box-shadow:0 0 0 7px rgba(217,184,113,.35)}}
@media (orientation:landscape){html.mob #hrs{right:calc(var(--ar,0px) + 262px*var(--a,1))!important;bottom:calc(14px*var(--a,1))!important;width:calc(52px*var(--a,1))!important;height:calc(52px*var(--a,1))!important}html.mob.riding:not(.ridefight) #hrs{right:calc(var(--ar,0px) + 16px*var(--a,1))!important;bottom:calc(16px*var(--a,1))!important;width:calc(74px*var(--a,1))!important;height:calc(74px*var(--a,1))!important}}
html.hc #cbtn #hrs:not(#_){right:calc(var(--r) + 186px)!important;bottom:calc(var(--b) + 90px)!important;width:var(--bs)!important;height:var(--bs)!important;padding:0!important;border:1.5px solid var(--ln)!important;border-radius:50%!important;color:var(--gd)!important;background:radial-gradient(circle at 50% 30%,rgba(64,52,34,.72),rgba(14,11,7,.78) 78%)!important;box-shadow:0 1px 5px rgba(0,0,0,.45),inset 0 0 0 1px rgba(0,0,0,.35)!important;overflow:visible!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
html.hc #cbtn #hrs:not(#_)::before{content:'';position:absolute;inset:-5px;border-radius:50%}html.hc #cbtn #hrs i{right:-4px;bottom:-4px;width:16px;height:16px}html.hc #cbtn #hrs i svg{width:10px;height:10px;margin:1.6px auto}
html.hc.h3 #cbtn #hrs:not(#_){border-radius:9px!important}html.hc.h4 #cbtn #hrs:not(#_){background:rgba(14,11,7,.34)!important;border-width:1px!important}
@media (orientation:landscape) and (max-width:799px){html.hc #cbtn #hrs:not(#_){right:calc(var(--r) + 90px)!important}}@media (orientation:portrait) and (max-width:399px){html.hc #cbtn #hrs:not(#_){right:calc(var(--r) + 90px)!important}}`;
function button(){if(B)return;const s=document.createElement('style');s.textContent=CSS+PCSS;document.head.appendChild(s);B=document.createElement('button');B.id='hrs';B.type='button';B.setAttribute('aria-label','Your horse');B.innerHTML=`<svg viewBox="0 0 64 64" fill="currentColor"><path d="${HEAD}" fill-rule="evenodd"/></svg><i><svg viewBox="0 0 12 12" fill="none" stroke="#f3dfae" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 1.5v8M2.6 6.4 6 9.8l3.4-3.4"/></svg></i>`;const c=document.getElementById('cbtn');(c||document.body).appendChild(B);
 B.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();bringSnd();press()});addEventListener('keydown',e=>{if(e.key==='h'&&!/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName||'')&&!G.paused()){bringSnd();press()}})}
function btn(){if(!B)return;const o=own(),on=!!o&&!G.DG.on&&!G.SKM.on,no=on&&!up()&&G.CB.on,k=[on,no,A.s==='ride'].join();if(k===bkey)return;bkey=k;B.classList.toggle('on',on);B.classList.toggle('no',no);B.setAttribute('aria-label',A.s==='ride'?`Get off ${o&&o.n}`:`Whistle for ${o&&o.n}`)}
function hint(){const o=own();if(!o)return;if(!o.t){o.t=1;say(`Push the stick and <b>${o.n}</b> goes; push it all the way and he opens out into a gallop.<br><span style="font-size:14px">On a road he keeps to it by himself. Tap the horse to get off.</span>`,'quest')}
 bringSnd()}

/* ---------------------------------------------------------------- what the world tells him */
function start(g){G=g;T=g.T;P=g.P;HK=HorseKit(T);_p=pV();_q=new T.Quaternion();button();if(own())setTimeout(()=>{make().catch(()=>{})},2500)}
/* the hero has been set down somewhere else at once: his horse comes along */
function moved(){if(!h||!own())return;if(up())drop();const was=false;A.s='none';h.g.visible=false;if(was&&!G.DG.on&&!G.SKM.on)setTimeout(()=>{if(up()||A.s!=='none'||G.DG.on)return;let q=null;const L=rails(P.x,P.z,20);for(let i=0;i<60&&!q;i++){const a=rnd(0,TAU),d=rnd(4.5,9),x=P.x+Math.sin(a)*d,z=P.z+Math.cos(a)*d;if(clear(x,z)&&path(x,z,P.x,P.z)<.2&&!across(x,z,P.x,P.z,L))q=[x,z]}if(q){put(q[0],q[1],rnd(0,TAU));A.s='out';A.m='stand';A.mt=5}},60)}
/* a tap on an enemy from the saddle, where he may not fight from it: he gets off, and fights on foot */
function tapped(e){if(A.s==='ride'&&!fights()&&e&&!A.halt)off()}
/* the ground under his hooves holds him: nobody walks through a standing horse */
function body(x,z,rad){if(A.s!=='out'||!h||!h.g.visible)return null;const p=h.g.position,a=h.g.rotation.y,fx=Math.sin(a),fz=Math.cos(a),dx=x-p.x,dz=z-p.z;if(dx*dx+dz*dz>9)return null;const al=lim(dx*fx+dz*fz,-.75*h.size,.85*h.size),qx=p.x+fx*al,qz=p.z+fz*al,ex=x-qx,ez=z-qz,d=Math.hypot(ex,ez),R=.40*h.size+rad;if(d>=R||d<1e-4)return null;return[qx+ex/d*R,qz+ez/d*R]}
/* a mark for him on the small map: where he stands, when he is not under you */
const at=()=>h&&A.s==='out'&&h.g.visible?[h.g.position.x,h.g.position.z]:null;
/* ---------------------------------------------------------------- the other players: what they are told of my horse, and theirs as I see them
   One short list goes with every message, or 0 when I have no horse out:
   [pony, coat, cloth, bags, in the saddle (0 nobody, 1 riding, 2 getting on or off), x, y, z in centimetres, the way he faces and his turning in thousandths, his speed in centimetres a second, which pace, how far through its stride of 250, leaps so far]
   Each page draws the horse itself, in step with the sender's, and seats the rider itself, so that the two never drift apart */
const CI={horse:COATS.horse.map(c=>c[0]),pony:COATS.pony.map(c=>c[0])},LI=CLOTHS.map(c=>c[0]),paces=x=>x._cl||(x._cl=Object.keys(x.M.clips)),stride=x=>{const a=x.A[x.cur];return a?((a.time/a.getClip().duration)%1+1)%1:0};
const seat=()=>up()&&A.s!=='fall'&&r?r.g:null;
function tell(p){const o=own();if(!o||!h||A.s==='none'||!h.g.visible){p.hs=0;return}const g=h.g,q=g.position,D=h.D||{v:0,w:0},rid=seat()?A.s==='ride'?1:2:0,n=Math.round;if(h.leap&&h.leap!==A.lp&&(h.leap.on||h.leap.wait<.55)){A.lp=h.leap;A.lc=((A.lc||0)+1)%10}
 p.hs=[o.a==='pony'?1:0,Math.max(0,CI[o.a].indexOf(o.c)),Math.max(0,LI.indexOf(o.cl)),o.pk?1:0,rid,n(q.x*100),n(q.y*100),n(q.z*100),n(wrap(g.rotation.y)*1000),n(D.w*1000),n(D.v*100),Math.max(0,paces(h).indexOf(h.cur)),n(stride(h)*250),A.lc||0];
 if(rid){p.x=p.hs[5];p.y=n((q.y+h.tilt.position.y*g.scale.x+r.g.position.y*g.scale.x)*100);p.z=p.hs[7];p.f=p.hs[8];p.a=n(h.tilt.rotation.x*1000);p.h=1;p.k=0;p.g=G.mask(r.g.userData)}}
/* (what another page sent is not trusted: numbers only, each kept within its bounds. It is kept with the pose it came with) */
function heard(e,v){const L_=e.S[e.S.length-1];if(!L_||'hs' in L_)return;L_.hs=null;if(!Array.isArray(v)||v.length!==14||v.some(n=>typeof n!=='number'||!isFinite(n)))return;const c=(i,a,b)=>lim(v[i],a,b),a=v[0]?'pony':'horse';L_.hs={a,c:CI[a][c(1,0,CI[a].length-1)|0],cl:LI[c(2,0,LI.length-1)|0],pk:v[3]?1:0,rid:c(4,0,2)|0,x:c(5,-5e6,5e6)/100,y:c(6,-5e5,5e5)/100,z:c(7,-5e6,5e6)/100,f:c(8,-7e3,7e3)/1000,w:c(9,-3e3,3e3)/1000,v:c(10,0,2500)/100,ci:c(11,0,99)|0,ph:c(12,0,250)/250,lc:c(13,0,9)|0}}
/* another player's figure has just been made: its bones are at rest now, and only now */
function born(e){const g=e.fig;if(!g)return;const B={};for(const q in g.userData.bones)B[q]=g.userData.bones[q];e.hr={g,B,cape:g.userData.capeB||null};HK.rest(e.hr)}
function down(e){const f=e.fig,q=e.hr;if(f&&q&&f.parent&&f.parent!==G.scene){G.scene.add(f);f.scale.setScalar(q.s0||f.scale.x*1.05)}}
function other(e,rt){const Sn=e.S;let a=Sn[0],b=null;for(let i=Sn.length-1;i>=0;i--)if(Sn[i].t<=rt){a=Sn[i];b=Sn[i+1]||null;break}
 const q=a&&a.hs;if(!q||!e.fig||!e.hr){gone(e);return}const K=KITD[q.a];if(!K||!K.D){if(!K)need(q.a).catch(()=>{});return}if(q.cl&&!K.cl[q.cl]){if(!K['w'+q.cl]){K['w'+q.cl]=1;K.cloth(q.cl).catch(()=>{})}return}
 let o=e.hk;if(!o||o.a!==q.a){gone(e,1);const x=HK.horse(K.mv);x.g.scale.setScalar(1.05);x.g.rotation.order='YXZ';x.grip=RULE.grip;x.wade=1.9;G.scene.add(x.g);HK.fresh(x);o=e.hk={a:q.a,h:x,key:'',l:-1,t:rt,lc:q.lc};x.g.position.set(q.x,q.y,q.z);x.g.rotation.y=q.f}
 const x=o.h,g=x.g,d=Math.hypot(q.x-P.x,q.z-P.z),l=d<(o.l===1?26:22)?1:2,key=[q.c,q.cl,q.pk,q.rid===1].join(),dt=lim((rt-o.t)/1000,0,.05);o.t=rt;if(!G.other)G.other=G.charMat();if(key!==o.key||l!==o.l){o.key=key;o.l=l;dress(q,{held:q.rid===1},l,x,G.other)}
 const n=b&&b.hs||q,k=n===q?0:lim((rt-a.t)/Math.max(1,b.t-a.t),0,1),X=lerp(q.x,n.x,k),Y=lerp(q.y,n.y,k),Z=lerp(q.z,n.z,k),F=q.f+wrap(n.f-q.f)*k,v=lerp(q.v,n.v,k);
 if(!g.visible||Math.hypot(X-g.position.x,Z-g.position.z)>9){HK.fresh(x);x.D=null}g.visible=true;g.position.set(X,Y,Z);g.rotation.y=F;const D=x.D||(x.D={v,w:0,i:0,since:9});D.v=v;
 if(q.lc!==o.lc){o.lc=q.lc;if(/^(canter|gallop|race)/.test(x.cur||''))HK.leap(x,0);else if(!x.leap)standing(x,'')}
 HK.drive(x,dt,{v,turn:lim(q.w*Math.max(v,.6)/RULE.grip,-1,1)},land,water);g.position.set(X,Y,Z);g.rotation.y=F;
 /* in step with the horse on his own page */
 if(paces(x)[q.ci]===x.cur&&v>.3&&x.A[x.cur]){const p=n.ci===q.ci?q.ph+((n.ph-q.ph+1.5)%1-.5)*k:q.ph,er=((p-stride(x)+1.5)%1+1)%1-.5,A_=x.A[x.cur];A_.time=((A_.time+er*A_.getClip().duration*(1-Math.exp(-dt*7)))%A_.getClip().duration+A_.getClip().duration)%A_.getClip().duration}
 const h_=.98*x.size;if(q.rid===1){HK.ready(x,e.hr);e.fig.position.set(0,0,0);e.fig.rotation.set(0,0,0);const A_=x.A[x.cur];HK.ride(x,e.hr,A_?stride(x):0,rt/1000%3600,HK.blend(x))}else down(e);
 if(q.rid){if(e.lab)e.lab.position.y+=h_;if(e.bub)e.bub.position.y+=h_}g.updateMatrixWorld(true)}
function gone(e,all){down(e);const o=e.hk;if(!o)return;o.h.g.visible=false;if(all){G.scene.remove(o.h.g);e.hk=null}}
/* ---------------------------------------------------------------- the stable's page: "Your horse"
   Choosing him (once, free), his name, coat, saddle and cloth. Coats and cloths that have to be earned are shown with what earns them */
const ui={k:null,d:null,note:'',V:null,view:0},word=()=>forWhom()==='pony'?'pony':'horse',Word=()=>forWhom()==='pony'?'Pony':'Horse',ROM=['','I','II','III','IV','V','VI','VII','VIII'];
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clean=t=>String(t||'').replace(/[^\p{L}\p{M} '’-]/gu,'').replace(/\s+/g,' ').trim().slice(0,16);
const bookDone=b=>{try{return dBooks(b)}catch(e){return false}},deedDone=z=>!!(S.dd&&S.dd['z'+z+'_x']);
const coatOpen=c=>!c[2]||bookDone(c[2]),clothOpen=c=>!c[2]||deedDone(c[2]);
function whyCoat(c){return`<b>${c[1]}</b>: finish Book ${ROM[c[2]]} of the Epic.`}
function whyCloth(c){let n='';try{const L=LMK.filter(l=>l.reg===c[2]);n=` (${L.filter(lmHas).length} of ${L.length} found)`}catch(e){}return`<b>${c[1]}</b>: find every landmark of the ${c[1]}${n}.`}
function tabs(i){return`<div class="trtabs" id="hstabs"><button type="button" class="${i?'':'on'}" data-t="0">Ride to a stable</button><button type="button" class="${i?'on':''}" data-t="1">Your ${own()?own().a:word()}</button></div>`}
function tabsOn(k){const el=document.getElementById('hstabs');if(el)el.querySelectorAll('button').forEach(b=>b.onclick=()=>{ui.on=+b.dataset.t;try{SFX.pick&&SFX.pick()}catch(e){}if(!ui.on){try{W3.charOff()}catch(e){}ui.d=null}drawStable(k)})}
/* the first horse: what is on the page before he is taken */
function draft(){const a=forWhom(),C=COATS[a];return{a,n:NAMES[Math.floor(Math.random()*NAMES.length)],c:C[Math.floor(Math.random()*4)][0],cl:'plain',pk:0}}
const pic=(q,k)=>{const K=KITD[q.a],p=K&&K.C&&K.C.pics&&K.C.pics[k];return p?`background-image:url(${p})`:''};
function page(k){const N=NPC[k],el=document.getElementById('shop'),o=own(),low=S.lvl<RULE.level;if(!o&&!low&&!ui.d)ui.d=draft();const q=o||ui.d;
 let t=`<div class="trwin hsw"><div class="trhd">${trBadge('stable')}<div class="trti"><h3>${N.n.replace('Stable-master ','')}</h3><small>Stables · ${LOC[N.at].n}</small></div><span id="shopx" role="button" aria-label="Close">×</span></div>${tabs(1)}<div class="trmain">`;
 if(low&&!o)t+=`<div class="trbody"><div class="hsv" id="hsv"></div><div class="trnote hsbig">“You have the legs for it, but not yet the seat. Come back when you are level ${RULE.level}, and there will be a ${word()} here for you.”</div></div><div class="trft"><div class="trhint">You are level ${S.lvl}.</div></div>`;
 else{const C=COATS[q.a];t+=`<div class="trbody hs2c"><div class="hs1"><div class="hsv" id="hsv"></div>
  <div class="hsn"><input id="hsn" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" value="${esc(q.n)}" aria-label="His name"><button type="button" id="hsd" aria-label="Another name"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 6.2M20 5v6h-6"/></svg></button></div></div><div class="hs2">
  <h4>Coat</h4><div class="hsr">${C.map(c=>`<button type="button" class="hsp${q.c===c[0]?' on':''}${coatOpen(c)?'':' no'}" data-c="${c[0]}"><i style="${pic(q,'c:'+c[0])}"></i><span>${c[1]}</span></button>`).join('')}</div>
  <h4>Saddle cloth</h4><div class="hsr">${CLOTHS.map(c=>`<button type="button" class="hsp${q.cl===c[0]?' on':''}${clothOpen(c)?'':' no'}" data-l="${c[0]}"><i style="${pic(q,'l:'+c[0])}"></i><span>${c[1]}</span></button>`).join('')}</div>
  <div class="hsk"><span>Bags and blanket roll</span><button type="button" id="hsb" role="switch" aria-checked="${!!q.pk}" class="${q.pk?'on':''}"><i></i></button></div>
  <div class="trnote" id="hsx">${o?'Change what you like, as often as you like. It costs nothing.':'He costs you nothing, and he is yours for good.'}</div></div></div>
  <div class="trft">${o?`<div class="trhint">${ui.note||`Tap the horse on your screen and ${esc(q.n)} comes to your whistle, wherever you are.`}</div>`:`<div class="trsel"><div><b id="hst">${esc(q.n)}</b><small${ui.note?' class="hswhy"':''}>${ui.note||`${C.find(c=>c[0]===q.c)[1]} ${q.a}`}</small></div></div><div class="trgo"><button type="button" id="trdo">He is the one</button></div>`}</div>`}
 el.innerHTML=t+'</div></div>';ui.k=k;document.getElementById('shopx').onclick=()=>closeBook();tabsOn(k);
 const at=document.getElementById('hsv');if(at){at.appendChild(ui.wait||(ui.wait=Object.assign(document.createElement('small'),{textContent:'Leading him out…'})));G.horseOn(at);sight(q||{a:forWhom(),c:forWhom()==='pony'?'brown':'bay',cl:'plain',pk:0})}
 if(!q)return;const bodyOf=()=>{const m=el.querySelector('.hs2');return m&&m.scrollHeight>m.clientHeight+2&&getComputedStyle(m).overflowY==='auto'?m:el.querySelector('.trbody')},body=bodyOf(),again=n=>{ui.note=n||'';const y=body.scrollTop,r=[...el.querySelectorAll('.hsr')].map(e=>e.scrollLeft);page(k);bodyOf().scrollTop=y;el.querySelectorAll('.hsr').forEach((e,i)=>e.scrollLeft=r[i])},keep=()=>{if(o){made==='x';save();make().catch(()=>{});btn()}},pick=()=>{try{SFX.pick&&SFX.pick()}catch(e){}};
 el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const c=COATS[q.a].find(c=>c[0]===b.dataset.c);if(!coatOpen(c))return again(whyCoat(c));q.c=c[0];pick();keep();again()});
 el.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const c=CLOTHS.find(c=>c[0]===b.dataset.l);if(!clothOpen(c))return again(whyCloth(c));q.cl=c[0];pick();keep();again()});
 document.getElementById('hsb').onclick=()=>{q.pk=q.pk?0:1;pick();keep();again()};
 const inp=document.getElementById('hsn'),named=()=>{const v=clean(inp.value);if(v){q.n=v;if(o){save();bkey=''}}inp.value=q.n;const h=document.getElementById('hst');if(h)h.textContent=q.n};inp.onchange=named;inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')inp.blur()};
 document.getElementById('hsd').onclick=()=>{let n=q.n;while(n===q.n)n=NAMES[Math.floor(Math.random()*NAMES.length)];inp.value=n;named();pick()};
 const go=document.getElementById('trdo');if(go)go.onclick=()=>{named();take(q,k)}}
/* he is yours */
function take(q,k){S.horse={a:q.a,n:q.n,c:q.c,cl:q.cl,pk:q.pk,d:typeof day==='function'?day():0};ui.d=null;ui.note='';ui.on=0;try{SFX.quest()}catch(e){}try{chron(`${q.n}, a ${COATS[q.a].find(c=>c[0]===q.c)[1].toLowerCase()} ${q.a}, is yours.`)}catch(e){}save();closeBook();bkey='';say(`Stand still, and let <b>${esc(q.n)}</b> come to you.`,'note');
 make().then(()=>{if(up()||G.DG.on)return;const a=ledOut(P.x,P.z);put(a[0],a[1],Math.atan2(P.x-a[0],P.z-a[1]));A.s='out';A.m='meet';A.mt=0;A.sn=0;A.want=0;h.C=null}).catch(()=>{})}
/* his picture: he stands and turns; a finger turns him */
async function sight(q){const id=++ui.view;try{const K=await need(q.a);await K.cloth(q.cl);if(id!==ui.view)return;let V=ui.V;if(!V||V.a!==q.a){const o=new T.Group(),x=HK.horse(K.mv);o.add(x.g);x.g.scale.setScalar(1.05);const c=document.createElement('canvas');c.width=c.height=64;const y=c.getContext('2d'),gr=y.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(12,8,3,.80)');gr.addColorStop(.45,'rgba(12,8,3,.46)');gr.addColorStop(1,'rgba(12,8,3,0)');y.fillStyle=gr;y.fillRect(0,0,64,64);const m=new T.Mesh(new T.PlaneGeometry(1.35*x.size,2.9*x.size),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(0,.004,.05);o.add(m);V=ui.V={a:q.a,o,h:x,t:0}}V.q=Object.assign({},q);V.new=1;
  if(ui.wait&&ui.wait.parentNode)ui.wait.remove();if(ui.k&&!document.querySelector('.hsp i[style*=url]')&&K.C.pics){const y=document.querySelector('#shop .trbody');document.querySelectorAll('#shop [data-c] i').forEach(i=>i.style.cssText=pic(q,'c:'+i.parentNode.dataset.c));document.querySelectorAll('#shop [data-l] i').forEach(i=>i.style.cssText=pic(q,'l:'+i.parentNode.dataset.l))}}catch(e){if(ui.wait)ui.wait.textContent='He cannot be shown just now.'}}
function view(CV,now){const V=ui.V;if(!V){CV.r.render(CV.scene,CV.cam);return}if(V.o.parent!==CV.scene){CV.scene.add(V.o);CV.trot=CV.rot=-.95}V.o.visible=true;if(V.new){V.new=0;dress(V.q,{held:false,bare:V.q.cl===''&&false},0,V.h,CV.mat);if(!V.h.cur)HK.fresh(V.h)}
 const dt=Math.min(.05,(now-(CV.last||now))/1000);CV.last=now;V.t+=dt;if(V.t>7){V.t=0;HK.nod(V.h,'toss',{power:.55})}
 HK.run(V.h,dt);HK.steer(V.h,dt,{v:0,w:0});if(!CV.drag)CV.trot+=dt*.16;CV.rot+=(CV.trot-CV.rot)*.15;V.o.rotation.y=CV.rot;
 const s=V.h.size*1.05,tn=Math.tan(CV.cam.fov*Math.PI/360),d=Math.max(1.22*s/tn,1.40*s/(tn*CV.cam.aspect))+.90*s;CV.cam.position.set(0,1.42*s,d);CV.cam.lookAt(0,1.03*s,0);CV.r.render(CV.scene,CV.cam);V.o.visible=false}
/* level 10: a rider brings word; whoever is past it already hears it when he comes back into the game */
function quest(){if(typeof S==='undefined'||!S||S.horse||S.lvl<RULE.level||typeof QUESTS==='undefined'||!QUESTS.ownhorse||S.q.ownhorse)return;qStart(QUESTS.ownhorse)}
const PCSS=`.hsw .hsv{position:sticky;top:-2px;z-index:2;box-shadow:0 3px 8px rgba(0,0,0,.16);height:clamp(170px,27.5vh,330px);margin:0 -2px 8px;border-radius:12px;overflow:hidden;border:1px solid var(--line);background:#1e1a13 radial-gradient(ellipse at 50% 86%,#786848,#3a3224 46%,#1e1a13 88%)}.hsw .trsel small.hswhy{white-space:normal;color:var(--acc,#7c3a1c);line-height:1.3}.hsw .trsel small.hswhy b{display:inline;font:inherit;font-weight:700;color:inherit}
.hsw .hsv canvas{display:block;width:100%!important;height:100%!important;min-height:0!important;max-height:none!important;aspect-ratio:auto!important}
.hsw .hsv small{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#d8c69a;font-size:15px}
.hsw h4{font-family:'IM Fell English SC',Georgia,serif;font-weight:400;font-size:17px;color:var(--acc);margin:10px 2px 5px}.hsn{display:flex;gap:8px;align-items:center}.hsn input{flex:1;min-width:0;font:400 21px 'IM Fell English SC',Georgia,serif;letter-spacing:.03em;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:9px;padding:7px 12px;height:46px;box-sizing:border-box}.hsn button{width:46px;height:46px;border-radius:9px;border:1px solid var(--line);background:var(--bg);color:var(--acc);padding:0;cursor:pointer}.hsn button svg{width:22px;height:22px;display:block;margin:0 auto}
.hsr{display:flex;gap:7px;overflow-x:auto;padding:2px 2px 6px;-webkit-overflow-scrolling:touch;scrollbar-width:none}.hsr::-webkit-scrollbar{display:none}.hsp{flex:none;width:74px;padding:0 0 4px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);font:inherit;font-size:12.5px;line-height:1.1;cursor:pointer;overflow:hidden;position:relative}.hsp i{display:block;height:58px;background:#4a4232 center/cover no-repeat;margin-bottom:4px}.hsp.on{border-color:#d9a020;box-shadow:0 0 0 2px rgba(217,160,32,.6)}.hsp.no i{filter:grayscale(.75) brightness(.62)}.hsp.no span{opacity:.62}
.hsp.no::after{content:'';position:absolute;right:5px;top:36px;width:17px;height:17px;border-radius:50%;background:rgba(20,16,10,.88) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23e8cf94' stroke-width='2.6'%3E%3Crect x='6' y='11' width='12' height='8' rx='1.5' fill='%23e8cf94'/%3E%3Cpath d='M8.5 11V8.5a3.5 3.5 0 0 1 7 0V11'/%3E%3C/svg%3E") center/13px no-repeat}
.hsk{display:flex;align-items:center;justify-content:space-between;padding:8px 2px 6px;font-size:15.5px;color:var(--ink)}.hsk button{width:50px;height:29px;border-radius:15px;border:1px solid var(--line);background:rgba(0,0,0,.18);position:relative;padding:0;cursor:pointer;transition:background .15s}.hsk button i{position:absolute;left:3px;top:3px;width:21px;height:21px;border-radius:50%;background:var(--panel,#fff);box-shadow:0 1px 3px rgba(0,0,0,.4);transition:left .15s}.hsk button.on{background:#8a6a2a}.hsk button.on i{left:24px}#hsx b{color:var(--ink)}.hsbig{font-size:16px!important;line-height:1.45!important;margin-top:12px!important}
@media (orientation:landscape){.hsw .hsv{height:clamp(140px,48vh,330px)}}@media (orientation:landscape) and (max-height:540px){.hsw .trbody.hs2c{display:flex;gap:12px;overflow:hidden;padding-bottom:8px}.hsw .hs1{flex:1.12;min-width:0;display:flex;flex-direction:column}.hsw .hs1 .hsv{position:relative;top:0;flex:1;height:auto;min-height:110px}.hsw .hs2{flex:1;min-width:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}.hsw .hs2 h4:first-child{margin-top:0}.hsw .hs2 .hsr{flex-wrap:wrap;overflow:visible}.hsw .trft{width:26%}}`;

const mark=g=>{const q=mark.p||(mark.p=new Path2D(HEAD));g.save();g.scale(.40,.40);g.translate(-32,-32);g.lineWidth=9;g.lineJoin='round';g.strokeStyle='rgba(20,14,8,.9)';g.stroke(q);g.fillStyle='#f0d9a0';g.fill(q,'evenodd');g.restore()};
/* should anything ever go wrong in here, the game goes on without the horse, and he can be whistled for again */
let bad=0;const safe=(f,no)=>(...a)=>{try{return f(...a)}catch(e){if(!bad++)console.error('horse',e);try{A.s='none';A.halt=0;A.todo=null;A.snap=null;A.bl=0;if(r&&r.g.parent)r.g.parent.remove(r.g);if(r)r.off=null;if(h){h.g.visible=false;HK.fresh(h)}const p=G.player();if(p)p.visible=true;show(false)}catch(e){}return no}};
return{RULE,COATS,CLOTHS,ears:bringSnd,seat,tell:safe(tell),heard,born:e=>{try{born(e)}catch(x){e.hr=null}},down,other:(e,t)=>{try{other(e,t)}catch(x){console.warn('horse',x);e.hr=null;gone(e,1)}},gone,mark,view:safe(view),tabs,tabsOn,page,quest,get tab(){return ui.on},set tab(v){ui.on=v},start,step:safe(step,0),after:safe(after),press,get bad(){return bad},off,drop,moved,hit,tapped,body,at,own,fights,make,mount,thrown,
 get up(){return up()},get riding(){return A.s==='ride'},get cy(){return A.cy},get far(){return A.dist},get fov(){return A.fov},get tilt(){return A.tilt||0},get v(){return A.v},dirty(){rkey='';if(A.s==='ride'||A.s==='on'){const f=r;rider();if(f!==r&&A.s==='ride')HK.hand(f,r)}},
 dbg:{A,get G(){return G},get h(){return h},get r(){return r},get HK(){return HK},get K(){return KITD},shut,solid,steep,road,wish,comesFrom,put,path,get rails(){return railsN},get snd(){return snd},need,dress,snap}}
})();
