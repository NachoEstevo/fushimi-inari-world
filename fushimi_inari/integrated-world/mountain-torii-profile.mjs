import {toriiInscriptionRecords} from './torii-inscription-records.mjs';

// Reference-informed size cohorts, not a survey or a monotonic altitude rule.
export function mountainToriiProfile(section,index){
  const cohort=(Math.floor(index/7)*5+section*3)%11;
  const large=cohort>=7,medium=cohort>=3;
  return {width:large?1.16:medium?1.07:1,height:large?1.29:medium?1.13:1,
    thickness:large?1.45:medium?1.22:1};
}
// Observed text excerpts are reused; individual gate placement is inferred.
// Keep a complete record together, never combine an unrelated donor and date.
export const toriiInscriptionVariantCount=toriiInscriptionRecords.length;
export function inscriptionVariant(seed,index){
  const count=toriiInscriptionVariantCount;
  return ((seed*11+index*5+Math.floor(index/count)*7)%count+count)%count;
}
export function toriiInscriptionProfile(seed,index){
  return {recordIndex:inscriptionVariant(seed,index),inkStyle:((seed*3+index*7)%8+8)%8};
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
