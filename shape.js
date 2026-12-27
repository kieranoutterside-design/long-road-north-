/* shape.js — v11.26: the shaping of bodies, for the page and for the helper beside it.
   The page (world.js) calls LRSHAPE for the finish of a figure of the new make: its smooth and soft normals, the welding of its corners and the shade
   baked into its colours. The same file runs again in a helper of its own (a Worker), which shapes the people and the foes you are about to meet
   while the game goes on; what it hands back is, number for number, what the page would have made. Without a helper the page shapes them itself. */
var LRSHAPE=(function(){"use strict";
/* corners that share a place (to 0.4 mm), gathered: id[v] the place of corner v, L the corners place by place in the order they come, S where each place's run starts */
function places(P){const nv=P.length/3;let cap=16;while(cap<nv*1.6)cap<<=1;const M=cap-1,HT=new Int32Array(cap).fill(-1),HK=new Float64Array(nv),id=new Int32Array(nv);let nb=0;
 for(let v=0;v<nv;v++){const a=Math.round((P[v*3]+2)*2500),b=Math.round((P[v*3+1]+.5)*2500),c=Math.round((P[v*3+2]+2)*2500),k=a+b*16384+c*268435456;let h=(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791))&M,q;
  for(;;){q=HT[h];if(q<0){q=nb++;HT[h]=q;HK[q]=k;break}if(HK[q]===k)break;h=(h+1)&M}id[v]=q}
 const S=new Int32Array(nb+1),L=new Int32Array(nv);for(let v=0;v<nv;v++)S[id[v]+1]++;for(let q=0;q<nb;q++)S[q+1]+=S[q];const at=S.slice(0,nb);for(let v=0;v<nv;v++)L[at[id[v]]++]=v;return{id,S,L,nb}}
function lpNrm(P,flat,QP,MA_,SM_,pl){const nv=P.length/3,nf=nv/3,FN=new Float32Array(nf*3),N=new Float32Array(nv*3);
 for(let f=0;f<nf;f++){const a=f*9,ux=P[a+3]-P[a],uy=P[a+4]-P[a+1],uz=P[a+5]-P[a+2],vx=P[a+6]-P[a],vy=P[a+7]-P[a+1],vz=P[a+8]-P[a+2];FN[f*3]=uy*vz-uz*vy;FN[f*3+1]=uz*vx-ux*vz;FN[f*3+2]=ux*vy-uy*vx}
 /* two triangles laid as one four-sided face are lit as one face */
 if(flat&&QP)for(const f of QP)for(let q=0;q<3;q++){const v=FN[f*3+q]+FN[f*3+3+q];FN[f*3+q]=v;FN[f*3+3+q]=v}
 const FL=new Float64Array(nf);for(let f=0;f<nf;f++){const x=FN[f*3],y=FN[f*3+1],z=FN[f*3+2];FL[f]=Math.sqrt(x*x+y*y+z*z)||1}
 if(flat){for(let f=0;f<nf;f++){const x=FN[f*3]/FL[f],y=FN[f*3+1]/FL[f],z=FN[f*3+2]/FL[f];for(let c=0;c<3;c++){const o=(f*3+c)*3;N[o]=x;N[o+1]=y;N[o+2]=z}}return N}
 const{id,S,L}=pl||places(P);
 /* hair keeps a crisper edge between its strand planes than skin and cloth do */
 for(let v=0;v<nv;v++){const f=v/3|0,ax=FN[f*3],ay=FN[f*3+1],az=FN[f*3+2],al=FL[f],gv=SM_?SM_[v]:0,m=MA_?MA_[v]:0,th=SM_&&gv<0?.985:SM_&&gv?.45:MA_&&m===14?.86:MA_&&m>12.5&&m<13.5?.74:.7;let x=0,y=0,z=0;
  for(let p=S[id[v]],pe=S[id[v]+1];p<pe;p++){const u=L[p],g=u/3|0,bx=FN[g*3],by=FN[g*3+1],bz=FN[g*3+2];if(gv>1&&SM_[u]>1&&SM_[u]!==gv)continue; /* v10.17: two plates of the body meet in a crisp edge, however shallow the turn */
   if((ax*bx+ay*by+az*bz)/(al*FL[g])>th){x+=bx;y+=by;z+=bz}}
  const d=Math.sqrt(x*x+y*y+z*z)||1;N[v*3]=x/d;N[v*3+1]=y/d;N[v*3+2]=z/d}
 return N}
/* soft facets: a face keeps its own plane and turns a little toward its neighbours, by what it is made of */
function lp2Soft(P,N,MA,pl){const nv=P.length/3,O=new Float32Array(nv*3),A=new Float32Array(nv/3),{id,S,L}=pl||places(P);
 for(let f=0;f<nv/3;f++){const a=f*9,ux=P[a+3]-P[a],uy=P[a+4]-P[a+1],uz=P[a+5]-P[a+2],vx=P[a+6]-P[a],vy=P[a+7]-P[a+1],vz=P[a+8]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;A[f]=Math.sqrt(x*x+y*y+z*z)}
 for(let v=0;v<nv;v++){const ax=N[v*3],ay=N[v*3+1],az=N[v*3+2],mt_=MA[v];let x=0,y=0,z=0;for(let p=S[id[v]],pe=S[id[v]+1];p<pe;p++){const u=L[p],bx=N[u*3],by=N[u*3+1],bz=N[u*3+2],d=ax*bx+ay*by+az*bz;if(d>.26&&Math.abs(MA[u]-mt_)<.6){const w_=A[u/3|0];x+=bx*w_;y+=by*w_;z+=bz*w_}}
  const m=Math.sqrt(x*x+y*y+z*z)||1,bb=mt_>14.5&&mt_<15.5?0:mt_<.5?.42:mt_>11.5&&mt_<12.5?.42:mt_>10.5&&mt_<11.5?.68:mt_>13.5&&mt_<14.5?.38:.25,nx=ax*(1-bb)+x/m*bb,ny=ay*(1-bb)+y/m*bb,nz=az*(1-bb)+z/m*bb,n=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;O[v*3]=nx/n;O[v*3+1]=ny/n;O[v*3+2]=nz/n}
 return O}
/* corners alike in every way (place, look, bones, the way they face) become one */
function lpWeld(P,N,C_,SI,SW,MA,all4,pl){const nv=P.length/3,{id,nb}=pl||places(P),ix=new Uint32Array(nv),at=new Uint32Array(nv),keep=[],HD=new Int32Array(nb).fill(-1),TL=new Int32Array(nb),NX=new Int32Array(nv).fill(-1);
 for(let v=0;v<nv;v++){const b=id[v],v3=v*3,v4=v*4,ma=MA[v],i0=SI[v4],i1=SI[v4+1],w0=SW[v4],n0=N[v3],n1=N[v3+1],n2=N[v3+2],c0=C_[v3],c1=C_[v3+1],c2=C_[v3+2];let h=-1;
  for(let u=HD[b];u>=0;u=NX[u]){const u3=u*3,u4=u*4;if(MA[u]===ma&&SI[u4]===i0&&SI[u4+1]===i1&&Math.abs(SW[u4]-w0)<.002&&(!all4||SI[u4+2]===SI[v4+2]&&SI[u4+3]===SI[v4+3]&&Math.abs(SW[u4+1]-SW[v4+1])<.002&&Math.abs(SW[u4+2]-SW[v4+2])<.002)&&Math.abs(N[u3]-n0)+Math.abs(N[u3+1]-n1)+Math.abs(N[u3+2]-n2)<.004&&Math.abs(C_[u3]-c0)+Math.abs(C_[u3+1]-c1)+Math.abs(C_[u3+2]-c2)<.004){h=u;break}}
  if(h<0){if(HD[b]<0)HD[b]=v;else NX[TL[b]]=v;TL[b]=v;at[v]=keep.length;ix[v]=keep.length;keep.push(v)}else ix[v]=at[h]}
 const n=keep.length,p=new Float32Array(n*3),nr=new Float32Array(n*3),c=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),ma=new Float32Array(n);
 for(let i=0;i<n;i++){const v=keep[i];for(let q=0;q<3;q++){p[i*3+q]=P[v*3+q];nr[i*3+q]=N[v*3+q];c[i*3+q]=C_[v*3+q]}for(let q=0;q<4;q++){si[i*4+q]=SI[v*4+q];sw[i*4+q]=SW[v*4+q]}ma[i]=MA[v]}
 return{p,nr,c,si,sw,ma,ix:n<65536?new Uint16Array(ix):ix,keep}}
