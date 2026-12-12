import {merchantDisplay} from './keihan-merchant-display.mjs';
import {polygonArea} from './entrance-area-surfaces-layout.mjs';

// North-facing silhouettes behind the parking area, observed from Temizuya.
// [OSM way, centre x/z, width, depth, ridge angle, peak, pitch rise, levels].
// Kyoto CityGML 2025 mesh 52353651 for ridge limits on the matching parcels.
// Heights at the weak matches (605, 623, 662, 665) are visual estimates only.
const houses=[
 [626313856,-14.02,78.41,18.56,8.24,-.002,7.9,1.81,2],
 [795552599,-30.49,121.44,9.27,8.16,-.013,8.8,2.01,2],
 [795552100,-38.78,97.19,15.01,4.82,-.014,8.1,1.56,2],
 [795552602,-54.10,114.96,18.22,10.51,1.557,10.5,1.32,3],
 [795552608,-65.51,119.54,8.51,5.82,1.536,4.7,1.16,1],
 [795552601,-67.44,89.08,13.57,6.64,-.014,7.2,1.87,1],
 [795552623,-74.91,79.01,4.41,3.17,1.576,4.34,.98,1],
 [795552662,23.34,98.83,9.76,7.36,0,5.7,1.19,1],
 [795552665,12.32,110.80,8.38,7.31,Math.PI/2,7.37,1.64,2],
 // Return walls visible between the main silhouettes and on the reverse
 // view from the mapped parking lane. Keep the gaps between houses open.
 [795552600,-31.19,109.44,8.54,7.15,1.557,8.98,1.97,2],
 [795552605,-64.12,101.8,6.16,3.77,-.012,6.56,.95,2],
 [795552620,-81.42,90.23,9.05,5.17,1.581,7.4,1.34,2],
 [795552621,-87.22,89.91,9.23,4.99,1.582,7.89,1.26,2],
 [795552624,-78.25,71.53,7.98,6.37,1.577,7.6,1.53,2],
 [795552625,-89.23,70.75,9.67,7.32,.004,7.4,1.28,2],
 [795552675,-12.4,93.42,9.57,4.64,1.55,8.6,1.45,2],
 [795552677,-19.35,90.66,7.22,7.01,1.55,7.4,1.57,2]
];

function roof(d,[id,x,z,w,h,a,peak,rise]){
 const side=Math.sin(a),along=Math.cos(a),eave=peak-rise;
 const p=(u,y,v)=>[x+u*along-v*side,y,z+u*side+v*along];
 // The apartment block has pale, deep eaves and the other houses have
 // charcoal edge tiles. A short ridge leaves a hip at each corner.
 const apartment=id===795552602;
 const half=w/2+(apartment?.68:.42),t=h/2+(apartment?.74:.41),r=half-Math.min(half*.78,t*.98);
 const dark=apartment?'#463334':'#464849',fascia=apartment?'#eee8d8':'#675644';
 const tile=id%2?'#71797b':apartment?'#7e7773':'#596060';
 const l=p(-r,peak,0),u=p(r,peak,0);
 for(const s of [-1,1]){
  const a=p(-half,eave,s*t),b=p(half,eave,s*t);
  d.quad(a,b,u,l,tile,'tile');
  d.triangle(p(s*half,eave,-t),p(s*half,eave,t),s<0?l:u,tile);
  d.quad(p(-half,eave-.185,s*t),p(half,eave-.185,s*t),b,a,dark,'paper');
  d.quad(p(s*half,eave-.185,-t),p(s*half,eave-.185,t),p(s*half,eave,t),p(s*half,eave,-t),dark);
  d.quad(p(-r,peak-.006,.082*s),p(r,peak-.006,.082*s),p(r,peak+.079,0),p(-r,peak+.079,0),dark);
 }
 d.quad(p(-half,eave-.185,-t),p(half,eave-.185,-t),p(half,eave-.185,t),p(-half,eave-.185,t),fascia,'paper',.59,.77);
}

