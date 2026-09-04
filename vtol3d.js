import * as THREE from 'three';
import {ColladaLoader} from './vendor/loaders/ColladaLoader.js';

const stage=document.getElementById('vtol3dStage');
const loading=document.getElementById('modelLoading');
if(stage){
  const scene=new THREE.Scene();
  scene.fog=new THREE.FogExp2(0x07131f,.026);
  const camera=new THREE.PerspectiveCamera(42,1,.1,200);
  camera.position.set(0,22,24);camera.lookAt(0,1,0);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  stage.dataset.renderer='webgl';
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;stage.prepend(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xbceeff,0x08121b,2.2));
  const sun=new THREE.DirectionalLight(0xffffff,2.8);sun.position.set(-8,18,10);sun.castShadow=true;scene.add(sun);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(45,34),new THREE.MeshStandardMaterial({color:0x091923,roughness:.92,metalness:.05,transparent:true,opacity:.94}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const grid=new THREE.GridHelper(45,30,0x287084,0x173443);grid.position.y=.015;scene.add(grid);
  const homeRing=new THREE.Mesh(new THREE.RingGeometry(.34,.43,32),new THREE.MeshBasicMaterial({color:0x43d39e,side:THREE.DoubleSide}));homeRing.rotation.x=-Math.PI/2;homeRing.position.set(-10.8,.03,-6.3);scene.add(homeRing);
  const vehicles=[],rotors=[],trails=[];
  const loader=new ColladaLoader();
  const base='./assets/standard_vtol/';

  Promise.all([loader.loadAsync(base+'x8_wing.dae'),loader.loadAsync(base+'x8_elevon_left.dae'),loader.loadAsync(base+'x8_elevon_right.dae'),loader.loadAsync(base+'iris_prop_ccw.dae')]).then(([wing,left,right,prop])=>{
    normalizePart(wing.scene,2.65);normalizePart(left.scene,.7);normalizePart(right.scene,.7);normalizePart(prop.scene,.43);
    for(let i=0;i<5;i++){
      const vehicle=new THREE.Group();vehicle.userData.id=i+1;
      const body=wing.scene.clone(true);tint(body,i===0?0x9ddfe7:0xc4d6da);body.rotation.x=-Math.PI/2;body.rotation.z=Math.PI/2;body.castShadow=true;vehicle.add(body);
      const elevonL=left.scene.clone(true),elevonR=right.scene.clone(true);tint(elevonL,0x1c6475);tint(elevonR,0x1c6475);elevonL.position.set(-.36,.01,.73);elevonR.position.set(.36,.01,.73);elevonL.rotation.x=elevonR.rotation.x=-Math.PI/2;vehicle.add(elevonL,elevonR);
      const boomMat=new THREE.MeshStandardMaterial({color:0x273c43,metalness:.6,roughness:.35});
      [-.52,.52].forEach(x=>{const boom=new THREE.Mesh(new THREE.BoxGeometry(.045,.045,1.68),boomMat);boom.position.set(x,.06,0);vehicle.add(boom)});
      [[-.52,.7],[-.52,-.7],[.52,.7],[.52,-.7]].forEach(([x,z],ri)=>{const motor=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.1,18),boomMat);motor.rotation.z=Math.PI/2;motor.position.set(x,.11,z);vehicle.add(motor);const rotor=prop.scene.clone(true);tint(rotor,ri%2?0x4ba9bb:0x36798a);rotor.scale.multiplyScalar(1.35);rotor.position.set(x,.18,z);rotor.rotation.x=-Math.PI/2;vehicle.add(rotor);rotors.push({mesh:rotor,vehicle})});
      const puller=prop.scene.clone(true);tint(puller,0x45b7c8);puller.scale.multiplyScalar(.9);puller.position.set(0,0,-1.45);puller.rotation.z=Math.PI/2;vehicle.add(puller);rotors.push({mesh:puller,vehicle,puller:true});
      vehicle.scale.setScalar(.85);scene.add(vehicle);vehicles.push(vehicle)
    }
    [0x38d7e6,0x748fff,0x4cd4a2,0xf0ad52,0xc77cff].forEach(color=>{const line=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color,transparent:true,opacity:.78}));scene.add(line);trails.push(line)});
    stage.dataset.ready='true';stage.querySelector('.css-vtol-fallback')?.remove();loading.style.display='none';
  }).catch(error=>{loading.textContent='三维模型加载失败：'+error.message;loading.style.color='#ff7b83'});

  function normalizePart(object,target){const box=new THREE.Box3().setFromObject(object),size=new THREE.Vector3();box.getSize(size);const max=Math.max(size.x,size.y,size.z)||1;object.scale.multiplyScalar(target/max);const next=new THREE.Box3().setFromObject(object),center=new THREE.Vector3();next.getCenter(center);object.position.sub(center)}
  function tint(object,color){object.traverse(o=>{if(o.isMesh){o.material=new THREE.MeshStandardMaterial({color,metalness:.28,roughness:.52,side:THREE.DoubleSide});o.castShadow=true;o.receiveShadow=true}})}
  function resize(){const w=stage.clientWidth||800,h=stage.clientHeight||520;if(renderer.domElement.width!==Math.floor(w*renderer.getPixelRatio())||renderer.domElement.height!==Math.floor(h*renderer.getPixelRatio())){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}}
  function animate(time){requestAnimationFrame(animate);resize();const state=window.wingOps3DState?.();if(state){vehicles.forEach((v,i)=>{const d=state.drones[i];if(!d)return;const tx=(d.x-50)*.27,tz=(d.y-50)*.2,ty=.45+d.alt*.038;v.position.lerp(new THREE.Vector3(tx,ty,tz),.13);v.rotation.y=THREE.MathUtils.degToRad(-d.heading);v.rotation.z=THREE.MathUtils.degToRad(-d.roll);v.rotation.x=THREE.MathUtils.degToRad(d.pitch);v.visible=state.view==='3d';const trail=trails[i];if(trail){trail.visible=state.view==='3d'&&state.showTracks;const points=(d.track||[]).map(p=>new THREE.Vector3((p.x-50)*.27,.45+p.alt*.038,(p.y-50)*.2));trail.geometry.dispose();trail.geometry=new THREE.BufferGeometry().setFromPoints(points)}});rotors.forEach(r=>{if(r.vehicle.visible){const d=state.drones[r.vehicle.userData.id-1],mc=d?.vehicleMode==='MC';r.mesh.rotation.y+=r.puller?(mc?.08:.65):(mc?.62:.06)}})}renderer.render(scene,camera)}
  animate(0);
}
