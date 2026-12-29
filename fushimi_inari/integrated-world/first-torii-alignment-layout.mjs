import {firstToriiSource} from './first-torii-source.mjs';
// The raw way establishes position and heading, not verified pillar spacing.
// R58: reduce the previous over-wide asset by20%; visual correction requested
// by the user, not a surveyed dimension. Keep raw span separately auditable.
// Processed POIs keep the first vertex of this two-node WAY. Its true midpoint
// and transverse heading must come from both raw source nodes, not that POI.
export function mappedFirstToriiPlacement(){
 const [a,b]=firstToriiSource.endpoints,dx=b[0]-a[0],dz=b[1]-a[1],sourceSpan=Math.hypot(dx,dz),span=sourceSpan*.8;
 return {center:[(a[0]+b[0])/2,(a[1]+b[1])/2],yaw:-Math.atan2(dz,dx),span,sourceSpan,widthFactor:.8,scaleX:span/8.8,sourceWay:firstToriiSource.wayId,nodeIds:firstToriiSource.nodeIds};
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
