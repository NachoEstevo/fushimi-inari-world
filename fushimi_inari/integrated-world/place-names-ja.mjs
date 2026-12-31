// Japanese names for the place label, written as they are mapped or signed.
// Every entry is the `name` of the OpenStreetMap element beside it, or a
// spelling the project already documents. A stop without a sourced name keeps
// the name of the shrine; never add a transliteration made up for the label.
const NAMES={
  // Stations and streets
  kiyomizu:'清水寺',okunoin:'奥の院',otowa:'音羽の瀧',sannenzaka:'産寧坂',ninenzaka:'二寧坂',hokanji:'八坂の塔',seiryuen:'青龍苑',
  pontocho:'先斗町',kiyamachi:'木屋町通',
  gion:'祇園花見小路',kenninji:'建仁寺',
  maruyama:'円山公園',maruyama_pond:'円山公園ひょうたん池',
  shirakawa:'祇園白川',
  ipponbashi:'一本橋',
  minamiza:'南座',
  kodaiji:'高台寺',chionin:'知恩院',mieido:'御影堂',seishido:'勢至堂',
  kyoto_museum:'京都文化博物館',meitengai:'三条名店街',sanjo:'三条大橋',
  chidori:'二条飛び石',kojin:'荒神飛び石',demachi:'出町柳',delta:'鴨川デルタ',
  castle:'二条城',keep:'天守閣跡',castle_garden:'清流園',nijo_station:'二条駅',omiya:'四条大宮',
  heian_torii:'平安神宮大鳥居',heian:'平安神宮',heian_court:'大極殿',keage:'蹴上インクライン',nanzenji:'南禅寺',suirokaku:'水路閣',
  manga_museum:'京都国際マンガミュージアム',seiganji:'誓願寺',funairi:'高瀬川一之船入',
  fan:'京扇子',yasaka:'八坂神社',nishiki:'錦市場',dashimaki:'だし巻',tenmangu:'錦天満宮',
  shijo:'四条大橋',kamo_north:'鴨川',gojo:'五条大橋',
  ekiben:'京のお弁当',kyoto_passage:'南北自由通路',hachijo:'京都駅八条口',kamo_walk:'鴨川',
  umekoji_station:'梅小路京都西駅',toji:'東寺',nishi:'西本願寺',umekoji:'梅小路公園',railway_museum:'京都鉄道博物館',
  toji_station:'東寺駅',imakumano:'新熊野神社',underground:'烏丸地下通路',museum:'京都国立博物館',shosei:'渉成園',honganji:'東本願寺',sanjusangendo:'三十三間堂',uji_tea:'宇治茶',ramen:'らーめん',
  kyoto_station:'京都駅',kyoto_steps:'大階段',kyoto_tower:'京都タワー',shichijo:'七条駅',kamo:'七条大橋',sujin:'崇仁船鉾',
  tofukuji:'東福寺駅',hommachi_north:'本町通',
  keihan_platform:'伏見稲荷駅',  // way/952687116
  keihan_drinks:'伏見稲荷駅',keihan_gate:'伏見稲荷駅',
  inari_platform:'稲荷駅',       // way/952687107
  inari_bridge:'稲荷新道',       // way/57832389
  keihan_food:'稲荷新道',
  jr_crossing:'稲荷新道',        // way/105449702, 2 m from the checkpoint
  hommachi_turn:'本町通',        // way/57832384
  futaba:'本町通',otani:'本町通',haneikai:'本町通',tanka:'本町通',
  omotesando_entry:'表参道',     // way/105449722
  entrance:'表参道',
  // Shrine
  romon:'楼門',                  // way/105449733
  temizuya:'手水舎',             // node/10564318622
  gehaiden:'外拝殿',             // way/105449674
  naihaiden:'内拝殿',            // way/105449716
  honden:'本殿',                 // way/899425893
  gonden:'権殿',                 // way/305214371
  tamayama:'玉山稲荷社',         // way/305214602
  byakko:'白狐社',               // way/301527731
  okumiya:'奥宮',                // node/11017955705
  senbon:'千本鳥居',             // trail signs in legacy-builders.mjs
  okusha:'奥社奉拝所',           // way/301527734
  // Mountain
  kumataka:'熊鷹社',             // way/301527741
  mitsu:'三ツ辻',                // node/9667109064
  yotsu:'四ツ辻',                // node/749327219
  kojingamine:'荒神峰',          // lateral-waymarkers.mjs
  sannomine:'三ノ峰',            // way/626313751
  ninomine:'二ノ峰',             // way/626313736
  mitsurugi:'御劔社',            // way/626313725
  gozendani:'御膳谷奉拝所',      // way/301554315
  summit:'一ノ峰'                // way/626313728
};
export const SHRINE_JA='伏見稲荷大社',MOUNTAIN_JA='稲荷山'; // node/2503700051
export const placeNameJa=id=>NAMES[id]??SHRINE_JA;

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
