import * as THREE from 'three';

const $=s=>document.querySelector(s), canvas=$('#world'), scene=new THREE.Scene();
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
const camera=new THREE.PerspectiveCamera(57,innerWidth/innerHeight,.1,900);camera.position.set(0,7,-12);
scene.background=new THREE.Color('#91acb2');scene.fog=new THREE.FogExp2('#91acb2',.0025);
const hemi=new THREE.HemisphereLight(0xd9f4f2,0x35413a,1.35);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe0b4,2.4);sun.position.set(-90,140,-30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-180;sun.shadow.camera.right=180;sun.shadow.camera.top=180;sun.shadow.camera.bottom=-180;sun.shadow.bias=-.0002;scene.add(sun);
const mat=(color,roughness=.82,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const M={asphalt:mat('#303a3a'),sidewalk:mat('#878b7f'),grass:mat('#61755a'),sand:mat('#c4ad80'),water:mat('#345d66',.28,.2),white:mat('#d9ded6'),yellow:mat('#dfb860'),dark:mat('#172323'),tire:mat('#171a1a'),skin:mat('#bd8968'),shirt:mat('#315953'),pants:mat('#252f35'),glass:mat('#8cb5b2',.18,.25),red:mat('#ad5144'),blue:mat('#417787'),green:mat('#507a61'),concrete:mat('#adb1a7')};
const boxGeo=new THREE.BoxGeometry(1,1,1), sphereGeo=new THREE.SphereGeometry(1,12,10), cylGeo=new THREE.CylinderGeometry(1,1,1,10);
function mesh(geo,material,parent,x=0,y=0,z=0,sx=1,sy=1,sz=1){const o=new THREE.Mesh(geo,material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function box(parent,x,y,z,sx,sy,sz,material){return mesh(boxGeo,material,parent,x,y,z,sx,sy,sz)}
const world=new THREE.Group();scene.add(world);
const floor=box(world,0,-.55,0,600,1,600,M.grass);floor.receiveShadow=true;
const buildings=[], obstacles=[], traffic=[], walkers=[], landmarks=[];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), rand=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
// City blocks, painted streets and illuminated avenues.
const roadSpan=44, roadWidth=12, cityLimit=198;
for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
 const x=i*roadSpan,z=j*roadSpan;
 box(world,x,-.035,z,roadWidth,.08,roadSpan-roadWidth,M.asphalt);box(world,x,-.034,z,roadSpan-roadWidth,.08,roadWidth,M.asphalt);
 box(world,x+roadWidth/2+.9,.02,z,1.8,.16,roadSpan-roadWidth,M.sidewalk);box(world,x-roadWidth/2-.9,.02,z,1.8,.16,roadSpan-roadWidth,M.sidewalk);
 box(world,x,.02,z+roadWidth/2+.9,roadSpan-roadWidth,.16,1.8,M.sidewalk);box(world,x,.02,z-roadWidth/2-.9,roadSpan-roadWidth,.16,1.8,M.sidewalk);
 // Dashed center lines
 for(let d=-15;d<=15;d+=6){box(world,x,.018,z+d,.13,.025,2.5,M.yellow);box(world,x+d,.018,z,2.5,.025,.13,M.yellow)}
}
// Coastal park and beach on the western edge.
box(world,-225,-.24,0,45,.34,460,M.sand);box(world,-253,-.3,0,90,.22,480,M.water);
for(let z=-175;z<=175;z+=14){const palm=new THREE.Group();palm.position.set(-204,.05,z);world.add(palm);mesh(cylGeo,mat('#756146'),palm,0,3,0,.32,3,.32);for(let a=0;a<6;a++){const leaf=mesh(boxGeo,mat('#54775a'),palm,Math.cos(a)*1.3,5.8,Math.sin(a)*1.3,2.5,.12,.42);leaf.rotation.y=-a*.8;leaf.rotation.z=Math.sin(a)*.15}landmarks.push({name:'VESPER BEACH',x:-205,z});}
// Mountains rise in the far northeast.
for(let n=0;n<24;n++){const x=rand(140,290),z=rand(-270,260),h=rand(24,75);mesh(new THREE.ConeGeometry(rand(16,34),h,6),mat(pick(['#54665d','#657263','#495c56'])),world,x,h/2-1,z,1,1,1);}
const facadeColors=['#737c78','#89918c','#a59783','#6e7f82','#b2a58e','#697772','#888a80','#63747a'];
const windowMats=[mat('#a9c5c1',.4,.14),mat('#32454a',.35,.25),mat('#b99665',.42,.1)];
function makeBuilding(x,z,w,d,h,kind='city'){
 const g=new THREE.Group();g.position.set(x,0,z);world.add(g);const color=mat(pick(facadeColors));
 box(g,0,h/2,0,w,h,d,color);
 // Roofline, ledges, and repeated recessed window bands.
 box(g,0,h+.15,0,w+.55,.3,d+.55,mat('#4d5a56'));
 const rows=Math.floor((h-3)/3.3), cols=Math.max(2,Math.floor(w/3.2));
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  const wx=-w/2+(c+.5)*w/cols, wy=2.2+r*3.25;
  if(wy>h-1)continue;
  const win=windowMats[(Math.random()<.13?2:Math.random()<.5?0:1)];
  box(g,wx,wy,d/2+.013,w/cols*.54,1.42,.035,win);box(g,wx,wy,-d/2-.013,w/cols*.54,1.42,.035,win);
  if(c%2===0){box(g,w/2+.013,wy,wx,.035,1.42,d/cols*.52,win);box(g,-w/2-.013,wy,wx,.035,1.42,d/cols*.52,win)}
 }
 const door=box(g,0,1.12,d/2+.04,1.25,2.24,.08,mat('#354a47'));
 const roofUnit=box(g,rand(-w*.2,w*.2),h+.65,rand(-d*.2,d*.2),rand(2,4),1,rand(2,4),mat('#66736e'));
 buildings.push({x,z,w,d,h,kind});obstacles.push({x,z,w:w*.48,d:d*.48});return g;
}
for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
 if(Math.abs(i)===4||Math.abs(j)===4)continue;
 const cx=i*roadSpan,cz=j*roadSpan;
 // Vary scale and density; central towers form a distinctive downtown skyline.
 const center=Math.abs(i)<=1&&Math.abs(j)<=1, count=center?2:Math.random()<.35?2:1;
 for(let n=0;n<count;n++){
  const w=rand(10,17),d=rand(10,17),x=cx+rand(-13,13),z=cz+rand(-13,13);
  const h=center?rand(28,82):Math.random()<.3?rand(18,35):rand(8,21);
  makeBuilding(x,z,w,d,h,center?'downtown':'neighborhood');
 }
}
// Street furniture, shade trees, and small neighborhood details.
const treeMats=[mat('#49694c'),mat('#557250'),mat('#718058')];
for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
 const x=i*roadSpan,z=j*roadSpan;
 for(let k=-1;k<=1;k+=2){const t=new THREE.Group();t.position.set(x+k*8,.05,z+rand(-13,13));world.add(t);mesh(cylGeo,mat('#64533d'),t,0,1.1,0,.18,1.2,.18);mesh(sphereGeo,pick(treeMats),t,0,2.4,0,1.25,1.5,1.25)}
 // Period street lamps
 for(const side of [-1,1]){const lx=x+side*8,lz=z+roadWidth/2+3;const lamp=new THREE.Group();lamp.position.set(lx,0,lz);world.add(lamp);mesh(cylGeo,mat('#303b39'),lamp,0,3,0,.09,3,.09);box(lamp,.55,5.8,0,1.2,.11,.16,mat('#374441'));const bulb=mesh(sphereGeo,mat('#ffe6b2'),lamp,1.05,5.75,0,.17,.1,.17);bulb.material.emissive=new THREE.Color('#ffcf7b');bulb.material.emissiveIntensity=.5;}
}
function sign(parent,text,x,y,z,color='#72dfc0',width=7){const plate=box(parent,x,y,z,width,.75,.18,mat('#152724',.45,.25));const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d');ctx.fillStyle='#152724';ctx.fillRect(0,0,512,96);ctx.fillStyle=color;ctx.font='bold 54px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,49);const tex=new THREE.CanvasTexture(c);const label=mesh(new THREE.PlaneGeometry(width*.94,.7),new THREE.MeshBasicMaterial({map:tex,transparent:true}),parent,x,y,z+.105);return plate}
function landmark(x,z,title,type,color){const g=new THREE.Group();g.position.set(x,0,z);world.add(g);box(g,0,.3,0,9,.55,7,mat('#343e3b'));box(g,0,2.8,-2.7,9,5,1.5,mat(color));sign(g,title,0,3.15,-1.92,'#a7ead1',8);box(g,0,.8,1.1,5,.22,3,mat('#687671'));landmarks.push({x,z,name:title,type,group:g});return g}
landmark(0,0,'VESPER MOTOR WORKS','garage','#3d514a');landmark(44,44,'ST. MERCY','hospital','#8d9a91');landmark(-44,44,'VESPER PD','police','#495c62');landmark(88,-44,'PACIFIC GALLERIA','mall','#70635b');landmark(0,88,'COASTLINE FUEL','gas','#82774f');landmark(132,88,'CITY AIRPORT','airport','#586866');
// A long runway and a hangar make the airport a destination rather than a map label.
box(world,150,-.02,120,85,.12,400,mat('#46504e'));for(let z=-58;z<300;z+=18)box(world,150,.055,z,1.3,.025,8,M.white);
const hangar=box(world,150,8,83,35,16,24,mat('#7b8780'));box(world,150,16,83,38,1,27,mat('#52615c'));sign(world,'VESPER INTERNATIONAL',150,14,70,'#d4e7d8',20);
landmarks.push({x:150,z:120,name:'VESPER INTERNATIONAL AIRPORT',type:'airport'});
// Park and waterfront boardwalk.
box(world,-165,-.06,45,52,.15,66,mat('#6f805f'));for(let i=0;i<18;i++){const x=rand(-185,-145),z=rand(20,70);mesh(cylGeo,mat('#64533d'),world,x,.8,z,.15,.9,.15);mesh(sphereGeo,pick(treeMats),world,x,2,z,1.3,1.6,1.3)}
for(let z=-35;z<120;z+=9)box(world,-215,.15,z,22,.3,.45,mat('#866e4c'));
const catalog=[
 {name:'SENTINEL GT',class:'SPORT COUPE',price:0,color:'#315b57',speed:155,accel:27},
 {name:'NOVA R8',class:'SUPERCAR',price:4800,color:'#a94e3e',speed:225,accel:37},
 {name:'TRAILBLAZER',class:'SUV',price:1800,color:'#827d64',speed:135,accel:20},
 {name:'MOTO VICE',class:'MOTORCYCLE',price:950,color:'#b68a4e',speed:175,accel:34},
 {name:'CITY HAULER',class:'TRUCK',price:2600,color:'#526c79',speed:110,accel:15},
 {name:'VCPD CRUISER',class:'POLICE',price:0,color:'#304b63',speed:165,accel:28}
];
function createCar(def,opts={}){
 const root=new THREE.Group();const shell=new THREE.Group();root.add(shell);const paint=mat(def.color,.34,.35), trim=mat('#1a2324',.38,.25), glass=mat('#789b9b',.2,.48),light=mat('#f5e3bb',.23,.1),tail=mat('#b94d40',.3,.15);
 const bike=def.class==='MOTORCYCLE',truck=def.class==='TRUCK',suv=def.class==='SUV',police=def.class==='POLICE';
 const len=truck?6.1:bike?3.5:4.5,wid=truck?2.35:bike?0.9:1.95;
 box(shell,0,bike?.63:.62,0,wid,.46,len,paint);
 if(!bike){box(shell,0,1.05,-.22,wid*.78,.68,len*.43,paint);box(shell,0,1.13,-.19,wid*.74,.49,len*.39,glass);box(shell,0,1.08,-.5,wid*.84,.08,.1,trim);}
 if(truck){box(shell,0,1.05,-1.8,2.15,.9,2.4,mat('#66736a'));box(shell,0,1.16,1.15,2.1,.5,2.4,paint)}
 if(bike){mesh(cylGeo,trim,shell,0,.63,-.93,.34,.38,.14);mesh(cylGeo,trim,shell,0,.63,.96,.34,.38,.14);box(shell,0,1.05,-.1,.48,.38,1.15,paint);box(shell,0,1.35,.25,.4,.3,.65,glass);box(shell,0,1.48,-.8,1.2,.08,.08,trim)}
 const wheels=[];const wheelX=wid*.52,wheelZ=truck?2.1:1.35;
 if(!bike)for(const x of [-wheelX,wheelX])for(const z of [-wheelZ,wheelZ]){const wh=mesh(cylGeo,M.tire,shell,x,.34,z,.38,.23,.38);wh.rotation.z=Math.PI/2;wheels.push(wh);mesh(cylGeo,mat('#777d77',.45,.5),shell,x,.34,z,.19,.24,.19).rotation.z=Math.PI/2}
 box(shell,0,.68,len*.49,.7,.18,.08,light);box(shell,-.48,.68,len*.49,.32,.18,.08,light);box(shell,.48,.68,len*.49,.32,.18,.08,light);
 box(shell,0,.65,-len*.49,.75,.18,.08,tail);box(shell,-.62,.65,-len*.49,.25,.2,.08,tail);box(shell,.62,.65,-len*.49,.25,.2,.08,tail);
 if(police){box(shell,0,1.52,-.1,1.15,.16,.33,mat('#e0e3da'));const siren=box(shell,0,1.63,-.1,.34,.1,.25,mat('#a54c43'));siren.material.emissive=new THREE.Color('#781b22');siren.userData.siren=true}
 root.userData={def,wheels,shell,paint,velocity:0,steer:0,ai:!!opts.ai,axis:opts.axis,dir:opts.dir||1,siren:false,length:len,width:wid};return root;
}
const player={pos:new THREE.Vector3(0,0,10),vel:new THREE.Vector3(),yaw:0,grounded:true,health:100,crouch:false};
function createPerson(color='#315953',npc=false){const g=new THREE.Group();const shirt=mat(color),pants=mat(npc?pick(['#3b4642','#303b48','#514a3c','#4b4347']):'#252f35'),skin=mat(pick(['#bd8968','#d3a079','#98664e','#e0b995']));const torso=box(g,0,1.18,0,.58,.78,.34,shirt);const head=mesh(sphereGeo,skin,g,0,1.78,0,.22,.26,.22);const arms=[];for(const s of [-1,1]){arms.push(box(g,s*.39,1.22,0,.18,.62,.2,shirt));box(g,s*.17,.47,0,.22,.72,.25,pants)}return {group:g,arms,torso,head,phase:rand(0,6),npc}}
const avatar=createPerson('#315953');avatar.group.position.copy(player.pos);world.add(avatar.group);
function makeTrafficCar(def,x,z,yaw,axis,dir){const c=createCar(def,{ai:true,axis,dir});c.position.set(x,.02,z);c.rotation.y=yaw;world.add(c);traffic.push(c);return c}
const trafficDefs=[catalog[0],catalog[2],catalog[0],catalog[5],catalog[3]];
for(let n=0;n<25;n++){
 const axis=Math.random()<.5?'x':'z',road=Math.round(rand(-4,4))*roadSpan,segment=Math.floor(rand(-4,4))*roadSpan+rand(-15,15),dir=Math.random()<.5?1:-1;
 const car=makeTrafficCar(pick(trafficDefs),axis==='x'?segment:road,axis==='z'?segment:road,axis==='x'?(dir>0?Math.PI/2:-Math.PI/2):(dir>0?0:Math.PI),axis,dir);car.userData.velocity=rand(7,13);
}
// Pedestrians keep to sidewalks, with varied clothes and distinct routes.
const npcColors=['#425d67','#ad7155','#586c50','#9a8a63','#695666','#7e9585','#b1a994'];
for(let n=0;n<28;n++){const p=createPerson(pick(npcColors),true);p.group.position.set(rand(-185,185),0,rand(-185,185));p.group.rotation.y=rand(0,Math.PI*2);world.add(p.group);walkers.push({...p,speed:rand(.45,1.05),dir:rand(0,Math.PI*2),talker:n%7===0})}
let playerCar=createCar(catalog[0]);playerCar.position.set(5,.02,-8);playerCar.rotation.y=0;world.add(playerCar);
const keys={},clock=new THREE.Clock();let activeCar=null,paused=false,gameTime=18.7,money=2450,quality='Medium',weather='clear',sensitivity=1,gameStarted=false,missionIndex=0,missionActive=false,selectedCar=0,interactionTarget=null,mouseDown=false,lastX=0,lastY=0,cameraYaw=0,cameraPitch=.14,toastTimer=0,missionGiver=null,activeSide=null;
const missions=[
 {title:'A LONG WAY HOME',text:'Find a ride and get to the waterfront.',x:-205,z:42,reward:250,complete:'Meet the coast at Vesper Beach.'},
 {title:'THE MIDNIGHT RUN',text:'A local racer needs a fast driver. Head to Pacific Galleria.',x:88,z:-44,reward:750,complete:'Make it to the Galleria.'},
 {title:'FUEL FOR THOUGHT',text:'Swing by Coastline Fuel. Your next lead is waiting.',x:0,z:88,reward:500,complete:'Pay a visit to the gas station.'},
 {title:'CITY OF SECOND CHANCES',text:'Check in with the folks at St. Mercy Hospital.',x:44,z:44,reward:900,complete:'Find St. Mercy Hospital.'}
];
const marker=new THREE.Group();world.add(marker);
const markerRing=mesh(new THREE.TorusGeometry(2.1,.1,8,36),mat('#efc778',.35,.25),marker,0,.16,0);markerRing.rotation.x=Math.PI/2;
const markerBeam=mesh(new THREE.CylinderGeometry(.12,.7,6,14,1,true),new THREE.MeshBasicMaterial({color:'#ebc778',transparent:true,opacity:.18,depthWrite:false}),marker,0,3.5,0);
const markerTop=mesh(new THREE.OctahedronGeometry(.55),new THREE.MeshBasicMaterial({color:'#ffe4a8'}),marker,0,5.8,0);const markerLight=new THREE.PointLight('#e9be70',2,15);markerLight.position.y=5;marker.add(markerLight);
const rainGeo=new THREE.BufferGeometry(),rainCount=700,rainPositions=new Float32Array(rainCount*3);for(let i=0;i<rainCount;i++){rainPositions[i*3]=rand(-90,90);rainPositions[i*3+1]=rand(0,65);rainPositions[i*3+2]=rand(-90,90)}rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPositions,3));const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:'#b4d7da',size:.13,transparent:true,opacity:.65}));rain.visible=false;scene.add(rain);
const signalLights=[];for(const [x,z] of [[0,44],[44,0],[-44,0],[0,-44]]){const g=new THREE.Group();g.position.set(x,0,z);world.add(g);box(g,roadWidth/2+1.4,2.4,0,.13,4.8,.13,mat('#35403d'));const head=box(g,roadWidth/2+1.4,4.45,0,.45,1,.35,mat('#222d2b'));const lamps=[];for(let k=0;k<3;k++){const bulb=mesh(sphereGeo,new THREE.MeshStandardMaterial({color:'#252b28',emissive:['#e94e43','#ecc45a','#64d39c'][k],emissiveIntensity:.15}),g,roadWidth/2+1.4,4.75-k*.3,.2,.13,.13,.08);lamps.push(bulb)}signalLights.push({x,z,lamps})}
function showToast(text){const t=$('#toast');t.textContent=text;t.classList.add('show');toastTimer=2.8}
function activeObjective(){return activeSide||missions[missionIndex%missions.length]}
function updateMissionUI(){const m=activeObjective();$('#missionTitle').textContent=m.title;$('#missionText').textContent=m.text;$('#missionDistance').textContent=missionActive?'Reach the marked location':'Explore the city';$('#missionCard').querySelector('.reward').textContent=`+$${m.reward}`;marker.position.set(m.x,0,m.z);marker.visible=missionActive}
function setMission(index){missionIndex=index;missionActive=true;updateMissionUI();showToast('NEW OBJECTIVE · '+activeObjective().title);}
function completeMission(){if(!missionActive)return;const m=activeObjective(),wasSide=!!activeSide;money+=m.reward;$('#money').textContent='$'+money.toLocaleString();missionActive=false;activeSide=null;updateMissionUI();showToast(`OBJECTIVE COMPLETE · +$${m.reward}`);$('#chapterName').textContent=(m.complete||'The city is yours').toUpperCase();$('#chapterToast').classList.remove('show');void $('#chapterToast').offsetWidth;$('#chapterToast').classList.add('show');if(!wasSide)setTimeout(()=>setMission((missionIndex+1)%missions.length),2600)}
function nearestInteraction(){let best=null,dist=Infinity;const p=activeCar?activeCar.position:player.pos;
 const carList=[playerCar,...traffic];if(!activeCar)for(const c of carList){const d=p.distanceTo(c.position);if(d<dist&&d<4.2){best={type:'car',obj:c,label:'Enter vehicle'};dist=d}}
 for(const l of landmarks){const d=Math.hypot(p.x-l.x,p.z-l.z);if(d<dist&&d<9){best={type:l.type==='garage'?'garage':'landmark',obj:l,label:l.type==='garage'?'Open garage':`Visit ${l.name}`};dist=d}}
 if(!activeCar)for(const n of walkers)if(n.talker){const d=p.distanceTo(n.group.position);if(d<dist&&d<3.5){best={type:'npc',obj:n,label:'Talk to local'};dist=d}}
 return best}
