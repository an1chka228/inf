
// v6 — every world is now a manipulable, living scene.
(()=>{
 const $=s=>document.querySelector(s);
 const state={world:0,choice:0,emotion:'Цікавість',intensity:50,rotation:0,tilt:0,zoom:1,phase:0,universe:{color:50,chaos:35,time:60,life:50},labBound:false};
 const palettes={
  mind:{bg:'#080b20',a:'#9de8ff',b:'#a88cff',c:'#ffd18a'},
  city:{bg:'#071322',a:'#ff65cf',b:'#69dcff',c:'#f7bd79'},
  parallel:{bg:'#101025',a:'#a78bfa',b:'#72d7d4',c:'#ffb6a1'},
  archive:{bg:'#171326',a:'#d9bd85',b:'#a88cff',c:'#7bd6d1'},
  dream:{bg:'#0c1025',a:'#9ccaff',b:'#c6a5ff',c:'#ffc4d8'},
  universe:{bg:'#080b20',a:'#ffbd78',b:'#a78bfa',c:'#77e6e0'}
 };
 const labels=['ГАЛЕРЕЯ СВІДОМОСТІ','ПІСЛЯ ЗАХОДУ СОНЦЯ','ПАРАЛЕЛЬНІ СВІТИ','ЛЮДСЬКИЙ АРХІВ','ГОТЕЛЬ СНІВ','ОБЕРИ СВІЙ ВСЕСВІТ'];
 const scenes={
  0:{title:'Внутрішній ландшафт',hint:'ОБЕРТАЙ · ЗМІНЮЙ ІНТЕНСИВНІСТЬ'},
  1:{title:'Місто після опівночі',hint:'ДОСЛІДЖУЙ · НАТИСНИ НА ВІКНО'},
  3:{title:'Атлас альтернативних реальностей',hint:'ОБЕРТАЙ · НАТИСНИ НА ПОРТАЛ'},
  4:{title:'Зала артефактів',hint:'ОБЕРТАЙ · НАТИСНИ НА ПРЕДМЕТ'},
  5:{title:'Архітектура сну',hint:'ДОСЛІДЖУЙ · НАТИСНИ НА ДВЕРІ'},
  6:{title:'Твій створений всесвіт',hint:'ДОСЛІДЖУЙ · ЗМІНЮЙ ПАРАМЕТРИ'}
 };
 function stageMarkup(id){
  return `<div class="world-stage"><div class="stage-hud"><span id="stageTitle">${scenes[id].title}</span><span id="stageHint">${scenes[id].hint}</span></div><canvas id="worldSceneCanvas" aria-label="Інтерактивна сцена світу"></canvas><div class="stage-footer"><span id="stageCoords">ОГЛЯД 000°</span><span>ПЕРЕТЯГУЙ / НАТИСКАЙ</span></div></div><div class="stage-inspector" id="stageInspector">Перетягуй зображення, щоб оглянути простір. Натискай на сяйливі об’єкти.</div>`;
 }
 function controls(id){
  if(id===0)return `<div class="range-row"><label>Інтенсивність</label><output id="mval">50%</output></div><input id="mrange" type="range" min="0" max="100" value="50" oninput="mindUpdate()"><div class="controls">${['Спокій','Захоплення','Ностальгія','Цікавість','Тиша'].map((x,i)=>`<button class="choice ${i===3?'active':''}" onclick="setEmotion('${x}',this)">${x}</button>`).join('')}</div>`;
  if(id===1)return `<div class="controls">${['Дах','Кафе','Музика','Майстерня','Вікно з рослинами','Обсерваторія'].map((x,i)=>`<button class="choice" onclick="sceneChoose(${i})">${x}</button>`).join('')}</div>`;
  if(id===3)return `<div class="controls">${['Місто біля моря','Новий розділ','Смілива розмова','Невідома планета'].map((x,i)=>`<button class="choice" onclick="sceneChoose(${i})">${x}</button>`).join('')}</div>`;
  if(id===4)return `<div class="controls"><button class="choice" onclick="sceneChoose(0)">Годинник</button><button class="choice" onclick="sceneChoose(1)">Лист</button><button class="choice" onclick="sceneChoose(2)">Ключ</button><button class="choice" onclick="sceneChoose(3)">Скло</button><button class="choice" onclick="sceneChoose(4)">Скринька</button></div>`;
  if(id===5)return `<div class="controls">${['Хмарна кімната','Океанська кімната','Нескінченна бібліотека','Кімната зірок'].map((x,i)=>`<button class="choice" onclick="sceneChoose(${i})">${x}</button>`).join('')}</div>`;
  if(id===6)return `<div class="world-tools"><label>Колір</label><input id="uColor" type="range" min="0" max="100" value="50" oninput="universeUpdate()"><output id="uColorv">50</output></div><div class="world-tools"><label>Хаос</label><input id="uChaos" type="range" min="0" max="100" value="35" oninput="universeUpdate()"><output id="uChaosv">35</output></div><div class="world-tools"><label>Швидкість часу</label><input id="uTime" type="range" min="0" max="100" value="60" oninput="universeUpdate()"><output id="uTimev">60</output></div><div class="world-tools"><label>Життя світу</label><input id="uLife" type="range" min="0" max="100" value="50" oninput="universeUpdate()"><output id="uLifev">50</output></div><div class="controls"><button class="primary" onclick="universeUpdate()">ЗАКРІПИТИ ЦЕЙ ВСЕСВІТ ✦</button><button class="ghost" onclick="sceneChoose(5)">ВІДКРИТИ СЕКРЕТНЕ МІСЦЕ</button></div>`;
  return '';
 }
 const originals=window.openWorld;
 window.openWorld=function(i){
  if(i===2){originals(i);return}
  state.world=i;state.choice=0;state.rotation=0;state.tilt=0;state.zoom=1;
  originals(i);
  if([0,1,3,4,5,6].includes(i)){
   const play=$('#playarea');
   play.innerHTML=`${controls(i)}${stageMarkup(i)}<div class="result" id="worldResult">${i===0?'Обери емоцію та зміни інтенсивність — сцена перебудується просто на очах.':'Досліджуй простір: обертай його й натискай на сяйливі об’єкти.'}</div>`;
   bindScene();
   if(i===0)mindUpdate();
   if(i===6)universeUpdate();
  }
 };
 function bindScene(){
  const canvas=$('#worldSceneCanvas');if(!canvas)return;
  const ctx=canvas.getContext('2d');
  const resize=()=>{const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.floor(r.width*d));canvas.height=Math.max(1,Math.floor(r.height*d));drawScene()};
  let down=false,lx=0,ly=0,sx=0,sy=0;
  canvas.onpointerdown=e=>{down=true;lx=sx=e.clientX;ly=sy=e.clientY;canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(!down)return;state.rotation+=(e.clientX-lx)*.008;state.tilt=Math.max(-.7,Math.min(.7,state.tilt+(e.clientY-ly)*.006));lx=e.clientX;ly=e.clientY;drawScene();$('#stageCoords').textContent='ОГЛЯД '+String(Math.round(((state.rotation*180/Math.PI)%360+360)%360).padStart(3,'0'))+'°'};
  canvas.onpointerup=e=>{if(!down)return;down=false;const r=canvas.getBoundingClientRect();if(Math.hypot(e.clientX-sx,e.clientY-sy)<6)hitTest((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)};
  canvas.onpointercancel=()=>down=false;
  if(window.__worldResize)window.__worldResize.disconnect();
  window.__worldResize=new ResizeObserver(resize);window.__worldResize.observe(canvas);resize();
  function frame(){if(!$('#modal')?.classList.contains('open')||state.world===2)return;state.phase+=.012;drawScene();window.__worldRAF=requestAnimationFrame(frame)}
  if(window.__worldRAF)cancelAnimationFrame(window.__worldRAF);frame();
  function drawScene(){
   const w=canvas.width,h=canvas.height,d=Math.min(devicePixelRatio||1,2);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
   const id=state.world,p=palettes[id===0?'mind':id===1?'city':id===3?'parallel':id===4?'archive':id===5?'dream':'universe'];
   const v=id===0?state.intensity:id===6?+($('#uChaos')?.value||35):55;
   const shift=state.rotation*70;
   const grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,p.bg);grad.addColorStop(.55,id===1?'#172747':id===5?'#25214d':'#25213d');grad.addColorStop(1,'#080914');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
   const glow=(x,y,r,color,alpha=1)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+(alpha>.7?'aa':'66'));g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)};
   // star / dust field reacts to selected intensity and world traits
   const n=70+Math.floor(v*1.2);
   for(let i=0;i<n;i++){let x=((i*97.13+shift* (i%2?1:-1))%(w+80)+w+80)%(w+80)-40,y=(i*53.71)%h;let r=.7+(i%4)*.45;ctx.globalAlpha=.25+.55*(.5+.5*Math.sin(state.phase+i));ctx.fillStyle=i%3===0?p.c:p.a;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
   if(id===0){
    const e=state.emotion,amp=.25+v/100*1.25,cx=w/2+Math.sin(state.rotation)*w*.12,cy=h*.49;
    const pal=e==='Захоплення'?[p.c,'#ff719e','#fff0a8']:e==='Ностальгія'?['#df9b78','#9b79b8','#e9c8a2']:e==='Тиша'?['#c6d4f5','#93a7c9','#eef0ff']:e==='Спокій'?['#8bd9d0','#537fbd','#b4d9e8']:[p.a,p.b,p.c];
    pal.forEach((col,k)=>glow(cx+Math.cos(state.phase*.3+k*2)*w*.12,cy+Math.sin(state.phase*.4+k)*h*.12,(55+v*1.3)*(1+k*.25),col,amp));
    for(let k=0;k<12;k++){ctx.beginPath();for(let a=0;a<=Math.PI*2+.02;a+=.025){let rr=(38+k*8)*amp*(1+Math.sin(a*(3+k%4)+state.phase*(e==='Захоплення'?2:.4)+k)*(.04+v/900));let x=cx+Math.cos(a)*rr*1.3,y=cy+Math.sin(a)*rr*.65;if(!a)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.closePath();ctx.strokeStyle=pal[k%3]+(k===0?'dd':'55');ctx.lineWidth=k===0?2.5:1;ctx.stroke()}
    for(let i=0;i<25+v;i++){let a=i*2.399+state.phase*(e==='Захоплення'?1.6:.35),r=40+(i%17)*5+v*.5;ctx.fillStyle=pal[i%3];ctx.globalAlpha=.4+.5*Math.sin(state.phase+i);ctx.beginPath();ctx.arc(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.6,1.2+(v/100),0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;

   }else{
    const W=1000,H=560;
    ctx.save();ctx.scale(w/W,h/H);
    const q=ctx, t=state.phase, n=state.choice, pan=Math.sin(state.rotation)*65, tilt=state.tilt*35;
    const R=(i)=>{let z=Math.sin(i*127.1+311.7)*43758.5453;return z-Math.floor(z)};
    const C=(x,y,r,a,b)=>{let g=q.createRadialGradient(x-r*.36,y-r*.4,r*.04,x,y,r);g.addColorStop(0,a);g.addColorStop(.68,b);g.addColorStop(1,'#080c1d');q.fillStyle=g;q.beginPath();q.arc(x,y,r,0,7);q.fill();if(r>24){q.save();q.clip();for(let j=0;j<35;j++){let yy=y-r+2*r*R(j+Math.floor(x));q.strokeStyle=j%2?'#ffffff0c':'#080a1918';q.lineWidth=1+R(j+4)*r*.06;q.beginPath();q.moveTo(x-r,yy);q.bezierCurveTo(x-r*.3,yy-r*.14,x+r*.3,yy+r*.12,x+r,yy-r*.06);q.stroke()}q.restore();q.strokeStyle='#c6e4ff30';q.lineWidth=1;q.beginPath();q.arc(x,y,r-.5,3.5,5.6);q.stroke()}};
    const L=(a,b,c,d,color,width=1)=>{q.strokeStyle=color;q.lineWidth=width;q.beginPath();q.moveTo(a,b);q.lineTo(c,d);q.stroke()};
    const P=(pts,color)=>{q.fillStyle=color;q.beginPath();pts.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();q.fill()};
    const G=(x,y,r,color)=>{let g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2)};
    const sky=(a,b)=>{let g=q.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(.65,b);g.addColorStop(1,a);q.fillStyle=g;q.fillRect(0,0,W,H);for(let i=0;i<24;i++)G(R(i+1000)*W,R(i+1100)*H*.65,90+R(i+1200)*170,i%2?'#b9b7ff0c':'#ffb5aa0b');for(let i=0;i<360;i++){let xx=R(i+800)*W,yy=R(i+400)*350,r=.4+R(i+20)*1.6;q.fillStyle=`rgba(230,235,255,${.12+R(i)*.55+.1*Math.sin(t+i)})`;q.fillRect(xx,yy,r,r);if(i%37===0){G(xx,yy,9,'#c6dfff44');L(xx-4,yy,xx+4,yy,'#e8f0ff55');L(xx,yy-4,xx,yy+4,'#e8f0ff55')}}};
    const mountain=(base,color,seed)=>{let pts=[[0,H]];for(let i=0;i<=40;i++)pts.push([i*25,base-R(i+seed)*75+Math.sin(i*.3)*40]);pts.push([W,H]);P(pts,color)};
    const floor=(y,color)=>{let g=q.createLinearGradient(0,y,0,H);g.addColorStop(0,color);g.addColorStop(1,'#090b16');q.fillStyle=g;q.fillRect(0,y,W,H-y);for(let i=-10;i<20;i++)L(500,y,i*100,H,'#a9b8db22');for(let j=1;j<14;j++){let yy=y+(H-y)*(j/14)**2;L(0,yy,W,yy,'#a9b8db22');L(0,yy+1,W,yy+1,'#00000033')}for(let i=0;i<95;i++){let xx=R(i+3000)*W,yy=y+R(i+3100)*(H-y);L(xx,yy,xx+5+R(i)*20,yy,'#ffffff0c')}G(500,y+20,180,'#b8c6ff16')};
    const building=(x,y,bw,bh,col,accent,seed)=>{let g=q.createLinearGradient(x,y,x+bw,y);g.addColorStop(0,'#090e1c');g.addColorStop(.3,col);g.addColorStop(.8,col);g.addColorStop(1,'#10121f');q.fillStyle=g;q.fillRect(x,y,bw,bh);P([[x+bw,y],[x+bw+14,y-12],[x+bw+14,y+bh],[x+bw,y+bh]],'#090d1c');P([[x,y],[x+14,y-12],[x+bw+14,y-12],[x+bw,y]],'#424b60');L(x,y,x+bw,y,accent,1);for(let a=8;a<bw-6;a+=12){L(x+a-3,y,x+a-3,y+bh,'#a0b2d311');for(let b=12;b<bh-6;b+=17){let lit=R(a*13+b+seed)>.37;q.fillStyle='#080b16';q.fillRect(x+a-1,y+b-1,7,10);q.fillStyle=lit?accent:'#26334b';q.globalAlpha=.25+R(a+b)*.65;q.fillRect(x+a,y+b,5,8);q.globalAlpha=1;if(lit){L(x+a,y+b+4,x+a+5,y+b+4,'#14152266');if((a+b)%7===0)G(x+a+2,y+b+4,8,accent+'22')}}}if(bh>150){L(x+bw*.6,y-12,x+bw*.6,y-30,'#8793ac');G(x+bw*.6,y-30,6,'#ff777799')}};
    const city=(base,accent)=>{for(let layer=0;layer<3;layer++)for(let i=0;i<23;i++){let bw=34+R(i+layer*71)*48,bh=40+R(i+layer*31)*160+layer*25,x=i*49-60+pan*(layer+1)*.4;building(x,base-bh,bw,bh,['#242c49','#171d35','#101525'][layer],accent,i+layer*200)}};
    const arch=(x,y,r,col)=>{q.strokeStyle=col;q.lineWidth=8;q.beginPath();q.arc(x,y,r,Math.PI,0);q.lineTo(x+r,480);q.moveTo(x-r,y);q.lineTo(x-r,480);q.stroke()};
    const tree=(x,y,size,seed)=>{q.save();q.translate(x,y);let bark=q.createLinearGradient(-size*.05,0,size*.05,0);bark.addColorStop(0,'#172b25');bark.addColorStop(.5,'#80634d');bark.addColorStop(1,'#283b2c');q.strokeStyle=bark;q.lineWidth=size*.065;q.beginPath();q.moveTo(0,0);q.bezierCurveTo(-size*.07,-size*.35,size*.05,-size*.7,0,-size);q.stroke();for(let j=0;j<22;j++){let h=.2+R(seed+j)*.75,side=j%2?1:-1,bx=side*size*(.12+R(seed+j+30)*.22),by=-size*h;q.strokeStyle='#58745a';q.lineWidth=2;q.beginPath();q.moveTo(0,by+size*.13);q.quadraticCurveTo(bx*.4,by,bx,by-size*.09);q.stroke();for(let k=0;k<8;k++){let xx=bx+(R(seed+j*8+k)-.5)*size*.22,yy=by-size*.09+(R(seed+j*8+k+400)-.5)*size*.18;q.save();q.translate(xx+Math.sin(t*2+j*.7+k*.3)*size*.012,yy+Math.cos(t*1.5+k)*size*.006);q.rotate(R(j*8+k)*6.28+Math.sin(t*2+j+k*.2)*.23);let g=q.createLinearGradient(0,-10,0,10);g.addColorStop(0,'#a4c98a');g.addColorStop(.5,'#467e54');g.addColorStop(1,'#193c30');q.fillStyle=g;q.beginPath();q.ellipse(0,0,size*.048,size*.019,0,0,7);q.fill();q.restore()}}q.restore()};
    if(id===1){
      sky(['#071125','#190b29','#28182b','#111c2c','#081a29','#080d24'][n%6],'#35415a');
      if(n===0){G(730,125,140,'#9cbfff66');C(730,125,35,'#fff7db','#8296c5');city(440,'#ffc88a');floor(455,'#141d30');for(let i=0;i<12;i++)L(i*90,450,i*90,390,'#52647d',4);L(0,390,1000,390,'#78849b',5)}
      if(n===1){city(380,'#ff72b8');floor(340,'#181522');for(let i=0;i<6;i++){let x=70+i*170;G(x,150,95,'#ffc18566');L(x,0,x,140,'#b49a82',2);C(x,145,18,'#fff1bf','#a96645');q.fillStyle='#553547';q.fillRect(x-55,350,110,13);L(x,360,x,460,'#78534e',8);C(x,335,10,'#fff4df','#bd8d75')}}
      if(n===2){floor(370,'#14132b');for(let i=0;i<9;i++){let x=80+i*105;G(x,260,100,'#d15cff44');for(let j=0;j<20;j++){let bh=20+80*Math.abs(Math.sin(t*3+i+j*.4));q.fillStyle=`hsl(${260+i*13},80%,65%)`;q.fillRect(x+j*4-40,350-bh,2,bh)}}C(500,240,105,'#57516e','#11101f');for(let i=0;i<9;i++){q.strokeStyle='#b4a5de55';q.beginPath();q.arc(500,240,20+i*9,0,7);q.stroke()}C(500,240,15,'#f6b7d7','#783e87')}
      if(n===3){floor(380,'#20232b');for(let i=0;i<5;i++){let x=100+i*200;arch(x,220,80,'#515969');G(x,210,90,'#70dfff55');for(let j=0;j<5;j++){q.strokeStyle='#7ca6ba';q.beginPath();q.arc(x,250,15+j*9,t+j,t+j+4);q.stroke()}}}
      if(n===4){city(400,'#ffcf9b');floor(420,'#24332e');for(let i=0;i<9;i++)tree(i*130+pan,470,180+R(i)*100,i*40);G(500,180,180,'#80f6ad44')}
      if(n===5){mountain(400,'#141b31',10);floor(430,'#111728');C(500,360,180,'#7584b0','#1b233c');q.fillStyle='#101728';q.fillRect(320,360,360,140);let ax=500+Math.cos(t*.65)*150,ay=350-Math.sin(t*.65)*150;L(500,350,ax,ay,'#9faed0',24);C(ax,ay,30,'#a6ddff','#25364d');for(let i=0;i<15;i++)L(R(i)*1000,R(i+4)*180,R(i+1)*1000,R(i+5)*180,'#aabfff22')}
    }else if(id===3){
      sky(['#102f46','#24193e','#163d35','#130d32'][n%4],'#725a85');
      if(n===0){city(330,'#b5eaff');for(let i=0;i<70;i++)L(0,340+i*3,W,340+i*3+Math.sin(t+i)*8,'#80bfe933');G(720,130,100,'#ffe2b877')}
      if(n===1){for(let i=0;i<8;i++){let x=80+i*130+pan,y=240+Math.sin(t+i)*12;P([[x-85,y],[x+85,y],[x+30,y+100],[x-30,y+100]],'#282943');building(x-40,y-90,80,90,'#3d4265','#ffe2a6',i);G(x,y,90,'#bcaaff44')}mountain(510,'#433a60',15)}
      if(n===2){mountain(430,'#132f33',4);for(let i=0;i<13;i++)tree(i*85+pan,550,200+R(i)*200,i*12);for(let i=0;i<80;i++)G(R(i)*1000,(R(i+10)*500+t*12)%500,8,'#adffb288')}
      if(n===3){C(740,145,115,'#f7d4ad','#825ca4');C(180,90,40,'#c4e9ff','#5a78a9');mountain(420,'#35274c',2);for(let i=0;i<13;i++){let x=i*90+pan;P([[x-35,550],[x,300+R(i)*130],[x+45,550]],'#685e9a');L(x,300+R(i)*130,x+10,550,'#c9eaff',2)}}

      if(n===3){let ux=500+Math.sin(t*.65)*380,uy=110+Math.sin(t*1.3)*25; q.save();q.translate(ux,uy);G(0,5,55,'#8deaff55');q.fillStyle='#89b8cb';q.beginPath();q.ellipse(0,0,34,9,0,0,7);q.fill();C(0,-8,12,'#d9ffff','#3a7c9d');q.fillStyle='#314c6b';q.beginPath();q.ellipse(0,4,32,6,0,0,7);q.fill();for(let j=0;j<7;j++){let lx=-24+j*8;G(lx,5,7,`hsla(${160+j*18},90%,70%,${.4+.4*Math.sin(t*4+j)})`);q.fillStyle='#c9fff2';q.fillRect(lx,4,3,2)}q.restore()}
    }else if(id===4){
      sky('#151222','#4c3b50');floor(380,'#30283b');
      for(let i=0;i<7;i++)arch(80+i*140+pan,180,65,'#8b7790');
      for(let i=0;i<5;i++){let x=100+i*200+pan,y=300;G(x,y,100,'#d8b5ff33');q.fillStyle='#65536c';q.fillRect(x-65,390,130,80);q.strokeStyle='#d9c8ec88';q.strokeRect(x-65,180,130,210);q.fillStyle='#f2d4a8';q.font='12px monospace';q.fillText('АРХІВ / 0'+(i+1),x-52,420)}
      const x=500+pan,y=285+Math.sin(t)*5;G(x,y,130,'#ffe4a855');
      if(n===0){C(x,y,65,'#e9d7b4','#7e624b');for(let i=0;i<12;i++)L(x+Math.cos(i*.524)*49,y+Math.sin(i*.524)*49,x+Math.cos(i*.524)*57,y+Math.sin(i*.524)*57,'#392b36',3);L(x,y,x+Math.sin(t)*40,y-Math.cos(t)*40,'#392b36',4)}
      if(n===1){P([[x-75,y-45],[x+75,y-45],[x+75,y+45],[x-75,y+45]],'#e6caa2');L(x-75,y-45,x,y+10,'#8f6e59',2);L(x+75,y-45,x,y+10,'#8f6e59',2);C(x,y+10,12,'#c9757c','#752c4c')}
      if(n===2){q.strokeStyle='#e8c184';q.lineWidth=15;q.beginPath();q.arc(x-35,y,30,0,7);q.stroke();L(x-5,y,x+80,y,'#e8c184',14);L(x+65,y,x+65,y+25,'#e8c184',12)}
      if(n===3){P([[x,y-85],[x+65,y-15],[x+15,y+85],[x-65,y+10]],'#67a7ce');P([[x,y-85],[x+15,y+85],[x-65,y+10]],'#b1e9f4');L(x,y-85,x+15,y+85,'#fff',2)}

      if(n===4){let open=window.v9BoxOpen?1:0;const k=window.v9BoxLift=(window.v9BoxLift||0)+(open-(window.v9BoxLift||0))*.055;
       let bg=q.createLinearGradient(x-95,y,x+95,y+75);bg.addColorStop(0,'#492b48');bg.addColorStop(.5,'#a46c92');bg.addColorStop(1,'#51334f');q.fillStyle=bg;q.fillRect(x-95,y+20,190,80);q.strokeStyle='#d7b47c';q.lineWidth=4;q.strokeRect(x-95,y+20,190,80);for(let j=0;j<9;j++){q.strokeStyle='#e2bc8966';q.beginPath();q.ellipse(x-75+j*19,y+60,8,23,0,0,7);q.stroke()}C(x,y+61,9,'#ffe4a3','#906437');
       P([[x-95,y+20],[x-95,y-10-75*k],[x+95,y-10-75*k],[x+95,y+20]],'#805675');L(x-95,y-10-75*k,x+95,y-10-75*k,'#e1bd8c',4);
       if(k>.02){q.save();q.translate(x,y+15-75*k);q.scale(Math.cos(t*2)*.85+.15,k);G(0,-70,85,'#f6c2ed44');q.strokeStyle='#f1d1c1';q.lineWidth=5;q.lineCap='round';q.beginPath();q.moveTo(0,-35);q.lineTo(-5,0);q.moveTo(0,-35);q.lineTo(24,-13);q.moveTo(-9,-75);q.quadraticCurveTo(-40,-100,-23,-120);q.moveTo(9,-75);q.quadraticCurveTo(40,-100,23,-120);q.stroke();C(0,-95,12,'#ffe0cc','#b77c79');C(0,-108,6,'#7b4c4c','#3d263a');P([[-9,-83],[9,-83],[15,-49],[-15,-49]],'#dca0c8');P([[0,-59],[-48,-32],[-25,-25],[0,-21],[25,-25],[48,-32]],'#f3c2df');for(let j=-4;j<=4;j++)L(0,-55,j*10,-30,'#fff1ff88');q.restore()}
       q.fillStyle='#f4dfbc';q.font='13px monospace';q.textAlign='center';q.fillText(open?'НАТИСНИ, ЩОБ ЗАКРИТИ':'НАТИСНИ НА СКРИНЬКУ',x,y+125);q.textAlign='start';
      }


    }else if(id===5){
      if(n===0){sky('#536b9b','#e1b7c9');C(780,110,60,'#fff6dd','#e0b7ce');for(let i=0;i<55;i++)G(R(i)*1100-50,240+R(i+80)*250,80+R(i+30)*90,'#f8eaff66');P([[100,380],[900,380],[1000,560],[0,560]],'#c6bdd6');for(let i=0;i<5;i++)L(100+i*200,380,i*250,560,'#f9efff88',2);P([[290,360],[710,360],[790,485],[210,485]],'#fff0e7');P([[210,485],[790,485],[790,520],[210,520]],'#9c8cae');q.fillStyle='#e9d8ed';q.fillRect(310,345,170,55);q.fillRect(520,345,170,55);for(let i=0;i<6;i++)L(i*200,0,i*200,350,'#fff4e9aa',5)}
      if(n===1){sky('#021e38','#126d83');for(let i=0;i<12;i++)P([[i*95,0],[i*95+30,0],[i*95+180,420],[i*95+120,420]],'#a5f7ff0b');for(let i=0;i<22;i++){let xx=(R(i)*1000+t*(9+i%5))%1100-50,yy=50+R(i+80)*350;G(xx,yy,45,'#7fffe855');C(xx,yy,12+R(i)*15,'#a8f8ee','#287b9e');for(let j=0;j<5;j++)L(xx-12+j*6,yy,xx-12+j*6+Math.sin(t*2+j)*12,yy+45,'#a8f8ff77')}floor(440,'#153b50');q.strokeStyle='#a9dce9';q.lineWidth=14;q.beginPath();q.ellipse(500,245,440,220,0,0,7);q.stroke();for(let i=0;i<8;i++)tree(i*140,550,70+R(i)*75,i+300);P([[360,405],[640,405],[710,490],[290,490]],'#3e8e9e');q.fillStyle='#a9e2df';q.fillRect(375,395,110,40);q.fillRect(515,395,110,40)}
      if(n===2){sky('#23182a','#604237');floor(390,'#382b30');for(let i=0;i<10;i++){let xx=i*104-10+pan*.3;q.fillStyle='#4b2e27';q.fillRect(xx,20,94,390);for(let j=0;j<8;j++){L(xx,65+j*45,xx+94,65+j*45,'#b78b58',4);for(let k=0;k<9;k++){q.fillStyle=`hsl(${R(i*100+j*9+k)*100+10},35%,${25+R(k+j)*30}%)`;q.fillRect(xx+k*10,30+j*45,8,33)}}}G(500,180,170,'#ffcc8866');q.fillStyle='#6c3b39';q.fillRect(330,370,340,125);C(365,410,45,'#b96f62','#6a373e');C(635,410,45,'#b96f62','#6a373e');q.fillStyle='#c58c71';q.fillRect(375,390,250,60);L(500,0,500,100,'#a58b6c',4);C(500,110,28,'#fff2c4','#a76a37')}
      if(n===3){sky('#04091e','#22224e');for(let i=0;i<25;i++)G(R(i)*1000,R(i+100)*380,45+R(i+50)*60,'#aa9cff22');C(800,110,60,'#f0e8ff','#6965a0');for(let i=0;i<24;i++){let xx=R(i)*1000,yy=R(i+40)*350;G(xx,yy,12,'#e6ddff99');L(xx,yy,R(i+1)*1000,R(i+41)*350,'#c4b8ff33')}let cycle=t%9;if(cycle<2.3){for(let i=0;i<6;i++){let f=cycle-i*.17;if(f<0)continue;let xx=R(i+99)*700+f*180,yy=R(i+200)*100+f*100;L(xx,yy,xx-90,yy-50,'#e5dfffaa',2);G(xx,yy,13,'#ffffffaa')}}floor(430,'#171b38');q.strokeStyle='#8888c9';q.lineWidth=5;q.beginPath();q.arc(500,410,450,Math.PI,0);q.stroke();P([[300,400],[700,400],[760,510],[240,510]],'#615c9a');q.fillStyle='#b0b0df';q.fillRect(330,390,150,48);q.fillRect(520,390,150,48);for(let i=0;i<15;i++)G(R(i)*500+250,440+R(i+100)*55,4,'#ffffff99')}
    }else if(id===6){
      const col=+($('#uColor')?.value||50),chaos=+($('#uChaos')?.value||35),speed=+($('#uTime')?.value||60),life=+($('#uLife')?.value||50), hue=190+col*2.4;
      sky('#050717','#15112d');for(let i=0;i<32;i++)G(R(i)*1000,R(i+50)*560,70+R(i+100)*130,`hsla(${hue+i*3},80%,55%,.09)`);
      C(500+pan,270,65,`hsl(${hue},90%,90%)`,`hsl(${hue},80%,35%)`);G(500+pan,270,130,`hsla(${hue},90%,65%,.45)`);
      for(let i=0;i<7;i++){let a=t*speed*.025/(i+1)+i*2.4,rx=95+i*51,ry=rx*.42,x=500+pan+Math.cos(a)*rx,y=270+Math.sin(a)*ry,r=12+R(i)*24;q.strokeStyle='#b6b8e633';q.beginPath();q.ellipse(500+pan,270,rx,ry,0,0,7);q.stroke();C(x,y,r,`hsl(${hue+i*30},65%,75%)`,`hsl(${hue+i*30},60%,12%)`);if(i%2){q.strokeStyle='#ddd2ff99';q.beginPath();q.ellipse(x,y,r*1.7,r*.45,-.3,0,7);q.stroke()}for(let j=0;j<life/12;j++)G(x+Math.cos(j*2+t)*r*.7,y+Math.sin(j*2+t)*r*.7,3,'#baffb8aa')}
      for(let i=0;i<chaos*2;i++){let x=(R(i)*1000+t*(speed+1)*.5)%1000,y=R(i+300)*560;L(x,y,x-2-chaos*.14,y+3,'#e3d6ff66')}
    }

    if(id===6){
      for(let i=0;i<12;i++){let xx=R(i+700)*1000,yy=R(i+800)*560;G(xx,yy,18,'#b4caff22');L(xx-5,yy,xx+5,yy,'#e5eeff66');L(xx,yy-5,xx,yy+5,'#e5eeff66')}
      if(window.v9Astronaut){let elapsed=(performance.now()-window.v9Astronaut)/1000;if(elapsed<9){let xx=-100+elapsed*135,yy=230+Math.sin(elapsed*.8)*55;q.save();q.translate(xx,yy);q.rotate(Math.sin(elapsed)*.25);G(0,0,80,'#a9c8ff22');q.fillStyle='#9da9bf';q.fillRect(-37,-8,18,65);q.strokeStyle='#dce2ee';q.lineWidth=18;q.lineCap='round';q.beginPath();q.moveTo(-18,10);q.lineTo(-43,30);q.moveTo(18,10);q.lineTo(45,-15);q.moveTo(-12,55);q.lineTo(-22,86);q.moveTo(12,55);q.lineTo(32,82);q.stroke();q.fillStyle='#e2e7ef';q.fillRect(-24,-4,48,65);q.fillStyle='#778ba5';q.fillRect(-14,12,28,23);q.fillStyle='#f6a36c';q.fillRect(-10,17,7,5);q.fillStyle='#9fffe1';q.fillRect(2,17,7,5);C(0,-25,32,'#ffffff','#8a9bb6');C(0,-25,25,'#8cbedc','#15223c');G(-8,-32,12,'#e3f7ff88');q.restore()}else window.v9Astronaut=0}
    }

    if(id===1&&n===0){for(let j=0;j<9;j++){let xx=(R(j+800)*1000+t*(10+j))%1000;L(xx,447,xx+22,447,'#ffcf9777',2);G(xx,447,12,'#ffd8a333')}}
    if(id===3&&n===3){for(let j=0;j<60;j++){let xx=R(j+900)*1000,yy=455+R(j+950)*105;P([[xx-7,yy],[xx,yy-4-R(j)*8],[xx+9,yy]],j%2?'#9184ad':'#493d67')}}
    if(id===4){for(let j=0;j<18;j++){let xx=R(j+500)*1000,yy=R(j+600)*400;G(xx,yy,3,'#ffe1b044')}for(let j=0;j<5;j++){let xx=100+j*200+pan;L(xx-63,182,xx-45,385,'#f4e5ff22',3);L(xx-54,182,xx-36,385,'#f4e5ff11',1)}}
    if(id===5&&n===2){for(let j=0;j<30;j++){let xx=R(j+500)*1000,yy=R(j+600)*400+Math.sin(t+j)*5;G(xx,yy,3,'#ffdb9a66')}}
    if(id===6){for(let j=0;j<3;j++){let xx=R(j+900)*1000,yy=R(j+910)*560;for(let k=0;k<45;k++){let angle=k*2.399+t*.08,rr=8+R(k+j*50)*40;q.fillStyle='#d4caff33';q.fillRect(xx+Math.cos(angle)*rr,yy+Math.sin(angle)*rr*.4,1,1)}}}
    q.restore();

   }
   // perspective frame, subtle grain / vignette
   const vign=ctx.createRadialGradient(w/2,h/2,h*.15,w/2,h/2,h*.8);vign.addColorStop(0,'#00000000');vign.addColorStop(1,'#02030b99');ctx.fillStyle=vign;ctx.fillRect(0,0,w,h);
  }
  function hitTest(x,y){
   const id=state.world;
   const texts={
    0:['Ти торкнулася спокійного сяйва. Воно розширюється й м’яко відповідає на твій рух.','У центрі спалахнуло нове сузір’я — маленька ідея, яка ще не має назви.','У світлових шарах проявився образ спогаду. Його можна зберегти як особистий символ.'],
    1:['Ти зазирнула у вікно на даху. На підвіконні лежить карта нічних вулиць.','У кафе хтось залишив другу чашку й записку: «Для випадкового гостя».','З вікна лунає музика. Здається, місто запам’ятало цей мотив.'],
    3:['Портал веде в реальність, де міста стоять на воді.','За дверима — світ, у якому кожне рішення має видимий світловий слід.','Ти знайшла часову гілку, де ще не написана історія вже залишила перші підказки.'],
    4:['У скляному футлярі лежить предмет із вигравіюваною датою 1887.','На зворотному боці артефакту виявлено знак невідомого творця.','Усередині предмета прихована крихітна карта — вона вказує на іншу залу.'],
    5:['За дверима хмарної кімнати пливуть острови й тихо мерехтять вікна.','Океанська кімната наповнена світлом медуз і м’якими хвилями.','У бібліотеці одна книга розгорнулася на сторінці з назвою твого світу.'],
    6:['Відкрито нову область твого всесвіту. Дай їй ім’я та продовжуй дослідження.','Удалині з’явився новий супутник. Його орбіта залежить від обраного хаосу.','Ти знайшла прихований біом. Зміни швидкість часу й подивись, як змінюється його світло.']
   };
   const idx=Math.min(texts[id].length-1,Math.floor(x*texts[id].length));
   const target=$('#stageInspector');if(target)target.textContent=texts[id][idx];
   drawScene();
  }
  window.__drawWorldScene=drawScene;
 }
 window.sceneChoose=function(i){
  state.choice=i;document.querySelectorAll('#playarea .choice').forEach((b,n)=>b.classList.toggle('active',n===i));
  const text={
   1:['З даху видно вогні всіх районів. На парапеті хтось залишив карту сузір’їв.','У кафе пахне корицею, а на столі лежить розгорнута книга подорожей.','Музика лунає з вікна на верхньому поверсі. Тепер місто звучить трохи ближче.','У майстерні збирають пристрій, який уміє зберігати світло.','На підвіконні з’явився новий паросток — маленьке життя серед висоток.','В обсерваторії позначено зірку, якої ще немає в атласах.'],
   3:['У цій гілці міста відбиваються в морі, а вулиці ведуть до маяка.','Ти обрала новий розділ: навколо з’являється простір для незнайомого проєкту.','Після розмови світ стає яснішим: світлові лінії сходяться в одну дорогу.','На іншій планеті вже видно перші континенти й океани.'],
   4:['Годинник без стрілок нагадує, що час можна не лише рахувати, а й наповнювати.','Лист без адреси зберігає слова, які колись допомогли почати спочатку.','Ключ відчиняє уявні двері до наступної зали архіву.','Синій уламок забарвлює простір у відтінок далекого моря.','Скринька зберігає мелодію, яка щоразу звучить трохи інакше.'],
   5:['Над хмарами ширяють острови, а біля вікна повільно обертається компас.','За склом рухаються сяйливі медузи, підлога схожа на тиху воду.','Книги самі перегортають сторінки, відкриваючи нові маршрути.','На стелі повільно рухаються сузір’я, повторюючи твої жести.']
  };
  const msg=(text[state.world]||[])[i]||'Нова деталь світу з’явилася перед тобою.';
  const ins=$('#stageInspector');if(ins)ins.textContent=msg;
  const result=$('#worldResult');if(result)result.textContent=msg;
  if(window.__drawWorldScene)window.__drawWorldScene();
 };
 window.setEmotion=function(e,el){
  state.emotion=e;document.querySelectorAll('#playarea .choice').forEach(x=>x.classList.toggle('active',x===el));
  window.mindUpdate();
 };
 window.mindUpdate=function(){
  if(state.world!==0)return;
  const r=$('#mrange');if(r)state.intensity=+r.value;
  const v=state.intensity;
  if($('#mval'))$('#mval').textContent=v+'%';
  if($('#mindArtLevel'))$('#mindArtLevel').textContent=v+'% ІНТЕНСИВНІСТЬ';
  if($('#mindArtName'))$('#mindArtName').textContent=state.emotion.toUpperCase()+' / '+v+'%';
  const descriptions={'Спокій':'М’які хвилі світла розходяться повільно.','Захоплення':'Яскраві частинки прискорюються й спалахують навколо центру.','Ностальгія':'Теплі шари нагадують світло старої фотографії.','Цікавість':'Орбіти розходяться, відкриваючи нові лінії.','Тиша':'Світло приглушується, залишаються лише рідкісні точки.'};
  if($('#worldResult'))$('#worldResult').textContent=descriptions[state.emotion]+' Інтенсивність: '+v+'%.';
  if($('#stageInspector'))$('#stageInspector').textContent=descriptions[state.emotion]+' Перетягуй сцену, щоб оглянути її.';
  if(window.__drawWorldScene)window.__drawWorldScene();
 };
 window.universeUpdate=function(){
  if(state.world!==6)return;
  const vals=['uColor','uChaos','uTime','uLife'];
  vals.forEach(id=>{const el=$('#'+id),out=$('#'+id+'v');if(el&&out)out.textContent=el.value});
  const c=+($('#uColor')?.value||50),h=+($('#uChaos')?.value||35),t=+($('#uTime')?.value||60),l=+($('#uLife')?.value||50);
  const name=c<25?'Срібна орбіта':c<55?'Аметистовий архіпелаг':c<80?'Золотий обрій':'Бурштинова нескінченність';
  const mood=h<30?'гармонійні сузір’я та стійкі орбіти':h<70?'рухливі ландшафти й несподівані переходи':'непередбачувані форми, подвійні місяці та живі туманності';
  const tempo=t<30?'час майже зупинився':t<70?'час плине хвилями':'час прискорюється й залишає світлові сліди';
  const life=l<25?'рідкісні форми життя':'цілі екосистеми сяйливих істот';
  if($('#worldResult'))$('#worldResult').textContent=`${name}: ${mood}; ${tempo}; ${life}.`;
  if($('#stageInspector'))$('#stageInspector').textContent=`${name}. ${mood}. ${tempo}. У світі виявлено: ${life}.`;
  if(window.__drawWorldScene)window.__drawWorldScene();
 };
 // Fix the previous fixed 50% label by ensuring the canvas HUD reads live state.
 const oldGenerate=window.generateImmersiveWorld;
 window.generateImmersiveWorld=function(){oldGenerate();setTimeout(bindLabLive,50)};
 function bindLabLive(){
  if(state.labBound)return;state.labBound=true;
  ['labPlace','labMood','labTime','labObject'].forEach(id=>$('#'+id)?.addEventListener('change',()=>window.generateImmersiveWorld()));
  const moodDescriptions={mystery:'Туман, арки й приховані вогні',peace:'М’які обрії та спокійні хвилі',magic:'Летючі руни й чарівні частинки',future:'Неонові сітки та футуристичні конструкції'};
  const updateText=()=>{
   const mood=$('#labMood')?.value,place=$('#labPlace')?.selectedOptions[0]?.textContent;
   const box=$('#labResultText');if(box&&mood)box.textContent=`${place}. ${moodDescriptions[mood]}. Усі критерії застосовано до нової сцени.`;
  };
  ['labPlace','labMood','labTime','labObject'].forEach(id=>$('#'+id)?.addEventListener('change',updateText));
 }
 document.addEventListener('DOMContentLoaded',()=>setTimeout(bindLabLive,100));
 setTimeout(bindLabLive,500);
})();
