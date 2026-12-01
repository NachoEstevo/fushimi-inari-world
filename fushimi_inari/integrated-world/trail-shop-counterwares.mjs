import {shopPrintUv} from './trail-shop-signs.mjs';

// The Suginoya supplier's own photo shows six sleeve pockets, cedar postcards
// and a handwritten tea/coffee list: https://www.kihara-wood.jp/blog/post-2235.php
// The tableware is a small interpretation of the service, measured in metres.
export function appendSuginoyaCounter({P,quad,append,x}){
 const tri=(kind,p,q,r)=>{for(const [point,uv] of [[p,[0,0]],[q,[1,0]],[r,[.5,1]]])append(kind,point,uv);};
 function vessel(cx,cz,profile,segments=12){
  for(let i=0;i<segments;i++){
   const a=2*Math.PI*i/segments,b=2*Math.PI*(i+1)/segments;
   const at=(radius,h,theta)=>P(cx+Math.cos(theta)*radius,.78+h,cz+Math.sin(theta)*radius);
   for(let j=1;j<profile.length;j++){
    const [r0,h0]=profile[j-1],[r1,h1,kind]=profile[j];
    if(r1===0)tri(kind,at(r0,h0,a),at(r0,h0,b),at(0,h1,0));
    else quad(kind,at(r0,h0,a),at(r0,h0,b),at(r1,h1,b),at(r1,h1,a));
   }
  }
 }
 for(const [cx,cz,kind] of [[x,.48,'glazing'],[x+.28,.58,'plaster']]){
  vessel(cx,cz,[[.039,.002],[.08,.012,'timber'],[.083,.018,kind],[.077,.023,kind],[.045,.011,kind]]);
  vessel(cx,cz,[[.026,.012],[.027,.024,'timber'],[.037,.033,kind],[.044,.084,kind],[.044,.093,kind],[.0395,.093,kind],[.031,.042,kind],[0,.038,kind]]);
 }
 // One cup is filled, the adjacent one shows its glazed interior and foot.
 const cx=x,cz=.48,r=.0388;
 for(let i=0;i<12;i++){
  const a=2*Math.PI*i/12,b=2*Math.PI*(i+1)/12;
  const uv=shopPrintUv('tea',.5,.5);
  for(const p of [P(cx,.862,cz),P(cx+r*Math.cos(a),.862,cz+r*Math.sin(a)),P(cx+r*Math.cos(b),.862,cz+r*Math.sin(b))])append('shop-print',p,uv);
 }
}

// The shop's own kindawara reference shows three tied golden rice bales on a
// red cushion: https://ganrikisya.com/kindawara.html . The rear is inferred.
export function appendGanrikiBales({P,quad,append,x}){
 const center=.48;
 const oval=[[0,-1],[.78,-1],[1,-.64],[1,.64],[.78,1],[-.78,1],[-1,.64],[-1,-.64],[-.78,-1]];
 const pad=(i,y,scale)=>P(x+oval[i][0]*.24*scale,y,center+oval[i][1]*.17*scale);
 for(let i=0;i<oval.length;i++){
  const j=(i+1)%oval.length;
  quad('shop-print',pad(i,.724,.92),pad(j,.724,.92),pad(j,.749,1),pad(i,.749,1),'cushion');
  quad('shop-print',pad(i,.749,1),pad(j,.749,1),pad(j,.760,.89),pad(i,.760,.89),'cushion');
  const uv=shopPrintUv('cushion',.5,.5);
  for(const p of [P(x,.760,center),pad(i,.760,.89),pad(j,.760,.89)])append('shop-print',p,uv);
 }
 const r=.075;
 for(const [cx,cy] of [[x-r,.760+r],[x+r,.760+r],[x,.760+r*2.72]]){
  const ring=(i,v,radius)=>P(cx+radius*Math.cos(i*Math.PI/5),cy+radius*Math.sin(i*Math.PI/5),center+v);
  const profile=[[-.11,.8],[-.089,1],[-.063,1],[-.057,1.044],[-.05,1],[.05,1],[.057,1.044],[.063,1],[.089,1],[.11,.8]];
  for(let i=0;i<10;i++){
   for(let j=1;j<profile.length;j++){
    const [v0,s0]=profile[j-1],[v1,s1]=profile[j],kind=(s0>1||s1>1)?'cord':'straw';
    quad('shop-print',ring(i,v0,r*s0),ring(i+1,v0,r*s0),ring(i+1,v1,r*s1),ring(i,v1,r*s1),kind);
   }
   for(const v of [-.11,.11]){
    const points=[P(cx,cy,center+v),ring(i,v,r*.8),ring(i+1,v,r*.8)];
    for(const [j,p] of points.entries()){
     const index=i+j-1,uv=shopPrintUv('straw',j?.5+.45*Math.cos(index*Math.PI/5):.5,j?.5+.45*Math.sin(index*Math.PI/5):.5);
     append('shop-print',p,uv);
    }
   }
  }
 }
}
