// OSM 66703315 across the six blocks of Nishikikōji. Keep the two
// changes of direction near the outer gates, and 66703316 east of them.
const bends=[
 [-920.37,-4214.378],[-918.728,-4214.389],[-856.978,-4214.923],[-793.532,-4215.068],
 [-707.772,-4216.693],[-642.282,-4217.884],[-576.236,-4218.886],[-533.662,-4217.896],
 [-529.894,-4217.806],[-519.823,-4217.328],[-500.41,-4216.671]
];

export function marketZ(x){
 let i=1;
 while(i<bends.length-1&&x>bends[i][0])i++;
 const [a,z]=bends[i-1],[b,v]=bends[i];
 return z+(v-z)*(x-a)/(b-a);
}

// PLATEAU's original footprints are retained. A few walls reach into
// the arcade. Compress only the first 5 m of those lots in plan, matching
// the eave vertices to the wall. Never alter source records used elsewhere.
export function fitNishiki(row){
 const {x,z,p,r}=row;
 if(x< -918||x> -503||z< -4256||z> -4178)return row;
 const side=z<marketZ(x)?-1:1;
 let distance=Infinity;
 for(const [u,v]of p)distance=Math.min(distance,side*(v-marketZ(u)));
 if(distance>2.223||distance<.74)return row;
 const amount=2.232-distance;
 const fit=(u,v)=>v+side*amount*Math.max(0,1-(side*(v-marketZ(u))-distance)/5);
 const plot={...row,p:p.map(([u,v])=>[u,fit(u,v)])};
 if(r)plot.r=r.map((n,i)=>i%3===2?fit(r[i-2],n):n);
 return plot;
}

// The existing shrine gate is a through passage. Rebuild the ridge
// behind it as a small worship hall rather than a closed shop building.
export function replacesNishiki(x,z){
 return x===-482.55&&z===-4216.99||x===-493.8&&z===-4216.82;
}

export const streets=[
 [-920.37,3.91,'高倉通'],[-856.978,3.45,'堺町通'],[-793.532,3.299,'柳馬場通'],
 [-707.772,3.322,'富小路通'],[-642.282,3.284,'麩屋町通'],[-576.236,3.384,'御幸町通'],
 [-529.894,4.218,'寺町通'],[-500.41,3.188,'新京極通']
];

// Sources for the street sides, goods and representative merchant names.
// https://www.kyoto-nishiki.or.jp/map/  Displays and dimensions are
// interpretations. Each list runs west to east, north bank first.
export const offerings={
 fish:['鮮 魚','fish'],veg:['京野菜','veg'],tea:['宇治茶','tea'],pickles:['京漬物','pickle'],
 sweet:['京菓子','mochi'],sake:['地 酒','sake'],grill:['炭火焼','grill'],sushi:['鮨','fish'],
 tofu:['湯 葉','tofu'],fan:['京 扇 子','fans'],pottery:['京 焼','ceramic'],dashi:['京のだし','dry'],
 mochi:['いちご大福','mochi'],red:['牛 串','grill'],cake:['煎 餅','dry'],chop:['京の箸','fans'],
 hanko:['はんこ','fans'],kimono:['和雑貨','fans'],udon:['うどん','tofu'],matcha:['抹茶甘味','tea'],
 terakoya:['寺子屋本舗','dry'],tanabeya:['田邊屋','dry'],toritoyo:['鳥豊','grill'],itokyu:['伊藤久右衛門','tea'],
 kohikan:['珈琲館','sake'],daimaru:['錦大丸','fish'],sasaya:['笹屋昌園','mochi'],yamasho:['山庄','fish'],
 chinami:['千 波','dry'],kimura:['木 村','fish'],sawa:['茶和々','tea'],hatanaka:['畠中商店','fish'],
 hirano:['錦平野','tofu'],uchida:['打田漬物','pickle'],tsunori:['津乃利','fish'],miki:['三木鶏卵','egg'],
 dashimaki:['だし巻','egg'],kawaichi:['河 一','veg'],masugo:['桝 俉','pickle'],kawamasa:['川政','veg'],
 yamamoto:['山元馬場','fish'],kofukudo:['錦・幸福堂','mochi'],tsunoki:['津之喜','sake'],kyotanba:['京丹波','dry'],
 notoyo:['のとよ','fish'],aritsugu:['有 次','knife'],yotora:['四 寅','veg'],takakuraya:['錦・高倉屋','pickle']
};
const blocks=[
 [
  'terakoya tea tanabeya grill fan sweet udon toritoyo tofu',
  'itokyu kohikan daimaru mochi grill sasaya sake fish sweet'
 ],[
  'yamasho sake dashi pottery fish grill chinami tofu kimura sawa',
  'udon hatanaka veg hirano grill sweet uchida sake sushi kimono'
 ],[
  'sushi fish grill sake tsunori veg tea pickles sweet dashi miki fish dashimaki',
  'grill notoyo fish pottery udon kawaichi mochi masugo cake grill chop matcha red'
 ],[
  'dashi tofu veg tsunoki yamamoto sake grill sweet fish kofukudo',
  'kawamasa fish dashi sushi cake pottery tofu grill mochi tea'
 ],[
  'sushi fish sake grill tofu veg red aritsugu yotora',
  'fish kyotanba pottery udon sweet notoyo masugo fan mochi'
 ],[
  'sake kimono grill sweet sushi fan',
  'takakuraya udon cake veg sweet pottery'
 ],[
  'kimono pottery fan',
  'cake hanko grill'
 ]
];

export function marketLots(ground){
 return blocks.map((pair,k)=>{
  const [l,b]=streets[k],[r,e]=streets[k+1];
  const start=l+b,end=r-e;
  const lots=[];
  for(const [side,list] of [[-1,pair[0]],[1,pair[1]]]){
   const shops=list.split(' ');
   const widths=shops.map((_,i)=>1+.15*Math.sin(13*k+1.4*side+i*2.53));
   const egg=shops.at(-1)==='dashimaki';
   if(egg)widths.pop();
   const length=(end-start-(egg?7.712:0))/widths.reduce((a,w)=>a+w,0);
   let a=start;
   for(const [i,key] of shops.entries()){
    const d=i===shops.length-1?end:a+widths[i]*length;
    const x=(a+d)*.5,z=marketZ(x),w=Math.hypot(d-a,marketZ(d)-marketZ(a));
    const yaw=Math.atan2(marketZ(a)-marketZ(d),d-a)+(side>0?Math.PI:0);
    const seed=k*39+side*7+i+13;
    lots.push({x,z,w,y:ground(x,z)+.098,a:yaw,side,key,seed,edge:i===0?-1:i===shops.length-1?1:0,goods:offerings[key][1]});
    a=d;
   }
  }
  return {k,start,end,lots};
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
