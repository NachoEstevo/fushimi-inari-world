// Bake transmittance and in-scattering for a hemisphere of cumulus. This is
// source data, not a skybox: the viewer supplies the time-dependent palette.
// c++ -O3 -std=c++17 cloud-volume.cpp -o clouds && ./clouds > clouds.ppm
// cwebp -q 91 -m 6 clouds.ppm -o sky-scatter-v1.webp
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdint>
#include <thread>
#include <vector>
using std::min;
using std::max;
constexpr int W=2048,H=512;
constexpr float pi=3.14159265359f;
struct V {
  float x,y,z;
  V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
  V operator*(float t)const{return {x*t,y*t,z*t};}
  float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
  V unit()const{return *this*(1.f/std::sqrt(dot(*this)));}
};
static float sat(float x){return max(0.f,min(x,1.f));}
static float ease(float x){x=sat(x);return x*x*(3-2*x);}
static float mix(float a,float b,float t){return a+(b-a)*t;}
static float hash(int x,int y,int z){
  uint32_t n=uint32_t(x)*0x9e3779b1u+uint32_t(y)*0x85ebca6bu+uint32_t(z)*0xc2b2ae35u+37u;
  n^=n>>16;n*=0x7feb352du;n^=n>>15;n*=0x846ca68bu;n^=n>>16;
  return n*2.3283064e-10f;
}
static float noise(V p){
  const int x=int(std::floor(p.x)),y=int(std::floor(p.y)),z=int(std::floor(p.z));
  const float u=ease(p.x-x),v=ease(p.y-y),w=ease(p.z-z);
  auto layer=[&](int k){
    return mix(mix(hash(x,y,k),hash(x+1,y,k),u),mix(hash(x,y+1,k),hash(x+1,y+1,k),u),v);
  };
  return mix(layer(z),layer(z+1),w);
}
static float shape(V p,int octaves){
  float a=.5f,f=0;
  for(int k=0;k<octaves;k++){
    f+=(noise(p)-.5f)*a;
    p={1.72f*p.x+1.11f*p.z,p.y*2.07f+5.11f,-1.11f*p.x+1.72f*p.z};a*=.53f;
  }
  return f;
}
static float density(V p,int depth){
  float h=(p.y-1.f)/.82f;
  if(h<=0||h>=1)return 0;
  float front=shape({p.x*.45f+12.75f,11.25f,p.z*.45f},3);
  float growth=.8f*front+.13f-h*.34f;
  if(growth<-.25f)return 0;
  float base=shape({p.x*1.8f+5.17f,p.y*2.45f,p.z*1.83f+1.26f},depth);
  float body=growth+base*.86f-.117f;
  float skirt=ease(h*14.f)*ease((1-h)*3.f);
  return skirt*ease(body*5.3f);
}
// Sunlight through the density field at two times. A long final step samples
// the surrounding bank at low sun, keeping the amber rim directional.
static float through(V point,V sun){
  float optical=0;
  for(float t:{.023f,.06f,.13f,.26f,.48f,.9f}){
    point=point+sun*t;
    optical+=density(point,4)*t;
    if(optical>.35f||point.y>1.82f)break;
  }
  return std::exp(-optical*12.f);
}
const V noon=V{-45,65,35}.unit(),west=V{-65,4.5f,35}.unit();
static unsigned char pixels[H][W][3];
static void render(int row){
  float elev=pi*.5f*(1-(row+.5f)/H),h=std::sin(elev),r=std::cos(elev);
  if(h<.016f)return;
  for(int i=0;i<W;i++){
    float angle=2*pi*(i+.5f)/W;
    V d={-std::cos(angle)*r,h,std::sin(angle)*r};
    float step=.013f+max(0.f,.32f-h)*.061f;
    float start=1/h,finish=min(18.5f,1.82f/h);
    float trans=1,ambient=0,day=0,gold=0;
    for(float run=start+step*hash(i,row,7);run<finish&&trans>.009f;run+=step){
      V point=d*run;
      float body=density(point,7);
      if(body<=0)continue;
      float alpha=1-std::exp(-body*step*15.f),contribution=alpha*trans;
      float sky=.12f+.83f*ease((point.y-.975f)*1.75f);
      ambient+=contribution*sky;
      day+=contribution*through(point,noon);
      gold+=contribution*through(point,west);
      trans*=1-alpha;
    }
    // Thin, high streaks extend across the openings in the low cloud layer.
    V q=d*(1.f/max(.05f,h));
    float wisp=sat((shape({q.x*.94f+2.f,q.z*.22f+7.f,.23f},6)-.015f)*1.84f);
    wisp*=trans*.62f*ease((h-.05f)*5.f);
    ambient+=wisp*.71f;day+=wisp*.86f;gold+=wisp*.79f;
    float coverage=1-trans+wisp;
    if(coverage<.004f)continue;
    float haze=ease((h-.035f)*12.f);
    float duskRim=ease((d.dot(west)-.24f)*1.35f);
    auto encode=[&](float v){
      v=sat(v/coverage);
      return int(255.f*(v<.0031308f?12.92f*v:1.055f*std::pow(v,1/2.4f)-.055f)+.5f);
    };
    auto px=pixels[row][i];
    // Keep coverage in the green channel. Precompute the two light
    // responses so we need neither a separate alpha plane nor colour LUT.
    px[0]=encode(ambient*.43f+day*.73f);
    px[1]=encode(coverage*coverage*haze);
    px[2]=encode(ambient*.27f+gold*.84f*(.67f+.33f*duskRim));
  }
}
int main(){
  const int workers=6;std::vector<std::thread> tasks;
  for(int i=0;i<workers;i++)tasks.emplace_back([i](){for(int y=i;y<H;y+=workers)render(y);});
  for(auto& thread:tasks)thread.join();
  std::printf("P6\n%d %d\n255\n",W,H);
  std::fwrite(pixels,1,sizeof(pixels),stdout);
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
