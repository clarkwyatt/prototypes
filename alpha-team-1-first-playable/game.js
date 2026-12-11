// Team 1 first playable: fixed-camera panels from the students' map.
// Terrain and scenery only; quests and interactions will be added later.
(() => {
  const canvas = document.querySelector("#world");
  const ctx = canvas.getContext("2d");
  // Disable native browser dragging and accidental text selection within the game.
  const gameRoot=document.querySelector("#game");
  gameRoot.style.userSelect="none";
  gameRoot.style.webkitUserSelect="none";
  gameRoot.addEventListener("dragstart",e=>e.preventDefault(),true);
  gameRoot.addEventListener("selectstart",e=>{if(!e.target.closest?.("input,textarea,select,[contenteditable=true]"))e.preventDefault();},true);
  const keys = new Set();
  let ftueStage=0;
  const ftue=document.createElement("div"),controlsHud=gameRoot.querySelector(".controls-help");
  ftue.setAttribute("role","status");
  ftue.style.cssText="position:absolute;left:0;bottom:calc(100% + 8px);width:max-content;max-width:min(340px,80vw);box-sizing:border-box;padding:9px 13px;border:2px solid #e7d7ad;border-radius:12px;background:#233e32ed;color:#fff9e8;font:800 clamp(11px,1.1vw,16px)/1.35 Nunito,system-ui,sans-serif;box-shadow:0 4px 12px #0004;pointer-events:none;opacity:0;transition:opacity .25s ease;visibility:hidden";
  if(controlsHud)controlsHud.appendChild(ftue);
  function showFtue(stage){
    ftueStage=stage;
    if(stage===3){ftue.style.opacity="0";setTimeout(()=>ftue.remove(),260);return;}
    ftue.textContent=stage===1?"Use WASD or Arrow Keys to move":"Click highlighted objects or characters to interact";
    ftue.style.visibility="visible";ftue.style.opacity="1";
  }
  const hero = { x: .51, y: .81, speed: 220 };
  const panels = new Set(Array.from({length:25},(_,i)=>i+1));
  let panel = 1, width = 0, height = 0, lastTime = performance.now();
  const homeInterior=new Image();
  homeInterior.src="art/team1_cat_house_interior.webp";
  let insideHome=true, insideFishing=false, homeKeyCollected=false;
  let insideDogHouse=false;
  const dogHouseInterior=new Image();dogHouseInterior.src="art/team1_dog_house_interior.webp";
  const fishingInterior=new Image();fishingInterior.src="art/team1_fishing_hut_interior.webp";
  hero.x=.5;hero.y=.57;
  const grandparents=[
    {id:"grandma",title:"Grandma",x:.39,y:.52,dir:"down",timer:1,step:0,moving:false,route:[[.39,.52],[.39,.70],[.35,.56],[.39,.52]],next:1},
    {id:"grandpa",title:"Grandpa",x:.65,y:.66,dir:"left",timer:2,step:0,moving:false,route:[[.65,.66],[.65,.49],[.58,.49],[.58,.70],[.65,.66]],next:1}
  ];
  const villagers=[
    [1,"Milo","tuxedo",.39,.76,"I used to take evening walks. Lately, the barking has made me think twice."],
    [1,"Luna","calico",.76,.53,"My little calico kitten is missing! I haven’t seen her since last night."],
    [2,"Oliver","gray_tabby",.47,.53,"My gray tabby kitten disappeared last night. The dogs seem to be getting bolder every night."],
    [2,"Cleo","black",.68,.79,"My little black kitten is missing. Please keep an eye out for him!"],
    [6,"Felix","black",.49,.48,"I heard a terrible racket beyond the village last night.","Even the bravest cats should be careful out there."],
    [7,"Willow","gray_tabby",.64,.70,"There seem to be more dogs around lately. They used to keep their distance."],
    [20,"Milo","tuxedo",.25,.55,"Your courage has inspired us all! We are taking the fight to the dogs."],
    [20,"Luna","calico",.69,.49,"You brought our kittens home. Now it is our turn to help you get your parents back."],
    [20,"Oliver","gray_tabby",.39,.37,"We will keep the dogs busy inside. You free your parents from their cages!"],
    [20,"Felix","black",.67,.25,"Together, we can stand up to those dogs. We are right behind you!"]
  ].map(([panel,title,id,x,y,...cards],i)=>({panel,title,id,x,y,homeX:x,homeY:y,cards,dir:"down",timer:1+i*.35,step:0,moving:false,uid:200+i}));
  function villagerDescription(g){
    const village={
      Milo:"A sharp-eyed tuxedo cat who knows every winding lane in the village. His beloved evening strolls have become a thing of the past.",
      Luna:"A gentle calico whose warmth has given way to worry. She keeps searching the familiar lanes for a glimpse of her missing kitten.",
      Oliver:"A thoughtful gray tabby who pays close attention to the world beyond the village fence. Since his kitten vanished, even distant barking makes him uneasy.",
      Cleo:"A sleek black cat with a determined spirit. Though frightened for her missing kitten, she refuses to give up hope.",
      Felix:"A watchful black cat who listens for trouble beyond the village gate. He knows that courage and caution often go paw in paw.",
      Willow:"A keen-eared gray tabby who notices even the smallest changes around the village. Lately, the growing chorus of barking has disturbed her peaceful days."
    };
    const reunited={
      Luna:"Relief shines in Luna's eyes now that her kitten is safely home. Her gratitude has rekindled her courage.",
      Oliver:"With his kitten safely home, Oliver can finally turn his attention to the dangers beyond the village.",
      Cleo:"Cleo's anxious expression has softened into joy. Her little kitten is safe, and hope has returned to her home."
    };
    const raid={
      Milo:"The once-cautious wanderer now stands ready to face the dogs. Your bravery has inspired him to take a stand.",
      Luna:"With her kitten safe, Luna has come to repay your kindness. She is determined to help reunite your family.",
      Oliver:"Oliver studies the stronghold with a steady gaze, ready to draw the guards away while you reach the prisoners.",
      Felix:"Felix watches the stronghold entrance, his ears alert for danger. This time, he is not turning back."
    };
    if(g.panel===20)return raid[g.title];
    const kittenIndex={Luna:2,Oliver:1,Cleo:0}[g.title];
    return kittenIndex!==undefined&&rescuedKittens[kittenIndex]?reunited[g.title]:village[g.title];
  }
  function activeVillagers(){return insideHome?[]:villagers.filter(g=>g.panel===panel&&catBounds[g.id]);}
  function updateVillagers(dt){
    if(dialogOpen)return;
    const cats=activeVillagers();
    for(const g of cats){
      if(blocked(g.x,g.y)){
        let best=null,dist=Infinity;
        for(let y=.18;y<=.76;y+=.025)for(let x=.12;x<=.88;x+=.025){
          const d=Math.hypot((x-g.homeX)*width,(y-g.homeY)*height);
          if(d<dist&&!blocked(x,y)&&cats.every(o=>o===g||Math.hypot((x-o.x)*width,(y-o.y)*height)>55)){best=[x,y];dist=d;}
        }
        if(!best)continue;
        [g.x,g.y]=best;g.homeX=g.x;g.homeY=g.y;
      }
      if(g.timer>0){g.timer-=dt;g.moving=false;continue;}
      if(!g.destination){
        const angle=Math.random()*Math.PI*2,r=35+Math.random()*65;
        const x=g.x+Math.cos(angle)*r/width,y=g.y+Math.sin(angle)*r/height;
        if(x<.10||x>.90||y<.16||y>.75||Math.hypot((x-g.homeX)*width,(y-g.homeY)*height)>135||blocked(x,y)){g.timer=.5;continue;}
        g.destination=[x,y];
      }
      const [tx,ty]=g.destination,dx=(tx-g.x)*width,dy=(ty-g.y)*height,d=Math.hypot(dx,dy);
      const step=Math.min(d,42*dt);
      const nx=d?g.x+dx/d*step/width:g.x,ny=d?g.y+dy/d*step/height:g.y;
      if(d<2||blocked(nx,ny)||Math.hypot((nx-hero.x)*width,(ny-hero.y)*height)<42||cats.some(o=>o!==g&&Math.hypot((nx-o.x)*width,(ny-o.y)*height)<45)){
        g.destination=null;g.timer=1.5+Math.random()*3;g.moving=false;continue;
      }
      g.x=nx;g.y=ny;g.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");g.moving=true;g.step+=dt;
    }
  }
  function updateGrandparents(dt){
    if(!insideHome||dialogOpen)return;
    for(const g of grandparents){
      if(!catBounds[g.id])continue;
      if(g.timer>0){g.timer-=dt;g.moving=false;continue;}
      const [tx,ty]=g.route[g.next],dx=(tx-g.x)*width,dy=(ty-g.y)*height,d=Math.hypot(dx,dy);
      if(d<3){g.next=(g.next+1)%g.route.length;g.timer=1.5+Math.random()*2;g.moving=false;continue;}
      const nx=g.x+dx/d*55*dt/width,ny=g.y+dy/d*55*dt/height;
      if(homeCollision(nx,ny)){g.next=(g.next+1)%g.route.length;g.timer=1;g.moving=false;continue;}
      if(Math.hypot((nx-hero.x)*width,(ny-hero.y)*height)<35){g.moving=false;continue;}
      g.x=nx;g.y=ny;g.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");g.moving=true;g.step+=dt;
    }
  }
  function drawGrandparent(g){
    const b=catBounds[g.id],frames=catFrames[g.id]?.[g.dir];if(!b||!frames)return;
    const idle=performance.now()/1000;const img=frames[g.moving&&!dialogOpen?Math.floor(g.step*7)%4:(!dialogOpen&&g.uid&&((idle+g.uid)%5.5)>5.2?1:0)],scale=53/b.h;
    ctx.save();ctx.imageSmoothingEnabled=false;
    const x=g.x*width,y=g.y*height+19;
    ellipse(x,y,16,4,"rgba(35,55,36,.24)");
    ctx.drawImage(img,x-(b.x+b.w/2)*scale,y-(b.y+b.h)*scale,img.naturalWidth*scale,img.naturalHeight*scale);
    ctx.restore();
  }
  const homeObjects=[
    ["Cat Tree","A wonderful place to climb and nap.",.135,.39,.18,.40],
    ["Purple Cat Bed","A soft, cozy bed for a sleepy cat.",.308,.345,.125,.15],
    ["Fireplace","A warm fire crackles in the hearth.",.5,.28,.205,.19],
    ["Food and Water Bowls","Two bowls, ready for dinner.",.684,.36,.125,.09],
    ["Armchair","A comfortable chair with a purple blanket.",.855,.375,.14,.25],
    ["Scratching Post","Perfect for sharpening little claws.",.775,.565,.11,.24],
    ["Green Cat Bed","A cozy bed decorated with paw prints.",.855,.775,.14,.16],
    ["Table and Stools","A little table with fresh flowers.",.198,.69,.18,.25],
    ["Yarn Basket","A basket full of colorful yarn.",.113,.87,.08,.12],
    ["Toy Mouse","A little toy mouse with a long tail.",.885,.555,.065,.07],
    ["Yarn Ball","A purple ball of yarn.",.265,.50,.065,.10],
    ["Door","The door leads outside to the village.",.5,.865,.12,.16]
  ];
  const homeSolids=[[.045,.20,.22,.59],[.245,.27,.37,.42],[.397,.18,.606,.375],[.62,.315,.75,.407],[.787,.25,.93,.50],[.72,.45,.83,.69],[.778,.69,.93,.86],[.105,.61,.29,.80],[.07,.82,.153,.93],[0,.66,.065,.92],[.935,.67,1,.93],[.44,.79,.56,.945],[.75,.23,.81,.37]];
  function homeCollision(x,y){
    return x<.065||x>.935||y<.32||y>.91||homeSolids.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b);
  }
  const objects = {
    1: [["T",.16,.20],["H",.78,.19],["H",.18,.78],["B",.82,.78],["HOME",.36,.24]],
    2: [["T",.17,.24],["H",.70,.20],["B",.35,.46],["H",.18,.77],["H",.68,.69]],
    6: [["T",.14,.19],["T",.87,.19],["H",.78,.30],["B",.15,.77],["H",.83,.79]],
    7: [["T",.26,.23],["H",.75,.22],["H",.25,.72],["B",.69,.66]],
    11: [["B",.14,.22],["B",.48,.73]],
    12: [["LAKE",.48,.29],["H",.88,.80]],
    16: [["B",.73,.83]],
    17: [["T",.72,.20],["T",.29,.79],["B",.73,.81]],
    21: [["B",.16,.19],["B",.81,.49],["H",.77,.81]],
    22: [["H",.76,.40]],
    5: [["B",.70,.23]], 10: [["B",.23,.72]], 15: [["T",.27,.32],["T",.70,.68]],
    19: [["B",.76,.76]], 20: [["B",.28,.70],["B",.78,.26]],
    24: [["T",.77,.27],["H",.79,.73]]
  };
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth; height = innerHeight;
    canvas.width = Math.round(width*dpr); canvas.height = Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    draw();
  }
  function shape(x,y,w,h,color) {
    ctx.fillStyle=color; ctx.fillRect(x,y,w,h);
  }
  function ellipse(x,y,rx,ry,color) {
    ctx.fillStyle=color; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); ctx.fill();
  }
  function path(points,thickness,color) {
    ctx.strokeStyle=color; ctx.lineWidth=thickness; ctx.lineCap="round"; ctx.lineJoin="round";
    ctx.beginPath(); points.forEach(([x,y],i)=>i?ctx.lineTo(x*width,y*height):ctx.moveTo(x*width,y*height)); ctx.stroke();
  }
  const descriptions = {
    T: ["Ancient Tree", "Its leafy branches whisper in the breeze. Some say these trees remember the first cats who explored this valley."],
    B: ["Wild Berry Bush", "A thick tangle of glossy leaves. Tiny berries hide beneath the branches, but the forest creatures seem to have found them first."],
    H: ["Village Cottage", "A cozy little cottage with warm windows and a sturdy roof. Perhaps a friendly traveler lives here."],
    HOME: ["Cat's Home", "Home sweet home! A snug little house where a brave cat can dream of grand adventures."],
    LAKE: ["Moonlight Lake", "Clear blue water ripples gently against the shore. Legends say magical fish swim beneath its surface."],
    DOCK: ["Wooden Dock", "Weathered boards stretch out over the lake. It's a perfect place to watch the fish dart through the water."],
    FORCE: ["Magic Force Field", "A shimmering wall of enchanted energy blocks a hidden trail. It hums with old magic."],
    DOOR: ["Locked Wooden Door", "An old oak door with an iron lock. A key is needed to open the way."],
    NPC: ["Lake Keeper", "A friendly keeper watches over the lake and knows the secret of the locked door."]
  };
  let nearby=null, dialogOpen=false;
  let hasRod=false, fish=0, hasKey=false, doorOpen=false, fishingQuestStarted=false, fishingQuestDone=false;
  let hasPotion=false, forceFieldRemoved=false;
  let hasGateKey=false; // Granted by grandparents
  let villageGateOpen=false;
  let hasDogHouseKey=false, rescueStarted=false, mazeGateOpen=false;
  const rescuedKittens=[false,false,false];
  const parents=[{title:"Mom",x:.29,y:.84,dir:"down",step:0,moving:false,released:false,route:0},{title:"Dad",x:.71,y:.84,dir:"down",step:0,moving:false,released:false,route:0}];
  let strongholdVisited=false,raidTime=0,parentsReunited=false,endingStarted=false;
  const endingLines=["Inspired by your courage, the cats stood together and defeated Big Bad Rosco and his pack of dogs.","The missing kittens were home, your family was together again, and peace returned to the village.","You had become the hero your village needed. But beyond the enchanted forest, countless adventures were still waiting to be discovered."];
  const endingArt=endingLines.map((_,i)=>{const img=new Image();img.src="art/team1_ending_cutscene_0"+(i+1)+".webp";return img;});
  function startEnding(){
    if(endingStarted)return;
    endingStarted=true;closeInteraction();keys.clear();walking=false;
    window.catPlanetMusic?.set('ending');
    const curtain=document.createElement("div");
    Object.assign(curtain.style,{position:"absolute",inset:"0",background:"#000",zIndex:"9998",opacity:"0",transition:"opacity .5s ease",pointerEvents:"auto"});
    gameRoot.appendChild(curtain);
    requestAnimationFrame(()=>requestAnimationFrame(()=>curtain.style.opacity="1"));
    setTimeout(()=>{
      const overlay=document.createElement("div");
      overlay.id="story-screen";overlay.setAttribute("role","button");overlay.setAttribute("aria-label","Click to continue");
      overlay.style.background="linear-gradient(#203b2cdd,#10271f),url('art/team1_ending_cutscene_02.webp') center/cover";
      overlay.innerHTML='<div id="story-card"><img id="story-image" alt=""><div id="story-narration"></div><div id="story-continue">Click to Continue</div></div>';
      const card=overlay.querySelector("#story-card"),image=overlay.querySelector("#story-image"),caption=overlay.querySelector("#story-narration");
      let index=0,busy=true;
      function render(){image.src=endingArt[index].src;caption.textContent=endingLines[index];}
      render();gameRoot.appendChild(overlay);
      requestAnimationFrame(()=>requestAnimationFrame(()=>overlay.classList.add("visible")));
      setTimeout(()=>busy=false,550);
      overlay.addEventListener("click",e=>{
        e.preventDefault();e.stopPropagation();if(busy)return;busy=true;card.style.opacity="0";
        if(index<endingLines.length-1){setTimeout(()=>{index++;render();card.style.opacity="1";setTimeout(()=>busy=false,260);},260);return;}
        overlay.style.background="#000";
        setTimeout(()=>{overlay.remove();showEndingText();},500);
      });
    },550);
  }
  function showEndingText(){
    window.catPlanetMusic?.finish();
    const screen=document.createElement("div");
    screen.setAttribute("role","status");screen.textContent="To Be Continued...";
    Object.assign(screen.style,{position:"fixed",inset:"0",zIndex:"2147483647",background:"#000",color:"#fff",display:"grid",placeItems:"center",fontFamily:"inherit",fontSize:"clamp(28px,5vw,64px)",fontWeight:"700",textAlign:"center",opacity:"0",transition:"opacity 1.2s ease",pointerEvents:"auto"});
    document.body.appendChild(screen);requestAnimationFrame(()=>requestAnimationFrame(()=>{screen.style.opacity="1";}));
  }
  const raidCats=["tuxedo","calico","gray_tabby","black"].map((id,i)=>({id,x:.5,y:.5,dir:"down",step:0,moving:true,uid:800+i}));
  const raidDogs=raidCats.map(()=>({x:.5,y:.5,mode:"chase",heading:0}));
  function updateStronghold(dt){
    if(panel!==25)return;
    if(!strongholdVisited){strongholdVisited=true;updateHud();}
    if(dialogOpen)return;
    raidTime+=dt;
    for(let i=0;i<4;i++){
      const a=raidTime*.75+i*Math.PI/2;
      for(const [g,lag] of [[raidDogs[i],0],[raidCats[i],.32]]){
        const t=a-lag,x=.5+.29*Math.cos(t),y=.49+.095*Math.sin(t);
        const dx=-.29*width*Math.sin(t),dy=.095*height*Math.cos(t);
        g.x=x;g.y=y;g.heading=Math.atan2(dy,dx);g.dir=dogDirection(g.heading);g.step=raidTime*1.5;
      }
    }
    for(const p of parents)if(p.released&&!p.gone){
      const left=p.title==="Mom";
      const route=[[left?.29:.71,.935],[left?.46:.54,.935],[left?.46:.54,.65],[.5,.59],[.5,.04],[.5,-.08]];
      if(p.route===3&&!parentsReunited){p.moving=false;p.dir="down";continue;}
      const [tx,ty]=route[p.route],dx=(tx-p.x)*width,dy=(ty-p.y)*height,d=Math.hypot(dx,dy);
      if(d<3){p.route++;p.moving=false;if(p.route>=route.length)p.gone=true;continue;}
      const step=Math.min(d,Math.min(width,height)*.19*dt);p.x+=dx/d*step/width;p.y+=dy/d*step/height;p.dir=dogDirection(Math.atan2(dy,dx));p.moving=true;p.step+=dt;
    }
  }
  function drawStronghold(){
    if(panel!==25)return;
    for(let i=0;i<4;i++){
      const d=raidDogs[i];ctx.save();ctx.translate(d.x*width,d.y*height);
      const frames=dogFrames[dogDirection(d.heading)],img=frames[Math.floor(raidTime*9)%3]||frames[0];
      if(img){const h=Math.min(width,height)*.078,w=h*img.naturalWidth/img.naturalHeight;ctx.drawImage(img,-w/2,-h*.7,w,h);}else{ctx.fillStyle="#a87545";ctx.fillRect(-20,-15,40,30);}
      ctx.restore();drawGrandparent(raidCats[i]);
    }
    for(const p of parents)if(!p.gone){
      if(!p.released){ctx.save();ctx.beginPath();ctx.rect((p.x-.065)*width,.70*height,.13*width,.19*height);ctx.clip();}
      drawGrandparent({...p,id:selectedCat});
      if(!p.released){ctx.restore();ctx.save();ctx.strokeStyle="#72777b";ctx.lineWidth=width*.003;for(let j=-2;j<=2;j++){const x=(p.x+j*.024)*width;ctx.beginPath();ctx.moveTo(x,.71*height);ctx.lineTo(x,.89*height);ctx.stroke();}ctx.restore();}
    }
  }
  let bossBypassed=false;
  let bossStarted=false,bossMeat=0,bossFed=0,bossClock=0,bossChase=0,bossEntry={x:.08,y:.23},bossWasHere=false;
  const boss={x:.49,y:.49,mode:"watch",heading:-Math.PI/2,timer:0,boss:true};
  const bossBait=[];const bossSources=new Set();
  const bossMeatLocations={"Large Chest":"A piece of meat is hidden inside the heavy chest.","Food Bowl":"A piece of meat sits in the food bowl.","Second Food Bowl":"A piece of meat sits in the other food bowl.","Food Sack":"A piece of meat is nestled among the dog food.","Supply Table":"A piece of meat rests on the cutting board."};
  function availableBossMeat(title){return bossStarted&&!bossBypassed&&bossFed<5&&Object.hasOwn(bossMeatLocations,title)&&!bossSources.has(title);}
  const talkedVillagers=new Set();
  let examinedForce=false, examinedWoodenGate=false;
  let insideAlchemist=false, recipeStarted=false;
  const ingredients=new Set(), recipe=["Catnip","Moonblossom","Sunpetal"];
  const alchemistInterior=new Image();alchemistInterior.src="art/team1_alchemist_hut_interior.webp";
  let leftVillage=false;
  const questEl=document.querySelector("#quest"),itemsEl=document.querySelector("#items");
  function updateHud(){
    const quests=[];
    if(!homeKeyCollected)quests.push("• Talk to Grandparents");
    else{
      quests.push("• Find Your Parents");
      if(examinedForce&&!forceFieldRemoved){quests.push(hasPotion?"   Use Potion on Force Field":"   Remove Force Field");if(recipeStarted&&!hasPotion)for(const name of recipe)quests.push("      Collect "+name+" ("+(ingredients.has(name)?1:0)+"/1)");}
      if(fishingQuestStarted&&!fishingQuestDone)quests.push("   Catch Fish ("+fish+"/5)");
      if(examinedWoodenGate&&!doorOpen)quests.push("   Unlock Gate");
      if(rescuedKittens.every(Boolean)&&!mazeGateOpen)quests.push("   Unlock Maze Gate");
      if(talkedVillagers.size<6)quests.push("   Talk To Villagers ("+talkedVillagers.size+"/6)");
      else{
        if(!rescuedKittens.every(Boolean))quests.push("• Find The Kittens ("+rescuedKittens.filter(Boolean).length+"/3)");
        if(!leftVillage)quests.splice(1,0,"   Leave the Village");
      }
    }
    if(strongholdVisited){if(parentsReunited){const i=quests.indexOf("• Find Your Parents");if(i>=0)quests.splice(i,1);quests.push("• Return to the Village");}else if(parents.every(p=>p.released))quests.push("   Talk to Your Parents");else quests.push("   Rescue Your Parents ("+parents.filter(p=>p.released).length+"/2)");}
    if(bossStarted&&!bossBypassed&&bossFed<5)quests.push("   "+(bossSources.size<5?"Find 5 Meat ("+bossSources.size+"/5)":"Feed Big Bad Rosco"));
    questEl.style.whiteSpace="pre-wrap";questEl.textContent=quests.join("\n");
    itemsEl.textContent=[hasRod&&fish<5&&!fishingQuestDone?"Fishing Rod":"",fish?"Fish ×"+fish:"",hasKey?"Silver Key":"",hasPotion?"Magic Potion":"",hasGateKey?"Gate Key":"",hasDogHouseKey&&!mazeGateOpen?"Dog House Key":"",bossMeat?"Meat ×"+bossMeat:"",...ingredients].filter(Boolean).join(" · ")||"Empty";
  }
  const modal=document.createElement("section");
  modal.id="interaction-modal";
  modal.setAttribute("role","dialog");
  modal.setAttribute("aria-label","Object interaction");
  modal.innerHTML='<div class="interaction-card"><button class="interaction-close" type="button" aria-label="Close">×</button><h2 id="interaction-title"></h2><p id="interaction-description"></p><div id="interaction-actions"></div></div>';
  document.querySelector("#game").appendChild(modal);
  modal.querySelector(".interaction-close").addEventListener("click",closeInteraction);
  function closeInteraction(){dialogOpen=false;modal.classList.remove("open");keys.clear();if(brewing?.phase==="intro")brewing.phase="walk";}
  function button(label,action){
    const b=document.createElement("button");b.textContent=label;b.type="button";
    b.className="interaction-btn"+(label==="EXAMINE"||label==="CLOSE"||label==="OK"?" secondary":"");
    b.addEventListener("click",action);return b;
  }
  let mazeWarningShown=false;
  function showMazeWarning(){
    if(mazeWarningShown||panel!==18)return;
    mazeWarningShown=true;
    dialogOpen=true;keys.clear();modal.classList.add("open");
    modal.querySelector("#interaction-title").textContent="WATCH OUT!!";
    const p=modal.querySelector("#interaction-description");
    p.textContent="These are hungry Guard Dogs! Place meat where they will look, but don't let them see you!";
    p.hidden=false;
    modal.querySelector("#interaction-actions").replaceChildren(button("GOT IT!",closeInteraction));
  }
  function playGateUnlockSfx(){
    try{
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return;
      const audio=new AC(),t=audio.currentTime;
      for(const [offset,pitch] of [[0,320],[.12,440],[.24,660]]){
        const osc=audio.createOscillator(),gain=audio.createGain();
        osc.type="triangle";osc.frequency.value=pitch;
        gain.gain.setValueAtTime(.0001,t+offset);
        gain.gain.exponentialRampToValueAtTime(.08,t+offset+.015);
        gain.gain.exponentialRampToValueAtTime(.0001,t+offset+.23);
        osc.connect(gain);gain.connect(audio.destination);
        osc.start(t+offset);osc.stop(t+offset+.24);
      }
      setTimeout(()=>audio.close(),850);
    }catch(e){console.warn("Gate sound unavailable",e);}
  }
  function playForceFieldSfx(){
    try{
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return;
      const audio=new AC(),now=audio.currentTime;
      const oscillator=audio.createOscillator(),gain=audio.createGain(),filter=audio.createBiquadFilter();
      oscillator.type="sine";filter.type="lowpass";filter.frequency.value=1800;
      oscillator.frequency.setValueAtTime(780,now);
      oscillator.frequency.exponentialRampToValueAtTime(145,now+.8);
      gain.gain.setValueAtTime(.0001,now);
      gain.gain.exponentialRampToValueAtTime(.13,now+.035);
      gain.gain.exponentialRampToValueAtTime(.0001,now+.9);
      oscillator.connect(filter);filter.connect(gain);gain.connect(audio.destination);
      oscillator.start(now);oscillator.stop(now+.92);
      oscillator.onended=()=>audio.close();
    }catch(e){console.warn("Magic sound unavailable",e);}
  }
  function interact(target){
    const type=target.type;
    if(type!=="VILLAGE_ART"&&!descriptions[type])return;
    if(ftueStage===2)showFtue(3);
    dialogOpen=true;keys.clear();modal.classList.add("open");
    const [title,description]=type==="VILLAGE_ART"?[target.title,target.description]:descriptions[type];
    modal.querySelector("#interaction-title").textContent=/^Kitten Cage [123]$/.test(title)?"Locked Cage":title;
    const actions=modal.querySelector("#interaction-actions"),p=modal.querySelector("#interaction-description");
    p.hidden=true;p.textContent=description;actions.replaceChildren();
    const look=button("EXAMINE",()=>{if(type==="FORCE"&&!forceFieldRemoved)examinedForce=true;if(panel===16&&(target.title==="Wooden Gate"||type==="DOOR")&&!doorOpen)examinedWoodenGate=true;updateHud();p.hidden=false;actions.replaceChildren(button("OK",closeInteraction));});
    const options=[look];
    if(panel===15&&target.title==="Home Portal")options.push(button("USE",()=>{
      if(parentsReunited){startEnding();return;}
      p.hidden=false;p.textContent="You need to rescue your parents before returning to the village.";actions.replaceChildren(button("OK",closeInteraction));
    }));
    if(panel===25&&target.title.endsWith(" Cage")&&!parents[0].released&&hasDogHouseKey)options.push(button("UNLOCK",()=>{
      for(const parent of parents)parent.released=true;
      playGateUnlockSfx();updateHud();closeInteraction();
    }));
    if(panel===25&&target.parent&&!parentsReunited&&parents.every(q=>q.route>=3))options.push(button("TALK",()=>{
      const cards=[["Mom","My little one! I was so worried about you. Look how brave you have become!"],["Dad","You found us! You brought the whole village together. We are so proud of you."],["Mom","We will meet you back in the village. Take the magical portal when you are ready."]];
      let i=0;
      function show(){modal.querySelector("#interaction-title").textContent=cards[i][0];p.hidden=false;p.textContent=cards[i][1];actions.replaceChildren(button(i<cards.length-1?"NEXT":"OK",()=>{if(++i<cards.length)show();else{parentsReunited=true;updateHud();closeInteraction();}}));}show();
    }));
    if(target.villager)options.push(button("TALK",()=>{let index=0;const cards=target.villager.cards;function show(){p.hidden=false;p.textContent=cards[index];if(index===cards.length-1){if(target.villager.panel!==20)talkedVillagers.add(target.villager.uid);updateHud();}actions.replaceChildren(button(index<cards.length-1?"NEXT":"OK",()=>{if(index<cards.length-1){index++;show();}else closeInteraction();}));}show();}));
    if(insideHome&&target.grandparent)options.push(button("TALK",()=>{
      const grandma=target.title==="Grandma";
      const cards=homeKeyCollected?(grandma?["Be brave, sweetheart. We know you can find your parents."]:["Keep your ears open, little one. Follow any clues you find."]):(grandma?[
        "Oh, sweetheart! Something terrible happened last night. Your mom and dad have been kidnapped!",
        "We heard barking somewhere in the distance during the night. We don't know where they were taken.",
        "Take this key to the village gate. Please find your parents, and be careful!"
      ]:[
        "Little one, your parents are missing. Someone kidnapped them while we were asleep!",
        "I heard barking in the distance last night. Perhaps there's a clue somewhere beyond the village.",
        "Here, take the village gate key. Stay brave, and bring your parents home!"
      ]);
      let index=0;
      function showCard(){
        p.hidden=false;p.textContent=cards[index];
        actions.replaceChildren(button(index<cards.length-1?"NEXT":"OK",()=>{
          if(index<cards.length-1){index++;showCard();}
          else closeInteraction();
        }));
        if(index===cards.length-1&&!homeKeyCollected){
          hasGateKey=true;homeKeyCollected=true;updateHud();
          p.textContent+="\n\nYOU GOT A GATE KEY!";
          p.style.whiteSpace="pre-line";
        }
      }
      showCard();
    }));
    if(panel===18&&target.title==='Northern Gate'&&!mazeGateOpen&&hasDogHouseKey&&rescuedKittens.every(Boolean))options.push(button('USE DOG HOUSE KEY',()=>{mazeGateOpen=true;playGateUnlockSfx();updateHud();p.textContent='The northern gate is unlocked!';p.hidden=false;actions.replaceChildren(button('OK',closeInteraction));}));
    if(panel===22&&!insideDogHouse&&target.title==="Dog House")options.push(button("ENTER",()=>{insideDogHouse=true;hero.x=.5;hero.y=.74;facing="up";closeInteraction();}));
    if(insideDogHouse&&target.title==="Door")options.push(button("EXIT",()=>{insideDogHouse=false;hero.x=.747;hero.y=.54;facing="down";closeInteraction();}));
    if(insideDogHouse&&availableBossMeat(target.title))options.push(button("GET MEAT",()=>{bossSources.add(target.title);bossMeat++;updateHud();p.hidden=false;p.style.whiteSpace="pre-line";p.textContent="YOU GOT A PIECE OF MEAT!";actions.replaceChildren(button("OK",closeInteraction));}));
    if(insideDogHouse&&target.title==="Small Chest"&&!hasDogHouseKey){
      options.push(button("GET KEY",()=>{
        hasDogHouseKey=true;rescueStarted=true;updateHud();
        p.style.whiteSpace="pre-line";p.textContent="Inside the chest is a hidden key.\n\nYOU GOT A DOG HOUSE KEY!";
        p.hidden=false;actions.replaceChildren(button("OK",closeInteraction));
      }));
    }
    if(panel===22&&/^Kitten Cage [123]$/.test(target.title)){
      const index=Number(target.title.slice(-1))-1;
      if(!rescuedKittens[index])options.push(button("UNLOCK",()=>{
        if(!hasDogHouseKey)p.textContent="The cage is locked.";
        else{
          rescuedKittens[index]=true;playGateUnlockSfx();updateHud();
          p.style.whiteSpace="pre-line";p.textContent=rescuedKittens.every(Boolean)?"Thank you for saving us! I saw the dogs use that same key to open the northern gate in the maze.\n\nThe kitten is returning to the village!":"The kitten is returning back to the village!";
        }
        p.hidden=false;actions.replaceChildren(button("OK",closeInteraction));
      }));
    }
    if(!insideHome&&panel===1&&target.title==="Cat's Home"){
      options.push(button("ENTER",()=>{insideHome=true;hero.x=.5;hero.y=.57;facing="up";closeInteraction();}));
    }
    if(insideHome&&target.title==="Door"){
      options.push(button("EXIT",()=>{if(!homeKeyCollected){p.hidden=false;p.textContent="You should talk to your grandparents before leaving.";actions.replaceChildren(button("OK",closeInteraction));return;}insideHome=false;hero.x=.50;hero.y=.70;facing="down";closeInteraction();}));
    }
    if(panel===6&&type==="VILLAGE_ART"&&target.title==="Village Gate"&&!villageGateOpen){
      if(hasGateKey)options.push(button("USE GATE KEY",()=>{
        if(talkedVillagers.size<6){p.hidden=false;p.textContent="You need to talk to all the villagers before leaving the village.";actions.replaceChildren(button("OK",closeInteraction));return;}
        villageGateOpen=true;hasGateKey=false;
        gateVfxStart=performance.now();playGateUnlockSfx();
        p.textContent="The Gate Key unlocks the village gate! The way ahead is open.";
        p.hidden=false;updateHud();actions.replaceChildren(button("OK",closeInteraction));
      }));
    }
    if(panel===16&&type==="VILLAGE_ART"&&target.title==="Wooden Gate"&&!doorOpen&&hasKey){
      options.push(button("USE SILVER KEY",()=>{
        if(hasKey){doorOpen=true;hasKey=false;doorVfxStart=performance.now();playGateUnlockSfx();
          p.textContent="The Silver Key unlocks the wooden gate! The way ahead is open.";updateHud();}
        else p.textContent="The gate is locked. You need a Silver Key.";
        p.hidden=false;actions.replaceChildren(button("OK",closeInteraction));
      }));
    }
    if(panel===16&&type==="VILLAGE_ART"&&target.title==="Wooden Gate"&&doorOpen){
      options.push(button("ENTER GATE",()=>{
        closeInteraction();
        // The path enters Panel 17 from its upper-left western opening.
        // Check the landing against Panel 17 collision before moving.
        const oldPanel=panel,oldX=hero.x,oldY=hero.y;
        panel=17;
        const landings=[[.085,.34],[.105,.34],[.085,.39],[.13,.40],[.16,.43]];
        const landing=landings.find(([x,y])=>!blocked(x,y));
        if(landing){hero.x=landing[0];hero.y=landing[1];}
        else{panel=oldPanel;hero.x=oldX;hero.y=oldY;}
      }));
    }
    if(!insideAlchemist&&panel===21&&target.title==="Alchemist's Cottage")options.push(button("ENTER",()=>{insideAlchemist=true;Object.assign(alchemistActor,{x:.28,y:.53,dir:"up",moving:false,step:0});alchemistArrival=performance.now();alchemistLastFrame=alchemistArrival;hero.x=.5;hero.y=.70;facing="up";closeInteraction();}));
    if(insideAlchemist&&target.title==="Door")options.push(button("EXIT",()=>{insideAlchemist=false;hero.x=.78;hero.y=.64;facing="down";closeInteraction();}));
    if(insideAlchemist&&target.title==="Alchemist")options.push(button("TALK",()=>{
      if(forceFieldRemoved)p.textContent="I'm glad my potion helped!";
      else if(hasPotion)p.textContent="The potion is ready. Use it on the force field.";
      else if(recipeStarted&&recipe.every(n=>ingredients.has(n))){brewing={phase:"intro",elapsed:0};p.textContent="Wonderful! I have everything I need. I’ll get started brewing your potion!";try{const AC=window.AudioContext||window.webkitAudioContext;if(AC){brewAudio=new AC();brewAudio.resume().catch(()=>{});}}catch(e){}}
      else if(!recipeStarted){
        p.hidden=false;p.style.whiteSpace="pre-line";
        p.textContent="Oh, you’re looking for your parents? I’m afraid I can’t help with the locked gate, but I know a little magic that might get you past the force field.";
        actions.replaceChildren(button("NEXT",()=>{recipeStarted=true;examinedForce=true;p.textContent="I can brew a potion to dissolve the force field. Bring me Catnip, Moonblossom, and Sunpetal.";updateHud();actions.replaceChildren(button("OK",closeInteraction));}));return;
      }else{p.textContent="I still need Catnip, Moonblossom, and Sunpetal to brew your potion.";}
      p.hidden=false;p.style.whiteSpace="pre-line";updateHud();actions.replaceChildren(button("OK",closeInteraction));
    }));
    if(target.ingredient&&recipeStarted&&!hasPotion&&!forceFieldRemoved&&!ingredients.has(target.ingredient))options.push(button("COLLECT",()=>{ingredients.add(target.ingredient);updateHud();p.hidden=false;p.style.whiteSpace="pre-line";p.textContent="YOU GOT "+target.ingredient.toUpperCase()+"!";actions.replaceChildren(button("OK",closeInteraction));}));
    if(type==="FORCE"&&hasPotion&&!forceFieldRemoved)options.push(button("USE POTION",()=>{
      hasPotion=false;forceFieldRemoved=true;
      forceVfxStart=performance.now();playForceFieldSfx();
      p.textContent="The Magic Potion dissolves the force field. The path is clear!";
      p.hidden=false;updateHud();actions.replaceChildren(button("OK",closeInteraction));
    }));
    if(!insideFishing&&panel===12&&type==="VILLAGE_ART"&&target.title==="Fishing Cottage")options.push(button("ENTER",()=>{insideFishing=true;hero.x=.5;hero.y=.72;facing="up";closeInteraction();}));
    if(insideFishing&&target.title==="Door")options.push(button("EXIT",()=>{insideFishing=false;hero.x=.815;hero.y=.69;facing="down";closeInteraction();}));
    if(insideFishing&&target.title==="Fisherman")options.push(button("TALK",()=>{
      const ready=fishingQuestStarted&&fish>=5&&!fishingQuestDone;
      const cards=fishingQuestDone?["Keep your wits about you, little one. The road ahead is dangerous."]:ready?[
        "Five fish! Well done, little one. You've shown me you can fend for yourself.",
        "The road ahead is dangerous, but I believe you're ready. Take this key, and be careful.",
        "YOU GOT A\nSILVER KEY!"
      ]:fishingQuestStarted?["You've caught "+fish+" of the five fish I need. The lake is just outside."]: [
        "Ah, you’re searching for your parents? I’m sorry to hear they’re missing. I happen to have the key to the locked gate.",
        "I used to spend all day fishing, but these old paws aren't what they used to be.",
        "Would you catch five fish for me? The road ahead is dangerous, and I need to know you can fend for yourself.",
        "Take my fishing rod. If you can bring me five fish, I'll give you the key to the gate.\n\nYOU GOT A FISHING ROD!"
      ];
      let index=0;
      function show(){
        p.hidden=false;p.style.whiteSpace="pre-line";p.textContent=cards[index];
        if(index===cards.length-1){
          if(ready){fish=0;hasKey=true;fishingQuestDone=true;playGateUnlockSfx();}
          else if(!fishingQuestStarted&&!fishingQuestDone){fishingQuestStarted=true;hasRod=true;}
          updateHud();
        }
        actions.replaceChildren(button(index<cards.length-1?"NEXT":"OK",()=>{if(index<cards.length-1){index++;show();}else closeInteraction();}));
      }
      show();
    }));
    if(((panel===12&&type==="VILLAGE_ART"&&target.title==="Fishing Dock")||type==="DOCK")&&hasRod&&fishingQuestStarted&&!fishingQuestDone&&fish<5)options.push(button("FISH",startFishing));
    if(type==="NPC")options.push(button("TALK",()=>{
      p.textContent="The lake is peaceful today.";p.hidden=false;
      actions.replaceChildren(button("OK",closeInteraction));
    }));
    if(type==="DOOR")options.push(button("OPEN",()=>{
      if(hasKey){doorOpen=true;p.textContent="The Silver Key unlocks the wooden door!";updateHud();}
      else p.textContent="The door is locked. You need a Silver Key.";
      p.hidden=false;actions.replaceChildren(button("OK",closeInteraction));
    }));
    options.push(button("CLOSE",closeInteraction));actions.append(...options);
  }
  // Dismiss an open interaction when the player taps anywhere outside its card.
  // pointerdown runs before the canvas click, so the tap only closes the popup.
  document.addEventListener("pointerdown",e=>{
    if(dialogOpen && !modal.querySelector(".interaction-card").contains(e.target)){
      closeInteraction();
    }
  });
  // Art-matched, nonblocking interactions for the four illustrated village panels.
  // Each rectangle is normalized to the full illustrated screen.
  const villageHotspots={
    1:[
      ["Cat's Home","A welcoming cottage with a blue door and a golden paw print. This is where your adventure begins.",.525,.419,.350,.470],
      ["Village Cottage","A cozy cottage with a sunny yellow roof and flower-filled window box.",.835,.225,.205,.31],
      ["Blue-Roof Cottage","A little cottage with a bright blue roof and a wooden crate outside.",.865,.715,.245,.315],
      ["Old Oak Tree","An enormous tree spreads its branches over the village lawn.",.177,.33,.30,.50],
      ["Berry Bush","A leafy bush covered in ripe red berries.",.218,.845,.17,.20],
      ["Paw Sign","A wooden sign marked with a paw print stands beside your home.",.64,.675,.06,.13],
      ["Flower Garden","Colorful flowers brighten the grass beside the cottages.",.665,.895,.095,.11]
    ],
    2:[
      ["Blue-Roof Cottage","A cheerful blue-roofed home with a barrel and a neat stack of logs.",.28,.43,.28,.43],
      ["Golden-Roof Cottage","A sunny cottage with a wooden door, flowers, and a crate outside.",.79,.47,.26,.46],
      ["Old Oak Tree","A towering tree provides shade between the village houses.",.54,.25,.27,.48],
      ["Flower Bush","A flowering shrub full of bright pink blossoms.",.28,.82,.13,.14],
      ["Garden Bush","A thick green bush grows near the center of the lawn.",.51,.67,.16,.20],
      ["Village Flowers","Little white and pink flowers sway in the grass.",.84,.86,.15,.13]
    ],
    6:[
      ["Purple-Roof Cottage","A lovely home with a purple tiled roof and warm glowing windows.",.29,.39,.32,.43],
      ["Blue-Roof Cottage","A small blue-roofed cottage sits beside the path.",.85,.42,.25,.35],
      ["Old Oak Tree","A broad green tree shades the village crossroads.",.59,.26,.28,.46],
      ["Village Gate","A sturdy locked wooden gate. The village continues beyond it, but the gate is shut.",.505,.742,.23,.205],
      ["Gate Lantern","A lantern glows warmly beside the village gate.",.618,.675,.067,.14],
      ["Flower Bed","Pink flowers grow beside the fence.",.92,.69,.10,.12]
    ],
    7:[
      ["Golden-Roof Cottage","A cottage with a golden roof, climbing vines, and a wooden barrel.",.27,.36,.28,.45],
      ["Blue-Roof Cottage","A cozy blue-roofed home with a bright window box.",.78,.50,.26,.42],
      ["Apple Tree","A healthy tree is loaded with shiny red apples.",.60,.26,.26,.49],
      ["Garden Bush","A leafy green bush grows beside the blue-roofed cottage.",.64,.62,.14,.16],
      ["Flower Patch","A cheerful patch of flowers adds color to the village lawn.",.48,.69,.13,.12]
    ]
  };
    // Panel 11 uses the illustrated scenery rather than the old vector map.
    // Hotspots use center x/y and bounding width/height, normalized 0–1.
    // The force field has its own precise right-edge interaction bounds.
  const panel11Hotspots=[
    ["Forest Tree","A towering tree shades the western forest path.",.165,.29,.28,.45],
    ["Ancient Tree","An enormous tree rises above the eastern clearing.",.724,.205,.20,.32],
    ["Forest Stump","An old tree stump sits among stones and wildflowers.",.231,.744,.09,.11],
    ["Rock Cluster","Large stones rest beside the western tree.",.103,.474,.075,.105],
    ["Wildflowers","Bright pink flowers bloom beside the forest tree.",.274,.458,.10,.105],
    ["Forest Shrub","A leafy shrub grows beside the eastern path.",.727,.73,.17,.19],
    ["Forest Boulders","A rocky outcrop lies beneath the eastern shrub.",.628,.79,.065,.11],
    ["Magic Pillar","An ancient stone pillar glows with mysterious blue light.",.935,.258,.058,.165]
  ];
  const panel16Hotspots=[
    ["Forest Tree","An enormous old tree shades the western trail.",.17,.29,.28,.45],
    ["Ancient Tree","A broad tree stands above the eastern path.",.72,.21,.19,.30],
    ["Forest Stump","A weathered tree stump surrounded by stones.",.23,.75,.09,.12],
    ["Rock Cluster","Rocks rest among the roots of the western tree.",.10,.47,.08,.11],
    ["Wildflowers","Bright pink flowers bloom beside the forest tree.",.27,.46,.10,.11],
    ["Forest Shrub","A leafy shrub grows beside the lower path.",.73,.73,.16,.18],
    ["Forest Boulders","A cluster of stones rests below the shrub.",.63,.78,.07,.11],
    ["Wooden Gate","A sturdy wooden gate with a heavy lock blocks the eastbound trail.",.908,.322,.17,.30]
  ];
  // Panel 21: magical forest clearing and the alchemist's cottage.
  // Coordinates follow the approved 1632x960 artwork.
  const panel21Hotspots=[
    ["Alchemist's Cottage","A mysterious cottage filled with colorful potions and magical supplies.",.767,.355,.36,.465],
    ["Enchanted Stone","Glowing runes shimmer across an ancient stone surrounded by crystals.",.235,.555,.128,.17],
    ["Potion Shelf","Bottles of blue, pink, and green potions sparkle on the alchemist's shelf.",.679,.47,.088,.14],
    ["Magic Mushrooms","Bright blue mushrooms grow beside the enchanted stone.",.121,.611,.055,.095],
    ["Forest Tree","An enormous tree shades the western clearing.",.158,.32,.275,.44],
    ["Ancient Tree","A tall tree guards the forest path near the cottage.",.691,.17,.15,.25],
    ["Glowing Lantern","A lantern glows on an old tree stump.",.217,.764,.075,.15],
    ["Forest Stump","An old stump supports a lantern among the flowers.",.22,.798,.09,.14],
    ["Forest Shrub","A thick green shrub grows among the stones and flowers.",.715,.814,.13,.17],
    ["Forest Boulders","Mossy rocks rest near the edge of the clearing.",.581,.844,.085,.10],
    ["Wildflowers","Colorful flowers bloom all around the enchanted forest.",.299,.828,.098,.11]
  ];
  const panel12Hotspots=[
    ["Fishing Cottage","A cozy fisher's cottage with fishing supplies by the door.",.816,.403,.302,.458],
    ["Fishing Dock","A wooden dock reaches out over the sparkling lake.",.460,.306,.220,.165],
    ["Crystal Lake","Fish swim beneath the sparkling water and lily pads.",.488,.143,.695,.266],
    ["Fishing Gear","Fishing rods and nets lean beside the cottage.",.675,.511,.091,.220],
    ["Fish Sign","A wooden fish sign hangs above the cottage door.",.812,.340,.087,.066],
    ["Lantern Stump","A glowing lantern rests on a stump by the lake.",.124,.729,.116,.226],
    ["Forest Tree","A broad leafy tree grows along the lakeshore.",.068,.221,.133,.431],
    ["Lily Pads","Pink flowers bloom among the lily pads.",.239,.161,.088,.087],
    ["Lakeside Flowers","Bright flowers grow among the stones by the water.",.360,.405,.107,.080],
    ["Fishing Barrel","A wooden barrel stands beside the fishing rods.",.704,.553,.063,.132],
    ["Tackle Crate","A crate of fishing supplies rests beside the cottage.",.908,.603,.074,.126]
  ];
  // Panel 17: the forest crossroads, dog warning and trail marker.
  // Panel 17: measured against the revised high-entry forest crossroads art.
  const panel17Hotspots=[
    ["Dog Warning Sign","A wooden sign warns travelers that dogs patrol the trail ahead.",.289,.332,.115,.273],
    ["Trail Map","A hanging map marked with a paw print shows the winding route ahead.",.739,.333,.226,.268],
    ["Forest Lantern","A warm lantern hangs beside the dog warning sign.",.366,.314,.039,.091],
    ["Forest Tree","A broad tree stands behind the warning sign.",.135,.156,.135,.300],
    ["Old Oak","An old oak shades the trail near the map.",.557,.152,.133,.290],
    ["Rocky Outcrop","Large stones sit beneath the forest canopy.",.429,.247,.102,.136],
    ["Wooden Fence","A short fence borders the southern side of the trail.",.248,.759,.283,.169],
    ["Supply Crates","Two wooden crates sit beside a barrel and coiled rope.",.906,.689,.118,.175],
    ["Barrel","A sturdy wooden barrel rests near the supply crates.",.735,.742,.061,.113],
    ["Stump Lantern","A lantern glows on a tree stump beside the trail.",.809,.733,.070,.177],
    ["Forest Shrub","A leafy shrub grows south of the crossroads.",.478,.699,.103,.151],
    ["Wildflowers","Colorful flowers bloom beside the forest path.",.683,.803,.082,.095]
  ];
  const panel19Hotspots=[
    ["Old Tree Stump","An old stump has rings from many years of growth.",.201,.735,.119,.137],
    ["Forest Tree","A leafy tree casts shade across the clearing.",.700,.449,.180,.310],
    ["Rocky Outcrop","A cluster of mossy rocks rests beneath the tree.",.621,.559,.119,.112],
    ["Mossy Boulder","A large moss-covered boulder sits among the flowers.",.834,.783,.116,.114],
    ["Pink Wildflowers","Tall pink flowers brighten the forest floor.",.895,.685,.085,.145],
    ["White Wildflowers","A patch of white daisies grows beside the trail.",.202,.541,.095,.102],
    ["Forest Rocks","Weathered rocks nestle beside the old stump.",.132,.782,.089,.096]
  ];
  const panel19Outlines={
    "Old Tree Stump":[[.151,.747],[.161,.690],[.180,.669],[.212,.668],[.230,.687],[.233,.738],[.255,.771],[.243,.793],[.211,.781],[.187,.802],[.177,.774],[.142,.781]],
    "Forest Tree":[[.612,.413],[.620,.371],[.650,.323],[.686,.302],[.722,.311],[.758,.344],[.787,.397],[.784,.447],[.752,.478],[.724,.480],[.719,.547],[.748,.602],[.716,.590],[.696,.578],[.674,.599],[.682,.543],[.681,.478],[.640,.466]],
    "Rocky Outcrop":[[.562,.582],[.574,.550],[.597,.545],[.610,.517],[.636,.505],[.661,.523],[.675,.558],[.664,.592],[.631,.590],[.608,.610],[.577,.601]],
    "Mossy Boulder":[[.777,.795],[.786,.763],[.811,.733],[.836,.727],[.862,.747],[.879,.780],[.877,.814],[.850,.836],[.813,.829]],
    "Pink Wildflowers":[[.854,.744],[.851,.692],[.864,.657],[.876,.687],[.889,.625],[.901,.648],[.907,.690],[.922,.657],[.932,.692],[.925,.739],[.898,.758],[.875,.750]],
    "White Wildflowers":[[.158,.551],[.174,.511],[.191,.497],[.212,.501],[.232,.517],[.247,.544],[.236,.575],[.208,.588],[.181,.579]],
    "Forest Rocks":[[.087,.804],[.097,.765],[.117,.741],[.145,.734],[.168,.758],[.177,.796],[.162,.829],[.121,.829]]
  };
  function tracePanel19Outline(t){
    const pts=panel19Outlines[t.title];if(!pts)return false;
    pts.forEach(([x,y],i)=>i?ctx.lineTo(x*width,y*height):ctx.moveTo(x*width,y*height));
    ctx.closePath();return true;
  }
  const panel24Hotspots=[
    ["Old Tree Stump","The rings on this stump tell the story of an old tree.",.200,.775,.134,.165],
    ["Forest Tree","A leafy tree shades the rocks and flowers below.",.699,.672,.166,.270],
    ["Mossy Rocks","Moss grows between these weathered stones.",.625,.782,.145,.120],
    ["Purple Wildflowers","Tall purple flowers sway beside the stump.",.112,.701,.070,.158],
    ["Yellow Wildflowers","Bright yellow flowers grow beside the winding trail.",.213,.607,.106,.108],
    ["Old Oak","A broad oak spreads its branches over the clearing.",.770,.235,.190,.340],
    ["Forest Boulders","Large rounded stones rest beside the oak.",.891,.351,.128,.117],
    ["Pink Wildflowers","A cluster of pink flowers brightens the clearing.",.730,.819,.088,.106]
  ];
  const panel24Outlines={
    "Old Tree Stump":[[.135,.800],[.150,.770],[.154,.721],[.171,.699],[.204,.695],[.222,.710],[.229,.767],[.265,.797],[.245,.816],[.213,.802],[.193,.855],[.180,.820],[.157,.825]],
    "Forest Tree":[[.615,.647],[.627,.601],[.654,.562],[.680,.548],[.704,.538],[.734,.557],[.765,.590],[.779,.646],[.771,.694],[.739,.716],[.720,.717],[.721,.766],[.744,.802],[.699,.791],[.680,.799],[.691,.755],[.683,.716],[.642,.704]],
    "Mossy Rocks":[[.554,.813],[.562,.789],[.586,.774],[.601,.744],[.628,.722],[.650,.725],[.675,.747],[.691,.785],[.680,.818],[.643,.830],[.604,.821],[.580,.838]],
    "Purple Wildflowers":[[.078,.755],[.079,.684],[.090,.652],[.102,.704],[.108,.621],[.117,.635],[.126,.704],[.136,.649],[.144,.678],[.140,.750],[.121,.777],[.097,.773]],
    "Yellow Wildflowers":[[.161,.625],[.171,.587],[.190,.575],[.210,.557],[.233,.568],[.254,.591],[.265,.626],[.247,.649],[.222,.662],[.195,.655],[.175,.645]],
    "Old Oak":[[.675,.211],[.689,.149],[.723,.101],[.756,.067],[.788,.075],[.823,.103],[.853,.155],[.865,.210],[.850,.254],[.809,.281],[.789,.283],[.788,.345],[.826,.388],[.794,.398],[.766,.379],[.737,.409],[.730,.391],[.749,.343],[.748,.278],[.706,.266]],
    "Forest Boulders":[[.825,.347],[.835,.315],[.855,.296],[.874,.302],[.889,.320],[.905,.304],[.929,.318],[.947,.352],[.948,.385],[.920,.405],[.880,.391],[.851,.375]],
    "Pink Wildflowers":[[.687,.827],[.695,.797],[.715,.782],[.729,.768],[.749,.784],[.770,.805],[.772,.832],[.754,.852],[.727,.870],[.701,.850]]
  };
  function tracePanel24Outline(t){
    const pts=panel24Outlines[t.title];if(!pts)return false;
    pts.forEach(([x,y],i)=>i?ctx.lineTo(x*width,y*height):ctx.moveTo(x*width,y*height));
    ctx.closePath();return true;
  }
  const panel23Hotspots=[
    ["Supply Crate","A wooden crate holds a red cloth marked with a paw print.",.271,.303,.155,.190],
    ["Coiled Rope","A coil of rope rests beside the crate.",.197,.358,.083,.065],
    ["Paw Prints","Small paw prints lead across the grass.",.503,.375,.332,.118],
    ["Cat Sign","A sign attached to the tree shows a cat and two paw prints.",.764,.278,.073,.145],
    ["Old Tree Stump","An old stump sits among colorful flowers.",.165,.795,.130,.157],
    ["Forest Rocks","Large stones rest beneath the tree.",.687,.843,.137,.119],
    ["Forest Tree","A leafy tree shades the forest floor.",.786,.760,.182,.322],
    ["Purple Wildflowers","Tall purple flowers grow beside the stump.",.085,.733,.060,.145]
  ];
  const panel23Outlines={
    "Supply Crate":[[.197,.238],[.268,.207],[.317,.260],[.318,.321],[.343,.369],[.305,.395],[.264,.361],[.236,.379],[.199,.330]],
    "Coiled Rope":[[.158,.357],[.172,.337],[.193,.326],[.217,.330],[.236,.350],[.232,.377],[.208,.390],[.182,.381],[.159,.377]],
    "Cat Sign":[[.737,.207],[.800,.217],[.796,.350],[.729,.336]],
    "Old Tree Stump":[[.106,.830],[.123,.785],[.126,.751],[.145,.730],[.174,.725],[.193,.741],[.201,.785],[.226,.825],[.201,.845],[.177,.837],[.161,.870],[.143,.847],[.125,.858]],
    "Forest Rocks":[[.619,.881],[.628,.850],[.651,.822],[.665,.796],[.698,.781],[.728,.796],[.751,.840],[.739,.878],[.704,.895],[.669,.884],[.640,.901]],
    "Forest Tree":[[.697,.737],[.700,.695],[.724,.653],[.754,.624],[.781,.604],[.807,.615],[.838,.647],[.866,.689],[.875,.741],[.851,.775],[.811,.790],[.810,.857],[.837,.906],[.806,.913],[.786,.930],[.765,.900],[.753,.921],[.757,.852],[.759,.790],[.725,.778]],
    "Purple Wildflowers":[[.057,.782],[.057,.718],[.065,.682],[.075,.722],[.088,.663],[.098,.686],[.101,.737],[.109,.706],[.116,.744],[.111,.792],[.086,.805]]
  };
  function tracePanel23Outline(t){
    if(t.title==="Paw Prints"){
      for(const [x,y] of [[.35,.335],[.366,.365],[.394,.355],[.412,.385],[.44,.375],[.564,.419],[.589,.423],[.604,.394],[.629,.395],[.638,.367],[.661,.354]]){
        ctx.moveTo((x+.010)*width,y*height);ctx.ellipse(x*width,y*height,.010*width,.013*height,0,0,Math.PI*2);
      }
      return true;
    }
    const pts=panel23Outlines[t.title];if(!pts)return false;
    pts.forEach(([x,y],i)=>i?ctx.lineTo(x*width,y*height):ctx.moveTo(x*width,y*height));
    ctx.closePath();return true;
  }
  const panel22Hotspots=[
    ["Dog House","A wooden dog house with a paw print above the door.",.747,.350,.224,.285],
    ["Kitten Cage 1","A little black kitten is trapped inside.",.212,.703,.115,.205],
    ["Kitten Cage 2","A little gray tabby kitten is trapped inside.",.371,.703,.115,.205],
    ["Kitten Cage 3","A little calico kitten is trapped inside.",.530,.703,.115,.205],
    ["Supply Crates","Wooden crates are stacked beside the dog house.",.514,.460,.088,.132],
    ["Food Sack","A sack marked with a paw print.",.465,.480,.058,.100],
    ["Barrel","A wooden barrel stands beside the dog house.",.634,.419,.050,.107],
    ["Coiled Rope","A coil of rope rests beside the barrel.",.604,.458,.064,.060],
    ["Old Tree Stump","An old stump stands among the flowers.",.766,.842,.125,.145],
    ["Forest Rocks","Mossy stones sit near the forest edge.",.130,.861,.117,.105]
  ];
  function tracePanel22Outline(t){
    const l=t.x-t.w/2,r=t.x+t.w/2,a=t.y-t.h/2,b=t.y+t.h/2;
    if(t.title.startsWith("Kitten Cage")){
      ctx.moveTo(l*width,(a+.025)*height);ctx.lineTo((l+.008)*width,a*height);
      ctx.lineTo((r-.008)*width,a*height);ctx.lineTo(r*width,(a+.025)*height);
      ctx.lineTo(r*width,b*height);ctx.lineTo(l*width,b*height);ctx.closePath();return true;
    }
    if(t.title==="Dog House"){
      [[.635,.287],[.674,.207],[.807,.207],[.854,.303],[.851,.340],[.837,.340],[.837,.484],[.657,.484],[.657,.340]].forEach(([x,y],i)=>i?ctx.lineTo(x*width,y*height):ctx.moveTo(x*width,y*height));ctx.closePath();return true;
    }
    return false;
  }
  const panel13Hotspots=[
    ["Young Tree","A young tree grows beside the forest trail.",.316,.443,.125,.18],
    ["Forest Tree","A leafy tree shelters a patch of pink flowers.",.657,.525,.13,.20],
    ["Mossy Boulder","A weathered boulder rests beneath the trees.",.169,.264,.08,.10],
    ["Forest Rocks","Large rocks sit among the forest plants.",.103,.79,.10,.13],
    ["Red Mushroom","A bright red mushroom with white spots.",.239,.838,.043,.07],
    ["Spotted Mushroom","A red mushroom grows near the forest edge.",.799,.823,.045,.07],
    ["Pink Wildflowers","A cluster of pink flowers brightens the clearing.",.718,.59,.075,.085]
  ];
  const panel13Outlines=[
    [[.254,.43],[.265,.389],[.29,.365],[.315,.35],[.345,.365],[.37,.39],[.378,.438],[.36,.474],[.329,.49],[.328,.52],[.311,.532],[.303,.49],[.273,.475]],
    [[.594,.50],[.61,.455],[.64,.43],[.67,.425],[.70,.45],[.72,.49],[.712,.53],[.675,.56],[.673,.60],[.69,.62],[.66,.615],[.65,.63],[.63,.61],[.643,.56],[.61,.54]],
    [[.13,.28],[.137,.245],[.153,.222],[.173,.216],[.193,.233],[.208,.274],[.197,.301],[.16,.305]],
    [[.052,.806],[.062,.766],[.082,.738],[.106,.73],[.13,.753],[.146,.79],[.148,.835],[.12,.854],[.083,.844]],
    [[.219,.837],[.22,.821],[.232,.81],[.246,.81],[.258,.826],[.26,.842],[.248,.853],[.247,.869],[.234,.872],[.23,.854]],
    [[.778,.822],[.782,.805],[.794,.793],[.81,.794],[.82,.81],[.82,.829],[.807,.84],[.805,.856],[.793,.856],[.79,.84]],
    [[.68,.598],[.687,.571],[.704,.559],[.716,.545],[.732,.556],[.744,.573],[.752,.594],[.736,.62],[.708,.625]]
  ];
  function tracePanel13Outline(t){
    const pts=panel13Outlines[t.id];if(!pts)return false;
    pts.forEach(([x,y],i)=>i?ctx.lineTo(x*width,y*height):ctx.moveTo(x*width,y*height));ctx.closePath();return true;
  }
  const panel8Hotspots=[
    ["Young Tree","A leafy young tree grows beside a rock.",.312,.376,.14,.18],
    ["Forest Tree","A small tree shades the grass beside the trail.",.69,.55,.14,.20],
    ["Red Mushroom","A bright red mushroom with white spots.",.169,.459,.044,.075],
    ["Spotted Mushroom","A little red mushroom grows in the clearing.",.75,.824,.045,.075],
    ["Forest Rocks","Weathered rocks rest among the flowers.",.116,.81,.10,.12],
    ["Mossy Boulder","A large stone sits beneath the forest trees.",.916,.419,.08,.10],
    ["Pink Wildflowers","Pink flowers brighten the forest edge.",.91,.72,.08,.12]
  ];
  const panel8Outlines=[
    [[.24,.37],[.26,.32],[.29,.29],[.32,.28],[.35,.30],[.38,.34],[.385,.39],[.365,.43],[.33,.45],[.30,.44],[.27,.43]],
    [[.62,.54],[.63,.49],[.66,.46],[.69,.445],[.72,.46],[.75,.49],[.765,.54],[.74,.58],[.71,.60],[.71,.635],[.69,.645],[.68,.60],[.65,.59]],
    [[.147,.45],[.153,.435],[.168,.425],[.183,.433],[.19,.45],[.187,.469],[.176,.475],[.175,.49],[.163,.49],[.16,.475]],
    [[.729,.818],[.735,.802],[.75,.793],[.765,.801],[.772,.82],[.768,.837],[.757,.843],[.756,.859],[.744,.859],[.742,.843]],
    [[.06,.83],[.069,.79],[.09,.76],[.11,.753],[.135,.775],[.153,.815],[.16,.85],[.13,.867],[.09,.85]],
    [[.866,.45],[.881,.414],[.897,.389],[.916,.375],[.94,.389],[.95,.42],[.94,.45],[.91,.465],[.88,.463]],
    [[.862,.73],[.875,.69],[.898,.675],[.917,.658],[.939,.68],[.951,.715],[.94,.75],[.916,.77],[.889,.76]]
  ];
  function tracePanel8Outline(t){
    const pts=panel8Outlines[t.id];if(!pts)return false;
    pts.forEach(([x,y],i)=>i?ctx.lineTo(x*width,y*height):ctx.moveTo(x*width,y*height));ctx.closePath();return true;
  }
  const panel3Hotspots=[
    ["Young Tree","A leafy young tree grows beside a rock.",.308,.395,.14,.16],
    ["Forest Tree","A small tree shelters pink wildflowers.",.663,.55,.13,.20],
    ["Red Mushroom","A bright red mushroom with white spots.",.168,.45,.044,.075],
    ["Spotted Mushroom","A little red mushroom grows near the forest edge.",.75,.82,.045,.075],
    ["Forest Rocks","Weathered rocks rest among the flowers.",.112,.81,.10,.12],
    ["Mossy Boulder","A large stone rests beneath the trees.",.91,.58,.09,.10],
    ["Pink Wildflowers","Pink flowers brighten the clearing.",.72,.63,.075,.08]
  ];
  const panel3Outlines=[
    [[.24,.40],[.26,.35],[.29,.325],[.32,.32],[.35,.34],[.375,.38],[.37,.43],[.34,.46],[.30,.46],[.27,.44]],
    [[.60,.54],[.61,.49],[.64,.46],[.67,.45],[.70,.47],[.725,.51],[.72,.55],[.69,.59],[.68,.63],[.69,.65],[.66,.645],[.64,.65],[.65,.59],[.62,.57]],
    [[.147,.44],[.153,.425],[.168,.416],[.183,.425],[.19,.44],[.187,.46],[.176,.466],[.175,.483],[.163,.483],[.16,.466]],
    [[.729,.81],[.735,.795],[.75,.788],[.765,.797],[.772,.815],[.768,.832],[.757,.838],[.756,.854],[.744,.854],[.742,.838]],
    [[.06,.83],[.069,.79],[.09,.76],[.11,.753],[.135,.775],[.153,.815],[.16,.85],[.13,.867],[.09,.85]],
    [[.85,.61],[.865,.58],[.88,.57],[.89,.55],[.91,.54],[.93,.55],[.945,.58],[.94,.61],[.91,.63],[.88,.63]],
    [[.685,.63],[.695,.60],[.72,.59],[.74,.60],[.755,.63],[.74,.66],[.71,.67]]
  ];
  function tracePanel3Outline(t){
    const pts=panel3Outlines[t.id];if(!pts)return false;
    pts.forEach(([x,y],i)=>i?ctx.lineTo(x*width,y*height):ctx.moveTo(x*width,y*height));ctx.closePath();return true;
  }
  const panel4Hotspots=[
    ["Red Mushroom","A bright red mushroom grows beneath the trees.",.854,.288,.045,.075],
    ["Spotted Mushroom","A little red mushroom grows beside the rocks.",.187,.773,.05,.08],
    ["Forest Mushroom","A red mushroom stands near the forest edge.",.745,.83,.05,.075],
    ["Young Tree","A leafy young tree grows at the edge of the clearing.",.304,.84,.13,.20],
    ["Forest Rocks","Weathered rocks rest beneath the trees.",.137,.81,.075,.11],
    ["Mossy Boulder","A large stone sits among the flowers.",.86,.845,.09,.10],
    ["Pink Wildflowers","A colorful patch of pink flowers brightens the clearing.",.82,.78,.08,.10]
  ];
  const panel4Outlines=[
    [[.833,.28],[.84,.26],[.854,.253],[.869,.263],[.875,.28],[.87,.298],[.86,.305],[.86,.322],[.85,.322],[.847,.305]],
    [[.164,.765],[.171,.745],[.187,.736],[.203,.747],[.211,.768],[.204,.786],[.193,.793],[.193,.812],[.181,.812],[.179,.793]],
    [[.723,.824],[.73,.807],[.745,.798],[.761,.808],[.767,.826],[.76,.844],[.751,.85],[.751,.868],[.739,.868],[.737,.85]],
    [[.24,.82],[.25,.78],[.28,.75],[.31,.74],[.34,.76],[.365,.80],[.365,.85],[.33,.88],[.32,.92],[.34,.94],[.30,.94],[.28,.93],[.29,.88],[.26,.86]],
    [[.106,.81],[.113,.78],[.13,.758],[.15,.766],[.166,.80],[.175,.84],[.16,.866],[.13,.854]],
    [[.815,.87],[.83,.83],[.85,.807],[.87,.8],[.89,.82],[.9,.85],[.88,.885],[.85,.895]],
    [[.78,.79],[.79,.76],[.81,.74],[.83,.735],[.85,.76],[.86,.79],[.84,.82],[.81,.83]]
  ];
  function tracePanel4Outline(t){
    const pts=panel4Outlines[t.id];if(!pts)return false;
    pts.forEach(([x,y],i)=>i?ctx.lineTo(x*width,y*height):ctx.moveTo(x*width,y*height));ctx.closePath();return true;
  }
  const panel5Shore=[[.225,.17],[.30,.15],[.40,.13],[.51,.12],[.62,.16],[.72,.18],[.83,.23],[.87,.29],[.85,.36],[.78,.40],[.69,.43],[.59,.42],[.48,.37],[.39,.35],[.32,.35],[.27,.31],[.23,.25]];
  const panel10Objects=[
    ["Hollow Log","A moss-covered hollow log rests beside the trail.",[[1010,385],[1030,357],[1090,345],[1225,325],[1260,340],[1274,371],[1264,405],[1085,454],[1035,451],[1010,425]]],
    ["Forest Rocks","Weathered rocks nestled among wildflowers.",[[390,155],[410,112],[443,99],[466,83],[505,81],[542,106],[563,137],[580,153],[558,172],[478,173],[421,164]]],
    ["Red Mushroom","A bright red mushroom grows beneath the trees.",[[1173,233],[1185,214],[1210,207],[1233,215],[1247,234],[1235,251],[1221,253],[1221,270],[1199,270],[1197,253]]],
    ["Spotted Mushroom","A little red mushroom beside the trail.",[[251,489],[263,471],[289,463],[312,474],[327,490],[315,507],[301,510],[301,529],[280,529],[278,510]]],
    ["Forest Mushroom","A red mushroom grows among the flowers.",[[1134,777],[1146,758],[1173,751],[1197,762],[1210,780],[1197,797],[1184,800],[1184,817],[1163,817],[1160,800]]],
    ["Mossy Boulder","A large stone rests beneath the trees.",[[1330,302],[1347,271],[1380,249],[1417,251],[1442,279],[1451,311],[1415,331],[1361,326]]],
    ["Trailside Rock","A weathered rock beside the winding path.",[[1214,641],[1228,622],[1259,609],[1283,618],[1299,645],[1284,660],[1230,659]]],
    ["Forest Boulder","A large rock surrounded by greenery.",[[82,777],[106,737],[146,707],[185,713],[222,744],[241,786],[213,811],[146,820],[98,804]]],
    ["Pink Wildflowers","A cluster of pink forest flowers.",[[1350,615],[1372,579],[1413,567],[1450,584],[1477,620],[1461,652],[1401,665],[1360,647]]]
  ];
  const panel25Objects=[["Mom Cage","Mom is trapped inside the cage.",[[276,578],[350,578],[350,611],[580,611],[580,578],[640,578],[640,880],[276,880]]],["Dad Cage","Dad is trapped inside the cage.",[[996,578],[1056,578],[1056,611],[1286,611],[1286,578],[1355,578],[1355,880],[996,880]]],["Command Tent","The dogs’ command tent.",[[65,260],[286,112],[470,260],[488,425],[195,470],[65,420]]],["Watchtower","A tall wooden lookout tower.",[[1280,105],[1425,25],[1550,110],[1580,454],[1275,454]]],["Supply Crate","A crate of dog supplies.",[[1205,326],[1255,308],[1300,325],[1290,400],[1205,400]]]];
  const panel25Hotspots=panel25Objects.map(([title,description,pts])=>{const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);return [title,description,(l+r)/3264,(t+b)/1920,(r-l)/1632,(b-t)/960];});
  function tracePanel25Outline(t){const pts=panel25Objects[t.id]?.[2];if(!pts)return false;pts.forEach(([x,y],i)=>i?ctx.lineTo(x/1632*width,y/960*height):ctx.moveTo(x/1632*width,y/960*height));ctx.closePath();return true;}
  const panel20Objects=[["Watchtower","A lookout tower guarding the stronghold.",[[1245,418],[1357,350],[1448,408],[1450,556],[1438,715],[1250,715],[1260,510]]],["Stronghold Gate","The open gates lead into the dogs’ stronghold.",[[488,670],[598,670],[605,730],[715,665],[719,844],[603,918],[490,918]]],["Gate Pillar","A stone pillar topped with a burning brazier.",[[1024,670],[1141,670],[1141,920],[1024,920]]],["Forest Rocks","Rocks nestled among the wildflowers.",[[340,146],[380,97],[425,81],[477,115],[520,163],[462,175],[363,170]]],["Red Mushroom","A bright red forest mushroom.",[[1159,295],[1172,275],[1196,270],[1220,282],[1233,299],[1215,316],[1207,335],[1185,335],[1181,317]]]];
  const panel20Hotspots=panel20Objects.map(([title,description,pts])=>{const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);return [title,description,(l+r)/3264,(t+b)/1920,(r-l)/1632,(b-t)/960];});
  function tracePanel20Outline(t){const pts=panel20Objects[t.id]?.[2];if(!pts)return false;pts.forEach(([x,y],i)=>i?ctx.lineTo(x/1632*width,y/960*height):ctx.moveTo(x/1632*width,y/960*height));ctx.closePath();return true;}
  const panel15Objects=[...panel10Objects.filter(o=>!["Hollow Log","Red Mushroom","Mossy Boulder"].includes(o[0])),["Home Portal","A shimmering magical portal. The sign points toward home.",[[1130,448],[1130,345],[1152,285],[1195,247],[1255,232],[1317,249],[1367,300],[1392,365],[1384,452],[1350,493],[1190,509],[1140,485]]],["Home Sign","A wooden sign pointing toward home.",[[972,341],[1005,341],[1005,327],[1024,327],[1024,341],[1052,341],[1077,370],[1050,400],[1025,400],[1025,447],[1006,447],[1006,400],[972,400]]],["Red Mushroom","A bright red mushroom beside the portal.",[[1321,550],[1335,529],[1360,520],[1385,531],[1396,551],[1380,568],[1370,570],[1370,587],[1348,587],[1348,570]]]];
  const panel15Hotspots=panel15Objects.map(([title,description,pts])=>{const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);return [title,description,(l+r)/3264,(t+b)/1920,(r-l)/1632,(b-t)/960];});
  function tracePanel15Outline(t){const pts=panel15Objects[t.id]?.[2];if(!pts)return false;pts.forEach(([x,y],i)=>i?ctx.lineTo(x/1632*width,y/960*height):ctx.moveTo(x/1632*width,y/960*height));ctx.closePath();return true;}
  const panel10Hotspots=panel10Objects.map(([title,description,pts])=>{const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);return [title,description,(l+r)/3264,(t+b)/1920,(r-l)/1632,(b-t)/960];});
  function tracePanel10Outline(t){const pts=panel10Objects[t.id]?.[2];if(!pts)return false;pts.forEach(([x,y],i)=>i?ctx.lineTo(x/1632*width,y/960*height):ctx.moveTo(x/1632*width,y/960*height));ctx.closePath();return true;}
  const panel5Hotspots=[
    ["Waterfall","Water tumbles over the rocks into the peaceful pond.",.674,.105,.12,.22],
    ["Forest Pond","Lily pads float on the sparkling water.",.52,.29,.55,.27],
    ["Pondside Rocks","Smooth rocks line the edge of the pond.",.389,.378,.12,.085],
    ["Red Mushroom","A bright red mushroom grows beneath the trees.",.131,.716,.05,.08],
    ["Spotted Mushroom","A red mushroom grows beside the forest trail.",.771,.855,.05,.08],
    ["Forest Rocks","Weathered rocks rest among the flowers.",.145,.84,.09,.11],
    ["Pink Wildflowers","Pink flowers brighten the forest edge.",.88,.69,.08,.10]
  ];
  const panel5Outlines=[
    [[.64,.055],[.66,.035],[.72,0],[.73,.025],[.714,.08],[.713,.15],[.73,.19],[.70,.21],[.64,.20],[.61,.18],[.637,.15]],
    panel5Shore,
    [[.329,.39],[.335,.366],[.354,.355],[.373,.37],[.39,.348],[.41,.337],[.43,.35],[.443,.38],[.435,.407],[.405,.418],[.38,.41],[.35,.405]],
    [[.108,.71],[.115,.69],[.131,.682],[.148,.692],[.154,.71],[.148,.73],[.137,.736],[.137,.753],[.125,.753],[.123,.736]],
    [[.747,.85],[.754,.832],[.771,.822],[.788,.832],[.795,.85],[.788,.87],[.777,.876],[.777,.893],[.765,.893],[.763,.876]],
    [[.097,.85],[.105,.81],[.13,.79],[.15,.786],[.17,.81],[.183,.85],[.18,.875],[.15,.888],[.12,.88]],
    [[.84,.70],[.85,.66],[.875,.645],[.9,.65],[.92,.68],[.915,.71],[.89,.735],[.86,.73]]
  ];
  function tracePanel5Outline(t){
    const pts=panel5Outlines[t.id];if(!pts)return false;
    pts.forEach(([x,y],i)=>i?ctx.lineTo(x*width,y*height):ctx.moveTo(x*width,y*height));ctx.closePath();return true;
  }
  function villageTargets(){
    if(panel===18)return [{type:'VILLAGE_ART',title:'Northern Gate',description:mazeGateOpen?'The gate is open.':'The gate is locked.',x:.5,y:.065,w:.145,h:.13,id:180}];
    const art=panel===11?panel11Hotspots:panel===16?panel16Hotspots:panel===21?panel21Hotspots:panel===12?panel12Hotspots:panel===17?panel17Hotspots:panel===19?panel19Hotspots:panel===24?panel24Hotspots:panel===23?panel23Hotspots:panel===22?panel22Hotspots:panel===13?panel13Hotspots:panel===8?panel8Hotspots:panel===3?panel3Hotspots:panel===4?panel4Hotspots:panel===5?panel5Hotspots:panel===10?panel10Hotspots:panel===15?panel15Hotspots:panel===20?panel20Hotspots:panel===25?panel25Hotspots:(villageHotspots[panel]||[]);
    // Keep the wooden gate interactive after unlocking so it can be clicked to enter Panel 17.
    if(panel===6&&villageGateOpen)return art.filter(entry=>entry[0]!=="Village Gate").map(([title,description,x,y,w,h],i)=>({type:"VILLAGE_ART",title,description,x,y,w,h,id:i}));
    return art.map(([title,description,x,y,w,h],i)=>({
      type:"VILLAGE_ART",title,description:panel===25&&title.endsWith(" Cage")&&parents[0].released?"The cage is open and empty.":panel===22&&title.startsWith("Kitten Cage")&&rescuedKittens[Number(title.slice(-1))-1]?"The cage is empty. The kitten has returned to the village.":description,x,y,w,h,id:i
    }));
  }
  const flowerLocations={"11":[[0,490,337,45,50],[0,151,490,65,55],[0,550,592,75,75],[0,848,582,50,65],[0,1134,311,75,65],[1,381,400,112,112],[1,944,267,112,90],[1,1012,653,120,110],[1,1262,694,135,95],[2,578,130,85,75],[2,273,556,80,80],[2,407,728,80,85],[2,865,149,80,80]],"16":[[0,490,337,45,50],[0,151,490,65,55],[0,488,565,80,80],[0,848,582,50,65],[0,1118,335,75,65],[0,1290,490,70,65],[1,381,400,112,112],[1,944,267,112,90],[1,1012,653,120,110],[1,1262,694,135,95],[2,578,130,85,75],[2,273,556,80,80],[2,407,728,80,85],[2,865,149,80,80]],"21":[[0,604,548,78,65],[0,1187,552,78,76],[0,578,770,55,49],[0,695,279,48,48],[0,830,798,48,42],[1,536,146,100,100],[1,871,208,115,110],[1,811,382,95,80],[1,1295,483,115,100],[1,144,420,85,105],[1,409,672,130,100],[1,958,734,150,105],[2,639,337,95,85]]};
  function flowerTargets(){return (flowerLocations[panel]||[]).map(([kind,x,y,w,h],i)=>({type:"VILLAGE_ART",title:recipe[kind],ingredient:recipe[kind],description:"A patch of "+recipe[kind]+".",x:x/1440,y:y/846,w:w/1440,h:h/846,id:500+i}));}
  const dogHouseObjects=[
    ["Large Chest","A heavy chest decorated with a paw print.",[[139,449],[154,423],[272,399],[300,411],[315,443],[315,493],[193,525],[140,503]]],
    ["Small Chest","A small wooden chest with a metal clasp.",[[700,386],[719,371],[820,371],[836,385],[836,448],[700,448]]],
    ["Supply Shelf","A shelf full of collars, bones and rope.",[[80,256],[324,255],[324,400],[80,423]]],
    ["Barrel Bed","A barrel lined with straw and a blanket.",[[399,402],[411,354],[451,325],[497,322],[542,345],[568,383],[571,430],[543,466],[480,480],[425,451]]],
    ["Dog Bed","A wooden sleeping nook lined with straw.",[[1007,381],[1063,332],[1146,315],[1192,340],[1192,448],[1007,448]]],
    ["Food Sack","A sack of dog food.",[[805,373],[815,337],[839,317],[828,300],[852,291],[879,304],[890,340],[899,381],[859,390]]],
    ["Food Bowl","A bowl filled with dog food.",[[356,577],[367,548],[392,530],[449,530],[474,550],[484,579],[461,596],[379,596]]],
    ["Second Food Bowl","Another bowl filled with dog food.",[[1137,578],[1149,548],[1174,530],[1229,530],[1251,550],[1263,578],[1240,596],[1160,596]]],
    ["Blanket Crate","A crate of old blankets.",[[27,616],[132,576],[248,608],[248,724],[146,788],[29,755]]],
    ["Supply Table","A table covered with dog supplies.",[[1300,393],[1390,379],[1605,419],[1605,455],[1594,541],[1475,565],[1306,515]]],
    ["Storage Crate","A crate tucked beneath the table.",[[1326,476],[1387,455],[1457,479],[1457,529],[1395,552],[1326,524]]],
    ["Rag Crate","A crate containing old rags.",[[1246,676],[1334,643],[1403,674],[1403,739],[1331,780],[1246,750]]],
    ["Laundry Crate","A wooden crate filled with blankets.",[[1414,615],[1504,579],[1606,622],[1606,753],[1524,797],[1414,754]]],
    ["Door","The way back outside.",[[579,805],[1048,805],[1105,960],[518,960]]]
  ];
  function targets(){
    if(insideDogHouse)return dogHouseObjects.map(([title,description,points],i)=>{
      const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
      return {type:"VILLAGE_ART",title,description:availableBossMeat(title)?bossMeatLocations[title]:title==="Small Chest"&&hasDogHouseKey?"The chest is empty.":description,x:(l+r)/3264,y:(t+b)/1920,w:(r-l)/1632,h:(b-t)/960,id:620+i,outline:points};
    });
    if(insideFishing)return [{type:"VILLAGE_ART",title:"Fisherman",description:"An elderly fisherman cat.",x:fisherman.x,y:fisherman.y-7/height,w:48/width,h:53/height,id:610},{type:"VILLAGE_ART",title:"Door",description:"The way back outside.",x:.5,y:.87,w:.13,h:.14,id:611}];
    if(insideAlchemist)return [{type:"VILLAGE_ART",title:"Alchemist",description:"A wise potion maker.",x:alchemistActor.x,y:alchemistActor.y-7/height,w:48/width,h:53/height,id:600},{type:"VILLAGE_ART",title:"Door",description:"The way back outside.",x:.5,y:.87,w:.13,h:.14,id:601}];
    if(insideHome)return [...homeObjects.map(([title,description,x,y,w,h],id)=>({type:'VILLAGE_ART',title,description,x,y,w,h,id})),...grandparents.filter(g=>catBounds[g.id]).map((g,i)=>({type:"VILLAGE_ART",title:g.title,description:g.id==="grandma"?"Your loving grandma.":"Your kind grandpa.",x:g.x,y:g.y-7/height,w:48/width,h:53/height,id:100+i,grandparent:true}))];
    if(illustratedPanels.has(panel)){
      const list=[...flowerTargets(),...villageTargets()];
      if(panel===25&&!parentsReunited&&parents.every(p=>p.released&&p.route>=3))for(const [i,p] of parents.entries())list.push({type:"VILLAGE_ART",title:p.title,description:"Your rescued parent.",x:p.x,y:p.y-7/height,w:48/width,h:53/height,id:850+i,parent:true});
      for(const g of activeVillagers())list.push({type:"VILLAGE_ART",title:g.title,description:villagerDescription(g),x:g.x,y:g.y-7/height,w:48/width,h:53/height,id:g.uid,villager:g});
      if(panel===11&&!forceFieldRemoved)list.push({type:"FORCE",x:.925,y:.475,id:101});
      return list;
    }
    const list=(objects[panel]||[]).map(([type,x,y],i)=>({type,x,y,id:i}));
    // Panel 12 dock uses its illustrated-art hotspot.
    if(panel===11&&!forceFieldRemoved)list.push({type:"FORCE",x:.975,y:.76,id:101});
    if(panel===16&&!doorOpen)list.push({type:"DOOR",x:.965,y:.50,id:103});
    return list;
  }
  function nearestTarget(){
    let found=null,dist=Infinity,priority=-1;
    const unit=Math.min(width,height);
    for(const target of targets()){
      // Measure distance to the closest reachable part of the object,
      // rather than its center. Require a close approach throughout the demo.
      const home=!insideHome&&panel===1&&target.title==="Cat's Home";
      const cottage=panel===12&&target.title==="Fishing Cottage";
      const dock=panel===12&&target.title==="Fishing Dock";
      const sign=panel===1&&target.title==="Paw Sign";
      let d;
      if(home||cottage||dock){
        // Doorstep / dock access points stay reliable despite tall artwork.
        const tx=home?.50:cottage?.815:.46;
        const ty=home?.615:cottage?.665:.385;
        d=Math.hypot((hero.x-tx)*width,(hero.y-ty)*height);
      }else if(panel===16&&target.title==="Wooden Gate"){
        // Reach the gate from the open trail, not its center behind the posts.
        const dx=Math.max(0,Math.abs(hero.x-.895)-.065)*width;
        const dy=Math.max(0,.255-hero.y,hero.y-.445)*height;
        d=Math.hypot(dx,dy);
      }else if(target.type==="FORCE"&&panel===11){
        // The field is a tall barrier; approach its accessible left edge.
        // Its old center was behind the collision wall and unreachable.
        const dx=Math.abs(hero.x-.865)*width;
        const dy=Math.max(0,.30-hero.y,hero.y-.69)*height;
        d=Math.hypot(dx,dy);
      }else if(target.type==="VILLAGE_ART"){
        // Nearest point on the artwork's visible footprint, with a small
        // inset so merely passing a large bounding box doesn't trigger it.
        const inset=.08;
        const halfW=target.w*(.5-inset),halfH=target.h*(.5-inset);
        const dx=Math.max(0,Math.abs(hero.x-target.x)-halfW)*width;
        const dy=Math.max(0,Math.abs(hero.y-target.y)-halfH)*height;
        d=Math.hypot(dx,dy);
      }else{
        d=Math.hypot((hero.x-target.x)*width,(hero.y-target.y)*height);
      }
      const reach=insideDogHouse&&availableBossMeat(target.title)?unit*.12:
        panel===16&&target.title==="Wooden Gate"?unit*.085:
        target.type==="FORCE"&&panel===11?unit*.105:
        home||cottage?unit*.085:
        dock?unit*.075:
        sign?unit*.045:
        target.type==="VILLAGE_ART"?unit*.048:
        target.type==="LAKE"?unit*.065:
        ["FORCE","DOOR","NPC","DOCK"].includes(target.type)?unit*.075:
        unit*.065;
      if(d<reach){const score=d+(insideDogHouse&&bossStarted&&!availableBossMeat(target.title)&&target.title!=="Door"&&target.title!=="Small Chest"?unit*.035:0);const rank=(target.type==="NPC"||target.villager||target.grandparent||target.parent||(insideFishing&&target.title==="Fisherman")||(insideAlchemist&&target.title==="Alchemist"))?1:0;if(rank>priority||(rank===priority&&score<dist)){found=target;dist=score;priority=rank;}}
    }
    return found;
  }
  // Hand-traced silhouettes from the approved Panel 1 artwork.
  // Normalized full-panel coordinates; never reused on unrelated scenery.
  const panel1OutlinePaths={
    "Cat's Home":[[.352,.374],[.370,.358],[.372,.341],[.397,.333],[.405,.269],[.445,.251],[.463,.204],[.489,.204],[.516,.164],[.539,.199],[.572,.211],[.606,.238],[.655,.246],[.683,.290],[.692,.348],[.677,.374],[.673,.623],[.360,.623]],
    "Village Cottage":[[.737,.293],[.748,.261],[.766,.238],[.781,.202],[.798,.174],[.815,.135],[.838,.118],[.861,.140],[.879,.178],[.902,.219],[.925,.264],[.927,.299],[.913,.315],[.913,.421],[.754,.421],[.754,.315]],
    "Blue-Roof Cottage":[[.749,.675],[.761,.649],[.778,.625],[.800,.595],[.822,.576],[.845,.575],[.866,.598],[.886,.619],[.918,.641],[.936,.674],[.937,.707],[.927,.720],[.927,.864],[.763,.864],[.763,.719]],
    "Old Oak Tree":[[.040,.368],[.050,.302],[.073,.278],[.067,.240],[.097,.203],[.122,.201],[.133,.149],[.171,.127],[.209,.134],[.235,.167],[.269,.180],[.289,.218],[.318,.241],[.329,.283],[.317,.326],[.327,.371],[.304,.413],[.275,.443],[.236,.453],[.225,.490],[.233,.554],[.256,.592],[.231,.608],[.188,.581],[.171,.627],[.148,.604],[.153,.547],[.149,.484],[.117,.459],[.086,.455],[.059,.417]],
    "Berry Bush":[[.150,.818],[.158,.787],[.179,.778],[.188,.749],[.209,.755],[.218,.735],[.240,.759],[.262,.758],[.276,.793],[.291,.802],[.299,.844],[.288,.876],[.269,.900],[.181,.902],[.154,.873]],
    "Paw Sign":[[.611,.614],[.621,.596],[.663,.596],[.672,.614],[.669,.683],[.654,.695],[.654,.745],[.630,.745],[.630,.695],[.612,.682]],
    "Flower Garden":[[.617,.920],[.622,.896],[.633,.887],[.637,.869],[.648,.872],[.656,.850],[.670,.856],[.680,.838],[.690,.851],[.693,.870],[.710,.871],[.716,.891],[.707,.904],[.713,.920],[.696,.931],[.678,.932],[.671,.946],[.655,.938],[.638,.943],[.631,.928]]
  };
  function tracePanel1Outline(t){
    const pts=panel1OutlinePaths[t.title];
    if(!pts)return false;
    for(let i=0;i<pts.length;i++){
      const [x,y]=pts[i];
      if(i===0)ctx.moveTo(x*width,y*height);
      else ctx.lineTo(x*width,y*height);
    }
    ctx.closePath();
    return true;
  }
  // Per-object silhouettes for the other illustrated panels. Coordinates are
  // relative to each object's measured art bounds, not a shared screen polygon.
  // Hand-fitted outlines for the illustrated Panel 12 assets.
  const panel12OutlinePaths={
    "Fishing Cottage":[[.672,.390],[.686,.360],[.730,.305],[.772,.235],[.816,.181],
      [.858,.218],[.901,.283],[.949,.351],[.959,.399],[.944,.419],
      [.943,.600],[.877,.614],[.869,.626],[.756,.626],[.750,.605],[.674,.606]],
    "Fishing Dock":[[.355,.261],[.376,.244],[.404,.251],[.435,.241],[.475,.242],
      [.506,.252],[.550,.250],[.559,.272],[.560,.365],[.535,.381],
      [.500,.378],[.465,.385],[.415,.380],[.370,.373]],
    "Fishing Gear":[[.640,.610],[.657,.467],[.667,.453],[.681,.470],
      [.691,.454],[.702,.467],[.713,.617],[.694,.637],[.653,.632]],
    "Lantern Stump":[[.078,.754],[.085,.716],[.097,.700],[.097,.661],
      [.113,.644],[.127,.662],[.128,.701],[.150,.725],[.161,.778],
      [.153,.854],[.085,.854]],
    "Fishing Barrel":[[.672,.502],[.689,.485],[.715,.485],[.735,.505],
      [.735,.608],[.717,.630],[.685,.629],[.671,.609]],
    "Tackle Crate":[[.869,.555],[.940,.555],[.946,.650],[.867,.650]],
    "Fish Sign":[[.766,.314],[.854,.312],[.863,.350],[.766,.355]]
  };
  function tracePanel12Outline(t){
    const pts=panel12OutlinePaths[t.title];
    if(!pts)return false;
    pts.forEach(([x,y],i)=>i?ctx.lineTo(x*width,y*height):ctx.moveTo(x*width,y*height));
    ctx.closePath();return true;
  }
  // Screen-space silhouettes fitted to the revised Panel 17 art.
  const panel17OutlinePaths={
    "Dog Warning Sign":[[.241,.238],[.326,.230],[.343,.254],[.343,.392],
      [.334,.408],[.334,.469],[.318,.470],[.318,.407],[.269,.408],
      [.269,.472],[.254,.472],[.254,.407],[.239,.389]],
    "Trail Map":[[.632,.268],[.665,.238],[.672,.225],[.678,.203],
      [.691,.194],[.692,.411],[.708,.446],[.760,.471],[.805,.435],
      [.810,.215],[.817,.228],[.848,.263],[.851,.337],[.826,.364],
      [.826,.453],[.805,.467],[.805,.486],[.786,.487],[.786,.463],
      [.687,.463],[.687,.487],[.670,.487],[.670,.364],[.632,.338]],
    "Wooden Fence":[[.108,.679],[.121,.663],[.131,.677],[.131,.709],
      [.190,.726],[.190,.693],[.204,.681],[.213,.698],[.213,.731],
      [.275,.743],[.275,.709],[.287,.696],[.298,.710],[.298,.746],
      [.365,.750],[.365,.714],[.376,.700],[.389,.713],[.389,.817],
      [.367,.817],[.367,.782],[.299,.779],[.299,.821],[.275,.821],
      [.275,.779],[.214,.762],[.214,.815],[.191,.815],[.191,.755],
      [.132,.739],[.132,.793],[.108,.793]],
    "Supply Crates":[[.846,.647],[.881,.610],[.923,.610],[.930,.667],
      [.962,.674],[.962,.780],[.858,.781],[.858,.738],[.846,.737]],
    "Barrel":[[.704,.700],[.720,.685],[.749,.685],[.766,.703],
      [.766,.783],[.752,.799],[.719,.799],[.703,.781]],
    "Stump Lantern":[[.777,.683],[.794,.671],[.794,.632],[.809,.615],
      [.825,.633],[.825,.672],[.841,.689],[.849,.748],[.835,.806],
      [.777,.806]],
    "Forest Shrub":[[.428,.721],[.437,.672],[.454,.653],[.473,.661],
      [.485,.640],[.504,.661],[.528,.681],[.528,.730],[.509,.762],
      [.449,.762]]
  };
  function tracePanel17Outline(t){
    const pts=panel17OutlinePaths[t.title];if(!pts)return false;
    pts.forEach(([x,y],i)=>i?ctx.lineTo(x*width,y*height):ctx.moveTo(x*width,y*height));
    ctx.closePath();return true;
  }
  function traceSceneryOutline(t){
    const name=t.title.toLowerCase(),l=t.x-t.w/2,r=t.x+t.w/2,top=t.y-t.h/2,bottom=t.y+t.h/2;
    const pts=[];
    if(/cottage|cat's home/.test(name)){
      pts.push([.02,.35],[.10,.31],[.18,.22],[.29,.16],[.38,.11],[.50,.015],
        [.62,.11],[.72,.16],[.83,.22],[.92,.31],[.98,.35],[.96,.41],
        [.91,.43],[.91,.98],[.09,.98],[.09,.43],[.04,.41]);
    }else if(/tree|oak/.test(name)){
      pts.push([.48,.03],[.62,.06],[.72,.13],[.85,.15],[.94,.28],[.96,.42],
        [.89,.50],[.94,.61],[.80,.72],[.62,.76],[.56,.73],[.56,.97],
        [.43,.97],[.44,.73],[.34,.77],[.18,.71],[.07,.59],[.12,.48],
        [.04,.37],[.12,.24],[.26,.15],[.38,.08]);
    }else if(/flower|bush|shrub|lily pad/.test(name)){
      pts.push([.04,.70],[.08,.49],[.20,.39],[.25,.23],[.40,.25],[.49,.07],
        [.61,.21],[.75,.18],[.86,.35],[.96,.50],[.92,.74],
        [.80,.90],[.62,.95],[.42,.91],[.22,.96],[.08,.86]);
    }else if(/sign|map/.test(name)){
      pts.push([.10,.10],[.25,.04],[.80,.04],[.95,.14],[.95,.55],
        [.62,.64],[.60,.98],[.41,.98],[.40,.64],[.05,.56],[.05,.18]);
    }else if(/gate|force field/.test(name)){
      pts.push([.04,.10],[.14,.03],[.30,.03],[.34,.12],[.67,.12],
        [.70,.03],[.86,.03],[.96,.10],[.96,.98],[.04,.98]);
    }else if(/rock|boulder|stone|stump|mushroom|barrel|crate|lantern/.test(name)){
      pts.push([.05,.78],[.09,.43],[.25,.17],[.45,.06],[.70,.14],
        [.91,.38],[.97,.77],[.81,.96],[.19,.96]);
    }else if(/lake|waterfall/.test(name)){
      ctx.ellipse(t.x*width,t.y*height,t.w*width*.48,t.h*height*.47,0,0,Math.PI*2);
      return;
    }else{
      pts.push([.07,.13],[.93,.13],[.97,.88],[.86,.96],[.13,.96],[.03,.88]);
    }
    pts.forEach(([px,py],i)=>{
      const x=(l+px*(r-l))*width,y=(top+py*(bottom-top))*height;
      if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    });
    ctx.closePath();
  }
  function houseCollision(x,y){
    // A full roof-to-foundation footprint: the cat cannot walk across the
    // painted roof or walls. Interaction remains possible from the doorstep.
    const radius=Math.min(width,height)*.010;
    for(const t of villageTargets()){
      if(!/cottage|cat's home/i.test(t.title))continue;
      const left=t.x-t.w*.49,right=t.x+t.w*.49;
      const top=t.y-t.h*.49,bottom=t.y+t.h*.37; // leave exterior doorstep walkable
      const px=radius/width,py=radius/height;
      if(x>=left-px&&x<=right+px&&y>=top-py&&y<=bottom+py)return true;
    }
    return false;
  }
  function traceMazeGate(t){
    if(t.title!=='Northern Gate')return false;
    const shapes=mazeGateOpen?[[[.414,0],[.465,0],[.468,.105],[.433,.15],[.414,.12]],[[.532,0],[.585,0],[.585,.12],[.567,.15],[.532,.105]]]:[[[.429,.13],[.429,.012],[.451,.012],[.451,.036],[.474,.006],[.5,0],[.526,.006],[.549,.036],[.549,.012],[.57,.012],[.57,.13]]];
    for(const pts of shapes){pts.forEach(([x,y],i)=>i?ctx.lineTo(x*width,y*height):ctx.moveTo(x*width,y*height));ctx.closePath();}
    return true;
  }
  const homeContours=[[[70,365],[125,346],[125,282],[151,270],[151,215],[127,201],[128,178],[150,165],[220,160],[248,176],[246,199],[214,216],[214,239],[238,224],[287,226],[317,245],[317,267],[286,283],[286,346],[308,360],[307,379],[265,394],[265,436],[302,448],[305,465],[239,489],[168,483],[113,507],[70,493],[69,470],[97,455],[97,409],[70,398]],[[356,287],[368,256],[398,237],[452,230],[500,242],[526,265],[534,307],[521,334],[490,350],[407,355],[369,340],[356,319]],[[574,315],[574,282],[599,275],[599,221],[618,185],[652,165],[788,165],[825,188],[843,225],[843,274],[870,282],[870,315]],[[897,320],[906,291],[922,273],[968,268],[988,286],[1000,270],[1043,270],[1066,290],[1077,322],[1064,342],[921,346]],[[1135,311],[1185,278],[1195,238],[1220,216],[1281,216],[1328,239],[1339,277],[1329,377],[1305,403],[1265,428],[1238,418],[1182,399],[1142,378]],[[1081,403],[1088,386],[1118,381],[1144,395],[1148,414],[1140,482],[1175,492],[1194,514],[1191,540],[1160,555],[1154,574],[1110,582],[1078,568],[1043,550],[1037,525],[1054,502],[1091,489]],[[1124,652],[1138,618],[1175,596],[1232,587],[1286,599],[1321,625],[1337,670],[1325,701],[1290,719],[1173,722],[1138,704]],[[145,605],[145,585],[173,570],[192,571],[192,555],[205,535],[246,523],[240,503],[252,481],[285,468],[319,483],[330,510],[315,529],[351,542],[373,561],[374,583],[355,597],[393,599],[417,615],[418,643],[403,654],[399,678],[382,679],[373,650],[351,645],[339,666],[321,665],[321,639],[333,620],[302,607],[297,658],[281,668],[270,658],[267,607],[226,603],[230,628],[214,645],[208,674],[190,675],[185,646],[167,642],[164,669],[148,668]],[[105,737],[113,712],[137,697],[176,695],[202,711],[215,737],[208,772],[185,787],[130,784],[108,766]],[[1245,482],[1255,466],[1274,452],[1295,455],[1307,469],[1318,464],[1320,448],[1331,441],[1334,450],[1326,473],[1308,486],[1294,496],[1260,496]],[[342,420],[348,400],[367,391],[386,398],[398,417],[392,438],[409,445],[428,453],[431,465],[421,477],[414,471],[422,461],[397,453],[377,445],[358,441]],[[636,792],[636,710],[655,685],[678,666],[769,666],[790,684],[805,709],[805,792]]];
  function traceHome(t){
    const pts=homeContours[t.id];if(!pts)return false;
    pts.forEach(([x,y],i)=>i?ctx.lineTo(x/1442*width,y/846*height):ctx.moveTo(x/1442*width,y/846*height));ctx.closePath();return true;
  }
  const HIGHLIGHT_STYLE="sparkle"; // Set to "outline" to restore the previous treatment.
  function highlight(){
    if(brewing){nearby=null;return;}
    nearby=nearestTarget();
    if(!nearby)return;
    const t=nearby,unit=Math.min(width,height),x=t.x*width,y=t.y*height;
    const pulse=(Math.sin(performance.now()/230)+1)/2;
    ctx.save();
    // Understated, consistent highlights across the entire demo.
    ctx.strokeStyle="rgba(255,218,105,"+(.78+pulse*.18)+")";
    ctx.lineWidth=3.5+pulse*.7;ctx.shadowColor="#ffb52e";ctx.shadowBlur=7+pulse*5;
    ctx.beginPath();
    if(t.type==="VILLAGE_ART"){
      // Simple rounded bounding box, not an approximate object silhouette.
      const pad=Math.min(unit*.012,12);
      const left=(t.x-t.w/2)*width-pad;
      const top=(t.y-t.h/2)*height-pad;
      const w=t.w*width+pad*2,h=t.h*height+pad*2;
      if(t.ingredient){traceSceneryOutline({...t,title:"Flower Patch"});}else if(insideDogHouse&&t.outline){t.outline.forEach(([px,py],i)=>i?ctx.lineTo(px/1632*width,py/960*height):ctx.moveTo(px/1632*width,py/960*height));ctx.closePath();}else if(insideAlchemist||insideFishing){ctx.ellipse(x,y,t.w*width*.5,t.h*height*.5,0,0,Math.PI*2);}else if(insideHome||t.villager||t.parent){if(!insideHome||!traceHome(t)){ctx.ellipse(x,y,w*.43,h*.48,0,0,Math.PI*2);}}else if(!(panel===18&&traceMazeGate(t))&&!(panel===1&&tracePanel1Outline(t))&&!(panel===12&&tracePanel12Outline(t))&&!(panel===17&&tracePanel17Outline(t))&&!(panel===19&&tracePanel19Outline(t))&&!(panel===24&&tracePanel24Outline(t))&&!(panel===23&&tracePanel23Outline(t))&&!(panel===22&&tracePanel22Outline(t))&&!(panel===13&&tracePanel13Outline(t))&&!(panel===8&&tracePanel8Outline(t))&&!(panel===3&&tracePanel3Outline(t))&&!(panel===4&&tracePanel4Outline(t))&&!(panel===5&&tracePanel5Outline(t))&&!(panel===10&&tracePanel10Outline(t))&&!(panel===15&&tracePanel15Outline(t))&&!(panel===20&&tracePanel20Outline(t))&&!(panel===25&&tracePanel25Outline(t)))traceSceneryOutline(t);
    }else if(t.type==="H"||t.type==="HOME"){
      const w=unit*(t.type==="HOME"?.29:.255),h=unit*(t.type==="HOME"?.23:.205);
      // Trace the cottage's actual roof and walls, not a circle.
      ctx.moveTo(x-w*.52,y-h*.47);
      ctx.lineTo(x+w*.52,y-h*.47);
      ctx.lineTo(x+w*.52,y-h*.27);
      ctx.lineTo(x+w*.48,y-h*.27);
      ctx.lineTo(x+w*.48,y+h*.55);
      ctx.lineTo(x-w*.48,y+h*.55);
      ctx.lineTo(x-w*.48,y-h*.27);
      ctx.lineTo(x-w*.52,y-h*.27);
      ctx.closePath();
    }else if(t.type==="T"){
      // Match the tree's visible leafy crown.
      ctx.ellipse(x,y-unit*.038,unit*.093,unit*.108,0,0,Math.PI*2);
    }else if(t.type==="B"){
      // The smaller, lighter leaf cluster extends up and left of the main bush.
      ctx.ellipse(x,y,unit*.075,unit*.052,0,0,Math.PI*2);
      ctx.moveTo(x-unit*.027+unit*.048,y-unit*.023);
      ctx.ellipse(x-unit*.027,y-unit*.023,unit*.048,unit*.045,0,0,Math.PI*2);
    }else if(t.type==="FORCE"||t.type==="DOOR"){
      if(t.type==="FORCE")ctx.rect(width*.865,height*.285,width*.13,height*.405);
      else ctx.rect(width*.947,height*.39,width*.049,height*.22);
    }else if(t.type==="DOCK"){
      ctx.rect(width*.77,height*.23,width*.09,height*.12);
    }else if(t.type==="NPC"){
      ctx.ellipse(x,y-unit*.045,unit*.038,unit*.075,0,0,Math.PI*2);
    }else if(t.type==="LAKE"){
      ctx.ellipse(x,y,width*.38,height*.27,0,0,Math.PI*2);
    }
    // Keep the original outline mode available for quick visual rollback.
    if(HIGHLIGHT_STYLE==="outline"){
      ctx.stroke();ctx.shadowBlur=0;ctx.lineWidth=1.2;ctx.strokeStyle="rgba(255,249,209,"+(.55+pulse*.35)+")";ctx.stroke();
    }else{
      ctx.shadowBlur=0;
      const time=performance.now()/1000;
      ctx.save();
      ctx.clip();
      ctx.fillStyle="rgba(255,205,65,"+(.13+.11*(Math.sin(time*2.2)+1)/2)+")";
      ctx.fillRect(0,0,width,height);
      // Stable particle positions, independently twinkling; clip to the traced object.
      const rx=t.w?t.w*width*.75:width*.5,ry=t.h?t.h*height*.75:height*.5;
      const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
      const count=Math.min(260,Math.max(45,Math.round(rx*ry/90)));
      for(let i=0;i<count;i++){
        const sx=x+(hash(i*3+1)*2-1)*rx,sy=y+(hash(i*3+2)*2-1)*ry;
        const tw=Math.pow((Math.sin(time*(1.5+hash(i*3+3)*2)+i*2.4)+1)/2,3);
        const r=(.65+hash(i+500)*.85)*Math.max(.75,unit/960);
        ctx.globalAlpha=.12+tw*.78;ctx.fillStyle=i%3===0?"#ffffff":"#ffe49a";
        ctx.fillRect(sx-r,sy-r,r*2,r*2);
        if(tw>.72){ctx.fillRect(sx-r*2,sy-.5,r*4,1);ctx.fillRect(sx-.5,sy-r*2,1,r*4);}
      }
      ctx.restore();
    }
    const time=performance.now()/1000;for(let i=0;i<5;i++){const a=time*.65+i*Math.PI*2/5;const sx=x+Math.cos(a)*(t.w? t.w*width*.54:unit*.055),sy=y+Math.sin(a)*(t.h?t.h*height*.54:unit*.055);const r=2+3*Math.pow((Math.sin(time*3+i*2)+1)/2,3);ctx.fillStyle="#fff4bd";ctx.shadowColor="#ffc34a";ctx.shadowBlur=6;ctx.beginPath();ctx.moveTo(sx,sy-r);ctx.lineTo(sx+r*.3,sy-r*.3);ctx.lineTo(sx+r,sy);ctx.lineTo(sx+r*.3,sy+r*.3);ctx.lineTo(sx,sy+r);ctx.lineTo(sx-r*.3,sy+r*.3);ctx.lineTo(sx-r,sy);ctx.lineTo(sx-r*.3,sy-r*.3);ctx.closePath();ctx.fill();}ctx.restore();
  }
  function clickedTarget(target,x,y){
    const unit=Math.min(width,height);
    const dx=x-target.x*width,dy=y-target.y*height;
    switch(target.type){
      case "VILLAGE_ART": return Math.abs(x/width-target.x)<=target.w/2 && Math.abs(y/height-target.y)<=target.h/2;
      case "T": return (dx/(unit*.093))**2+((dy+unit*.038)/(unit*.108))**2<=1 ||
        (Math.abs(dx)<=unit*.023 && dy>=0 && dy<=unit*.11);
      case "B": return (dx/(unit*.075))**2+(dy/(unit*.052))**2<=1 || ((dx+unit*.027)/(unit*.048))**2+((dy+unit*.023)/(unit*.045))**2<=1;
      case "H": case "HOME":{
        const w=unit*(target.type==="HOME"?.29:.255),h=unit*(target.type==="HOME"?.23:.205);
        return Math.abs(dx)<=w*.52 && dy>=-h*.47 && dy<=h*.55;
      }
      case "LAKE": return (dx/(width*.38))**2+(dy/(height*.27))**2<=1;
      case "DOCK": return x>=width*.77 && x<=width*.86 && y>=height*.23 && y<=height*.35;
      case "NPC": return Math.abs(dx)<=unit*.038 && dy>=-unit*.12 && dy<=unit*.03;
      case "FORCE": return x>=width*.865 && x<=width*.995 && y>=height*.285 && y<=height*.69;
      case "DOOR": return x>=width*.947 && x<=width*.996 && y>=height*.39 && y<=height*.61;
      default: return false;
    }
  }
  function dropCarriedMeat(){
    if(endingStarted||caught||dialogOpen||brewing||fishingGame)return false;
    if(panel===4&&bossStarted&&bossFed<5&&bossSources.size>=5&&bossMeat===5){
      bossBait.push({x:hero.x,y:hero.y});bossMeat=0;updateHud();return true;
    }
    if(panel===18&&carrying){
      if(!blocked(hero.x,hero.y)){carrying=false;meat.push({x:hero.x,y:hero.y,used:false,placed:true});}
      return true;
    }
    return false;
  }
  canvas.addEventListener("click",e=>{
    if(fishingGame){if(fishingGame.state==="aim"){castFishing();}return;}
    if(caught||dialogOpen||brewing)return;
    if(panel===4&&dropCarriedMeat())return;
    if(panel===18){
      const bounds=canvas.getBoundingClientRect();
      const x=(e.clientX-bounds.left)/bounds.width,y=(e.clientY-bounds.top)/bounds.height;
      const gate=nearestTarget();
      if(gate&&gate.title==='Northern Gate'&&clickedTarget(gate,x*width,y*height)){interact(gate);return;}
      if(!carrying){
        const unit=Math.min(width,height);
        // Click a previously placed piece to recover it before a dog eats it.
        // Prioritize this over ordinary meat pickup; placed bait is never auto-collected.
        const placed=meat.find(m=>m.placed&&!m.used&&
          Math.hypot((m.x-x)*width,(m.y-y)*height)<=unit*.09&&
          Math.hypot((m.x-hero.x)*width,(m.y-hero.y)*height)<=unit*.19);
        if(placed){
          // Cancel any dog investigation tied to this bait.
          for(const d of dogs){
            if(d.bait===placed&&d.mode==="investigate"){
              d.bait=null;d.target=null;d.mode="watch";d.timer=0;
            }
          }
          if(!dogs.some(d=>d.bait===placed&&d.mode==="eating")){
            placed.used=true;placed.claimed=false;carrying=true;
          }
          return;
        }
        // Give all four meat pickups a forgiving click target and reach.
        // Require a clear approach so meat cannot be grabbed through hedges.
        const m=meat.find(m=>{
          if(m.used||m.placed)return false;
          if(Math.hypot((m.x-x)*width,(m.y-y)*height)>unit*.07)return false;
          if(Math.hypot((m.x-hero.x)*width,(m.y-hero.y)*height)>unit*.17)return false;
          // Check only solid walls separating the cat and meat; the old
          // sampled blocked() ray also rejected pickups near hedge edges.
          for(const [a,b] of mazeHedges){
            const ax=a[0]*width,ay=a[1]*height,bx=b[0]*width,by=b[1]*height;
            const hx=hero.x*width,hy=hero.y*height,mx=m.x*width,my=m.y*height;
            const cross=(ux,uy,vx,vy)=>ux*vy-uy*vx;
            const rx=mx-hx,ry=my-hy,sx=bx-ax,sy=by-ay;
            const denom=cross(rx,ry,sx,sy);
            if(Math.abs(denom)<.0001)continue;
            const t=cross(ax-hx,ay-hy,sx,sy)/denom;
            const u=cross(ax-hx,ay-hy,rx,ry)/denom;
            if(t>.02&&t<.98&&u>=0&&u<=1)return false;
          }
          return true;
        });
        if(m){m.used=true;carrying=true;}
      }else{
        // Trackpad-friendly: any click in the maze drops the carried meat
        // at the cat's feet, rather than requiring a tiny click near the cat.
        // Do not place bait inside hedge collision.
        dropCarriedMeat();
      }
      return;
    }
    // Both conditions must hold: close enough to highlight, AND clicked on the object.
    const target=nearestTarget();
    if(!target)return;
    const bounds=canvas.getBoundingClientRect();
    const x=(e.clientX-bounds.left)*width/bounds.width;
    const y=(e.clientY-bounds.top)*height/bounds.height;
    if(clickedTarget(target,x,y))interact(target);
  });
  // Normalized maze hedge segments; same geometry drives drawing and collision.
  // Staggered garden hedges create one readable west-to-east route.
  // The bends and short branches add variety without closing the central passage.
  // Four alternating gates force a winding, continuous route through the maze.
  // Walls reach the screen edges, so the cat must go around each open end.
  // Geometry traced from the illustrated panel 18 (normalized 1632x960).
  // These segments replace the old vector maze and are collision-only.
  const mazeHedges=[
    [[.225,0],[.225,.565]],
    [[.385,.205],[.385,1]],
    [[.579,0],[.579,.565]],
    [[.743,.205],[.743,1]],
    [[.038,.135],[.145,.135]],[[.145,.135],[.145,.255]],
    [[.205,.775],[.205,1]],[[.205,.775],[.268,.775]],
    [[.557,.775],[.557,1]],[[.557,.775],[.625,.775]],
    [[.844,.135],[.925,.135]],[[.925,.135],[.925,.255]]
  ];
  // Dogs occupy the open corridors between the illustrated hedges.
  const dogSeeds=[
    {x:.155,y:.635,axis:"vertical",phase:0},
    {x:.315,y:.39,axis:"vertical",phase:4.2},
    {x:.495,y:.635,axis:"vertical",phase:7.8},
    {x:.665,y:.39,axis:"vertical",phase:2.5}
  ];
  let facing = "down", walking = false, walkTime = 0;
  let dogs=[], meat=[], carrying=false, caught=false, mazeClock=0, chaseTime=0;
  const catchModal=document.createElement("section");
  catchModal.id="caught-modal";
  catchModal.setAttribute("role","dialog");
  catchModal.setAttribute("aria-label","You got caught");
  catchModal.innerHTML='<div class="interaction-card"><h2>YOU GOT CAUGHT!</h2><div id="caught-actions"><button type="button" class="interaction-btn">TRY AGAIN</button></div></div>';
  document.querySelector("#game").appendChild(catchModal);
  catchModal.querySelector("button").addEventListener("click",()=>{if(panel===4){bossMeat+=bossBait.length*5;bossBait.length=0;boss.x=.49;boss.y=.49;boss.mode="watch";bossClock=0;bossChase=0;caught=false;hero.x=bossEntry.x;hero.y=bossEntry.y;catchModal.classList.remove("open");keys.clear();updateHud();}else resetMaze();});
  function resetMaze(){
    dogs=dogSeeds.map((d,i)=>({...d,id:i,mode:"watch",timer:0,target:null,x:d.x,y:d.y}));
    // Each bait sits beyond a guarded sightline, requiring a timed crossing to collect it, then a return to bait the dog.
    meat=[{x:.075,y:.30,used:false},{x:.315,y:.29,used:false},{x:.265,y:.87,used:false},{x:.685,y:.79,used:false}];
    carrying=false;caught=false;chaseTime=0;mazeClock=0;
    hero.x=.065;hero.y=.50;facing="right";
    catchModal.classList.remove("open");keys.clear();
  }
  // Initialize dog state without moving the cat away from the village spawn.
  resetMaze();
  hero.x=.5;hero.y=.57;facing="down";
  function dogFacing(d){
    if(d.boss)return [-Math.PI/2,0,Math.PI/2,Math.PI][Math.floor(bossClock/1)%4];
    const alternate=Math.floor((mazeClock+d.phase)/3)%2===0;
    return d.axis==="horizontal"?(alternate?0:Math.PI):(alternate?Math.PI/2:-Math.PI/2);
  }
  function sight(d,px,py){
    const dx=(px-d.x)*width,dy=(py-d.y)*height;
    const distance=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
    const delta=Math.atan2(Math.sin(angle-dogFacing(d)),Math.cos(angle-dogFacing(d)));
    // Match the exact visible red cone. Previously the drawn cone was larger
    // than detection and hidden hedge checks rejected visibly covered meat.
    return distance <= Math.min(width,height)*.37 && Math.abs(delta) <= Math.PI/5;
  }
  // Check the cat's visible body, not only its center point. A cat touching
  // any part of the rendered vision sector is spotted, including its outer edge.
  function catOverlapsVisionCone(d){
    const cx=hero.x*width,cy=hero.y*height;
    const dx=d.x*width,dy=d.y*height;
    const radius=Math.min(width,height)*.37;
    const angle=dogFacing(d);
    const halfAngle=Math.PI/5;
    const catRadius=Math.min(width,height)*.022;
    // Sample the cat's circular footprint, including its outer boundary.
    if(sight(d,hero.x,hero.y))return true;
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12;
      const px=cx+Math.cos(a)*catRadius;
      const py=cy+Math.sin(a)*catRadius;
      const vx=px-dx,vy=py-dy;
      const dist=Math.hypot(vx,vy);
      const diff=Math.atan2(Math.sin(Math.atan2(vy,vx)-angle),Math.cos(Math.atan2(vy,vx)-angle));
      if(dist<=radius && Math.abs(diff)<=halfAngle)return true;
    }
    return false;
  }
  // A rough, percussive double "woof": filtered noise plus a short chesty growl.
  // Avoid long pitched tones, which sounded like a spoken "uh-oh".
  let barkAudioContext=null,barkNoiseBuffer=null;
  function playGuardDogBark(){
    try{
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return;
      barkAudioContext??=new AC();
      const ctx=barkAudioContext;
      if(ctx.state==="suspended")ctx.resume().catch(()=>{});
      if(!barkNoiseBuffer){
        const length=Math.ceil(ctx.sampleRate*.36);
        barkNoiseBuffer=ctx.createBuffer(1,length,ctx.sampleRate);
        const samples=barkNoiseBuffer.getChannelData(0);
        for(let i=0;i<length;i++)samples[i]=Math.random()*2-1;
      }
      const now=ctx.currentTime+.015;
      for(const [offset,duration,level] of [[0,.14,.19],[.205,.17,.16]]){
        const t=now+offset;
        const noise=ctx.createBufferSource();
        noise.buffer=barkNoiseBuffer;
        const band=ctx.createBiquadFilter();
        band.type="bandpass";band.frequency.setValueAtTime(720,t);
        band.frequency.exponentialRampToValueAtTime(420,t+duration);
        band.Q.value=.65;
        const noiseGain=ctx.createGain();
        noiseGain.gain.setValueAtTime(.0001,t);
        noiseGain.gain.linearRampToValueAtTime(level,t+.012);
        noiseGain.gain.exponentialRampToValueAtTime(.0001,t+duration);
        noise.connect(band);band.connect(noiseGain);noiseGain.connect(ctx.destination);
        noise.start(t);noise.stop(t+duration+.01);
        const growl=ctx.createOscillator(),growlGain=ctx.createGain();
        growl.type="sawtooth";
        growl.frequency.setValueAtTime(135,t);
        growl.frequency.exponentialRampToValueAtTime(78,t+duration);
        growlGain.gain.setValueAtTime(.0001,t);
        growlGain.gain.linearRampToValueAtTime(.065,t+.016);
        growlGain.gain.exponentialRampToValueAtTime(.0001,t+duration);
        growl.connect(growlGain);growlGain.connect(ctx.destination);
        growl.start(t);growl.stop(t+duration+.01);
      }
    }catch(e){console.warn("Guard dog bark unavailable",e);}
  }
  // Trackpad-friendly pickup: collect unplaced meat by walking close to it.
  // Keep one piece at a time, and never collect bait already placed for dogs.
  function collectNearbyMeat(){
    if(panel!==18||carrying||caught||dialogOpen)return;
    const unit=Math.min(width,height);
    for(const m of meat){
      if(m.used||m.placed)continue;
      const distance=Math.hypot((m.x-hero.x)*width,(m.y-hero.y)*height);
      if(distance>unit*.075)continue;
      // Avoid reaching across a solid hedge segment.
      const hx=hero.x*width,hy=hero.y*height,mx=m.x*width,my=m.y*height;
      const cross=(ux,uy,vx,vy)=>ux*vy-uy*vx;
      const obstructed=mazeHedges.some(([a,b])=>{
        const ax=a[0]*width,ay=a[1]*height,bx=b[0]*width,by=b[1]*height;
        const rx=mx-hx,ry=my-hy,sx=bx-ax,sy=by-ay;
        const denom=cross(rx,ry,sx,sy);
        if(Math.abs(denom)<.0001)return false;
        const t=cross(ax-hx,ay-hy,sx,sy)/denom;
        const u=cross(ax-hx,ay-hy,rx,ry)/denom;
        return t>.02&&t<.98&&u>=0&&u<=1;
      });
      if(!obstructed){m.used=true;carrying=true;break;}
    }
  }
  function updateDogs(dt){
    if(panel!==18||caught||dialogOpen)return;
    collectNearbyMeat();
    mazeClock+=dt;
    for(const d of dogs){
      if(d.mode==="asleep")continue;
      if(d.mode==="investigate"){
        const dx=(d.target.x-d.x)*width,dy=(d.target.y-d.y)*height,dist=Math.hypot(dx,dy);
        if(dist<9){d.mode="eating";d.timer=0;continue;}
        const step=Math.min(dist,Math.min(width,height)*.18*dt);
        const nx=d.x+dx/dist*step/width,ny=d.y+dy/dist*step/height;
        // A distracted dog follows the bait it spotted, even across hedge geometry.
        // Keep this distinct from the cat's hedge collision.
        d.heading=Math.atan2(dy,dx);d.x=nx;d.y=ny;
        continue;
      }
      if(d.mode==="eating"){
        d.timer+=dt;
        if(d.timer>=3){
          if(d.bait)d.bait.used=true;
          d.bait=null;d.target=null;d.mode="asleep";d.timer=0;
        }
        continue;
      }
      // The cat is always caught when visible, even if meat is in the same cone.
      if(sight(d,hero.x,hero.y) || catOverlapsVisionCone(d)){
        if(d.mode!=="chase")playGuardDogBark();
        d.mode="chase";chaseTime=0;
      }else if(d.mode==="watch"){
        const bait=meat.find(m=>m.placed&&!m.used&&!m.claimed&&sight(d,m.x,m.y));
        if(bait){bait.claimed=true;d.bait=bait;d.mode="investigate";d.target={x:bait.x,y:bait.y};}
      }
      if(d.mode==="chase"){
        const dx=(hero.x-d.x)*width,dy=(hero.y-d.y)*height,dist=Math.hypot(dx,dy);
        if(dist>1){d.heading=Math.atan2(dy,dx);const step=Math.min(dist,Math.min(width,height)*.62*dt);d.x+=dx/dist*step/width;d.y+=dy/dist*step/height;}
      }
    }
    if(dogs.some(d=>d.mode==="chase")){
      chaseTime+=dt;
      if(chaseTime>.45||dogs.some(d=>Math.hypot((hero.x-d.x)*width,(hero.y-d.y)*height)<30)){
        caught=true;keys.clear();catchModal.classList.add("open");
      }
    }
  }
  // Stylized little steak: red cut of meat, pale fat rim and a highlight.
  function drawMeat(x,y,scale=1){
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    ctx.fillStyle="#f6d6b3";ctx.beginPath();
    ctx.moveTo(-13,-4);ctx.bezierCurveTo(-16,-13,-3,-16,5,-11);
    ctx.bezierCurveTo(18,-14,21,-2,13,7);ctx.bezierCurveTo(4,15,-12,10,-13,-4);ctx.fill();
    ctx.fillStyle="#b94e42";ctx.beginPath();
    ctx.moveTo(-10,-4);ctx.bezierCurveTo(-11,-10,-1,-12,5,-8);
    ctx.bezierCurveTo(15,-11,17,-1,10,5);ctx.bezierCurveTo(3,11,-10,7,-10,-4);ctx.fill();
    ellipse(2,-2,4,2.5,"#e58b7c");
    ctx.restore();
  }
  // The mouth is in a different place in each of the four cat views.
  // Coordinates are local to the cat sprite, before its 0.72 draw scale.
  function mouthPosition(){
    const offsets={
      right:[24,-17],left:[-24,-17],down:[0,-13],up:[0,-29]
    };
    const [mx,my]=offsets[facing];
    return {x:hero.x*width+mx*.8712,y:hero.y*height+my*.8712};
  }
  // Load the supplied ZIP directly: no manual extraction or added dependency.
  const dogFrames={up:[],down:[],left:[],right:[]};
  let dogSpritesReady=false;
  async function loadDogSprites(){
    try{
      const response=await fetch("assets/dogs/team1_dog_sprites_v1.zip");
      if(!response.ok)throw Error("Dog ZIP HTTP "+response.status);
      const bytes=new Uint8Array(await response.arrayBuffer());
      const view=new DataView(bytes.buffer);
      const u16=p=>view.getUint16(p,true),u32=p=>view.getUint32(p,true);
      const decoder=new TextDecoder();
      const loaded=[];
      // Read ZIP local headers (the supplied package contains regular deflated PNGs).
      for(let p=0;p+30<bytes.length;){
        if(u32(p)!==0x04034b50)break;
        const method=u16(p+8),size=u32(p+18),nameLength=u16(p+26),extraLength=u16(p+28);
        const name=decoder.decode(bytes.subarray(p+30,p+30+nameLength));
        const start=p+30+nameLength+extraLength;
        if(start+size>bytes.length)throw Error("Incomplete dog ZIP");
        const match=/^guard_dog_(up|down|left|right)_([012])\.png$/.exec(name);
        if(match){
          const compressed=bytes.slice(start,start+size);
          const stream=new Blob([compressed]).stream();
          const decoded=method===8?stream.pipeThrough(new DecompressionStream("deflate-raw")):stream;
          const png=await new Response(decoded).blob();
          const url=URL.createObjectURL(new Blob([png],{type:"image/png"}));
          const img=new Image();
          img.src=url;
          await img.decode();
          loaded.push({dir:match[1],index:Number(match[2]),img});
        }
        p=start+size;
      }
      if(loaded.length!==12)throw Error("Expected 12 dog frames, found "+loaded.length);
      for(const frame of loaded)dogFrames[frame.dir][frame.index]=frame.img;
      dogSpritesReady=true;
    }catch(err){console.warn("Guard dog sprite loading failed; using fallback artwork",err);}
  }
  loadDogSprites();
  function dogDirection(angle){
    const dx=Math.cos(angle),dy=Math.sin(angle);
    return Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");
  }
  function drawGuardDogSprite(d,u){
    const angle=d.mode==="watch"?dogFacing(d):(d.heading??dogFacing(d));
    const dir=dogDirection(angle);
    const moving=d.mode==="chase"||d.mode==="investigate";
    const frame=moving?Math.floor(mazeClock*8)%3:
      d.mode==="asleep"?0:d.mode==="eating"?Math.floor(d.timer*5)%3:Math.floor(mazeClock*1.5)%3;
    const img=dogFrames[dir][frame]||dogFrames[dir][0];
    if(!img)return false;
    const size=u*.078;
    const w=size*(img.naturalWidth/img.naturalHeight),h=size;
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.fillStyle="rgba(20,35,20,.24)";
    ctx.beginPath();ctx.ellipse(0,h*.38,w*.27,h*.09,0,0,Math.PI*2);ctx.fill();
    ctx.drawImage(img,-w/2,-h*.70,w,h);
    ctx.restore();
    return true;
  }
  const bossFrames={up:[],down:[],left:[],right:[]};
  async function loadBossSprites(){
    const res=await fetch("assets/dogs/team1_final_dog_boss_sprites_v1.zip");if(!res.ok)return;
    const data=new Uint8Array(await res.arrayBuffer()),v=new DataView(data.buffer),decoder=new TextDecoder();
    for(let p=0;p+46<=data.length;p++){
      if(v.getUint32(p,true)!==0x02014b50)continue;
      const n=v.getUint16(p+28,true),extra=v.getUint16(p+30,true),comment=v.getUint16(p+32,true),name=decoder.decode(data.subarray(p+46,p+46+n)),method=v.getUint16(p+10,true),size=v.getUint32(p+20,true),local=v.getUint32(p+42,true);
      p+=45+n+extra+comment;
      const m=/(?:^|[/_-])(up|down|front|forward|back|left|right)[_-]0?([0-9]+)\.png$/i.exec(name);if(!m||name.includes("__MACOSX"))continue;
      const dir=({front:"down",forward:"down",back:"up"})[m[1].toLowerCase()]||m[1].toLowerCase();
      const offset=local+30+v.getUint16(local+26,true)+v.getUint16(local+28,true);
      let raw=data.slice(offset,offset+size);if(method===8)raw=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());else if(method!==0)continue;
      const img=new Image(),url=URL.createObjectURL(new Blob([raw],{type:"image/png"}));try{img.src=url;await img.decode();bossFrames[dir][Number(m[2])]=img;}finally{URL.revokeObjectURL(url);}
    }
  }
  loadBossSprites().catch(console.warn);
  function updateBoss(dt){
    if(panel!==4){bossWasHere=false;return;}
    if(!bossWasHere){bossWasHere=true;bossEntry={x:hero.x,y:hero.y};if(bossFed<5){boss.x=.49;boss.y=.49;boss.mode="watch";bossClock=0;bossMeat+=bossBait.length*5;bossBait.length=0;updateHud();}}
    if(!bossStarted&&!dialogOpen){bossStarted=true;updateHud();dialogOpen=true;keys.clear();modal.classList.add("open");modal.querySelector("#interaction-title").textContent="BIG BAD ROSCO!";const p=modal.querySelector("#interaction-description");p.hidden=false;p.textContent="Oh no! It's Big Bad Rosco! You'll need a lot of meat to put this big guy to sleep. Look for five pieces of meat back at the dog house.";modal.querySelector("#interaction-actions").replaceChildren(button("OK",closeInteraction));return;}
    if(dialogOpen||caught||bossFed>=5)return;
    if(boss.mode==="watch"){
      bossClock+=dt;
      if(catOverlapsVisionCone(boss)){boss.mode="chase";bossChase=0;playGuardDogBark();}
      else{const bait=bossBait.find(m=>sight(boss,m.x,m.y));if(bait){boss.target=bait;boss.mode="investigate";}}
    }
    if(boss.mode==="chase"||boss.mode==="investigate"||boss.mode==="return"){
      const target=boss.mode==="chase"?hero:boss.mode==="return"?{x:.49,y:.49}:boss.target;
      const dx=(target.x-boss.x)*width,dy=(target.y-boss.y)*height,d=Math.hypot(dx,dy),step=Math.min(d,Math.min(width,height)*(boss.mode==="chase"?.62:.18)*dt);
      if(d>1){boss.heading=Math.atan2(dy,dx);boss.x+=dx/d*step/width;boss.y+=dy/d*step/height;}
      if(boss.mode==="chase"){bossChase+=dt;if(bossChase>.45||d<30){caught=true;keys.clear();catchModal.classList.add("open");}}
      else if(d<9){if(boss.mode==="return"){boss.mode="watch";}else{boss.mode="eating";boss.timer=0;}}
    }else if(boss.mode==="eating"){
      boss.timer+=dt;if(boss.timer>=3){bossBait.splice(bossBait.indexOf(boss.target),1);bossFed=5;boss.mode="asleep";boss.heading=-Math.PI/2;updateHud();}
    }
  }
  function drawBoss(){
    if(panel!==4)return;
    const u=Math.min(width,height),x=boss.x*width,y=boss.y*height,a=boss.mode==="watch"?dogFacing(boss):boss.heading;
    for(const m of bossBait)drawMeat(m.x*width,m.y*height,.65+4*.16);
    if(boss.mode==="watch"){ctx.fillStyle="rgba(225,45,45,.24)";ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,u*.37,a-Math.PI/5,a+Math.PI/5);ctx.closePath();ctx.fill();}
    const frames=bossFrames[dogDirection(a)].filter(Boolean),img=frames[boss.mode==="asleep"?0:Math.floor(performance.now()/(boss.mode==="watch"?650:150))%frames.length];
    ctx.save();ctx.translate(x,y);
    if(img){const h=u*.17,w=h*img.naturalWidth/img.naturalHeight;ctx.imageSmoothingEnabled=false;ctx.drawImage(img,-w/2,-h*.70,w,h);}
    else drawGuardDogSprite(boss,u*2);
    ctx.restore();
    if(boss.mode==="asleep"){ctx.fillStyle="#fff5d9";ctx.font="bold "+Math.round(u*.03)+"px sans-serif";ctx.fillText("Z z z",x+u*.05,y-u*.12);}
  }
  function drawMazeActors(){
    if(panel!==18)return;
    const u=Math.min(width,height);
    for(const m of meat)if(!m.used){
      const x=m.x*width,y=m.y*height;
      drawMeat(x,y,Math.max(.7,u/850));
    }
    for(const d of dogs){
      const x=d.x*width,y=d.y*height;
      if(d.mode==="watch"){
        const a=dogFacing(d),radius=u*.37;
        ctx.fillStyle="rgba(225,45,45,.24)";ctx.beginPath();ctx.moveTo(x,y);
        ctx.arc(x,y,radius,a-Math.PI/5,a+Math.PI/5);ctx.closePath();ctx.fill();
      }
      ctx.save();ctx.translate(x,y);
      if(!dogSpritesReady||!drawGuardDogSprite(d,u)){
        // Fallback until ZIP frames finish loading.
        ctx.rotate(d.mode==="watch"?dogFacing(d):(d.heading??0));
        ellipse(0,0,u*.029,u*.023,"#9d7047");
        ellipse(u*.019,0,u*.022,u*.020,"#c59159");
        ellipse(u*.024,-u*.019,u*.010,u*.012,"#6b4631");
        ellipse(u*.024,u*.019,u*.010,u*.012,"#6b4631");
        ellipse(u*.036,-u*.007,u*.003,u*.003,"#2d302a");
        ellipse(u*.036,u*.007,u*.003,u*.003,"#2d302a");
      }
      ctx.restore();
      if(d.mode==="asleep"){
        // Gentle rising sleep letters above the dog, no permanent HUD text.
        ctx.save();ctx.fillStyle="#f9f4dd";ctx.strokeStyle="#315d48";ctx.lineWidth=2;ctx.font=`900 ${Math.max(15,u*.023)}px Nunito,system-ui,sans-serif`;ctx.textAlign="center";
        for(let j=0;j<3;j++){const rise=(mazeClock*.35+j/3)%1;const zx=x+u*(.018+j*.018),zy=y-u*(.045+rise*.075);ctx.strokeText("z",zx,zy);ctx.fillText("z",zx,zy);}
        ctx.restore();
      }
    }
    if(carrying && facing!=="up"){
      const mouth=mouthPosition();
      drawMeat(mouth.x,mouth.y,.65);
    }
  }

  // Team 1 pixel-art village: original low-resolution raster artwork.
  // Art-only layer: uses the existing normalized object positions and path layout.
  // Collisions, quests, click targets, transitions and controls remain unchanged.
  const pixelCanvas=document.createElement("canvas");
  const px=pixelCanvas.getContext("2d",{alpha:false});
  let pixelCacheKey="";
  function pixelVillage(){
    const scale=3, pw=Math.max(1,Math.ceil(width/scale)),ph=Math.max(1,Math.ceil(height/scale));
    const key=pw+"x"+ph;
    if(pixelCacheKey!==key){
      pixelCacheKey=key;pixelCanvas.width=pw;pixelCanvas.height=ph;
      let seed=41371;
      const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
      const rect=(x,y,w,h,c)=>{px.fillStyle=c;px.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));};
      const dot=(x,y,c,s=1)=>rect(x,y,s,s,c);
      const ox=x=>x*pw,oy=y=>y*ph,u=Math.min(pw,ph);
      // Dense hand-pixeled meadow: multiple ground shades, grass clusters and flowers.
      rect(0,0,pw,ph,"#7db647");
      for(let i=0;i<pw*ph/3;i++){
        const x=Math.floor(rand()*pw),y=Math.floor(rand()*ph);
        dot(x,y,["#6aa73c","#91c657","#9acc59","#5e9b37","#abd264"][Math.floor(rand()*5)],1+Math.floor(rand()*2));
      }
      for(let i=0;i<Math.round(pw*ph/850);i++){
        const x=rand()*pw,y=rand()*ph;
        rect(x,y,2,4,"#3f8a38");rect(x-2,y+2,2,2,"#4e9b39");rect(x+2,y+1,2,3,"#b1d66b");
      }
      // Crossroads retain the original 50% / 52% path alignments.
      const vLeft=ox(.5)-u*.06,vRight=ox(.5)+u*.06;
      const hTop=oy(.52)-u*.05,hBottom=oy(.52)+u*.05;
      rect(vLeft,0,vRight-vLeft,ph,"#ae713e");
      rect(0,hTop,pw,hBottom-hTop,"#ae713e");
      rect(vLeft+2,0,vRight-vLeft-4,ph,"#d99b59");
      rect(0,hTop+2,pw,hBottom-hTop-4,"#d99b59");
      for(let i=0;i<pw*ph/30;i++){
        const x=Math.floor(rand()*pw),y=Math.floor(rand()*ph);
        if((x>=vLeft&&x<=vRight)||(y>=hTop&&y<=hBottom)){
          dot(x,y,["#e9ad68","#bf8045","#f2bb77","#c88d52"][Math.floor(rand()*4)],1+Math.floor(rand()*2));
        }
      }
      // Short tufts and bright wildflowers, kept out of the main road.
      for(let i=0;i<65;i++){
        const x=Math.floor(rand()*pw),y=Math.floor(rand()*ph);
        if((x>vLeft-6&&x<vRight+6)||(y>hTop-6&&y<hBottom+6))continue;
        const c=["#fff4d0","#f8c9df","#f9dd77"][Math.floor(rand()*3)];
        dot(x-2,y,c,2);dot(x+2,y,c,2);dot(x,y-2,c,2);dot(x,y+2,c,2);dot(x,y,"#e99c37",2);
      }
      function cottage(nx,ny,type){
        const x=ox(nx),y=oy(ny),w=u*(type==="HOME"?.29:.255),h=u*(type==="HOME"?.23:.205);
        const left=Math.round(x-w*.50),top=Math.round(y-h*.48),ww=Math.round(w),hh=Math.round(h);
        const roof=type==="HOME"?"#c85632":nx>.5?"#326b9e":"#8651a0";
        const roofLight=type==="HOME"?"#ef8a43":nx>.5?"#529bc3":"#ae70bb";
        rect(left+3,top+hh*.32,ww-6,hh*.7,"#634936");
        rect(left+5,top+hh*.34,ww-10,hh*.66,"#e6bf83");
        for(let yy=top+hh*.35;yy<top+hh;yy+=6)rect(left+5,yy,ww-10,1,"#cb9e6c");
        rect(left-4,top+hh*.08,ww+8,hh*.3,"#533c36");
        rect(left-3,top+hh*.03,ww+6,hh*.27,roof);
        for(let yy=top+hh*.06;yy<top+hh*.29;yy+=5){
          for(let xx=left;xx<left+ww;xx+=10){
            rect(xx+(Math.floor(yy/5)%2)*4,yy,8,2,roofLight);
          }
        }
        rect(left+ww*.16,top+hh*.47,ww*.17,hh*.23,"#4b463b");
        rect(left+ww*.18,top+hh*.49,ww*.13,hh*.18,"#82c7d3");
        rect(left+ww*.67,top+hh*.47,ww*.17,hh*.23,"#4b463b");
        rect(left+ww*.69,top+hh*.49,ww*.13,hh*.18,"#82c7d3");
        rect(left+ww*.49,top+hh*.47,2,hh*.23,"#f3df9a");
        rect(left+ww*.16,top+hh*.58,ww*.17,2,"#f3df9a");
        rect(left+ww*.67,top+hh*.58,ww*.17,2,"#f3df9a");
        rect(left+ww*.40,top+hh*.64,ww*.20,hh*.36,"#5e4939");
        rect(left+ww*.42,top+hh*.66,ww*.16,hh*.34,"#347b9b");
        dot(left+ww*.55,top+hh*.83,"#f7cf67",2);
        rect(left+ww*.12,top+hh*.70,ww*.22,3,"#6a5239");
        rect(left+ww*.66,top+hh*.70,ww*.22,3,"#6a5239");
        for(let i=0;i<14;i++){
          const bx=left+ww*(i%7<3?.12:.66)+rand()*ww*.20;
          dot(bx,top+hh*.68-rand()*5,["#f4a7bf","#fff0b2","#d76d8e"][i%3],2);
        }
        if(type==="HOME"){
          // Paw marks identify the quest-relevant home.
          for(const q of [.24,.76]){
            const xx=left+ww*q,yy=top+hh*.83;
            dot(xx,yy,"#f7d88a",3);dot(xx-3,yy-4,"#f7d88a",2);dot(xx+1,yy-5,"#f7d88a",2);dot(xx+4,yy-3,"#f7d88a",2);
          }
        }
      }
      function tree(nx,ny){
        const x=ox(nx),y=oy(ny),r=u*.092;
        rect(x-r*.18,y+r*.20,r*.36,r*.85,"#75492e");
        for(let i=0;i<18;i++){
          const a=i*2.399,rr=r*(.35+.5*rand()),cx=x+Math.cos(a)*rr,cy=y-r*.30+Math.sin(a)*rr*.72;
          const cr=r*(.30+rand()*.20);
          rect(cx-cr,cy-cr,cr*2,cr*2,["#245b37","#347943","#47964b","#6eb64e","#a1d45a"][i%5]);
          for(let j=0;j<6;j++)dot(cx+(rand()-.5)*cr*2,cy+(rand()-.5)*cr*2,"#b6dd62",2);
        }
      }
      function bush(nx,ny){
        const x=ox(nx),y=oy(ny),r=u*.065;
        for(let i=0;i<14;i++){
          const a=i*2.4,cx=x+Math.cos(a)*r*.65,cy=y+Math.sin(a)*r*.40;
          rect(cx-r*.32,cy-r*.30,r*.64,r*.60,["#225d3c","#397c43","#4b9a4c","#83be53"][i%4]);
        }
        for(let i=0;i<11;i++)dot(x+(rand()-.5)*r*1.5,y+(rand()-.5)*r*.9,"#f6b14a",2);
      }
      // These coordinates come from the existing Panel 1 object array.
      tree(.16,.20);bush(.82,.78);
      cottage(.78,.19,"H");cottage(.18,.78,"H");cottage(.36,.24,"HOME");
    }
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(pixelCanvas,0,0,width,height);
    ctx.restore();
  }

  // Illustrated village screens. Load each independently, retaining vector
  // fallback if an image is unavailable.
  const illustratedPanels = new Set([1,2,3,4,5,6,7,8,10,11,12,13,15,16,17,18,19,20,21,22,23,24,25]);
  const panelArt = new Map();
  for(const id of illustratedPanels){
    const img=new Image();
    img.src="art/team1_panel_"+String(id).padStart(2,"0")+([6,11,16,18,25].includes(id)?"_locked":"")+".webp";
    panelArt.set(id,img);
  }
  const panel25Unlocked=new Image();
  panel25Unlocked.src="art/team1_panel_25_unlocked.webp";
  const panel18Unlocked=new Image();
  panel18Unlocked.src='art/team1_panel_18_unlocked.webp';
  const panel6Unlocked=new Image();
  panel6Unlocked.src="art/team1_panel_06_unlocked.webp";
  let gateVfxStart=0;
  const panel16Unlocked=new Image();
  panel16Unlocked.src="art/team1_panel_16_unlocked.webp";
  let doorVfxStart=0;
  const panel11Unlocked=new Image();
  panel11Unlocked.src="art/team1_panel_11_unlocked.webp";
  let forceVfxStart=0;
  function drawRescueCages(img){
    // The supplied background has kittens baked in. Replace their interior
    // pixels with a dark cage interior, then render the existing cat sprites
    // and redraw the foreground bars from the original art.
    const sw=img.naturalWidth,sh=img.naturalHeight;
    const kinds=["black","gray_tabby","calico"];
    for(let i=0;i<3;i++){
      const cx=[.212,.371,.530][i],l=cx-.025,r=cx+.025,t=.675,b=.782;
      const gradient=ctx.createLinearGradient(0,t*height,0,b*height);
      gradient.addColorStop(0,"#30231d");gradient.addColorStop(.78,"#443126");gradient.addColorStop(1,"#775038");
      ctx.fillStyle=gradient;ctx.fillRect(l*width,t*height,(r-l)*width,(b-t)*height);
      if(!rescuedKittens[i]){
        const kind=kinds[i],sprite=catFrames[kind]?.down?.[0],bounds=catBounds[kind];
        if(sprite&&bounds){
          const h=Math.min(height*.076, width*.044),w=h*bounds.w/bounds.h;
          ctx.imageSmoothingEnabled=false;
          ctx.drawImage(sprite,bounds.x,bounds.y,bounds.w,bounds.h,cx*width-w/2,b*height-h,w,h);
        }
      }
      ctx.imageSmoothingEnabled=true;
      // Preserve the cage's actual metal bars over the replaced interior.
      for(const bx of [cx-.018,cx,cx+.018]){
        const bw=.0045;
        ctx.drawImage(img,(bx-bw/2)*sw,t*sh,bw*sw,.022*sh,(bx-bw/2)*width,t*height,bw*width,(b-t)*height);
      }
      if(rescuedKittens[i]){
        // Hide the baked padlock and draw an open lock on the cage frame.
        const lx=cx+.039,ly=.722;
        ctx.fillStyle="#47362a";ctx.fillRect((lx-.013)*width,(ly-.025)*height,.026*width,.050*height);
        ctx.strokeStyle="#d7ae52";ctx.lineWidth=Math.max(2,height*.003);
        ctx.beginPath();ctx.arc(lx*width,(ly-.011)*height,height*.010,Math.PI,Math.PI*2);ctx.stroke();
        ctx.fillStyle="#d7ae52";ctx.fillRect((lx-.008)*width,ly*height,.016*width,.020*height);
      }
    }
  }
  function drawIllustratedPanel(){
    const fallback=panelArt.get(panel);
    const img=panel===25&&parents[0].released&&panel25Unlocked.complete&&panel25Unlocked.naturalWidth?panel25Unlocked:panel===18&&mazeGateOpen&&panel18Unlocked.complete&&panel18Unlocked.naturalWidth?panel18Unlocked:panel===16&&doorOpen&&panel16Unlocked.complete&&panel16Unlocked.naturalWidth?panel16Unlocked:
      panel===6&&villageGateOpen&&panel6Unlocked.complete&&panel6Unlocked.naturalWidth?panel6Unlocked:
      panel===11&&forceFieldRemoved&&panel11Unlocked.complete&&panel11Unlocked.naturalWidth?panel11Unlocked:fallback;
    if(!img||!img.complete||!img.naturalWidth)return false;
    ctx.save();
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(img,0,0,width,height);
    if(panel===22)drawRescueCages(img);
    if(panel===16&&doorVfxStart){
      const elapsed=(performance.now()-doorVfxStart)/1000;
      if(elapsed<.9){
        ctx.save();ctx.globalAlpha=1-elapsed/.9;
        for(let i=0;i<16;i++){
          const angle=i*2.399+elapsed;
          const radius=Math.min(width,height)*(.025+elapsed*.13);
          ctx.fillStyle=i%2?"#fff6ac":"#f9d065";
          ctx.fillRect(width*.905+Math.cos(angle)*radius,height*.34+Math.sin(angle)*radius,5,5);
        }
        ctx.restore();
      }else doorVfxStart=0;
    }
    if(panel===6&&gateVfxStart){
      const elapsed=(performance.now()-gateVfxStart)/1000;
      if(elapsed<.9){
        const strength=1-elapsed/.9;
        ctx.save();ctx.globalAlpha=strength;
        const cx=width*.5,cy=height*.74;
        for(let i=0;i<14;i++){
          const angle=i*Math.PI*2/14+elapsed;
          const radius=Math.min(width,height)*(.045+elapsed*.12);
          const x=cx+Math.cos(angle)*radius,y=cy+Math.sin(angle)*radius;
          ctx.fillStyle=i%2?"#fff5a3":"#ffd25a";
          ctx.fillRect(x-3,y-3,6,6);
        }
        ctx.restore();
      }else gateVfxStart=0;
    }
    if(panel===11&&forceVfxStart){
      const elapsed=(performance.now()-forceVfxStart)/1000;
      if(elapsed<1.15){
        const power=1-elapsed/1.15;
        const cx=width*.925,cy=height*.47;
        ctx.save();ctx.globalCompositeOperation="screen";
        const glow=ctx.createRadialGradient(cx,cy,5,cx,cy,width*.23);
        glow.addColorStop(0,"rgba(240,255,255,"+(.7*power)+")");
        glow.addColorStop(.4,"rgba(143,90,255,"+(.35*power)+")");
        glow.addColorStop(1,"rgba(120,80,255,0)");
        ctx.fillStyle=glow;ctx.fillRect(cx-width*.24,cy-width*.24,width*.48,width*.48);
        for(let i=0;i<24;i++){
          const angle=i*2.39996+elapsed*2;
          const distance=(.015+elapsed*.15+(i%5)*.008)*Math.min(width,height);
          const x=cx+Math.cos(angle)*distance,y=cy+Math.sin(angle)*distance;
          ctx.fillStyle=i%2?"#a8f8ff":"#e4b4ff";
          ctx.globalAlpha=power;ctx.fillRect(x,y,3+(i%3)*2,3+(i%3)*2);
        }
        ctx.restore();
      }else forceVfxStart=0;
    }
    ctx.restore();
    return true;
  }
  function scenery() {
    if(insideDogHouse){if(dogHouseInterior.complete&&dogHouseInterior.naturalWidth)ctx.drawImage(dogHouseInterior,0,0,width,height);else{ctx.fillStyle="#59452f";ctx.fillRect(0,0,width,height);}return;}
    if(insideFishing){if(fishingInterior.complete&&fishingInterior.naturalWidth)ctx.drawImage(fishingInterior,0,0,width,height);else{ctx.fillStyle="#59452f";ctx.fillRect(0,0,width,height);}return;}
    if(insideAlchemist){if(alchemistInterior.complete&&alchemistInterior.naturalWidth)ctx.drawImage(alchemistInterior,0,0,width,height);else{ctx.fillStyle="#59452f";ctx.fillRect(0,0,width,height);}if(!catBounds.alchemist){ctx.fillStyle="#b99ae7";ctx.beginPath();ctx.ellipse(width*.5,height*.43,20,26,0,0,Math.PI*2);ctx.fill();}return;}
    if(insideHome){if(homeInterior.complete&&homeInterior.naturalWidth)ctx.drawImage(homeInterior,0,0,width,height);return;}
    if(drawIllustratedPanel())return;
    // Soft grassy meadow, with tiny deterministic blades and flowers.
    shape(0,0,width,height,"#a4c68b");
    const unit=Math.min(width,height);
    for(let i=0;i<175;i++){
      const seed=i*79+panel*137;
      const x=((seed*37)%997)/997*width, y=((seed*83)%991)/991*height;
      ctx.strokeStyle=i%3===0?"#8eb87b":"#94bd81";
      ctx.lineWidth=Math.max(1,unit*.0025);ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(x-5,y-7);ctx.lineTo(x,y+5);ctx.lineTo(x+5,y-8);ctx.stroke();
    }
    for(let i=0;i<12;i++){
      const x=(((i*199+panel*61)%997)/997)*width;
      const y=(((i*307+panel*71)%991)/991)*height;
      ellipse(x,y,unit*.012,unit*.012,"#f5e8a7");
      ellipse(x,y,unit*.004,unit*.004,"#f4c965");
    }
    // Village clearings and the students' winding route through the lower panels.
    if ([1,2,7].includes(panel)) {
      path([[.50,0],[.50,.5],[.50,1]],Math.min(width,height)*.12,"#b89e79");
      path([[0,.52],[.50,.52],[1,.52]],Math.min(width,height)*.10,"#b89e79");
    }
    if (panel===6) {
      // One clear north-south path with a short branch toward Panel 7.
      path([[.50,0],[.50,.52],[.50,1]],Math.min(width,height)*.14,"#b89e79");
      path([[.50,.52],[1,.52]],Math.min(width,height)*.10,"#b89e79");
    }
    if ([11,16,21].includes(panel)) {
      path([[.50,0],[.50,.32],[.40,.65],[.50,1]],Math.min(width,height)*.17,"#b89e79");
    }
    if (panel===11) path([[.45,.38],[.63,.48],[1,.76]],Math.min(width,height)*.13,"#b89e79");
    if (panel===12) path([[0,.76],[.50,.78],[1,.82]],Math.min(width,height)*.13,"#b89e79");
    if (panel===16) path([[.50,.47],[.70,.47],[1,.50]],Math.min(width,height)*.14,"#b89e79");
    if (panel===17) path([[0,.50],[.48,.51],[1,.50]],Math.min(width,height)*.14,"#b89e79");


    // Second half of the students' level map: connected trails and landmarks.
    const newTrails={
      3:[[[0,.52],[.48,.52],[.48,1]]],
      4:[[[0,.52],[.50,.52],[.50,.12],[1,.52]]],
      5:[[[0,.52],[.65,.52],[.65,1]]],
      8:[[[.48,0],[.48,.52],[1,.52]]],
      9:[[[0,.52],[1,.52]]],
      10:[[[.65,0],[.65,1]],[[0,.52],[.65,.52]]],
      13:[[[0,.52],[1,.52]]],14:[[[0,.52],[1,.52]]],
      15:[[[.65,0],[.65,1]],[[0,.52],[.65,.52]]],
      18:[[[0,.50],[1,.50]]],
      19:[[[0,.50],[1,.50]],[[.52,.50],[.52,1]]],
      20:[[[0,.50],[1,.50]],[[.50,.50],[.50,1]]],
      23:[[[0,.55],[1,.55]]],
      24:[[[.52,0],[.52,.55],[0,.55],[1,.55]]],
      25:[[[0,.55],[.50,.55],[.50,0]]]
    };
    for(const points of newTrails[panel]||[])path(points,unit*.12,"#b89e79");

    if(panel===22)path([[1,.55],[.84,.55],[.84,.73]],unit*.12,"#b89e79");
    if(panel===18&&!illustratedPanels.has(panel)){
      // Garden-maze walls: leafy hedges with flowering corners and textured bases.
      for(const [a,b] of mazeHedges){
        const x1=a[0]*width,y1=a[1]*height,x2=b[0]*width,y2=b[1]*height;
        ctx.strokeStyle="#275e3c";ctx.lineWidth=unit*.080;ctx.lineCap="round";
        ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
        const len=Math.hypot(x2-x1,y2-y1);
        for(let d=0;d<=len;d+=unit*.034){
          const t=len?d/len:0,x=x1+(x2-x1)*t,y=y1+(y2-y1)*t;
          ellipse(x-unit*.012,y-unit*.012,unit*.034,unit*.030,"#3b8050");
          ellipse(x+unit*.013,y+unit*.009,unit*.029,unit*.026,"#4c945a");
          if(Math.floor(d/(unit*.034))%7===0){ellipse(x-unit*.004,y-unit*.023,unit*.008,unit*.008,"#f4d9a3");ellipse(x+unit*.002,y-unit*.024,unit*.004,unit*.004,"#fff8dd");}
        }
      }
    }
    if(panel===22){
      // Doghouse and pens; rescue gameplay is not yet implemented.
      shape(width*.58,height*.18,width*.27,height*.27,"#76573e");
      shape(width*.61,height*.24,width*.21,height*.20,"#b48b65");
      shape(width*.68,height*.31,width*.07,height*.13,"#493b32");
      for(let i=0;i<3;i++)shape(width*(.19+i*.14),height*.70,width*.10,height*.13,"#977954");
    }
    for (const [type,nx,ny] of objects[panel] || []) {
      const x=nx*width,y=ny*height,unit=Math.min(width,height);
      if(type==="T") {
        ellipse(x,y+unit*.05,unit*.095,unit*.034,"rgba(38,74,43,.3)");
        shape(x-unit*.023,y,unit*.046,unit*.11,"#806043");
        ellipse(x,y-unit*.038,unit*.093,unit*.108,"#286842");
        ellipse(x-unit*.033,y-unit*.072,unit*.055,unit*.057,"#4c9259");
      } else if(type==="B") {
        ellipse(x,y,unit*.075,unit*.052,"#286842");
        ellipse(x-unit*.027,y-unit*.023,unit*.048,unit*.045,"#4c9259");
      } else if(type==="LAKE") {
        ellipse(x,y,width*.38,height*.27,"#4c829b");
        ellipse(x,y,width*.35,height*.24,"#508ca4");
        shape(x+width*.29,y-height*.06,width*.09,height*.12,"#94734d"); // dock
      } else {
        const big=type==="HOME", w=unit*(big?.29:.255),h=unit*(big?.23:.205);
        ellipse(x,y+h*.54,w*.68,h*.22,"rgba(40,75,41,.27)");
        shape(x-w*.48,y-h*.32,w*.96,h*.87,"#8b6249");
        shape(x-w*.52,y-h*.47,w*1.04,h*.20,"#654632");
        // Roof shingles, two windows, and a properly sized front door.
        ctx.strokeStyle="#b79669";ctx.lineWidth=3;
        for(let k=-3;k<=3;k++){ctx.beginPath();ctx.moveTo(x+k*w*.13,y-h*.44);ctx.lineTo(x+(k+1)*w*.13,y-h*.31);ctx.stroke();}
        for(const side of [-1,1]){
          shape(x+side*w*.28-w*.10,y-h*.13,w*.20,h*.26,"#5c4735");
          shape(x+side*w*.28-w*.075,y-h*.105,w*.15,h*.20,"#87c8d2");
          shape(x+side*w*.28-w*.007,y-h*.105,w*.014,h*.20,"#f2d8a5");
          shape(x+side*w*.28-w*.075,y-h*.015,w*.15,h*.014,"#f2d8a5");
        }
        shape(x-w*.12,y+h*.06,w*.24,h*.49,"#e1bd82");
        shape(x-w*.065,y+h*.12,w*.13,h*.19,"#85bfcb");
        ellipse(x+w*.075,y+h*.39,unit*.005,unit*.005,"#74502e");
        if(big){
          // A pair of paw prints on the front wall marks the cat's special home.
          for(const px of [-.27,.27]){
            const pawX=x+px*w,pawY=y+h*.30;
            ellipse(pawX,pawY,unit*.010,unit*.008,"#f2d8a5");
            for(const [ox,oy] of [[-.012,-.013],[-.004,-.019],[.005,-.019],[.013,-.013]]){
              ellipse(pawX+unit*ox,pawY+unit*oy,unit*.004,unit*.005,"#f2d8a5");
            }
          }
        }
      }
    }
    if(panel===11 && !forceFieldRemoved) {
      // Magical barrier across the right-hand path exit, leading to Panel 12.
      const shimmer=(Math.sin(performance.now()/270)+1)/2;
      shape(width*.960,height*.66,width*.028,height*.20,"rgba(70,215,238,"+(.70+shimmer*.25)+")");
      shape(width*.953,height*.66,width*.042,height*.20,"rgba(95,224,240,.28)");
    }
    if(panel===16 && !doorOpen) {
      // Ordinary locked wooden door at the right-hand path exit.
      shape(width*.947,height*.39,width*.049,height*.22,"#59402d");
      shape(width*.954,height*.40,width*.035,height*.20,"#a77c51");
      ellipse(width*.979,height*.51,Math.min(width,height)*.006,Math.min(width,height)*.006,"#e5c66e");
    }
  }

  // Four cosmetic cats, read directly from the checked-in sprite archive.
  // Keep the ZIP intact: browser-native streaming decompression avoids a build step.
  const catKinds = [
    ["tuxedo","Tuxedo"],["gray_tabby","Gray Tabby"],
    ["calico","Calico"],["black","Black"]
  ];
  const catFrames = {};
  const catBounds = {};
  let selectedCat = null, catAssetsReady = false;
  const catScreen = document.createElement("section");
  catScreen.id = "choose-cat";
  catScreen.style.cssText = "position:absolute;inset:0;z-index:100;display:grid;place-items:center;background:linear-gradient(155deg,#1a4438,#32644a);padding:20px;overflow:auto";
  catScreen.innerHTML = '<div style="width:min(690px,100%);padding:26px;border:3px solid #e9d9aa;border-radius:24px;background:#fff9e8;box-shadow:0 20px 60px #102e2566;text-align:center"><h1 style="margin:0 0 20px;color:#286348;font-size:clamp(26px,4vw,38px)">Choose Your Cat</h1><div id="cat-choices" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px"></div><p id="cat-loading" role="status" style="min-height:24px;font-weight:800;color:#53705c">Loading cats…</p><button id="cat-play" type="button" disabled style="background:#2b9257;color:white;border:0;border-radius:14px;padding:14px 34px;font:900 18px Nunito,system-ui,sans-serif;cursor:pointer;opacity:.5">LET\'S PLAY!</button></div>';
  document.querySelector("#game").appendChild(catScreen);
  const catChoices = catScreen.querySelector("#cat-choices");
  const catPlay = catScreen.querySelector("#cat-play");
  const catStatus = catScreen.querySelector("#cat-loading");
  const catCards = new Map();
  function chooseCat(id) {
    selectedCat = id;
    for (const [key,card] of catCards) {
      const active = key === id;
      card.style.borderColor = active ? "#2b9257" : "#e7d7ad";
      card.style.background = active ? "#d8f3df" : "#fffdf6";
      card.setAttribute("aria-pressed",String(active));
    }
    catPlay.disabled = !catAssetsReady;
    catPlay.style.opacity = catAssetsReady ? "1" : ".5";
  }
  for (const [id,name] of catKinds) {
    const card = document.createElement("button");
    card.type = "button";
    card.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0;padding:10px;border:3px solid #e7d7ad;border-radius:16px;background:#fffdf6;color:#254a37;font:900 16px Nunito,system-ui,sans-serif;cursor:pointer";
    const portrait = document.createElement("img");
    portrait.alt = ""; portrait.width = 80; portrait.height = 80;
    portrait.draggable = false;
    portrait.style.cssText = "width:80px;height:80px;object-fit:contain;image-rendering:pixelated;-webkit-user-drag:none;pointer-events:none";
    card.append(portrait,document.createTextNode(name));
    card.addEventListener("click",()=>chooseCat(id));
    catChoices.appendChild(card); catCards.set(id,card);
  }
  catPlay.addEventListener("click",()=>{
    if (!catAssetsReady || !selectedCat) return;
    try { localStorage.setItem("alpha-team1-cat",selectedCat); } catch (_) {}
    catScreen.remove(); keys.clear();showFtue(1);
  });
  async function loadCatSprites(grandparents=false,alchemist=false,fisher=false) {
    const response = await fetch(fisher?"assets/cats/team1_fisherman_cat_sprites_v1.zip":alchemist?"assets/cats/team1_alchemist_cat_sprites_v1.zip":grandparents?"assets/cats/team1_grandparent_cat_sprites_v1.zip":"assets/cats/team1_cat_sprites_v1.zip");
    if (!response.ok) throw Error("Sprite archive HTTP "+response.status);
    const data = new Uint8Array(await response.arrayBuffer());
    const view = new DataView(data.buffer);
    const decoder = new TextDecoder();
    const files = new Map();
    // Read the ZIP central directory, which supplies the authoritative sizes/offsets.
    for(let p=0;p+46<=data.length;p++){
      if(view.getUint32(p,true)!==0x02014b50)continue;
      const method=view.getUint16(p+10,true), compressed=view.getUint32(p+20,true);
      const nameLen=view.getUint16(p+28,true),extra=view.getUint16(p+30,true),comment=view.getUint16(p+32,true);
      const name=decoder.decode(data.subarray(p+46,p+46+nameLen));
      const local=view.getUint32(p+42,true);
      if(view.getUint32(local,true)!==0x04034b50)throw Error("Invalid ZIP entry");
      const start=local+30+view.getUint16(local+26,true)+view.getUint16(local+28,true);
      files.set(name,{start,compressed,method});
      p+=45+nameLen+extra+comment;
    }
    const expected=catKinds.length*4*4;
    if(!grandparents&&!alchemist&&!fisher&&[...files.keys()].filter(n=>/_(up|down|left|right)_[0-3]\.png$/.test(n)).length!==expected)throw Error("Expected 64 directional cat frames");
    async function unpack(name){
      const f=files.get(name);
      if(!f)throw Error("Missing sprite: "+name);
      const bytes=data.slice(f.start,f.start+f.compressed);
      let raw;
      if(f.method===0)raw=bytes;
      else if(f.method===8){
        const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
        raw=new Uint8Array(await new Response(stream).arrayBuffer());
      } else throw Error("Unsupported ZIP compression");
      if(raw.length<26||raw[0]!==137||raw[1]!==80||raw[2]!==78||raw[3]!==71)throw Error("Invalid PNG "+name);
      // PNG color type 6 is RGBA, 4 is grayscale+alpha, 3 can use tRNS.
      if(![3,4,6].includes(raw[25]))throw Error("Sprite missing transparency: "+name);
      const url=URL.createObjectURL(new Blob([raw],{type:"image/png"}));
      const img=new Image();
      try {img.src=url;await img.decode();return img;}
      finally {URL.revokeObjectURL(url);}
    }
    for(const [id] of (fisher?[["fisherman"]]:alchemist?[["alchemist"]]:grandparents?[["grandma"],["grandpa"]]:catKinds)){
      catFrames[id]={};
      for(const direction of ["up","down","left","right"]){
        catFrames[id][direction]=await Promise.all([0,1,2,3].map(i=>unpack((alchemist||fisher)?(()=>{const names=[...files.keys()].filter(n=>!n.includes("__MACOSX"));const aliases=direction==="up"?["up","back"]:direction==="down"?["down","front","forward"]:[direction];const match=names.find(n=>aliases.some(d=>new RegExp("(?:^|[/_-])"+d+"[_-]0?"+i+"\\.png$","i").test(n)));if(!match)throw Error("Missing alchemist frame "+direction+" "+i);return match;})():grandparents?id+"/"+({up:"back",down:"front"}[direction]||direction)+"_"+i+".png":id+"_"+direction+"_"+i+".png")));
      }
      // Find one consistent visible bounding box for every frame of this cat.
      // Cropping transparent padding prevents the cat from hovering above its shadow.
      let minX=Infinity,minY=Infinity,maxX=0,maxY=0;
      for(const direction of ["up","down","left","right"]){
        for(const img of catFrames[id][direction]){
          const scan=document.createElement("canvas");
          scan.width=img.naturalWidth;scan.height=img.naturalHeight;
          const scanCtx=scan.getContext("2d",{willReadFrequently:true});
          scanCtx.drawImage(img,0,0);
          const pixels=scanCtx.getImageData(0,0,scan.width,scan.height).data;
          for(let y=0;y<scan.height;y++)for(let x=0;x<scan.width;x++){
            if(pixels[(y*scan.width+x)*4+3]>16){
              minX=Math.min(minX,x);minY=Math.min(minY,y);
              maxX=Math.max(maxX,x+1);maxY=Math.max(maxY,y+1);
            }
          }
        }
      }
      catBounds[id]=Number.isFinite(minX)?{x:minX,y:minY,w:maxX-minX,h:maxY-minY}:null;
      if(grandparents||alchemist||fisher)continue;
      const portrait=catCards.get(id).querySelector("img");
      const img=await unpack(id+"_portrait.png");
      const portraitCanvas=document.createElement("canvas");
      portraitCanvas.width=img.naturalWidth;portraitCanvas.height=img.naturalHeight;
      portraitCanvas.getContext("2d").drawImage(img,0,0);
      portrait.src=portraitCanvas.toDataURL("image/png");
    }
    if(grandparents||alchemist||fisher)return;
    catAssetsReady=true;
    catStatus.textContent="";
    let saved=null;try{saved=localStorage.getItem("alpha-team1-cat");}catch(_){}
    // Always show character selection at launch. Remember the last choice
    // only as the highlighted default, never auto-start the adventure.
    chooseCat(catKinds.some(([id])=>id===saved) ? saved : "tuxedo");
  }
  loadCatSprites().catch(error=>{
    console.error("Cat sprite loading failed:",error);
    catStatus.textContent="Unable to load cat sprites. Refresh to try again.";
  });
  loadCatSprites(true).catch(error=>console.error("Grandparent sprite loading failed:",error));
  loadCatSprites(false,true).catch(error=>console.error("Alchemist sprite loading failed:",error));
  loadCatSprites(false,false,true).catch(error=>console.error("Fisherman sprite loading failed:",error));
  const fisherman={id:"fisherman",uid:610,x:.42,y:.57,dir:"down",moving:false,step:0,timer:1,next:0,route:[[.60,.57],[.60,.68],[.40,.68],[.40,.57]]};
  function updateFisherman(dt){
    if(!insideFishing||dialogOpen)return;
    const g=fisherman;
    if(g.timer>0){g.timer-=dt;g.moving=false;return;}
    const [tx,ty]=g.route[g.next],dx=(tx-g.x)*width,dy=(ty-g.y)*height,d=Math.hypot(dx,dy);
    if(d<3){g.next=(g.next+1)%g.route.length;g.timer=1.5+Math.random()*2;g.moving=false;return;}
    const step=Math.min(d,35*dt),nx=g.x+dx/d*step/width,ny=g.y+dy/d*step/height;
    if(Math.hypot((nx-hero.x)*width,(ny-hero.y)*height)<38){g.moving=false;return;}
    g.x=nx;g.y=ny;g.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");g.moving=true;g.step+=dt;
  }
  const alchemistActor={id:"alchemist",uid:600,x:.28,y:.53,dir:"up",moving:false,step:0};
  let alchemistArrival=0,alchemistLastFrame=0;
  let brewing=null, brewAudio=null;
  function drawPixelCat(){
    const sprites=catFrames[selectedCat];
    const frames=sprites && sprites[facing];
    if(!frames)return;
    // New sprite package supplies four complete directional walking frames.
    // Keep their shared source-canvas registration stable across frames.
    // Gentle idle breathing and an occasional small pose change.
    // Reuse the approved frames without disturbing the grounded feet.
    const idleSeconds=performance.now()/1000;
    const idleCycle=idleSeconds%5.5;
    const frame=walking ? Math.floor(walkTime*9)%4
      : (idleCycle>4.75&&idleCycle<5.05 ? 1 : 0);
    const img=frames[frame];
    const bounds=catBounds[selectedCat];
    const h=59;
    const scale=h/(bounds?.h||img.naturalHeight);
    const w=img.naturalWidth*scale;
    // Align the bottom of the full frame with the ground point; no frame-by-
    // frame cropping or simulated hopping that makes paws float.
    const bottom=(bounds?.y||0)+(bounds?.h||img.naturalHeight);
    ctx.save();ctx.imageSmoothingEnabled=false;
    ellipse(0,22,18,5,"rgba(35,55,36,.24)");
    if(!walking){
      // About one screen pixel of slow breathing; feet stay planted.
      const breathe=1+Math.sin(idleSeconds*2.2)*.012;
      const groundedY=22;
      ctx.translate(0,groundedY);
      ctx.scale(breathe,breathe);
      ctx.translate(0,-groundedY);
    }
    ctx.drawImage(img,-w/2,22-bottom*scale,w,img.naturalHeight*scale);
    ctx.restore();
  }

  // Four-direction animated ginger cat. Feet, tail and body move while walking.

  function drawHero() {
    const t = walking ? walkTime * 12 : 0;
    const step = walking ? Math.sin(t) : 0;
    const bob = walking ? Math.abs(Math.sin(t)) * 2.2 : 0;
    const side = facing === "left" || facing === "right";
    const back = facing === "up";
    ctx.save();
    ctx.translate(0, -bob);
    if (facing === "left") ctx.scale(-1, 1);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const fur="#e9a457", light="#ffe4b6", dark="#b86b37", outline="#70452d";
    // Ground shadow stays attached to the cat.
    ellipse(0, 23+bob, 21, 6, "rgba(35,55,36,.25)");
    // Tail swishes behind the body.
    ctx.strokeStyle=dark;ctx.lineWidth=9;
    ctx.beginPath();
    const swish=Math.sin(walkTime*5)*5;
    if(side) {ctx.moveTo(-13,8);ctx.bezierCurveTo(-27,9,-29,-10+swish,-22,-14+swish);}
    else {ctx.moveTo(15,7);ctx.bezierCurveTo(31,7,32,-12+swish,23,-17+swish);}
    ctx.stroke();
    ctx.strokeStyle=fur;ctx.lineWidth=5;
    ctx.beginPath();
    if(side){ctx.moveTo(-22,-14+swish);ctx.lineTo(-24,-17+swish);}
    else{ctx.moveTo(23,-17+swish);ctx.lineTo(24,-20+swish);}
    ctx.stroke();
    // Four little paws alternate as the cat walks.
    for (const [px,py,phase] of [[-11,13,1],[11,13,-1],[-11,19,-1],[11,19,1]]) {
      ellipse(px+(side?step*phase*4:0),py+step*phase*3,6,7,dark);
      ellipse(px+(side?step*phase*4:0),py+step*phase*3+2,4,4,light);
    }
    ellipse(0,4,side?17:18,19,fur);
    if(!back) ellipse(side?5:0,8,side?10:12,12,light);
    // Big ears and face, turned toward the movement direction.
    const hx=side?8:0;
    ctx.fillStyle=fur;ctx.strokeStyle=outline;ctx.lineWidth=1.8;
    for(const e of [-1,1]){
      ctx.beginPath();ctx.moveTo(hx+e*9,-22);ctx.lineTo(hx+e*16,-43);ctx.lineTo(hx+e*2,-35);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle="#d98983";ctx.beginPath();ctx.moveTo(hx+e*9,-27);ctx.lineTo(hx+e*13,-38);ctx.lineTo(hx+e*5,-33);ctx.closePath();ctx.fill();ctx.fillStyle=fur;
    }
    ellipse(hx,-23,side?18:20,18,fur);
    if(back){
      // Back view: orange head with three darker fur stripes.
      ctx.strokeStyle=dark;ctx.lineWidth=3;
      for(const x of [-7,0,7]){ctx.beginPath();ctx.moveTo(x,-37);ctx.lineTo(x*.65,-30);ctx.stroke();}
    } else {
      ellipse(hx+(side?6:0),-17,side?11:14,9,light);
      ctx.fillStyle="#273b32";
      if(side){
        ellipse(hx+10,-27,2.5,3.7,"#273b32");
        ellipse(hx+16,-19,2.7,2.1,"#b96e76");
      } else {
        ellipse(hx-8,-26,2.7,3.8,"#273b32");ellipse(hx+8,-26,2.7,3.8,"#273b32");
        ellipse(hx,-18,3.3,2.4,"#b96e76");
      }
      ctx.strokeStyle=outline;ctx.lineWidth=1.2;
      ctx.beginPath();ctx.moveTo(hx+(side?14:0),-16);
      ctx.lineTo(hx+(side?14:0),-13);ctx.stroke();
      // Small whiskers.
      for(const sign of [-1,1]){
        if(side && sign<0) continue;
        ctx.beginPath();ctx.moveTo(hx+sign*9,-17);ctx.lineTo(hx+sign*22,-20);
        ctx.moveTo(hx+sign*9,-14);ctx.lineTo(hx+sign*22,-12);ctx.stroke();
      }
      ctx.strokeStyle=dark;ctx.lineWidth=2.5;
      for(const x of [-8,0,8]){ctx.beginPath();ctx.moveTo(hx+x,-39);ctx.lineTo(hx+x*.7,-34);ctx.stroke();}
    }
    ctx.restore();
  }


  let environmentalVfx=true;
  const ambientHash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
  function ambientClip(points){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x*width,y*height):ctx.moveTo(x*width,y*height));ctx.closePath();ctx.clip();}
  // Temporary ambient trial: deterministic, decorative particles only.
  function drawOutdoorAmbient(time){
    const village=[1,2,6,7].includes(panel);
    const forest=[3,4,5,8,10,11,12,13,15,16,17,18,19,20,21,22,23,24].includes(panel);
    const peaceful=![4,18,20,22,23,24,25].includes(panel);
    const seed=panel*1000, h=n=>ambientHash(seed+n);
    const pixel=Math.max(1,Math.round(Math.min(width/816,height/480)));
    ctx.save();
    // Sparse drifting pollen throughout outdoor panels, reduced in danger areas.
    for(let i=0;i<(peaceful?12:5);i++){
      const phase=(time*(.018+h(i+40)*.012)+h(i+80))%1;
      const x=((h(i+120)+phase*.22)%1)*width;
      const y=(.08+.84*h(i+160)+.018*Math.sin(time*.7+i))*height;
      ctx.globalAlpha=.30*Math.sin(Math.PI*phase);
      ctx.fillStyle="#fff3c0";ctx.fillRect(Math.round(x),Math.round(y),pixel,pixel);
    }
    if(village||forest){
      // Small warm fireflies, with independent pulses and lazy local flight.
      for(let i=0;i<(village||peaceful?10:6);i++){
        const x=(.10+.80*h(i+200)+.035*Math.sin(time*.48+i))*width;
        const y=(.14+.70*h(i+230)+.025*Math.cos(time*.62+i*2))*height;
        const pulse=Math.pow(.5+.5*Math.sin(time*(1.1+h(i+260))+i*2.4),2);
        ctx.globalAlpha=.18*pulse;ctx.fillStyle="#ffe681";
        ctx.fillRect(Math.round(x)-pixel*2,Math.round(y)-pixel*2,pixel*5,pixel*5);
        ctx.globalAlpha=.85*pulse;ctx.fillStyle="#fff5ae";
        ctx.fillRect(Math.round(x),Math.round(y),pixel*2,pixel*2);
      }
      // Pixel butterflies with alternating wing poses and meandering flight.
      for(let i=0;i<(village||peaceful?4:2);i++){
        const t=time*(.42+h(i+300)*.20)+i*2.1;
        const x=(.15+.70*h(i+330)+.075*Math.sin(t))*width;
        const y=(.18+.64*h(i+360)+.035*Math.sin(t*1.7))*height;
        const flap=Math.abs(Math.sin(time*9+i*2)),w=Math.max(1,Math.round(3*flap));
        ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(pixel,pixel);
        ctx.globalAlpha=.9;ctx.fillStyle=["#e9a74d","#f3d77a","#b8a0e6","#e9a1ac"][i];
        for(const side of [-1,1]){
          const left=side<0?-w:1;
          ctx.fillRect(left,-3,w,3);ctx.fillRect(left,-1,w,3);
          ctx.fillStyle=["#b66b38","#c49b45","#8164b6","#b96685"][i];
          ctx.fillRect(side<0?-w: w,-2,1,2);
          ctx.fillStyle=["#e9a74d","#f3d77a","#b8a0e6","#e9a1ac"][i];
        }
        ctx.fillStyle="#594735";ctx.fillRect(0,-2,1,5);ctx.restore();
      }
    }
    ctx.restore();
  }
  function drawForceFieldAmbient(time){
    // Match the four corners of the luminous membrane, not the stone pillars.
    const corners=[[.872,.365],[.963,.282],[.956,.676],[.869,.579]];
    const point=(u,v)=>{
      const topX=corners[0][0]+(corners[1][0]-corners[0][0])*u;
      const topY=corners[0][1]+(corners[1][1]-corners[0][1])*u;
      const botX=corners[3][0]+(corners[2][0]-corners[3][0])*u;
      const botY=corners[3][1]+(corners[2][1]-corners[3][1])*u;
      return [(topX+(botX-topX)*v)*width,(topY+(botY-topY)*v)*height];
    };
    ctx.save();ambientClip(corners);ctx.globalCompositeOperation="screen";
    const [cx,cy]=point(.5,.5),radius=width*.065;
    const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,radius);
    glow.addColorStop(0,"rgba(175,220,255,"+(.12+.08*Math.sin(time*2.1))+")");
    glow.addColorStop(1,"rgba(120,160,255,0)");
    ctx.fillStyle=glow;ctx.fillRect(cx-radius,cy-radius,radius*2,radius*2);
    // Expanding rings follow the perspective of the magical surface.
    for(let i=0;i<3;i++){
      const p=(time*.38+i/3)%1;
      ctx.strokeStyle="rgba(220,235,255,"+(.42*Math.sin(Math.PI*p))+")";
      ctx.lineWidth=Math.max(1,width*.0015);ctx.beginPath();
      for(let j=0;j<=48;j++){
        const a=j/48*Math.PI*2,[x,y]=point(.5+Math.cos(a)*p*.72,.5+Math.sin(a)*p*.62);
        if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
    // Thin energy filaments travel upward along the barrier.
    for(let i=0;i<8;i++){
      const u=(i+.5)/8,v=(1-(time*(.24+ambientHash(i+700)*.15)+ambientHash(i+720))%1);
      const [x,y]=point(u,v),[ex,ey]=point(u,Math.max(0,v-.09));
      ctx.strokeStyle="rgba(185,225,255,"+(.25*Math.sin(Math.PI*v))+")";
      ctx.lineWidth=Math.max(1,width*.001);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke();
    }
    ctx.restore();
  }
  function drawEnvironmentalVfx(){
    if(!environmentalVfx||insideFishing||insideDogHouse)return;
    const time=performance.now()/1000;
    if(insideAlchemist){
      const u=Math.min(width,height);
      ctx.save();ctx.globalCompositeOperation="screen";
      for(const [nx,ny,phase,scale] of [[.204,.327,0,.065],[.348,.318,2,.065],[.739,.443,4,.065],[.777,.171,1,.085],[.671,.435,3,.10]]){
        const x=nx*width,y=ny*height,r=u*scale,f=.83+.11*Math.sin(time*5+phase)+.06*Math.sin(time*11+phase);
        const g=ctx.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,"rgba(255,220,110,"+(.42*f)+")");g.addColorStop(.4,"rgba(255,151,35,"+(.19*f)+")");g.addColorStop(1,"rgba(255,130,20,0)");
        ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
      }
      const x=.669*width,y=.352*height,r=u*.068;
      const glow=ctx.createRadialGradient(x,y,0,x,y,r);
      glow.addColorStop(0,"rgba(153,255,55,"+(.25+.07*Math.sin(time*3))+")");glow.addColorStop(1,"rgba(100,255,30,0)");
      ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,r*2,r*2);
      for(let i=0;i<9;i++){const p=(time*.45+ambientHash(i+711))%1,px=x+Math.sin(p*7+i)*u*.016,py=y-p*u*.09;ctx.globalAlpha=Math.sin(p*Math.PI)*.7;ctx.fillStyle=i%2?"#d5ff8a":"#86ff35";const z=u*(.003+.003*ambientHash(i+722));ctx.fillRect(px,py,z,z);}
      ctx.restore();return;
    }
    if(!insideHome)drawOutdoorAmbient(time);
    if(!insideHome&&panel===11&&!forceFieldRemoved)drawForceFieldAmbient(time);
    if(!insideHome&&(panel===20||panel===25)){
      const u=Math.min(width,height);
      ctx.save();ctx.globalCompositeOperation="screen";
      for(const [nx,ny,phase] of (panel===20?[[478/1441,567/845,0],[952/1441,567/845,2.4]]:[[538/1441,43/845,0],[902/1441,43/845,2.4]])){
        const x=nx*width,y=ny*height,r=u*.085,f=.8+.12*Math.sin(time*7+phase)+.08*Math.sin(time*13+phase);
        const g=ctx.createRadialGradient(x,y-u*.024,0,x,y-u*.024,r);
        g.addColorStop(0,"rgba(255,210,70,"+(.38*f)+")");g.addColorStop(.45,"rgba(255,130,20,"+(.15*f)+")");g.addColorStop(1,"rgba(255,100,10,0)");
        ctx.fillStyle=g;ctx.fillRect(x-r,y-r-u*.024,r*2,r*2);
        for(let i=0;i<9;i++){
          const p=(time*(.7+ambientHash(i+81)*.5)+ambientHash(i+91))%1;
          const px=x+(ambientHash(i+101)-.5)*u*.026+Math.sin(p*7+i+phase)*u*.009,py=y-p*u*.065;
          ctx.globalAlpha=Math.sin(p*Math.PI)*.7;ctx.fillStyle=i%3===0?"#fff2a0":"#ffb42e";
          const z=Math.max(1,u*.003*(1-p*.6));ctx.fillRect(px,py,z,z*1.5);
        }
        ctx.globalAlpha=1;
      }
      ctx.restore();
    }
    if(!insideHome&&panel===25){
      const u=Math.min(width,height);
      ctx.save();ctx.globalCompositeOperation="screen";
      for(const [nx,ny,phase,scale] of [[285/1441,294/845,0,.055],[228/1441,624/845,2.1,.085],[1212/1441,624/845,4.2,.085]]){
        const x=nx*width,y=ny*height,r=u*scale,f=.82+.11*Math.sin(time*4.2+phase)+.07*Math.sin(time*9.1+phase*2);
        const g=ctx.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,"rgba(255,225,125,"+(.48*f)+")");g.addColorStop(.24,"rgba(255,178,48,"+(.31*f)+")");g.addColorStop(.58,"rgba(255,126,22,"+(.12*f)+")");g.addColorStop(1,"rgba(255,126,22,0)");
        ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
      }
      ctx.restore();
    }
    if(!insideHome&&panel===15){
      // Portal opening measured from the 1632 x 960 forest artwork.
      const x=1257/1632*width,y=365/960*height,rx=77/1632*width,ry=87/960*height,u=Math.min(width,height);
      ctx.save();ctx.globalCompositeOperation="screen";
      const glow=ctx.createRadialGradient(x,y,0,x,y,u*.145);
      glow.addColorStop(0,"rgba(85,220,255,"+(.24+.07*Math.sin(time*2.5))+")");
      glow.addColorStop(.55,"rgba(40,120,255,.12)");glow.addColorStop(1,"rgba(40,120,255,0)");
      ctx.fillStyle=glow;ctx.fillRect(x-u*.145,y-u*.145,u*.29,u*.29);
      ctx.save();ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.clip();
      ctx.lineCap="round";
      for(let j=0;j<3;j++){
        ctx.beginPath();
        for(let i=0;i<=90;i++){
          const p=i/90,a=p*8.5-time*1.8+j*Math.PI*2/3,rad=.08+p*.9;
          const px=x+Math.cos(a)*rx*rad,py=y+Math.sin(a)*ry*rad;
          if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
        }
        ctx.strokeStyle=j===0?"rgba(170,250,255,.65)":"rgba(55,155,255,.36)";
        ctx.lineWidth=Math.max(1,u*.003);ctx.stroke();
      }
      for(let i=0;i<24;i++){
        const p=(time*.42+ambientHash(i+910))%1,a=i*2.399+time*1.5+p*3;
        const px=x+Math.cos(a)*rx*(1-p),py=y+Math.sin(a)*ry*(1-p);
        ctx.globalAlpha=Math.sin(p*Math.PI)*.8;ctx.fillStyle=i%3===0?"#ffffff":"#80eaff";
        const z=Math.max(1,u*(.002+.002*ambientHash(i+940)));ctx.fillRect(px-z/2,py-z/2,z,z);
      }
      ctx.restore();
      for(let i=0;i<12;i++){
        const p=(time*.28+ambientHash(i+970))%1,a=i*2.399;
        const px=x+Math.cos(a)*rx*(.85+p*.65),py=y+Math.sin(a)*ry*(.85+p*.5)-p*u*.035;
        ctx.globalAlpha=Math.sin(p*Math.PI)*.65;ctx.fillStyle="#b8f8ff";
        const z=Math.max(1,u*.0025);ctx.fillRect(px-z,py,z*2,z);ctx.fillRect(px,py-z,z,z*2);
      }
      ctx.globalAlpha=1;
      for(let i=0;i<3;i++){
        const p=(time*.55+i/3)%1;ctx.strokeStyle="rgba(125,235,255,"+(.48*(1-p))+")";ctx.lineWidth=Math.max(1,u*.002);
        ctx.beginPath();ctx.ellipse(1255/1632*width,455/960*height,rx*(.25+.85*p),ry*(.04+.15*p),0,0,Math.PI*2);ctx.stroke();
      }
      ctx.restore();
    }
    if(!insideHome&&(panel===16||panel===21)){
      // Warm, independently flickering light centered on the two gate lanterns.
      ctx.save();
      ctx.globalCompositeOperation="screen";
      for(const [nx,ny,phase] of (panel===16?[[.837,.241,0],[.964,.288,2.1]]:[[.731,.432,0],[.843,.447,2.1],[.219,.724,4.2],[.778,.279,1.2],[.676,.416,3.3]])){
        const x=nx*width,y=ny*height,r=Math.min(width,height)*.079;
        const flicker=.82+.11*Math.sin(time*4.2+phase)+.07*Math.sin(time*9.1+phase*2);
        const glow=ctx.createRadialGradient(x,y,0,x,y,r);
        glow.addColorStop(0,"rgba(255,225,125,"+(.48*flicker)+")");
        glow.addColorStop(.24,"rgba(255,178,48,"+(.31*flicker)+")");
        glow.addColorStop(.58,"rgba(255,126,22,"+(.12*flicker)+")");
        glow.addColorStop(1,"rgba(255,126,22,0)");
        ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,r*2,r*2);
      }
      ctx.restore();
    }
    if(insideHome){
      // Hearth opening: normalized within the existing fireplace contour.
      const x=.5*width,y=.315*height,w=.065*width,h=.092*height;
      ctx.save();
      const glow=ctx.createRadialGradient(x,y,0,x,y,w*1.7);
      glow.addColorStop(0,"rgba(255,158,45,"+(.12+.035*Math.sin(time*5))+")");glow.addColorStop(1,"rgba(255,158,45,0)");
      ctx.fillStyle=glow;ctx.fillRect(x-w*1.7,y-w*1.7,w*3.4,w*3.4);
      ctx.beginPath();ctx.rect(x-w*.52,y-h,w*1.04,h);ctx.clip();
      for(let i=0;i<9;i++){
        const a=ambientHash(i+10),p=(time*(.8+a*.5)+ambientHash(i+30))%1;
        const fx=x+(a-.5)*w*.8,fy=y-h*p*.9;
        const fw=w*(.10+.09*ambientHash(i+50))*(1-p*.7),fh=h*(.28+.25*ambientHash(i+70))*(1-p*.5);
        ctx.globalAlpha=Math.sin(Math.PI*p)*.65;
        ctx.fillStyle=i%3===0?"#fff2a2":i%3===1?"#ffb62d":"#ff6c16";
        ctx.beginPath();ctx.moveTo(fx-fw,fy);ctx.quadraticCurveTo(fx-fw*.8,fy-fh*.5,fx+Math.sin(time*7+i)*fw*.45,fy-fh);ctx.quadraticCurveTo(fx+fw,fy-fh*.4,fx+fw,fy);ctx.closePath();ctx.fill();
      }
      for(let i=0;i<14;i++){
        const p=(time*.65+ambientHash(i+90))%1,ex=x+(ambientHash(i+110)-.5)*w*.85+Math.sin(p*6+i)*w*.04;
        ctx.globalAlpha=(1-p)*.85;ctx.fillStyle="#ffdf87";const r=Math.max(1,width*.0012);ctx.fillRect(ex,y-p*h,r,r);
      }
      ctx.restore();
    }else if(panel===5){
      ctx.save();ambientClip(panel5Outlines[0]);ctx.beginPath();ctx.rect(0,.045*height,width,.155*height);ctx.clip();
      ctx.lineCap="round";
      for(let i=0;i<36;i++){
        const a=ambientHash(i+200),p=(time*(.65+a*.55)+ambientHash(i+240))%1;
        const x=(.625+a*.105)*width,y=(.035+p*.19)*height;
        ctx.strokeStyle=i%3===0?"rgba(230,252,255,.36)":"rgba(143,219,255,.20)";
        ctx.lineWidth=Math.max(1,width*(.001+.0015*a));ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-width*.003,y+height*(.015+.045*a));ctx.stroke();
      }
      ctx.restore();ctx.save();ambientClip(panel5Shore);
      for(let i=0;i<6;i++){
        const p=(time*.65+i/6)%1;ctx.strokeStyle="rgba(223,250,255,"+(.32*(1-p))+")";ctx.lineWidth=Math.max(1,width*.0014);
        ctx.beginPath();ctx.ellipse(.675*width,.19*height,(.012+.085*p)*width,(.005+.035*p)*height,0,0,Math.PI*2);ctx.stroke();
      }
      for(let i=0;i<22;i++){
        const p=(time*.7+ambientHash(i+310))%1,x=(.675+(ambientHash(i+340)-.5)*.12*p)*width,y=(.19+.035*p)*height;
        ctx.globalAlpha=(1-p)*.42;ctx.fillStyle="#e8faff";ctx.beginPath();ctx.ellipse(x,y,width*.0025*(1+p),height*.002,0,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    }
    if(!insideHome&&(panel===5||panel===12)){
      // Lily pad clusters: positions measured from the approved lake artwork.
      const pads=panel===5?[[514,247,78,30],[706,155,53,26],[1041,260,91,38]]:[[310,126,61,22],[279,161,30,13],[1044,140,61,22],[1105,162,24,10],[1135,114,32,13],[1190,94,25,10],[1166,57,57,19]];
      ctx.save();ctx.lineCap="round";
      for(let j=0;j<pads.length;j++){
        const [px,py,rx,ry]=pads[j];
        for(let i=0;i<2;i++){
          const p=(time*.36+j*.173+i*.5)%1;
          ctx.strokeStyle="rgba(220,250,255,"+(.43*Math.sin(Math.PI*p))+")";
          ctx.lineWidth=Math.max(1,width*.0013);
          ctx.beginPath();ctx.ellipse(px/1444*width,py/846*height,(rx+4+16*p)/1444*width,(ry+3+9*p)/846*height,0,.12,Math.PI-.12);ctx.stroke();
        }
      }
      ctx.restore();
    }
  }
  function brewSound(final=false){
    if(!brewAudio)return;
    try{
      const t=brewAudio.currentTime;
      const notes=final?[523,659,784,1047]:[220,310,260,390,330,440];
      notes.forEach((pitch,i)=>{
        const start=t+i*(final?.09:.27),o=brewAudio.createOscillator(),g=brewAudio.createGain();
        o.type=final?"triangle":"sine";o.frequency.setValueAtTime(pitch,start);
        if(!final)o.frequency.exponentialRampToValueAtTime(pitch*1.5,start+.16);
        g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(.055,start+.025);g.gain.exponentialRampToValueAtTime(.0001,start+.22);
        o.connect(g);g.connect(brewAudio.destination);o.start(start);o.stop(start+.24);
      });
    }catch(e){}
  }
  function updateBrewing(g,dt){
    const b=brewing;
    if(b.phase==="walk"){
      const dx=.28-g.x,dy=.53-g.y,dist=Math.hypot(dx*width,dy*height);
      if(dist>2){const amount=Math.min(1,dt*width*.11/dist);g.x+=dx*amount;g.y+=dy*amount;g.moving=true;g.step+=dt;g.dir=Math.abs(dx*width)>Math.abs(dy*height)?(dx<0?"left":"right"):(dy<0?"up":"down");}
      else{g.dir="up";g.moving=false;b.phase="brew";b.elapsed=0;brewSound();}
      return;
    }
    b.elapsed+=dt;
    if(b.phase==="brew"){
      g.moving=true;g.step+=dt*.7;
      if(b.elapsed>=2.4){b.phase="flash";b.elapsed=0;g.moving=false;brewSound(true);}
    }else if(b.phase==="flash"&&b.elapsed>=.9){
      brewing=null;ingredients.clear();hasPotion=true;updateHud();g.dir="down";
      if(brewAudio){const audio=brewAudio;brewAudio=null;audio.close().catch(()=>{});}
      dialogOpen=true;keys.clear();modal.classList.add("open");
      modal.querySelector("#interaction-title").textContent="Alchemist";
      const p=modal.querySelector("#interaction-description");p.hidden=false;p.style.whiteSpace="pre-line";p.textContent="YOU GOT A\nMAGIC POTION!";
      modal.querySelector("#interaction-actions").replaceChildren(button("OK",closeInteraction));
    }
  }
  function drawBrewingVfx(){
    const b=brewing;if(b.phase!=="brew"&&b.phase!=="flash")return;
    const x=.28*width,y=.46*height,t=b.elapsed,flash=b.phase==="flash",r=width*.075;
    ctx.save();
    const glow=ctx.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,flash?"rgba(255,246,180,"+(.85*(1-t/.9))+")":"rgba(116,255,174,.35)");glow.addColorStop(1,"rgba(130,255,180,0)");
    ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,r*2,r*2);
    for(let i=0;i<22;i++){
      const p=flash?Math.min(1,t/.9):(t*.65+ambientHash(i+510))%1;
      const angle=i*2.399,spread=flash?r*p:r*.32;
      const px=x+Math.cos(angle)*spread*(.4+ambientHash(i+530)),py=y+(flash?Math.sin(angle)*spread:-p*r);
      ctx.globalAlpha=(1-p)*.9;ctx.fillStyle=i%3===0?"#fff6b0":i%3===1?"#a8ffcb":"#d3baff";
      const size=Math.max(2,width*.003*(1-p));ctx.fillRect(px-size/2,py-size/2,size,size);
    }
    ctx.restore();
  }
  let fishingGame=null;
  const fishingBg=new Image();fishingBg.src="art/team1_fishing_background.webp";
  const fishingSprites={};
  async function loadFishingArt(){
    const response=await fetch("assets/fishing/team1_fishing_sprites_v1.zip");if(!response.ok)return;
    const data=new Uint8Array(await response.arrayBuffer()),v=new DataView(data.buffer),decoder=new TextDecoder();
    for(let p=0;p+46<=data.length;p++){
      if(v.getUint32(p,true)!==0x02014b50)continue;
      const n=v.getUint16(p+28,true),extra=v.getUint16(p+30,true),comment=v.getUint16(p+32,true),name=decoder.decode(data.subarray(p+46,p+46+n)),method=v.getUint16(p+10,true),size=v.getUint32(p+20,true),local=v.getUint32(p+42,true);
      p+=45+n+extra+comment;
      if(!/\.png$/i.test(name)||name.includes("__MACOSX"))continue;
      const offset=local+30+v.getUint16(local+26,true)+v.getUint16(local+28,true);
      let raw=data.slice(offset,offset+size);
      if(method===8)raw=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());else if(method!==0)continue;
      const img=new Image(),url=URL.createObjectURL(new Blob([raw],{type:"image/png"}));try{img.src=url;await img.decode();fishingSprites[name.split("/").pop().replace(/\.png$/i,"")]=img;}finally{URL.revokeObjectURL(url);}
    }
  }
  loadFishingArt().catch(()=>{});
  function startFishing(){
    closeInteraction();keys.clear();
    fishingGame={x:.5,y:.13,state:"aim",objects:[],caught:null,msg:"",timer:0,age:0};
    const compass=gameRoot.querySelector(".compass"),controls=controlsHud?.querySelector("span");
    fishingGame.savedControls=controls?.textContent;
    if(controls)controls.textContent="Aim: A/D or ←/→ · Drop Line: Click / Space";
    if(compass)compass.style.visibility="hidden";
    const hud=document.createElement("div");hud.className="inventory";
    hud.style.cssText="position:absolute;right:18px;top:16px;z-index:15;min-width:100px;text-align:center;pointer-events:auto";
    hud.innerHTML='<span>Fish Caught</span><b id="fishing-count"></b>';
    gameRoot.appendChild(hud);fishingGame.hud=hud;
    const exit=button("EXIT",()=>stopFishing());exit.classList.add("secondary");
    exit.style.cssText="position:absolute;right:18px;top:90px;z-index:15";
    gameRoot.appendChild(exit);fishingGame.exit=exit;
    const msg=document.createElement("div");msg.className="inventory";msg.style.cssText="position:absolute;left:50%;top:49%;transform:translate(-50%,-50%);z-index:15;pointer-events:none;text-align:center;display:none";gameRoot.appendChild(msg);fishingGame.message=msg;
    hud.querySelector("b").textContent=fish+" / 5";
    // Shallow water is mostly debris; the richer fishing grounds are deeper.
    const lanes=[
      {y:.24,fish:0,junk:5},
      {y:.34,fish:1,junk:5},
      {y:.45,fish:2,junk:4},
      {y:.56,fish:3,junk:3},
      {y:.67,fish:4,junk:2},
      {y:.78,fish:4,junk:2}
    ];
    const fishTypes=["fish_01","fish_02","fish_03"],junkTypes=["weeds","tin_can","driftwood","boot"];
    lanes.forEach((lane,row)=>{
      const types=[...Array.from({length:lane.fish},(_,i)=>fishTypes[(i+row)%3]),...Array.from({length:lane.junk},(_,i)=>junkTypes[(i+row)%4])];
      for(let i=types.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[types[i],types[j]]=[types[j],types[i]];}
      const phase=Math.random();
      types.forEach((type,i)=>fishingGame.objects.push({
        x:((i/types.length+phase)%1.2)-.1,y:lane.y+(Math.random()-.5)*.018,
        dir:row%2?-1:1,speed:.055+row*.009,type
      }));
    });
  }
  function stopFishing(){const g=fishingGame;if(!g)return;g.hud?.remove();g.exit?.remove();g.message?.remove();const compass=gameRoot.querySelector(".compass"),controls=controlsHud?.querySelector("span");if(compass)compass.style.visibility="";if(controls)controls.textContent=g.savedControls||"Move: WASD / Arrow Keys";fishingGame=null;keys.clear();updateHud();}
  function castFishing(){if(fishingGame?.state==="aim"){fishingGame.state="drop";fishingGame.msg="";}}
  function fishItem(o,x,y){
    const img=fishingSprites[o.type],w=o.type.startsWith("fish")?width*.065:width*.052,h=height*.065;
    ctx.save();ctx.translate(x,y);ctx.scale(o.dir,1);
    if(img){const scale=Math.min(w/img.naturalWidth,h/img.naturalHeight);ctx.imageSmoothingEnabled=false;ctx.drawImage(img,-img.naturalWidth*scale/2,-img.naturalHeight*scale/2,img.naturalWidth*scale,img.naturalHeight*scale);}
    else if(o.type.startsWith("fish")){
      ctx.fillStyle=({"fish_01":"#efb45f","fish_02":"#a9d8ed","fish_03":"#a7d69b"})[o.type];ctx.beginPath();ctx.moveTo(-w*.25,0);ctx.lineTo(-w*.52,-h*.38);ctx.lineTo(-w*.52,h*.38);ctx.fill();ctx.beginPath();ctx.ellipse(0,0,w*.38,h*.38,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#263e47";ctx.beginPath();ctx.arc(w*.21,-h*.1,h*.065,0,Math.PI*2);ctx.fill();
    }else if(o.type==="weeds"){ctx.strokeStyle="#7eb45b";ctx.lineWidth=w*.09;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(0,h*.4);ctx.quadraticCurveTo(i*w*.55,0,i*w*.23,-h*.45);ctx.stroke();}}
    else if(o.type==="tin_can"){ctx.rotate(.3);ctx.fillStyle="#aebfc6";ctx.fillRect(-w*.22,-h*.4,w*.44,h*.8);ctx.fillStyle="#a85848";ctx.fillRect(-w*.22,-h*.14,w*.44,h*.28);}
    else if(o.type==="boot"){ctx.fillStyle="#70503b";ctx.fillRect(-w*.3,-h*.42,w*.3,h*.72);ctx.fillRect(-w*.3,h*.08,w*.65,h*.28);}
    else{ctx.fillStyle="#966640";ctx.fillRect(-w*.48,-h*.18,w*.96,h*.36);ctx.strokeStyle="#64442d";ctx.beginPath();ctx.moveTo(-w*.4,0);ctx.lineTo(w*.4,0);ctx.stroke();}
    ctx.restore();
  }
  function updateFishing(dt){
    const g=fishingGame;g.age+=dt;
    if(g.state==="aim")g.x=Math.max(.04,Math.min(.96,g.x+((keys.has("ArrowRight")||keys.has("d")?1:0)-(keys.has("ArrowLeft")||keys.has("a")?1:0))*.38*dt));
    for(const o of g.objects){o.x+=o.speed*o.dir*dt;if(o.x>1.1)o.x=-.1;if(o.x<-.1)o.x=1.1;}
    if(g.state==="drop"){
      g.y+=.24*dt;
      const hit=g.objects.find(o=>Math.abs(o.x-g.x)<.035&&Math.abs(o.y-g.y)<.035);
      if(hit){g.caught={...hit};hit.x=hit.dir>0?-.09:1.09;g.state="reel";}
      else if(g.y>.84)g.state="reel";
    }else if(g.state==="reel"){
      g.y-=.48*dt;
      if(g.y<=.13){g.y=.13;
        if(g.caught?.type.startsWith("fish")){fish++;updateHud();playGateUnlockSfx();g.msg=fish===5?"YOU CAUGHT 5 FISH!":"YOU CAUGHT A FISH!";g.state=fish===5?"done":"aim";g.timer=fish===5?2.2:1.4;}
        else{g.msg=g.caught?({"weeds":"Just some weeds!","tin_can":"An old tin can!","driftwood":"A piece of driftwood!","boot":"An old boot!"})[g.caught.type]:"Nothing this time!";g.timer=1.4;g.state="aim";}
        g.caught=null;
      }
    }
    if(g.timer>0){g.timer-=dt;if(g.timer<=0){if(g.state==="done"){stopFishing();return;}g.msg="";}}
  }
  function drawFishing(){
    const g=fishingGame;if(!g)return;
    if(fishingBg.complete&&fishingBg.naturalWidth)ctx.drawImage(fishingBg,0,0,width,height);
    else{const grad=ctx.createLinearGradient(0,0,0,height);grad.addColorStop(0,"#54a9bb");grad.addColorStop(1,"#194c70");ctx.fillStyle=grad;ctx.fillRect(0,0,width,height);ctx.fillStyle="#c3ddd1";ctx.fillRect(0,0,width,height*.10);ctx.fillStyle="#887d58";ctx.fillRect(0,height*.91,width,height*.09);}
    for(const o of g.objects)fishItem(o,o.x*width,o.y*height);
    const x=g.x*width,y=g.y*height;
    ctx.strokeStyle="#f5f1d8";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,y);ctx.stroke();
    if(fishingSprites.hook){const img=fishingSprites.hook,h=height*.045,w=h*img.naturalWidth/img.naturalHeight;ctx.drawImage(img,x-w*.5,y-h*.15,w,h);}
    else{ctx.strokeStyle="#e6e9e9";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+height*.018);ctx.quadraticCurveTo(x+width*.012,y+height*.036,x+width*.014,y+height*.009);ctx.stroke();}
    if(g.caught)fishItem(g.caught,x+width*.008,y+height*.04);
    if(g.state==="aim"){ctx.fillStyle="#ffe18a";ctx.beginPath();ctx.moveTo(x-10,y-18);ctx.lineTo(x+10,y-18);ctx.lineTo(x,y-5);ctx.fill();}
    g.hud.querySelector("b").textContent=fish+" / 5";
    g.message.textContent=g.msg;g.message.style.display=g.msg?"block":"none";
    ctx.textAlign="left";ctx.textBaseline="alphabetic";
  }
  function draw() {
    if(fishingGame){drawFishing();return;}
    itemsEl.parentElement.style.transform=panel===18?'translateX(clamp(80px, 15vw, 240px))':'';
    scenery();
    drawEnvironmentalVfx();
    if(insideAlchemist){
      const now=performance.now(),dt=Math.min(.05,Math.max(0,(now-alchemistLastFrame)/1000));alchemistLastFrame=now;
      const g=alchemistActor;
      if(brewing&&brewing.phase!=="intro"){updateBrewing(g,dt);}
      else if(!dialogOpen&&now-alchemistArrival>1200){
        const dx=.48-g.x,dy=.60-g.y,dist=Math.hypot(dx*width,dy*height);
        if(dist>2){const amount=Math.min(1,dt*width*.11/dist),nx=g.x+dx*amount,ny=g.y+dy*amount;if(Math.hypot((nx-hero.x)*width,(ny-hero.y)*height)>Math.min(width,height)*.065){g.x=nx;g.y=ny;g.moving=true;g.step+=dt;g.dir=Math.abs(dx*width)>Math.abs(dy*height)?"right":"down";}else{g.moving=false;}}
        else{g.moving=false;const hx=hero.x-g.x,hy=hero.y-g.y;g.dir=Math.abs(hx*width)>Math.abs(hy*height)?(hx<0?"left":"right"):(hy<0?"up":"down");}
      }else g.moving=false;
    }
    const actors=insideDogHouse?[]:insideFishing?(catBounds.fisherman?[fisherman]:[]):insideAlchemist?(catBounds.alchemist?[alchemistActor]:[]):insideHome?grandparents:activeVillagers();
    for(const g of actors.filter(g=>g.y<=hero.y).sort((a,b)=>a.y-b.y))drawGrandparent(g);
    ctx.save();
    ctx.translate(hero.x*width,hero.y*height);
    // Keep the cat proportional to houses and maze dogs across all panels.
    ctx.scale(.8712,.8712);
    if(catAssetsReady && selectedCat) drawPixelCat();
    else drawHero();
    ctx.restore();
    for(const g of actors.filter(g=>g.y>hero.y).sort((a,b)=>a.y-b.y))drawGrandparent(g);
    if(insideAlchemist&&brewing)drawBrewingVfx();
    drawMazeActors();
    drawBoss();
    drawStronghold();
    if(bossMeat>0&&facing!=="up"&&!(panel===18&&carrying)){
      const mouth=mouthPosition();
      drawMeat(mouth.x,mouth.y,.65+(Math.min(5,bossMeat)-1)*.16);
    }
    highlight();
  }
  function blocked(x,y) {
    if(insideDogHouse){
      const px=x*1632,py=y*960;
      if(px<28||px>1604||py<445||py>925)return true;
      if(py>875&&(px<550||px>1080))return true;
      if(py>805&&((px>420&&px<579)||(px>1048&&px<1205)))return true;
      const solids=[[15,460,116,542],[139,440,315,525],[399,445,570,480],[700,420,836,448],[1007,425,1192,480],[1218,390,1325,446],[1300,445,1605,565],[27,610,248,788],[1246,675,1403,780],[1414,615,1606,797]];
      if(solids.some(([l,t,r,b])=>px>l-10&&px<r+10&&py>t-6&&py<b+6))return true;
      return Math.hypot((px-420)/66,(py-568)/31)<1||Math.hypot((px-1200)/66,(py-568)/31)<1;
    }
    if(insideFishing)return x<.10||x>.90||y<.40||y>.91||Math.hypot((x-fisherman.x)*width,(y-fisherman.y)*height)<30;
    if(insideAlchemist)return x<.08||x>.92||y<.35||y>.91;
    if(insideHome)return homeCollision(x,y);
    // Art-matched solid footprints, inset from the interaction outlines.
    // Trees collide at their trunks, cottages at their walls, and smaller
    // objects at their bases so the player can still navigate the lawn.
    if(panel===18){
      const px=x*width,py=y*height;
      // Keep the cat out of the hedge art, with a modest body-size margin.
      const thickness=Math.min(width,height)*.032;
      for(const [a,b] of mazeHedges){
        const ax=a[0]*width,ay=a[1]*height,bx=b[0]*width,by=b[1]*height;
        const vx=bx-ax,vy=by-ay;
        const t=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/(vx*vx+vy*vy)));
        if(Math.hypot(px-(ax+t*vx),py-(ay+t*vy))<thickness)return true;
      }
      // Dense tree border on the top and bottom, away from the open maze.
      if(y>.95)return true;
      if(y<.055&&(!mazeGateOpen||x<.405||x>.59))return true;
      if(!mazeGateOpen&&y<.135&&x>.425&&x<.575)return true;
      return false;
    }
    if(panel===25){
      if(x<.055||x>.945||y>.94)return true;
      if(y<.30&&(x<.445||x>.555))return true;
      return [[.04,.25,.30,.49],[.30,.26,.37,.42],[.66,.24,.79,.42],[.78,.12,.96,.48],[.90,.47,.97,.57],[.16,.60,.40,.92],[.60,.60,.84,.92],[.04,.74,.17,.94],[.83,.74,.96,.94]].some(([l,t,r,b])=>x>l&&x<r&&y>t&&y<b);
    }
    if(panel===20){
      if(x<.07||x>.93)return true;
      if(y<.10&&(x<.445||x>.55))return true;
      if(y>.72&&(x<.445||x>.55))return true;
      return [[.10,.23,.12,.14],[.72,.16,.12,.10],[.90,.24,.12,.14],[.26,.14,.12,.08],[.85,.31,.08,.07],[.83,.64,.12,.20],[.73,.69,.06,.06],[.73,.32,.04,.04],[.18,.52,.04,.04],[.04,.68,.09,.15],[.94,.68,.09,.15]].some(([cx,cy,w,h])=>((x-cx)/(w/2+.005))**2+((y-cy)/(h/2+.009))**2<1);
    }
    if(panel===15){
      if(x<.065||x>.935)return true;
      if(y<.10&&(x<.55||x>.64))return true;
      if(y>.91&&(x<.455||x>.55))return true;
      return [[.11,.24,.11,.12],[.77,.17,.09,.10],[.91,.24,.10,.12],[.30,.15,.12,.07],[.773,.43,.16,.16],[.622,.43,.025,.06],[.77,.67,.05,.05],[.10,.81,.10,.08],[.04,.69,.09,.13],[.94,.73,.10,.15],[.86,.86,.08,.07],[.18,.52,.04,.04],[.83,.58,.04,.04],[.72,.82,.04,.04]].some(([cx,cy,w,h])=>((x-cx)/(w/2+.005))**2+((y-cy)/(h/2+.009))**2<1);
    }
    if(panel===10){
      if(x<.065||x>.935)return true;
      if(y<.10&&(x<.55||x>.64))return true;
      if(y>.91&&(x<.455||x>.55))return true;
      return [[.11,.24,.11,.12],[.77,.17,.09,.10],[.91,.24,.10,.12],[.30,.15,.12,.07],[.70,.43,.17,.10],[.85,.31,.08,.07],[.77,.67,.05,.05],[.10,.81,.10,.08],[.04,.69,.09,.13],[.94,.73,.10,.15],[.86,.86,.08,.07],[.18,.52,.04,.04],[.74,.25,.04,.04],[.72,.82,.04,.04]].some(([cx,cy,w,h])=>((x-cx)/(w/2+.005))**2+((y-cy)/(h/2+.009))**2<1);
    }
    if(panel===5){
      if(y<.10||x>.945)return true;
      if(x<.055&&(y<.36||y>.48))return true;
      if(y>.91&&(x<.49||x>.60))return true;
      let inside=false;
      for(let i=0,j=panel5Shore.length-1;i<panel5Shore.length;j=i++){
        const [a,b]=panel5Shore[i],[c,d]=panel5Shore[j];
        if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;
      }
      if(inside)return true;
      return [[.07,.23,.12,.16],[.32,.12,.07,.09],[.39,.095,.07,.09],[.58,.09,.20,.18],[.82,.20,.10,.10],[.94,.24,.10,.15],[.39,.38,.12,.08],[.68,.43,.06,.055],[.79,.40,.08,.07],[.85,.38,.05,.06],[.045,.79,.09,.16],[.145,.84,.09,.11],[.86,.85,.09,.10],[.96,.78,.09,.16]].some(([cx,cy,w,h])=>((x-cx)/(w/2+.005))**2+((y-cy)/(h/2+.009))**2<1);
    }
    if(panel===4){
      if(y<.10||y>.91)return true;
      if(x<.055&&(y<.15||y>.26))return true;
      if(x>.945&&(y<.37||y>.49))return true;
      return [[.08,.12,.09,.07],[.23,.11,.09,.09],[.45,.055,.09,.07],[.77,.17,.09,.12],[.90,.225,.08,.09],[.96,.28,.08,.12],[.055,.72,.09,.18],[.137,.81,.075,.11],[.18,.87,.045,.06],[.304,.91,.065,.07],[.86,.845,.09,.10],[.94,.83,.09,.14]].some(([cx,cy,w,h])=>((x-cx)/(w/2+.005))**2+((y-cy)/(h/2+.009))**2<1);
    }
    if(panel===3){
      if(x<.055||y<.10)return true;
      if(x>.945&&(y<.15||y>.255))return true;
      if(y>.91&&(x<.405||x>.51))return true;
      return [[.08,.29,.11,.14],[.235,.16,.09,.12],[.16,.26,.08,.09],[.30,.49,.065,.06],[.66,.625,.05,.07],[.91,.58,.09,.09],[.96,.54,.07,.14],[.11,.81,.10,.12],[.19,.86,.055,.065],[.86,.86,.08,.09],[.81,.05,.08,.07]].some(([cx,cy,w,h])=>((x-cx)/(w/2+.005))**2+((y-cy)/(h/2+.009))**2<1);
    }
    if(panel===8){
      if(x<.055||x>.945)return true;
      if(y<.10&&(x<.45||x>.55))return true;
      if(y>.91&&(x<.405||x>.52))return true;
      return [[.09,.29,.10,.13],[.23,.17,.08,.11],[.17,.28,.075,.09],[.30,.46,.065,.06],[.69,.62,.045,.065],[.64,.625,.06,.065],[.78,.17,.09,.12],[.92,.29,.09,.14],[.916,.42,.08,.09],[.11,.81,.10,.12],[.19,.86,.055,.065],[.86,.86,.08,.09],[.625,.055,.065,.065]].some(([cx,cy,w,h])=>((x-cx)/(w/2+.005))**2+((y-cy)/(h/2+.009))**2<1);
    }
    if(panel===13){
      if(x<.055||x>.945)return true;
      if((y<.10||y>.91)&&(x<.45||x>.55))return true;
      return [[.087,.29,.10,.13],[.23,.16,.08,.12],[.17,.265,.08,.09],[.81,.19,.09,.13],[.95,.27,.08,.13],[.315,.505,.045,.065],[.269,.519,.057,.06],[.656,.593,.055,.075],[.103,.79,.10,.12],[.166,.85,.045,.055],[.91,.69,.09,.10],[.627,.075,.06,.07]].some(([cx,cy,w,h])=>((x-cx)/(w/2+.005))**2+((y-cy)/(h/2+.009))**2<1);
    }
    if(panel===22){
      if(x<.055||y<.10||y>.91)return true;
      if(x>.945&&(y<.46||y>.56))return true;
      const rect=(l,t,r,b)=>x>=l&&x<=r&&y>=t&&y<=b;
      if(rect(.535,.13,.851,.345)||rect(.641,.24,.841,.486)||rect(.438,.394,.557,.529)||rect(.575,.365,.657,.489))return true;
      if([.212,.371,.530].some(cx=>rect(cx-.059,.60,cx+.059,.81)))return true;
      return [[.09,.20,.075,.13],[.20,.235,.065,.09],[.30,.18,.075,.12],[.45,.13,.07,.10],[.95,.19,.08,.13],[.766,.844,.11,.12],[.13,.86,.11,.10],[.88,.90,.08,.08]].some(([cx,cy,w,h])=>((x-cx)/(w/2+.005))**2+((y-cy)/(h/2+.009))**2<1);
    }
    if(panel===23){
      if(y<.10||y>.91)return true;
      if((x<.055||x>.945)&&(y<.455||y>.59))return true;
      const solid=[
        [.116,.245,.10,.13],[.215,.215,.10,.10],[.255,.305,.12,.14],
        [.449,.145,.08,.12],[.546,.216,.09,.09],[.621,.18,.08,.13],
        [.680,.267,.09,.10],[.763,.355,.12,.16],[.918,.25,.09,.13],
        [.923,.366,.07,.07],[.166,.803,.11,.13],[.102,.853,.055,.065],
        [.688,.85,.13,.10],[.786,.867,.08,.12]
      ];
      return solid.some(([cx,cy,w,h])=>((x-cx)/(w/2+.005))**2+((y-cy)/(h/2+.009))**2<1);
    }
    if(panel===24){
      // Forest perimeter, with generous openings on the north and west trails.
      if(x<.055&&(y<.48||y>.65))return true;
      if(x>.945||y>.91)return true;
      if(y<.10&&(x<.455||x>.555))return true;
      const solid=[
        [.10,.225,.09,.14],[.20,.21,.105,.105],[.275,.215,.08,.12],
        [.770,.347,.09,.12],[.916,.223,.08,.13],[.89,.352,.115,.10],
        [.196,.775,.112,.135],[.122,.835,.09,.09],
        [.704,.745,.075,.10],[.625,.785,.125,.10],[.901,.875,.082,.085]
      ];
      return solid.some(([cx,cy,w,h])=>((x-cx)/(w/2+.005))**2+((y-cy)/(h/2+.009))**2<1);
    }
    if(panel===19){
      // Solid footprints follow the forest art; the winding dirt trail stays clear.
      if(x<.055&&(y<.35||y>.48))return true;
      if(x>.945||y<.10)return true;
      if(y>.91&&(x<.455||x>.55))return true;
      const solid=[
        [.095,.18,.09,.13],[.286,.17,.09,.13],[.735,.17,.09,.13],[.925,.20,.09,.14],
        [.175,.245,.10,.10],[.601,.064,.08,.10],[.829,.267,.07,.07],
        [.701,.548,.065,.095],[.620,.555,.105,.095],
        [.202,.742,.105,.105],[.132,.785,.080,.080],[.270,.808,.052,.057],
        [.834,.786,.104,.102],[.888,.815,.052,.065]
      ];
      return solid.some(([cx,cy,w,h])=>((x-cx)/(w/2+.005))**2+((y-cy)/(h/2+.009))**2<1);
    }
    if(panel===17){
      // The western entrance is high on the left edge and bends down to
      // the middle trail. All scenery collision stays outside that route.
      const radius=Math.min(width,height)*.010;
      const solid=[
        [.132,.146,.060,.115], // western tree trunk, above the entrance
        [.289,.347,.106,.230], // dog warning sign and posts
        [.557,.160,.070,.145], // central oak trunk
        [.429,.246,.086,.110], // rocks
        [.739,.337,.170,.230], // trail map and supporting posts
        [.806,.148,.070,.115], [.948,.265,.064,.130], // eastern trees
        [.247,.762,.280,.095], // southern wooden fence
        [.478,.704,.060,.065], // shrub base
        [.735,.745,.056,.090], [.809,.737,.062,.119], // barrel, lantern stump
        [.905,.692,.129,.149] // supply crates
      ];
      for(const [cx,cy,w,h] of solid){
        if(Math.abs(x-cx)*width<w*width/2+radius&&
           Math.abs(y-cy)*height<h*height/2+radius)return true;
      }
      return false;
    }
    if(panel===12){
      // Collision footprints traced from the illustrated lakeside scene.
      const margin=Math.min(width,height)*.010;
      const rect=(l,t,r,b)=>x>=l-margin/width&&x<=r+margin/width&&
        y>=t-margin/height&&y<=b+margin/height;
      // The waterline is approximately y=.35 at the west, and y=.36
      // behind the dock; the dock itself is traversable.
      const onDock=x>.356&&x<.565&&y>.247&&y<.408;
      const lake=y<(.365-(x>.38&&x<.65?.025:0))&&x>.105&&x<.95;
      if(lake&&!onDock)return true;
      // Cottage: pitched roof, upper walls and side extensions; door
      // approach stays clear below y=.625.
      if(rect(.673,.181,.959,.608))return true;
      // Trees, stump, fishing equipment and decorative rocks.
      if(rect(.012,.030,.136,.444)||rect(.076,.685,.166,.863)||
         rect(.640,.462,.739,.628)||rect(.871,.535,.947,.666)||
         rect(.809,.759,.905,.875))return true;
      return false;
    }
    if(panel===21){
      if(houseCollision(x,y))return true;
      const radius=Math.min(width,height)*.013;
      // Keep the winding path and cottage steps open; collide with the
      // building walls, tree trunks, magical stone, and large scenery.
      const solid=[
        [.17,.355,.105,.25], [.32,.11,.065,.12],
        [.695,.205,.09,.18], [.80,.365,.27,.30],
        [.23,.55,.13,.15], [.217,.76,.07,.105],
        [.36,.66,.055,.055], [.72,.82,.085,.105],
        [.585,.855,.075,.07], [.535,.375,.09,.085]
      ];
      for(const [cx,cy,w,h] of solid){
        if(Math.abs(x-cx)*width<w*width/2+radius&&
           Math.abs(y-cy)*height<h*height/2+radius)return true;
      }
      return false;
    }
    if(panel===16){
      const radius=Math.min(width,height)*.014;
      const solid=[
        [.13,.30,.19,.30],[.29,.15,.12,.16],[.73,.19,.105,.20],
        [.805,.135,.085,.14],[.24,.75,.055,.07],[.10,.48,.055,.065],
        [.37,.20,.06,.07],[.64,.78,.07,.08],[.72,.75,.10,.10],
        [.855,.285,.055,.24],[.97,.32,.055,.25]
      ];
      for(const [cx,cy,w,h] of solid){
        if(Math.abs(x-cx)*width<w*width/2+radius&&Math.abs(y-cy)*height<h*height/2+radius)return true;
      }
      if(!doorOpen&&x>.855&&y>.20&&y<.48)return true;
      return false;
    }
    if(panel===11){
      const radius=Math.min(width,height)*.014;
      const solid=[
        [.13,.30,.19,.30], [.29,.15,.12,.16], [.73,.19,.105,.20],
        [.805,.135,.085,.14], [.24,.75,.055,.07], [.10,.48,.055,.065],
        [.37,.20,.06,.07], [.64,.78,.07,.08], [.72,.75,.10,.10],
        [.94,.26,.055,.17], [.972,.61,.035,.14]
      ];
      for(const [cx,cy,w,h] of solid){
        if(Math.abs(x-cx)*width<(w*width/2+radius)&&Math.abs(y-cy)*height<(h*height/2+radius))return true;
      }
      // Only the active force field blocks the east-west passage.
      // The cleared passage stays walkable after returning from Panel 12.
      if(!forceFieldRemoved && x>.865&&y>.30&&y<.69)return true;
      return false;
    }
    // Solid village perimeter fencing, fitted to the four illustrated tiles.
    // Do not fence shared internal panel edges. Panel 6's central opening
    // becomes passable only after the village gate is unlocked.
    if(panel===1 && (x<.051 || y<.112))return true;
    if(panel===2 && (y<.112 || x>.965))return true;
    if(panel===6){
      if(x<.055)return true;
      if(y>.755){
        const gateOpening=x>.445&&x<.555;
        if(!gateOpening || !villageGateOpen)return true;
      }
      // Locked wooden gate also occupies the approach immediately above
      // the fence, but the unlocked version has no invisible blocker.
      if(!villageGateOpen&&y>.685&&x>.405&&x<.605)return true;
    }
    if(panel===7 && (x>.965 || y>.825))return true;
    if(illustratedPanels.has(panel)){
      if(houseCollision(x,y))return true;
      const radius=Math.min(width,height)*.016;
      for(const t of villageTargets()){
        const name=t.title.toLowerCase();
        let cx=t.x,cy=t.y,w=t.w,h=t.h;
        if(name.includes("cottage")||name==="cat's home"){
          cy+=h*.12;w*=.78;h*=.64;
        }else if(name.includes("tree")){
          cy+=h*.30;w*=.26;h*=.28;
        }else if(name.includes("gate")){
          cy+=h*.16;w*=.82;h*=.72;
        }else if(name.includes("sign")||name.includes("lantern")){
          cy+=h*.23;w*=.50;h*=.40;
        }else if(name.includes("flower")){
          w*=.72;h*=.55;
        }else{
          cy+=h*.10;w*=.70;h*=.70;
        }
        if(Math.abs((x-cx)*width)<w*width/2+radius &&
           Math.abs((y-cy)*height)<h*height/2+radius)return true;
      }
      return false;
    }
    const radius=Math.min(width,height)*.025;
    for(const [type,nx,ny] of objects[panel]||[]) {
      if(type==="LAKE") {
        const dx=(x-nx)/.38,dy=(y-ny)/.27;
        if(dx*dx+dy*dy<.87) return true;
      } else {
        const r=type==="T"?.08:type==="B"?.065:type==="HOME"?.13:.12;
        if(Math.abs((x-nx)*width)<r*Math.min(width,height)+radius &&
           Math.abs((y-ny)*height)<r*Math.min(width,height)+radius) return true;
      }
    }
    if(panel===18){
      const px=x*width,py=y*height,thickness=Math.min(width,height)*.061;
      for(const [a,b] of mazeHedges){
        const ax=a[0]*width,ay=a[1]*height,bx=b[0]*width,by=b[1]*height;
        const vx=bx-ax,vy=by-ay;
        const t=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/(vx*vx+vy*vy)));
        if(Math.hypot(px-(ax+t*vx),py-(ay+t*vy))<thickness)return true;
      }
    }
    if(panel===11 && !forceFieldRemoved && x>.865 && y>.30 && y<.69) return true;
    if(panel===16 && !doorOpen && x>.935 && y>.37 && y<.63) return true;
    return false;
  }
  // Every screen connection must meet a visible path at BOTH edges.
  // Positions are normalized (0..1) so the entrances match on all screen sizes.
  const exits = {
  "1": {
    "right": [
      2,
      0.52
    ],
    "bottom": [
      6,
      0.5
    ]
  },
  "2": {
    "left": [
      1,
      0.52
    ],
    "bottom": [
      7,
      0.5
    ]
  },
  "3": {"right":[4,0.205],"bottom":[8,0.46]},
  "4": {"left":[3,0.205],"right":[5,0.43]},
  "5": {"left":[4,0.415],"bottom":[10,0.545]},
  "6": {
    "top": [
      1,
      0.5
    ],
    "right": [
      7,
      0.52
    ],
    "bottom": [
      11,
      0.5
    ]
  },
  "7": {
    "top": [
      2,
      0.5
    ],
    "left": [
      6,
      0.52
    ]
  },
  "8": {"bottom":[13,0.465],"top":[3,0.5]},
  "9": {
    "right": [
      10,
      0.52
    ]
  },
  "10": {"top":[5,0.595],"bottom":[15,0.50]},
  "11": {
    "top": [
      6,
      0.5
    ],
    "right": [
      12,
      0.47
    ],
    "bottom": [
      16,
      0.5
    ]
  },
  "12": {
    "left": [
      11,
      0.47
    ]
  },
  "13": {"bottom":[18,0.5],"top":[8,0.5]},
  "14": {
    "right": [
      15,
      0.52
    ]
  },
  "15": {"top":[10,0.595],"bottom":[20,0.50]},
  "16": {
    "top": [
      11,
      0.5
    ],
    "right": [
      17,
      0.5
    ],
    "bottom": [
      21,
      0.5
    ]
  },
  "17": {
    "left": [
      16,
      0.5
    ],
    "right": [
      18,
      0.5
    ],
    
  },
  "18": {
    "top":[13,0.5],
    "left": [
      17,
      0.5
    ],
    "right": [
      19,
      0.5
    ]
  },
  "19": {
    "left": [18,0.42],
    "bottom": [24,0.50]
  },
  "20": {"top":[15,0.50],"bottom":[25,0.50]},
  "21": {
    "top": [
      16,
      0.5
    ]
  },
  "22": {"right":[23,0.51]},
  "23": {
    "left": [22,0.52],
    "right": [24,0.52]
  },
  "24": {
    "top": [19,0.505],
    "left": [23,0.57]
  },
  "25": {
    "top": [20,0.5]
  }
};
  function move(dx,dy) {
    const nx=hero.x+dx/width, ny=hero.y+dy/height;
    if(insideAlchemist||insideFishing||insideDogHouse){if(!blocked(nx,hero.y))hero.x=nx;if(!blocked(hero.x,ny))hero.y=ny;return;}
    if(insideHome){if(!homeCollision(nx,hero.y))hero.x=nx;if(!homeCollision(hero.x,ny))hero.y=ny;return;}
    const margin=22; // keep the cat's body on-screen at closed edges
    const edgeX=margin/width, edgeY=margin/height;
    let direction=null, coordinate=0;
    if(nx>1-edgeX){direction="right";coordinate=hero.y;}
    else if(nx<edgeX){direction="left";coordinate=hero.y;}
    else if(ny>1-edgeY){direction="bottom";coordinate=hero.x;}
    else if(ny<edgeY){direction="top";coordinate=hero.x;}
    if(direction){
      const exit=exits[panel]?.[direction];
      const villageLink=illustratedPanels.has(panel) && illustratedPanels.has(exits[panel]?.[direction]?.[0]);
      const tolerance=direction==="left"||direction==="right"
        ? Math.max(.045,Math.min(.085,48/height))
        : Math.max(.045,Math.min(.085,48/width));
      // Story gates cannot be bypassed through screen transitions.
      if(exit && !((panel===18&&direction==='top'||panel===13&&direction==='bottom')&&!mazeGateOpen) && !((panel===2||panel===7)&&direction==="right") && !(panel===7&&direction==="bottom") && !(panel===6&&direction==="bottom"&&!villageGateOpen) && !(panel===11&&direction==="right"&&!forceFieldRemoved) && !(panel===16&&direction==="right"&&!doorOpen) &&
          ((panel===11&&direction==="right"||panel===12&&direction==="left") ? Math.abs(coordinate-exit[1])<=tolerance : ((panel===20||exit[0]===20||panel===15||exit[0]===15||panel===10||exit[0]===10||panel===5||exit[0]===5||panel===4||exit[0]===4||panel===3||exit[0]===3||panel===8||exit[0]===8||panel===13||exit[0]===13||panel===19||exit[0]===19||panel===24||exit[0]===24||panel===23||exit[0]===23)?Math.abs(coordinate-exit[1])<=tolerance:(villageLink || Math.abs(coordinate-exit[1])<=tolerance))) &&
          panels.has(exit[0])){
        if([1,2,6,7].includes(panel)&&![1,2,6,7].includes(exit[0])&&talkedVillagers.size<6){
          dialogOpen=true;keys.clear();modal.classList.add("open");modal.querySelector("#interaction-title").textContent="Talk To Villagers";const p=modal.querySelector("#interaction-description");p.hidden=false;p.textContent="You need to talk to all the villagers before leaving the village.";modal.querySelector("#interaction-actions").replaceChildren(button("OK",closeInteraction));return;
        }
        if(panel===25&&parents[0].released&&!parentsReunited){
          dialogOpen=true;keys.clear();modal.classList.add("open");modal.querySelector("#interaction-title").textContent="Talk to Your Parents";const p=modal.querySelector("#interaction-description");p.hidden=false;p.textContent="You should talk to your parents before leaving.";modal.querySelector("#interaction-actions").replaceChildren(button("OK",closeInteraction));return;
        }
        if(panel===22&&!rescuedKittens.every(Boolean)){
          dialogOpen=true;keys.clear();modal.classList.add("open");
          modal.querySelector("#interaction-title").textContent="Save the kittens!";
          const p=modal.querySelector("#interaction-description");
          p.textContent="You need to save all the kittens first!";p.hidden=false;
          modal.querySelector("#interaction-actions").replaceChildren(button("OK",closeInteraction));
          return;
        }
        const previousPanel=panel;
        const oldX=hero.x,oldY=hero.y;
        panel=exit[0];
        // Place arrivals on clear ground, not inside the new panel's
        // houses, trees, perimeter fence, or other solid scenery.
        const preferred=panel===20?.50:panel===15?(previousPanel===10?.595:.50):panel===10?(previousPanel===5?.595:.50):panel===5?(previousPanel===4?.415:.545):panel===4?(previousPanel===3?.205:.43):panel===3?(previousPanel===8?.46:.205):panel===8?(previousPanel===13?.465:.5):(panel===13||previousPanel===13)?.5:panel===23?.52:previousPanel===23&&panel===22?.51:panel===24&&previousPanel===19?.505:panel===24&&previousPanel===23?.57:previousPanel===24&&panel===23?.52:panel===19&&previousPanel===18?.42:panel===19&&previousPanel===24?.50:previousPanel===19&&panel===18?.50:(villageLink ? coordinate : exit[1]);
        const offsets=[0,.035,-.035,.07,-.07,.11,-.11,.16,-.16,.22,-.22,.30,-.30];
        const depths=[.065,.09,.12,.16,.21,.28,.36];
        let landing=null;
        for(const offset of offsets){
          const along=Math.max(.08,Math.min(.92,preferred+offset));
          for(const depth of depths){
            const tx=direction==="right"?depth:direction==="left"?1-depth:along;
            const ty=direction==="bottom"?depth:direction==="top"?1-depth:along;
            if(!blocked(tx,ty)){landing={x:tx,y:ty};break;}
          }
          if(landing)break;
        }
        if(landing){
          hero.x=landing.x;hero.y=landing.y;
          if([1,2,6,7].includes(previousPanel)&&![1,2,6,7].includes(panel)){leftVillage=true;updateHud();}
          if(panel===22){rescueStarted=true;updateHud();}
          if(previousPanel===4&&panel===5&&bossFed<5){bossBypassed=true;bossMeat=0;bossBait.length=0;updateHud();}
        }else{
          // Never strand the cat inside collision if no safe entry exists.
          panel=previousPanel;hero.x=oldX;hero.y=oldY;
        }
      } else {
        hero.x=Math.max(edgeX,Math.min(1-edgeX,hero.x));
        hero.y=Math.max(edgeY,Math.min(1-edgeY,hero.y));
      }
      return;
    }
    if(!blocked(nx,hero.y)) hero.x=nx;
    if(!blocked(hero.x,ny)) hero.y=ny;
  }
  function update(now) {
    const dt=Math.min((now-lastTime)/1000,.04);lastTime=now;
    if(endingStarted)return;
    // Danger follows unresolved encounters, not just the panel number.
    const dangerActive=(panel===4&&bossFed<5)
      ||(panel===18&&(dogs.length===0||dogs.some(d=>d.mode!=="asleep")))
      ||((panel===22||insideDogHouse)&&!rescuedKittens.every(Boolean))
      ||([20,25].includes(panel)&&!parentsReunited);
    window.catPlanetMusic?.set(dangerActive?'danger':'main',dialogOpen);
    if(fishingGame){updateFishing(dt);draw();requestAnimationFrame(update);return;}
    const controlText=controlsHud?.querySelector("span");const hint=(panel===18||panel===4)?"Move: WASD / Arrow Keys · Drop Meat: Click / Space":"Move: WASD / Arrow Keys";if(controlText&&controlText.textContent!==hint)controlText.textContent=hint;
    let dx=0,dy=0;
    if(keys.has("ArrowLeft")||keys.has("a")) dx--;
    if(keys.has("ArrowRight")||keys.has("d")) dx++;
    if(keys.has("ArrowUp")||keys.has("w")) dy--;
    if(keys.has("ArrowDown")||keys.has("s")) dy++;
    if(dx&&dy){dx*=Math.SQRT1_2;dy*=Math.SQRT1_2;}
    showMazeWarning();
    walking = !brewing && !dialogOpen && !caught && (dx !== 0 || dy !== 0);
    if (walking) {
      if (Math.abs(dx) > Math.abs(dy)) facing = dx > 0 ? "right" : "left";
      else facing = dy > 0 ? "down" : "up";
      walkTime += dt;
    }
    if(!brewing&&!dialogOpen&&!caught&&catAssetsReady&&!catScreen.isConnected){
      const oldX=hero.x,oldY=hero.y;
      move(dx*hero.speed*dt,dy*hero.speed*dt);
      if(ftueStage===1&&(dx||dy)&&Math.hypot(hero.x-oldX,hero.y-oldY)>0.00001)showFtue(2);
    }
    if(ftueStage===1||ftueStage===2)ftue.style.visibility=dialogOpen||caught||brewing?"hidden":"visible";
    if(endingStarted)return;
    updateDogs(dt);
    updateBoss(dt);
    updateGrandparents(dt);
    updateFisherman(dt);
    updateVillagers(dt);
    updateStronghold(dt);
    try { draw(); } catch(error) { console.error("Rendering failed:",error); }
    requestAnimationFrame(update);
  }
  addEventListener("resize",resize);
  addEventListener("keydown",e=>{if(endingStarted)return;const k=e.key.length===1?e.key.toLowerCase():e.key;if(fishingGame){if(k==="Escape"){stopFishing();return;}if(k===" "&&!e.repeat){castFishing();e.preventDefault();return;}}if(k===" "&&!e.repeat&&dropCarriedMeat()){e.preventDefault();return;}if(k==="Escape"&&dialogOpen)closeInteraction();keys.add(k);if(k.startsWith("Arrow"))e.preventDefault();});
  addEventListener("keyup",e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
  addEventListener("blur",()=>keys.clear());
  updateHud();
  try { resize(); } catch(error) { console.error("Initial rendering failed:",error); }
  requestAnimationFrame(update);
  // Debug controls are initialized after the game loop starts, so UI issues cannot prevent rendering.
  try {
  // Developer-only panel teleporter. It does not grant or require inventory items.
  const debugBox=document.createElement("div");
  debugBox.style.cssText="position:absolute;right:12px;bottom:12px;z-index:50;font:700 13px Nunito,system-ui,sans-serif;color:#263d36";
  debugBox.innerHTML='<button id="debug-toggle" type="button" style="border:2px solid #e7d7ad;border-radius:12px;background:#fff9e8;padding:10px;cursor:pointer;font-weight:800">DEBUG</button><div id="debug-panel" style="display:none;margin-top:6px;background:#fff9e8;border:2px solid #e7d7ad;border-radius:12px;padding:10px;box-shadow:0 5px 18px #0003"><label for="debug-destination">Teleport to panel</label><select id="debug-destination" style="display:block;margin:8px 0;padding:7px;width:100%"></select><button id="debug-go" type="button" style="background:#3d9b68;color:white;border:0;border-radius:8px;padding:8px 16px;cursor:pointer">GO</button><label style="display:block;margin-top:10px;font-size:12px"><input id="debug-vfx" type="checkbox" checked> Environmental VFX</label><div id="debug-commit" style="margin-top:10px;font-size:11px;font-weight:600;opacity:.8">GitHub commit: checking…</div></div>';
  // Keep developer tools intact, but hide them for the public demo.
  const showDebugMenu=false;
  debugBox.hidden=!showDebugMenu;
  document.querySelector("#game").appendChild(debugBox);
  const musicToggle=document.getElementById("music-toggle");
  if(musicToggle)musicToggle.style.bottom=showDebugMenu?"60px":"12px";
  // Latest repository commit, which may be newer than a cached deployed page.
  const debugCommit=debugBox.querySelector("#debug-commit");
  async function refreshDebugCommit(){
    try{
      const response=await fetch("https://api.github.com/repos/clarkwyatt/prototypes/commits?path=alpha-team-1-first-playable/game.js&per_page=1",{cache:"no-store"});
      if(!response.ok)throw new Error("GitHub unavailable");
      const commits=await response.json();
      if(!commits[0]?.sha)throw new Error("No commit found");
      debugCommit.textContent="GitHub latest: "+commits[0].sha.slice(0,7);
      debugCommit.title="Latest GitHub commit for game.js; cached game code may be older.";
    }catch(e){debugCommit.textContent="GitHub commit unavailable";}
  }
  debugBox.querySelector("#debug-vfx").onchange=e=>{environmentalVfx=e.target.checked;};
  const debugSelect=debugBox.querySelector("#debug-destination");
  for(let i=1;i<=25;i++){const option=document.createElement("option");option.value=i;option.textContent="Panel "+i;debugSelect.appendChild(option);}
  debugBox.querySelector("#debug-toggle").onclick=()=>{const menu=debugBox.querySelector("#debug-panel");menu.style.display=menu.style.display==="none"?"block":"none";debugSelect.value=panel;if(menu.style.display==="block")refreshDebugCommit();};
  debugBox.querySelector("#debug-go").onclick=()=>{
    if(fishingGame)stopFishing();
    if(brewing){brewing=null;if(brewAudio){brewAudio.close().catch(()=>{});brewAudio=null;}}
    insideHome=false;insideAlchemist=false;insideFishing=false;insideDogHouse=false;panel=Number(debugSelect.value);hero.x=panel===18?.065:.5;hero.y=panel===18?.5:.65;
    // Debug navigation must not reset completed dog encounters.
    if(typeof closeInteraction==="function")closeInteraction();
    keys.clear();debugBox.querySelector("#debug-panel").style.display="none";
  };
  } catch (error) { console.error('Debug menu unavailable:',error); }
})();
