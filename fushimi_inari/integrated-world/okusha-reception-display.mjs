import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {receptionBounds,receptionFinishes} from './reception-finishes.mjs';
import {votiveGate} from './reception-counter-goods.mjs';
import {foxEma} from './okusha-ema.mjs';

function offerings(d,x,y,z,bay){
 const wood='#aa6837',dark='#532929';
 d.block(x,y+.013,z,.974,.026,.378,dark,'cedar');
 d.block(x,y+.029,z,.96,.008,.368,'#b62318');
 const base=y+.033;
 for(const side of [-1,1])d.block(x+side*.477,y+.027,z,.014,.054,.379,wood,'cedar');
 if(bay%2===0){
  for(let i=-1;i<=1;i++)votiveGate(d,x+i*.292,base,z,i?.218:.289);
  return;
 }
 // The front of this building faces local -Z. A few example ema hang
 // from one low rail behind the tied packets, just as on the larger racks.
 const rail=z-.081,hook=base+.318;
 for(const side of [-1,1]){
  d.block(x+side*.428,base+.164,rail,.026,.328,.029,wood,'cedar','post');
  d.block(x+side*.428,base+.025,rail,.055,.05,.139,dark,'cedar');
 }
 d.block(x,hook,rail,.92,.029,.034,wood,'cedar');
 const face=(vertices,tint)=>{
  if(vertices.length===4)d.quad(...vertices,tint);
  else d.triangle(...vertices,tint);
 };
 for(let i=-1;i<=1;i++){
  const u=x+i*.268;
  foxEma(face,u,base+.173,rail+.04,1,.746,bay*5+i,.145);
  d.block(u,base+.017,z+.096,.2,.034,.131,'#fff0c9');
  const at=(a,v)=>[u+a,base+.035,z+.096+v];
  d.quad(at(-.085,.058),at(.085,.058),at(.085,-.058),at(-.085,-.058),'#fff','ema');
  d.block(u-.063,base+.021,z+.096,.008,.039,.136,'#ca3620');
 }
}

export function buildOkushaReceptionDisplay(root,materials){
 const name='Okusha reception votive display';if(root.getObjectByName(name))return null;
 const host=root.getObjectByName('Okusha gift and reception counter');
 const body=host?.children.find(o=>o.geometry?.parameters?.height===2.8);
 if(!body)return null;
 const {width:w,depth}=body.geometry.parameters,group=new THREE.Group();group.name=name;
 group.position.copy(host.position);group.rotation.copy(host.rotation);
 const display=merchantDisplay([0,0],[0,-1],0,receptionBounds),z=depth/2+.30;
 for(let bay=0;bay<4;bay++){
  const x=w/2-(bay+.5)*w/4;
  display.block(x,1.015,z,w/4-.26,.03,.46,'#b07743','cedar');
  offerings(display,x,1.03,z,bay);
 }
 // Reuse the same Juyosho stock map. Some legacy palettes have no woodMat
 // and the former fallback applied the outdoor paving to the entire shelf.
 const p=staticParts(group);p.put(display.finish(),receptionFinishes(materials).stock,false);
 const stats=p.flush();
 group.userData.provenance='June 2012 Okusha Street View shows reception and votive tables. Merchandise layout and small torii forms are interpretive; no current inventory claim.';
 root.add(group);return stats;
}
