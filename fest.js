import * as T from 'three';
import {canvasTex,GLOW} from './world.js';

export const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide});
export const bulb=new T.MeshStandardMaterial({vertexColors:true,emissive:0xffad52,emissiveIntensity:.25,side:T.DoubleSide});
GLOW.push([bulb,.25,2.2]);

const V=T.Vector3, tau=2*Math.PI,{sin,cos}=Math, sides=[-1,1];
const ink=0x272337, milk=0xfff2d4, red=0xce3047, gold=0xffbf41, orange=0xf67525,
  green=0x186358, wood=0xa66540, pine=0xe4b477, steel=0xb5bdc7, plum=0x51345e;
const palette=[red,0x2889aa,0xe57192,orange,plum,green,gold,0x436177];
const css=c=>'#'+new T.Color(c).getHexString();
const unitBox=new T.BoxGeometry(), axis=new V(0,1,0);

// Accumulate transformed triangles directly. No geometry groups or material arrays.
class Parts {
  p=[]; n=[]; c=[];
  add(c,g,x=0,y=0,z=0){
    const {position:p,normal:n}=g.attributes,col=new T.Color(c);
    for(let j=0;j<(g.index?.count??p.count);j++){
      const i=g.index?g.index.getX(j):j;
      this.p.push(x+p.getX(i),y+p.getY(i),z+p.getZ(i));
      this.n.push(n.getX(i),n.getY(i),n.getZ(i));
      this.c.push(col.r,col.g,col.b);
    }
  }
  box(c,x,y,z,w,h,d,rz=0,rx=0,ry=0){
    this.add(c,unitBox.clone().scale(w,h,d).rotateX(rx).rotateY(ry).rotateZ(rz),x,y,z);
  }
  // Chamfered case with a rolled lip along the front edge.
  case(c,x,y,z,w,h,d,r){
    const u=w/2,v=h/2;
    const profile=[[-u+r,-v],[u-r,-v],[u,-v+r],[u,v-r],[u-r,v],[-u+r,v],[-u,v-r],[-u,-v+r]];
    const ring=(depth,b)=>profile.map(([a,t])=>[x+a*(1-b/u),y+t*(1-b/v),z+depth]);
    const back=ring(-d/2,0),rim=ring(d/2-r*.5,0),front=ring(d/2,r*.5);
    for(let j=0;j<8;j++){
      const k=(j+1)%8;
      this.quad(c,back[j],back[k],rim[k],rim[j]);
      this.quad(c,rim[j],rim[k],front[k],front[j]);
      this.tri(c,front[j],front[k],[x,y,z+d/2]);
      this.tri(c,back[k],back[j],[x,y,z-d/2]);
    }
  }
  oval(c,x,y,z,w,h=w,d=w,n=8,m=4){
    this.add(c,new T.SphereGeometry(1,n,m).scale(w,h,d),x,y,z);
  }
  rod(c,a,b,r,s=r,n=6,open=false){
    const v=new V(...b).sub(new V(...a)),mid=new V(...a).addScaledVector(v,.5);
    this.add(c,new T.CylinderGeometry(s,r,v.length(),n,1,open)
      .applyQuaternion(new T.Quaternion().setFromUnitVectors(axis,v.normalize())),...mid);
  }
  pole(c,x,y,z,r,h,s=r,n=10){this.rod(c,[x,y,z],[x,y+h,z],r,s,n)}
  line(c,pts,r,n=5){
    for(let j=1;j<pts.length;j++)this.rod(c,pts[j-1],pts[j],r,r,n,true);
  }
  tri(c,a,b,d){
    const v=new V(...b).sub(new V(...a)).cross(new V(...d).sub(new V(...a))).normalize();
    const col=new T.Color(c);
    for(const p of [a,b,d]){this.p.push(...p);this.n.push(...v);this.c.push(...col)}
  }
  quad(c,a,b,d,e){this.tri(c,a,b,d);this.tri(c,a,d,e)}
  finish(group=new T.Group(),mat=paint){
    if(this.p.length){
      const g=new T.BufferGeometry();
      for(const [key,data] of [['position',this.p],['normal',this.n],['color',this.c]])
        g.setAttribute(key,new T.Float32BufferAttribute(data,3));
      const mesh=new T.Mesh(g,mat);
      mesh.castShadow=mesh.receiveShadow=mat===paint;
      group.add(mesh);
    }
    return group;
  }
}

function lettering(g,text,x,y,w,h,c,angle=0){
  g.save();g.translate(x,y);g.rotate(angle);
  g.font='900 100px "Zen Kaku Gothic New","Hiragino Sans","Noto Sans CJK JP",sans-serif';
  g.textAlign='center';g.textBaseline='middle';
  const lines=String(text??'').split('\n');
  let width=100,height=112;
  for(const s of lines){
    const m=g.measureText(s);
    width=Math.max(width,m.width,2*Math.abs(m.actualBoundingBoxLeft??0),2*Math.abs(m.actualBoundingBoxRight??0));
    height=Math.max(height,2*Math.abs(m.actualBoundingBoxAscent??0),2*Math.abs(m.actualBoundingBoxDescent??0));
  }
  const pitch=height+9,sx=w/(width+17),sy=h/(pitch*lines.length);
  g.scale(Math.min(sx,sy*1.35),Math.min(sy,sx*2.4));
  g.lineJoin='round';g.lineWidth=3;g.strokeStyle=g.fillStyle=css(c);
  lines.forEach((s,i)=>{
    const yy=pitch*(i-(lines.length-1)/2);
    g.strokeText(s,0,yy);g.fillText(s,0,yy);
  });
  g.restore();
}
function panel(group,x,y,z,w,h,draw,sag=0){
  const W=w>1.5?1024:256,H=Math.round(W*h/w);
  const map=canvasTex(W,H,g=>draw(g,W,H));
  const geo=new T.PlaneGeometry(w,h,sag?32:1,1),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
    const u=2*p.getX(i)/w;
    p.setY(i,p.getY(i)-sag*(1-u*u));p.setZ(i,.18*sag*sin(18*u));
  }
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.86}));
  mesh.castShadow=w>1;mesh.position.set(x,y,z);group.add(mesh);return mesh;
}
function banner(group,x,y,z,w,h,text,c,sag=.03){
  return panel(group,x,y,z,w,h,(g,W,H)=>{
    g.fillStyle=css(milk);g.fillRect(0,0,W,H);
    g.strokeStyle=css(c);g.lineWidth=H*.055;g.strokeRect(.035*H,.035*H,W-.07*H,H*.93);
    lettering(g,text,W/2,H*.49,W*.92,H*.89,ink);
  },sag);
}
// The menu and hanging card share the goods lettering and one draw.
function menuCopy(sign,x,y,z,w,h){
  const geo=sign.geometry,p=geo.attributes.position;
  const width=p.getX(1)-p.getX(0),height=p.getY(0)-p.getY(2);
  for(const key of ['position','normal','uv']){
    const a=geo.attributes[key];
    geo.setAttribute(key,new T.Float32BufferAttribute([...a.array,...a.array],a.itemSize));
  }
  for(let i=0;i<4;i++)geo.attributes.position.setXYZ(i+4,
    x-sign.position.x+p.getX(i)*w/width,y-sign.position.y+p.getY(i)*h/height,z-sign.position.z);
  const idx=[...geo.index.array];
  geo.setIndex([...idx,...idx.map(k=>k+4)]);
}
function cloth(p,c,w,y,z,h){
  const pt=(j,t)=>[w*(j/48-.5),y-t*(h-.012*cos(j*1.1)),z+t*(.018+.015*sin(j*1.9))];
  for(let j=0;j<48;j++){
    for(const [a,b,col] of [[0,.88,c],[.88,.93,milk],[.93,1,c]])
      p.quad(col,pt(j,b),pt(j+1,b),pt(j+1,a),pt(j,a));
  }
}
function table(p,w,y,z,c){
  p.box(c,0,y-.025,z,w,.05,.66);
  for(const s of sides)for(const t of sides)
    p.box(steel,s*(w/2-.1),(y-.05)/2,z+t*.26,.045,y-.05,.045);
  cloth(p,c,w,y,z+.331,y-.13);
}

