// Buildings and fixtures. Outlines are traced from the aerial photo (z18 pixels); heights are estimates.
import {layout,mark,lit} from './bake.js';
import {parked} from './cars.js';
import * as T from 'three';
import {S,wx,wz,ground,canvasTex,concrete,rnd,surf,paved,LAMPS,GLOW} from './world.js';
import {busStop} from './busstop.js';
import {build100,stucco} from './b100.js';
import {slopeWorks} from './slope.js';
export let bakeMark=0;
export const solids=[],decks=[];           // collision outlines, walkable decks
const B={};                                 // geometry buckets per material
const bk=m=>B[m]||(B[m]={p:[],n:[],u:[],i:[],q:[],flat:new Set});
function quad(m,a,b,c,d,uv){const o=bk(m),i=o.p.length/3;o.q.push([i,4]);const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const L=Math.hypot(...n)||1;n=n.map(q=>q/L);o.p.push(...a,...b,...c,...d);for(let k=0;k<4;k++)o.n.push(...n);o.u.push(...uv);o.i.push(i,i+1,i+2,i,i+2,i+3)}
// box: centre x,z, bottom y, angle, length (along angle), height, depth
const BX=[];
export function box(m,x,y,z,an,l,h,d){if(h>.3&&Math.max(l,d)<40&&!/paint|water|sky|veil|net/.test(m))BX.push([x,y,z,an,l,h,d]);const c=Math.cos(an),s=Math.sin(an),P=(a,b,e)=>[x+c*a-s*e,y+b,z+s*a+c*e],a=l/2,e=d/2,f=(A,B1,C,D1,w,q,o1,o2)=>quad(m,A,B1,C,D1,[o1,o2,o1+w,o2,o1+w,o2+q,o1,o2+q]),o=x*c+z*s;
  f(P(-a,0,e),P(a,0,e),P(a,h,e),P(-a,h,e),l,h,o-a,y);f(P(a,0,-e),P(-a,0,-e),P(-a,h,-e),P(a,h,-e),l,h,-o-a,y);f(P(a,0,e),P(a,0,-e),P(a,h,-e),P(a,h,e),d,h,z,y);f(P(-a,0,-e),P(-a,0,e),P(-a,h,e),P(-a,h,-e),d,h,z,y);
  f(P(-a,h,e),P(a,h,e),P(a,h,-e),P(-a,h,-e),l,d,x,z);f(P(-a,0,-e),P(a,0,-e),P(a,0,e),P(-a,0,e),l,d,x,z)}
const W=a=>a.map(([x,y])=>[wx(x),wz(y)]),R=(a,b,c,d)=>W([[a,b],[c,b],[c,d],[a,d]]);
const cap=(m,p,y)=>{const s=T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]),o=bk(m),i=o.p.length/3;o.q.push([i,p.length]);o.flat.add(i);p.forEach(q=>{o.p.push(q[0],y,q[1]);o.n.push(0,1,0);o.u.push(q[0],q[1])});s.forEach(t=>o.i.push(i+t[0],i+t[2],i+t[1]))};
// facade on edge a->b (clockwise on the map, outside is to the left of travel in x,z space)
function facade(a,b,y0,y1,o){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),an=Math.atan2(dz,dx),ux=dx/L,uz=dz/L,nx=uz,nz=-ux,at=(u,v)=>[a[0]+ux*u+nx*v,a[1]+uz*u+nz*v];
  const wall=(m,u0,u1,yy0,yy1,off)=>{const p=at(u1,off),q=at(u0,off);quad(m,[p[0],yy0,p[1]],[q[0],yy0,q[1]],[q[0],yy1,q[1]],[p[0],yy1,p[1]],[-u1,yy0,-u0,yy0,-u0,yy1,-u1,yy1])};
  if(L<3||o.blank){wall(o.wall,0,L,y0,y1,0);return}
  const fl=o.fl||3.8,nF=Math.max(1,Math.floor((y1-y0)/fl)),nb=Math.max(1,Math.round(L/(o.bay||3.6))),w=L/nb,d=o.dep??.38,mb=(m,u,v,y,l,h,e)=>{const p=at(u,v);box(m,p[0],y,p[1],an,l,h,e)};
  wall(o.detail?'frame':'glass',0,L,y0,y1,0);
  for(let k=0;k<=nF;k++){const y=y1-k*fl,h=k==0?(o.para||1.3):(o.span||1.05);if(y-h<y0-.1&&k)break;mb(o.wall,L/2,d/2-.05,y-h+(k?.0:.25),L+(k?0:.1),h,d+.1)}
  if(o.detail)for(let k=1;k<=nF;k++){
    const y=y1-k*fl;if(y<y0+.35)break;
    mb('white',L/2,d+.22,y-.24,L,.145,.53);
    wall('roof',0,L,y-.31,y-.27,d+.012)
  }
  if(y1-nF*fl>y0)wall(o.wall,0,L,y0,y1-nF*fl,d);
  for(let i=0;i<=nb;i++)mb(o.wall,Math.min(L-.02,Math.max(.02,i*w)),d/2,y0,(o.pier||.5),y1-y0,d+.16);
  for(let i=0;i<nb;i++){const p=at((i+.5)*w,.6),g=ground(p[0],p[1]);
    for(let k=0;k<nF;k++){const y=y1-(k+1)*fl;if(y<g-1.6){mb(o.wall,(i+.5)*w,d/2-.05,y,w,fl,d);continue}
      if(o.detail){
        const slit=(i*7+k*3)%5<o.slit,mid=(i+.5)*w;
        const half=slit?w*.125:(w-o.pier)/2,lo=mid-half,hi=mid+half;
        const top=y+fl-(k?o.span:(o.para||1.3)-.25);
        if(slit)for(const side of[-1,1])mb(o.wall,mid+side*(w/4+half/2),d/2-.04,y,w/2-half,fl-.015,d);
        // Inset one blind tile per opening, leaving a dark perimeter gasket.
        const a=at(hi-.065,.035),b=at(lo+.065,.035),u=((i+2*k)%4)*3.6,v=((k+Math.floor(i/3))%4)*3.8;
        quad('glass',[a[0],y+.08,a[1]],[b[0],y+.08,b[1]],[b[0],top-.065,b[1]],[a[0],top-.065,a[1]],
          [u+.03,v+.03,u+3.57,v+.03,u+3.57,v+3.77,u+.03,v+3.77]);
        if(!slit)mb('frame',mid,.09,y,.065,top-y,.11);
        wall('frame',lo,hi,top-.58,top-.525,.065);
        mb('steel',mid,d/2+.07,y-.025,2*half+.04,.085,d+.1);
        continue
      }
      const gl=fl-(o.span||1.05);mb('frame',(i+.5)*w,.04,y,.07,gl,.1);if(o.trans!==false)mb('frame',(i+.5)*w,.04,y+gl*.72,w,.06,.09);mb('frame',(i+.5)*w,d/2+.06,y-.02,w-(o.pier||.5),.07,d+.16)}}}
function block(p,y1,o={}){o={wall:'conc',...o};let g=1e9,cx=0,cz=0;p.forEach(q=>{g=Math.min(g,ground(...q));cx+=q[0]/p.length;cz+=q[1]/p.length});const y0=o.y0??g-1.5;
  p.forEach((a,i)=>facade(a,p[(i+1)%p.length],y0,y1,{...o,blank:o.blank||o.skip?.includes(i)}));cap(o.roof||'roof',p,y1-.35);if(!o.open)solids.push({p,y1,y0});
  if(o.units)for(let k=0;k<o.units;k++){const u=rnd(),v=.3+rnd()*.4,x=p[0][0]+(p[1][0]-p[0][0])*u*.9+(p[3][0]-p[0][0])*v,z=p[0][1]+(p[1][1]-p[0][1])*u+(p[3][1]-p[0][1])*(k+.5)/o.units;box('white',x,y1-.35,z,0,1.6+rnd()*2,1.1+rnd(),1.4+rnd()*1.6)}}
