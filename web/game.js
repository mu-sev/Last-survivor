import * as THREE from 'three';

const root = document.querySelector('#game-root');
const status = document.querySelector('#status');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8aa9b9);
scene.fog = new THREE.Fog(0x8aa9b9, 38, 105);

const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, 0.1, 180);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9e8f0, 0x536348, 1.55));
const sun = new THREE.DirectionalLight(0xffedcf, 2.0);
sun.position.set(-18,28,14); sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-35; sun.shadow.camera.right=35; sun.shadow.camera.top=35; sun.shadow.camera.bottom=-35;
scene.add(sun);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(180,180), new THREE.MeshStandardMaterial({color:0x668b5e,roughness:1}));
ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
const grid = new THREE.GridHelper(180,60,0x78966c,0x78966c); grid.position.y=.012; grid.material.opacity=.13; grid.material.transparent=true; scene.add(grid);

const crateMat = new THREE.MeshStandardMaterial({color:0x916b48,roughness:.92});
const crateDark = new THREE.MeshStandardMaterial({color:0x64472f,roughness:1});
const obstacles=[];
const cratePositions=[[-6,-5],[5,-8],[9,3],[-10,6],[2,-14],[-3,13],[13,-12],[-14,-10],[16,8],[-18,1],[0,19],[20,-18]];
for(const [x,z] of cratePositions){
  const group=new THREE.Group();
  const box=new THREE.Mesh(new THREE.BoxGeometry(1.55,1.35,1.55),crateMat);
  box.position.y=.675; box.castShadow=true; box.receiveShadow=true; group.add(box);
  const band=new THREE.Mesh(new THREE.BoxGeometry(1.57,.09,1.57),crateDark);
  band.position.y=.7; group.add(band);
  group.position.set(x,0,z); scene.add(group); obstacles.push({x,z,r:.95});
}
// Low-poly trees around the playable clearing.
const trunkMat=new THREE.MeshStandardMaterial({color:0x594333});
const leafMat=new THREE.MeshStandardMaterial({color:0x355b3e,roughness:1});
for(let i=0;i<38;i++){
  const a=i/38*Math.PI*2, radius=26+(i%4)*3, x=Math.cos(a)*radius, z=Math.sin(a)*radius;
  const tree=new THREE.Group();
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.32,2.2,7),trunkMat); trunk.position.y=1.1; trunk.castShadow=true; tree.add(trunk);
  const crown=new THREE.Mesh(new THREE.ConeGeometry(1.45,3.5,7),leafMat); crown.position.y=3.35; crown.castShadow=true; tree.add(crown);
  tree.position.set(x,0,z); scene.add(tree);
}

const player=new THREE.Group();
const bodyMat=new THREE.MeshStandardMaterial({color:0xd8ded9,roughness:.75});
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.43,.88,5,10),bodyMat);
body.position.y=.88; body.castShadow=true; player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.27,12,10),new THREE.MeshStandardMaterial({color:0xb7c5c0}));
head.position.set(0,1.62,0); head.castShadow=true; player.add(head);
player.position.set(0,0,4); scene.add(player);

let yaw=0, pitch=-.19;
const move={x:0,y:0};
const keys={};
let lastTime=performance.now();
function cameraUpdate(){
  const distance=6.3;
  const target=new THREE.Vector3(player.position.x,player.position.y+1.35,player.position.z);
  const offset=new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch)*distance, -Math.sin(pitch)*distance, Math.cos(yaw)*Math.cos(pitch)*distance);
  camera.position.copy(target).add(offset);
  camera.lookAt(target);
}
cameraUpdate();

const joy=document.querySelector('#joystick'), stick=document.querySelector('#stick');
let joyPointer=null, lookPointer=null, lastLook={x:0,y:0};
function setStick(e){
  const r=joy.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
  let dx=e.clientX-cx,dy=e.clientY-cy; const max=38, len=Math.hypot(dx,dy);
  if(len>max){dx=dx/len*max;dy=dy/len*max}
  stick.style.transform=`translate(${dx}px,${dy}px)`;
  move.x=dx/max; move.y=dy/max;
}
joy.addEventListener('pointerdown',e=>{e.preventDefault();joyPointer=e.pointerId;joy.setPointerCapture(e.pointerId);setStick(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer){e.preventDefault();setStick(e)}});
function releaseJoy(e){if(e.pointerId===joyPointer){joyPointer=null;move.x=0;move.y=0;stick.style.transform='translate(0,0)'}}
joy.addEventListener('pointerup',releaseJoy);joy.addEventListener('pointercancel',releaseJoy);
renderer.domElement.addEventListener('pointerdown',e=>{if(e.clientX>innerWidth*.42){lookPointer=e.pointerId;lastLook={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId)}});
renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerId===lookPointer){const dx=e.clientX-lastLook.x,dy=e.clientY-lastLook.y; yaw-=dx*.006;pitch=THREE.MathUtils.clamp(pitch+dy*.004,-.62,.28);lastLook={x:e.clientX,y:e.clientY}}});
function endLook(e){if(e.pointerId===lookPointer)lookPointer=null}
renderer.domElement.addEventListener('pointerup',endLook);renderer.domElement.addEventListener('pointercancel',endLook);
addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);

function animate(now){
  requestAnimationFrame(animate);
  const dt=Math.min((now-lastTime)/1000,.04);lastTime=now;
  let ix=move.x, iy=move.y;
  if(keys.a||keys.arrowleft)ix-=1;if(keys.d||keys.arrowright)ix+=1;
  if(keys.w||keys.arrowup)iy-=1;if(keys.s||keys.arrowdown)iy+=1;
  const inputLen=Math.hypot(ix,iy);if(inputLen>1){ix/=inputLen;iy/=inputLen}
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const direction=right.multiplyScalar(ix).add(forward.multiplyScalar(-iy));
  if(direction.lengthSq()>.001){
    direction.normalize();
    const nextX=player.position.x+direction.x*5.1*dt, nextZ=player.position.z+direction.z*5.1*dt;
    const blocked=obstacles.some(o=>Math.hypot(nextX-o.x,nextZ-o.z)<o.r);
    if(!blocked){player.position.x=nextX;player.position.z=nextZ}
    player.rotation.y=Math.atan2(direction.x,direction.z);
  }
  cameraUpdate();
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))});
status.textContent='WORLD READY · TOUCH TO PLAY';
