// Terrain, ground material, sky and textures. All positions come from the baked aerial/elevation data.
import {lit} from './bake.js';
import * as T from 'three';
export const S=.4844, wx=p=>(p-450)*S, wz=p=>(p-1000)*S, px=x=>x/S+450, py=z=>z/S+1000, BASE=120;
export const rnd=(s=>()=>(s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0,((s^s>>>14)>>>0)/4294967296))(12345);
const load=(u,srgb)=>new Promise((r,j)=>new T.TextureLoader().load(u,t=>{if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;r(t)},undefined,j));
export const D={};
export async function loadData(step){
  const js=['heights','trees','fartrees'],im=[['mask'],['mask2'],['tint',1],['far',1],['fine'],['tm']];let n=0;const k=p=>p.then(v=>(step(++n/9),v));
  const a=await Promise.all([...js.map(f=>k(fetch(f+'.json').then(r=>r.json()))),...im.map(([f,s])=>k(load(f+(s?'.jpg':'.png'),s)))]);
  let fine;[D.h,D.trees,D.far,D.mask,D.mask2,D.tint,D.photo,fine,D.tm]=a;D.tm.colorSpace=T.SRGBColorSpace;relief(fine.image);
  const c=document.createElement('canvas'),i=D.mask.image;c.width=i.width/2;c.height=i.height/2;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0,c.width,c.height);D.mpx=g.getImageData(0,0,c.width,c.height);
}
// 1 m laser survey (GSI DEM1A), 2 px grid. Blocks of 4x4 cells that are nearly flat are merged, so slopes, walls and steps keep the detail.
// outdoor stairs seen in the aerial photo: px x0,x1, y0,y1 and survey heights at y0,y1. The ground is cut below them.
export const STAIRS=[[283,290,863,875,121.4,123.2],[283,301,855.5,863,121.4,121.4],[283.5,297.5,836,855.5,117.3,121.4],[375,386,704,720,119.45,117],[384.6,388.6,859,889,117.6,122.1]];
const BK=4;function relief(im){const h=D.h,w=im.width,H=im.height,c=document.createElement('canvas');c.width=w;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,w,H).data,Z=new Float32Array(w*H);for(let i=0;i<Z.length;i++)Z[i]=d[i*4]*256+d[i*4+1];
  for(const[x0,x1,y0,y1,a,b]of STAIRS)for(let j=0;j<H;j++)for(let i=0;i<w;i++){const X=h.x0+i*2,Y=h.y0+j*2;if(X>x0-1.2&&X<x1+1.2&&Y>y0+(a>b?1.5:-1)&&Y<y1-(b>a?1.5:-1)){const v=(a+(b-a)*Math.max(0,Math.min(1,(Y-y0)/(y1-y0))))*100-30;if(Z[j*w+i]>v)Z[j*w+i]=v}}
  h.w=w;h.h=H;h.step=2;h.z=Z;h.bw=(w-1)/BK;h.bh=(H-1)/BK;h.flat=new Uint8Array(h.bw*h.bh);
  const lerp=(q,i,j)=>{const u=i/BK,v=j/BK;return(Z[q]*(1-u)+Z[q+BK]*u)*(1-v)+(Z[q+BK*w]*(1-u)+Z[q+BK*w+BK]*u)*v};
  for(let b=0;b<h.bh;b++)for(let a=0;a<h.bw;a++){const q=b*BK*w+a*BK;let e=0;for(let j=0;j<=BK;j++)for(let i=0;i<=BK;i++)e=Math.max(e,Math.abs(Z[q+j*w+i]-lerp(q,i,j)));h.flat[b*h.bw+a]=e<7?1:0}
  for(let b=0;b<h.bh;b++)for(let a=0;a<h.bw;a++)if(h.flat[b*h.bw+a]){const q=b*BK*w+a*BK;for(let j=0;j<=BK;j++)for(let i=0;i<=BK;i++)if(i%BK||j%BK)Z[q+j*w+i]=lerp(q,i,j)}}
