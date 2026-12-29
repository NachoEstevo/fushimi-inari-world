import {posePersonRemark,posePersonWave,reducePersonMotion,smileAtVisitor,speechBeat} from './person-presence.mjs';

const visitorLines={
 'hommachi-neighbor':['See the blue awning? Ask the tea seller what she drinks at home.','She keeps three tins on the table.','I bet she picks the one on the end.'],
 reception:['I leave room for a sketch beside each stamp.','Did you see the little charms by the counter?','I’m waiting for the ink to dry before I close my notebook.'],
 entrance:['From here you can frame the gate inside the torii.','I wait until there’s a gap between the trees.','On the way out, I like seeing the street through the gate.'],
 temizuya:['Can you hear the water over the footsteps?','I’ll stay here by the basin for a minute.','The ripples break up the reflection. There it goes again.'],
 romon:['One fox here holds a key. See what the pair by the prayer steps have?','I always stop here to look up at the beams.','I find a new detail in this gate every time.'],
 gehaiden:['See how the lanterns line up under the roof?','I walked around twice to get a better look.','I can just make out the writing from here.'],
 naihaiden:['I’ll take a moment here before the climb.','My friend is waiting by the gates up ahead.','Are you heading all the way to the summit?'],
 'west-food-street-arrival':['I think I can hear the train leaving.','First stop, a snack for the walk.','I always turn around to remember my way back.'],
 'west-food-street-1':['I’m following the smell of toasted rice.','The fox crackers are for my nephew.','If I eat one, he’ll count the rest.'],
 'west-food-street-2':['Did you come over from Keihan too?','My friend said to meet by the ice cream.','I’ll wait till she gets here. Mine always melts first.'],
 'west-food-street-3':['The grill smells good from here.','I came this way for a snack on my last visit.','I took a wrong turn that time. Now I come this way on purpose.'],
 'east-food-street':['I packed some crackers for the climb.','I can still hear the crossing from here.','Last time I finished my snack before I reached the gate.'],
 'hommachi-north':['Did you hear the train at the corner?','My little boy would have stayed there for hours.','He knows the trains by the sound of the doors.'],
 'hommachi-between':['I used to walk a bit faster through here.','Have you got time to take the long way?','A quiet corner is a good place to catch your breath.'],
 'hommachi-middle':['I like the little gaps between the houses.','My grandmother used to keep flowerpots by her door.','Even when I was taller than her, I had to carry the watering can.'],
 'hommachi-south-rest':['I’m looking for a good angle on the street.','I want a photo before the light changes.','I get as many pictures on the way back as on the way up.'],
 'hommachi-south':['I’m looking for a cold drink.','I brought two maps and forgot my water.','This time I’ll fill my bottle before I leave.'],
 'omotesando-west':['You can see the gate from here already.','My knees remember every step up there.','The hardest part for me is coming back down.'],
 'omotesando-middle':['See that tall stone pillar?','That’s where we used to meet before a climb.','I still look for my friends when I pass it.'],
 'omotesando-torii':['Have you seen the foxes on either side?','I keep trying to get both in the same photo.','Maybe I need to stand a bit farther back.'],
 'urasando-street':['I like finding a quieter way in.','I’m meeting someone on the other side.','I nearly missed this turn.'],
 default:['Hello. Enjoy your walk.','Have you been up the mountain before?','I think I’ll walk a little farther today.']
};
const vendorLines={
 otani:['My favorite? This tin of Uji tea, right here.','When it’s empty, I keep the tin for buttons.','My mother kept her sewing thread in hers.'],
 ina:['Here you go. Uji matcha, cool and a little bitter.','See that little peak? A quick twist does it.','You’re back! Try a bite of the cone with it.'],
 senbei:['Mind the ears. They’re the crispiest part.','Another fox! My daughter always saves the nose for last.','I always start with the ears.'],
 'soft-serve':['There you go. Catch that little drip!','I hold my breath for the last little curl.','The last bit in the cone is my favorite.'],
 grill:['Still warm from the grill. The glaze is sticky.','Hear that sizzle? That’s the second coat.','I save the toasty ones for myself.'],
 yatai:['Give it a moment. It’s hot off the grill.','You’re back! Let me check the next batch.','I like the crisp edges best.'],
 default:['Welcome. Take your time.','A little snack for the walk?','I’ll have that ready in a moment.']
};
const eveningLines={
 otani:['Evening tea? I take this tin home with me.','After the last cup, I keep the tin for buttons.','My mother kept her sewing thread in hers.'],
 ina:['Matcha for a quiet evening.','I can hear trains between orders.','Here you are. Watch that little drip.'],
 yatai:['A warm bite under the lanterns.','I can hear the train between batches.','The edges get crisp first. Try one.'],
 senbei:['A fox cracker for the train ride?','I wrap the ears first so they don’t break.','I save the little pieces for my tea.'],
 'soft-serve':['It’s cooler now. I can take my time with the swirl.','The last turn makes that little peak.','My first cone leaned so far it fell over.'],
 grill:['The grill glows brightest from this side.','I like the sound when the sauce hits the heat.','That smell follows me home.'],
 entrance:['I can pick out the gate by its lights.','The trees go dark long before the gate does.','Look back at the lights along the approach.'],
 temizuya:['It’s quiet enough to hear every drop.','The water catches a little of the light.','I’ll listen here for a moment.'],
 gehaiden:['I like the pools of light under this roof.','From the side the lanterns almost touch.','One step back and I can see each of them again.']
};
const travelerGestures=['bow','nod','wave'],counterGestures=['bow','nod'];
const afterTea=['The one on the end? I knew it!','I’ve still got my first tin.','It holds my loose change now.'];
const teaGestures=['tin','incline','nod'];
const notebookGestures=['sketch','incline','bow'];
const shrineGestures=['bow','nod','incline'];
const precinct=new Set(['entrance','temizuya','romon','gehaiden','naihaiden','reception']);

