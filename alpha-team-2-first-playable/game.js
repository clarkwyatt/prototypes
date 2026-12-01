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
 function resize(){
   canvas.width=width;canvas.height=height;
   const scale=Math.min(innerWidth/width,innerHeight/height);
   canvas.style.width=width*scale+"px";canvas.style.height=height*scale+"px";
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
     ctx.fillStyle=[3,8,13,18,23].includes(panel)?"#b48a91":"#9dcba0";
     ctx.fillRect(0,0,width,height);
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
   drawHero();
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
   const len=Math.hypot(dx,dy);if(kidnapAt){if(now>=kidnapAt){panel=11;hero.x=816;hero.y=480;kidnapAt=0;}}else if(len)move(dx/len*hero.speed*dt,dy/len*hero.speed*dt);
   draw();requestAnimationFrame(update);
 }
 function pointer(e){const r=canvas.getBoundingClientRect();touch={x:(e.clientX-r.left)*width/r.width,y:(e.clientY-r.top)*height/r.height};}
 canvas.addEventListener("pointerdown",e=>{canvas.setPointerCapture(e.pointerId);pointer(e);});
 canvas.addEventListener("pointermove",e=>{if(touch)pointer(e);});
 for(const ev of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(ev,()=>touch=null);
 window.addEventListener("resize",resize);
 window.addEventListener("keydown",e=>{keys.add(e.key.length===1?e.key.toLowerCase():e.key);if(e.key.startsWith("Arrow"))e.preventDefault();});
 window.addEventListener("keyup",e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
 window.addEventListener("blur",()=>{keys.clear();touch=null;});
 // Development-only console navigation, including the kidnapping panel.
 window.team2Debug={go(p){if(!links[p])return false;kidnapAt=0;panel=p;hero.x=816;hero.y=480;draw();return true;},get panel(){return panel;},links};
 resize();requestAnimationFrame(update);
})();
