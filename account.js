// Who is playing: nicknames, one set of records per person, codes for moving to another phone and for comparing records with friends.
// Everything stays in this browser; nothing is sent anywhere. A code is simply the record itself, written as letters.
import {KIND} from './bugs.js';
import {TITLE} from './gags.js';
const DEVICE=new Set(['Q','auto','bgm','P','T','users','friends','ev']),mem={};
const raw={get(k){try{const v=localStorage.getItem(k);if(v!==null)return v}catch{}return k in mem?mem[k]:null},set(k,v){mem[k]=v;try{localStorage.setItem(k,v)}catch{if(!store.no){store.no=true;store.fail?.()}}},del(k){delete mem[k];try{localStorage.removeItem(k)}catch{}}};
let U=null;const key=(k,id=U?.cur)=>DEVICE.has(k)||!id?'sayama.'+k:`sayama.u.${id}.${k}`;
export const store={get(k,d,id){try{return JSON.parse(raw.get(key(k,id)))??d}catch{return d}},set(k,v,id){raw.set(key(k,id),JSON.stringify(v))}};
export const COLOR=[['えんじ','#ab2633','#284236'],['藍','#24508a','#6b4a34'],['若草','#4f8a3a','#54422f'],['山吹','#e0a21b','#27405c'],['桜','#e07f9c','#5b5568'],['墨','#2b2b30','#8a2a34']];
const PERSONAL=['dex','mm','seen','best','obest','ch','cur','title','look','soft','missAll','help','page','day','fly','clap','ten','rally','tl','tk','tb','ttip','naka','smile'];
// the order of these lists is part of the code format: only ever add at the end
const PLACE=['101号館','102号館','105号館','アクアアリーナ','野球場','食堂','100号館','陸上競技場','バス停','ペガサス像','テニスコート','中庭','大隈重信像'],KID=KIND.map(k=>k.id),TID=Object.keys(TITLE);
export const clean=s=>[...String(s??'').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}*<>&]/gu,'').replace(/\s+/g,' ').trim()].slice(0,8).join('');
const num=(v,m=999999)=>{v=Math.floor(+v);return v>0?Math.min(v,m):0},obj=v=>v&&typeof v=='object'&&!Array.isArray(v)?v:{},okId=i=>/^[a-z0-9]{4,12}$/.test(i||'');
const good=u=>u&&okId(u.id)&&clean(u.n);
{const u=obj(store.get('users',{}));U={cur:null,list:(Array.isArray(u.list)?u.list:[]).filter(good).map(u=>({id:u.id,n:clean(u.n),c:num(u.c,COLOR.length-1)}))};U.cur=U.list.some(q=>q.id==u.cur)?u.cur:U.list[0]?.id||null}
const keep=()=>raw.set('sayama.users',JSON.stringify(U)),newId=()=>{let s='';for(const b of crypto.getRandomValues(new Uint8Array(8)))s+=(b%36).toString(36);return s};
// ---- codes
const sum=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return(h%1679616).toString(36).padStart(4,'0')};
const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),un64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
const pack=(t,a)=>{const s=b64(JSON.stringify(a));return`SY${t}1${s}${sum(t+s)}`},nums=a=>{let n=a.length;while(n&&!a[n-1])n--;return a.slice(0,n).map(v=>v?v.toString(36):'').join('.')},unnums=s=>String(s||'').split('.').map(v=>num(parseInt(v||'0',36)));
const stats=id=>{const d=obj(store.get('dex',{},id)),t=obj(store.get('title',{},id));return{b:num(store.get('best',0,id)),x:KID.filter(k=>num(d[k])).length,o:num(store.get('obest',0,id),99),t:TID.filter(k=>t[k]).length,ch:num(store.get('ch',0,id),7)}};
export const acct={get me(){return U.list.find(u=>u.id==U.cur)||null},get list(){return U.list},stats,
  // the first person on a device keeps what was already played there
  create(n,c){const u={id:newId(),n:clean(n),c:num(c,COLOR.length-1)},first=!U.list.length;if(first)for(const k of PERSONAL){const v=raw.get('sayama.'+k);if(v!=null)raw.set(`sayama.u.${u.id}.${k}`,v)}U.list.push(u);U.cur=u.id;keep();return u},
  get old(){return !U.list.length&&(num(store.get('ch',0))>0||Object.keys(obj(store.get('dex',{}))).length>0)},
  edit(n,c){const u=acct.me;u.n=clean(n)||u.n;u.c=num(c,COLOR.length-1);keep()},use(id){if(U.list.some(u=>u.id==id)){U.cur=id;keep()}},
  remove(id){U.list=U.list.filter(u=>u.id!=id);for(const k of PERSONAL)raw.del(`sayama.u.${id}.${k}`);if(!U.list.length)for(const k of PERSONAL)raw.del('sayama.'+k);if(U.cur==id)U.cur=U.list[0]?.id||null;keep()},
  moveCode(){const u=acct.me,g=(k,d)=>store.get(k,d),d=obj(g('dex',{})),m=obj(g('mm',{})),t=obj(g('title',{})),s=g('seen',[]);return pack('T',[u.id,u.n,u.c,num(g('ch',0),7),num(g('best',0)),num(g('obest',0),99),num(g('soft',0)),num(g('missAll',0)),nums(TID.map(k=>t[k]?1:0)),nums(PLACE.map(p=>Array.isArray(s)&&s.includes(p)?1:0)),nums(KID.map(k=>num(d[k]))),nums(KID.map(k=>num((m[k]||0)*10)))])},
  recordCode(){const u=acct.me,s=stats(u.id);return pack('R',[u.id,u.n,u.c,s.b,s.x,s.o,s.t])},
  // returns {ok,type,name} ; records of friends go to the board, a moving code becomes an account on this device
  read(text){for(const s of[String(text),String(text).replace(/\s+/g,'')]){const m=/SY([TR])1([A-Za-z0-9_-]{12,2400})/.exec(s);if(!m)continue;const body=m[2].slice(0,-4);if(sum(m[1]+body)!=m[2].slice(-4))continue;let a;try{a=JSON.parse(un64(body))}catch{continue}if(!Array.isArray(a)||!okId(a[0])||!clean(a[1]))continue;
      const id=a[0],n=clean(a[1]),c=num(a[2],COLOR.length-1);
      if(m[1]=='R'){if(U.list.some(u=>u.id==id))return{ok:true,type:'own',name:n};const F=acct.friends.filter(f=>f.id!=id);F.push({id,n,c,b:num(a[3]),x:num(a[4],KID.length),o:num(a[5],99),t:num(a[6],TID.length)});store.set('friends',F.slice(-60));return{ok:true,type:'record',name:n}}
      const fresh=!U.list.some(u=>u.id==id);if(fresh)U.list.push({id,n,c});const mx=(k,v)=>store.set(k,Math.max(num(store.get(k,0,id)),v),id);
      mx('ch',num(a[3],7));mx('best',num(a[4]));mx('obest',num(a[5],99));mx('soft',num(a[6]));mx('missAll',num(a[7]));store.set('help',1,id);
      const t=obj(store.get('title',{},id)),T=unnums(a[8]);TID.forEach((k,i)=>{if(T[i])t[k]=1});store.set('title',t,id);const s0=store.get('seen',[],id),S=new Set(Array.isArray(s0)?s0:[]),Z=unnums(a[9]);PLACE.forEach((p,i)=>{if(Z[i])S.add(p)});store.set('seen',[...S],id);
      const d=obj(store.get('dex',{},id)),q=obj(store.get('mm',{},id)),D=unnums(a[10]),M=unnums(a[11]);KIND.forEach((k,i)=>{if(!D[i])return;d[k.id]=Math.max(num(d[k.id]),D[i]);const z=Math.min((M[i]||0)/10,k.mm[1]*1.15);if(z>(q[k.id]||0))q[k.id]=z});store.set('dex',d,id);store.set('mm',q,id);
      U.cur=id;keep();return{ok:true,type:'move',name:n,fresh}}return{ok:false}},
  get friends(){const f=store.get('friends',[]);return(Array.isArray(f)?f:[]).filter(good).map(f=>({id:f.id,n:clean(f.n),c:num(f.c,COLOR.length-1),b:num(f.b),x:num(f.x),o:num(f.o),t:num(f.t)}))},drop(id){store.set('friends',acct.friends.filter(f=>f.id!=id))},
  board(k='b'){return[...U.list.map(u=>({...u,...stats(u.id),mine:u.id==U.cur,here:1})),...acct.friends.filter(f=>!U.list.some(u=>u.id==f.id))].sort((a,b)=>b[k]-a[k]||b.x-a.x)}};

