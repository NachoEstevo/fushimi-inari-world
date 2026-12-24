import test from 'node:test';
import assert from 'node:assert/strict';
import {KEIHAN_SEATING} from './keihan-seat-layout.mjs';
import {CABIN_DISPLAY,keihanCabinDisplayMaterial} from './keihan-cabin-display.mjs';
import {TRAIN_PASSENGERS,trainPassengerLayout} from './train-passengers.mjs';

const train={carLength:18.7,carWidth:2.792,carCenters:Array.from({length:7},(_,i)=>(i-6)*19.1),doorOffsets:[-6.1,0,6.1],selectedCar:5,selectedDoor:1};
const door=train.carCenters[5];

test('passengers stand clear of the doorway, the arrival aisle and the return seat path',()=>{
 const spots=trainPassengerLayout(train);
 assert.equal(spots.length,TRAIN_PASSENGERS.length);
 for(const s of spots){
  const [x,,z]=s.position;
  assert.ok(Math.abs(x)<train.carWidth/2-.2,'inside the body');
  // The doorway and the walk from the aisle (+z of the door) stay open.
  assert.ok(!(x>0&&Math.abs(z-door)<.9),'not in the open doorway');
  assert.ok(z<door-.3,'the arrival aisle beyond the door is clear');
  // Never on the bench cushions.
  assert.ok(Math.abs(x)<KEIHAN_SEATING.cushionX-KEIHAN_SEATING.cushionWidth/2||Math.abs(z-door)<KEIHAN_SEATING.vestibuleHalf,'not on a seat');
  assert.ok(Number.isFinite(s.yaw));
 }
});

test('the door-top display carries KH34 and stays above the doors',()=>{
 const m=keihanCabinDisplayMaterial();
 assert.equal(m.userData.lines.code,'KH34');assert.match(m.userData.lines.ja,/伏見稲荷/);
 assert.ok(CABIN_DISPLAY.y-CABIN_DISPLAY.height/2>2.4,'clears the 2.4 m door leaf');
 m.dispose();
});