export function stall(i,{name,goods,color=palette[i]}){
  const g=new T.Group(),p=new Parts(),l=new Parts();
  for(const s of sides){
    p.box(wood,s*1.15,2.336,1.046,.048,.074,.106);
    p.rod(steel,[s*1.5,2.32,-1],[s*1.5,2.32,1],.03);
    for(const t of sides){
      p.pole(steel,s*1.5,0,t,.032,2.33);
      p.rod(steel,[s*1.5,2.32,t],[s*1.5,2.93,0],.03);
      p.rod(steel,[s*1.5,1.93,t],[s*1.12,2.32,t],.018);
    }
    p.rod(steel,[-1.5,2.32,s],[1.5,2.32,s],.032);
    for(let j=0;j<16;j++){
      const c=j%2?milk:color;
      const roof=(u,t)=>[-1.6+.2*(j+u),3-.68*t-.052*sin(Math.PI*t)-.012*sin(Math.PI*u),(s===1?1.085:-1.1)*t];
      const hem=u=>[roof(u,1)[0],2.2-.068*sin(Math.PI*u),(s===1?1.085:-1.1)];
      for(let k=0;k<4;k++){
        const a=k/4,b=a+.25;
        p.quad(c,roof(a,1),roof(b,1),hem(b),hem(a));
        for(let r=0;r<3;r++)p.quad(c,roof(a,r/3),roof(b,r/3),roof(b,(r+1)/3),roof(a,(r+1)/3));
      }
    }
    const x=s*1.355;
    p.pole(ink,x,1.56,.91,.009,.87);
    l.oval(red,x,1.79,.91,.134,.22,.134,14,10);
    for(const t of sides)p.pole(ink,x,1.765+t*.2,.91,.08,.05);
    for(let j=-3;j<=3;j++)p.pole(wood,x,1.79+j*.045,.91,.136*Math.sqrt(1-(j*.045/.22)**2),.006,.136*Math.sqrt(1-(j*.045/.22)**2),14);
  }
  banner(g,0,2.32,1.094,2.39,.48,name,color,.024);
  for(const x of [.943,1.199])p.pole(ink,x,1.82,.965,.006,.611);
  const card=banner(g,1.071,1.62,.965,.336,.54,goods,red,0);
  table(p,2.8,.8,.67,color);
  for(const s of sides){
    const x=s*1.09;
    for(let j=0;j<3;j++)p.box(pine,x,.055+j*.115,-.65,.66,.11,.53);
    for(const t of sides)p.box(wood,x+t*.28,.17,-.37,.06,.34,.045);
  }
  p.case(0x3683af,0,.21,-.66,.82,.42,.56,.054);
  p.case(milk,0,.45,-.66,.86,.08,.6,.026);
  p.box(steel,0,.38,-.36,.22,.1,.045);
  p.box(pine,-1.12,1.045,.86,.42,.49,.05);
  menuCopy(card,-1.12,1.045,.886,.38,.45);
  merchandise(p,i);
  return l.finish(p.finish(g),bulb);
}
function merchandise(p,i){
  const bottle=(x,z,c)=>{
    p.pole(c,x,.8,z,.059,.226);
    p.pole(c,x,1.026,z,.059,.046,.028);
    p.pole(c,x,1.072,z,.028,.09);
    p.pole(milk,x,1.162,z,.033,.035);
    p.pole(milk,x,.87,z,.06,.082,.06,8);
  };
  if(i===0||i===3){
    p.box(ink,.12,.867,.66,1.84,.134,.58);
    for(const s of sides)p.box(steel,.12,.947,.66+s*.28,1.84,.04,.02);
    if(!i){
      p.oval(wood,.1,.957,.65,.63,.11,.22,14,6);
      for(let j=0;j<19;j++){
        const x=(j-9)*.061+.1;
        p.line(j%3?gold:pine,Array.from({length:13},(_,k)=>[x+.04*sin(k*2+j),.944+.121*sin(k*Math.PI/12)*cos(x-.1),.9-.04*k]),.012,4);
      }
      for(const s of sides){
        const x=.1+s*.75;
        p.box(steel,x,.958,.75,.19,.016,.22,0,.16);
        p.rod(wood,[x,.977,.65],[x,1.24,.46],.026);
        p.line(0xffedd7,Array.from({length:9},(_,k)=>[.1+s*.23+.045*sin(k),1.04+k*.037,.66]),.009);
      }
    }else{
      for(let j=0;j<20;j++)p.rod(steel,[-.72+j*.088,.95,.38],[-.72+j*.088,.95,.94],.009);
      for(let j=0;j<9;j++){
        const x=-.65+j*.19;
        p.rod(steel,[x,.949,.38],[x,.949,.94],.009);
        p.rod(pine,[x,1,.49],[x,1,1.07],.01);
        if(j%3===0){
          for(let k=0;k<10;k++)p.rod(k%3?gold:0xffd953,[x,1.02,.47+k*.042],[x,1.02,.512+k*.042],.069,.07,9);
        }else{
          p.oval(0xcb4828,x,1.001,.67,.052,.059,.215,10,6);
          for(let k=0;k<4;k++)p.box(wood,x,1.054-.005*Math.abs(1.5-k),.58+k*.06,.055,.012,.013,0,0,.45);
        }
      }
    }
  }else if(i===1){
    p.pole(0x69cace,-.39,.8,.65,.29,.08);
    for(const s of sides)p.pole(red,-.39+s*.22,.86,.65,.028,.52);
    p.pole(steel,-.39,1.16,.65,.2,.05);
    p.pole(0xc2efff,-.39,1.21,.65,.148,.16);
    p.pole(red,-.39,1.37,.65,.25,.085,.2);
    p.pole(steel,-.39,1.45,.65,.022,.11);
    p.rod(ink,[-.39,1.55,.65],[-.1,1.55,.65],.018);
    p.pole(red,-.1,1.54,.65,.026,.1);
    for(let j=0;j<4;j++){
      const x=.15+j*.205;
      bottle(x,.52,palette[j]);
      p.pole(milk,x,.8,.85,.054,.13,.085);
      p.oval(palette[j],x,.933,.85,.083,.079,.083);
    }
    p.pole(milk,-.39,.88,.65,.069,.12,.108);
    p.oval(milk,-.39,1,.65,.11,.094,.11);
  }else if(i===2||i===4){
    for(const s of sides)p.pole(wood,s*.79,.8,.48,.025,.98);
    for(let j=0;j<2;j++){
      const y=1.04+j*.48;
      p.box(pine,0,y+.185,.5,1.66,.048,.06);
      for(let k=0;k<5;k++){
        const x=(k-2)*.342,c=palette[(5*j+k)%8];
        p.pole(gold,x,y+.1,.58,.012,.1);
        p.box(gold,x,y+.19,.555,.023,.02,.124);
        if(i===2){
          p.oval(new T.Color(c).lerp(new T.Color(milk),.49),x,y,.64,.148,.192,.119,10,6);
          p.pole(c,x,y-.24,.64,.085,.09,.026);
          p.box(c,x,y-.163,.64,.11,.02,.142);
          p.box(milk,x,y-.03,.754,.093,.056,.017,0,0,.04);
          p.oval(milk,x-.065,y+.055,.736,.018,.056,.018);
        }else{
          p.oval(k%2?red:milk,x,y,.62,.138,.17,.069,10,6);
          for(const s of sides){
            p.pole(c,x+s*.093,y+.085,.618,.056,.115,.002,5);
            p.box(ink,x+s*.059,y+.024,.684,.071,.025,.012,s*.33);
            p.box(orange,x+s*.076,y-.04,.673,.045,.016,.018,s*.21);
          }
          p.oval(ink,x,y-.053,.684,.023,.012,.012,6,3);
        }
      }
    }
  }else if(i===5){
    for(let j=0;j<3;j++)for(let k=0;k<=j+2;k++)bottle((k-1-j*.5)*.293,.86-j*.22,palette[k+j]);
    for(let j=0;j<5;j++)p.add(palette[j],new T.TorusGeometry(.145,.015,5,14).rotateX(Math.PI/2),1,.813+j*.028,.71);
  }else if(i===6){
    for(let j=0;j<3;j++){
      const x=-.51+j*.55;
      p.pole(wood,x,.8,.63,.203,.12);
      p.pole([gold,0xe88869,0xbbd663][j],x,.92,.63,.195,.39,.212,16);
      p.pole(0xd2f0ef,x,1.31,.63,.212,.075,.175,16);
      p.pole(steel,x,1.385,.63,.19,.04);
      p.pole(wood,x,1.425,.63,.036,.041,.05);
      p.pole(0xcfe8dd,x,1.06,.63,.205,.012,.205,18);
      p.rod(steel,[x,.99,.799],[x,.99,.944],.024);
      p.pole(ink,x,.957,.94,.023,.094);
      for(const s of sides){
        const a=x+s*.077,b=1.16+s*.057;
        p.rod(milk,[a,b,.807],[a,b,.832],.076);
        p.rod(gold,[a,b,.832],[a,b,.837],.062,.062,10);
      }
      p.box(milk,x-.14,1.14,.783,.013,.214,.024);
    }
  }else{
    for(let j=0;j<3;j++){
      const x=-.63+j*.46;
      p.box(wood,x,1.127,.54,.449,.654,.074);
      p.box(milk,x,1.127,.54+.035,.406,.607,.012);
      p.oval(j===1?green:ink,x,1.074,.597,.09,.145,.035);
      p.oval(ink,x,1.227,.596,.065,.063,.032);
      for(const s of sides){
        for(let k=-1;k<=1;k++)p.line(ink,[[x,1.1,.591],[x+s*.128,1.1+k*.098,.591],[x+s*.161,1.07+k*.13,.591]],.008);
        p.line(wood,[[x,1.25,.6],[x+s*.061,1.33,.6],[x+s*.025,1.36,.6]],.014);
      }
    }
    p.pole(wood,.64,.8,.54,.094,.04);
    p.pole(pine,.64,.8,.54,.018,.48);
    p.add(red,new T.TorusGeometry(.23,.014,6,24),.64,1.51,.54);
    for(let j=1;j<5;j++){
      const t=j/5;
      p.add(steel,new T.TorusGeometry(.23*(1-t),.003,4,16),.64+.01*t,1.51-.27*t,.54-.43*t);
    }
    for(let k=0;k<16;k++)p.line(steel,[[.64+.23*cos(k*tau/16),1.51+.23*sin(k*tau/16),.54],[.65,1.24,.11]],.004);
  }
}

