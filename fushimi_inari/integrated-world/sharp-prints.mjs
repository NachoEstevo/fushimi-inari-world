// Signs, menus and packaging are painted on canvases sized for Normal. High
// quality paints the same sheet again with more pixels, so lettering holds up
// at arm's length. UVs are fractions of the sheet and never change. Going back
// to Normal repaints at the original size and returns the memory.
//
// `paint(context)` must draw the whole sheet in its Normal pixel units.
export function sharpPrint(map,paint,scale=2){
 const canvas=map?.image;
 if(!canvas?.getContext)return map;
 const width=canvas.width,height=canvas.height;let current=1;
 map.userData.setSharp=high=>{
  const next=high?scale:1;if(next===current)return false;
  canvas.width=Math.round(width*next);canvas.height=Math.round(height*next);
  const c=canvas.getContext('2d');c.scale(next,next);paint(c);
  // The size changed, so the old GPU texture cannot be reused.
  current=next;map.dispose();map.needsUpdate=true;return true;
 };
 map.userData.sharpBytes=Math.round(width*height*4*(scale*scale-1)*4/3);
 return map;
}
