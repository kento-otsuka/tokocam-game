import * as T from 'three';

const crimson='#cf2f42', ivory='#e9e3d2', teal='#2f8f98', roofTeal='#7fb0b4';
const ink='#18171d', white='#fffaf1', orange='#e2734a';
const scale=192, axles=[-2.88,2.62];
// Atlas panels are drawn as viewed from outside, in metres down from roof level.
const panels=[[1024,10],[1024,620],[260,1230],[770,1230]];

// Slab capitals on a 10 by 12 grid. Explicit terminals keep the wordmark
// independent of installed fonts and font substitution on mobile.
function wordmark(c,x,y,w,h){
  const name='WASEDA UNIVERSITY';
  const width=l=>({W:14,I:6,' ':4}[l]||10);
  const span=[...name].reduce((n,l)=>n+width(l)+1.6,-1.6);
  c.save();
  c.translate(x-w/2,y);
  c.scale(w/span,h/12);
  c.fillStyle=c.strokeStyle=white;
  c.lineJoin='round';
  function stroke(d,...points){
    c.lineWidth=d;
    c.beginPath();
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.stroke();
  }
  const slab=(a,b,t)=>c.fillRect(a,t,b-a,1.8);
  const stem=(a)=>c.fillRect(a-1.25,0,2.5,12);
  for(const l of name){
    switch(l){
      case 'W':
        slab(0,5,0);slab(9,14,0);
        stroke(2.3,1.8,1,4.5,10.9,7,2,9.5,10.9,12.2,1);break;
      case 'A':
        stroke(2.3,1.5,11,5,1,8.5,11);slab(3,6.6,0);slab(2.5,7.5,6.9);
        slab(0,4.5,10.2);slab(5.5,10,10.2);break;
      case 'S':
        stroke(2.4,8.5,3.9,8.5,2.7,6.6,1.2,3.2,1.2,1.5,2.6,1.5,4.1,
          3.1,5.3,7.2,6.5,8.6,7.8,8.6,9.4,6.8,10.8,3.5,10.8,1.4,9,1.4,8);
        c.fillRect(.2,8,2,4);c.fillRect(7.8,0,2,4);break;
      case 'E':
        stem(2.6);slab(0,10,0);slab(0,10,10.2);slab(3,7,5.1);
        c.fillRect(8,1,2,3);c.fillRect(8,8,2,3);c.fillRect(6,4,1.6,4);break;
      case 'D':
        stem(2.4);slab(0,6,0);slab(0,6,10.2);
        stroke(2.2,5,1.1,7,1.4,8.8,3.8,8.8,8.2,7,10.6,5,10.9);break;
      case 'U':
        slab(0,4.7,0);slab(5.3,10,0);
        stroke(2.3,2,1,2,9,3.6,10.85,6.4,10.85,8,9,8,1);break;
      case 'N':
        stroke(2.1,2,11,2,1,8,11,8,1);
        slab(0,3.2,0);slab(5.6,10,0);slab(0,4.4,10.2);break;
      case 'I':stem(3);slab(0,6,0);slab(0,6,10.2);break;
      case 'V':
        slab(0,4.7,0);slab(5.3,10,0);stroke(2.3,1.5,1,5,10.9,8.5,1);break;
      case 'R':
        stem(2.4);slab(0,7,0);slab(0,5,10.2);slab(7,10,10.2);
        stroke(2.1,6,1.05,8.5,2.2,8.5,4.6,6.8,6,3,6);
        stroke(2.3,5.6,6,8.5,11);break;
      case 'T':
        slab(0,10,0);stem(5);slab(1.8,8.2,10.2);
        c.fillRect(0,1,2,3);c.fillRect(8,1,2,3);break;
      case 'Y':
        slab(0,4.7,0);slab(5.3,10,0);slab(2,8,10.2);
        stroke(2.4,1.5,1,5,6.5,8.5,1);c.fillRect(3.75,6,2.5,5);break;
    }
    c.translate(width(l)+1.6,0);
  }
  c.restore();
}