/* v10.29: a figure shades itself. Its faces are marked in a grid of cells 16 mm wide, and from each point rays are walked out through the grid.
   Rays about the face's own direction that soon meet another part of the figure darken the point (the fold of a collar, between arm and body).
   Rays up toward the sky that are stopped darken it more, by how squarely the face looks at them (under a pauldron, a hem, a helm's rim, a hood).
   The body, the head and solid shapes are shaded on their outer side. A thin shell (a skirt, a plate, a cloak) is seen from both sides and may be wound either
   way, so it takes the more open of its two sides. Returns the shade for each point (1 open .. about .35 closed in) and which side was taken. */
const AOKA=.6,AOKS=.64,AOD=(()=>{const D=[[0,0,1,1]],c1=.77,r1=.64,c2=.47,r2=.88;for(let k=0;k<4;k++){const a=k*1.5708;D.push([Math.cos(a)*r1,Math.sin(a)*r1,c1,.8]);const b=a+.7854;D.push([Math.cos(b)*r2,Math.sin(b)*r2,c2,.55])}return D})(),AOS=[.5,1.3,2.2,3.3,4.6],AOW=[1,.85,.66,.48,.3],
 SKD=(()=>{const D=[[0,1,0,1]];for(let k=0;k<4;k++){const a=k*1.5708+.7854;D.push([Math.cos(a)*.5,.866,Math.sin(a)*.5,.9]);const b=k*1.5708;D.push([Math.cos(b)*.743,.669,Math.sin(b)*.743,.7])}return D})(),SKS=[.6,1.5,2.5,3.6,4.8,6.2,7.8,9.6],SKW=[1,.95,.86,.75,.62,.48,.35,.22];
