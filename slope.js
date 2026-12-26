// Ground works read from the 1 m laser survey: the approach bridge over the sunken path, and the terraces, white retaining walls,
// clipped hedges and the Okuma monument along the slope road beside Building 100.
import * as T from 'three';
import {S,wx,wz,ground,canvasTex,STAIRS,HEDGES,LAMPS} from './world.js';
import {okuma} from './okuma.js';
export function slopeWorks({box,quad,solids,decks,scene,M,curb,off,along,lamp}){
  const pt=p=>[wx(p[0]),wz(p[1])],len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
  const walk=(pts,step,f)=>{for(let i=0;i<pts.length-1;i++){const a=pt(pts[i]),b=pt(pts[i+1]),L=len(a,b),n=Math.max(1,Math.round(L/step)),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];for(let k=0;k<n;k++)f([a[0]+u[0]*L*k/n,a[1]+u[1]*L*k/n],[a[0]+u[0]*L*(k+1)/n,a[1]+u[1]*L*(k+1)/n],[-u[1],u[0]],k==0&&i==0,k==n-1&&i==pts.length-2)}};
  // hedge: rounded section that follows the ground
  const hedge=(pts,h=.75,w=.9)=>walk(pts,1.1,(a,b,n,first,last)=>{const sec=[[-.5,-.2],[-.5,h*.72],[-.36,h],[.36,h],[.5,h*.72],[.5,-.2]],P=(q,[s,y])=>{const j=.05*Math.sin(q[0]*5.1+q[1]*3.7+s*9),x=q[0]+n[0]*(s*w+j),z=q[1]+n[1]*(s*w+j);return[x,ground(q[0],q[1])+y+(y>0?j:0),z]},L=len(a,b),t=a[0]+a[1];
    for(let i=0;i<5;i++)quad('hedgeD',P(a,sec[i]),P(b,sec[i]),P(b,sec[i+1]),P(a,sec[i+1]),(k=>[t,k,t+L,k,t+L,k+(i==2?w*.72:.4),t,k+(i==2?w*.72:.4)])(i<3?i*.4:.8+w*.72+(i-3)*.4));
    for(const[q,e]of[[a,first],[b,last]])if(e)quad('hedgeD',P(q,sec[0]),P(q,sec[1]),P(q,sec[4]),P(q,sec[5]),[0,0,0,h,w,h,w,0]),quad('hedgeD',P(q,sec[1]),P(q,sec[2]),P(q,sec[3]),P(q,sec[4]),[0,h*.7,.1,h,w-.1,h,w,h*.7]);
    HEDGES.push([(a[0]+b[0])/2,(a[1]+b[1])/2,(ground(...a)+ground(...b))/2+h,w,(b[0]-a[0])/L,(b[1]-a[1])/L,L,h]);
    {const e=w*.46,o=(q,s)=>[q[0]+n[0]*e*s,q[1]+n[1]*e*s];solids.push({p:[o(a,-1),o(b,-1),o(b,1),o(a,1)],y0:-99,y1:Math.max(ground(...a),ground(...b))+h})}});
  // clipped round shrub
  const bush=(x,y,r)=>{const g=new T.SphereGeometry(r,36,22),p=g.attributes.position;for(let i=0;i<p.count;i++){const X_=p.getX(i),Y_=p.getY(i),Z_=p.getZ(i),k=1+.07*Math.sin(X_*7+x)*Math.cos(Z_*6+y)+.05*Math.sin(X_*19+Y_*17)*Math.sin(Z_*21+x)+.03*Math.sin(X_*41+Z_*37);p.setXYZ(i,p.getX(i)*k,Math.sign(p.getY(i))*Math.pow(Math.abs(p.getY(i))/r,.8)*r*.72*k,p.getZ(i)*k)}g.computeVertexNormals();const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*r*3.4,u.getY(i)*r*1.7);const o=new T.Mesh(g,M.hedgeM);o.position.set(wx(x),ground(wx(x),wz(y))+r*.45,wz(y));o.castShadow=o.receiveShadow=true;scene.add(o);HEDGES.push([wx(x),wz(y),ground(wx(x),wz(y))+r*1.02,r*1.5,1,0,r*1.5,r*1.1]);solids.push({p:[...Array(10)].map((_,i)=>[wx(x)+r*.9*Math.cos(i*.6283),wz(y)+r*.9*Math.sin(i*.6283)]),y0:-99,y1:ground(wx(x),wz(y))+r*1.1})};
  // retaining wall: hill on side `hs` (+1/-1 of the left normal); top a little above the bank, foot below the lower ground
  const wall=(pts,hs,{lift=.12,back=.9,front=1.1,t=.24,min=.35}={})=>{const top=q=>q;walk(pts,2.4,(a,b,n)=>{const e=(q)=>{const hi=ground(q[0]+n[0]*hs*back,q[1]+n[1]*hs*back),lo=Math.min(ground(q[0]-n[0]*hs*front,q[1]-n[1]*hs*front),ground(...q));return[Math.max(hi+lift,lo+min),lo-.6]},[ta,ba]=e(a),[tb,bb]=e(b),P=(q,s,y)=>[q[0]+n[0]*s*t/2,y,q[1]+n[1]*s*t/2],L=len(a,b),u=a[0]+a[1];
      for(const s of[-1,1])quad('stucD',P(a,s,ba),P(b,s,bb),P(b,s,tb),P(a,s,ta),[u,ba,u+L,bb,u+L,tb,u,ta]);quad('stucD',P(a,-1,ta),P(b,-1,tb),P(b,1,tb),P(a,1,ta),[u,0,u+L,0,u+L,t,u,t]);
      for(const[q,x,y]of[[a,ta,ba],[b,tb,bb]])quad('stucD',P(q,-1,y),P(q,1,y),P(q,1,x),P(q,-1,x),[0,y,t,y,t,x,0,x]);solids.push({wall:[a,b],y0:-99,y1:Math.max(ta,tb)})})};
  // travelling south, the hill (west) lies on the left-normal side +1
  wall([[368.5,1078],[366.5,1092],[365.8,1106],[366.2,1120]],1);
  wall([[363.5,1176],[361,1186],[359.6,1200],[359.6,1215],[360.4,1232],[362,1250],[362.5,1262]],1,{back:1});
  wall([[372.6,1163],[372.8,1180],[373.2,1196]],1,{lift:.12,back:1,front:.9,min:.3});
  hedge([[370.2,1164],[370.2,1182],[370.6,1200]],.55,2.3);hedge([[370.6,1200.4],[371,1213]],.5,2.9);hedge([[365.6,1178],[363.2,1188],[361.9,1200],[361.9,1215],[362.7,1232],[364.2,1249]],.55,1.0);
  {const g=new T.IcosahedronGeometry(.27,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=1+.16*Math.sin(a*7+b*5)+.1*Math.sin(c*11-b*8);p.setXYZ(i,a*k*1.25,b*k*.8,c*k)}g.computeVertexNormals();const q=pt([368.6,1218.6]),o=new T.Mesh(g,new T.MeshStandardMaterial({color:0x8b8478,roughness:.95}));o.position.set(q[0],ground(...q)+.1,q[1]);o.castShadow=o.receiveShadow=true;scene.add(o)}
  hedge([[373.6,1050],[374,1080],[373.6,1100],[372,1140],[371.2,1159]],.8,1.7);hedge([[391.6,1064],[391.4,1096]],.75,1.3);hedge([[393,1100],[392,1130],[390.4,1160]],.75,1.6);
  // lawn verge and clipped shrubs around the monument, where the slope road turns to the dining hall
  hedge([[325,1407.5],[331,1404.4],[339,1403.4],[345,1403]],.7,1.4);for(const[x,y,r]of[[327,1410.6,.5],[345.4,1406.4,.5],[348.4,1405.5,.62],[351.2,1409,.55],[316,1406.6,.66]])bush(x,y,r);
  hedge([[368.9,1369],[368.9,1395]],.6,1.5);hedge([[368.8,1400],[368.8,1417]],.6,1.0);
  hedge([[298,867.5],[315,866.5],[345,869.6],[366,876.6],[381,887]],1.4,1.4);{const q=pt([343.6,872.3]),h=ground(...q)-.45;box('dark',q[0],h,q[1],0,.1,2.5,.1);LAMPS.push([q[0],h+2.75,q[1]]);box('dark',q[0],h+2.42,q[1],0,.3,.05,.3);box('dark',q[0],h+3.02,q[1],0,.46,.06,.46);box('dark',q[0],h+3.08,q[1],0,.3,.07,.3);box('lamp',q[0],h+2.47,q[1],0,.24,.55,.24);for(const a of[-.16,.16])for(const b of[-.16,.16])box('dark',q[0]+a,h+2.44,q[1]+b,0,.035,.6,.035)}
  hedge([[806.6,887.4],[800,889.2],[794,891.8],[789.5,898],[787.5,906],[786.6,914]],1.15,1.9);hedge([[786.6,925.5],[787,935],[789,943.5]],1.15,1.9);hedge([[798.5,957.4],[827,957.8]],.9,1.6);hedge([[790.4,1042.5],[787,985],[786.2,968.5],[790,963],[797.4,957]],1.35,2);
  hedge([[852.6,897.6],[860.5,902.9],[870,909.8]],.55,.7);hedge([[405.6,770],[411,846],[415,884]],.85,1.3);
  // dining-hall drive: a deep hedge between the wall and the benches, a kerb and a clipped hedge on the wood side
  hedge([[288.6,1322],[288.4,1360],[288.2,1398]],1.05,1.7);hedge([[259.9,1314],[259.9,1346],[259.9,1404]],.5,1.7);for(let y=1318;y<1366;y+=8){const q=pt([255.6,y+4]),h=ground(...q);box('stuc',q[0],h-1,q[1],0,.3,1.34,8*.4844+.02)}hedge([[281,1435.7],[320,1435.7],[366,1435.7]],1.12,3.7);
  curb([[286.5,1310],[286.5,1403]]);curb([[286.5,1404.4],[290,1404.6],[300,1407.4],[316,1410.8],[328,1414.4],[336,1419],[349,1419.4]]);
  // kerb along the west edge of the slope road
  curb([[367.4,1166],[367.4,1184],[367.6,1211.4]]);curb([[368.2,1214.2],[371.9,1214.2]]);
  curb([[376,1036],[376.4,1100],[374.4,1140],[373.8,1212]]);curb([[355.6,1306],[354,1340],[351,1400],[349.8,1412],[349,1419.4]]);
  for(const p of[[374.4,1072],[368.6,1150],[366.4,1172],[353,1318],[350.4,1366]])lamp(...pt(p));
  // twin globe lamp and low white planter at the top of the south drive
  {const q=pt([356.5,1262]),h=ground(...q);box('frame',q[0],h-.2,q[1],0,.09,4.3,.09);box('frame',q[0],h+3.9,q[1],0,1,.05,.05);for(const e of[-.48,.48]){const m=new T.Mesh(new T.SphereGeometry(.2,14,10),M.lamp);m.position.set(q[0]+e,h+4.12,q[1]);scene.add(m);LAMPS.push([q[0]+e,h+4.1,q[1]])}solids.push({p:[[q[0]-.12,q[1]-.12],[q[0]+.12,q[1]-.12],[q[0]+.12,q[1]+.12],[q[0]-.12,q[1]+.12]],y0:h,y1:h+4})}

  // ---- monument: bust and founding-principles stone on the lawn terrace, at the south-east corner of the court wood, facing south (the stepped tower rises behind it to the right)
  {const tx=canvasTex(1024,512,g=>{g.fillStyle='#2f4d57';g.fillRect(0,0,1024,512);g.fillStyle='#b9b48e';g.font='600 38px "Zen Old Mincho","Noto Serif CJK JP",serif';g.textAlign='center';const s='早稲田大學教旨早稲田大學は學問の獨立を全うし學問の活用を效し模範國民を造就するを以て建學の本旨と為す早稲田大學は學問の獨立を本旨と為すを以て之が自由討究を主とし常に獨創の研鑽に力め以て世界の學問に裨補せん事を期す早稲田大學は學問の活用を本旨と為すを以て學理を學理として研究すると共に之を實際に應用するの道を講し以て時世の進運に資せん事を期す';let i=0;for(let c=0;c<18&&i<s.length;c++)for(let r=0;r<9&&i<s.length;r++)g.fillText(s[i++],968-c*53,72+r*50)}),
    grain=canvasTex(256,256,g=>{g.fillStyle='#d6d5cf';g.fillRect(0,0,256,256);for(let k=0;k<9000;k++){const v=Math.random();g.fillStyle=v<.35?'rgba(70,70,72,.35)':v<.6?'rgba(255,255,255,.5)':'rgba(150,146,138,.35)';g.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*2,1+Math.random()*2)}});grain.repeat.set(2.2,2.2);
    const m=o=>new T.MeshStandardMaterial(o),g=okuma(T,{bronzeDark:m({color:0x4b423c,metalness:.45,roughness:.52}),granite:m({map:grain,color:0xc3c7ca,roughness:.7}),granBase:m({color:0x2b2c2e,roughness:.45}),plaque:m({color:0x3b2a25,metalness:.4,roughness:.5}),plate:m({map:tx,metalness:.35,roughness:.45})});
    const x=wx(339),z=wz(1409);g.position.set(x,Math.min(ground(x-1.6,z),ground(x+1.6,z))-.02,z);g.rotation.y=.4;scene.add(g);const b=new T.Box3().setFromObject(g);solids.push({p:[[b.min.x,b.min.z],[b.max.x,b.min.z],[b.max.x,b.max.z],[b.min.x,b.max.z]],y0:-99,y1:b.max.y})}

  // ---- outdoor stairs, with low white side walls
  STAIRS.forEach(([x0,x1,y0,y1,e0,e1],k)=>{const a=wx(x0),b=wx(x1),c=wz(y0),d=wz(y1),ya=e0-120,yb=e1-120,n=Math.max(1,Math.round(Math.abs(yb-ya)/.155)),cx=(a+b)/2,w=b-a,Y=z=>ya+(yb-ya)*(z-c)/(d-c);
    for(let i=0;i<n;i++){const z0=c+(d-c)*i/n,z1=c+(d-c)*(i+1)/n,t=Math.max(Y(z0),Y(z1));box('treadM',cx,t-.8,(z0+z1)/2,0,w,.8,z1-z0+.02);if(n>1)box('white',cx,t-.012,yb>ya?z0+.03:z1-.03,0,w-.1,.016,.05)}
    decks.push({f:(x,z)=>x<a||x>b||z<c-.05||z>d+.05?null:Y(z)+.04});
    const side=(x,z0,z1)=>{const q=.11,h=.85,P=(s,z,y)=>[x+s*q,y,z],A=Y(z0),B=Y(z1);for(const s of[-1,1])quad('stucD',P(s,z0,A-1.4),P(s,z1,B-1.4),P(s,z1,B+h),P(s,z0,A+h),[z0,A,z1,B,z1,B+2,z0,A+2]);quad('stucD',P(-1,z0,A+h),P(-1,z1,B+h),P(1,z1,B+h),P(1,z0,A+h),[0,0,1,0,1,1,0,1]);for(const[z,y]of[[z0,A],[z1,B]])quad('stucD',P(-1,z,y-1.4),P(1,z,y-1.4),P(1,z,y+h),P(-1,z,y+h),[0,0,1,0,1,1,0,1]);solids.push({wall:[[x,z0],[x,z1]],y0:-99,y1:Math.max(A,B)+h})};
    if(k==1)side(b+.1,c,d);else for(const x of[a-.1,b+.1])side(x,c,d)});
  // the approach is a tiled footpath about four metres wide, closed in by trees
  for(const pts of[[[503,1018.5],[505,1018.6],[560,1020],[599,1018.4]],[[701,1010.4],[731,1006.3]]]){let u=0;walk(pts,.6,(a,b,n)=>{const L=len(a,b),P=(q,s)=>[q[0]+n[0]*s,ground(q[0]+n[0]*s,q[1]+n[1]*s)+.038,q[1]+n[1]*s];for(let k=0;k<4;k++){const s=-2.05+k*1.025,t=s+1.025;quad('tile',P(a,s),P(b,s),P(b,t),P(a,t),[u,s,u+L,s,u+L,t,u,t])}u+=L})}
  for(const s of[7.2,-7.2])for(const q of[[[506,1018.6],[560,1020],[596,1018.5]],[[704,1010.2],[729,1006.6]]])hedge(off(q,s),.75,1.1);
  // ---- approach bridge over the sunken path between the ball field and the track
  {const a=[wx(599),wz(1018.4)],b=[wx(701),wz(1010.4)],L=len(a,b),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-u[1],u[0]],ya=ground(...a)+.03,yb=ground(...b)+.03,w=2.15,Y=t=>ya+(yb-ya)*t,P=(t,s,y=0)=>[a[0]+u[0]*L*t+n[0]*s,Y(t)+y,a[1]+u[1]*L*t+n[1]*s],an=Math.atan2(u[1],u[0]);
   const N=14;for(let k=0;k<N;k++){const p=k/N,q=(k+1)/N;quad('tile',P(p,-w),P(q,-w),P(q,w),P(p,w),[p*L,0,q*L,0,q*L,2*w,p*L,2*w]);quad('stucD',P(p,-w,-.75),P(q,-w,-.75),P(q,w,-.75),P(p,w,-.75),[p*L,0,q*L,0,q*L,2*w,p*L,2*w]);for(const s of[-w-.25,w+.25])quad('stucD',P(p,s,-.95),P(q,s,-.95),P(q,s,.22),P(p,s,.22),[p*L,0,q*L,0,q*L,1.2,p*L,1.2])}
   for(const s of[-1,1]){const c=P(.5,s*(w+.12));box('stuc',c[0],c[1]+.0,c[2],an,L,.3,.26);for(let k=0;k<=130;k++){const q=P(k/130,s*(w+.12),.28);box('railD',q[0],q[1],q[2],an,k%13?.022:.07,.98,k%13?.022:.07)}for(const h of[.42,1.24]){const q=P(.5,s*(w+.12),h);box('railD',q[0],q[1],q[2],an,L,h>1?.07:.04,h>1?.09:.04)}for(let k=0;k<=26;k++){const q=P(k/26,s*(w+.34),.1);box('railD',q[0],q[1],q[2],an,.05,1.0,.05)}solids.push({wall:[[P(0,s*(w+.12))[0],P(0,s*(w+.12))[2]],[P(1,s*(w+.12))[0],P(1,s*(w+.12))[2]]],y0:Math.min(ya,yb)-.8,y1:Math.max(ya,yb)+1.2})}
   for(const t of[.27,.76]){const q=P(t,0);box('stuc',q[0],Y(t)-4.4,q[2],an,.6,3.7,2*w+.5);solids.push({wall:[[P(t,-w)[0],P(t,-w)[2]],[P(t,w)[0],P(t,w)[2]]],y0:-99,y1:Y(t)-.8})}
   decks.push({f:(x,z)=>{const t=((x-a[0])*u[0]+(z-a[1])*u[1])/L,s=(x-a[0])*n[0]+(z-a[1])*n[1];return t<0||t>1||Math.abs(s)>w+.1?null:Y(t)}})}
}
