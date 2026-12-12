// Each site has a stable silhouette and palette, including after a route is
// omitted. The three GLBs contain the alternate pieces already skinned.
const outfits={
 aki:{top:0x24776b,bottom:0x344353,hair:0x372c38,kit:'Camera',glasses:true},
 reception:{top:0xc97e36,bottom:0x37445a,hair:0x453334,kit:'Backpack'},
 entrance:{top:0x99435f,bottom:0xe5b151,hair:0x292433,locks:1.14},
 temizuya:{top:0xa2bcb1,bottom:0x464657,hair:0x81483a,kit:'Satchel',locks:1.17},
 romon:{style:'Cardigan',top:0x465a7b,bottom:0x654e45,hair:0xb3aba5,glasses:true,elder:true,locks:.55},
 gehaiden:{top:0x3a6781,bottom:0xd88357,hair:0x403033,glasses:true,pin:false,locks:.72},
 naihaiden:{top:0xca6248,bottom:0x435673,hair:0x302833,kit:'Backpack'},
 'west-food-street-1':{style:'Tee',top:0x7193ad,bottom:0x414453,hair:0x342834,kit:'Visor'},
 'west-food-street-2':{top:0xc66748,bottom:0x3f4e62,hair:0x643d32,kit:'Backpack',locks:.78},
 'west-food-street-3':{top:0x45617b,bottom:0xe9a650,hair:0x302a30,glasses:true,pin:false},
 'east-food-street':{style:'Tee',top:0x958060,bottom:0x394150,hair:0x302637,kit:'Satchel'},
 'hommachi-north':{top:0x69788c,bottom:0x59413e,hair:0x503134,kit:'Scarf',pin:false,locks:.85},
 'hommachi-middle':{top:0xad4f50,bottom:0xb1ab77,hair:0x342331},
 'hommachi-south':{top:0x576749,bottom:0x393742,hair:0x594037,kit:'Visor'},
 'omotesando-west':{style:'Cardigan',top:0x89424e,bottom:0x363b51,hair:0xb2a8a1,glasses:true,elder:true,pin:false,locks:.58},
 'omotesando-middle':{top:0x6b5680,bottom:0xe6ad82,hair:0x413037},
 'omotesando-torii':{style:'Tee',top:0xb75a46,bottom:0x33475d,hair:0x382529,kit:'Satchel'},
 'urasando-street':{style:'Tee',top:0xc78e4f,bottom:0x654442,hair:0x713f31,glasses:true,kit:'Satchel',locks:1.09},
 'west-food-street-arrival':{top:0x9470a0,bottom:0xe7ad6a,hair:0x673f31,pin:false,locks:.63},
 'hommachi-between':{style:'Cardigan',top:0x695878,bottom:0x393741,hair:0x938b85,elder:true,glasses:true},
 'hommachi-south-rest':{style:'Tee',top:0x84945d,bottom:0x3d4b53,hair:0x322836,kit:'Camera',pin:false,locks:.69},
 'soft-serve':{style:'Tee',top:0xf6dfbd,bottom:0x403745,hair:0x643831,kit:'Apron'},
 grill:{style:'Tee',top:0xb7654c,bottom:0x363940,hair:0x332630,kit:'Apron'},
 senbei:{style:'Tee',top:0x3b786f,bottom:0xf2b149,hair:0x342636,kit:'Apron'}
};
const pieces=new Set(['Camera','Backpack','Visor','Scarf','Apron','Satchel']);

const layers={Shirt:'Shirt',Thread:'Shirt',Cardigan:'Cardigan',Buttons:'Cardigan',Tee:'Tee'};

export function dressVisitor(model,site,owned){
 const {top,bottom,hair,kit,glasses,elder,style='Shirt',locks=1,pin=true}=outfits[site]??{};
 const colors={[style]:top,Clothes:top,Pants:bottom,Band:bottom,Hair:hair};
 let skeleton;
 model.traverse(o=>{
  if(!o.isMesh)return;
  // SkeletonUtils duplicates the skeleton for every primitive. Each
  // traveler has a single skin and all its meshes share the same joints.
  if(o.isSkinnedMesh){
   skeleton??=o.skeleton;
   if(skeleton!==o.skeleton&&skeleton.bones.length===o.skeleton.bones.length&&skeleton.bones.every((b,i)=>b===o.skeleton.bones[i]))o.skeleton=skeleton;
  }
  const name=o.material.name;
  if(layers[name])o.visible=layers[name]===style;
  if(pieces.has(name))o.visible=name===kit;
  if(!colors[name])return;
  const m=o.material.clone();owned.add(m);o.material=m;
  m.color.setHex(colors[name]);
  if(m.userData.visitorCloth)m.color.multiplyScalar(1/m.map.userData.meanLinear);
 });
 // These tiny features fold inside the head when absent. They cost no
 // separate draw and retain the same skeleton across all instances.
 model.getObjectByName('Frames')?.scale.setScalar(glasses?1:.0001);
 model.getObjectByName('Maturity')?.scale.setScalar(elder?1:.0001);
 model.getObjectByName('Pin')?.scale.setScalar(pin?1:.0001);
 model.getObjectByName('Locks')?.scale.set(1,locks,1);
 return !!elder;
}
