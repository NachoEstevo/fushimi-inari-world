import {MathUtils} from 'three';

// Kyoto PLATEAU 2025, mesh 52353661. The solid bldg_965a53be-c397-44d8-
// ae84-6740dd2de34c joins Mikoshiko and Shinsenjo at 42.175 m, just .033
// above the well (bldg_095bd737). Register that difference to the existing
// court. The DEM retains the hillside, including the upper garden terrace.
// https://plaza.rakuten.co.jp/asobikokoro2/diary/201610080000/
export function makeSouthernCourtGrade(features,romon){
 const foot=features.buildings?.find(b=>b.id==='way/305214596');
 const stage=features.buildings?.find(b=>b.id==='way/952815193');
 const well=features.buildings?.find(b=>b.id==='way/305214828');
 // The upper court stands 1.6 m above the Romon datum in entrance-ground.
 const level=romon?.target?.[1]+1.6;
 if(!Number.isFinite(level)||foot?.points.length!==15||stage?.points.length!==17||well?.points.length!==5)return null;
 const close=(p,x,z)=>Math.hypot(p[0]-x,p[2]-z)<.1;
 if(!close(foot.points[0],82.047,21.674)||!close(stage.points[0],61.5,30)||!close(well.points[0],60.3,19.5))return null;
 if(!close(stage.points[7],38.314,17.499)||!close(stage.points[15],foot.points[11][0],foot.points[11][2]))return null;
 if(!close(stage.points[0],foot.points[10][0],foot.points[10][2]))return null;
 const smooth=MathUtils.smoothstep;
 function height(x,z,y){
  if(x<=42||x>=99||z<=22||z>=60)return y;
  const west=smooth(x,42,47),east=1-smooth(x,92,99);
  const north=smooth(z,22,23.5+6*smooth(x,82,89)),south=1-smooth(z,43,60);
  // The common service yard lies behind the last public point. Allow a
  // modest uphill fall towards the well. Never fill the lower west court.
  const cap=level+.033+.023*(z-22);
  return MathUtils.lerp(y,Math.min(y,cap),west*east*north*south);
 }
 return {height,level,bounds:[42,99,22,60]};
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
