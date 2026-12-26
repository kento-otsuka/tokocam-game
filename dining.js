// Student dining hall under the white tent roof, reached from the south-west corner of the court through the west wing.
// Interior after a photograph (square opening on four piers, stretched membrane, zigzag counter front, polished floor); entrance position and sizes are estimates.
import * as T from 'three';
import {S,wx as X,wz as Z,ground,canvasTex,rnd,paved} from './world.js';
export function dining({box,quad,solids,decks,scene,M,mass,W}){
  const F=16,C=20.3,yo=ground(X(272.6),Z(1424))+.1,PC=yo+3.6,st=o=>new T.MeshStandardMaterial(o),D=T.DoubleSide;
  const planks=canvasTex(512,512,g=>{g.fillStyle='#a8692f';g.fillRect(0,0,512,512);for(let y=0;y<16;y++)for(let k=0;k<5;k++){const v=rnd()*26-13;g.fillStyle=`rgb(${166+v*.6},${118+v*.5},${62+v*.4})`;g.fillRect(k*128-(y%2)*64,y*32,127,31)}});planks.repeat.set(.35,.35);
  const zig=canvasTex(512,256,g=>{
    const enamel=g.createLinearGradient(0,0,0,256);
    enamel.addColorStop(0,'#111219');enamel.addColorStop(.48,'#35302e');enamel.addColorStop(1,'#171315');
    g.fillStyle=enamel;g.fillRect(0,0,512,256);
    for(let x=0;x<512;x+=256){
      for(const [y,w,c] of [[0,4,'#fff2cc'],[14,2,'#b29562'],[110,68,'#d2a257'],[155,6,'#fff4db']]){
        g.strokeStyle=c;g.lineWidth=w;g.beginPath();
        g.moveTo(x,y+133);g.lineTo(x+128,y);g.lineTo(x+256,y+133);g.stroke();
      }
      g.fillStyle='#deccaa';g.fillRect(x,0,3,256);g.fillRect(x,108,256,3);
      g.fillStyle='#be954f';g.fillRect(x-14,112,30,13);
    }
  });
  const sign=canvasTex(512,128,g=>{g.fillStyle='#f4f3ef';g.fillRect(0,0,512,128);g.fillStyle='#8c1f33';g.font='700 78px "Zen Old Mincho","Noto Serif CJK JP",serif';g.textAlign='center';g.textBaseline='middle';g.fillText('食 堂',256,68)});
  // Baked interior lighting in sRGB, isolated from the outdoor sky and exposure.
  const baked=map=>new T.MeshBasicMaterial({map,side:D,toneMapped:false});
  const tent=canvasTex(1024,256,g=>{
    const q=g.createLinearGradient(0,256,0,0);
    q.addColorStop(0,'#88adc4');q.addColorStop(.12,'#c7f5ff');
    q.addColorStop(.35,'#a6d7f7');q.addColorStop(.75,'#93aabc');q.addColorStop(1,'#657580');
    g.fillStyle=q;g.fillRect(0,0,1024,256);
    for(let i=0;i<=16;i++){
      const fold=g.createLinearGradient(i*64,0,i*64+64,0);
      fold.addColorStop(0,'#25394f26');fold.addColorStop(.3,'#ffffff21');
      fold.addColorStop(.73,'#ffffff00');fold.addColorStop(1,'#25394f26');
      g.fillStyle=fold;g.fillRect(i*64,0,64,256);
      g.fillStyle='rgba(65,83,101,.42)';g.fillRect(i*64-1,0,2,256);
      g.fillStyle='rgba(255,255,255,.38)';g.fillRect(i*64+1,0,2,256);
    }
    g.strokeStyle='#6678894a';
    for(const y of [84,174]){
      g.beginPath();g.moveTo(0,y);
      for(let x=0;x<1024;x+=256)g.quadraticCurveTo(x+128,y+33,x+256,y);
      g.stroke();
    }
  });
  const maple=canvasTex(512,128,g=>{
    g.fillStyle='#f2d9ac';g.fillRect(0,0,512,128);
    for(let i=0;i<160;i++){
      const y=i*73%128;
      g.strokeStyle=i%2?'#98502819':'#fff7d636';
      g.beginPath();g.moveTo(0,y);g.bezierCurveTo(128,y+Math.sin(i)*6,325,y-3,512,y);g.stroke();
    }
  });
  maple.repeat.set(.56,1.25);
  Object.assign(M,{dFloor:st({map:planks,color:0xd8c4a6,roughness:.2,metalness:.04,envMapIntensity:.7,side:D}),dWarm:st({color:0xc7b08b,roughness:.9,side:D,emissive:0x8c7350,emissiveIntensity:.42}),dLamp:st({color:0xffffff,emissive:0xfff0cf,emissiveIntensity:1.6,side:D}),
    dTent:baked(tent),dZig:st({map:zig,emissive:0xffffff,emissiveMap:zig,emissiveIntensity:.35,roughness:.6,side:D}),dTop:st({map:maple,roughness:.37}),dTray:st({color:0x5a2a1c,roughness:.5}),dSeat:st({color:0x2f343a,roughness:.6}),dSign2:st({color:0x6b1626,roughness:.6}),dSign:st({map:sign,roughness:.6,side:D}),dBrown:st({color:0x7a5d49,roughness:.85,side:D,emissive:0x3a281d,emissiveIntensity:.5}),dStep:st({color:0x8a6650,roughness:.7,side:D,emissive:0x3a281d,emissiveIntensity:.4}),dGlass:new T.MeshStandardMaterial({color:0xbfd6dc,transparent:true,opacity:.22,roughness:.08,metalness:.1,side:D,depthWrite:false})});
  const x0=X(178),x1=X(226),z0=Z(1348),z1=Z(1428),pa=Z(1418),pb=Z(1430),xe=X(272.6);
  const wx_=(m,x,a,b,y,t)=>quad(m,[x,y,a],[x,y,b],[x,t,b],[x,t,a],[a,y,b,y,b,t,a,t]),wz_=(m,z,a,b,y,t)=>quad(m,[a,y,z],[b,y,z],[b,t,z],[a,t,z],[a,y,b,y,b,t,a,t]),
    fl=(m,a,b,c,d,y)=>quad(m,[a,y,d],[b,y,d],[b,y,c],[a,y,c],[a,d,b,d,b,c,a,c]),ob=(a,b,c,d,y0=F-1,y1=F+2.6)=>solids.push({p:[[a,c],[b,c],[b,d],[a,d]],y0,y1});
  // ---- shell above and beside the way in: upper storey of the wing and the block at the court corner
  const rw=29.6,ct=26.4;
  mass(X(226),pa,X(251),Z(1441),PC,rw,{w:[]},{under:true});mass(X(226),pb,X(251),Z(1441),12,PC,{n:null},{ghost:false});
  mass(X(251),Z(1405),xe,Z(1441),PC,ct,{},{under:true});mass(X(251),Z(1405),xe,Z(1405)+.4,12,PC,{},{par:.02});mass(xe-.4,Z(1405),xe,pa,12,PC,{e:[[Z(1407.4),Z(1413),15,18.4,{d:.2,mul:1.8}]]},{par:.02});mass(X(251),pb,xe,Z(1441),12,PC,{},{par:.02});
  // ---- stair lobby behind the glass pyramid, after the photograph through the doorway
  const lb=X(245);wz_('dBrown',pb-.02,lb,xe-.02,yo-1,PC);const va=X(254),vb=X(267),vt=yo+2.7,na=Z(1407);wz_('dBrown',pa+.02,lb,va,yo-1,PC);wz_('dBrown',pa+.02,vb,xe-.02,yo-1,PC);wz_('dBrown',pa+.02,va,vb,vt,PC);ob(lb,va,pa-.15,pa+.05,yo-1,PC);ob(vb,xe,pa-.15,pa+.05,yo-1,PC);
  quad('dSign',[(va+vb)/2-1.3,vt+.08,pa+.05],[(va+vb)/2+1.3,vt+.08,pa+.05],[(va+vb)/2+1.3,vt+.72,pa+.05],[(va+vb)/2-1.3,vt+.72,pa+.05],[0,0,1,0,1,1,0,1]);for(const x of[va,vb])box('steel',x,yo,pa,0,.12,2.7,.3);box('steel',(va+vb)/2,vt-.06,pa,0,vb-va,.12,.3);
  // right of the lobby: the way into the dining hall, a short passage with a few steps between the two floor levels
  const s1=X(243),sn=Math.max(1,Math.round(Math.abs(yo-F)/.165)),sr=(yo-F)/sn,s0=s1-sn*.36,fv=x=>x>=s1?yo:x<=s0?F:yo-sr*Math.min(sn,Math.floor((s1-x)/.36)+1),vc=Math.max(yo,F)+2.9;
  wz_('dWarm',na,x1,vb,Math.min(yo,F)-1,vc);wz_('dWarm',pa-.04,x1,va,Math.min(yo,F)-1,vc);wx_('dWarm',vb,na,pa,yo-1,vc);fl('dWarm',x1,vb,na,pa,vc-.02);fl('dFloor',s1,vb,na,pa+.02,yo);fl('dFloor',x1-.05,s0,na,pa,F);for(let k=0;k<sn;k++){const t=yo-sr*(k+1);box('dStep',s1-(k+.5)*.36,t-.6,(na+pa)/2,0,.37,.601,pa-na-.1)}
  ob(x1,vb+.2,na-.2,na+.05,11,PC);ob(x1,lb+.1,pa-.1,pa+.1,11,PC);ob(vb,vb+.2,na,pa,11,PC);for(let i=0;i<5;i++)box('dLamp',x1+2+i*3.4,vc-.05,(na+pa)/2,0,.9,.03,.24);
  fl('dBrown',lb,xe,pa,pb,PC-.02);wx_('dBrown',lb,pa,pb,yo-1,PC);fl('brick',lb,xe+.5,pa,pb,yo);
  for(const o of[-.9,0,.9])quad('dLamp',[lb+.03,yo+1.1,(pa+pb)/2+o+.28],[lb+.03,yo+1.1,(pa+pb)/2+o-.28],[lb+.03,yo+2.5,(pa+pb)/2+o-.28],[lb+.03,yo+2.5,(pa+pb)/2+o+.28],[0,0,1,0,1,1,0,1]),box('dSign2',lb+.08,yo+1.1,(pa+pb)/2+o,0,.04,1.2,.4);
  {const n=11,w=pb-pa-1.4,r=1.8/n;for(let f=0;f<2;f++)for(let k=0;k<n;k++){const z=f?pb-.7-(k+.5)*w/n:pa+.7+(k+.5)*w/n,x=lb+(f?1:2.4),y=yo+f*1.8+(k+1)*r;box('dStep',x,y-.06,z,0,1.25,.06,w/n+.05);box('dStep',x,y-r-.06,z+(f?1:-1)*w/n/2,0,1.25,r+.05,.05);if(k%2==0)box('dStep',x+.6,y,z,0,.04,.95,.04)}
   box('dStep',lb+1.7,yo+1.74,pb-.4,0,2.7,.06,.75);for(let f=0;f<2;f++)for(const h of[.6,.95]){const x=lb+(f?1.6:3),a=pa+.7,b=pb-.7,y=yo+f*1.8+h,l=f?y+1.8:y,m=f?y:y+1.8;quad('dStep',[x,l,a],[x,m,b],[x,m+.05,b],[x,l+.05,a],[0,0,1,0,1,1,0,1])}ob(lb-.2,lb+3.2,pa,pb,yo-1,PC)}
  // ---- west drive: a fixed window looking down into the hall, no door here
  const eo=Z(1380),ep=Z(1404),xo=X(251),gx=xo-2.6,em=(eo+ep)/2,yA=ground(X(258),em)+.1,EC=yA+3.9,sill=yA+.45;
  for(const z of[eo+.03,ep-.03]){wz_('dWall',z,x1,gx,F-1,EC);z>em?wz_('stuc',z,xo-.02,gx,F-1,EC):wz_('stuc',z,gx,xo-.02,F-1,EC)}fl('dSoffit',x1,gx,eo,ep,EC-.02);fl('stuc',gx,xo-.02,eo,ep,EC-.02);fl('conc' in M?'conc':'stuc',gx,xo-.1,eo,ep,sill-.25);box('stuc',xo-.17,F-4,em,0,.34,sill-F+4.1,ep-eo);box('hedgeM',xo-.95,sill-.3,em,0,.9,.55,ep-eo-.6);
  box('stuc',xo-.2,F-4,(ep+Z(1406.4))/2,0,.4,PC-F+4.05,Z(1406.4)-ep);
  // the same band runs on north as a dark window behind the sill
  {const en=Z(1366),h=ground(X(258),en)+.5;quad('glass2',[gx+.1,F-1,eo],[gx+.1,F-1,en],[gx+.1,EC,en],[gx+.1,EC,eo],[0,0,1,0,1,1,0,1]);box('stuc',xo-.17,F-4,(en+eo)/2,0,.34,h-F+4,eo-en);wz_('stuc',en+.02,gx,xo-.02,F-1,EC);fl('stuc',gx,xo-.02,en,eo,EC-.02);for(let i=0;i<4;i++)box('steel',gx+.14,sill,en+(eo-en)*i/4+.3,0,.09,EC-sill,.07);box('stuc',xo-1.2,F,en+(eo-en)*.45,0,.7,EC-F,.7);ob(gx-.2,xo,en,eo,F-4,EC)}
  box('stuc',gx,F-4,em,0,.3,sill-F+4,ep-eo);box('white',gx+.1,sill,em,0,.44,.06,ep-eo);wx_('dWarm',gx-.17,eo,ep,F,sill);ob(gx-.2,xo,eo,ep,F-4,EC);
  wx_('dGlass',gx,eo,ep,sill,EC);{const k=Math.round((ep-eo)/1.7);for(let i=0;i<=k;i++)box('steel',gx,sill,eo+(ep-eo)*i/k,0,.09,EC-sill,.07);for(const y of[sill,EC-.08])box('steel',gx,y,em,0,.09,.08,ep-eo)}

  decks.push({f:(x,z)=>x>x0&&x<x1&&z>z0&&z<z1?F:x>=x1-.1&&x<gx&&z>eo&&z<ep?F:x>=x1-.1&&x<vb&&z>na&&z<=pa+.05?fv(x):x>lb&&x<xe+.3&&z>pa&&z<pb?yo:null});paved.push([x0-1,z0-1,x1+.4,z1+1],[lb,pa-.6,xe+.6,pb+.6],[x1,eo,xo,ep],[x1,na-.4,xe,pa+.4]);
  // ---- hall
  const cx=X(201),cz=Z(1390),R=8.4,e=.03;
  const tables=[],lamps=[],chairs=[],fixtures=parts();
  // Match the lunch positions in people.js (column, row, horizontal sign, side).
  const lunch=[[0,1,-1,1],[0,1,-1,-1],[4,0,1,1],[4,4,-1,-1],[4,4,1,-1],
    [4,4,-1,1],[1,5,1,1],[5,2,-1,1],[5,2,-1,-1]];
  for(let r=0;r<7;r++)for(let c=0;c<6;c++){
    const x=x0+3+c*3.15,z=z0+12.6+r*3.1;
    if(Math.abs(Math.abs(x-cx)-R-.35)<1.5&&Math.abs(Math.abs(z-cz)-R-.35)<1.2)continue;
    tables.push([x,z]);
    for(const side of [-1,1])for(const sign of [-1,1]){
      const u=x+.42*sign,v=z+.62*side;
      if(lunch.some(([i,j,a,b])=>i===c&&j===r&&a===sign&&b===side)){
        fixtures.append(0xb5cda3,new T.CylinderGeometry(.195,.18,.045,16).translate(u,F+.433,v));
        for(const d of [-1,1])for(const t of [-1,1])
          fixtures.tube(0xa6aaa5,[u+d*.15,F,v+t*.15],[u+d*.11,F+.415,v+t*.11],.014);
      }else chairs.push([u,v,side]);
    }
  }
  for(let x=x0+2;x<x1-1;x+=3.1)
    for(const z of [z0+2,z0+5.5,cz-R-1.6,cz+R+1.7,z1-2])lamps.push([x,z]);
  for(const s of [-1,1])for(let i=-2;i<=2;i++)lamps.push([cx+s*(R+1.65),cz+i*3.12]);
  const wall=canvasTex(512,512,g=>{
    const plaster=g.createLinearGradient(0,0,0,512);
    for(const [v,c] of [[0,'#475362'],[.15,'#9ba7af'],[.46,'#8b97a0'],[.95,'#53616b'],[1,'#32363a']])
      plaster.addColorStop(v,c);
    g.fillStyle=plaster;g.fillRect(0,0,512,512);
    for(let x=0;x<512;x+=128){
      g.fillStyle='#30353a89';g.fillRect(x,0,2,512);
      g.fillStyle='#ffffff40';g.fillRect(x+2,0,1,512);
      for(const y of [36,224,440])for(const u of [14,114]){
        g.fillStyle='#4c504e55';g.beginPath();g.arc(x+u,y,1.55,0,Math.PI*2);g.fill();
      }
    }
    g.fillStyle='#424448';g.fillRect(0,492,512,20);
    g.fillStyle='#dedbce';g.fillRect(0,491,512,2);
  });
  wall.repeat.set(.21,1/(EC-F));wall.offset.y=-F/(EC-F);
  M.dWall=baked(wall);
  const ceilingLights=lamps.slice();
  for(const z of [eo+3,ep-3])for(let i=0;i<4;i++){
    const x=x1+2+i*2.6;
    box('dLamp',x,EC-.05,z,0,.24,.03,.24);
    ceilingLights.push([x,z]);
  }
  M.dOak=parquet(x0,gx,z0,z1,cx,cz,R,tables,ceilingLights);
  const oak=(a,b,c,d)=>{
    const u=x=>(x-x0)/(gx-x0),v=z=>(z1-z)/(z1-z0);
    quad('dOak',[a,F,d],[b,F,d],[b,F,c],[a,F,c],[u(a),v(d),u(b),v(d),u(b),v(c),u(a),v(c)]);
  };
  oak(x0,x1,z0,z1);oak(x1,gx,eo,ep);
  wx_('dWall',x0+.05,z0,z1,F,C);wx_('dWall',x1-.05,z0,eo,F,C);wx_('dWall',x1-.05,ep,na,F,C);wx_('dWall',x1-.05,pa,z1,F,C);wx_('dWall',x1-.05,na,pa,vc,C);wx_('dWall',x1-.05,eo,ep,EC,C);wz_('dWall',z0+.05,x0,x1,F,C);
  // The adjacent west block is enclosed. Recessed dark lights face the tables.
  for(const start of [z0+1.1,z0+10.1]){
    const x=x0+.079;
    wx_('glass2',x,start+4.9,start,F+.32,F+3.57);
    for(let i=0;i<=4;i++)box('dSeat',x+.025,F+.26,start+i*1.225,0,.05,3.37,.072);
    for(const y of [.26,2.37,3.56])box('dSeat',x+.025,F+y,start+2.45,0,.06,.075,4.98);
  }
  // Panel the reveal beside the drive window, leaving the glazing untouched.
  const face=eo+.03;
  box('dSeat',(gx+x1)/2,F,face,0,gx-x1,.18,.045);
  const board=(x1+gx)/2;
  box('dSeat',board,F+.92,face+.035,0,3.25,1.5,.08);
  box('dTray',board,F+.98,face+.08,0,3.13,1.38,.02);
  for(let i=0;i<6;i++){
    const x=board+(i-2.5)*.49,y=F+1.22+(i*7%5)*.07;
    wz_(i%3?'white':'dTop',face+.1,x-.2,x+.2,y,y+.62);
    for(let j=0;j<4;j++){
      const w=.155-j*.011,h=y+.51-j*.097;
      wz_(j?'steel':'dSign2',face+.106,x-w,x+w,h,h+(j?.018:.061));
    }
  }
  // south side: glazing towards the red gabled wooden dining hall
  {const a=x0+2,b=x1-2;wz_('dWall',z1-.06,x0,a,F,C);wz_('dWall',z1-.06,b,x1,F,C);wz_('dWall',z1-.06,a,b,F,F+.5);wz_('dWall',z1-.06,a,b,F+3,C);wz_('stuc',z1,x0-.4,a,11,C);wz_('stuc',z1,b,x1,11,C);wz_('stuc',z1,a,b,11,F+.5);wz_('stuc',z1,a,b,F+3,C);wz_('dGlass',z1-.03,a,b,F+.5,F+3);for(let i=0;i<=8;i++)box('steel',a+(b-a)*i/8,F+.5,z1-.03,0,.07,2.5,.09)}
  fl('brick',X(182),X(226),z1,Z(1442),15.75);decks.push({f:(x,z)=>x>X(182)&&x<X(226)&&z>=z1&&z<Z(1442)?15.75:null});paved.push([X(170),z1,X(232),Z(1442)]);
  ob(x0-.3,x1,z1-.15,z1+.1,11,C);ob(x0-.3,x1,z0-.2,z0+.1,11,C);ob(x0-.3,x0+.1,z0,z1,11,C);ob(x1-.1,x1+.2,z0,eo,11,C);ob(x1-.1,x1+.2,ep,na,11,C);ob(x1-.1,x1+.2,pa,z1,11,C);
  // ceiling with the square opening, four piers and the stretched membrane
  const soffit=canvasTex(512,640,g=>{
    g.fillStyle='#a57239';g.fillRect(0,0,512,640);
    g.scale(512/(gx-x0),640/(z1-z0));g.translate(-x0,-z0);
    for(const [x,z] of ceilingLights){
      const q=g.createRadialGradient(x,z,.09,x,z,1.38);
      q.addColorStop(0,'#fff3c8');q.addColorStop(.28,'#ca9051');q.addColorStop(1,'#a57239');
      g.fillStyle=q;g.fillRect(x-1.38,z-1.38,2.76,2.76);
    }
    g.fillStyle='#64482766';
    for(let x=x0+.45;x<gx;x+=3.1)g.fillRect(x,z0,.028,z1-z0);
  });
  soffit.repeat.set(1/(gx-x0),-1/(z1-z0));soffit.offset.set(-x0/(gx-x0),z1/(z1-z0));
  HALL=M;M.dSoffit=baked(soffit);M.dSoffit.color.setRGB(.86,.93,1.22);
  fl('dSoffit',x0,x1,z0,cz-R,C-e);fl('dSoffit',x0,x1,cz+R,z1,C-e);
  fl('dSoffit',x0,cx-R,cz-R,cz+R,C-e);fl('dSoffit',cx+R,x1,cz-R,cz+R,C-e);
  M.dTimber=baked(canvasTex(32,256,g=>{
    const q=g.createLinearGradient(0,0,0,256);
    for(const [v,c] of [[0,'#6d4a26'],[.14,'#79542c'],[.24,'#a9793f'],[.74,'#ba8954'],[1,'#805832']])
      q.addColorStop(v,c);
    g.fillStyle=q;g.fillRect(0,0,32,256);
  }));
  M.dTimber.map.repeat.y=1/(C+.45-F);M.dTimber.map.offset.y=-F/(C+.45-F);
  // Shade undersides and give the pier returns a different value from their fronts.
  M.dTimber.onBeforeCompile=shader=>{
    shader.vertexShader='varying float timberLight;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ntimberLight = 1. - .23*abs(normal.x) - .56*abs(normal.y);');
    shader.fragmentShader='varying float timberLight;\n'+shader.fragmentShader.replace(
      '#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb *= timberLight;');
  };
  for(const s of [-1,1]){
    box('dTimber',cx,C-.45,cz+s*(R+.35),0,2*R+1.8,.9,.7);
    box('dTimber',cx+s*(R+.35),C-.45,cz,0,.7,.9,2*R);
    wz_('dWall',cz+s*R,cx-R,cx+R,C+.44,C+1.6);
    wx_('dWall',cx+s*R,cz-R,cz+R,C+.44,C+1.6);
    for(const t of [-1,1]){
      const a=cx+s*(R+.35),b=cz+t*(R+.35);
      box('dTimber',a,F,b,0,1,C-F,1);
      box('steel',a,F,b,0,1.025,.14,1.025);
      box('dTimber',a,C-.58,b,0,1.065,.16,1.065);
      for(const side of [-1,1]){
        box('dTimber',a+side*.442,F+.14,b,0,.06,C-F-.72,1.018);
        box('dTimber',a,F+.14,b+side*.442,0,1.018,C-F-.72,.06);
      }
      ob(a-.5,a+.5,b-.5,b+.5);
    }
  }
  // Four ruled patches meeting at the suspension hub. Six subdivisions per gore.
  {
    const n=24,g=new T.BufferGeometry(),p=[],uv=[],ix=[],N=4*n;
    for(let j=0;j<=n;j++){
      const v=j/n,r=(1-v)*R+v*.35;
      for(let i=0;i<=N;i++){
        const k=(i%N)/n,q=k|0,f=(k-q)*2-1;
        const [u,w]=[[f,-1],[1,f],[-f,1],[-1,-f]][q];
        const sag=.065*Math.abs(Math.sin(i/N*Math.PI*16))*Math.sin(v*Math.PI);
        uv.push(i/N,v);
        p.push(cx+u*r,C+1.5+2.46*Math.pow(v,2.1)-sag,cz+w*r);
      }
    }
    for(let j=0;j<n;j++)for(let i=0;i<N;i++){
      const a=j*(N+1)+i,b=a+N+1;
      ix.push(a,b,a+1,a+1,b,b+1);
    }
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(ix);g.computeVertexNormals();scene.add(new T.Mesh(g,M.dTent));
    box('dLamp',cx,C+3.975,cz,0,.72,.045,.72);
    box('dSeat',cx,C+3.68,cz,0,.2,.3,.2);
  }
  // Bezel rings and warm lenses, batched along with the table frames below.
  for(let i=0;i<12;i++){
    const dx=Math.sin(i*Math.PI/6),dz=Math.cos(i*Math.PI/6);
    fixtures.tube(0x454c51,[cx,C+3.72,cz],[cx+dx*.72,C+3.79,cz+dz*.72],.024);
  }
  for(const [x,z] of lamps){
    fixtures.tube(0x554631,[x,C-.067,z],[x,C-.03,z],.115,12);
    // Fan of quads leaves the central lens flush with the lip.
    const rim=i=>[x+.094*Math.sin(i*Math.PI/6),C-.068,z+.094*Math.cos(i*Math.PI/6)];
    for(let i=1;i<=9;i+=2)
      quad('dLamp',rim(0),rim(i),rim(i+1),rim(i+2),[0,0,1,0,1,1,0,1]);
  }
  for(const s of [-1,1]){
    for(const i of [-2,-1,0,1,2]){
      box('dSeat',cx+s*(R+2.25),C-.043,cz+i*3.12,0,.065,.015,1.32);
      for(const axis of [0,1]){
        const x=cx+(axis?s*(R-.22):i*3.5),z=cz+(axis?i*3.5:s*(R-.22));
        fixtures.tube(0x35363a,[x,C+.92,z],[x+(axis?s*.23:0),C+.92,z+(axis?0:s*.23)],.024);
        box('dSeat',x,C+.77,z,0,.15,.22,.15);
        box('dLamp',x,C+.734,z,0,.145,.04,.145);
      }
    }
    for(const h of [.5,1.43]){
      box('steel',cx,C+h,cz+s*(R-.045),0,R*2,.065,.1);
      box('steel',cx+s*(R-.045),C+h,cz,0,.1,.065,R*2);
    }
  }
  // Serving hatch, ribbed toe kick, menu boards and warm shelf lighting.
  {
    const a=x0+2,b=x1-2.4,z=z0+4,m=(a+b)/2,w=b-a;
    box('dSeat',m,F,z,0,w,.14,.6);
    box('stuc',m,F+.14,z,0,w,.81,.7);
    box('steel',m,F+.95,z,0,w+.1,.05,.85);
    box('dSeat',m,F+2.1,z,0,w,C-F-2.14,.41);
    quad('dZig',[a,F+2.1,z+.21],[b,F+2.1,z+.21],[b,C-.05,z+.21],[a,C-.05,z+.21],[0,0,4.5,0,4.5,1,0,1]);
    box('dark',m,F,z0+.6,0,w,1.2,.6);
    for(let i=0;i<=6;i++){
      const x=a+w*i/6;
      box('steel',x,F+.1,z+.35,0,.048,2,.055);
      if(i===6)continue;
      const u=x+w/12;
      box('dLamp',u,F+2.06,z+.115,0,w/6-.15,.04,.065);
      box('dWarm',u,F+1.21,z0+.65,0,w/6-.12,1.13,.08);
      box('dSeat',u,F+1.49,z0+.704,0,1.65,.73,.04);
      for(let j=0;j<4;j++)box(j?'white':'dWarm',u-.1,F+2.04-j*.137,z0+.735,0,1.21-j*.12,.045,.034);
      for(const d of [-.86,-.29,.29,.86]){
        box('dSeat',u+d,F+1,z,0,.53,.046,.36);
        box('steel',u+d,F+1.046,z,0,.5,.033,.34);
      }
    }
    ob(a,b,z-.4,z+.4);
  }
  // A single sign atlas for the four checkout lanes.
  const lanes=canvasTex(512,128,g=>{
    g.textAlign='center';
    for(let i=0;i<4;i++){
      const x=i*128;
      g.fillStyle='#f5f4ec';g.fillRect(x,0,128,128);
      g.fillStyle='#316962';g.fillRect(x+5,5,118,118);
      g.fillStyle='#faf8ee';g.font='bold 68px sans-serif';g.fillText(String(i+1),x+64,73);
      g.font='bold 23px sans-serif';g.fillText('CASHIER',x+64,108);
    }
  });
  M.dLane=st({map:lanes,emissiveMap:lanes,emissive:0xffffff,emissiveIntensity:.3});
  for(let i=0;i<4;i++){
    const x=x0+4.6+i*3.4,z=z0+8.6;
    box('dSeat',x,F,z,0,.64,.1,1.42);
    box('white',x,F+.1,z,0,.7,.82,1.5);
    box('steel',x,F+.92,z,0,.77,.04,1.54);
    box('dSeat',x,F+.96,z,0,.45,.105,.4);
    box('dSeat',x,F+1.06,z,0,.07,.17,.07);
    box('dSeat',x,F+1.19,z,0,.46,.305,.075);
    box('glass2',x,F+1.22,z+.04,0,.406,.24,.01);
    for(let j=0;j<3;j++)box('dLamp',x+.06,F+1.4-j*.057,z+.048,0,.21-j*.042,.018,.01);
    box('dSeat',x+.19,F+.96,z+.51,0,.17,.08,.24);
    box('dSeat',x,F+.22,z+.755,0,.51,.025,.02);
    box('steel',x-.25,F+.96,z-.48,0,.033,1.13,.033);
    box('dSeat',x-.25,F+1.84,z-.48,0,.39,.39,.04);
    const a=x-.436,b=x-.064,h=z-.455,u=i/4,v=u+.25;
    quad('dLane',[a,F+1.85,h],[b,F+1.85,h],[b,F+2.22,h],[a,F+2.22,h],[u,0,v,0,v,1,u,1]);
    ob(x-.4,x+.4,z-.8,z+.8,F-1,F+1.2);
  }

  const sets=furniture(tables.length);
  tables.forEach(([x,z],i)=>{
    sets.setMatrixAt(i,new T.Matrix4().makeTranslation(x,F,z));
    box('dTop',x,F+.697,z,0,1.7,.038,.8);
    ob(x-.85,x+.85,z-.55,z+.55,F-1,F+.9);
    if(((i+1)*7)%5<2)for(const s of [-1,1]){
      const u=x+s*.42;
      box('dTray',u,F+.735,z+s*.2,0,.38,.015,.28);
      const dish=(x,r,h,c)=>{
        fixtures.append(0xe4e1d7,new T.CylinderGeometry(r,r*.62,h,10,1,true).translate(x,F+.75+h/2,z+s*.2));
        fixtures.append(c,new T.CircleGeometry(r,10).rotateX(-Math.PI/2).translate(x,F+.75+h,z+s*.2));
      };
      dish(u-.09,.064,.057,0xf5edda);
      dish(u+.073,.082,.034,0xb97832);
      for(const d of [.103,.119])box('dTop',u,F+.75,z+s*(.2+d),0,.227,.006,.006);
    }
  });
  const seats=furniture(chairs.length,true);
  chairs.forEach(([x,z,side],i)=>{
    seats.setMatrixAt(i,new T.Matrix4().makeRotationY(side<0?Math.PI:0).setPosition(x,F,z));
  });
  scene.add(sets,seats,fixtures.mesh());
}

