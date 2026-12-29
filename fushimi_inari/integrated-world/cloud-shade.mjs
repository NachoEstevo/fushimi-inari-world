import {float,materialColor,positionWorld,sin,smoothstep,uniform} from 'three/tsl';

export const CLOUD_SHADE_MAX=.10;

// Approximate projected cloud shade on terrain only. World coordinates keep the
// broad, soft patches fixed to the land as the camera moves; two travelling
// waves break up their edges. This does not change lights or other materials.
export function attachCloudShade(material){
  const elapsed=uniform(0),strength=uniform(CLOUD_SHADE_MAX);
  const x=positionWorld.x.mul(.017).add(elapsed.mul(.010));
  const z=positionWorld.z.mul(.023).add(elapsed.mul(.006));
  const bank=sin(x).mul(sin(z)).mul(.5).add(.5);
  const detail=sin(x.mul(1.9).add(z.mul(.7))).mul(.09);
  const coverage=smoothstep(.57,.88,bank.add(detail));
  material.colorNode=(material.colorNode??materialColor).rgb.mul(float(1).sub(coverage.mul(strength)));
  return {update(seconds,mode){
    elapsed.value=Number.isFinite(seconds)?seconds:0;
    strength.value=mode==='night'?0:CLOUD_SHADE_MAX;
  }};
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