function doInteract(){if(activeCar){exitCar();return}const t=nearestInteraction();if(!t){showToast('NOTHING TO INTERACT WITH');return}
 if(t.type==='car'){activeCar=t.obj;avatar.group.visible=false;$('#drivingHud').classList.add('visible');$('#vehicleName').textContent=activeCar.userData.def.name;$('#hint').innerHTML='<kbd>E</kbd><span>Exit vehicle</span>';showToast('VEHICLE ACQUIRED · DRIVE SAFE');ensureAudio();return}
 if(t.type==='garage'){$('#garageModal').classList.remove('hidden');renderGarage();return}
 if(t.type==='npc'){missionGiver=t.obj;$('#npcMissionTitle').textContent='A FAVOR FOR A FRIEND.';$('#npcMissionBody').textContent=pick(['Could use a quick courier. Get this across town and I’ll make it worth your while.','There’s a street race brewing near the Galleria. You look like you can handle a wheel.','My friend at the hospital needs help. Take this lead and see what you can do.']);$('#npcReward').textContent='$'+(500+missionIndex*100);$('#missionModal').classList.remove('hidden');return}
 if(t.type==='landmark'){showToast(`${t.obj.name} · VESPER CITY`);return}}
function exitCar(){if(!activeCar)return;const forward=new THREE.Vector3(1.5,0,-1).applyAxisAngle(new THREE.Vector3(0,1,0),activeCar.rotation.y);player.pos.copy(activeCar.position).add(forward);player.pos.y=0;player.yaw=activeCar.rotation.y;avatar.group.position.copy(player.pos);avatar.group.visible=true;activeCar.userData.velocity*=.45;activeCar=null;$('#drivingHud').classList.remove('visible');$('#hint').innerHTML='<kbd>E</kbd><span>Enter vehicle</span>';showToast('ON FOOT · TAKE A LOOK AROUND')}
function renderGarage(){const list=$('#garageOptions');list.innerHTML='';catalog.forEach((car,i)=>{const owned=i===0||i===5||car.owned;const b=document.createElement('button');b.className='car-option'+(selectedCar===i?' selected':'');b.innerHTML=`<b>${car.name}<em>${owned?'OWNED':'$'+car.price.toLocaleString()}</em></b><small>${car.class} · ${car.speed} KM/H</small>`;b.onclick=()=>{selectedCar=i;$('#garageCarName').textContent=car.name;renderGarage()};list.append(b)});$('#buyBtn').innerHTML=(selectedCar===0||selectedCar===5||catalog[selectedCar].owned?'SELECT VEHICLE':'PURCHASE · $'+catalog[selectedCar].price.toLocaleString())+' <span>↗</span>'}
let audioCtx=null,engineOsc=null,engineGain=null;
function ensureAudio(){if(audioCtx)return;try{audioCtx=new AudioContext();engineOsc=audioCtx.createOscillator();engineGain=audioCtx.createGain();engineOsc.type='sawtooth';engineOsc.frequency.value=55;engineGain.gain.value=0;const filter=audioCtx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=350;engineOsc.connect(filter).connect(engineGain).connect(audioCtx.destination);engineOsc.start()}catch(e){}}
function setQuality(q){quality=q;const pixel={Low:.85,Medium:1.25,High:1.6,Ultra:2}[q];renderer.setPixelRatio(Math.min(devicePixelRatio,pixel));renderer.shadowMap.enabled=q==='High'||q==='Ultra';sun.shadow.mapSize.set(q==='Ultra'?2048:q==='High'?1536:1024,q==='Ultra'?2048:q==='High'?1536:1024);renderer.setSize(innerWidth,innerHeight);showToast(`GRAPHICS · ${q.toUpperCase()}`)}
function setWeather(w){weather=w;rain.visible=w==='rain';if(w==='rain'){scene.fog.density=.004;scene.background.set('#52656b');sun.intensity=.75;hemi.intensity=.9;$('#game .weather-icon').textContent='☂'}else if(w==='fog'){scene.fog.density=.006;scene.background.set('#9aaca9');sun.intensity=1.2;hemi.intensity=1.2;$('#game .weather-icon').textContent='≋'}else{scene.fog.density=.0025;$('#game .weather-icon').textContent='☀';updateLighting()}showToast(`FORECAST · ${w.toUpperCase()}`)}
function updateLighting(){const h=gameTime%24,day=Math.max(0,Math.sin((h-6)/12*Math.PI));sun.position.set(-90,40+day*120,-30);sun.intensity=.18+day*2.45;hemi.intensity=.25+day*1.15;renderer.toneMappingExposure=.72+day*.5;const bg=new THREE.Color().setHSL(.54,.17,.1+day*.51);scene.background=bg;scene.fog.color.copy(bg);scene.fog.density=weather==='fog'?.006:weather==='rain'?.004:.0025;scene.fog.color.copy(bg);const night=1-day;for(const l of world.children){if(l.type==='Group')for(const o of l.children)if(o.material?.emissive&&o.geometry===sphereGeo)o.material.emissiveIntensity=.35+night*1.5}}
function blocked(x,z,r=.7){for(const b of obstacles)if(Math.abs(x-b.x)<b.w+r&&Math.abs(z-b.z)<b.d+r)return true;return false}
function driveCar(car,dt){const u=car.userData,def=u.def;let accel=(keys.KeyW?1:0)-(keys.KeyS?1:0),steer=(keys.KeyA?1:0)-(keys.KeyD?1:0);if(keys.ArrowUp)accel=1;if(keys.ArrowDown)accel=-1;if(keys.ArrowLeft)steer=1;if(keys.ArrowRight)steer=-1;
 const max=def.speed/3.6;u.velocity+=accel*def.accel*dt;if(accel===0)u.velocity*=Math.pow(.985,dt*60);if(keys.Space)u.velocity*=Math.pow(.87,dt*60);u.velocity=clamp(u.velocity,-max*.3,max);
 const steerStrength=clamp(Math.abs(u.velocity)/7,0,1);car.rotation.y+=steer*dt*1.65*steerStrength*(u.velocity<0?-1:1);const dx=Math.sin(car.rotation.y)*u.velocity*dt,dz=Math.cos(car.rotation.y)*u.velocity*dt;let nx=car.position.x+dx,nz=car.position.z+dz;
 if(Math.abs(nx)>265||Math.abs(nz)>300){u.velocity*=.4}else if(blocked(nx,nz,1)){u.velocity*=-.18;player.health=Math.max(65,player.health-2);showToast('COLLISION · WATCH THE ROAD');}else{car.position.x=nx;car.position.z=nz}
 for(const wheel of u.wheels)wheel.rotation.x+=u.velocity*dt*1.5;
 const km=Math.abs(Math.round(u.velocity*3.6));$('#speed').textContent=String(km).padStart(3,'0');$('#gear').textContent=u.velocity<-.5?'R':km<2?'N':String(clamp(Math.floor(km/35)+1,1,6));$('#speedLine').style.height=clamp(km/def.speed*100,0,100)+'%';if(engineOsc){engineOsc.frequency.setTargetAtTime(48+km*.9+(accel>0?32:0),audioCtx.currentTime,.08);engineGain.gain.setTargetAtTime(.015+clamp(km/def.speed,0,1)*.06,audioCtx.currentTime,.1)}
}
function updatePlayer(dt){if(activeCar){driveCar(activeCar,dt);return}const run=keys.ShiftLeft||keys.ShiftRight,speed=keys.KeyC?2.1:run?6.4:3.6;player.crouch=!!keys.KeyC;
 const f=(keys.KeyW?1:0)-(keys.KeyS?1:0),s=(keys.KeyD?1:0)-(keys.KeyA?1:0);let dx=0,dz=0;
 if(f||s){const angle=cameraYaw;dx=(Math.sin(angle)*f+Math.cos(angle)*s);dz=(-Math.cos(angle)*f+Math.sin(angle)*s);const length=Math.hypot(dx,dz);dx=dx/length*speed*dt;dz=dz/length*speed*dt;player.yaw=Math.atan2(dx,dz);}
 const nx=player.pos.x+dx,nz=player.pos.z+dz;if(!blocked(nx,nz,.55)){player.pos.x=nx;player.pos.z=nz}
 if(keys.Space&&player.grounded){player.vel.y=6.3;player.grounded=false}player.vel.y-=17*dt;player.pos.y+=player.vel.y*dt;if(player.pos.y<0){player.pos.y=0;player.vel.y=0;player.grounded=true}
 avatar.group.position.set(player.pos.x,player.pos.y,player.pos.z);avatar.group.rotation.y=player.yaw;avatar.group.scale.y=player.crouch?.72:1;const moving=!!(f||s);avatar.arms.forEach((a,i)=>{a.rotation.x=moving?Math.sin(performance.now()*.012+i*Math.PI)*.7:0});avatar.group.position.y+=moving?Math.abs(Math.sin(performance.now()*.012))*.035:0;
}