function lights(p,l,a,b,n){
  const at=t=>a.clone().lerp(b,t).add(new V(0,-.92*t*(1-t),0));
  for(let j=0;j<n;j++){
    const v=at(j/n);
    p.line(ink,[v,at((j+1)/n)],.009);
    p.pole(ink,v.x,v.y-.045,v.z,.022,.05);
    l.oval(milk,v.x,v.y-.079,v.z,.052,.059,.052,8,5);
  }
}
export function bunting(a,b,{n=12,night=true}={}){
  const p=new Parts(),l=night?new Parts():p;
  if(n<1||a.equals(b))return new T.Group();
  // Trade bulb facets for flag count on long spans.
  n=Math.min(88,Math.floor(n));
  const distance=a.distanceTo(b),sag=Math.min(.5,distance*.06);
  const pt=t=>a.clone().lerp(b,t).add(new V(0,-sag*4*t*(1-t),0));
  const half=Math.min(.105,distance/n*.34),r=Math.min(.043,half*.42);
  const [slices,rows]=n<=34?[6,4]:n<=52?[5,3]:[4,2];
  for(let j=0;j<n;j++){
    const u=pt(j/n),v=pt((j+1)/n),m=u.clone().lerp(v,.5);
    if(n===1){
      m.copy(pt(.5));p.line(ink,[u,m,v],.008,4);
    }else p.line(ink,[u,v],.008,4);
    const across=v.clone().sub(u).normalize().multiplyScalar(half);
    const tip=m.clone().add(new V(.012,-Math.min(.28,half*3),.024));
    p.tri([red,milk,green,orange][j%4],m.clone().sub(across),m.clone().add(across),tip);
    if(j<n-1)l.oval(gold,v.x,v.y-r*.86,v.z,r,r*1.14,r,slices,rows);
  }
  const g=p.finish();
  return night?l.finish(g,bulb):g;
}

