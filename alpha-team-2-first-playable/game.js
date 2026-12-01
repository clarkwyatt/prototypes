// Team 2: temporary navigation foundation.
(() => {
 const canvas=document.querySelector("#game"),ctx=canvas.getContext("2d");
 const width=1632,height=960, half=150, radius=36;
 const hero={x:816,y:480,speed:340},keys=new Set();
 const route=[1,6,11,16,21,22,17,12,7,2,3,8,13,18,23,24,19,14,15,20,25];
 const links={};
 for(const p of route) links[p]={};
 for(let i=0;i<route.length-1;i++){
   const a=route[i],b=route[i+1],d=b-a;
   if(a===6) continue;
   const dir=({1:"right","-1":"left",5:"bottom","-5":"top"})[d];
   const opp={right:"left",left:"right",top:"bottom",bottom:"top"}[dir];
   links[a][dir]=b;links[b][opp]=a;
 }
 let panel=1,lastTime=performance.now(),touch=null,kidnapAt=0;
 const backgrounds={};
 for(const p of route){
   const img=new Image();
   img.src="assets/backgrounds/team2_panel_"+String(p).padStart(2,"0")+".webp";
   backgrounds[p]=img;
 }
 canvas.setAttribute("aria-label","Team Candy Bar adventure");
 const state={inventory:[],quest:"",world:{},encounters:{}};
 const objects=[];
 const stage=document.createElement("main");
 stage.style.cssText="position:relative;overflow:hidden;flex:none";
 canvas.before(stage);stage.append(canvas);
 const style=document.createElement("style");
 style.textContent=`
 #team2hud{position:absolute;inset:12px 14px auto;display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:start;pointer-events:none;font:800 13px system-ui,sans-serif;color:#28513e}
 .t2panel{background:linear-gradient(145deg,#fffdf5,#f8efd9);border:2px solid #e4d0a0;border-radius:15px;padding:8px 13px;box-shadow:0 4px 0 #28473724,0 8px 18px #1a352d35}
 .t2label{display:block;font-size:10px;letter-spacing:.08em;color:#80652f}
 #t2quest{justify-self:start;max-width:250px}#t2inventory{text-align:center;min-width:120px}
 #t2compass{justify-self:end;width:70px;height:70px;border-radius:50%;position:relative;padding:0;font-size:11px}
 #t2compass b{position:absolute}#t2compass .n{top:4px;left:50%;transform:translateX(-50%)}#t2compass .s{bottom:4px;left:50%;transform:translateX(-50%)}#t2compass .e{right:6px;top:50%;transform:translateY(-50%)}#t2compass .w{left:6px;top:50%;transform:translateY(-50%)}
 #t2compass i{position:absolute;left:50%;top:50%;width:19px;height:19px;transform:translate(-50%,-50%) rotate(45deg);background:linear-gradient(135deg,#3d9b68 50%,#d5c28f 50%);border-radius:3px}
 #t2controls{position:absolute;bottom:12px;left:14px;font:800 12px system-ui,sans-serif;color:#28513e;pointer-events:none}
 #t2overlay{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;padding:16px;z-index:5;font:700 14px system-ui,sans-serif;color:#28513e}
 #t2overlay[hidden]{display:none}#t2popup{position:relative;width:min(320px,90%);max-height:75%;overflow:auto;padding:16px;border-width:3px}
 #t2title{font-size:18px;margin:0 30px 8px 0}#t2copy{margin:6px 0;white-space:pre-line}#t2actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
 #t2popup button{cursor:pointer;border:0;border-radius:10px;font:800 13px system-ui;padding:8px 13px;background:#e8d5a7;color:#385343;box-shadow:0 3px 0 #bca979}
 #t2popup button.primary{background:linear-gradient(#55ae79,#34865d);color:white;box-shadow:0 3px 0 #26754d}
 #t2popup #t2close{position:absolute;right:8px;top:8px;padding:3px 9px;font-size:18px}
 @media(max-width:600px){#team2hud{inset:5px;gap:4px;font-size:10px}.t2panel{padding:5px 8px;border-radius:10px}#t2inventory{min-width:65px}#t2compass{width:45px;height:45px;font-size:8px}#t2compass i{width:12px;height:12px}#t2controls{bottom:5px;left:5px;font-size:9px}}
 `;
 document.head.append(style);
 stage.insertAdjacentHTML("beforeend",`<div id="team2hud"><div id="t2quest" class="t2panel"><span class="t2label">QUEST</span><span id="t2objective"></span></div><div id="t2inventory" class="t2panel"><span class="t2label">INVENTORY</span><span id="t2items">Empty</span></div><div id="t2compass" class="t2panel" role="img" aria-label="Compass, north is up"><b class="n">N</b><b class="s">S</b><b class="e">E</b><b class="w">W</b><i></i></div></div><div id="t2controls" class="t2panel"><span class="t2label">CONTROLS</span>Move: WASD / Arrow Keys</div><div id="t2overlay" hidden><section id="t2popup" class="t2panel" role="dialog" aria-modal="true" aria-labelledby="t2title"><button id="t2close" aria-label="Close">×</button><h2 id="t2title"></h2><div id="t2copy"></div><div id="t2actions"></div></section></div>`);
 const el=id=>document.getElementById(id),overlay=el("t2overlay");
 function refreshUI(){el("t2objective").textContent=state.quest;el("t2items").textContent=state.inventory.join(", ")||"Empty";}
 function closePopup(){overlay.hidden=true;keys.clear();touch=null;}
 el("t2close").onclick=closePopup;overlay.addEventListener("pointerdown",e=>{if(e.target===overlay)closePopup();});
 function nearby(o){return o.panel===panel&&(!o.visible||o.visible(state))&&Math.hypot(hero.x-o.x,hero.y-o.y)<=(o.range||100);}
 function outline(o){return typeof o.shape==="function"?o.shape(state):o.shape;}
 function highlights(){for(const o of objects){if(!nearby(o))continue;const shape=outline(o);if(!shape)continue;ctx.save();ctx.strokeStyle="rgba(79,255,96,"+(.7+.25*Math.sin(performance.now()/180))+")";ctx.lineWidth=4;ctx.shadowColor="#45ef62";ctx.shadowBlur=12;ctx.stroke(shape);ctx.restore();}}
 function openPopup(o){
   keys.clear();touch=null;overlay.hidden=false;el("t2title").textContent=o.name;el("t2copy").textContent="";const actions=el("t2actions");actions.replaceChildren();
   const available=[];
   if(o.description)available.push({label:"EXAMINE",run:()=>typeof o.description==="function"?o.description(state):o.description});
   if(o.dialogue)available.push({label:"TALK",run:()=>typeof o.dialogue==="function"?o.dialogue(state):o.dialogue});
   available.push(...(o.actions||[]).filter(a=>!a.when||a.when(state)));
   for(const a of available){const b=document.createElement("button");b.textContent=a.label;if(a.primary)b.className="primary";b.onclick=()=>{const result=a.run(state);refreshUI();if(!nearby(o)){closePopup();return;}openPopup(o);if(typeof result==="string")el("t2copy").textContent=result;};actions.append(b);}
 }
 function select(e){const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*width/r.width,y=(e.clientY-r.top)*height/r.height;for(const o of [...objects].reverse()){if(!nearby(o))continue;const shape=outline(o);if(shape&&ctx.isPointInPath(shape,x,y)){openPopup(o);return true;}}return false;}
 const terrain={};
 function grass(p){
   if(terrain[p])return terrain[p];
   const c=document.createElement("canvas");c.width=width;c.height=height;const g=c.getContext("2d");let seed=p*1979;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
   g.fillStyle="#a4cd8d";g.fillRect(0,0,width,height);
   for(let i=0;i<1100;i++){const x=rand()*width,y=rand()*height;g.strokeStyle=i%2?"#739f6540":"#d0e5a555";g.lineWidth=1.5;g.beginPath();g.moveTo(x-3,y);g.lineTo(x-5,y-5);g.moveTo(x,y);g.lineTo(x+1,y-7);g.moveTo(x+3,y);g.lineTo(x+6,y-4);g.stroke();}
   for(let i=0;i<28;i++){const x=rand()*width,y=rand()*height;g.fillStyle=i%2?"#fff3c8":"#f1b8c9";for(let k=0;k<5;k++){g.beginPath();g.arc(x+Math.cos(k*1.257)*3,y+Math.sin(k*1.257)*3,2.2,0,Math.PI*2);g.fill();}g.fillStyle="#d4a64b";g.beginPath();g.arc(x,y,1.8,0,Math.PI*2);g.fill();}
   return terrain[p]=c;
 }
 refreshUI();

 function resize(){
   canvas.width=width;canvas.height=height;
   const scale=Math.min(innerWidth/width,innerHeight/height);
   canvas.style.width=stage.style.width=width*scale+"px";canvas.style.height=stage.style.height=height*scale+"px";
   draw();
 }
 const edges={top:[816,0],bottom:[816,960],left:[0,480],right:[1632,480]};
 function path(dir){
   const [x,y]=edges[dir];
   ctx.beginPath();ctx.moveTo(x,y);
   if(dir==="top"||dir==="bottom"){
     ctx.bezierCurveTo(x,y+(480-y)*.35,816+100,480+(y-480)*.35,816,480);
   }else{
     ctx.bezierCurveTo(x+(816-x)*.35,y,816+(x-816)*.35,580,816,480);
   }
   ctx.stroke();
   // Exact opening width at the edge.
   if(dir==="top")ctx.fillRect(666,0,300,35);
   if(dir==="bottom")ctx.fillRect(666,925,300,35);
   if(dir==="left")ctx.fillRect(0,330,35,300);
   if(dir==="right")ctx.fillRect(1597,330,35,300);
 }
  function drawHero() {
    // An alien pilot inside a glass-domed flying saucer.
    ctx.save();
    ctx.translate(hero.x, hero.y);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Hovering shadow.
    ctx.fillStyle = "rgba(0,0,0,.18)";
    ctx.beginPath();
    ctx.ellipse(0, 22, 23, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glass cockpit.
    ctx.fillStyle = "#b9eff5";
    ctx.strokeStyle = "#417b97";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -10, 21, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Alien shoulders and head.
    ctx.fillStyle = "#70d94a";
    ctx.beginPath();
    ctx.ellipse(0, -3, 12, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -18, 12, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Big dark eyes and a small smile.
    ctx.fillStyle = "#172634";
    ctx.beginPath();
    ctx.ellipse(-5, -20, 3.5, 5, -.35, 0, Math.PI * 2);
    ctx.ellipse(5, -20, 3.5, 5, .35, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#285a24";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -13, 3, .2, Math.PI - .2);
    ctx.stroke();

    // Cockpit shine.
    ctx.strokeStyle = "rgba(255,255,255,.8)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-15, -19);
    ctx.quadraticCurveTo(-16, -26, -10, -28);
    ctx.stroke();

    // Silver saucer and its raised rim.
    ctx.fillStyle = "#72899e";
    ctx.strokeStyle = "#34495e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 7, 24, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#cbd9e5";
    ctx.beginPath();
    ctx.ellipse(0, 1, 30, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Saucer lights.
    ctx.fillStyle = "#ffe36b";
    for (const x of [-19, 0, 19]) {
      ctx.beginPath();
      ctx.ellipse(x, x === 0 ? 7 : 4, 3, 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }


 function draw(){
   const img=backgrounds[panel];
   if(img.complete&&img.naturalWidth)ctx.drawImage(img,0,0,width,height);
   else{
     ctx.drawImage(grass(panel),0,0);
     ctx.fillStyle="#e8c5ad";ctx.strokeStyle="#e8c5ad";ctx.lineWidth=300;ctx.lineCap="round";
     for(const dir of Object.keys(links[panel]))path(dir);
     ctx.beginPath();ctx.arc(816,480,170,0,Math.PI*2);ctx.fill();
     // Temporary perimeter, with openings matching navigation.
     ctx.fillStyle="#759b79";
     for(const dir of Object.keys(edges)){
       const open=!!links[panel][dir];
       if(dir==="top"||dir==="bottom"){
         const y=dir==="top"?0:932;
         if(open){ctx.fillRect(0,y,666,28);ctx.fillRect(966,y,666,28);}
         else ctx.fillRect(0,y,width,28);
       }else{
         const x=dir==="left"?0:1604;
         if(open){ctx.fillRect(x,0,28,330);ctx.fillRect(x,630,28,330);}
         else ctx.fillRect(x,0,28,height);
       }
     }
   }
   drawHero();highlights();
 }
 function move(dx,dy){
   let x=hero.x+dx,y=hero.y+dy;
   const dir=x<radius?"left":x>width-radius?"right":y<radius?"top":y>height-radius?"bottom":null;
   if(dir){
     const aligned=(dir==="left"||dir==="right")?Math.abs(y-480)<=half-radius:Math.abs(x-816)<=half-radius;
     if(aligned&&links[panel][dir]){
       panel=links[panel][dir];
       hero.x=dir==="left"?width-radius-8:dir==="right"?radius+8:x;
       hero.y=dir==="top"?height-radius-8:dir==="bottom"?radius+8:y;
       // Temporary automatic kidnapping transition; no return to village.
       if(panel===6&&dir==="bottom"){kidnapAt=performance.now()+900;hero.x=816;hero.y=480;}
       return;
     }
   }
   hero.x=Math.max(radius,Math.min(width-radius,x));
   hero.y=Math.max(radius,Math.min(height-radius,y));
 }
 function update(now){
   const dt=Math.min((now-lastTime)/1000,.04);lastTime=now;
   let dx=Number(keys.has("ArrowRight")||keys.has("d"))-Number(keys.has("ArrowLeft")||keys.has("a"));
   let dy=Number(keys.has("ArrowDown")||keys.has("s"))-Number(keys.has("ArrowUp")||keys.has("w"));
   if(touch&&!dx&&!dy){dx=touch.x-hero.x;dy=touch.y-hero.y;if(Math.hypot(dx,dy)<12)dx=dy=0;}
   const len=Math.hypot(dx,dy);if(!overlay.hidden){}else if(kidnapAt){if(now>=kidnapAt){panel=11;hero.x=816;hero.y=480;kidnapAt=0;}}else if(len)move(dx/len*hero.speed*dt,dy/len*hero.speed*dt);
   draw();requestAnimationFrame(update);
 }
 function pointer(e){const r=canvas.getBoundingClientRect();touch={x:(e.clientX-r.left)*width/r.width,y:(e.clientY-r.top)*height/r.height};}
 canvas.addEventListener("pointerdown",e=>{if(select(e))return;canvas.setPointerCapture(e.pointerId);pointer(e);});
 canvas.addEventListener("pointermove",e=>{if(touch)pointer(e);});
 for(const ev of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(ev,()=>touch=null);
 window.addEventListener("resize",resize);
 window.addEventListener("keydown",e=>{if(!overlay.hidden){if(e.key==="Escape")closePopup();return;}keys.add(e.key.length===1?e.key.toLowerCase():e.key);if(e.key.startsWith("Arrow"))e.preventDefault();});
 window.addEventListener("keyup",e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
 window.addEventListener("blur",()=>{keys.clear();touch=null;});
 // Development-only console navigation, including the kidnapping panel.
 window.team2Debug={go(p){if(!links[p])return false;closePopup();kidnapAt=0;panel=p;hero.x=816;hero.y=480;draw();return true;},get panel(){return panel;},links,state,objects,refreshUI};
 resize();requestAnimationFrame(update);
})();