// Input, camera, HUD, traffic, and frame loop.
const keyCodeMap={};
window.addEventListener('keydown',e=>{
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
 keys[e.code]=true;
 if(e.code==='KeyE'&&!e.repeat)doInteract();
 if(e.code==='Escape')togglePause();
});
window.addEventListener('keyup',e=>{keys[e.code]=false});

canvas.addEventListener('mousedown',e=>{mouseDown=true;lastX=e.clientX;lastY=e.clientY});
window.addEventListener('mouseup',()=>mouseDown=false);
window.addEventListener('mousemove',e=>{if(!mouseDown)return;cameraYaw-= (e.clientX-lastX)*.006*sensitivity;cameraPitch=clamp(cameraPitch+(e.clientY-lastY)*.004*sensitivity,-.55,.75);lastX=e.clientX;lastY=e.clientY});
canvas.addEventListener('touchstart',e=>{if(e.touches.length===1){mouseDown=true;lastX=e.touches[0].clientX;lastY=e.touches[0].clientY}}, {passive:true});
canvas.addEventListener('touchmove',e=>{if(!mouseDown||!e.touches.length)return;cameraYaw-=(e.touches[0].clientX-lastX)*.006*sensitivity;cameraPitch=clamp(cameraPitch+(e.touches[0].clientY-lastY)*.004*sensitivity,-.55,.75);lastX=e.touches[0].clientX;lastY=e.touches[0].clientY},{passive:true});
canvas.addEventListener('touchend',()=>mouseDown=false,{passive:true});