export function stage({title}){
  const p=new Parts(),l=new Parts(),d=new Parts(),g=new T.Group();
  p.box(wood,0,.339,0,7,.678,4.4);
  cloth(p,red,7,.7,2.2,.68);
  for(let j=0;j<22;j++)p.box(j%2?pine:0xd3a26f,0,.689,-2.1+j*.2,7,.022,.198);
  for(const s of sides){
    for(let j=0;j<4;j++)p.box(wood,s*(3.65+j*.3),.07*(4-j),0,.3,.14*(4-j),1.36);
    const x=s*3.21;
    for(const t of sides){
      p.pole(steel,x+t*.133,.7,-1.7,.036,3.5);
      p.rod(steel,[x,3.13+t*.36,-1.7],[s*3.05,3.13+t*.36,-1.49],.021);
      p.rod(steel,[-3.34,4.03+t*.13,-1.7],[3.34,4.03+t*.13,-1.7],.036);
    }
    for(let j=0;j<12;j++)p.rod(steel,[x+.133*(-1)**j,.7+j*.28,-1.7],[x-.133*(-1)**j,.98+j*.28,-1.7],.02);
    p.case(ink,s*2.86,1.33,1.45,.79,1.26,.68,.05);
    for(const t of sides)for(const u of sides)
      p.case(steel,s*2.86+t*.346,1.33+u*.573,1.787,.078,.079,.033,.015);
    for(const [y,r] of [[1.1,.32],[1.68,.167]]){
      p.rod(steel,[s*2.86,y,1.78],[s*2.86,y,1.81],r,r,24);
      p.rod(0x393847,[s*2.86,y,1.81],[s*2.86,y,1.87],r*.93,r*.64,24);
      p.oval(ink,s*2.86,y,1.87,r*.37,r*.37,.06,14,6);
    }
    p.rod(ink,[x,3.88,-1.7],[x,3.88,-1.29],.019);
    lights(p,l,new V(x,3.88,-1.29),new V(0,3.88,-1.29),13);
    for(const z of [.19,.85]){
      p.rod(wood,[-1+s*.55,.78,z],[-1-s*.47,1.5,z],.056);
      p.rod(pine,[-1+s*.36,1.36,z],[-1+s*.47,1.5,z],.064);
    }
    p.box(wood,-1+s*.55,.77,.52,.24,.14,1.2);
    d.rod(pine,[0,0,s*.34],[0,0,s*.46],.575,.54,32);
    d.rod(milk,[0,0,s*.46],[0,0,s*.475],.5,.5,32);
    for(let j=0;j<28;j++)d.oval(ink,.518*sin(j*tau/28),.518*cos(j*tau/28),s*.46,.016,.016,.016,6,3);
  }
  for(let j=0;j<24;j++)p.rod(steel,[-3.3+j*.275,4.03+.13*(-1)**j,-1.7],[-3.025+j*.275,4.03-.13*(-1)**j,-1.7],.016);
  for(let j=-4;j<=4;j++){
    const x=j*.71;
    p.rod(ink,[x,3.95,-1.71],[x,3.8,-1.33],.125,.164);
    l.rod(gold,[x,3.8,-1.33],[x,3.793,-1.31],.144,.144,12);
  }
  p.rod(steel,[0,3.9,-1.7],[0,3.88,-1.29],.024);
  banner(g,0,3.13,-1.49,6.16,.85,title,red,.085);
  p.pole(ink,.89,.7,1.38,.19,.049);
  p.pole(steel,.89,.74,1.38,.019,1.47);
  p.rod(ink,[.89,2.17,1.49],[.89,2.28,1.24],.034);
  p.oval(steel,.89,2.28,1.24,.061);
  // Rope tensioners and iron rings following the barrel.
  for(let j=0;j<24;j++){
    const a=j*tau/24,b=a+tau/48;
    d.line(wood,[[.577*sin(a),.577*cos(a),-.35],[.618*sin(b),.618*cos(b),0],[.577*sin(a),.577*cos(a),.35]],.012);
  }
  for(const s of sides)d.add(ink,new T.TorusGeometry(.572,.016,6,36),0,0,s*.355);
  for(const s of sides)d.rod(0x9d3622,[0,0,0],[0,0,s*.35],.614,.57,32);
  g.userData.drum=d.finish();g.userData.drum.position.set(-1,1.84,.52);g.add(g.userData.drum);
  return l.finish(p.finish(g),bulb);
}
export function gate({title}){
  const p=new Parts(),g=new T.Group();
  for(const s of sides){
    p.box(green,s*3,1.96,0,.6,3.92,.28);
    p.box(wood,s*3,.08,0,.6,.16,1.24);
    for(const t of sides)p.rod(pine,[s*3,.15,t*.57],[s*3,1.25,0],.054);
    for(let j=0;j<8;j++)p.box(j%2?orange:red,s*3,.42+j*.378,.15,.51,.34,.036,s*.038*sin(j));
  }
  p.case(red,0,3.47,0,6.65,.94,.36,.04);
  for(let j=0;j<24;j++){
    const x=-3.36+j*.28;
    p.tri(j%2?gold:orange,[x,3.92,.174],[x+.28,3.92,.174],[x+.126,3.98+.02*cos(j),.17]);
  }
  banner(g,0,3.47,.181,5.26,.817,title,gold,0);
  for(const s of sides)for(let j=0;j<6;j++){
    const x=s*(3+.05*sin(3*j+1)),y=3.66-j*.51;
    p.rod(wood,[x,y,.128],[x,y,.272],.041);
    for(let k=0;k<8;k++){
      const a=k*tau/8;
      p.oval([milk,0xff92a4,gold][j%3],x+.137*sin(a),y+.137*cos(a),.225,.101,.1,.065,7,3);
    }
    p.oval(orange,x,y,.275,.104,.1,.071);
  }
  return p.finish(g);
}

