// Building 100, rebuilt from photographs: plain white rendered walls that slide past each other, long low openings,
// a drive-through gate in the east front and a tower of overlapping plates. Plan from the aerial photo; heights estimated from photos.
import * as T from 'three';
import {dining} from './dining.js';
import {forecourt} from './forecourt.js';
import {S,wx,wz,ground,canvasTex,rnd,paved,BEDS} from './world.js';
export function stucco(){
  const paint=(g,w,b)=>{g.fillStyle=b?'#888':'#f3f3f1';g.fillRect(0,0,w,w);
    for(let i=0;i<(b?14000:2600);i++){const v=b?90+rnd()*90:225+rnd()*24;g.fillStyle=`rgba(${v},${v},${v},${b?.55:.35})`;const s=b?1+rnd()*2.4:2+rnd()*9;g.fillRect(rnd()*w,rnd()*w,s,b?s:s*2.5)}
    if(!b)for(let i=0;i<26;i++){const x=rnd()*w,h=60+rnd()*300,q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(120,124,124,.10)');q.addColorStop(1,'rgba(120,124,124,0)');g.fillStyle=q;g.fillRect(x,0,2+rnd()*9,h)}
    g.fillStyle=b?'#333':'rgba(120,122,122,.55)';g.fillRect(0,0,w,2)};
  const a=canvasTex(512,512,g=>paint(g,512,0)),b=canvasTex(512,512,g=>paint(g,512,1),false);a.repeat.set(1/5.2,1/5.2);b.repeat.set(1/2.6,1/2.6);return[a,b]}
export function build100({box,quad,cap,solids,decks,scene,M}){
  const Y=e=>e-120,W='stuc',NR={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]};
  const q4=(m,p,n)=>{const[a,b,,d]=p,u=[0,1,2].map(i=>b[i]-a[i]),v=[0,1,2].map(i=>d[i]-a[i]),c=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    if(c[0]*n[0]+c[1]*n[1]+c[2]*n[2]<0)p=[p[1],p[0],p[3],p[2]];
    quad(m,...p,m==='foyer'?[0,.1,1,.1,1,1,0,1]:p.flatMap(k=>Math.abs(n[1])>.5?[k[0],k[2]]:[k[0]*Math.abs(n[2])+k[2]*Math.abs(n[0]),k[1]]))};
  // wall in the plane `at` facing side s, with rectangular recessed holes [u0,u1,y0,y1,{d,m,mul,rail}]
  const wall=(s,at,u0,u1,y0,y1,holes=[],m=W)=>{const[nx,nz]=NR[s],P=(u,y,o)=>nx?[at+nx*o,y,u]:[u,y,at+nz*o],N=[nx,0,nz];
    holes=holes.map(([a,b,c,d,o])=>[Math.max(a,u0),Math.min(b,u1),Math.max(c,y0),Math.min(d,y1),o||{}]).filter(h=>h[1]-h[0]>.05&&h[3]-h[2]>.05);
    const us=[...new Set([u0,u1,...holes.flatMap(h=>[h[0],h[1]])])].sort((a,b)=>a-b),ys=[...new Set([y0,y1,...holes.flatMap(h=>[h[2],h[3]])])].sort((a,b)=>a-b);
    for(let j=0;j<ys.length-1;j++){let st=null;for(let i=0;i<us.length;i++){const mu=(us[i]+us[i+1])/2,my=(ys[j]+ys[j+1])/2,solid=i<us.length-1&&!holes.some(h=>mu>h[0]&&mu<h[1]&&my>h[2]&&my<h[3]);
      if(solid&&st===null)st=us[i];if(!solid&&st!==null){q4(m,[P(st,ys[j],0),P(us[i],ys[j],0),P(us[i],ys[j+1],0),P(st,ys[j+1],0)],N);st=null}}}
    for(const[a,b,c,d,o]of holes){const D=-(o.d??.45);
      q4(m,[P(a,c,0),P(a,c,D),P(a,d,D),P(a,d,0)],nx?[0,0,1]:[1,0,0]);q4(m,[P(b,c,0),P(b,c,D),P(b,d,D),P(b,d,0)],nx?[0,0,-1]:[-1,0,0]);
      q4(m,[P(a,c,0),P(b,c,0),P(b,c,D),P(a,c,D)],[0,1,0]);q4(m,[P(a,d,0),P(b,d,0),P(b,d,D),P(a,d,D)],[0,-1,0]);
      if(o.open)continue;q4(o.m||'glass',[P(a,c,D),P(b,c,D),P(b,d,D),P(a,d,D)],N);
      const bar=(u,y,l,h)=>{const p=P(u,y,D+.05);box('sash',p[0],p[1],p[2],nx?Math.PI/2:0,l,h,.09)},n=Math.max(1,Math.round((b-a)/(o.mul||1.7)));
      if(o.m!=='dark'){for(let i=0;i<=n;i++)bar(a+(b-a)*i/n,c,.07,d-c);bar((a+b)/2,d-.07,b-a,.07);bar((a+b)/2,c,b-a,.07);if(d-c>2.4)bar((a+b)/2,c+(d-c)*.7,b-a,.06)}}};
  // block with parapet roof; faces: {n,s,e,w: holes | null to omit}
  const mass=(x0,z0,x1,z1,y0,y1,f={},o={})=>{wall('n',z0,x0,x1,y0,y1,f.n||[]);wall('s',z1,x0,x1,y0,y1,f.s||[]);wall('e',x1,z0,z1,y0,y1,f.e||[]);wall('w',x0,z0,z1,y0,y1,f.w||[]);
    const r=y1-(o.par??.55),pl=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],l=x1-x0,w=z1-z0,mx=(x0+x1)/2,mz=(z0+z1)/2;cap('roofL',pl,r);
    if(l>1.2&&w>1.2){const h=y1-r;for(const z of[z0+.13,z1-.13])box(W,mx,r,z,0,l-.02,h+.01,.24);for(const x of[x0+.13,x1-.13])box(W,x,r,mz,0,.24,h+.01,w-.02)}else cap(W,pl,y1);
    if(o.under)q4(W,[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[0,-1,0]);
    if(!o.ghost)solids.push({p:pl,y0,y1})};
  const hedge=new T.IcosahedronGeometry(1,3),disc=new T.CylinderGeometry(.55,.55,.05,24),ring_=new T.CylinderGeometry(1.1,1.15,.28,24);{const p=hedge.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=Math.max(Math.abs(a),Math.abs(b),Math.abs(c)),f=(.75/k+.25)*(1+.05*Math.sin(a*19+c*23)*Math.sin(b*17));p.setXYZ(i,a*f,b*f,c*f)}hedge.computeVertexNormals()}
  const X=wx,Z=wz,row=(a,b,n,w,y,h,o)=>[...Array(n)].map((_,i)=>{const c=a+(b-a)*(i+.5)/n;return[c-w/2,c+w/2,y,y+h,o]});
  // lean-to greenhouse skylights and plant on the flat roofs
  const sky=(x,z,l,y,d=3)=>{const h=.68*d,A=z-l/2,B=z+l/2,L=x-d/2,R=x+d/2,a=y+.3,b=y+.3+h,n=Math.round(l/1.2),G=Math.hypot(d,h);
    quad('sky',[L,a,A],[L,a,B],[R,b,B],[R,b,A],[0,0,l,0,l,G,0,G]);box(W,R+.08,y,z,0,.16,h+.36,l+.2);box(W,L,y,z,0,.16,.34,l+.2);
    for(const[e,f]of[[A,-1],[B,1]]){const p=[[L,y,e],[R,y,e],[R,b,e],[L,a,e]],u=[0,0,d,0,d,h,0,.3];f>0?quad('sky',...p,u):quad('sky',p[1],p[0],p[3],p[2],u);box(W,x,y,e,0,d,.3,.14)}
    const rib=(z0,z1,t0,t1)=>{const P=(t,q)=>[L+d*t,a+h*t+.05,q];quad('white',P(t0,z0),P(t0,z1),P(t1,z1),P(t1,z0),[0,0,1,0,1,1,0,1])};
    for(let i=0;i<=n;i++){const t=A+l*i/n;rib(t-.035,t+.035,0,1)}for(const t of[.33,.66,.985])rib(A,B,t-.012,t+.012)};
  const ac=(x,y,z,l=2,h=1.4)=>box('steel',x,y,z,0,l,h,1.5);

  // paving that follows the ground
  const lay=(m,x0,z0,x1,z1,h=.09)=>{paved.push([x0-.4,z0-.4,x1+.4,z1+.4]);decks.push({f:(x,z)=>x<x0||x>x1||z<z0||z>z1?null:ground(x,z)+h});const nx=Math.ceil((x1-x0)/.55),nz=Math.ceil((z1-z0)/.55),P=(i,j)=>{const x=x0+(x1-x0)*i/nx,z=z0+(z1-z0)*j/nz;return[x,ground(x,z)+h,z]};
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)q4(m,[P(i,j+1),P(i+1,j+1),P(i+1,j),P(i,j)],[0,1,0])};
  lay('tar',X(386),Z(1011),X(452),Z(1029));lay('tar',X(372),Z(1172),X(388),Z(1180));lay('tar',X(264),Z(1297),X(286),Z(1376),.085);lay('tar',X(264),Z(1376),X(286),Z(1404.6),.085);

  // ---- long wing down the slope: gate at the north end, then two higher steps
  const gy=ground(X(432),Z(1018)),gA=Z(1011),gB=Z(1029),r0=Y(133.4),r1=Y(136.4),r2=Y(139.6),r3=Y(143.2),lo=Y(121);
  const tall=(z,y,h=3,w=.9)=>[z-w/2,z+w/2,y,y+h,{d:.35,mul:2}];
  mass(X(398),Z(965),X(423),gA,lo,r0,{e:[[Z(970),Z(979),gy+.9,gy+3,{}],[Z(984),Z(989),gy+5.4,gy+7.6,{}]],w:[[Z(972),Z(1000),gy+1,gy+3.4,{}]],s:[[X(400),X(404),gy,gy+2.3,{m:'dark'}]]});
  mass(X(395),gB,X(426),Z(1060),lo,r0,{e:[[Z(1031.5),Z(1046),gy-.4,gy+3.5,{d:2.6,mul:2.4}],[Z(1050),Z(1057),gy+5.2,gy+7.4,{}]],w:[[Z(1030),Z(1052),gy+.9,gy+4.2,{d:.9}],tall(Z(1056),gy+4)]});
  {// upper box that bridges the gate and projects over the plaza
    const a=Z(995),b=Z(1046),x=X(427.2),u=gy+4.0;mass(X(394),a,x,b,u,gy+10.1,{e:[[Z(1036),Z(1039.4),u+1.6,u+4,{}]],w:[[Z(1001),Z(1010),u+1,u+2.8,{}],[Z(1028),Z(1039),u+1,u+2.8,{}]]},{under:true});
    for(let i=0;i<7;i++){const q=X(425)-(X(425)-X(396))*i/6;box(W,q,u-.55,(gA+gB)/2,0,.38,.56,gB-gA);for(const z of[gA+.18,gB-.18])box(W,q,gy-1,z,0,.38,u-gy+1,.36)}
    box('steel',x+.35,u-.18,(gA+gB)/2,0,.8,.2,gB-gA+.6);for(let i=0;i<3;i++)box('lamp',X(400+i*9),u-.62,(gA+gB)/2,0,.9,.06,.25);
    const c=Z(1006.5),e=X(423);box('white',e+.9,gy-.3,c,0,1.8,3.2,3.5);box('glass',e+1.82,gy+1.05,c,0,.06,1.35,3);for(const s of[-1.5,-.5,.5,1.5])box('white',e+1.85,gy+1,c+s,0,.08,1.45,.08);solids.push({p:[[e,c-1.8],[e+1.8,c-1.8],[e+1.8,c+1.8],[e,c+1.8]],y0:-99,y1:gy+3})}
  mass(X(398),Z(1060),X(428),Z(1175),lo,r1,{w:[[Z(1064),Z(1096),Y(125.2),Y(129),{d:3.2,mul:4,m:'glass2'}],[Z(1100),Z(1104),Y(128.4),Y(131),{}],[Z(1114),Z(1118),Y(128.4),Y(131),{}],[Z(1130),Z(1168),Y(126.4),Y(130.4),{d:1}]],e:[[Z(1064),Z(1096),Y(125.2),Y(127.6),{d:.9}],[Z(1128),Z(1170),Y(128.6),Y(131),{d:.9}]]});
  // tall windowless wall standing free of the wing, its foot cut away
  mass(X(386),Z(1176),X(434),Z(1310),lo,r2,{w:[[Z(1179),Z(1184.5),r2-2.6,r2-1.4,{open:true,d:3}],[Z(1191),Z(1193.6),Y(130.4),Y(133.4),{d:.4}],[Z(1203),Z(1205.6),Y(130.4),Y(133.4),{d:.4}],[Z(1217),Z(1236),Y(127.4),Y(131.6),{d:2.4,mul:3}],[Z(1248),Z(1250.6),Y(132),Y(135),{d:.4}],[Z(1270),Z(1302),Y(130.4),Y(133),{d:1.7}]],n:[[X(390),X(396),Y(128),Y(130.6),{m:'dark'}]],e:[[Z(1182),Z(1206),Y(128.8),Y(131.2),{d:.9}],[Z(1226),Z(1250),Y(128.8),Y(131.2),{d:.9}],[Z(1268),Z(1300),Y(129.6),Y(132),{d:.9}]]});
  box(W,X(385),Y(126),Z(1176.4),0,1.5,r2+.9-Y(126),1);
  // tall gate-like frame at the head of the slope: a deep lintel on two walls
  {const g=ground(X(388),Z(1170));box(W,X(390.4),r2-1.5,Z(1171.5),0,9.6*S,2.6,9*S);for(const x of[386,394.6])box(W,X(x),g-1,Z(1172),0,.5,r2-.5-g,8*S);for(const x of[386,394.6])solids.push({p:[[X(x)-.25,Z(1168)],[X(x)+.25,Z(1168)],[X(x)+.25,Z(1176)],[X(x)-.25,Z(1176)]],y0:-99,y1:r2})}
  // stepped planters below the big opening
  for(let k=0;k<4;k++){const a=1063+k*8.5,g=ground(X(395),Z(a+4));box(W,X(394.6),g-.6,Z(a+4),0,.24,1.75,8.3*S);box('hedgeM',X(396.3),g+.4,Z(a+4),0,1.3,1.0,8*S)}
  for(let i=0;i<9;i++)box(W,X(389.5),r2-.55,Z(1192+i*13),0,3.2,.62,.28);box(W,X(393),r2-.55,Z(1244),0,.28,.62,106*S);
  {const g=ground(X(386),Z(1168));box('white',X(389),g+2.75,Z(1169.5),0,4.2,.14,3);for(const s of[-1.9,1.9])box('steel',X(389)+s,g-.2,Z(1167),0,.09,3,.09)}
  // slope side: the wall stands back beside a small porch, then steps five metres forward as a tall plate cut open at its upper corner
  mass(X(383),Z(1310),X(437),Z(1366),lo,Y(137.1),{w:[[Z(1318),Z(1336),Y(131.8),Y(134.4),{d:1.2}],[Z(1343),Z(1362),Y(131.4),Y(134.6),{d:2.4,mul:2.4,m:'glass2'}]],e:[[Z(1318),Z(1350),Y(131.6),Y(134),{d:.9}]]});
  {const T_=r3-.4,c=r3-5.7,k=T_-3.3,o={m:'glass2'};
   // a tall plate stands along the slope; behind it the building is only as high as the wing to the north
   mass(X(371.4),Z(1364.5),X(389),Z(1441),lo,c,{w:[[Z(1370),Z(1396),Y(132.5),Y(136.4),{...o,d:3.8,mul:4}],[Z(1401.5),Z(1410),Y(134.1),Y(136.6),{...o,d:2.4,mul:3}],[Z(1412),Z(1419),Y(134.4),Y(136.4),{...o,d:2,mul:3}]]},{par:.02});
   mass(X(371.4),Z(1364.5),X(371.4)+.6,Z(1378),c-.1,k,{},{par:.02});
   mass(X(389),Z(1364.5),X(437),Z(1441),lo,c,{e:[[Z(1366),Z(1392),Y(131.6),Y(134),{d:.9}],[Z(1404),Z(1432),Y(135.4),Y(137.4),{}]]});
   mass(X(389),Z(1392),X(437),Z(1441),c,T_,{});mass(X(371.4),Z(1378),X(389),Z(1441),c,T_,{});
   mass(X(371.4),Z(1369.4),X(384),Z(1378),T_-1.7,T_,{},{under:true,par:.1});box(W,X(371.4)+.3,k-.02,Z(1366.6),0,.6,1.75,4.2*S);
   box('dark',X(371.4)-.03,Y(133),Z(1366.4),0,.06,k-Y(133)+.6,.12);
   for(let k=0;k<10;k++){const a=1366.5+k*3,g=ground(X(367.4),Z(a+1.5));box(W,X(367.3),g-.5,Z(a+1.5),0,.22,.95,3*S+.02)}}
  {const g=ground(X(378),Z(1358));box('white',X(379),g+2.75,Z(1357.5),0,4.6,.16,3.4);for(const x of[375,382.4])for(const z of[1354.6,1360.4])box('white',X(x),g-.3,Z(z),0,.13,3.1,.13);
   const h=ground(X(368),Z(1394.5));}
  {const a=Z(1311),b=Z(1364),x=X(383.4),y=Y(137.05);quad('glass',[x,y,a],[x,y,b],[x+.9,y+1.05,b],[x+.9,y+1.05,a],[0,0,b-a,0,b-a,1,0,1]);for(let i=0;i<=16;i++)box('steel',x+.42,y,a+(b-a)*i/16,0,.09,1.02,.07);box('steel',x+.9,y+1.02,(a+b)/2,0,.1,.08,b-a)}
  box('dark',X(371.4)-.02,Y(136.42),Z(1383),0,.07,.12,26.6*S);box('white',X(370.2),Y(136.2),Z(1398.8),0,1.3,.14,2.6);for(const o of[-1.2,1.2])box('white',X(369.1),ground(X(369),Z(1398.8))-.2,Z(1398.8)+o,0,.1,Y(136.3)-ground(X(369),Z(1398.8))+.2,.1);
  mass(X(389),Z(1376),X(420),Z(1438),r3-3.6,r3+.5,{w:[[Z(1380),Z(1434),r3-1.9,r3-.2,{mul:1.4}]],e:row(Z(1378),Z(1434),3,5,r3-1.8,1.5,{})});
  // east side: shallow projecting plates and light wells, one roughly every 17 m
  for(const[a,b,c,y]of[[1062,1080,428,r1],[1090,1108,428,r1],[1124,1142,428,r1],[1156,1172,428,r1],[1180,1204,434,r2],[1222,1246,434,r2],[1262,1290,434,r2],[1318,1344,437,r3-2.2],[1362,1386,437,r3-2.2],[1406,1436,437,r3-2.2]]){
    mass(X(c),Z(a),X(c)+3.1,Z(b),lo,y-1.5,{e:[[Z(a)+1.4,Z(b)-1.4,y-7.6,y-5.4,{d:.7}]]});mass(X(c)+3.1,Z(a)+2,X(c)+4.3,Z(b)-3,lo,y-4.4,{});
  }
  // light wells where the aerial photo shows them
  for(const[x,z,y]of[[419,1057.5,r1],[419,1087,r1],[420,1130,r1],[425,1173,r1],[425.6,1217,r2],[425.6,1261,r2],[427,1304,r2],[429,1398,r3-2.2]]){box('dark',X(x),y-.53,Z(z),0,6.2,.04,6);for(const s of[-3.1,3.1]){box(W,X(x),y-.55,Z(z)+s,0,6.6,.75,.25);box(W,X(x)+s*1.05,y-.55,Z(z),0,.25,.75,6.2)}}
  sky(X(407),Z(1040),17,r0-.5);sky(X(405),Z(1110),24,r1-.5);sky(X(408),Z(1208),15,r2-.5,4.6);sky(X(402),Z(1254),5,r2-.5,3.4);sky(X(406),Z(1277),9,r2-.5,4.4);sky(X(416),Z(1270),11,r2-.5,4.6);sky(X(414),Z(1294),9,r2-.5,4.6);for(const[a,c,l,w]of[[400,1232,.25,9],[404,1236.6,4,.25]])box(W,X(a),r2-.55,Z(c),0,l,1.1,w);ac(X(420),r2-.5,Z(1236));ac(X(412),r1-.5,Z(1150));ac(X(428),r3-2.7,Z(1360),3);

  // ---- south wing closing the court, with the glass pyramid over the inner entrance
  const rs=Y(148.6);mass(X(232),Z(1441),X(424),Z(1474),Y(126),rs,{n:[[X(296),X(322),Y(140.6),Y(143),{d:1.2}],[X(278),X(410),rs-3,rs-1.2,{mul:1.4,d:.7}],[X(330),X(366),Y(136.4),Y(139.2),{d:1.8,mul:2.4}]],s:[[X(240),X(306),rs-3,rs-1.2,{}],[X(250),X(300),rs-6.8,rs-5,{}],[X(320),X(415),rs-3,rs-1.2,{}],...row(X(322),X(415),7,1.3,rs-7,1.6,{})]});
  for(let i=0;i<7;i++)box(W,X(246+i*26),Y(128),Z(1475.2),0,1.1,rs+.7-Y(128),2.4);
  // ---- west wing: blank wall, low openings, glazed top storey set back
  const rw=Y(149.6);box('white',X(251.5),Y(136),Z(1362),0,.16,rw-Y(136)-2,.16);{const ec=ground(X(258),Z(1392))+4,hi=[[Z(1385),Z(1389.5),Y(144.2),Y(146.4),{}]];mass(X(226),Z(1291),X(251),Z(1366),Y(134),rw,{e:[[Z(1316),Z(1358.6),Y(137.7),Y(140.7),{d:3,mul:4,m:'glass2'}],[Z(1354),Z(1357.5),Y(143.2),Y(144.8),{}],[Z(1327),Z(1338),Y(142.7),Y(144.1),{d:1}],[Z(1306),Z(1313),Y(142.2),Y(143.5),{d:.8}],[Z(1300),Z(1346),rw-2.7,rw-.5,{d:1.6,mul:1.6}]],w:[[Z(1300),Z(1368),rw-3.6,rw-1.6,{}]]});mass(X(226),Z(1366),X(251),Z(1404),ec,rw,{n:null,s:null,e:hi},{under:true});mass(X(226),Z(1404),X(251),Z(1418),ground(X(272.6),Z(1424))+3.7,rw,{},{under:true})}
  mass(X(229),Z(1298),X(246.5),Z(1436),rw-.6,rw+3,{e:[[Z(1300),Z(1360),rw+.2,rw+2.2,{mul:1.3}],[Z(1366),Z(1434),rw+.2,rw+2.2,{mul:1.3}]],w:[[Z(1302),Z(1432),rw+.4,rw+2.2,{}]]});box(W,X(250),rw-.4,Z(1350.5),0,1,3.6,.45);box(W,X(255),Y(136),Z(1356),0,.3,3.75,15);

  // ---- office slab: ribbon windows on terraces that step back to the south, small windows to the north
  const E=X(346),z0=Z(1258),Tt=Y(170.5),roof=Tt-9.6,xs=X(219),xe=E-13,F=3.55;
  for(let f=0;f<6;f++){const y1=roof-f*F,y0=f==5?Y(130):y1-F-.05,z1=z0+8.2+f*1.35,b=y1-F;
    mass(xs,z0,xe,z1,y0,y1+(f?.55:0),{s:f<4?[[xs+1,xs+20,b+1.25,b+2.85,{mul:1.25,d:.35}],[xs+21,xs+39,b+1.25,b+2.85,{mul:1.25,d:.35}],[xs+40,xe-3,b+1.25,b+2.85,{mul:1.25,d:.35}]]:[[xs+6,xe-12,b+.9,b+2.7,{d:1}]],n:row(xs,xe,11,1.1,b+1.1,1.35,{d:.25}),w:[[z0+3,z0+4.3,b+1.1,b+2.5,{}]]});
    if(f&&f<5)for(const h of[.72,.95])box('steel',(xs+xe)/2,y1+h-.15,z1-.12,0,xe-xs,.045,.045)}
  for(let i=0;i<4;i++)ac(xs+8+i*11,roof-.5,z0+3.4,4,1.7);
  // ---- plain lower wall at the north end of the court
  {const g=ground(X(269),Z(1300));mass(X(251),z0+13,X(306),Z(1297),Y(132),g+9.4,{s:[[X(262),X(266),g+.9,g+2.7,{}],[X(276),X(284),g+.2,g+3,{d:.9,mul:1.8}],[X(292),X(294.5),g+5.4,g+6.6,{d:.25}]]})}
  {const x=X(250.7),a=Z(1351),b=Z(1404),y=rw-.1,t=rw+2.5;quad('glass',[x,y,b],[x,y,a],[x-.7,t,a],[x-.7,t,b],[0,0,b-a,0,b-a,1,0,1]);quad('sky',[x-.7,t,b],[x-.7,t,a],[x-3,t+.1,a],[x-3,t+.1,b],[0,0,b-a,0,b-a,2,0,2]);for(let i=0;i<=9;i++)box('steel',x-.3,y,a+(b-a)*i/9,0,.12,2.65,.09);box('steel',x-.65,t,(a+b)/2,0,.14,.1,b-a)}
  {const x=X(280),z=Z(1299.5),g=ground(x,z);box('white',x,g+2.7,z,0,6.4,.28,3.2);for(const s of[-3,3])box('white',x+s,g-.3,z+1.4,0,.18,3.1,.18)}
  for(let i=0;i<11;i++){const zz=Z(1312+i*7.8),xx=X(265.2),h=ground(xx,zz+.9)+.06;for(const e of[.06,1.74])box('steel',xx,h-.3,zz+e,0,.62,.68,.1);box('slab',xx,h+.37,zz+.9,0,.66,.07,1.84);solids.push({p:[[xx-.33,zz],[xx+.33,zz],[xx+.33,zz+1.8],[xx-.33,zz+1.8]],y0:-99,y1:h+.45})}
  forecourt({box,quad,solids,decks,scene,M,W,disc});

  // tower: overlapping plates, highest at the east end
  const Zt=z0+3.2,yb=Y(130),pl=(a,b,c,d,h,f)=>mass(E-a,Zt+c,E-b,Zt+d,yb,Tt-h,f||{},{par:.25}),win=(a,h,w=1,k=1)=>[...Array(k)].map((_,i)=>[E-a,E-a+w,Tt-h-i*3.55,Tt-h+w-i*3.55,{d:.3}]);
  // south side after the photograph from the slope road: tall end plate, thin fin, then ever lower plates in front, each with its own east edge
  pl(15,.7,-3.2,5,6);pl(8,0,-.6,5,0);pl(3.95,3.35,5,6.5,4.4);pl(15.5,5.1,5,7.6,5.8);pl(18.5,7,7.6,9.4,11.2,{s:[...win(10.1,14.5),...win(9.6,18.6),...win(17.6,14.6,3.2)]});pl(19.4,11.4,9.4,10.5,15);pl(19.6,9.4,10.5,11.7,18.4);pl(20,6.6,11.7,13.4,21.6);
  pl(11,1.6,-4.6,-3.2,6.2);pl(13,3.2,-6,-4.6,10.4,{n:win(8,14,1,4)});pl(16,5,-7.2,-6,16);
  box('dark',E-.02,yb,Zt-.62,0,.12,Tt-5-yb,.3);
  for(let i=0;i<5;i++)box('white',E-14+i*1.25,Tt-4.4,Zt+2,0,1,1.3,1.8);
  box('white',E-6.4,Tt-.3,Zt+3,0,.13,7.6,.13);box('steel',E-3,Tt-.3,Zt+2,0,.07,3.2,.07);for(let i=0;i<4;i++)box('steel',E-3,Tt+1.5+i*.4,Zt+2,0,.9-i*.15,.04,.04);

  // ---- north court ring, service blocks, dining hall and wooden library
  const rn=Y(151),ring=(x0,y0,x1,y1,f)=>{const a=X(x0),b=X(x1),c=Z(y0),d=Z(y1),fl=[rn-3.2,rn-6.8,rn-10.4],o={mul:1.4,d:.4},rb=(p,q)=>fl.map(y=>[p+1.2,q-1.2,y,y+1.7,o]);mass(a,c,b,d,Y(132),rn,{n:f[0]?rb(a,b):[],s:f[1]?rb(a,b):[],e:f[2]?rb(c,d):[],w:f[3]?rb(c,d):[]})};
  ring(160,1162,282,1195,[1,1,0,0]);ring(160,1195,187,1345,[0,0,1,1]);ring(264,1195,283,1256,[0,0,1,1]);
  for(let i=0;i<9;i++)box(W,X(166+i*13.5),Y(134),Z(1160.6),0,.45,rn+.4-Y(134),1.5);for(let i=0;i<5;i++)box(W,X(284.6),Y(132),Z(1200+i*12.5),0,1.5,rn+.4-Y(132),.45);
  mass(X(186),Z(1263),X(222),Z(1292),Y(132),Y(147),{n:[[X(189),X(218),Y(142.6),Y(144.6),{mul:1.4}],[X(189),X(218),Y(138.4),Y(140.6),{mul:1.4}]]});mass(X(200),Z(1292),X(226),Z(1346),Y(132),Y(145.4),{});mass(X(186),Z(1292),X(200),Z(1346),Y(132),Y(141),{});box(W,X(200),Y(145),Z(1293),0,3.4,2.2,3);ac(X(212),Y(145.4),Z(1318),4,2);
  mass(X(155),Z(1345),X(177),Z(1430),Y(132),Y(145.4),{w:[[Z(1352),Z(1424),Y(141),Y(142.8),{}]]});mass(X(82),Z(1290),X(122),Z(1425),Y(132),Y(147),{e:[[Z(1300),Z(1415),Y(143.6),Y(145.4),{}]],n:[[X(86),X(118),Y(143.4),Y(145.4),{}]],w:row(Z(1295),Z(1420),9,1.4,Y(141),1.6,{})});
  box('white',X(139),Y(143.2),Z(1337),0,36*S,2.6,3.2);mass(X(402),Z(1480),X(462),Z(1508),Y(122),Y(133.6),{s:[[X(410),X(455),Y(128.6),Y(131.4),{}]]});
  dining({box,quad,solids,decks,scene,M,mass,W});mass(X(177),Z(1345),X(226),Z(1428),20.3,Y(145),{s:[[X(182),X(222),Y(141.2),Y(143.6),{}]]});
  {const x=X(201),z=Z(1393),y=Y(145),r=8.6;mass(x-r,z-r,x+r,z+r,y-.6,y+1.4,{});const A=[x,y+5,z],q=[[x-r+.7,y+1.2,z+r-.7],[x+r-.7,y+1.2,z+r-.7],[x+r-.7,y+1.2,z-r+.7],[x-r+.7,y+1.2,z-r+.7]];for(let i=0;i<4;i++)quad('memb',q[i],q[(i+1)%4],A,A,[0,0,8,0,4,6,4,6])}
  // wooden hall: four long bays under saw-tooth zinc roofs, glazed timber-braced gables where one roof steps above the next
  {const g=ground(X(206),Z(1435)),w=4.6,bar=(m,x0,y0,x1,y1,z,f,t)=>{const L=Math.hypot(x1-x0,y1-y0),nx=-(y1-y0)/L*t/2,ny=(x1-x0)/L*t/2,A=[x0-nx,y0-ny,z],B=[x1-nx,y1-ny,z],C=[x1+nx,y1+ny,z],D=[x0+nx,y0+ny,z],u=[0,0,L,0,L,1,0,1];f>0?quad(m,A,B,C,D,u):quad(m,B,A,D,C,u)};
   // per bay, west to east: [front, back, wall height]
   const B=[[[1441,1455,4.9],[1455,1472,6.1],[1472,1499,5.1]],[[1439,1462,6.5],[1462,1476,5.2],[1476,1499,6.2]],[[1440.5,1453,5.2],[1453,1475,6.3],[1475,1499,5.2]],[[1437.5,1458,5.4],[1458,1474,6.5],[1474,1498,5.4]]];
   B.forEach((segs,i)=>{const x=X(187)+w*(i+.5),a=x-w/2+.06,b=x+w/2-.06;segs.forEach(([p,q,H],n)=>{const c=Z(p),d=Z(q),h=g+H,t=h+2.5,l=d-c,m=(c+d)/2;box('cedar',x,g-3,m,0,w-.14,H+3,l);
     for(const e of[c,d])for(const s of[a,b])box('frame',s,g-1,e,0,.2,H+1,.2);
     quad('zinc',[a-.2,h-.06,d+.35],[x,t,d+.35],[x,t,c-.35],[a-.2,h-.06,c-.35],[0,0,0,3.4,l,3.4,l,0]);quad('zinc',[x,t,d+.35],[b+.2,h-.06,d+.35],[b+.2,h-.06,c-.35],[x,t,c-.35],[0,0,0,3.4,l,3.4,l,0]);
     for(const[z,f]of[[c,-1],[d,1]]){const A=[a,h,z],C=[b,h,z],D=[x,t,z];f>0?quad('glass',A,C,D,D,[0,0,4,0,2,2,2,2]):quad('glass',C,A,D,D,[0,0,4,0,2,2,2,2]);const y=z+f*.03;
       bar('frame',a,h,b,h,y,f,.16);bar('frame',a,h,x,t-.06,y,f,.2);bar('frame',x,t-.06,b,h,y,f,.2);bar('sash',x,h,x,t,y,f,.09);bar('sash',x,h,a+w*.25,h+1.25,y,f,.11);bar('sash',x,h,b-w*.25,h+1.25,y,f,.11)}
     if(!n){const z=c-.03,v=(m,x0,y0,x1,y1,e)=>quad(m,[x1,y0,z-e],[x0,y0,z-e],[x0,y1,z-e],[x1,y1,z-e],[0,0,1,0,1,1,0,1]);
       // low band of windows with crossed timber braces, a small square window above
       v('frame',a+.3,g+.5,b-.3,g+2.5,0);quad('foyer',[b-.42,g+.62,z-.02],[a+.42,g+.62,z-.02],[a+.42,g+2.38,z-.02],[b-.42,g+2.38,z-.02],[.02,.3,.1,.3,.1,.7,.02,.7]);bar('cedarL',a+.42,g+.62,x,g+2.38,z-.04,-1,.16);bar('cedarL',b-.42,g+.62,x,g+2.38,z-.04,-1,.16);bar('sash',x,g+.62,x,g+2.38,z-.05,-1,.08);
       if(i!=2){v('frame',x-.45,g+3.3,x+.45,g+4.2,0);v('glass',x-.35,g+3.4,x+.35,g+4.1,.02)}else{v('frame',x+.6,g+2.7,x+1.2,g+4.8,0);v('glass',x+.68,g+2.8,x+1.12,g+4.7,.02)}}})});
   // glazed link along the east side
   const lx=X(187)+w*4+1.5,z0=Z(1446),z1=Z(1470);box('memb',lx,g+2.9,(z0+z1)/2,0,3,.1,z1-z0);box('white',lx+1.5,g+2.72,(z0+z1)/2,0,.14,.34,z1-z0);box('white',lx,g+2.72,z0,0,3,.34,.14);for(let k=0;k<=4;k++){const z=z0+(z1-z0)*k/4;box('white',lx+1.5,g-.6,z,0,.12,3.5,.12);box('white',lx,g+3,z,0,3,.05,.12)}
   for(let k=0;k<4;k++){const a=z0+(z1-z0)*k/4,b=z0+(z1-z0)*(k+1)/4;quad('glass',[lx+1.5,g-.1,b],[lx+1.5,g-.1,a],[lx+1.5,g+2.75,a],[lx+1.5,g+2.75,b],[0,0,3,0,3,3,0,3])}
   // planting strip and its low kerb wall in front of the gables
   for(let k=0;k<4;k++)box('hedgeM',X(187)+w*(k+.5),g-.2,Z(1436.4)-(k%2)*.25,0,w-.5,.85+.2*(k%3),1.1);
   box('white',X(206),ground(X(206),Z(1434))-.6,Z(1434),0,38*S,.85,.22)}
  solids.push({p:[[X(186),Z(1442)],[X(227),Z(1442)],[X(227),Z(1500)],[X(186),Z(1500)]],y0:-99,y1:Y(146)});
  mass(X(315),Z(1476),X(375),Z(1525),Y(120),Y(138.6),{s:[[X(320),X(370),Y(128),Y(131),{}]]});cap('teal',[[X(316),Z(1477)],[X(374),Z(1477)],[X(374),Z(1524)],[X(316),Z(1524)]],Y(138.12))}