export function createPersonInteraction({vendor=false,seed=0,zone='default',kind='default',visitedSteps,notebook,teaVisit,now=()=>performance.now()}={}){
 let started=-Infinity,activeTime=0,managed=false,count=0,compared=false,light='day';
 const tea=kind==='otani',prompt=tea?'Ask about tea':vendor?'Greet the attendant':'Say hello';
 const duration=vendor?2100:1800,variant=tea?0:Math.abs(Math.trunc(Number(seed)||0));
 const gestures=tea?teaGestures:vendor?counterGestures:precinct.has(zone)?shrineGestures:travelerGestures;
 const lines=vendor?(vendorLines[kind]??vendorLines.default):(visitorLines[zone]??visitorLines.default);
 const evening=eveningLines[vendor?kind:zone];
 const action=item=>{
  const time=managed?activeTime:now();
  // An actual collection is already gated by preparation and pickup.
  // Even a quick second order should hear a reply to the chosen snack.
  const collected=vendor&&typeof item?.id==='string';
  if(!collected&&time-started<duration)return vendor?'The attendant smiles.':'The visitor smiles.';
  started=time;
  const turn=count++;
  if(tea&&teaVisit){
   teaVisit.asked=true;
   if(!turn&&teaVisit.met)return 'At home? This Uji tea, right here on the end.';
  }
  if(zone==='hommachi-neighbor'&&teaVisit){
   if(teaVisit.asked){
    const reply=teaVisit.replies++;
    if(!reply&&!teaVisit.met)return 'Did she show you her favorite? I buy the same tea.';
    return afterTea[reply%afterTea.length];
   }
   teaVisit.met=true;
  }
  const sketch=notebook?.line();
  if(sketch)return sketch;
  if(zone==='romon'){
   if(turn===0)return lines[0];
   if(!compared&&visitedSteps?.()){
    compared=true;
    return 'Did you spot the rice? And both foxes up there carry jewels on their tails.';
   }
   return lines[1+(turn-1)%2];
  }
  if(collected&&kind==='soft-serve'&&turn%3===0){
   if(item.id==='matcha')return light==='night'?'Matcha. Look how green it is under the lights.':'Matcha! That little hint of bitterness is my favorite.';
   return light==='night'?'Tofu. It holds that little curl on cool evenings.':'One tofu swirl. Try a little with the wafer.';
  }
  const remarks=evening&&light==='night'?evening:lines;
  return remarks[turn%remarks.length];
 };
 return {get gesture(){if(notebook)return notebookGestures[Math.max(0,notebook.greeting-1)%3];return gestures[(variant+Math.max(0,count-1))%gestures.length];},
  data:{language:'en',title:tea?'Ōtani tea shop':vendor?'Food attendant':'Visitor',proximity:true,
  visibleVisitor:true,prompt,cooldownMs:duration,reach:vendor?3.6:2.8,
  directAction:action,actions:[{label:prompt,run:action}]},
  advance(dt,paused=false,timeOfDay='day'){
   light=timeOfDay;
   if(!managed){activeTime=now();managed=true;}
   if(!paused&&Number.isFinite(dt))activeTime+=Math.max(0,Math.min(.05,dt))*1000;
  },
  progress(time){const elapsed=(managed?activeTime:time??now())-started;return elapsed>=0&&elapsed<duration?elapsed/duration:null;}};
}

export function posePersonGreeting(rig,progress,gesture='bow',warmth=0){
 if(progress===null||!Number.isFinite(progress))return;
 const t=Math.max(0,Math.min(1,progress)),amount=Math.sin(Math.PI*t);
 if(reducePersonMotion()){smileAtVisitor(rig,warmth+(1-warmth)*.5*amount);return;}
 const smile=warmth+(1-warmth)*amount;
 smileAtVisitor(rig,smile,speechBeat(t));
 if(gesture==='tin')return;
 if(gesture==='wave'){
  rig.Head?.bone.rotateX(amount*.08);posePersonWave(rig,amount,t);
 }else if(gesture==='sketch'){
  rig.Head.bone.rotateZ(.064*amount);
  rig.Head.bone.rotateX(.117*amount);
 }else if(gesture==='incline'){
  rig.Torso?.bone.rotateX(.083*amount);
  rig.Head?.bone.rotateX(.11*amount);
  rig.Head?.bone.rotateZ(.062*amount);
 }else if(gesture==='nod'){
  posePersonRemark(rig,amount,true);
  const nod=amount*(.64+.36*Math.cos(4*Math.PI*t));
  rig.Head?.bone.rotateX(nod*.18);rig.Torso?.bone.rotateX(nod*.025);
 }else{
  rig.Head?.bone.rotateX(amount*.24);rig.Torso?.bone.rotateX(amount*.075);
  rig['UpperArm.R']?.bone.rotateZ(-amount*.18);
  posePersonRemark(rig,amount*.46);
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
