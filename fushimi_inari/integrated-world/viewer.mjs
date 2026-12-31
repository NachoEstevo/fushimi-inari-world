import {addCityWalks,cityDeparture,walkSummary} from './kyoto-walk-menu.mjs';
import {itineraries} from './kyoto-central.mjs';
import {isTravelStop,showRouteDestination,showTravelStage} from './fast-travel.mjs';
import {installKyotoExpansion,loadKyotoProfiles,northPlaces,kyotoHeight,bridgeWater} from './kyoto-expansion.mjs';
import {installShinikeEcho} from './shinike-echo.mjs';
import {createPondGlazingReflections} from './pond-glazing-reflections.mjs';
import {createTrailGuide} from './trail-guide.mjs';
import {telemetry} from './telemetry.mjs';
import {createStartupCheckpoint,yieldStartupTask,startStartupYieldAudit} from './startup-work.mjs';
import {settleRenderer} from './renderer-settle.mjs';
import {installShadowMaterialSource} from './shadow-material-source.mjs';
import {installPrecompileStateRestoration} from './renderer-precompile-state.mjs';
import {installStaticInstanceBufferNames} from './static-instance-buffer-names.mjs';
import {padStaticInstanceMatrices} from './static-instance-capacity.mjs';
import {createWalkingPreparationYield} from './walking-preparation-yield.mjs';
import {createSuehiroyaSummit} from './suehiroya-summit.mjs';
import {createMappedBuildingFinishes} from './mapped-building-finishes.mjs';
import {installRendererHealth} from './renderer-health.mjs';
import {chooseShaftSites,createLocalSunShafts} from './local-sun-shafts.mjs';
import {createWalkingPrewarm} from './walking-prewarm.mjs';
import {prepareWalkingNeighborhood} from './walking-neighborhood-preparation.mjs';
import {prepareShinikeForWalking} from './shinike-probe-preparation.mjs';
import {installPrecinctLeafLight,collectPrecinctLeafBounds,collectPrecinctRoofBounds} from './precinct-leaf-light.mjs';
import {loadKyotoAprons} from './kyoto-aprons.mjs';
import {kyotoWalls} from './kyoto-wall-layout.mjs';
import {loadKyotoWalls,kyotoWallMaterial} from './kyoto-wall-nodes.mjs';
import {loadSenbonLight,illuminateSenbon} from './senbon-light-nodes.mjs';
import {prepareTrainArrival} from './arrival-render-preparation.mjs';
import {omitUnverifiedPrecinctProxy,omitUnmodeledShrineProxy} from './precinct-proxy-policy.mjs';
import {attachCloudShade} from './cloud-shade.mjs';
import {createSkyCover} from './sky-cover.mjs';
import {SkyFillLight} from './sky-fill-light.mjs';
import {compileAddedGroup,compileSelectedVisuals,createCompilationLightIndex} from './scoped-compilation.mjs';
import {createSectorPreparation,createRenderPreparationQueue} from './sector-preparation.mjs';
import {collectCheckpointVisuals} from './checkpoint-visuals.mjs';
import {panoramaVisible} from './panorama-policy.mjs';
import {createViewingDistance} from './viewing-distance.mjs';
import {installRendererTextureBindings} from './renderer-texture-bindings.mjs';
import {createForestWildlife} from './forest-wildlife.mjs';
import {createSceneDissolve} from './scene-dissolve.mjs';
import {installWorldAppearance} from './world-appearance.mjs?v=usability-9';
import {buildKeihanStationDetailPolish} from './keihan-station-detail-polish.mjs';
import {createPublicWalkDomain} from './public-walk-domain.mjs?v=repair-20261025b';
import {textureStreaming} from './texture-streaming.mjs?v=usability-9';
import {createRenderQuality} from './render-quality.mjs?v=ultra-2';
import {cutJizoShoulder} from './nara-south-alignment.mjs';
import {installEveningStreet} from './evening-street.mjs';
import {LIGHT_PRESETS,installRouteLighting} from './route-lighting.mjs';
import {installNaraGates} from './nara-fare-gates.mjs';
import {installKeihanFareGates} from './keihan-fare-gates.mjs?v=suica-2';
import {buildKeihanVideoMerchandise} from './keihan-video-merchandise.mjs?v=repair-20261025b';
import {buildKeihanStreetObservedDetails} from './keihan-street-observed-details.mjs?v=repair-20261025b';
import {createWaterAppearance} from './water-appearance.mjs?v=immersion-20261025c';
import {installShinikeReflections} from './shinike-reflections.mjs?v=repair-20261025b';
import {installCityPanorama} from './city-panorama.mjs';
import {installExplorationMenu} from './exploration-menu.mjs?v=usability-9';
import {installJourneyJournal} from './journey-journal-ui.mjs';
import {installZenExperience} from './zen-experience.mjs';
import {observePrewarmRenders} from './prewarm-render-observer.mjs';
import {createPrewarmFrameBudget} from './prewarm-frame-budget.mjs';
import {prewarmViewRadius} from './prewarm-view-radius.mjs';
import {installStaticColorCull} from './static-color-cull.mjs';
import {collectInstancePrewarmEntries} from './instance-prewarm-entries.mjs';
import {installWelcomeScreen} from './welcome-screen.mjs?v=welcome-hud-1';
import {createTrainArrivalExperience,startTrainArrivalAfterWelcome} from './train-arrival-experience.mjs?v=usability-9';
import {JR_PASSENGERS,installTrainPassengers} from './train-passengers.mjs';
import {installStreetFacadeDetail} from './street-facade-detail.mjs';
import {buildStationApproachRoutes,joinKeihanSummitLoop} from './station-approach-routes.mjs?v=complete-route-1';
import {buildStationApproachSurfaceFixes} from './station-approach-surface-fixes.mjs?v=recorded-immersion-5';
import {advanceGuidedRoute,guidedDirection} from './guided-route-motion.mjs';
import {smoothWalkingEye} from './walking-motion.mjs?v=walk-feel-1';
import {createWorldDetailChunks} from './world-detail-chunks.mjs';
import {installKeihanStreetCommerce} from './keihan-street-commerce.mjs?v=immersion-20261025c';
import {installKeihanStreetLife} from './keihan-street-life.mjs?v=immersion-20261025c';
import {installTrainArrivalUI} from './train-arrival-ui.mjs?v=welcome-hud-3';
import {installPhotoMode} from './photo-mode.mjs?v=ultra-1';
import {protectOrbit} from './orbit-clearance.mjs';
import {installSky} from './sky.mjs?v=ambience-4';
import {installFlashlight} from './flashlight.mjs?v=welcome-hud-1';
import {installVisitors} from './visitors.mjs?v=immersion-20261025c';
import {landmarkView} from './landmark-views.mjs';
import {indexStaticCells,compactFixedLeaves} from './static-vertex-index.mjs';
import {spatialMeshesAsync} from './spatial-mesh.mjs';
import {createSunShadowSchedule} from './sun-shadow-schedule.mjs';
import {renderStats} from './render-stats.mjs?v=usability-9';
import {installCandleFlameInstances} from './candle-flame-instances.mjs';
import {distantCanopy} from './distant-canopy.mjs?v=33';
import {packTerrainWeights,terrainWeights} from './terrain-weights.mjs';
import {blendCourtyardGround} from './courtyard-ground-nodes.mjs';
import {blendEntranceGroundAsync} from './entrance-ground-nodes.mjs';
import {blendKeihanStreetGround} from './keihan-street-ground-nodes.mjs';
import {makePrecinctGroundCover,terrainGroundCoverAsync} from './ground-cover.mjs?v=64';
import {installSeasons} from './seasons.mjs?v=welcome-hud-1';
import {buildPathMeshesAsync} from './path-meshes.mjs?v=usability-9';
import {installExplorationHUD} from './exploration-hud.mjs?v=welcome-hud-1';
import {integrate} from './integration.mjs?v=station-polish-20261025b';
import {installWalking} from './walking.mjs?v=immersion-20261025c';
import {createAudio} from './audio.mjs?v=audio-small-1';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {installRoutePreview} from './route-preview.mjs';
import {drawRouteProfile} from './route-profile.mjs';
import {heightAt,buildGraph,nearestNode,shortestRoute,routeMetrics,resample,pathWidth} from '../geography/geo-core.mjs';