// Hand-drawn outlines in cap-height units of 100. Curved stems narrow
// through their middles. The second contours cut counters out of the fill.
const university={
  W:[112,'M0 0H16Q17 10 22 27L36 79L55 0H61L83 79L99 16L102 0H112L84 100H77L55 23L35 100H28Z'],
  A:[80,'M0 100L39 0H45L80 100H64L54 68H20L10 100ZM23 61H52L38 19Z'],
  S:[59,'M52 16C39 -2 12 4 13 22C14 42 58 42 58 71C58 98 25 110 2 96L5 82C18 104 47 96 46 76C46 55 2 56 2 27C2 4 30 -7 55 4Z'],
  E:[56,'M2 0H54V9Q37 6 16 7L15 44L50 43V52L15 51L16 93Q37 94 56 90L55 100H2Q5 50 2 0Z'],
  D:[82,'M2 0H32C65 0 81 17 81 47C81 79 62 100 32 100H2Q5 50 2 0ZM16 7V93C52 98 67 80 67 48C67 16 51 3 16 7Z'],
  U:[80,'M2 0H18Q16 20 16 62C16 104 69 105 69 63Q69 24 67 0H78L77 63C77 115 3 115 3 65Z'],
  n:[58,'M2 32H14V43C26 24 55 26 55 53L56 100H43L44 58C44 30 14 32 14 58L15 100H2Q4 65 2 32Z'],
  i:[18,'M2 10A7 7 0 1 0 16 10A7 7 0 1 0 2 10M2 32H16Q14 66 16 100H2Q4 66 2 32Z'],
  v:[60,'M0 32H14L33 85L51 32H60L32 100H26Z'],
  e:[57,'M55 65H13C12 94 34 103 52 86L51 94C28 112 1 98 1 67C1 19 58 17 55 65ZM13 59H43C44 28 15 27 13 59Z'],
  r:[37,'M2 32H14V46Q22 28 37 31L36 44C23 39 14 48 14 64L15 100H2Q4 66 2 32Z'],
  s:[44,'M39 45C30 30 10 34 11 46C12 59 43 57 43 79C43 99 20 107 1 98L4 87C15 103 34 97 33 84C32 70 1 73 1 51C1 33 23 25 42 34Z'],
  t:[35,'M6 18L18 12V33H34V39H18V81Q18 99 35 93V98Q5 110 6 82V39H0V33H6Z'],
  y:[60,'M0 32H14L33 83L51 32H60L21 130H10L27 98Z']
};
function modernMark(c,x,y,w,h){
  const letters=[...'WASEDA University'].map(k=>university[k]||[20]);
  const width=letters.reduce((sum,[a])=>sum+a+6,-6);
  c.save();c.translate(x-w/2,y);c.scale(w/width,h/100);c.fillStyle=white;
  for(const [advance,path] of letters){
    if(path)c.fill(new Path2D(path),'evenodd');
    c.translate(advance+6,0);
  }
  c.restore();
}

