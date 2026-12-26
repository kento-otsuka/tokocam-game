// The player: one skinned body lofted from anatomical cross-sections, dressed in cloth with folds.
// Bones hang straight down in the bind pose, +z is forward, units are metres, height about 1.73.
import * as T from 'three';
const SH=[.188,1.405],EL=.285,HP=[.088,.93],KN=.445;            // shoulder x,y; upper arm; hip x,y; thigh
const g2=(x,s)=>Math.exp(-x*x/(2*s*s)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const sides=[-1,1],tau=2*Math.PI;
const surface=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86});
const ink=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const colors=new Map();
function rgb(c){
  if(c.isColor)return c;
  if(!colors.has(c))colors.set(c,new T.Color(c));
  return colors.get(c)
}
// Section measurements in mm. Weld the last column to the first by index.
export class Batch {
  p=[]; c=[]; idx=[]; si=[]; sw=[]; uv=[]; morph=[];
  joint=0;
  point(x,y,z,col,b=this.joint,d=b,t=0){
    this.p.push(x*.001,y*.001,z*.001);
    const v=rgb(col);
    this.c.push(v.r,v.g,v.b);
    this.si.push(b,d,0,0);this.sw.push(1-t,t,0,0)
  }
  grid(n,m,fn,loop=false){
    const start=this.p.length/3,w=loop?n:n+1;
    for(let i=0;i<=m;i++)for(let j=0;j<w;j++){
      fn(j/n,i/m,i,j);
      if(i<m&&j<n){
        const a=start+i*w+j,b=start+i*w+(j+1)%w;
        this.idx.push(a,b,a+w,b,b+w,a+w)
      }
    }
  }
  // y, x radius, depth, x centre, z centre, joint, second joint, blend
  rings(col,rows,n=16,edit){
    this.grid(n,rows.length-1,(u,v,i)=>{
      const [y,w,h=w,x=0,z=0,b=this.joint,d=b,t=0]=rows[i],a=u*tau;
      const r=[x+w*Math.sin(a),y,z+h*Math.cos(a),col,b,d,t];
      if(edit)edit(r,a,i,v);
      this.point(...r)
    },true)
  }
  oval(c,x,y,z,w,h,d,n=12,m=7){
    const rows=[];
    for(let i=0;i<=m;i++){
      const a=Math.PI*(i/m-.5);
      rows.push([y+h*Math.sin(a),w*Math.cos(a),d*Math.cos(a),x,z])
    }
    this.rings(c,rows,n)
  }
  path(c,points,r,n=7){
    const p=points.map(q=>new T.Vector3(...q));
    let axis=new T.Vector3(0,0,1);
    for(let i=0;i<p.length;i++){
      const tangent=p[Math.min(i+1,p.length-1)].clone().sub(p[Math.max(i-1,0)]).normalize();
      if(Math.abs(axis.dot(tangent))>.999)axis.set(0,1,0);
      const across=new T.Vector3().crossVectors(axis,tangent).normalize();
      axis.crossVectors(tangent,across);
      const radius=points[i][3]??r;
      for(let j=0;j<n;j++){
        const a=tau*j/n,v=p[i].clone().addScaledVector(across,radius*Math.cos(a)).addScaledVector(axis,radius*Math.sin(a));
        const k=this.p.length/3,l=k-j+(j+1)%n;
        this.point(v.x,v.y,v.z,c);
        if(i)this.idx.push(k-n,l-n,k,l-n,l,k)
      }
    }
  }
  geometry(skin=false){
    const g=new T.BufferGeometry(),attr=(a,n=3)=>new T.Float32BufferAttribute(a,n);
    g.setAttribute('position',attr(this.p));g.setAttribute('color',attr(this.c));
    if(skin){
      g.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.si,4));
      g.setAttribute('skinWeight',attr(this.sw,4))
    }
    if(this.uv.length)g.setAttribute('uv',attr(this.uv,2));
    if(this.morph.length){
      g.morphAttributes.position=this.morph.map(a=>attr(a));
      g.morphTargetsRelative=true
    }
    g.setIndex(this.idx);g.computeVertexNormals();
    if(this.soften){
      const normal=g.attributes.normal,v=new T.Vector3();
      for(let i=0;i<this.soften;i++){
        const x=this.p[3*i]*1000,y=this.p[3*i+1]*1000,z=this.p[3*i+2]*1000;
        if(z<30||y<0||y>130)continue;
        const t=.8*sm(30,65,z)*sm(0,24,y)*sm(130,99,y)*(1-.6*g2(x,9)*g2(y-45,14));
        v.fromBufferAttribute(normal,i).lerp(new T.Vector3(x/73,(y-82)/180,(z+10)/104).normalize(),t).normalize();
        normal.setXYZ(i,v.x,v.y,v.z)
      }
    }
    return g
  }
}
function canvasTex(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
let eyeMap;
function eyes(){
  eyeMap??=canvasTex(512,512,g=>{
    g.fillStyle='#fff9f2';g.fillRect(0,0,512,512);
    function dot(x,y,r,col){
      g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,tau);g.fill()
    }
    dot(256,256,110,'#30202a');
    const iris=g.createLinearGradient(0,162,0,348);
    ['#261c28','#573330','#bb7441','#f3b965'].forEach((c,i)=>iris.addColorStop(i/3,c));
    dot(256,256,98,iris);dot(256,245,59,'#1d1824');
    dot(216,206,24,'white');dot(300,295,11,'#fff6d7')
  });
  return new T.MeshBasicMaterial({map:eyeMap.clone(),vertexColors:true,side:T.DoubleSide})
}

