// A round body among walls, trees and people: slides along any edge, never ends up inside, and finds its way out if something put it there.
import {touching,pushOut} from './campus.js';
const R=.34,TAU=Math.PI*2;
export function body({P,hit,blocked,floorAt,trees,people}){
  let side=1,ax=0,az=0,at=0;
  const trunk=t=>.3*t.s*(t.w||1)+.28;
  // ---- space: is there room to walk away from here?
  function room(x,z,y,max=260){const G=.4,seen=new Set(['0,0']),Q=[[0,0,y]];for(let q=0;q<Q.length&&Q.length<max;q++){const[i,j,h]=Q[q];for(const[a,b]of[[1,0],[0,1],[-1,0],[0,-1]]){const k=(i+a)+','+(j+b);if(seen.has(k))continue;seen.add(k);const X=x+(i+a)*G,Z=z+(j+b)*G;if(!hit(X,Z,h))Q.push([i+a,j+b,floorAt(X,Z,h)])}}return Q.length>=max}
  // the nearest place with room around it
  function free(x,z,y){const g=(X,Z)=>floorAt(X,Z,y??99),ok=(X,Z)=>{const h=g(X,Z);return!hit(X,Z,h)&&room(X,Z,h)};if(ok(x,z))return[x,z,g(x,z)];for(let r=.4;r<30;r+=r<6?.4:1)for(let k=0,n=Math.ceil(TAU*r/.7);k<n;k++){const X=x+Math.cos(k/n*TAU)*r,Z=z+Math.sin(k/n*TAU)*r,h=g(X,Z);if(y!=null&&Math.abs(h-y)>3||!ok(X,Z))continue;return[X,Z,h]}return null}
  const out=()=>{const q=free(P.x,P.z,P.y)||free(P.x,P.z);if(q){[P.x,P.z,P.y]=q;P.vy=0;P.air=false}return!!q};
  // ---- people near enough to matter
  let near=[];const scan=()=>{near=[];for(const L of people())for(const b of L)if(b&&b.g?.visible!==false&&b.x!=null&&Math.abs(b.x-P.x)<3&&Math.abs(b.z-P.z)<3&&Math.abs((b.y??P.y)-P.y)<1.5)near.push(b)};
  function crowd(){const m=P.bike?.68:.52;for(const b of near){let dx=P.x-b.x,dz=P.z-b.z,d=Math.hypot(dx,dz);if(d>=m)continue;if(d<.01){dx=Math.sin(P.h+1.57);dz=Math.cos(P.h+1.57);d=1}const ux=dx/d,uz=dz/d;let e=m-Math.min(d,m);
      if(b.mv){const k=e*.6,X=b.x-ux*k,Z=b.z-uz*k;if(!blocked(X,Z,.2,b.y??P.y)){b.x=X;b.z=Z;e-=k}}
      // give way sideways too, so two people meeting head-on slip past each other
      const X=P.x+ux*e,Z=P.z+uz*e;if(!hit(X,Z,P.y)){P.x=X;P.z=Z}else if(b.mv){const X=b.x-ux*e,Z=b.z-uz*e;if(!blocked(X,Z,.2,b.y??P.y)){b.x=X;b.z=Z}}}}
  // ---- one short step
  function step(dx,dz){const l=Math.hypot(dx,dz);if(l<1e-6)return 0;const x0=P.x,z0=P.z,y=P.y;let x=x0+dx,z=z0+dz;
    if(hit(x,z,y)){let ok=false;
      for(let n=0;n<4;n++){let m=false;for(const s of touching(x,z,R,y)){const q=pushOut(s,x,z,R+.003);if(q){x+=q[0];z+=q[1];m=true}}for(const t of trees(x,z)){const r=trunk(t),d=Math.hypot(x-t.x,z-t.z);if(d<r&&d>1e-4){x+=(x-t.x)/d*(r-d+.003);z+=(z-t.z)/d*(r-d+.003);m=true}}if(!m)break}
      ok=!hit(x,z,y)&&Math.hypot(x-x0,z-z0)<l*1.35+.02;
      if(!ok)for(const a of[.4,.8,1.2,1.5]){for(const s of[side,-side]){const c=Math.cos(a*s),q=Math.sin(a*s),k=Math.max(.15,Math.cos(a));x=x0+(dx*c-dz*q)*k;z=z0+(dx*q+dz*c)*k;if(!hit(x,z,y)){side=s;ok=true;break}}if(ok)break}
      if(!ok)return 0}
    P.x=x;P.z=z;return Math.min(1,Math.hypot(x-x0,z-z0)/l)}
  // standing on a hedge, a bench or a car roof
  const top=(x,z,y)=>{let t=-1e9;for(const s of touching(x,z,.16))if(s.y1<=y+.12&&s.y1>t)t=s.y1;return t};
  // ---- a whole frame; returns how much of the wanted way was covered (0-1)
  function go(d,push,dt){scan();if(!P.air&&hit(P.x,P.z,P.y))out();const n=Math.max(1,Math.ceil(d/.16)),sx=Math.sin(P.h)*d/n,sz=Math.cos(P.h)*d/n;let got=0;for(let i=0;i<n;i++){got+=step(sx,sz);if(near.length)crowd()}
    // pushing, but going nowhere: leave a closed pocket, stay if it is only a wall ahead
    if(push&&Math.hypot(P.x-ax,P.z-az)<.5)at+=dt;else{ax=P.x;az=P.z;at=0}if(at>1.6){at=0;if(!P.air&&!room(P.x,P.z,P.y))out()}
    return got/n}
  // ---- people keep out of each other's way
  function mingle(dt){const L=[];for(const l of people())for(const b of l)if(b&&b.mv&&b.g?.visible!==false&&b.x!=null&&Math.abs(b.x-P.x)<40&&Math.abs(b.z-P.z)<40)L.push(b);const k=Math.min(1,dt*7);
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];let dx=a.x-b.x,dz=a.z-b.z;const d=Math.hypot(dx,dz);if(d>=.62||Math.abs((a.y||0)-(b.y||0))>1.5)continue;if(d<.02){dx=.7;dz=.7}const q=(.62-d)*.5*k/Math.max(d,.05);for(const[p,s]of[[a,1],[b,-1]]){const X=p.x+dx*q*s,Z=p.z+dz*q*s;if(!blocked(X,Z,.2,p.y)){p.x=X;p.z=Z}}}}
  return{go,free,room,out,top,mingle,near:()=>near}}
