// 「逢魔が時」: the sky turns crimson and a giant beetle ogre goes insect-collecting - for people. Gather glowing cocoons, stay out of its light, reach the red bus.
import * as T from 'three';
import {oni} from './oni.js';
import {fx} from './skin.js';
import {se,buzz} from './se.js';
// walkways it patrols (aerial px), and which of them join
const N=[[797,911],[781,936],[757,986],[742,1005],[650,1016],[560,1020],[470,1016],[438,985],[428,890],[418,760],[413,690],[455,1080],[475,1150],[487,1300],[402,913],[345,880],[285,877],[225,893],[180,938],[151,990],[147,1091],[384,1040],[384,1110],[376,1200],[364,1300],[358,1420],[620,1090],[640,1200],[640,1400]],
 E=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[6,11],[11,12],[12,13],[7,14],[14,15],[15,16],[16,17],[17,18],[18,19],[19,20],[7,21],[21,22],[22,23],[23,24],[24,25],[26,27],[27,28],[4,26]];
const wrap=a=>((a+Math.PI*3)%(Math.PI*2))-Math.PI,$=i=>document.getElementById(i);
export function ouma(scene,A){const{P,blip,toast,band}=A;let G=null,O=null,done=null,lamp=null;const pts=N.map(p=>[A.wx(p[0]),A.wz(p[1])]),nb=N.map((_,i)=>E.filter(e=>e.includes(i)).map(e=>e[0]==i?e[1]:e[0]));
  const S={on:false,dots:[],get hot(){return G?.heat||0},shake:0};
  const mat=()=>new T.MeshBasicMaterial({color:0xffd27a,toneMapped:false});let cg;
  function cocoon(x,z){cg??=new T.SphereGeometry(.2,16,12).scale(.72,1.25,.72);const g=new T.Group,m=new T.Mesh(cg,mat()),s=new T.Sprite(new T.SpriteMaterial({map:A.glow,color:0xffa63c,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));s.scale.setScalar(2.4);g.add(m,s);const y=A.floorAt(x,z,99);g.position.set(x,y+.75,z);scene.add(g);return{x,z,y,g}}
  const bus=()=>[A.wx(803),A.wz(907)];
  S.start=o=>new Promise(r=>{done=r;const story=!!o.story,need=o.need||6,n=o.n||9;if(!O){O=oni();scene.add(O.g);lamp=new T.SpotLight(0xffd070,0,64,.42,.55,1.05);scene.add(lamp,lamp.target)}O.g.visible=true;O.set('walk');
    S.on=true;S.shake=0;A.setT('ouma');P.bike=false;A.bikeOff();
    G={side:1,story,need,n,got:0,t:0,st:'walk',sT:0,heat:0,see:0,lost:0,stam:1,tired:false,items:[],exit:false,caught:0,yaw:0,spd:1,lookT:0,saved:o.save||null};
    // the walkway graph around the player decides where things lie
    const far=pts.map((p,i)=>[Math.hypot(p[0]-P.x,p[1]-P.z),i]).sort((a,b)=>a[0]-b[0]),cand=far.filter(f=>f[0]>12&&f[0]<(story?125:260)).map(f=>f[1]),use=[];while(use.length<n&&cand.length)use.push(cand.splice(Math.floor(Math.random()*Math.min(cand.length,story?5:8)),1)[0]);
    for(const i of use){let p=pts[i];for(let t=0;t<14;t++){const a=Math.random()*6.28,q=[p[0]+Math.cos(a)*4,p[1]+Math.sin(a)*4];if(!A.hit(q[0],q[1],A.floorAt(...q,99))){p=q;break}}G.items.push(cocoon(...p))}
    while(G.items.length<n){const a=Math.random()*6.28,d=14+Math.random()*46,x=P.x+Math.cos(a)*d,z=P.z+Math.sin(a)*d;if(!A.hit(x,z,A.floorAt(x,z,99))&&!A.blocked(x,z,1.2))G.items.push(cocoon(x,z))}
    const s=far.find(f=>f[0]>(story?62:85))||far.at(-1);G.node=s[1];G.x=pts[s[1]][0];G.z=pts[s[1]][1];G.y=A.floorAt(G.x,G.z,99);G.prev=-1;G.to=nb[s[1]][0]??s[1];S.dots=[...G.items];hud();band.play('oni');$('red').style.display='block';toast('逢魔が時',story?'まゆを集めて、鬼から逃げろ':'まゆを集めて、赤いバスまで逃げきれ',3400);if(!A.store.get('ohelp',0)){A.store.set('ohelp',1);A.after('木のそばで止まると、かくれる','走る音は、鬼に聞こえる',3600);A.after('目が赤くなったら、全力で逃げる','網をふりかぶったら、横へよける',3600)}});
  const hud=()=>{if(!G)return;const g=$('goal');g.hidden=false;g.textContent='';const b=document.createElement('b'),i=document.createElement('span');i.id='goals';b.textContent=G.exit?G.story?'光の柱へ逃げろ！':'赤いバスへ逃げろ！':'光るまゆを集める';i.textContent=`まゆ ${G.got} / ${G.need}`;g.append(b,i)};
  const finish=win=>{const g=G,got=g.got;for(const i of g.items)scene.remove(i.g);G=null;S.on=false;S.dots=[];O.g.visible=false;lamp.intensity=0;$('red').style.display='none';$('eye').style.display='none';$('goal').hidden=true;A.exitMark(null);S.shake=0;const d=done;done=null;d({win,got})};
  // seen from afar, in the last chapter
  let ghost=null;S.show=(x,z,yaw)=>{if(x==null&&z!='leave'){ghost=null;if(O)O.g.visible=false;return}if(x==null){ghost&&(ghost.s='leave');return}if(!O){O=oni();scene.add(O.g);lamp=new T.SpotLight(0xffd070,0,64,.42,.55,1.05);scene.add(lamp,lamp.target)}O.g.visible=true;O.set('walk');O.set('look');O.g.position.set(x,A.floorAt(x,z,99),z);O.g.rotation.y=yaw;ghost={s:'look'}};S.idle=dt=>{if(ghost){O.set(ghost.s);O.update(dt,{speed:0,state:ghost.s,turn:0,look:0})}};
  S.stop=()=>{S.show(null);if(!G)return;done=()=>{};finish(false)};S.end=()=>finish(false);
  const clear=()=>{const n=Math.ceil(Math.hypot(P.x-G.x,P.z-G.z)/2);for(let i=2;i<n;i++){const t=i/n,x=G.x+(P.x-G.x)*t,z=G.z+(P.z-G.z)*t,b=A.blocked(x,z,.1);if(b&&!b.wall&&(b.y1??99)>P.y+1.6)return false}return true};
  const treeBy=()=>A.trees(P.x,P.z).some(t=>(t.x-P.x)**2+(t.z-P.z)**2<(1.25+.3*t.s)**2);
  const go=(x,z,v,dt)=>{const dx=x-G.x,dz=z-G.z,d=Math.hypot(dx,dz);if(d<.4)return true;let a=Math.atan2(dx,dz);const s=Math.min(d,v*dt),free=q=>{const X=G.x+Math.sin(q)*Math.max(s,.9),Z=G.z+Math.cos(q)*Math.max(s,.9),b=A.blocked(X,Z,.9);return!b||b.wall};if(!free(a)){let ok=false;for(const k of[.5,-.5,1,-1,1.6,-1.6,2.3,-2.3])if(free(a+k*(G.side||1))){a+=k*(G.side||1);ok=true;break}if(!ok)return true}G.yaw+=wrap(a-G.yaw)*Math.min(1,dt*3.2);G.x+=Math.sin(a)*s;G.z+=Math.cos(a)*s;return d<2.2};
  function set(s){G.st=s;G.sT=0;O.set(s)}
  const v3=new T.Vector3;
  S.tick=(dt,live)=>{S.idle(dt);if(!G)return;if(!live){return}G.t+=dt;G.sT+=dt;const d=Math.hypot(P.x-G.x,P.z-G.z),a=wrap(Math.atan2(P.x-G.x,P.z-G.z)-G.yaw),still=P.sp<.35&&!P.air,cover=still&&treeBy(),chase=G.st=='chase'||G.st=='swing';S.hidden=cover&&(!chase||d>13);
    // running tires; walking and standing give the breath back
    if(P.sp>3.4){G.stam=Math.max(0,G.stam-dt/9);if(G.stam<=0)G.tired=true}else G.stam=Math.min(1,G.stam+dt/(still?3.6:6));if(G.stam>.45)G.tired=false;
    const range=chase?46:P.sp>3.4?40:P.sp>.4?29:20,vis=!S.hidden&&d<range&&(Math.abs(a)<(chase?1.5:.62)||d<6)&&clear();G.see=vis?Math.min(1,G.see+dt*(d<14?2.6:1.15)):Math.max(0,G.see-dt*(S.hidden?.8:.4));
    let v=0,look=0;const walk=2.35*(1+.09*Math.min(6,G.t/45));
    if(G.st=='walk'){v=walk;if(go(...pts[G.to],v,dt)){const L=nb[G.to].filter(i=>i!=G.prev),o=L.length?L:nb[G.to];G.prev=G.to;G.to=o.map(i=>[Math.hypot(pts[i][0]-P.x,pts[i][1]-P.z)*(.55+Math.random()*.8),i]).sort((p,q)=>p[0]-q[0])[0][1];G.side*=-1;if(Math.random()<.4)set('look')}
      if(P.sp>3.4&&d<24&&G.sT>1.5){G.hear=[P.x,P.z];set('look')}if(G.hear&&G.st=='walk'){go(...G.hear,v,dt*.5);if(Math.hypot(G.hear[0]-G.x,G.hear[1]-G.z)<4)G.hear=null}}
    else if(G.st=='look'){look=Math.sin(G.sT*1.5)*.9;if(G.hear)G.yaw+=wrap(Math.atan2(G.hear[0]-G.x,G.hear[1]-G.z)-G.yaw)*dt*1.6;if(G.sT>3.1)set('walk')}
    else if(G.st=='spot'){G.yaw+=wrap(a)*Math.min(1,dt*5);if(G.sT>.95){set('chase');band.play('chase')}}
    else if(G.st=='chase'){v=5.15*(G.story?.94:1)*Math.min(1,.55+G.sT*.5);if(vis){G.last=[P.x,P.z];G.lost=0}else G.lost+=dt;go(...(G.last||[P.x,P.z]),v,dt);if(d<5.1&&Math.abs(a)<.9&&vis)set('swing');if(G.lost>3.4){G.see=0;G.lost=0;set('look');band.play('oni');toast('まいた！','いまのうちに',1300)}}
    else if(G.st=='swing'){if(G.sT<.35)G.yaw+=wrap(a)*Math.min(1,dt*5);if(G.sT>.57&&!G.hit){G.hit=true;blip(300,1400,.35,.3,true);S.shake=.5;O.netTip.getWorldPosition(v3);const m=Math.hypot(P.x-v3.x,P.z-v3.z);if(m<1.95){set('caught');G.hit=false;blip(180,60,.9,.35);band.play('');A.caught(G,()=>{const w=G;if(!w)return;w.caught++;const lose=w.story?Math.min(1,w.got):Math.ceil(w.got/2);if(!w.story&&w.caught>=3){finish(false);return}w.got-=lose;w.exit=w.got>=w.need;if(!w.exit)A.exitMark(null);for(let k=0;k<lose;k++){const t=Math.random()*6.28,q=[P.x+Math.cos(t)*7,P.z+Math.sin(t)*7];if(!A.hit(...q,A.floorAt(...q,99))){const c=cocoon(...q);w.items.push(c);S.dots.push(c)}else{const c=cocoon(P.x,P.z);w.items.push(c);S.dots.push(c)}}
          const f=pts.map((p,i)=>[Math.hypot(p[0]-P.x,p[1]-P.z),i]).filter(q=>q[0]>70).sort((p,q)=>p[0]-q[0])[0]||[0,0];w.x=pts[f[1]][0];w.z=pts[f[1]][1];w.to=nb[f[1]][0]??f[1];w.see=0;w.hear=null;w.y=A.floorAt(w.x,w.z,99);set('walk');band.play('oni');hud()})}}if(G&&G.st=='swing'&&G.sT>1.75){G.hit=false;set(d<30&&!S.hidden?'chase':'look')}}
    if(!G)return;if(G.see>=1&&(G.st=='walk'||G.st=='look')){set('spot');blip(140,420,.7,.35);se('foe');buzz([60,30,60]);fx.call('見つかった！',950,'#ff5a3a');A.talk.mark({head3:()=>v3.set(P.x,P.y+1.75,P.z)},'！');S.shake=.35}
    G.y+=(A.floorAt(G.x,G.z,G.y+1)-G.y)*Math.min(1,dt*6);O.g.position.set(G.x,G.y,G.z);O.g.rotation.y=G.yaw;const f=O.update(dt,{speed:G.st=='walk'||G.st=='chase'?v:0,state:G.st,turn:0,look:G.st=='walk'?Math.sin(G.t*.9)*.35:look});O.g.visible=d<240;
    if(f&&d<75){const w=Math.max(0,1-d/75);blip(62,34,.34,.62*w*w+.03);S.shake=Math.max(S.shake,.32*w*w*w)}S.shake=Math.max(0,S.shake-dt*1.1);
    O.g.updateMatrixWorld();O.lamp.getWorldPosition(v3);lamp.position.copy(O.eye);const ly=G.yaw+(G.st=='walk'?Math.sin(G.t*.9)*.35:look),D=chase?Math.min(d,20):15;lamp.target.position.set(G.x+Math.sin(ly)*D,G.y+.4,G.z+Math.cos(ly)*D);lamp.target.updateMatrixWorld();lamp.color.set(chase||G.st=='spot'?0xff3a22:G.see>.15?0xffb02e:0xffdf9a);lamp.intensity=d<130?(chase?430:360):0;
    G.heat=Math.max(0,Math.min(1,chase?1.05-d/55:G.see*.7+Math.max(0,.45-d/70)));$('red').style.opacity=(G.heat*(.72+.28*Math.sin(G.t*(4+G.heat*7)))).toFixed(2);
    if(G.heat>.12&&(G.beat=(G.beat||0)-dt)<0){G.beat=1.05-.62*G.heat;const q=G.heat;blip(74,46,.13,.2+.22*q);setTimeout(()=>blip(66,42,.12,.12+.12*q),130)}
    const e=$('eye');e.style.display='block';e.className=chase||G.st=='spot'?'r':S.hidden?'h':G.see>.12?'y':'';const tx=S.hidden?'かくれている':chase||G.st=='spot'?'見つかった！':G.see>.12?'あやしまれている':d<45?'近くにいる':'スタミナ';if(e.dataset.t!=tx){e.dataset.t=tx;e.firstElementChild.textContent=tx}e.lastElementChild.style.width=G.stam*100+'%';e.lastElementChild.style.background=G.tired?'#ff6a4d':'#fff';
    // cocoons
    for(const i of G.items){i.g.position.y=i.y+.75+Math.sin(G.t*2+i.x)*.09;i.g.rotation.y+=dt*1.3}const k=G.items.findIndex(i=>Math.hypot(i.x-P.x,i.z-P.z)<1.7);if(k>=0){const i=G.items.splice(k,1)[0];scene.remove(i.g);S.dots=S.dots.filter(o=>o!=i);G.got++;se('got',G.got);se('coin');buzz(18);if(G.got<G.need)fx.call(`まゆ ${G.got}/${G.need}`,800,'#ffcf2e');A.burst(i.x,i.y+.8,i.z,.8);if(G.got>=G.need&&!G.exit){G.exit=true;const p=G.story?pts.map((q,j)=>[Math.hypot(q[0]-P.x,q[1]-P.z),j]).filter(q=>q[0]>45).sort((x,y)=>x[0]-y[0])[0]:null;G.out=p?pts[p[1]]:bus();fx.cut(null,G.story?'光の柱へ\n逃げろーー！':'バスが来た！\n逃げろーー！','#c4201c');buzz([40,40,80]);band.fanfare()}if(!G.items.length&&!G.exit){G.exit=true;G.out=bus()}if(G.exit)A.exitMark(G.out);hud()}
    if(G.exit){$('goals').textContent=`あと ${Math.round(Math.hypot(P.x-G.out[0],P.z-G.out[1]))} m　まゆ ${G.got}`;if(Math.hypot(P.x-G.out[0],P.z-G.out[1])<4.2){blip(660,1980,.6,.16);finish(true)}}};
  S.state=()=>G;S.speed=()=>G?.tired?3.1:null;return S}