// Wrap a cut paper pattern around a ribbed, slightly flattened fruit.
// Leave a window in the regular grid and triangulate around its cut lines.
function squash(p,l,i,r,y,z){
  const N=p===l?30:50,edge=N/10;
  function skin(u,v){
    const a=tau*u/N,t=v*Math.PI/12;
    const radius=r*(.954+.046*cos(10*a))*cos(t);
    return [radius*sin(a),y+.84*r*sin(t),z+radius*cos(a)];
  }
  const peel=new T.BufferGeometry(),verts=[],idx=[];
  for(let v=-6;v<=6;v++)for(let u=-N/2;u<=N/2;u++){
    const j=verts.length/3;
    verts.push(...skin(u,v));
    if(v===6||u===N/2||(u>=-edge&&u<edge&&v>=-3&&v<3))continue;
    if(v>-6)idx.push(j,j+1,j+N+1);
    if(v<5)idx.push(j+1,j+N+2,j+N+1);
  }
  peel.setAttribute('position',new T.Float32BufferAttribute(verts,3));peel.setIndex(idx);
  peel.computeVertexNormals();
  p.add(orange,peel);
  const pattern=[],holes=[];
  for(const s of sides){
    for(let k=-edge;k<edge;k++)pattern.push(new T.Vector2(-s*k,s*3));
    for(let k=-3;k<3;k++)pattern.push(new T.Vector2(-s*edge,-s*k));
    const tilt=.28*(i%3-1);
    const eye=[[.14,.72+tilt],[.84,.67-tilt],[.58,2.03]];
    if(i%2)eye.splice(2,0,[.77,1.85],[.33,2.04]);
    holes.push(eye.map(([x,h])=>new T.Vector2(x*s*edge,h)));
  }
  const mouth=[];
  for(let j=-4;j<=4;j++){
    const h=-1.35+.053*j*j;
    mouth.push(new T.Vector2(j*.216*edge,h+(j%2?.25:.61)));
  }
  for(let j=4;j>=-4;j--){
    const h=-1.35+.053*j*j;
    mouth.push(new T.Vector2(j*.216*edge,h-(j%2?.81:.42)));
  }
  holes.push(mouth);
  const points=[pattern,...holes].flat().map(q=>skin(q.x,q.y));
  for(const tri of T.ShapeUtils.triangulateShape(pattern,holes))
    p.tri(orange,...tri.map(k=>points[k]));
  for(const hole of holes){
    const rim=hole.map(q=>skin(q.x,q.y));
    const inner=rim.map(([x,h,d])=>[x,h,d-.056*r]);
    rim.forEach((a,k)=>{
      const j=(k+1)%rim.length;
      p.quad(0x823617,a,rim[j],inner[j],inner[k]);
    });
    const plane=inner.map(([x,h])=>new T.Vector2(x,h));
    for(const tri of T.ShapeUtils.triangulateShape(plane,[]))
      l.tri(gold,...tri.map(k=>inner[k]));
  }
  p.rod(green,[0,y+.78*r,z],[.13*r,y+1.09*r,z],r*.16,r*.1);
}
export function pumpkin(i=0){
  const p=new Parts(),l=new Parts(),r=.225+.009*(i%5-2);
  squash(p,l,i,r,r*.84,0);return l.finish(p.finish(),bulb);
}

