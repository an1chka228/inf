
// v5 — animated emotional artwork for ГАЛЕРЕЯ СВІДОМОСТІ
let mindFrame=0, mindAnimation=0;
const mindPalettes={
 "Спокій":["#8bd9d0","#537fbd","#b4d9e8"],
 "Захоплення":["#ffd36e","#ff7a9d","#a98bff"],
 "Ностальгія":["#e6a77d","#9b7cbd","#526f91"],
 "Цікавість":["#9de8ff","#8b79ff","#f3b7ff"],
 "Тиша":["#c5c8ee","#8c9bbf","#e5e8f7"]
};
function paintMindArtwork(){
 const canvas=document.getElementById("mindCanvas");
 if(!canvas)return;
 const box=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
 const w=Math.max(1,box.width),h=Math.max(1,box.height);
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 }
 const c=canvas.getContext("2d");c.setTransform(dpr,0,0,dpr,0,0);
 const emotion=window.emotion||"Цікавість";
 const intensity=+(document.getElementById("mrange")?.value||50);
 const p=mindPalettes[emotion]||mindPalettes["Цікавість"];
 const t=mindFrame*.008,cx=w*.5,cy=h*.48;
 c.clearRect(0,0,w,h);
 const bg=c.createLinearGradient(0,0,w,h);
 bg.addColorStop(0,"#090b1b");bg.addColorStop(.55,"#15142b");bg.addColorStop(1,"#080a16");
 c.fillStyle=bg;c.fillRect(0,0,w,h);
 for(let i=0;i<3;i++){
   const x=cx+Math.cos(t*.35+i*2.1)*w*.2,y=cy+Math.sin(t*.4+i*1.8)*h*.18;
   const radius=(90+intensity*1.45)*(i===0?1:.72);
   const g=c.createRadialGradient(x,y,0,x,y,radius);
   g.addColorStop(0,p[i]+"88");g.addColorStop(.45,p[i]+"30");g.addColorStop(1,p[i]+"00");
   c.fillStyle=g;c.fillRect(0,0,w,h);
 }
 const base=48+intensity*.72;
 for(let k=7;k>=0;k--){
   const pulse=1+Math.sin(t*1.7+k*.55)*(.025+intensity*.0008);
   const rx=base*(1+k*.19)*pulse,ry=rx*(.58+Math.sin(t+k)*.045);
   c.beginPath();
   for(let a=0;a<=Math.PI*2+.02;a+=.025){
     const wobble=1+Math.sin(a*(3+k%3)+t*(emotion==="Захоплення"?2:.55)+k)*(.035+intensity*.0012);
     const x=cx+Math.cos(a)*rx*wobble,y=cy+Math.sin(a)*ry*wobble;
     if(a===0)c.moveTo(x,y);else c.lineTo(x,y);
   }
   c.closePath();c.strokeStyle=p[k%3]+(k===0?"dd":"55");c.lineWidth=k===0?2.2:1;
   c.shadowBlur=12+intensity*.28;c.shadowColor=p[k%3];c.stroke();c.shadowBlur=0;
 }
 const count=35+Math.round(intensity*1.15);
 for(let i=0;i<count;i++){
   const orbit=65+(i%9)*12+intensity*.42,speed=(.15+(i%7)*.035)*(emotion==="Захоплення"?1.8:1);
   const a=i*12.9898+t*speed,x=cx+Math.cos(a)*orbit*(w/Math.max(w,h)),y=cy+Math.sin(a*1.13)*orbit*.62;
   c.beginPath();c.arc(x,y,1+(i%4)*.55+(intensity/100)*1.1,0,Math.PI*2);
   c.fillStyle=p[i%3]+"bb";c.shadowBlur=8;c.shadowColor=p[i%3];c.fill();c.shadowBlur=0;
 }
 if(emotion==="Захоплення"||emotion==="Цікавість"){
   c.save();c.translate(cx,cy);c.rotate(t*.12);
   for(let i=0;i<24;i++){
     const a=i*Math.PI/12,len=75+intensity*1.15;
     c.beginPath();c.moveTo(Math.cos(a)*28,Math.sin(a)*28);c.lineTo(Math.cos(a)*len,Math.sin(a)*len);
     c.strokeStyle=p[i%3]+"35";c.lineWidth=1;c.stroke();
   }
   c.restore();
 }
 mindFrame++;mindAnimation=requestAnimationFrame(paintMindArtwork);
}
function mindUpdate(){
 const r=$("#mrange");if(!r)return;
 const v=+r.value;$("#mval").textContent=v+"%";
 const e=window.emotion||"Цікавість";
 const data={
  "Спокій":["Сад нерухомого часу","Тут чути, як вітер перегортає сторінки. Що вища інтенсивність, то м’якшим стає світло навколо тебе.","Подивись на деталі, які зазвичай залишаються непоміченими."],
  "Захоплення":["Зала маленьких див","Стіни наповнюються золотавими іскрами. Кожна з них — можливість, яку ти ще не встигла помітити.","Уяви, що одна іскра може стати цілою історією."],
  "Ностальгія":["Кімната теплих спогадів","На стіні з’являється вікно в минуле. Не точна копія події, а відчуття, яке залишилося після неї.","У цьому музеї спогади можна дбайливо зберігати, не повертаючись назад."],
  "Цікавість":["Лабораторія запитань","У центрі зали з’являються двері без ручки. Вони відчиняються лише тоді, коли ти ставиш нове запитання.","За кожною відповіддю тут прихована ще одна загадка."],
  "Тиша":["Кімната тихого світла","Простір поступово звільняється від зайвих звуків. Залишається лише рівне сяйво й місце для власних думок.","Іноді найцікавіше відкриття — дозволити собі паузу."]
 };
 const d=data[e],result=$("#mindResult");
 if(result)result.innerHTML=`<strong>${d[0]}</strong><br>${d[1]}<br><span class="tiny">${d[2]} Рівень відчуття: ${v}%.</span>`;
 if($("#mindArtName"))$("#mindArtName").textContent=d[0].toUpperCase();
 if($("#mindArtLevel"))$("#mindArtLevel").textContent=v+"% ІНТЕНСИВНІСТЬ";
 if(!mindAnimation)paintMindArtwork();
}
setEmotion=function(e,el){
 document.querySelectorAll('#playarea .choice').forEach(x=>x.classList.remove('active'));
 el.classList.add('active');window.emotion=e;mindUpdate();
};
const mindOriginalOpenWorld=openWorld;
openWorld=function(i){
 if(mindAnimation){cancelAnimationFrame(mindAnimation);mindAnimation=0;}
 mindOriginalOpenWorld(i);
 if(i===0){
   window.emotion="Цікавість";
   document.querySelectorAll('#playarea .choice').forEach(x=>x.classList.toggle('active',x.textContent.trim()==="Цікавість"));
   mindUpdate();
 }
};
const mindOriginalCloseWorld=closeWorld;
closeWorld=function(){
 if(mindAnimation){cancelAnimationFrame(mindAnimation);mindAnimation=0;}
 mindOriginalCloseWorld();
};


