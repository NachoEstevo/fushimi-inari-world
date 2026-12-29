import {Vector3,WebGPUCoordinateSystem} from 'three';
// The far plane is axial, not a radial distance. Its four corners bound the
// complete perspective frustum, including wide views and photo-mode zoom.
export function prewarmViewRadius(camera){
 const point=new Vector3();let radiusSq=0;
 const farDepth=camera.reversedDepth?(camera.coordinateSystem===WebGPUCoordinateSystem?0:-1):1;
 for(const x of [-1,1])for(const y of [-1,1])radiusSq=Math.max(radiusSq,point.set(x,y,farDepth).applyMatrix4(camera.projectionMatrixInverse).lengthSq());
 return Math.sqrt(radiusSq);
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
