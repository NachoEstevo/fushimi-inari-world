import test from 'node:test';
import assert from 'node:assert/strict';
import {profileData,drawRouteProfile} from './route-profile.mjs';

const points=[[0,5,0],[0,8,4],[12,3,4],[12,3,4]];
test('the profile accounts for uneven segments, ascents, descents and repeated samples',()=>{
 const {stations,length,low,high}=profileData(points);
 assert.deepEqual([...stations],[0,5,18,18]);
 assert.equal(length,18);assert.equal(low,3);assert.equal(high,8);
});
test('a blank, flat or sloped route renders finite coordinates with a readable scale',()=>{
 const lines=[];
 const ctx={save(){},restore(){},clearRect(){},setLineDash(){},beginPath(){},closePath(){},
  stroke(){},fill(){},fillText(){},arc(){},moveTo(){},createLinearGradient:()=>({addColorStop(){}}),
  lineTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));lines.push([x,y]);}};
 const canvas={style:{},width:720,height:160,getContext:()=>ctx,setAttribute(k,v){this[k]=v;}};
 drawRouteProfile(canvas,[]);
 assert.equal(canvas.style.display,'none');assert.equal(lines.length,0);
 drawRouteProfile(canvas,points);
 assert.equal(canvas.style.display,'block');
 assert.match(canvas['aria-label'],/18 m.*3 m.*8 m/);
 assert.deepEqual(lines[3],[79+5/18*(706-79),21]);
 drawRouteProfile(canvas,[[0,30,0],[0,30,1450]]);
 assert.match(canvas['aria-label'],/1.45 km/);
 drawRouteProfile(canvas,[[0,20,0],[0,20,0]]);
});