// Horizontal sections through chin, lips, cheeks, temples and crown.
const skull=[[-29,1,1,66],[-25,17,17,54],[-17,31,35,42],[-7,44,55,26],
 [5,54,73,12],[12,59,79,8],[16,61,81,8],[21,64,85,5],[24,66,87,2],[33,71,92,-3],[39,74,95,-5],
 [43,76,97,-6],[48,78,99,-7],[55,80,101,-8],[65,82,102,-10],[75,83,102,-11],
 [85,84,103,-11],[98,85,105,-11],[115,85,105,-12],[135,82,102,-14],
 [155,75,94,-15],[174,63,80,-15],[190,46,58,-15],[202,22,31,-15],[205,1,1,-15]];
export function portrait(b,o,low=false){
  const old=o.kind==='iwa',skin=o.skin,hair=o.hairColor;
  const width=o.width??1,eyeY=o.eyeY??74;
  const tilt=o.eyeTilt??1.4;
  const jaw=o.jaw??1;
  const profile=skull.map(([y,w,d,z])=>[y,w*mix(jaw,1,sm(-10,54,y)),d,z]);
  const blush=rgb('#ef7567'),base=rgb(skin);
  function depth(x,y,w,d,z){
    const u=Math.abs(x)/(w*width);
    return z+d*Math.sqrt(Math.max(0,1-u*u))+
      (12*g2(y-46,6.8)+5*g2(y-59,15))*g2(x,7)+
      2*g2(y-51,20)*g2(Math.abs(x)-39,18)
  }
  function front(x,y){
    let i=1;while(i<profile.length-1&&profile[i][0]<y)i++;
    const a=profile[i-1],c=profile[i],t=(y-a[0])/(c[0]-a[0]);
    return depth(x,y,mix(a[1],c[1],t),mix(a[2],c[2],t),mix(a[3],c[3],t))
  }
  const rows=low?profile.filter((_,i)=>i%2===0):profile;
  b.rings(skin,rows.map(([y,w,d,z])=>[y,w*width,d,0,z]),low?24:56,(p,a,i)=>{
    // Concentrate samples along the bridge.
    const [y,w,d,z]=rows[i],q=a-.38*Math.sin(a),x=w*width*Math.sin(q);
    p[0]=x;p[2]=z+d*Math.cos(q);
    if(Math.cos(q)>0){
      p[2]=depth(x,y,w,d,z);
      p[3]=base.clone().lerp(blush,.32*g2(y-49,11)*g2(Math.abs(x)-49,14)+.1*g2(x,8)*g2(y-45,6))
    }
  });
  // Let cheek lighting roll past the tightly spaced nose sections.
  if(!low)b.soften=rows.length*56;
  for(const s of sides){
    b.oval(skin,s*82*width,59,-5,14,24,13,low?8:12,low?4:7);
    if(!low)b.oval(base.clone().lerp(blush,.35),s*86*width,60,4,8,15,5);
  }
  if(!low){
    // Small warm nostril arcs and a reflected glint on the tip.
    for(const s of sides)b.grid(7,1,(u,v)=>{
      const x=s*(4+6*u),y=40+1.4*Math.sin(Math.PI*u)+(v-.5)*1.6*Math.sin(Math.PI*u);
      b.point(x,y,front(x,y)+.9,base.clone().lerp(rgb('#792e29'),.65))
    });
    b.oval(base.clone().lerp(rgb('#fff5db'),.52),-1,48,front(-1,48),2.7,1.6,.9,8,4)
  }
  hairdo(b,o,low);
  if(o.hat && o.hat!=='straw')hat(b,o.hat,low);
  const eye=new Batch(),lid=new Batch(),brow=new Batch(),mouth=new Batch();
  const dark='#35232a',size=o.eyeSize??1;
  // Store displacements once. Every ink layer follows the same curved skin.
  function mark(batch,x,y,z,c,dy=0,smile=null){
    if(low){b.point(x,y,front(x,y)+z,c);return}
    batch.point(x,y,front(x,y)+z,c);
    (batch.morph[0]??=[]).push(0,dy*.001,(front(x,y+dy)-front(x,y))*.001);
    if(smile!==null)(batch.morph[1]??=[]).push(0,smile*.001,(front(x,y+smile)-front(x,y))*.001)
  }
  for(const s of sides){
    const cx=32*width;
    function line(batch,fn,n=16){
      (low?b:batch).grid(low?8:n,1,(u,v)=>fn(2*u-1,2*v-1))
    }
    const arch=t=>Math.pow(Math.max(0,1-t*t),.72);
    (low?b:eye).grid(low?8:20,low?3:6,(u,v)=>{
      const t=u*2-1,x=s*(cx+18*size*t),a=arch(t),h=eyeY+tilt*t;
      const y=h+size*a*mix(-7.6,11,v);
      const bulge=2.5*a*4*v*(1-v);
      mark(eye,x,y,1.3+bulge,v===1?'#b5a1a2':v>=.8?'#e7d9d6':'#fff9f4',h-3*a-y);
      if(!low)eye.morph[0][eye.morph[0].length-1]-=bulge*.001;
      eye.uv.push(.5+(x-s*(cx-1))/47,.5+(y-eyeY-2)/47)
    });
    if(low){
      const x=s*(cx-1),z=front(x,eyeY)+4;
      b.oval(dark,x,eyeY+1,z,8.8,9.9,3,8,4);
      b.oval('#fffafa',x-2,eyeY+4,z+3,2,2,1,5,3)
    }
    line(lid,(t,v)=>{
      const a=arch(t),h=eyeY+tilt*t;
      mark(lid,s*(cx+18*size*t),h+11*size*a+v*(1.1+.9*a+.6*t),2.2,dark,-(11*size+3)*a)
    });
    line(brow,(t,v)=>{
      const y=eyeY+23+4*(1-t*t)-1.3*t+v*((2.3-1.3*t)*Math.sqrt(1-t*t))*(old?1.3:o.browWeight??1);
      mark(brow,s*(cx+21*t),y,1.8,hair,4+8*t)
    });
    if(!low){
      line(lid,(t,v)=>{
        const u=(t+1)/2;
        mark(lid,s*(cx+18*size-2+7*u),eyeY+tilt+.6+4*u+v*2*(1-u),2.4,dark,-2*(1-u))
      },4);
      const warm=base.clone().lerp(rgb('#944537'),.43);
      if(old)line(brow,(t,v)=>{
        const x=28+6*t;
        mark(brow,s*x,23-11*t+v*.75*(1-t*t),1.6,base.clone().lerp(warm,.65))
      },10);
      if(old)for(let j=0;j<2;j++)line(brow,(t,v)=>{
        mark(brow,s*(51+8*t),eyeY-10-4*j+3*t+v*.65*(1-t*t),1.4,warm)
      },8);
      if(o.glasses){
        const rim='#59463b',r=26;
        b.path(rim,Array.from({length:41},(_,i)=>{
          const a=i*tau/40,x=cx+r*Math.cos(a);
          return [s*x,eyeY+r*Math.sin(a),101-.39*(x-cx)]
        }),1.4,6);
        b.path(rim,[[s*58,eyeY+3,91],[s*78,eyeY+4,81],[s*91,78,2],[s*88,64,-20]],1.55);
      }
    }
  }
  if(o.glasses)b.path('#59463b',[[-8,78,110],[0,81,111],[8,78,110]],1.4);
  (low?b:mouth).grid(low?10:24,low?2:5,(u,v)=>{
    const t=2*u-1,a=Math.sqrt(1-t*t),x=t*(o.mouthWidth??18);
    mark(mouth,x,16+2*t*t+(v-.5)*3.5*a+v*v*1.3*g2(Math.abs(t)-.28,.16),1.7,v<.21?'#bb5e57':v>.75?'#873936':'#602e35',
      (v-.68)*14*a,7*t*t-1)
  });
  return {eye,lid,brow,mouth}
}