function doodle(g,i,x,y,r,c){
  g.save();g.translate(x,y);g.scale(r,r);
  g.strokeStyle=css(c);g.fillStyle=css(c);g.lineWidth=.076;g.lineCap=g.lineJoin='round';
  const path=(...a)=>{g.beginPath();for(let k=0;k<a.length;k+=2)g.lineTo(a[k],a[k+1]);g.stroke()};
  const circle=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,tau);g.stroke()};
  switch(i){
    case 0:
      circle(0,.2,.56);path(0,.76,0,-.78,-.22,-.95);path(0,-.78,.2,-.95);
      for(const s of sides)for(let j=-1;j<2;j++)path(.51*s,.2+j*.24,.8*s,.2+j*.42);
      break;
    case 1:g.strokeRect(-.92,-.56,1.84,1);for(let j=0;j<3;j++)g.fillRect(-.8+j*.57,-.4,.43,.38);
      circle(-.57,.58,.16);circle(.57,.58,.16);break;
    case 2:path(-.86,.76,-.86,.34,-.42,.34,-.42,-.09,.04,-.09,.04,-.51,.49,-.51,.49,-.84,.92,-.84);break;
    case 3:circle(0,0,.87);path(-.86,0,.86,0);path(0,-.86,0,.86);
      for(const s of sides)path(s*.54,-.65,s*.32,0,s*.54,.65);break;
    case 4:path(-.89,.51,-.18,-.76,.14,-.76,.89,.51,.79,.71,-.78,.71,-.89,.51);g.fillRect(-.29,.01,.58,.72);break;
    case 5:g.beginPath();g.moveTo(-.61,.49);g.bezierCurveTo(-1.14,.38,-.9,-.44,-.51,-.3);g.bezierCurveTo(-.41,-.96,.35,-.91,.41,-.3);g.bezierCurveTo(1,-.57,1.18,.47,.61,.49);g.closePath();g.stroke();break;
    case 6:g.beginPath();g.arc(0,0,.85,-1.29,1.29,true);g.bezierCurveTo(-.62,.4,-.62,-.42,.24,-.82);g.stroke();circle(.54,-.25,.115);break;
    case 7:path(-.84,-.24,-.32,-.24,.59,-.73,.59,.61,-.32,.19,-.84,.19,-.84,-.24);path(-.54,.19,-.32,.79,-.04,.79,-.22,.24);path(.81,-.17,1,-.29);path(.81,.12,1,.18);
  }
  g.restore();
}
const paper=[0xffedd0,0xc6ebf5,0xffcfd8,0xffdc85,0xded4ff,0xcbefce,0x293251,0xff986b];
// Each club uses its own stencil, paper stock and arrangement of type.
function stencil(g,i,a){
  g.save();
  g.fillStyle=g.strokeStyle=css(a);
  g.lineWidth=.018;
  if(i===0){
    for(let j=0;j<12;j++)g.fillRect(.018,j*.089,.965,.012);
    g.fillRect(.078,0,.009,1);
  }else if(i===1){
    g.translate(.22,.16);
    for(let j=0;j<19;j++){
      g.rotate(tau/19);g.beginPath();g.moveTo(0,0);g.lineTo(1.4,0);g.lineTo(1.4,.18);g.fill();
    }
  }else if(i===2){
    for(let j=0;j<10;j++)for(let k=0;k<10;k++){
      g.beginPath();g.arc(.034+j*.105,.04+k*.105,.029,0,tau);g.fill();
    }
    for(let k=0;k<5;k++)g.fillRect(.07+k*.088,.815-k*.05,.093,.049);
  }else if(i===3){
    for(let j=0;j<12;j++)for(let k=0;k<12;k++)if((j+k)%2)g.fillRect(j/12,k/12,1/12,1/12);
  }else if(i===4){
    g.translate(.25,.5);
    for(let k=1;k<11;k++){
      g.beginPath();g.arc(0,0,k*.088,0,tau);g.stroke();
    }
  }else if(i===5){
    for(let j=0;j<7;j++){
      g.beginPath();g.moveTo(0,.09+j*.148);
      for(let k=0;k<5;k++)g.arc(.1+.2*k,.09+j*.148,.1,Math.PI,tau);
      g.stroke();
    }
  }else if(i===6){
    for(let j=1;j<58;j++){
      const x=(j*.618)%1,y=(j*.437)%1,r=.01+.018*cos(j)**2;
      g.fillRect(x-r,y,r*2,.005);g.fillRect(x,y-r,.005,r*2);
    }
  }else{
    g.translate(.5,.5);g.rotate(-.42);
    for(let j=-7;j<8;j++)g.fillRect(-.8,j*.103,1.6,j%3?.017:.071);
  }
  g.restore();
}
function poster(g,W,H,i,name,copy,small,board){
  i%=8;
  const c=i===6?milk:ink,bg=paper[i],a=palette[i];
  g.fillStyle=css(bg);g.fillRect(0,0,W,H);
  g.save();g.scale(W,H);stencil(g,i,a);g.restore();
  const [ny,cy,dx,dy,angle]=[
    [.235,.51,.5,.723,-.063],[.465,.757,.22,.153,.105],[.44,.134,.76,.73,-.144],[.682,.373,.5,.143,.037],
    [.246,.755,.225,.504,.113],[.443,.732,.78,.14,-.086],[.67,.356,.22,.135,-.075],[.236,.526,.79,.735,.075]
  ][i];
  function strip(t,y,h,b,f,rot){
    g.save();g.translate(W/2,H*y);g.rotate(rot);
    g.fillStyle=css(b);
    g.fillRect(-W*.52,-h*H*.5,W*1.04,h*H);
    // Broken paint along the two edges of a broad brush stroke.
    for(let j=0;j<62;j++){
      const x=(j/62-.5)*W;
      g.fillRect(x,H*h*(.48+.046*sin(j*4)),W*.042,H*.008);
      g.fillRect(x,-H*h*(.5+.034*cos(j*5)),W*.032,H*.008);
    }
    lettering(g,t,0,0,W*.876,h*H*.91,f);g.restore();
  }
  const band=board ? .303 : .267;
  strip(name,ny,band,c,bg,angle);
  if(board){
    g.fillStyle=css(c);
    for(let j=0;j<8;j++){
      const x=.1+.113*j,y=ny+band*.48+angle*(x-.5);
      const end=y+.029+.054*Math.abs(sin(j*4));
      g.fillRect(x*W,y*H,.008*W,(end-y)*H);
      g.beginPath();g.arc((x+.004)*W,end*H,.006*W,0,tau);g.fill();
    }
  }
  strip(copy,cy,.155,bg,c,-angle*.35);
  const r=Math.min(H*.104,W*.158);
  g.fillStyle=css(bg);g.strokeStyle=css(c);g.lineWidth=.005*W;
  g.beginPath();g.arc(dx*W,dy*H,r*1.17,0,tau);g.fill();g.stroke();
  doodle(g,i,dx*W,dy*H,r,c);
  if(!board)strip(small,.926,.106,c,bg,0);
  else for(const s of sides){
    g.save();g.translate(W*(.5+s*.43),H*.034);g.rotate(.46*s);
    g.fillStyle='#e4c393';g.fillRect(-W*.079,-H*.018,W*.158,H*.036);g.restore();
  }
}
export function flyerCanvas({name,copy,small,i=0,big=false}){
  const c=document.createElement('canvas');c.width=big?512:256;c.height=big?724:362;
  poster(c.getContext('2d'),c.width,c.height,i,name,copy,small,false);return c;
}
export function flyer(o){
  const tex=new T.CanvasTexture(flyerCanvas({...o,big:false}));tex.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(.148,.21).translate(0,.105,0),new T.MeshStandardMaterial({map:tex,side:T.DoubleSide}));
  return {tex,mesh};
}
export function tatekan({text,sub,i=0}){
  const g=new T.Group(),p=new Parts(),a=.025*sin(i*3+1);
  p.box(wood,0,.96,.12,1.82,1.82,.06,a,-.16);
  panel(g,0,.966,.154,1.763,1.756,(ctx,w,h)=>poster(ctx,w,h,i,text,sub,'',true),0).rotation.set(-.16,0,a,'ZXY');
  for(const s of sides){
    p.box(pine,s*.72,.1,.216,.086,.2,.083);
    p.rod(pine,[s*.72,.022,-.42],[s*.72,1.56,.022],.044,.044,4);
    p.box(wood,s*.72,.022,-.42,.1,.044,.11);
    p.rod(wood,[s*.72,.112,-.392],[s*.72,.112,.215],.019,.019,4);
  }
  const obj=p.finish(g);
  for(const child of obj.children)child.position.z+=.09;
  return obj;
}

