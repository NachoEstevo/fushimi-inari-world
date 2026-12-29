// Reception spans the lower court and the upper Naihaiden terrace.
// Keep the goshuin wing at the original datum; seat the eastern body at the
// highest final ground sample, with a continuous solid foundation below it.
export function receptionLevels(a,yaw,ground){
 const c=Math.cos(yaw),s=Math.sin(yaw),sample=(x,z)=>ground(a[0]+c*x+s*z,a[2]-s*x+c*z);
 const base=sample(0,0),upper=Math.max(...[12,20,29.32].flatMap(x=>[0,3.9,7.8].map(z=>sample(x,z))));
 const rise=Math.max(0,upper-base);
 if(!Number.isFinite(rise))throw Error('Invalid reception terrace level');
 return {base,rise,split:11.6};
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
