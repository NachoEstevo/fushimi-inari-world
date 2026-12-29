// Offline, deterministic short-range visibility for timber, plaster and stone.
// Vertex visibility by default, or a paved receiver with two suns. Metres, Y up.
#include <algorithm>
#include <array>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <string>
#include <thread>
#include <vector>

using std::vector;
struct V{
  float x,y,z;
  V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
  V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
  V operator*(float k)const{return {x*k,y*k,z*k};}
  float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
  V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
  float axis(int i)const{return i==0?x:i==1?y:z;}
  V normal()const{return (*this)*(1.f/std::sqrt(std::max(1e-20f,dot(*this))));}
};
struct Triangle{V a,b,c;};
struct Probe{V p,n;};
static_assert(sizeof(Triangle)==36&&sizeof(Probe)==24);
struct Box{
  V lo={1e10f,1e10f,1e10f},hi={-1e10f,-1e10f,-1e10f};
  void grow(V p){
    lo={std::min(lo.x,p.x),std::min(lo.y,p.y),std::min(lo.z,p.z)};
    hi={std::max(hi.x,p.x),std::max(hi.y,p.y),std::max(hi.z,p.z)};
  }
};
struct Node{Box box;int begin,end,axis,child;};
struct Face{V a,u,v,center;Box box;};

struct Tree{
  vector<Node> nodes;
  vector<Face> faces;
  explicit Tree(const vector<Triangle>& triangles){
    faces.reserve(triangles.size());nodes.reserve(triangles.size()/2);
    for(auto t:triangles){
      V u=t.b-t.a,v=t.c-t.a,area=u.cross(v);
      if(area.dot(area)<1e-15f)continue;
      Box box;box.grow(t.a);box.grow(t.b);box.grow(t.c);
      faces.push_back({t.a,u,v,(t.a+t.b+t.c)*(1.f/3.f),box});
    }
    build(0,int(faces.size()));
  }
  int build(int begin,int end){
    int i=int(nodes.size());Box bounds,centers;
    for(int j=begin;j<end;j++){
      bounds.grow(faces[j].box.lo);bounds.grow(faces[j].box.hi);
      centers.grow(faces[j].center);
    }
    nodes.push_back({bounds,begin,end,-1,-1});
    if(end-begin>6){
      V extent=centers.hi-centers.lo;
      int axis=extent.x>extent.y?0:1;if(extent.z>extent.axis(axis))axis=2;
      const int mid=(begin+end)/2;
      std::nth_element(faces.begin()+begin,faces.begin()+mid,faces.begin()+end,
        [axis](const Face&a,const Face&b){return a.center.axis(axis)<b.center.axis(axis);});
      nodes[i].axis=axis;
      build(begin,mid);
      int right=build(mid,end);nodes[i].child=right;
    }
    return i;
  }
  static float inverse(float x){return std::abs(x)<1e-9f?std::copysign(1e9f,x):1.f/x;}
  void trace(int i,V p,V d,V inv,float& t)const{
    auto& n=nodes[i];
    V a=n.box.lo-p,b=n.box.hi-p;
    const float u1=a.x*inv.x,u2=b.x*inv.x,v1=a.y*inv.y,v2=b.y*inv.y,w1=a.z*inv.z,w2=b.z*inv.z;
    const float nearT=std::max({std::min(u1,u2),std::min(v1,v2),std::min(w1,w2),.001f});
    const float farT=std::min({std::max(u1,u2),std::max(v1,v2),std::max(w1,w2),t});
    if(nearT>farT)return;
    if(n.axis>=0){
      bool positive=d.axis(n.axis)>0;
      trace(positive?i+1:n.child,p,d,inv,t);
      trace(positive?n.child:i+1,p,d,inv,t);
      return;
    }
    for(int j=n.begin;j<n.end;j++){
      auto& f=faces[j];V h=d.cross(f.v),s=p-f.a;
      float det=f.u.dot(h);if(std::abs(det)<1e-10f)continue;
      float u=s.dot(h)/det;if(u<0||u>1)continue;
      V q=s.cross(f.u);float v=d.dot(q)/det;if(v<0||u+v>1)continue;
      float hit=f.v.dot(q)/det;if(hit>.002f&&hit<t)t=hit;
    }
  }
  // The walkway sees both sides of the other lane. Integrate a small
  // solar disc through the actual gaps, including the trimmed top beams.
  uint8_t aperture(const Probe& probe,const vector<V>& disc)const{
    const V p=probe.p+probe.n*.005f;
    int count=0;
    for(V d:disc){
      V inv{inverse(d.x),inverse(d.y),inverse(d.z)};
      float t=32.f;
      trace(0,p,d,inv,t);
      if(t==32.f)count++;
    }
    return uint8_t(std::round(count*255.f/disc.size()));
  }
  uint8_t visibility(const Probe& probe,const vector<V>& samples,bool pavement=false)const{
    V n=probe.n.normal();
    if(n.dot(n)<.9f)return 0;
    // Rotate a cosine-distributed spiral into the tangent plane. Keep
    // coincident vertices and duplicated seams in the same sample frame.
    V ref=std::abs(n.y)<.95f?V{0,1,0}:V{0,0,1};
    V tangent=ref.cross(n).normal(),bitangent=n.cross(tangent);
    V p=probe.p+n*.016f;
    float obscured=0,weight=0;
    for(auto s:samples){
      V d=tangent*s.x+bitangent*s.y+n*s.z;
      V inv{inverse(d.x),inverse(d.y),inverse(d.z)};
      float t=pavement?5.f:3.25f;
      trace(0,p,d,inv,t);
      // Open sky is stronger than ground bounce. Light leaks around edges
      // and under eaves are local, never an imprint of a particular sun.
      const float w=1.f+.47f*d.y;
      float distanceWeight=pavement?(1-t/5.f)/(1+.29f*t):(1-t/3.25f)/(1+.93f*t);
      obscured+=distanceWeight*w;weight+=w;
    }
    float value=obscured/weight+.11f*std::max(0.f,-n.y);
    return uint8_t(std::round(std::clamp(value,0.f,1.f)*63));
  }
};

