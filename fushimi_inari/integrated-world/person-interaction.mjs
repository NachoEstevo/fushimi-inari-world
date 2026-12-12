import {posePersonRemark,posePersonWave,reducePersonMotion,smileAtVisitor,speechBeat} from './person-presence.mjs';

const visitorLines={
 reception:['I left a space in my notebook for today’s stamp.','Did you see the little charms by the counter?','I like watching the ink settle on the paper.'],
 entrance:['From here you can frame the gate inside the torii.','I’m going to slow down once I pass those trees.','Look back when you get to the gate. It’s a long way down.'],
 temizuya:['Can you hear the water over the footsteps?','I’ll stay here in the shade for a minute.','The ripples break up the reflection. There it goes again.'],
 romon:['One fox here holds a key. See what the pair by the prayer steps have?','I always stop here to look up at the beams.','I find a new detail in this gate every time.'],
 gehaiden:['See how the lanterns line up under the roof?','I walked around twice to get a better look.','I can just make out the writing from here.'],
 naihaiden:['I’ll take a moment here before the climb.','My friend is waiting by the gates up ahead.','Are you heading all the way to the summit?'],
 west:['I’m following the smell of toasted rice.','Did you come over from Keihan too?','The shop signs make a good photo from this end.'],
 'west-food-street-arrival':['I think I can hear the train leaving.','First stop, a snack for the walk.','I always turn around to remember my way back.'],
 east:['I packed some crackers for the climb.','See the little shops across the tracks?','I love watching people arrive in twos and threes.'],
 hommachi:['I could hear the train from this corner.','I’m taking the long way to the main gate.','The walk feels different on the way back.'],
 'hommachi-between':['I used to walk a bit faster through here.','Have you got time to take the long way?','A quiet corner is a good place to catch your breath.'],
 'hommachi-south-rest':['I’m looking for a good angle on the street.','I want a photo before the light changes.','I get as many pictures on the way back as on the way up.'],
 omotesando:['You can see the gate from here already.','I’m saving a little energy for the steps.','If you turn around, the street fits inside the torii.'],
 urasando:['I like finding a quieter way in.','I’m meeting someone on the other side.','I nearly missed this turn.'],
 default:['Hello. Enjoy your walk.','Have you been up the mountain before?','I think I’ll walk a little farther today.']
};
const vendorLines={
 senbei:['The senbei is freshly toasted.','Have a look at the little foxes.','I like them while they’re still warm.'],
 'soft-serve':['A cool treat for the walk?','Which flavor would you like?','I’d eat it before the climb.'],
 grill:['Something warm from the grill?','A fresh batch is ready.','Can you smell the grill from the street?'],
 default:['Welcome. Take your time.','A little snack for the walk?','I’ll have that ready in a moment.']
};
const travelerGestures=['bow','nod','wave'],counterGestures=['bow','nod'];
const shrineGestures=['bow','nod','incline'];
const precinct=new Set(['entrance','temizuya','romon','gehaiden','naihaiden','reception']);

export function createPersonInteraction({vendor=false,seed=0,zone='default',kind='default',visitedSteps,now=()=>performance.now()}={}){
 let started=-Infinity,activeTime=0,managed=false,count=0,compared=false;
 const duration=vendor?2100:1800,variant=Math.abs(Math.trunc(Number(seed)||0));
 const gestures=vendor?counterGestures:precinct.has(zone)?shrineGestures:travelerGestures;
 const lines=vendor?(vendorLines[kind]??vendorLines.default):(visitorLines[zone]??visitorLines[zone.split('-')[0]]??visitorLines.default);
 const action=()=>{
  const time=managed?activeTime:now();
  if(time-started<duration)return vendor?'The attendant smiles.':'The visitor smiles.';
  started=time;
  const turn=count++;
  if(zone==='romon'){
   if(turn===0)return lines[0];
   if(!compared&&visitedSteps?.()){
    compared=true;
    return 'Did you spot the rice? And both foxes up there carry jewels on their tails.';
   }
   return lines[1+(turn-1)%2];
  }
  return lines[(variant+turn)%lines.length];
 };
 return {get gesture(){return gestures[(variant+Math.max(0,count-1))%gestures.length];},
  data:{language:'en',title:vendor?'Food attendant':'Visitor',proximity:true,
  prompt:vendor?'Greet the attendant':'Say hello',cooldownMs:duration,reach:vendor?3.6:2.8,
  directAction:action,actions:[{label:vendor?'Greet the attendant':'Say hello',run:action}]},
  advance(dt,paused=false){
   if(!managed){activeTime=now();managed=true;}
   if(!paused&&Number.isFinite(dt))activeTime+=Math.max(0,Math.min(.05,dt))*1000;
  },
  progress(time){const elapsed=(managed?activeTime:time??now())-started;return elapsed>=0&&elapsed<duration?elapsed/duration:null;}};
}

export function posePersonGreeting(rig,progress,gesture='bow'){
 if(progress===null||!Number.isFinite(progress))return;
 const t=Math.max(0,Math.min(1,progress)),amount=Math.sin(Math.PI*t);
 if(reducePersonMotion()){smileAtVisitor(rig,.5*amount);return;}
 smileAtVisitor(rig,amount,speechBeat(t));
 if(gesture==='wave'){
  rig.Head?.bone.rotateX(amount*.08);posePersonWave(rig,amount,t);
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
