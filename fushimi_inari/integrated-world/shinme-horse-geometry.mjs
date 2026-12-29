import * as THREE from 'three';
import {shinmeHorseForm} from './shinme-horse-form.mjs';

// The white horse behind the green lattice at the south end of the lane,
// distinct from the one beside Tamayama. IMG_1481 shows the frontal
// pose, pale reins and red breast band with hanging gilded ornaments.
// https://nabesan.cloudfree.jp/sk18fushimiinari.html
// https://plaza.rakuten.co.jp/asobikokoro2/diary/201610090000/
export function addShinmeHorse(parts,p,z){
  parts.put(shinmeHorseForm(z),p.paper);
  const put=(g,material)=>parts.put(g.translate(0,0,z),material);
  const sheet=(positions,mat)=>{
    for(let i=2;i<positions.length;i+=3)positions[i]+=z;
    parts.sheet(positions,mat);
  };
  const line=(a,b,r,material)=>parts.beam([a[0],a[1],a[2]+z],[b[0],b[1],b[2]+z],r,material,r,4);
  const bead=(pos,material,r,h=r,d=r)=>put(new THREE.OctahedronGeometry(1).scale(r,h,d).translate(...pos),material);

  // Sections of the harness follow the baked surface. On the bridge
  // of the nose the bottom edge also slopes forward toward the muzzle.
  function strap(path,width){
    const band=[],trim=[];
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i];
      const layer=(out,lo,hi)=>{
        const at=([x,y,d,slope=0],offset)=>[x,y+offset,d+slope*offset];
        for(const v of [at(a,lo),at(b,lo),at(b,hi),at(a,lo),at(b,hi),at(a,hi)])out.push(...v);
      };
      const h=width/2;
      layer(band,-.39*width,.39*width);
      layer(trim,-h,-.39*width);layer(trim,.39*width,h);
    }
    sheet(band,p.red);
    sheet(trim,p.metal);
  }

  for(const side of [-1,1]){
    for(const [x,d] of [[side*.157-.057,-.622+side*.049],[.067+side*.167,.575+side*.072]]){
      const hoof=new THREE.CylinderGeometry(.064,.083,.135,8).scale(1,1,1.21);
      hoof.applyMatrix4(new THREE.Matrix4().makeShear(0,0,0,.22,0,0));
      put(hoof.translate(x,.4175,d),p.shaded);
      put(new THREE.CylinderGeometry(.083,.082,.015,8,1,true).scale(1,1,1.21).translate(x,.3575,d-.014),p.dark);
    }
    const ear=-.203+side*.124,eye=-.186+side*.12,depth=side<0?-1.137:-1.149;
    put(new THREE.SphereGeometry(1,6,4).scale(.024,.071,.013).rotateX(-.1).rotateZ(-side*.26)
      .translate(ear,2.523,-.958),p.shaded);
    put(new THREE.SphereGeometry(1,8,5).scale(.026,.015,.013).rotateY(-side*.89).rotateZ(side*.19)
      .translate(eye,2.218,depth),p.dark);
    bead([eye+side*.003,2.222,depth-.014],p.paper,.004);
    line([eye-side*.009,2.226,depth-.016],[eye+side*.021,2.233,depth+.012],.0035,p.dark);
    put(new THREE.SphereGeometry(1,6,4).scale(.023,.011,.021).rotateY(side*.68).rotateZ(side*.71)
      .translate(-.128+side*.076,1.917,-1.318),p.dark);
    const top=[-.205+side*.15,2.369,-.966];
    const cheek=[-.181+side*.165,2.177,-1.012];
    const nose=[-.15+side*.125,2.001,-1.173];
    line(top,cheek,.019,p.dark);line(cheek,nose,.017,p.red);
    bead(cheek,p.metal,.025,.03,.029);
    bead(nose,p.metal,.026,.022,.019);
    const bit=[-.127+side*.124,1.884,-1.232];
    bead([bit[0],1.927,-1.22],p.metal,.014,.026,.022);
    line(nose,bit,.012,p.dark);
    put(new THREE.TorusGeometry(.038,.006,4,8).rotateY(Math.PI/2).translate(...bit),p.metal);
    const rein=[bit,[-.112+side*.197,1.783,-1.019],[-.086+side*.272,1.735,-.788],
      [-.035+side*.322,1.759,-.453],[side*.276,1.846,-.203],[side*.203,1.897,-.074]];
    for(let i=1;i<rein.length;i++)line(rein[i-1],rein[i],.011,p.metal);
  }
  strap([[-.054,2.369,-.964],[-.044,2.349,-1.081],[-.094,2.338,-1.151],
    [-.143,2.334,-1.185],[-.198,2.33,-1.207],[-.254,2.334,-1.178],
    [-.299,2.338,-1.146],[-.345,2.349,-1.081],[-.356,2.369,-.964]],.042);
  bead([-.196,2.327,-1.217],p.metal,.022,.034,.012);
  strap([[-.019,2.001,-1.169],[-.012,2.005,-1.21],[-.027,2.019,-1.24],
    [-.072,2.032,-1.278,.75],[-.102,2.037,-1.299,.69],
    [-.14,2.038,-1.306,.63],
    [-.18,2.037,-1.297,.58],[-.221,2.032,-1.273,.52],[-.252,2.018,-1.246],[-.28,2.008,-1.216],[-.28,2.001,-1.169]],.039);
  const lip=[[-.034,1.867,-1.301],[-.052,1.859,-1.324],[-.086,1.859,-1.343],
    [-.131,1.863,-1.352],[-.169,1.86,-1.342],[-.208,1.859,-1.318],[-.222,1.867,-1.295]];
  for(let i=1;i<lip.length;i++)line(lip[i-1],lip[i],.003,p.dark);

  const chest=[[.289,1.649,-.39],[.262,1.573,-.544],[.254,1.543,-.616],
    [.235,1.519,-.69],[.182,1.495,-.747],[.112,1.481,-.772],[.054,1.47,-.791,-.18],
    [-.002,1.464,-.817,-.54],[-.055,1.461,-.829,-.63],[-.113,1.463,-.827,-.62],
    [-.172,1.47,-.806,-.58],[-.227,1.481,-.78,-.24],[-.296,1.497,-.752],[-.349,1.517,-.692],
    [-.373,1.542,-.617],[-.38,1.571,-.549],[-.357,1.644,-.411]];
  strap(chest,.104);
  for(let i=1;i<chest.length-1;i++){
    const [x,y,d,slope=0]=chest[i];
    bead([x,y,d-.005],p.metal,.018,i%2?.021:.026,.016);
    if(![2,5,8,11,14].includes(i))continue;
    const px=x+(i<6?.017:i>10?-.017:0);
    const anchor=d-.04*slope;
    line([x,y-.04,anchor],[px,y-.12,d-.012],.01,p.dark);
    put(new THREE.CylinderGeometry(.021,.051,.063,7).translate(px,y-.142,d-.012),p.metal);
    bead([px,y-.178,d-.012],p.dark,.014);
    for(let k=1;k<=3;k++){
      const t=k/4;
      bead([x+(px-x)*t,y-.04-t*.08,anchor+(d-.012-anchor)*t],k===2?p.dark:p.metal,.014);
    }
    line([px-.04,y-.169,d-.041],[px+.04,y-.169,d-.041],.007,p.metal);
  }
  // Cloth edge and raised lacquered saddle behind the crest.
  for(const side of [-1,1]){
    const row=[
      [[-.023,1.932,-.25],[-.01,1.895,.02],[.04,1.924,.333]],
      [[-.044+side*.173,1.877,-.33],[-.01+side*.18,1.851,.039],[.044+side*.172,1.865,.345]],
      [[-.047+side*.311,1.731,-.394],[-.019+side*.299,1.704,.013],[.047+side*.278,1.722,.352]],
      [[-.039+side*.343,1.606,-.412],[-.009+side*.329,1.592,.012],[.037+side*.293,1.591,.336]],
      [[-.038+side*.351,1.49,-.403],[-.009+side*.34,1.478,.031],[.043+side*.309,1.459,.31]]
    ];
    const cloth=[];
    for(let i=1;i<row.length;i++)for(let j=0;j<2;j++){
      const a=row[i-1][j],b=row[i-1][j+1],c=row[i][j],d=row[i][j+1];
      cloth.push(...a,...b,...c,...b,...d,...c);
    }
    sheet(cloth,p.red);
    for(let i=1;i<3;i++)line(row[4][i-1],row[4][i],.014,p.metal);
    for(let i=1;i<4;i++)for(const end of [0,2])line(row[i][end],row[i+1][end],.011,p.metal);
    const edge=row[4][1];
    bead([edge[0],edge[1]+.09,edge[2]],p.metal,.016,.045,.05);
  }
  put(new THREE.SphereGeometry(1,10,5).scale(.228,.096,.268).translate(-.01,1.938,.027),p.dark);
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
