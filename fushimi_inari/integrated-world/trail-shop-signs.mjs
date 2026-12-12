// Original lettering and abstract paper notices. Their proportions and positions
// come from the frontage photographs; the artwork is drawn at startup once.
export const shopPrints={
 hyotei:[130,2,28,87],ganriki:[162,2,28,87],suginoya:[194,2,28,87],kyoya:[226,2,28,87],
 notices:[130,128,81,65],udon:[214,94,18,98],amazake:[235,94,19,98],cards:[130,199,77,54],
 otabe:[130,94,38,30],soba:[172,94,39,30],
 straw:[211,199,20,24],cord:[234,199,20,24],cushion:[211,226,20,27],tea:[234,226,20,27],
};

export function paintTrailShopSigns(ctx){
 const panel=(name,color)=>{
  const [x,y,w,h]=shopPrints[name];
  ctx.fillStyle=color;ctx.fillRect(x,y,w,h);
  return {x,y,w,h};
 };
 ctx.textAlign='center';ctx.textBaseline='middle';
 for(const [id,label,number] of [['hyotei','瓢亭','4'],['ganriki','眼力亭','9'],['kyoya','京屋','3']]){
  const {x,y,w,h}=panel(id,'#aa843c');
  ctx.fillStyle='#efe7cc';ctx.fillRect(x+2,y+2,w-4,h-4);
  ctx.fillStyle='#802d29';ctx.font='bold 25px sans-serif';ctx.fillText('●',x+w/2,y+18,w-3);
  ctx.fillStyle='#f8efd8';ctx.font='bold 15px sans-serif';ctx.fillText(number,x+w/2,y+18);
  ctx.fillStyle='#552d25';ctx.font='bold 11px serif';ctx.fillText(label,x+w/2,y+40,w-4);
  for(let i=0;i<4;i++)ctx.fillRect(x+5,y+53+5*i,12+(i%3)*3,1.4);
 }
 const board=panel('suginoya','#997650');
 ctx.fillStyle='#c2a47a';ctx.fillRect(board.x+4,board.y+2,board.w-8,board.h-4);
 ctx.fillStyle='#322a22';ctx.font='bold 22px serif';
 Array.from('杉乃家').forEach((c,i)=>ctx.fillText(c,board.x+board.w/2,board.y+18+25*i));
 const {x,y}=panel('notices','#41342c');
 for(let i=0;i<3;i++){
  const left=x+2+i*26;
  ctx.fillStyle='#b28d59';ctx.fillRect(left,y+2,25,60);
  ctx.fillStyle=i===1?'#e5d7b9':'#e8e2d1';ctx.fillRect(left+1,y+3,23,58);
  ctx.fillStyle=i===2?'#933e32':'#3c3730';ctx.font='bold 9px serif';
  ctx.fillText(['眼力','祈願','御案内'][i],left+12,y+12,22);
  for(let line=0;line<7;line++)ctx.fillRect(left+5,y+21+line*4,12+((line*3+i)%6),1.3);
  ctx.fillStyle='#9a6d55';ctx.fillRect(left+6,y+50,12,6);
 }
 for(const [id,lines,ground] of [['otabe',['抹茶と','おたべ'],'#ead78e'],['soba',['にしん','そば'],'#fcf2d8']]){
  const {x,y,w,h}=panel(id,ground);
  ctx.fillStyle='#442924';ctx.font='bold 10px serif';
  lines.forEach((s,i)=>[...s].forEach((c,j)=>ctx.fillText(c,x+w*(.698-.396*i),y+(j+.5)*h/s.length,14)));
 }
 for(const [patch,label,paper,ink] of [['udon','きつねうどん','#9f3028','#eee3cb'],['amazake','あまざけ','#e4dac6','#393328']]){
  const {x,y,w,h}=panel(patch,paper);ctx.fillStyle=ink;ctx.font='bold 13px serif';
  [...label].forEach((glyph,i)=>ctx.fillText(glyph,x+w/2,y+12+i*(h-20)/label.length,w-3));
 }
 const cards=panel('cards','#6b543e');
 for(let i=0;i<6;i++){
  const px=cards.x+4+(i%2)*36,py=cards.y+3+Math.floor(i/2)*16;
  ctx.fillStyle=['#d0ac74','#e0c79d','#caa779'][i%3];ctx.fillRect(px,py,32,14);
  ctx.fillStyle='#6d7a55';ctx.fillRect(px+6,py+4,1.6,7);ctx.fillRect(px+4,py+7,5.4,2);
  ctx.fillStyle='#805e41';ctx.fillRect(px+14,py+6,12,1);ctx.fillRect(px+14,py+9,8,1);
 }
 const straw=panel('straw','#c49a41');
 ctx.fillStyle='#d6b05c';for(let i=0;i<4;i++)ctx.fillRect(straw.x+3+i*4,straw.y+2,1,straw.h-4);
 panel('cord','#896824');panel('cushion','#a12e26');panel('tea','#796445');
}

// Canvas rows run downward, geometry V runs upward. All edges sample one
// pixel inside a patch, with gutters separating contrasting signs at distance.
export function shopPrintUv(name,u,v){
 const [x,y,w,h]=shopPrints[name];
 return [(x+1+u*(w-2))/512,1-(y+1+(1-v)*(h-2))/256];
}