// Build a single set in local metres. Cylinders are open where they meet the seat or floor.
function parts(){
  const p=[],n=[],rgb=[],ix=[],color=new T.Color();
  function append(c,g){
    const base=p.length/3;
    p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);
    color.setHex(c);
    for(let i=0;i<g.attributes.position.count;i++)rgb.push(color.r,color.g,color.b);
    for(const i of g.index.array)ix.push(base+i);
    g.dispose();
  }
  function tube(c,a,b,r,sides=7){
    const d=new T.Vector3(...b).sub(new T.Vector3(...a));
    const g=new T.CylinderGeometry(r,r,d.length(),sides,1,true);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
    append(c,g.translate(...a.map((v,i)=>(v+b[i])/2)));
  }
  function mesh(count){
    const g=new T.BufferGeometry();
    for(const [key,data] of [['position',p],['normal',n],['color',rgb]])
      g.setAttribute(key,new T.Float32BufferAttribute(data,3));
    g.setIndex(ix);
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.15,side:T.DoubleSide});
    const o=count?new T.InstancedMesh(g,m,count):new T.Mesh(g,m);
    o.receiveShadow=true;
    return o;
  }
  return {append,tube,mesh};
}

function furniture(count,chair=false){
  const {append,tube,mesh}=parts(),steel=0xacaeaa;
  if(!chair){
    append(0x98693f,new T.BoxGeometry(1.694,.017,.795).translate(0,.689,0));
    for(const s of [-1,1]){
      for(const t of [-1,1])tube(steel,[s*.761,0,t*.318],[s*.746,.69,t*.301],.021,10);
      tube(steel,[s*.75,.608,-.312],[s*.75,.608,.312],.018);
      tube(0x707171,[-.75,.66,s*.294],[.75,.66,s*.294],.017);
    }
    return mesh(count);
  }
  for(const d of [-1,1]){
    const u=d*.176;
    tube(steel,[u+d*.021,0,-.201],[u,.433,-.146],.011);
    tube(steel,[u+d*.014,0,.213],[u,.433,.159],.011);
    tube(steel,[u,.424,.159],[u,.791,.219],.011);
    tube(0x696d70,[u,.4,-.15],[u,.4,.166],.012);
  }
  // Rounded seat corners and a bowed, slightly reclined plywood back.
  const seat=new T.BoxGeometry(.43,.035,.404,3,1,3);
  const back=new T.BoxGeometry(.432,.211,.023,4,2,1);
  for(const g of [seat,back]){
    const pos=g.attributes.position;
    for(let i=0;i<pos.count;i++){
      let u=pos.getX(i),v=pos.getY(i),w=pos.getZ(i);
      if(g===seat){
        if(Math.abs(u)>.2&&Math.abs(w)>.19){u*=.921;w*=.921}
        v+=.438+.23*u*u;
      }else{
        if(Math.abs(u)>.2&&v>.1){u*=.93;v-=.014}
        w+=.23+.157*v-.68*u*u;v+=.701+.21*u*u;
      }
      pos.setXYZ(i,u,v,w);
    }
    g.computeVertexNormals();append(g===seat?0x34312e:0x28272a,g);
  }
  return mesh(count);
}

