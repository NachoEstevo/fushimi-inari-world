import * as THREE from 'three';

// Seated architectural figures at the same stations as the two old tapered
// blocks. Flared court robes, pale checks, lacquer caps and differently
// coloured mantles are inferred from the two shrine recesses. The reduced
// carvings omit handheld accessories. One flat batch for both recesses.
export function seatedFigures(parts){
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72});
  mat.name='Rōmon · polychrome seated figures';
  const color=new THREE.Color();
  for(const side of [-1,1]){
    const center=side*3.55,forward=1.28;
    const coat=side>0?'#292124':'#88392f',lapel=side>0?'#17171a':'#601f25';
    const skin=side>0?'#c98861':'#dd9970',black='#211916',ivory='#eadcba',gold='#c7984b';
    function put(g,x,y,z,paint,rz=0){
      g.rotateZ(rz).translate(x,y,z);
      g.rotateY(-side*.097).translate(center,3.03,forward);
      color.set(paint);
      const n=g.attributes.position.count,colors=new Float32Array(n*3);
      for(let i=0;i<n;i++)color.toArray(colors,i*3);
      g.setAttribute('color',new THREE.BufferAttribute(colors,3));
      parts.put(g,mat);
    }
    const round=(x,y,z,w,h,d,c,rz=0,segments=8)=>put(new THREE.SphereGeometry(1,segments,segments/2+1).scale(w,h,d),x,y,z,c,rz);
    const panel=(x,y,z,w,h,d,c,rz=0)=>put(new THREE.BoxGeometry(w,h,d),x,y,z,c,rz);
    const cone=(x,y,z,top,foot,h,depth,c,rz=0)=>put(new THREE.CylinderGeometry(top,foot,h,12).scale(1,1,depth),x,y,z,c,rz);
    round(0,.038,0,.53,.055,.35,'#913029');
    cone(0,.211,0,.358,.43,.337,.84,ivory);
    for(let i=-4;i<=4;i++){
      const x=i*.072,z=.336*Math.sqrt(1-(x/.426)**2);
      for(let row=0;row<4;row++)if((i+row)%2===0)panel(x,.126+row*.062,z-row*.014,.064,.057,.03,gold);
    }
    panel(0,.253,.337,.123,.337,.019,lapel);
    for(const dx of [-.051,.051])panel(dx,.236,.349,.011,.311,.008,gold);
    round(0,.521,0,.335,.363,.213,coat,0,12);
    cone(0,.438,.053,.25,.44,.22,.633,coat);
    cone(0,.796,0,.124,.137,.122,.78,ivory);
    for(const s of [-1,1]){
      round(s*.194,.113,.338,.103,.077,.099,'#1d1b1b');
      round(s*.295,.558,.02,.176,.291,.178,coat,s*.53);
      round(s*.416,.428,.135,.195,.116,.15,lapel,s*-.22);
      round(s*.438,.394,.209,.153,.057,.095,'#b45d55',s*-.24);
      round(s*.24,.477,.203,.14,.113,.14,coat);
      round(s*.171,.518,.315,.071,.051,.063,skin,-s*.21);
      panel(s*.068,.71,.17,.03,.191,.054,ivory,-s*.78);
      panel(s*.101,.676,.197,.025,.242,.027,gold,-s*.78);
      for(let j=0;j<3;j++)panel(s*.174,.508+j*.014,.376,.066,.004,.004,'#8f4f36',-s*.19);
    }
    // Sculpted cheeks, a raised brow and a small chin beard. The head
    // remains below the lower binding of the vertical reed blind.
    round(0,.939,.015,.137,.171,.127,black,0,12);
    round(0,.916,.062,.122,.141,.112,skin,0,12);
    for(const s of [-1,1]){
      round(s*.116,.916,.059,.025,.045,.02,skin);
      panel(s*.051,.967,.159,.076,.012,.017,black,s*.251);
      round(s*.048,.939,.166,.029,.007,.009,black,s*.145);
      panel(s*.112,.914,.11,.012,.098,.02,black);
      panel(s*.021,.881,.17,.048,.012,.015,black,-s*.205);
    }
    round(0,.912,.173,.019,.036,.024,skin);
    round(0,.861,.16,.034,side>0?.014:.006,.01,'#73302a');
    cone(0,.799,.132,.039,.014,.08,.719,black);
    cone(0,1.045,.017,.123,.148,.07,.93,black);
    cone(0,1.132,.006,.064,.104,.114,.944,'#16161b');
    panel(0,1.102,-.066,.055,.208,.092,'#221c22');
    panel(0,1.088,.09,.018,.106,.018,gold);
  }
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
