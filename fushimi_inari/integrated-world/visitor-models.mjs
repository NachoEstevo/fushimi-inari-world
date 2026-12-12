import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {visitorAssetURL} from './visitor-wardrobe.mjs';
import {createVisitorClothTexture,prepareVisitorTemplate} from './visitor-appearance.mjs';

// The desk, the shrine visitors and the shopping street use the same
// three files. Keep their immutable sources with this world only.
const worlds=new WeakMap();

function releaseSource(asset){
 const geometries=new Set(),materials=new Set(),skeletons=new Set();
 asset.scene.traverse(o=>{
  if(!o.isMesh)return;
  geometries.add(o.geometry);
  if(o.skeleton)skeletons.add(o.skeleton);
  for(const m of [o.material].flat())materials.add(m);
 });
 for(const g of geometries)g.dispose();
 for(const m of materials)m.dispose();
 for(const s of skeletons)s.dispose();
}

function createLibrary(loadAsset){
 const sources=new Map(),prepared=new Map();
 const loader=loadAsset?null:new GLTFLoader();
 let clothTexture;
 function load(file){
  if(!sources.has(file)){
   const request=Promise.resolve().then(()=>loadAsset?loadAsset(file):loader.loadAsync(visitorAssetURL(file)));
   // A failed request should not prevent a later part of the walk retrying.
   request.catch(()=>sources.delete(file));
   sources.set(file,request);
  }
  return sources.get(file);
 }
 function fit(asset,armFactor=.85){
  let variants=prepared.get(asset);
  if(!variants){variants=new Map();prepared.set(asset,variants);}
  if(!variants.has(armFactor)){
   clothTexture??=createVisitorClothTexture();
   variants.set(armFactor,prepareVisitorTemplate(asset,{clothTexture,armFactor}));
  }
  return variants.get(armFactor);
 }
 function dispose(){
  for(const variants of prepared.values())for(const model of variants.values())model.dispose();
  prepared.clear();clothTexture?.dispose();
  // Injected sources remain the property of their caller. In-flight
  // production requests release their geometry even after a restart.
  if(!loadAsset)for(const request of sources.values())request.then(releaseSource,()=>{});
  sources.clear();
 }
 return {load,fit,dispose,users:0};
}

function library(root){
 if(!worlds.has(root))worlds.set(root,createLibrary());
 return worlds.get(root);
}

// Reception may start before either crowd. It modifies a separate copy
// of the robe and owns its meshes independently of the walking routes.
export const receptionSource=root=>library(root).load('Kimono_Female');

export function openVisitorModels(root,loadAsset){
 const models=loadAsset?createLibrary(loadAsset):library(root);
 models.users++;
 let closed=false;
 return {load:models.load,fit:models.fit,dispose(){
  if(closed)return;
  closed=true;
  if(--models.users)return;
  if(!loadAsset)worlds.delete(root);
  models.dispose();
 }};
}
