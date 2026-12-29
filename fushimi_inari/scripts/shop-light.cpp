// Offline path tracer for the light inside one typical open shop front.
// Metres; X from the left wall, Y up, Z toward the street with 0 at its edge.
// Two separate results per probe: daylight (sky and sunlit street) and lamps.
// Each keeps RGB mean radiance and a luminance gradient (linear irradiance).
// clang++ -std=c++17 -O3 -pthread shop-light.cpp -o shop-light && ./shop-light out.bin 4096
#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <fstream>
#include <thread>
#include <vector>

struct V{double x,y,z;
 V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}
 V operator*(double k)const{return{x*k,y*k,z*k};}
 V operator*(V b)const{return{x*b.x,y*b.y,z*b.z};}
 double dot(V b)const{return x*b.x+y*b.y+z*b.z;}
};
static double lum(V c){return .2126*c.x+.7152*c.y+.0722*c.z;}
struct Box{V lo,hi,albedo;};
struct Lamp{double x0,x1,y,z0,z1;V light;}; // Faces down.

constexpr double WIDTH=4.6,DEPTH=.95,SOFFIT=2.40,PI=3.14159265358979323846;
constexpr int NX=7,NY=37,NZ=9;
const V WOOD{.50,.34,.20},BACK{.62,.47,.31},DARK{.16,.10,.065},TOP{.66,.55,.41},ROAD{.30,.29,.28},FACADE{.42,.38,.33};