const $=id=>document.getElementById(id);
// Inspection tools remain explicit, separate from the visitor experience.
const query=new URLSearchParams(location.search);
// Live-flow diagnostics retain streaming/prewarm and skip destination warmup.
const liveFlowAudit=query.get('shadowAudit')==='1'&&query.get('shadowFlow')==='live';
const allowDebugCamera=query.get('debugCamera')==='1';
const allowFastTravel=allowDebugCamera||query.get('audit')==='1'||query.get('textureAudit')==='1';
const welcome=installWelcomeScreen();
const loadingStages=[];
const startupSteps=[];
const startupYieldAudit=query.get('loadAudit')==='1'?startStartupYieldAudit():null;
const startupStep=query.get('loadAudit')==='1'?(message,ms=performance.now())=>{startupSteps.push({message,ms});}:undefined;
const startupCheckpoint=createStartupCheckpoint({onStep:startupStep});
function loadingStage(message,phase){
  welcome.progress(message,phase);
  loadingStages.push({message,ms:Math.round(performance.now())});
  telemetry.report('loadingStages',loadingStages);
}
try {
  document.body.dataset.bootPhase='geography';
  const profilesReady=loadKyotoProfiles();
  const [terrain,features,manifest]=await Promise.all(['terrain','features','manifest'].map(async name=>{
    const response=await fetch(`../geography/${name}.json`);if(!response.ok)throw new Error(`${name}: HTTP ${response.status}`);return response.json();
  }));
  const width=(terrain.cols-1)*terrain.step, depth=(terrain.rows-1)*terrain.step;
  const cx=terrain.xmin+width/2,cz=terrain.zmin+depth/2;
  let assembly=null,leafLight=null,walkingPrewarm=null,renderPreparation=null,showcase=null,shadowRouteAudit=null,shadowCasterCapture=null,shadowCasterPending=false;
  const ground=(x,z)=>assembly?assembly.ground(x,z):heightAt(terrain,x,z);
  const scene=new THREE.Scene();scene.background=new THREE.Color('#263c36');
  await startupCheckpoint('createCompilationLightIndex');
  const compilationLights=createCompilationLightIndex(scene);
  const profileGpu=query.get('frameAudit')==='1'&&query.get('gpuTiming')==='1';
  const renderer=new THREE.WebGPURenderer({antialias:true,forceWebGL:query.get('backend')==='webgl',trackTimestamp:profileGpu});
  document.body.dataset.bootPhase='graphics device';
  await renderer.init();
  if(renderer.backend.isWebGPUBackend){
    textureStreaming.setFoliageUploader(texture=>renderer.initTexture(texture));
    addEventListener('pagehide',event=>{if(!event.persisted)textureStreaming.setFoliageUploader(null);});
  }
  const gpuSample=profileGpu?(await import('./gpu-frame-sample.mjs')).createGpuFrameSample(renderer):null;
  await startupCheckpoint('installShadowMaterialSource');
  const shadowMaterialSource=installShadowMaterialSource(renderer);
  await startupCheckpoint('installPrecompileStateRestoration');
  const precompileState=installPrecompileStateRestoration(renderer);
  document.body.dataset.precompileStateRestoration=String(precompileState.enabled);
  addEventListener('pagehide',event=>{if(!event.persisted){shadowMaterialSource.dispose();precompileState.dispose();}});
  document.body.dataset.bootPhase='scene';
  const staticShaderOwners=new WeakSet();
  const instanceCapacityEnabled=query.get('pipelineAudit')!=='1'||query.get('instanceCapacity')!=='0';
  const instanceBufferNames=instanceCapacityEnabled?installStaticInstanceBufferNames(renderer.backend,{objects:staticShaderOwners}):null;
  let renderBuildAudit=null,rendererHealth=null,frameStallAudit=null,backendWorkAudit=null,frameSchedulingAudit=null;
  // Failure context reads live owners; per-frame camera/shaft attributes are audit-only.
  let healthCamera=null,healthShafts=null;
  rendererHealth=installRendererHealth({renderer,audit:query.get('gpuAudit')==='1',getContext:()=>({
    quality:document.body.dataset.renderQuality,timeOfDay:$('light').value,camera:healthCamera?.position.toArray().map(v=>Number(v.toFixed(2))),
    prewarm:walkingPrewarm?.stats,textures:textureStreaming.stats,shafts:healthShafts?.(),pipelineReadiness:document.body.dataset.pipelineReadiness
  })});
  addEventListener('pagehide',event=>{if(!event.persisted)rendererHealth.dispose();});
  if(query.get('pipelineAudit')==='1'){
    const {installRenderBuildAudit}=await import('./render-build-audit.mjs');
    renderBuildAudit=installRenderBuildAudit(renderer.backend);
    const [{installFrameStallAudit},{installBackendWorkAudit}]=await Promise.all([import('./frame-stall-audit.mjs'),import('./backend-work-audit.mjs')]);
    const {installFrameSchedulingAudit}=await import('./frame-scheduling-audit.mjs');
    frameStallAudit=installFrameStallAudit();backendWorkAudit=installBackendWorkAudit(renderer.backend,{limit:1000});frameSchedulingAudit=installFrameSchedulingAudit();
    addEventListener('pagehide',event=>{if(!event.persisted){frameStallAudit.dispose();backendWorkAudit.dispose();frameSchedulingAudit.dispose();}});
    addEventListener('pagehide',event=>{if(!event.persisted)renderBuildAudit.dispose();});
  }
  addEventListener('pagehide',event=>{if(!event.persisted)instanceBufferNames?.dispose();});
  renderer.backend.device?.addEventListener('uncapturederror',event=>{document.body.dataset.gpuError=event.error.message;});
  await startupCheckpoint('installRendererTextureBindings');
  const textureBindings=installRendererTextureBindings(renderer);
  document.body.dataset.rendererBackend=renderer.backend.isWebGPUBackend?'webgpu':'webgl2';document.body.dataset.threeRevision=THREE.REVISION;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.setSize(innerWidth,innerHeight);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  $('world').append(renderer.domElement);
  renderer.domElement.tabIndex=0;
  renderer.domElement.setAttribute('aria-label','Explore Inariyama: click to capture mouse, WASD to walk, mouse to look, Escape to release');
  const camera=new THREE.PerspectiveCamera(45,innerWidth/innerHeight,.2,12000);
  await startupCheckpoint('createViewingDistance');
  const viewingDistance=createViewingDistance({scene,camera,debugCamera:allowDebugCamera});
  await startupCheckpoint('installSky');
  const sky=installSky(scene,camera,terrain);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enableDamping=true;controls.maxPolarAngle=Math.PI*.48;controls.minDistance=3;controls.maxDistance=6000;
  const skyCover=createSkyCover();if(query.get('skyCover')!=='0')void skyCover.load();
  const hemi=new SkyFillLight(0xe9f1e3,0x61765f,1.6,skyCover);scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xffebcd,2.3);sun.position.set(-800,1400,-600);scene.add(sun);
  await startupCheckpoint('createAudio');
  const audio=createAudio();
  loadingStage('Building nearby streets and walking surfaces…',1);
  const senbonMap=loadSenbonLight(),wallAtlas=loadKyotoWalls(),townPaving=loadKyotoAprons();
  assembly=await integrate(scene,renderer,terrain,features,{senbonFinish:senbonMap,cullPathMargins:query.get('pipelineAudit')!=='1'||query.get('marginCull')!=='0',freezeStaticInstances:query.get('shadowAudit')==='1'&&query.has('shadowFreeze')?query.get('shadowFreeze')==='1':undefined,forestSubcellSize:query.get('shadowAudit')==='1'?({'legacy':0,'64':64,'48':48,'32':32}[query.get('shadowCells')]??64):undefined,progress:loadingStage,startupStep,bell:audio.bell,water:audio.water,effect:audio.effect,map:()=>{audio.effect('unfold');journal?.openGuide();},buildingAdded:async group=>{
    compilationLights.invalidate();
    appearance.applyTo(group);
    group.traverse(object=>{for(const material of [object.material].flat())if(material?.userData?.precinctLeafReceiver)leafLight?.attach(material);});
    quality.refreshTextures(group);
    textureStreaming.index(group,{append:true});
    textureStreaming.update(camera.position,1);
    const compileGroup=async()=>{walkingPrewarm?.setBlocked(true);await walkingPrewarm?.awaitIdle();await textureStreaming.prepareAt(camera.position);await compileAddedGroup(quality,scene,group,camera,{batchSize:sectorPreparation?.busy?12:1,reuseRenderScene:true,getLights:compilationLights.getLights,report:stats=>{document.body.dataset.deferredCompilation=JSON.stringify(stats);}});};
    await (renderPreparation?renderPreparation.runDetached(compileGroup):compileGroup());
    group.updateWorldMatrix(true,true);
    const bounds=new THREE.Box3().setFromObject(group);
    detailChunks.add(group,{bounds:bounds.getBoundingSphere(new THREE.Sphere())});preparationResidency.add(group);
    preparationBounds.set(group,bounds);walkingPreparationBounds.set(group,bounds);
    walkingPrewarm?.append([{object:group,bounds}]);
    detailChunks.update(camera,performance.now()/1000,quality.detailScale,true);
    sun.shadow.needsUpdate=true;
  }});
  loadingStage('Preparing the forest floor…',2);await yieldStartupTask();
  // Deferred groups join the world after their detached shader preparation.
  // Shared world-projected grain for the shop streets and tea houses (one texture).
  const streetFacades=installStreetFacadeDetail(assembly.root);document.body.dataset.streetFacadeDetail=JSON.stringify(streetFacades.stats);
  for(const type of ['childadded','childremoved'])assembly.root.addEventListener(type,compilationLights.invalidate);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  // r180 preserves an explicitly extended shadow mask. The visitor and
  // reflection cameras stay on layer 0; layer 1 contains shadow-only instances.
  if(assembly.shadowPartitions.size>0||assembly.inventory.yotsutsuji.sharedGateShadows>0)sun.shadow.camera.layers.enable(1);
  Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:1,far:200});
  sun.shadow.normalBias=.027;sun.shadow.bias=-.00007;sun.shadow.radius=.78;scene.add(sun.target);
  await startupCheckpoint('createSunShadowSchedule');
  const sunShadows=createSunShadowSchedule({sun,quality:'balanced'});
  const prepareTerrainClip=async(owner,input)=>{
    const clip=owner?.clipTerrainAsync??owner?.clipTerrain;
    return await clip?.call(owner,input)??input;
  };
  const terrainGeo=new THREE.BufferGeometry();
  let pos=assembly.renderedTerrainPositions;
  for(const [label,owner] of [
    ['pond',assembly.officePonds],['yashimaga',assembly.yashimaga],['path',assembly.mitsuFrontageAprons],
    ['mikoshiko',assembly.mikoshikoPrecinct],['shinsenjo',assembly.shinsenjoPrecinct],
    ['shinike',assembly.shinikeWater],['keihan',assembly.keihanApproach]
  ]){
    startupStep?.(`${label} terrain cut`);
    pos=await prepareTerrainClip(owner,pos);
  }
  if(assembly.keihanRail?.built)cutJizoShoulder(pos,assembly.keihanRail.spec.south);
  await startupCheckpoint('terrain attributes and UVs');
  telemetry.report('officePonds',assembly.officePonds);
  telemetry.report('yashimaga',assembly.yashimaga);
  terrainGeo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  // Every terrain triangle was originally flat. Reconstruct its geometric
  // normal in the fragment stage, where the soil normal map already takes
  // position derivatives. Vertices can now share a corner across slopes.
  const soil=textureStreaming.load('../assets/textures/nanobanana/surface_forest_soil_leaves.png');
  soil.colorSpace=THREE.SRGBColorSpace;soil.wrapS=soil.wrapT=THREE.RepeatWrapping;soil.anisotropy=8;
  const soilNormal=textureStreaming.load('../assets/textures/nanobanana/surface_forest_soil_leaves_normal.png');
  soilNormal.wrapS=soilNormal.wrapT=THREE.RepeatWrapping;
  const groundUV=new Float32Array(pos.length/3*2);for(let i=0;i<pos.length;i+=3){
    if(i%3072===0){const pause=startupCheckpoint();if(pause)await pause;}
    groundUV[i/3*2]=pos[i]/1.5;groundUV[i/3*2+1]=pos[i+2]/1.5;
  }
  terrainGeo.setAttribute('uv',new THREE.Float32BufferAttribute(groundUV,2));
  loadingStage('Finishing the forest floor…',3);await yieldStartupTask();
  const groundCover=makePrecinctGroundCover(features,{surfaceAreas:assembly.entranceSurfaces});
  const {cover,precinctGrass}=await terrainGroundCoverAsync(pos,{ground,cacheHeights:true,pathDistance:assembly.pathDistance,cover:groundCover,checkpoint:startupCheckpoint});
  loadingStage('Preparing nearby streets…',4);await yieldStartupTask();
  const terrainMaterial=new THREE.MeshStandardNodeMaterial({flatShading:true,map:soil,normalMap:soilNormal,normalScale:new THREE.Vector2(.35,.35),roughness:1});
  // Reuse the terrain's streamed earth maps, with matching world-space UVs.
  const pondBank=scene.getObjectByName('Shin-ike bounded inward natural bank collar R97');
  if(pondBank){
    pondBank.material.map=soil;pondBank.material.normalMap=soilNormal;
    pondBank.material.normalScale.copy(terrainMaterial.normalScale);
    pondBank.material.color.set(0xffffff);pondBank.material.needsUpdate=true;
  }
  const courtyard=assembly.legacy.materials.gravelMat;
  const romon=assembly.spatial.byId.romon;
  blendCourtyardGround(terrainMaterial,courtyard,romon,terrainWeights);
  await startupCheckpoint('blendEntranceGround');
  await blendEntranceGroundAsync(terrainGeo,terrainMaterial,courtyard,romon,features,{yieldWork:yieldStartupTask,weight:terrainWeights.z});
  await startupCheckpoint('blendKeihanStreetGround');
  blendKeihanStreetGround(terrainGeo,terrainMaterial,features,assembly.streetFinish,await townPaving);
  await packTerrainWeights(terrainGeo,cover,precinctGrass,startupCheckpoint,assembly.colliders);
  terrainMaterial.aoNode=terrainWeights.w.oneMinus();
  const cloudShade=attachCloudShade(terrainMaterial);
  await startupCheckpoint('spatialMeshes');
  const landscape=await spatialMeshesAsync(terrainGeo,terrainMaterial,160,null,{yieldWork:yieldStartupTask});scene.add(landscape);terrainGeo.dispose();

  function meshFrom(vertices,material){
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();
    const uv=[];for(let i=0;i<vertices.length;i+=3)uv.push(vertices[i]/2,vertices[i+2]/2);geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));const mesh=new THREE.Mesh(geo,material);mesh.receiveShadow=true;return mesh;
  }
  function appendRibbon(vertices,points,w,offset){
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],len=Math.hypot(b[0]-a[0],b[2]-a[2]);
      if(len<.001)continue;
      const dx=-(b[2]-a[2])/len*w/2,dz=(b[0]-a[0])/len*w/2;
      const corners=[[a[0]+dx,a[2]+dz],[b[0]+dx,b[2]+dz],[b[0]-dx,b[2]-dz],[a[0]-dx,a[2]-dz]]
        .map(([x,z])=>[x,ground(x,z)+offset,z]);
      for(const j of [0,1,2,0,2,3])vertices.push(...corners[j]);
    }
  }
  await startupCheckpoint('buildPathMeshes');
  const pathGroup=await buildPathMeshesAsync(assembly.surfaces,assembly.legacy,assembly.ground,{streetFinish:assembly.streetFinish,deriveNormals:true,yieldWork:yieldStartupTask,onStage:startupStep});scene.add(pathGroup);
  await startupCheckpoint('buildStationApproachSurfaceFixes');
  const senbonLight=illuminateSenbon(pathGroup,await senbonMap);
  const approachFloors=buildStationApproachSurfaceFixes(assembly,pathGroup,features);
  assembly.walkHeight=approachFloors.walkHeight;
  await startupCheckpoint('installKeihanStreetCommerce');
  const streetCommerce=installKeihanStreetCommerce(assembly);
  const commerceAudioSites=[...(streetCommerce.machines??[]).map(machine=>({kind:'vending',position:machine.spec.position})),...(streetCommerce.sites??[]).map(site=>({kind:site.kind==='grill'?'shop':'food',position:site.counterPosition??site.position}))];
  await startupCheckpoint('buildKeihanStreetObservedDetails');
  const observedStreet=buildKeihanStreetObservedDetails(assembly);
  await startupCheckpoint('buildKeihanStationDetailPolish');
  const stationDetails=buildKeihanStationDetailPolish(assembly);
  await startupCheckpoint('buildKeihanVideoMerchandise');
  const videoMerchandise=buildKeihanVideoMerchandise(assembly);
  telemetry.report('videoMerchandise',videoMerchandise.stats);
  telemetry.report('observedStreet',observedStreet.stats);
  telemetry.report('streetCommerce',streetCommerce.stats);
  telemetry.report('approachFloors',approachFloors.stats);
  telemetry.report('apronTransitionsR100',assembly.apronTransitionsR100);

  // Footprints are sourced. Extrusion height is metadata-based or explicitly inferred.
  const buildingGroup=new THREE.Group();scene.add(buildingGroup);buildingGroup.visible=$('buildings').checked;
  const buildings=kyotoWalls(features.paths);
  let inferredHeightCount=0,omittedShrineProxies=0;
  const includeMappedProxies=query.get('mappedProxies')==='1';
  await startupCheckpoint('createSuehiroyaSummit');
  const summitShop=createSuehiroyaSummit({buildings:features.buildings,ground,walkHeight:assembly.walkHeight,materials:assembly.legacy.materials});
  buildingGroup.add(summitShop.group);
  telemetry.report('suehiroyaSummit',summitShop.stats);
  addEventListener('pagehide',event=>{if(!event.persisted)summitShop.dispose();});
  await startupCheckpoint('>summitShop.builtIds.has');
  const omitContext=building=>summitShop.builtIds.has(building.id)||omitUnverifiedPrecinctProxy(building)||(!includeMappedProxies&&omitUnmodeledShrineProxy(building));
  const contextRoutes=[assembly.spatial.main,assembly.spatial.returning,...assembly.spatial.twins.map(path=>Array.from({length:81},(_,i)=>path.at(i/80).point)),assembly.keihanStation?.routePoints,assembly.keihanApproach?.routePoints,assembly.inariStationRoute?.routePoints].filter(route=>route?.length>1);
  const contextSegments=contextRoutes.flatMap(route=>route.slice(1).map((b,i)=>({a:route[i],b})));
  await startupCheckpoint('createMappedBuildingFinishes');
  const contextFinishes=createMappedBuildingFinishes({buildings:features.buildings,segments:contextSegments,ground,walkHeight:assembly.walkHeight,excludesBuilding:assembly.excludesBuilding,omitBuilding:omitContext,surfaceLibrary:assembly.architecturalSurfaces});
  buildingGroup.add(contextFinishes.group);
  inferredHeightCount=contextFinishes.stats.records.filter(record=>record.heightSource!=='height').length;
  telemetry.report('mappedBuildingFinishes',contextFinishes.stats);
  addEventListener('pagehide',event=>{if(!event.persisted)contextFinishes.dispose();});

  const profiles=await profilesReady;
  let matched=0,modeledHeights=0;
  for(const b of features.buildings){
    if(summitShop.builtIds.has(b.id)||assembly.excludesBuilding(b)||omitUnverifiedPrecinctProxy(b))continue;
    if(!includeMappedProxies&&omitUnmodeledShrineProxy(b)){omittedShrineProxies++;continue;}
    if(contextFinishes.detailedIds.has(b.id))continue;
    const ring=b.points.slice(0,-1);
    const sacred=b.tags.building==='shrine'||b.tags.religion==='shinto'||b.tags.amenity==='place_of_worship';
    const heightValue=Number.parseFloat(b.tags.height),levels=Number.parseFloat(b.tags['building:levels']);
    const model=profiles[b.id];
    const explicit=Number.isFinite(heightValue)&&heightValue>0;
    if(model)matched++;
    if(!explicit&&model)modeledHeights++;
    if(!explicit&&!model)inferredHeightCount++;
    const h=kyotoHeight(heightValue,levels,model,sacred);
    const details=model?{levels:Number.isFinite(levels)?levels:model[1],roofRise:model[3]}:undefined;
    buildings.append(b.id,ring,b.tags,ring.map(p=>ground(p[0],p[2])),h,sacred,details);
  }
  const wallLight=kyotoWallMaterial(await wallAtlas);
  const shells=buildings.geometry();
  const streetBlocks=await spatialMeshesAsync(shells,wallLight.material,256,null,{yieldWork:yieldStartupTask});
  // Ordinary blocks do not enter the sun pass. Include just the ones along
  // the newly walkable street, well north of the hand-lit shrine approach.
  for(const mesh of streetBlocks.children){
    const {x,z}=mesh.geometry.boundingSphere.center;
    if(z< -310&&Math.abs(x+175)<180)mesh.castShadow=true;
  }
  buildingGroup.add(streetBlocks);shells.dispose();
  telemetry.report('mappedBackground',buildings.stats);
  await startupCheckpoint('indexStaticCells');
  const packedCells=await indexStaticCells([landscape,pathGroup,buildingGroup],startupCheckpoint);
  telemetry.report('staticCellIndices',packedCells);
  const fixed=await compactFixedLeaves(assembly.root,assembly.staticBatches.meshes,startupCheckpoint);
  telemetry.report('fixedDisplayBuffers',fixed);
  buildingGroup.updateWorldMatrix(true,true);
  const mappedBuildingEntries=[];buildingGroup.traverse(object=>{if(object.isMesh)mappedBuildingEntries.push({object,bounds:new THREE.Box3().setFromObject(object)});});
  telemetry.report('mappedProxyPolicy',{omittedShrineProxies,includeMappedProxies,provenance:'Unmodeled religious extrusions omitted; source footprints and POIs retained'});
  await startupCheckpoint('>assembly.excludesBuilding');
  const panorama=installCityPanorama(scene,features,ground,building=>assembly.excludesBuilding(building)||omitContext(building),{profiles});
  const canopy=distantCanopy(features,ground,assembly.pathDistance,terrain);scene.add(canopy.group);
  telemetry.report('aerialContext',{footprints:features.buildings.length,crowns:canopy.group.userData.count,canopyTriangles:canopy.group.userData.count*20,provenance:'OSM footprints; satellite-interpreted woodland; estimated heights'});

  const waterVertices=[];
  for(const w of features.water){
    if(w.tags.natural!=='water'||w.points.length<4||assembly.officePonds.builtIds.includes(w.id)||assembly.yashimaga.builtIds.includes(w.id)||assembly.shinikeWater.builtIds.includes(w.id))continue;
    const ring=w.points.slice(0,-1),contour=ring.map(p=>new THREE.Vector2(p[0],p[2]));
    for(const triangle of THREE.ShapeUtils.triangulateShape(contour,[])){
      const points=triangle.map(j=>ring[j]);
      if(w.id==='way/779014102')bridgeWater(points,ground,waterVertices);
      else for(const [x,,z] of points)waterVertices.push(x,ground(x,z)+.3,z);
    }
  }
  const lakeWater=meshFrom(waterVertices,createWaterAppearance({kind:'lake'}));lakeWater.receiveShadow=true;scene.add(lakeWater);
  const waterControllers=new Set();
  scene.traverse(object=>{for(const material of (Array.isArray(object.material)?object.material:[object.material])){if(material?.userData.waterAppearance)waterControllers.add(material.userData.waterAppearance);}});

  const translations={'楼門':'Rōmon','本殿':'Honden','外拝殿':'Gehaiden','内拝殿':'Naihaiden','奥社奉拝所':'Okusha Hōhaisho','熊鷹社':'Kumatakasha','新池':'Shin-ike',
    '一ノ峰':'Ichinomine','二ノ峰':'Ninomine','三ノ峰':'Sannomine','御劔社':'Mitsurugisha','御膳谷奉拝所':'Gozendani Hōhaisho','眼力社':'Ganrikisha',
    '四ツ辻':'Yotsutsuji','四ツ辻 (Yottsu tsuji)':'Yotsutsuji','四つ辻':'Yotsutsuji','四辻':'Yotsutsuji','三ツ辻':'Mitsutsuji','稲荷山':'Inariyama · summit','稲荷':'JR Inari','伏見稲荷':'Keihan Fushimi-Inari',
    '奥宮':'Okumiya','荒木神社':'Araki-jinja','伏見神宝神社 本殿':'Fushimi Kandakara-jinja'};
  const displayName=p=>translations[p.tags.name]??p.tags['name:en']??p.tags.name;
  const landmarks=features.pois.filter(p=>p.tags.name&&(p.tags.religion==='shinto'||p.tags.building==='shrine'
    ||p.tags.natural==='peak'||p.tags.natural==='water'||p.tags.railway==='station'||p.tags.tourism==='viewpoint'||p.id==='node/749327219'));
  landmarks.sort((a,b)=>displayName(a).localeCompare(displayName(b)));
  for(const p of landmarks){
    for(const id of ['start','destination','via']){
      const option=document.createElement('option');option.value=p.id;option.textContent=`${displayName(p)} · ${Math.round(p.point[1])} m`;$ (id).append(option);
    }
  }
  const startPoi=landmarks.find(p=>p.tags.name==='楼門')??landmarks[0];
  const endPoi=landmarks.find(p=>p.tags.name==='一ノ峰')??landmarks.at(-1);
  $('start').value=startPoi.id;$('destination').value=endPoi.id;
  const landmarkGroup=new THREE.Group();scene.add(landmarkGroup);
  const markerGeometry=new THREE.SphereGeometry(.65,8,6),markerMaterial=new THREE.MeshBasicMaterial({color:0xf0b176});
  const markers=new THREE.InstancedMesh(markerGeometry,markerMaterial,landmarks.length),dummy=new THREE.Object3D();
  landmarks.forEach((p,i)=>{dummy.position.set(p.point[0],ground(p.point[0],p.point[2])+12,p.point[2]);dummy.updateMatrix();markers.setMatrixAt(i,dummy.matrix);});
  landmarkGroup.add(markers);landmarkGroup.visible=false;
  const kyoto=installKyotoExpansion({scene,assembly,features,bell:audio.bell,waterMaterial:lakeWater.material,wallMaterial:wallLight.material,buildingGroup,pathGroup,
    report:stats=>telemetry.report('kyotoExpansion',{matched,modeledHeights,inferredHeightCount,...stats})});
  telemetry.report('kyotoExpansion',{matched,modeledHeights,inferredHeightCount,active:0});
  addEventListener('pagehide',event=>{if(!event.persisted)kyoto.dispose();});
  for(const place of northPlaces){
    assembly.spatial.anchors.push(place);assembly.spatial.byId[place.id]=place;
  }
  await startupCheckpoint('buildGraph');
  const graph=buildGraph(features.paths,terrain);
  await startupCheckpoint('buildStationApproachRoutes');
  const stationRoutes=buildStationApproachRoutes(assembly,features,terrain);
  if(stationRoutes.keihan)addCityWalks($('itinerary'));
  if(stationRoutes.hommachi){
    const routes=$('itinerary');
    routes.add(new Option('Keihan → Hommachi shops','hommachi'),routes.querySelector('option[value="jr"]'));
  }
  let cityStart;
  let activeRoute=[],routeLine=null,routeRequest=0,walking=false,routeProgress=0,travelled=0,lastTime=performance.now();
  let arrival=null,arrivalUI=null,zen=null,trainPassengers=null,jrPassengers=null;
  function interruptArrival(){
    zen?.cancelActivity();
    // If the requested destination is unavailable, remain on a safe platform.
    if(arrival?.active)arrival.skip();
    arrival?.cancel();
  }
  const marker=new THREE.Mesh(new THREE.SphereGeometry(.35,12,8),new THREE.MeshBasicMaterial({color:0xf5f7dd}));
  marker.visible=false;scene.add(marker);
  function overview(){
    walking=false;controls.enabled=true;
    controls.target.set(650,100,-90);camera.position.set(-1000,1700,1750);camera.up.set(0,1,0);controls.update();
    $('stop').disabled=true;$('walk').textContent=routeProgress>0?'Resume':'Follow route';
    $('position').textContent='Horizontal and vertical scale 1:1';
  }
  overview();
  function profile(points){drawRouteProfile($('profile'),points);}
  function clearRoute(){
    routeRequest++;
    $('route-start').hidden=true;$('route').hidden=false;
    const resumeWalking=walking&&!allowDebugCamera;
    walking=false;controls.enabled=allowDebugCamera;activeRoute=[];routeProgress=0;travelled=0;marker.visible=false;
    $('walk').disabled=true;$('stop').disabled=true;$('profile').style.display='none';$('route-preview').hidden=true;$('route-stops').textContent='';$('route-gaps').textContent='';
    if(routeLine){scene.remove(routeLine);routeLine.geometry.dispose();routeLine.material.dispose();routeLine=null;}
    // A route replan releases the guided camera back to public walking.
    if(resumeWalking)walker.start();
  }
  async function trace(){
    clearRoute();
    $('custom-fields').hidden=$('itinerary').value!=='custom';
    const stationKey=$('itinerary').value;
    const completeKeihan=stationKey==='keihan_loop',viewsOnly=stationKey==='zen_views';
    const cityRoute=Object.hasOwn(itineraries,stationKey)&&itineraries[stationKey];
    const stationSelected=!!cityRoute||Object.hasOwn(stationRoutes,stationKey);
    $('branch').hidden=stationSelected;document.querySelector('label[for="branch"]').hidden=stationSelected;
    if(cityRoute){
      const token=routeRequest;
      $('route').hidden=true;
      $('route-info').textContent='Loading the northern streets…';
      try{
        const points=await kyoto.route(stationRoutes.keihan.points,stationKey);
        if(token!==routeRequest)return;
        activeRoute=points;
      }catch(error){
        if(token!==routeRequest)return;
        $('route').hidden=false;$('route-info').textContent='Northern streets unavailable. Try planning again.';drawMap();return;
      }
      $('route-info').textContent=walkSummary(routeMetrics(activeRoute).length,cityRoute.name);
      $('route-stops').textContent=cityRoute.stops??'Keihan Fushimi-Inari → Inari Bridge → Hommachi shops → Tōfukuji Station → Hommachi North'+cityRoute.extra;
      $('route-gaps').textContent=cityRoute.note;
      await showRoute(kyoto.routeHeight);
      if(token===routeRequest&&activeRoute.length>1){
        cityStart={points:activeRoute,departure:cityDeparture(stationKey,activeRoute)};
        const start=$('route-start');
        start.textContent=cityRoute.stops?'Travel to the start':'Start at Keihan Fushimi-Inari';
        start.hidden=false;
      }
      return;
    }
    if(stationSelected){
      const route=stationRoutes[stationKey];
      if(!route){$('route-info').textContent='This station approach is unavailable.';drawMap();return;}
      activeRoute=route.points;
      const stats=routeMetrics(activeRoute);
      const shops=stationKey==='hommachi';
      $('route-info').textContent=`${Math.round(stats.length)} m · ${shops?'Sweets, tea and clay figures':'Station to Rōmon'}`;
      $('route-stops').textContent=route.stops.join(' → ');
      $('route-gaps').textContent=shops?'Turn left at the bank. Pause by the blue awning to meet the tea seller.':'Follow the station exit and public streets to the shrine.';
      return showRoute();
    }
    let chosen=[$('start').value,...($('via').value?[$('via').value]:[]),$('destination').value].map(id=>landmarks.find(p=>p.id===id));
    if($('itinerary').value!=='custom'){
      const names=viewsOnly?['楼門','奥社奉拝所','熊鷹社','四ツ辻 (Yottsu tsuji)']:['楼門','奥社奉拝所','熊鷹社','四ツ辻 (Yottsu tsuji)','三ノ峰','二ノ峰','一ノ峰'];
      if($('itinerary').value==='loop'||completeKeihan)names.push('御劔社','御膳谷奉拝所','四ツ辻 (Yottsu tsuji)','楼門');
      chosen=names.map(name=>landmarks.find(p=>p.tags.name===name));
      const branch=features.paths.find(p=>p.id===$('branch').value);
      chosen.splice(1,0,branch?{id:branch.id,tags:{name:'Senbon · selected branch'},point:branch.points[Math.floor(branch.points.length/2)]}:landmarks.find(p=>p.id==='node/6865347485'));
      if(chosen.some(p=>!p))throw new Error('An itinerary landmark is missing from the map');
      $('start').value=chosen[0].id;$('destination').value=chosen.at(-1).id;$('via').value='';
    }
    const snapped=chosen.map(p=>nearestNode(graph,p.point,80));
    if(snapped.some(s=>!s)){$('route-info').textContent='No accessible mapped path within 80 m of a selected point. No connection was invented.';drawMap();return;}
    let route=[];
    for(let i=1;i<snapped.length;i++){
      const segment=shortestRoute(graph,snapped[i-1].node.id,snapped[i].node.id,new Set($('branch').value?['way/260121328','way/377968455'].filter(id=>id!==$('branch').value):[]));
      if(!segment){$('route-info').textContent='These points are on disconnected trail networks. Try another access point.';drawMap();return;}
      route.push(...(i===1?segment:segment.slice(1)));
    }
    const mountainRoute=resample(route,terrain,2);
    activeRoute=(completeKeihan||viewsOnly)?joinKeihanSummitLoop(stationRoutes.keihan_omotesando,mountainRoute,assembly.walkHeight):mountainRoute;
    if(!activeRoute){activeRoute=[];$('route-info').textContent='The station approach and summit loop could not be joined at Rōmon.';drawMap();return;}
    if(activeRoute.length<2){$('route-info').textContent='Start and destination share the same network point.';drawMap();return;}
    const stats=routeMetrics(activeRoute),gaps=snapped.map(s=>Math.round(s.distance));
    $('route-info').textContent=`${(stats.length/1000).toFixed(2)} km · ↑ ${Math.round(stats.ascent)} m · ↓ ${Math.round(stats.descent)} m`;
    $('route-stops').textContent=[...((completeKeihan||viewsOnly)?stationRoutes.keihan_omotesando.stops.slice(0,-1):[]),...chosen.map(displayName)].join(' → ');
    $('route-gaps').textContent=`Maximum landmark-to-path distance: ${Math.max(...gaps)} m. Routes reach mapped trail nodes, without invented links to buildings.`;
    return showRoute();
  }
  async function showRoute(walkHeight=assembly.walkHeight){
    const request=routeRequest;
    const line=await createTrailGuide({points:activeRoute,walkHeight,yieldWork:yieldStartupTask,isCancelled:()=>request!==routeRequest});
    if(request!==routeRequest){line?.geometry.dispose();line?.material.dispose();return;}
    if(line){
      routeLine=line;routeLine.visible=$('trail-guide')?.checked??true;routeLine.renderOrder=20;scene.add(routeLine);
      document.body.dataset.trailGuide=JSON.stringify({enabled:routeLine.visible,...line.userData.routeGuide});
    }else{document.body.dataset.trailGuide=JSON.stringify({enabled:false,reason:'guide-unavailable'});$('route-info').textContent+=' Trail guide unavailable.';}
    profile(activeRoute);$('walk').disabled=false;$('walk').textContent='Follow route';
    marker.position.set(activeRoute[0][0],activeRoute[0][1]+5,activeRoute[0][2]);marker.visible=!!routeLine?.visible;drawMap();
  }
  $('route').onclick=trace;
  $('itinerary').onchange=trace;$('branch').onchange=trace;
  $('overview').onclick=()=>{if(!allowDebugCamera||sectorPreparation?.busy)return;interruptArrival();walker.stop();overview();};
  $('walk').onclick=async()=>{
    if(activeRoute.length<2)return;
    if(routeProgress>=activeRoute.length-1){routeProgress=0;travelled=0;}
    const route=activeRoute;
    const start=advanceGuidedRoute(route,routeProgress,travelled,0).position;
    // WebGL2 keeps its renderer-managed first-use compilation. Asking the
    // software fallback to compile an entire remote sector serially can hold
    // the player at the station for minutes.
    if(renderer.backend.isWebGPUBackend&&Math.hypot(camera.position.x-start[0],camera.position.z-start[2])>80){
      // A remote start needs the same residency as fast travel. Queue uploads
      // and compilation while the previous view is still on screen.
      $('walk').disabled=true;
      const target=route[Math.min(routeProgress+5,route.length-1)];
      const ready=await requestCheckpoint({id:'route_start',label:'route start',point:start,target,guidedRoute:route});
      if(route!==activeRoute)return;
      $('walk').disabled=false;
      if(!ready)return;
    }
    interruptArrival();
    walking=true;controls.enabled=false;$('stop').disabled=false;$('walk').textContent='Following route…';
  };
  $('stop').onclick=()=>{
    walking=false;controls.target.copy(camera.position).add(new THREE.Vector3(0,0,-10).applyQuaternion(camera.quaternion));
    controls.enabled=allowDebugCamera;if(allowDebugCamera)controls.update();else walker.start();$('stop').disabled=true;$('walk').textContent='Resume';
  };
  $('buildings').onchange=e=>{
    buildingGroup.visible=e.target.checked;
    // append deduplicates this owner and refreshes the spatial query even
    // when the visitor is standing where its preparation was declined.
    if(e.target.checked)walkingPrewarm?.append([{object:panorama.group,bounds:panorama.prewarmBounds}]);
  };
  $('aerial-canopy').onchange=e=>canopy.group.visible=e.target.checked;
  $('paths').onchange=e=>{pathGroup.visible=e.target.checked;drawMap();};
  $('landmarks').onchange=e=>{landmarkGroup.visible=e.target.checked;drawMap();};
  for(const id of ['start','destination','via'])$(id).onchange=()=>{$('itinerary').value='custom';clearRoute();$('route-info').textContent='Selection changed. Plan the new route.';drawMap();};
  const drawMap=installRoutePreview({assembly,features,terrain,getRoute:()=>activeRoute,onStop:showRouteDestination});
  const raycaster=new THREE.Raycaster();
  renderer.domElement.addEventListener('dblclick',e=>{
    raycaster.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);
    const hit=raycaster.intersectObject(markers)[0];
    if(hit&&landmarkGroup.visible){$('itinerary').value='custom';$('destination').value=landmarks[hit.instanceId].id;trace();}
  });
  $('summary').textContent=`${(width/1000).toFixed(2)} × ${(depth/1000).toFixed(2)} km study area · ${features.paths.length.toLocaleString('es')} mapped segments · ${landmarks.length} identified landmarks`;
  await startupCheckpoint('installKeihanFareGates');
  const fareGates=installKeihanFareGates(assembly.keihanStation);
  const jrGates=installNaraGates(assembly.inariStation);
  const gateAudio={sequence:0};
  await startupCheckpoint('createPublicWalkDomain');
  const publicWalkDomain=createPublicWalkDomain(assembly);
  const canMove=(from,to)=>(fareGates?.canMove(from,to)??true)&&(jrGates?.canMove(from,to)??true)&&(assembly.keihanRail?.canMove(from,to)??true);
  let journal=null,sectorPreparation=null,sectorPause=null,checkpointRequest=0,qualityPending=0;
  await startupCheckpoint();
  const walker=installWalking({camera,renderer,controls,ground,assembly,audio,canMove,allowDebugCamera,resolveMove:allowDebugCamera?undefined:publicWalkDomain.resolveMove,onInteraction:(object,event)=>{if(!object?.userData?.fieldNote)zen?.world.cancelFieldNote();journal?.recordInteraction(object);if(event?.type==='drink.collected')zen?.collectDrink(event);if(event?.type==='food.collected')zen?.collectFood(event);},onStart:()=>{walking=false;$('stop').disabled=true;}});
  // Visible review destinations use existing exterior paths, never service interiors.
  if(new URLSearchParams(location.search).get('audit')==='1'){
    const reviewPoints=[
      ['audit_iseya_up','Review · Iseya approach',926.3,-12.5,932.8,-9.4],
      ['audit_iseya_down','Review · Iseya return',933.9,-4.0,931.1,-10.3],
      ['audit_gozendani_front','Review · Gozendani entrance',1001.9,-264.86,993.63,-262.32],
      ['audit_canopy_opening','Review · Senbon canopy opening',189.774,17.9,192.477,23.783],
      ['audit_south_shinme','Review · Southern Shinme',97.801,-17.377,94.577,-6.451],
      ['audit_osugi','Review · Osugi approach',909.15,-185.27,923.59,-183.51],
      ['audit_yakuriki','Review · Yakuriki trail',1146.15,-189.77,1151.8,-190.8],
      ['audit_mikoshiko','Review · Mikoshiko exterior',71.15,6,77.8,11.9],
      ['audit_rear_boundary','Review · Rear votive boundary',77.6,1.714,77.6,-.45],
      ['audit_takeya','Review · Takeya keepsakes',540.706,-135.836,538.304,-137.276],
      ['audit_north_court','Review · North court frontage',-7,-25,-7,-30],
      ['audit_hogyokudo','Review · Hogyokudo',-287.92,-112.15,-289.148,-109.087],
      ['audit_kandakara','Review · Kandakara shrine',376.8,67.3,386.88,66.8]
    ];
    const receptionReview=assembly.root.getObjectByName('Mapped shrine reception');
    if(receptionReview){receptionReview.updateWorldMatrix(true,false);const p=receptionReview.localToWorld(new THREE.Vector3(2.2,0,13.9)),t=receptionReview.localToWorld(new THREE.Vector3(2.25,0,12.04));reviewPoints.push(['audit_reception_stamp','Review · Reception stamp',p.x,p.z,t.x,t.z]);}
    for(const store of assembly.keihanFrontages?.storefronts??[]){
      if(!['senbei','soft-serve','grill'].includes(store.kind))continue;
      const a=store.points[store.edge],u=store.kind==='senbei'?.90:store.kind==='soft-serve'?.94:store.width/2;
      const x=a[0]+store.t[0]*u+store.n[0]*1.35,z=a[2]+store.t[1]*u+store.n[1]*1.35;
      reviewPoints.push(['audit_food_'+store.id,'Review · Food · '+store.kind,x,z,a[0]+store.t[0]*u,a[2]+store.t[1]*u]);
    }
    const reviewTargets=contextFinishes.stats.records.filter(r=>r.upperCafe).map(record=>{
      const building=features.buildings.find(b=>b.id===record.id),i=record.upperCafe.edge,a=building.points[i],b=building.points[i+1];
      return {id:record.id,label:{tsujitei:'Tsujitei',okamoto:'Okamoto',iseya:'Iseya'}[record.upperCafe.kind]??record.id,point:[(a[0]+b[0])/2,(a[2]+b[2])/2]};
    });
    for(const marker of assembly.root.getObjectByName('Mapped lateral route landmarks')?.userData.markers??[])reviewTargets.push({id:marker.id,label:marker.inscription??'Yotsutsuji route map',point:[marker.point[0],marker.point[2]]});
    for(const {id,label,point:[tx,tz]}of reviewTargets){
      let nearest=null;
      for(const segment of assembly.surfaces.segments){
        if(segment.kind==='restricted')continue;const {a,b}=segment,dx=b[0]-a[0],dz=b[2]-a[2],t=THREE.MathUtils.clamp(((tx-a[0])*dx+(tz-a[2])*dz)/(dx*dx+dz*dz||1),0,1),x=a[0]+dx*t,z=a[2]+dz*t,d=Math.hypot(x-tx,z-tz);
        if(!nearest||d<nearest.d)nearest={x,z,d,pathId:segment.id};
      }
      if(nearest?.d<3.5){
        const pathId=nearest.pathId;let wider=null;
        for(const segment of assembly.surfaces.segments){if(segment.id!==pathId)continue;for(const p of [segment.a,segment.b]){const d=Math.hypot(p[0]-tx,p[2]-tz);if(d>=3.5&&d<6&&(!wider||d<wider.d))wider={x:p[0],z:p[2],d};}}
        if(wider)nearest=wider;
      }
      if(nearest)reviewPoints.push(['audit_'+id,'Review · '+label,nearest.x,nearest.z,tx,tz]);
    }
    const reverseTunnel=assembly.spatial.twins[0];
    if(reverseTunnel){const p=reverseTunnel.at(.20).point,t=reverseTunnel.at(.08).point;reviewPoints.push(['audit_senbon_reverse','Review · Senbon inscriptions',p[0],p[2],t[0],t[2]]);}
    for(const [id,label,x,z,tx,tz]of reviewPoints){
      const y=assembly.surfaces.height(x,z),target=[tx,y+1.5,tz];
      const anchor={id,label,target,source:[...target],checkpoint:[x,y,z],lookAt:target};
      assembly.spatial.anchors.push(anchor);assembly.spatial.byId[id]=anchor;
    }
  }
  for(const a of assembly.spatial.anchors){const option=document.createElement('option');option.value=a.id;option.textContent=a.label;$('place').append(option);}
  function visit(){
    if(sectorPreparation?.busy&&allowDebugCamera)return;
    interruptArrival();
    walker.stop();walking=false;controls.enabled=allowDebugCamera;
    const a=assembly.spatial.byId[$('place').value],near=a.checkpoint??nearestNode(graph,a.target,80)?.node.point??a.target;
    if(!allowDebugCamera){if(sectorPreparation){requestCheckpoint({id:a.id,label:a.label,point:near,target:a.lookAt??a.target,aimHeight:a.aimHeight});return;}walker.teleport(near,a.lookAt??a.target,a.aimHeight);return;}
    controls.target.set(a.target[0],a.target[1]+3,a.target[2]);
    if(a.id==='romon'){
      camera.position.set(near[0]-35,ground(near[0]-35,near[2]+14)+8,near[2]+14);
    }else if(a.id==='chaya_s'){
      camera.position.set(798,170,-222);controls.target.set(814,168,-204);
    }else if(a.id==='chaya_n'){
      camera.position.set(804,176,-250);controls.target.set(816,174,-243);
    }else if(a.id==='senbon'){
      const eye=assembly.spatial.twins[0].at(.04).point,target=assembly.spatial.twins[0].at(.07).point;
      camera.position.set(eye[0],ground(eye[0],eye[2])+1.7,eye[2]);
      controls.target.set(target[0],ground(target[0],target[2])+1.7,target[2]);
    }else camera.position.set(near[0],(a.checkpoint?near[1]:ground(near[0],near[2]))+2,near[2]);
    if(a.lookAt)controls.target.set(...a.lookAt);
    controls.update();
    $('position').textContent=`${a.label} · ${a.target[1].toFixed(1)} m ASL`;
  }
  $('visit').onclick=()=>{if(allowFastTravel)visit();};$('place').value='romon';visit();
  await startupCheckpoint();
  const hud=installExplorationHUD({camera,features,terrain,assembly,getRoute:()=>activeRoute,teleport:(id,signal)=>{
    if(!allowFastTravel&&!isTravelStop(id))return false;
    const anchor=assembly.spatial.byId[id],view=landmarkView(id,assembly.walkHeight);
    if(northPlaces.includes(anchor))return requestCheckpoint({id,signal,label:anchor.label,point:anchor.checkpoint,target:anchor.lookAt,aimHeight:anchor.aimHeight});
    if(view)return requestCheckpoint({id,signal,label:anchor.label,...view});
    const node=nearestNode(graph,anchor.target,80)?.node;
    if(!node)return;
    const main=['mitsurugi','gozendani'].includes(id)?assembly.spatial.returning:assembly.spatial.main;
    let closest=0;for(let i=1;i<main.length;i++)if(Math.hypot(main[i][0]-node.point[0],main[i][2]-node.point[2])<Math.hypot(main[closest][0]-node.point[0],main[closest][2]-node.point[2]))closest=i;
    const point=anchor.checkpoint??(id==='azumamaro_entry'?[16.91,assembly.surfaces.height(16.91,15.9),15.9]:id==='mitsurugi'?main[closest]:id==='yotsu'?[800.70,164.2,-217.96]:id==='chaya_s'?[799.4,164.11,-212.8]:id==='chaya_n'?[809.642,171.7,-245.871]:node.point);
    const target=anchor.lookAt??(['kojingamine','west_view'].includes(id)?[anchor.target[0]-1000,60,anchor.target[2]+650]:id==='yotsu'?[735.70,169.2,-194.96]:['summit','ninomine','chaya_n','chaya_s','temizuya','reception','azumamaro_entry'].includes(id)?anchor.target:main[Math.min(closest+6,main.length-1)]);
    return requestCheckpoint({id,signal,label:anchor.label,point,target,aimHeight:anchor.aimHeight});
  }});
  const startGuided=$('walk').onclick;$('walk').onclick=()=>{if(!allowFastTravel||sectorPreparation?.busy)return;interruptArrival();walker.stop();startGuided();};
  const toggleWalking=$('freewalk').onclick;$('freewalk').onclick=()=>{
    if(sectorPreparation?.busy)return;
    if(arrival?.active){interruptArrival();walker.start();}else toggleWalking();
  };
  $('panels').onclick=()=>{const hidden=document.body.classList.toggle('panels-hidden');$('panels').textContent=hidden?'Show panels':'Hide panels';};
  await startupCheckpoint('>path.at');
  const streetEmitters=[...(assembly.keihanFrontages.lightPositions??[]),...(assembly.keihanFrontages.alleyEmitters??[]),
    ...(assembly.keihanStreetContext.merchantEmitters??[]),...(assembly.keihanUrasando.merchantEmitters??[]),
    ...(assembly.keihanCrossing?.emitters??[]),
    ...(assembly.inariStationFrontage?.merchantEmitters??[]),...(assembly.inariStation?.merchantEmitters??[])];
  const eveningStreet=installEveningStreet(scene,assembly,streetEmitters);
  telemetry.report('eveningStreet',eveningStreet.stats);
  const routeLighting=installRouteLighting(scene,assembly.spatial.main,assembly.ground,{
    extraRoutes:[assembly.spatial.returning,...assembly.spatial.twins.map(path=>Array.from({length:81},(_,i)=>path.at(i/80).point))],
    extraEmitters:[...streetEmitters,...(assembly.inventory.reception?.merchantEmitters??[]),...assembly.romonLamps.standing,...(assembly.okumiyaStandards?.lights??[])],
    bollardEmitters:assembly.omotesandoBollards?.lights,
    hangingEmitters:[...assembly.senbonEmitters,...assembly.teaHouses.emitters,...assembly.romonLamps.hanging,...assembly.gehaidenLamps,...assembly.naihaidenLamps,...assembly.hondenLamps],
    lanternMaterial:assembly.legacy.materials.lanternGlowMat,existingLights:assembly.legacy.lanternPointLights
  });
  // Staffed counters keep their lights on all day; every other lamp waits for dusk.
  const staffedLamps=(assembly.inventory.reception?.merchantEmitters??[]).map(position=>({position,gain:.85}));
  const eveningLamps=[...routeLighting.lamps,...(assembly.keihanUrasando.counterLights??[]).map(position=>({position,gain:.6}))];
  // Open shops do too: their lamps hang behind the lintel, out of the daylight.
  const shopLamps=(assembly.shopStock?.lamps??[]).map(position=>({position,gain:.7}));
  // Votive candles burn at any hour.
  shopLamps.push(...assembly.candleLamps.map(position=>({position,gain:.3})));
  staffedLamps.push(...shopLamps);eveningLamps.push(...shopLamps);
  const lightLamps=()=>skyCover.setLamps($('light').value==='day'?staffedLamps:eveningLamps);
  telemetry.report('routeLighting',{...routeLighting.stats,field:skyCover.stats});
  const sunOffset=new THREE.Vector3();
  let litMode,rainAmount=0,lightChanged=true;
  const settledWeather=()=>rainAmount===0||rainAmount===1;
  $('light').onchange=()=>{
    const mode=$('light').value;
    litMode=mode;lightChanged=true;
    const preset=LIGHT_PRESETS[mode]??LIGHT_PRESETS.day;
    sun.intensity=preset.sun;sun.color.set(preset.color);sunOffset.fromArray(preset.offset);
    hemi.intensity=preset.fill;hemi.color.set(preset.sky);hemi.groundColor.set(preset.ground);hemi.setHorizon(preset.horizon,preset.offset);hemi.setShelter(preset.shelter,preset.lamps);lightLamps();sun.shadow.radius=preset.penumbra;
    sunShadows.invalidate();renderer.toneMappingExposure=preset.exposure;sky.setMode(mode);routeLighting.setMode(mode);viewingDistance.setTimeOfDay(mode);panorama.setMode(mode);
    eveningStreet.setMode(mode);
    assembly.omotesandoBollards?.setMode(mode);
    senbonLight?.setMode(mode);
    wallLight.setMode(mode);kyoto.setMode(mode);
    assembly.inariStation?.setMode(mode);
    assembly.inariParking?.setMode(mode);
    assembly.inariStationFrontage?.setMode?.(mode);
    assembly.inventory.reception?.setMode?.(mode);
    assembly.keihanStation?.setMode(mode);
    assembly.keihanCrossing?.setMode?.(mode);
    assembly.teaHouses.setMode(mode);
    assembly.shopPosters?.setMode(mode);assembly.shopStock?.setMode(mode);
    for(const water of waterControllers)water.setMode(mode);
  };$('light').onchange();
  const cityHorizon=await panorama.createHorizonPass({renderer,camera,ridge:sky.ridge});
  assembly.mountOverlook=cityHorizon.mountOverlook;
  if(sky.ridge)await cityHorizon.prepare(camera);
  await startupCheckpoint('createRenderQuality');
  const shaftVolumeScene=query.get('shaftVolumes')!=='0'&&renderer.backend.isWebGPUBackend?new THREE.Scene():null;
  const quality=createRenderQuality({renderer,scene,camera,sun,sky:query.get('sunsetHalo')==='0'?null:sky,cityHorizon,shaftScene:shaftVolumeScene,aoEarlyOut:query.get('aoEarlyOut')!=='0',projectedCrowns:query.get('projectedCrowns')==='1'});
  quality.setTimeOfDay($('light').value);
  let auditCompileDepth=0;
  if(renderBuildAudit){
    const compile=quality.compileAsync;
    quality.compileAsync=(...args)=>{
      auditCompileDepth++;
      renderBuildAudit.setPhase('precompile');backendWorkAudit?.setPhase('precompile');
      const finish=()=>{auditCompileDepth--;const phase=auditCompileDepth?'precompile':'render';renderBuildAudit.setPhase(phase);backendWorkAudit?.setPhase(phase);};
      try{return Promise.resolve(compile(...args)).finally(finish);}catch(error){finish();throw error;}
    };
  }
  const appearance=await installWorldAppearance({scene,renderer,assembly,camera,hemi,sun,quality});
  // Snapshot only known crown instances; the atlas never scans the scene per frame.
  const leafRegion=new THREE.Box3(new THREE.Vector3(romon.target[0]-180,-100,romon.target[2]-260),new THREE.Vector3(romon.target[0]+360,400,romon.target[2]+180));
  const leafMaterials=new Set(),roofObjects=[],crownObjects=[],botanicalCrowns=[];
  const crownGeometry=new Set(assembly.legacy.foliage.slice(1,3).map(mesh=>mesh.geometry));
  scene.traverse(object=>{
    if(object.isInstancedMesh&&!object.userData.shadowOnly){
      if(crownGeometry.has(object.geometry))crownObjects.push(object);
      else if(object.userData.precinctCanopy)botanicalCrowns.push(object);
    }
    for(const material of [object.material].flat()){
      if(material?.userData?.precinctLeafReceiver)leafMaterials.add(material);
      if(object.isMesh&&!object.userData.shadowOnly&&material?.map&&material.map===assembly.legacy.materials.roofMat?.map)roofObjects.push(object);
    }
  });
  const forestCrowns=collectPrecinctLeafBounds([...crownObjects,...botanicalCrowns],{maxInstances:8192,sample:true});
  const shaftCoverage={canopies:forestCrowns.bounds.length,inspected:forestCrowns.inspected,truncated:forestCrowns.truncated,sampleStride:forestCrowns.sampleStride,availableInstances:forestCrowns.availableInstances};
  const forestRoofs=collectPrecinctRoofBounds([...new Set(roofObjects)],{maxInstances:2048,maxHorizontalSpan:30});
  const leafCrowns=collectPrecinctLeafBounds(crownObjects,{region:leafRegion,maxInstances:8192});
  const leafRoofs={...forestRoofs,bounds:forestRoofs.bounds.filter(b=>b.intersectsBox(leafRegion))};
  leafLight=installPrecinctLeafLight({canopies:leafCrowns.bounds,roofs:leafRoofs.bounds,materials:[...leafMaterials]},
    {strength:.34,enabled:quality.mode!=='balanced'&&query.get('leafLight')!=='0',mode:$('light').value});
  document.body.dataset.precinctLeafLight=JSON.stringify({...leafLight.stats,skippedAggregateRoofs:leafRoofs.skippedAggregate,skippedOversizedRoofs:leafRoofs.skippedOversized});
  const shaftRoutes=[...assembly.spatial.twins.map(path=>Array.from({length:81},(_,i)=>path.at(i/80).point)),assembly.spatial.main,assembly.spatial.returning];
  const shaftSites=chooseShaftSites({routes:shaftRoutes,canopies:forestCrowns.bounds,ground:assembly.ground});
  await startupCheckpoint();
  const shaftReducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const sunShafts=createLocalSunShafts({scene:shaftVolumeScene??scene,depthTexture:quality.shaftDepth,sites:shaftSites,roofs:forestRoofs.bounds,groundOpening:query.get('groundOpening')!=='0',audit:query.get('shaftAudit')==='1'});
  sunShafts.setQuality(quality.mode);sunShafts.setMode($('light').value);sunShafts.update(camera);
  const sunShaftReport=()=>({...sunShafts.stats,volumePass:quality.shaftVolumeStats,coverage:shaftCoverage});
  healthCamera=camera;healthShafts=()=>JSON.stringify(sunShaftReport());
  const dissolve=createSceneDissolve(renderer.domElement,camera,()=>!shaftReducedMotion?.matches&&
    !arrivalUI?.reducedMotion&&!showcase?.active&&!shadowRouteAudit?.active&&!qualityPending&&!sectorPreparation?.busy,quality.sweep);
  const applyTimeOfDay=$('light').onchange;
  function relight(){
    const mode=$('light').value;
    appearance.updateBaseLighting(applyTimeOfDay);appearance.setTimeOfDay(mode);quality.setTimeOfDay(mode);
    leafLight.setMode(mode);sunShafts.setMode(mode);sunShafts.update(camera);
    document.body.dataset.precinctLeafLight=JSON.stringify(leafLight.stats);
  }
  $('light').onchange=()=>dissolve.enqueue(relight,$('light').value);
  await startupCheckpoint();
  const photo=installPhotoMode({renderer,scene,camera,walker,controls,allowDebugCamera,includeImage:true,isCameraOwned:()=>!!zen?.active||!!arrival?.active,getCaptureContext:()=>({mode:zen?.returning.cameraOwned||arrival?.active?'train':walker.mode,fov:camera.fov,weather:zen?.journey.snapshot().weather??'clear',light:$('light').value}),onCaptured:async details=>{journal?.recordPhoto(details);return await zen?.recordPhoto(details)??'';},render:()=>{sunShadows.invalidate();sunShadows.update(performance.now(),camera.position,sunOffset);quality.render();},overlays:()=>[routeLine,marker,landmarkGroup]});
  await startupCheckpoint('installCandleFlameInstances');
  const candleFlames=installCandleFlameInstances(assembly.legacy.flickeringCandleMeshes,{polish:true});
  telemetry.report('candleFlames',candleFlames.stats);
  let detailDistance='near';
  await startupCheckpoint('JSON.stringify');
  const detailChunks=createWorldDetailChunks({onStats:telemetry.enabled?stats=>telemetry.report('detailChunks',stats):null});
  for(const {object,bounds} of assembly.staticBatches.residencyEntries)detailChunks.add(object,{bounds});
  for(const {object,bounds} of assembly.forestChunks)detailChunks.add(object,{bounds,radius:260,margin:40});
  for(const group of videoMerchandise.detailGroups??[])detailChunks.add(group,{radius:28,margin:8});
  for(const group of stationDetails.detailGroups??[])detailChunks.add(group,{radius:70,margin:15});
  for(const group of observedStreet.detailGroups??[])detailChunks.add(group,{radius:100,margin:20});
  for(const group of streetCommerce.detailGroups??[])detailChunks.add(group,{radius:80,margin:20});
  for(const group of assembly.keihanRail?.detailGroups??[])detailChunks.add(group);
  renderPreparation=createRenderPreparationQueue({onBusy:busy=>{if(busy)walkingPrewarm?.setBlocked(true);}});
  await startupCheckpoint('installExplorationMenu');
  function startWalk(){
    if($('route-start').hidden||cityStart?.points!==activeRoute)return;
    const {departure}=cityStart;
    if(!departure||departure.stop)return departure;
    return {name:departure.label,go:signal=>requestCheckpoint({...departure,signal})};
  }
  const menu=installExplorationMenu({walker,controls,camera,assembly,startWalk,allowDebugCamera,allowFastTravel,places:hud.places,travel:hud.teleport,onNavigate:interruptArrival,
    sound:{get enabled(){return audio.enabled;},set:value=>audio.setEnabled(value)},cameraOwned:()=>!!zen?.active||!!arrival?.active||(!!sectorPreparation?.busy||qualityPending>0),
    onRenderQuality:async value=>{
      if(!qualityPending&&quality.mode===value)return;
      qualityPending++;$('render-quality').setAttribute('aria-busy','true');
      try{await renderPreparation.run(async()=>{
      walkingPrewarm?.setBlocked(true);await walkingPrewarm?.awaitIdle();
      textureStreaming.setMode(value);
      try{await textureStreaming.prepareAt(camera.position);await quality.setMode(value);}
      catch(error){textureStreaming.setMode(quality.mode);throw error;}
      viewingDistance.setQuality(quality.mode);sunShadows.setQuality(quality.mode);
      walkingPrewarm?.invalidate();
      walkingPrewarm?.setRadius(Math.min(prewarmViewRadius(camera)+24,300));
      leafLight.setEnabled(quality.mode!=='balanced'&&query.get('leafLight')!=='0');document.body.dataset.precinctLeafLight=JSON.stringify(leafLight.stats);
      sunShafts.setQuality(quality.mode);sunShafts.update(camera);
      if(quality.mode==='high'){if(quality.shaftDepth)await quality.prepareShafts();else await compileAddedGroup(quality,scene,sunShafts.mesh,camera,{batchSize:1,reuseRenderScene:true,includeHiddenRoot:true,getLights:compilationLights.getLights});}
      await appearance.prepare();
      await zen?.prepare(compileZen);
      if(assembly.keihanStation?.group)await compileAddedGroup(quality,scene,assembly.keihanStation.group,camera,{batchSize:4,reuseRenderScene:true});
      await prepareWalkingNeighborhood({entries:walkingPreparationBounds,position:camera.position,camera,scene,quality,textureStreaming,service:walkingPrewarm,
        radius:Math.min(300,prewarmViewRadius(camera)+64),yieldWork:yieldPreparation,getLights:compilationLights.getLights,
        onCompiled:objects=>renderBuildAudit?.noteCompiled(objects),report:reportWalkingNeighborhood});
      document.body.dataset.worldAppearance=JSON.stringify(appearance.stats);
      });}finally{
        qualityPending--;
        if(!qualityPending){
          $('render-quality').removeAttribute('aria-busy');$('render-quality').value=quality.mode;
          const blocked=!!zen?.active||photo.active||menu.active||journal.active||!!arrival?.active||!!sectorPreparation?.busy||document.body.classList.contains('welcome-open');
          walker.pause(blocked);controls.enabled=allowDebugCamera&&!blocked&&!walker.active&&$('stop').disabled;
        }
      }
    },
    onDetailDistance:value=>{detailDistance=value;}});
  journal=installJourneyJournal({camera,assembly,walker,controls,cameraOwned:()=>!!zen?.active,isBlocked:()=>!!zen?.world.active||!!zen?.returning.active||photo.active||menu.active||!!arrival?.active||(!!sectorPreparation?.busy||qualityPending>0)||document.body.classList.contains('welcome-open')});
  const preparationResidency=new Set([
    ...mappedBuildingEntries.map(entry=>entry.object),...assembly.staticBatches.residencyEntries.map(entry=>entry.object),...assembly.forestChunks.map(entry=>entry.object),
    ...(videoMerchandise.detailGroups??[]),...(stationDetails.detailGroups??[]),...(observedStreet.detailGroups??[]),
    ...(streetCommerce.detailGroups??[]),...(assembly.keihanRail?.detailGroups??[])
  ]);
  const preparationBounds=new Map([...mappedBuildingEntries,...assembly.staticBatches.residencyEntries,...assembly.forestChunks].map(entry=>[entry.object,entry.bounds]));
  // Known late detail owners also need walking admission. This one-time
  // snapshot does not activate them or authorize static render culling.
  for(const object of preparationResidency){
    if(preparationBounds.has(object))continue;
    object.updateWorldMatrix(true,true);
    const bounds=new THREE.Box3().setFromObject(object);
    if(!bounds.isEmpty()&&[...bounds.min,...bounds.max].every(Number.isFinite))preparationBounds.set(object,bounds);
  }
  const yieldPreparation=()=>globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0));
  const checkpointStatus=document.createElement('output');checkpointStatus.id='checkpoint-status';checkpointStatus.hidden=true;
  checkpointStatus.setAttribute('role','status');checkpointStatus.setAttribute('aria-live','polite');checkpointStatus.setAttribute('aria-atomic','true');document.body.append(checkpointStatus);
  let checkpointStatusTimer=null,pondReflections=null;
  function showCheckpointStatus(message,failed=false){
    clearTimeout(checkpointStatusTimer);checkpointStatus.textContent=message;checkpointStatus.hidden=false;checkpointStatus.classList.toggle('is-error',failed);
    if(failed)checkpointStatusTimer=setTimeout(()=>{checkpointStatus.hidden=true;},8000);
  }
  function requestCheckpoint(destination){
    if(!sectorPreparation||photo.active)return;
    const token=++checkpointRequest;showCheckpointStatus(`Preparing ${destination.label}...`);
    return sectorPreparation.request(destination).catch(error=>{
      if(token!==checkpointRequest)return;
      $('position').textContent=`Could not prepare ${destination.label}: ${error.message}. Retry this checkpoint.`;
      showCheckpointStatus(destination.signal?`Could not load ${destination.label}. You can retry in Travel.`:
        `Could not prepare ${destination.label}. Retry this checkpoint. ${error.message}`.slice(0,260),true);
      console.warn('Checkpoint preparation failed',error);return false;
    });
  }
  const arrivalEye=([x,y,z])=>new THREE.Vector3(x,y+1.7,z);
  sectorPreparation=createSectorPreparation({
    run:renderPreparation.run,
    onBusy(value){
      if(value)walkingPrewarm?.setBlocked(true);
      if(value&&!sectorPause){
        sectorPause={controls:controls.enabled,target:controls.target.clone(),position:camera.position.clone(),rotation:camera.quaternion.clone(),photoDisabled:$('photo-open').disabled,committed:false};
        walker.pause(true);controls.enabled=false;$('photo-open').disabled=true;
      }else if(!value&&sectorPause){
        const previous=sectorPause;sectorPause=null;
        const blocked=!!zen?.active||photo.active||menu.active||journal.active||qualityPending>0||!!arrival?.active||document.body.classList.contains('welcome-open');
        walker.pause(blocked);
        if(!previous.committed){controls.enabled=previous.controls&&!blocked;controls.target.copy(previous.target);}else if(blocked)controls.enabled=false;
        $('photo-open').disabled=previous.photoDisabled;
      }
    },
    report(value){
      telemetry.report('checkpointPreparation',value);
      const latest=value.history.at(-1);
      if(value.busy&&showTravelStage(latest?.stage)){checkpointStatus.hidden=true;return;}
      if(value.busy&&latest?.stage){
        const label=latest.id==='route_start'?'route start':assembly.spatial.byId[latest.id]?.label??latest.id;
        const message=`Preparing ${label} · ${latest.stage}`;
        $('position').textContent=message;showCheckpointStatus(message);
      }else if(!value.busy&&(latest?.status==='ready'||latest?.status==='superseded')){clearTimeout(checkpointStatusTimer);checkpointStatus.hidden=true;}
      else if(!value.busy&&latest?.status==='blocked')showCheckpointStatus('No clear access found. Try another checkpoint.',true);
    },
    async prepareSources(destination,stage,isCurrent){
      const [x,,z]=destination.point;
      if(kyoto.inRange(x,z)){
        await stage('Kyoto streets',()=>kyoto.prepareTravel(destination.point,quality.mode==='high',destination.signal,camera.position));
        if(!isCurrent())return;
      }
      const romon=assembly.spatial.byId.romon.target;
      if(Math.hypot(x-romon[0],z-romon[2])<210){
        // Begin the indexed maps while the four shared shrine models load.
        // prepareAt below also picks up any newly indexed materials.
        if(destination.signal)textureStreaming.prefetch(arrivalEye(destination.point));
        await stage('shrine buildings',()=>assembly.deferredBuildings.ensureGrounds(destination.signal));
      }
    },
    async prepare(destination,stage,isCurrent){
      await walkingPrewarm?.awaitIdle();
      const position=arrivalEye(destination.point),{signal}=destination;
      const yieldWork=signal?async()=>{await yieldPreparation();signal.throwIfAborted();}:yieldPreparation;
      const targetCamera=camera.clone();targetCamera.position.copy(position);targetCamera.lookAt(destination.target[0],destination.aimHeight?destination.target[1]:position.y,destination.target[2]);targetCamera.updateMatrixWorld(true);
      if(!isCurrent())return;
      const textures=await stage('nearby textures',()=>textureStreaming.prepareAt(position,{signal}));
      destination.textureFailures=textures.failed;telemetry.report('checkpointTextures',textures);
      if(!isCurrent())return;
      const visuals=await stage('nearby visual selection',async()=>{
        const result=await collectCheckpointVisuals({scene,position,residencyRoots:preparationResidency,residencyBounds:preparationBounds,radius:Math.min(300,prewarmViewRadius(targetCamera)+24),yieldWork});
        const {objects,...stats}=result;telemetry.report('checkpointVisuals',{objects:objects.length,...stats});return objects;
      });
      if(!isCurrent())return;
      await stage('nearby shaders',async()=>{
        const report=telemetry.enabled?value=>{telemetry.report('checkpointCompilation',value);}:undefined;
        await compileSelectedVisuals(quality,scene,visuals,camera,{batchSize:4,yieldWork,report,reuseRenderScene:true,getLights:compilationLights.getLights,onCompiled:objects=>{renderBuildAudit?.noteCompiled(objects);if(query.get('pipelineAudit')!=='1'||query.get('prewarmPrepared')!=='0')for(const object of objects)walkingPrewarm?.markPrepared(object);}});
      });
      if(!isCurrent())return;
      const needsCity=$('buildings').checked&&(panoramaVisible(position,false)||destination.guidedRoute?.some(([x,y,z])=>panoramaVisible({x,y:y+1.7,z},false)));
      if(needsCity){
        await stage('mapped city geometry',()=>panorama.prepare());
        if(!isCurrent()||!$('buildings').checked)return;
        await stage('mapped city shaders',()=>cityHorizon.prepare(targetCamera));
        walkingPrewarm?.markPrepared(panorama.group);
      }else if(cityHorizon.hasOverlook&&position.x>710){
        await stage('mapped city shaders',()=>cityHorizon.prepare(targetCamera));
      }
    },
    commit(destination){
      if(destination.guidedRoute)return destination.guidedRoute===activeRoute;
      interruptArrival();
      if(!walker.teleport(destination.point,destination.target,destination.aimHeight)){$('position').textContent='No clear access found at this checkpoint.';return false;}
      if(sectorPause)sectorPause.committed=true;
      if(settledWeather())pondReflections?.arrive?.(camera.position,pondAppearanceKey(),prepareNearby);
      walking=false;marker.visible=false;$('stop').disabled=true;$('place').value=destination.id;
      $('position').textContent=`${destination.label} · Ready to walk${destination.textureFailures?' · Some textures unavailable':''}`;
      document.body.dataset.checkpoint=destination.id;return true;
    }
  });
  const lookLabel=document.createElement('label');lookLabel.htmlFor='creative-look';lookLabel.textContent='Visual atmosphere';
  const lookSelect=document.createElement('select');lookSelect.id='creative-look';lookSelect.innerHTML='<option value="natural">Natural</option><option value="sakura">Sakura · pink sunset</option><option value="soft-light">Soft light</option><option value="aozora">Aozora</option>';
  $('scene-settings').append(lookLabel,lookSelect);
  function changeLook(){
    appearance.setLook(lookSelect.value);sky.setLook(lookSelect.value);sunShafts.setLook(lookSelect.value);
  }
  lookSelect.onchange=()=>dissolve.enqueue(changeLook,lookSelect.value);
  // Stable matrix-buffer capacities share r180 shaders across static cells.
  const instanceCapacity=instanceBufferNames?.enabled?padStaticInstanceMatrices([...assembly.staticBatches.meshes,...assembly.instancePrewarmEntries.map(entry=>entry.object),...assembly.forestChunks.map(entry=>entry.object),...assembly.staticBoundaryRoots],{onEligible:object=>staticShaderOwners.add(object)}):null;
  telemetry.report('instanceCapacity',instanceCapacity);
  const walkingPreparationBounds=new Map([...preparationBounds,...assembly.instancePrewarmEntries.map(({object,bounds})=>[object,bounds])]);
  // Late candle/detail instancing also creates per-object shader variants.
  // Snapshot admission once; these extra owners are never used for static culling.
  assembly.root.updateWorldMatrix(true,true);
  for(const {object,bounds}of collectInstancePrewarmEntries([assembly.root])){
    let covered=false;for(let parent=object;parent;parent=parent.parent)if(walkingPreparationBounds.has(parent)){covered=true;break;}
    if(!covered)walkingPreparationBounds.set(object,bounds);
  }
  const walkingViewDirection=new THREE.Vector3();
  renderBuildAudit?.noteRegistered([...walkingPreparationBounds].map(([object,bounds])=>({object,bounds})));
  const walkingCompileHistory=renderBuildAudit?[]:null;
  const reportWalkingNeighborhood=stats=>{telemetry.report('walkingNeighborhood',stats);};
  await startupCheckpoint();
  const walkingPreparationYield=createWalkingPreparationYield(),framePacedWalkingPreparation=query.get('prewarmFrameYield')!=='0';
  // The skyline is drawn by its own distant camera. Keep it out of the main
  // camera's neighborhood batch, whose completion marks all its owners ready.
  const walkingEntries=[...walkingPreparationBounds].map(([object,bounds])=>({object,bounds}));
  if($('buildings').checked)walkingEntries.push({object:panorama.group,bounds:panorama.prewarmBounds});
  walkingPrewarm=createWalkingPrewarm({refillIntervalMs:100,radius:Math.min(prewarmViewRadius(camera)+24,300),entries:walkingEntries,
    compile:async(object,{isCurrent})=>{
      if(!isCurrent())return false;
      const yieldIdle=async()=>{
        if(!isCurrent())throw new Error('Walking preparation paused');
        // Yield through a completed render opportunity; async shader batches
        // otherwise have no quota on continuations between visible frames.
        await (framePacedWalkingPreparation?walkingPreparationYield.yield():yieldPreparation());
        if(!isCurrent())throw new Error('Walking preparation paused');
      };
      if(object===panorama.group){
        if(!$('buildings').checked)return false;
        await panorama.prepare();
        if(!isCurrent()||!$('buildings').checked)return false;
        await cityHorizon.prepare(camera,{yieldWork:yieldIdle,batchSize:1});
        return isCurrent();
      }
      // Both near and far variants must be ready before the LOD switches.
      // Explicit roots let scoped compilation borrow dormant levels safely.
      const visuals=object.isLOD?object.levels.map(level=>level.object):[object];
      const started=renderBuildAudit?performance.now():0;let compilation;
      await compileSelectedVisuals(quality,scene,visuals,camera,{batchSize:1,yieldWork:yieldIdle,reuseRenderScene:true,getLights:compilationLights.getLights,onCompiled:renderBuildAudit?objects=>renderBuildAudit.noteCompiled(objects):undefined,report:renderBuildAudit?stats=>{compilation=stats;}:undefined});
      if(walkingCompileHistory){walkingCompileHistory.push({name:object.name||object.parent?.name||object.type,startTimeMs:started,elapsedMs:performance.now()-started,...compilation});if(walkingCompileHistory.length>40)walkingCompileHistory.shift();document.body.dataset.walkingCompilation=JSON.stringify(walkingCompileHistory);}
      return isCurrent();
    },onError:(error,object)=>{document.body.dataset.walkingPrewarmError=String(error);if(query.get('gpuAudit')==='1'&&!document.body.dataset.walkingPrewarmFailure)document.body.dataset.walkingPrewarmFailure=JSON.stringify({name:object?.name,stack:String(error.stack??error).slice(0,4000)});}});
  const pauseWalkingPreparation=()=>{if(document.hidden){walkingPrewarm.setBlocked(true);walkingPreparationYield.cancel();}};
  document.addEventListener('visibilitychange',pauseWalkingPreparation);pauseWalkingPreparation();
  let renderingPrewarmFrame=false;
  const prewarmRenderObserver=observePrewarmRenders([...walkingPreparationBounds].map(([object,bounds])=>({object,bounds})),
    {camera,service:walkingPrewarm,isRendering:()=>renderingPrewarmFrame});
  addEventListener('pagehide',event=>{if(!event.persisted)prewarmRenderObserver.dispose();});
  function renderWalkingFrame(){
    renderingPrewarmFrame=true;renderBuildAudit?.setPhase('render');backendWorkAudit?.setPhase('render');
    try{quality.render();}finally{
      renderingPrewarmFrame=false;const phase=auditCompileDepth?'precompile':'render';renderBuildAudit?.setPhase(phase);backendWorkAudit?.setPhase(phase);
    }
  }
  // Reject only proven static bounds outside a sphere enclosing the full view.
  // Keep a diagnostic opt-out for visual and frame-time comparisons.
  if(query.get('prewarmCull')!=='0'){
    const staticCullEntries=[...mappedBuildingEntries,...assembly.staticBatches.meshes.filter(object=>object.children.length===0).map(object=>({object})),...assembly.instancePrewarmEntries,...assembly.forestChunks,...assembly.staticBoundaryRoots.map(object=>({object}))];
    const colorCull=installStaticColorCull(renderer,camera,staticCullEntries);
    const render=quality.render;
    quality.render=()=>{colorCull.update();render();if(allowFastTravel)document.body.dataset.prewarmColorCull=JSON.stringify(colorCull.stats);};
    addEventListener('pagehide',event=>{if(!event.persisted)colorCull.dispose();});
  }

  document.getElementById('ambient-volume').addEventListener('input',event=>audio.setRecordedVolume(Number(event.target.value)/100));
  document.getElementById('sound-settings').insertAdjacentHTML('beforeend',`<details class="sound-credits"><summary>Sound credits</summary><p>Characters speak Japanese with English subtitles. <a href="../assets/audio/encounters/CREDITS.md" target="_blank" rel="noopener">Character voices and object sounds</a> were created with ElevenLabs. The handclap at Shin-ike was made with Sound.</p><p>The railway soundscape adapts recordings from several lines. The arrival announcements were supplied in Japanese and English.</p><ul><li><a href="https://freesound.org/people/MrAuralization/sounds/162068/" target="_blank" rel="noopener">Crossing near Fushimi Inari — MrAuralization</a> · CC BY 4.0</li><li><a href="https://freesound.org/people/Hinoki.owo/sounds/796687/" target="_blank" rel="noopener">Suica gate in Tokyo — Hinoki.owo</a> · CC BY 4.0</li><li><a href="https://lpc.opengameart.org/content/fantozzis-footsteps-grasssand-stone" target="_blank" rel="noopener">Stone / sand footsteps — Fantozzi, edited by qubodup</a> · CC0</li><li><a href="../assets/audio/walking-score/CREDITS.md" target="_blank" rel="noopener">Quiet piano — Yoiyami; bamboo and stream — tomasloos</a> · CC0</li><li>Odakyu rail joints — Cassiopeia sweet · public domain</li><li>JR Nambu door alarm — Hitachi-Train · public domain</li></ul><p><a href="../assets/audio/recorded-rail/manifest.json" target="_blank" rel="noopener">Rail recording sources</a> · <a href="../assets/audio/recorded-station/CREDITS.md" target="_blank" rel="noopener">Station recording sources</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Recordings are volume-adjusted, looped or stopped to follow scene events.</p></details>`);
  const flashlight=installFlashlight(scene,camera);
  const visitors=installVisitors(assembly);
  const compileZen=roots=>compileSelectedVisuals(quality,scene,roots,camera,{batchSize:2,reuseRenderScene:true,includeHiddenRoots:true,getLights:compilationLights.getLights});
  const zenViews=document.createElement('option');zenViews.value='zen_views';zenViews.textContent='Station → Kyoto views';$('itinerary').append(zenViews);
  function applyZenIntention(id){
    $('itinerary').value=id==='views'?'zen_views':'keihan_loop';
    return trace();
  }
  $('pane-1').insertAdjacentHTML('afterbegin','<label class="switch"><input id="trail-guide" type="checkbox" checked> Trail guide</label>');
  $('trail-guide').onchange=()=>{if(routeLine){routeLine.visible=$('trail-guide').checked;marker.visible=routeLine.visible&&activeRoute.length>1;document.body.dataset.trailGuide=JSON.stringify({enabled:routeLine.visible,...routeLine.userData.routeGuide});}};
  // Bind food interactions after synchronous vendor roots exist; models load asynchronously.
  const streetLife=installKeihanStreetLife(assembly,{onStats:telemetry.enabled?stats=>telemetry.report('streetLife',stats):undefined});
  for(const {x,y,z,yaw,kind}of streetLife.plan.vendors){
    const lamp={position:[x+.4*Math.sin(yaw),y+2.3,z+.4*Math.cos(yaw)],gain:kind==='otani'?.95:kind==='grill'?.9:.5};
    staffedLamps.push(lamp);eveningLamps.push(lamp);
  }
  skyCover.setLamps([]);lightLamps();
  zen=installZenExperience({scene,camera,cameraElement:renderer.domElement,walker,controls,assembly,shop:summitShop,visitors,streetCommerce,audio,audit:query.has('audit')||query.get('gpuAudit')==='1',
    getTimeOfDay:()=>$('light').value,getQuality:()=>quality.mode,
    // Compiling a detached building coexists with live frames. A prompt
    // shown during that work must still accept the first tap.
    getBlocked:()=>photo.active||menu.active||journal.active||!!arrival?.active||renderPreparation.blocksRendering||sectorPreparation.busy||qualityPending>0||document.body.classList.contains('welcome-open'),
    openJournal:()=>journal.open(),onTimeOfDay:mode=>{$('light').value=mode;$('light').dispatchEvent(new Event('change',{bubbles:true}));},
    onPhoto:prompt=>{zen.selectPhotoPrompt(prompt);photo.open();},
    onIntention:applyZenIntention});
  for(const group of zen.food.detailGroups)detailChunks.add(group,{radius:80,margin:20});
  if(query.get('audit')==='1'){
    const reviewVisitor=document.createElement('button');reviewVisitor.type='button';reviewVisitor.textContent='Review · Nearby visitor';
    reviewVisitor.onclick=()=>{
      let nearest=null,distance=Infinity;for(const person of streetLife.people){if(person.vendor||!person.root.visible)continue;const d=camera.position.distanceToSquared(person.root.position);if(d<distance){nearest=person;distance=d;}}
      if(!nearest)return;const p=nearest.root.position,yaw=nearest.state.yaw,x=p.x+Math.sin(yaw)*2,z=p.z+Math.cos(yaw)*2;
      requestCheckpoint({id:'audit_nearby_visitor',label:'Review · Visitor',point:[x,assembly.walkHeight(x,z),z],target:[p.x,p.y+1.55,p.z]});
    };$('checkpoint-buttons').append(reviewVisitor);
  }
  if(query.get('audit')==='1'){
    const registerReview=anchor=>{
      assembly.spatial.byId[anchor.id]=anchor;
      const option=document.createElement('option');option.value=anchor.id;option.textContent=anchor.label;
      $('place').append(option);$('checkpoint-select').append(option.cloneNode(true));
    };
    // Lets a review stand anywhere, and measure what it sees. Audit URLs only.
    if(query.get('audit')==='1')window.__review={THREE,scene,camera,registerReview,ground:assembly.surfaces.height,root:assembly.root,assembly};
    const platform=zen.returning.plan?.platform;
    if(platform){
      registerReview({id:'audit_return_door',label:'Review · Return train',checkpoint:zen.returning.interactionRoot.position.toArray(),target:platform.target,lookAt:platform.target});
    }
    for(const [i,owner] of zen.world.interactionRoots.entries()){
      const site=zen.world.stats.fieldNotes.sites[owner.userData.fieldNote];
      const id=site?'audit_'+owner.userData.fieldNote:`audit_zen_${i}`;
      let anchor;
      if(site){
        anchor={id,label:'Review · '+site.label,checkpoint:site.point,target:site.target,lookAt:site.target};
      }else{
        const target=owner.getWorldPosition(new THREE.Vector3());
        const moment=owner.userData.zenMoment;
        const teaApproach=moment==='tea'?summitShop.stats.front.outward:null;
        // The map and postcard occupy a bank facing the opposite way from Mugi.
        let dx=-1.5,dz=1,rise=.8;
        if(moment==='cat'){dx=0;dz=-1.15;rise=.23;}
        else if(moment==='map'||moment==='postcard'){dx=0;dz=.98;rise=.04;}
        else if(teaApproach){dx=teaApproach[0]*2;dz=teaApproach[1]*2;}
        const x=target.x+dx,z=target.z+dz,y=assembly.walkHeight(x,z),lookAt=[target.x,target.y+rise,target.z];
        anchor={id,label:`Review · ${owner.userData.interactable?.title??owner.name}`,target:lookAt,checkpoint:[x,y,z],lookAt,aimHeight:rise!==.8};
      }
      registerReview(anchor);
    }
  }
  if(query.get('audit')==='1'&&query.get('surfaceAudit')==='1'){
    const {installSurfacePickAudit}=await import('./surface-pick-audit.mjs');
    const inspector=installSurfacePickAudit({scene,camera,element:renderer.domElement,assembly,features,exclude:()=>[routeLine,marker,landmarkGroup],
      isBlocked:()=>photo.active||menu.active||journal.active||!!arrival?.active||renderPreparation.busy||sectorPreparation.busy,
      onPick:result=>{document.body.dataset.surfacePick=JSON.stringify(result);}});
    addEventListener('pagehide',event=>{if(!event.persisted)inspector.dispose();});
  }
  loadingStage('Preparing small encounters and weather…',5);
  await zen.prepare(compileZen);
  if(renderBuildAudit)visitors.ready.then(()=>document.body.dataset.visitorsReadyAt=String(performance.now()),()=>document.body.dataset.visitorsReadyAt='failed');
  const wildlife=createForestWildlife(assembly);
  telemetry.report('forestWildlife',{count:wildlife.count});
  installSeasons(assembly,canopy,dissolve.enqueue);
  menu.attachScene();
  appearance.prepareFoliage();
  appearance.setTimeOfDay($('light').value);
  const shinikeWater=assembly.root.getObjectByName('Shin-ike flat olive-gray water R97');
  const pondEcho=installShinikeEcho({assembly,water:shinikeWater,audio,
    fieldNote:zen.world.interactionRoots.find(o=>o.userData.fieldNote==='field-pond')?.userData.interactable});
  const pondGlazing=createPondGlazingReflections(assembly.root);
  pondReflections=installShinikeReflections({scene,renderer,sky,water:shinikeWater,onEnvironment:pondGlazing.setEnvironment,
    forestChunks:assembly.forestChunks,overlays:()=>[routeLine,marker,landmarkGroup,...pondGlazing.meshes]});
  const pondPosition=pondReflections.position,pondKeyState={};
  function pondAppearanceKey(){
    const light=litMode,look=appearance.stats.look,season=document.body.dataset.season,pondRain=rainAmount===1;
    const buildings=$('buildings').checked,aerial=$('aerial-canopy').checked,textures=pondPosition?textureStreaming.revisionAt(pondPosition):'';
    if(pondRain!==pondKeyState.pondRain||light!==pondKeyState.light||look!==pondKeyState.look||season!==pondKeyState.season||buildings!==pondKeyState.buildings||aerial!==pondKeyState.aerial||textures!==pondKeyState.textures){
      Object.assign(pondKeyState,{pondRain,light,look,season,buildings,aerial,textures,key:[light,look,season,buildings,aerial,textures,pondRain].join(':')});
    }
    return pondKeyState.key;
  }
  addEventListener('pagehide',event=>{if(!event.persisted){audio.dispose?.();trainPassengers?.dispose();jrPassengers?.dispose();jrGates?.dispose();zen.dispose();visitors.dispose();streetLife.dispose();streetCommerce.dispose?.();journal.dispose();walkingPrewarm?.dispose();walkingPreparationYield.dispose();document.removeEventListener('visibilitychange',pauseWalkingPreparation);leafLight?.dispose();sunShafts.dispose();dissolve.dispose();rendererHealth?.dispose();appearance.dispose();sky.dispose();pondReflections.dispose();pondEcho?.dispose();pondGlazing.dispose();sunShadows.dispose();quality.dispose();textureBindings.dispose();}});
  telemetry.report('inventory',assembly.inventory);
  loadingStage('Preparing materials for the arrival…',6);
  await textureStreaming.prepare(scene,new THREE.Vector3().fromArray(assembly.keihanStation?.spec.arrival.interiorPose.position??[-355,32,-100]));
  const prepareNearby=()=>{
    detailChunks.update(camera,performance.now()/1000,quality.detailScale,true);
    sunShadows.invalidate();sunShadows.update(performance.now(),camera.position,sunOffset);sky.update();
    canopy.update(camera);panorama.update(camera,$('buildings').checked);
  };
  loadingStage('Preparing pond reflections…',7);
  try{
    const prepared=await prepareShinikeForWalking({probe:pondReflections,water:shinikeWater,camera,scene,quality,detailChunks,canopy,textureStreaming,
      waitForTextures:false,restoreView:prepareNearby,settle:()=>settleRenderer(renderer),getLights:compilationLights.getLights,getAppearanceKey:pondAppearanceKey});
    if(!prepared.prepared)pondGlazing.dispose();
    const pondDetails=pondEcho?[...pondGlazing.meshes,...pondEcho.meshes]:pondGlazing.meshes;
    if(prepared.prepared&&pondDetails.length)await compileSelectedVisuals(quality,scene,pondDetails,camera,{batchSize:1,reuseRenderScene:true,includeHiddenRoots:true,getLights:compilationLights.getLights});
    telemetry.report('pondGlazing',pondGlazing.stats);
    telemetry.report('pondPreparation',prepared);
  }catch(error){pondGlazing.dispose();telemetry.report('pondPreparation',{prepared:false,error:String(error.message??error)});console.warn('Pond preparation unavailable',error);}
  loadingStage('Preparing train and platform…',8);
  const arrivalPrepared=await prepareTrainArrival({station:assembly.keihanStation??assembly.inariStation,camera,
    prepareView:prepareNearby,prepareAppearance:()=>appearance.prepare(),
    compile:()=>{appearance.update(0);return quality.compileAsync(scene,camera);},
    render:()=>quality.render(),settle:()=>settleRenderer(renderer)});
  if(!arrivalPrepared){await assembly.deferredBuildings.ensure();prepareNearby();await quality.compileAsync(scene,camera);}
  loadingStage('Preparing nearby walking details…',9);
  // Include the service's 40 m look-ahead around the starting platform, so an
  // immediate walk or turn does not begin by exhausting cold nearby owners.
  const initialWalkingPosition=arrivalPrepared?new THREE.Vector3().fromArray((assembly.keihanStation??assembly.inariStation).spec.arrival.platformPose.position):camera.position;
  await prepareWalkingNeighborhood({entries:walkingPreparationBounds,position:initialWalkingPosition,camera,scene,quality,textureStreaming,service:walkingPrewarm,
    radius:Math.min(300,prewarmViewRadius(camera)+64),yieldWork:yieldPreparation,getLights:compilationLights.getLights,
    onCompiled:objects=>renderBuildAudit?.noteCompiled(objects),report:reportWalkingNeighborhood});
  if(arrivalPrepared){
    const preview=(assembly.keihanStation??assembly.inariStation).spec.arrival.interiorPose;
    camera.position.set(...preview.position);camera.lookAt(...preview.target);prepareNearby();
  }
  telemetry.text('arrivalRenderPrepared',arrivalPrepared);
  if(startupStep)document.body.dataset.startupSteps=JSON.stringify(startupSteps);
  if(startupYieldAudit)document.body.dataset.startupYieldAudit=JSON.stringify(startupYieldAudit);
  document.body.dataset.loadReadyMs=String(Math.round(performance.now()));
  await applyZenIntention(zen.journey.snapshot().intention);
  if(routeLine)await compileZen([routeLine]);
  function startAtOmotesando(){
    if(!assembly.omotesandoArrival?.built)return false;
    const {position:[x,z],lookAt:[tx,tz]}=assembly.omotesandoArrival.spawn;
    const y=assembly.walkHeight(x,z);
    return walker.teleport([x,y,z],[tx,y+1.7,tz]);
  }
  // Route initialization enables orbit controls; give arrival sole ownership last.
  const arrivalStation=assembly.keihanStation??assembly.inariStation;
  if(arrivalStation?.built){
    const isKeihan=arrivalStation===assembly.keihanStation;
    arrival=createTrainArrivalExperience({sequenceOptions:arrivalStation.spec.arrival,
      station:arrivalStation,camera,controls,walker,allowDebugCamera,
      onBegin:()=>{zen?.cancelActivity();walking=false;marker.visible=false;$('stop').disabled=true;$('interaction').hidden=true;},
      onFallback:startAtOmotesando,onState:state=>arrivalUI?.update(state)});
    arrivalUI=installTrainArrivalUI({experience:arrival,focusTarget:renderer.domElement,isBlocked:()=>!!zen?.active||photo.active||menu.active||journal.active||(sectorPreparation.busy||qualityPending>0),
      labels:isKeihan?{stationName:'Fushimi-Inari',line:'Keihan Main Line · Platform 2',journey:'Gion-shijo → Fushimi-Inari · Southbound',reference:'Keihan station plan and mapped platform; train and dimensions interpreted from references.',exitHint:'Turn right along the platform to the exit · WASD to walk · click the scene, then move the mouse to look · Esc releases the cursor'}:{}});
    // The train waits behind the welcome sheet so its sound and motion start together.
    startTrainArrivalAfterWelcome({welcome,experience:arrival,reducedMotion:()=>arrivalUI.reducedMotion,onGesture:()=>{audio.setEnabled(welcome.withSound);menu.syncSound();}});
    if(isKeihan){trainPassengers=installTrainPassengers({station:arrivalStation,root:assembly.root});trainPassengers.ready.then(stats=>{document.body.dataset.trainPassengers=JSON.stringify(stats);});}
    if(isKeihan&&assembly.inariStation?.trainGroup)jrPassengers=installTrainPassengers({station:assembly.inariStation,root:assembly.root,riders:JR_PASSENGERS,line:'JR',range:45});
    document.body.dataset.startLocation=isKeihan?'Keihan Fushimi-Inari train arrival · Platform 2':'JR Inari fallback · Platform 2';
  }else{
    document.body.dataset.startLocation=startAtOmotesando()?'Omotesando fallback: station unavailable':'Romon fallback: crossing unavailable';
    welcome.ready().then(({gesture})=>{if(gesture){audio.setEnabled(welcome.withSound);menu.syncSound();}});
  }


  // The optional capture panel records this renderer; ordinary visitors never load it.
  if(query.get('showcase')==='1'){
    const {installShowcaseCapture}=await import('./showcase-capture.mjs?v=edit-2');
    let captureSize=null;
    showcase=installShowcaseCapture({canvas:renderer.domElement,camera,controls,station:arrivalStation,assembly,
      overlays:[routeLine,marker,landmarkGroup],
      onBegin(){
        zen?.cancelActivity();arrival?.cancel();walking=false;walker.pause(true);walkingPrewarm.setBlocked(true);
        captureSize={size:renderer.getSize(new THREE.Vector2()),ratio:renderer.getPixelRatio(),aspect:camera.aspect,fov:camera.fov};
        renderer.setDrawingBufferSize(1920,1080,1);camera.aspect=16/9;camera.fov=58;camera.updateProjectionMatrix();
      },
      onEnd(){
        if(captureSize){renderer.setDrawingBufferSize(captureSize.size.x,captureSize.size.y,captureSize.ratio);camera.aspect=captureSize.aspect;camera.fov=captureSize.fov;camera.updateProjectionMatrix();captureSize=null;}
        walker.pause(false);walkingPrewarm.setBlocked(false);
      },
      onState:state=>document.body.dataset.showcaseCapture=JSON.stringify({...state,result:undefined}),
      async prepare(views){
        await assembly.deferredBuildings.ensure();
        await walkingPrewarm.awaitIdle();
        await renderPreparation.run(async()=>{
          for(const frame of views){
            arrivalStation.setTrainOffset(frame.trainOffset);arrivalStation.setDoorOpen(frame.doorProgress);
            camera.position.set(...frame.pose.position);camera.lookAt(...frame.pose.target);
            await textureStreaming.prepareAt(camera.position);prepareNearby();
            await quality.compileAsync(scene,camera);quality.render();await settleRenderer(renderer);
          }
        });
      }
    });
    addEventListener('pagehide',()=>showcase.dispose(),{once:true});
  }

  if(allowFastTravel&&query.get('skyCoverBake')==='1')window.__skyCoverBake=(await import('./sky-cover-bake.mjs')).createSkyCoverBake({scene,ground:assembly.ground,segments:assembly.surfaces.segments});
  if(query.get('shadowAudit')==='1'){
    const {installShadowRouteAudit}=await import('./shadow-route-audit.mjs');
    shadowRouteAudit=installShadowRouteAudit({camera,assembly,settleDurationMs:liveFlowAudit?0:2000,
      onBegin(){zen?.cancelActivity();renderBuildAudit?.reset();arrival?.cancel();walking=false;walker.pause(true);controls.enabled=false;walkingPrewarm.setBlocked(!liveFlowAudit);},
      onEnd(){walker.pause(true);walkingPrewarm.setBlocked(!liveFlowAudit);document.body.dataset.walkingPrewarmAtEnd=JSON.stringify(walkingPrewarm.stats);if(renderBuildAudit)document.body.dataset.renderBuildAuditAtEnd=JSON.stringify(renderBuildAudit.stats);},
      getStats:()=>({calls:renderer.info.render.drawCalls??renderer.info.render.calls,triangles:renderer.info.render.triangles,shadowUpdates:sunShadows.stats.updates}),
      async prepare(views){
        if(liveFlowAudit&&query.get('shadowWarmup')!=='1')return;
        await walkingPrewarm.awaitIdle();
        await renderPreparation.run(async()=>{
          for(const frame of views){
            camera.position.set(...frame.pose.position);camera.lookAt(...frame.pose.target);
            await textureStreaming.prepareAt(camera.position);prepareNearby();
            await quality.compileAsync(scene,camera);quality.render();await settleRenderer(renderer);
          }
        });
        if(renderBuildAudit)document.body.dataset.renderBuildAuditPrepared=JSON.stringify(renderBuildAudit.stats);
      }
    });
    const panel=$('shadow-route-audit');
    Object.assign(panel.style,{position:'fixed',left:'10px',bottom:'45px',zIndex:10000,maxWidth:'600px',maxHeight:'110px',overflow:'auto',background:'#fffffff0',color:'#222',padding:'8px',fontSize:'11px'});
    ({captureShadowCasters:shadowCasterCapture}=await import('./shadow-caster-audit.mjs'));
    const casters=document.createElement('button');casters.textContent='Inspect shadow casters';casters.onclick=()=>{if(!shadowRouteAudit.active)shadowCasterPending=true;};panel.append(casters);
    addEventListener('pagehide',()=>shadowRouteAudit.dispose(),{once:true});
  }
  renderer.info.autoReset=false;
  const recordRender=renderStats(renderer);
  let movementFrameAudit=null;
  if(query.get('frameAudit')==='1'){
    const {installMovementFrameAudit}=await import('./movement-frame-audit.mjs');
    movementFrameAudit=installMovementFrameAudit({camera,durationMs:Number(query.get('frameAuditSeconds')||16)*1000,onStart:()=>{gpuSample?.reset();renderBuildAudit?.reset();frameStallAudit?.reset();backendWorkAudit?.reset();frameSchedulingAudit?.reset();if(walkingCompileHistory)walkingCompileHistory.length=0;},getContext:()=>({backend:document.body.dataset.rendererBackend,threeRevision:THREE.REVISION,quality:quality.mode,look:quality.look,viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,pixelRatio:renderer.getPixelRatio()},architecture:assembly.architecturalSurfaces?.stats,mode:walker.mode,prewarm:walkingPrewarm.stats,neighborhood:JSON.parse(document.body.dataset.walkingNeighborhood??'null'),staticCull:query.get('prewarmCull')!=='0',textures:textureStreaming.stats,gpuMemory:renderer.info.memory,drawCalls:renderer.info.render.drawCalls,triangles:renderer.info.render.triangles,gpuPasses:gpuSample?.stats,assets:{visitorModels:visitors.people.filter(p=>p.bones).length,visitorsReadyAt:document.body.dataset.visitorsReadyAt,streetLife:{...streetLife.stats}},resources:renderBuildAudit?performance.getEntriesByType('resource').filter(r=>/\.glb(?:\.gz)?(?:[?#]|$)/.test(r.name)).map(r=>({url:r.name.split(/[?#]/)[0],startTime:r.startTime,responseEnd:r.responseEnd,duration:r.duration})):undefined,...(renderBuildAudit?{builds:renderBuildAudit.stats,stalls:frameStallAudit.stats,scheduling:frameSchedulingAudit.stats,backendWork:backendWorkAudit.stats,walkingCompiles:walkingCompileHistory}:{})})});
    addEventListener('pagehide',event=>{if(!event.persisted)movementFrameAudit.dispose();});
  }
  let horizonAuditAt=0;
  document.addEventListener('visibilitychange',recordRender.reset);
  lastTime=performance.now();
  let aheadPrefetchAt=0,aheadCheckpoint=null;const aheadPrefetchPosition=camera.position.clone();
  const prewarmFrameBudget=query.get('prewarmHeadroom')==='1'?createPrewarmFrameBudget():null;
  const peopleFrameState={blocked:false};
  function animate(time){
    const callbackEntryMs=movementFrameAudit?.active?performance.now():null;
    frameSchedulingAudit?.noteFrame(time);
    if(rendererHealth.failed){walkingPrewarm?.setBlocked(true);return;}
    requestAnimationFrame(animate);const dt=Math.min(.1,(time-lastTime)/1000);lastTime=time;if(document.hidden)return;
    const updateStart=movementFrameAudit?.active?performance.now():0;
    const captureOwnsCamera=(shadowRouteAudit?.update(time)??false)||(showcase?.update(time)??false);
    // Quality and destination changes can reconfigure live render state.
    // Detached building preparation restores the scene before yielding.
    if(renderPreparation.blocksRendering)return;
    if(showcase?.preparing)return;
    if(!captureOwnsCamera&&(sectorPreparation.busy||qualityPending>0)&&sectorPause){camera.position.copy(sectorPause.position);camera.quaternion.copy(sectorPause.rotation);controls.enabled=false;}
    zen.update(dt,time,{blocked:captureOwnsCamera||!!arrival?.active||photo.active||menu.active||journal.active||sectorPreparation.busy||qualityPending>0||document.body.classList.contains('welcome-open')});
    if(captureOwnsCamera){
      // Capture is the sole camera owner, including during route preparation.
    }else if(arrival?.active){
      const holdDoors=arrival.snapshot.phase==='stopped'&&arrival.snapshot.phaseProgress>.94&&audio.arrivalSpeechActive();
      arrival.update(holdDoors?0:dt,{paused:photo.active||menu.active||journal.active||(sectorPreparation.busy||qualityPending>0)});
    }else if(zen.active){
      // A seated pause, conversation or return train owns its controls.
    }else if(walking&&activeRoute.length>1&&!menu.active&&!photo.active&&!journal.active&&!(sectorPreparation.busy||qualityPending>0)){
      const motion=advanceGuidedRoute(activeRoute,routeProgress,travelled,dt*Number($('speed').value),canMove);
      routeProgress=motion.index;travelled=motion.travelled;
      const arrived=motion.arrived;
      if(arrived){walking=false;$('stop').disabled=true;$('walk').textContent='Restart route';}
      const [x,,z]=motion.position,y=assembly.walkHeight(x,z,camera.position.y-1.7);
      const eye=arrived||routeProgress===0?y+1.7:smoothWalkingEye(camera.position.y,y,dt);
      camera.position.set(x,eye,z);
      const [dx,dy,dz]=guidedDirection(activeRoute,motion);
      const tx=x+dx*5,ty=eye+dy*5,tz=z+dz*5;
      camera.lookAt(tx,ty,tz);marker.position.set(x,y+5,z);
      if(arrived){controls.target.set(tx,ty,tz);controls.enabled=allowDebugCamera;if(!allowDebugCamera)walker.start();}
      $('position').textContent=motion.blocked?'Train crossing · Please wait':arrived?`Arrived · ${y.toFixed(1)} m ASL`:`${y.toFixed(1)} m ASL · ${$('speed').value} m/s · eye height 1.70 m`;
    }else if(!photo.active&&!menu.active&&!journal.active&&!(sectorPreparation.busy||qualityPending>0)&&!walker.update(dt)&&allowDebugCamera){
      controls.update();
      const guard=protectOrbit(camera,controls,assembly.surfaces.terrainHeight);
      telemetry.report('orbitClearance',guard);
    }
    zen.weather.setReducedMotion(!!arrivalUI?.reducedMotion);
    zen.afterCamera(dt,time,{
      blocked:captureOwnsCamera||!!arrival?.active||photo.active||menu.active||journal.active||sectorPreparation.busy||qualityPending>0||document.body.classList.contains('welcome-open'),
      animateWeather:!!arrival?.active||menu.active||journal.active
    });
    if(!sectorPreparation.busy)kyoto.update(camera.position.x,camera.position.z,quality.mode==='high');
    // The dissolve commits a time of day after the selector has changed.
    // Use the committed preset and let the weather clock drive every layer.
    const rain=zen.weather.intensity;
    if(rain!==rainAmount||lightChanged){
      rainAmount=rain;lightChanged=false;
      const light=LIGHT_PRESETS[litMode];
      sky.setRain(rain);appearance.setRain(rain);
      hemi.horizonStrength=light.horizon.strength*(1-rain);
      sun.shadow.radius=light.penumbra+rain*1.5;
      kyoto.setRain(rain);viewingDistance.setRain(rain);quality.setRain(rain);cityHorizon.setRain(rain,litMode);
      sunShafts.setRain(rain);leafLight.setRain(rain);senbonLight?.setRain(rain);
    }
    sunShadows.update(time,camera.position,sunOffset);
    viewingDistance.update(camera.position,dt);
    routeLighting.update(camera,dt);
    candleFlames.update(time);

    const reducedMotion=!!(arrivalUI?.reducedMotion||shaftReducedMotion?.matches);
    const waterSpeed=reducedMotion?0:zen.active?.5:1;
    for(const water of waterControllers)water.update(time/1000,waterSpeed);
    const gatePaused=document.hidden||zen.active||menu.active||photo.active||journal.active||sectorPreparation.busy||qualityPending>0;
    fareGates?.update(camera.position.toArray(),time/1000,gatePaused);
    jrGates?.update(camera.position,dt,gatePaused);
    gateAudio.sequence=(fareGates?.state.sequence??0)+(jrGates?.state.sequence??0);
    const gateSource=jrGates&&Math.abs(camera.position.x-jrGates.center[0])<16&&Math.abs(camera.position.z-jrGates.center[2])<16?jrGates:assembly.keihanStation?.spec.gate;
    peopleFrameState.light=$('light').value;
    peopleFrameState.reducedMotion=reducedMotion;
    peopleFrameState.blocked=document.hidden||menu.active||photo.active||journal.active||zen.vending.active||!!arrival?.active||renderPreparation.blocksRendering||sectorPreparation.busy||qualityPending>0||document.body.classList.contains('welcome-open');
    kyoto.animate(camera,time/1000,peopleFrameState);
    pondEcho?.update(camera,dt,peopleFrameState.light,waterSpeed,peopleFrameState.blocked,zen.weather.stats.mode==='drizzle',document.body.dataset.season);
    sunShafts.setReducedMotion(reducedMotion);sunShafts.update(camera,time/1000);sky.update();flashlight.update();trainPassengers?.update(camera,dt);jrPassengers?.update(camera,dt);visitors.update(camera,time/1000,peopleFrameState);wildlife.update(camera,time/1000,peopleFrameState.blocked,$('light').value);streetLife.update(camera,time/1000,peopleFrameState);streetCommerce.update?.(camera,time/1000);assembly.keihanRail?.update(camera,time/1000);canopy.update(camera);assembly.precinctLife.update(camera);panorama.update(camera,$('buildings').checked);
    cloudShade.update(time/1000,$('light').value);
    if(!showcase?.active&&!arrival?.active&&!renderPreparation.busy&&!(sectorPreparation.busy||qualityPending>0)&&!document.body.classList.contains('welcome-open'))assembly.deferredBuildings.update(camera.position);
    if(!arrival?.active&&!document.body.classList.contains('welcome-open'))textureStreaming.update(camera.position,dt);
    camera.getWorldDirection(walkingViewDirection);
    walkingPrewarm.update(camera.position,time,{direction:walkingViewDirection,blocked:document.hidden||zen.active||(!!shadowRouteAudit&&!liveFlowAudit)||!!showcase?.active||!!arrival?.active||menu.active||photo.active||journal.active||renderPreparation.busy||(sectorPreparation.busy||qualityPending>0)||document.body.classList.contains('welcome-open')});
    if(aheadCheckpoint!==document.body.dataset.checkpoint){aheadCheckpoint=document.body.dataset.checkpoint;aheadPrefetchPosition.copy(camera.position);aheadPrefetchAt=time;}
    if(!zen.active&&!arrival?.active&&!(sectorPreparation.busy||qualityPending>0)&&!photo.active&&!menu.active&&!journal.active&&time-aheadPrefetchAt>1500&&camera.position.distanceToSquared(aheadPrefetchPosition)>=36){
      const ahead=camera.position.clone().sub(aheadPrefetchPosition);ahead.y=0;
      if(ahead.lengthSq()>0)textureStreaming.prefetch(ahead.normalize().multiplyScalar(40).add(camera.position));
      aheadPrefetchPosition.copy(camera.position);aheadPrefetchAt=time;
    }
    const elevated=camera.position.y-assembly.ground(camera.position.x,camera.position.z)>22;
    detailChunks.update(camera,time/1000,allowDebugCamera&&detailDistance==='full'?60:allowDebugCamera&&elevated?6:quality.detailScale);
    // Detailed replacement IDs were excluded while building the fallback meshes.
    // Keep the remaining mapped buildings visible near the walker too.
    // Capture only settled images; a probe made from placeholders must refresh.
    const textureState=textureStreaming.stats;
    // Do not bake transitional lighting into the pond's cached reflections.
    if(settledWeather()&&!arrival?.active&&!renderPreparation.busy&&!quality.compiling&&textureState.pending===0)pondReflections.update(camera.position,pondAppearanceKey());
    appearance.update(time/1000);
    if(prewarmFrameBudget){
      const warmState=walkingPrewarm.stats;
      if(!prewarmFrameBudget.shouldRender(time,camera,!warmState.blocked&&(warmState.active||warmState.scheduled||warmState.queued>0)))return;
    }
    const submitStart=performance.now();renderer.info.reset();
    if(shadowCasterPending&&!shadowRouteAudit.active&&!renderPreparation.busy){
      shadowCasterPending=false;sunShadows.invalidate();sunShadows.update(time,camera.position,sunOffset);
      document.body.dataset.shadowCasterAudit=JSON.stringify(shadowCasterCapture({scene,shadowCamera:sun.shadow.camera,render:renderWalkingFrame,label:object=>{
        const index=assembly.legacy.foliage.findIndex(source=>source.geometry===object.geometry);
        return index>=0?['forest trunks','sugi crowns','maple crowns','understory','bamboo culms','bamboo leaves'][index]:object.name||object.parent?.name||`geometry ${object.geometry.id}`;
      }}));
    }else{
      if(movementFrameAudit?.active)gpuSample?.begin(time);
      try{renderWalkingFrame();}finally{gpuSample?.end();}
      dissolve.afterRender();
    }
    showcase?.afterRender();const submitMs=performance.now()-submitStart;shadowRouteAudit?.afterRender(time,submitMs);recordRender(time,submitMs);
    // Frame diagnostics keep their audit cadence; ordinary visits skip them.
    if(telemetry.enabled){
      if(time-horizonAuditAt>1000){horizonAuditAt=time;document.body.dataset.architecturalSurfaces=JSON.stringify(assembly.architecturalSurfaces.stats);document.body.dataset.cityHorizon=JSON.stringify(cityHorizon.stats);document.body.dataset.worldAppearance=JSON.stringify(appearance.stats);document.body.dataset.skyAppearance=JSON.stringify(sky.stats);document.body.dataset.walkingPrewarm=JSON.stringify(walkingPrewarm.stats);document.body.dataset.sunShafts=JSON.stringify(sunShaftReport());if(query.get('gpuAudit')==='1')document.body.dataset.pipelineReadiness=JSON.stringify(quality.pipelineStats);if(renderBuildAudit){document.body.dataset.renderBuildAudit=JSON.stringify(renderBuildAudit.stats);document.body.dataset.frameStalls=JSON.stringify(frameStallAudit.stats);document.body.dataset.frameScheduling=JSON.stringify(frameSchedulingAudit.stats);document.body.dataset.backendWork=JSON.stringify(backendWorkAudit.stats);}}
      if(fareGates)document.body.dataset.fareGates=JSON.stringify(fareGates.state);
      if(jrGates)document.body.dataset.jrGates=JSON.stringify(jrGates.state);
      document.body.dataset.shinikeReflection=JSON.stringify(pondReflections.stats);
      if(assembly.keihanRail)document.body.dataset.jrCrossing=JSON.stringify(assembly.keihanRail.group.userData.crossingState);
      document.body.dataset.textureBindingRepairs=textureBindings.stats.repaired;
      if(allowFastTravel)document.body.dataset.sunShadowSchedule=JSON.stringify(sunShadows.stats);
      document.body.dataset.drawCalls=renderer.info.render.drawCalls??renderer.info.render.calls;
      document.body.dataset.camera=[camera.position.x,camera.position.y,camera.position.z].map(v=>v.toFixed(2)).join(',');
    }
    menu.update(time);journal.update(time);hud.update(time);audio.update(camera,$('light').value==='night',{commerce:commerceAudioSites,commercePaused:document.hidden||menu.active||photo.active||journal.active||(sectorPreparation.busy||qualityPending>0),gate:gateSource,gateState:gateAudio,arrival:arrival?.snapshot,rail:assembly.keihanRail,time:time/1000,paused:document.hidden||zen.active||menu.active||photo.active||journal.active||(sectorPreparation.busy||qualityPending>0),musicPaused:document.hidden||menu.active||photo.active||journal.active||(sectorPreparation.busy||qualityPending>0)});
    if(movementFrameAudit?.active)movementFrameAudit.afterRender(time,submitMs,Math.max(0,performance.now()-updateStart-submitMs),callbackEntryMs);

  }
  // Start the continuous loop only when the visitor enters. Reset the clock
  // so time spent looking at the cover cannot advance the train or physics.
  welcome.entered.then(()=>{lastTime=performance.now();requestAnimationFrame(animate);});
  // The window may change size while the scene is still loading, before this
  // listener exists. Match the current size once, then follow later changes,
  // including embedded panes that resize without a window resize event.
  let viewportKey='';
  const fitViewport=()=>{
    const key=`${innerWidth}x${innerHeight}@${devicePixelRatio}`;if(key===viewportKey)return;viewportKey=key;
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();walkingPrewarm.setRadius(Math.min(prewarmViewRadius(camera)+24,300));quality.resize();
  };
  addEventListener('resize',fitViewport);
  if(typeof ResizeObserver==='function')new ResizeObserver(fitViewport).observe(document.documentElement);
  fitViewport();
}catch(error){
  console.error(error);welcome.fail(`Could not start the walk. ${error.message} Reload the page to try again.`);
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
