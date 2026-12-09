import * as THREE from 'three';
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9bb4a1);scene.fog=new THREE.FogExp2(0x9bb4a1,.012);
const camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,500);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;document.body.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xddebd8,0x46533c,2));
const sun=new THREE.DirectionalLight(0xffe2b5,2.1);sun.position.set(-35,65,25);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mat=(color,roughness=1)=>new THREE.MeshStandardMaterial({color,roughness});
const groundMat=mat(0x536b45),trunkMat=mat(0x594735),leafMats=[mat(0x294c35),mat(0x365b3c),mat(0x426743)],rockMat=mat(0x777c70);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(260,260),groundMat);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const grid=new THREE.GridHelper(260,65,0x6e8057,0x65794f);grid.position.y=.015;grid.material.opacity=.13;grid.material.transparent=true;scene.add(grid);
function tree(x,z,s=1){const g=new THREE.Group();const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22*s,.34*s,2.7*s,7),trunkMat);trunk.position.y=1.35*s;trunk.castShadow=true;g.add(trunk);for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.ConeGeometry((1.45-i*.18)*s,2.5*s,7),leafMats[(Math.random()*3)|0]);crown.position.y=(3+i*.72)*s;crown.castShadow=true;g.add(crown)}g.position.set(x,0,z);scene.add(g)}
for(let i=0;i<155;i++){let x=(Math.random()-.5)*210,z=(Math.random()-.5)*210;if(Math.abs(x)<12&&Math.abs(z)<15)continue;tree(x,z,.75+Math.random()*.75)}
function rock(x,z,s){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),rockMat);m.position.set(x,s*.45,z);m.rotation.set(Math.random(),Math.random(),Math.random());m.castShadow=true;m.receiveShadow=true;scene.add(m)}
for(let i=0;i<32;i++)rock((Math.random()-.5)*180,(Math.random()-.5)*180,.5+Math.random()*1.5);
function cabin(x,z){const g=new THREE.Group();const walls=new THREE.Mesh(new THREE.BoxGeometry(9,4.5,7),mat(0x776b55));walls.position.y=2.25;walls.castShadow=true;walls.receiveShadow=true;g.add(walls);const roof=new THREE.Mesh(new THREE.ConeGeometry(6.4,3.2,4),mat(0x403c32));roof.rotation.y=Math.PI/4;roof.position.y=6;roof.scale.set(1,.65,.85);roof.castShadow=true;g.add(roof);const door=new THREE.Mesh(new THREE.BoxGeometry(1.5,2.7,.15),mat(0x332a21));door.position.set(0,1.35,3.58);g.add(door);g.position.set(x,0,z);scene.add(g)}cabin(15,-27);cabin(29,-35);
const path=new THREE.Mesh(new THREE.PlaneGeometry(9,95),mat(0x81785b));path.rotation.x=-Math.PI/2;path.position.set(19,.025,-68);scene.add(path);
const player=new THREE.Group();scene.add(player);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,1.05,4,8),mat(0x394b43));body.position.y=1.25;body.castShadow=true;player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.32,12,10),mat(0xb58b6d));head.position.y=2.18;head.castShadow=true;player.add(head);
const pack=new THREE.Mesh(new THREE.BoxGeometry(.65,.8,.32),mat(0x66533b));pack.position.set(0,1.35,-.48);player.add(pack);
const marker=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.05,12),mat(0xd9c887));marker.position.y=.08;player.add(marker);
let firstPerson=false,yaw=0,pitch=-.12,joyX=0,joyY=0,keys={},dragging=false,lastX=0,lastY=0;
const viewBtn=document.querySelector('#viewBtn'),viewLabel=document.querySelector('#viewLabel'),crosshair=document.querySelector('#crosshair');
function switchView(){firstPerson=!firstPerson;viewLabel.textContent=firstPerson?'منظور الشخص الأول':'منظور الشخص الثالث';viewBtn.textContent=firstPerson?'◉ منظور الشخص الأول':'◉ منظور الشخص الثالث';crosshair.style.display=firstPerson?'block':'none';}
viewBtn.addEventListener('click',switchView);
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='v')switchView()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const stick=document.querySelector('#stick'),knob=document.querySelector('#knob');let stickId=null;
stick.addEventListener('pointerdown',e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);moveStick(e)});stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e)});function moveStick(e){const r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),max=34,l=Math.hypot(dx,dy),f=Math.min(1,max/(l||1));joyX=dx*f/max;joyY=dy*f/max;knob.style.transform=`translate(${joyX*max}px,${joyY*max}px)`}function resetStick(){stickId=null;joyX=joyY=0;knob.style.transform='translate(0,0)'}stick.addEventListener('pointerup',resetStick);stick.addEventListener('pointercancel',resetStick);
renderer.domElement.addEventListener('pointerdown',e=>{if(e.clientX<innerWidth*.22&&e.clientY>innerHeight*.6)return;dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;yaw-=(e.clientX-lastX)*.004;pitch=Math.max(-.65,Math.min(.4,pitch+(e.clientY-lastY)*.003));lastX=e.clientX;lastY=e.clientY});renderer.domElement.addEventListener('pointerup',()=>dragging=false);renderer.domElement.addEventListener('pointercancel',()=>dragging=false);
document.querySelector('#interact').addEventListener('click',()=>showToast('لا توجد أشياء قريبة للتفاعل الآن'));
let toastTimer;function showToast(t){const el=document.querySelector('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2300)}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}addEventListener('resize',resize);
const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);const forward=-(joyY||((keys.w||keys.arrowup)?1:0)-((keys.s||keys.arrowdown)?1:0));const side=joyX||((keys.d||keys.arrowright)?1:0)-((keys.a||keys.arrowleft)?1:0);const speed=6;player.position.x+=(Math.sin(yaw)*forward+Math.cos(yaw)*side)*speed*dt;player.position.z+=(Math.cos(yaw)*forward-Math.sin(yaw)*side)*speed*dt;player.rotation.y=yaw;
const target=player.position.clone();if(firstPerson){camera.position.copy(target).add(new THREE.Vector3(0,2.05,0));const dir=new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));camera.lookAt(camera.position.clone().add(dir.multiplyScalar(12)))}else{const offset=new THREE.Vector3(Math.sin(yaw)*7,3.4+pitch*3,Math.cos(yaw)*7);camera.position.lerp(target.clone().add(offset),.12);camera.lookAt(target.clone().add(new THREE.Vector3(0,1.35,0)))}
document.querySelector('#energy').style.width=(95+Math.sin(performance.now()*.001)*5)+'%';renderer.render(scene,camera)}animate();
setTimeout(()=>{document.querySelector('#loading').classList.add('hide');showToast('بدأت رحلتك... استكشف الغابة!')},900);