function frontage(d,ring,lo,eave,levels,shade){
 const sign=Math.sign(polygonArea(ring));
 for(const [i,[x,z]]of ring.entries()){
  const [a,b]=ring[(i+1)%ring.length],dx=a-x,dz=b-z,w=Math.hypot(dx,dz);
  const p=(u,y,k=0)=>[x+(dx*u+dz*sign*k)/w,y,z+(dz*u-dx*sign*k)/w];
  const band=(l,r,low,high,k,tint,id='paper',light=.67)=>
   d.quad(p(l,low,k),p(r,low,k),p(r,high,k),p(l,high,k),tint,id,light,1);
  band(0,w,lo,.4,0,'#797570','tile');
  band(0,w,.4,eave,0,shade,'paper',.87);
  if(w<2)continue;
  // The reverse wall is behind the block from both approaches. Retain
  // its roof support and silhouette, omit individual rear sash frames.
  if(dx*sign<-.85*w){
   if(w>3)band(.43,w-.43,eave*.63,eave*.84,.046,'#7e807c','blinds');
   continue;
  }
  if(w>5){
   band(.098,.17,.38,eave-.11,.056,'#655950');
   if(levels<3)band(w-.122,w-.053,.38,eave-.11,.059,'#766659');
  }
  const step=eave/levels,n=Math.max(1,Math.floor(w/(levels===3?3.51:3.04)));
  const balconies=levels===3&&w>15;
  for(let j=0;j<levels;j++){
   const y=j*step+.45,head=y+Math.min(step*.636,2.19);
   band(0,w,y-.19,y-.065,.072,balconies?'#777470':'#7a6859');
   for(let k=0;k<n;k++){
    const c=(k+.5)*w/n,r=w/n*(balconies?.366:.262);
    const sill=y+(balconies?.021:.376);
    band(c-r-.07,c+r+.07,sill-.069,head+.085,.057,'#403937');
    band(c-r,c+r,sill,head,.084,(j+k)%3?'#bbcac9':'#b1b2af',(k+i)%2?'window':'blinds');
    band(c-.031,c+.031,sill,head,.109,'#706353');
    if(w>9)band(c-r-.113,c+r+.113,sill-.109,sill-.04,.117,'#4e4b43');
    if(w<6||j+1<levels&&!balconies)continue;
    d.quad(p(c-r-.09,head+.086,.025),p(c+r+.09,head+.086,.025),
     p(c+r+.09,head+.044,.279),p(c-r-.09,head+.044,.279),shade);
   }
   if(balconies){
    band(.103,w-.103,y-.28,y+.59,.601,shade);
    d.quad(p(.102,y-.28),p(w-.102,y-.28),p(w-.102,y-.28,.601),p(.102,y-.28,.601),'#8d8377');
    for(const u of [.103,w-.103])d.quad(p(u,y-.28),p(u,y-.28,.601),p(u,y+.59,.601),p(u,y+.59),shade);
   }
  }
 }
}

export function skylineHouses(features,surfaces,append){
 const walls=['#d6c8b0','#c7c4b9','#dfdac8','#d2cfbf','#e5d6bc'];
 for(const spec of houses){
  const [n,x,z,w,h,a,peak,rise,levels]=spec,id='way/'+n;
  const b=features.buildings?.find(p=>p.id===id);
  const vertices=n===795552100?9:n===795552625?7:5;
  if(!['yes','apartments'].includes(b?.tags?.building)||b.points?.length!==vertices)continue;
  const ring=b.points.slice(0,-1).map(([x,,z])=>[x,z]);
  if(Math.abs(polygonArea(ring))<w*h*.78||ring.some(([px,pz])=>{
   const dx=px-x,dz=pz-z;
   return Math.abs(dx*Math.cos(a)+dz*Math.sin(a))>w/2+.16||Math.abs(dz*Math.cos(a)-dx*Math.sin(a))>h/2+.16;
  }))continue;
  const heights=ring.map(p=>surfaces.height(...p)).sort((a,b)=>a-b);
  if(!heights.every(Number.isFinite))continue;
  const floor=heights[Math.floor(heights.length/2)];
  const d=merchantDisplay([0,0],[0,1],floor);
  frontage(d,ring,heights[0]-floor-.51,peak-rise-.137,levels,levels===3?'#f1eee3':walls[n%walls.length]);
  roof(d,spec);
  append(d.finish(),'Southern roofline '+n,id);
 }
}
