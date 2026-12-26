// Background music. The tune is the Waseda University school song (music Togi Tetteki, 1907, public domain): its eight-bar prelude and first strain,
// read note by note from a published score. Harmony, drums and the quiet, evening and crimson versions are arranged here.
// The parts are played by the instruments below and written out as bgm-*.mp3; nothing is a recording of a performance.
import {EL as SEL,play as sePlay} from './se.js';
const N={C:0,D:2,E:4,F:5,G:7,A:9,B:11},hz=s=>{if(s=='-')return 0;const m=/^([A-G])([#b]?)(\d)$/.exec(s);return 440*2**((N[m[1]]+(m[2]=='#')-(m[2]=='b')+12*(+m[3]+1)-69)/12)};
const seq=(t,tr=0)=>{const r=[],k=2**(tr/12);let b=0;for(const w of t.trim().split(/\s+/)){if(w=='|')continue;const[n,l]=w.split(':');r.push([b,n=='-'?0:hz(n)*k,+l]);b+=+l}r.len=b;return r};
// prelude and first strain, D major; the pick-up to each part is the last beat of the bar before it
const PRE='D5:1 A4:.75 A4:.25 D5:1 A4:.75 A4:.25 | D5:1 D5:.75 D5:.25 D5:1 A4:1 | F#5:2 G5:1 F#5:1 | F#5:2 E5:1 D5:1 | F#4:1 G4:.5 A4:.5 B4:.5 C#5:.5 D5:.5 E5:.5 | F#5:.5 E5:.5 F#5:.5 G5:.5 A5:1 F#5:.75 G5:.25 | A5:1 G5:.75 F#5:.25 E5:1 F#5:.75 E5:.25 | D5:1 A5:1 D5:1 A4:1';
const KO=l=>'D5:1 D5:1 D5:1 D5:1 | D5:1 C#5:.5 B4:.5 A4:1 F#4:.75 G4:.25 | A4:2 F#4:1 B4:.75 A4:.25 | A4:3 A4:1 | D5:1 D5:1 D5:1 D5:1 | D5:1 C#5:.5 B4:.5 A4:1 F#4:.75 G4:.25 | A4:2 A4:1 F#4:.75 E4:.25 | D4:3 '+l;
const cP='D D D D D D D/A D'.split(' '),cK='D Em/D A/D A D Em/D A D'.split(' ');
const CH={D:['D3','A3','D4','F#4'],A:['A2','A3','C#4','E4'],G:['G2','B3','D4','G4'],Em:['E2','B3','E4','G4'],Bm:['B2','B3','D4','F#4'],F:['F2','A3','C4','F4'],Dm:['D3','A3','D4','F4'],Gm:['G2','Bb3','D4','G4'],Am:['A2','A3','C#4','E4']};
const J=(...a)=>{const r=[];let b=0;for(const q of a){for(const[x,f,l]of q)r.push([b+x,f,l]);b+=q.len}r.len=b;return r};
const SONG={
 march:{bpm:118,mel:J(seq(PRE),seq(KO('A4:1')),seq(KO('A4:.75 A4:.25'))),ch:[...cP,...cK,...cK],lead:'brass',kit:'march',comp:'umpa',vol:.75},
 walk:{bpm:98,mel:J(seq(KO('A4:1')),seq(KO('A4:.75 A4:.25')),seq(PRE)),ch:[...cK,...cK,...cP],lead:'reed',kit:'',comp:'pluck',vol:.6},
 dusk:{bpm:72,mel:J(seq(KO('A4:1')),seq(KO('-:1'))),ch:[...cK,...cK],lead:'harp',kit:'',comp:'pad',vol:.6},
 race:{bpm:150,mel:J(seq(KO('A4:1')),seq(PRE)),ch:[...cK,...cP],lead:'brass',kit:'march',comp:'umpa',vol:.62},
 // the crimson hour: the same first notes, turned to the minor and slowed until they limp
 oni:{bpm:84,mel:seq('D4:1 D4:1 D4:1 D4:1 | D4:1 C4:.5 Bb3:.5 A3:2 | -:4 | -:4 | D4:1 D4:1 D4:1 D4:1 | F4:1 D4:.5 C4:.5 D4:2 | -:4 | -:3 A3:1'),ch:['Dm','Dm','Gm','Dm','Dm','Gm','Dm','Dm'],lead:'pluckm',kit:'taiko',comp:'drone',vol:.7},
 chase:{bpm:156,mel:seq('D4:.5 D4:.5 D4:.5 D4:.5 D4:.5 C4:.25 Bb3:.25 A3:1 | F4:.5 F4:.5 F4:.5 F4:.5 G4:.5 F4:.25 D4:.25 C4:1'),ch:['Dm','Gm'],lead:'pluckm',kit:'taiko2',comp:'drone',vol:.85}};
export function band(){let sp=1,ac,out,cur=null,on=true,buf,duck=1;
  const noise=()=>{if(!buf){buf=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=ac.createBufferSource();s.buffer=buf;return s};
  const env=(t,a,v,d,to=out)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setTargetAtTime(.0001,t+Math.max(a,d*.72),d*.13+.02);g.connect(to);return g};
  const osc=(ty,f,t,d,g,det=0)=>{const o=ac.createOscillator();o.type=ty;o.frequency.value=f;o.detune.value=det;o.connect(g);o.start(t);o.stop(t+d+.45);return o};
  const I={
   brass(f,t,d,v){const l=ac.createBiquadFilter();l.type='lowpass';l.Q.value=1.2;l.frequency.setValueAtTime(f*1.6,t);l.frequency.linearRampToValueAtTime(f*5.2,t+.055);l.frequency.setTargetAtTime(f*3,t+.07,.18);l.connect(env(t,.022,.105*v,d));osc('sawtooth',f,t,d,l,-6);osc('sawtooth',f,t,d,l,7);const g=ac.createGain();g.gain.value=.5;g.connect(l);osc('sawtooth',f/2,t,d,g)},
   harp(f,t,d,v){const g=env(t,.004,.13*v,Math.min(d,.5)+.35);osc('triangle',f,t,d+.4,g);const h=env(t,.003,.035*v,.16);osc('sine',f*3,t,.3,h)},
   reed(f,t,d,v){const l=ac.createBiquadFilter();l.type='bandpass';l.frequency.value=f*2.3;l.Q.value=.55;l.connect(env(t,.07,.16*v,d));for(const[x,k]of[[-9,1],[8,1]]){const o=osc('sawtooth',f*k,t,d,l,x);const w=ac.createOscillator(),wg=ac.createGain();w.frequency.value=5.1;wg.gain.value=5;w.connect(wg).connect(o.detune);w.start(t);w.stop(t+d+.4)}},
   pluckm(f,t,d,v){const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.setValueAtTime(f*9,t);l.frequency.exponentialRampToValueAtTime(f*1.5,t+.18);l.connect(env(t,.002,.15*v,.13));osc('sawtooth',f,t,.3,l);const n=noise(),g=env(t,.001,.05*v,.012);n.connect(g);n.start(t);n.stop(t+.03)},
   bass(f,t,d,v){osc('triangle',f,t,d,env(t,.012,.2*v,d));osc('sine',f/2,t,d,env(t,.012,.1*v,d))},
   stab(f,t,d,v){const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=1500;l.connect(env(t,.01,.028*v,d));osc('square',f,t,d,l)},
   pad(f,t,d,v){const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=900;l.connect(env(t,.5,.03*v,d));osc('sawtooth',f,t,d,l,-5);osc('sawtooth',f,t,d,l,6)},
   bd(t,v,f=88){const g=env(t,.003,.5*v,.2),o=ac.createOscillator();o.frequency.setValueAtTime(f*1.9,t);o.frequency.exponentialRampToValueAtTime(f*.55,t+.16);o.connect(g);o.start(t);o.stop(t+.7)},
   sn(t,v){const n=noise(),h=ac.createBiquadFilter();h.type='highpass';h.frequency.value=1700;n.connect(h).connect(env(t,.001,.11*v,.05));n.start(t);n.stop(t+.25)},
   clap(t,v=1){for(const o of[0,.011,.023]){const n=noise(),b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=1250;b.Q.value=1.1;n.connect(b).connect(env(t+o,.001,.24*v,o>.02?.06:.008));n.start(t+o);n.stop(t+o+.25)}}};
  function bar(s,k,t,q){const w=s.ch[k%s.ch.length].split('/'),c=CH[w[0]].map(hz),c2=CH[w[1]||w[0]].map(hz),v=1;
    if(s.comp=='umpa'){for(const b of[0,2]){const e=b?c2:c;I.bass(b&&!w[1]?e[0]*.75:e[0],t+b*q,q*.7,v);for(const f of e.slice(1))I.stab(f,t+(b+1)*q,q*.4,v)}}
    if(s.comp=='pluck'){const o=[0,1,2,3,2,1];for(let i=0;i<8;i++){const e=i>3?c2:c,f=i?e[o[i%6]]:e[0]*2;if(i%2==0||k%2)I.harp(f,t+i*q/2,q*.5,i?.34:.55)}}
    if(s.comp=='pad'){for(const[e,o]of w[1]?[[c,0],[c2,2]]:[[c,0]]){for(const f of e.slice(1))I.pad(f,t+o*q,q*(w[1]?2:4),v);I.bass(e[0],t+o*q,q*(w[1]?1.7:3.4),.45)}}
    if(s.comp=='drone'){I.pad(c[0],t,q*4,2.4);I.pad(c[0]*1.5,t,q*4,1.1)}
    if(s.kit=='march'){I.bd(t,.62);I.bd(t+2*q,.5);for(const b of[1,3])I.sn(t+b*q,.85);I.sn(t+3.5*q,.45);if(k%4==3){for(let i=0;i<4;i++)I.sn(t+3*q+i*q/4,.4+.12*i);I.clap(t+3*q,.5)}}
    if(s.kit=='taiko'){for(const[b,w]of[[0,1],[.75,.5],[1.5,.7],[3,.8],[3.5,.45]])I.bd(t+b*q,w,70);if(k%4==3)I.sn(t+3.75*q,.35)}
    if(s.kit=='taiko2'){for(let i=0;i<8;i++)I.bd(t+i*q/2,i%2?.42:.9,i%4==2?98:74);for(const b of[1,3])I.sn(t+b*q,.55)}}
  // the arrangements are played once by tools/bake_music.js and kept as sound files. They play in an ordinary <audio> element, the way a phone plays any song:
  // it goes on however busy the page is and does not depend on the effects' audio context
  let lv=3;const url=n=>new URL(`m-${n}${lv&&lv<3?'-'+lv:''}.mp3`,import.meta.url).href;const LEN=n=>{const q=SONG[n];return Math.max(8,q.ch.length)*240/q.bpm},EL=typeof Audio=='undefined'?null:new Audio();let err='',tryd='';
  if(EL){EL.loop=true;EL.preload='auto';EL.setAttribute('playsinline','');EL.addEventListener('error',()=>{const n=cur;if(!n||tryd==n){err='file';return}tryd=n;fetch(url(n)).then(r=>r.ok?r.blob():Promise.reject()).then(q=>{if(cur!=n)return;EL.src=URL.createObjectURL(q);roll()}).catch(()=>{err='file'})})}
  if(EL)EL.addEventListener('pause',()=>{if(cur&&on&&!document.hidden&&!EL.ended){cut++;setTimeout(()=>{if(cur&&on&&EL.paused)roll()},250)}});let cut=0;
  const roll=()=>{if(!EL||!cur||!on||document.hidden||!EL.src)return;const p=EL.play();p?.then(()=>{err=''}).catch(e=>{if(e.name!='AbortError')err=e.name})},lev=()=>{if(EL)EL.volume=duck;if(!EL)return;if(on&&cur){if(EL.paused)roll()}else EL.pause()};
  if(EL)document.addEventListener('visibilitychange',()=>{if(document.hidden)EL.pause();else roll()});
  return{SONG,LEN,raw(a,o,n,k,t){ac=a;out=o;const s=SONG[n],q=60/s.bpm;bar(s,k,t,q);const b0=(k*4)%s.mel.len;for(const[b,f,l]of s.mel)if(b>=b0&&b<b0+4&&f)I[s.lead](f,t+(b-b0)*q,l*q*.94,1)},
    attach(a){ac=a;out=ac.createGain();out.gain.value=0;out.connect(ac.destination)},
    // called inside every touch: that is the only moment a phone lets a page start its sound
    wake(){if(EL&&cur&&on&&EL.paused)roll()},state(){return!on?'off':!cur?'none':EL.paused?err||'paused':EL.currentTime<.05?'waiting':cut>3?'ok 中断'+cut:'ok'},
    play(n){if(!n){this.stop();return}if(cur==n){lev();return}cur=n;tryd='';if(EL){EL.src=url(n);EL.playbackRate=EL.defaultPlaybackRate=sp;roll()}},speed(v){sp=v;if(EL)EL.playbackRate=EL.defaultPlaybackRate=v},stop(){cur=null;EL?.pause()},duck(v){v=v<.7?.5:1;if(duck!=v){duck=v;if(EL)EL.volume=v}},
    // 0 off, 1..3: each loudness is its own file, because an iPhone does not let a page turn an <audio> element down
    level(v){if(v!=null&&v!=lv){const t=EL?.currentTime||0;lv=v;on=v>0;if(EL&&cur&&on){tryd='';EL.src=url(cur);EL.playbackRate=EL.defaultPlaybackRate=sp;EL.addEventListener('loadedmetadata',()=>{try{EL.currentTime=t}catch{}},{once:true});roll()}else lev()}return lv},get on(){return on},get now(){return cur},
    // three-three-seven hand claps, the cheering squad's congratulations
    cheer(){if(!on)return;if(SEL&&!this.dr){const T=this;sePlay('cheer',4.2,(c,o)=>{const k=[ac,out,buf];ac=c;out=o;buf=null;T.dr=o;try{T.cheer()}finally{T.dr=null;[ac,out,buf]=k}});return}if(!this.dr&&(!ac||ac.state!='running'))return;const o=out,t=ac.currentTime+.05,q=.2;const g=ac.createGain();g.gain.value=.8;g.connect(this.dr||ac.destination);out=g;let b=0;for(const n of[3,3,7]){for(let i=0;i<n;i++){I.clap(t+b*q);I.bd(t+b*q,.45);b++}b++}out=o},
    fanfare(){if(!on)return;if(SEL&&!this.dr){const T=this;sePlay('fanfare',1.6,(c,o)=>{const k=[ac,out,buf];ac=c;out=o;buf=null;T.dr=o;try{T.fanfare()}finally{T.dr=null;[ac,out,buf]=k}});return}if(!this.dr&&(!ac||ac.state!='running'))return;const o=out,t=ac.currentTime+.03;const g=ac.createGain();g.gain.value=.7;g.connect(this.dr||ac.destination);out=g;[['A4',0,.13],['A4',.17,.09],['D5',.3,.6],['F#4',.3,.6]].forEach(([n,a,d])=>I.brass(hz(n),t+a,d,1));I.bd(t+.3,.8);out=o}}}
