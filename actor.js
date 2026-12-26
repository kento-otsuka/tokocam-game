// The people of the story: they walk, follow in the player's footsteps, turn to whoever speaks, blink, gesture and change expression.
import * as T from 'three';
import {castPerson,CAST} from './cast.js';
const INFO={mio:['ミオ','#2f6f63',470],ken:['ケン','#a02334',250],natsu:['ナツ','#3d5a86',360],iwa:['イワさん','#28364f',190],shin:['新入生','#6a5a34',430],me:['きみ','#8a6a1c',390]};
const FACE={def:{},smile:{smile:.9,brow:-.1},grin:{smile:1,brow:.3,blink:.25},sad:{smile:-.35,brow:-.8},serious:{smile:-.2,brow:.45},shock:{smile:-.1,brow:-1,mouth:.7},shy:{smile:.35,brow:-.5,look:[.6,.5]},calm:{smile:.35,brow:-.2,blink:.3},angry:{smile:-.6,brow:1}};
const V=new T.Vector3,wrap=a=>((a+Math.PI*3)%(Math.PI*2))-Math.PI,ease=x=>x*x*(3-2*x);
export function cast(scene,A){
  const all={},trail=[];
  function make(id){const m=castPerson(id),[name,color,pitch]=INFO[id];if(m.net)m.net.visible=false;scene.add(m.g);m.g.visible=false;
    const a={id,m,name,color,pitch,x:0,y:0,z:0,h:0,sp:0,ph:Math.random()*6,on:false,go:null,follow:0,face:{...FACE.def},want:{...FACE.def},speak:0,mouth:0,bl:2+Math.random()*3,ge:null,gt:0,look:null,sit:false,lie:false,
      head3(){V.set(0,0,0);(m.head||m.body).getWorldPosition(V);V.y+=.3;return V},
      put(x,z,h=0,y){a.x=x;a.z=z;a.h=h;a.y=y??A.floorAt(x,z,99);a.on=true;a.go=null;a.follow=0;a.sit=a.lie=a.crouch=false;a.up=0;a.sp=0;m.g.visible=true;a.fix=y!=null;return a},
      hide(){a.on=false;a.go=null;a.follow=0;m.g.visible=false},
      walk(pts,v=1.6){a.follow=0;a.sit=a.lie=a.crouch=false;return new Promise(r=>{a.go={p:pts.map(q=>[...q]),v,r}})},
      talk(on,o={}){a.speak=on?1:0;if(on){if(o.face)a.set(o.face);if(o.ge)a.gesture(o.ge);else if(!a.ge&&Math.random()<.5)a.gesture('talk')}},
      set(f){a.want={...(typeof f=='string'?FACE[f]:f)||FACE.def};return a},gesture(g){a.ge=g;a.gt=0;return a}};
    return all[id]=a}
  const get=id=>all[id]||make(id);
  const G={ // right arm [shoulder x,z, elbow], left arm, length
    talk:t=>[[-.55-.25*Math.sin(t*5),-.12,-1.0-.2*Math.sin(t*6)],null,1.5],point:()=>[[-1.45,-.1,-.12],null,1.7],wave:t=>[[-2.55,-.35+.0*t,-.55+.4*Math.sin(t*11)],null,1.7],cheer:t=>[[-2.8,-.2,-.3-.3*Math.sin(t*12)],[-2.8,.2,-.3-.3*Math.sin(t*12)],1.7],think:()=>[[-.75,.38,-2.1],[-.55,-.35,-1.35],2.4],arms:()=>[[-.55,.5,-1.75],[-.55,-.5,-1.75],2.6],give:()=>[[-1.05,.05,-.45],[-1.05,-.05,-.45],1.9],bow:()=>[null,null,1.6],shrug:()=>[[-.35,-.5,-1.7],[-.35,.5,-1.7],1.3],scratch:t=>[[-2.2,.35,-1.9+.12*Math.sin(t*16)],null,1.7]};
  function tick(a,dt){const m=a.m;if(!a.on)return;let mv=0;
    if(a.go){const q=a.go.p[0],dx=q[0]-a.x,dz=q[1]-a.z,d=Math.hypot(dx,dz),s=a.go.v*dt;mv=a.go.v;a.h+=wrap(Math.atan2(dx,dz)-a.h)*Math.min(1,dt*9);if(d<=Math.max(s,.12)){a.x=q[0];a.z=q[1];a.go.p.shift();if(!a.go.p.length){const r=a.go.r;a.go=null;r()}}else{a.x+=dx/d*s;a.z+=dz/d*s}}
    else if(a.follow&&trail.length>2){let k=trail.length-1,l=0;const P=A.P,want=a.follow;while(k>0&&l<want){const p=trail[k],q=trail[k-1];l+=Math.hypot(p[0]-q[0],p[1]-q[1]);k--}
      const D=Math.hypot(P.x-a.x,P.z-a.z);if(D>34){[a.x,a.z]=trail[k];a.y=A.floorAt(a.x,a.z,99)}else if(l>=want*.9){const q=trail[k],dx=q[0]-a.x,dz=q[1]-a.z,d=Math.hypot(dx,dz);if(d>(a.sp>.1?.25:.9)){const v=Math.min(P.bike?10.5:6.6,Math.max(1.2,d*1.5));mv=v;const s=Math.min(d,v*dt);a.x+=dx/d*s;a.z+=dz/d*s;a.h+=wrap(Math.atan2(dx,dz)-a.h)*Math.min(1,dt*9)}else if(!A.busy()&&D<6)a.h+=wrap(Math.atan2(P.x-a.x,P.z-a.z)-a.h)*Math.min(1,dt*3)}}
    if(a.look&&!a.go){const o=a.look;a.h+=wrap(Math.atan2(o.x-a.x,o.z-a.z)-a.h)*Math.min(1,dt*7)}
    a.sp+=(mv-a.sp)*Math.min(1,dt*9);if(!a.fix){const f=A.floorAt(a.x,a.z,a.y);a.y=Math.abs(f-a.y)>1.5?A.floorAt(a.x,a.z,99):a.y+(f-a.y)*Math.min(1,dt*14)}
    const D=Math.hypot(A.P.x-a.x,A.P.z-a.z);m.g.visible=D<120;m.g.position.set(a.x,a.y,a.z);m.g.rotation.set(0,a.h,0);if(D>120)return;
    // legs, arms and body
    const s=a.sp;a.ph+=dt*s*(2.75-.95*Math.max(0,Math.min(1,(s-2.4)/3)));const run=Math.max(0,Math.min(1,(s-2.6)/2.4)),am=Math.min(1,s/1.6),hp=am*(.44+.3*run),q=Math.sin(a.ph),br=Math.sin(A.time()*1.9+a.pitch)*.012*(1-am);
    for(const[l,f,o]of[[m.ll,m.lf,0],[m.rl,m.rf,Math.PI]]){const S=Math.sin(a.ph+o),C=Math.cos(a.ph+o),sw=Math.max(0,-C),hip=S*hp-am*(.06+.16*run),kn=am*((.85+.75*run)*Math.pow(sw,1.3)+.16*Math.max(0,C)*Math.max(0,-S)+.06+.12*run)+.02;l[0].rotation.set(hip,0,0);l[1].rotation.x=kn;f.rotation.x=-(hip+kn)*(1-.45*am)+am*(.42*Math.max(0,S)*Math.max(0,C+.2)-.24*Math.max(0,-S)*(1-run))}
    const lean=Math.sin(A.time()*.45+a.pitch)*.02*(1-am);m.body.position.set(Math.cos(a.ph)*.018*am*(1-run)+lean*.5,run*.045*Math.abs(Math.cos(a.ph))-am*.022*Math.abs(q)-.004+br*.3,0);m.body.rotation.set(.015+.05*am+.13*run,q*.1*am,-Math.cos(a.ph)*.025*am-lean);
    let R=[-.02+q*am*(.38+.45*run)+br,-.02,-.16-am*(.14+1.1*run)-Math.max(0,-q)*.25*am],L=[-.02-q*am*(.38+.45*run)+br,.02,-.16-am*(.14+1.1*run)-Math.max(0,q)*.25*am],bow=0;
    if(a.ge){a.gt+=dt;const g=G[a.ge]?.(a.gt);if(!g||a.gt>g[2])a.ge=null;else{const k=ease(Math.min(1,a.gt/.22,(g[2]-a.gt)/.28)),mix=(u,v)=>v?u.map((x,i)=>x+(v[i]-x)*k):u;R=mix(R,g[0]);L=mix(L,g[1]);if(a.ge=='bow')bow=.62*k}}
    m.ra[0].rotation.set(R[0],0,.06+R[1]);m.ra[1].rotation.x=R[2];m.la[0].rotation.set(L[0],0,-.06+L[1]);m.la[1].rotation.x=L[2];m.body.rotation.x+=bow;
    if(a.sit||a.crouch){const c=a.crouch;m.g.position.y=a.y-(c?.47:.42);for(const[l,f]of[[m.ll,m.lf],[m.rl,m.rf]]){l[0].rotation.set(c?-1.95:-1.5,0,0);l[1].rotation.x=c?2.35:1.5;f.rotation.x=c?-.35:0}m.body.rotation.x=(c?.28:.03)+bow;if(!a.ge){m.ra[0].rotation.set(-.75,0,.05);m.ra[1].rotation.x=-.75;m.la[0].rotation.set(-.75,0,-.05);m.la[1].rotation.x=-.75}}
    if(a.lie){m.g.rotation.set(-Math.PI/2+.03,0,a.h,'YXZ');m.g.rotation.order='YXZ';m.g.rotation.set(-Math.PI/2,a.h,0);m.g.position.y=a.y+.2;m.ll[0].rotation.x=-.35;m.ll[1].rotation.x=.7;m.rl[0].rotation.x=m.rl[1].rotation.x=0;m.ra[0].rotation.set(-.35,0,-.25);m.ra[1].rotation.x=-1.55;m.la[0].rotation.set(-.35,0,.25);m.la[1].rotation.x=-1.55;m.body.position.y=.012*Math.sin(A.time()*1.6)}
    // head turns to the listener, eyes blink, mouth moves with the voice
    let ty=0,tx=.02+bow*.4;let o=a.look||D<5&&A.P;if(a.speak&&A.eyes)o=A.eyes();if(o&&!a.lie&&s<3){ty=Math.max(-.75,Math.min(.75,wrap(Math.atan2(o.x-a.x,o.z-a.z)-a.h-m.body.rotation.y)))}a.hy=(a.hy||0)+(ty-(a.hy||0))*Math.min(1,dt*5);const nod=a.speak?Math.sin(A.time()*7)*.03:0;m.head.rotation.set(tx+nod-.05*am+(a.crouch?-.2:0),a.hy,a.speak?Math.sin(A.time()*3.1)*.03:0);
    if(m.face){a.bl-=dt;if(a.bl<-.13)a.bl=1.6+Math.random()*3.6;const w=a.want;for(const k of['smile','brow'])a.face[k]=(a.face[k]||0)+((w[k]??m.rest?.[k]??.2)-(a.face[k]||0))*Math.min(1,dt*9);const base=a.lie?1:w.blink||0;a.mouth+=((a.speak?.25+.6*Math.abs(Math.sin(A.time()*17)*Math.sin(A.time()*7.3)):w.mouth||0)-a.mouth)*Math.min(1,dt*22);m.face.set({blink:a.bl<0?1:base,mouth:a.mouth,smile:a.face.smile,brow:a.face.brow,look:w.look||[0,0]})}}
  return{get,all,INFO,trail,clear(){for(const k in all)all[k].hide();trail.length=0},
    update(dt){const P=A.P,l=trail.at(-1);if(!l||Math.hypot(P.x-l[0],P.z-l[1])>.45){trail.push([P.x,P.z]);if(trail.length>120)trail.shift()}for(const k in all)tick(all[k],dt)}}}