const fl=(A,q)=>Float64Array.from(A.map(d=>d[q])),D0=fl(AOD,0),D1=fl(AOD,1),D2=fl(AOD,2),D3=fl(AOD,3),K0=fl(SKD,0),K1=fl(SKD,1),K2=fl(SKD,2),K3=fl(SKD,3),FS=Float64Array.from(AOS),FW=Float64Array.from(AOW),GS=Float64Array.from(SKS),GW=Float64Array.from(SKW);
function lpAO(P,N,IX,TR_){const h=.016,ih=1/h,nv=P.length/3;let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;
 for(let i=0;i<nv*3;i+=3){const x=P[i],y=P[i+1],z=P[i+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}
 const pd=h*13;x0-=pd;y0-=pd;z0-=pd;x1+=pd;y1+=pd;z1+=pd;const nx=Math.ceil((x1-x0)*ih)+1,ny=Math.ceil((y1-y0)*ih)+1,nz=Math.ceil((z1-z0)*ih)+1,nxy=nx*ny;if(!(nx*ny*nz<6e6))return null;
 const O=new Uint8Array(nx*ny*nz);
 for(let t=0;t<IX.length;t+=3){const a=IX[t]*3,b=IX[t+1]*3,c=IX[t+2]*3,ax=P[a],ay=P[a+1],az=P[a+2],bx=P[b]-ax,by=P[b+1]-ay,bz=P[b+2]-az,cx=P[c]-ax,cy=P[c+1]-ay,cz=P[c+2]-az,
   e=Math.max(Math.abs(bx),Math.abs(by),Math.abs(bz),Math.abs(cx),Math.abs(cy),Math.abs(cz),Math.abs(bx-cx),Math.abs(by-cy),Math.abs(bz-cz)),n=Math.max(1,Math.ceil(e*ih*1.6));
  for(let i=0;i<=n;i++){const u=i/n;for(let j=0;j<=n-i;j++){const v=j/n;O[((ax+bx*u+cx*v-x0)*ih|0)+((ay+by*u+cy*v-y0)*ih|0)*nx+((az+bz*u+cz*v-z0)*ih|0)*nxy]=1}}}
 const nD=D0.length,nS=FS.length,nK=K0.length,nKS=GS.length;let wT=0;for(let k=0;k<nD;k++)wT+=D3[k];
 const near=(px,py,pz,ax,ay,az)=>{/* how closed in a point is, on the side its face looks to along (ax,ay,az) */
   let tx,ty,tz;if(Math.abs(ay)<.9){tx=az;ty=0;tz=-ax}else{tx=0;ty=-az;tz=ay}const tl=1/(Math.sqrt(tx*tx+ty*ty+tz*tz)||1);tx*=tl;ty*=tl;tz*=tl;const ux=ay*tz-az*ty,uy=az*tx-ax*tz,uz=ax*ty-ay*tx;let o=0;
   for(let k=0;k<nD;k++){const a=D0[k],b=D1[k],c=D2[k],dx=(tx*a+ux*b+ax*c)*h,dy=(ty*a+uy*b+ay*c)*h,dz=(tz*a+uz*b+az*c)*h;
    for(let q=0;q<nS;q++){const st=FS[q];if(O[((px+dx*st-x0)*ih|0)+((py+dy*st-y0)*ih|0)*nx+((pz+dz*st-z0)*ih|0)*nxy]!==0){o+=D3[k]*FW[q];break}}}
   return o/wT},
  sky=(px,py,pz,ax,ay,az)=>{/* how much of the sky a face is cut off from */
   let num=0,den=0;for(let k=0;k<nK;k++){const a=K0[k],b=K1[k],e=K2[k],c=ax*a+ay*b+az*e;if(c<.06)continue;const w=K3[k]*c,dx=a*h,dy=b*h,dz=e*h;den+=w;
    for(let q=0;q<nKS;q++){const st=GS[q];if(O[((px+dx*st-x0)*ih|0)+((py+dy*st-y0)*ih|0)*nx+((pz+dz*st-z0)*ih|0)*nxy]!==0){num+=w*GW[q];break}}}
   return den>1e-4?num/den*Math.min(1,den/.7):0};
 const A=new Float32Array(nv),SG=new Int8Array(nv),k0=h*1.4;
 for(let v=0;v<nv;v++){const px=P[v*3],py=P[v*3+1],pz=P[v*3+2],ax=N[v*3],ay=N[v*3+1],az=N[v*3+2];
  let o=near(px+ax*k0,py+ay*k0,pz+az*k0,ax,ay,az),sg=1;if(TR_&&!TR_[v]){const o2=near(px-ax*k0,py-ay*k0,pz-az*k0,-ax,-ay,-az);if(o2<o-.04){o=o2;sg=-1}}
  const sk=sky(px+sg*ax*k0,py+sg*ay*k0,pz+sg*az*k0,sg*ax,sg*ay,sg*az);o=Math.min(1,o*1.2);
  A[v]=(1-AOKA*o*o*(3-2*o))*(1-AOKS*sk);SG[v]=sg}
 return{a:A,s:SG}}
/* v10.88: the finish of a figure of the new make (world.js lp2Bake until v11.25). keep: a test on a raw triangle's index; when given, what fails it is
   left out once the whole figure is shaded (so a piece drawn alone keeps the shadow of the body it covered) and the rest is packed close */
function bake(raw,KIT,fem,keep){const nv=raw.P.length/3,P=new Float32Array(raw.P),CL=new Float32Array(raw.C),SI=new Uint16Array(raw.SI),SW=new Float32Array(raw.SW),MA=new Float32Array(raw.MA);
 for(let v=0;v<nv;v++)if(SW[v*4]<SW[v*4+1]){const a=SI[v*4];SI[v*4]=SI[v*4+1];SI[v*4+1]=a;const b=SW[v*4];SW[v*4]=SW[v*4+1];SW[v*4+1]=b}
 const pl=places(P),NS=lpNrm(P,false,null,MA,undefined,pl),N=lp2Soft(P,lpNrm(P,true,null,MA,null,pl),MA,pl),Wd=lpWeld(P,N,CL,SI,SW,MA,1,pl),KP=Wd.keep,nw=KP.length,NW=new Float32Array(nw*3),TW=new Uint8Array(nw);
 for(let i=0;i<nw;i++){const v=KP[i]*3;NW[i*3]=NS[v];NW[i*3+1]=NS[v+1];NW[i*3+2]=NS[v+2];TW[i]=raw.TRU[KP[i]]}
 let AO_=null;try{AO_=lpAO(Wd.p,NW,Wd.ix,TW)}catch(e){AO_=null}const CW=Wd.c;
 /* the painted shade: a little from above, the self-shading (never to black), and a soft darkening toward the ground */
 for(let i=0;i<nw;i++){const m_=Wd.ma[i];if(m_>14.5&&m_<15.5)continue;let f=.86+.14*((AO_?AO_.s[i]:1)*NW[i*3+1]*.5+.5);const body=m_>10.5&&m_<11.5||m_>13.5&&m_<14.5;
  if(m_>12.5&&m_<13.5||m_>16.5&&m_<17.5){/* plate and mail are painted, not mirrors */const t=Math.min(1,Math.max(0,(Wd.nr[i*3+1]+.75)/1.6)),tl=t*t*(3-2*t),a_=AO_?Math.min(1,(1-AO_.a[i])*1.6):0,w_=Math.max(0,Math.min(1,tl*(1-a_)));CW[i*3]*=.88+.16*w_;CW[i*3+1]*=.95+.05*w_;CW[i*3+2]*=1.1-.15*w_}
  if(AO_)f*=1-(KIT&&!body?Math.min(0.68,(1-AO_.a[i])*1.4):Math.min(.58,1-AO_.a[i]));const gy=Math.min(1,Math.max(0,Wd.p[i*3+1]/1.15));f*=1-(KIT?0.16:.09)*(1-gy*gy*(3-2*gy));CW[i*3]*=f;CW[i*3+1]*=f;CW[i*3+2]*=f}
 let W_=Wd,ntr=nv/3,nk=nw;if(keep){const ix=Wd.ix,mp=new Int32Array(nw).fill(-1),L=[];let n=0;for(let t=0;t<nv/3;t++)if(keep(t))for(let c=0;c<3;c++){const v=ix[t*3+c];if(mp[v]<0)mp[v]=n++;L.push(mp[v])}
  const pk=(A,k)=>{const B=new A.constructor(n*k);for(let v=0;v<nw;v++)if(mp[v]>=0)for(let q=0;q<k;q++)B[mp[v]*k+q]=A[v*k+q];return B};
  W_={p:pk(Wd.p,3),c:pk(Wd.c,3),si:pk(Wd.si,4),sw:pk(Wd.sw,4),nr:pk(Wd.nr,3),ma:pk(Wd.ma,1),ix:n<65536?new Uint16Array(L):new Uint32Array(L)};ntr=L.length/3;nk=n}
 const ci=raw.BN?raw.BN.indexOf('cape'):-1;let hc=0;if(ci>=0)for(let i=0;i<SI.length;i++)if(SI[i]===ci&&SW[i]>0){hc=1;break}
 return{ix:W_.ix,p:W_.p,c:W_.c,si:W_.si,sw:W_.sw,nr:W_.nr,ma:W_.ma,nk,ntr,rig:raw.rig,grip:raw.grip,raceM:raw.raceM||null,cape:hc?raw.rig.cape:null}}
/* ---- v11.40: the enemies made from the user's pictures (f7/f7_*.js): their files undone (mobs3.js, foe7, has the rest; lrn-tools/tri/pack7.py writes them) ---- */
/* 7-bit colours as on the screen to light, 16 bits */
const LIN=new Uint16Array(128);for(let i=0;i<128;i++){const c=i/127;LIN[i]=Math.round(65535*(c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)))}
async function inflate(b){const s=atob(b),n=s.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=s.charCodeAt(i);
 return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}