document.querySelectorAll('.touch-pad button').forEach(b=>{const code=b.dataset.key;const down=e=>{e.preventPrevent;keys[code]=true};const up=e=>{e.preventDefault?.();keys[code]=false};b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up)});
document.querySelectorAll('.touch-actions button').forEach(b=>{if(!b.dataset.key)return;const code=b.dataset.key;const down=e=>{e.preventDefault();keys[code]=true};const up=()=>keys[code]=false;b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up)});
$('#mobileInteract').addEventListener('click',doInteract);

function togglePause(force){paused=typeof force==='boolean'?force:!paused;$('#pauseModal').classList.toggle('hidden',!paused)}
$('#pauseBtn').addEventListener('click',()=>togglePause(true));
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>{b.closest('.modal-overlay')?.classList.add('hidden');paused=false}));
document.querySelectorAll('.menu-choice').forEach(b=>b.addEventListener('click',()=>{const page=b.dataset.page;if(page==='resume')togglePause(false);else if(page==='settings'){$('#pauseModal').classList.add('hidden');$('#settingsModal').classList.remove('hidden')}else if(page==='map')showToast('CITY GUIDE · EXPLORE ALL DISTRICTS')}));

$('#quality').addEventListener('change',e=>setQuality(e.target.value));
$('#timeSetting').addEventListener('change',e=>{gameTime=Number(e.target.value);updateLighting();showToast('TIME UPDATED')});
$('#weatherSetting').addEventListener('change',e=>setWeather(e.target.value));
$('#sensitivity').addEventListener('input',e=>sensitivity=Number(e.target.value));