function hairdo(b,o,low){
  const bob=o.hair==='bob',long=o.hair==='long',crop=o.hair==='crop',pony=o.hair==='pony';
  const hair=rgb(o.hairColor),shine=hair.clone().lerp(rgb('#efbc96'),.14);
  const count=low?14:24,step=tau/count,wide=(o.width??1)*(crop?92:99);
  const part=pony?-.19:bob?.29:-.36,crown=crop?214:222;
  function hairline(a){
    const side=sm(.73,1.47,Math.abs(a));
    const brow=crop?149+4*Math.sin(5*a):pony?155-16*Math.abs(a):bob?126:140;
    return mix(brow,long?-146:bob?-22:crop?48+10*Math.sin(a*3)**2:37+8*Math.sin(a*9),side)
  }
  function strand(a,y,depth,ridge){
    const h=Math.max(0,(y-104)/(crown-104)),r=Math.sqrt(Math.max(0,1-h*h));
    const tuck=sm(96,0,y)*(bob||long?.035:crop?.095:.14);
    const nape=sm(100,25,y)*sm(1.3,2.1,Math.abs(a))*(long||bob?0:crop?.16:.21);
    const f=r*(depth-tuck-nape);
    const x=wide*f*Math.sin(a)+part*44*(1-r);
    const z=-12+(crop?114:123)*f*Math.cos(a)-6*sm(80,0,y);
    b.point(x,y,z,ridge)
  }
  // Continuous roots under the locks. The cropped temples fade into skin.
  b.grid(low?28:56,low?9:16,(u,v)=>{
    const a=(u-.5)*tau,y=mix(hairline(a),crown,v);
    const fade=crop?sm(1,1.6,Math.abs(a))*sm(137,48,y):0;
    strand(a,y,(crop?.989:.96)-.045*fade,hair.clone().lerp(rgb(o.skin),.56*fade))
  },true);
  for(let k=0;k<count;k++){
    const centre=(k-count/2)*step,front=sm(1.55,.74,Math.abs(centre));
    const dir=centre<part?-1:1,variation=Math.sin(k*13.74);
    const tip=crop?hairline(centre)+mix(58,12,front)+9*variation:
      hairline(centre)-mix(20,pony?24:bob?18:28,front)-variation*11;
    b.grid(low?4:7,low?9:16,(u,v)=>{
      const t=1-v,l=u*2-1,edge=l*l;
      const bend=front*(pony?dir*.19:bob?-.09:-.22);
      const y=mix(crown,tip,1-Math.cos(t*Math.PI/2));
      // Fan out from the part, then turn individual tips back over neighbours.
      const sweep=crop?.16:dir*(pony?.46:.26)+variation*.13;
      const a=centre+step*l*.86*(1-t**(crop?5:3.6))+
        front*sweep*(t-.64)+(.075+variation*.072)*Math.sin(t*4)+variation*.11*t**6+bend*t**7;
      const band=g2(y-147-7*Math.sin(a*4)-4*l,10);
      const c=hair.clone().multiplyScalar(1.2-.46*edge+.17*variation)
        .lerp(shine,band*(1-.75*edge)*(crop?.33:.75+.23*variation));
      const depth=crop?1.026-.059*t**5:1.04-.091*t**7;
      strand(a,y,depth-.053*edge*(1-t**6)+.022*variation,c)
    })
  }
  // Fine flyaways across the forehead and tapered temple pieces in front of ears.
  if(!crop)for(const s of sides){
    const fine=o.hat==='straw';
    for(let j=0;j<(low?1:3);j++){
      const end=(pony?-28:bob?-39:fine?29:23)+[0,24,10][j]+s*6;
      b.grid(4,low?6:12,(u,v)=>{
        const l=u*2-1,t=1-v,w=l*(1-t**3);
        b.point(s*(70+17*Math.sin(2.32*t)+4*j+(fine?2:5)*w-6*t**5),
          mix(end,150,v),53-17*j+(fine?7:14)*w+10*Math.sin(t*5+j)-4*l*l*v,
          hair.clone().multiplyScalar(1.24-.53*l*l))
      })
    }
    if(!low)for(let j=0;j<2;j++)b.grid(4,10,(u,v)=>{
      const t=1-v,l=2*u-1,a=part+s*(.14+j*.23+t*(pony?.73:.42)+.09*Math.sin(5*t))+.058*l*(1-t*t);
      strand(a,mix(184,(pony?110:bob?98:95)+j*11+s*5,t),1.06-.019*l*l*v-.11*t**4,hair.clone().multiplyScalar(1.25-.44*l*l))
    })
  }
  if(pony){
    b.oval('#663632',0,37,-123,33,20,27);
    for(let j=-2;j<=2;j++){
      b.rings(hair,[[-212+9*j,1,2,148+j*14,-126],[-175,13,15,141+j*17,-143],
        [-96,18,23,112+j*17,-153],[-41,19,25,80+j*16,-144],[21,13,18,29+j*10,-132],[38,10,12,j*9,-124]],low?6:10,
        (p,a,i)=>{p[3]=hair.clone().lerp(shine,i===2?.28:0).multiplyScalar(1+.28*Math.sin(a))})
    }
  }
}