/* one weight: its bytes back into corners and facets, laid out with three corners a facet. o.p: where to read on */
function level(u,o,L,lo,S,H_){const nv=L[0],nf=L[1];let p0=o.p,pf=p0+L[2],p=pf+L[3];const IX=new Uint16Array(nf*3),EA=new Int32Array(16),EB=new Int32Array(16),VF=new Int32Array(16);let nx=0,eh=0,vh=0;
 const cor=c=>{let v;if(c===0){v=nx++;VF[vh++&15]=v;return v}if(c<15)return VF[(vh-c)&15];let r=0,s=0,b;do{b=u[pf++];r|=(b&127)<<s;s+=7}while(b&128);v=nx-1-r;VF[vh++&15]=v;return v},pe=(a,b)=>{EA[eh&15]=a;EB[eh&15]=b;eh++};
 for(let f=0,k=0;f<nf;f++){const q=u[p0++];let a,b,c;if(q>>4===15){a=cor(q&15);const r=u[p0++];b=cor(r>>4);c=cor(r&15);pe(b,a)}else{const i=(eh-1-(q>>4))&15;a=EA[i];b=EB[i];c=cor(q&15)}pe(c,b);pe(a,c);IX[k++]=a;IX[k++]=b;IX[k++]=c}
 const X=new Float32Array(nv*3),q_=S/4095;for(let a=0;a<3;a++){let v=0;for(let i=0;i<nv;i++){const z=u[p+i]|u[p+nv+i]<<8;v+=z&1?-((z+1)>>1):z>>1;X[i*3+a]=lo[a]+v*q_}p+=2*nv}
 const n=nf*3,P=new Float32Array(n*3),I=new Uint8Array(n*4),W=new Uint8Array(n*4),pi=p,pw=p+4*nv;p+=8*nv;
 for(let i=0;i<n;i++){const v=IX[i];P[i*3]=X[v*3];P[i*3+1]=X[v*3+1];P[i*3+2]=X[v*3+2];let r=255;for(let a=1;a<4;a++){const w=Math.round(u[pw+a*nv+v]*4.0476);I[i*4+a]=u[pi+a*nv+v];W[i*4+a]=w;r-=w}I[i*4]=u[pi+v];W[i*4]=r}
 const C=new Uint16Array(n*4),N=new Int8Array(n*4);let g=0,r=0,b=0,x=0,y=0;const pr=p+nf,pb=pr+nf,px=pb+nf,py=px+nf;
 for(let f=0;f<nf;f++){g=(g+u[p+f])&255;r=(r+u[pr+f])<<24>>24;b=(b+u[pb+f])<<24>>24;x=(x+u[px+f])<<24>>24;y=(y+u[py+f])<<24>>24;
  let ox=x/31,oy=y/31;const oz=1-Math.abs(ox)-Math.abs(oy);if(oz<0){const t=ox;ox=(1-Math.abs(oy))*(t>=0?1:-1);oy=(1-Math.abs(t))*(oy>=0?1:-1)}const l=127/(Math.sqrt(ox*ox+oy*oy+oz*oz)||1),nx_=Math.round(ox*l),ny_=Math.round(oy*l),nz_=Math.round(oz*l),cr=LIN[Math.max(0,Math.min(127,g+r))],cg=LIN[Math.min(127,g)],cb=LIN[Math.max(0,Math.min(127,g+b))];
  for(let a=0;a<3;a++){const i=(f*3+a)*4;C[i]=cr;C[i+1]=cg;C[i+2]=cb;N[i]=nx_;N[i+1]=ny_;N[i+2]=nz_;N[i+3]=127}}
 o.p=py+nf;const q={P,I,W,C,N};robe(q,H_);return elbows(fill(q,IX,nf,nv,S),H_)}
