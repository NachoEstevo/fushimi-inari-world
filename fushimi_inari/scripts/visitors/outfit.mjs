import {drawSketcher} from './sketcher.mjs';
import {shade} from './sculpture.mjs';
import {drawKnit,drawPrint,drawDayWear} from './garment-detail.mjs';
import {drawCamera,drawPack,drawExtras} from './travel-kit.mjs';

const ivory='#ffedd7',gold='#e9ad55',indigo='#2a3447';
const gray=f=>[f,f,f];
const waist=['Hips','Abdomen',.56],chest=['Abdomen','Torso',.55];

export function drawOutfit(pen,{male,robe,joint}){
 const {finish,rings,stroke}=pen;
 const top=()=>finish(robe?'Clothes':'Shirt',male?'#317676':robe?'#a1496d':'#ce7055');
 const bottom=()=>finish(robe?'Band':'Pants',male?'#434967':robe?'#dba758':'#415673');
 top();
 const torso=[
  [.955,robe?.224:.278,.153,-.038,'Hips',gray(.58)],[.974,robe?.25:.336,robe?.186:.226,-.038,'Hips',gray(.81)],
  [1.024,robe?.264:.337,robe?.185:.227,-.032,'Hips'],[1.093,robe?.282:.321,robe?.19:.21,-.03,'Hips'],
  [1.129,robe?.284:.317,robe?.192:.214,-.028,'Hips',gray(.82)],[1.19,robe?.285:.31,robe?.184:.205,-.026,waist],
  [1.322,.281,.178,-.026,'Abdomen'],[1.525,.292,.192,-.015,chest],
  [1.69,.32,.203,-.008],[1.84,.351,.183,-.014],[1.943,.324,.158,-.009],
  [1.985,.232,.125,-.005],[2.004,.097,.093,0,'Torso',gray(.72)]
 ];
 rings('Torso',gray(1),torso,18);
 for(const sign of [-1,1])drawSleeve(pen,sign,robe?'Robe':'Shirt');
 if(robe)drawRobe(pen,bottom);
 else{
  if(male)drawJacket(pen);else drawKnit(pen);
  for(const style of ['Tee','Cardigan']){
   drawDayWear(pen,male,style);
   for(const sign of [-1,1])drawSleeve(pen,sign,style);
  }
 }
 bottom();
 if(!robe){
  rings('Hips',gray(.8),[[.862,.187,.037,-.053],[.924,.254,.137,-.037],[1.035,.296,.181,-.035]],14);
 }
 for(const sign of [-1,1]){
  if(!robe)drawTrousers(pen,sign);
  finish('Skin');
  drawHand(pen,sign,male,robe,joint);drawShoe(pen,sign,robe,male);bottom();
 }
 finish('Skin');
 if(!robe){finish('Camera');drawCamera(pen,joint);finish('Backpack');if(male)drawSketcher(pen,joint);else drawPack(pen,joint);drawExtras(pen,male);}
 else{
  drawPrint(pen,torso);
  // Cord and small knot on the obi.
  for(const y of [1.303,1.321])rings('Abdomen','#73465a',[[y-.007,.312,.219,-.026],[y+.007,.312,.219,-.026]],18);
  stroke('Abdomen',gold,[[.039,1.307,.195],[0,1.291,.2],[-.045,1.324,.197],[.014,1.317,.201],[.051,1.292,.197]],.016,.01);
 }
}
function drawSleeve({stroke},s,style){
 const side=s>0?'L':'R',upper='UpperArm.'+side,lower='LowerArm.'+side,shoulder='Shoulder.'+side;
 const robe=style==='Robe',tee=style==='Tee';
 const rows=[
  [.218,1.865,-.013,.092,.102,shoulder],
  [.295,1.867,-.013,.114,.121,[shoulder,upper,.31]],
  [.347,1.866,-.013,.116,.12,[shoulder,upper,.68]],
  [.422,1.867,-.016,.11,.117,upper],
  [.592,1.869,-.026,.098,.102,upper]
 ];
 if(tee)rows.push(
  [.68,1.869,-.03,.099,.104,upper],
  [.688,1.869,-.03,.105,.108,upper,gray(.66)],
  [.737,1.869,-.03,.103,.107,upper,gray(.73)],
  [.744,1.869,-.03,.073,.074,upper,gray(.44)]
 );
 else rows.push(
  [.786,1.868,-.03,.091,.094,[upper,lower,.15]],
  [.84,1.87,-.03,.097,.1,[upper,lower,.52],gray(.72)],
  [.878,1.869,-.031,.099,.1,[upper,lower,.78]],
  [1.028,1.867,-.025,robe?.122:.09,robe?.124:.095,lower],
  [1.153,1.862,-.021,robe?.132:.08,robe?.135:.083,lower],
  [1.167,1.862,-.021,robe?.133:.073,robe?.136:.077,lower,gray(.66)],
  [1.207,1.862,-.021,robe?.134:.07,robe?.137:.073,lower,gray(.85)],
  [1.222,1.862,-.021,.057,.055,lower,gray(.45)]
 );
 stroke(upper,gray(1),rows.map(([x,...rest])=>[s*x,...rest]),.1,.1,robe?10:9);
}
function drawHand({stroke},s,male,robe,joint){
 const side=s>0?'L':'R',hand='Fist.'+side,lower='LowerArm.'+side,skin=male?'#f6bf99':'#ffccab';
 const along=rows=>rows.map(([x,...rest])=>[s*x,...rest]);
 const upper='UpperArm.'+side;
 if(!robe)stroke(lower,skin,along([
  [.69,1.868,-.028,.08,.08,upper,shade(skin,.64)],
  [.77,1.868,-.029,.075,.078,[upper,lower,.09],shade(skin,.86)],
  [.827,1.869,-.032,.072,.076,[upper,lower,.45]],
  [.883,1.869,-.031,.076,.078,[upper,lower,.85]],
  [.961,1.868,-.028,.076,.076],[1.12,1.863,-.022,.061,.061],[1.2,1.862,-.022,.057,.057]
 ]),.07,.07,10);
 stroke(hand,skin,along([
  [1.18,1.862,-.022,.058,.056,lower,shade(skin,.87)],
  [1.251,1.86,-.022,.058,.05,[lower,hand,.2]],[1.293,1.86,-.02,.057,.047],
  [1.346,1.857,-.022,.081,.05],[1.406,1.852,-.019,.076,.042],[1.435,1.852,-.017,.053,.034]
 ]),.07,.053,10);
 for(let i=0;i<4;i++){
  const y=1.796+i*.037,tip=[1.489,1.524,1.541,1.526][i];
  stroke(hand,skin,along([
   [1.385,y,-.018,.023,.03],[1.449,y,-.015,.021,.027],
   [tip-.019,y,.008,.018,.019],[tip,y,.018,.014,.015],[tip+.009,y,.024,0,0]
  ]),.021,.021,6);
 }
 const thumb=male&&s>0?'BookThumb':hand;
 if(thumb!==hand)joint(thumb,hand,[1.316,1.896,-.009]);
 stroke(thumb,skin,along([[1.316,1.896,-.009,.029,.034],[1.35,1.924,.005,.033,.031],[1.409,1.937,.039,.024,.024],[1.432,1.939,.051,0,0]]),.03,.028,8);
}

