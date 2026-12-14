// Work in the physical plane of the board. A 100-unit square stays square
// on the mesh even if its printed cell is compressed along one axis.
export const mincho='"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
export const gothic='"Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';

export function boardSpace(c,w,h,aspect){
 c.translate(w/2,h/2);
 c.scale((w-6)/(aspect*100),(h-6)/100);
 return aspect*100;
}

// Fit the ink rather than the em box. Canvas fillText(maxWidth) condenses
// glyphs, sometimes by a different amount for each platform's fallback font.
export function line(c,text,x,y,width,height,fill,font=mincho,spacing=0){
 c.save();
 c.font='bold 100px '+font;c.fillStyle=fill;
 c.textAlign='center';c.textBaseline='alphabetic';
 if(spacing)c.letterSpacing=spacing+'px';
 const m=c.measureText(text);
 const rise=m.actualBoundingBoxAscent??80,drop=m.actualBoundingBoxDescent??12;
 const scale=Math.min(width/Math.max(m.width,1),height/Math.max(rise+drop,1));
 c.translate(x,y);c.scale(scale,scale);
 c.fillText(text,spacing/2,(rise-drop)/2);
 c.restore();
}

export function column(c,text,x,y,width,height,fill,font=mincho){
 const chars=[...text],pitch=Math.min(width*1.6,height/chars.length);
 for(const [i,ch]of chars.entries()){
  c.save();c.translate(x,y+(i-(chars.length-1)/2)*pitch);
  if(ch==='ー')c.rotate(Math.PI/2);
  // A common em keeps small kana and punctuation in proportion to the kanji.
  const size=Math.min(width,pitch*.92);
  c.font='bold '+size+'px '+font;c.fillStyle=fill;
  c.textAlign='center';c.textBaseline='middle';
  c.fillText(ch,0,size*.025);c.restore();
 }
}

// Counter cards break at word boundaries, never in the middle of a name.
const breaks={
 tea:['伊藤','久右衛門'],nezameya:['祢ざ','め家'],matcha:['宇治','抹茶'],
 senbei:['稲荷','せんべい'],meal:['御食','事処'],ice:['ソフト','クリーム'],
 ippachi:['一八屋','酒店'],yuba:['生ゆば','チーズ'],
 beef:['KOBE','BEEF'],owl:['OWL','TEA'],daifuku:['いちご','大福'],
 inariBar:['御食事処','いなり'],takoyaki:['たこ','焼き']
};

export function splitLabel(c,id,width,color,font){
 const words=breaks[id];
 if(!words)return false;
 for(let j=0;j<2;j++)line(c,words[j],0,j?20:-20,width*.86,31,color,font,3);
 return true;
}