export function ground(x,z){const h=D.h,a=(px(x)-h.x0)/h.step,b=(py(z)-h.y0)/h.step;
  if(a<0||b<0||a>=h.w-1||b>=h.h-1)return farGround(x,z);
  const i=a|0,j=b|0,u=a-i,v=b-j,q=j*h.w+i,Z=h.z;return((Z[q]*(1-u)+Z[q+1]*u)*(1-v)+(Z[q+h.w]*(1-u)+Z[q+h.w+1]*u)*v)/100-BASE}
function farGround(x,z){const h=D.h,a=Math.min(h.fw-1.01,Math.max(0,(px(x)-h.fx0)/h.fstep)),b=Math.min(h.fh-1.01,Math.max(0,(py(z)-h.fy0)/h.fstep)),i=a|0,j=b|0,u=a-i,v=b-j,q=j*h.fw+i,Z=h.fz;return((Z[q]*(1-u)+Z[q+1]*u)*(1-v)+(Z[q+h.fw]*(1-u)+Z[q+h.fw+1]*u)*v)/10-BASE}
// 0 forest floor, 1 asphalt, 2 grass, 3 dirt
export const BEDS=[[286,1417.6],[299.6,1418.8],[313,1420.2],[326.4,1421.6]]; // round tree beds on the dining-hall forecourt (px x,y)
export const LAMPS=[],GLOW=[]; // street lamps [x,y,z]; materials that shine after dark [material, by day, by night]
export const HEDGES=[]; // clipped hedge pieces [x,z,top,width,along x,along z,length,height], used for loose leaves close by
export const paved=[]; // extra hard surfaces laid with the buildings: [x0,z0,x1,z1]
export const turf=[]; // tennis courts, corners in aerial pixels
const inTurf=(X,Y)=>{for(const p of turf){let k=false;for(let i=0,j=3;i<4;j=i++)if(p[i][1]>Y!=p[j][1]>Y&&X<(p[j][0]-p[i][0])*(Y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])k=!k;if(k)return true}return false};
export function surf(x,z){if(z<-280&&z>-345&&inTurf(px(x),py(z)))return 3;for(const r of paved)if(x>r[0]&&x<r[2]&&z>r[1]&&z<r[3])return 1;const m=D.mpx,i=px(x)-D.h.x0|0,j=py(z)-D.h.y0|0;if(i<0||j<0||i>=m.width||j>=m.height)return 0;const q=(j*m.width+i)*4,d=m.data;return d[q]>127?1:d[q+2]>127?3:d[q+1]>127?2:0}

// ---------- tileable noise
function noise(N,oct,f0,seed){const o=new Float32Array(N*N);let amp=1,f=f0,tot=0;
  for(let k=0;k<oct;k++){const g=new Float32Array(f*f);let s=seed+k*77;for(let i=0;i<g.length;i++){s=Math.imul(s,1664525)+1013904223|0;g[i]=(s>>>0)/4294967296}
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=x/N*f,b=y/N*f,i=a|0,j=b|0;let u=a-i,v=b-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const i1=(i+1)%f,j1=(j+1)%f;
      o[y*N+x]+=amp*((g[j*f+i]*(1-u)+g[j*f+i1]*u)*(1-v)+(g[j1*f+i]*(1-u)+g[j1*f+i1]*u)*v)}
    tot+=amp;amp*=.55;f*=2}
  for(let i=0;i<o.length;i++)o[i]/=tot;return o}