function drawJacket({rings,stroke,oval,finish}){
 rings('Torso',gray(.79),[[1.944,.172,.153,0],[2.005,.172,.146,0],[2.063,.166,.135,0],[2.075,.14,.116,0],[2.041,.096,.09,0]],14);
 finish('Thread');
 const seam=[
  [0,.987,.192,.016,.009,'Hips'],[0,1.097,.182,.016,.01,'Hips'],[0,1.195,.183,.016,.01,waist],
  [0,1.321,.16,.016,.008,'Abdomen'],[0,1.525,.18,.016,.009,chest],
  [0,1.7,.201],[0,1.846,.179],[0,1.931,.153],[0,2.062,.14]
 ];
 stroke('Torso',ivory,seam,.016,.008,6);
 stroke('Torso',indigo,seam.map(([x,y,z,w,d,b])=>[x,y,z+.008,.005,.005,b]),.005,.005,5);
 oval('Torso',gold,[.001,1.897,.188],[.015,.043,.009],7,4);
 for(const s of [-1,1]){
  stroke('Torso',ivory,[[.265*s,1.777,.107],[.191*s,1.777,.149],[.11*s,1.78,.182],[.017*s,1.78,.197]],.009,.009,6);
  stroke(waist,'#303849',[[.136*s,1.216,.157,.009,.01],[.181*s,1.291,.123,.012,.01],[.219*s,1.379,.104,.009,.01,'Abdomen']],.009,.009);
 }
 // Embroidered mountain at the breast.
 stroke('Torso','#fff4d4',[[.047,1.655,.209],[.078,1.713,.199],[.095,1.682,.2],[.107,1.697,.196],[.128,1.664,.191]],.009,.008,5);
 oval('Torso',gold,[.113,1.728,.19],[.013,.013,.01],7,4);
}