/* v11.42: whom a skirt, a robe or a long coat goes with, below the hip. The files keep few shares and round them, each corner for itself: the two halves of an apron parted by a hand's breadth in mid-stride, and facets turned over near the
   hem. So the shares are worked out again from the place alone, by the rule they were made with (folk.py, skirt): the same for every layer of cloth at one place, both legs across the front, the calves too behind. Only the people, and only
   those whose clothes keep to that rule */
/* v11.42: a bare forearm between the end of a short sleeve and the bracer, where a figure has none: seen as soon as the arm bends */
const EL={n_elsie:[.1523,1.4,-.044,.1985,1.1019,-.0589,.2171,.883,-.0304],n_hollowbrook_1:[.1649,1.4451,-.0454,.2125,1.1374,-.0608,.2318,.9115,-.0314],n_bfjewel:[.1589,1.3873,-.0436,.2047,1.0919,-.0583,.2232,.875,-.0301],n_cuttersknoll_1:[.1677,1.3943,-.0438,.2138,1.0974,-.0586,.2323,.8795,-.0303],n_peatwenna:[.1677,1.3943,-.0438,.2138,1.0974,-.0586,.2323,.8795,-.0303]};
function elbows(q,H){const T_=EL[H.k];if(!T_)return q;/* the near versions do not say where their joints are */const g_=(i,s)=>[T_[i]*s,T_[i+1],T_[i+2]],J={armR:g_(0,1),foreR:g_(3,1),handR:g_(6,1),armL:g_(0,-1),foreL:g_(3,-1),handL:g_(6,-1)};const n=q.P.length/3,NEW=[];
 for(const[a,f,h,A_,F_,W_]of[[6,7,8],[9,10,11]].flatMap(b=>['R','L'].map(s=>[...b,J['arm'+s],J['fore'+s],J['hand'+s]]))){let c=[0,0,0],k=0,x=0;for(let v=0,i=0;v<n;v+=7,i+=28)if(q.I[i]===h&&q.W[i]>200){c[0]+=q.C[i];c[1]+=q.C[i+1];c[2]+=q.C[i+2];x+=q.P[v*3];k++}if(!k||Math.sign(x)!==Math.sign(W_[0]))continue;
  const d=[0,1,2].map(i=>W_[i]-F_[i]),l=Math.hypot(...d),e=[0,1,2].map(i=>F_[i]-A_[i]),m=Math.hypot(...e);let any=0,lo=1e9;for(let v=0,i=0;v<n;v++,i+=4){if(q.I[i]!==f&&!(q.I[i+1]===f&&q.W[i+1]>90))continue;const t=((q.P[v*3]-F_[0])*d[0]+(q.P[v*3+1]-F_[1])*d[1]+(q.P[v*3+2]-F_[2])*d[2])/l;if(t>.012&&t<.062)any++;if(t>.03&&t<lo)lo=t}if(any||lo>.16||lo<.05)continue;
  const col=c.map(v=>Math.round(v/k)),R=[[-.045,.036,.9],[-.012,.041,.62],[.018,.043,.25],[(lo+.018)*.5,.042,.04],[lo+.022,.037,0]],Q=[],u=[d[0]/l,d[1]/l,d[2]/l],w=[e[0]/m,e[1]/m,e[2]/m];let sx=[1,0,0],p=sx[0]*u[0];sx=[1-u[0]*p,-u[1]*p,-u[2]*p];const sl=Math.hypot(...sx);sx=sx.map(v=>v/sl);const sy=[u[1]*sx[2]-u[2]*sx[1],u[2]*sx[0]-u[0]*sx[2],u[0]*sx[1]-u[1]*sx[0]];
  for(const[s,r,g]of R){const b=s<0?w:u,O=[0,1,2].map(i=>F_[i]+b[i]*s),z=[];for(let j=0;j<8;j++){const t=j*.7854+.2,C=Math.cos(t)*r,D=Math.sin(t)*r;z.push([O[0]+sx[0]*C+sy[0]*D,O[1]+sx[1]*C+sy[1]*D,O[2]+sx[2]*C+sy[2]*D,g])}Q.push(z)}
  for(let i=0;i<4;i++)for(let j=0;j<8;j++){const j1=(j+1)%8,A=Q[i][j],B=Q[i][j1],C=Q[i+1][j1],D=Q[i+1][j];NEW.push([A,C,B,col,a,f,F_],[A,D,C,col,a,f,F_])}}
 const k=NEW.length;if(!k)return q;const ex=(A,w)=>{const B=new A.constructor((n+k*3)*w);B.set(A);return B},o={P:ex(q.P,3),I:ex(q.I,4),W:ex(q.W,4),C:ex(q.C,4),N:ex(q.N,4)};if(q.add)o.add=q.add;
 NEW.forEach((F,t)=>{let[A,B,C,col,a,f,E_]=F;const u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];let N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...N)||1;/* outward */const ou=(A[0]-E_[0])*N[0]+(A[2]-E_[2])*N[2];if(ou<0){const z=B;B=C;C=z;N=N.map(x=>-x)}const sh=.93+.07*((t*7)%3);[A,B,C].forEach((p,c)=>{const j=n+t*3+c;o.P[j*3]=p[0];o.P[j*3+1]=p[1];o.P[j*3+2]=p[2];for(let i=0;i<3;i++){o.C[j*4+i]=Math.min(65535,col[i]*sh);o.N[j*4+i]=Math.round(N[i]/l*127)}o.N[j*4+3]=127;const g=Math.round(p[3]*255);o.I[j*4]=g>127?a:f;o.W[j*4]=g>127?g:255-g;o.I[j*4+1]=g>127?f:a;o.W[j*4+1]=g>127?255-g:g;if(!o.W[j*4+1])o.I[j*4+1]=0})});return o}