let weave,netting;
function strawHat(faded){
  if(!weave){
    const map=canvasTex(128,128,g=>{
      g.fillStyle='#fffaef';g.fillRect(0,0,128,128);
      for(let y=0;y<16;y++)for(let x=-1;x<8;x++){
        const u=x*16+(y%2)*8;
        g.fillStyle='#c9b48e';g.fillRect(u,y*8,16,1);
        g.fillStyle='#dec699';g.fillRect(u,y*8,2,6);
        g.fillStyle='#fffefa';g.fillRect(u+3,y*8+2,11,2)
      }
    });
    weave=new T.MeshStandardMaterial({map,side:T.DoubleSide,vertexColors:true,roughness:.92})
  }
  const b=new Batch(),straw=faded?'#e6bf84':'#f6d693';
  // Duplicate the angular seam so the braid wraps without a stretched column.
  const rows=[[1,1,231],[79,93,226],[96,112,216],[108,126,191],[111,133,174],
    [112,134,172,'#ab2633'],[113,135,150,'#ab2633'],[114,136,148],
    [162,180,143],[212,229,138],[215,232,135,'#c69759'],[212,229,132],[162,180,137],[106,128,141]];
  b.grid(64,rows.length-1,(u,v,i)=>{
    const [w,d,y,c]=rows[i],a=tau*u,f=sm(114,210,w);
    b.point(w*Math.sin(a),y+f*(8*Math.sin(3*a+.4)+6*Math.cos(a)),d*Math.cos(a)-10*(1-f),c??straw);
    b.uv.push(17*u,[0,2,2.6,3.3,3.8,4,4.7,4.8,6.1,7.5,7.6,7.7,9.1,10.4][i])
  });
  const m=new T.Mesh(b.geometry(),weave);m.castShadow=true;return m
}
function hat(b,type,low=false){
  const bucket=type==='bucket',cloth=bucket?'#8caa87':'#29344a',n=low?20:48;
  b.rings(cloth,[[139,105,126,0,-10],[150,111,133,0,-10],[191,108,126,0,-10],
    [216,96,112,0,-10],[226,79,93,0,-10],[231,1,1,0,-10]],n);
  b.rings(bucket?'#738e72':'#192031',[[148,113,135,0,-10],[161,112,134,0,-10]],n);
  if(bucket){
    b.rings(cloth,[[128,150,167],[125,153,170],[122,150,167],[146,106,128,0,-10]],n,(p,a,i)=>{
      if(i<3)p[1]+=5*Math.cos(2*a);
      if(i===1)p[3]='#799576'
    });
  }else b.grid(24,3,(u,v)=>{
    const a=(u-.5)*2.9;
    b.point(108*Math.sin(a),148-19*v*Math.cos(a),-9+(129+53*v)*Math.cos(a),'#182133')
  })
}

