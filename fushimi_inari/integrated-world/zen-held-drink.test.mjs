import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,Group,Mesh,BoxGeometry,MeshBasicMaterial,PerspectiveCamera} from 'three';
import {createZenHeldDrink} from './zen-held-drink.mjs';

test('each selected product is held, sips pause through UI and background time cannot finish a drink',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera(),events=[],drink=createZenHeldDrink({scene,camera,document:null,onConsume:event=>events.push(event)});
 assert.equal(drink.sip(),false);assert.equal(drink.preparationRoots.length,4);
 for(const productId of ['green-tea','water','coffee','citrus']){
  drink.collect({productId});assert.equal(drink.stats.productId,productId);assert.equal(drink.group.children.filter(c=>c.visible).length,1);assert.equal(drink.group.children.find(c=>c.visible).userData.productId,productId);
 }
 for(let i=0;i<3;i++){
  assert.equal(drink.sip(),true);assert.equal(drink.sip(),false);drink.update(2,{blocked:true});assert.equal(drink.stats.sips,3-i);
  drink.update(NaN);drink.update(30);assert.equal(drink.stats.sipping,true);assert.equal(drink.stats.sips,3-i);
  for(let j=0;j<14;j++)drink.update(.1);assert.equal(drink.stats.sips,2-i);
 }
 assert.equal(events.length,3);assert.equal(events[2].remaining,0);assert.equal(drink.sip(),false);drink.stow();assert.equal(drink.stats.visible,false);drink.dispose();assert.equal(scene.children.length,0);drink.dispose();
});

test('handed drinks reuse commerce resources, reset on replacement and never dispose borrowed geometry',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera(),geo=new BoxGeometry(),mat=new MeshBasicMaterial();let disposed=0;
 geo.addEventListener('dispose',()=>disposed++);mat.addEventListener('dispose',()=>disposed++);
 const commerce={createDrink(id){const model=new Group();model.userData.productId=id;model.add(new Mesh(geo,mat));return model;}};
 const drink=createZenHeldDrink({scene,camera,commerce,document:null});drink.collect({productId:'coffee'});drink.sip();drink.update(.1);drink.collect({productId:'water'});
 assert.equal(drink.stats.sipping,false);assert.equal(drink.stats.sips,3);drink.dispose();drink.dispose();assert.equal(disposed,0);assert.equal(scene.children.length,0);geo.dispose();mat.dispose();
});


test('the drink silhouette stays inside the default 45 degree view and clear of the near plane',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera(45,16/9,.2,12000),drink=createZenHeldDrink({scene,camera,document:null});
 for(const aspect of [16/9,320/568,390/844,540/720])for(const productId of ['green-tea','water','coffee','citrus']){
  camera.aspect=aspect;camera.updateProjectionMatrix();
  drink.collect({productId});drink.update(0);camera.updateMatrixWorld(true);
  for(const raised of [false,true]){
   if(raised){drink.sip();for(let i=0;i<14;i++)drink.update(.05);}
   scene.updateMatrixWorld(true);
   drink.group.traverseVisible(object=>{
    if(!object.isMesh)return;
    const position=object.geometry.attributes.position,point=object.position.clone();
    for(let i=0;i<position.count;i++){
     point.fromBufferAttribute(position,i).applyMatrix4(object.matrixWorld).project(camera);
     assert.ok(Math.abs(point.x)<1&&Math.abs(point.y)<1&&Math.abs(point.z)<1,productId+' remains clickable in frame');
     if(!raised&&aspect<1)assert.ok(point.y>-.40&&point.y<.60&&point.x>0,productId+' above touch actions');
    }
   });
  }
 }drink.dispose();
});

test('opening precedes the first completed sip, pauses with overlays and resets for a new vessel',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera(),events=[],progress=[];
 const commerce={createDrink(id){const model=new Group();model.userData.setOpenProgress=v=>progress.push([id,v]);return model;}};
 const drink=createZenHeldDrink({scene,camera,commerce,document:null,onOpen:e=>events.push(['open',e]),onConsume:e=>events.push(['sip',e])});
 drink.collect({productId:'coffee'});drink.sip();for(let i=0;i<3;i++)drink.update(.1);assert.equal(events.length,0);drink.update(30,{blocked:true});assert.equal(events.length,0);
 drink.update(.1);assert.equal(events[0][0],'open');assert.equal(events[0][1].kind,'can');assert.equal(drink.stats.sips,3);for(let i=0;i<10;i++)drink.update(.1);
 assert.equal(events[1][0],'sip');drink.sip();for(let i=0;i<14;i++)drink.update(.1);assert.equal(events.filter(e=>e[0]==='open').length,1);
 drink.collect({productId:'water'});assert.equal(drink.stats.opened,false);assert.deepEqual(progress.at(-1),['water',0]);drink.sip();drink.update(.1);drink.stow();for(let i=0;i<20;i++)drink.update(.1);assert.equal(events.filter(e=>e[0]==='open').length,1);drink.dispose();
});