function paint(blue,modern){
  const canvas=document.createElement('canvas');
  canvas.width=2048;canvas.height=1856;
  const c=canvas.getContext('2d');
  const base=blue?ivory:crimson, seam='rgba(33,17,23,.57)';
  function rect(color,x,y,w,h,r=0){
    c.fillStyle=color;
    if(!r){c.fillRect(x,y,w,h);return}
    c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  function line(color,d,...xy){
    c.strokeStyle=color;c.lineWidth=d;c.beginPath();
    for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    c.stroke();
  }
  function fade(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function label(str,x,y,h,color=white){
    c.save();c.translate(x,y);c.scale(h/100,h/100);
    c.fillStyle=color;c.font='bold 100px sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillText(str,0,0);c.restore();
  }
  function pane(x,y,w,h,passengers=false){
    rect(ink,x,y,w,h,.043);
    const g=fade(y,h,'#18232d','#3c515e','#253038','#111921');
    rect(g,x+.032,y+.033,w-.064,h-.067,.023);
    if(passengers){
      const count=Math.max(1,Math.round(w/.49));
      for(let j=0;j<count;j++){
        const u=x+(j+.5)*w/count-.123;
        rect('#15213a',u,y+h-.227,.246,.19,.036);
        rect('#223960',u+.014,y+h-.215,.184,.163,.026);
        rect('#455678',u+.029,y+h-.205,.124,.009);
        line('#747773',.009,u+.05,y+.074,u+.05,y+.28);
        c.beginPath();c.arc(u+.05,y+.32,.04,0,Math.PI*2);c.stroke();
      }
      rect('#9faeaf18',x+.035,y+.065,w-.07,.13);
    }
    line('#b1d8eb28',.012,x+.044,y+h-.05,x+.044,y+.047,x+w-.046,y+.047);
  }
  function polygon(color,path){
    c.fillStyle=color;c.fill(new Path2D(path));
  }
  function blueRight(){
    rect(ivory,-5.29,.18,10.58,2.68);
    rect('#52777a',-5.29,2.28,10.58,.56);
    polygon(teal,'M-4.08 2.02L5.29 1.67V2.22L-4.08 2.04Z');
    polygon('#c1d5cd','M-4.08 2.03L5.29 1.91V1.96Z');
    for(const y of [1.51,1.73])rect(orange,-5.25,y,10.5,.019);
    for(const x of [-4.91,-4.08,-3.29,1.84,3.84,5.04])rect(seam,x,1.44,.009,1.3);
    rect(ink,-4.84,2.01,.65,.57,.018);
    for(let i=0;i<14;i++)rect('#424848',-4.82,2.034+i*.038,.61,.009);
    rect(ivory,-4.86,2.243,.69,.037);
    const trim='#faf9ec';
    function windowFrame(x,y,w,h){
      rect('#948f84',x,y,w,h,.024);
      rect(trim,x+.012,y+.012,w-.024,h-.024,.022);
      pane(x+.04,y+.04,w-.08,h-.08);
    }
    windowFrame(-4.99,.26,.91,1.14);
    rect(trim,-4.94,.91,.81,.017);
    line(seam,.014,-4.08,1.85,-4.08,.26,-3.29,.26,-3.29,1.85);
    windowFrame(-3.97,.36,.57,1.11);
    rect(ink,-3.87,1.55,.133,.16,.034);
    rect('#bdb8a5',-3.84,1.584,.069,.112,.019);
    for(let i=0;i<4;i++){
      const x=-3.29+i*1.765;
      windowFrame(x,.226,1.765,1.179);
      rect(trim,x+.04,.61,1.685,.047);
      rect('#d2d3ca',x+.87,.29,.018,1.05);
      rect('#7fb5bc22',x+.077,.66,.79,.66);
    }
    rect(trim,3.81,.654,1.22,.758,.02);
    pane(3.847,.686,1.15,.686);
    rect(trim,4.35,.71,.019,.635);
    polygon(trim,'M3.81 1.345H5.03V1.677Z');
    polygon('#233e44','M3.878 1.302H4.965V1.615L3.878 1.342Z');
    rect(trim,4.35,1.29,.019,.171);
    rect(teal,5.04,1.42,.19,1.35);
    [...'早稲田大学'].forEach((k,i)=>label(k,-2.09+i*.334,1.624,.172,'#562c29'));
  }
  function side(left){
    if(blue&&!left){blueRight();return}
    const s=left?-1:1;
    line(seam,.009,-5.2,1.98,5.2,1.98);
    for(const a of [-4.98,-3.66,-2.17,-1.23,.12,1.32,1.94,3.39,4.02]){
      const x=s*a;
      rect(seam,x,1.98,.009,.83);
      rect('#ffffff38',x+.01,1.99,.006,.8);
      rect('#ffffff89',x+.032,2.714,.016,.016);
      if(a>-2.2&&a<1.4){
        rect(seam,x+s*.13-.039,2.28,.078,.065,.01);
        rect('#b5a28a',x+s*.13-.025,2.29,.05,.022);
      }
    }
    if(!left){
      if(modern){
        rect(ink,-4.94,2.065,.725,.607,.02);
        for(let j=0;j<16;j++)rect('#494045',-4.91,2.09+j*.035,.665,.009);
      }else for(let j=0;j<3;j++){
        const y=2.024+j*.224;
        rect(seam,-4.91,y,.85,.172,.014);
        for(let i=0;i<5;i++){
          rect('#160f17aa',-4.89,y+.011+i*.032,.81,.017);
          rect('#ffffff35',-4.89,y+.028+i*.032,.81,.005);
        }
      }
      line(seam,.01,-4.12,.19,-4.12,1.94,-3.49,1.94,-3.49,.19);
      rect(ink,-4.06,1.68,.145,.032,.012);
    }
    const bays=left?[-5.04,-3.87,-2.67,-1.43,-.12,.96,2.32,3.65,5.01]:
      [-5.01,-4.12,-3.49,-2.04,-.59,.86,2.31,3.74,5.04];
    const frame=blue?'#f7f5e9':ink;
    rect(frame,bays[0],.216,10.05,1.156,.065);
    for(let i=0;i<bays.length-1;i++){
      const x=bays[i],w=bays[i+1]-x;
      const driver=!left&&i===7, emergency=!left&&i===1;
      const tall=blue&&left&&(i===1||i===2||i===3);
      const h=driver?1.39:emergency&&!modern?1.26:tall?1.35:1.116;
      const edge=blue?.028:.012;
      pane(x+edge,.236,w-edge*2,h,!driver&&!emergency&&!tall);
      if(tall){
        rect('#334046',x+.075,.41,w-.15,.19);
        rect('#10151d',x+.072,.615,w-.144,.042);
        line('#ad7447a6',.019,x+.156,1.46,x+.156,.7);
        rect('#a8bbc519',x+.073,.73,w-.146,.18);
      }
      if(modern){
        rect('#11121b88',x,.23,w,h);
        if(driver)rect(ink,x+.57,.24,.03,1.37);
      }else if(!emergency&&!tall){
        rect(frame,x,.60,w,blue?.034:.048);
        rect(ink,x+w*.5,.24,.026,driver?1.34:.37);
        rect('#ffffff23',x,.646,w,.006);
      }
    }
    if(left){
      for(const [x,w,front] of [[-5.04,1.17,true],[-.12,1.08,false]]){
        rect(ink,x,.205,w,2.59,.022);
        rect(front?ink:base,x+.023,.231,w-.046,2.54);
        if(front){
          for(let j=0;j<2;j++){
            const a=x+j*w/2;
            pane(a+.014,.259,w/2-.028,2.37);
            line('#b4783e',.022,a+.105,2.33,a+.105,1.68,a+.437,1.49,a+.437,1.14);
            rect('#454347',a+.007,.26,.012,2.42);
          }
        }else{
          pane(x+.052,blue?.615:.26,w-.104,blue?.91:1.09);
          if(blue){
            rect(teal,x+.024,1.89,w-.048,.873);
            for(const y of [2.132,2.302])rect(ivory,x+.024,y,w-.048,.069);
            rect('#ada695',x+.1,.45,w-.2,.074,.02);
            for(const y of [1.63,1.815])rect(orange,x+.022,y,w-.044,.025);
          }
          rect('#6c6966',x+.03,2.702,w-.06,.04);
        }
      }
      if(blue){
        rect('#bc2238',-3.81,1.641,.16,.16,.08);
        rect(white,-3.786,1.707,.112,.028);
        label('出口',-3.54,1.72,.103,ink);
      }
    }
    if(blue)label('早稲田大学',s*-1.91,1.725,.158,'#342f33');
    else if(modern)modernMark(c,-.13*s,1.478,4.11,.369);
    else wordmark(c,-.13*s,1.535,4.6,.33);
    for(const a of [-4.99,-2.13,1.788,3.62]){
      const x=s*a;
      rect('#514443',x-.074,2.113,.148,.113,.014);
      rect('#e28a24',x-.061,2.124,.122,.089,.012);
      rect('#ffe59b',x-.052,2.131,.082,.023);
    }
  }
  function modernRear(){
    pane(-1.155,.156,2.31,1.006);
    rect('#10132266',-1.12,.19,2.24,.934,.026);
    rect('#aad7b3',.746,.853,.31,.246,.012);
    label('14',.901,.982,.203,'#193c35');
    modernMark(c,0,1.398,1.92,.209);
    line(seam,.012,-.816,2.61,-.816,1.838,.816,1.838,.816,2.61);
    for(const sign of [-1,1]){
      const x=sign*.948;
      rect('#471622',x-.177,1.862,.354,.308,.027);
      for(const d of [-.079,.079]){
        rect('#781e29',x+d-.07,1.89,.14,.242,.023);
        rect(d*sign>0?'#cb6741':'#cb3348',x+d-.042,1.999,.084,.077,.038);
      }
      rect('#571823',sign*.48-.079,2.5,.158,.047,.019);
      rect('#73303d',x-.116,2.653,.232,.1,.038);
      rect('#ffe5c6',x-.077,2.67,.154,.066,.028);
    }
    rect(white,-1.103,2.198,.145,.359,.027);
    rect('#b1aa99',-1.071,2.225,.081,.303,.023);
    rect('#1969ad',-.913,2.188,.236,.26,.028);
    rect(white,-.832,2.205,.052,.052,.026);
    line(white,.019,-.809,2.25,-.791,2.337,-.721,2.337,-.69,2.399);
    line(white,.016,-.8,2.29,-.737,2.29);
    c.beginPath();c.arc(-.815,2.356,.064,.17,4.18);c.stroke();
  }
  function end(front){
    if(modern&&!front)modernRear();
    else{
      pane(-1.103,.189,2.206,front?1.803:1.116,!front);
      if(front){
        if(blue){
          rect(ivory,-1.174,1.995,2.348,.104);
          for(const t of [2.002,2.067])rect(orange,-1.174,t,2.348,.024);
        }
        rect(ink,-.021,.49,.042,1.47);
        rect('#101820',-.99,1.826,1.98,.116,.03);
        for(const x of [-.95,.038]){
          line('#0e1013',.025,x+.105,1.91,x+.62,1.675);
          line('#0e1013',.031,x+.15,1.749,x+.87,1.62);
        }
      }else{
        rect(white,-.165,.975,.33,.221);
        label('12',0,1.09,.185,ink);
        if(!blue)wordmark(c,0,1.591,1.44,.108);
        line(seam,.011,-.815,2.61,-.815,1.893,.815,1.893,.815,2.61);
      }
      rect('#0c0e12',-.633,.243,1.266,.318,.034);
      label('早稲田大学',0,.405,.198);
      for(let i=0;i<19;i++)rect('#060c1447',-.6,.277+i*.014,1.2,.004);
      for(const s of [-1,1]){
        if(front){
          const x=s*.821;
          rect(ink,x-.236,2.135,.472,.209,.083);
          for(const d of [-.127,.037]){
            rect('#909da0',x+s*d-.078,2.16,.156,.156,.078);
            rect('#fffbe9',x+s*d-.061,2.174,.122,.115,.057);
          }
          rect('#ff9f32',x+s*.166-.039,2.17,.078,.134,.032);
        }else{
          const x=s*.975;
          rect('#431625',x-.09,1.892,.18,.56,.037);
          ['#f58c21','#c40921','#fe3640','#ede4ca'].forEach((v,i)=>{
            rect(v,x-.067,1.92+i*.128,.134,.114,.022);
            rect('#ffffff56',x-.05,1.941+i*.128,.081,.015);
          });
        }
      }
      if(front)for(let i=0;i<4;i++)rect(ink,-.436,2.112+i*.044,.872,.024,.009);
    }
    rect(ink,-.249,2.298,.498,.278,.012);
    rect('#194938',-.233,2.312,.466,.248);
    label('12-08',0,2.472,.121);
    line(white,.009,-.094,2.36,.094,2.36);
    rect(seam,-1.25,2.601,2.5,.024);
    rect('#ffffff39',-1.25,2.625,2.5,.019);
  }
  rect('#ffffff',0,0,2048,1856);
  panels.forEach(([x,y],i)=>{
    c.save();c.translate(x,y);c.scale(scale,scale);
    const half=i<2?5.29:1.29;
    rect(base,-half,-.04,2*half,3.15);
    if(blue){
      rect(roofTeal,-half,-.04,2*half,.221);
      rect(teal,-half,1.89,2*half,1.2);
      for(const t of [1.63,1.815])rect(orange,-half,t,2*half,.025);
      for(const t of [2.14,2.31]){
        if(i===2){rect(ivory,-half,t,2*half,.06);continue}
        if(i===3)continue;
        const s=i===0?-1:1;
        c.fillStyle=ivory;c.beginPath();c.moveTo(-s*half,t);
        c.bezierCurveTo(0,t+.02,2*s,t+.04,4.85*s,t-.23);
        c.bezierCurveTo(2*s,t+.17,0,t+.09,-s*half,t+.06);c.fill();
      }
    }
    if(i<2)side(i===1);else end(i===2);
    rect(fade(0,2.8,'#ffffff24','#ffffff00','#31072000','#20141c0a','#20141c36'),-half,0,2*half,2.83);
    for(let j=0;j<half*180;j++){
      const u=(j*.618034%1*2-1)*half;
      rect('#3b2a1a17',u,2.79-(j*.314159%1)**4*.19,.009,.19);
    }
    c.restore();
  });

  // Wheel centres occupy a separate square, with constant UVs for plain paint
  // in the empty white region to the right.
  c.save();c.translate(1290,1490);
  function disc(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();
  }
  const metal=fade(-208,416,'#f7f4e5','#bcb8ae','#706d68','#ebe5d5','#878785');
  disc(0,0,215,metal);
  disc(0,0,192,'#605e5b');
  disc(0,0,182,metal);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=Math.cos(a),y=Math.sin(a);
    disc(x*151,y*151,25,'#e6e2d7');
    disc(x*151,y*151-3,23,'#242226');
    disc(x*88,y*88,16,'#474441');
    disc(x*88,y*88-3,11,'#d4d1c9');
    disc(x*88,y*88-4,7,'#85817e');
  }
  disc(0,0,67,'#474341');disc(0,0,59,metal);
  if(blue){
    disc(0,0,215,'#151f24be');
  }
  c.restore();
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

function build(kind){
  const blue=kind==='blue',modern=kind==='new';
  const map=paint(blue,modern),p=[],rgb=[],uv=[],indices=[[],[]],color=new T.Color();
  const roof=blue?roofTeal:crimson, rubber='#19191c';
  // Flat facets. The outside face has a consistent left-to-right texture axis
  // even where construction order changes at an arch.
  function face(tint,points,panel=-1,glass=false){
    const k=p.length/3;
    color.set(tint);
    for(const v of points){
      const [x,y,z]=v;
      p.push(x,y,z);rgb.push(color.r,color.g,color.b);
      let u=1830,t=1480;
      if(panel>=0){
        const [a,b]=panels[panel];
        u=a+scale*[x,-x,-z,z][panel];t=b+scale*(3.1-y);
      }else if(v.length===5){u=v[3];t=v[4]}
      uv.push(u/2048,1-t/1856);
    }
    for(let i=2;i<points.length;i++)indices[+glass].push(k,k+i-1,k+i);
  }
  function box(tint,x,y,z,l,h,w){
    const a=x-l/2,b=x+l/2,r=z-w/2,s=z+w/2,t=y+h;
    for(const u of [a,b])face(tint,[[u,y,r],[u,y,s],[u,t,s],[u,t,r]]);
    for(const u of [r,s])face(tint,[[a,y,u],[b,y,u],[b,t,u],[a,t,u]]);
    for(const u of [y,t])face(tint,[[a,u,r],[b,u,r],[b,u,s],[a,u,s]]);
  }
  const whitePaint='#ffffff';
  // Slightly radiused pillars wrap the end artwork around the corners.
  const levels=[.31,1.72,2.91,3,3.064,3.1], setbacks=[0,0,0,.006,.046,.128];
  for(const s of [-1,1]){
    const panel=s===1?0:1, end=s===1?2:3;
    const point=(x,y,d=1.25)=>[x,y,s*d];
    const side=(a,b,y,t)=>face(whitePaint,[point(a,y),point(b,y),point(b,t),point(a,t)],panel);
    // Two quarter circles joined by the flat end panel.
    function rim(h,d){
      const row=[];
      for(const k of [-1,1])for(let j=0;j<=3;j++){
        const a=(k<0?3-j:j)*Math.PI/6;
        row.push([s*(5.1+Math.cos(a)*d),h,k*(1.1+Math.sin(a)*d)]);
      }
      return row;
    }
    for(let i=1;i<levels.length;i++){
      const y=levels[i-1],t=levels[i],r=.15-setbacks[i-1],R=.15-setbacks[i];
      if(i>1)face(whitePaint,[point(-5.1,y,1.1+r),point(5.1,y,1.1+r),
        point(5.1,t,1.1+R),point(-5.1,t,1.1+R)],panel,i===2);
      const lo=rim(y,r),hi=rim(t,R);
      for(let j=1;j<hi.length;j++){
        if(i===1&&s===1&&j===4){
          const mid=rim(1.108,r);
          face(whitePaint,[lo[3],lo[4],mid[4],mid[3]],end);
          face(whitePaint,[mid[3],mid[4],hi[4],hi[3]],end,true);
        }else face(whitePaint,[lo[j-1],lo[j],hi[j],hi[j-1]],end,i===2);
      }
    }
    face(roof,rim(3.1,.022));
    face(rubber,rim(.31,.15));
    for(const [a,b] of [[-5.1,-3.5],[-2.26,2],[3.24,5.1]]){
      side(a,b,.31,1.72);
      face(rubber,[point(a,.31),point(b,.31),point(b,.31,.88),point(a,.31,.88)]);
    }
    for(const x of axles){
      face('#0d0e12',[point(x-.62,.31,.89),point(x+.62,.31,.89),
        point(x+.62,1.12,.89),point(x-.62,1.12,.89)]);
      for(const k of [-1,1]){
        const a=x+k*.55,b=x+k*.62;
        face(rubber,[point(a,.31),point(b,.31),point(b,.48),point(a,.48)]);
        face(rubber,[point(a,.31),point(a,.48),point(a,.48,.89),point(a,.31,.89)]);
      }
      function wheel(a,r,z,textured=false){
        const u=r*Math.cos(a),v=r*Math.sin(a),q=point(x+u,.48+v,z);
        if(textured)q.push(1290+s*u*700,1490-v*700);
        return q;
      }
      for(let i=0;i<32;i++){
        const a=i*Math.PI/16,b=(i+1)*Math.PI/16;
        function strip(tint,r,z,R,Z,metal=false){
          face(tint,[wheel(a,r,z,metal),wheel(b,r,z,metal),wheel(b,R,Z,metal),wheel(a,R,Z,metal)]);
        }
        if(i<16){
          const A=wheel(a,.62,1.25),B=wheel(b,.62,1.25);
          face(whitePaint,[A,B,point(B[0],1.72),point(A[0],1.72)],panel);
          strip('#292326',.62,1.25,.55,1.264);
          strip(rubber,.55,1.264,.55,.89);
        }
        strip('#131417',.48,.9,.48,1.16);
        strip('#272729',.48,1.16,.445,1.209);
        strip('#202024',.445,1.209,.317,1.218);
        strip('#111215',.317,1.218,.294,1.207);
        strip(whitePaint,.294,1.207,.271,1.228,true);
        strip(whitePaint,.271,1.228,.245,1.196,true);
        strip(whitePaint,.245,1.196,.158,1.196,true);
        strip(whitePaint,.158,1.196,.097,1.233,true);
        strip(whitePaint,.097,1.233,.081,1.252,true);
        face(whitePaint,[wheel(a,.081,1.252,true),wheel(b,.081,1.252,true),wheel(0,0,1.252,true)]);
      }
    }
    if(blue){
      box(ink,5.23,2.67,s*1.24,.58,.044,.048);
      box(ink,5.5,2.67,s*1.45,.045,.044,.45);
      box(ink,5.5,2.37,s*1.65,.044,.34,.041);
      box(ink,5.5,2.095,s*1.65,.128,.31,.185);
      box('#758994',5.43,2.107,s*1.65,.014,.282,.165);
    }else{
      box(ink,4.92,2.68,s*1.4,.05,.047,.43);
      box(ink,4.92,2.38,s*1.59,.044,.34,.041);
      box('#212126',4.92,2.09,s*1.59,.14,.332,.19);
      box('#758994',4.845,2.109,s*1.59,.012,.29,.162);
    }
    box(blue?teal:crimson,s*5.24,.32,0,.079,.151,2.26);
    if(modern&&s<0){
      // Carry the atlas fog lamps onto the projecting bumper.
      face(whitePaint,[[-5.28,.32,-1.13],[-5.28,.32,1.13],[-5.28,.471,1.13],[-5.28,.471,-1.13]],3);
    }
  }
  box('#19191d',0,.34,0,10.16,.52,1.77);
  face(roof,[[-5.1,3.1,-1.122],[5.1,3.1,-1.122],[5.1,3.1,1.122],[-5.1,3.1,1.122]]);
  // Low AC fairing with a shallow ramp at each end and a transverse joint.
  const sections=modern?[
    [-3.29,.016,.71],[-3.07,.135,.76],[-2.88,.153,.79],[-2.27,.153,.79],
    [-2.1,.227,.82],[2.59,.227,.82],[2.79,.19,.799],[2.98,.014,.74]
  ]:blue?[
    [-.87,.014,.58],[-.74,.156,.68],[-.51,.237,.72],[.27,.237,.72],
    [.59,.174,.69],[.89,.137,.65],[1.07,.014,.59]
  ]:[[-1.38,.01,.72],[-1.14,.198,.79],[-1,.225,.8],
    [1.48,.225,.8],[1.505,.225,.8],[2.02,.218,.79],[2.23,.135,.75],[2.31,.01,.71]];
  let prev;
  for(const [x,h,w] of sections){
    const row=[[-w,0],[-w,h*.65],[-w+.085,h],[w-.085,h],[w,h*.65],[w,0]]
      .map(([z,y])=>[x,3.1+y,z]);
    if(prev)for(let j=1;j<6;j++)face(x===1.505?'#462e35':roof,[prev[j-1],prev[j],row[j],row[j-1]]);
    if(!prev)face(roof,row);
    prev=row;
  }
  face(roof,prev);
  for(let i=0;i<24;i++){
    const vent=(j,r,y)=>[-3.78+r*Math.cos(j*Math.PI/12),y,r*Math.sin(j*Math.PI/12)];
    face(roof,[vent(i,.255,3.1),vent(i+1,.255,3.1),vent(i+1,.218,3.18),vent(i,.218,3.18)]);
    face(roof,[vent(i,.218,3.18),vent(i+1,.218,3.18),[-3.78,3.2,0]]);
  }
  const geometry=new T.BufferGeometry();
  for(const [name,data,n] of [['position',p,3],['color',rgb,3],['uv',uv,2]])
    geometry.setAttribute(name,new T.Float32BufferAttribute(data,n));
  geometry.setIndex(indices.flat());
  geometry.addGroup(0,indices[0].length,0);
  geometry.addGroup(indices[0].length,indices[1].length,1);
  geometry.computeVertexNormals();
  const material=[.49,.21].map((roughness,i)=>new T.MeshStandardMaterial({
    map,roughness,metalness:i ? .17 : .06,envMapIntensity:i ? .74 : .42,vertexColors:true,side:T.DoubleSide
  }));
  return {geometry,material};
}

const fleet=new Map();
export function schoolBuses(scene,solids,wx,wz,ground,list=[[808,971,0,'red']]){
  for(const [X,Z,a,kind] of list){
    const key=kind==='blue'||kind==='new'?kind:'red';
    if(!fleet.has(key))fleet.set(key,build(key));
    const {geometry,material}=fleet.get(key);
    const x=wx(X),z=wz(Z),c=Math.cos(a),s=Math.sin(a);
    const g=Math.max(ground(x,z),ground(x+c*4,z+s*4));
    const P=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
    const mesh=new T.Mesh(geometry,material);
    // Fit a plane at the tyre contacts. Keep the original upright collision prism.
    const heights=u=>[-1.04,1.04].map(v=>ground(...P(u,v)));
    const [rl,rr]=heights(-2.88),[fl,fr]=heights(2.62);
    const pitch=(fl+fr-rl-rr)/(2*5.5),roll=(rr+fr-rl-fl)/(2*2.08);
    mesh.position.set(x,(rl+rr+fl+fr)/4+.13*pitch-.012,z);
    mesh.rotation.set(-Math.atan(roll),-a,Math.atan(pitch),'YXZ');
    mesh.castShadow=mesh.receiveShadow=true;
    scene.add(mesh);
    solids.push({p:[P(-5.2,-1.25),P(5.2,-1.25),P(5.2,1.25),P(-5.2,1.25)],y0:-99,y1:g+3});
  }
}

/* NOTES-BUS.md
## Round 3 school buses

1. Placement. Pass [px, py, angle, kind] rows to schoolBuses. Omitting the list parks one red bus at (808, 971). An empty list parks none. Local +X points forward and −Z faces the kerb. The original tyre contact plane, ground offset and upright collision footprint are preserved.
2. Red. The crimson shell has a roof fairing, round rear vent, split windows, straps, seat backs, emergency door, three louvre banks and a two-door kerb side. Hand-drawn slab capitals span 4.6 × 0.33 m on both sides with a smaller rear mark. Both ends have Japanese destination displays. The rear includes a number card and vertical lamps.
3. Blue. The low-floor design uses ivory, teal and grey-teal panels, cream curves, orange lines, white window frames, a double front door, sliding centre door, Japanese university and exit labels, and polished hubs. The red kerb side, blue offside and unseen end details are estimates. Number card and plates use illustrative digits. Neither bus carries a mascot, logo or operator name.
4. Rendering. Each kind caches one indexed geometry and a 2048 × 1856 sRGB canvas atlas shared by two opaque material groups. The glazing uses the scene environment. Each bus has 3,346 triangles and two draw calls per main pass. The body measures 10.5 × 2.5 m with roof height 3.1 m before equipment.
5. Checks. node --check game/bus.js passed. A temporary Node harness using Three.js 0.170.0 checked both kinds for finite attributes, triangle area, resource reuse, material groups, wheel and arch intersections, fallback and empty lists, sloped tyre contacts and rotated collision bounds. Rays sampled 101 positions across each flank and end. U increased towards the viewer’s right and V increased upwards. Canvas commands were replayed through SVG for atlas inspection and a software projection. Browser rendering, Japanese font availability and in-game reflections remain unverified.
*/
