// Light worked out beforehand in Blender (Cycles): how much sky each surface sees, how the noon sun bounces, how far the lamps reach.
// Every flat piece of the buildings gets its own small rectangle in one picture; the ground has a second picture seen from above.
import * as T from 'three';
export const SIZE=2048,SKIP=new Set(['veil','net','water','lamp','sky','glass']);
const U={sky:{value:1},sun:{value:0},lamp:{value:0},sunC:{value:new T.Color(1,.96,.88)},lampC:{value:new T.Color(1,.80,.55)},on:{value:0}},A={value:null},G={value:null};
// ---- the same layout is worked out here and when exporting, so only the pictures need to be stored
export function layout(B){const L=[];for(const k in B){if(SKIP.has(k))continue;const o=B[k];for(const[s,n]of o.q){const P=i=>[o.p[(s+i)*3],o.p[(s+i)*3+1],o.p[(s+i)*3+2]],a=P(0);let ux=[1,0,0],vx=[0,0,1];
      if(n==4&&!o.flat?.has(s)){const b=P(1),d=P(3),N=[o.n[s*3],o.n[s*3+1],o.n[s*3+2]];let u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...u);if(l<1e-5){u=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];l=Math.hypot(...u)||1}ux=u.map(q=>q/l);vx=[N[1]*ux[2]-N[2]*ux[1],N[2]*ux[0]-N[0]*ux[2],N[0]*ux[1]-N[1]*ux[0]]}
      const c=[];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<n;i++){const q=P(i),d=[q[0]-a[0],q[1]-a[1],q[2]-a[2]],x=d[0]*ux[0]+d[1]*ux[1]+d[2]*ux[2],y=d[0]*vx[0]+d[1]*vx[1]+d[2]*vx[2];c.push(x,y);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}L.push({k,s,n,c,x0,y0,w:Math.max(x1-x0,1e-4),h:Math.max(y1-y0,1e-4),i:L.length})}}
  const t=(m,r)=>m<.3?1:Math.min(400,Math.ceil(m/r)+1);let res=.2,H;
  for(;;){for(const c of L){c.tw=t(c.w,res);c.th=t(c.h,res)}const S=[...L].sort((a,b)=>b.th-a.th||b.tw-a.tw||a.i-b.i);let x=0,y=0,row=0;for(const c of S){if(x+c.tw+2>SIZE){x=0;y+=row;row=0}c.X=x;c.Y=y;x+=c.tw+2;row=Math.max(row,c.th+2)}H=y+row;if(H<=SIZE)break;res*=1.06}
  for(const k in B)if(!SKIP.has(k))B[k].b=new Float32Array(B[k].p.length/3*2);
  for(const c of L){const o=B[c.k].b;for(let i=0;i<c.n;i++){const f=(v,o,w,n)=>n<2?.5:.5+(v-o)/w*(n-1);o[(c.s+i)*2]=(c.X+1+f(c.c[i*2],c.x0,c.w,c.tw))/SIZE;o[(c.s+i)*2+1]=(c.Y+1+f(c.c[i*2+1],c.y0,c.h,c.th))/SIZE}}
  return{res,H,n:L.length,L}}
// a short fingerprint: if the buildings ever change, the old pictures are left unused
export function mark(B){let h=7;for(const k in B){if(SKIP.has(k))continue;const p=B[k].p;h=Math.imul(h,31)+p.length|0;for(let i=0;i<p.length;i+=37)h=Math.imul(h,31)+Math.round(p[i]*20)|0}return h}
const CODE=`#include <aomap_fragment>
{vec2 bv=BKUV;vec3 bk=bv.x<=0.?vec3(.8165,0.,0.):texture2D(uBk,bv).rgb;bk*=bk;float sk=mix(1.,clamp(bk.r*1.62,.2,1.25),uSky);reflectedLight.indirectDiffuse*=sk;reflectedLight.indirectSpecular*=min(1.,sk*1.1);
reflectedLight.indirectDiffuse+=diffuseColor.rgb*(bk.b*uSun*uSunC+bk.g*uLamp*uLampC);}`;
export function lit(m,ground){if(!m||m.userData.bk||!m.isMeshStandardMaterial)return;m.userData.bk=1;const old=m.onBeforeCompile,key=m.customProgramCacheKey?.call(m);
  m.onBeforeCompile=function(s,r){old.call(this,s,r);Object.assign(s.uniforms,{uBk:ground?G:A,uSky:U.sky,uSun:U.sun,uLamp:U.lamp,uSunC:U.sunC,uLampC:U.lampC});
    if(!ground){s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 bk;varying vec2 vBk;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBk=bk;')}
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uBk;uniform float uSky,uSun,uLamp;uniform vec3 uSunC,uLampC;'+(ground?'':'varying vec2 vBk;')).replace('#include <aomap_fragment>',CODE.replace('BKUV',ground?'((vW.xz-uO.xy)/uO.zw*vec2(1.,-1.)+vec2(0.,1.))':'vBk'))};
  m.customProgramCacheKey=()=>'bk'+(ground?'g':'')+(key||'')+old.toString();m.needsUpdate=true}
// how open the sky is above a spot on the ground (0..1), for grass and bushes
let SH=null;export function shade(u,v){if(!SH)return 1;const i=u*540|0,j=v*700|0;if(i<0||j<0||i>539||j>699)return 1;const q=SH[j*540+i]/255;return Math.min(1,q*q*1.5)}
const blank=()=>{const t=new T.DataTexture(new Uint8Array([208,0,0,255]),1,1);t.needsUpdate=true;return t};A.value=blank();G.value=blank();
export async function loadBake(h,anis=4){try{const j=await(await fetch('bake.json')).json();if(j.mark!==h)return false;const L=new T.TextureLoader,[a,g]=await Promise.all(['bake-a.jpg','bake-g.jpg'].map(f=>L.loadAsync(f)));for(const t of[a,g]){t.colorSpace=T.NoColorSpace;t.anisotropy=anis}a.generateMipmaps=false;a.minFilter=T.LinearFilter;a.wrapS=a.wrapT=T.ClampToEdgeWrapping;A.value=a;G.value=g;try{const c=document.createElement('canvas');c.width=540;c.height=700;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(g.image,0,0,540,700);const d=x.getImageData(0,0,540,700).data;SH=new Uint8Array(540*700);for(let i=0;i<SH.length;i++)SH[i]=d[i*4]}catch{}U.on.value=1;setBake(cur);return true}catch{return false}}
// strength for each time of day: sky share, bounced noon sun, lamps
const MODE={morn:[.95,.35,0],noon:[1,2.2,0],eve:[.95,.3,.25],night:[.9,0,1.6],ouma:[.9,0,.5]};let cur='noon';
export function setBake(t){cur=t;const q=MODE[t]||MODE.noon,o=U.on.value;U.sky.value=q[0]*o;U.sun.value=q[1]*o;U.lamp.value=q[2]*o}
export const tune=U,modes=MODE;
