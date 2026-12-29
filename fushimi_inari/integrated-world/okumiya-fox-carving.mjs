import * as THREE from 'three';
import {batch,finish,sculpt} from './romon-kitsune.mjs';

// Profile and reference colours: nippoh-goshuin.net/wp-content/uploads/2023/07/wood-fox.jpg
// JinjaFan 2601658_182.jpg also records a tied red bib at the Byakko end.
// Use the bronze pair's ring mesher, but cut the wood as broad planes, with
// straight legs, a high breast and a short brush curling back on itself.
const timber='#ae8968',cut='#735138';
function paw(body,x,z,w){
  body('y',12,timber,[
    [x,0,z,w,.097,.52],[x,.033,z,w*1.08,.105,.92],
    [x,.074,z-.009,w,.092,1.1],[x,.10,z-.039,w*.68,.047,.84]
  ],(p,u,v,t,i)=>{
    if(v>.3&&i<3){
      const groove=Math.cos(6*t);
      p[2]-=.008*groove;
      return .92-.27*groove;
    }
  });
}

function seated(body){
  body('y',12,timber,[
    [0,.004,-.18,.165,.166,.46],[0,.16,-.184,.207,.188,.85],
    [0,.34,-.12,.188,.207,.88],[0,.488,-.061,.177,.282,.92],
    [0,.596,.019,.197,.285],[0,.70,.084,.182,.23],
    [0,.821,.127,.157,.175,.95],[0,.938,.142,.128,.137],
    [0,1.078,.146,.107,.117,.81],[0,1.17,.145,.11,.10,.72]
  ],(p,u,v,t,i)=>{
    if(i>=5&&v>.1)p[2]+=.011*Math.cos(5*t);
    return .95+.1*Math.cos(4*t);
  });
  for(const s of [-1,1]){
    body('y',8,timber,[
      [s*.152,.016,-.138,.064,.17,.65],[s*.155,.13,-.135,.079,.19,.9],
      [s*.157,.212,-.093,.069,.172,.76],[s*.166,.315,-.075,.082,.169,1.11],
      [s*.145,.43,-.126,.085,.176],[s*.11,.504,-.144,.053,.1,.84]
    ]);
    paw(body,.154*s,.019,.078);
    body('y',8,timber,[
      [s*.124,.057,.28,.053,.063,.73],[s*.121,.153,.249,.046,.051,1.12],
      [s*.124,.333,.227,.049,.057],[s*.143,.488,.208,.06,.076,1.07],
      [s*.153,.594,.159,.071,.107],[s*.125,.69,.128,.063,.094,.88],
      [s*.09,.776,.136,.048,.065,.94]
    ]);
    paw(body,.124*s,.30,.078);
  }
}

function brush(body,side){
  body('y',12,timber,[
    [0,.022,-.286,.075,.07,.61],[0,.109,-.368,.084,.084,.82],
    [0,.245,-.409,.11,.103],[side*.027,.451,-.421,.123,.113],
    [side*.031,.614,-.417,.103,.095,1.07],[side*.024,.733,-.398,.066,.061,.86],
    [side*.021,.761,-.375,.046,.045,.67],[side*.018,.795,-.364,.063,.056,1.1],
    [side*.013,.833,-.35,.052,.045],[0,.867,-.331,.019,.017,.79]
  ],(p,u,v,t,i)=>{
    const curl=Math.cos(t*5+.46*i);
    if(i>1&&i<6){p[0]+=.009*u*curl;p[2]+=.009*v*curl;}
    return .96+.18*curl;
  });
}

function features(head){
  head('z',12,timber,[
    [0,.015,-.141,.073,.085,.75],[0,.015,-.057,.133,.137,.9],
    [0,0,.027,.149,.157],[0,-.007,.099,.131,.121,1.12],
    [0,-.026,.154,.089,.077],[0,-.036,.232,.065,.059],
    [0,-.03,.278,.056,.048,.92],[0,-.021,.314,.034,.026,.73]
  ],(p,u,v,t,i)=>{
    if(v>0)p[1]+=.014*v*v;
    if(i===2&&v>.1)p[0]*=1.13;
  });
  // A darkened cut under each brow. No enamel pupils or specular dots.
  for(const s of [-1,1]){
    head('z',6,'#775038',[
      [s*.125,.042,.068,.004,.003],[s*.119,.033,.094,.008,.007],
      [s*.103,.027,.118,.009,.006],[s*.082,.02,.144,.004,.003]
    ]);
    head('z',6,'#c39b72',[
      [s*.121,.055,.068,.005,.004],[s*.116,.044,.094,.013,.009],
      [s*.098,.038,.118,.012,.008],[s*.072,.03,.142,.006,.004]
    ]);
    head('y',8,timber,[
      [s*.077,.062,-.022,.048,.046,.82],[s*.09,.133,-.023,.063,.061],
      [s*.112,.223,-.041,.028,.03,1.09],[s*.121,.268,-.056,.005,.006]
    ],(p,u,v,t,i)=>{
      if(v>.95&&i<3){p[2]-=i===2 ? .011 : .026;return .5;}
    });
  }
  head('z',8,'#754c34',[[0,-.006,.278,.047,.029],[0,-.003,.31,.044,.026],[0,-.008,.328,.026,.017,.89]]);
  head('z',8,cut,[[0,-.083,.136,.067,.009],[0,-.08,.246,.055,.007],[0,-.066,.286,.035,.004]]);
  head('z',8,timber,[[0,-.082,.076,.089,.062,.86],[0,-.105,.189,.063,.029],[0,-.094,.255,.05,.02],[0,-.074,.283,.032,.01]]);
}