function robe(q,H){if(H.R||H.skel||!H.hb||!H.mir)return;const U=H.hb[1]/1.607,P=q.P,I=q.I,W=q.W,n=P.length/3,sm=(a,b,v)=>{v=(v-a)/(b-a);return v<=0?0:v>=1?1:v*v*(3-2*v)},T_=y=>.92-.10*sm(.80,.20,y),K=new Uint8Array(n);let c=0,ok=0;
 for(let v=0,i=0;v<n;v++,i+=4){const y=P[v*3+1]/U;if(y>.74)continue;let h=0,l=0,o=0;for(let j=0;j<4;j++){const w=W[i+j],b=I[i+j];if(!w)continue;if(b===1)h+=w;else if(b===12||b===13||b===15||b===16)l+=w;else o+=w}if(o||h<14||l<20)continue;K[v]=1;if(y<.62){c++;const d=l/255-T_(y);if(d>-.17&&d<.07)ok++}}
 if(c<150||ok<c*.8)return;const B=[0,0,0,0],G=[0,0,0,0];
 for(let v=0,i=0;v<n;v++,i+=4){if(!K[v])continue;const x=P[v*3]/U,y=P[v*3+1]/U,z=P[v*3+2]/U,t=sm(.74,.64,y),T=T_(y)*t,r=sm(-.115,.115,x),R=r>=.5,d=R?r:1-r,lo=sm(.62,.34,y)*(.25+.53*sm(.03,-.06,z))*sm(0,.10,Math.abs(x)),s=R?16:13;
  let h=(1-T_(y))*t,a=T*(R?r*(1-lo):r),b=T*(R?1-r:(1-r)*(1-lo)),e=T*d*lo;if(t<1)for(let j=0;j<4;j++){const w=W[i+j]/255*(1-t),k=I[i+j];if(k===1)h+=w;else if(k===15||k===16&&s!==16)a+=w;else if(k===12||k===13&&s!==13)b+=w;else e+=w}
  B[0]=1;G[0]=h;B[1]=15;G[1]=a;B[2]=12;G[2]=b;B[3]=s;G[3]=e;let m=0,q_=0;for(let j=1;j<4;j++)if(G[j]>G[m])m=j;for(let j=0;j<4;j++){if(j===m)continue;const w=Math.round(G[j]*255);q_+=w;G[j]=w}G[m]=255-q_;I[i]=B[m];W[i]=G[m];let k=1;for(let j=0;j<4;j++)if(j!==m){W[i+k]=G[j];I[i+k]=G[j]?B[j]:0;k++}}}
/* v11.42: small holes in cloth and leather: a facet that lay hidden while the figure stood at rest was left out when it was made, and shows as a dark spot once an arm or a skirt has moved. Rings of three to ten open edges that lie flat
   among facets facing the same way are closed with facets of their neighbours' colour. Not on the head (eye slits) and not a plate's own rim (that runs the other way round) */