$('#buyBtn').addEventListener('click',()=>{const car=catalog[selectedCar];if(!car.owned&&selectedCar!==0&&selectedCar!==5){if(money<car.price){showToast('NOT ENOUGH CASH');return}money-=car.price;car.owned=true;$('#money').textContent='$'+money.toLocaleString()}playerCar=catalog[selectedCar]===catalog[0]?playerCar:createCar(car);if(catalog[selectedCar]===catalog[0]){}else{playerCar.position.set(5,.02,-8);playerCar.rotation.y=0;world.add(playerCar)}activeCar=null;$('#garageModal').classList.add('hidden');showToast(car.name+' · SELECTED')});
$('#paintBtn').addEventListener('click',()=>{if(money<150){showToast('NOT ENOUGH CASH');return}money-=150;$('#money').textContent='$'+money.toLocaleString();showToast('PAINT UPDATED · CUSTOM COATING');const target=activeCar||playerCar;if(target.userData.paint)target.userData.paint.color.set(pick(['#315b57','#a94e3e','#d2b85f','#5d7891','#b0a897']))});
$('#acceptMission').addEventListener('click',()=>{if(!missionGiver)return;$('#missionModal').classList.add('hidden');activeSide={title:pick(['DELIVER THE GOODS','THE LONG WAY ROUND','HELP ON FOURTH']),text:'Head to the marked location and finish the job.',x:pick([88,-44,44,132]),z:pick([-44,44,88,120]),reward:Number($('#npcReward').textContent.replace(/[^0-9]/g,'')),complete:'Side job completed.'};missionActive=true;updateMissionUI();showToast('SIDE JOB ACCEPTED')});