const rail=(m,a,b,y0,y1,step=1.4,h=1.1)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]),n=Math.ceil(L/step);for(let i=0;i<=n;i++){const t=i/n;box(m,a[0]+(b[0]-a[0])*t,y0+(y1-y0)*t,a[1]+(b[1]-a[1])*t,an,.05,h,.05)}for(const q of[.35,.7,h])box(m,(a[0]+b[0])/2,(y0+y1)/2+q-.03,(a[1]+b[1])/2,an,L,.045,.05)};

export function campus(scene,Q){
  const[ct,cb]=concrete();ct.repeat.set(1/3.6,1/3.6);cb.repeat.copy(ct.repeat);
  const blinds=canvasTex(512,512,(g,w)=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*128,y=j*128,v=rnd();const q=g.createLinearGradient(0,y,0,y+128);q.addColorStop(0,`hsl(195 14% ${20+v*12}%)`);q.addColorStop(1,`hsl(200 18% ${9+v*7}%)`);g.fillStyle=q;g.fillRect(x,y,128,128);if(v>.45){const h=30+rnd()*70;g.fillStyle=`hsl(45 10% ${52+v*16}%)`;g.fillRect(x+3,y,122,h);g.fillStyle='rgba(60,60,60,.35)';for(let k=0;k<h;k+=5)g.fillRect(x+3,y+k,122,1.4)}else if(v>.2){g.fillStyle='rgba(255,246,214,.55)';for(let k=0;k<2;k++)g.fillRect(x+18+k*54,y+16,38,4)}}});blinds.repeat.set(1/14.4,1/15.2);
  // Linear coverage keeps the 40% open area in distant mip levels.
  const perf=canvasTex(128,128,g=>{
    g.fillStyle='#fff';g.fillRect(0,0,128,128);g.fillStyle='#000';
    for(let j=0;j<8;j++)for(let i=-1;i<8;i++){
      g.beginPath();g.arc(8+i*16+(j%2)*8,8+j*16,16*Math.sqrt(.17/Math.PI),0,2*Math.PI);g.fill()
    }
  },false);perf.repeat.set(2.5,2.5);
  const seams=canvasTex(256,256,g=>{
    g.fillStyle='#fafbfc';g.fillRect(0,0,256,256);
    g.fillStyle='#bbc3c7';g.fillRect(0,0,1,256);g.fillRect(0,0,256,2);
    g.fillStyle='#fff';g.fillRect(1,0,2,256);g.fillRect(0,2,256,2)
  });seams.repeat.set(1/2.4,1/3.4);
  const mesh=canvasTex(128,128,(g)=>{g.clearRect(0,0,128,128);g.strokeStyle='#b9c2bd';g.lineWidth=11;for(const o of[-128,0,128]){g.beginPath();g.moveTo(o,0);g.lineTo(o+128,128);g.moveTo(o+128,0);g.lineTo(o,128);g.stroke()}});mesh.repeat.set(8,8);
  const ribs=canvasTex(64,8,(g)=>{const q=g.createLinearGradient(0,0,64,0);q.addColorStop(0,'#fff');q.addColorStop(.5,'#dfe5e6');q.addColorStop(.94,'#8d9698');q.addColorStop(1,'#fff');g.fillStyle=q;g.fillRect(0,0,64,8)});ribs.repeat.set(.9,1);
  const pave=canvasTex(256,256,(g)=>{g.fillStyle='#8f8a80';g.fillRect(0,0,256,256);for(let j=0;j<8;j++)for(let i=0;i<4;i++){const v=165+rnd()*32;g.fillStyle=`rgb(${v},${v*.96},${v*.88})`;g.fillRect(i*64+(j%2)*32+1.5,j*32+1.5,61,29);if(j%2&&i==3)g.fillRect(0,j*32+1.5,31,29)}});pave.repeat.set(.6,.6);
  {// soft vertical folds, so the veil reads as rippling metal cloth from a distance
    const c=seams.image,g=c.getContext('2d'),q=g.createLinearGradient(0,0,c.width,0);[[0,.30],[.14,0],[.27,.42],[.40,.05],[.56,.34],[.68,0],[.84,.46],[1,.30]].forEach(([p,v])=>q.addColorStop(p,`rgba(52,66,76,${v})`));g.fillStyle=q;g.fillRect(0,0,c.width,c.height);seams.needsUpdate=true}
  const[st,sb]=stucco(),ridge=canvasTex(64,8,g=>{g.fillStyle='#e8ecee';g.fillRect(0,0,64,8);g.fillStyle='#8d979c';g.fillRect(0,0,6,8);g.fillStyle='#fff';g.fillRect(6,0,5,8)});ridge.repeat.set(2.2,1);
  const boards=canvasTex(8,128,g=>{g.fillStyle='#eee';g.fillRect(0,0,8,128);for(let i=0;i<8;i++){g.fillStyle='#999';g.fillRect(0,i*16,8,2)}});boards.repeat.set(1,.7);
  // stair hall seen through the dining-hall doors; motto on the beam; clipped hedge
  const foyer=canvasTex(512,416,g=>{const q=g.createLinearGradient(0,0,0,416);q.addColorStop(0,'#8d6a52');q.addColorStop(.6,'#5e4334');q.addColorStop(1,'#2e221c');g.fillStyle=q;g.fillRect(0,0,512,416);g.fillStyle='#a98263';g.fillRect(0,0,512,34);g.fillStyle='#fff1cf';for(const x of[120,290,420]){g.beginPath();g.ellipse(x,20,14,5,0,0,7);g.fill()}
    g.fillStyle='#e8eef0';for(const x of[232,276,320])g.fillRect(x,206,26,88);
    const st=(x0,y0,d,n)=>{g.fillStyle='#c9ac92';for(let i=0;i<n;i++){const x=x0+d*i*24,y=y0+i*15;g.fillRect(x,y,30,8);g.fillStyle='#4a352a';g.fillRect(x+(d>0?22:0),y+8,8,12);g.fillStyle='#c9ac92'}g.strokeStyle='#b79c86';g.lineWidth=4;for(const o of[-62,-44]){g.beginPath();g.moveTo(x0,y0+o);g.lineTo(x0+d*n*24,y0+n*15+o);g.stroke()}};st(400,60,-1,12);st(100,222,1,13)});
  const motto=canvasTex(1024,36,g=>{g.fillStyle='#eceeed';g.fillRect(0,0,1024,36);g.fillStyle='#737b7e';g.font='600 23px "Cormorant Garamond",Georgia,serif';g.textAlign='center';g.fillText('SAPIENTIA INTRANTIBVS · VIRTVS EXEVNTIBVS',512,26)});
  const hedgeT=canvasTex(256,256,g=>{g.fillStyle='#2c4420';g.fillRect(0,0,256,256);for(let i=0;i<5200;i++){g.fillStyle=`hsl(${86+rnd()*26} ${34+rnd()*18}% ${15+rnd()*21}%)`;g.beginPath();g.ellipse(rnd()*256,rnd()*256,1.6+rnd()*2.4,1+rnd()*1.3,rnd()*3,0,7);g.fill()}});hedgeT.repeat.set(6,3);
  const tarT=canvasTex(512,512,g=>{g.fillStyle='#424346';g.fillRect(0,0,512,512);for(let i=0;i<26;i++){const x=rnd()*512,y=rnd()*512,r=60+rnd()*120,v=rnd()>.5?'255,255,255':'0,0,0';for(const ox of[-512,0,512])for(const oy of[-512,0,512]){const q=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);q.addColorStop(0,`rgba(${v},.035)`);q.addColorStop(1,`rgba(${v},0)`);g.fillStyle=q;g.fillRect(0,0,512,512)}}for(let i=0;i<26000;i++){const v=36+rnd()*60|0;g.fillStyle=`rgba(${v},${v},${v+3},.55)`;g.fillRect(rnd()*512,rnd()*512,1+rnd()*1.6,1+rnd()*1.6)}});tarT.repeat.set(.38,.38);
  const S_=(o)=>new T.MeshStandardMaterial(o),M={soff:S_({color:0x8a7a66,roughness:.9,side:T.DoubleSide}),fasc:S_({color:0x6b6f73,roughness:.6,metalness:.3}),foyer:S_({map:foyer,emissive:0xffffff,emissiveMap:foyer,emissiveIntensity:.35,roughness:.6}),motto:S_({map:motto,roughness:.5}),hedgeM:S_({map:hedgeT,color:0xb4b89a,bumpMap:hedgeT,bumpScale:3,roughness:1}),tar:S_({map:tarT,color:0xffffff,roughness:1,envMapIntensity:.5,bumpMap:tarT,bumpScale:1.2}),stuc:S_({map:st,bumpMap:sb,bumpScale:1.1,roughness:.9,color:0xc4c5c2}),roofL:S_({color:0xa9b6bd,roughness:.75}),sash:S_({color:0xaab0b2,metalness:.6,roughness:.4}),sky:S_({color:0xc6d6d8,roughness:.12,metalness:.2,transparent:true,opacity:.62,side:T.DoubleSide,envMapIntensity:1.4}),brass:S_({color:0xa39a7c,metalness:.7,roughness:.4}),brick:S_({map:pave,color:0x8f5344,roughness:.9}),parasol:S_({color:0x7c1028,roughness:.8,side:T.DoubleSide}),slab:S_({color:0x565c61,roughness:.85}),zinc:S_({map:ridge,color:0xa3b0b8,metalness:.45,roughness:.45,side:T.DoubleSide}),cedar:S_({map:boards,color:0xa14a3e,roughness:.8}),conc:S_({map:ct,bumpMap:cb,bumpScale:1.4,roughness:.86,color:0xe9e5da}),white:S_({color:0xd2d2cd,roughness:.6}),roof:S_({map:ct,color:0x9aa5a8,roughness:.9}),glass:S_({map:blinds,roughness:.07,metalness:.35,envMapIntensity:1.5,color:0xd8e6ea}),frame:S_({color:0x3c4141,metalness:.6,roughness:.45}),steel:S_({color:0xc4cac8,metalness:.75,roughness:.35}),
    veil:S_({map:seams,alphaMap:perf,color:0xf4f7f8,transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.5,metalness:.3,alphaTest:.03}),fence:S_({map:mesh,transparent:true,side:T.DoubleSide,alphaTest:.04,roughness:.6,color:0xb7c4ba,depthWrite:false}),net:S_({map:mesh,transparent:true,opacity:.7,side:T.DoubleSide,alphaTest:.02,color:0x3f6b50,depthWrite:false}),
    memb:S_({map:ribs,color:0xf6f8f8,roughness:.55,side:T.DoubleSide}),pave:S_({map:pave,roughness:.85}),paint:S_({color:0xdedcd2,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),wood:S_({color:0x85603c,roughness:.75}),enji:S_({color:0x7d1428,roughness:.25,metalness:.25,envMapIntensity:1.2}),dark:S_({color:0x1b1d1e,roughness:.6}),bronze:S_({color:0x4f5348,metalness:.5,roughness:.5}),water:S_({color:0x2b93c4,roughness:.06,metalness:.1}),curb:S_({color:0x83847d,roughness:.9}),lamp:S_({color:0xffffff,emissive:0xfff0cc,emissiveIntensity:.6}),teal:S_({color:0x6fae9d,roughness:.7}),red:S_({color:0xb3242f,roughness:.5})};

  // ---- 101: glazed box behind a wavy perforated-aluminium veil
  const p101=W([[305,528],[497,518],[502,600],[310,611]]),g1=ground(wx(400),wz(612)),top1=g1+17.2;
  block(p101,top1,{wall:'white',bay:3.2,pier:.22,span:.7,dep:.22,fl:4.1,roof:'roof',para:.9});
  {for(const[a,b,l,d]of[[352,560,42,8],[402,563,12,10],[440,556,40,8]])box('white',wx(a),top1-.35,wz(b),-.05,l*S,2.2,d*S*1.4);for(const[a,b]of[[330,552],[372,545],[435,545],[470,541]])box('steel',wx(a),top1-.35,wz(b),-.05,14,1.5,2.2);
   // Shared vertices within each face, matching mitres at the corners.
   const sheet=bk('veil'),K=10,y0=g1+4.7,H=top1+1.1-y0;
   const normals=p101.map(([x,z],i)=>{const [X,Z]=p101[(i+1)%4],l=Math.hypot(X-x,Z-z);return[(Z-z)/l,(x-X)/l]});
   const corners=p101.map(([x,z],i)=>{
     const [a,b]=normals[(i+3)%4],[c,d]=normals[i],r=1.38/(1+a*c+b*d);
     return[x+(a+c)*r,z+(b+d)*r]
   });
   corners.forEach(([x,z],i)=>{
     const [X,Z]=corners[(i+1)%4],[nx,nz]=normals[i],L=Math.hypot(X-x,Z-z),n=Math.ceil(L/.16);
     const base=sheet.p.length/3;
     for(let k=0;k<=n;k++){
       const t=k/n,u=t*L,fade=Math.sin(Math.PI/2*Math.min(1,u/5,(L-u)/5));
       const px=x+(X-x)*t,pz=z+(Z-z)*t;
       const entry=i===2?Math.max(0,Math.min(1,(11-Math.abs(px-wx(412.5)))/4)):0;
       const lift=3.4*entry*entry*(3-2*entry);
       for(let j=0;j<=K;j++){
         const v=j/K,wave=fade*(.15*Math.sin(u*6.6+1.2*Math.sin(u*.9))+.06*Math.sin(u*2.3));
         const y=y0+H*v+lift*(1-v);
         sheet.p.push(px+nx*wave,y,pz+nz*wave);sheet.u.push(u,y-y0);
         if(k&&j&&!(i===2&&j===7&&Math.abs(px-wx(412.5))<6.2)){const h=base+k*(K+1)+j,l=h-K-1;sheet.i.push(h-1,l-1,l,h-1,l,h)}
       }
     }
   })}
  // leaf-shaped bridge with a curved belly and thin outward-leaning rails
  {const A=[wx(412.5),wz(691)],E=[wx(412.5),wz(601)],ya=ground(...A)+.06,yb=g1+4.75,N=28,Lz=E[1]-A[1],w=t=>4.3+.9*Math.sin(Math.PI*t)-.25*t,X=t=>A[0]+.9*Math.sin(Math.PI*t),Y=t=>ya+(yb-ya)*t+.32*Math.sin(Math.PI*t);
   decks.push({f:(x,z)=>{const t=(z-A[1])/Lz;return t<0||t>1||Math.abs(x-X(t))>w(t)-.1?null:Y(t)},side:(x,z)=>{const t=(z-A[1])/Lz;return t>0.02&&t<1&&Math.abs(Math.abs(x-X(t))-w(t))<.35?Y(t):null}});
   // Sweep a rectangular section along each sloping segment.
   const beam=(a,b,width,depth,first=false,last=false)=>{
     const post=a[2]===b[2];
     const section=([x,y,z])=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
       [x+i*width/2,y+(post?0:j*depth/2),z+(post?j*depth/2:0)]);
     const p=section(a),q=section(b);
     if(first)quad('steel',...p,[0,0,1,0,1,1,0,1]);
     if(last)quad('steel',...q.slice().reverse(),[0,0,1,0,1,1,0,1]);
     for(let i=0;i<4;i++){const j=(i+1)%4;quad('steel',p[i],q[i],q[j],p[j],[0,0,1,0,1,1,0,1])}
   };
   for(let k=0;k<N;k++){const t=k/N,u=(k+1)/N,P=(t,s,b)=>{const y=Y(t)+(b?-.25-1.15*(1-s*s)*(.35+.65*Math.sin(Math.PI*Math.min(1,t*1.05))):0);return[X(t)+s*w(t),y,A[1]+Lz*t]};
     quad('pave',P(t,-1),P(t,1),P(u,1),P(u,-1),[-w(t),t*42,w(t),t*42,w(u),u*42,-w(u),u*42]);for(let j=0;j<8;j++){const a=-1+j/4,b=a+.25;quad('white',P(t,b,1),P(t,a,1),P(u,a,1),P(u,b,1),[0,0,1,0,1,1,0,1])}
     for(const s of[-1,1]){const a=P(t,s),b=P(u,s),c=P(u,s,1),d=P(t,s,1);s<0?quad('white',d,a,b,c,[0,0,0,1,1,1,1,0]):quad('white',a,d,c,b,[0,0,0,1,1,1,1,0]);
       const edge=(f,h)=>[a[0]+(b[0]-a[0])*f+s*(-.012+h*.08),a[1]+(b[1]-a[1])*f+h,a[2]+(b[2]-a[2])*f];
       for(let q=0;q<4;q++)beam(edge(q/4,0),edge(q/4,1.12),.03,.05);
       for(const h of[.3,.58,.86,1.12])beam(edge(0,h),edge(1,h),h>1?.09:.025,h>1?.06:.025,k===0,k===N-1)}}
   for(const s of[-1,1]){const Q=(t,v)=>{const k=Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,.04+t*.92))),.7),a=v*1.9;return[X(t)+s*(w(t)+.15+2.1*k*Math.sin(a)*.8),Y(t)-.1+2.7*k*(1-Math.cos(a))/1.32,A[1]+Lz*t]};
     const n=46,m=6;for(let k=0;k<=n;k++)for(let j=0;j<m;j++)beam(Q(k/n,j/m),Q(k/n,(j+1)/m),.045,.045);for(let j=1;j<=m;j++)for(let k=0;k<n;k++)beam(Q(k/n,j/m),Q((k+1)/n,j/m),j==m?.11:.04,j==m?.11:.04)}
   for(const t of[.3,.72])for(const s of[-1,1])box('conc',X(t)+s*1.5,ground(X(t),A[1]+Lz*t)-.5,A[1]+Lz*t,0,.7,Y(t)-1.1-ground(X(t),A[1]+Lz*t)+.5,.7);
   const pz=wz(606);box('white',wx(412.5),yb+3.3,pz+.2,0,13,.28,4.2);for(const s of[-5.6,5.6])box('steel',wx(412.5)+s,yb,pz+1.6,0,.16,3.3,.16);box('glass',wx(412.5),yb,wz(604.6),0,8,3.2,.2);for(let i=-4;i<=4;i++)box('steel',wx(412.5)+i,yb,wz(604.6)+.14,0,.07,3.2,.08)}
  // 102, pool dome, gyms
  block(W([[543,523],[645,520],[646,547],[544,553]]),ground(wx(594),wz(556))+5.2,{wall:'white',bay:3,fl:4.4,roof:'memb',pier:.2,span:.9});
  {const a=wx(48),b=wx(192),c=wz(640),d=wz(720),y=ground(wx(195),wz(690)),N=36,M_=12,f=(i,j)=>{const u=i/N,v=j/M_,x=a+(b-a)*u,h=8.5+4.6*Math.sin(Math.PI*v)*(.65+.35*Math.sin(Math.PI*u))+.35*Math.abs(Math.sin(u*N*Math.PI/4));return[x+(v-.5)**2*(u>.9?-8:u<.1?8:0),y+(v==0||v==1?h-2.2:h),c+(d-c)*v]};
   for(let i=0;i<N;i++)for(let j=0;j<M_;j++)quad('memb',f(i,j+1),f(i+1,j+1),f(i+1,j),f(i,j),[i*4/3,j,(i+1)*4/3,j,(i+1)*4/3,j+1,i*4/3,j+1]);block(R(50,642,190,718),y+6.6,{wall:'conc',bay:4,fl:4.2,roof:'roof'});
   cap('water',R(194,651,226,686),y+.25);for(const q of[[193,650,227,651],[193,686,227,687],[227,650,229,687]])box('pave',wx((q[0]+q[2])/2),y-1,wz((q[1]+q[3])/2),0,(q[2]-q[0])*S+.6,1.4,(q[3]-q[1])*S+.6);solids.push({p:R(193,649,229,688),y1:y+1,y0:y-2})}
  for(const[q,h]of[[[[203,733],[283,729],[286,813],[208,816]],9.6]]){const p=W(q),y=Math.min(...p.map(v=>ground(...v)))+h;block(p,y,{bay:5.4,fl:4.6,span:2.3,pier:.7,roof:'memb',para:1.8});}
  // low store beside the sports hall: blank ivory ribbed walls (photo in the co-op student blog)
  {const p=W([[216,830],[281,826],[281,856],[218,859]]),g=Math.min(...p.map(v=>ground(...v)))-1,t=g+10,cx=(p[0][0]+p[2][0])/2,cz=(p[0][1]+p[2][1])/2;p.forEach((a,i)=>{const b=p[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]),n=Math.round(L/.9),sg=((b[1]-a[1])*(cx-a[0])-(b[0]-a[0])*(cz-a[1]))>0?-1:1,nx=(b[1]-a[1])/L*sg,nz=-(b[0]-a[0])/L*sg;box('stuc',(a[0]+b[0])/2-nx*.15,g,(a[1]+b[1])/2-nz*.15,an,L,10,.3);for(let k=0;k<=n;k++)box('stuc',a[0]+(b[0]-a[0])*k/n+nx*.04,g,a[1]+(b[1]-a[1])*k/n+nz*.04,an,.45,9.9,.08)});quad('memb',[p[3][0],t-.4,p[3][1]],[p[2][0],t-.4,p[2][1]],[p[1][0],t-.4,p[1][1]],[p[0][0],t-.4,p[0][1]],[0,0,8,0,8,4,0,4]);solids.push({p,y0:-99,y1:t})}
  // lattice light mast at the west end of the sports hall
  {const x=wx(297),z=wz(848),g=ground(x,z)-1,H=17;for(const a of[-.45,.45])for(const b of[-.45,.45])box('steel',x+a,g,z+b,0,.09,H,.09);for(let y=1;y<H;y+=1.3){for(const s of[-.45,.45]){box('steel',x,g+y,z+s,0,.95,.05,.05);box('steel',x+s,g+y,z,0,.05,.05,.95)}}for(const y of[H-2.4,H-.6])box('steel',x,g+y,z,0,1.6,.45,.5);box('steel',x,g+H,z,0,.05,3,.05)}
  // sports hall: pale panel walls under a shallow curved roof with an exposed eaves truss (photo in the co-op student blog)
  {const q=W([[296,746],[380,739],[384,840],[302,843]]),g=Math.min(...q.map(v=>ground(...v))),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],N=20,
     hh=s=>g+12.0+1.45*(1-Math.pow(Math.min(1,Math.abs(2*Math.max(0,Math.min(1,s))-1)),2.3)),BD=1.35,
     bar=(m,A,B,t)=>{const L=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),hx=B[0]-A[0],hz=B[2]-A[2],H=Math.hypot(hx,hz)||1,c=(B[1]-A[1])/L,k=H/L,n=[-hx/H*c*t/2,k*t/2,-hz/H*c*t/2],P=(V,s)=>[V[0]+n[0]*s,V[1]+n[1]*s,V[2]+n[2]*s];quad(m,P(A,-1),P(B,-1),P(B,1),P(A,1),[0,0,L,0,L,1,0,1]);quad(m,P(B,-1),P(A,-1),P(A,1),P(B,1),[0,0,L,0,L,1,0,1])};
   // walls of pale translucent panels; the open band under the curved roof shows a white steel truss
   q.forEach((a,i)=>{const b=q[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]),h=u=>i==0?hh(u):i==1?hh(1):i==2?hh(1-u):hh(0),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,an=Math.atan2(uz,ux),o=(c,d)=>[c[0]+uz*d,c[1]-ux*d];
     for(let k=0;k<N;k++){const s=k/N,t=(k+1)/N,A=mix(a,b,s),C=mix(a,b,t);quad('panel',[C[0],g-1.5,C[1]],[A[0],g-1.5,A[1]],[A[0],h(s)-BD,A[1]],[C[0],h(t)-BD,C[1]],[t*L,0,s*L,0,s*L,h(s)-BD-g,t*L,h(t)-BD-g]);quad('soff',[C[0],h(t)-BD,C[1]],[A[0],h(s)-BD,A[1]],[A[0],h(s),A[1]],[C[0],h(t),C[1]],[0,0,1,0,1,1,0,1]);
       const A1=o(A,.16),C1=o(C,.16);bar('white',[A1[0],h(s)-BD,A1[1]],[C1[0],h(t)-BD,C1[1]],.12);const D=k%2?[A1[0],h(s)-BD,A1[1]]:[A1[0],h(s)-.25,A1[1]],E=k%2?[C1[0],h(t)-.25,C1[1]]:[C1[0],h(t)-BD,C1[1]];bar('white',D,E,.07);box('white',A1[0],h(s)-BD,A1[1],an,.06,BD-.2,.06)}
     // corner lattice posts and thin vertical mullions
     for(const u of[.004,.03,.97,.996]){const c=o(mix(a,b,u),.2);box('white',c[0],g-1,c[1],an,.14,h(u)-g+.8,.14)}for(const u of[.004,.97])for(let y=0;y<9;y+=1.5){const A=o(mix(a,b,u),.2),C=o(mix(a,b,u+.026),.2);bar('white',[A[0],g+y,A[1]],[C[0],g+y+1.5,C[1]],.08)}
     for(let k=1;k<Math.round(L/2.4);k++){const u=k/Math.round(L/2.4),c=o(mix(a,b,u),.03);box('steel',c[0],g-1,c[1],an,.045,h(u)-BD-g+1,.045)}});
   const e=(s,t)=>mix(mix(q[0],q[3],t),mix(q[1],q[2],t),s),V=(s,t,d=0)=>{const c=e(s,t);return[c[0],hh(s)+d-(s<0||s>1?.25:0),c[1]]},S0=k=>-.045+1.09*k/N;
   for(let k=0;k<N;k++){const s=S0(k),t=S0(k+1),a=-.045,b=1.045;quad('memb',V(s,b,.3),V(t,b,.3),V(t,a,.3),V(s,a,.3),[0,s*42,0,t*42,50,t*42,50,s*42]);quad('soff',V(s,a),V(t,a),V(t,b),V(s,b),[0,0,1,0,1,1,0,1]);
     quad('fasc',V(s,b),V(t,b),V(t,b,.34),V(s,b,.34),[0,0,1,0,1,1,0,1]);quad('fasc',V(t,a),V(s,a),V(s,a,.34),V(t,a,.34),[0,0,1,0,1,1,0,1])}
   quad('fasc',V(1.045,1.045),V(1.045,-.045),V(1.045,-.045,.34),V(1.045,1.045,.34),[0,0,1,0,1,1,0,1]);quad('fasc',V(-.045,-.045),V(-.045,1.045),V(-.045,1.045,.34),V(-.045,-.045,.34),[0,0,1,0,1,1,0,1]);
   solids.push({p:q,y0:-99,y1:g+14})}
  {const p=W([[380,718],[395,725],[404,873],[390,873]]),y=-.1;cap('memb',p,y);p.forEach((a,i)=>{const b=p[(i+1)%4],n=i%2?14:1;for(let k=0;k<n;k++){const t=k/n;box('steel',a[0]+(b[0]-a[0])*t,ground(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)-.2,a[1]+(b[1]-a[1])*t,0,.18,5+y-ground(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)-5+.2,.18)}});for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4];box('white',(a[0]+b[0])/2,y-.35,(a[1]+b[1])/2,Math.atan2(b[1]-a[1],b[0]-a[0]),Math.hypot(b[0]-a[0],b[1]-a[1]),.4,.25)}}

  // ---- 100
  build100({box,quad,cap,solids,decks,scene,M});

  // ---- approach, bus terminal
  const along=(pts,step,f)=>{let r=0;for(let i=0;i<pts.length-1;i++){const a=[wx(pts[i][0]),wz(pts[i][1])],b=[wx(pts[i+1][0]),wz(pts[i+1][1])],L=Math.hypot(b[0]-a[0],b[1]-a[1]);let u=r;for(;u<L;u+=step)f(a[0]+(b[0]-a[0])*u/L,a[1]+(b[1]-a[1])*u/L,Math.atan2(b[1]-a[1],b[0]-a[0]));r=u-L}};
  const off=(pts,d)=>pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1]);return[p[0]-(b[1]-a[1])/L*d,p[1]+(b[0]-a[0])/L*d]});
  const app=[[505,1018],[560,1020],[598,1018.5]],app2=[[702,1010.4],[730,1006.2]],ns=[[415,698],[418,760],[426,850],[429,900],[433,945]];
  const curb=(pts)=>along(pts,1.5,(x,z,a)=>{const c=Math.cos(a),s=Math.sin(a),P=(u,v,h)=>{const X=x+c*u-s*v,Z=z+s*u+c*v;return[X,ground(x+c*u,z+s*u)+h,Z]};quad('curb',P(0,.09,.15),P(1.48,.09,.15),P(1.48,-.09,.15),P(0,-.09,.15),[0,0,1,0,1,1,0,1]);quad('curb',P(0,.09,-.2),P(1.48,.09,-.2),P(1.48,.09,.15),P(0,.09,.15),[0,0,1,0,1,1,0,1]);quad('curb',P(1.48,-.09,-.2),P(0,-.09,-.2),P(0,-.09,.15),P(1.48,-.09,.15),[0,0,1,0,1,1,0,1])});
  for(const a of[app,app2])for(const s of[5,-5])curb(off(a,s));curb(off(ns,8.6));curb(off(ns,-8.6));
  const lamp=(x,z)=>{const g=ground(x,z);box('frame',x,g,z,0,.11,4.6,.11);box('frame',x,g+4.6,z,0,.5,.08,.5);box('lamp',x,g+4.3,z,.78,.26,.32,.26);LAMPS.push([x,g+4.2,z]);solids.push({p:[[x-.15,z-.15],[x+.15,z-.15],[x+.15,z+.15],[x-.15,z+.15]],y0:g,y1:g+5})};
  along(off(app,6.8),22,lamp);along(off(app2,6.8),22,lamp);slopeWorks({box,quad,solids,decks,scene,M,curb,off,along,lamp});along(off(ns,10.4),24,lamp);along([[475,1150],[483,1200],[487,1300],[492,1400]],26,(x,z)=>lamp(x-3.2,z));
  const bench=(x,z,a)=>{const g=ground(x,z);for(let k=0;k<3;k++)box('wood',x-Math.sin(a)*(k-1)*.16,g+.42,z+Math.cos(a)*(k-1)*.16,a,1.7,.05,.13);for(const s of[-.6,.6])box('frame',x+Math.cos(a)*s,g,z+Math.sin(a)*s,a,.08,.42,.4)};
  along(off(ns,-10.6),21,bench);
  // fences and nets
  const fence=(pts,h,m='fence',close)=>{const q=W(close?[...pts,pts[0]]:pts);for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/3);for(let k=0;k<n;k++){const s=k/n,t=(k+1)/n,A=[a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s],C=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],y=ground(...A),y2=ground(...C);quad(m,[A[0],y,A[1]],[C[0],y2,C[1]],[C[0],y2+h,C[1]],[A[0],y+h,A[1]],[s*L,0,t*L,0,t*L,h,s*L,h]);box('steel',A[0],y-.2,A[1],0,.07,h+.25,.07)}solids.push({wall:[a,b],y0:-99,y1:Math.max(ground(...a),ground(...b))+h})}};
  const bb=[[467,880],[472,780],[498,727],[559,699],[621,704],[683,737],[724,783],[741,850],[729,907],[692,939],[621,964],[529,969],[474,936]];fence([[640,958],...bb.slice(10),...bb.slice(0,10),[660,951]],3.2);fence([[474,870],[467,895],[474,936],[529,969],[600,966]],11,'net');
  fence([[536,1066],[600,1058],[638,1058]],1.8);fence([[660,1058],[702,1058],[730,1070],[745,1096]],1.8);fence([[183,425],[285,330],[300,345],[330,400],[290,410],[205,460]],3.4,'fence',true);fence([[332,335],[410,318],[418,400],[340,408]],3.4,'fence',true);fence([[506,393.2],[580,380],[555,297],[420,329],[438,408],[497,394.8]],3.4);
  // baseball lines, bases, mound, football goals
  const strip=(m,a,b,w)=>{const A=[wx(a[0]),wz(a[1])],C=[wx(b[0]),wz(b[1])],L=Math.hypot(C[0]-A[0],C[1]-A[1]),n=Math.ceil(L/3),u=[-(C[1]-A[1])/L*w/2,(C[0]-A[0])/L*w/2];for(let k=0;k<n;k++){const P=(t,s)=>{const x=A[0]+(C[0]-A[0])*t+u[0]*s,z=A[1]+(C[1]-A[1])*t+u[1]*s;return[x,ground(x,z)+.035,z]};quad(m,P(k/n,1),P((k+1)/n,1),P((k+1)/n,-1),P(k/n,-1),[0,0,1,0,1,1,0,1])}};
  strip('paint',[497,943],[497,760],.12);strip('paint',[497,943],[700,930],.12);for(const[x,y]of[[497,943],[553,940],[555,884],[498,886]])box('white',wx(x),ground(wx(x),wz(y)),wz(y),.05,.45,.08,.45);
  for(const y of[1216,1386]){const x=wx(645),z=wz(y),g=ground(x,z);for(const s of[-3.66,3.66])box('white',x+s,g,z,0,.12,2.44,.12);box('white',x,g+2.4,z,0,7.4,.12,.12)}
  // parking bays and cars
  const cars=[];const cc=[0xf1f2f2,0xf1f2f2,0x2a2d31,0xa9adb1,0x7a1f26,0x27405f,0xd9d5c9];
  for(let x=520;x<690;x+=5.4){strip('paint',[x,642-(x-520)*.045],[x,653-(x-520)*.045],.1);if((x*37|0)%10<6)cars.push([x+2.7,647.5-(x-520)*.045,Math.PI/2])}for(let x=520;x<610;x+=5.4)if((x*13|0)%10<3)cars.push([x+2.7,622,Math.PI/2]);for(let y=1075;y<1300;y+=6)if((y*7)%10<5)cars.push([837+(y-1075)*.045,y,0]);for(let y=1300;y<1400;y+=6)if(y%4<2)cars.push([72,y,0]);for(let y=1168;y<1258;y+=6)if((y*7)%10<7)cars.push([154.6,y,0]);
  const lot=[],car=(X,Z,a,col)=>{const x=wx(X),z=wz(Z);lot.push({x,z,y:ground(x,z),a,col:'#'+col.toString(16).padStart(6,'0'),kind:(X*31+Z*17|0)%5<2?1:0});solids.push({p:[[-2.1,-.85],[2.1,-.85],[2.1,.85],[-2.1,.85]].map(([u,v])=>[x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)]),y0:-99,y1:ground(x,z)+1.4})};
  M.glass2=S_({color:0x11181b,roughness:.06,metalness:.5,envMapIntensity:1.3});const wheel=new T.CylinderGeometry(.32,.32,.2,18).rotateX(Math.PI/2),hub=new T.CylinderGeometry(.19,.19,.2,10).rotateX(Math.PI/2);
  for(const c of[[383.6,1200,Math.PI/2],[383.4,1218,Math.PI/2],[383,1242,Math.PI/2]])car(...c,cc[c[1]%3|0]);
  cars.sort((a,b)=>(a[0]*7.3+a[1]*13.7)%11-(b[0]*7.3+b[1]*13.7)%11);cars.slice(0,Q.cars).forEach((c,i)=>car(...c,cc[i*5%7]));parked(scene,lot);
  // floodlight masts beside the athletics ground
  M.mast=S_({color:0x4a342b,roughness:.7});for(const[X,Y,r]of[[553,1408,.7],[553,1165,-.7],[739,1408,2.4],[739,1165,-2.4]]){const x=wx(X),z=wz(Y),g=ground(x,z);box('mast',x,g-.5,z,0,.42,17,.42);box('mast',x,g+16.2,z,r+Math.PI/2,4.2,2.2,.3);for(let i=0;i<4;i++)for(let j=0;j<2;j++){const u=-1.5+i,c=Math.cos(r+Math.PI/2),q=Math.sin(r+Math.PI/2);box('lamp',x+c*u,g+16.5+j,z+q*u,r+Math.PI/2,.7,.6,.36)}solids.push({p:[[x-.3,z-.3],[x+.3,z-.3],[x+.3,z+.3],[x-.3,z+.3]],y0:-99,y1:g+17})}
  // ---- huts and pergola behind the ball-field net
  {const f=(u,v)=>ground(wx(u),wz(v)),b=(m,u,v,w,h,d,y=0)=>box(m,wx(u),f(u,v)+y,wz(v),-.03,w,h,d),so=(u,v,w,d,h)=>solids.push({p:[[wx(u)-w/2,wz(v)-d/2],[wx(u)+w/2,wz(v)-d/2],[wx(u)+w/2,wz(v)+d/2],[wx(u)-w/2,wz(v)+d/2]],y0:-99,y1:f(u,v)+h});
   b('white',482,708,9.6,3.1,2.8,-.3);b('steel',482,708,10,.12,3.4,2.8);for(const u of[476,482,488])b('sash',u,711,1.6,2,.08);so(482,708,9.6,2.8,3);b('panel',469,725,4.8,2.9,5.8,-.3);b('steel',469,725,5.2,.12,6.2,2.6);so(469,725,4.8,5.8,2.8);
   for(let i=0;i<6;i++)for(const v of[732.4,738.8])b('white',442+i*6.6,v,.14,2.7,.14,-.2);for(const v of[732.4,738.8])b('wood',458.5,v,16.6,.16,.12,2.5);for(let i=0;i<=26;i++)b('wood',442+i*1.27,735.6,.09,.13,4.2,2.66);for(const u of[449,460,470])bench(wx(u),wz(735.6),0)}
  // ---- throwing circle, sand pits and runways north of the track
  M.runway=S_({color:0x7a382c,roughness:.95});strip('runway',[574,1095.6],[684,1088.6],3.2);strip('paint',[574,1095.6],[684,1088.6],.08);{const a=[wx(552),wz(1080)],b=[wx(704),wz(1102)];paved.push([a[0],wz(1084),b[0],b[1]],[wx(566),wz(1068),wx(676),wz(1080)])}strip('pave',[556,1096.6],[574,1095.6],4.4);strip('pave',[684,1088.6],[701,1087.6],5);strip('pave',[569,1077],[586,1076],7);strip('slab',[590,1075.6],[672,1070.6],2.6);
  // ---- roofed gap between the two halls and the low annexe of the pool
  {const y=Math.max(ground(wx(290),wz(745)),ground(wx(290),wz(815)))+4.2;box('roof',wx(290.4),y,wz(780),-.03,5.6,.25,40);for(let i=0;i<7;i++)for(const u of[285.6,295])box('steel',wx(u),ground(wx(u),wz(742+i*12.6))-.2,wz(742+i*12.6),0,.16,y+.2-ground(wx(u),wz(742+i*12.6)),.16)}
  for(const q of[[[15,697],[47,694],[47,716],[15,718]],[[112,721.5],[200,718],[201,728],[113,731]]]){const p=W(q);block(p,Math.max(...p.map(v=>ground(...v)))+4,{wall:'white',bay:3.6,fl:4,roof:'roof',pier:.3,span:1.2})}
  // roundabout and the winged-horse sculpture
  M.lawn=S_({map:(t=>{t=t.clone();t.repeat.set(9,9);return t})(M.hedgeM.map),color:0xb9c48c,roughness:1});
  // signs
  const sign=(X,Z,a,t,s)=>{const x=wx(X),z=wz(Z),g=ground(x,z),tx=canvasTex(512,160,(c)=>{c.fillStyle='#f3f1ea';c.fillRect(0,0,512,160);c.fillStyle='#7d1428';c.fillRect(0,0,16,160);c.fillStyle='#22282a';c.font='900 62px "Zen Kaku Gothic New","Noto Sans CJK JP",sans-serif';c.fillText(t,40,76);c.font='500 34px "Zen Kaku Gothic New",sans-serif';c.fillText(s,42,128)});const m=new T.Mesh(new T.BoxGeometry(2.1,.66,.07),S_({map:tx,roughness:.5}));m.position.set(x,g+1.55,z);m.rotation.y=a;m.castShadow=true;scene.add(m);for(const q of[-.8,.8])box('frame',x+Math.cos(a)*q-Math.sin(a)*.06,g,z-Math.sin(a)*q-Math.cos(a)*.06,0,.06,1.9,.06)};
  // plaza details from the photographs: campus map board, recycling bins, manhole covers, joints and old cracks in the asphalt
  {const mt=canvasTex(1024,1024,c=>{c.fillStyle='#a9c2d3';c.fillRect(0,0,1024,1024);const F='"Zen Kaku Gothic New","Noto Sans CJK JP",sans-serif',tx=(t,x,y,z=20,w=500,col='#23303a')=>{c.fillStyle=col;c.font=`${w} ${z}px ${F}`;c.fillText(t,x,y)},ln=(w,...q)=>{c.lineWidth=w;c.beginPath();q.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()},bl=(...r)=>{c.fillStyle='#4a5a66';for(const[x,y,w,h]of r)c.fillRect(x,y,w,h)};
   c.lineJoin=c.lineCap='round';
   for(const[col,e]of[['#5c6d79',5],['#dfe8ec',0]]){c.strokeStyle=col;ln(15+e,[415,185],[480,265],[560,380],[690,555],[745,800],[705,980]);ln(15+e,[215,300],[300,270],[420,245],[480,265]);ln(13+e,[420,245],[450,350],[520,385],[575,385]);ln(15+e,[240,515],[560,515],[560,360]);ln(15+e,[400,515],[402,705]);ln(15+e,[300,365],[430,375],[495,440],[495,515]);ln(13+e,[240,515],[185,580],[185,660],[240,705],[560,705],[615,645],[615,515]);ln(13+e,[402,705],[500,770],[640,850],[745,880]);ln(13+e,[620,390],[620,680],[670,680]);ln(13+e,[745,880],[925,480])}
   c.strokeStyle='#5c6d79';c.lineWidth=3;c.beginPath();c.ellipse(292,612,82,58,0,0,7);c.stroke();c.beginPath();c.ellipse(292,612,58,36,0,0,7);c.stroke();ln(3,[425,540],[590,540],[590,660],[540,690],[425,690],[425,540]);for(const y of[395,470,545])c.strokeRect(745,y,70,58);c.strokeRect(650,690,78,95);
   bl([265,325,70,28],[295,365,40,40],[262,385,55,25],[210,435,40,55],[240,455,200,38],[375,370,55,60],[515,410,65,95],[565,310,50,90],[660,455,34,110],[660,580,34,60],[500,265,24,20]);c.fillStyle='#cfdbe2';c.fillRect(300,412,66,40);c.fillStyle='#dfe8ec';c.beginPath();c.arc(402,712,12,0,7);c.fill();
   c.fillStyle='#b3202c';c.fillRect(560,38,30,30);tx('早稲田大学 所沢キャンパス',602,66,33,700);tx('TOKOROZAWA CAMPUS  WASEDA UNIVERSITY',602,90,15);
   tx('100号館',150,400,25,700);tx('105号館',505,400,21,700,'#fff');tx('スポーツホール',508,535,15);tx('106号館',560,300,21,700);tx('アクアアリーナ',622,340,15);tx('101号館',634,447,21,700);tx('102号館',634,665,21,700);tx('108号館',480,254,19,700);tx('南門',235,265,17);tx('北門',640,370,17);tx('正門',470,790,18);tx('陸上競技場',246,618,18);tx('野球場',478,618,18);tx('テニスコート',728,384,16);tx('調整池',662,745,16);tx('スクールバス停',520,752,17);
   c.fillStyle='#d2242c';c.beginPath();c.arc(384,700,9,0,7);c.fill();tx('現在位置',320,690,23,700,'#d2242c');
   c.strokeStyle='#23303a';c.lineWidth=4;c.beginPath();c.arc(880,170,30,0,7);c.stroke();ln(4,[850,170],[910,170]);ln(4,[880,140],[880,200]);tx('N',918,180,26,700);
   c.fillStyle='#e6edf0';for(const x of[90,260,430,600])c.fillRect(x,880,155,100);tx('AED設置場所',100,908,18,700,'#b3202c');tx('車椅子設置場所',270,908,18,700);tx('担架設置場所',440,908,18,700);tx('ストレッチャー',610,908,18,700);c.fillStyle='#8a99a3';for(const x of[90,260,430,600])for(let k=0;k<5;k++)c.fillRect(x+10,922+k*11,95+(k*37%40),4)});
   const mm_=S_({map:mt,roughness:.5}),put=(X,Y,a)=>{const x=wx(X),z=wz(Y),g=ground(x,z),m=new T.Mesh(new T.BoxGeometry(1.8,1.8,.06),[M.steel,M.steel,M.steel,M.steel,mm_,M.steel]),c=Math.cos(a),q=Math.sin(a);m.position.set(x,g+1.55,z);m.rotation.y=a;m.castShadow=true;scene.add(m);for(const o of[-.95,.95])box('white',x+c*o,g-.2,z-q*o,a,.09,2.75,.09);const r=Math.abs(c)*.95+.12,t=Math.abs(q)*.95+.12;solids.push({p:[[x-r,z-t],[x+r,z-t],[x+r,z+t],[x-r,z+t]],y0:g-1,y1:g+2.5})};put(752,1029.6,Math.PI);
   const x=wx(431.5),z=wz(1032.5);put(431.5,1032.5,Math.PI/2);
   ['enji','steel','teal' in M?'teal':'steel','steel'].forEach((c,i)=>{const Z=z+2.2+i*.72;box(c,x-.6,ground(x-.6,Z)-.05,Z,0,.5,.82,.56);box('dark',x-.6,ground(x-.6,Z)+.77,Z,0,.53,.08,.59)})}
  {const mh=canvasTex(128,128,c=>{c.fillStyle='#4a4b4c';c.fillRect(0,0,128,128);c.strokeStyle='#2b2c2d';c.lineWidth=3;for(let i=0;i<8;i++)for(let j=0;j<8;j++)c.strokeRect(i*16+3,j*16+3,9,9);c.lineWidth=7;c.beginPath();c.arc(64,64,60,0,7);c.stroke()}),mm=S_({map:mh,roughness:.6,metalness:.45,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),gm=new T.CircleGeometry(.36,24);
   for(const[X,Y]of[[452,1012],[461,1026],[470,1001],[383,1072],[381,1098],[379,1128],[362,1350],[372,900],[345,889],[270,1340],[272,1392],[300,1424],[417,770],[423,840],[150,1040],[148,1130],[745,1000],[790,965]]){const x=wx(X),z=wz(Y),h=.6,n=new T.Vector3(ground(x-h,z)-ground(x+h,z),2*h,ground(x,z-h)-ground(x,z+h)).normalize(),m=new T.Mesh(gm,mm);m.position.set(x,ground(x,z)+(X<310&&Y>1290?.1:.02),z);m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);m.receiveShadow=true;scene.add(m)}
   M.crack=S_({color:0x3d3e40,roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
   const crack=(X,Y,a,L,w=.016)=>{let x=X,y=Y;for(let k=0;k<L;k++){const b=a+(rnd()-.5)*.9,X2=x+Math.cos(b)*2.2,Y2=y+Math.sin(b)*2.2;strip('crack',[x,y],[X2,Y2],w);x=X2;y=Y2}};
   strip('crack',[466,995],[466,1050],.02);strip('crack',[446,1022],[490,1021],.02);crack(472,1008,.4,9);crack(480,1036,2.6,10);crack(455,1040,.2,8);crack(424,820,1.4,12);crack(384,1060,1.6,14);crack(376,1150,1.7,12);crack(360,892,.2,9);crack(150,1060,1.5,16);crack(780,985,.8,9)}
  M.gateF=S_({color:0x5a6863,roughness:.55,metalness:.3});M.pipeB=S_({color:0x6f8893,roughness:.5,metalness:.3});sign(452,985,Math.PI/2,'← 100号館','101号館 →');sign(425,700,0,'101号館','橋を渡って正面');busStop({scene,solids,box,strip,bench,sign,M});
  // plain houses beyond the north road
  for(const[x,y]of[[60,470],[95,500],[30,520],[250,300],[215,260],[330,280],[425,295],[600,345],[655,340],[730,300],[950,330],[960,470],[960,520],[880,655],[930,700],[850,725],[60,900],[80,935],[990,400]]){const X=wx(x),Z=wz(y),g=ground(X,Z),a=rnd()*.6-.3,w=8+rnd()*4,d=7+rnd()*3,h=5.6+rnd();box('white',X,g-1,Z,a,w,h+1,d);const c=Math.cos(a),s=Math.sin(a),P=(u,yy,v)=>[X+c*u-s*v,g+yy,Z+s*u+c*v],k=rnd()>.5?'roof':'frame',u=w/2+.6,v=d/2+.6;quad(k,P(-u,h-.1,v),P(u,h-.1,v),P(u,h+2.2,0),P(-u,h+2.2,0),[0,0,w,0,w,4,0,4]);quad(k,P(u,h-.1,-v),P(-u,h-.1,-v),P(-u,h+2.2,0),P(u,h+2.2,0),[0,0,w,0,w,4,0,4]);solids.push({p:[P(-u,0,-v),P(u,0,-v),P(u,0,v),P(-u,0,v)].map(q=>[q[0],q[2]]),y0:-99,y1:99})}

  M.shrubM=S_({color:0x3c5a24,roughness:1});
  {const t=canvasTex(256,256,g=>{g.fillStyle='#cfd5d8';g.fillRect(0,0,256,256);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=`rgba(${rnd()>.5?'255,255,255':'120,135,145'},${rnd()*.10})`;g.fillRect(i*64,j*64,64,64)}g.strokeStyle='#a7b0b5';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,256);g.moveTo(0,i*64);g.lineTo(256,i*64);g.stroke()}});t.repeat.set(1/7.2,1/7.2);M.panel=S_({map:t,roughness:.45,metalness:.15,side:T.DoubleSide})}M.memb.side=T.DoubleSide;M.cedarL=S_({color:0x776e60,roughness:.9,side:T.DoubleSide});M.tile=S_({map:pave,color:0xa9a59c,roughness:.88,side:T.DoubleSide});M.railD=S_({color:0x4d5450,metalness:.55,roughness:.5});M.treadM=S_({map:pave,color:0xd8cdb8,roughness:.9});M.hedgeD=M.hedgeM.clone();M.hedgeD.map=M.hedgeM.map.clone();M.hedgeD.map.repeat.set(.55,.55);M.hedgeD.bumpMap=M.hedgeD.map;M.hedgeD.side=T.DoubleSide;M.stucD=M.stuc.clone();M.stucD.side=T.DoubleSide;M.tarD=M.tar.clone();M.tarD.side=T.DoubleSide;
  // after dark: lamps glow and some rooms stay lit
  M.glass.emissive.set(0xffd9a0);M.glass.emissiveMap=M.glass.map;M.glass.emissiveIntensity=0;// other places that are lit in the evening: gate, inner entrance, bus stop, building 101 door
  for(const[x,y,h]of[[410,1020,3.3],[276.5,1424,3.1],[258,1392,2.8],[776,1008,2.7],[414,640,3],[334,1418,3.4]])LAMPS.push([wx(x),ground(wx(x),wz(y))+h,wz(y)]);
  GLOW.push([M.lamp,.6,3.2],[M.glass,0,.42]);if(M.dLamp)GLOW.push([M.dLamp,1.6,2.6]);
  const lay=layout(B);bakeMark=mark(B);globalThis.__bake?.(B,M,lay,bakeMark);
  for(const k in B){const o=B[k],g=new T.BufferGeometry;if(o.b){g.setAttribute('bk',new T.BufferAttribute(o.b,2));if(!/^(glass2|dGlass|fence|hedgeM|hedgeD|dWarm|dZig|foyer|dLamp)$/.test(k))lit(M[k])}g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setIndex(o.i);if(k==='veil')g.computeVertexNormals();else g.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));const m=new T.Mesh(g,M[k]||console.error('no material',k));m.castShadow=!['veil','net','paint','water','lamp','sky'].includes(k);m.receiveShadow=true;scene.add(m)}
  solids.forEach(s=>{const q=s.p||s.wall;s.b=[Math.min(...q.map(v=>v[0]))-.6,Math.min(...q.map(v=>v[1]))-.6,Math.max(...q.map(v=>v[0]))+.6,Math.max(...q.map(v=>v[1]))+.6]});index();if(!globalThis.__noauto)autoSolid();
}
// every drawn box that stands in the way (pillars, low walls, tables, boards) stops people too, unless an outline already covers it
function autoSolid(){const add=[];for(const[x,y,z,an,l,h,d]of BX){if(Math.max(l,d)<.09)continue;const t=y+h;let f=ground(x,z);for(const k of decks){const v=k.f(x,z);if(v!=null&&v<t+.15&&v>f)f=v}
    if(t-f<.5||y-f>1.45)continue;const w=blocked(x,z,0,Math.max(f,y));if(w&&!w.wall)continue;const c=Math.cos(an),s=Math.sin(an),a=l/2,e=d/2,p=[[-a,-e],[a,-e],[a,e],[-a,e]].map(([u,v])=>[x+c*u-s*v,z+s*u+c*v]);add.push({p,y0:y,y1:t,auto:1,b:[Math.min(...p.map(v=>v[0]))-.6,Math.min(...p.map(v=>v[1]))-.6,Math.max(...p.map(v=>v[0]))+.6,Math.max(...p.map(v=>v[1]))+.6]})}
  solids.push(...add);index();BX.length=0}