function fill(q,IX,nf,nv,S){const n=nf*3,M=1<<18,HK=new Float64Array(M),HV=new Int32Array(M),slot=k=>{let h=(k*2654435761%M)|0;if(h<0)h+=M;while(HV[h]&&HK[h]!==k)h=(h+1)&(M-1);return h};if(n>M*.6)return q;
 for(let i=0;i<n;i++){const a=IX[i],b=IX[i%3===2?i-2:i+1],k=a*nv+b,h=slot(k);HK[h]=k;HV[h]=i+1}
 /* open edges, the way round in which a new facet would use them: from b to a */
 const HD=new Int32Array(nv).fill(-1),NX=[],TO=[],EI=[],FR=[];for(let i=0;i<n;i++){const a=IX[i],b=IX[i%3===2?i-2:i+1];if(HV[slot(b*nv+a)])continue;NX.push(HD[b]);HD[b]=TO.length;TO.push(a);FR.push(b);EI.push(i)}
 const P=q.P,used=new Uint8Array(TO.length),NEW=[],pos=(e,o)=>{const i=EI[e];/* corner i is a, the next is b */const j=o?(i%3===2?i-2:i+1):i;return j},path=[];
 const find=(s,e,d)=>{/* the shortest way home, at most d edges more */for(let f=HD[TO[e]];f>=0;f=NX[f]){if(used[f]||path.includes(f))continue;path.push(f);if(TO[f]===s||d>1&&find(s,f,d-1))return true;path.pop()}return false};
 for(let e=0;e<TO.length;e++){if(used[e])continue;let ok=false;for(let d=2;d<=9&&!ok;d++){path.length=0;path.push(e);ok=find(FR[e],e,d)}if(!ok)continue;const R=path.slice(),m=R.length;
  /* flat, and facing as its neighbours do? */let nx=0,ny=0,nz=0;const F=new Set();for(const r of R){const f=EI[r]/3|0;F.add(f);const i=f*12;nx+=q.N[i];ny+=q.N[i+1];nz+=q.N[i+2]}if(F.size!==m)continue;const l=Math.hypot(nx,ny,nz)/127/m;if(l<.72)continue;
  let ax=0,ay=0,az=0,per=0;const c=pos(R[0],1)*3;for(const r of R){const i=pos(r,1)*3,j=pos(r,0)*3,ux=P[i]-P[c],uy=P[i+1]-P[c+1],uz=P[i+2]-P[c+2],vx=P[j]-P[c],vy=P[j+1]-P[c+1],vz=P[j+2]-P[c+2];ax+=uy*vz-uz*vy;ay+=uz*vx-ux*vz;az+=ux*vy-uy*vx;per+=Math.hypot(P[j]-P[i],P[j+1]-P[i+1],P[j+2]-P[i+2])}
  const al=Math.hypot(ax,ay,az);if(al<1e-9||(ax*nx+ay*ny+az*nz)/al/Math.hypot(nx,ny,nz)<.6||per>S*.32)continue;
  let head=0,r_=0,g_=0,b_=0,mn=1e9,mx=0;for(const r of R){const i=pos(r,0)*4;if(q.I[i]===5||q.I[i]===4)head++;const y=(q.C[i]+2*q.C[i+1]+q.C[i+2])/4;mn=Math.min(mn,y);mx=Math.max(mx,y);r_+=q.C[i];g_+=q.C[i+1];b_+=q.C[i+2]}if(head||mx>mn*5+3000)continue;
  for(const r of R)used[r]=1;const V=R.map(r=>pos(r,1));for(let i=1;i<m-1;i++)NEW.push([V[0],V[i],V[i+1],r_/m,g_/m,b_/m,nx/m/l,ny/m/l,nz/m/l])}
 const k=NEW.length;if(!k)return q;const ex=(A,w)=>{const B=new A.constructor((n+k*3)*w);B.set(A);return B},o={P:ex(q.P,3),I:ex(q.I,4),W:ex(q.W,4),C:ex(q.C,4),N:ex(q.N,4)};
 NEW.forEach((f,t)=>{for(let a=0;a<3;a++){const j=n+t*3+a,i=f[a];for(let c=0;c<3;c++){o.P[j*3+c]=q.P[i*3+c];o.C[j*4+c]=f[3+c];o.N[j*4+c]=Math.max(-127,Math.min(127,Math.round(f[6+c])))}for(let c=0;c<4;c++){o.I[j*4+c]=q.I[i*4+c];o.W[j*4+c]=q.W[i*4+c]}o.N[j*4+3]=127}});o.add=k;return o}
