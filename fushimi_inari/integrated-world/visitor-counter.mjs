import {MathUtils, Vector3} from 'three';
import {bindContactHand} from './visitor-arm-reach.mjs';
import {reducePersonMotion} from './person-presence.mjs';

const {smoothstep}=MathUtils;

// The griddle is hot. Its attendant gestures from the clear centre slab.
// Only the tea counter has a low edge where fingers can rest.
function continuousCounter(person, tea, height) {
 const {root,bones}=person;
 const hand=bones['Fist.R'].bone;
 const reach=bindContactHand(bones,'R',new Vector3(-.18,1,tea ? .16 : -.02),new Vector3(.49,tea ? -.195 : -.04,.90),-.66);
 const rest=tea ? height+.056 : 1.072;
 return (weight,reply,breathe)=>{
  // Lift the fingertips before rolling the palm toward the order.
  const lift=smoothstep(reply,0,.69),roll=smoothstep(reply,.19,1);
  const x=tea ? -.058-.118*reply : -.134-.062*reply;
  const z=tea ? .338-.047*reply : .153+.135*reply;
  const y=rest+(tea ? .122 : .086)*lift;
  const approach=smoothstep(weight,.82,1);
  reach(root,weight,x,y+.09*(1-approach)+breathe*(tea?lift:1),z*approach);
  hand.rotateY(weight*((tea ? 0 : 1.02)+(tea ? 2.01 : 1.14)*roll));
 };
}

// The split display cases have a gap for staff. Stand between them with
// hands gathered at the apron or one forearm ready beside the ice case.
function splitCounter(person,senbei){
 const {root,bones}=person;
 const left=bindContactHand(bones,'L',new Vector3(.08,-.34,-.91),new Vector3(-.89,-.31,.27),.65);
 const right=bindContactHand(bones,'R',new Vector3(.08,.32,.94),new Vector3(.89,-.29,.27),-.67);
 const offer=bindContactHand(bones,'L',new Vector3(-.58,.79,.14),new Vector3(.44,.10,.925),.8);
 return (weight,reply,breathe)=>{
  if(senbei){
   left(root,weight,.102,.963+breathe,.202);
   right(root,weight,-.111,1.002+breathe,.236);
  }else{
   right(root,weight,-.159,.965+breathe,.189);
   left(root,weight,.175,1.03+breathe,.21);
  }
  if(reply>0)offer(root,weight*reply,.274,1.133+breathe,.186);
 };
}

// The shopkeeper lays her fingertips on the nearest tin of Uji tea.
// Lift the wrist over the lid before lowering it, keeping both sleeves
// off the little table and the other hand against the obi.
function teaTins(person){
 const {root,bones}=person;
 const left=bindContactHand(bones,'L',new Vector3(.08,-.34,-.91),new Vector3(-.89,-.31,.27),.65);
 const right=bindContactHand(bones,'R',new Vector3(0,1,0),new Vector3(-.987,-.099,.166),-.58);
 return (weight,reply,breathe)=>{
  const show=person.interaction.gesture==='tin';
  left(root,weight,.105,.948+breathe+(show?0:.039*reply),.205);
  if(!show)reply=0;
  const lift=.092*Math.sin(Math.PI*reply);
  right(root,weight,-.128-.256*reply,.997-.034*reply+lift+breathe*(1-reply),.237-.114*reply+lift*.65);
  bones['Fist.R'].bone.rotateX(weight*2.234*(1-reply));
 };
}

export function fitCounterPose(person,teaHeight=.91){
 const {kind}=person.state,rig=person.bones;
 if(!rig['Fist.L']||!rig['Fist.R'])return;
 let pose;
 if(kind==='otani')pose=teaTins(person);
 if(kind==='ina'||kind==='grill')pose=continuousCounter(person,kind==='ina',teaHeight);
 if(kind==='senbei'||kind==='soft-serve')pose=splitCounter(person,kind==='senbei');
 if(!pose)return;
 const arrive=kind==='otani' ? .35 : .42,leave=kind==='otani' ? .69 : .62;
 let gesture=0;
 function update(distance,dt,greeting){
  if(distance>=16){gesture=0;return;}
  const weight=1-smoothstep(distance,12,16);
  const still=reducePersonMotion();
  const reply=greeting===null?0:smoothstep(greeting,.08,arrive)*(1-smoothstep(greeting,leave,.97));
  const breathe=still?0:.006*Math.sin(person.animationTime*1.25+person.index);
  gesture=still?0:MathUtils.damp(gesture,reply,14,dt);
  if(gesture<.001)gesture=0;
  pose(weight,gesture,breathe);
 }
 // The narrow counters need both hands during a sale. At a continuous
 // worktop, solve the free hand after leaning over to serve with the left.
 if(kind==='otani'||kind==='senbei'||kind==='soft-serve')person.foldHands=update;
 else {
  person.restHand=update;
  const ready=bindContactHand(rig,'L',new Vector3(-.31,.48,.82),new Vector3(.69,-.49,.54),.91);
  person.foldHands=distance=>{
   if(distance<16)ready(person.root,1-smoothstep(distance,12,16),.239,kind==='ina'?1.043:1.10,.129);
  };
 }
}