static std::vector<Box> boxes;static std::vector<Lamp> lamps;
static void add(double a,double b,double c,double d,double e,double f,V m){boxes.push_back({{a,c,e},{b,d,f},m});}
static void scene(){
 add(-30,30,-.2,0,-2,12,ROAD);                         // Street and shop floor
 add(-30,30,0,6.2,7.2,8,FACADE);                       // Opposite fronts
 add(-30,30,SOFFIT,6,-2,.18,DARK);                     // Soffit, eave and upper floor
 add(-30,30,0,SOFFIT,-1.2,-DEPTH,BACK);                // Back wall
 add(-30,0,0,SOFFIT,-DEPTH,.02,WOOD);add(WIDTH,30,0,SOFFIT,-DEPTH,.02,WOOD);
 add(.25,WIDTH-.25,0,.88,-.62,-.09,TOP);               // Counter
 add(.25,WIDTH-.25,2.05,2.42,-.14,-.12,{.6,.55,.45});  // Short curtain
 for(int r=0;r<4;r++)add(.1,WIDTH-.1,.598+r*.4-.011,.598+r*.4+.011,-DEPTH,-.74,WOOD);
 lamps.push_back({.4,WIDTH-.4,SOFFIT-.03,-.36,-.30,{9.5,7.4,5.0}});
 for(int r=1;r<=4;r++){double y=r==4?2.196:.598+r*.4-.012;lamps.push_back({.15,WIDTH-.15,y,-.752,-.742,{7.6,5.9,4.0}});}
 add(.1,WIDTH-.1,2.198,2.21,-DEPTH,-.74,WOOD);
}
struct Hit{double t=1e9;V n{0,0,0},albedo{0,0,0};bool ok=false;};
static Hit cast(V o,V d,double limit=1e9){
 Hit h;h.t=limit;
 for(const Box&b:boxes){
  double t0=1e-6,t1=h.t;int axis=-1;double sign=0;bool miss=false;
  const double O[3]={o.x,o.y,o.z},D[3]={d.x,d.y,d.z},L[3]={b.lo.x,b.lo.y,b.lo.z},H[3]={b.hi.x,b.hi.y,b.hi.z};
  for(int i=0;i<3&&!miss;i++){
   if(std::abs(D[i])<1e-12){if(O[i]<L[i]||O[i]>H[i])miss=true;continue;}
   double a=(L[i]-O[i])/D[i],c=(H[i]-O[i])/D[i],s=-1;if(a>c){std::swap(a,c);s=1;}
   if(a>t0){t0=a;axis=i;sign=s;}t1=std::min(t1,c);if(t0>t1)miss=true;
  }
  if(miss||axis<0||t0>=h.t)continue;
  h.t=t0;h.ok=true;h.albedo=b.albedo;h.n={axis==0?sign:0,axis==1?sign:0,axis==2?sign:0};
 }
 return h;
}
struct Rng{uint64_t s;double next(){s^=s<<13;s^=s>>7;s^=s<<17;return (s>>11)*0x1.0p-53;}};
static bool solid(V p){for(const Box&b:boxes)if(p.x>b.lo.x&&p.x<b.hi.x&&p.y>b.lo.y&&p.y<b.hi.y&&p.z>b.lo.z&&p.z<b.hi.z)return true;return false;}
// Direct light from one random point of each strip. Returns radiance * solid angle.
template<class F>static void strips(V p,Rng&r,F use){
 for(const Lamp&l:lamps){
  V q{l.x0+(l.x1-l.x0)*r.next(),l.y,l.z0+(l.z1-l.z0)*r.next()},d=q+p*-1;double s=std::sqrt(d.dot(d));
  if(s<1e-4)continue;d=d*(1/s);if(d.y<=0)continue;
  if(cast(p,d,s-1e-4).ok)continue;
  use(d,l.light*(d.y*(l.x1-l.x0)*(l.z1-l.z0)/std::max(s*s,.0004)));
 }
}
static V cosine(V n,Rng&r){
 double a=2*PI*r.next(),u=r.next(),s=std::sqrt(u),x=s*std::cos(a),y=s*std::sin(a),z=std::sqrt(1-u);
 V t=std::abs(n.y)>.5?V{1,0,0}:V{0,1,0},b{n.y*t.z-n.z*t.y,n.z*t.x-n.x*t.z,n.x*t.y-n.y*t.x};
 return t*x+b*y+n*z;
}
static void path(V o,V d,Rng&r,V&day,V&lamp){
 V through{1,1,1};day=lamp={0,0,0};
 for(int bounce=0;bounce<7;bounce++){
  Hit h=cast(o,d);
  if(!h.ok){double k=std::clamp(d.y,0.,1.);if(d.y>0)day=day+through*V{.86+.02*k,.95,1.08};return;}
  V p=o+d*h.t+h.n*1e-5;through=through*h.albedo;
  // Half of the open street is in the sun; its bounce is the main daylight.
  if(h.n.y>.5&&p.y<.01&&p.z>.9)day=day+through*V{2.1,1.95,1.7};
  if(h.n.z<-.5&&p.z>7)day=day+through*V{.75,.7,.6};
  strips(p,r,[&](V w,V e){double c=w.dot(h.n);if(c>0)lamp=lamp+through*e*(c/PI);});
  o=p;d=cosine(h.n,r);
 }
}
int main(int argc,char**argv){
 if(argc<2)return 2;const int samples=argc>2?std::atoi(argv[2]):4096;scene();
 std::vector<float> out(size_t(NX*NY*NZ)*12);std::vector<char> inside(NX*NY*NZ);
 std::atomic<int> job{0};auto work=[&]{
  for(int i;(i=job++)<NX*NY*NZ;){
   int ix=i%NX,iy=i/NX%NY,iz=i/(NX*NY);
   V p{.06+ix*.36,.02+iy*(2.34/(NY-1)),-.93+iz*.135};Rng r{0x9E3779B97F4A7C15ull*(i+1)};
   for(int k=0;k<8;k++)r.next();
   if(solid(p)){inside[i]=1;continue;}
   V c[2]={{0,0,0},{0,0,0}},g[2]={{0,0,0},{0,0,0}};
   for(int s=0;s<samples;s++){
    double z=1-2*(s+r.next())/samples,a=2*PI*r.next(),q=std::sqrt(std::max(0.,1-z*z));V d{q*std::cos(a),z,q*std::sin(a)},L[2];
    path(p,d,r,L[0],L[1]);
    strips(p,r,[&](V w,V e){V m=e*(1/(4*PI));c[1]=c[1]+m;g[1]=g[1]+w*lum(m);});
    for(int j=0;j<2;j++){c[j]=c[j]+L[j];g[j]=g[j]+d*lum(L[j]);}
   }
   for(int j=0;j<2;j++){V m=c[j]*(1./samples),n=g[j]*(2./samples);double l=std::max(1e-6,lum(m));float*o=&out[size_t(i)*12+j*6];
    o[0]=m.x;o[1]=m.y;o[2]=m.z;o[3]=n.x/l;o[4]=n.y/l;o[5]=n.z/l;}
  }};
 std::vector<std::thread> pool;int n=std::max(1u,std::thread::hardware_concurrency()-2);
 for(int i=0;i<n;i++)pool.emplace_back(work);for(auto&t:pool)t.join();
 // Probes buried in the counter or a board borrow their open neighbours.
 for(int pass=0;pass<8;pass++){auto before=inside;auto old=out;
  for(int i=0;i<NX*NY*NZ;i++)if(before[i]){int x=i%NX,y=i/NX%NY,z=i/(NX*NY),count=0;double sum[12]={0};
   const int near[6][3]={{-1,0,0},{1,0,0},{0,-1,0},{0,1,0},{0,0,-1},{0,0,1}};
   for(auto&k:near){int a=x+k[0],b=y+k[1],c=z+k[2];if(a<0||b<0||c<0||a>=NX||b>=NY||c>=NZ)continue;int j=a+NX*(b+NY*c);if(before[j])continue;count++;for(int q=0;q<12;q++)sum[q]+=old[size_t(j)*12+q];}
   if(count){inside[i]=0;for(int q=0;q<12;q++)out[size_t(i)*12+q]=sum[q]/count;}}}
 std::ofstream(argv[1],std::ios::binary).write((char*)out.data(),out.size()*4);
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
