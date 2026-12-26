// Comic-style speech bubbles that hang from the speaker's head, choices, passing remarks and floating sounds.
import * as T from 'three';
const NS='http://www.w3.org/2000/svg',el=(t,c,p)=>{const e=document.createElement(t);if(c)e.className=c;p?.append(e);return e},svg=(t,p)=>{const e=document.createElementNS(NS,t);p?.append(e);return e};
const css=`
#talk{position:fixed;inset:0;z-index:3;pointer-events:none;overflow:hidden}
#talk.on{pointer-events:auto}
#bars i{position:fixed;left:0;right:0;height:0;background:#0b1511;transition:height .35s ease}#bars i:first-child{top:0}#bars i:last-child{bottom:0}
#talk.on #bars i{height:5.5vh}
.bub{position:absolute;left:0;top:0;color:#1a221d;font-weight:700;line-height:1.62;will-change:transform}
.bub svg{position:absolute;overflow:visible;pointer-events:none;filter:drop-shadow(0 3px 0 #0b151138)}
.bub .tx{position:relative;padding:15px 20px 14px;white-space:pre-wrap;word-break:normal;overflow-wrap:anywhere;line-break:strict}
.bub .tx s{text-decoration:none;opacity:0}.bub .tx s.v{opacity:1}
.bub .tx s.em{color:#a3182f;font-weight:900;font-size:1.13em}
.bub .nm{position:absolute;left:14px;top:-15px;padding:1px 11px;border-radius:5px;color:#fff;font-size:13px;font-weight:900;line-height:1.7;transform:rotate(-2deg);white-space:nowrap}
.bub .nx{position:absolute;right:13px;bottom:4px;width:0;height:0;border:6px solid #0000;border-top:9px solid #a3182f;border-bottom:0;opacity:0}
.bub.done .nx{opacity:1;animation:nx .7s infinite alternate ease-in-out}@keyframes nx{to{transform:translateY(4px)}}
.bub.pop{animation:pop .2s cubic-bezier(.2,1.6,.4,1)}@keyframes pop{from{scale:.72;opacity:0}}
.bub.shout .tx{font-weight:900;font-size:1.14em;padding:24px 34px 22px}.bub.shout .nm{left:26px;top:-9px}
.bub.shout.pop{animation:pop .2s cubic-bezier(.2,1.6,.4,1),shk .34s .1s}@keyframes shk{25%{translate:-5px 2px}50%{translate:5px -2px}75%{translate:-3px 1px}}
.bub.whis{color:#4b5a55}.bub.whis .tx{font-size:.92em}
.bub.note .tx{font-family:"Klee One","Zen Kaku Gothic New",cursive;padding:20px 26px}
.mini{position:absolute;left:0;top:0;transform-origin:0 0;background:#fffdf4;color:#1a221d;border:2px solid #1a221d;border-radius:14px;padding:4px 12px 5px;font-size:15px;font-weight:800;line-height:1.4;white-space:nowrap;opacity:0;transition:opacity .16s;will-change:transform}
.mini:after{content:"";position:absolute;left:50%;bottom:-8px;margin-left:-5px;border:5px solid #0000;border-top:8px solid #1a221d;border-bottom:0}.mini.v{opacity:1}
.ono{position:absolute;left:0;top:0;font-weight:900;color:#fff;-webkit-text-stroke:4px #12241b;paint-order:stroke fill;white-space:nowrap;opacity:0;transition:opacity .25s;letter-spacing:.02em}
#emo{position:absolute;left:0;top:0;font-weight:900;font-size:34px;line-height:1;opacity:0;color:#ffd75e;-webkit-text-stroke:6px #12241b;paint-order:stroke fill}
#emo.v{opacity:1;animation:emo .45s cubic-bezier(.2,1.9,.4,1)}@keyframes emo{from{scale:.2}}
#cho{position:absolute;left:50%;bottom:calc(5.5vh + 22px);transform:translateX(-50%);display:grid;gap:9px;width:min(88vw,430px)}
#cho button{pointer-events:auto;min-height:50px;padding:9px 18px;border:3px solid #1a221d;border-radius:12px;background:#fffdf4;color:#1a221d;font:900 17px/1.4 inherit;font-family:inherit;text-align:left;animation:pop .22s backwards}#cho button:nth-child(2){animation-delay:.06s}#cho button:nth-child(3){animation-delay:.12s}#cho button:active{background:#ffd75e}
#skip{position:absolute;right:12px;top:calc(5.5vh + 10px);min-height:40px;padding:0 14px;border:0;border-radius:20px;background:#0b1511a8;color:#fff;font:700 13px/1 inherit;font-family:inherit;display:none}#talk.on #skip{display:block;pointer-events:auto}
body.talking .hud,body.talking #pads,body.talking #bmenu,body.talking #aim{visibility:hidden}
@media(max-width:600px){.bub{font-size:16px}}
@media(prefers-reduced-motion:reduce){.bub.pop,.bub.shout.pop,#emo.v,#cho button{animation:none}}`;
export function talker({cam,blip}){
  el('style','',document.head).textContent=css;const box=el('div','',document.body);box.id='talk';const bars=el('div','',box);bars.id='bars';el('i','',bars);el('i','',bars);
  const emo=el('div','',box);emo.id='emo';const cho=el('div','',box);cho.id='cho';const skip=el('button','',box);skip.id='skip';skip.textContent='早送り';
  const V=new T.Vector3,at=(o,up)=>{if(o.isVector3)V.copy(o);else V.set(o.x,o.y,o.z);V.y+=up;const d=V.distanceTo(cam.position);V.project(cam);return{x:(V.x*.5+.5)*innerWidth,y:(-V.y*.5+.5)*innerHeight,f:V.z<1,d}};
  // ---- outline: a soft hand-inked loop, a jagged burst, a wavering whisper, or a sheet of paper
  const seed=n=>{const s=Math.sin(n*91.7)*4375.5;return s-Math.floor(s)};
  function draw(b,w,h,kind,tx){const{sv,p,q}=b,k=kind||'say';sv.setAttribute('width',w);sv.setAttribute('height',h);let d='';const tw=k=='shout'?17:11,bx=Math.max(34,Math.min(w-34,tx));
    if(k=='shout'){const n=2*Math.round((w+h)/34),P=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a),e=.42,X=Math.sign(c)*Math.abs(c)**e,Y=Math.sign(s)*Math.abs(s)**e,o=i%2?1.0+.05*seed(i):.88;P.push([w/2+X*w/2*o*1.02,h/2+Y*h/2*(i%2?1.06:.84)])}d='M'+P.map(v=>v.map(z=>z.toFixed(1)).join(' ')).join('L')+'Z'}
    else if(k=='note')d=`M2 5L${w-3} 0L${w} ${h-4}L4 ${h}Z`;
    else{const r=Math.min(24,h/2),j=2.2;d=`M${r} ${j}Q${w/2} ${-j} ${w-r} ${1}Q${w+1} 0 ${w} ${r}Q${w+j} ${h/2} ${w-1} ${h-r}Q${w} ${h+1} ${w-r} ${h}Q${w/2} ${h+j} ${r} ${h-1}Q0 ${h} 1 ${h-r}Q${-j} ${h/2} 0 ${r}Q0 0 ${r} ${j}Z`}
    p.setAttribute('d',d);p.setAttribute('fill',k=='note'?'#f3e7c4':'#fffdf4');p.setAttribute('stroke','#1a221d');p.setAttribute('stroke-width',k=='shout'?3.6:k=='note'?1.4:2.8);p.setAttribute('stroke-linejoin','round');p.setAttribute('stroke-dasharray',k=='whis'?'7 5':'none');
    b.tail=(X,Y)=>{if(k=='note'||k=='think'&&0){q.setAttribute('d','');return}const y0=h-(k=='shout'?h*.10:1.5),dx=Math.max(-w*.6,Math.min(w*.6,X-bx)),L=Math.max(12,Math.min(46,Y-h)),ex=bx+dx*Math.min(1,L/Math.max(20,Y-h));q.setAttribute('d',`M${bx-tw} ${y0}Q${bx-tw*.2} ${h+L*.55} ${ex} ${h+L}Q${bx+tw*.9} ${h+L*.42} ${bx+tw} ${y0}`)};q.setAttribute('fill','#fffdf4');q.setAttribute('stroke','#1a221d');q.setAttribute('stroke-width',p.getAttribute('stroke-width'));q.setAttribute('stroke-linejoin','round');q.setAttribute('stroke-dasharray',k=='whis'?'7 5':'none')}
  let cur=null,fast=false,auto=false;
  // everything of the interface that is showing now, as boxes; read a few times a second only
  let mT=0,walls=[],tw=false;const measure=()=>[...document.querySelectorAll('#bmenu,#score,#task,#mini,#place,#goal,#tip,#toast.on,#md,#got,#stick,.pad,#ten>*,#slip,#cb')].map(e=>{const r=e.getBoundingClientRect(),c=r.width&&getComputedStyle(e);return c&&c.visibility!='hidden'&&(+c.opacity>.05||e.id=='toast')&&r.width*r.height<innerWidth*innerHeight*.45?{l:r.left,r:r.right,t:r.top,b:r.bottom}:null}).filter(Boolean);
  const place=b=>{const s=at(b.who.head3?b.who.head3():b.who,b.who.head3?.2:0),m=10,W=b.w,H=b.h,top=innerHeight*.055+24;let x=b.who.screen?innerWidth/2-W/2:s.f?s.x-W*.46:innerWidth/2-W/2,y=b.who.screen?innerHeight*.30-H/2:s.f?s.y-H-34:innerHeight*.3;x=Math.max(m,Math.min(innerWidth-W-m,x));const sk=skip.offsetWidth?skip.getBoundingClientRect():null,ct=cho.children.length?cho.getBoundingClientRect().top-16:innerHeight*.72;y=Math.max(top,Math.min(ct-H,y));if(sk&&x+W>sk.left-8&&y-18<sk.bottom&&y+H>sk.top)y=Math.max(y,Math.min(sk.bottom+22,Math.max(top,ct-H)));b.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;if(b.who.screen||!s.f)b.q.setAttribute('d','');else b.tail(s.x-x,s.y-y)};
  // ---- one line of dialogue; *words* are stressed. Resolves when the reader taps on
  function say(who,text,o={}){return new Promise(res=>{close();document.body.classList.add('talking');box.classList.add('on');const k=o.kind||(/^！|！！$/.test(text)?'shout':''),e=el('div','bub pop '+k,box),sv=svg('svg',e),q=svg('path',sv),p=svg('path',sv),t2=svg('path',sv);e.style.maxWidth=Math.min(innerWidth-28,o.kind=='note'?440:400)+'px';sv.style.left=sv.style.top=0;
      const tx=el('div','tx',e);let em=false;const L=[];for(const c of text){if(c=='*'){em=!em;continue}const s=el('s',em?'em':'',tx);s.textContent=c;L.push(s)}if(who.name&&k!='note'){const n=el('div','nm',e);n.textContent=who.name;n.style.background=who.color||'#24513a'}el('i','nx',e);
      const b={e,sv,p,q,who,L,i:0,t:0,text,k,res,o};b.w=e.offsetWidth;b.h=e.offsetHeight;draw(b,b.w,b.h,k,b.w*.46);p.setAttribute('d',p.getAttribute('d'));cur=b;
      // the tail is drawn over the outline and its own top edge is covered with the paper colour
      sv.append(p,q);place(b);if(o.emo)mark(who,o.emo);who.talk?.(true,o);if(auto){b.i=L.length;next()}})}
  function next(){const b=cur;if(!b||b.wait)return;if(b.i<b.L.length){b.i=b.L.length;b.L.forEach(s=>s.classList.add('v'));full(b);return}cur=null;b.who.talk?.(false);b.e.remove();if(!b.o.hold)idle.n=2;b.res()}
  const full=b=>{b.e.classList.add('done');b.who.talk?.(false,b.o)};
  const idle={n:0};const close=()=>{if(cur){cur.e.remove();cur.who.talk?.(false);cur=null}},end=()=>{close();cho.textContent='';box.classList.remove('on');document.body.classList.remove('talking');fast=false};
  function choose(L){return new Promise(res=>{if(auto){res(0);return}fast=false;cho.textContent='';L.forEach((t,i)=>{const b=el('button','',cho);b.textContent=t;b.onclick=e=>{e.stopPropagation();blip(880,1320,.09,.08);cho.textContent='';res(i)}})})}
  async function ask(who,text,L,o){const b=say(who,text,{...o,hold:1});if(cur){cur.wait=true;if(auto){const c=cur;cur=null;c.e.remove();return 0}}void b;while(cur&&cur.i<cur.L.length)await new Promise(r=>setTimeout(r,60));const i=await choose(L);close();idle.n=2;return i}
  box.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;if(cur?.wait){cur.i=cur.L.length;cur.L.forEach(s=>s.classList.add('v'));full(cur)}else next()});skip.onclick=()=>{fast=true};addEventListener('keydown',e=>{if(box.classList.contains('on')&&['Space','Enter','KeyE'].includes(e.code)){e.preventDefault();if(!e.repeat&&!cho.children.length)next()}});
  // ---- symbol above the head
  let eT=0,eW=null;function mark(who,c){emo.textContent=c;eW=who;eT=1.25;emo.classList.remove('v');void emo.offsetWidth;emo.classList.add('v');blip(c=='！'?1200:740,c=='！'?1800:620,.12,.07)}
  // ---- passing remarks and sounds, reusing a few elements
  const pool=[...Array(6)].map(()=>({e:el('div','mini',box),t:0})),onos=[...Array(4)].map(()=>({e:el('div','ono',box)}));
  const chat=(who,text,sec=2.6)=>{const p=pool.find(p=>p.who==who)||pool.find(p=>p.t<=0)||pool[0];p.who=who;p.t=sec;p.e.textContent=text;p.w=p.e.offsetWidth;p.h=p.e.offsetHeight};
  const sounds=L=>{onos.forEach((o,i)=>{const s=L[i];if(!s){o.e.style.opacity=0;return}const a=at(s,.35);if(!a.f||a.x<0||a.x>innerWidth||a.y<40){o.e.style.opacity=0;return}if(o.s!=s.text){o.e.textContent=o.s=s.text}const z=s.size||Math.max(.55,Math.min(1.25,7/Math.max(3,a.d)));o.e.style.opacity=s.a??.95;o.e.style.color=s.c||'#fff';o.e.style.transform=`translate(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px) translate(-50%,-100%) rotate(${(i%2?4:-5)}deg) scale(${z.toFixed(2)})`;o.e.style.fontSize='22px'})};
  let bt=0;
  function tick(dt){const b=cur;if(b){place(b);if(b.i<b.L.length){b.t+=dt*(fast?400:b.k=='whis'?17:27);let n=0;while(b.t>=1&&b.i<b.L.length){const c=b.L[b.i].textContent;b.L[b.i++].classList.add('v');b.t-=1;n=1;if(!fast){if('。！？'.includes(c))b.t-=6;else if('、…'.includes(c))b.t-=3.5}}if(n&&(bt-=1)<0){bt=1;const f=(b.who.pitch||320)*(1+.12*Math.sin(b.i*2.3));if(b.k!='note')blip(f,f*.94,.05,.035)}if(b.i>=b.L.length)full(b)}else if(fast&&!b.wait){b.f=(b.f||0)+dt;if(b.f>.12)next()}}
    else if(idle.n>0&&--idle.n==0&&!cho.children.length)end();
    if(eT>0){eT-=dt;if(eT<=0)emo.classList.remove('v');else{const s=at(eW.head3?eW.head3():eW,.34);emo.style.transform=`translate(${Math.max(22,Math.min(innerWidth-22,s.x)).toFixed(1)}px,${Math.max(innerHeight*.055+6,s.y-34).toFixed(1)}px) translate(-50%,0)`;emo.style.visibility=s.f?'':'hidden'}}
    if(pool.some(p=>p.t>0)){const tn=document.getElementById('toast').classList.contains('on');if((mT-=dt)<=0||tn!=tw){tw=tn;mT=.3;walls=measure()}const put=[...walls];
      for(const p of pool){if(p.t<=0)continue;p.t-=dt;p.s=at(p.who.head3?p.who.head3():p.who,.2);if(cur||p.t<=0||!p.s.f||p.s.d>34||p.s.x<-60||p.s.x>innerWidth+60){p.e.classList.remove('v');p.dy=p.s=null;if(p.t<=0)p.who=null}}
      // the nearest speaker chooses a place first; the rest go around what is already on the screen, or keep quiet
      for(const p of pool.filter(p=>p.t>0&&p.s).sort((a,b)=>a.s.d-b.s.d)){const s=p.s,z=Math.max(.86,Math.min(1.08,8/Math.max(4,s.d))),w=p.w*z,h=p.h*z,x=Math.max(5,Math.min(innerWidth-w-5,s.x-w/2)),y0=Math.max(8,s.y-h-12);let y=y0,hit;for(let i=0;i<9&&(hit=put.find(r=>x<r.r+4&&x+w>r.l-4&&y<r.b+5&&y+h+9>r.t-3));i++)y=(hit.t+hit.b)/2<innerHeight*.45&&!hit.say?hit.b+6:hit.t-h-13;
        if(hit||y<6||y+h>innerHeight-6||Math.abs(y-y0)>190){p.e.classList.remove('v');p.dy=null;continue}put.push({l:x,r:x+w,t:y,b:y+h+8,say:1});const d=y-y0;p.dy=p.dy==null?d:p.dy+(d-p.dy)*Math.min(1,dt*14);p.e.classList.add('v');p.e.style.transform=`translate(${x.toFixed(1)}px,${(y0+p.dy).toFixed(1)}px) scale(${z.toFixed(2)})`}}}
  return{say,ask,choose,chat,mark,sounds,tick,end,at,get busy(){return !!cur||cho.children.length>0||idle.n>0},set auto(v){auto=v},stop(){end();pool.forEach(p=>{p.t=0;p.e.classList.remove('v')});sounds([])}}}
