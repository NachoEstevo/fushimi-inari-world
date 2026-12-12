import * as THREE from 'three';

// Periodic patches of moss, bleached stone and black mineral flecks.
// Use the same small plate for both guardians and the carved upper slabs.
function mottling(){
  const size=256,grain=new Uint8Array(size*size*4);
  let seed=7041;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const lattice=Float32Array.from({length:size*size},random);
  const fade=t=>t*t*(3-2*t);
  const mix=(a,b,t)=>a+(b-a)*t;
  function band(x,y,n){
    const a=x*n/size,b=y*n/size,i=Math.floor(a),j=Math.floor(b),u=fade(a-i),v=fade(b-j);
    const h=(x,y)=>lattice[(x%n)+(y%n)*size];
    return mix(mix(h(i,j),h(i+1,j),u),mix(h(i,j+1),h(i+1,j+1),u),v);
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const k=(x+y*size)*4;
    const field=.42*band(x,y,5)+.27*band(x,y,13)+.18*band(x,y,35)+.13*band(x,y,111);
    const grit=random()-.5;
    const growth=THREE.MathUtils.smoothstep(field*.91+.09*grit,.45,.63);
    const lichen=THREE.MathUtils.smoothstep(field+.10*grit,.61,.66);
    const base=207+37*grit+28*band(x,y,59)-136*growth+(random()<.032?-50:0);
    grain[k]=Math.max(0,base+64*lichen);
    grain[k+1]=Math.max(0,base+5*growth+69*lichen);
    grain[k+2]=Math.max(0,base-21*growth+59*lichen);
    grain[k+3]=255;
  }
  const map=new THREE.DataTexture(grain,size,size);
  map.generateMipmaps=true;map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.colorSpace=THREE.SRGBColorSpace;map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;map.anisotropy=4;map.needsUpdate=true;
  return map;
}

export function pedestalMaterial(){
  const map=mottling();
  return new THREE.MeshStandardMaterial({
    name:'Senbon · weathered granite',map,bumpMap:map,bumpScale:.003,
    vertexColors:true,roughness:.92,envMapIntensity:.19
  });
}

// Closed courses with a shallow chamfer and a recessed bed joint.
// Each pair of adjacent rows gives the bevel, face or exposed shelf.
export function senbonPedestals(contacts,offset){
  const position=[],uv=[],color=[],index=[];
  function block(x0,z0,rows,stone,scale){
    const tint=new THREE.Color(stone);
    const corners=([y,w,d,tone=1])=>{
      const r=Math.min(.024,w*.22,d*.22);
      return [[r-w,d],[w-r,d],[w,d-r],[w,r-d],[w-r,-d],[r-w,-d],[-w,r-d],[-w,d-r]]
        .map(([x,z])=>[x+x0,y,z+z0,tone]);
    };
    const vertex=([x,y,z,tone],normal)=>{
      position.push(x,y,z);
      const phase=x0>0?.371:0;
      uv.push((normal===0?z:x)*scale+phase,(normal===1?z:y)*scale+phase*1.6);
      color.push(tint.r*tone,tint.g*tone,tint.b*tone);
    };
    let lo=corners(rows[0]);
    const start=position.length/3;
    for(const p of lo)vertex(p,1);
    for(let j=1;j<7;j++)index.push(start,start+j+1,start+j);
    for(const row of rows.slice(1)){
      const hi=corners(row);
      for(let j=0;j<8;j++){
        const k=(j+1)%8,b=position.length/3;
        const plane=lo[0][1]===hi[0][1]?1:j===2||j===6?0:2;
        for(const p of [lo[j],lo[k],hi[k],hi[j]])vertex(p,plane);
        index.push(b,b+1,b+2,b,b+2,b+3);
      }
      lo=hi;
    }
    const end=position.length/3;
    for(const p of lo)vertex(p,1);
    for(let j=1;j<7;j++)index.push(end,end+j,end+j+1);
  }
  for(const {side,bottom} of contacts){
    const x=side*offset;
    block(x,0,[
      [bottom,.877,.877,.53],[.092,.877,.877,.77],[.31,.824,.824],
      [.318,.814,.814,.56],[.329,.824,.824,.86],[.602,.785,.785],
      [.608,.77,.77,.53],[.617,.781,.781,.85],[.947,.781,.781,.56],
      [.962,.888,.888,.71],[.974,.894,.894],[1.175,.894,.894],[1.189,.883,.883,1.15]
    ],0xe1dfd9,.49);
    block(x,0,[
      [1.185,.76,.76,.67],[1.441,.744,.744],[1.455,.732,.732,1.18],
      [1.455,.627,.627,.73],[1.743,.616,.616],[1.757,.604,.604,1.17]
    ],0xc8c7c0,.95);
    // Light under the four scroll feet is visible even from the main lane.
    for(const a of [-1,1])for(const b of [-1,1]){
      block(x+a*.401,b*.287,[
        [1.756,.093,.085,.54],[1.78,.119,.109,.78],[1.831,.139,.13],
        [1.906,.146,.135],[1.949,.138,.127,.79]
      ],0xb4b3a4,1.1);
    }
    block(x,0,[
      [1.889,.518,.398,.52],[1.916,.544,.42,.85],[1.987,.541,.415],[2.006,.504,.395,1.1],
      [2.006,.474,.361,.51],[2.035,.501,.371],[2.074,.501,.371],[2.093,.483,.36,1.14],
      [2.093,.452,.326,.79],[2.197,.452,.326],[2.21,.44,.318,1.04]
    ],0xaaa996,1.04);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(index);g.computeVertexNormals();
  return g;
}