/* an archer's bow goes through his fist as a hand holds it (it was set along the arm), the string on the inner side of the forearm; the string itself is made apart (world.js, FA), so that it can be drawn */
const BWT={"arc":{"M":[0.99926,0.00169,-0.03842,-0.03841,0.08998,-0.9952,0.00178,0.99594,0.08997],"o":[0.00102,-0.04002,0.091],"hd":[-0.316,0.8268,-0.0822],"b":[0.0153,0.0712,-0.4669],"t":[0.0153,0.0712,0.5626],"g":[-0.0161,-0.0695,0.0239],"r":[-0.0174,-0.0854,0.0138],"q":0,"T":[[[1,0,528],[2,1376,172]],[[1,0,137],[2,479,48],[2,877,3],[2,3185,6]],[[1,96,32],[2,128,17]]]},"desB":{"M":[0.99926,0.00152,-0.03855,-0.03853,0.0899,-0.9952,0.00195,0.99595,0.08989],"o":[0.001,-0.04128,0.09148],"hd":[-0.3592,0.8437,0.0089],"b":[0.016,0.0731,-0.4772],"t":[0.016,0.0731,0.5731],"g":[-0.0161,-0.0704,0.0235],"r":[0.0006,-0.0785,0.0551],"q":0.0585,"T":[[[1,0,528],[2,528,172],[3,9398,360],[3,13658,360]],[[1,0,133],[2,133,42],[2,2378,3],[3,3027,156],[2,3183,6],[3,4915,78]],[[1,0,30],[2,30,17],[3,818,42],[3,1328,22]]]},"gobB":{"M":[0.99929,0.00149,-0.03756,-0.03754,0.08977,-0.99525,0.00189,0.99596,0.08977],"o":[0.00112,-0.02965,0.08712],"hd":[-0.2861,0.5321,-0.0377],"b":[0.0088,0.0504,-0.3652],"t":[0.0088,0.0504,0.4587],"g":[-0.0163,-0.0622,0.0277],"r":[-0.0234,-0.0955,0.0271],"q":0.0882,"T":[[[1,0,528],[2,528,172],[3,9394,720]],[[1,0,129],[2,129,40],[2,483,1],[2,793,2],[2,2577,2],[2,2927,2],[3,2929,148],[3,3078,80]],[[1,0,27],[2,115,17],[3,831,62]]]},"gobX":{"M":[0.99929,0.00152,-0.0377,-0.03769,0.09013,-0.99522,0.00189,0.99593,0.09012],"o":[0.00113,-0.02955,0.0871],"hd":[-0.2861,0.5321,-0.0377],"b":[0.0088,0.0504,-0.3652],"t":[0.0088,0.0504,0.4588],"g":[-0.0164,-0.0621,0.0277],"r":[-0.0234,-0.0958,0.0269],"q":0.0882,"T":[[[1,0,528],[2,528,172],[3,9394,720]],[[1,0,125],[2,125,46],[2,485,1],[2,795,2],[2,2578,2],[2,2926,2],[3,2928,228]],[[1,0,28],[2,116,17],[3,846,62]]]},"orvA":{"M":[-0.41385,-0.09699,0.90516,0.91007,-0.06855,0.40875,0.0224,0.99292,0.11664],"o":[-0.10163,-0.03399,0.08874],"hd":[-0.4042,0.8764,0.003],"b":[-0.0114,0.1393,-0.4588],"t":[-0.0114,0.1393,0.4213],"g":[-0.0603,-0.0796,0.0095],"r":[0.0238,-0.0952,0.0235],"q":0.0887,"T":[[[1,850,536],[2,9236,164],[3,9400,360],[3,15014,360]],[[1,344,119],[2,2846,46],[3,2892,138],[3,4831,75]],[[1,96,27],[2,771,16],[3,787,38],[3,1315,19]]]},"oscA":{"M":[-0.41517,-0.09658,0.9046,0.90947,-0.06868,0.41007,0.02252,0.99295,0.11635],"o":[-0.09637,-0.0279,0.08029],"hd":[-0.3883,0.8362,0.0032],"b":[-0.0125,0.126,-0.4253],"t":[-0.0125,0.126,0.375],"g":[-0.0563,-0.0698,0.011],"r":[0.0067,-0.0863,0.0112],"q":0,"T":[[[1,850,536],[2,1386,164],[3,9400,360],[3,13530,360]],[[1,344,130],[2,474,44],[2,3030,6],[3,3036,152],[3,4832,83],[2,4976,3]],[[1,96,30],[2,126,16],[3,821,42],[3,1307,21]]]},"skwB":{"M":[-0.41143,-0.09663,0.9063,0.91117,-0.06801,0.40639,0.02237,0.99299,0.11603],"o":[-0.09873,-0.02755,0.08163],"hd":[-0.3349,0.7075,-0.0134],"b":[-0.0143,0.1259,-0.4238],"t":[-0.0143,0.1259,0.3761],"g":[-0.0585,-0.0719,0.0101],"r":[-0.0148,-0.0762,0.018],"q":0.0984,"T":[[[1,850,536],[2,1386,164],[3,11100,360],[3,16658,360]],[[1,300,108],[2,408,34],[2,3060,5],[3,3065,126],[3,4818,67]],[[1,86,23],[2,109,15],[3,827,34],[3,1306,17]]]}};
function bows(q,H,l){const B=BWT[H.k];if(!B||!B.T[l])return q;const P=q.P,N=q.N,M=B.M,h=B.hd,o=B.o;for(const[k,f,c]of B.T[l])for(let i=f*3,e=(f+c)*3;i<e;i++){const a=i*3,n=i*4;if(k===3){P[a+2]+=B.q;continue}/* the quiver on the back, not behind it */if(k===2){for(let j=0;j<3;j++)P[a+j]=h[j]+B.g[j];continue}
 const x=P[a]-h[0],y=P[a+1]-h[1],z=P[a+2]-h[2],u=N[n],v=N[n+1],w=N[n+2];for(let j=0;j<3;j++){P[a+j]=h[j]+M[j*3]*x+M[j*3+1]*y+M[j*3+2]*z+o[j];N[n+j]=Math.max(-127,Math.min(127,Math.round(M[j*3]*u+M[j*3+1]*v+M[j*3+2]*w)))}}
 H.wrot2=[Math.PI/2,0,0];H.bw={b:B.b,t:B.t,g:B.g,r:B.r};return q}
async function f7(b){const u=await inflate(b),hl=u[0]|u[1]<<8|u[2]<<16|u[3]<<24,H=JSON.parse(new TextDecoder().decode(u.subarray(4,4+hl))),o={p:4+hl},lo=H.b[0],hi=H.b[1],S=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]);return{H,L:H.L.map(L=>{const q=bows(level(u,o,L,lo,S,H),H,H.L.indexOf(L));if(q.add){f7.add=(f7.add||0)+q.add;delete q.add}return q})}}
return{places,lpNrm,lp2Soft,lpWeld,lpAO,bake,f7}})();
/* ---------- the helper's own side: asked for a person (x: the builder's settings) or a foe (k: its design), it answers with the finished numbers ---------- */
if(typeof document==='undefined'&&typeof importScripts==='function')(function(){self.window=self;
 importScripts('three-r160.min.js','people2.js','mobs3.js');
 onmessage=function(e){var m=e.data,R=null,err=null,T=[];if(m.t==='7'){LRSHAPE.f7(m.b).then(function(r){r.L.forEach(function(q){for(var k in q)T.push(q[k].buffer)});postMessage({id:m.id,R:r},T)},function(x){postMessage({id:m.id,err:String(x&&x.message||x)})});return}try{R=m.t==='p'?LRSHAPE.bake(LP2.build(m.x),m.kit,m.fem):MOB3.shape(m.k);for(var k in R)if(R[k]&&R[k].buffer instanceof ArrayBuffer&&T.indexOf(R[k].buffer)<0)T.push(R[k].buffer)}catch(x){err=String(x&&x.message||x)}
  postMessage({id:m.id,R:R,err:err},T)};
 postMessage({id:0})})();
