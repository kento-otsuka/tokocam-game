// Students: light figures (merged, vertex coloured) that walk the campus routes, wait for the bus and sit in front of the dining hall.
import * as T from 'three';
import {figure,mat} from './crowd.js';
import {MUTTER,PAIR} from './gags.js';
import {wx,wz,ground} from './world.js';
// a figure that never moves its limbs is one mesh
export function bake(p){p.g.updateMatrixWorld(true);const inv=p.g.matrixWorld.clone().invert(),A={};let n=0;p.g.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.applyMatrix4(inv.clone().multiply(o.matrixWorld));for(const k in g.attributes)(A[k]??=[]).push(g.attributes[k].array);n+=g.attributes.position.count});
  const g=new T.BufferGeometry;for(const k in A){const a=new Float32Array(n*3);let u=0;for(const q of A[k]){a.set(q,u);u+=q.length}g.setAttribute(k,new T.BufferAttribute(a,3))}const m=new T.Mesh(g,mat);m.castShadow=true;p.g.clear();p.g.add(m)}
// walked in both directions; every line is one of the tested routes
export const WAY=[[[808,902],[797,911],[787.6,919.8],[781,936],[777,962],[757,986],[742,1004.6],[650,1012],[560,1020],[470,1017]],[[448,1008],[433,950],[428,890],[418,760],[413,706]],[[425,955],[402,913],[345,880],[290,876]],[[384,1040],[384,1100],[377,1200],[365,1300],[360,1410]],[[344,1427],[322,1425],[298,1425]],[[270,1312],[272,1350],[274,1395],[292,1421]],[[413,690],[413,650],[413,618]],[[470,1022],[455,1080],[475,1150],[487,1300]]];
const TALK=k=>[`${k}を見たよ`,`さっき${k}がいたよ`,`${k}ならあっちにいたな`];
export function people(scene,n,talk){const L=[];const add=(i,q)=>{const p=figure(i);if(q.sit){for(const[s,l]of[[-1,p.l[0]],[1,p.l[1]]]){l[0].rotation.set(-1.5,0,s*.05);l[1].rotation.x=1.45}p.body.rotation.x=.06;for(const[s,a]of[[-1,p.a[0]],[1,p.a[1]]])a.rotation.set(-.62,0,s*-.08)}if(!q.w)bake(p);scene.add(p.g);p.g.visible=false;L.push(Object.assign(p,q,{i,ph:i*1.7,talk:0}));};
  for(let i=0;i<n;i++){const w=WAY[i%WAY.length].map(p=>[wx(p[0]),wz(p[1])]),d=[0];for(let k=1;k<w.length;k++)d.push(d[k-1]+Math.hypot(w[k][0]-w[k-1][0],w[k][1]-w[k-1][1]));add(i,{w,d,s:d.at(-1)*((i*.381+.1)%1),dir:i&1?1:-1,v:1.15+(i%5)*.09,off:.7+(i%3)*.35})}
  // sitting on the benches by the hedge, waiting at the bus stop
  for(const[b,i,o]of[[1,1,-.35],[1,2,.35],[4,7,0],[6,4,.2]]){const x=wx(284)+b*3.45+o,z=wz(1430.6);add(i,{sit:1,x,z,y:ground(wx(284)+b*3.45,z)+.07,h:Math.PI+o*.6})}
  // lunch: students at the tables of the dining hall
  for(const[c,r,o,s,i]of[[0,1,-.42,1,2],[0,1,-.42,-1,5],[4,0,.42,1,6],[4,4,-.42,-1,3],[4,4,.42,-1,8],[4,4,-.42,1,4],[1,5,.42,1,1],[5,2,-.42,1,9],[5,2,-.42,-1,0]]){add(i,{sit:1,r:44,x:wx(178)+3+c*3.15+o,z:wz(1348)+12.6+r*3.1+s*.62,y:16.02,h:s>0?Math.PI:0})}
  for(const[X,Y,h,i]of[[824.6,887.4,.1,5],[826.4,885.2,.3,8],[825.4,882.4,-.2,3],[827.4,880,.2,1]])add(i,{still:1,x:wx(X),z:wz(Y),h});
  for(const p of L)p.head3=()=>new T.Vector3(p.g.position.x,p.g.position.y+(p.sit?1.22:1.62)*p.g.scale.y,p.g.position.z);
  let quiet=0,mt=3,mi=Math.floor(Math.random()*30),q2=null;const bag=[...MUTTER].sort(()=>Math.random()-.5);
  const f=(dt,P,floorAt,night,bugs,say)=>{quiet-=dt;
    // now and then somebody close by mutters, or two of them talk
    if((mt-=dt)<0&&quiet<5){mt=3.5+Math.random()*4;const c=L.filter(p=>p.g.visible&&!(night&&p.sit)&&Math.hypot(P.x-p.x,P.z-p.z)<17&&Math.abs((p.y||0)-P.y)<4);if(c.length){const p=c[Math.random()*c.length|0],o=c.find(o=>o!=p&&Math.hypot(o.x-p.x,o.z-p.z)<4.5);if(o&&Math.random()<.75){const l=PAIR[mi++%PAIR.length];talk.chat(p,l[0],2.6);q2={o,t:1.7,l:l[1]};mt+=3}else talk.chat(p,bag[mi++%bag.length],3)}}
    if(q2&&(q2.t-=dt)<0){talk.chat(q2.o,q2.l,2.8);q2=null}
    for(const p of L){if(f.off||f.shut&&p.w&&p.i%WAY.length==7||night&&(p.i%3||p.sit)){p.g.visible=false;continue}
    if(p.w){let k=1;while(k<p.w.length-1&&p.s>p.d[k])k++;const a=p.w[k-1],b=p.w[k],l=p.d[k]-p.d[k-1],t=Math.max(0,Math.min(1,(p.s-p.d[k-1])/l)),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;const X=a[0]+(b[0]-a[0])*t-uz*p.off*p.dir,Z=a[1]+(b[1]-a[1])*t+ux*p.off*p.dir;p.x??=X;p.z??=Z;const D=Math.hypot(P.x-X,P.z-Z),near=D<1.5;p.go=near?0:1;p.s+=p.dir*p.v*dt*p.go;if(p.s<=0||p.s>=p.d.at(-1)){p.dir*=-1;p.s=Math.max(0,Math.min(p.d.at(-1),p.s))}
      p.x+=(X-p.x)*Math.min(1,dt*3);p.z+=(Z-p.z)*Math.min(1,dt*3);const h=near?Math.atan2(P.x-p.x,P.z-p.z):Math.atan2(ux*p.dir,uz*p.dir);p.h??=h;p.h+=(((h-p.h+Math.PI*3)%(Math.PI*2))-Math.PI)*Math.min(1,dt*4)}
    const D=Math.hypot(P.x-p.x,P.z-p.z);const R=p.r||78;p.g.visible=D<R;if(D>R)continue;
    if(!p.sit){const f=floorAt(p.x,p.z,p.y??99);p.y=p.y==null||Math.abs(f-p.y)>1?f:p.y+(f-p.y)*Math.min(1,dt*12)}
    p.ph+=dt*(p.w?p.v*2.55*(p.go??1):0);p.g.position.set(p.x,p.y,p.z);p.g.rotation.y=p.h;
    if(p.sit)p.g.position.y=p.y+.45-.86*p.g.scale.y;
    else if(p.w){const am=p.w?p.go?1:0:0;p.am=(p.am||0)+(am-(p.am||0))*Math.min(1,dt*6);for(const[l,o]of[[p.l[0],0],[p.l[1],Math.PI]]){const S=Math.sin(p.ph+o),C=Math.cos(p.ph+o);l[0].rotation.x=-S*.42*p.am;l[1].rotation.x=(.12+.72*Math.max(0,C)*Math.max(0,.6+S*.4))*p.am}p.a[0].rotation.x=Math.sin(p.ph)*.36*p.am;p.a[1].rotation.x=-Math.sin(p.ph)*.36*p.am;p.body.position.y=Math.abs(Math.cos(p.ph))*.022*p.am;p.body.rotation.y=Math.sin(p.ph)*.06*p.am}
    // a word in passing: where the best insect nearby really is
    if(D<2&&quiet<0&&(p.talk-=0)<=0){quiet=9;const b=bugs.filter(b=>b.on&&b.d>6&&b.d<70).sort((a,b)=>b.k.p-a.k.p)[0];if(b){const q=['東','南東','南','南西','西','北西','北','北東'][(Math.round(Math.atan2(b.z-P.z,b.x-P.x)/(Math.PI/4))+8)%8];talk.chat(p,`${TALK(b.k.n)[p.i%3]}。${q}へ${Math.round(b.d/5)*5} mくらい`,3.6)}}}};f.L=L;return f}
