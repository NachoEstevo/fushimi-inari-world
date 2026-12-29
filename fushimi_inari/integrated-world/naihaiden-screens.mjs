import * as THREE from 'three';

// Repeated warp and weft, independent of the folds. Only the top hem,
// ties and a few strips of reflected light are visible behind the grille
// in DSC_0712_20190331. Keep the inner sanctuary closed.
function wovenScreen(){
  const n=64,texels=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const value=211+Math.sin(x*81+y*7)*11+Math.sin(y*37)*12+
      (((x+y)%4===0)?26:0)-(y%4===0?39:0)-(x%13===2?24:0);
    texels.set([value,value*.961,value*.93,255],4*(x+y*n));
  }
  const map=new THREE.DataTexture(texels,n,n);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;
  map.generateMipmaps=true;map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipMapLinearFilter;map.needsUpdate=true;
  return new THREE.MeshStandardMaterial({name:'Naihaiden · split woven blinds',vertexColors:true,map,roughness:.92,side:THREE.DoubleSide});
}

function screens(group){
  const pos=[],index=[],rgb=[],uv=[];
  // Each long hanging panel rests just inside the existing valance.
  for(let k=0;k<10;k++){
    const centre=(k-4.5)*.948,base=pos.length/3;
    const tone=new THREE.Color(k%2===0?'#917367':'#8f7062');
    const border=new THREE.Color('#42405b'),selvage=new THREE.Color('#bf9557');
    const rows=[[0,.44],[.14,.64],[.27,.74],[.88,.91],[.964,.78],[.975,.98],[1,.84]];
    const cols=[0,.022,.036,.071,.18,.29,.38,.51,.62,.71,.84,.93,.97,.978,1];
    for(let j=0;j<rows.length;j++)for(let i=0;i<cols.length;i++){
      const u=cols[i],v=rows[j][0];
      const x=centre+(u-.5)*.91;
      const hem=1.011+.036*Math.sin(k*81)+.03*Math.sin(u*Math.PI)+.006*Math.cos(u*31+k);
      pos.push(x,5.683-v*hem,-25.224+.153*v+.030*Math.sin(u*14+k)*(.3+v)+.013*Math.sin(u*29-k));
      const tint=i===1||i===cols.length-2||j===5?selvage:i<4||i>cols.length-5||j===6?border:tone;
      const f=rows[j][1]*(1+.101*Math.sin(16*u+k));
      rgb.push(tint.r*f,tint.g*f,tint.b*f);uv.push(u*4.2,v*6);
      if(i&&j){
        const q=base+j*cols.length+i,n=cols.length;
        index.push(q-n-1,q-1,q,q-n-1,q,q-n);
      }
    }
  }
  const g=new THREE.BufferGeometry();
  for(const [key,data,s]of [['position',pos,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(key,new THREE.Float32BufferAttribute(data,s));
  g.setIndex(index);g.computeVertexNormals();
  const cloth=new THREE.Mesh(g,wovenScreen());
  cloth.name='Naihaiden · shaded panels';cloth.castShadow=cloth.receiveShadow=true;group.add(cloth);
}

export function dressPrayerScreens(scene,group,{box,beam},m){
  const context=scene.getObjectByName('Naihaiden recessed screen and transoms R95');
  const backing=context.children[0].material;
  backing.color.set('#764337');backing.roughness=.86;
  const {vermilionMat:red,blackNemakiMat:dark,goldMat:gold,plasterMat:cream}=m;
  screens(group);
  for(const side of [-1,1]){
    const x=side*4.952;
    // The edge of the closed core was an unbroken red rectangle.
    for(const v of [-28.57,-27.004,-25.427])box(.218,3.62,.201,x,5.736,v,red);
    for(const h of [4.151,4.483,5.724,6.168,7.321])box(.21,.108,3.426,x,h,-26.99,red);
    for(const v of [-27.81,-26.24]){
      box(.136,1.226,1.39,x,5.084,v,cream);
      box(.169,.36,1.39,x,5.952,v,dark);
      for(let i=-5;i<=5;i++)box(.198,.35,.026,x,5.953,v+i*.124,red);
    }
    box(.362,.243,2.39,x,6.789,-24.36,red);
    box(.424,.171,2.373,x,6.94,-24.36,red);
    box(.252,2.91,.206,4.769*side,5.375,-25.125,red);
    box(.153,2.72,.225,2.846*side,5.359,-25.088,red);
  }
  box(9.743,.088,1.94,0,3.948,-24.42,backing);
  for(const y of [4.128,4.452])box(9.512,.056,.065,0,y,-25.224,backing);
  for(let i=-5;i<=5;i++)box(.045,1.842,.108,i*.948,4.918,-25.25,backing);
  for(let i=-2;i<=2;i++){
    const x=i*1.895;
    for(const sign of [-1,1]){
      const xx=x+sign*.165;
      box(.065,.15,.023,xx,4.36,-25.196,dark);
      beam([xx,4.33,-25.184],[xx,4.396,-25.184],.014,gold,.014,6);
      box(.045,.027,.023,xx,4.379,-25.168,gold);
    }
  }
  // Red cornice, white rafter ends and a layer of closely spaced red
  // laths behind the karahafu. Hide the raw underside of the copper shell.
  box(9.8,.162,.32,0,6.63,-25.162,red);
  box(9.784,.433,.126,0,6.956,-25.211,red);
  for(let i=-22;i<=22;i++){
    const x=i*.215;
    box(.123,.107,.343,x,6.538,-25.129,red);
    box(.072,.071,.026,x,6.538,-24.946,cream);
    box(.14,.111,2.18,x,7.322,-24.63,red);
  }
  box(9.691,.145,2.246,0,7.431,-24.625,red);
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
