// The table, shutters and unbroken walking barrier belong to the shop.
// The tea seller uses the narrow aisle beside the three Uji tins. Keep
// the interaction on the public side of the sill, in the open bay only.
export function teaSeller(assembly,clear){
 const shop=assembly.hommachiShops?.teaShop;
 if(!shop)return;
 const {mid:[mx,mz]=[],normal:[nx,nz]=[],floor}=shop;
 if(!Number.isFinite(mx+mz+nx+nz+floor)||nx<.99)return;
 const x=mx+.397*nz-.62*nx,z=mz-.397*nx-.62*nz,y=floor+.083;
 const outsideX=x+2.95*nx,outsideZ=z+2.95*nz;
 const grade=assembly.walkHeight(outsideX,outsideZ);
 if(Math.abs(grade-y)>.29||!assembly.isWalkable?.(outsideX,outsideZ)||
    !clear(x,z,.293,y)||!clear(outsideX,outsideZ,.36,grade))return;
 const focus={x:x+.735*nx,y:y+1.28,z:z+.735*nz,nx,nz,halfWidth:.18,halfHeight:.47};
 return {id:'Ōtani',kind:'otani',x,y,z,focus,yaw:Math.atan2(nx,nz),radius:.25,
  awning:[mx+.558*nx,floor+2.587,mz+.558*nz]};
}

export function visibleAtTeaCounter(person,eye){
 if(!person.focus)return false;
 const {x,z,focus:{nx,nz}}=person;
 const dx=eye.x-x,dz=eye.z-z;
 // At the plane of the front posts, the face must be clear of the
 // glazed bay (right) and the curtain (left). Use the current eye ray.
 const forward=dx*nx+dz*nz,lateral=dx*nz-dz*nx;
 return forward>.69&&lateral> -1.36*forward&&lateral<.63*forward;
}
