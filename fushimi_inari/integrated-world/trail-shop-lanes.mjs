import {trailShopFront} from './trail-shop-frontages.mjs';

// The wide photographs show open paving along these counters. The stone
// gate opposite Suginoya leads sideways to Osugi; the public gallery ends at
// the shop edge, well before the next run of vermilion gates. The axial
// and reverse views of Hyotei in Kyoto1966's walk show the same opening
// opposite Omatsu: https://kyoto1966.blog.fc2.com/blog-entry-388.html
export function trailShopLaneExclusion(features){
 const lanes=[];
 for(const building of features.buildings){
  const front=trailShopFront(building);
  if(!front||!['ganriki','suginoya','hyotei'].includes(front.kind))continue;
  const path=features.paths.find(p=>p.id===front.route);
  if(!path)continue;
  const {a,b,kind}=front,dx=b[0]-a[0],dz=b[1]-a[1],width=Math.hypot(dx,dz);
  const ux=dx/width,uz=dz/width;
  for(let i=1;i<path.points.length;i++){
   const [x,,z]=path.points[i-1],[endX,,endZ]=path.points[i],vx=endX-x,vz=endZ-z,length2=vx*vx+vz*vz;
   if(!length2||Math.max(x,endX)<Math.min(a[0],b[0])-6||Math.min(x,endX)>Math.max(a[0],b[0])+6||
      Math.max(z,endZ)<Math.min(a[1],b[1])-6||Math.min(z,endZ)>Math.max(a[1],b[1])+6)continue;
   lanes.push({a,ux,uz,width,x,z,vx,vz,length2,kind});
  }
 }
 return ({x,z})=>{
  for(const lane of lanes){
   const dx=x-lane.a[0],dz=z-lane.a[1],along=dx*lane.ux+dz*lane.uz,out=dz*lane.ux-dx*lane.uz;
   if(along<0||along>lane.width||out<0||out>6)continue;
   const sx=x-lane.x,sz=z-lane.z,t=(sx*lane.vx+sz*lane.vz)/lane.length2;
   if(t<0||t>1||(sx-t*lane.vx)**2+(sz-t*lane.vz)**2>.65**2)continue;
   return 'photographed '+lane.kind+' shop lane';
  }
  return null;
 };
}