int main(int argc,char **argv){
  if(argc!=4&&argc!=10)return 2;
  const bool pavement=argc==10;
  const int stride=pavement?3:1;
  int rays=std::clamp(std::stoi(argv[3]),pavement?12:8,512);
  std::ifstream in(argv[1],std::ios::binary);
  std::array<uint32_t,2> counts;
  if(!in.read(reinterpret_cast<char*>(&counts),8)||counts[0]>5000000||counts[1]>15000000)return 3;
  vector<Triangle> triangles(counts[0]);vector<Probe> probes(counts[1]);
  if(!in.read(reinterpret_cast<char*>(triangles.data()),triangles.size()*sizeof(Triangle))||
     !in.read(reinterpret_cast<char*>(probes.data()),probes.size()*sizeof(Probe)))return 4;
  const Tree scene(triangles);
  vector<V> samples;
  for(int i=0;i<rays;i++){
    float r2=(i+.5f)/rays,r=std::sqrt(r2);double a=i*2.399963229728653;
    samples.push_back({r*float(std::cos(a)),r*float(std::sin(a)),std::sqrt(1-r2)});
  }
  std::array<vector<V>,2> discs;
  if(pavement)for(int j=0;j<2;j++){
    char** xyz=argv+4+j*3;
    V sun=V{std::stof(xyz[0]),std::stof(xyz[1]),std::stof(xyz[2])}.normal();
    V axis=sun.cross({0,1,0}).normal(),up=axis.cross(sun);
    for(int i=0;i<12;i++){
      V s=samples[i];
      float scale=.005f*std::sqrt(rays/12.f);
      discs[j].push_back((sun+(axis*s.x+up*s.y)*scale).normal());
    }
  }
  vector<uint8_t> bytes(probes.size()*stride);
  std::atomic<size_t> first{0};vector<std::thread> jobs;
  for(unsigned k=0;k<std::clamp(std::thread::hardware_concurrency(),1u,6u);k++)jobs.emplace_back([&](){
    while(true){
      size_t b=first.fetch_add(64);if(b>=probes.size())break;
      for(size_t i=b;i<std::min(b+64,probes.size());i++){
        bytes[i*stride]=scene.visibility(probes[i],samples,pavement);
        if(pavement)for(int j=0;j<2;j++)bytes[i*stride+1+j]=scene.aperture(probes[i],discs[j]);
      }
    }
  });
  for(auto& job:jobs)job.join();
  std::ofstream out(argv[2],std::ios::binary);
  return out.write(reinterpret_cast<char*>(bytes.data()),bytes.size())?0:5;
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
