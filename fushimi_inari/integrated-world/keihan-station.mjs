import * as THREE from 'three';
import {drawDirectionDisplay} from './keihan-platform-gallery.mjs';
import {drawStationFascia,drawStationTransom,drawStationShutter} from './keihan-station-art.mjs';
import {drawPlatformExit,visitorPosterMaterial} from './keihan-station-posters.mjs';
import {platformChairs,lockerZ,wallX,wallYaw,posterZ,gateHeader,mountPlatformPrints} from './keihan-station-platform.mjs';
export {KEIHAN_POSTER_CONTENT} from './keihan-station-posters.mjs';
import {keihanCab} from './keihan-cab.mjs';
import {carriageFinish,carriageFinishMaterial} from './keihan-train-finishes.mjs';
import {keihanCabinDisplayMaterial} from './keihan-cabin-display.mjs';
import {boardingWindowTrim,carriageWindow,carriageSide,detailKeihanCar,detailKeihanDoor,keihanServiceMaterial} from './keihan-train-detail.mjs';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {createKeihanStationSpec} from './keihan-station-spec.mjs?v=recorded-immersion-8';
import {stationSleepers,undercarriage} from './keihan-undercarriage.mjs';
import {warningRuns,warningTileUV} from './station-tactile-detail.mjs';
import {stationCanopy,shadeLacquer} from './keihan-platform-canopy.mjs';
import {lightPlatform} from './keihan-platform-light.mjs';
import {keihanRampMaterial} from './keihan-ramp-material.mjs';