function detail(){const N=512,L=5,d=new Uint8Array(N*N*4*L),lo=noise(N,4,4,1),mi=noise(N,3,32,5),hi=noise(N,2,128,9),gr=noise(N,1,256,13);
  const put=(l,f)=>{for(let i=0;i<N*N;i++){const c=f(i,i%N,i/N|0);for(let k=0;k<4;k++)d[(l*N*N+i)*4+k]=Math.max(0,Math.min(255,c[k]*255))}};
  // leaf litter
  const lit=new Float32Array(N*N),lc=new Float32Array(N*N);for(let k=0;k<5200;k++){const cx=rnd()*N,cy=rnd()*N,a=rnd()*6.3,l=5+rnd()*7,w=2+rnd()*2.4,t=.3+rnd()*.7,cs=Math.cos(a),sn=Math.sin(a);
    for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){const u=(x*cs+y*sn)/l,v=(-x*sn+y*cs)/w;if(u*u+v*v<1){const i=((cy+y+N|0)%N)*N+(cx+x+N|0)%N;lit[i]=.4+.6*(1-Math.abs(v))*(k/5200);lc[i]=t}}}
  put(0,i=>{const n=lo[i],g=lc[i],q=.55+.7*mi[i];return[(.20+.20*g)*q+.03*n,(.17+.12*g)*q+.05*n,(.10+.05*g)*q,lit[i]*.8+.2*hi[i]]});
  put(1,i=>{const s=gr[i]>.72?.13:gr[i]<.22?-.08:0,v=.47+.05*(lo[i]-.5)+.06*(hi[i]-.5)+s*.7;return[v*1.01,v,v*.97,hi[i]*.6+gr[i]*.4]});
  const bl=new Float32Array(N*N);for(let k=0;k<15000;k++){let x=rnd()*N,y=rnd()*N,a=rnd()*6.3,v=.35+rnd()*.65;for(let s=0;s<15;s++){bl[((y|0)+N)%N*N+((x|0)+N)%N]=v*(.5+s/28);x+=Math.cos(a);y+=Math.sin(a);a+=.05}}
  put(2,i=>{const b=bl[i],n=lo[i];return[.13+.25*b+.10*n,.21+.30*b+.05*n,.06+.10*b,b]});
  put(3,i=>{const v=.8+.35*(lo[i]-.5)+.25*(hi[i]-.5)+(gr[i]>.85?.12:0);return[.47*v,.37*v,.28*v,hi[i]]});
  put(4,i=>{const v=.9+.2*(hi[i]-.5)+.15*(lo[i]-.5);return[.43*v,.50*v,.36*v,gr[i]]});
  const t=new T.DataArrayTexture(d,N,N,L);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
export function canvasTex(w,h,f,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
export function concrete(){const N=512,lo=noise(N,4,3,21),hi=noise(N,3,96,22),st=noise(N,3,24,31),mk=f=>canvasTex(N,N,g=>{const m=g.createImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,v=f(i,x,y);m.data.set([v,v,v,255],i*4)}g.putImageData(m,0,0)},f.s);
  // 3.6m tile: two 1.8m form panels wide, four .9m high, with tie holes and rain streaks
  const J=(x,y)=>Math.min(x%256,256-x%256)<1.6||Math.min(y%128,128-y%128)<1.6,H=(x,y)=>{const a=x%128-64,b=y%128-64;return a*a+b*b<14};
  const a=(i,x,y)=>225+34*(lo[i]-.5)+22*(hi[i]-.5)-20*Math.max(0,st[(((y>>4))*N+x)%(N*N)]-.52)*4-(J(x,y)?26:0)-(H(x,y)?45:0);a.s=true;
  const b=(i,x,y)=>150+60*(hi[i]-.5)-(J(x,y)?90:0)-(H(x,y)?110:0);b.s=false;return[mk(a),mk(b)]}