export function desk({text,i=0}){
  const p=new Parts(),g=new T.Group(),c=palette[i%8];
  table(p,1.8,.74,.39,c);
  for(const s of sides)p.box(milk,s*.67,.69,.747,.047,.109,.052);
  banner(g,0,.45,.77,1.48,.422,text,c);
  for(const s of sides){
    const x=.46*s;
    p.case(0x475770,x,.45,-.382,.455,.054,.41,.024);
    p.case(0x475770,x,.775,-.616,.455,.18,.047,.029);
    for(const t of sides){
      const a=x+.201*t;
      p.rod(steel,[a,.018,-.139],[a,.846,-.636],.018);
      p.rod(steel,[a,.018,-.621],[a,.45,-.18],.018);
      for(const z of [-.139,-.621])p.pole(ink,a,0,z,.024,.039);
    }
    for(let k=0;k<2;k++){
      const u=x+.21*k*s;
      for(let j=0;j<6;j++)p.box(j%2?paper[(i+k)%8]:milk,u,.745+j*.01,.439,.148,.01,.21,0,0,.034*sin(j));
      p.box(c,u,.801,.4,.126,.002,.04);
      for(let m=0;m<3;m++)p.box(ink,u,.801,.445+m*.018,.11-m*.018,.002,.005);
    }
  }
  p.box(wood,0,.75,.4,.25,.02,.34);
  p.box(milk,0,.762,.4,.22,.004,.31);
  p.box(steel,0,.769,.25,.1,.014,.046);
  p.box(ink,.097,.77,.409,.012,.012,.158,0,0,.094);
  for(let j=-1;j<=1;j++){
    const x=.54+j*.213,y=1.58-.236*Math.abs(j);
    p.rod(ink,[.799,.733,.193],[x,y-.153,.193],.004);
    p.pole(c,x,y-.198,.193,.021,.034,.008);
    p.oval(palette[(i+j+8)%8],x,y,.193,.136,.176,.136,12,8);
    p.oval(milk,x-.052,y+.066,.304,.017,.037,.011);
  }
  const obj=p.finish(g);
  for(const child of obj.children)child.position.z-=.062;
  return obj;
}
// Tailor a pleated shell to shoulder, waist and hem cross-sections.
// Rows are [height, half width, half depth, centre z, pleat depth].
function garment(p,c,rows,span=Math.PI){
  const n=36;
  function point(j,k){
    const [y,w,d,z,f]=rows[k],a=span*(j*2/n-1),fold=cos(a*12);
    return [sin(a)*(w+f*fold),y+f*fold,-cos(a)*(d+f*fold)+z];
  }
  for(let k=1;k<rows.length;k++)for(let j=0;j<n;j++)
    p.quad(k===1?c[0]:c[1],point(j,k-1),point(j+1,k-1),point(j+1,k),point(j,k));
}
function wings(b,s){
  const root=[0,1.31,-.107],tip=[s*.675,1.525,-.205];
  const ribs=[[.114,.998],[.34,1.153],[.532,1.26],[.675,1.525]];
  const elbow=[s*.341,1.512,-.166];
  b.line(ink,[root,elbow,tip],.015,6);
  for(let k=0;k<3;k++){
    const v=t=>{
      const [x,y]=ribs[k],[xx,yy]=ribs[k+1];
      return [s*(x+t*(xx-x)),y+t*(yy-y)+.071*sin(Math.PI*t),-.205-.023*sin(Math.PI*t)];
    };
    b.line(ink,[elbow,v(0)],.009);
    for(let j=0;j<6;j++)b.tri(k===1?0x704279:plum,elbow,v(j/6),v((j+1)/6));
  }
  b.tri(plum,root,elbow,[s*.114,.998,-.205]);
}

