// How a tennis player moves. Feet are planted on the court and step when the body leaves them behind; hands are led to where the racket has to be,
// and shoulders, elbows, hips and knees follow from that. The same code moves us and every opponent.
import * as T from 'three';
const v3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ez=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const X=v3(),Z=v3(),M4=new T.Matrix4,d_=v3(),p_=v3(),u_=v3(),f_=v3(),y_=v3(),z_=v3(),qa=new T.Quaternion,qb=new T.Quaternion,qi=new T.Quaternion,UP=v3(0,1,0),RX=v3(1,0,0),RZ=v3(0,0,1);
const basis=(q,y,z)=>{X.crossVectors(y,z);if(X.lengthSq()<1e-6)X.set(1,0,0);X.normalize();Z.crossVectors(X,y).normalize();return q.setFromRotationMatrix(M4.makeBasis(X,y,Z))};
// two bones reach for a point; pole is the side the elbow or knee points to
function limb(a,b,l1,l2,t,pole,s){d_.copy(t).sub(a.position);const n=d_.length()||1e-3,L=clamp(n,Math.abs(l1-l2)+.03,l1+l2-.003);d_.multiplyScalar(1/n);const c=clamp((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1),k=Math.sqrt(1-c*c);p_.copy(pole).addScaledVector(d_,-pole.dot(d_));if(p_.lengthSq()<1e-5)p_.set(0,0,-s);p_.normalize();u_.copy(d_).multiplyScalar(c).addScaledVector(p_,k);f_.copy(d_).multiplyScalar(L).addScaledVector(u_,-l1).multiplyScalar(1/l2);
  y_.copy(u_).negate();z_.copy(p_).addScaledVector(u_,-p_.dot(u_)).normalize().multiplyScalar(-s);basis(a.quaternion,y_,z_);b.rotation.set(-s*Math.acos(clamp(f_.dot(u_),-1,1)),0,0);return n-L}
// ---- the strokes. Hand, racket direction and free hand: [towards the racket side, up, towards the net]; yaw turns the racket shoulder back; f leans forward
const READY={h:[.09,.95,.42],r:[-.46,.46,.76],o:[-.08,1.04,.52],yaw:.0,f:.17,c:.115};
const FH={ // unit turn, racket drops behind, meets the ball, finishes over the other shoulder
  back:{h:[.52,1.30,-.20],r:[.10,.93,-.30],o:[.10,1.24,.50],yaw:1.18,f:.10,c:.13},drop:{h:[.60,.84,-.26],r:[.30,-.30,-.90],o:[-.12,1.20,.52],yaw:.86,f:.12,c:.15},hit:{r:[.93,-.04,.22],o:[-.34,1.12,.24],yaw:.05,f:.12,c:.07},
  d:{h:[-.32,1.44,.24],r:[-.42,.30,-.86],o:[-.40,1.30,.26],yaw:-.72,f:.07,c:.05},l:{h:[.02,1.72,.36],r:[-.12,.98,-.10],o:[-.36,1.10,.20],yaw:-.22,f:-.04,c:.02},s:{h:[.10,.96,.62],r:[.62,.42,.55],o:[-.44,1.05,-.05],yaw:.10,f:.24,c:.15}};
const BH={two:1,back:{h:[-.42,1.12,-.16],r:[-.26,.74,-.60],yaw:-1.22,f:.12,c:.13},drop:{h:[-.50,.82,-.20],r:[-.42,-.28,-.86],yaw:-.92,f:.14,c:.15},hit:{r:[-.93,-.02,.24],yaw:-.16,f:.13,c:.07},
  d:{h:[.34,1.42,.26],r:[.48,.34,-.80],yaw:.62,f:.07,c:.05},l:{h:[-.05,1.62,.38],r:[.05,.98,-.12],yaw:.10,f:-.03,c:.02},s:{h:[-.10,.95,.60],r:[-.60,.45,.52],yaw:-.25,f:.24,c:.15}};
const SV={back:{h:[.44,1.36,-.20],r:[-.10,.98,.12],o:[-.22,1.92,.30],yaw:1.10,f:-.17,c:.17},drop:{h:[.34,1.62,-.22],r:[.15,-.86,-.46],o:[-.24,1.50,.34],yaw:.62,f:-.10,c:.06},hit:{r:[.10,.98,.16],o:[-.22,1.05,.20],yaw:-.05,f:.16,c:-.01},
  d:{h:[-.36,.74,.42],r:[-.42,-.72,-.42],o:[-.16,1.05,.10],yaw:-.80,f:.40,c:.12}};SV.l=SV.s=SV.d;
const VO={back:{h:[.40,1.22,.16],r:[.38,.90,.02],o:[-.16,1.20,.42],yaw:.45,f:.14,c:.14},drop:{h:[.42,1.16,.20],r:[.60,.74,.10],o:[-.2,1.18,.40],yaw:.30,f:.16,c:.13},hit:{r:[.84,.46,.24],o:[-.32,1.12,.2],yaw:.05,f:.20,c:.10},d:{h:[.22,1.05,.66],r:[.62,.55,.52],o:[-.34,1.1,.1],yaw:-.08,f:.22,c:.12}};VO.l=VO.s=VO.d;
const VB={back:{h:[-.26,1.24,.18],r:[-.30,.92,.05],o:[-.34,1.20,.10],yaw:-.85,f:.14,c:.14},drop:{h:[-.30,1.16,.24],r:[-.58,.76,.12],o:[-.36,1.14,.06],yaw:-.62,f:.16,c:.13},hit:{r:[-.84,.44,.26],o:[-.30,1.05,-.12],yaw:-.32,f:.20,c:.10},d:{h:[-.05,1.06,.62],r:[-.62,.52,.54],o:[-.36,1.0,-.16],yaw:-.20,f:.22,c:.12}};VB.l=VB.s=VB.d;
const KIT={fh:FH,bh:BH,sv:SV,sm:SV,vo:VO,vb:VB};
const cr=(a,b,c,d,t)=>{const u=t*t,w=u*t;return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*u+(3*b-a-3*c+d)*w)};

