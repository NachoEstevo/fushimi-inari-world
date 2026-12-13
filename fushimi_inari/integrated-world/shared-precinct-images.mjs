// Only generated, content-addressed precinct PNGs participate. Cache source
// promises, not material textures: each parser owns sampler and color-space state.
const sources=new Map();
export function sharePrecinctImageSources(parser){
 const load=parser.loadImageSource.bind(parser);
 parser.loadImageSource=(index,loader)=>{
  const image=parser.json.images[index],uri=image.uri;
  if(!/^\.\.\/assets\/textures\/precinct-shared\/[a-f0-9]{64}\.png$/.test(uri??''))return load(index,loader);
  const key=new URL(uri,parser.options.path).href;
  let source=sources.get(key);
  if(!source){source=load(index,loader);sources.set(key,source);source.catch(()=>{if(sources.get(key)===source)sources.delete(key);});}
  return source.then(texture=>texture.clone());
 };
 return {name:'PrecinctSharedImageSources'};
}

// GLTFLoader is finished choosing the colour spaces and UV sets, and
// shrine refinement has finished editing its materials. The same roof PNGs
// now have identical, immutable views in three buildings. WebGPU allocates
// per Texture, even if the decoded Source is already shared by the parsers.
const roofSlots=['map','normalMap','metalnessMap','roughnessMap'];
const sampling=['colorSpace','format','type','channel','flipY','wrapS','wrapT','magFilter','minFilter',
 'anisotropy','generateMipmaps','premultiplyAlpha','rotation','matrixAutoUpdate'];
function sameView(a,b){
 return sampling.every(k=>a[k]===b[k])&&a.offset.equals(b.offset)&&a.repeat.equals(b.repeat)&&
  a.center.equals(b.center)&&(a.matrixAutoUpdate||a.matrix.equals(b.matrix));
}

export function reuseRoofTextures(scene,views){
 scene.traverse(o=>{
  if(!o.isMesh)return;
  for(const m of [].concat(o.material)){
   if(m?.name!=='MAT_Hiwadabuki_Bark_Roof')continue;
   for(const key of roofSlots){
    const t=m[key];
    if(!t?.isTexture||!t.source||t.isRenderTargetTexture)continue;
    const first=views.get(t.source);
    if(!first)views.set(t.source,t);
    else if(first!==t&&sameView(first,t))m[key]=first;
   }
  }
 });
}