// ---------- screens
const el=(t,c,x,p)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;p?.append(e);return e};
const css=`
#who [hidden],#acc [hidden]{display:none!important}.sheet2{grid-template-columns:minmax(0,1fr)}
input,textarea{-webkit-user-select:text!important;user-select:text!important;touch-action:auto}
#who .in{display:flex;gap:8px;margin:0 0 14px}#who input{flex:1;min-width:0;height:54px;padding:0 14px;border:0;border-bottom:3px solid #8a2436;border-radius:6px 6px 0 0;background:#fffaf0;color:#2b2418;font:600 22px/1 "Klee One","Zen Kaku Gothic New",cursive}#who input::placeholder{color:#75684f}
#who button.w,#acc button.w{min-height:44px;padding:0 14px;border:2px solid #2b241866;border-radius:8px;background:#0000;color:inherit;font-weight:700;font-size:15px}
#who .sw,#acc .sw{display:flex;gap:4px;margin:4px 0 16px -6px}#who .sw button{width:46px;height:46px;border-radius:50%;border:6px solid #0000;background-clip:padding-box;padding:0}#who .sw button[aria-pressed=true]{box-shadow:inset 0 0 0 3px #fff,0 0 0 2px #2b2418}
#who label{display:block;font-size:15px;color:#8a2436}#who p{font-size:15px;line-height:1.6;margin:10px 0 0}#who p.er{color:#a3182f;min-height:1.6em;margin:0 0 6px}#who .lk{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.sheet2 textarea,#acc textarea{display:block;width:100%;height:74px;margin:8px 0;padding:9px 11px;border:2px solid #2b241850;border-radius:8px;background:#fffaf0;color:#2b2418;font:500 16px/1.4 inherit;font-family:inherit;resize:none;word-break:break-all}
#acc>section{max-width:640px;background:#eee7d2;color:#1c2a20;border-radius:12px;padding:15px 16px 16px;margin:0 0 12px}#acc h2{margin:0 0 8px;font-size:19px;font-weight:900}#acc p{margin:0 0 9px;font-size:15px}
.nmd{display:flex;align-items:center;gap:10px;font-weight:900}.dot{flex:none;width:18px;height:18px;border-radius:50%;display:inline-block}
#acc .big{font-size:28px;margin:0 0 6px}#acc dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(86px,1fr));gap:8px 12px;margin:0 0 14px}#acc dt{font-size:13px;font-weight:700}#acc dd{margin:0;font-size:22px;font-weight:900;line-height:1.2;font-variant-numeric:tabular-nums}
#acc table{width:100%;border-collapse:collapse;margin:0 0 12px;font-variant-numeric:tabular-nums}#acc th{font-size:13px;text-align:right;padding:4px 0}#acc th:nth-child(2),#acc td:nth-child(2){text-align:left}#acc td{border-top:1px solid #1c2a2030;padding:8px 0;text-align:right;font-weight:700;font-size:16px}#acc tr.me td{background:#ffd75e66}#acc th:last-child,#acc td:last-child{padding-right:8px}#acc td:first-child,#acc th:first-child{width:2em;text-align:center}
#acc .bt{display:flex;flex-wrap:wrap;gap:8px}#acc button.p{min-height:46px;padding:0 16px;border:0;border-radius:8px;background:#a02334;color:#fff;font-weight:900;font-size:16px}#acc .ms{min-height:1.5em;font-weight:700;margin:8px 0 0}#acc .ac{display:flex;justify-content:space-between;align-items:center;gap:10px;border-top:1px solid #1c2a2030;padding:8px 0}
#gWho{display:inline-flex;align-items:center;gap:9px;margin:0 0 12px;justify-self:start;max-width:100%}#gWho b{font-weight:900;font-size:17px}`;
const RND=['バス待ち名人','小手指の風','坂のぼり部','ひまな人','セミの友','2階の住人','空きコマ','網もち','次のバス','森の1限','所キャン初段','夕やけ係'];
export function accountUI({changed,opened,blip=()=>{}}){el('style','',css,document.head);
  const W=el('div','sheet2','',document.body);W.id='who';W.hidden=true;const S=el('div','sheet','',document.body);S.id='acc';S.hidden=true;
  const dot=(c,p)=>{const d=el('i','dot','',p);d.style.background=COLOR[c][1];return d};
  const dress=()=>{const b=document.getElementById('gWho'),u=acct.me;b.textContent='';if(u){dot(u.c,b);el('b','',u.n,b);el('span','','アカウント',b)}else el('b','','なまえ',b)};
  // the page of the notebook where the owner writes a name
  function name(mode='new'){return new Promise(res=>{const u=mode=='edit'?acct.me:null;W.textContent='';let c=u?.c??acct.list.length%COLOR.length;const d=el('div','','',W);el('h2','',mode=='edit'?'名前と色をかえる':'名前をきめよう！',d);
    const f=el('form','','',d),l=el('label','','ニックネーム（8文字まで）',f);l.htmlFor='nick';const r=el('div','in','',f),i=el('input','','',r);i.id='nick';i.maxLength=16;i.autocomplete='off';i.placeholder='なまえ';i.enterKeyHint='done';i.value=u?.n||'';const g=el('button','w','おまかせ',r);g.type='button';g.onclick=()=>{let n;do n=RND[Math.random()*RND.length|0];while(n==i.value);i.value=n;er.textContent='';blip(880,1320,.08,.06)};
    el('label','','帽子のリボンとリュックの色',f);const sw=el('div','sw','',f);COLOR.forEach(([n,q],k)=>{const b=el('button','','',sw);b.type='button';b.style.backgroundColor=q;b.setAttribute('aria-label',n);b.setAttribute('aria-pressed',k==c);b.onclick=()=>{c=k;[...sw.children].forEach((e,j)=>e.setAttribute('aria-pressed',j==k))}});
    const er=el('p','er','',f);er.setAttribute('role','alert');const go=el('button','go',mode=='edit'?'書きなおす':'この名前ではじめる',f);go.type='submit';
    if(mode!='edit'){el('p','',(acct.old?'いままでの記録は、この名前に引き継がれます。':'')+'物語の中でも、この名前で呼ばれます。記録はこの端末の中に保存されるので、本名でなくて大丈夫です。',f);}
    const lk=el('div','lk','',f),close=()=>{W.hidden=true;i.blur();dress()};if(mode!='edit'){const b=el('button','w','引き継ぎコードがある',lk);b.type='button';b.onclick=()=>{b.remove();const t=el('textarea','','',lk);t.placeholder='前の端末でコピーしたコードを貼る';t.setAttribute('aria-label','引き継ぎコード');const o=el('button','w','読みこむ',lk);o.type='button';o.onclick=()=>{const q=acct.read(t.value);if(q.ok&&q.type=='move'){close();changed();res(true)}else er.textContent=q.ok?'これは記録コードです。引き継ぎコードを貼ってください。':'コードを読めませんでした。はじめから終わりまでコピーできているか、確かめてください。'}}}
    if(acct.me){const b=el('button','w','やめる',lk);b.type='button';b.onclick=()=>{close();res(false)}}
    f.onsubmit=e=>{e.preventDefault();const n=clean(i.value);if(!n){er.textContent='ニックネームを1文字以上、書いてください。';i.focus();return}if(mode=='edit')acct.edit(n,c);else acct.create(n,c);close();blip(660,990,.12,.08);changed(mode);res(true)};W.hidden=false;W.scrollTop=0})}
  const copy=async(t,box,ms,done)=>{let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{}box.hidden=false;box.value=t;if(!ok){box.focus();box.select();box.setSelectionRange(0,t.length);try{ok=document.execCommand('copy')}catch{}}ms.textContent=ok?done:'下の文字を長押しして、コピーしてください。'};
  let by='b';function sheet(note=''){S.textContent='';const u=acct.me;if(!u){name();return}const h=el('header','','',S);el('h1','','アカウント',h);const x=el('button','op','閉じる',h);x.onclick=()=>{S.hidden=true};
    const s=stats(u.id),a=el('section','','',S),n=el('div','nmd big','',a);dot(u.c,n);el('span','',u.n,n);const dl=el('dl','','',a);for(const[k,v]of[['虫とり杯',s.b+'点'],['図鑑',`${s.x}/${KID.length}`],['称号',`${s.t}/${TID.length}`],['まゆ',s.o+'個'],['物語',s.ch>=7?'読了':`${s.ch}/7話`]]){const q=el('div','','',dl);el('dt','',k,q);el('dd','',v,q)}const e=el('button','w','名前と色をかえる',a);e.onclick=async()=>{await name('edit');sheet()};
    const b=el('section','','',S);el('h2','','みんなの記録',b);const t=el('table','','',b),tr=el('tr','','',t);for(const q of['','名前','虫とり杯','図鑑','まゆ'])el('th','',q,tr);const L=acct.board(by);L.forEach((r,i)=>{const w=el('tr',r.mine?'me':'','',t);el('td','',i+1,w);const m=el('div','nmd','',el('td','','',w));dot(r.c,m);el('span','',r.n,m);el('td','',r.b,w);el('td','',r.x,w);el('td','',r.o,w)});
    el('p','','友だちと記録コードを送りあうと、ここに並びます。相手の記録が伸びたら、新しいコードをもらって更新します。',b);const bt=el('div','bt','',b),c=el('button','p','自分の記録コードをコピー',bt),ms=el('p','ms',note,b),bx=el('textarea','','',b);bx.hidden=true;bx.readOnly=true;bx.setAttribute('aria-label','コピーする文字');ms.setAttribute('role','status');c.onclick=()=>copy(`「狭山の夏」${u.n}の記録　虫とり杯 ${s.b}点／図鑑 ${s.x}種／まゆ ${s.o}個\n${acct.recordCode()}`,bx,ms,'コピーしました。LINEなどに貼って送れます。');
    const inp=el('textarea','','',b);inp.placeholder='もらったコードをここに貼る';inp.setAttribute('aria-label','もらったコード');const rd=el('button','w','コードを読みこむ',b);rd.onclick=()=>{const q=acct.read(inp.value);if(!q.ok){ms.textContent='コードを読めませんでした。はじめから終わりまで貼ってあるか、確かめてください。';return}if(q.type=='move')changed();dress();sheet(q.type=='record'?`${q.name}さんの記録を並べました。`:q.type=='own'?'これは、この端末にあるアカウントの記録です。':`${q.name}さんの記録を引き継ぎました。`)};
    const d=el('section','','',S);el('h2','','この端末で遊ぶ人',d);for(const v of acct.list){const w=el('div','ac','',d),m=el('div','nmd','',w);dot(v.c,m);el('span','',v.n,m);if(v.id==u.id)el('span','','いま遊んでいる',w);else{const q=el('button','w','この人にかわる',w);q.onclick=()=>{acct.use(v.id);changed();dress();sheet()}}}const nw=el('button','w','別の人のアカウントを作る',d);nw.onclick=async()=>{if(await name())sheet()};
    const o=el('section','','',S);el('h2','','別の端末へ引き継ぐ',o);el('p','','引き継ぎコードには、図鑑、称号、物語の進みぐあいが全部入っています。新しい端末の最初の画面で貼ってください。人には渡さないでください。',o);const mv=el('button','p','引き継ぎコードをコピー',o),m2=el('p','ms','',o),b2=el('textarea','','',o);b2.hidden=true;b2.readOnly=true;b2.setAttribute('aria-label','引き継ぎコード');mv.onclick=()=>copy(acct.moveCode(),b2,m2,'コピーしました。メモなどに貼って保管できます。');
    const z=el('section','','',S);const rm=el('button','w',`${u.n}のアカウントを消す`,z);let sure=0;const zp=el('p','ms','',z);rm.onclick=()=>{if(!sure){sure=1;rm.textContent='本当に消す';zp.textContent='図鑑も物語の進みぐあいも消えます。引き継ぎコードがあれば、あとで戻せます。';return}acct.remove(u.id);S.hidden=true;changed();dress();if(!acct.me)name()};S.hidden=false;S.scrollTop=note?S.scrollTop:0;opened?.()}
  dress();return{name,sheet,dress}}
