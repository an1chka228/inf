
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $id = id => document.getElementById(id);
let panoRenderer, panoScene, panoCamera, panoSphere, objRenderer, objScene, objCamera, activeObject;
let panoYaw = 0, panoPitch = 0, panoDrag = null, objectDrag = null;
const palettes = {
 palace:{bg:'#17102f',horizon:'#4d327b',glow:'#d9b9ff',floor:'#20183d',stars:'#e9d8ff'},
 city:{bg:'#071629',horizon:'#174b67',glow:'#ff68d5',floor:'#101c32',stars:'#a2f4ff'},
 ocean:{bg:'#031b31',horizon:'#087c91',glow:'#75f6e4',floor:'#052d46',stars:'#a2fff4'},
 forest:{bg:'#071b19',horizon:'#245c48',glow:'#b8f59c',floor:'#10291f',stars:'#d6ffb6'},
 space:{bg:'#070a22',horizon:'#303b85',glow:'#9e9dff',floor:'#11152e',stars:'#e0dcff'},
 desert:{bg:'#2c1834',horizon:'#a65367',glow:'#ffc28c',floor:'#45233b',stars:'#ffe1b5'}
};
const names={palace:'Кришталевий палац',city:'Неонове місто',ocean:'Підводний світ',forest:'Зачарований ліс',space:'Космічна станція',desert:'Пустеля двох місяців'};
const moods={mystery:'Загадкова атмосфера приховує деталі на межі світла й тіні.',peace:'М’яке світло й плавні форми створюють спокійний простір.',magic:'У повітрі мерехтять частинки, ніби сама локація жива.',future:'Геометрія, світлові лінії та незвичайні конструкції створюють відчуття майбутнього.'};
const times={night:'Нічна палітра',sunset:'Теплі відтінки заходу сонця',dawn:'Холодне сяйво світанку',day:'Яскраве денне світло'};
function makePanoramaTexture(place,mood,time){
 const c=document.createElement('canvas');c.width=2048;c.height=1024;const x=c.getContext('2d');const p=palettes[place];
 const grad=x.createLinearGradient(0,0,0,1024);grad.addColorStop(0,p.bg);grad.addColorStop(.53,p.horizon);grad.addColorStop(1,p.floor);x.fillStyle=grad;x.fillRect(0,0,2048,1024);
 // horizon glow
 const glow=x.createRadialGradient(1024,520,20,1024,520,700);glow.addColorStop(0,p.glow+'88');glow.addColorStop(1,'transparent');x.fillStyle=glow;x.fillRect(0,0,2048,1024);
 // stars / floating lights
 for(let i=0;i<260;i++){let xx=Math.random()*2048, yy=Math.random()*650, r=Math.random()*2.5+.4;x.globalAlpha=Math.random()*.75+.15;x.fillStyle=p.stars;x.beginPath();x.arc(xx,yy,r,0,Math.PI*2);x.fill()}x.globalAlpha=1;
 // silhouettes around the panorama, seamless-ish repeated structures
 if(place==='city'||place==='space'){
  for(let i=0;i<34;i++){let xx=i*64-15,w=35+Math.random()*35,h=100+Math.random()*370;x.fillStyle=i%3===0?'#11152b':'#10172b';x.fillRect(xx,650-h,w,h);for(let yy=680-h;yy<640;yy+=28)for(let wx=xx+8;wx<xx+w-5;wx+=16){x.fillStyle=p.glow;x.globalAlpha=.25+Math.random()*.6;x.fillRect(wx,yy,6,9)}}
 }else if(place==='forest'){
  for(let i=0;i<65;i++){let xx=i*34-20,h=150+Math.random()*330;x.fillStyle='#071510';x.beginPath();x.moveTo(xx,690-h);x.lineTo(xx-34,690);x.lineTo(xx+35,690);x.fill();x.fillRect(xx-5,650-h,10,h)}
 }else if(place==='palace'){
  for(let i=0;i<11;i++){let xx=i*205+45;x.fillStyle='#17152e';x.fillRect(xx,390,85,420);x.beginPath();x.arc(xx+42,390,43,Math.PI,0);x.fill();x.strokeStyle=p.glow+'aa';x.lineWidth=3;x.strokeRect(xx+10,430,65,190)}
 }else if(place==='ocean'){
  for(let i=0;i<45;i++){let xx=Math.random()*2048,yy=350+Math.random()*400;x.strokeStyle=p.glow+'88';x.lineWidth=2;x.beginPath();x.moveTo(xx,yy);x.bezierCurveTo(xx-40,yy-50,xx+40,yy-80,xx,yy-130);x.stroke();x.fillStyle=p.glow+'77';x.beginPath();x.arc(xx,yy-130,5+Math.random()*8,0,Math.PI*2);x.fill()}
 }else{
  for(let i=0;i<7;i++){let xx=i*340+90;x.fillStyle='#20162b';x.beginPath();x.arc(xx,520,90,Math.PI,0);x.lineTo(xx+90,850);x.lineTo(xx-90,850);x.fill()}
 }
 // foreground floor
 x.fillStyle=p.floor;x.beginPath();x.moveTo(0,780);for(let i=0;i<=20;i++)x.lineTo(i*110,760+Math.sin(i*.8)*24);x.lineTo(2048,1024);x.lineTo(0,1024);x.fill();
 // time tint
 if(time==='sunset'){x.fillStyle='#ff936533';x.fillRect(0,0,2048,1024)}if(time==='dawn'){x.fillStyle='#8bbdff22';x.fillRect(0,0,2048,1024)}if(time==='day'){x.fillStyle='#fff1c022';x.fillRect(0,0,2048,1024)}
 // Atmosphere-specific architecture: each mood changes the actual scene.
 if(mood==='peace'){
   // calm layered water / horizon bands
   for(let j=0;j<9;j++){x.beginPath();x.strokeStyle=p.glow+(j%2?'28':'48');x.lineWidth=2;x.moveTo(0,610+j*28);for(let xx=0;xx<=2048;xx+=32)x.lineTo(xx,610+j*28+Math.sin(xx*.009+j*.7)*9);x.stroke()}
   const moon=x.createRadialGradient(1450,250,5,1450,250,125);moon.addColorStop(0,'#fff7d8cc');moon.addColorStop(1,'#fff7d800');x.fillStyle=moon;x.fillRect(1280,80,340,340);
 }else if(mood==='future'){
   // luminous grid, tall monoliths and connected nodes
   x.strokeStyle=p.glow+'65';x.lineWidth=2;
   for(let j=0;j<14;j++){x.beginPath();x.moveTo(j*170,0);x.lineTo(j*170,800);x.stroke()}
   for(let j=0;j<9;j++){x.beginPath();x.moveTo(0,430+j*42);x.lineTo(2048,430+j*42);x.stroke()}
   for(let j=0;j<18;j++){let xx=70+j*112,hh=100+(j%5)*54;x.fillStyle='#091326';x.fillRect(xx,690-hh,42,hh);x.strokeStyle=p.glow+'bb';x.strokeRect(xx,690-hh,42,hh);x.fillStyle=p.glow;x.fillRect(xx+17,680-hh,8,8)}
 }else if(mood==='mystery'){
   // fog layers, distant arches and mysterious floating lights
   for(let j=0;j<7;j++){let yy=390+j*58;let fog=x.createLinearGradient(0,yy,0,yy+80);fog.addColorStop(0,'#b8a8ff00');fog.addColorStop(.5,'#c9b7ff20');fog.addColorStop(1,'#b8a8ff00');x.fillStyle=fog;x.fillRect(0,yy,2048,90)}
   for(let j=0;j<8;j++){let xx=100+j*265;x.strokeStyle=p.glow+'99';x.lineWidth=5;x.beginPath();x.arc(xx,610,70,Math.PI,0);x.stroke();x.fillStyle=p.glow+'55';x.beginPath();x.arc(xx,610,7,0,Math.PI*2);x.fill()}
 }else if(mood==='magic'){
   // floating runic circles and drifting glowing motes
   for(let j=0;j<9;j++){let xx=110+j*225,yy=300+(j%3)*95;x.strokeStyle=p.glow+'70';x.lineWidth=2;x.beginPath();x.arc(xx,yy,28+(j%3)*12,0,Math.PI*2);x.stroke();x.beginPath();x.moveTo(xx-42,yy);x.lineTo(xx+42,yy);x.moveTo(xx,yy-42);x.lineTo(xx,yy+42);x.stroke();x.fillStyle=p.glow;x.beginPath();x.arc(xx,yy,4,0,Math.PI*2);x.fill()}
 }
 // mood particles
 if(mood==='magic'){for(let i=0;i<100;i++){x.fillStyle=p.glow;x.globalAlpha=Math.random()*.6;x.beginPath();x.arc(Math.random()*2048,Math.random()*1024,1+Math.random()*3,0,Math.PI*2);x.fill()}x.globalAlpha=1}

 x.globalAlpha=1;
 for(let i=0;i<180;i++){let xx=(i*113.7)%2048,yy=790+(i*29.3)%230;x.strokeStyle=p.glow+'22';x.beginPath();x.moveTo(xx,yy);x.lineTo(xx+20+(i%9)*8,yy);x.stroke()}
 for(let i=0;i<32;i++){let xx=i*64,yy=720+(i%4)*12;let g=x.createRadialGradient(xx,yy,0,xx,yy,55);g.addColorStop(0,p.glow+'55');g.addColorStop(1,'transparent');x.fillStyle=g;x.fillRect(xx-55,yy-55,110,110)}
 if(place==='forest'){for(let i=0;i<80;i++){let xx=i*26;x.strokeStyle='#315b4266';x.lineWidth=3;x.beginPath();x.moveTo(xx,700);x.quadraticCurveTo(xx+25,760,xx-25,850);x.stroke()}}
 if(place==='palace'){for(let i=0;i<10;i++){let xx=i*205+145;x.strokeStyle=p.glow+'99';x.lineWidth=3;x.beginPath();x.arc(xx,460,55,Math.PI,0);x.lineTo(xx+55,720);x.stroke()}}

 for(let j=0;j<14;j++){let xx=j*160,yy=180+(j%4)*120;let fog=x.createRadialGradient(xx,yy,0,xx,yy,180);fog.addColorStop(0,p.glow+'16');fog.addColorStop(1,'transparent');x.fillStyle=fog;x.fillRect(xx-180,yy-180,360,360)}
 for(let j=0;j<600;j++){let xx=(j*137.51)%2048,yy=800+(j*73.31)%224;x.fillStyle=j%2?'#ffffff09':'#00000012';x.fillRect(xx,yy,2+j%8,1)}
 if(place==='city'||place==='space'){for(let j=0;j<34;j++){let xx=j*64+10;x.strokeStyle=p.glow+'33';x.lineWidth=1;x.beginPath();x.moveTo(xx,650);x.lineTo(xx-15,780);x.stroke()}}
 const texture=new THREE.CanvasTexture(c);texture.anisotropy=4;return texture;
}
function initPano(){
 const canvas=$id('panoCanvas'),wrap=$id('panoWrap');
 panoRenderer=new THREE.WebGLRenderer({canvas,antialias:true});panoRenderer.setPixelRatio(Math.min(devicePixelRatio,2));
 panoScene=new THREE.Scene();panoCamera=new THREE.PerspectiveCamera(75,1,.1,100);panoCamera.position.set(0,0,0);
 const geo=new THREE.SphereGeometry(50,96,64);geo.scale(-1,1,1);
 panoSphere=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xffffff}));panoScene.add(panoSphere);
 const resize=()=>{let w=wrap.clientWidth,h=wrap.clientHeight;panoRenderer.setSize(w,h,false);panoCamera.aspect=w/h;panoCamera.updateProjectionMatrix()};new ResizeObserver(resize).observe(wrap);resize();
 let down=false,lastX=0,lastY=0;
 canvas.addEventListener('pointerdown',e=>{down=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!down)return;panoYaw-=(e.clientX-lastX)*.004;panoPitch=Math.max(-1.25,Math.min(1.25,panoPitch+(e.clientY-lastY)*.004));lastX=e.clientX;lastY=e.clientY});
 canvas.addEventListener('pointerup',()=>down=false);canvas.addEventListener('pointercancel',()=>down=false);
 function render(){requestAnimationFrame(render);panoCamera.rotation.order='YXZ';panoCamera.rotation.y=panoYaw;panoCamera.rotation.x=panoPitch;panoRenderer.render(panoScene,panoCamera)}render();
}
function makeObject(type){
 if(activeObject){objScene.remove(activeObject);activeObject.geometry?.dispose();activeObject.material?.dispose()}
 let geo,mat;
 const glow=new THREE.MeshStandardMaterial({color:0x9b83ff,metalness:.55,roughness:.2,emissive:0x30205f,emissiveIntensity:.6});
 if(type==='crystal'){geo=new THREE.OctahedronGeometry(1.25,0);mat=glow}
 else if(type==='planet'){geo=new THREE.SphereGeometry(1.25,48,32);mat=new THREE.MeshStandardMaterial({color:0x5f8bcb,roughness:.7,metalness:.15})}
 else if(type==='portal'){geo=new THREE.TorusGeometry(1.1,.22,24,100);mat=new THREE.MeshStandardMaterial({color:0xb98bff,metalness:.7,roughness:.18,emissive:0x543080,emissiveIntensity:1})}
 else{geo=new THREE.DodecahedronGeometry(1.25,1);mat=new THREE.MeshStandardMaterial({color:0xd6b77b,metalness:.8,roughness:.25,wireframe:false})}
 activeObject=new THREE.Mesh(geo,mat);objScene.add(activeObject);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.8,.018,8,100),new THREE.MeshBasicMaterial({color:0x8c79c9,transparent:true,opacity:.6}));ring.rotation.x=.8;activeObject.add(ring);
}
function initObject(){
 const canvas=$id('objectCanvas'),wrap=$id('objectWrap');objRenderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});objRenderer.setPixelRatio(Math.min(devicePixelRatio,2));
 objScene=new THREE.Scene();objCamera=new THREE.PerspectiveCamera(42,1,.1,100);objCamera.position.set(0,0,5.2);
 objScene.add(new THREE.AmbientLight(0xffffff,.9));let light=new THREE.PointLight(0xbda8ff,35);light.position.set(3,3,4);objScene.add(light);let light2=new THREE.PointLight(0x62cfff,18);light2.position.set(-3,-2,2);objScene.add(light2);
 makeObject('crystal');
 const resize=()=>{let w=wrap.clientWidth,h=wrap.clientHeight;objRenderer.setSize(w,h,false);objCamera.aspect=w/h;objCamera.updateProjectionMatrix()};new ResizeObserver(resize).observe(wrap);resize();
 let down=false,lx=0,ly=0,sx=0,sy=0;canvas.addEventListener('pointerdown',e=>{down=true;lx=sx=e.clientX;ly=sy=e.clientY;canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(!down||!activeObject)return;activeObject.rotation.y+=(e.clientX-lx)*.01;activeObject.rotation.x+=(e.clientY-ly)*.01;lx=e.clientX;ly=e.clientY});canvas.addEventListener('pointerup',()=>down=false);canvas.addEventListener('pointercancel',()=>down=false);
 function render(){requestAnimationFrame(render);if(activeObject)activeObject.rotation.y+=.002;objRenderer.render(objScene,objCamera)}render();
}
function generate(){
 const place=$id('labPlace').value,mood=$id('labMood').value,time=$id('labTime').value,obj=$id('labObject').value;
 const texture=makePanoramaTexture(place,mood,time);if(panoSphere.material.map)panoSphere.material.map.dispose();panoSphere.material.map=texture;panoSphere.material.needsUpdate=true;
 makeObject(obj);panoYaw=0;panoPitch=0;
 const objectNames={crystal:'Кристал пам’яті',planet:'Мініатюрна планета',portal:'Портал',artifact:'Стародавній артефакт'};
 $id('panoDescription').textContent=`${names[place]}. ${moods[mood]} ${times[time]}. Потягни мишею по панорамі, щоб оглянути простір на 360 градусів.`;
 $id('objectDescription').textContent=`${objectNames[obj]} — окрема 3D-модель. Обертай її мишею або пальцем, щоб розглянути форму з усіх боків.`;
 $id('labResultTitle').textContent=names[place]+' — створено!';
 $id('labResultText').textContent=`Твоя локація: ${moods[mood]} ${times[time]}. Усередині знайдено об’єкт «${objectNames[obj]}». Можеш змінити фільтри й створити нову версію світу.`;
 $id('labResult').classList.add('show');
}
window.generateImmersiveWorld=()=>{if(!panoRenderer)initAll();generate()};
window.randomImmersiveWorld=()=>{if(!panoRenderer)initAll();for(const id of ['labPlace','labMood','labTime','labObject']){let el=$id(id);el.selectedIndex=Math.floor(Math.random()*el.options.length)}generate()};
function initAll(){initPano();initObject();generate()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{try{initAll()}catch(e){console.error(e)}});else{try{initAll()}catch(e){console.error(e)}}