// ---------- terrain
export function terrain(scene){
  const h=D.h,grid=(w,H,f,skip)=>{const p=new Float32Array(w*H*3),ix=[];for(let j=0;j<H;j++)for(let i=0;i<w;i++)p.set(f(i,j),(j*w+i)*3);
    for(let j=0;j<H-1;j++)for(let i=0;i<w-1;i++){if(skip&&skip(i,j))continue;const a=j*w+i;ix.push(a,a+w,a+1,a+1,a+w,a+w+1)}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
  const inner=(()=>{const id=new Int32Array(h.w*h.h).fill(-1),p=[],nn=[],ix=[],Z=h.z,w=h.w,s=h.step*S,v=(i,j)=>{const q=j*w+i;if(id[q]<0){id[q]=p.length/3;p.push(wx(h.x0+i*2),Z[q]/100-BASE,wz(h.y0+j*2));const a=Math.max(0,i-1),b=Math.min(w-1,i+1),c=Math.max(0,j-1),d=Math.min(h.h-1,j+1),nx=-(Z[j*w+b]-Z[j*w+a])/100/((b-a)*s),nz=-(Z[d*w+i]-Z[c*w+i])/100/((d-c)*s),L=Math.hypot(nx,1,nz);nn.push(nx/L,1/L,nz/L)}return id[q]};
    for(let b=0;b<h.bh;b++)for(let a=0;a<h.bw;a++){const f=h.flat[b*h.bw+a]?BK:1;for(let j=0;j<BK;j+=f)for(let i=0;i<BK;i+=f){const x=a*BK+i,y=b*BK+j,A=v(x,y),B=v(x,y+f),C=v(x+f,y),E=v(x+f,y+f);ix.push(A,B,C,C,B,E)}}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setIndex(ix);D.tris=ix.length/3;return g})();
  const X1=h.x0+(h.w-1)*h.step,Y1=h.y0+(h.h-1)*h.step,F=h.fstep;
  const outer=grid(h.fw,h.fh,(i,j)=>{const X=h.fx0+i*F,Y=h.fy0+j*F,ins=X>h.x0&&X<X1&&Y>h.y0&&Y<Y1;return[wx(X),h.fz[j*h.fw+i]/10-BASE-(ins?4:.6),wz(Y)]},(i,j)=>{const X=h.fx0+i*F,Y=h.fy0+j*F;return X>=h.x0&&X+F<=X1&&Y>=h.y0&&Y+F<=Y1});
  const mat=new T.MeshStandardMaterial({roughness:.95,metalness:0}),det=detail();
  mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{uM:{value:D.mask},uM2:{value:D.mask2},uT:{value:D.tint},uD:{value:det},uO:{value:new T.Vector4(wx(h.x0),wz(h.y0),(1080)*S,(1400)*S)}});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <fog_vertex>','#include <fog_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vW;uniform sampler2D uM,uM2,uT;uniform highp sampler2DArray uD;uniform vec4 uO;float gRough;vec2 gB;
vec4 dt(float l,vec2 p,float s){vec4 a=texture(uD,vec3(p/s,l));vec4 b=texture(uD,vec3((p.yx+7.3)/(s*4.7),l));return vec4(a.rgb*(.55+.9*b.rgb/max(vec3(.08),vec3(dot(b.rgb,vec3(.333))*1.0+.12))*.5+0.*b.rgb),a.a)*vec4(vec3(.62+.9*b.a*.6),1.);}
float line(float d,float w){float f=fwidth(d);return 1.-smoothstep(w-f,w+f,abs(d));}`)
    .replace('#include <map_fragment>',`vec2 p=vW.xz,uv=(p-uO.xy)/uO.zw;uv.y=1.-uv.y;
vec3 m=texture2D(uM,uv).rgb;vec3 m2=texture2D(uM2,uv).rgb;vec3 ti=texture2D(uT,uv).rgb;
float dist=length(vViewPosition);vec2 dpx=dFdx(p),dpy=dFdy(p);
vec4 f=dt(0.,p,2.6),a=dt(1.,p,1.05),g=dt(2.,p,1.5),d=dt(3.,p,3.),c=dt(4.,p,1.2);
float e=(f.a-.5)*.35;float A=smoothstep(.28,.72,m.r+e*.8),G=smoothstep(.35,.65,m.g+e),R=smoothstep(.35,.65,m.b+e),C=smoothstep(.45,.55,m2.r);
vec3 grass=g.rgb*mix(vec3(1.),ti/max(.05,dot(ti,vec3(.333)))*vec3(1.05,1.,.8),.45)*(.65+.9*dot(ti,vec3(.333)));
float under=smoothstep(.25,.7,m2.g);f.rgb=mix(f.rgb*vec3(1.08,1.13,1.25),g.rgb*1.0,.13+.32*smoothstep(12.,60.,dist));
// light patches of undergrowth where the photo is brighter
vec3 col=mix(mix(grass,f.rgb*vec3(.9,1.05,.8),.35),f.rgb,under);float ht=mix(g.a,f.a,under);
col=mix(col,grass,G);ht=mix(ht,g.a,G);
// asphalt: patches, cracks of age and the photo's own large scale tone
vec3 asp=mix(vec3(.40),a.rgb,.5)*vec3(.745,.735,.725)*(.72+.30*dot(ti,vec3(.333)));
col=mix(col,d.rgb*(.8+.5*dot(ti,vec3(.333))),R);ht=mix(ht,d.a,R);
col=mix(col,asp,A);ht=mix(ht,a.a*.6,A);col=mix(col,c.rgb,C);ht=mix(ht,c.a*.4,C);
// track lane lines
vec2 q=(p-vec2(${wx(645).toFixed(2)},${wz(0).toFixed(2)}));float zz=clamp(q.y,${(1207*S).toFixed(2)},${(1375*S).toFixed(2)});float rd=length(vec2(q.x,q.y-zz));
// red all-weather surface: oval, the two ends of the infield and the longer straights at the north end (the aerial photo was taken while it was being relaid)
bool ch=q.y>${(1137*S).toFixed(2)}&&q.y<${(1207*S).toFixed(2)}&&abs(q.x)>37.4&&abs(q.x)<48.6;if(ch)rd=abs(q.x);
bool trk=rd<48.6&&(ch||A>.5);if(trk){float n=.90+.12*a.a+.10*(ti.g-.4);col=vec3(.475,.178,.132)*n;ht=a.a*.35;
if(rd>37.5){float k=fract((rd-38.)/1.22);col=mix(col,vec3(.86),(1.-smoothstep(.022,.034+fwidth(rd)*.7,(.5-abs(k-.5))*1.22))*.85*min(1.,.09/fwidth(rd))*step(37.9,rd)*step(rd,47.9));}}
gRough=mix(.97,.86,A);
// height of the strongest layer one pixel to the right and one up: a smooth bump without 2x2 blocks
gB=vec2(0.);if(dist<45.){float ly=0.,sc=2.6,kk=1.,h0=f.a;if(trk||A>.5){ly=1.;sc=1.05;kk=trk?.35:.6;h0=a.a;}else if(C>.5){ly=4.;sc=1.2;kk=.4;h0=c.a;}else if(R>.5){ly=3.;sc=3.;h0=d.a;}else if(G>.5||under<.5){ly=2.;sc=1.5;h0=g.a;}
gB=vec2(textureGrad(uD,vec3((p+dpx)/sc,ly),dpx/sc,dpy/sc).a-h0,textureGrad(uD,vec3((p+dpy)/sc,ly),dpx/sc,dpy/sc).a-h0)*kk;}
float gd=mix(1.,m2.b,smoothstep(0.,1.,1.-uv.y));col*=m2.b*mix(1.,.62,under*smoothstep(45.,80.,dist));
diffuseColor.rgb=col*col*1.35;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=gRough;')
    .replace('#include <normal_fragment_maps>',`{float k=.035*exp(-length(vViewPosition)*.045);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt0=dot(sx,r1);vec3 gg=sign(dt0)*(gB.x*r1+gB.y*r2);normal=normalize(abs(dt0)*normal-k*gg);}`)};
  lit(mat,true);const a=new T.Mesh(inner,mat);a.name='ground';a.receiveShadow=true;a.frustumCulled=false;scene.add(a);
  // outer ring uses the wide photo: z17 mosaic, 1792x1536 px, starting at z18 px (-1024,-1026)
  const uv=new Float32Array(outer.attributes.position.count*2),P=outer.attributes.position;for(let i=0;i<P.count;i++){uv[i*2]=(px(P.getX(i))+1024)/3584;uv[i*2+1]=1-(py(P.getZ(i))+1026)/3072}
  outer.setAttribute('uv',new T.BufferAttribute(uv,2));const b=new T.Mesh(outer,new T.MeshLambertMaterial({map:D.photo,color:0xd0d4c0}));scene.add(b)}