function drawTrousers({rings},s){
 const side=s>0?'L':'R',leg='UpperLeg.'+side,knee='LowerLeg.'+side,foot='Foot.'+side;
 const rows=[
  [-.149,.098,.118,-.028,[foot,knee,.21],gray(.68)],[-.124,.105,.122,-.029,[foot,knee,.26]],[-.078,.104,.126,-.024,[foot,knee,.33]],
  [-.061,.098,.12,-.024,[foot,knee,.36],gray(.55)],[.03,.12,.128,-.014,[foot,knee,.6]],
  [.217,.121,.127,-.007,knee],[.339,.113,.119,.005,[knee,leg,.25],gray(.85)],
  [.398,.128,.131,.019,[knee,leg,.61]],[.457,.128,.14,.013,leg],
  [.718,.145,.15,-.018,leg],[.864,.159,.17,-.034,leg],[.977,.151,.168,-.039,[leg,'Hips',.5]],[1.061,.136,.145,-.035,'Hips']
 ];
 rings(leg,gray(1),rows.map(row=>[...row.slice(0,5),row[5],s*(row[0]<.4?.178:.152)]),12);
}

function drawShoe({rings,stroke},s,robe,male){
 const side=s>0?'L':'R',foot='Foot.'+side,x=s*.177;
 const sole=robe?'#765542':male?'#ece2ca':'#ae8060',upper=robe?'#faf2e0':male?'#34465b':'#66433a';
 const rows=[
  [-.369,0,0,.048,foot,'#423b39'],[-.369,.091,.19,.047,foot,'#423b39'],[-.352,.105,.201,.051,foot,sole],
  [-.315,.104,.202,.051,foot,sole],[-.302,.101,.192,.049,foot,upper],[-.264,.099,.185,.046],
  [-.242,.097,.166,.03],[-.206,.089,.103,-.022],[-.181,.086,.093,-.033,foot,ivory],[-.095,.078,.086,-.033,foot,ivory],
  [robe?.21:-.031,.069,.067,-.036,foot,ivory]
 ];
 rings(foot,upper,rows.map(([y,w,d,z,b,c])=>[y,w,d,z,b,c,x]),12);
 for(let i=0;i<(male||robe?3:1);i++){
  const y=-.189-.014*i,z=.065+.035*i;
  stroke(foot,robe?'#b04e45':male?ivory:'#c89158',[[x-.061,y-.027,z-.015],[x-.042,y-.01,z],[x,y,z+.006],[x+.042,y-.01,z],[x+.061,y-.027,z-.015]],.007,.008,4);
 }
}

function drawRobe({rings,stroke,grid,finish,oval},bottom){
 const rows=[[-.121,.358,.271],[-.075,.354,.264],[.167,.348,.282],[.451,.32,.211],[.742,.336,.211],[1.036,.35,.243],[1.215,.293,.188]];
 grid(rows.length,28,(i,j,t)=>{
  const [y,w,d]=rows[i],right=(Math.sin(t)+1)/2;
  const pleat=1+.029*Math.sin(t*7+i*.16);
  const part=y<.2?'Foot.':y<.52?'LowerLeg.':'UpperLeg.';
  return [[Math.sin(t)*w*pleat,y,Math.cos(t)*d*pleat-.023],gray(i===0?.61:.9+Math.sin(t*7)*.09),y>1?'Hips':[part+'R',part+'L',right]];
 });
 bottom();
 rings('Abdomen',gray(1),[[1.171,.337,.239,-.026],[1.207,.331,.232,-.026],[1.227,.318,.219,-.026],[1.408,.298,.201,-.017],[1.441,.309,.211,-.017],[1.465,.301,.204,-.017]],18);
 for(const s of [-1,1])oval('Abdomen',gray(.91),[s*.091,1.331,-.254],[.154,.112,.066],10,6);
 finish('Skin');
 for(const s of [-1,1]){
  const path=[[s*.126,2.017,.066],[s*.105,1.946,.136],[s*.053,1.837,.183],s>0?[0,1.766,.212]:[-.015,1.791,.186]];
  if(s>0)path.push([-.062,1.684,.21],[-.146,1.547,.166],[-.184,1.466,.13],[-.201,1.412,.075]);
  stroke('Torso',ivory,path,.053,.016,8);
  stroke('Torso','#91394c',path.map(([x,y,z])=>[x-.02*s,y,z+.019]),.012,.008,6);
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
