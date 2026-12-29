// One world-space sun direction keeps the visible disc, lighting and projected
// canopy shade aligned. Gold is 3.49 degrees above the horizontal plane.
export const SUN_DIRECTIONS=Object.freeze({
 day:Object.freeze([-45,65,35]),
 gold:Object.freeze([-65,4.5,35]),
 night:Object.freeze([-72,25,21])
});

export const GOLDEN_ATMOSPHERE=Object.freeze({
 light:0xff9662,sky:0xa4b1cb,ground:0x745747,disc:'#ff623b',horizon:'#ec9a74',
 skyPalette:Object.freeze(['#55629b','#b98795','#ec9a74','#ffe5b9','#937b9b'])
});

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
