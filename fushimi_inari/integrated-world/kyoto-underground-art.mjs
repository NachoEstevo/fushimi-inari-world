// Original miniature prints for the municipal street gallery. Each scene
// has a foreground silhouette, a softer ridge and its own season and ink.
export const prints=[
 ['torii','伏見稲荷','#dc7134','#f6c674','#f5e2b8','#682f23'],
 ['bridge','鴨川','#45849c','#bdd4c8','#faf1ca','#284e62'],
 ['spire','東寺','#5e5994','#ffad72','#ffe3ab','#292642'],
 ['snow','比叡山','#3c6281','#a7c4ca','#edf1e5','#213a51'],
 ['foxes','稲荷山','#ad4930','#ec9b50','#ffdb8f','#572327'],
 ['rail','京都駅','#275465','#639d99','#f6e5b9','#1a3945'],
 ['lake','庭園','#516e43','#a4c07b','#ecdb9e','#2c4b39'],
 ['moon','東山','#142e53','#505289','#faf0c1','#131f38'],
 ['spring','桜花','#c27378','#efc2b5','#fee7cb','#6a4048'],
 ['red','紅葉','#9a3930','#db7943','#efc977','#502425']
];

export function paintExhibition({c,area,rect,disk,line,text,poly}){
 for(const [j,[key,label,a,b,mist,ink]]of prints.entries())area(key,'#f5ead0',(w,h)=>{
  const sky=c.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,a);sky.addColorStop(.78,b);sky.addColorStop(1,mist);
  rect(4,4,w-8,h-8,sky);disk(j%2?54:139,33,j===7?26:21,mist);
  for(let i=0;i<8;i++){
   const x=(i*61+9*j)%174,y=17+i*4+(i%3)*3;
   rect(x,y,13+7*(i%3),1.7,mist+'67');
  }
  for(let m=0;m<2;m++){
   const pts=[[0,h]];
   for(let i=0;i<14;i++)pts.push([i*16,49+m*15+11*Math.sin(.83*i+j+m)+6*Math.sin(i*2.02+j)]);
   poly([...pts,[w,h]],ink+(m?'9b':'51'));
  }
  const branches=(x,y,dir,colors)=>{
   for(let i=0;i<5;i++){
    const u=x+dir*(i*12),v=y+7*Math.sin(i+j);
    line(x,y+24,u,v,i===0?4:1.6,ink);
    for(let t=0;t<19;t++){
     const k=i*17+t;
     disk(u+Math.cos(k*3.88)*18,v+Math.sin(1.91*k)*11,2+k%4,colors[k%colors.length]);
    }
   }
  };
  const ripples=(col='#e2d7aab0')=>{
   for(let i=0;i<26;i++)rect((i*67)%198,76+(i*7)%27,5+i%27,.6+i%2,col);
  };
  if(key==='torii'){
   for(let i=4;i>=0;i--){
    const s=1-i*.181,x=110+i*4,y=104-87*s;
    const put=(u,v,l,t,k)=>rect(x+s*u,y+s*v,s*l,s*t,k);
    put(-48,0,96,6,ink);put(-43,6,86,5,'#df4f26');
    put(-38,22,76,4,ink);put(-37,23,74,3,'#d14420');put(-4,9,8,14,ink);
    for(const d of [-1,1]){
     put(27*d-4,9,8,81,'#b22e16');put(27*d-4,26,2,62,'#f48635');
     put(27*d-5,73,10,21,ink);
     line(x+46*s*d,y+2*s,x+53*s*d,y-1*s,4*s,ink);
    }
   }
  }else if(key==='spire'||key==='snow'||key==='red'){
   const x=key==='spire'?92:122;
   rect(0,85,w,24,key==='snow'?mist:ink);
   if(key==='snow'){
    poly([[0,78],[44,25],[74,51],[109,33],[162,86]],'#628ca1');
    poly([[18,56],[44,25],[65,44],[42,37],[34,48],[30,46]],mist);
   }
   line(x,7,x,91,2,ink);
   for(let t=0;t<5;t++){
    const y=23+t*14,r=18+t*4;
    rect(x-r*.61,y+5,r*1.22,10,ink);
    poly([[x-r-6,y+3],[x-r+3,y+5],[x,y-4],[x+r-3,y+5],[x+r+6,y+3],
     [x+r,y+9],[x-r,y+9]],ink);
    for(let k=-1;k<=1;k++)rect(x+6*k-1,y+10,2,3,mist);
   }
   if(key==='red')branches(31,50,1,['#bd3521','#f38730','#d45617']);
   if(key==='snow')for(let i=0;i<75;i++)disk((i*47)%202,(i*67)%89,.42+i%3*.37,'#fff');
  }else if(key==='bridge'||key==='lake'||key==='spring'){
   rect(0,70,w,39,key==='bridge'?'#347984':'#66917e');ripples();
   if(key==='bridge'){
    for(let j=0;j<11;j++){
     const x=j*19;
     rect(x,56,3,19,ink);rect(x,78,3,13,ink+'69');
    }
    for(const [y,t]of [[56,2],[62,1],[68,5]])rect(0,y,w,t,ink);
    for(const x of [63,108,119]){
     disk(x,48,2.7,ink);line(x,50,x-1,61,4,ink);
    }
   }else{
    for(let i=0;i<7;i++)disk(i*37,69+i%4,7+3*(i%3),ink);
    branches(182,46,-1,key==='spring'?['#fff3db','#fecacf','#e8858f']:['#406440','#7b9c44','#607e38']);
   }
  }else if(key==='rail'){
   rect(0,63,w,42,ink);
   for(let i=0;i<5;i++)line(i*41,105,131,65,1.4,b);
   poly([[6,34],[103,49],[126,60],[125,68],[5,89]],'#f3edd1');
   poly([[6,47],[107,54],[117,60],[6,70]],'#263f51');
   for(let i=0;i<7;i++)rect(24+i*12,44+i,2,28-i,'#ddded2');
   line(6,76,123,63,3,'#236491');
   line(167,13,167,81,3,ink);line(158,20,198,20,2,ink);
   line(73,4,155,46,1,ink);
  }else if(key==='foxes'){
   for(const x of [70,137]){
    const f=x<100?1:-1;
    poly([[x-21,103],[x-15,59],[x-21,26],[x-2,43],[x+15,27],[x+13,55],
     [x+24*f,62],[x+10*f,69],[x+18,103]],mist);
    line(x-14,76,x+12,73,7,'#ba351f');
    line(x-4*f,54,x+5*f,57,2,ink);disk(x+19*f,62,2,ink);
   }
  }else{
   for(let i=0;i<10;i++){
    const x=i*22,y=78+(i*13)%15;
    rect(x,y,20,29,ink);poly([[x-4,y],[x+10,y-10],[x+24,y]],ink);
    rect(x+7,y+5,6,12,'#ffbb60');
   }
   rect(118,42,7,54,ink);rect(109,39,25,6,ink);rect(115,22,13,16,'#fff0df');
   rect(121,9,2,13,ink);
  }
  rect(12,10,22,64,mist);
  [...label].forEach((ch,i)=>text(ch,23,18+14*i,13,ink,18,true));
  rect(16,64,12,8,'#b5321b');text('京',22,68,7,'#fff7d9',11,true);
  for(let i=0;i<70;i++)rect((i*31)%197,5+(i*27)%101,2+i%14,.52,'#fff5d528');
 });
}

/* SPDX-License-Identifier: CPAL-1.0
The contents of this file are subject to the Common Public Attribution License Version 1.0 (the
"License"); you may not use this file except in compliance with the License. You may obtain a copy
of the License at https://github.com/NachoEstevo/fushimi-inari-world/blob/main/LICENSE. The License
is based on the Mozilla Public License Version 1.1 but Sections 14 and 15 have been added to cover
use of software over a computer network and provide for limited attribution for the Original
Developer. In addition, Exhibit A has been modified to be consistent with Exhibit B.
Software distributed under the License is distributed on an "AS IS" basis, WITHOUT WARRANTY OF ANY
KIND, either express or implied. See the License for the specific language governing rights and
limitations under the License.
The Original Code is the Fushimi Inari software. The Initial Developer of the Original Code is
Ignacio Estevo. All portions of the code written by Ignacio Estevo are Copyright (c) 2026 Ignacio
Estevo. All Rights Reserved.
*/