// ---------- sky
export const TIMES={noon:{name:"昼",sun:[-.50,.72,.48],col:0xfff0d6,i:4.5,zen:[.030,.125,.43],hor:[.36,.56,.80],fog:0x9dbbd2,env:.92,exp:.96,hemi:1.48,glow:[1,.93,.8]},
 eve:{name:'夕方',sun:[-.80,.27,.42],col:0xff9a50,i:5.6,zen:[.060,.120,.34],hor:[1.02,.50,.24],fog:0xc99474,env:.9,exp:1.12,hemi:1.05,glow:[1.6,.62,.22]},
 morn:{name:'早朝',sun:[.86,.36,.2],col:0xffdcb0,i:3.4,zen:[.13,.28,.55],hor:[.80,.80,.78],fog:0xc6cfd0,env:.9,exp:1.05,hemi:1.4,glow:[1.1,.85,.6]},
 night:{name:'夜',sun:[-.42,.62,-.5],col:0x9fb6e6,i:.75,zen:[.006,.011,.030],hor:[.022,.032,.058],fog:0x0b1220,env:.5,exp:1.35,hemi:.40,glow:[.05,.06,.09]},
 ouma:{name:'逢魔が時',hide:1,sun:[-.80,.16,.42],col:0xff4a2a,i:2.6,zen:[.17,.012,.045],hor:[.95,.13,.055],fog:0x6b1a1c,fd:.0085,env:.55,exp:1.12,hemi:.55,glow:[1.7,.26,.08]}};