function updateTraffic(dt){for(const car of traffic){const u=car.userData;if(u.axis==='x'){car.position.x+=u.dir*u.velocity*dt;if(Math.abs(car.position.x)>260)car.position.x=-u.dir*260}else{car.position.z+=u.dir*u.velocity*dt;if(Math.abs(car.position.z)>260)car.position.z=-u.dir*260}}
 for(const p of walkers){p.group.position.x+=Math.cos(p.dir)*p.speed*dt;p.group.position.z+=Math.sin(p.dir)*p.speed*dt;if(Math.abs(p.group.position.x)>190||Math.abs(p.group.position.z)>190||blocked(p.group.position.x,p.group.position.z,.4)){p.dir+=Math.PI*.7+rand(-.5,.5)}p.group.rotation.y=p.dir}}

function drawMinimap(){const m=$('#minimap'),ctx=m.getContext('2d');ctx.clearRect(0,0,220,220);ctx.fillStyle='rgba(10,23,24,.86)';ctx.fillRect(0,0,220,220);ctx.strokeStyle='rgba(183,220,209,.14)';ctx.lineWidth=1;for(let i=-5;i<=5;i++){ctx.beginPath();ctx.moveTo(110+i*18,0);ctx.lineTo(110+i*18,220);ctx.stroke();ctx.beginPath();ctx.moveTo(0,110+i*18);ctx.lineTo(220,110+i*18);ctx.stroke()}const p=activeCar?activeCar.position:player.pos;const sx=v=>110+(v-p.x)*.45,sz=v=>110+(v-p.z)*.45;ctx.strokeStyle='#efc778';ctx.lineWidth=2;ctx.beginPath();ctx.arc(sx(activeObjective().x),sz(activeObjective().z),7,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#71e0c0';ctx.beginPath();ctx.arc(110,110,5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#dce8e3';ctx.font='9px Arial';ctx.fillText('N',106,12)}

function updateCamera(dt){const p=activeCar?activeCar.position:player.pos;const distance=activeCar?9:6.8;const height=activeCar?5.2:3.6;const targetYaw=cameraYaw+(activeCar?activeCar.rotation.y:0);const desired=new THREE.Vector3(p.x-Math.sin(targetYaw)*distance,p.y+height+cameraPitch*5,p.z-Math.cos(targetYaw)*distance);camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(p.x,p.y+(activeCar?1.2:1.5),p.z)}

let lastMinimap=0;
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);if(!paused){updatePlayer(dt);updateTraffic(dt);updateCamera(dt);const p=activeCar?activeCar.position:player.pos;const obj=activeObjective();const distance=Math.round(Math.hypot(p.x-obj.x,p.z-obj.z));$('#missionDistance').textContent=missionActive?distance+' M TO OBJECTIVE':'Explore the city';if(missionActive&&distance<8)completeMission();interactionTarget=nearestInteraction();const hint=$('#hint');if(interactionTarget)hint.innerHTML=`<kbd>E</kbd><span>${interactionTarget.label}</span>`;else if(!activeCar)hint.innerHTML='<kbd></kbd><span>Explore</span>';const district=Math.abs(p.z)>90?'PACIFIC COAST':Math.abs(p.x)>120?'MOUNTAIN DISTRICT':p.x< -100?'VESPER BEACH':p.x>110?'AIRPORT QUARTER':p.z>130?'NORTH HEIGHTS':p.z< -100?'RIVERSIDE':'VESPER DOWNTOWN';$('#district').textContent=district;$('#locationName').textContent=district;gameTime=(gameTime+dt*.012)%24;const h=Math.floor(gameTime),m=Math.floor((gameTime-h)*60);$('#clock').textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('#toast').classList.remove('show')}if(performance.now()-lastMinimap>150){drawMinimap();lastMinimap=performance.now()}marker.rotation.y+=dt*.7;markerTop.rotation.y+=dt}if(weather==='rain'){const pos=rain.geometry.attributes.position;for(let i=1;i<pos.count;i+=3){pos.array[i]-=.9;if(pos.array[i]<0)pos.array[i]=65}pos.needsUpdate=true}renderer.render(scene,camera)}

setQuality('Medium');updateLighting();updateMissionUI();drawMinimap();animate();
