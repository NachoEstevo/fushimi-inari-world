import * as THREE from 'three';
import {createActivity} from './activity-state.mjs';
import {offeringFace} from './sanctuary-access.mjs';

// DSC_0712_20190331.jpg shows a dark grille all the way across the front.
// The nine cords belong to the quieter, non-festival arrangement in that
// reference. Their exact construction and the unseen catch surface are inferred.
const spacing=1.10,upper=3.91,rear=-.52;
const color=hex=>new THREE.Color(hex).toArray();

function grille(){
  const pos=[],normal=[],rgb=[],index=[];
  const unit=new THREE.BoxGeometry();
  const {position:p,normal:n}=unit.attributes;
  const iron=color('#383636'),frame=color('#242221'),rim=color('#935838');
  const warm=color('#b3a384'),brass=color('#ae8b54'),shade=color('#6f6a60');
  function bar(w,h,d,x,y,z,paint){
    const offset=pos.length/3;
    for(let i=0;i<p.count;i++){
      pos.push(x+w*p.getX(i),y+h*p.getY(i),z+d*p.getZ(i));
      normal.push(n.getX(i),n.getY(i),n.getZ(i));
      const value=.87+.21*p.getY(i)+.16*p.getZ(i);
      rgb.push(paint[0]*value,paint[1]*value,paint[2]*value);
    }
    for(const i of unit.index.array)index.push(offset+i);
  }
  for(let bay=0;bay<6;bay++){
    const x=(bay-2.5)*1.64;
    bar(1.624,.76,.05,x,.418,-.078,bay%2?warm:shade);
    bar(1.59,.05,.66,x,.771,-.38,frame);
    for(let i=-10;i<=10;i++)bar(.021,.71,.042,x+i*.075,.433,-.034,iron);
    for(let i=0;i<=9;i++)bar(1.56,.021,.032,x,.101+i*.074,-.026,iron);
    for(let i=0;i<6;i++)bar(1.56,.058,.045,x,.844,-.105-i*.091,rim);
    for(const s of [-1,1])bar(.052,.065,.62,x+s*.786,.841,-.36,frame);
  }
  for(let i=-3;i<=3;i++){
    bar(.08,.865,.107,i*1.64,.455,-.051,frame);
    for(const y of [.16,.71])bar(.023,.024,.014,i*1.64,y,.008,brass);
  }
  bar(9.932,.089,.145,0,.061,-.066,frame);
  bar(9.936,.092,.11,0,.807,-.04,frame);
  bar(9.958,.018,.128,0,.855,-.05,rim);
  bar(9.94,.071,.095,0,.806,-.666,frame);
  for(const side of [-1,1])bar(.072,.82,.73,side*4.926,.446,-.366,frame);
  unit.dispose();
  const geometry=new THREE.BufferGeometry();
  for(const [name,a] of [['position',pos],['color',rgb],['normal',normal]])geometry.setAttribute(name,new THREE.Float32BufferAttribute(a,3));
  geometry.setIndex(index);
  return geometry;
}

// One indexed batch for all nine cords. Small shade differences follow
// the lay of the braid. Only the vertices of a moving cord are uploaded.
function bellCords(){
  const pos=[],rgb=[],index=[];
  const red=color('#ae3427'),ivory=color('#d1ae75'),dark=color('#522829');
  const bronze=color('#a47036'),edge=color('#e4b354'),hem=color('#723023');
  const sides=8;
  for(let i=-4;i<=4;i++){
    let prev=-1;
    function ring(h,r,paint,turn=0){
      const row=pos.length/3;
      for(let j=0;j<sides;j++){
        const angle=(j+turn)*2*Math.PI/sides;
        pos.push(i*spacing+Math.sin(angle)*r,upper-h,rear+Math.cos(angle)*r);
        rgb.push(...(paint===red&&j%4===1?ivory:paint));
        if(prev>=0){
          const k=(j+1)%sides;
          index.push(prev+j,row+j,prev+k,prev+k,row+j,row+k);
        }
      }
      prev=row;
    }
    ring(0,.015,dark);ring(.23,.015,dark);ring(.24,.062,edge);
    ring(.285,.094,bronze);ring(.32,.098,edge);ring(.357,.09,bronze);
    ring(.405,.045,hem);ring(.423,.015,edge);
    for(let j=0;j<29;j++)ring(.432+j*.079,.0165,red,j*.78);
    ring(2.66,.038,bronze);ring(2.69,.037,edge);
    ring(2.70,.024,hem);ring(2.772,.042,red);ring(2.79,.040,dark);
    ring(2.799,.032,ivory);ring(2.96,.066,ivory);ring(2.982,.056,hem);ring(2.982,0,dark);
  }
  const g=new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
  g.computeBoundingSphere();g.boundingSphere.radius+=.28;
  const cord=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75}));
  cord.name='Naihaiden · nine braided bell cords';
  cord.receiveShadow=cord.castShadow=true;
  return cord;
}

