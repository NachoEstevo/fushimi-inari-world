// The kimono is shared with the shrine visitors. Tailor only the attendant's
// copy, retaining the woven map, original joints and material batches.
const fitted=new WeakMap();
export function fitShopKimono(mesh,owned){
 // Both attendants use the same full-length sleeves, bun and fringe.
 // Reuse the fit only inside this wardrobe's disposal boundary.
 const existing=fitted.get(mesh.geometry);
 if(existing&&owned.has(existing)){mesh.geometry=existing;return;}
 const geometry=mesh.geometry.clone();
 const {position,color,skinIndex}=geometry.attributes;
 const hair=mesh.material.name==='Hair';
 const fringe=mesh.skeleton.bones.findIndex(b=>b.name==='Fringe');
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
  let light;
  if(hair){
   const angle=Math.atan2(x,z+.036);
   const part=Math.sin(angle*9+y*8);
   const band=Math.exp(-(((y-2.526-part*.024)/.053)**2));
   light=.79+.25*Math.sin(angle*12+y*7)+.65*band;
   if(skinIndex.getX(i)===fringe){
    // Sweep one lock down the temple and leave the lash line clear.
    position.setZ(i,z+.018);
    light*=1.22;
   }
  }else{
   if(y<1.33)continue;
   // The contrasting thread is part of the original embroidery layer.
   // Tuck the sleeve inside that ring, including its low-poly corners.
   if(Math.abs(x)>1.15){
    position.setY(i,1.862+.985*(y-1.862));
    position.setZ(i,-.021+.985*(z+.021));
    continue;
   }
   if(z<0)continue;
   const u=Math.abs(x);
   // Darken the fold under the lapel. A fan of shallower creases
   // opens from the obi where the sleeves gather toward the shoulder.
   const edge=Math.abs(x-(y-1.77)*.56);
   const shadow=Math.exp(-(((edge-.066)/.045)**2));
   const fan=Math.sin((u-.15)*29+(y-1.63)*8);
   if(u>.31)light=.88+.26*Math.sin(u*38+y*11);
   else {
    light=.90+.258*fan-.43*shadow;
    position.setZ(i,z+.006*fan);
   }
  }
  color.setXYZ(i,Math.min(1,color.getX(i)*light),Math.min(1,color.getY(i)*light),Math.min(1,color.getZ(i)*light));
 }
 geometry.computeBoundingBox();geometry.computeBoundingSphere();
 fitted.set(mesh.geometry,geometry);
 mesh.geometry=geometry;
 owned.add(geometry);
}
