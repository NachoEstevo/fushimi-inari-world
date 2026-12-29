// On-foot review positions, in world metres. Use the public-side approaches
// rather than the graph node closest to the centre of each building. These
// affect the optional checkpoint selector, never the walking route or spawn.
const views={
  romon:[-24,2.69,2,-.40,46.85],
  gehaiden:[8.50,-10.62,17.62,-.53,47.44],
  reception:[25.82,-11.45,28.57,-20.02,44.25],
  naihaiden:[36.51,-1.88,45.43,-2.43,47.46],
  honden:[61.44,15.08,60.42,2.21,50.03],
  gonden:[63.6,-14.88,72.57,-21.87,46.77],
  tamayama:[95.84,-37.2,102.1,-33.98,52.28],
  byakko:[117.39,-21.71,124.44,-26.93,55.46],
  okumiya:[113.118,-16.7,121.18,-15.98,55.808],
  okusha:[250.32,69.71,259.15,68.033,64.738],
  kumataka:[534.683,-128.129,541.584,-133.906,68.35],
  gozendani:[1005.146,-258.1877,993.9159,-262.1068,145.8911],
  sannomine:[879.24,-74.2,882.88,-85.36,193.78],
  ninomine:[1042.127,-4.141,1039.792,-15.821,221.8],
  mitsurugi:[1202.846,-177.443,1202.345,-169.448,186.15],
  summit:[1171.575,15.89,1170.687,6.978,233.775],
};

export function landmarkView(id,walkHeight){
  const pose=views[id];
  if(!pose)return null;
  const [x,z,tx,tz,y]=pose;
  return {point:[x,walkHeight(x,z),z],target:[tx,y,tz],aimHeight:true};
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