const NAME='Keihan Fushimi-Inari P2 arrival';
const clamp=n=>Math.max(0,Math.min(1,Number.isFinite(n)?n:0));
function labelMaterial(text,background='#27343e',aspect,draw){
 const material=new THREE.MeshBasicMaterial({color:background,toneMapped:false});
 material.userData.label=text;
 if(!globalThis.document?.createElement)return material;
 const c=document.createElement('canvas');
 c.height=192;c.width=Math.min(2048,Math.round(c.height*aspect));
 const ctx=c.getContext('2d');if(!ctx)return material;
 ctx.fillStyle=background;ctx.fillRect(0,0,c.width,c.height);
 if(draw)draw(ctx);
 else{
  ctx.fillStyle='#f1eee0';ctx.font='bold 80px sans-serif';
  ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(text,c.width/2,c.height/2,c.width-40);
 }
 const map=new THREE.CanvasTexture(c);map.anisotropy=4;map.colorSpace=THREE.SRGBColorSpace;
 material.map=map;material.color.set('#ffffff');
 return material;
}
// This station owns only its real mapped railway/gate envelopes. The old JR
// station remains a separate destination; integration chooses the arrival.
export function buildKeihanStation(root,materials,features,surfaces,options={}){
 const previous=root.getObjectByName(NAME);if(previous)return previous.userData.api;
 const spec=options.spec??createKeihanStationSpec(features,surfaces);if(!spec)return {built:false,builtIds:[],reason:'Keihan mapped gate/platform contract unavailable'};
 const group=new THREE.Group();group.name=NAME;
 const p={floor:new THREE.MeshStandardMaterial({color:'#777b79',roughness:.98}),stone:new THREE.MeshStandardMaterial({color:'#b7b6ac',roughness:.94}),dark:new THREE.MeshStandardMaterial({color:'#27323a',roughness:.78}),red:new THREE.MeshStandardMaterial({color:'#c03220',roughness:.55}),cream:new THREE.MeshStandardMaterial({color:'#e6e3d6',roughness:.91}),metal:new THREE.MeshStandardMaterial({color:'#9aa3a5',metalness:.5,roughness:.4}),yellow:new THREE.MeshStandardMaterial({color:'#d7ae35',roughness:.85}),green:new THREE.MeshStandardMaterial({color:'#245b4b',roughness:.63}),seat:carriageFinishMaterial(),glass:new THREE.MeshStandardMaterial({color:'#aec1be',transparent:true,opacity:.12,depthWrite:false,roughness:.12,side:THREE.DoubleSide}),light:new THREE.MeshStandardMaterial({color:'#eee9da',emissive:'#f6e3b8',emissiveIntensity:.35})};
 p.glass.alphaMap=p.seat.map;
 p.wallBand=new THREE.MeshStandardMaterial({color:'#66707c',roughness:.9,emissive:'#66707c',emissiveIntensity:.035});
 // Separate surface ownership before batching: train shells, seats, roof beams
 // and rail ballast retain their original shared palette and metric UVs.
 for(const [name,source,role]of [['deck','floor','platform-deck'],['wallStone','stone','platform-wall'],['wallPanel','wallBand','platform-wall'],['wallCream','cream','platform-wall']]){p[name]=p[source].clone();p[name].userData.stationSurfaceRole=role;}
 const parts=staticParts(group),colliders=[],topTriangles=[],labels=[];
 const collider=(x,z,w,d,yaw,lo,hi,tag)=>colliders.push({type:'box',args:[x,z,w/2,d/2,yaw,lo,hi,tag]});
 const box=(w,h,d,x,y,z,material)=>parts.box(w,h,d,x,y,z,material);
 const wall=(a,b,bottom,height,thickness,material,tag)=>{const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx),g=new THREE.BoxGeometry(length,height,thickness);g.rotateY(yaw);g.translate((a[0]+b[0])/2,bottom+height/2,(a[1]+b[1])/2);const result=parts.put(g,material);if(tag)collider((a[0]+b[0])/2,(a[1]+b[1])/2,length,thickness,yaw,bottom,bottom+height,tag);return result;};
 function slab(ring,height,bottom,material=p.deck,topUV){
  const y=typeof height==='function'?height:()=>height;
  for(const face of THREE.ShapeUtils.triangulateShape(ring.map(q=>new THREE.Vector2(...q)),[])){
   const vertices=face.map(i=>[ring[i][0],y(...ring[i]),ring[i][1]]),[a,b,c]=vertices;
   const geometry=parts.sheet([...a,...c,...b],material);
   if(topUV)geometry.setAttribute('uv',new THREE.Float32BufferAttribute([a,c,b].flatMap(topUV),2));
   topTriangles.push([a,c,b].map(v=>v.map(Math.fround)));
  }
  for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];parts.sheet([a[0],bottom,a[1],a[0],y(...a),a[1],b[0],y(...b),b[1],a[0],bottom,a[1],b[0],y(...b),b[1],b[0],bottom,b[1]],p.stone);}
 }
 const label=(text,width,height,position,rotation=0,bg,draw)=>{const mat=labelMaterial(text,bg,width/height,draw),mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,height),mat);mesh.position.set(...position);mesh.rotation.y=rotation;mesh.name=text;group.add(mesh);labels.push(mat);return mesh;};
 for(const platform of [spec.platform2,spec.platform1])slab(platform.points,spec.platformFloor,spec.railTop-.35);
 // The east outer wall is the real obstacle seen directly after disembarking.
 // It never opens toward the shrine: the public exit is SOUTH, on the right.
 const eastEdge=[[-299.854,-152.040],[-298.340,-201.255],[-303.129,-201.611],[-305.136,-203.503],[-301.979,-303.891]];
 for(let i=1;i<eastEdge.length;i++){wall(eastEdge[i-1],eastEdge[i],spec.platformFloor,1.08,.16,p.wallStone,'keihan-p2-outer-wall');wall(eastEdge[i-1],eastEdge[i],spec.platformFloor+1.08,1.36,.16,p.wallPanel);wall(eastEdge[i-1],eastEdge[i],spec.platformFloor+2.44,.66,.14,p.wallCream);}
 // Close the gap between the 3.10 m wall and the roof soffit.
 for(let i=1;i<eastEdge.length;i++)wall(eastEdge[i-1],eastEdge[i],spec.platformFloor+3.09,.17,.24,p.dark);
 stationCanopy(parts,p,spec.platformFloor,collider);
 // Rail safety boundaries are navigation constraints, not invented fences.
 for(const run of warningRuns(spec)){
  const {a,b,side}=run,p2=side===1;
  const tactile=[a,b].map(q=>q.map((v,i)=>v+spec.track.east[i]*.46*side));
  const tiles=wall(tactile[0],tactile[1],spec.platformFloor+.002,.016,.34,p.yellow);
  warningTileUV(tiles,run,spec.track.east);
  if(p2){const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),door=spec.train.doorPosition,t=((door[0]-a[0])*dx+(door[2]-a[1])*dz)/(len*len),gap=.92/len;
   for(const [lo,hi]of [[0,t-gap],[t+gap,1]])collider(a[0]+dx*(lo+hi)/2,a[1]+dz*(lo+hi)/2,len*(hi-lo),.10,-Math.atan2(dz,dx),spec.platformFloor-.2,spec.platformFloor+1.7,'keihan-platform-rail-edge');
  }else{const dx=b[0]-a[0],dz=b[1]-a[1];collider((a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(dx,dz),.10,-Math.atan2(dz,dx),spec.platformFloor-.2,spec.platformFloor+1.7,'keihan-p1-rail-edge');}}
 // Source-colored columns and canopy, with the local porch intentionally
 // modeled from the 2017 redesign, rather than JR's white tiled station.
 for(let bay=-294;bay<=-157;bay+=10){
  // Keep the vermilion post in the bay between information frames.
  const z=bay===-184?-183.15:bay;
  const columnX=z>=-201?wallX(z)-.17:-304.0+(z+204)*-.031;
  parts.beam([columnX,spec.platformFloor,z],[columnX,spec.platformFloor+3.1,z],.10,p.red,.10,8);
  box(4.1,.14,.14,columnX-1.7,spec.platformFloor+3.13,z,p.metal);
 }
 for(const [x,z,w,d]of [[-305.1,-249,3.2,96],[-319.0,-228,3.8,148]])box(w,.13,d,x,spec.platformFloor+3.24,z,p.dark);
 // Wide platform end to the narrower south gate, with disjoint top ownership.
 const head=spec.gate.rampHead,foot=spec.gate.rampFoot,rampWidth=2.5,dx=foot[0]-head[0],dz=foot[2]-head[2],length=Math.hypot(dx,dz),nx=dz/length,nz=-dx/length;
 const rampRing=[[head[0]-nx*rampWidth/2,head[2]-nz*rampWidth/2],[head[0]+nx*rampWidth/2,head[2]+nz*rampWidth/2],[foot[0]+nx*rampWidth/2,foot[2]+nz*rampWidth/2],[foot[0]-nx*rampWidth/2,foot[2]-nz*rampWidth/2]];
 slab([[-304.543,-152.207],[-299.854,-152.040],rampRing[1],rampRing[0]],spec.platformFloor,spec.railTop-.35);
 const rampY=(x,z)=>head[1]+(foot[1]-head[1])*Math.max(0,Math.min(1,((x-head[0])*dx+(z-head[2])*dz)/(length*length)));
 const rampMaterial=keihanRampMaterial(),rampUV=([x,y,z])=>[((x-head[0])*nx+(z-head[2])*nz)/rampWidth+.5,((x-head[0])*dx+(z-head[2])*dz)/length/rampMaterial.userData.panelLength];
 slab(rampRing,rampY,Math.min(head[1],foot[1])-.35,rampMaterial,rampUV);
 for(const side of [-1,1]){const a=[head[0]+side*nx*1.33,head[1]+.92,head[2]+side*nz*1.33],b=[foot[0]+side*nx*1.33,foot[1]+.92,foot[2]+side*nz*1.33];parts.beam(a,b,.025,p.metal,.025,6);for(let t=.08;t<=.95;t+=.22){const x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t,y=rampY(x,z);box(.055,.94,.055,x,y+.47,z,p.metal);}collider((a[0]+b[0])/2,(a[2]+b[2])/2,length,.055,-Math.atan2(dz,dx),Math.min(head[1],foot[1]),Math.max(head[1],foot[1])+.96,'keihan-ramp-side-rail');}
 // Two source entrance roofs and vermilion cylindrical colonnade. The main
 // walking ramp is west of these posts; no flat slab hides its slope.
 box(5.5,.26,20.1,-302.55,spec.publicExit.position[1]+3.4,-142.22,p.dark);
 for(let z=-150.7;z<=-132.4;z+=1.35){parts.beam([-300.48,rampY(-300.48,z),z],[-300.48,spec.publicExit.position[1]+3.27,z],.095,p.red,.095,8);box(5.3,.075,.075,-302.55,spec.publicExit.position[1]+3.24,z,p.red);collider(-300.48,z,.20,.20,0,rampY(-300.48,z),spec.publicExit.position[1]+3.3,'keihan-entry-column');}
 // Retain mapped shop/office envelope west of the public exit. Its south
 // shutter and fascia are visible from the user's October2024 Street View.
 const shopFloor=spec.gate.rampFoot[1];box(3.77,2.65,9.84,-307.568,shopFloor+1.325,-137.235,p.dark);
 collider(-307.568,-137.235,3.77,9.84,0,shopFloor,shopFloor+2.65,'keihan-senboninari-envelope');
 box(3.4,1.65,.035,-307.568,shopFloor+1.25,-132.285,p.stone);
 for(let y=shopFloor+.5;y<=shopFloor+2.05;y+=.12)box(3.38,.015,.035,-307.568,y,-132.258,p.metal);
 label('SENBONINARI  千本いなり',2.761,.395,[-307.29,shopFloor+2.32,-132.24],0,undefined,drawStationShutter);
 label('KEIHAN  京阪電車  伏見稲荷駅',4.89,.705,[-302.8,spec.publicExit.position[1]+3.103,-132.13],0,undefined,drawStationFascia);
 for(const x of [-305.0,-303.4,-301.8]){
  box(.40,.87,1.45,x,spec.platformFloor+.435,-151.45,p.metal);
  box(.39,.07,1.45,x,spec.platformFloor+.90,-151.45,p.dark);
  // The reader plinth shares the casing finish, keeping the green enamel on the cars.
  box(.26,.035,.26,x,spec.platformFloor+.955,-151.10,p.dark);
  collider(x,-151.45,.4,1.45,0,spec.platformFloor,spec.platformFloor+.96,'keihan-fare-gate');
 }
 const exitSignZ=posterZ[1],exitSignX=wallX(exitSignZ)-.238;
 const exitCase=new THREE.BoxGeometry(2.311,.435,.095).rotateY(wallYaw);
 parts.put(exitCase.translate(exitSignX+.052,spec.platformFloor+2.702,exitSignZ),p.dark);
 label('出口  Exit  →',2.22,.38,[exitSignX,spec.platformFloor+2.702,exitSignZ],wallYaw,'#f7c540',drawPlatformExit);
 // The direction display hangs from the canopy, with a blank steel back
 // when seen on the way from the gates to the train.
 box(2.528,.573,.114,-302.2,spec.platformFloor+2.60,-161.238,p.dark);
 for(const x of [-303.1,-301.3])box(.038,.32,.038,x,spec.platformFloor+3.03,-161.238,p.metal);
 label('2  淀屋橋・中之島方面  Osaka',2.49,.537,[-302.2,spec.platformFloor+2.60,-161.3],Math.PI,undefined,drawDirectionDisplay);
 label('伏見稲荷  Fushimi-inari',gateHeader.width,gateHeader.height,[gateHeader.x,spec.platformFloor+gateHeader.y,gateHeader.z],Math.PI,undefined,drawStationTransom);
 // Observed wall equipment: paired molded seats, lockers, framed information,
 // two drinks cabinets. Small products share batches; no per-bottle objects.
 platformChairs(parts,p,spec.platformFloor,collider);
 // Detailed interactive cabinets are installed after static batching.
 for(const z of [-169.0,-170.25])collider(-299.65,z,.78,1.14,0,spec.platformFloor,spec.platformFloor+1.85,'keihan-platform-vending');
 // One carcass behind all fifteen doors. Their key slots and pull tags are
 // on the close-range artwork, so no duplicate controls are buried inside.
 box(.65,1.9,3.23,-299.8,spec.platformFloor+.95,lockerZ,p.dark);
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
  box(.051,.599,.635,-300.15,spec.platformFloor+.379+j*.609,lockerZ+(i-2)*.6444,p.metal);
 }
 collider(-299.82,lockerZ,.74,3.304,0,spec.platformFloor,spec.platformFloor+1.95,'keihan-platform-lockers');
 const posterMaterial=visitorPosterMaterial();labels.push(posterMaterial);
 mountPlatformPrints(parts,spec.platformFloor,p,posterMaterial);
 const railGroup=new THREE.Group();railGroup.position.set(spec.track.origin[0],spec.railTop,spec.track.origin[1]);railGroup.rotation.y=spec.track.yaw;group.add(railGroup);const rails=staticParts(railGroup);
 for(const u of [0,-spec.track.trackSpacing]){rails.box(2.8,.22,180,u,-.27,-65,p.floor);for(const side of [-1,1])rails.box(.065,.12,180,u+side*spec.track.gauge/2,-.03,-65,p.metal);stationSleepers(rails,p.dark,u);}
 // Model the catenary in coarse shared batches; these are visual context,
 // never extra shadow lights or individual animated equipment objects.
 for(const z of [-280,-220,-161]){box(.14,7,.14,-296,spec.railTop+3.5,z,p.metal);box(.14,7,.14,-327,spec.railTop+3.5,z,p.metal);box(31,.14,.14,-311.5,spec.railTop+7,z,p.metal);}
 rails.box(.025,.025,180,0,5.55,-65,p.dark);rails.box(.025,.025,180,-spec.track.trackSpacing,5.55,-65,p.dark);
 const railStats=rails.flush(),stationStats=parts.flush();
 shadeLacquer(group,p.red,spec.platformFloor);
 lightPlatform(group,spec,options.platformLight,rampMaterial);

 // Seven-car 13000-family interpretation: sourced 18.7m intermediate-car
 // length and 2.792m width, three doors, green/white livery. No JR labels.
 const trainGroup=new THREE.Group();trainGroup.name='Keihan 13000 appearance local';trainGroup.position.set(spec.track.origin[0],spec.train.floor,spec.track.origin[1]);trainGroup.rotation.y=spec.track.yaw;trainGroup.userData.dynamic=true;group.add(trainGroup);
 const trainParts=staticParts(trainGroup),doors=[];
 const destination=keihanServiceMaterial(),cabinDisplay=keihanCabinDisplayMaterial(),trainPalette={...p,service:destination,cabinDisplay};labels.push(destination,cabinDisplay);
 for(const [carIndex,center]of spec.train.carCenters.entries()){
  const {carWidth:W,carLength:L}=spec.train,selectedCar=carIndex===spec.train.selectedCar;
  const cabin=selectedCar?p.cream:null,doorPanel=selectedCar?p.dark:null;
  trainParts.box(W,.16,L,0,-.08,center,p.floor);trainParts.box(W,.15,L,0,2.98,center,p.cream);trainParts.box(2.0,.27,L-1,0,3.18,center,p.metal);
  for(const end of [-1,1]){if(end===1&&carIndex===spec.train.carCenters.length-1)continue;trainParts.box(W,2.95,.12,0,1.45,center+end*L/2,p.cream);trainParts.box(.80,1.9,.025,0,1.13,center+end*(L/2+.065),p.dark);}
  for(const side of [-1,1]){
   carriageSide(trainParts,.075,.35,L,side*W/2,2.775,center,p.green,false,cabin);
   const boundaries=[-L/2,...spec.train.doorOffsets.flatMap(v=>[v-.65,v+.65]),L/2];
   for(let i=0;i<boundaries.length-1;i+=2){const lo=boundaries[i],hi=boundaries[i+1],span=hi-lo,mid=(lo+hi)/2;
    carriageSide(trainParts,.075,1.08,span,side*W/2,.54,center+mid,p.cream,selectedCar);
    const belt=new THREE.PlaneGeometry(span-.01,.080).rotateY(side*Math.PI/2);
    carriageFinish(trainParts,p.seat,'grip',belt.translate(side*(W/2+.071),1.029,center+mid));
    carriageSide(trainParts,.075,.22,span,side*W/2,1.19,center+mid,p.green,selectedCar,cabin);
    carriageSide(trainParts,.075,.21,span,side*W/2,2.50,center+mid,p.green,selectedCar,cabin);
    for(const edge of [lo+.04,hi-.04])carriageSide(trainParts,.08,1.10,.08,side*W/2,1.85,center+edge,p.dark,true);
    const a=selectedCar&&lo>-L/2 ? .609 : 0,b=selectedCar&&hi<L/2 ? .609 : 0;
    carriageWindow(trainParts,side,side*W/2,1.85,center+mid+(a-b)*.5,Math.max(.04,span-.16-a-b),1.1,p.glass);
    // Bucket seats and end partitions are built by detailKeihanCar.
   }
   for(const v of spec.train.doorOffsets)carriageSide(trainParts,.075,.21,1.30,side*W/2,2.50,center+v,p.green,false,cabin);
   for(const [doorIndex,v]of spec.train.doorOffsets.entries())for(const half of [-1,1]){
    const selected=selectedCar&&doorIndex===spec.train.selectedDoor&&side===1,leaf=new THREE.Group();leaf.name=`Keihan car ${carIndex+1} door ${doorIndex+1} ${side} ${half}`;leaf.position.set(side*(W/2+.01),0,center+v+half*.325);
    const lp=selected?staticParts(leaf):trainParts;
    const dx=selected?0:leaf.position.x,dz=selected?0:leaf.position.z;
    const lb=(w,h,d,x,y,z,mat)=>{
     if(selected&&mat===p.yellow)return carriageFinish(lp,p.seat,'sill',new THREE.BoxGeometry(w,h,d).translate(x,y,z));
     lp.box(w,h,d,x+dx,y,z+dz,mat);
    };
    const stripe=new THREE.PlaneGeometry(.639,.08).rotateY(side*Math.PI/2);
    carriageFinish(lp,p.seat,'grip',stripe.translate(dx+side*.033,1.029,dz));
    if(!selected){
     const seal=new THREE.PlaneGeometry(.026,2.392).rotateY(side*Math.PI/2);
     lp.put(seal.translate(dx+side*.045,1.198,dz-half*.32),p.dark);
     for(const h of [1.219,2.105]){
      const gasket=new THREE.PlaneGeometry(.54,.027).rotateY(side*Math.PI/2);
      lp.put(gasket.translate(dx+side*.034,h,dz),p.dark);
     }
    }
    carriageSide(lp,.06,1.08,.648,dx,.54,dz,p.cream,selectedCar);
    carriageSide(lp,.06,.14,.64,dx,1.15,dz,p.green,selectedCar,doorPanel);
    carriageSide(lp,.06,.30,.64,dx,2.25,dz,p.green,selectedCar,doorPanel);
    for(const edge of [-1,1])carriageSide(lp,.06,.88,.085,dx,1.66,dz+edge*.2775,p.green,selectedCar,doorPanel);
    carriageWindow(lp,side,dx,1.66,dz,.47,.88,p.glass);
    lb(.075,.045,.64,0,.025,0,p.yellow);
    if(selectedCar)detailKeihanDoor(lb,p,side,half);
    if(selectedCar&&doorIndex===spec.train.selectedDoor)boardingWindowTrim(lp,p.seat,dx,dz,selected?[-1,1]:[-side]);
    if(selected){
     lp.flush();trainGroup.add(leaf);doors.push({leaf,base:leaf.position.z,half});
    }
   }
  }
  detailKeihanCar(trainParts,spec,trainPalette,carIndex,center);
  undercarriage(trainParts,p,spec,center,carIndex===spec.train.carCenters.length-1);
 }
 keihanCab(trainParts,spec,trainPalette);
 const trainStats=trainParts.flush();
 // Transparent panes in a depth-only shadow atlas otherwise seal every
 // window, including both moving leaves. Keep the mullions as casters.
 trainGroup.traverse(o=>{if(o.material===p.glass)o.castShadow=false;});

 const selectedV=spec.train.selectedV;
 const thresholdGroup=new THREE.Group();thresholdGroup.name='Keihan selected doorway threshold';thresholdGroup.position.copy(trainGroup.position);thresholdGroup.rotation.y=spec.track.yaw;thresholdGroup.userData.dynamic=true;group.add(thresholdGroup);const threshold=staticParts(thresholdGroup);threshold.box(.38,.035,1.30,spec.train.bodyHalfWidth+.10,-.0175,selectedV,p.metal);threshold.flush();
 const doorCenter=spec.track.local(spec.train.carWidth/2,selectedV),closedDoorCollider={type:'box',args:[doorCenter[0],doorCenter[1],.05,.65,spec.track.yaw,spec.train.floor,spec.train.floor+2.4,'keihan-closed-train-door']};
 // All static surfaces are indexed once. Walking never traverses train meshes
 // or a station-wide triangle list to find its height.
 const cells=new Map(),cellSize=4;
 for(const triangle of topTriangles){const xs=triangle.map(p=>p[0]),zs=triangle.map(p=>p[2]);for(let x=Math.floor(Math.min(...xs)/cellSize);x<=Math.floor(Math.max(...xs)/cellSize);x++)for(let z=Math.floor(Math.min(...zs)/cellSize);z<=Math.floor(Math.max(...zs)/cellSize);z++){const key=x+','+z;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(triangle);}}
 const surfaceHeight=(x,z)=>{
  if(x<-330||x>-293||z<-310||z>-131)return null;
  for(const [a,b,c]of cells.get(Math.floor(x/cellSize)+','+Math.floor(z/cellSize))??[]){const den=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(den)<1e-10)continue;const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/den,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/den;if(Math.min(u,v,1-u-v)>=-1e-5)return u*a[1]+v*b[1]+(1-u-v)*c[1];}
  const dx=x-spec.track.origin[0],dz=z-spec.track.origin[1],u=dx*spec.track.east[0]+dz*spec.track.east[1],v=dx*spec.track.direction[0]+dz*spec.track.direction[1];
  if(Math.abs(v-selectedV)<=.65&&u>=-.01&&u<=spec.train.bodyHalfWidth+.29)return spec.train.floor;
  return null;
 };
 let lastDoor=-1,lastX=NaN,lastY=NaN,lastZ=NaN;
 const setDoorOpen=value=>{const f=clamp(value);if(f!==lastDoor){for(const d of doors)d.leaf.position.z=d.base+d.half*.68*f;lastDoor=f;}return f;};
 const setTrainOffset=offset=>{if(!Array.isArray(offset)||offset.length!==3||!offset.every(Number.isFinite))throw Error('Keihan offset requires three finite metres');const [x,y,z]=offset;if(x===lastX&&y===lastY&&z===lastZ)return;trainGroup.position.set(spec.track.origin[0]+x,spec.train.floor+y,spec.track.origin[1]+z);thresholdGroup.visible=Math.hypot(x,y,z)<.05;lastX=x;lastY=y;lastZ=z;};
 const setMode=mode=>{p.light.emissiveIntensity=mode==='night'?2.6:1.15;for(const m of labels)m.emissiveIntensity=mode==='night'?.55:.08;destination.emissiveIntensity=mode==='night'?.46:.68;cabinDisplay.emissiveIntensity=mode==='night'?.6:.85;};
 const api={built:true,group,spec,passengerPrint:posterMaterial,publicExit:spec.publicExit,trainGroup,thresholdGroup,colliders,closedDoorCollider,builtIds:spec.builtIds,surfaceHeight,setDoorOpen,setTrainOffset,setMode,routePoints:[spec.train.doorPosition,spec.route.platformDoor,spec.route.turn,spec.route.gateApproach,spec.route.gate,spec.route.rampHead,spec.route.rampFoot],stats:{station:stationStats,rail:railStats,train:trainStats,staticTopTriangles:topTriangles.length,colliders:colliders.length},provenance:spec.provenance};
 group.userData={built:true,revision:spec.revision,stats:api.stats};Object.defineProperty(group.userData,'api',{value:api,enumerable:false});setDoorOpen(0);setTrainOffset([0,0,0]);root.add(group);return api;
}

/* SPDX-License-Identifier: CPAL-1.0
The contents of this file are subject to the Common Public Attribution License Version 1.0 (the
"License"); you may not use this file except in compliance with the License. You may obtain a copy
of the License at https://github.com/NachoEstevo/fushimi-inari-world/blob/main/LICENSE. The License
is based on the Mozilla Public License Version 1.1 but Sections 14 and 15 have been added to cover
use of software over a computer network and provide for limited attribution for the Original
Developer. In addition, Exhibit A has been modified to be consistent with Exhibit B.
Software distributed under the License is distributed on an "AS IS" basis, WITHOUT WARRANTY OF ANY
KIND, either express or implied. See the License for the specific language governing rights and
limitations under the License.
The Original Code is the Fushimi Inari software. The Initial Developer of the Original Code is
Ignacio Estevo. All portions of the code written by Ignacio Estevo are Copyright (c) 2026 Ignacio
Estevo. All Rights Reserved.
*/