export function costume(kind){
  const h=new Parts(),b=new Parts();
  if(kind==='witch'){
    h.pole(plum,0,.185,0,.223,.022,.216,22);
    h.rod(ink,[0,.2,0],[-.024,.401,0],.139,.057,16);
    h.rod(ink,[-.024,.394,0],[.083,.47,0],.059,.002,14);
    h.pole(orange,0,.207,0,.142,.049,.122,16);
    h.box(gold,0,.231,.133,.058,.048,.013);
    b.pole(plum,0,1.376,0,.124,.068,.087);
    garment(b,[orange,plum],[[.788,.251,.211,-.057,.023],[.825,.246,.21,-.055,.019],
      [1.22,.201,.163,-.014,.012],[1.365,.183,.122,0,.006],[1.422,.098,.088,0,.003]],2.27);
    b.oval(gold,0,1.393,.111,.026);
  }else if(kind==='pumpkin'){
    squash(h,h,0,.183,.133,0);
    for(let j=0;j<10;j++){
      const a=j*tau/10;
      b.oval(j%2?orange:0xed681a,.134*sin(a),1.16,.087*cos(a),.112,.278,.103,8,6);
    }
    b.pole(green,0,1.368,0,.178,.083,.088);
  }else if(kind==='ghost'){
    h.oval(milk,0,.126,0,.154,.17,.159,16,9);
    for(const s of sides)h.oval(ink,s*.058,.134,.149,.03,.045,.016);
    h.oval(ink,0,.052,.144,.02,.031,.012);
    garment(b,[0xd8d6ec,milk],[[.815,.296,.215,0,.061],[.902,.29,.21,0,.02],
      [1.282,.243,.159,0,.012],[1.383,.207,.146,0,.006],[1.536,.122,.121,0,.003]]);
  }else if(kind==='box'){
    h.box(pine,0,.254,0,.269,.102,.253);
    h.pole(ink,0,.291,0,.008,.128);
    h.oval(red,0,.419,0,.031);
    b.case(pine,0,1.206,0,.345,.392,.299,.017);
    for(const s of sides){
      b.box(wood,.139*s,1.415,0,.068,.028,.262,s*.39);
      h.box(wood,.134*s,.224,0,.027,.122,.098);
      h.oval(steel,.15*s,.19,0,.015,.034,.034);
    }
    b.box(wood,0,1.235,.151,.27,.18,.01);
    for(let j=0;j<3;j++)b.oval(palette[j],.083*(j-1),1.26,.165,.026);
    for(let j=-3;j<=3;j++)b.box(ink,j*.03,1.183,.16,.012,.041,.009);
  }else if(kind==='mummy'){
    for(let j=0;j<4;j++)h.rod(j%2?milk:0xdbc9ac,[0,.164+j*.023,0],[.005,.194+j*.023,0],.129-j*.006,.126-j*.007,18);
    for(let j=0;j<10;j++){
      const y=.936+j*.044,w=.159+.012*cos(j*.73),tilt=.024*sin(j*2);
      for(let k=0;k<24;k++){
        const v=(t,h)=>[w*sin(t),y+h+tilt*sin(t),.122*cos(t)];
        const a=k*tau/24,d=(k+1)*tau/24;
        b.quad(j%2?milk:0xe4d7bd,v(a,0),v(d,0),v(d,.058),v(a,.058));
      }
    }
    b.box(milk,.106,.943,.089,.048,.251,.011,.14);
  }else{
    h.oval(ink,0,.219,0,.13,.052,.135,14,6);
    for(const s of sides){
      if(kind==='beetle'){
        if(s===1)h.rod(wood,[0,.23,.115],[0,.341,.156],.026,.019,8);
        h.rod(wood,[0,.341,.156],[s*.051,.393,.157],.021,.006);
        b.line(ink,[[s*.083,1.15,-.163],[s*.11,1.398,0],[s*.094,1.309,.083]],.014);
        b.oval(green,s*.089,1.157,-.135,.094,.264,.099,14,8);
      }else{
        h.tri(ink,[s*.026,.232,.056],[s*.135,.202,.056],[s*.11,.35,.032]);
        h.tri(0xea9097,[s*.057,.238,.058],[s*.119,.23,.058],[s*.105,.31,.047]);
        h.tri(ink,[s*.026,.232,.056],[s*.11,.35,.032],[s*.097,.208,-.049]);
        h.tri(ink,[s*.135,.202,.056],[s*.11,.35,.032],[s*.097,.208,-.049]);
        if(kind==='bat')wings(b,s);
      }
    }
    if(kind==='bat')b.oval(ink,0,1.31,-.098,.082,.129,.067);
    if(kind==='cat'){
      b.line(ink,[[0,1,-.071],[.13,.7,-.215],[.274,.7,-.248],[.31,.93,-.207]],.026,8);
      b.oval(ink,.31,.93,-.207,.027);
      b.pole(red,0,1.406,0,.111,.038);b.oval(gold,0,1.409,.117,.03);
    }
  }
  // The shortest crop in crowd.js reaches 194 mm above the mount.
  if(kind!=='pumpkin'&&kind!=='ghost'){
    const drop=kind==='box' ? .051 : kind==='witch' ? .036 : .031;
    for(let j=1;j<h.p.length;j+=3)h.p[j]-=drop;
  }
  return {head:h.p.length?h.finish():null,body:b.p.length?b.finish():null};
}

// Static launch velocities, one uniform clock per burst.
export function firework(scene){
  const count=216;
  const pool=Array.from({length:6},()=>{
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3));
    const trail=new T.BufferAttribute(new Float32Array(count),1);
    geo.setAttribute('trail',trail);
    const mat=new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      uniforms:{age:{value:0},start:{value:new T.Color()},end:{value:new T.Color()}},
      vertexShader:`
        uniform float age;
        attribute float trail;
        varying float fade;
        void main(){
          float t=max(0.,age-.036*trail);
          vec3 p=position*(1.-exp(-t*.85))/.85;
          p.y-=2.7*t*t;
          vec4 mv=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*mv;
          fade=(1.-smoothstep(.55,2.45,age))*(1.-.09*trail);
          gl_PointSize=clamp(480./max(1.,-mv.z),2.5,10.)*(.45+.55*fade);
        }`,
      fragmentShader:`
        uniform float age;
        uniform vec3 start,end;
        varying float fade;
        void main(){
          float r=length(gl_PointCoord-.5);
          gl_FragColor=vec4(mix(start,end,smoothstep(.3,1.44,age)),fade*(1.-smoothstep(.08,.5,r)));
          #include <colorspace_fragment>
        }`
    });
    const points=new T.Points(geo,mat);
    points.visible=false;points.frustumCulled=false;scene.add(points);return points;
  });
  let cursor=0;
  return {
    launch(x,y,z,i=0){
      const obj=pool[cursor++%6],u=obj.material.uniforms,v=obj.geometry.attributes.position;
      obj.position.set(x,y,z);obj.scale.setScalar(2+(i*7%5)*.22);obj.rotation.y=1.2+(i*3%7)*.12;obj.visible=true;u.age.value=0;
      u.start.value.set([gold,red,0x5ecaff][i%3]);u.end.value.set([orange,milk,0xff76cb][i%3]);
      const trail=obj.geometry.attributes.trail;
      for(let j=0;j<count;j++){
        trail.setX(j,i%3===0?j%9:0);
        const a=j*tau/count;
        if(i%3===0){
          const theta=Math.floor(j/9)*tau/24,s=1-(j%9)*.009;
          v.setXYZ(j,7*sin(theta)*s,(8+2*cos(theta*5))*s,7*cos(theta)*s);
        }else if(i%3===1){
          const h=2*(j+.5)/count-1,r=Math.sqrt(1-h*h);
          v.setXYZ(j,9*r*sin(j*2.4),9*h,9*r*cos(j*2.4));
        }else v.setXYZ(j,8*cos(a),8*sin(a),2*cos(a));
      }
      trail.needsUpdate=v.needsUpdate=true;
    },
    update(dt){
      for(const obj of pool)if(obj.visible&&(obj.material.uniforms.age.value+=dt)>=2.45)obj.visible=false;
    }
  };
}