// Project a blurred ceiling onto the lacquer. Three texture lookups, no extra render pass.
function parquet(x0,x1,z0,z1,cx,cz,R,tables,lamps){
  const w=x1-x0,h=z1-z0;
  let seed=915;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function pool(g,x,z,a,b,c){
    g.save();g.translate(x,z);g.scale(a,b);
    const q=g.createRadialGradient(0,0,0,0,0,1);
    q.addColorStop(0,c);q.addColorStop(1,'transparent');
    g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore();
  }
  const map=canvasTex(768,1536,g=>{
    g.scale(.75,.75);
    g.fillStyle='#422618';g.fillRect(0,0,1024,2048);
    for(let y=0;y<2048;y+=6)for(let x=-random()*114;x<1024;x+=114){
      const v=random()*11;
      g.fillStyle='rgb('+(92+v)+','+(51+v*.78)+','+(15+v*.54)+')';
      g.fillRect(x,y,113.8,5.8);
      for(let i=0;i<7;i++){
        g.fillStyle=i%2?'#f5b56620':'#401d1422';
        g.fillRect(x+random()*42,y+random()*5,random()*72,.8);
      }
    }
    g.scale(1024/w,2048/h);g.translate(-x0,-z0);
    for(const [x,z] of tables){
      pool(g,x,z,1.55,1.37,'#140e09bd');
      for(const s of [-1,1])for(const t of [-1,1]){
        pool(g,x+.42*s,z+.62*t,.48,.45,'#120a06a0');
        pool(g,x+.76*s,z+.318*t,.105,.08,'#110900bd');
      }
    }
    for(let i=0;i<4;i++)pool(g,x0+4.6+i*3.4,z0+8.6,.85,1.45,'#150b06bb');
    for(const s of [-1,1])for(const t of [-1,1])pool(g,cx+s*(R+.35),cz+t*(R+.35),1.6,1.6,'#1b1009ee');
  });
  const ceiling=canvasTex(256,512,g=>{
    g.scale(256/w,512/h);g.translate(-x0,-z0);
    g.fillStyle='#452709';g.fillRect(x0,z0,w,h);
    // Broad bounce from the serving hatch beyond the canopy.
    pool(g,x0+w*.36,z0+3,w*.44,6,'#e4ab66bb');
    // Feather the membrane perimeter and bake elongated highlights into the lacquer.
    for(let i=0;i<16;i++){
      const r=R+1.2-i*.15;
      g.fillStyle='#bed9ef15';g.fillRect(cx-r,cz-r,2*r,2*r);
    }
    pool(g,cx,cz,R,R,'#748394cc');
    for(const [x,z] of lamps){
      pool(g,x,z,.68,2.9,'#ffa54888');
      pool(g,x,z,.24,1.8,'#fff5bf');
    }
    for(const s of [-1,1])for(let i=-2;i<=2;i++){
      pool(g,cx+i*3.5,cz+s*(R-.22),.32,2.6,'#fffadf');
      pool(g,cx+s*(R-.22),cz+i*3.5,.32,2.6,'#fffadf');
    }
  });
  ceiling.wrapS=ceiling.wrapT=T.ClampToEdgeWrapping;
  const m=new T.MeshBasicMaterial({map,toneMapped:false});
  m.onBeforeCompile=shader=>{
    shader.uniforms.hallCeiling={value:ceiling};
    shader.uniforms.hallSize={value:new T.Vector2(w,h)};
    shader.vertexShader='varying vec3 hallPosition;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nhallPosition = position;');
    shader.fragmentShader='varying vec3 hallPosition; uniform sampler2D hallCeiling; uniform vec2 hallSize;\n'+
      shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec3 ray = hallPosition - cameraPosition;
        float grazing = 1. - clamp(-normalize(ray).y,0.,1.);
        float fresnel = .055 + .64 * pow(grazing, 3.);
        // Compress the projection at shallow angles to approximate distant wall bounce.
        vec2 travel = vec2(ray.x,-ray.z) / hallSize;
        vec2 uvHall = vMapUv + travel * (4.3 / (max(.1,-ray.y)+.32*length(ray.xz)));
        uvHall += (diffuseColor.r-.12)*vec2(.08,.17);
        vec2 blurHall = travel*.12;
        vec3 sheen = .5*texture2D(hallCeiling,uvHall).rgb
          + .25*texture2D(hallCeiling,uvHall-blurHall).rgb
          + .25*texture2D(hallCeiling,uvHall+blurHall).rgb;
        float visibility = smoothstep(.005,.14,diffuseColor.r);
        diffuseColor.rgb += sheen * vec3(1.,.81,.57) * fresnel * visibility;
      `);
  };
  return m;
}

// The hall is lit by its own lamps; only the membrane follows the sky, and after dark it glows faintly from the lamps below.
let HALL=null;const SKYTINT={noon:[1,1,1],morn:[1.02,.98,.94],eve:[1.08,.80,.64],night:[.30,.25,.19]};
export function hallLight(t){if(!HALL)return;const n=t=='night',e=t=='eve';HALL.dTent.color.setRGB(...(SKYTINT[t]||SKYTINT.noon));HALL.dWall.color.setRGB(...(n?[.80,.72,.62]:e?[1,.92,.84]:[1,1,1]));
  for(const k of['dTop','dSeat']){const m=HALL[k];if(!m)continue;m.emissive.set(0xffe2b8);m.emissiveMap=m.map;m.emissiveIntensity=n?(k=='dTop'?.42:.03):0;m.needsUpdate=true}}
