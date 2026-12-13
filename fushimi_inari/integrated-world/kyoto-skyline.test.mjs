import test from 'node:test';
import assert from 'node:assert/strict';
import {farCrest,nearCrest} from './kyoto-skyline-data.mjs';
import {kyotoSkyline} from './kyoto-skyline.mjs';

test('the relief faces the correct bearings with a continuous seam at due west',()=>{
 const far=Buffer.from(farCrest,'base64'),near=Buffer.from(nearCrest,'base64');
 for(const heights of [far,near]){
  assert.equal(heights.length,1024);
  assert.ok(Math.max(...heights)<100);
  assert.ok(Math.abs(heights[0]-heights.at(-1))<4);
 }
 assert.ok(near[512]>72&&far[0]>48&&far[768]>39&&near[256]<9);
});

test('appearance changes reuse both silhouettes and fade down to the fog colour',()=>{
 const original=globalThis.Path2D,seen=[];
 globalThis.Path2D=class {
  pts=[];
  moveTo(x,y){this.pts.push([x,y]);}
  lineTo(x,y){this.pts.push([x,y]);}
  closePath(){}
 };
 const ctx={
  createLinearGradient(){return {stops:[],addColorStop(y,tint){this.stops.push([y,tint]);}};},
  fill(path){seen.push([path,this.fillStyle.stops]);}
 };
 try{
  const paint=kyotoSkyline();
  paint(ctx,'day','natural');paint(ctx,'gold','aozora');paint(ctx,'night','natural');
  assert.equal(new Set(seen.map(([path])=>path)).size,2);
  assert.equal(new Set(seen.map(([,s])=>s[0][1])).size,6);
  for(const [{pts},stops]of seen){
   assert.equal(pts[1][1],pts.at(-2)[1]);
   assert.deepEqual(pts.at(-1),[2048,512]);
   assert.ok(stops.at(-1)[1].endsWith('00'));
  }
 }finally{
  if(original===undefined)delete globalThis.Path2D;
  else globalThis.Path2D=original;
 }
});
