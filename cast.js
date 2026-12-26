import {person} from './person.js';

export const CAST={
  mio:{name:'ミオ',age:20,role:'Human sciences, year 2',height:1.62,build:.93,jaw:.95,eyeTilt:2.4,mouthWidth:16,
    skin:'#f8c7a8',hair:'bob',hairColor:'#292333',hat:'bucket',glasses:true,
    top:'open',topColor:'#a4cbe1',bottom:'wide',bottomColor:'#343445',bag:'recorder',
    expression:{brow:.18,smile:-.12,look:[.18,0]}},
  ken:{name:'ケン',age:20,role:'Sports sciences, year 2',height:1.81,build:1.1,headScale:.95,jaw:1.1,eyeTilt:1,browWeight:1.36,mouthWidth:21,
    skin:'#d59165',hair:'crop',hairColor:'#281f23',width:1.04,eyeSize:.94,
    top:'track',topColor:'#b71d3c',bottom:'shorts',bottomColor:'#25232c',
    expression:{smile:.92,brow:.24}},
  natsu:{name:'ナツ',age:22,role:'Year 4',height:1.68,build:.95,
    skin:'#efb48e',hair:'pony',hairColor:'#49302b',eyeY:72,eyeTilt:-.7,jaw:.92,browWeight:.85,backHat:true,
    top:'work',topColor:'#536e94',bottom:'ankle',bottomColor:'#d6be98',net:true,
    expression:{smile:.48,brow:-.35,look:[-.27,-.15]}},
  iwa:{name:'イワさん',age:62,role:'School bus driver',height:1.71,build:1.04,headScale:.95,
    skin:'#deaa84',hair:'crop',hairColor:'#999593',width:1.07,eyeTilt:-1,jaw:1.15,mouthWidth:21,eyeSize:.84,hat:'driver',
    top:'uniform',topColor:'#fffdfa',bottom:'straight',bottomColor:'#23324b',
    expression:{smile:.6,brow:-.25}},
  shin:{name:'新入生',age:19,role:'Incoming first year',height:1.69,build:.96,
    skin:'#f4bd9b',hair:'sweep',hairColor:'#523531',eyeSize:1.06,eyeTilt:.3,mouthWidth:16,
    top:'jacket',topColor:'#dbd9c4',bottom:'straight',bottomColor:'#495572',bag:'held',
    expression:{brow:-.82,smile:-.51,look:[.22,-.38]}}
};

export function castPerson(id){
  if(!Object.hasOwn(CAST,id))throw new RangeError('Unknown cast member '+id);
  return person({kind:id,hat:false,bag:false,net:false,...CAST[id]})
}