export function sky(){const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{sun:{value:new T.Vector3},zen:{value:new T.Vector3},hor:{value:new T.Vector3},glow:{value:new T.Vector3},t:{value:0},disc:{value:1}},
  vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 d;uniform vec3 sun,zen,hor,glow;uniform float t,disc;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,sun),0.);
vec3 c=mix(hor,zen,1.-pow(1.-y,2.6));c+=glow*(.22*pow(s,6.)+.35*pow(s,90.));
if(v.y>.0){vec2 q=v.xz/(v.y+.13)*1.15+t*.004;float a=fb(q+vec2(3.7,1.2)),cov=smoothstep(.54,.74,a)*smoothstep(.0,.16,v.y);float b=fb(q+sun.xz*.16+vec2(3.7,1.2));float lit=clamp(.62+(a-b)*4.,0.,1.);
float nd=smoothstep(.03,.12,zen.b);vec3 cl=mix(mix(zen,hor,.72)*.95,mix(vec3(.050,.058,.080),vec3(1.02)*mix(vec3(1.),glow,.45),nd),lit);cl+=glow*.5*pow(s,12.)*(1.-cov);c=mix(c,cl,cov*.94);
float ci=smoothstep(.52,.9,fb(q*vec2(.5,2.1)+9.))*.28*smoothstep(.1,.4,v.y);c=mix(c,vec3(1.)*mix(vec3(1.),glow,.3),ci*nd);}
else c=mix(hor,vec3(.10,.13,.07),smoothstep(0.,-.12,v.y));
float dk=1.-smoothstep(.03,.12,zen.b);if(dk>0.&&v.y>.0){vec2 g=vec2(atan(v.x,v.z)*150.,v.y*210.),i=floor(g),f=fract(g)-.5;float r=h(i);c+=dk*step(.988,r)*smoothstep(.22,.0,length(f))*vec3(.55,.6,.75)*(r-.985)*70.*smoothstep(.02,.25,v.y);c+=dk*disc*vec3(1.1,1.08,.98)*smoothstep(.99962,.99972,dot(v,sun));}
c+=(1.-dk)*glow*disc*40.*smoothstep(.99985,.99996,dot(v,sun));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});const o=new T.Mesh(new T.SphereGeometry(900,48,32),m);o.frustumCulled=false;o.renderOrder=-1;return o}
