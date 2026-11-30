// Team 3 foundation. The level map and gameplay content will be supplied by the students.
(() => {
  const canvas = document.querySelector("#world");
  const ctx = canvas.getContext("2d");
  const keys = new Set();
  const hero = { x: 535, y: 315, speed: 235 };
  const heroSize = 120;
  const WORLD_W = 1632, WORLD_H = 960;
  const heroImage = new Image();
  heroImage.src = new URL("bunny-knight.svg", document.currentScript.src).href;
  heroImage.addEventListener("load", draw);
  const panelOneArt = new Image();
  panelOneArt.src = new URL("art/team3_panel_01.webp", document.currentScript.src).href;
  panelOneArt.addEventListener("load", draw);
  const questText = document.querySelector("#quest-text");
  const itemsText = document.querySelector("#items");
  const modal = document.querySelector("#modal");
  const modalTitle = document.querySelector("#modal-title");
  const modalCopy = document.querySelector("#modal-copy");
  const modalButtons = document.querySelector("#modal-buttons");
  const gameState = { panel: 1, inventory: [], quest: "", world: {}, encounters: {} };
  const panels = Array.from({ length: 25 }, (_, i) => ({ id: i + 1, exits: {}, objects: [], solids: [], roads: [] }));
  // Connections traced from the Guide's revised paper map.
  // Panels 2 and 3 have NO roads. Panel 1 exits SOUTH into 6.
  const connections = [
    [1,6],[6,11],[11,12],[12,7],[7,8],[8,13],[13,18],
    [18,17],[17,16],[16,21],[21,22],[22,23],[23,24],
    [24,19],[19,14],[14,9],[9,4],[4,5],[5,10],
    [10,15],[15,20],[20,25]
  ];
  // Rough roads traced from the Guide's second map (not final-art collision).
  // Edge positions are shared by both neighboring panels so transitions align.
  const ROAD_WIDTH = 420;
  const edgePosition = {
    "1-6":.55,"6-11":.24,"11-12":.78,"12-7":.32,
    "7-8":.62,"8-13":.48,"13-18":.56,"18-17":.36,
    "17-16":.72,"16-21":.35,"21-22":.72,"22-23":.54,
    "23-24":.52,"24-19":.42,"19-14":.31,"14-9":.34,
    "9-4":.28,"4-5":.55,"5-10":.85,"10-15":.69,
    "15-20":.68,"20-25":.58
  };
  const reverseDirection = {east:"west",west:"east",north:"south",south:"north"};
  const edgePoint = (direction, fraction) => ({
    east:[WORLD_W, WORLD_H*fraction], west:[0,WORLD_H*fraction],
    north:[WORLD_W*fraction,0], south:[WORLD_W*fraction,WORLD_H]
  })[direction];
  for (const [a,b] of connections) {
    const diff=b-a;
    const direction=diff===1?"east":diff===-1?"west":diff===5?"south":diff===-5?"north":null;
    if (!direction || (Math.abs(diff)===1 && Math.floor((a-1)/5)!==Math.floor((b-1)/5)))
      throw Error("Invalid Team 3 panel connection: "+a+" / "+b);
    const reverse=reverseDirection[direction];
    const fraction=edgePosition[a+"-"+b] ?? edgePosition[b+"-"+a];
    panels[a-1].exits[direction]={panel:b, fraction};
    panels[b-1].exits[reverse]={panel:a, fraction};
  }
  // Curved centerline control points in panel-local proportions. Every endpoint
  // is taken from the shared exit definition; no extra connections are created.
  const bends = {
    1:[[.31,.19],[.44,.26],[.59,.40],[.58,.56],[.43,.74],[.24,.88]],
    6:[[.55,.20],[.42,.43],[.34,.67],[.24,.85]],
    7:[[.30,.55],[.52,.37]],
    8:[[.31,.40],[.50,.55]],
    9:[[.28,.25],[.36,.65]],
    10:[[.69,.30],[.68,.62]],
    11:[[.24,.43],[.43,.65],[.62,.66]],
    12:[[.25,.58],[.35,.38]],
    13:[[.48,.27],[.48,.54],[.56,.76]],
    14:[[.34,.35],[.43,.65]],
    15:[[.69,.35],[.68,.65]],
    16:[[.35,.28],[.48,.45],[.65,.48]],
    17:[[.38,.48],[.58,.46]],
    18:[[.56,.35],[.48,.55],[.36,.58]],
    19:[[.34,.26],[.31,.55]],
    20:[[.68,.28],[.58,.70]],
    21:[[.35,.45],[.55,.68]],
    22:[[.30,.55],[.54,.54]],
    23:[[.30,.52],[.52,.51]],
    24:[[.35,.52],[.42,.38]],
    25:[[.58,.30],[.53,.58],[.60,.76]]
  };
  function buildRoads(panel) {
    const ports=Object.entries(panel.exits).map(([direction,exit])=>edgePoint(direction,exit.fraction));
    if (!ports.length) return [];
    const points=(bends[panel.id]||[[.5,.5]]).map(p=>[p[0]*WORLD_W,p[1]*WORLD_H]);
    // Connect each entrance to the shared curved interior route.
    // Multiple exits share the same walkable region at junctions.
    const lines=[];
    for (const port of ports) {
      const nearest=points.reduce((best,p,i)=>Math.hypot(p[0]-port[0],p[1]-port[1])<Math.hypot(points[best][0]-port[0],points[best][1]-port[1])?i:best,0);
      const route=port[0]===0||port[1]===0?[port,...points.slice(nearest)]:[...points.slice(0,nearest+1),port];
      for(let i=1;i<route.length;i++) lines.push([route[i-1],route[i]]);
    }
    // Connect the entire interior spine, including when ports join at different points.
    for(let i=1;i<points.length;i++) lines.push([points[i-1],points[i]]);
    return lines;
  }
  for (const panel of panels) panel.roads=buildRoads(panel);
  // Panel 01 is a single winding route, not a collection of overlapping
  // center-to-edge spokes. Sample one smooth cubic centerline for rendering
  // and collision. It brushes the east edge but has NO east exit.
  function cubic(a,b,c,d,t) {
    const u=1-t;
    return [0,1].map(i=>u*u*u*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*d[i]);
  }
  const panelOneWaypoints = [
    // House -> eastward upper road -> broad right-hand U-turn.
    [[330,265],[650,245],[1030,270],[1190,360]],
    [[1190,360],[1430,470],[1410,635],[1200,710]],
    // Return west across the lower screen, then bend south to Panel 06.
    [[1200,710],[1030,780],[800,815],[735,855]],
    [[735,855],[720,920],[775,960],[816,960]]
  ];
  const panelOnePoints=[];
  for (const [a,b,c,d] of panelOneWaypoints) {
    for(let j=0;j<=24;j++) panelOnePoints.push(cubic(a,b,c,d,j/24));
  }
  panels[0].roads=[];
  for(let i=1;i<panelOnePoints.length;i++) panels[0].roads.push([panelOnePoints[i-1],panelOnePoints[i]]);

  const wizardClearing = { x: WORLD_W*.48, y: WORLD_H*.54, rx: 390, ry: 280 };
  function onRoad(x,y,panel=currentPanel()) {
    if (panel.id===13 && Math.hypot((x-wizardClearing.x)/(wizardClearing.rx-24),(y-wizardClearing.y)/(wizardClearing.ry-24))<=1) return true;
    const clearance=(panel.id===1 ? 250 : ROAD_WIDTH)/2-24;
    return panel.roads.some(([a,b])=>{
      const vx=b[0]-a[0],vy=b[1]-a[1];
      const t=Math.max(0,Math.min(1,((x-a[0])*vx+(y-a[1])*vy)/(vx*vx+vy*vy)));
      return Math.hypot(x-a[0]-t*vx,y-a[1]-t*vy)<=clearance;
    });
  }
  let lastTime = performance.now();
  let activeObject = null;
  let grassPattern = null;

  function resize() {
    // Keep the world at its native resolution even in smaller embeds.
    // Previously the canvas was rasterized at viewport size and then stretched.
    const scale = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
    canvas.width = Math.round(WORLD_W * scale);
    canvas.height = Math.round(WORLD_H * scale);
    draw();
  }
  function makeGrassPattern() {
    const tile = document.createElement("canvas");
    tile.width = 160; tile.height = 160;
    const g = tile.getContext("2d");
    g.fillStyle = "#78b65d";
    g.fillRect(0, 0, 160, 160);
    let seed = 3927;
    const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 75; i++) {
      const x = random() * 160, y = random() * 160;
      g.strokeStyle = i % 3 ? "#6da951" : "#8bc36a";
      g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x - 2, y); g.moveTo(x, y + 4); g.lineTo(x + 2, y - 2); g.stroke();
    }
    grassPattern = ctx.createPattern(tile, "repeat");
  }
  function currentPanel() { return panels[gameState.panel - 1]; }
  // Panel 01 final-art obstacles, traced in normalized screenshot coordinates.
  // Grass and sand are both walkable; the bridge deck is left open.
  const panelOneObstacles = [[[0,0],[221,0],[205,57],[173,99],[157,152],[169,204],[145,248],[100,263],[92,314],[65,355],[0,389]],[[174,111],[211,75],[255,45],[319,27],[379,45],[436,81],[480,125],[468,164],[446,177],[446,229],[404,239],[338,244],[276,250],[210,251],[190,225]],[[475,0],[702,0],[704,76],[665,121],[638,177],[594,180],[552,151],[506,159],[473,132]],[[801,94],[833,103],[862,151],[888,195],[875,224],[838,238],[802,222],[789,192],[807,156]],[[1098,153],[1150,151],[1181,206],[1214,258],[1198,291],[1155,305],[1111,286],[1090,251]],[[1340,180],[1382,171],[1440,202],[1440,346],[1394,346],[1355,316],[1333,274]],[[1170,0],[1300,0],[1293,60],[1255,100],[1197,98],[1166,60]],[[217,381],[248,335],[278,319],[307,356],[341,413],[332,456],[303,479],[254,477],[219,452]],[[660,373],[693,335],[722,320],[752,357],[777,408],[762,451],[716,466],[674,443]],[[579,449],[610,397],[635,396],[659,439],[676,481],[653,509],[610,512],[580,489]],[[710,154],[754,150],[763,180],[751,193],[716,190]],[[1324,429],[1365,420],[1394,440],[1390,476],[1355,490],[1325,473]],[[0,412],[41,417],[78,470],[110,495],[139,537],[191,545],[245,570],[290,569],[340,588],[395,605],[444,602],[489,614],[542,629],[594,624],[641,639],[688,645],[720,615],[751,572],[771,582],[745,635],[720,697],[690,759],[655,783],[630,847],[0,847]],[[972,604],[1000,604],[1012,634],[1051,650],[1093,644],[1145,655],[1187,673],[1229,671],[1275,680],[1314,689],[1360,678],[1403,658],[1440,650],[1440,847],[917,847],[906,786],[931,744],[950,690]]].map(poly=>poly.map(([x,y])=>[x*WORLD_W/1440,y*WORLD_H/847]));
  function polygonBlocks(x,y,poly,radius) {
    let inside=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++) {
      const [ax,ay]=poly[j], [bx,by]=poly[i];
      if ((ay>y)!==(by>y) && x<(bx-ax)*(y-ay)/(by-ay)+ax) inside=!inside;
      const vx=bx-ax,vy=by-ay;
      const t=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy||1)));
      if(Math.hypot(x-ax-t*vx,y-ay-t*vy)<radius) return true;
    }
    return inside;
  }
  const panelOneClearPath=[[320,266],[340,247],[395,242],[490,243],[600,251],[730,263],[850,280],[970,299],[1080,330],[1160,363],[1210,399],[1240,442],[1255,485],[1238,524],[1190,552],[1110,577],[1010,600],[950,626],[929,680],[902,750],[905,775],[927,847],[655,847],[685,778],[715,744],[735,684],[760,620],[805,571],[860,543],[930,522],[1010,504],[1065,477],[1090,450],[1085,425],[1050,399],[990,374],[900,353],[800,339],[700,325],[600,315],[490,316],[400,323],[350,313],[325,294]].map(([x,y])=>[x*WORLD_W/1440,y*WORLD_H/847]);
  function isSolid(x,y) {
    const radius = 24;
    if (x < radius || x > WORLD_W-radius || y < radius || y > WORLD_H-radius) return true;
    if (gameState.panel===1) {
      // Slightly generous south opening, centered on the actual bottom path.
      if(y>WORLD_H-55 && (x<750 || x>1050)) return true;
      if (polygonBlocks(x,y,panelOneClearPath,8)) return false;
      return panelOneObstacles.some(poly=>polygonBlocks(x,y,poly,18));
    }
    if (!onRoad(x,y)) return true;
    return currentPanel().solids.some(s => x+radius>s.x && x-radius<s.x+s.w && y+radius>s.y && y-radius<s.y+s.h);
  }
  function transition(direction, along) {
    const exit = currentPanel().exits[direction];
    if (!exit) return false;
    const panelOneLink=gameState.panel===1 || exit.panel===1;
    if(panelOneLink ? (along<750 || along>1050) : Math.abs(along - (direction === "east" || direction === "west" ? WORLD_H*exit.fraction : WORLD_W*exit.fraction)) > ROAD_WIDTH/2-24) return false;
    const old = gameState.panel, ox=hero.x, oy=hero.y;
    gameState.panel=exit.panel;
    if (direction==="east") {hero.x=32;hero.y=along;}
    if (direction==="west") {hero.x=WORLD_W-32;hero.y=along;}
    if (direction==="north") {hero.x=along;hero.y=WORLD_H-32;}
    if (direction==="south") {hero.x=along;hero.y=32;}
    if (isSolid(hero.x,hero.y)) {gameState.panel=old;hero.x=ox;hero.y=oy;return false;}
    return true;
  }
  function move(dx,dy) {
    const nx=hero.x+dx, ny=hero.y+dy;
    if (nx > WORLD_W-24 && transition("east",hero.y)) return;
    if (nx < 24 && transition("west",hero.y)) return;
    if (ny > WORLD_H-24 && transition("south",hero.x)) return;
    if (ny < 24 && transition("north",hero.x)) return;
    // A screen may begin with a one-way-looking corridor; both movement axes
    // remain available, and the road itself (not the sprite art) sets collision.
    if (!isSolid(nx,hero.y)) hero.x=nx;
    if (!isSolid(hero.x,ny)) hero.y=ny;
  }
  function visibleObjects() {
    return currentPanel().objects.filter(o => !o.hidden && (!o.visibleWhen || o.visibleWhen(gameState)));
  }
  // Panel 01 scenery interactions; artwork coordinates independent of collision.
  const sceneryScale=([x,y])=>[(x-3)*WORLD_W/1439,y*WORLD_H/847];
  for(const [name,description,outline,approach] of [["Home","A warm hearth, a soft bed, and a cupboard full of carrots. Even the bravest knight needs a place to call home.",[[120,166],[133,151],[171,122],[198,101],[198,55],[208,37],[255,29],[269,36],[268,58],[297,40],[320,30],[321,8],[330,0],[350,0],[355,25],[385,33],[422,51],[457,82],[489,116],[522,141],[544,155],[550,173],[540,191],[521,195],[515,249],[505,282],[480,301],[437,315],[420,326],[344,332],[328,316],[294,319],[250,324],[214,314],[180,300],[151,282],[143,210],[126,194]],[385,350]],["Pine Tree","This ancient pine stands watch over the forest. Its branches whisper whenever the wind passes through.",[[878,0],[934,0],[941,23],[955,47],[939,52],[964,76],[947,83],[976,108],[958,115],[980,142],[959,153],[980,178],[960,190],[927,199],[922,221],[898,237],[867,229],[856,211],[853,197],[814,194],[788,180],[785,165],[812,142],[798,137],[825,113],[813,105],[841,77],[830,70],[855,42],[844,35]],null],["Pine Tree","A little forest sentinel. It looks rather proud of its pointy green hat.",[[1110,171],[1120,193],[1138,216],[1129,221],[1153,245],[1143,250],[1175,274],[1163,286],[1137,294],[1133,319],[1116,330],[1099,319],[1096,299],[1061,291],[1041,277],[1066,253],[1057,248],[1082,221],[1073,217],[1095,193]],null],["Pine Tree","A mighty evergreen! You wonder how many squirrels have sworn allegiance to its branches.",[[210,330],[223,357],[241,383],[231,389],[260,418],[248,424],[281,451],[270,459],[304,484],[290,497],[325,520],[313,537],[274,548],[239,550],[235,570],[210,584],[187,573],[181,551],[143,548],[104,535],[98,521],[130,495],[117,486],[151,458],[139,451],[170,423],[157,418],[185,389],[176,382],[196,355]],null],["Pine Tree","A fine tree for a knight to rest beneath. Just beware of falling pinecones!",[[665,340],[677,365],[694,386],[684,391],[712,417],[700,423],[731,449],[718,455],[746,479],[735,488],[753,501],[740,513],[704,520],[690,521],[686,539],[665,550],[646,539],[640,521],[609,518],[584,506],[588,491],[608,474],[599,468],[624,444],[613,437],[638,412],[628,405],[651,381],[643,375]],null],["Pine Tree","A towering pine guards the edge of the woods. Not even a goblin would fancy climbing it.",[[1394,189],[1410,216],[1439,244],[1439,437],[1418,442],[1415,463],[1391,474],[1371,460],[1368,441],[1333,435],[1294,417],[1298,402],[1324,378],[1312,370],[1340,342],[1328,335],[1355,307],[1344,300],[1371,270],[1360,263],[1380,232]],null],["Stream","The Silverbrook sparkles like enchanted glass. A knight in armor would sink like a stone!",[[3,636],[45,649],[90,654],[133,674],[179,680],[222,694],[265,698],[310,711],[354,715],[400,727],[447,733],[492,743],[539,750],[585,754],[632,752],[675,746],[671,801],[645,827],[620,847],[530,847],[480,831],[430,816],[380,801],[330,786],[280,773],[230,754],[180,740],[130,722],[80,704],[40,687],[3,676]],null],["Stream","The Silverbrook sparkles like enchanted glass. A knight in armor would sink like a stone!",[[970,728],[1010,744],[1060,758],[1110,770],[1160,776],[1210,786],[1260,789],[1310,779],[1360,769],[1439,751],[1439,819],[1390,833],[1330,847],[1200,847],[1140,832],[1080,817],[1020,800],[955,780]],null],["Wooden Bridge","These sturdy planks have carried many travelers. Today, they carry a knight on the first steps of a grand adventure.",[[706,573],[724,570],[749,578],[756,591],[751,613],[918,634],[921,615],[943,605],[966,611],[976,626],[969,650],[954,675],[939,702],[926,735],[913,766],[906,794],[888,810],[865,805],[854,790],[858,772],[702,751],[690,768],[670,768],[656,753],[660,730],[678,694],[692,657],[704,622],[698,606],[698,587]],null]]) {
    const points=outline.map(sceneryScale);
    const point=approach && sceneryScale(approach);
    panels[0].objects.push({name,highlight:{points},outline:points,
      ...(point?{interactX:point[0],interactY:point[1],range:175}:{edgeRange:name==="Stream"?155:135}),
      actions:[{label:"EXAMINE",secondary:true,run:()=>description}]});
  }
  function near(o) {
    if(o.edgeRange && o.outline) return polygonBlocks(hero.x,hero.y,o.outline,o.edgeRange);
    const ix = o.interactX ?? o.x, iy = o.interactY ?? o.y;
    return Math.hypot(hero.x - ix, hero.y - iy) <= (o.range || 115);
  }
  function hit(o, x, y) {
    if(o.outline) return polygonBlocks(x,y,o.outline,1);
    const r = o.hitbox;
    return r && x >= r.x && y >= r.y && x <= r.x + r.w && y <= r.y + r.h;
  }
  function closePopup() {
    modal.classList.remove("open");
    activeObject = null;
    keys.clear();
  }
  function openPopup(o) {
    activeObject = o;
    modalTitle.textContent = o.name || "";
    modalCopy.textContent = "";
    modalButtons.replaceChildren();
    const actions = (o.actions || []).filter(a => !a.when || a.when(gameState));
    for (const action of actions) {
      const button = document.createElement("button");
      button.textContent = action.label;
      if (action.secondary || action.label === "EXAMINE" || action.label === "TALK") button.classList.add("secondary");
      button.addEventListener("click", () => {
        const result = action.run?.(gameState, o);
        modalCopy.textContent = typeof result === "string" ? result : "";
        refreshUI();
        if (result === null) closePopup();
        else if (action.label === "EXAMINE" && typeof result === "string") {
          const ok = document.createElement("button");
          ok.textContent = "OK";
          ok.classList.add("secondary");
          ok.addEventListener("click", closePopup);
          modalButtons.replaceChildren(ok);
        }
      });
      modalButtons.appendChild(button);
    }
    modal.classList.add("open");
    keys.clear();
  }
  function refreshUI() {
    questText.textContent = gameState.quest;
    itemsText.textContent = gameState.inventory.length ? gameState.inventory.join(", ") : "Empty";
  }
  canvas.addEventListener("pointerdown", event => {
    if (modal.classList.contains("open")) return;
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * WORLD_W / bounds.width;
    const y = (event.clientY - bounds.top) * WORLD_H / bounds.height;
    const object = visibleObjects().find(o => near(o) && hit(o, x, y));
    if (object) openPopup(object);
  });
  modal.addEventListener("pointerdown", event => { if (event.target === modal) closePopup(); });
  document.querySelector("#modal-close").addEventListener("click", closePopup);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closePopup();
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key.startsWith("Arrow")) event.preventDefault();
    if (!modal.classList.contains("open")) keys.add(key);
  });
  document.addEventListener("keyup", event => keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key));
  window.addEventListener("blur", () => keys.clear());
  document.querySelectorAll(".touch button").forEach(button => {
    const key = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" }[button.dataset.dir];
    button.addEventListener("pointerdown", event => { event.preventDefault(); if (!modal.classList.contains("open")) keys.add(key); button.setPointerCapture(event.pointerId); });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) button.addEventListener(type, () => keys.delete(key));
  });
  function draw() {
    if (!canvas.width || !canvas.height) return;
    ctx.setTransform(canvas.width / WORLD_W, 0, 0, canvas.height / WORLD_H, 0, 0);
    if (!grassPattern) makeGrassPattern();
    ctx.fillStyle = grassPattern; ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    if (gameState.panel === 1 && panelOneArt.complete && panelOneArt.naturalWidth) {
      ctx.drawImage(panelOneArt,0,0,WORLD_W,WORLD_H);
    } else {
    // A sandy, walkable corridor. The grass outside the road is impassable.
    ctx.lineCap="round";ctx.lineJoin="round";
    // Stroke all outer edges first, then all sand. This prevents the brown
    // outlines of overlapping segments from appearing inside the road.
    const roadWidth=currentPanel().id===1 ? 250 : ROAD_WIDTH;
    for (const [color,width] of [["#ad8b5e",roadWidth+16],["#dfc394",roadWidth]]) {
      ctx.strokeStyle=color;ctx.lineWidth=width;
      if (gameState.panel===13) {
        const extra=(width-roadWidth)/2;
        ctx.fillStyle=color;
        ctx.beginPath();
        ctx.ellipse(wizardClearing.x,wizardClearing.y,wizardClearing.rx+extra,wizardClearing.ry+extra,0,0,Math.PI*2);
        ctx.fill();
      }
      for (const [a,b] of currentPanel().roads) {
        ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
      }
    }
    // Temporary Bunny Knight home marker. Final panel art will replace this.
    if (gameState.panel === 1) {
      ctx.save();
      ctx.translate(320, 135);
      ctx.fillStyle="#8d6546"; ctx.fillRect(-83,-18,166,116);
      ctx.fillStyle="#f1d7a3"; ctx.fillRect(-72,-9,144,96);
      ctx.fillStyle="#a74f3d";
      ctx.beginPath(); ctx.moveTo(-103,-18);ctx.lineTo(0,-106);ctx.lineTo(103,-18);ctx.closePath();ctx.fill();
      ctx.strokeStyle="#6b3f30";ctx.lineWidth=7;ctx.stroke();
      ctx.fillStyle="#72513c";ctx.fillRect(-22,35,44,52);
      ctx.fillStyle="#d8eddb";ctx.fillRect(-58,13,28,27);ctx.fillRect(30,13,28,27);
      ctx.restore();
    }
    }
    const now = performance.now();
    for (const o of visibleObjects()) {
      if (!near(o) || !o.highlight) continue;
      ctx.save();
      ctx.strokeStyle = "#80ff91";
      ctx.lineWidth = 6 + Math.sin(now / 260) * 1.5;
      ctx.shadowColor = "#3aff65"; ctx.shadowBlur = 14;
      const h = o.highlight;
      if (h.points?.length) {
        ctx.beginPath(); ctx.moveTo(h.points[0][0], h.points[0][1]);
        for (const p of h.points.slice(1)) ctx.lineTo(p[0], p[1]);
        ctx.closePath(); ctx.stroke();
      } else if (h.w && h.h) ctx.strokeRect(h.x, h.y, h.w, h.h);
      ctx.restore();
    }
    if (heroImage.complete && heroImage.naturalWidth) {
      const w = heroSize * heroImage.naturalWidth / heroImage.naturalHeight;
      ctx.drawImage(heroImage, hero.x - w / 2, hero.y - heroSize / 2, w, heroSize);
    }
  }
  function update(now) {
    const dt = Math.min((now - lastTime) / 1000, .04);
    lastTime = now;
    if (!modal.classList.contains("open")) {
      let dx = Number(keys.has("d") || keys.has("ArrowRight")) - Number(keys.has("a") || keys.has("ArrowLeft"));
      let dy = Number(keys.has("s") || keys.has("ArrowDown")) - Number(keys.has("w") || keys.has("ArrowUp"));
      if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
      move(dx * hero.speed * dt, dy * hero.speed * dt);
    }
    draw();
    requestAnimationFrame(update);
  }
  // Guide-only teleport menu: choose any screen without changing quest or inventory.
  // The embedded page may cache an older index.html. Build the debug controls
  // from the game script itself when the HTML has not updated yet.
  if (!document.querySelector("#debug-toggle")) {
    const style = document.createElement("style");
    style.textContent = ".debug{position:absolute;right:14px;bottom:14px;z-index:10;font:800 12px system-ui;color:#31483c}.debug-toggle,.debug-go{border:2px solid #e7d7ad;background:#fff9eb;color:#28704f;border-radius:10px;padding:8px 12px;font-weight:900;cursor:pointer}.debug-panel{position:absolute;bottom:42px;right:0;width:215px;padding:12px;border:2px solid #e7d7ad;border-radius:13px;background:#fff9eb;box-shadow:0 8px 24px #18352566}.debug-panel[hidden]{display:none}.debug-panel label{display:block;margin-bottom:6px}.debug-panel select{width:100%;padding:7px;margin-bottom:9px;border:1px solid #bca979;border-radius:8px;background:white}.debug-panel .debug-go{width:100%;background:#3d9b68;color:white}.debug-commit{display:block;margin-top:9px;font-size:11px;overflow-wrap:anywhere}.controls{left:14px!important}";
    document.head.appendChild(style);
    const wrapper = document.createElement("div");
    wrapper.className = "debug";
    wrapper.innerHTML = '<button id="debug-toggle" class="debug-toggle" type="button" aria-expanded="false">DEBUG</button><div id="debug-panel" class="debug-panel" hidden><label for="debug-select">Panel</label><select id="debug-select"></select><button id="debug-go" class="debug-go" type="button">GO</button><span id="debug-commit" class="debug-commit">Commit: Checking…</span></div>';
    document.querySelector("#game").appendChild(wrapper);
  }
  const debugToggle = document.querySelector("#debug-toggle");
  const debugPanel = document.querySelector("#debug-panel");
  const debugSelect = document.querySelector("#debug-select");
  const debugCommit = document.querySelector("#debug-commit");
  for (let i = 1; i <= 25; i++) {
    const option = document.createElement("option");
    option.value = String(i);
    option.textContent = "Panel " + String(i).padStart(2, "0");
    debugSelect.appendChild(option);
  }
  debugSelect.value = String(gameState.panel);
  debugToggle.addEventListener("click", () => {
    debugPanel.hidden = !debugPanel.hidden;
    debugToggle.setAttribute("aria-expanded", String(!debugPanel.hidden));
    debugSelect.value = String(gameState.panel);
  });
  document.querySelector("#debug-go").addEventListener("click", () => {
    const target = Number(debugSelect.value);
    if (!Number.isInteger(target) || target < 1 || target > 25) return;
    gameState.panel = target;
    const safe = target===1 ? [535,315] : currentPanel().roads[0]?.[0] || [WORLD_W / 2, WORLD_H / 2];
    hero.x = safe[0] === 0 ? 32 : safe[0] === WORLD_W ? WORLD_W-32 : safe[0];
    hero.y = safe[1] === 0 ? 32 : safe[1] === WORLD_H ? WORLD_H-32 : safe[1];
    keys.clear();
    closePopup();
    debugPanel.hidden = true;
    debugToggle.setAttribute("aria-expanded", "false");
    draw();
  });
  // Show the actual latest Team 3 source commit rather than a stale hardcoded number.
  // GitHub's public API is used only to read the commit; gameplay works if unavailable.
  fetch("https://api.github.com/repos/clarkwyatt/prototypes/commits?path=alpha-team-3-first-playable%2Fgame.js&per_page=1", {cache:"no-store"})
    .then(response => { if (!response.ok) throw Error("Commit lookup unavailable"); return response.json(); })
    .then(commits => {
      const sha = commits[0]?.sha;
      debugCommit.textContent = sha ? "Commit: " + sha.slice(0, 7) : "Commit: Unavailable";
    })
    .catch(() => { debugCommit.textContent = "Commit: Unavailable"; });
  window.addEventListener("resize", resize);
  refreshUI();
  resize();
  requestAnimationFrame(update);
})();
