import * as THREE from 'three';

// The photographed hengaku (yaokami.jp/1260222/photo/2cRMxIvy) has a
// gilded, scalloped surround, small floral insets and a dark blue field.
// The lettering is typeset. The scrollwork is drawn here, not photo-mapped.
function drawHengaku(ctx){
  const fill=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  const stroke=(x,y,w,h,color,width)=>{
    ctx.lineWidth=width;ctx.strokeStyle=color;ctx.strokeRect(x,y,w,h);
  };
  const gilt=ctx.createLinearGradient(0,0,360,720);
  for(const [t,c] of [[0,'#a25d1b'],[.22,'#ffe193'],[.41,'#dba041'],[.63,'#ffefb0'],[.85,'#bd802f'],[1,'#ffce62']])gilt?.addColorStop(t,c);
  const gold=gilt??'#e9bc61';
  fill(0,0,512,768,'#241916');
  stroke(256-240,18,480,732,gold,26);
  fill(30,31,452,706,'#122125');stroke(41,42,430,684,'#5a8978',6);
  // Mirrored foliate tendrils run up both stiles of the frame.
  for(const side of [-1,1]){
    ctx.save();ctx.translate(256,384);ctx.scale(side,1);
    for(let i=0;i<7;i++){
      const y=-264+i*88;
      ctx.strokeStyle=i%2?'#f3ce7b':'#8dbb9c';ctx.lineWidth=4;
      ctx.beginPath();ctx.moveTo(164,y-49);ctx.bezierCurveTo(216,y-37,221,y+35,177,y+45);
      ctx.bezierCurveTo(143,y+55,132,y+8,163,y+8);ctx.bezierCurveTo(180,y+8,185,y+28,166,y+23);ctx.stroke();
      ctx.fillStyle='#89a985';ctx.beginPath();ctx.ellipse(158,y-15,10,19,.66,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#974331';ctx.beginPath();ctx.arc(190,y-6,8,0,Math.PI*2);ctx.fill();
    }
    for(const y of [-314,314])for(const x of [45,162]){
      ctx.save();ctx.translate(x,y);ctx.fillStyle=gold;
      for(let n=0;n<8;n++){
        ctx.rotate(Math.PI/4);ctx.beginPath();ctx.ellipse(0,18,6,13,0,0,Math.PI*2);ctx.fill();
      }
      ctx.fillStyle='#b44531';ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    ctx.restore();
  }
  fill(134,102,244,564,'#07122b');stroke(121,91,270,586,'#84431a',25);
  stroke(123,93,266,582,gold,16);stroke(137,108,238,552,'#ffdd8d',3);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 84px "Yu Mincho", "Hiragino Mincho ProN", serif';
  for(const [n,glyph] of [...'伏見稲荷大社'].entries()){
    const y=157+n*90;
    ctx.fillStyle='#7c4818';ctx.fillText(glyph,258,y+4);
    ctx.fillStyle='#ffe29b';ctx.fillText(glyph,256,y);
  }
}

// The other half of the atlas is a reed screen with patterned indigo tape.
// Approximate spacing from the gate walk pzqrZKD0eR8, at 11:43.
function drawSudare(ctx){
  for(let y=0;y<256;y++){
    ctx.fillStyle=['#9b5c20','#e8b467','#dfa954','#cc913a'][y%4];ctx.fillRect(512,y,512,1);
  }
  for(let x=522;x<1024;x+=18){
    ctx.fillStyle='#795127';ctx.fillRect(x,0,1,256);
  }
  for(let x=512;x<=1024;x+=128){
    ctx.fillStyle='#323351';ctx.fillRect(x-9,0,18,256);
    for(let y=28;y<256;y+=17){
      ctx.strokeStyle='#7582a2';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.stroke();
    }
  }
  ctx.fillStyle='#2a2749';ctx.fillRect(512,0,512,28);
  for(let x=524;x<1024;x+=25){
    ctx.strokeStyle='#777d99';ctx.beginPath();ctx.arc(x,14,10,0,Math.PI*2);ctx.stroke();
  }
  ctx.fillStyle='#49331f';ctx.fillRect(512,250,512,6);
}

function drawFastener(ctx){
  // Diamond nail heads on the inner faces of the open door leaves.
  ctx.save();ctx.translate(768,512);ctx.fillStyle='#170f0b';ctx.fillRect(-256,-256,512,512);
  for(let j=0;j<8;j++){
    ctx.rotate(Math.PI/4);
    ctx.fillStyle=j%2?'#413432':'#684b39';ctx.beginPath();ctx.ellipse(0,109,47,116,0,0,Math.PI*2);ctx.fill();
  }
  for(const [r,color] of [[85,'#987348'],[71,'#2e241f'],[57,'#786551'],[42,'#54432f']]){
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}

export function romonAtlas(){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=768;
  const ctx=canvas.getContext('2d');drawHengaku(ctx);drawSudare(ctx);drawFastener(ctx);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
  const material=new THREE.MeshStandardMaterial({map,roughness:.67,metalness:.13});
  material.name='Rōmon · enamel, hardware and blinds';
  return material;
}

const rects={hengaku:[2,2,508,764],blind:[514,2,508,252],stud:[514,258,508,508]};
export function reliefTile(kind,w,h){
  const [u,v,du,dv]=rects[kind],geo=new THREE.PlaneGeometry(w,h),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(u+du*uv.getX(i))/1024,1-(v+dv*(1-uv.getY(i)))/768);
  return geo;
}
