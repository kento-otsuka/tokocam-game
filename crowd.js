import * as T from 'three';
import {Batch,portrait,trouserSeat} from './person.js';

export const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide});
// shirt, lower garment, cut, hair, bag, headwear
const looks=[
  ['#fcf6ea','#303855','pants','crop','pack'],
  ['#b0ccdb','#cfb68f','pants','bob'],
  ['#353942','#777664','pants','sweep','pack','cap'],
  ['#f1deb9','#355471','skirt','long','tote'],
  ['#92233d','#282634','shorts','crop','pack'],
  ['#c0d4b7','#faf0d6','pants','pony','tote'],
  ['#e0dfe6','#56586a','pants','sweep'],
  ['#e79e98','#544945','skirt','bob'],
  ['#396483','#d4bc94','pants','crop','pack','bucket'],
  ['#fffcef','#85927c','skirt','pony','tote'],
  ['#d59045','#383646','shorts','sweep',null,'cap'],
  ['#494568','#c0d0d4','pants','long','pack'],
  ['#9ec4ab','#475462','shorts','crop','tote'],
  ['#ebd494','#80534b','skirt','bob',null,'bucket'],
  ['#f2f1e7','#447281','pants','pony','pack','cap'],
  ['#77596c','#dad4bf','pants','sweep','tote']
];
export function figure(i){
  const [shirt,pants,cut,hair,bag,hat]=looks[i%looks.length];
  const skin=['#efbc98','#f6caaa','#cf9069','#e9ad87'][i%4],
    hairColor=['#231e27','#3a2924','#51332b','#332635','#644039'][i%5];
  const slim=['long','bob','pony'].includes(hair),w=slim?.92:1;
  const skirt=cut==='skirt',short=cut==='shorts',g=new T.Group();
  // bake() concatenates these streams directly. Each instance owns its buffers.
  function mount(batch,parent,x,y,z){
    const group=new T.Group(),m=new T.Mesh(batch.geometry().toNonIndexed(),mat);
    m.castShadow=true;group.add(m);parent.add(group);group.position.set(x,y,z);return group
  }
  const b=new Batch();
  portrait(b,{skin,hair,hairColor,hat,eyeTilt:i%4-1,jaw:slim?.94:1.07},true);
  for(let j=0;j<b.p.length;j+=3){b.p[j+1]+=1.478;b.p[j+2]+=.008}
  b.rings(skin,[[1390,50,49],[1442,40,43],[1512,44,47]],12,
    (p,a,i)=>{if(i)p[3]=new T.Color(skin).multiplyScalar(.72)});
  b.rings(shirt,[[839,170,123],[846,172,124],[938,160*w,111],[1021,144*w,99],
    [1194,151*w,105],[1301,162*w,109],[1359,169*w,86],[1381,145*w,69],
    [1401,94*w,55],[1421,46,45]],20,(p,a,i)=>{p[2]*=1+.018*Math.sin(7*a+i*.6)});
  if(skirt)b.rings(pants,[[509,239,181],[530,236,180],[804,163,115],[925,138,90]],24,
    (p,a)=>{p[2]*=1+.048*Math.sin(a*8)});

  if(bag==='pack'){
    const c=i%2?'#824c37':'#2e3641';
    b.rings(c,[[912,88,51,0,-153],[938,138,82,0,-166],[1244,137,81,0,-166],[1345,104,71,0,-155],[1354,12,10,0,-153]],12);
    for(const s of [-1,1])b.path(c,[[s*86,1294,-131],[s*97,1394,-49],[s*104,1392,43],[s*108,1300,96],[s*113,1080,81],[s*128,979,-128]],15,6)
  }
  if(bag==='tote'){
    const c=i%3?'#795748':'#eadbb7';
    b.rings(c,[[719,18,86,239],[746,41,138,239],[1011,34,136,232]],12);
    for(const z of [-94,94])b.path(c,[[232,1008,z],[208,1280,z],[142,1381,0]],8,5)
  }
  const body=mount(b,g,0,0,0);
  function arm(s){
    const a=new Batch();
    a.rings(shirt,[[-189,51,60,s*26],[-182,53,62,s*26],[-63,47,59,s*19],
      [-12,46,56,s*12],[12,39,50,s*5],[26,25,35,-s*9],[34,7,13,-s*27]],14,
      (p,t,i)=>{if(i>=4)p[1]-=s*Math.sin(t)*(i===4?13:i===5?9:3)+8*Math.cos(t)**2});
    a.rings(skin,[[-524,22,26,s*24,54],[-391,34,38,s*31,9],[-325,37,38,s*32,-12],[-281,36,38,s*31,-16],[-150,42,45,s*23]],10);
    a.rings(skin,[[-574,10,28,s*20,69],[-548,21,32,s*24,62],[-508,22,24,s*24,49]],9);
    a.path(skin,[[s*13,-538,78,12],[s*3,-562,98,10],[s*4,-581,100,3]],6);
    for(let j=0;j<4;j++){
      const z=91-15*j;
      a.path(skin,[[s*22,-559,z,8],[s*17,-590,z+6,8],
        [s*(4-j),-616+[6,0,5,13][j],z+7,3]],5)
    }
    return mount(a,body,s*.160*w,1.352,0)
  }
  function leg(s){
    const a=new Batch(),k=new Batch(),c=short||skirt?skin:pants;
    if(skirt)a.rings(skin,[[-441,52,57,0,5],[-301,58,64]],12);
    a.rings(pants,[[skirt?-321:-441,56,61,0,5],[skirt?-300:-396,62,67,0,5],[-164,77,84],[-94,77,94],[-64,76,96],[6,72,92],[29,44,52]],16,
      (p,a)=>{
        p[0]+=83*s;
        trouserSeat(p,a,s,Math.min(1,Math.max(0,(p[1]+150)/75)),153,103);
        p[0]-=83*s
      });
    k.rings(c,[[-402,37,42],[-355,short||skirt?33:49,short||skirt?38:55],[-143,54,61],[-34,51,58,0,5],[7,57,61,0,5],[36,43,46],[49,27,31],[56,1,1]],12);
    if(short||skirt)k.rings('#fffaed',[[-404,38,44],[-307,40,48]],10);
    k.rings(i%3?'#f6eee1':'#282732',[[-453,49,118,0,45],[-425,48,111,0,44],[-389,39,61,0,1],[-382,32,47]],12);
    k.rings('#dfdcd6',[[-465,0,0,0,45],[-465,46,113,0,45],[-460,50,121,0,45],[-447,50,120,0,45]],12);
    const hip=mount(a,g,s*.083,.885,0);
    return [hip,mount(k,hip,0,-.42,0)]
  }
  g.scale.setScalar(slim?.955+(i%4)*.012:1+(i%5)*.014);
  return {g,body,a:[arm(-1),arm(1)],l:[leg(-1),leg(1)]}
}
