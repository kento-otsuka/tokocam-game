// Playing against a friend. Each phone decides about the ball that is coming towards it: whether it is hit, missed or out.
// Only latest states travel, never streams, so a lost message is repaired by the next one.
import {Match,FOE,throwBall,ballAt} from './tmatch.js';
const num=(v,a,b,d=0)=>{v=+v;return Number.isFinite(v)?Math.max(a,Math.min(b,v)):d},r3=v=>Math.round(v*1000)/1000,now=()=>performance.now()/1000;
export const word=s=>String(s??'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,'').slice(0,8);
export const nick=s=>String(s??'').replace(/[\p{C}<>]/gu,'').trim().slice(0,10)||'あいて';
const roomOf=w=>'tm-'+[...w].map(c=>c.codePointAt(0).toString(16).padStart(4,'0')).join('').slice(0,44);
// ---- the wire. window.__tnet is a stand-in for tests
let ns;export async function room(){if(ns!==undefined)return ns;try{const u=window.__tnet?Promise.resolve(window.__tnet):import('./tpeer.js').then(m=>m.peerRoom);ns=u?await Promise.race([u,new Promise(r=>setTimeout(()=>r(null),12000))]):null}catch{ns=null}if(!ns){const v=null;ns=undefined;return v}return ns}
export async function connect(w,me){const N=await room();if(!N)throw{code:'none'};let R;try{R=await N.join(roomOf(w))}catch(e){throw{code:e?.code||'none'}}
  const born=Date.now(),mine={v:1,n:me.n,k:me.k,born};let foe=null,seen=0,dead=false,rtt=.12,last={t:0,at:0},sent=0,full=false;const L={get foe(){return foe},get rtt(){return rtt},get full(){return full},get gone(){return foe?now()-seen>6:false},get dead(){return dead},onfoe:null,ondata:null,first:null,
    send(o,force){const t=now();if(!force&&t-sent<.045)return;sent=t;R.presence({...mine,...o,t:r3(t),e:last.t?[last.t,r3(t-last.at)]:null}).catch(e=>{if(/revoked|not_granted|removed|disabled/.test(e?.code||''))dead=true})},
    close(){dead=true;for(const u of un)try{u()}catch{}try{R.leave()?.catch?.(()=>{})}catch{}}};
  // the two who came first play each other; anybody later is told that the court is taken
  const look=P=>{if(dead)return;const all=P.filter(p=>p.kind!='agent'&&p.presence&&p.presence.v===1).map(p=>({p,b:num(p.presence.born,0,9e15),k:String(p.peer)})).sort((a,b)=>a.b-b.b||(a.k<b.k?-1:1)),i=all.findIndex(q=>q.p.sameTab);full=i>1;if(i<0||full)return;const o=all[1-i];if(!o){if(foe){seen=Math.min(seen,now()-5)}return}
    const d=o.p.presence;if(!foe||foe.peer!=o.k){foe={peer:o.k,n:nick(d.n)};L.first=i==0;seen=now();last={t:0,at:0};L.onfoe?.(foe)}foe.n=nick(d.n);foe.k=String(d.k||'rental');const t=num(d.t,0,1e9);if(t!=last.t){last={t,at:now()};seen=now();if(Array.isArray(d.e)){const v=now()-num(d.e[0],0,1e9)-num(d.e[1],0,60);if(v>=0&&v<4)rtt+=(v-rtt)*.12}L.ondata?.(d)}};
  const un=[R.onPeers(c=>look(c.peers),()=>{dead=true})];L.send({},true);return L}
// ---- a match whose far side is moved by the other phone
const KI=new Set(['d','l','s','m','x','v','w']);
const flip=b=>{if(!b)return null;const q={x0:-num(b.x0,-9,9),z0:-num(b.z0,-1,17,12),h0:num(b.h0,.1,3,1),x1:-num(b.x1,-9,9),z1:-num(b.z1,-17,0,-9),T:num(b.T,.35,3,1),kind:KI.has(b.kind)?b.kind:'d',cv:-num(b.cv,-3,3),by:-1};return throwBall({x:q.x0,z:q.z0,h:q.h0},q.x1,q.z1,q.T,q.kind,q.cv)};
export class NetMatch extends Match{
  constructor(link,racket,round){super({foe:4,racket});this.o={...FOE[4],n:link.foe.n,to:2,sup:1,assist:.45};this.online=1;this.link=link;this.round=round;this.srv=link.first==(round%2==1)?0:1;this.op={...this.op,x:-1,z:-12.3};this.rx=null;this.q=0;this.got=0;this.out={};this.box=[]}
  pack(){const m=this.me,o=this.out;return{r:this.round,m:[r3(m.x),r3(m.z),r3(m.sp),r3(m.st),Math.round(this.pow[0]),m.type?1:0,this.toss==null?-1:r3(this.toss)],s:o.s||null,p:o.p||null,j:this.jo||null}}
  // a short word for the other player: only the newest one counts
  shout(i){this.jo=[(this.jo?.[0]||0)+1,i];this.link.send(this.pack(),true)}
  hear(d){if(d.r!==this.round)return;if(Array.isArray(d.j)){const c=num(d.j[0],0,9999)|0,i=num(d.j[1],0,5)|0;if(c>(this.ji||0)){this.ji=c;this.emit('shout',{i})}}if(Array.isArray(d.m)){const m=d.m;this.rx={x:-num(m[0],-7,7),z:-num(m[1],.5,16,12),sp:num(m[2],0,8),st:num(m[3],0,1,1),pw:num(m[4],0,100),type:!!m[5],toss:num(m[6],-1,2,-1)}}for(const k of[d.s,d.p])if(k&&Number.isInteger(k.q)&&k.q>this.got&&!this.box.some(b=>b.q==k.q))this.box.push(k);this.box.sort((a,b)=>a.q-b.q)}
  tick(d,I){this.slow=1;const r=this.rx,o=this.op;if(r){const px=o.x,k=Math.min(1,d*13);o.x+=(r.x-o.x)*k;o.z+=(r.z-o.z)*k;o.dx=o.x-px;o.sp=r.sp;o.st=r.st;this.pow[1]=r.pw}
    const b=this.box[0];if(b){const ready=b.k=='p'?this.state=='play':this.state=='serve'&&this.srv==1||this.state=='play'&&this.by==0;if(ready){this.box.shift();this.got=b.q;b.k=='p'?this.told(b):this.came(b);return}if(this.state=='wait'||this.state=='dead')this.wt=Math.min(this.wt,.05);else if((this.late=(this.late||0)+d)>2.5){this.box.shift();this.got=b.q;this.late=0}}else this.late=0;
    super.tick(d,I)}
  get heat(){return 1-Math.min(.40,this.rally*.016)}
  walk(p,x,z,d,v){if(p!=this.op)super.walk(p,x,z,d,v)}
  moveOp(){}
  think(){this.goal=null}
  setup(){const o={...this.op};super.setup();if(this.rx)Object.assign(this.op,{x:o.x,z:o.z})}
  serveTick(d,I){if(this.srv==0){super.serveTick(d,I);return}const t=this.rx?.toss??-1;if(t<0){this.st=Math.min(this.st+d,.3);this.tossed=0}else{this.st=.45+Math.min(1.15,t/.78)*.68;if(!this.tossed){this.tossed=1;this.emit('otoss')}}this.me.sp=0;const m=this.me;m.x=Math.max(-5.5,Math.min(5.5,m.x+(I.x||0)*d*3));m.z=Math.max(10.5,Math.min(14.6,m.z+(I.y||0)*d*3));if(I.up){this.upq=null;m.type=null;m.hold=0}}
  // our own shot leaves: tell the other side, and let it fly a little longer here so that the answer arrives in time
  shoot(by,b,o={}){super.shoot(by,b,o);if(by==0){this.stretch=b.T/(b.T+Math.min(.55,this.link.rtt));this.out.s={k:'s',q:this.next_(),b:{x0:r3(b.x0),z0:r3(b.z0),h0:r3(b.h0),x1:r3(b.x1),z1:r3(b.z1),T:r3(b.T),kind:b.kind,cv:r3(b.cv||0)},i:{just:!!o.just,sup:!!o.sup,smash:!!o.smash,serve:!!o.serve,weak:!!o.weak,counter:!!o.counter,pow:r3(o.pow||0),kind2:o.kind2||''}};this.link.send(this.pack(),true)}}
  next_(){return this.q=Math.max(this.q,this.got)+1}
  came(e){const b=flip(e.b);if(!b)return;const i=e.i||{};this.op.side=Math.sign(b.x0-this.op.x)||1;this.q=Math.max(this.q,e.q);this.shoot(1,b,{just:!!i.just,sup:!!i.sup,smash:!!i.smash,serve:!!i.serve,weak:!!i.weak,pow:num(i.pow,0,1.2),kind2:KI.has(i.kind2)?i.kind2:'d'})}
  judge(){if(this.by==1){super.judge();return}const b=this.b;if(!this.bounced&&this.now>=b.T){this.bounced=1;this.emit('bounce',{x:b.x1,z:b.z1,out:false,kind:b.kind})}if(this.now>9){this.now=9}}
  moveMe(d,I){if(this.by==0)this.now-=d*(1-(this.stretch||1));super.moveMe(d,I)}
  // only the side the ball came to may say how the point ended
  point(w,why){super.point(w,why);this.out.p={k:'p',q:this.next_(),w,why,pt:[...this.ev.at(-1).pt],gm:[...this.gm]};this.link.send(this.pack(),true)}
  told(e){const w=e.w===0?1:0,L=['アウト','ネット','サービスエース','きまった！','スマッシュ！','ナイスショット'],pt=e.pt||[],gm=e.gm||[];this.q=Math.max(this.q,e.q);
    // take over the other side's count, so both boards always agree
    this.gm=[num(gm[1],0,9)|0,num(gm[0],0,9)|0];this.pt=[num(pt[1],0,4)|0,num(pt[0],0,4)|0];const g=this.pt[w]>=4;if(g)this.gm[w]=Math.max(0,this.gm[w]-1);this.pt[w]=Math.max(0,this.pt[w]-1);super.point(w,L.includes(e.why)?e.why:'ナイスショット')}
}
