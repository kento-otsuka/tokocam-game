// Main gate: the school bus stop beside the small roundabout, the bus park behind its hedge and the statue circle,
// laid out from the 2020s aerial photo, the campus map board and photographs in student and local blogs.
import * as T from 'three';
import {wx,wz,ground,HEDGES,LAMPS,canvasTex} from './world.js';
import {statue} from './statue.js';
import {schoolBuses} from './bus.js';
export const BUSES=[[820,894,-.09,'new'],[805.6,970.4,.02,'red'],[806,977,.02,'new'],[806.8,990.6,.02,'blue']];
export function busStop({scene,solids,box,strip,bench,sign,M}){
  const mat=o=>new T.MeshStandardMaterial(o),pipe=mat({color:0xb4c4be,roughness:.45,metalness:.25}),stone=mat({color:0xd9d4c8,roughness:.8}),circle=(x,z,r,y0,y1)=>solids.push({p:[...Array(16)].map((_,i)=>[x+r*Math.cos(i*.3927),z+r*Math.sin(i*.3927)]),y0,y1}),
    add=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o},
    many=(g,m,list)=>{const o=new T.InstancedMesh(g,m,list.length),q=new T.Matrix4;list.forEach(([x,y,z,sx=1,sy=1,sz=1,a=0],i)=>o.setMatrixAt(i,q.makeRotationY(a).scale(new T.Vector3(sx,sy,sz)).setPosition(x,y,z)));o.castShadow=o.receiveShadow=true;o.frustumCulled=false;scene.add(o);return o};
  // clipped azalea dome
  const mound=(X,Z,R,H,e,f)=>{const x=wx(X),z=wz(Z),p=[],u=[],ix=[],A=72,N=16,h=(r,a)=>H*Math.pow(Math.max(0,1-Math.pow(r/R,e)),f)*(1+.02*Math.sin(a*9+r*3)+.018*Math.sin(a*23-r*5));let low=1e9;
    for(let j=0;j<16;j++)low=Math.min(low,ground(x+R*Math.cos(j*.3927),z+R*Math.sin(j*.3927)));
    for(let j=0;j<=N;j++)for(let i=0;i<=A;i++){const r=R*(1-Math.pow(1-j/N,1.7)),a=i/A*2*Math.PI,c=x+r*Math.cos(a),s=z+r*Math.sin(a),y=j==N?ground(c,s)-.05:Math.max(ground(c,s),low)+h(r,a);p.push(c,y,s);u.push(c*.55,s*.55+y*.4)}
    for(let j=0;j<N;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+A+1;ix.push(a,a+1,b,a+1,b+1,b)}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();add(g,M.hedgeM);
    for(let a=0;a<34;a++){const r=R*Math.sqrt(.12+.76*((a*.618)%1)),t=a*2.4,c=x+r*Math.cos(t),s=z+r*Math.sin(t);HEDGES.push([c,s,Math.max(ground(c,s),low)+h(r,t),1.1,-Math.sin(t),Math.cos(t),1.5,.25])}
    return{x,z,y:Math.max(ground(x,z),low),low}};
  const globe=(X,Z,H,two)=>{const x=wx(X),z=wz(Z),g=ground(x,z);add(new T.CylinderGeometry(.045,.065,H,8),pipe,x,g+H/2,z);if(two)box('frame',x,g+H-.05,z,.3,.9,.05,.05);for(const s of two?[-.42,.42]:[0]){const X_=x+s*Math.cos(.3),Z_=z+s*Math.sin(.3);const m=new T.Mesh(new T.SphereGeometry(.19,14,10),M.lamp);m.position.set(X_,g+H+.16,Z_);scene.add(m);LAMPS.push([X_,g+H+.1,Z_])}circle(x,z,.12,g,g+H)};

  // ---- statue circle: dome, tubular rail, tall jointed stone column; floodlights in the planting
  {const m=mound(768,1004.4,4.45,1.55,2.3,.66),{x,z,y:g}=m,ring=add(new T.TorusGeometry(4.95,.05,8,72).rotateX(Math.PI/2),pipe,x,m.low+.36,z);ring.castShadow=true;
   many(new T.CylinderGeometry(.03,.03,.5,6),pipe,[...Array(18)].map((_,i)=>[x+4.95*Math.cos(i*Math.PI/9),m.low+.12,z+4.95*Math.sin(i*Math.PI/9)]));circle(x,z,5,-99,g+8);
   const tx=canvasTex(256,256,c=>{c.fillStyle='#dcd7cb';c.fillRect(0,0,256,256);for(let i=0;i<7000;i++){const v=Math.random();c.fillStyle=v<.4?'rgba(150,143,130,.22)':v<.75?'rgba(255,255,252,.35)':'rgba(120,112,104,.16)';c.fillRect(Math.random()*256,Math.random()*256,1.6,1.6)}c.fillStyle='rgba(70,66,60,.75)';c.fillRect(0,253,256,3)});
   const col=new T.BoxGeometry(.78,8.3,.78),uv=col.attributes.uv;for(let i=8;i<uv.count;i++)uv.setY(i,uv.getY(i)*9.3);for(let i=0;i<8;i++)uv.setY(i,uv.getY(i)*9.3);add(col,mat({map:tx,roughness:.75}),x,g+4.15,z);
   const h=statue(T,M.bronze);h.updateMatrixWorld(true);const b=new T.Box3().setFromObject(h),s=b.getSize(new T.Vector3);h.scale.set(2.75/s.x,3.05/s.y,2.75/s.x);h.rotation.y=-Math.PI/2;h.position.set(x,g+8.3-b.min.y*3.05/s.y-.02,z);scene.add(h);
   for(const[a,r]of[[2.5,3.6],[4,3.6],[.2,3.3]]){const X=x+r*Math.cos(a),Z=z+r*Math.sin(a);box('dark',X,g+.7,Z,a,.26,.3,.2);LAMPS.push([X,g+1.25,Z])}}

  // ---- small roundabout at the gate: low dome with a flat brick edge
  {const m=mound(826.7,922.5,4.75,1.02,5,.6);add(new T.RingGeometry(4.6,5.3,64).rotateX(-Math.PI/2),mat({color:0xa58f7c,roughness:.95}),m.x,m.y+.06,m.z).castShadow=false;circle(m.x,m.z,4.9,-99,m.y+1.2)}

  // ---- painted bus box and the bus park
  const line=(a,b,w=.13)=>strip('paint',a,b,w);
  line([807.8,890.5],[831.7,889.6]);line([808.9,897.8],[831.9,896.2]);line([807.8,890.5],[808.9,897.8]);line([831.7,889.6],[831.9,896.2]);
  const ex=y=>817.2+(y-967)*.06;line([ex(967),967],[ex(1041.7),1041.7]);
  for(let i=0;i<12;i++){const y=1040.3-i*6.62,e=ex(y);line([e-20.6,y],[e-16.6,y]);line([e-4,y],[e,y])}line([ex(1041.7)-22,1041.7],[ex(1041.7),1041.7]);line([ex(1041)-22,1036],[ex(1041)-22,1041.7],.3);
  line([799.5,1048],[822,1047.4]);line([799.8,1054.4],[822.3,1053.8]);line([799.5,1048],[799.8,1054.4]);line([822,1047.4],[822.3,1053.8]);for(let i=0;i<8;i++)line([801+i*1.35,1046.6],[802+i*1.35,1043.6],.16);

  // ---- waiting shelter: ribbed vault on slim posts (axis north-south)
  {const x0=wx(822),x1=wx(833.3),za=wz(870.6),zb=wz(889),W=x1-x0,g=ground((x0+x1)/2,(za+zb)/2),N=18,E=3.15,H=.95,at=t=>[x0-.15+(W+.3)*t,g+E+H*(1-Math.pow(Math.abs(2*t-1),2.1))],p=[],u=[],ix=[];
   for(let i=0;i<=N;i++){const[a,b]=at(i/N);p.push(a,b,za-.3,a,b,zb+.3);u.push(i/N*6,0,i/N*6,9)}for(let i=0;i<N;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
   const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));q.setIndex(ix);q.computeVertexNormals();add(q,mat({color:0x33383d,roughness:.25,metalness:.1,side:T.DoubleSide,transparent:true,opacity:.8}));
   const rib=new T.TubeGeometry(new T.CatmullRomCurve3([...Array(13)].map((_,i)=>{const[a,b]=at(i/12);return new T.Vector3(a,b+.02,0)})),24,.05,6),K=[...Array(9)].map((_,i)=>za-.28+(zb-za+.56)*i/8);many(rib,pipe,K.map(z=>[0,0,z]));
   // both ends are light trusses: arch, tie and struts; a double tube runs along the crown
   for(const z of[za-.28,zb+.28]){box('steel',(x0+x1)/2,g+E-.03,z,0,W+.3,.07,.07);for(const t of[.25,.5,.75]){const[a,b]=at(t);box('steel',a,g+E,z,0,.05,b-g-E,.05)}}
   for(const d of[-.35,.35])box('steel',(x0+x1)/2+d,g+E+H+.05,(za+zb)/2,0,.05,.05,zb-za+.5);
   const posts=[];K.forEach((z,i)=>{if(i%2==0)for(const x of[x0+.05,x1-.05]){posts.push([x,g+E/2-.1,z,1,E+.35,1]);circle(x,z,.09,g,g+E)}});many(new T.CylinderGeometry(.05,.05,1,8),pipe,posts);
   for(const x of[x0+.05,x1-.05])box('steel',x,g+E-.06,(za+zb)/2,0,.09,.12,zb-za+.5);
   for(const k of[.22,.5,.78])bench(x1-.75,za+(zb-za)*k,Math.PI/2);
   box('steel',x0+.35,g+.5,zb-.5,0,.06,1.6,.06);box('white',x0+.35,g+1.25,zb-.42,0,.8,.85,.04)}
  // horseshoe walkway roof round a planted court (GSI map outline): flat white-edged roof on rows of broad white columns
  {const c=[];for(let i=0;i<8;i++)c.push([790.8,872-i*2.6]);for(let i=0;i<=16;i++){const a=Math.PI*(1-i/16);c.push([804.25+13.45*Math.cos(a),850.7-13.4*Math.sin(a)])}for(let i=1;i<=9;i++)c.push([817.7,850.7+i*2.92]);
   const P=c.map(([x,y])=>[wx(x),wz(y)]),g=Math.max(...P.map(q=>ground(q[0],q[1]))),top=g+2.72,w=1.22,L=P.map((q,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/l,(b[0]-a[0])/l]}),at=(i,s,y)=>[P[i][0]+L[i][0]*s,y,P[i][1]+L[i][1]*s];
   const mesh=(m,rows)=>{const p=[],u=[],ix=[];for(const[A,B]of rows){let d=0;const o=p.length/3;P.forEach((q,i)=>{if(i)d+=Math.hypot(q[0]-P[i-1][0],q[1]-P[i-1][1]);p.push(...at(i,A[0],A[1]),...at(i,B[0],B[1]));u.push(0,d/.6,1,d/.6)});for(let i=0;i<P.length-1;i++){const k=o+i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));q.setIndex(ix);q.computeVertexNormals();return add(q,m)};
   const slat=canvasTex(64,64,k=>{k.fillStyle='#7f8a8b';k.fillRect(0,0,64,64);k.fillStyle='#d7dddb';k.fillRect(0,0,64,9);k.fillStyle='#5f6869';k.fillRect(0,9,64,4)});
   mesh(mat({color:0xe9ece8,roughness:.6,side:T.DoubleSide}),[[[-w,top],[w,top]],[[-w,top],[-w,top-.2]],[[w,top],[w,top-.2]]]);mesh(mat({map:slat,roughness:.7,side:T.DoubleSide}),[[[-w,top-.16],[w,top-.16]]]).castShadow=false;
   const posts=[];let d=0,n=.5;for(let i=0;i<P.length-1;i++){const l=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);for(;n<d+l;n+=2.05){const t=(n-d)/l,x=P[i][0]+(P[i+1][0]-P[i][0])*t,z=P[i][1]+(P[i+1][1]-P[i][1])*t,a=Math.atan2(-(P[i+1][1]-P[i][1]),P[i+1][0]-P[i][0]);for(const s of[-1,1]){const X=x+L[i][0]*s,Z=z+L[i][1]*s;posts.push([X,(g+top)/2-.4,Z,1,top-g+.5,1,a]);circle(X,Z,.16,g-1,top)}}d+=l}
   many(new T.BoxGeometry(.3,1,.12),mat({color:0xeef1ee,roughness:.55}),posts);
   strip('slab',[776,872.6],[787.5,872.2],.4)}

  // ---- main gate on the diagonal boundary: folded galvanised gate leaves by the stop, louvred fence and the red name board
  {const leaf=canvasTex(128,128,c=>{c.fillStyle='#a9b1b4';c.fillRect(0,0,128,128);for(let i=0;i<8;i++){const k=i*16;c.fillStyle=i%2?'#9aa3a7':'#b4bcbf';c.fillRect(k,0,16,128);c.fillStyle='#6d767a';c.fillRect(k,0,2,128);c.fillStyle='#d3d9da';c.fillRect(k+2,0,2,128)}for(let i=0;i<900;i++){c.fillStyle=Math.random()<.5?'rgba(255,255,255,.09)':'rgba(60,70,75,.08)';c.fillRect(Math.random()*128,Math.random()*128,2,8)}}),
   louv=canvasTex(128,128,c=>{c.clearRect(0,0,128,128);for(let i=0;i<16;i++){c.fillStyle='#56645f';c.fillRect(0,i*8,128,5);c.fillStyle='#75847e';c.fillRect(0,i*8,128,1.6)}c.fillStyle='#46534f';c.fillRect(0,0,5,128);c.fillRect(62,0,4,128)});
   const panel=(a,b,h,m,rep,lift=.08)=>{const fr=m==zinc?'steel':'gateF',x=(wx(a[0])+wx(b[0]))/2,z=(wz(a[1])+wz(b[1]))/2,dx=wx(b[0])-wx(a[0]),dz=wz(b[1])-wz(a[1]),l=Math.hypot(dx,dz),an=Math.atan2(-dz,dx),g=ground(x,z),q=new T.PlaneGeometry(l,h),uv=q.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*l*rep,uv.getY(i)*h*rep);const o=add(q,m,x,g+lift+h/2,z);o.rotation.y=an;for(const[u,v]of[[-l/2,0],[l/2,0]])box(fr,x+Math.cos(an)*u,g-.1,z-Math.sin(an)*u,-an,.08,h+.24,.08);for(const y of[lift,h+lift-.04])box(fr,x,g+y,z,-an,l,.06,.06);solids.push({wall:[[wx(a[0]),wz(a[1])],[wx(b[0]),wz(b[1])]],y0:-99,y1:g+h})};
   const zinc=mat({map:leaf,roughness:.45,metalness:.45,side:T.DoubleSide}),green=mat({map:louv,transparent:true,alphaTest:.4,side:T.DoubleSide,roughness:.6,metalness:.2});
   for(const o of[0,.3,.6])panel([837+o,888.4-o*.5],[840.4+o,894.6-o*.5],1.9,zinc,1);
   const F=[[873,915],[868.4,911.6],[863.8,908.2],[859.2,904.8],[854.6,901.4]];for(let i=0;i<4;i++)panel(F[i],F[i+1],2.5,green,1);panel([854.2,901.2],[851.6,905.2],2.5,green,1);
   const board=(X,Z,a,w,h,y,draw)=>{const x=wx(X),z=wz(Z),g=ground(x,z),fm=mat({map:canvasTex(512,Math.round(512*h/w),draw),roughness:.55}),bk=M.pipeB,m=new T.Mesh(new T.BoxGeometry(w,h,.06),[bk,bk,bk,bk,fm,bk]);m.position.set(x,g+y+h/2,z);m.rotation.y=a;m.castShadow=true;scene.add(m);for(const s of[-1,1])box('pipeB',x+Math.cos(a)*s*(w/2+.06),g-.1,z-Math.sin(a)*s*(w/2+.06),a,.06,y+h+.35,.06);circle(x,z,.35,g,g+y+h)},
    T_=(c,t,x,y,f,k='#f6efe2')=>{c.fillStyle=k;c.textAlign='center';c.font=f+' "Zen Kaku Gothic New","Hiragino Sans","Noto Sans CJK JP",sans-serif';c.fillText(t,x,y)};
   board(861.2,901.6,Math.PI*.77,1.55,1.75,1.55,(c,W,H)=>{c.fillStyle='#8c1f2a';c.fillRect(0,0,W,H);T_(c,'早稲田大学',W/2,122,'700 80px');T_(c,'WASEDA UNIVERSITY',W/2,180,'500 36px');T_(c,'所沢キャンパス',W/2,272,'700 64px');T_(c,'正　門',W/2,420,'700 98px');T_(c,'MAIN GATE',W/2,500,'500 36px')});
   // ---- the two boards at the statue circle: campus map and red guide board
   board(746.2,1018.6,2.42,1.5,1.75,.95,(c,W,H)=>{c.fillStyle='#b3262f';c.fillRect(0,0,W,H);T_(c,'早稲田大学',W/2,72,'700 50px');T_(c,'WASEDA UNIVERSITY',W/2,102,'500 22px');T_(c,'人間科学学術院',W/2,165,'700 36px');T_(c,'人間科学部・人間科学研究科',W/2,212,'500 25px');T_(c,'人間総合研究センター',W/2,250,'500 25px');T_(c,'スポーツ科学学術院',W/2,318,'700 36px');T_(c,'スポーツ科学部・スポーツ科学研究科',W/2,365,'500 25px');T_(c,'スポーツ科学研究センター',W/2,403,'500 25px');c.fillStyle='#8e1c25';c.fillRect(0,H-122,W,4);T_(c,'→',W/2,H-22,'900 108px')});
   board(752.6,1021.6,2.52,1.35,1.2,1.25,(c,W,H)=>{c.fillStyle='#dfe7ea';c.fillRect(0,0,W,H);T_(c,'所沢キャンパス 案内図',W/2,44,'700 30px','#3a3f44');c.strokeStyle='#7d8c93';c.lineWidth=9;c.strokeRect(60,190,170,110);c.strokeRect(250,190,150,120);c.beginPath();c.arc(240,335,12,0,7);c.stroke();c.lineWidth=6;c.beginPath();c.moveTo(240,322);c.lineTo(240,175);c.lineTo(90,175);c.moveTo(252,335);c.lineTo(340,340);c.lineTo(440,430);c.stroke();c.fillStyle='#55707c';for(const[x,y,w,h]of[[70,95,95,60],[260,95,60,55],[400,80,34,120],[404,215,30,60]])c.fillRect(x,y,w,h);c.fillStyle='#cc2233';c.beginPath();c.arc(206,326,9,0,7);c.fill()});
   // public road outside: kerbs and centre line
   for(const[a,b]of[[[863,846],[923,772]],[[869,900],[903,853]],[[903,853],[966,774]]])strip('slab',a,b,.32);
  }

  globe(806,884.5,4.2);globe(834.5,868,4.4);globe(833,960,4.6);globe(824.5,1057,4.4,1);
  // yellow bollards where the footpath meets the turning circle
  for(const[X,Z]of[[788.6,918],[788.9,921.6]]){const x=wx(X),z=wz(Z),g=ground(x,z);add(new T.CylinderGeometry(.075,.075,.8,14),M.bollard??=mat({color:0xf0b417,roughness:.5}),x,g+.4,z);add(new T.SphereGeometry(.075,12,6,0,6.3,0,1.57),M.bollard,x,g+.8,z);circle(x,z,.1,g,g+.85)}
  sign(803.5,886.2,.25,'スクールバス','小手指駅ゆき');
  schoolBuses(scene,solids,wx,wz,ground,BUSES);
}