// Each leg opens into half of the seat. The inside seam closes at the centre.
export function trouserSeat(p,a,s,t,w,d){
  const q=Math.sin(a)*s;
  // Round the outer seat gradually into the thigh above the inseam.
  t=q>0?t*t:Math.min(1,t*1.15);
  p[0]=mix(p[0],s*(w*Math.max(0,q)-1.5),t);
  p[2]=mix(p[2],d*Math.cos(a)*(q<0?1+.3*q:1),t)
}
function wardrobe(b,o,forearms){
  const {top,bottom,bag,skin,build:w}=o;
  const track=top==='track',open=track||top==='open'||top==='jacket',driver=top==='uniform',
    rolled=top==='work',hold=bag==='held',wide=bottom==='wide',short=bottom==='shorts';
  const shirt=o.topColor,pants=o.bottomColor,white='#fff9ea',navy='#233049';
  const fold=(p,a,i)=>{
    const f=1+.023*Math.sin(7*a+i*.74)+.016*Math.cos(11*a-i*.6);
    p[2]*=f;p[1]+=2*Math.sin(a*4+i)
  };
  const slim=w<1,span=track?230:driver?206:218*w;
  const shade=rgb(skin).clone().multiplyScalar(.64);
  b.rings(skin,[[1415,58,55],[1470,43,46],[1496,41,45],[1511,41,45],[1556,49,52]],24,
    (p,a,i)=>{if(i>=2)p[3]=baseNeck(i,a)});
  function baseNeck(i,a){
    return rgb(skin).clone().lerp(shade,(i===2?.42:1)*(.6+.4*Math.cos(a)))
  }
  const torso=[[908,164,119],[900,174,126],[905,176,128],[944,174,126],[997,159,116],
    [1080,slim?144:152,106],[1160,slim?149:156,110],[1270,165,120],[1350,164,114],
    [1394,(span-43)/w,94],[1424,(span-60)/w,74],[1441,(span-100)/w,64],[1468,53,52]];
  // Split the inset at identical boundary positions. No triangle spans two fabrics.
  const edges=[[],[]];
  function panel(inset){
    b.grid(inset?10:56,torso.length-1,(u,v,i)=>{
      const [y,r,d]=torso[i],limit=open?Math.asin(Math.min(.62,(y<1080?53:y>1420?31:44)/r)):0;
      const a=inset?mix(-limit,limit,u):mix(limit,tau-limit,u);
      const x=r*mix(w,slim?.95:1,sm(1350,1050,y))*Math.sin(a),wave=(.026*Math.sin(7*a+v*4)+.02*Math.cos(11*a-v*3))*sm(1420,940,y);
      const p=[x*(1+wave),y,d*Math.cos(a)*(1+wave)];
      if(open&&!inset&&y<1468&&(u===0||u===1))edges[u===0?1:0].push(p);
      b.point(...p,inset?white:shirt,0,x<0?2:4,.38*sm(112,187,Math.abs(x))*sm(1280,1400,y))
    })
  }
  panel(false);
  if(open)panel(true);
  b.rings(rolled?'#899eb6':shirt,[[1451,88,68],[1469,59,56],[1484,49,50]],24);
  for(const s of sides){
    const arm=s<0?2:4,hip=s<0?6:8,x=s*(span-33);
    if(open){
      b.path(track?'#84182b':shirt,edges[s<0?0:1],track?4:3);
      if(track)b.path('#d5bbaa',edges[s<0?0:1].map(([x,y,z])=>[x,y,z+4]),1.25,5);
    }
    if(rolled||driver&&s===1){
      // Curve the patch pocket around the chest.
      const seam=rgb(shirt).clone().multiplyScalar(.76);
      b.grid(8,6,(u,v,i)=>{
        const x=42+78*u,y=1213+90*v-11*(1-v)*(1-Math.abs(2*u-1));
        const z=(116+4*Math.sin(v*2.5))*Math.sqrt(1-(x/166)**2)+3;
        b.point(s*x*w,y,z,i===5?seam:shirt)
      });
      b.oval('#e7dcc7',s*81*w,1291,109,4,4,3,8,4)
    }
    // Turned collar points.
    b.grid(4,3,(u,v)=>{
      b.point(s*mix(48,14+66*u,v),mix(1397,1468-13*u,v),mix(92,57-9*u,v)+3*Math.sin(u*Math.PI),shirt)
    });
    b.joint=arm;
    const cuff=x+s*9;
    const sleeve=[[1207,51,61,cuff],[1212,54,64,cuff],[1220,53,63,cuff],
      [1300,49,62,x+s*4],[1360,48,62,x],[1394,45,56,x-s*2],
      [1415,38,46,x-s*6],[1426,24,32,x-s*24],[1434,5,10,x-s*49]];
    if(track||hold)sleeve.unshift([869,32,35,x,0,arm+1],[897,36,39,x,0,arm+1],
      [908,44,46,x,0,arm+1],[1036,47,51,cuff,0,arm+1],[1100,45,49,cuff,0,arm,arm+1,.8],
      [1133,50,55,cuff,0,arm,arm+1,.35],[1157,49,54,cuff]);
    const start=b.p.length;
    function cloth(from,to,n,color){
      b.grid(n,sleeve.length-1,(u,v,i)=>{
        const [y,r,d,c,,bone=arm,next=bone,t=0]=sleeve[i],a=mix(from,to,u);
        const outside=s*Math.sin(a),cap=sm(1370,1415,y);
        b.point(c+r*Math.sin(a),y-cap*(outside*r*.34+11*Math.cos(a)**2),
          d*Math.cos(a),color,bone,cap?0:next,cap?cap*(.64-.34*outside):t)
      })
    }
    const seam=s*Math.PI/2;
    if(track){
      cloth(seam-.27,seam+.27,3,white);
      cloth(seam+.27,seam+tau-.27,19,shirt)
    }else cloth(0,tau,20,shirt);
    if(!track&&!hold)b.rings(shirt,[[1207,51,61,cuff],[1213,34,40,cuff]],20);
    if(rolled)b.rings('#95a8bf',[[1206,54,64,cuff],[1212,57,67,cuff],[1243,56,66,cuff],[1249,50,61,cuff]],20);
    if(!track&&!hold)b.rings(skin,[[842,23,26,x,0,arm+1],[901,26,29,x+s*3,0,arm+1],
      [1032,37,40,cuff,0,arm+1],[1082,36,40,cuff,0,arm,arm+1,.92],
      [1118,33,36,cuff,0,arm,arm+1,.53],[1156,36,41,cuff,0,arm,arm+1,.05],[1252,41,44,cuff]]);
    b.joint=arm+1;
    const hand=driver?white:skin,grip=hold||(o.net&&s>0),hx=grip&&s>0&&o.net?187:x;
    if(hold){
      // Shape the knuckles around the strap in the posed frame, then take
      // those vertices back to bind space so the hand follows the wrist.
      const start=b.p.length;
      b.rings(hand,[[1270,18,24,139*s,85],[1291,25,32,135*s,108],
        [1318,24,26,138*s,128],[1345,21,22,136*s,128],[1357,13,14,133*s,124]]);
      for(let j=0;j<4;j++){
        const y=1301+15*j;
        b.path(hand,[[s*149,y,132,10],[s*128,y+4,145,10],[s*104,y+3,137,9],
          [s*96,y-2,120,8],[s*102,y-6,108,5]],9)
      }
      b.path(hand,[[147*s,1327,117,14],[141*s,1357,104,12],[121*s,1364,107,10],[110*s,1355,117,5]],10);
      const inverse=forearms[s<0?0:1].matrixWorld.clone().invert();
      for(let k=start;k<b.p.length;k+=3){
        const p=new T.Vector3().fromArray(b.p,k).applyMatrix4(inverse);
        p.x+=s*SH[0];p.y+=SH[1]-EL;p.toArray(b.p,k)
      }
    }else{
      b.rings(hand,[[775,9,23,hx,6],[786,17,35,hx,5],[812,22,38,hx,4],[846,24,29,hx],[878,25,28,hx]]);
      for(let j=0;j<4;j++){
        const z=29-16*j,y=721+[9,0,7,20][j];
        b.path(hand,[[hx,800,z,9],[hx+s*2,775,z,8.4],[hx-s*8,grip?760:y+25,z-3,8],
          [hx-s*(grip?30:18+j*2),grip?772:y+6,z-7,7],[hx-s*(grip?33:22+j*2),grip?779:y,z-8,2]],8)
      }
      b.path(hand,[[hx-s*9,834,14,14],[hx-s*21,815,27,13],[hx-s*27,790,30,10],[hx-s*26,781,23,3]],9);
    }
    if(driver)b.rings(white,[[844,27,31,hx],[883,31,34,hx]]);
    // Sculpt the elbow behind the wrist without moving any pivots or the net.
    if(!hold)for(let k=start;k<b.p.length;k+=3){
      const y=b.p[k+1]*1000;
      const reach=track?13:driver?21:slim?13:6;
      b.p[k]+=s*.001*reach*sm(1290,1010,y)*(grip?sm(820,1000,y):1);
      b.p[k+2]+=-.028*g2(y-1120,106)+(grip?0:.039*sm(1100,780,y))
    }
    b.joint=hip;
    const l=s*88,r=wide?84:62,y=bottom==='ankle'?151:97;
    const leg=[[461,r,r+7,l,0,hip,hip+1,.85],[485,r+2,r+10,l,0,hip,hip+1,.5],
      [530,r+4,r+11,l],[637,wide?86:74,88,l],[782,85,102,l],[852,82,97,l,0,hip,0,.15],[881,80,103,l,0,hip,0,.38],[928,77,102,l,0,hip,0,.65]];
    if(!short)leg.unshift([y,r-3,r,l,0,hip+1],[y+6,r,r+5,l,0,hip+1],[y+35,r+2,r+7,l,0,hip+1],
      [239,r-3,r+5,l,0,hip+1],[355,r+2,r+10,l,0,hip+1],[423,r-2,r+6,l,0,hip+1]);
    b.rings(pants,leg,20,(p,a,i)=>{
      fold(p,a,i);
      trouserSeat(p,a,s,sm(743,868,p[1]),wide?155:159,105)
    });
    b.joint=hip+1;
    if(short||y>100)b.rings(skin,[[66,32,39,l],[212,35,42,l],[342,51,58,l],[433,43,52,l],[484,48,55,l,0,hip+1,hip,.5],[556,55,61,l,0,hip]]);
    if(short)b.rings(pants,[[461,r,r+7,l,0,hip,hip+1,.85],[466,42,46,l,0,hip,hip+1,.8]],20);
    if(short)b.rings(white,[[65,36,41,l],[181,39,45,l]]);
    b.joint=s<0?10:11;
    b.rings(driver?'#282731':white,[[0,0,0,l,48],[0,46,117,l,48],[1,48,119,l,48],[5,53,127,l,48],[24,54,128,l,48],[29,51,124,l,48]],20);
    b.rings(driver?'#201e24':track?'#e8e8df':'#394351',[[23,53,126,l,48],[46,52,120,l,44],[62,48,97,l,25],[94,43,64,l,-5],[109,39,52,l,-8]],20);
    if(!driver)for(let j=0;j<3;j++)b.path(track?'#c63741':white,[[l-24,86-j*9,60+j*18],[l,90-j*9,64+j*18],[l+24,86-j*9,60+j*18]],3);
    b.joint=0;
  }
  if(driver)b.rings(navy,[[1155,1,5,0,114],[1187,26,7,0,116],[1270,21,7,0,124],[1350,15,7,0,118],[1414,11,7,0,88],[1439,22,11,0,76],[1458,16,9,0,64]]);
  else if(!open)for(const [y,z] of [[1372,106],[1270,122],[1164,112],[1055,110],[965,124]])b.oval('#ded7c6',0,y,z,5,5,3,8,4);
  if(bag==='pack'||hold){
    const c=hold?'#414359':'#284236';
    b.rings(c,[[933,62,45,0,-173],[951,141,94,0,-179],[1044,153,105,0,-184],[1299,142,98,0,-173],[1386,117,83,0,-157],[1408,34,29,0,-149]],24);
    b.rings(c,[[973,65,26,0,-268],[995,119,55,0,-267],[1148,116,53,0,-267],[1171,86,37,0,-262]]);
    b.path('#b7ae83',[[-95,1134,-303],[-56,1137,-319],[0,1138,-324],[56,1137,-319],[95,1134,-303]],3);
    for(const s of sides)b.path(c,[[s*99,1338,-137],[s*103,1452,-58],[s*110,1454,43],[s*116,1381,82],[s*117,1230,96],[s*125,1098,72],[s*143,1020,-133]],19,10)
  }
  if(bag==='recorder'){
    const c='#744731';
    b.path(c,[[-123,936,117],[-67,1096,101],[28,1281,128],[85,1391,90],[106,1436,51],[103,1451,-28],[64,1360,-115],[-25,1230,-136],[-107,1080,-110],[-166,975,-82],[-172,935,65]],10);
    b.rings(c,[[779,55,20,-121,121],[791,91,40,-121,121],[921,92,42,-121,121],[946,72,34,-121,121]]);
    b.path('#cd9563',[[-207,901,137],[-174,897,157],[-121,887,165],[-68,897,157],[-35,901,137]],2);
    b.oval('#cea463',-121,883,163,11,11,4)
  }
  if(o.backHat){
    for(const s of sides)b.path('#976038',[[0,1354,117],[s*34,1396,97],[s*68,1449,58],[s*81,1461,-46],[s*88,1310,-211]],4)
  }
}
export function person(opt={}){
  const root=new T.Group,bones=[],bone=(p,x,y,z)=>{const b=new T.Bone;b.position.set(x,y,z);p?.add(b);bones.push(b);return b};
  const body=bone(null,0,0,0),head=bone(body,0,1.52,.004);                                                     // 0 1
  const la0=bone(body,-SH[0],SH[1],0),la1=bone(la0,0,-EL,0),ra0=bone(body,SH[0],SH[1],0),ra1=bone(ra0,0,-EL,0); // 2 3 4 5
  const ll0=bone(body,-HP[0],HP[1],0),ll1=bone(ll0,0,-KN,0),rl0=bone(body,HP[0],HP[1],0),rl1=bone(rl0,0,-KN,0); // 6 7 8 9
  const lf=bone(ll1,0,-.405,0),rf=bone(rl1,0,-.405,0);                                                          // 10 11
  root.add(body);root.updateMatrixWorld(true);const skel=new T.Skeleton(bones);

  const o={kind:'player',skin:'#f2bc97',hair:'sweep',hairColor:'#36272a',hat:'straw',top:'shirt',topColor:'#fffaf0',bottom:'straight',bottomColor:'#9e905f',bag:'pack',net:true,height:1.73,build:1,...opt};
  if(o.bag==='held')for(const [s,a,f] of [[-1,la0,la1],[1,ra0,ra1]]){
    a.rotation.x=.38;f.rotation.set(-2.63,0,-s*.24)
  }
  root.updateMatrixWorld(true);
  const clothes=new Batch();wardrobe(clothes,o,[la1,ra1]);
  const mesh=new T.SkinnedMesh(clothes.geometry(true),surface);
  mesh.bind(skel,new T.Matrix4());mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;root.add(mesh);
  const cranium=new Batch(),parts=portrait(cranium,o);
  function attach(batch,mat){
    const m=new T.Mesh(batch.geometry(),mat);m.scale.setScalar(o.headScale??1);head.add(m);return m
  }
  const h=attach(cranium,surface);h.castShadow=true;
  const gaze=eyes(),eye=attach(parts.eye,gaze),lid=attach(parts.lid,ink),
    brow=attach(parts.brow,ink),mouth=attach(parts.mouth,ink);
  if(o.hat==='straw')head.add(strawHat(false));
  if(o.backHat){
    const m=strawHat(true);
    m.rotation.x=-Math.PI/2;m.position.set(0,1.17,-.067);body.add(m)
  }
  const clamp=T.MathUtils.clamp;
  const face={set({blink,mouth:open,smile,brow:lift,look}={}){
    if(blink!=null)eye.morphTargetInfluences[0]=lid.morphTargetInfluences[0]=clamp(blink,0,1);
    if(open!=null)mouth.morphTargetInfluences[0]=clamp(open,0,1);
    if(smile!=null)mouth.morphTargetInfluences[1]=clamp(smile,-1,1);
    if(lift!=null)brow.morphTargetInfluences[0]=clamp(lift,-1,1);
    if(look)gaze.map.offset.set(-.115*clamp(look[0],-1,1),-.078*clamp(look[1],-1,1))
  }};
  face.set(o.expression);
  root.scale.setScalar(o.height/1.73);
  let bag=null,seed=34;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const std=(color,roughness,extra)=>new T.MeshStandardMaterial({color,roughness,...extra});
  const net=new T.Group;net.position.set(-.012,-.300,.004);ra1.add(net);const add=(geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;net.add(o);return o};
  if(o.net){const bamboo=canvasTex(64,512,(g,w,h)=>{g.fillStyle=o.backHat?'#87603e':'#c2a366';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){g.fillStyle=`rgba(${rnd()<.5?'90,60,20':'240,220,160'},.14)`;g.fillRect(rnd()*w,0,1+rnd()*2,h)}for(let k=0;k<4;k++){g.fillStyle='rgba(70,45,15,.6)';g.fillRect(0,40+k*128,w,5)}});
  add(new T.CylinderGeometry(.0085,.0115,1.42,12),new T.MeshStandardMaterial({map:bamboo,roughness:.55}),0,.44,0);add(new T.CylinderGeometry(.0135,.0135,.05,12),std(0xb9bcbc,.3,{metalness:.8}),0,1.15,0);add(new T.TorusGeometry(.17,.0045,8,48),std(0xcfd2d2,.28,{metalness:.8}),0,1.34,0);
  const nt=netting??=canvasTex(64,64,g=>{g.clearRect(0,0,64,64);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(0,0,64,64);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=3;for(let i=0;i<=64;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i,64);g.moveTo(0,i);g.lineTo(64,i);g.stroke()}});nt.repeat.set(22,12);
  const bp=[];for(let k=0;k<=14;k++){const t=k/14;bp.push(new T.Vector2(.169*Math.pow(1-t**2.4,.55)+.001,-t*.44))}const bg=new T.LatheGeometry(bp,40),BP=bg.attributes.position;for(let k=0;k<BP.count;k++){const t=-BP.getY(k)/.44,a=Math.atan2(BP.getZ(k),BP.getX(k)),f=1+.06*t*Math.sin(a*5+t*6);BP.setXYZ(k,BP.getX(k)*f,BP.getY(k),BP.getZ(k)*f+.0)}// sags under its own weight
  bg.rotateX(Math.PI/2);{const Q=bg.attributes.position;for(let k=0;k<Q.count;k++){const d=Math.max(0,-Q.getZ(k));Q.setY(k,Q.getY(k)-d*d*1.1)}}bg.computeVertexNormals();
  bag=add(bg,new T.MeshStandardMaterial({map:nt,color:0xf2f5ef,transparent:true,side:T.DoubleSide,roughness:1,depthWrite:false}),0,1.34,0);bag.castShadow=false;
  }return{face,kind:o.kind,g:root,body,head,la:[la0,la1],ra:[ra0,ra1],ll:[ll0,ll1],rl:[rl0,rl1],lf,rf,net,bag}}
