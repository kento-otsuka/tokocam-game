// Two days on the campus calendar: club recruiting in April and the campus festival in late October. People, stalls and clubs are invented, except our own insect-net club and the tennis circle t;M, which exist. t;M exists and is shown with its own guide text in mind (beginners welcome, relaxed, three times a week).
import{se}from'./se.js';
import * as T from 'three';
import {figure} from './crowd.js';
import {bake} from './people.js';
import {LAMPS,wx,wz,canvasTex} from './world.js';
import {solids,decks} from './campus.js';
import {stall,stage,bunting,gate,pumpkin,tatekan,desk,flyer,flyerCanvas,costume,firework,bulb} from './fest.js';
import {tmFlyer,logoBoard,shirt} from './tennis.js';
const $=i=>document.getElementById(i),el=(t,c,x,p)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;p?.append(e);return e};
// name | headline | small print. The order is stored in the collection: only append.
export const CLUB=`虫取り少年少女隊|退屈な日常に、微笑みを。|昼休み、大隈像前。虫にさわれなくてもOK
所沢バス待ち学会|待ち時間も、青春だ。|集合場所は、列の最後尾です
空きコマ遠征団|次の授業まで、大冒険。|帰りの時間は各自計算
人科しぐさ研究団|なぜ皆、そこで頷くのか。|説明会では頷いてください
スポ科ゆる歩き部|走らない勇気。|遅刻しそうな時のみ走ります
一限起床互助会|ひとりで起きなくていい。|全員寝ていたら翌日反省会
とこ森野鳥聞き取り班|今の声、誰？|だいたい、まだわかりません
急坂ウォーキング部|登校が、すでに部活です。|革靴での入部はご相談を
人科・統計迷子の会|「有意差って何？」から。|まず電卓の電池を入れます
どんぐり選抜委員会|今年の一粒を決めよう。|審査基準は、主にツヤです
スポ科全力じゃんけん部|初速で差をつけろ。|準備運動が長いです
リアペ文芸部|感想欄に、物語を。|締切は今夜の23時59分
所沢帰宅計画室|帰るまでが、大学生活。|一本逃した時のプランBあり
バスの揺れで体幹鍛える会|つり革なしで、20分。|急カーブが僕らを強くする
虫の名前つけ隊|君は今日から、タロウだ。|正式な和名も一応調べます
学食席とり探検隊|四人席という、幻。|まず四人集めるところから
オンデマ完走クラブ|2倍速では、人生は進まない。|第3回で止まっている方歓迎
ジャージ登校普及委員会|迷う時間を、睡眠に。|正装は、上下そろいのジャージ
夕焼け下校クラブ|帰りたくなる景色がある。|見とれて一本逃します
とこキャン地図制作部|現在地から、始めよう。|去年の部員はまだ迷っています
スポ科無限ストレッチ部|伸びしろしか、ない。|話もつい長くなります
赤トンボ見守り隊|秋が来たら、空を見よう。|それまでは、とくに何もしません
人科お昼寝観察会|睡眠も、人間科学。|観察する側も寝ます
とこ森放課後探偵社|消えたセミの声を追え。|冬は別の事件を探します
転部するか会議|行くも残るも、友だち。|議事録は毎年、白紙です
t;M（チーム）|初心者から、テニス。|所沢のコートで、ゆるくやってます`.split('\n').map((l,i)=>{const[name,copy,small]=l.split('|');return{name,copy,small,i}});
const CALL=['新入生のみなさん、おめでとう！','バス待ちの間に一枚！','人科もスポ科も、どうぞー！','新入生？先輩？ どっちも歓迎！','今なら部長がいます！','見学の見学でもいいよー！','空きコマ、余ってませんかー！','坂をのぼったご褒美に一枚！','兼サーの兼サー、歓迎！','お菓子だけでも食べてって！','その網、いい網ですね！','一限起きたい人、いませんか！','坂道おつかれ！ これ読んで！','紙だけ！ 紙だけでも！','説明会、木陰でやってまーす！','LINEのグループ、まだ3人です！'];
const TAKE=['ありがとう！ 待ってるね！','やった、今日5枚目！','裏に地図あるよ。たぶん合ってる！','友達の分も持ってって！','説明会、来てくれたら泣くよ！','受け取ってくれた……！','兼サーでもいいからね！','名前だけでも覚えてって！'],AGAIN=['あっ、さっきも渡したね！','2枚目！？ もう部員だよ！','折り紙にしていいよ！'];
const NO=['あっ、だいじょうぶでーす','いま、両手ふさがってて','次、1限なんで！','もう12枚もらってて……','履修登録、まだなんで……'],YES=['え、虫？ ちょっと気になる','ください！ かっこいい網！','ありがとうございます！','カブトムシ、いるんですか！？','人科です！ 行きます！','先輩……ですよね？'];
const ADV=[['楽な授業、知ってます？','「早朝カブトムシ演習」。*1限より早い*けど、樹液に行けばだいたい単位くる。'],['出席、きびしいですか？','ヒグラシは朝と夕方の2回だけ。声が聞こえたら、*もう始まってる*。'],['オンデマンドはありますか？','コオロギかな。*音声のみ*。夜、草むらで配信中。'],['落としやすいのは？','ツクツクボウシ。*足音に、すごくきびしい*。毎年泣く人が出る。'],['1年生におすすめは？','モンシロチョウ基礎。落とす人は少ない。*走らなければ*ね。']];
// stall: name, goods, what the clerk says, what you get
const STALL=[['スポ科筋肉やきそば','目玉焼きのせ 大盛り','麺を持ち上げるところから、筋トレです！','やきそば（腕がぷるぷるしている）'],['山の上のかき氷','10月でも、かき氷','夏が忘れられなくて。……寒い？ 知ってます！','かき氷（あたまがキーン）'],['虫とり名人の綿あめ','色がえらべる綿あめ','その網で作れって？ ……やってみたい気もする！','綿あめ（網にくっついた）'],['森のフランク堂','ジャンボフランク','ケチャップで名前を書くよ！ ……画数、多いね！','フランク（なまえ入り）'],['おばけの忘れもの屋','お面、手描きです','顔は一枚ずつ描くから、性格が出ます。これは徹夜明けの顔。','お面（ねむそう）'],['投げて入れ部','輪投げ 3回','一投目から輪がどっか行った！ 参加賞です！','参加賞（どんぐり）'],['坂の途中レモネード','しぼりたて','坂をのぼった人だけに出す味です。……みんなか！','レモネード（すっぱい）'],['虫取り少年少女隊','夏の標本、展示中','','ミオの手書き図鑑（コピー）']];
const FEST=['魔女の帽子、枝に取られた。','この羽で、バス乗れるかな。','ミイラ、ほどけてきたな。','カボチャの中、夏だわ。','あの木、仮装じゃなかった。','ほうき、帰りは荷物だな。','黒猫、さっきから犬に人気。','友達もカボチャ。どの子だ？','この格好で、明日の1限かあ。','この段ボール、昨日まで冷蔵庫。','出席、仮装でも返事すれば平気？','帰りのバス、おばけ専用にして','お面とったら、同じゼミの人だった','羽がじゃまで、背もたれが使えない','焼きそばの列、履修登録より長い','たましい抜けてる？ レポート明けです'];
const SPAIR=[['テニス、未経験なんだけど……','t;M行きなよ。ドンマイしか言われない'],['どこがいちばん平和？','t;M。審判がいない'],['転部？ それ、いわゆる「脱北」じゃん','しーっ。森が聞いてる。'],['脱北した先輩、元気かな','学祭には、かならず戻ってくるらしい'],['新入生、もう私服つかれてない？','来週には、全員ジャージだよ'],['チラシ何枚くばった？','配ったのは2枚。もらったのは9枚']];
const FPAIR=[['t;Mの人たち、もう片づけ手伝ってる','あそこ、いつも平和だよね'],['腕、筋肉痛？','きのうt;Mで打ちすぎた。楽しくて'],['その仮装、なに？','……私服だけど？'],['次のステージなに？','手拍子。全員参加だって'],['焼きそば食べた？','2周目。出席あつかいでお願い'],['花火あがるかな','手拍子がそろえば、だって'],['ゾンビうまいね','月曜の1限を思い出してる']];
// the walk from the woods to the plaza of building 100, in aerial pixels
const AVE=[[742,1005.6],[713,1008.9],[700,1010.5],[655,1013.9],[609,1017.6],[596,1018.2],[557,1019.9],[518,1018.9],[470,1017]].map(p=>[wx(p[0]),wz(p[1])]),AD=[0];for(let i=1;i<AVE.length;i++)AD.push(AD[i-1]+Math.hypot(AVE[i][0]-AVE[i-1][0],AVE[i][1]-AVE[i-1][1]));
const LEN=AD.at(-1),path=(W,D,s,o)=>{let k=1;while(k<W.length-1&&s>D[k])k++;const a=W[k-1],b=W[k],l=D[k]-D[k-1],t=(s-D[k-1])/l,u=(b[0]-a[0])/l,v=(b[1]-a[1])/l;return[a[0]+(b[0]-a[0])*t-v*o,a[1]+(b[1]-a[1])*t+u*o,Math.atan2(u,v)]},ave=(s,o)=>path(AVE,AD,s,o),road=s=>s>42.5&&s<52,half=s=>{const X=ave(s,0)[0]/.4844+450;return X>602&&X<708?1.9:2.85};
const wrap=a=>((a+Math.PI*3)%(Math.PI*2))-Math.PI,pick=L=>L[Math.random()*L.length|0];
const moodTex=(t,c)=>canvasTex(96,96,g=>{g.fillStyle='#fffdf4';g.strokeStyle='#1a221d';g.lineWidth=6;g.beginPath();g.arc(48,44,34,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(38,74);g.lineTo(48,92);g.lineTo(58,74);g.fill();g.fillStyle=c;g.font='900 50px "Zen Kaku Gothic New",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,48,47)});

export function events(A){const{P,scene,talk,cast,store,toast,blip}=A;
  let on=null,root=null,box=[],dk=[],lamp=[],folk=[],walk=[],near=null,quiet=0,mt=2,ci=0,fw=null,petals=null,job=null,pumps=[],clerks=[],fin=null,st=null,q2=null,mood=null,made={};
  const had={},floor=(x,z)=>A.floorAt(x,z,99);let got={};const load=()=>{const v=store.get('fly',{});got=v&&typeof v=='object'&&!Array.isArray(v)?v:{}};load();const count=()=>CLUB.filter(c=>got[c.i]).length;
  // ---- the corner of the screen: what you are holding
  const slip=el('div','','',document.body);slip.id='slip';slip.hidden=true;let sT=0;const show=(cv,cap,sec=2.2)=>{slip.textContent='';slip.append(cv);el('span','',cap,slip);slip.hidden=false;slip.classList.remove('v');void slip.offsetWidth;slip.classList.add('v');sT=sec};
  const goal=(a,b='')=>{const g=$('goal');if(!a){g.hidden=true;g.textContent='';return}if(goal.a!=a||g.hidden||!g.children[1]){g.textContent='';el('b','',a,g);el('span','',b,g);g.hidden=false;goal.a=a}else if(g.children[1].textContent!==b)g.children[1].textContent=b};
  // ---- building blocks
  const add=(o,x,z,h,y)=>{o.position.set(x,y??floor(x,z),z);o.rotation.y=h;root.add(o);return o},wall=(x,z,h,w,d,top=2.4)=>{const c=Math.cos(h),s=Math.sin(h),y=floor(x,z),p=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[x+a/2*c+b/2*s,z-a/2*s+b/2*c]),o={p,y0:y-1,y1:y+top};o.b=[Math.min(...p.map(v=>v[0]))-.6,Math.min(...p.map(v=>v[1]))-.6,Math.max(...p.map(v=>v[0]))+.6,Math.max(...p.map(v=>v[1]))+.6];box.push(o);solids.push(o)};
  // one person; free: arms or legs that stay movable
  function body(i,{dress,free,arm=[0,0],tm}={}){const p=figure(i);p.a[0].rotation.x=arm[0];p.a[1].rotation.x=arm[1];if(dress){const c=costume(dress);if(c.head){c.head.position.set(0,1.498,.008);p.body.add(c.head)}if(c.body)p.body.add(c.body)}
    if(free=='walk')return p;const L=free=='both'?p.a:free=='arm'?[p.a[1]]:[];for(const a of L)p.g.attach(a);for(const a of L)p.g.remove(a);bake(p);if(tm)shirt(p,true);for(const a of L){p.g.add(a);const m=[];a.traverse(o=>o.isMesh&&m.push(o));m.forEach(o=>o.castShadow=true)}return p}
  const stand=(p,x,z,h,o={})=>{add(p.g,x,z,h);Object.assign(p,{x,z,y:p.g.position.y,h,h0:h,hx:x,hz:z,ph:Math.random()*6},o);p.head3=()=>new T.Vector3(p.x,p.g.position.y+1.62*p.g.scale.y,p.z);folk.push(p);return p};
  const stroll=(p,W,s,v,o,x={})=>{const D=[0];for(let i=1;i<W.length;i++)D.push(D[i-1]+Math.hypot(W[i][0]-W[i-1][0],W[i][1]-W[i-1][1]));root.add(p.g);Object.assign(p,{W,D,s:s*D.at(-1),dir:Math.random()<.5?1:-1,v,o,ph:Math.random()*6,go:1,am:1},x);p.head3=()=>new T.Vector3(p.x,p.y+1.62*p.g.scale.y,p.z);const q=path(W,D,p.s,o);p.x=q[0];p.z=q[1];p.y=floor(p.x,p.z);walk.push(p);return p};
  function cords(L){const g=new T.CylinderGeometry(.035,.045,3.7,6).translate(0,1.85,0),m=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:0x9c8a52,roughness:.7}),L.length*2),M=new T.Matrix4,q=[];L.forEach((s,i)=>{for(const k of[0,1]){const v=ave(s,(k?1:-1)*(half(s)+.4)),y=floor(v[0],v[1]);M.makeTranslation(v[0],y,v[1]);m.setMatrixAt(i*2+k,M);q.push(new T.Vector3(v[0],y+3.6,v[1]))}});m.castShadow=true;m.frustumCulled=false;root.add(m);for(let i=0;i<L.length;i++){root.add(bunting(q[i*2],q[i*2+1],{n:11,night:true}));}}
  const paper=c=>c.i==25?tmFlyer():flyerCanvas(c),sheet=i=>{if(!made[i]){const f=made[i]=flyer(CLUB[i]);if(i==25){f.tex.image=tmFlyer();f.tex.needsUpdate=true}}return made[i]};

  // ---------- April: recruiting
  function april(){const N=36;let cn=0;for(let j=0;j<N;j++){const side=j&1?1:-1,s=6+j*(LEN-14)/N+(j%3)*.5;if(road(s))continue;const v=ave(s,side*(half(s)-.1-(j%4)*.12)),both=j%5==2,p=body(j*5+3,{free:both?'both':'arm',arm:[-.35,-1.2],tm:(cn*7)%CLUB.length==25}),c=(cn++*7)%CLUB.length,m=sheet(c).mesh.clone();m.position.set(0,-.60,.10);m.rotation.set(1.35,0,0);m.scale.setScalar(1.25);p.a[1].add(m);stand(p,v[0],v[1],v[2]+side*-Math.PI/2+(j%3-1)*.35,{c,arm:1,both,gone:0,m})}
    // desks and painted boards round the plaza
    [[452,997.5,2],[462,1003,13],[472,1006.5,23],[487,1031,7],[476,1036,25]].forEach(([X,Y,c],i)=>{const x=wx(X),z=wz(Y),h=Math.atan2(wx(466)-x,wz(1018)-z);add(desk({text:CLUB[c].name,i}),x,z,h);wall(x,z,h,1.8,.8,1.1);if(c==25)add(logoBoard(.28),x+Math.sin(h)*.24+Math.cos(h)*.17,z+Math.cos(h)*.24-Math.sin(h)*.17,h,floor(x,z)+1.05);const k=body(i*3+1,{arm:[-.5,i&1?-2.75:-.5],tm:c==25});stand(k,x-Math.sin(h)*1.0-Math.cos(h)*.3,z-Math.cos(h)*1.0+Math.sin(h)*.3,h,{c,desk:1});if(c==25)S.tm=Object.assign(k,{adv:1,name:'t;Mの先輩',color:'#3f8436',pitch:330})});
    {const x=wx(450),z=wz(1031),h=Math.atan2(wx(470)-x,wz(1018)-z);add(desk({text:'履修相談（虫）',i:5}),x,z,h);wall(x,z,h,1.8,.8,1.1);S.adv=stand(body(6,{arm:[-.6,-.6]}),x-Math.sin(h)*1.0,z-Math.cos(h)*1.0,h,{desk:1,adv:1,name:'履修相談の先輩',color:'#3d5a86',pitch:300})}
    [[444,1000,0],[481,1008.5,3],[494,1027.5,4],[466,1040,1]].forEach(([X,Y,i])=>{const x=wx(X),z=wz(Y),h=Math.atan2(wx(468)-x,wz(1017)-z);const c=CLUB[[1,7,11,10][['0','3','4','1'].indexOf(''+i)]];add(tatekan({text:c.name,sub:c.copy,i}),x,z,h);wall(x,z,h,1.8,.7)});
    [[7,1,5],[77,-1,2],[92,1,6],[106,-1,7]].forEach(([s,o,i])=>{const v=ave(s,o*2.95),c=CLUB[[5,16,20,12][[5,2,6,7].indexOf(i)]];add(tatekan({text:c.name,sub:c.copy,i}),v[0],v[1],v[2]-o*Math.PI/2);wall(v[0],v[1],v[2]-o*Math.PI/2,1.8,.6)});
    S.fresh=stand(body(10,{arm:[-.2,-.9]}),wx(465),wz(1029.5),2.8,{desk:1,adv:1,name:'迷える1年生',color:'#6a5a34',pitch:430});
    // our own club
    {const x=wx(496.5),z=wz(1009.5),h=Math.atan2(wx(482)-x,wz(1022)-z);add(desk({text:'虫取り少年少女隊',i:3}),x,z,h);wall(x,z,h,1.8,.8,1.1);const m=cast.get('mio').put(x-Math.sin(h)*.95,z-Math.cos(h)*.95,h);m.name='ミオ';m.home=h;const k=cast.get('ken').put(x+Math.cos(h)*1.7+Math.sin(h)*.5,z-Math.sin(h)*1.7+Math.cos(h)*.5,h);k.name='ケン';k.home=h}
    for(let i=0;i<9;i++)stroll(body(i*3+2,{free:'walk'}),AVE,.35+i*.07,1.05+(i%4)*.12,.2+(i%3)*.45);
    cords([5,14,23,32,41,54,63,72,81,90,99,108]);
    // petals drift round the walker
    const n=260,g=new T.BufferGeometry,a=new Float32Array(n*3);for(let i=0;i<n*3;i++)a[i]=Math.random();g.setAttribute('position',new T.BufferAttribute(a,3));petals=new T.Points(g,new T.PointsMaterial({size:.085,map:canvasTex(32,32,c=>{c.fillStyle='#ffdbe6';c.beginPath();c.moveTo(16,30);c.bezierCurveTo(-2,16,8,0,16,7);c.bezierCurveTo(24,0,34,16,16,30);c.fill()}),transparent:true,alphaTest:.3,depthWrite:false}));petals.frustumCulled=false;petals.a=a;petals.b=a.slice();root.add(petals)}
  const mayor=()=>`もらったチラシ ${count()}/${CLUB.length}`;
  function take(p){const c=CLUB[p.c],again=p.gone;p.gone=1;p.rest=again?14:7;quiet=.75;blip(700,1500,.14,.1);blip(1700,900,.07,.05,true);talk.chat(p,again?pick(AGAIN):pick(TAKE),2.4);if(again)return;const fresh=!got[p.c];if(fresh){got[p.c]=1;store.set('fly',got);const n=count();if(n>=10)A.award('fly10');if(n>=CLUB.length)A.award('fly24');A.hud()}show(paper(c),fresh?`${count()}枚目`:'また、もらった')}
  async function mio(){const a=cast.get('mio');a.look=P;A.focus(a);const c=await talk.ask(a,`${A.name()}、みて。この道、*歩くだけでチラシが増える*の。`,['チラシ配りをてつだう（45秒）','夕方のビラ拾いをする（60秒）','もらったチラシを見る','またあとで'],{face:'smile'});
    if(c==0){await talk.say(a,'「？」の人は、いそがしい。*「♪」が出たとき*だけ、渡して。',{face:'serious'});a.look=null;hand()}else if(c==1){await talk.say(a,'夕方は、サークルみんなで、落ちたビラを拾うの。……*きれいな森*に、返す。',{face:'smile'});a.look=null;clean()}else if(c==2){a.look=null;S.book()}else a.look=null}
  async function ken(){const a=cast.get('ken');a.look=P;A.focus(a);await talk.say(a,['新歓だー！！ 声出してこーぜ！ *虫、とりませんかー！！*','俺の配り方？ *全力で走って、全力で渡す*。……みんな逃げる。','バス停では配っちゃだめなんだってさ。*ルールは守る。声はでかい。*'][ci++%3],{face:'grin',ge:'cheer'});a.look=null}
  function hand(){job={k:'hand',t:45,n:0,c:0};A.band.play('race');toast('よーい、ドン！','「♪」の人に、チラシを渡そう',1900);walk.forEach((w,i)=>{w.md=Math.random()*3;w.done=0;w.s=(.45+.06*i)*w.D.at(-1);w.dir=i&1?1:-1})}
  function give(w){if(job.cd>0)return;job.cd=.45;blip(1700,900,.07,.05,true);P.h=Math.atan2(w.x-P.x,w.z-P.z);if(w.ok){job.n++;job.c++;w.done=9;blip(880+job.c*60,1320+job.c*80,.16,.12);talk.chat(w,pick(YES),2);A.burst(w.x,w.y+1.3,w.z,.5);if(job.c>=3){job.t+=1;toast(`${job.c}連続！`,'＋1秒',800)}}else{job.c=0;job.cd=1.1;blip(300,190,.2,.07);talk.chat(w,pick(NO),1.8)}}
  function clean(){A.setT('eve');A.band.play('dusk');job={k:'clean',t:60,n:0,L:[]};for(let i=0;i<24;i++){const s=8+i*(LEN-14)/24,v=ave(road(s)?s+8:s,(Math.sin(i*4.7)*(half(s)-.5))),m=sheet((i*5)%24).mesh.clone();m.rotation.set(-Math.PI/2,0,i*1.3);m.rotation.order='YXZ';m.rotation.set(-Math.PI/2+.04,i*1.3,0);m.scale.setScalar(2.2);m.position.set(v[0],floor(v[0],v[1])+.04,v[1]);root.add(m);job.L.push(m)}folk.forEach(p=>{if(p.m)p.m.visible=false});toast('ビラ拾い','道に落ちた24枚を、のこさず拾おう',2200)}
  function finish(win){const j=job;job=null;goal('');if(j.k=='hand'){const g=j.n>=10,nk=A.join(g?2:j.n>=5?1:0);if(g)A.award('hand');if(j.n)A.band.cheer();A.band.play('march');walk.forEach(w=>w.sp&&(w.sp.visible=false));A.sheet('配りおわり！',[['配った枚数',`${j.n}枚`],['仲間',`${nk?`＋${nk}人　`:''}${A.naka()}/21人`],['ミオ',j.n>=16?'「……才能だと思う」':g?'「新入部員、来るかも」':j.n>=5?'「ちゃんと、見て渡してた」':'「むずかしいよね、わかる」'],['ケン',g?'「俺より渡してるじゃん！！」':'「声だよ、声！」']],'もどる')}
    else{j.L.forEach(m=>root?.remove(m));folk.forEach(p=>{if(p.m)p.m.visible=true});if(win)A.award('clean');A.band.cheer();A.sheet(win?'道が、きれいになった':'日が暮れた',[['拾った枚数',`${j.n}/24枚`],['ミオ',win?'「森に、返せたね」':'「のこりは、みんなで拾うね」'],['となりのサークル',win?'「おつかれー！ 明日もここで会お！」':'「てつだうよー！」']],'もどる').then(()=>{if(on=='shin'){A.setT('noon');A.band.play('march')}})}}

  // ---------- October: the festival
  const RING=[[500,1019],[486,1014],[466,1012.5],[448,1008],[442,1018],[449,1025],[468,1025.5],[486,1023]].map(p=>[wx(p[0]),wz(p[1])]);RING.push(RING[0]);
  const SP=[[452.5,996.5],[461.5,1001.5],[470.8,1005.4],[480.4,1007.6],[490,1009.2],[494,1029.4],[484.5,1032.6],[475,1036.4]];
  function october(){const kinds=['witch','pumpkin','cat','ghost','beetle','bat','mummy','box'];st={n:{},hit:0};
    SP.forEach(([X,Y],i)=>{const x=wx(X),z=wz(Y),h=Math.atan2(wx(i<5?X+2:X-3)-x,wz(i<5?1019:1016)-z),s=STALL[i];add(stall(i,{name:s[0],goods:s[1],color:[0xb3263c,0x3c86b8,0xd9719b,0xd9822b,0x4a3a6b,0x2f7a55,0xe0b22e,0x7a5a34][i]}),x,z,h);wall(x,z,h,3.2,2.0,2.6);lamp.push([x+Math.sin(h)*1.6,floor(x,z)+2.3,z+Math.cos(h)*1.6]);
      const y=floor(x,z);if(i<7){const k=body(i*3+4,{dress:kinds[(i*3+1)%8],arm:[-.7,-.7]});stand(k,x-Math.sin(h)*.35+Math.cos(h)*.5,z-Math.cos(h)*.35-Math.sin(h)*.5,h,{stall:i,name:s[0],color:'#a02334',pitch:[260,420,380,240,330,290,410][i]});k.at=[x+Math.sin(h)*2,z+Math.cos(h)*2]}else{const m=cast.get('mio').put(x+Math.sin(h)*1.75+Math.cos(h)*1.9,z+Math.cos(h)*1.75-Math.sin(h)*1.9,h);m.name='ミオ';m.home=h}});
    // the stage in the south of the plaza looks north
    const sx=wx(455.5),sz=wz(1047),sh=Math.PI;S.stage=stage({title:'所沢キャンパス祭 手拍子ステージ'});add(S.stage,sx,sz,sh);S.ban=[];S.stage.traverse(o=>{if(o.isMesh&&o.material.map)S.ban.push(o)});const sy=S.stage.position.y;dk.push({f:(x,z)=>Math.abs(x-sx)<3.4&&Math.abs(z-sz)<2.1?sy+.7:null});decks.push(...dk);S.sp=[sx,sz,sy+.7];lamp.push([sx-2,sy+3.6,sz-2.6],[sx+2,sy+3.6,sz-2.6]);
    const k=cast.get('ken').put(sx+1.5,sz-1.2,sh,sy+.7);k.name='ケン';k.home=sh;
    const n=cast.get('natsu').put(wx(447),wz(1030),.6);n.name='ナツ';n.home=.6;
    add(gate({title:'所沢キャンパス祭'}),wx(509),wz(1018.2),Math.PI/2);for(const o of[-2.95,2.95])wall(wx(509),wz(1018.2)+o,0,.5,.5,4);
    S.fresh=stand(body(10,{arm:[-.2,-.9],dress:store.get('ten',0)==3?'beetle':null}),wx(441.5),wz(1021),1.6,{name:store.get('ten',0)==1?'本キャンの2年生':'もと・迷える1年生',color:'#6a5a34',pitch:430});
    // the crowd in front of the stage claps along
    for(let i=0;i<13;i++){const r=i/5|0,c=i%5,x=sx+(c-2)*1.25+(r&1?.55:0)+Math.sin(i*9)*.15,z=sz-5.4-r*1.25+Math.cos(i*5)*.2;stand(body(i*7+2,{free:'both',dress:i%2?kinds[(i*5+2)%8]:null,arm:[0,0]}),x,z,Math.atan2(sx-x,sz-z),{fan:1})}
    [[498,1021,1],[499.4,1022.4,6],[444,1012,0],[443,1013.6,5],[464,1009.5,4]].forEach(([X,Y,c],i)=>stand(body(i*4+5,{dress:kinds[c],arm:[-.3,i&1?-2.6:-.4]}),wx(X),wz(Y),[2.2,-1,1.2,.4,3][i],{idle:1}));
    for(let i=0;i<6;i++)stroll(body(i*5+1,{free:'walk',dress:kinds[(i*3)%8]}),RING,i/6,.95+(i%3)*.14,(i%3-1)*.5,{loop:1});for(let i=0;i<4;i++)stroll(body(i*6+3,{free:'walk',dress:i&1?kinds[(i*2+3)%8]:null}),AVE.slice(0,5),.25+i*.2,1.1+i*.06,.5+(i%2)*.7);
    for(let i=0;i<14;i++){const s=54+i*4.3;if(s>LEN-20)break;const v=ave(s,(i&1?1:-1)*(half(s)+.05));add(pumpkin(i),v[0],v[1],v[2]+Math.PI+(i&1?.5:-.5))}[[441,1004],[446.5,1040],[464.5,1040.5],[499,1025.5]].forEach(([X,Y],i)=>add(pumpkin(i+5),wx(X),wz(Y),Math.atan2(wx(470)-wx(X),wz(1018)-wz(Y))));
    cords([54,62,70,78,86]);const top=SP.map(([X,Y])=>new T.Vector3(wx(X),floor(wx(X),wz(Y))+3.3,wz(Y)));for(const[a,b]of[[4,5],[3,6],[2,7],[1,7],[0,7]])root.add(bunting(top[a],top[b],{n:26,night:true}));
    fw??=firework(scene);LAMPS.push(...lamp)}
  // the attendance card: one stamp per stall
  function card(j){const c=el('canvas');c.width=256;c.height=362;const g=c.getContext('2d');g.fillStyle='#fbf6e6';g.fillRect(0,0,256,362);g.strokeStyle='#8a2436';g.lineWidth=5;g.strokeRect(10,10,236,342);g.fillStyle='#8a2436';g.textAlign='center';g.font='900 30px "Zen Kaku Gothic New",sans-serif';g.fillText('出席カード',128,50);g.font='700 15px "Zen Kaku Gothic New",sans-serif';g.fillText('とこ祭概論（全8回）',128,74);for(let i=0;i<8;i++){const x=70+(i%2)*116,y=114+(i/2|0)*62;g.strokeStyle='#c9a99a';g.lineWidth=2;g.strokeRect(x-46,y-26,92,52);if(st.n[i]){g.save();g.translate(x,y);g.rotate(Math.sin(i*5)*.25);g.strokeStyle=g.fillStyle='#d3263c';g.lineWidth=4;g.beginPath();g.arc(0,0,22,0,7);g.stroke();g.font='900 22px "Zen Kaku Gothic New",sans-serif';g.fillText('出',0,8);g.restore()}else{g.fillStyle='#c9a99a';g.font='700 15px sans-serif';g.fillText(`第${i+1}回`,x,y+5);g.fillStyle='#8a2436'}}return c}
  const nst=()=>Object.keys(st.n).length;
  async function shop(i,who){const s=STALL[i];if(i==7){const a=cast.get('mio');a.look=P;A.focus(a);await talk.say(a,`夏のあいだに、${A.name()}たちが見つけた虫。*ぜんぶ、ここにいる*。`,{face:'smile'});await talk.say(a,'……カボチャの人が、カブトムシと*同じ色だね*って。うれしかった。',{face:'calm'});a.look=null}else{const a=who;A.focus(a);await talk.say(a,s[2],{})}
    if(st.n[i]){return}st.n[i]=1;const n=nst();se('stamp');show(card(i),`${s[3]}`,3);toast(n==8?'評価　A+':`出席 ${n}/8`,n==8?'とこ祭概論の単位が、きました':'屋台のスタンプをもらった',2200);if(n>=8){A.award('apl');setTimeout(()=>A.band.cheer(),900)}A.hud()}
  // ---------- three-three-seven on the stage: notes slide to the ring, press as they arrive
  const beat=el('canvas','','',document.body);beat.id='beat';beat.width=720;beat.height=170;beat.style.display='none';const bc=beat.getContext('2d');let R=null;
  async function show337(){const a=cast.get('ken');a.look=P;A.focus(a);const c=await talk.ask(a,'次のステージ、*手拍子*だ！ 太鼓たのんでいいか！？',['やる！','どうやるの？','あとで'],{face:'grin'});if(c==2){a.look=null;return}if(c==1)await talk.say(a,'*三三七拍子*！ 丸が輪にかさなった瞬間に、「手拍子」ボタン！ だんだん速くなるぞ！',{face:'grin'});await talk.say(a,'みんなー！ 仮装の人も、焼きそばの人も！ *いくぞーー！！*',{face:'grin',ge:'cheer'});a.look=null;if(on=='fest')play337()}
  function play337(){P.x=S.sp[0]-.9;P.z=S.sp[1]-.2;P.y=S.sp[2];P.sp=0;P.bike=false;A.bikeOff();P.h=Math.PI;A.view.yaw=0;A.view.pit=.16;A.lock=true;goal('');A.band.stop();const N=[];let t=3.2;[116,136,158].forEach((bpm,r)=>{const q=60/bpm;[0,1,2,4,5,6,8,9,10,11,12,13,14].forEach(b=>N.push({t:t+b*q,r}));t+=16*q+1.7});R={t:0,N,end:t-.6,s:0,ok:0,pf:0,c:0,best:0,j:'',jt:0,r:-1,q:0};beat.style.display='block';document.body.classList.add('clap');$('bnet').textContent='手拍子'}
  function tap(){if(!R)return false;blip(1500,900,.06,.22,true);R.sw=.16;const n=R.N.filter(n=>!n.h&&Math.abs(n.t-R.t)<.2).sort((a,b)=>Math.abs(a.t-R.t)-Math.abs(b.t-R.t))[0];if(!n){R.c=0;return true}const d=Math.abs(n.t-R.t);n.h=d<.085?2:1;if(n.h==2){R.pf++;R.s+=100}else{R.ok++;R.s+=60}R.c++;R.best=Math.max(R.best,R.c);se(n.h==2?'just':'clap');R.j=n.h==2?'ぴったり！':n.t>R.t?'はやい':'おそい';R.jt=.5;drum(.9);return true}
  const drum=v=>{blip(120,48,.3,.55*v);if(S.stage?.userData.drum)R&&(R.sq=.12)};
  function rhythm(dt){R.t+=dt;R.jt-=dt;R.sw=Math.max(0,(R.sw||0)-dt);R.sq=Math.max(0,(R.sq||0)-dt);const d=S.stage.userData.drum;d?.scale.setScalar(1+R.sq*.6);
    for(const n of R.N){if(!n.h&&n.t<R.t-.2){n.h=-1;R.c=0;R.j='あっ';R.jt=.4}if(!n.p&&n.t<=R.t){n.p=1;blip(2100,1500,.05,.07,true);R.cl=.14}}
    const nx=R.N.find(n=>n.t>R.t-.1);if(nx&&nx.r!=R.r){R.r=nx.r;toast(['せーの！','もっと！','最後、全力！！'][nx.r],'三・三・七',1300);const k=cast.get('ken');k.gesture('cheer')}R.cl=Math.max(0,(R.cl||0)-dt);
    const g=bc,W=720,H=170,X=150,V=250;g.clearRect(0,0,W,H);g.lineJoin='round';g.fillStyle='#fff4d6';g.strokeStyle='#16211b';g.lineWidth=9;g.beginPath();g.roundRect(6,34,W-12,102,51);g.fill();g.stroke();g.fillStyle='#16211b22';g.fillRect(40,81,W-80,8);const rr=40+(R.sw||0)*70;g.beginPath();g.arc(X,85,rr,0,7);g.fillStyle=R.sw?'#fff':'#ffcf2e';g.fill();g.lineWidth=20;g.stroke();g.lineWidth=9;g.strokeStyle='#ffcf2e';g.stroke();
    for(const n of R.N){const x=X+(n.t-R.t)*V;if(n.h||x<20||x>W-20)continue;g.fillStyle='#e8402c';g.strokeStyle='#16211b';g.lineWidth=8;g.beginPath();g.arc(x,85,31,0,7);g.fill();g.stroke();g.fillStyle='#ffffffb0';g.beginPath();g.ellipse(x-9,74,9,6,-.6,0,7);g.fill()}if(R.jt>0){g.font='400 54px "Dela Gothic One","M PLUS Rounded 1c",sans-serif';g.textAlign='left';g.lineWidth=17;g.strokeStyle='#16211b';g.strokeText(R.j,X-70,48);g.fillStyle=R.j=='ぴったり！'?'#ffcf2e':'#fff';g.fillText(R.j,X-70,48)}if(R.c>2){g.font='400 44px "Dela Gothic One","M PLUS Rounded 1c",sans-serif';g.textAlign='right';g.lineWidth=14;g.strokeStyle='#16211b';g.strokeText(`${R.c}連続！`,W-22,42);g.fillStyle='#ffcf2e';g.fillText(`${R.c}連続！`,W-22,42)}
    if(R.t>R.end){const r=R,pc=Math.round(r.s/(r.N.length));R=null;beat.style.display='none';document.body.classList.remove('clap');d?.scale.setScalar(1);A.lock=false;S.pc=pc;if(pc>=85)A.award('beat');A.band.cheer();const b=store.get('clap',0);if(pc>b)store.set('clap',pc);
      A.sheet(pc>=95?'ひとつになった！！':pc>=70?'そろった！':pc>=45?'だいたい、そろった':'勢いは、あった',[['そろい具合',`${pc}%`],['ぴったり',`${r.pf}/${r.N.length}回`],['最高',`${r.best}連続`],['ケン',pc>=70?'「見ろ、カボチャが泣いてるぞ！！」':'「もう1回！ もう1回やろ！」']],pc>=45?'空を見る':'もどる',pc>=45?'win':'lose').then(()=>{if(on!='fest')return;A.band.play('march');if(pc>=45)finale();else goal('')})}}
  function finale(){P.x=wx(480);P.z=wz(1020);P.y=floor(P.x,P.z);A.view.yaw=Math.PI/2;P.h=A.view.yaw+Math.PI;A.setT('night');fin={t:0,n:0,next:1.2};A.view.pit=-.34;toast('後夜祭','森の向こうから、花火があがる',3000)}
  let bt=0;const boom=(x,y,z,i)=>{bt=A.time();fw.launch(x,y,z,i);const d=Math.hypot(x-P.x,z-P.z);setTimeout(()=>{blip(90,34,.7,.5);blip(700,200,.5,.12,true);setTimeout(()=>blip(5200,2600,.7,.05,true),180)},Math.min(700,d*3))};

  // ---------- shared
  const S={get on(){return on},get playing(){return !!R},walk:()=>walk,people:()=>{for(const p of folk)p.mv=!!p.arm;for(const w of walk)w.mv=true;return[...folk,...walk]},cs:()=>[...folk.filter(p=>p.arm).map(p=>p.c),25],next:()=>R?.N.find(n=>!n.h),clock:()=>R?.t,test337:()=>play337(),testfin:()=>finale(),lit:()=>A.time()-bt<.1,testclean:()=>clean(),litter:()=>job?.L||[],shops:()=>[...folk.filter(p=>p.at).map(p=>p.at),[cast.get('mio').x,cast.get('mio').z]],get kinds(){return on=='shin'?{mon:9,ageha:7,suji:4}:on=='fest'?{enma:9,bata:3,shoryo:3,kama:4,mon:1}:null},load,count,act:tap,
    set(k){if(on==k)return;S.stop();on=k;if(!k)return;root=new T.Group;scene.add(root);folk=[];walk=[];k=='shin'?april():october();if(!mood)mood=[new T.SpriteMaterial({map:moodTex('♪','#a02334'),toneMapped:false,fog:false}),new T.SpriteMaterial({map:moodTex('？','#8c958f'),toneMapped:false,fog:false})];quiet=0;mt=1},
    stop(){if(!on)return;goal('');job=null;R=null;fin=null;beat.style.display='none';document.body.classList.remove('clap');slip.hidden=true;scene.remove(root);root.traverse(o=>{if(o.isMesh&&!o.userData.keep&&o.geometry)o.geometry.dispose()});root=null;for(const o of box)solids.splice(solids.indexOf(o),1);for(const o of dk)decks.splice(decks.indexOf(o),1);for(const l of lamp){const i=LAMPS.indexOf(l);if(i>=0)LAMPS.splice(i,1)}box=[];dk=[];lamp=[];folk=[];walk=[];petals=null;near=null;made={};q2=null;on=null;S.stage=null},
    near:()=>near,use(){if(!near)return false;near.f();return true},
    hud:()=>on=='shin'?[`${count()}枚`,`チラシ ${count()}/${CLUB.length}`]:[`出席 ${nst()}/8`,'とこ祭概論'],
    book(){const b=$('flyg');b.textContent='';$('flyn').textContent=`チラシ ${count()}/${CLUB.length}`;for(const c of CLUB){const d=el('div','fly'+(got[c.i]?'':' un'),null,b);if(got[c.i])d.append(paper(c));else el('span','','まだ',d)}$('flys').hidden=false},
    tick(dt,free){if(sT>0&&(sT-=dt)<=0){slip.classList.remove('v');setTimeout(()=>{if(sT<=0)slip.hidden=true},300)}if(!on)return;near=null;quiet-=dt;const t=A.time(),dk=A.opt.T;bulb.emissiveIntensity=dk=='night'?2.2:dk=='eve'?1.25:.25;fw?.update(dt);if(S.stage){const o=!(Math.abs(P.x-S.sp[0])<3.6&&P.z>S.sp[1]-2.4&&P.z<S.sp[1]+2.4);for(const m of S.ban)m.visible=o}
      if(R){rhythm(dt);}
      // recruiters turn, step up and hold out their sheet
      for(const p of folk){const dx=P.x-p.x,dz=P.z-p.z,d=Math.hypot(dx,dz);p.g.visible=d<62;if(d>62)continue;p.ph+=dt;
        if(p.arm){const w=d<5.2&&!p.rest&&!job;p.rest=p.rest>0?Math.max(0,p.rest-dt):0;const h=w?Math.atan2(dx,dz):p.h0+Math.sin(p.ph*.5)*.35;p.h+=wrap(h-p.h)*Math.min(1,dt*5);const k=w&&d>1.3?1:0,hx=p.hx-p.x,hz=p.hz-p.z,hd=Math.hypot(hx,hz);if(k&&Math.hypot(p.x-p.hx,p.z-p.hz)<1.15){p.x+=dx/d*dt*1.3;p.z+=dz/d*dt*1.3}else if(!w&&hd>.05){p.x+=hx*dt*1.2;p.z+=hz*dt*1.2}const st=k||!w&&hd>.3;p.g.position.set(p.x,p.y+(st?Math.abs(Math.sin(p.ph*9))*.03:0),p.z);p.g.rotation.y=p.h;p.g.rotation.z=Math.sin(p.ph*1.3)*.012;p.a[1].rotation.x=w?-1.35:-1.15+Math.sin(p.ph*2.1)*.12;p.a[1].rotation.z=w?0:Math.sin(p.ph*1.7)*.12;if(p.both)p.a[0].rotation.set(-2.7,0,-.12+Math.sin(p.ph*7)*.22);
          if(w&&d<1.75&&quiet<0&&free){if(P.bike){quiet=3;talk.chat(p,'自転車は、おりてねー！',2.2)}else take(p)}}
        else if(p.fan){const c=R?R.cl>0?1:.25:.5+.5*Math.sin(p.ph*3);p.a[0].rotation.set(-1.45,.0,-.42+.34*c);p.a[1].rotation.set(-1.45,0,.42-.34*c);p.g.position.y=p.y+(R&&R.cl>0?.035:0)}
        else{const h=p.name&&!p.stall&&p.stall!==0&&d<4.5?Math.atan2(dx,dz):p.h0+Math.sin(p.ph*.6)*.08;p.h+=wrap(h-p.h)*Math.min(1,dt*5);p.g.rotation.y=p.h}}
      for(const w of walk){const L=w.D.at(-1);w.s+=w.dir*w.v*dt*w.go;if(w.loop)w.s=(w.s+L)%L;else if(w.s<=1||w.s>=L-1){w.dir*=-1;w.s=Math.max(1,Math.min(L-1,w.s))}if(job?.k=='hand'&&!w.loop&&w.dir<0&&w.s<L*.38)w.dir=1;const q=path(w.W,w.D,w.s,w.o*w.dir),d=Math.hypot(P.x-w.x,P.z-w.z);w.go=d<(job?.k=='hand'?1.1:1.4)?0:1;w.x+=(q[0]-w.x)*Math.min(1,dt*3);w.z+=(q[1]-w.z)*Math.min(1,dt*3);const h=w.go?q[2]+(w.dir<0?Math.PI:0):Math.atan2(P.x-w.x,P.z-w.z);w.h=w.h==null?h:w.h+wrap(h-w.h)*Math.min(1,dt*4);w.g.visible=d<60;if(d>60)continue;const f=A.floorAt(w.x,w.z,w.y+.3);w.y+=(f-w.y)*Math.min(1,dt*10);w.g.position.set(w.x,w.y,w.z);w.g.rotation.y=w.h;w.ph+=dt*w.v*2.55*w.go;w.am+=(w.go-w.am)*Math.min(1,dt*6);
        for(const[l,o]of[[w.l[0],0],[w.l[1],Math.PI]]){const s=Math.sin(w.ph+o),c=Math.cos(w.ph+o);l[0].rotation.x=-s*.42*w.am;l[1].rotation.x=(.12+.72*Math.max(0,c)*Math.max(0,.6+s*.4))*w.am}w.a[0].rotation.x=Math.sin(w.ph)*.36*w.am;w.a[1].rotation.x=-Math.sin(w.ph)*.36*w.am;
        if(job?.k=='hand'){w.md+=dt;w.done=Math.max(0,w.done-dt);w.ok=!w.done&&w.md%3.4<1.55;if(!w.sp){w.sp=new T.Sprite(mood[0]);w.sp.scale.setScalar(.5);w.sp.position.y=2.12;w.g.add(w.sp)}w.sp.visible=!w.done;w.sp.material=mood[w.ok?0:1];if(!w.done&&d<2.7&&(!near||d<near.d))near={d,who:1,btn:'渡す',label:'チラシを渡す',f:()=>give(w)}}}
      if(petals){const a=petals.a,b=petals.b;for(let i=0;i<a.length;i+=3){b[i+1]-=dt*(.055+.03*a[i]);if(b[i+1]<0)b[i+1]+=1;b[i]+=dt*.018}const g=petals.geometry.attributes.position;for(let i=0;i<a.length;i+=3){const X=((b[i]*30-P.x+Math.sin(t*.8+i)*.5)%30+30)%30-15,Z=((b[i+2]*30-P.z+Math.cos(t*.6+i)*.4)%30+30)%30-15;g.setXYZ(i/3,P.x+X,P.y-.1+b[i+1]*7,P.z+Z)}g.needsUpdate=true}
      // voices of the street
      if((mt-=dt)<0&&free&&!R){mt=1.1+Math.random()*1.5;if(on=='shin'){const L=folk.filter(p=>p.g.visible&&(p.arm||p.desk&&!p.adv)&&!p.rest&&Math.hypot(P.x-p.x,P.z-p.z)<20);if(L.length&&!job){const p=pick(L),o=L.find(o=>o!=p&&Math.hypot(o.x-p.x,o.z-p.z)<5.5);if(o&&ci%6==5){const l=SPAIR[(ci++/6|0)%SPAIR.length];talk.chat(p,l[0],2.6);q2={o,l:l[1],t:1.8};mt+=1.5}else talk.chat(p,CALL[ci++%CALL.length],2.3)}}else{mt+=1;const L=[...walk,...folk.filter(p=>p.idle||p.fan)].filter(p=>p.g.visible&&Math.hypot(P.x-p.x,P.z-p.z)<17);if(L.length){const p=pick(L),o=L.find(o=>o!=p&&Math.hypot(o.x-p.x,o.z-p.z)<4);if(o&&Math.random()<.4){const l=FPAIR[ci++%FPAIR.length];talk.chat(p,l[0],2.4);q2={o,l:l[1],t:1.6}}else talk.chat(p,FEST[ci++%FEST.length],2.8)}}}if(q2&&(q2.t-=dt)<0){talk.chat(q2.o,q2.l,2.5);q2=null}
      for(const id of['mio','ken','natsu']){const a=cast.all[id];if(!a?.on)continue;const d=Math.hypot(P.x-a.x,P.z-a.z);if(!A.busy())a.look=d<6&&!R?P:null;if(!a.look&&a.home!=null&&!a.go)a.h+=wrap(a.home-a.h)*Math.min(1,dt*2);if(free&&!job&&d<2.9&&(!near||d<near.d))near={d,who:a,label:id=='ken'&&on=='fest'?'手拍子ステージに出る':`${a.name}と話す`,f:()=>on=='shin'?id=='mio'?mio():ken():id=='mio'?shop(7):id=='ken'?show337():natsu()}}
      if(on=='shin'&&free&&!job&&S.adv){const d=Math.hypot(P.x-S.adv.x,P.z-S.adv.z);if(d<2.7&&(!near||d<near.d))near={d,who:S.adv,label:'履修を相談する',f:advice}}
      if(on=='shin'&&free&&!job&&S.tm){const d=Math.hypot(P.x-S.tm.x,P.z-S.tm.z);if(d<2.7&&(!near||d<near.d))near={d,who:S.tm,label:'t;Mの人と話す',f:team}}
      if(free&&!job&&S.fresh){const d=Math.hypot(P.x-S.fresh.x,P.z-S.fresh.z);if(d<2.6&&(!near||d<near.d))near={d,who:S.fresh,label:`${S.fresh.name}と話す`,f:fresh}}
      if(on=='fest'&&free)for(const p of folk)if(p.at){const d=Math.hypot(P.x-p.at[0],P.z-p.at[1]);if(d<2.2&&(!near||d<near.d))near={d,who:p,label:STALL[p.stall][0],f:()=>shop(p.stall,p)}}
      if(job){job.t-=dt;job.cd=(job.cd||0)-dt;if(job.k=='hand')goal(`配った ${job.n}枚`,`あと ${Math.ceil(Math.max(0,job.t))}秒${job.c>1?`　${job.c}連続`:''}`);else{for(let i=job.L.length;i--;){const m=job.L[i];if(Math.hypot(P.x-m.position.x,P.z-m.position.z)<1.15){root.remove(m);job.L.splice(i,1);job.n++;blip(900+job.n*25,1500+job.n*30,.1,.1);if(job.n==8||job.n==16){const L=folk.filter(p=>p.arm&&p.g.visible);if(L.length)talk.chat(pick(L),job.n==8?'ありがとうー！ たすかるー！':'明日も、ここで会おうな！',2.4)}}}goal(`拾った ${job.n}/24枚`,`あと ${Math.ceil(Math.max(0,job.t))}秒`)}if(job.t<=0||job.k=='clean'&&!job.L.length)finish(job.k=='clean'&&!job.L.length)}
      else if(!R&&free){if(on=='shin')goal('新歓の日',count()<CLUB.length?`${mayor()}\n広場のミオに話しかけてみよう`:'全部のチラシをもらった！');else if(fin)goal('後夜祭','ゆっくり、帰ろう');else goal('とこ祭',`屋台で出席をもらう ${nst()}/8\n南のステージで、手拍子`)}
      if(fin){fin.t+=dt;if((fin.next-=dt)<0&&fin.n<42){const last=fin.n>30;fin.n++;fin.next=last?.35+Math.random()*.4:.9+Math.random()*1.3;boom(wx(455)-60-Math.random()*20,48+Math.random()*24,wz(1016)+(Math.random()-.5)*52,fin.n);if(fin.n==5)A.award('hana');if(fin.n==42)A.after('花火、おしまい','最終バスは、おばけで満員です',3400)}}}};
  async function advice(){const p=S.adv,l=ADV[ci++%ADV.length];A.focus(A.me);await talk.say(A.me,l[0]);A.focus(p);await talk.say(p,l[1])}
  async function team(){const p=S.tm;A.focus(p);if(!got[25]){got[25]=1;store.set('fly',got);A.hud();show(paper(CLUB[25]),`${count()}枚目`)}const c=await talk.ask(p,'テニスサークルの*t;M（チーム）*です！ ラケット、にぎったことなくて*大丈夫*だよ。',['いまから体験に行く','ほんとに初心者でもいい？','またあとで']);if(c==1){await talk.say(p,'うん。先輩が*となりで*、ゆっくり教える。……教えたがりが、*列になってる*。');await talk.say(p,'ほかのサークルと兼サー？ *大歓迎*。')}else if(c==0){await talk.say(p,'やった！ コートは*101号館の先*。いっしょに行こ！');A.toTennis()}}
  // thinking about moving to the faculties in the city: asked in April, answered in October
  async function fresh(){const p=S.fresh,k=store.get('ten',0);A.focus(p);if(on=='fest'){const L=[['この写真、転部した友達に送ったら、','「*いまからバス乗る*」って返ってきました。'],['おひさしぶりです！ *脱北、成功しました*。……なのに、バスに20分ゆられて、来ちゃいました。','駅は近いし、ごはんもおいしいです。でも、*虫がいない*んですよ、あっち。'],['願書、けっきょく出しませんでした。……*締切の日、バスで寝すごして*。','でも、まあ。この焼きそば食べたら、*どうでもよくなりました*。'],['1匹だけのつもりが、*42匹*とれました。','転部の願書は……いま、*標本の下じき*です。']][k]||[];for(const t of L)await talk.say(p,t);return}
    if(k){await talk.say(p,['','志望理由、2行目まで書けました。「あと、*坂*」。','待ってるって言われると、*バスに乗っちゃう*んですよね。','あの、カブトムシって、*何限*にいますか？'][k]);return}
    const a=await talk.ask(p,'あの……*転部*って、考えたことあります？',['なにが気になるの？','本キャン、楽しそうだよね','ここも、わるくないよ']);await talk.say(p,['先輩は「*脱北*」って呼んでました。……友達はみんな、*駅から歩いて*大学に行くんですよ。歩いて、ですよ？','門を出たら、すぐラーメン屋らしいです。……こっちは、*門を出ても森*です。','きのう、教室にカマキリがいました。……正直、*ちょっとよかった*です。'][a]);
    const b=await talk.ask(p,'転部試験の願書、もう机にあるんです。志望理由が、*「バス」*しか書けてなくて。',['応援するよ','ここで待ってるよ','虫をとってから決めたら？']);store.set('ten',b+1);await talk.say(p,['……ありがとうございます。*脱北*しても、*とこ祭には来ます*から。','……ずるいですよ、そういうの。','え、虫。……じゃあ、*1匹だけ*。'][b]);A.award('ten')}
  async function natsu(){const a=cast.get('natsu');a.look=P;A.focus(a);const L=fin?['花火って、*終わったあとの静かなとこ*が好きなんだよね。……あ、虫の声。']:['森の中でお祭りって、なんか*おばけの方が本物*っぽいよね、ここ。','4年目にしてはじめて、仮装した。……え、*気づかなかった*？'];await talk.say(a,L[ci++%L.length],{face:'smile'});a.look=null}
  return S}
