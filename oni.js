// 鬼兜 • the collector of collectors. All vertices are authored in joint space.
import * as T from 'three';
import {canvasTex} from './world.js';

const {sin,cos,PI,sqrt,max,min}=Math, tau=2*PI;
const clamp=x=>max(0,min(1,x)), mix=(a,b,f)=>a+(b-a)*f;
function ease(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}

export function oni(){
  const g=new T.Group(), bones=[], batches=new Map(), V=T.Vector3;
  function joint(parent,name,x=0,y=0,z=0){
    const b=new T.Bone();
    b.name=name;b.position.set(x,y,z);parent.add(b);
    b.slot=bones.push(b)-1;
    return b;
  }
  const root=joint(g,'Onikabuto'), pelvis=joint(root,'hips'), body=joint(pelvis,'cuirass'),
    head=joint(body,'mask',0,2.84,.63), gaze=joint(head,'gaze',0,.07,.78), eye=new V();
  let seed=82;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const wear=canvasTex(512,256,c=>{
    c.fillStyle='#eee5e1';c.fillRect(0,0,512,256);
    for(let i=0;i<950;i++){
      const x=rand()*512,y=rand()*256,d=rand()**5*34;
      c.strokeStyle=i%3?'#2b111238':'#fff9d593';c.lineWidth=.4+rand();
      c.beginPath();c.moveTo(x,y);c.lineTo(x+d,y-d*.62);c.stroke();
    }
  });
  const facets=canvasTex(256,128,c=>{
    c.fillStyle='#493432';c.fillRect(0,0,256,128);
    for(let j=-1;j<=8;j++)for(let i=-1;i<=16;i++){
      const x=i*16+(j&1)*8,y=j*16;
      c.fillStyle=rand()<.35?'#d4c5b9':'#fffefa';
      c.beginPath();c.arc(x,y,7.55,0,tau);c.fill();
      c.fillStyle='#fff';c.fillRect(x-4,y+2,3,2);
    }
  });
  const gauze=canvasTex(128,128,c=>{
    c.fillStyle='#fff5de30';c.fillRect(0,0,128,128);
    c.strokeStyle='#fffde6da';c.lineWidth=2;
    for(let i=-128;i<=256;i+=32){
      c.beginPath();c.moveTo(i,0);c.lineTo(i+128,128);c.moveTo(i,0);c.lineTo(i-128,128);c.stroke();
    }
    for(let i=0;i<4;i++)c.clearRect(rand()*112,rand()*104,9,18);
  });
  gauze.repeat.set(14,6);
  const standard=opts=>new T.MeshStandardMaterial({vertexColors:true,...opts});
  const shell=standard({map:wear,roughness:.29,metalness:.21}),
    trim=standard({roughness:.68,side:T.DoubleSide}),
    eyes=standard({emissive:0xff8206,emissiveMap:facets,emissiveIntensity:1.7,roughness:.18}),
    light=standard({emissive:0xff5005,emissiveIntensity:1.3,transparent:true,opacity:.69,depthWrite:false}),
    glow=standard({emissive:0xffca35,emissiveIntensity:3}),
    wing=standard({emissive:0xe76103,opacity:.69,transparent:true,depthWrite:false}),
    mesh=standard({map:gauze,transparent:true,opacity:.79,depthWrite:false,side:T.DoubleSide});
  mesh.forceSinglePass=trim.forceSinglePass=true;
  const dark=0x241920,red=0xd62429,brown=0x59302a,edge=0xbc7942,gold=0xe6ae56,
    straw=0xe0b56b,white=0xffefc9;
  const color=new T.Color();
  // A shared indexed grid for armour sections, tapered curved tubes and cloth.
  function surface(b,m,col,n,h,point){
    if(!batches.has(m))batches.set(m,{p:[],c:[],uv:[],j:[],idx:[]});
    const {p,c,uv,j,idx}=batches.get(m);
    color.setHex(col);
    for(let k=0;k<=h;k++)for(let i=0;i<=n;i++){
      const u=i/n,v=k/h,a=u*tau,l=p.length/3;
      const q=point(cos(a),sin(a),k,v,a);
      p.push(q[0],q[1],q[2]);uv.push(u,v);j.push(b.slot,0,0,0);
      const f=q[3]??1;c.push(color.r*f,color.g*f,color.b*f);
      if(i<n&&k<h)idx.push(l,l+n+1,l+1,l+1,l+n+1,l+n+2);
    }
  }
  // Rows ascend from hem to crown. Optional z offset, centre dip and patina.
  function plate(b,col,rows,n=14,m=shell){
    surface(b,m,col,n,rows.length-1,(x,z,k)=>{
      const [y,w,d,o=0,dip=0,f=1]=rows[k];
      return [x*w,y-dip*max(0,z)**4,z*d+o,f];
    });
  }
  function oval(b,col,X,Y,Z,w,h,d,m=shell,n=10,r=6,tilt=0){
    surface(b,m,col,n,r,(x,z,k,v)=>{
      const a=(v-.5)*PI,l=x*w*cos(a),y=h*sin(a);
      return [X+l*cos(tilt)-y*sin(tilt),Y+l*sin(tilt)+y*cos(tilt),Z+z*d*cos(a),.64+.5*v];
    });
  }
  function cord(b,col,r,path,n=6,m=trim){
    const t=new V(),u=new V(),v=new V(),ref=new V(0,0,1);
    const closed=path[0]===path[path.length-1],end=path.length-1;
    surface(b,m,col,n,end,(x,z,k)=>{
      if(x===1&&z===0){
        const a=path[k-1]||path[closed?end-1:0],d=path[k+1]||path[closed?1:end];
        t.set(d[0]-a[0],d[1]-a[1],d[2]-a[2]).normalize();
        if(!k&&Math.abs(t.z)>.85)ref.set(1,0,0);
        u.crossVectors(t,ref).normalize();v.crossVectors(u,t);ref.copy(v);
      }
      const [X,Y,Z,s=r]=path[k];
      return [X+s*(u.x*x+v.x*z),Y+s*(u.y*x+v.y*z),Z+s*(u.z*x+v.z*z),.86+.14*z];
    });
  }
  function loop(b,col,r,count,fn,n=6,m=trim){
    const path=Array.from({length:count},(_,i)=>fn(tau*i/count));
    path.push(path[0]);cord(b,col,r,path,n,m);
  }
  function band(b,col,y,w,d,r,o=0,dip=0){
    loop(b,col,r,16,a=>[w*cos(a),y-dip*max(0,sin(a))**4,o+d*sin(a)]);
  }
  // Lapped breastplate, with a pointed copper lip on each lame.
  oval(body,dark,0,1.32,0,1.22,1.56,.83,shell,18,10);
  oval(pelvis,dark,0,0,-.12,1.04,.68,.78);
  for(let i=0;i<4;i++){
    const y=.57+i*.46,w=1.06+i*.17,d=.82+i*.065;
    plate(body,i===3?brown:0x462528,[[y-.04,0,0],[y,w,d,0,.22],[y+.1,w+.04,d+.04,0,.21,1.4],
      [y+.46,w*.94,d*.93,0,.17],[y+.57,0,0]],20);
    band(body,edge,y+.035,w+.025,d+.025,.039,0,.22);
    for(const s of [-1,1])for(const j of [-1,1])
      cord(body,red,.056,[[s*(w*.54+.105*j),y-.04,d*.85],[s*w*.56,y+.19,d*.92],[s*(w*.56-.105*j),y+.42,d*.76]]);
  }
  cord(body,brown,.31,[[0,2.18,-.57],[0,2.88,-.65,.38],[0,3.53,-.46,.21],[0,3.88,.12,.006]],12,shell);
  // Twisted rice straw and folded lightning paper.
  for(let j=0;j<3;j++)loop(pelvis,[straw,0xb67b39,0xfad287][j],.119,96,a=>{
    const f=12*a+j*tau/3;
    return [(1.12+.095*cos(f))*cos(a),.29+.098*sin(f)-.12*sin(a),(.87+.095*cos(f))*sin(a)];
  });
  for(let i=0;i<8;i++){
    const a=i*PI/4, paper=joint(pelvis,'shide',1.23*sin(a),.22-.12*cos(a),.99*cos(a));
    paper.rotation.y=a;
    const folds=[[0,0],[-.12,-.25],[.13,-.22],[-.06,-.51],[.17,-.46],[0,-.8]];
    surface(paper,trim,white,1,5,(x,z,k,v,t)=>[folds[k][0]+(t/tau-.5)*.19,folds[k][1],.18*v+.04*(k%2),k%2?.68:1]);
  }
  oval(head,brown,0,.02,0,.95,.83,.81,shell,20,10);
  plate(head,dark,[[-.73,.14,.21,.52],[-.51,.57,.43,.5],[.02,.69,.55,.39],[.24,.25,.38,.47]]);
  cord(head,brown,.3,[[0,.26,.58],[0,.68,.99,.25],[0,1.31,1.29,.175],[0,1.58,1.34,.21]],14,shell);
  band(head,gold,.54,.28,.23,.047,.88);
  for(let i=0;i<4;i++)cord(head,edge,.026,[[-.26,-.19-.1*i,.92-i*.012],[0,-.24-.1*i,.97-i*.012],[.26,-.19-.1*i,.92-i*.012]]);
  // A double knot and two cut tassels at the buckle.
  for(const s of [-1,1]){
    cord(pelvis,straw,.095,[[0,.18,1],[.26*s,.36,1.12],[.38*s,.15,1.13],[0,.13,1.16],
      [.19*s,-.18,1.19,.063],[.27*s,-.52,1.24,.16]]);
    cord(pelvis,red,.039,[[.12*s,-.21,1.25],[.21*s,-.22,1.3],[.29*s,-.2,1.23]]);
    oval(head,white,s*.51,.179,.923,.055,.039,.023,glow,7,4);
  }
  const sides=[];
  for(const s of [-1,1]){
    const jaw=joint(head,'pincer',s*.54,-.34,.59);
    cord(jaw,brown,.17,[[0,0,0],[s*.21,-.31,.28],[s*.08,-.56,.57,.13],[-s*.28,-.48,.72,.008]],9,shell);
    cord(jaw,gold,.08,[[s*.17,-.34,.35],[-s*.06,-.33,.45,.002]]);
    oval(head,dark,s*.49,.075,.62,.5,.35,.24,shell,12,6,s*.37);
    oval(head,0x792500,s*.5,.06,.708,.42,.292,.245,eyes,20,10,s*.37);
    cord(head,edge,.056,[[s*.12,.22,.91],[s*.56,.42,.79],[s*1.03,.56,.32,.012]]);
    cord(head,brown,.19,[[0,1.44,1.32],[s*.39,1.68,1.34,.167],[s*.61,2.14,1.31,.11],[s*.68,2.62,1.19,.003]],10,shell);
    cord(head,edge,.085,[[s*.49,1.89,1.31],[s*.29,2.23,1.3,.002]]);
    // Wing cases hinge at the collar. A fan of veins shows through the split.
    const cape=joint(body,'elytron',s*.51,2.58,-.6),fan=joint(body,'hindwing',s*.41,2.46,-.68);
    oval(cape,0x4f2521,0,-1.68,0,.825,1.94,.41,shell,16,10);
    for(let i=-1;i<=1;i++){
      const line=[];
      for(let j=0;j<=8;j++){
        const a=-1.33+j*.33;
        line.push([i*.47*cos(a),-1.68+1.94*sin(a),-(i?.34:.415)*cos(a)]);
      }
      cord(cape,i?0x784438:edge,.028,line,5);
    }
    oval(fan,0xffad32,0,-1.91,0,.65,1.97,.045,wing,12,8);
    for(let i=-1;i<=1;i++)cord(fan,edge,.022,[[0,0,-.04],[i*.54,-1.94,-.055],[0,-3.81,-.04]],5);
    const pauldron=joint(body,'sode',s*1.52,2.24,0);
    oval(pauldron,brown,0,0,0,.79,.61,.85);
    for(let i=0;i<3;i++){
      const y=-.23-i*.32,w=.79-.048*i;
      plate(pauldron,brown,[[y-.04,0,0],[y,w,w],[y+.12,w,w],[y+.42,w*.82,w*.83]]);
      band(pauldron,edge,y,w,w,.037);
      for(const j of [-1,1])cord(pauldron,red,.064,[[j*.29,y-.02,w*.86],[j*.26,y+.14,w],[j*.29,y+.34,w*.73]]);
    }
    cord(pauldron,brown,.24,[[s*.32,.24,0],[s*.81,.57,0,.125],[s*1.12,.93,-.09,.003]],8,shell);
    const small=joint(body,'scratch',s*1.02,1.1,.02);
    cord(small,dark,.18,[[0,0,0],[s*.64,-.64,.36,.135],[s*.41,-.78,.94,.19],[-s*.19,-.48,1.09,.11]],9,shell);
    for(const j of [-1,1])cord(small,edge,.07,[[-s*.19,-.48,1.09],[-s*.42,-.43+j*.12,1.19],[-s*.51,-.37+j*.06,1.08,.003]]);
    const arm=joint(root,'upper arm'),fore=joint(root,'bracer'),hand=joint(root,'fist');
    oval(arm,dark,0,-.54,0,.4,.76,.41);
    plate(fore,brown,[[-1.08,.21,.21],[-.9,.31,.32],[-.37,.47,.46],[-.13,.46,.45],[.18,.1,.13]]);
    band(fore,gold,-.9,.31,.32,.05);band(fore,red,-.31,.47,.46,.069);
    oval(hand,dark,0,0,0,.39,.42,.36);
    for(let i=-1;i<=1;i++)cord(hand,brown,.098,[[s*.23,i*.19,.15],[0,i*.19,.38],[-s*.25,i*.19,.26,.053]],7,shell);
    const thigh=joint(root,'thigh'),shin=joint(root,'greave'),foot=joint(root,s<0?'right foot':'left foot');
    oval(thigh,dark,0,-.57,0,.475,.71,.5);
    for(let i=0;i<3;i++){
      const y=-.37-i*.238,w=.58-i*.038;
      plate(thigh,brown,[[y,w,w],[y+.06,w+.02,w+.02],[y+.31,w*.86,w*.84]]);
      band(thigh,edge,y,w,w,.027);
      for(const j of [-1,1])cord(thigh,red,.042,[[j*.18,y,w*.89],[j*.14,y+.12,w+.03],[j*.18,y+.26,w*.76]]);
    }
    plate(shin,dark,[[-1,.2,.19],[-.72,.27,.26,-.06],[-.26,.43,.45,-.08],[0,.395,.39],[.19,.1,.12]]);
    oval(shin,brown,0,0,.23,.39,.36,.32);
    for(let i=0;i<3;i++)cord(shin,edge,.117,[[s*(.33-i*.045),-.25-i*.24,-.07],[s*(.74-i*.1),-.05-i*.26,-.26,.003]]);
    oval(foot,dark,0,.27,.1,.38,.26,.6);
    for(let i=-1;i<=1;i++)cord(foot,brown,.137,[[i*.17,.23,.3],[i*.32,.23,.74,.119],[i*.37,.106,.96,.066],[i*.33,.018,1,.002]],8,shell);
    cord(foot,edge,.11,[[0,.28,-.25],[0,.12,-.65,.003]]);
    sides.push({s,jaw,cape,fan,small,arm,fore,hand,pauldron,thigh,shin,foot});
  }
  const lamp=joint(root,'firefly cage'), flies=[];
  oval(lamp,0xff942a,0,0,0,.585,.79,.585,light,16,10);
  for(const j of [-1,1]){
    band(lamp,dark,j*.675,.37,.37,.079);
    band(lamp,edge,j*.545,.45,.45,.03);
    cord(lamp,dark,.047,[[j*.32,.68,0],[j*.31,1.08,0],[0,1.23,0]]);
  }
  for(let i=0;i<10;i++){
    const a=tau*i/10,line=[];
    for(let j=-3;j<=3;j++){
      const r=.59*cos(j*.36);
      line.push([r*cos(a),.79*sin(j*.36),r*sin(a)]);
    }
    cord(lamp,0x612e1a,.025,line,4);
  }
  cord(lamp,red,.089,[[0,-.68,0],[0,-1,0,.048],[0,-1.34,0,.146]]);
  for(let i=0;i<9;i++){
    const fly=joint(lamp,'firefly');flies.push(fly);
    oval(fly,white,0,0,0,.048,.058,.048,glow,6,4);
  }
  // Pole starts at the ferrule and points back through the fist.
  const shaft=joint(root,'bamboo'),netTip=joint(root,'hoop centre'),bag=joint(netTip,'bag');
  plate(shaft,straw,[[0,0,0],[0,.085,.085],[9,.109,.109],[9,0,0]],10,trim);
  for(let i=0;i<=12;i++)band(shaft,i%6?0x926325:red,.07+i*.737,.107,.107,i%6?.023:.048);
  loop(netTip,gold,.063,48,a=>[1.5*cos(a),0,1.5*sin(a)],8);
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    cord(netTip,red,.033,[[1.41*cos(a),.06,1.41*sin(a)],[1.5*cos(a),-.06,1.5*sin(a)],[1.57*cos(a),.06,1.57*sin(a)]]);
  }
  surface(bag,mesh,white,40,12,(x,z,k,v,a)=>{
    const r=1.5*sqrt(1-v*v)*(1+.072*v*sin(a*7+v*4));
    return [r*x+.34*v*v,2.67*v+.105*sin(9*a)*sin(PI*v),r*z+.38*v*v];
  });
  // Unravelled selvedge. Keep the loose ends on the bag side of the rim.
  for(let i=0;i<9;i++){
    const a=rand()*tau,x=cos(a),z=sin(a),l=.25+rand()*.53;
    cord(bag,white,.024,[[1.5*x,0,1.5*z],[1.61*x,l*.46,1.61*z],[1.7*x+.16,l,1.7*z,.004]],4);
  }
  // Local bind coordinates mean all bone inverses are identity.
  const skeleton=new T.Skeleton(bones,bones.map(()=>new T.Matrix4()));
  for(const [m,{p,c,uv,j,idx}] of batches){
    const geo=new T.BufferGeometry(),w=new Float32Array(j.length);
    for(let i=0;i<w.length;i+=4)w[i]=1;
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(j,4));
    geo.setAttribute('skinWeight',new T.BufferAttribute(w,4));
    geo.setIndex(idx);geo.computeVertexNormals();
    const part=new T.SkinnedMesh(geo,m);
    part.bind(skeleton,new T.Matrix4());part.frustumCulled=false;
    part.castShadow=!m.transparent;part.receiveShadow=m===shell;
    g.add(part);
  }
  batches.clear();

  const up=new V(0,1,0),down=new V(0,-1,0),dir=new V(),knee=new V(),hip=new V(),ankle=new V(),
    shoulder=new V(),elbow=new V(),grip=new V(),socket=shaft.position;
  // Separate feet from the shins so planting survives the torso's roll and pitch.
  function link(b,a,d){
    b.position.copy(a);
    const length=dir.subVectors(d,a).length();
    b.scale.y=length;
    b.quaternion.setFromUnitVectors(down,dir.normalize());
  }
  const amber=new T.Color(0xff7903),yellow=new T.Color(0xffed18),alarm=new T.Color(0xff1003);
  let state='walk',age=0,time=0,phase=0,motion=0,run=0,search=0,rear=0,
    wind=0,win=0,attack=0,alert=0,yaw=0,bank=0,vanish=0;
  function set(next){
    if(next!==state){state=next;age=0}
  }
  function update(dt,input){
    if(input?.state)set(input.state);
    time+=dt;age+=dt;
    const f=1-Math.exp(-dt*10),slow=1-Math.exp(-dt*5);
    const walking=state==='walk',chasing=state==='chase',striking=state==='swing';
    const speed=walking||chasing?max(0,input?.speed??(chasing?6.5:2.2)):0;
    const pace=clamp((speed-2.2)/4.3);
    run=mix(run,pace,f);motion=mix(motion,clamp(speed/1.5),f);
    search=mix(search,+(state==='look'),slow);
    rear=mix(rear,state==='spot'?1-.4*ease(.45,.9,age):0,f);
    win=mix(win,+(state==='caught'),f);
    alert=mix(alert,+(chasing||striking||state==='spot'),1-Math.exp(-dt*20));
    bank=mix(bank,max(-1,min(1,input?.turn??0)),slow);
    yaw=mix(yaw,max(-1.1,min(1,input?.look??0)),slow);
    vanish=state==='leave'?ease(0,2.5,age):mix(vanish,0,slow);
    root.scale.setScalar(max(.0001,1-vanish));root.visible=vanish<1;
    // Mesh siblings share the skeleton, so hide them too at the end.
    for(let i=1;i<g.children.length;i++)if(g.children[i].isSkinnedMesh)g.children[i].visible=root.visible;
    const old=phase;
    phase+=speed*dt/mix(2.9,4.85,pace);
    const landed=Math.floor(phase*2)!==Math.floor(old*2);
    phase%=1;
    const step=phase*tau,rock=sin(step)*motion,bounce=sin(2*step),jig=win*sin(time*17);
    wind=striking?ease(0,.21,age)*(1-ease(.21,.49,age)):mix(wind,0,f);
    attack=striking?ease(.19,.57,age)*(1-ease(.72,1.1,age)):mix(attack,0,f);
    const pitch=.06+.4*run+.54*search-.29*rear+.39*attack-.13*wind-.08*win;
    pelvis.position.set(-.17*rock+.14*bank,3.16-.16*run+.05*sin(time*2)
      +motion*(.075+.055*run)*(-bounce)+.23*rear-.24*attack+.096*jig,0);
    body.rotation.set(pitch,.115*rock-.12*attack,-.069*rock-.16*bank+.07*jig);
    head.rotation.set(.14-.46*pitch+.31*search+.08*sin(time*2.4),
      yaw+(.26*(1-alert)+.49*search)*sin(1.36*time)+.07*rock,.08*sin(time*1.9)+.13*jig);
    eyes.emissive.copy(amber).lerp(yellow,search).lerp(alarm,alert);
    for(let i=0;i<flies.length;i++){
      const a=i*2.4+time*(1+i*.15);
      flies[i].position.set(.36*cos(a),.44*sin(a*1.37),.36*sin(a));
    }
    // The rim pivots around its rear socket. At full extension it lies flat at z=4.
    const tilt=mix(.75+.21*win+.31*wind+.05*rock,0,attack);
    socket.set(mix(-4.36-.31*wind,0,attack),mix(5.24+.42*rock+2.55*win+1.33*wind+.56*rear+.2*jig,.075,attack),
      mix(5.2-.65*win+.32*rock,2.5,attack)+1.78*sin(PI*attack));
    netTip.position.copy(socket);netTip.position.y-=1.5*sin(tilt);netTip.position.z+=1.5*cos(tilt);
    netTip.rotation.x=tilt;
    grip.set(-2.61,4.44+.41*rock+.55*win+.32*rear+.23*wind,1.48+.52*run);
    dir.subVectors(grip,socket).normalize();shaft.quaternion.setFromUnitVectors(up,dir);
    grip.copy(socket).addScaledVector(dir,4.6);
    for(let i=0;i<2;i++){
      const {s,foot,thigh,shin,arm,fore,hand,pauldron,small,cape,fan,jaw}=sides[i];
      const p=(phase+i*.5)%1,t=(p-.5)*2;
      // Constant backwards speed in stance. Match the velocity at both ends of flight.
      const z=(.25-p+(p>.5?t*t*(3-2*t):0))*mix(2.9,4.85,run)*motion;
      foot.position.set(s*(.8+.08*run),p>.5?(.46+.36*run)*sin(PI*t)**2*motion:0,z);
      foot.rotation.y=s*.14;
      hip.copy(pelvis.position);hip.x+=s*.63;
      knee.lerpVectors(hip,foot.position,.5);knee.y+=.21;knee.z+=.6+.38*foot.position.y;knee.x+=s*.13;
      link(thigh,hip,knee);
      ankle.copy(foot.position);ankle.y+=.29;
      link(shin,knee,ankle);
      cape.rotation.set(.24+.21*run,-s*.23,s*(.14+.59*run+.12*rear+.026*sin(time*3)));
      fan.rotation.set(.27+.24*run,0,s*(.08+.31*run+.052*run*sin(time*29)));
      jaw.rotation.y=s*(.09+.11*sin(23*time)+.69*rear+.3*attack+.23*win);
      small.rotation.x=-.12+.19*sin(time*3+s)+.27*search*sin(time*8);
      pauldron.rotation.z=s*(.21+.11*run+.13*rear);
      shoulder.copy(pauldron.position).applyQuaternion(body.quaternion).add(pelvis.position);
      if(s<0)hand.position.copy(grip);
      else{
        hand.position.set(2.87+.16*rock,5.92+1.07*search+.46*rear-.37*rock+.18*jig,1.41+.88*search+.55*run);
        lamp.rotation.z=.1*rock+.06*sin(time*3);
        lamp.position.set(0,-1.23,0).applyQuaternion(lamp.quaternion).add(hand.position);
      }
      elbow.lerpVectors(shoulder,hand.position,.5);elbow.x+=s*.64;elbow.y-=.78;elbow.z-=.38;
      link(arm,shoulder,elbow);link(fore,elbow,hand.position);
    }
    gaze.updateWorldMatrix(true,false);eye.setFromMatrixPosition(gaze.matrixWorld);
    return +landed;
  }
  update(0);
  return {g,height:8.5,eye,lamp,netTip,update,set,m:{eyes,lamp:light}};
}
