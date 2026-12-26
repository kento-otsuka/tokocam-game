// Forecourt of the student dining hall: the drive that runs west along the south wing to the entrance under the glass pyramid.
// Benches against a deep hedge on the left, tree beds and parasol tables down the middle, as in the photographs taken from the south wing.
import * as T from 'three';
import {S,wx as X,wz as Z,ground,canvasTex,paved,BEDS} from './world.js';
export const EDGE=[[286,1404.6],[290,1404.8],[300,1407.6],[316,1411],[328,1414.6],[336,1419.2],[371,1420.5]]; // wood-side kerb of the drive (px)
export function forecourt({box,quad,solids,decks,scene,M,W,disc}){
  const top=x=>{if(x<=EDGE[0][0])return EDGE[0][1];for(let i=1;i<EDGE.length;i++)if(x<=EDGE[i][0]){const a=EDGE[i-1],b=EDGE[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return EDGE.at(-1)[1]};
  // asphalt: strips from the kerb to the hedge
  const N=84,K=24,xa=272.6,xb=371,P=(i,k)=>{const x=xa+(xb-xa)*i/N,t=top(x),y=t+(1432.6-t)*k/K,a=X(x),b=Z(y);return[a,ground(a,b)+.085,b]};
  for(let i=0;i<N;i++)for(let k=0;k<K;k++){const a=P(i,k+1),b=P(i+1,k+1),c=P(i+1,k),d=P(i,k);quad('tar',a,b,c,d,[a[0],a[2],b[0],b[2],c[0],c[2],d[0],d[2]])}
  decks.push({f:(x,z)=>{const u=x/.4844+450,v=z/.4844+1000;return u<xa||u>xb||v>1432.6||v<top(u)?null:ground(x,z)+.085}});
  for(let i=0;i<N;i+=4){const x=xa+(xb-xa)*i/N,w=(xb-xa)*4/N;paved.push([X(x),Z(top(x+w/2)),X(x+w),Z(1432.8)])}
  // ---- entrance: glass pyramid on a white frame, facing east. u = to the viewer's right (north), v = outwards
  const x0=X(272.6),zc=Z(1424),g=ground(X(275),zc)+.09,L=(u,y,v)=>[x0+v,g+y,zc-u],bx=(m,u,y,v,wu,h,wv)=>box(m,x0+v,g+y,zc-u,0,wv,h,wu),w=3.45,y=3.45,t=y+5.75;M.pyr=new T.MeshStandardMaterial({color:0xb4bfae,roughness:.18,metalness:.1,transparent:true,opacity:.5,side:T.DoubleSide,envMapIntensity:1.1});
  for(const s of[-1,1]){bx(W,s*2.55,-1,.9,1.35,4.42,1.9);const c=L(s*2.55,0,.9);solids.push({p:[[c[0]-.95,c[2]-.72],[c[0]+.95,c[2]-.72],[c[0]+.95,c[2]+.72],[c[0]-.95,c[2]+.72]],y0:-99,y1:g+3});bx('white',s*w,-1,3.42,.13,4.6,.13)}
  bx('white',0,y,1.75,2*w+.13,.24,3.5);{const q=[L(-w,y,3.52),L(w,y,3.52),L(w,y+.24,3.52),L(-w,y+.24,3.52)];quad('motto',...q,[0,0,1,0,1,1,0,1])}
  const A=L(0,t,1.1),q=[L(-w+.6,y+.3,3.3),L(w-.6,y+.3,3.3),L(w-.6,y+.3,0),L(-w+.6,y+.3,0)],at=(a,b,f)=>a.map((c,i)=>c+(b[i]-c)*f);
  for(const[a,b]of[[0,1],[1,2],[3,0]])quad('pyr',q[a],q[b],A,A,[0,0,5,0,2.5,5,2.5,5]);
  const rod=(a,b,r=.05,m=M.brass)=>{const u=new T.Vector3(...a),v=new T.Vector3(...b),o=new T.Mesh(new T.CylinderGeometry(r,r,u.distanceTo(v),6),m);o.position.copy(u).add(v).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().sub(u).normalize());scene.add(o)};
  for(const p of q)rod(p,A);for(const[f,r]of[[.34,.02],[.62,.04],[.8,.02]])for(const[a,b]of[[0,1],[1,2],[3,0]])rod(at(q[a],A,f),at(q[b],A,f),r);for(let i=1;i<5;i++){const f=Math.min(i,5-i)/2.5,lo=at(q[0],q[1],i/5),end=at(i<2.5?q[0]:q[1],A,f);rod(lo,end,.022);for(const[a,b]of[[1,2],[3,0]])rod(at(q[a],q[b],i/5),at(i<2.5?q[a]:q[b],A,f),.02)}
  // rain chains hang from both ends of the canopy
  {const n=Math.floor((y-.1)/.066),c=new T.InstancedMesh(new T.TorusGeometry(.034,.0085,5,10).scale(.72,1.32,1),M.steel,n*2),o=new T.Object3D;let i=0;for(const s of[-1.98,1.98])for(let k=0;k<n;k++){o.position.set(...L(s,y-.04-k*.066,3.05));o.rotation.y=k&1?Math.PI/2:0;o.updateMatrix();c.setMatrixAt(i++,o.matrix)}c.castShadow=true;scene.add(c);for(const s of[-1.98,1.98])bx('steel',s,0,3.05,.22,.1,.22)}
  for(let i=0;i<8;i++){const a=X(273)+i*.62,b=a+.62,h=k=>ground(k,zc)+.13,c=zc-4.4,d=zc+4.4;quad('brick',[a,h(a),d],[b,h(b),d],[b,h(b),c],[a,h(a),c],[a,d,b,d,b,c,a,c])}
  // ramp rail beside the steps on the hedge side
  for(const o of[.55,.85]){rod(L(-5,o,.6),L(-5,o-.1,3.4),.025,M.steel)}for(const v of[.6,2,3.4])rod(L(-5,-.1,v),L(-5,.86-(v-.6)*.035,v),.025,M.steel);
  // ---- benches in front of the hedge, one every 3.4 m
  for(let i=0;i<9;i++){const x=X(284)+i*3.45,z=Z(1430.6),h=ground(x,z)+.07;for(const e of[-.86,.86])box('steel',x+e,h-.3,z,0,.1,.7,.62);box('slab',x,h+.37,z,0,1.84,.08,.66);solids.push({p:[[x-.92,z-.33],[x+.92,z-.33],[x+.92,z+.33],[x-.92,z+.33]],y0:-99,y1:h+.45})}
  // ---- middle row
  const cone=new T.ConeGeometry(1.3,.5,8,1,true),bed=new T.SphereGeometry(1,20,8,0,6.3,0,1.6),kerb=new T.TorusGeometry(1.02,.042,6,32);
  for(let i=0;i<BEDS.length-1;i++){const px=X((BEDS[i][0]+BEDS[i+1][0])/2),pz=Z((BEDS[i][1]+BEDS[i+1][1])/2),h=ground(px,pz)+.08,m=new T.Mesh(cone,M.parasol);m.position.set(px,h+2.3,pz);m.rotation.y=.39;m.castShadow=true;scene.add(m);box('white',px,h,pz,0,.05,2.5,.05);
    const o=new T.Mesh(disc,M.wood);o.scale.set(.8,1,.8);o.position.set(px,h+.7,pz);scene.add(o);for(const[a,b]of[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]])box('white',px+a,h,pz+b,0,.04,.7,.04);
    for(const s of[-1.05,1.05]){box('slab',px+s,h+.36,pz,0,.46,.07,1.75);for(const e of[-.78,.78])box('steel',px+s,h-.1,pz+e,0,.42,.48,.07)}
    solids.push({p:[[px-1.25,pz-.9],[px+1.25,pz-.9],[px+1.25,pz+.9],[px-1.25,pz+.9]],y0:-99,y1:h+.8})}
  for(const[a,b]of BEDS){const x=X(a),z=Z(b),h=ground(x,z)+.08,c=new T.Mesh(bed,M.hedgeM),k=new T.Mesh(kerb,M.slab);c.scale.y=.2;c.position.set(x,h,z);k.rotation.x=Math.PI/2;k.position.set(x,h+.02,z);c.receiveShadow=true;scene.add(c);scene.add(k)}
}