function bib(body){
  body('y',24,'#c1262a',[
    [0,.814,.121,.17,.205,.74],[0,.837,.124,.169,.201,1.1],
    [0,.969,.142,.132,.146],[0,.986,.145,.128,.143,.81]
  ],(p,u,v,t,i)=>{
    const fold=Math.sin(5*t+.51*i);
    if(i<2)p[1]+=.009*fold-.067*v;
    p[2]+=v*.01*fold;
    return .91+.34*fold;
  },true);
}

export function appendOkumiyaFoxCarving(part,wood,turn){
  const data=batch(),side=turn===Math.PI/2?1:-1;
  const body=sculpt(data,0,0,0,0);
  seated(body);brush(body,side);
  const kao=turn===Math.PI;
  features(sculpt(data,0,1.105,.143,kao ? .11 : -side*.24,kao ? .16 : .131));
  if(side===1)bib(body);

  // Grain follows the original block right through the flanks and limbs.
  const shape=finish(data),uv=[];
  for(let i=0;i<data.position.length;i+=3){
    const x=data.position[i],y=data.position[i+1],z=data.position[i+2];
    uv.push(((kao?411:419)+137*(x+z))/512,1-(369-y*254)/512);
  }
  shape.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  shape.rotateY(turn).translate(0,2.23,0);
  part(shape,wood);
}

// Paint the ceiling, green transoms and the grain in a single small atlas.
function ceiling(ctx){
  ctx.fillStyle='#eee4c6';ctx.fillRect(0,0,320,320);
  const cloud=(x,y,angle,scale,color)=>{
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
    ctx.beginPath();ctx.moveTo(-25,14);
    ctx.bezierCurveTo(-46,13,-42,-9,-28,-9);ctx.bezierCurveTo(-27,-21,-12,-25,-5,-19);
    ctx.bezierCurveTo(4,-39,30,-28,29,-9);ctx.bezierCurveTo(47,0,31,25,16,16);
    ctx.bezierCurveTo(2,6,17,-8,5,-9);ctx.bezierCurveTo(-5,-10,-4,1,1,2);
    ctx.bezierCurveTo(12,1,4,32,-10,24);ctx.bezierCurveTo(-15,21,-15,15,-25,14);
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
    ctx.strokeStyle='#765128';ctx.lineWidth=5;ctx.stroke();
    ctx.strokeStyle='#fff4c4';ctx.lineWidth=2.2;ctx.stroke();
    ctx.beginPath();ctx.moveTo(-22,6);
    ctx.bezierCurveTo(-36,7,-33,-6,-23,-3);ctx.bezierCurveTo(-17,-12,-8,-10,-11,2);
    ctx.bezierCurveTo(-9,19,-2,12,-4,8);
    ctx.moveTo(-3,-15);ctx.bezierCurveTo(11,-29,28,-14,22,-4);
    ctx.bezierCurveTo(19,12,30,11,30,1);ctx.stroke();ctx.restore();
  };
  const blue='#245299',green='#408060',gold='#cb7528';
  const ornaments=[
    [62,68,.12,.87,gold],[161,53,-.35,.73,green],[256,72,-.42,.94,blue],
    [57,164,2.3,1,blue],[266,161,-.63,.81,gold],[157,158,.25,1.28,green],
    [74,259,1.07,.91,green],[170,263,-.41,.83,blue],[247,247,-.24,.82,'#bd4831']
  ];
  for(const a of ornaments)cloud(...a);
  for(const [pad,w,c] of [[13,14,'#214e76'],[23,2,'#956735'],[27,3,'#b48337']]){
    ctx.lineWidth=w;ctx.strokeStyle=c;ctx.strokeRect(pad,pad,320-2*pad,320-2*pad);
  }
}

function transom(ctx){
  ctx.fillStyle='#192124';ctx.fillRect(0,384,512,64);
  for(let x=12;x<501;x+=55){
    ctx.save();ctx.translate(x,416);
    ctx.beginPath();ctx.moveTo(0,11);ctx.bezierCurveTo(34,9,24,-16,43,-13);
    ctx.bezierCurveTo(70,-14,49,14,42,0);
    ctx.lineWidth=7;ctx.strokeStyle='#357766';ctx.stroke();
    for(const [a,b,r,c] of [[9,-10,-.3,'#a69158'],[25,10,-.41,'#dbb96e'],[42,15,.1,'#819876'],[19,-2,.25,'#559b82']]){
      ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(a,b,7,3.4,r,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
}

export function carvedWoodMaterial(){
  let map=null;
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff';ctx.fillRect(0,0,512,512);
    ceiling(ctx);transom(ctx);
    // Fine tangential streaks follow the original grain. A fixed sequence
    // keeps the three cases and every reload identical.
    for(let i=0;i<293;i++){
      const x=323+(i*37%181),y=i*97%353-103;
      const bend=1.9*Math.sin(i*19.7)+7.4*Math.sin(x*.061);
      ctx.lineWidth=.6+(i%5)*.32;ctx.strokeStyle=i%4?'#72391313':'#391e1422';
      ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-bend,y+85,x+1,y+162,x+bend*.41,382);ctx.stroke();
    }
    // Copper courses along the fascia and upper hip.
    for(let y=452;y<508;y++){
      ctx.fillStyle=y%12<2?'#809896':y%12===2?'#e4efdf':'#c0d0cb';ctx.fillRect(0,y,512,1);
    }
    map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  }
  const wood=new THREE.MeshStandardMaterial({map,vertexColors:true,side:THREE.DoubleSide,roughness:.87});
  wood.name='Okumiya · carved wood and painted eaves';
  return wood;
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