export function installPrayerBells(box,now=()=>performance.now()){
  const cords=bellCords(),g=cords.geometry,original=g.attributes.position.array.slice();
  const position=g.attributes.position,count=position.count/9,activity=createActivity(1800);
  box.add(cords);
  const contact=new THREE.Vector3(),data=box.userData.interactable;
  let current=4,playing=false,camera;
  function rotate(angle){
    const first=current*count,c=Math.cos(angle),s=Math.sin(angle);
    for(let k=first;k<first+count;k++){
      const y=original[k*3+1]-upper,z=original[k*3+2]-rear;
      position.setY(k,upper+y*c+z*s);
      position.setZ(k,rear+z*c-y*s);
    }
    position.addUpdateRange(first*3,count*3);position.needsUpdate=true;
  }
  data.prompt='Ring the bell';data.reach=2.34;
  data.directAction=()=>{
    if(!activity.start(now()))return 'The bell is still ringing.';
    if(playing)rotate(0);
    const x=camera?box.worldToLocal(contact.copy(camera.position)).x:0;
    current=THREE.MathUtils.clamp(4+Math.round(x/spacing),0,8);
    playing=true;data.onTrigger?.();
    return 'The bell rings gently.';
  };
  return {object:box,run(view){
    camera=view;
    if(!playing)return;
    const t=activity.progress(now());
    const swing=.088*Math.sin(t*Math.PI*6)*Math.pow(1-t,1.6);
    rotate(swing);
    if(t>=1)playing=false;
  }};
}

const close=(a,b)=>Math.abs(a-b)<.001;
// Only the two stand-ins, the five square ceiling lamps and the solid lid
// attached to this exact export. Do not strip a partially matching set.
function isStandIn(o){
  const {x,y,z}=o.position,p=o.geometry?.parameters;
  if(!p||!o.isMesh)return false;
  if(close(z,-22.4)&&close(Math.abs(x),4.6)){
    return [[3.98,.20,1.55],[4.92,.46,.52],[4.92,.36,.42],[5.25,.76,.20]]
      .some(([h,w,d])=>close(y,h)&&p.width===w&&p.depth===w&&p.height===d);
  }
  if(close(z,-24.2)&&[0,1.8,3.6].includes(Math.abs(x))){
    return close(y,7.35)&&p.radiusTop===.015&&p.height===1.1||
      close(y,6.78)&&p.width===.46&&p.depth===.46&&p.height===.12||
      close(y,6.56)&&p.width===.34&&p.depth===.34&&p.height===.34;
  }
  return !x&&close(y,4.10)&&close(z,-23.3)&&p.width===3.45&&p.depth===1.18&&p.height===.08;
}

export function preparePrayerFront(legacy){
  const box=legacy.interactables.find(o=>o.userData.interactable?.title?.startsWith('Nai-haiden'));
  if(!box?.parent||box.geometry.parameters?.width!==3.4)return null;
  const old=box.parent.children.filter(isStandIn);
  if(old.length!==24)return null;
  for(const o of old){o.removeFromParent();o.geometry.dispose();}
  box.geometry.dispose();
  box.geometry=grille();
  box.material=new THREE.MeshStandardMaterial({name:'Naihaiden · iron and cedar',vertexColors:true,roughness:.74});
  box.position.set(0,3.20,offeringFace);box.name='Naihaiden · offering grille';
  box.castShadow=box.receiveShadow=true;
  return box;
}