export function mover(m,{left=false,racket,scale=1}={}){
  const D=left?1:-1,arm=left?m.ra:m.la,off=left?m.la:m.ra,E=-arm[1].position.y,HN=.292,KN=-m.ll[1].position.y,AN=-m.lf.position.y,HP=m.ll[0].position,FY=HP.y-KN-AN,hand=new T.Group;hand.position.set(0,-HN,.012);arm[1].add(hand);if(racket)hand.add(racket);
  const S={s:0,k:'fh',end:'d',t:9,from:0,yaw:0,c:.05,f:.05,side:0,vx:0,vz:0,hop:0,hopT:9,hh:.06,x:0,z:0,F:1,on:false,look:v3(0,1.2,8),pose:0,ph:0,run:0,two:0,hp:v3(.1,1,.4).multiply(v3(D,1,1)),rd:v3(-.4*D,.7,.5),op:v3(-.1*D,1.1,.5)};
  const feet=[{l:m.ll,f:m.lf,s:-1},{l:m.rl,f:m.rf,s:1}].map(q=>({...q,x:0,z:0,y:0,yaw:0,p:1,fx:0,fz:0,fy:0,dur:.2,pit:0}));
  const H=v3(),R=v3(),O=v3(),N=v3(),t1=v3(),t2=v3(),B=v3(),C=v3(.8,1,.5),ball=v3(),Q=new T.Quaternion,Qi=new T.Quaternion;
  const api={S,hand,feet,
    reset(){for(const q of[m.lf,m.rf])q.rotation.set(0,0,0);S.on=false;hand.visible=false},
    // the ball has just been struck (or missed): run through and finish
    swing(k,end='d',hit=true){if(S.t>.16||hit){S.k=k;S.end=end;S.from=Math.max(1.6,Math.min(S.s,3));S.t=0;if(k=='sv'||k=='sm'){S.hopT=0;S.hh=.11}}},
    split(){if(S.hopT>.4&&S.t>.35){S.hopT=0;S.hh=.055}},
    // i: x,z on the court; F: -1 facing north, 1 facing south; left: seconds to contact; ball {x,z,h}; con: predicted contact; hold: racket is being drawn back
    update(dt,i){const F=i.F;if(!S.on){S.on=true;hand.visible=true;S.x=i.x;S.z=i.z;S.s=0;S.t=9;for(const q of feet){q.x=i.x+F*q.s*.2;q.z=i.z;q.p=1;q.yaw=0}}
      const step=Math.max(dt,1e-4),jump=Math.hypot(i.x-S.x,i.z-S.z);if(jump>.32)for(const q of feet){q.x+=i.x-S.x;q.z+=i.z-S.z}else if(dt>0){const k=Math.min(1,dt*13);S.vx+=(F*(i.x-S.x)/step-S.vx)*k;S.vz+=(F*(i.z-S.z)/step-S.vz)*k}S.x=i.x;S.z=i.z;S.ph+=dt;S.t+=dt;S.hopT+=dt;const v=Math.hypot(S.vx,S.vz),L=(x,z,h,o)=>o.set(F*(x-i.x),h,F*(z-i.z));
      if(i.ball){L(i.ball.x,i.ball.z,i.ball.h,ball);S.look.lerp(ball,Math.min(1,dt*18))}
      // ---- where in the stroke are we? 0 ready, 1 back, 2 drop, 3 contact, 4 finish, 5 ready
      if(i.st!=null)S.k=i.k;const play=i.left!=null&&(i.left<.85||i.hold);if(S.t<.95){const t=S.t;S.s=t<.045?mix(S.from,3,t/.045):t<.20?3+ez((t-.045)/.155*.5+.5)*2-1:t<.40?4:4+ez((t-.40)/.45);if(t>=.90){S.s=0;S.t=9}}
      else{if(play&&(S.s<.35||!S.k))S.k=i.k;else if(play&&i.k!=S.k&&S.s<1.3&&i.left>.18)S.k=i.k;let w=0;if(i.st!=null)w=i.st;else if(play){const l=i.left;w=l>.30?1:l>.12?1+(.30-l)/.18:2+clamp((.12-l)/.12,0,1)*.92;if(!i.hold)w=Math.min(w,l<-.1?0:.72)}S.s+=clamp(w-S.s,-dt*4.2,dt*(S.s<1?4.6:13))}
      const K=KIT[S.k]||FH,s=S.s,e=K[S.end]||K.d,keys=[READY,K.back,K.drop,K.hit,e,READY];
      // contact: the strings go to the ball
      if(i.con){L(i.con.x,i.con.z,i.con.h,C)}else if(!i.con&&S.t>.95)C.set(D*(K==BH?-.8:.8),1,.5);const hr=K.hit.r,un=C.x*D;const hu=clamp(un-hr[0]*.55,-.62,.62),hy=clamp(C.y-hr[1]*.55,.55,2.02),hz=clamp(C.z-hr[2]*.55,.02,.55),KH=[hu,hy,hz];
      const a=Math.min(4,Math.floor(s)),t=s-a,g=(q,n,j)=>{const w=n=='o'&&!q.o?'h':n;return q==K.hit&&w=='h'?KH[j]:q[w][j]},at=(n,j)=>cr(g(keys[Math.max(0,a-1)],n,j),g(keys[a],n,j),g(keys[a+1],n,j),g(keys[Math.min(5,a+2)],n,j),t),sc=n=>mix(keys[a][n],keys[a+1][n],ez(t));
      H.set(D*at('h',0),at('h',1),at('h',2));R.set(D*at('r',0),at('r',1),at('r',2)).normalize();O.set(D*at('o',0),at('o',1),at('o',2));const two=K.two&&s>.5&&s<4.6?ez((s<2?s-.5:4.6-s)*2.2):0;
      const act=clamp(s<1?s:s>4?5-s:1,0,1),rk=S.t<.95?60:30;
      // running: racket carried low, arms pump; walking between points: relaxed
      const run=ez((v-2.4)/2)*(1-act),calm=i.calm?1:0;S.run+=(run-S.run)*Math.min(1,dt*10);S.pose+=(calm-S.pose)*Math.min(1,dt*4);const sw=Math.sin((feet[0].p-feet[1].p)*1.6)*clamp(v/4,0,1),q0=(1-act);
      if(q0>0){H.lerp(t1.set(D*.30,.98,.26-D*sw*.26),S.run*.85);O.lerp(t1.set(-D*.30,1.04,.24+D*sw*.28),S.run*.95);R.lerp(t1.set(D*.25,.55,.75),S.run*.8).normalize();const r=S.pose*q0*(1-S.run);H.lerp(t1.set(D*.27,.80,.10-D*sw*.12),r);O.lerp(t1.set(-D*.26,.80,.08+D*sw*.14),r);R.lerp(t1.set(D*.12,-.35,.90),r).normalize()}
      if(i.cheer&&q0>.4){const b=.10*Math.max(0,Math.sin(S.ph*13));O.lerp(t1.set(-D*.30,1.50+b,.30),.95)}if(i.sad&&q0>.4){O.lerp(t1.set(-D*.24,.70,.06),.8)}
      if(i.holdBall){L(i.ball.x,i.ball.z,i.ball.h-.05,O)}else if(i.st!=null&&s<1.6&&S.k=='sv'&&s>.05)O.y=Math.max(O.y,Math.min(ball.y,1.9));
      const sm=Math.min(1,dt*rk);if(dt>0){S.hp.lerp(H,sm);S.rd.lerp(R,sm).normalize();S.op.lerp(O,sm)}
      // ---- trunk
      let yaw=sc('yaw'),lean=sc('f'),cr_=sc('c')*(1-S.pose*q0*.85);lean*=1-S.pose*q0*.8;const low=i.con&&act>.3?clamp(.95-i.con.h,0,.45)*.42:0;cr_+=low*act;const dir=Math.abs(S.vx)>.4||S.vz>.4?Math.atan2(S.vx,Math.max(.2,S.vz+.8)):0;const ty=D*yaw+dir*clamp((v-1.2)/2.4,0,1)*(1-act*.85)*.95;S.yaw+=(ty-S.yaw)*Math.min(1,dt*(S.t<.95?34:12));S.c+=(cr_-S.c)*Math.min(1,dt*14);S.f+=(lean+clamp(S.vz*.025,-.1,.12)-S.f)*Math.min(1,dt*14);
      const far=act>.5&&i.con&&S.t<.6?clamp((Math.abs(C.x)-.95)*.42,0,.42)*Math.sign(C.x):clamp(S.vx*.022,-.1,.1);S.side+=(far-S.side)*Math.min(1,dt*12);const hop=S.hopT<.24?S.hh*4*(S.hopT/.24)*(1-S.hopT/.24):0,bob=(1-act)*(1-S.run)*(1-S.pose)*.012*Math.sin(S.ph*9);
      const k=1/(m.g.scale.x||1);Q.setFromAxisAngle(RZ,-S.side).multiply(qa.setFromAxisAngle(RX,S.f)).multiply(qb.setFromAxisAngle(UP,S.yaw));m.body.quaternion.copy(Q);t1.set(0,HP.y*.98,0);t2.copy(t1).applyQuaternion(Q);
      // ---- feet: planted until the body has moved on
      const base=K==BH||K==VB?-1:1,wide=mix(.27,.13,Math.max(S.run*.8,S.pose*q0*.7))+(hop>0?.05:0),turn=act*(K==VO||K==VB?.6:1);const G_=ez((v-1.6)/1.4),TT=clamp(.66-.034*v,.44,.62),HT=TT*.165;let drop=0;feet.forEach((q,n)=>{const dom=q.s==D;let X_=q.s*wide,Z_=0;if(turn>0){const front=base>0?!dom:dom;const tx=front?(base>0?-D*.10:D*.06):q.s*.30,tz=front?.36:-.20;const wt=s>3?turn*(1-(s-3)*.35):turn;X_=mix(X_,tx,wt);Z_=mix(Z_,tz,wt)}const ld=v>.25?mix(.115,HT,G_):0;q.tx=X_+S.vx*ld;q.tz=Z_+S.vz*ld;q.lx=F*(q.x-i.x);q.lz=F*(q.z-i.z);q.er=Math.hypot(q.lx-q.tx,q.lz-q.tz)});
      const[f0,f1]=feet,ld2=v>.25?mix(.115,HT,G_):0;for(const[q,o]of f0.er>f1.er?[[f0,f1],[f1,f0]]:[[f1,f0],[f0,f1]]){const beh=v>.3?-((q.lx-q.tx+S.vx*ld2)*S.vx+(q.lz-q.tz+S.vz*ld2)*S.vz)/v:0,go=G_>.5?beh>v*HT*.92:q.er>(v>1?.16+.045*v:.12);if(q.p>=1&&(go&&(o.p>=1||G_>.5&&o.p>.70)||Math.hypot(q.lx,q.lz)>.58)){q.p=0;q.fx=q.x;q.fz=q.z;q.fy=q.yaw;q.dur=mix(clamp(.27-.030*v,.16,.27),TT*.64,G_)}}
      for(const q of feet){if(q.p<1){q.p=Math.min(1,q.p+dt/q.dur);if(q.p>=1&&v>2.2)api.step?.(q,v);const e=ez(q.p),wx=i.x+F*(q.tx+S.vx*q.dur*(1-q.p)),wz=i.z+F*(q.tz+S.vz*q.dur*(1-q.p));q.x=mix(q.fx,wx,e);q.z=mix(q.fz,wz,e);q.yaw=mix(q.fy,S.yaw*.75+q.s*.16,e);q.y=Math.sin(q.p*Math.PI)*(.05+.034*v);q.pit=Math.sin(Math.min(1,q.p*1.25)*Math.PI)*clamp(.18+.13*v,0,.8)}else{q.y=0;q.pit*=1-Math.min(1,dt*14)}
        q.v??=v3();q.v.set(F*(q.x-i.x)*k,FY+(q.y+hop)*k,F*(q.z-i.z)*k)}
      const place=c=>{B.set(t1.x-t2.x,t1.y-t2.y-c+(hop+bob)*k,t1.z-t2.z+0)};let c=S.c;for(let n=0;n<2;n++){place(c);drop=0;for(const q of feet){t2.copy(q.l[0].position).applyQuaternion(Q).add(B);const dy=t2.y-q.v.y,h=Math.hypot(t2.x-q.v.x,t2.z-q.v.z),mx=KN+AN-.006,ok=h<mx?Math.sqrt(mx*mx-h*h):.1;drop=Math.max(drop,dy-ok)}if(drop<=0)break;c+=Math.min(.07,drop);t2.copy(t1).applyQuaternion(Q)}
      t2.copy(t1).applyQuaternion(Q);place(c);m.body.position.copy(B);Qi.copy(Q).invert();const inB=(q,o)=>o.copy(q).sub(m.body.position).applyQuaternion(Qi);
      // ---- legs
      for(const q of feet){inB(q.v,t1);N.set(Math.sin(q.yaw)+q.s*.12,.0,Math.cos(q.yaw)).applyQuaternion(Qi);limb(q.l[0],q.l[1],KN,AN,t1,N,-1);qi.copy(q.l[0].quaternion).multiply(q.l[1].quaternion).invert();q.f.quaternion.copy(qi).multiply(Qi).multiply(qa.setFromAxisAngle(UP,q.yaw)).multiply(qb.setFromAxisAngle(RX,q.pit))}
      // ---- arms and racket
      const lk=k;t1.copy(S.hp).multiplyScalar(lk);inB(t1,H);N.set(D*.55,-.75,-.45);if(S.k=='sv'||S.k=='sm')N.lerp(t2.set(D*.95,.15,-.35),act*(s<3.2?1:0));limb(arm[0],arm[1],E,HN,H,N,1);qi.copy(arm[0].quaternion).multiply(arm[1].quaternion).invert();R.copy(S.rd).applyQuaternion(Qi).normalize();N.set(0,0,1).applyQuaternion(Qi);if(Math.abs(N.dot(R))>.9)N.set(D,0,0);hand.quaternion.copy(qi).multiply(basis(qa,R,N));
      if(two>0){t2.copy(S.rd).multiplyScalar(.13).add(S.hp);S.op.lerp(t2,two)}t1.copy(S.op).multiplyScalar(lk);inB(t1,O);N.set(-D*.55,-.75,-.40);limb(off[0],off[1],E,HN,O,N,1);
      // ---- eyes on the ball
      const l=S.look,hY=clamp(Math.atan2(l.x,Math.max(.05,l.z+.15))-S.yaw,-1.15,1.15),hP=clamp(-Math.atan2(l.y-1.55,Math.hypot(l.x,l.z)+.25),-.85,.55)-S.f*.7;m.head.quaternion.setFromAxisAngle(UP,hY*(1-S.pose*.6)).multiply(qa.setFromAxisAngle(RX,hP*(1-S.pose*.6)))}};
  hand.visible=false;return api}