const seg=(x,z,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v)));return Math.hypot(x-a[0]-u*t,z-a[1]-v*t)};
// outlines are looked up through a 4 m grid; whatever is added later (stalls, nets) is kept in a short tail list
let cellN=0;const cells=new Map,ck=(a,b)=>a*8192+b;
export const index=()=>{cells.clear();cellN=solids.length;solids.forEach(s=>{const b=s.b;for(let i=Math.floor(b[0]/4);i<=Math.floor(b[2]/4);i++)for(let j=Math.floor(b[1]/4);j<=Math.floor(b[3]/4);j++){const k=ck(i,j);let L=cells.get(k);L||cells.set(k,L=[]);L.push(s)}})};
const touches=(s,x,z,r,y)=>{const b=s.b;if(x<b[0]||x>b[2]||z<b[1]||z>b[3])return false;if(y!==undefined&&(y>s.y1-.1||y+1.6<s.y0))return false;
  if(s.wall)return seg(x,z,...s.wall)<r;const p=s.p;let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){if((p[i][1]>z)!=(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;if(r&&seg(x,z,p[i],p[j])<r)return true}return c};
export function blocked(x,z,r=.35,y){const L=cells.get(ck(Math.floor(x/4),Math.floor(z/4)));if(L)for(const s of L)if(touches(s,x,z,r,y))return s;for(let i=cellN;i<solids.length;i++)if(touches(solids[i],x,z,r,y))return solids[i];return null}
export function touching(x,z,r,y){const o=[],L=cells.get(ck(Math.floor(x/4),Math.floor(z/4)));if(L)for(const s of L)if(touches(s,x,z,r,y))o.push(s);for(let i=cellN;i<solids.length;i++)if(touches(solids[i],x,z,r,y))o.push(solids[i]);return o}
// how far to move so that a round body of radius r only just touches this outline: [dx,dz], or null
export function pushOut(s,x,z,r){const p=s.p||s.wall,n=s.p?p.length:1;let d=1e9,qx=0,qz=0,c=false;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%p.length],u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1))),X=a[0]+u*t,Z=a[1]+v*t,e=Math.hypot(x-X,z-Z);if(e<d){d=e;qx=X;qz=Z}if(s.p&&(a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}
  if(!c&&d>=r||d<1e-6)return null;const k=(c?-(d+r):r-d)/d;return[(x-qx)*k,(z-qz)*k]}
