// Team 3 foundation. The level map and gameplay content will be supplied by the students.
(() => {
// Shared Team 1 gold sparkle treatment. Set false for the original outline.
const GOLD_SPARKLE_HIGHLIGHTS=true;
const sparkleMaskCanvas=document.createElement("canvas");
const sparkleMaskCtx=sparkleMaskCanvas.getContext("2d");
function goldSparkleHighlight(shape,ox,oy,w,h){
  const time=performance.now()/1000,unit=Math.min(w,h);
  // Measure the actual silhouette in a small offscreen mask, including local paths.
  const scale=0.125,mw=Math.ceil(w*scale),mh=Math.ceil(h*scale);
  if(sparkleMaskCanvas.width!==mw||sparkleMaskCanvas.height!==mh){sparkleMaskCanvas.width=mw;sparkleMaskCanvas.height=mh;}
  const m=sparkleMaskCtx;m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,mw,mh);
  m.setTransform(scale,0,0,scale,ox*scale,oy*scale);m.fillStyle="#fff";m.fill(shape);
  const pixels=m.getImageData(0,0,mw,mh).data;
  let l=mw,r=-1,t=mh,b=-1;
  for(let j=0;j<mh;j++)for(let i=0;i<mw;i++)if(pixels[(j*mw+i)*4+3]){l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=Math.max(b,j);}
  if(r<l)return;
  const x=(l+r+1)/(2*scale)-ox,y=(t+b+1)/(2*scale)-oy,bw=(r-l+1)/scale,bh=(b-t+1)/scale;
  ctx.save();ctx.shadowBlur=0;ctx.clip(shape);
  ctx.fillStyle="rgba(255,205,65,"+(.13+.11*(Math.sin(time*2.2)+1)/2)+")";
  ctx.fillRect(-ox,-oy,w,h);
  const rx=bw*.75,ry=bh*.75;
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
  ctx.restore();ctx.save();
  for(let i=0;i<5;i++){
    const a=time*.65+i*Math.PI*2/5,sx=x+Math.cos(a)*bw*.54,sy=y+Math.sin(a)*bh*.54;
    const r=2+3*Math.pow((Math.sin(time*3+i*2)+1)/2,3);
    ctx.fillStyle="#fff4bd";ctx.shadowColor="#ffc34a";ctx.shadowBlur=6;
    ctx.beginPath();ctx.moveTo(sx,sy-r);ctx.lineTo(sx+r*.3,sy-r*.3);ctx.lineTo(sx+r,sy);ctx.lineTo(sx+r*.3,sy+r*.3);ctx.lineTo(sx,sy+r);ctx.lineTo(sx-r*.3,sy+r*.3);ctx.lineTo(sx-r,sy);ctx.lineTo(sx-r*.3,sy-r*.3);ctx.closePath();ctx.fill();
  }ctx.restore();
}

  const canvas = document.querySelector("#world");
  const ctx = canvas.getContext("2d");
  const keys = new Set();
  const hero = { x: 832, y: 685, speed: 282 };
  const heroSize = 120;
  const WORLD_W = 1632, WORLD_H = 960;
  const heroImage = new Image();
  heroImage.src = new URL("bunny-knight.svg", document.currentScript.src).href;
  heroImage.addEventListener("load", draw);
  const panelOneArt = new Image();
  panelOneArt.src = new URL("art/team3_panel_01.webp", document.currentScript.src).href;
  panelOneArt.addEventListener("load", draw);
  const panelSixArt=new Image();
  panelSixArt.src=new URL("art/team3_panel_06.webp",document.currentScript.src).href;
  panelSixArt.addEventListener("load",draw);
  const panelElevenArt=new Image();
  panelElevenArt.src=new URL("art/team3_panel_11_locked.webp",document.currentScript.src).href;
  panelElevenArt.addEventListener("load",draw);
  const openGateArt=new Image();openGateArt.src=new URL("art/team3_panel_11_unlocked.webp",document.currentScript.src).href;openGateArt.addEventListener("load",draw);
  const panelTwelveArt=new Image();panelTwelveArt.src=new URL("art/team3_panel_12.webp",document.currentScript.src).href;panelTwelveArt.addEventListener("load",draw);
  const panel07Art=new Image(),georgeArt=new Image();
  panel07Art.src=new URL("art/team3_panel_07.webp",document.currentScript.src).href;
  georgeArt.src=new URL("assets/team3_george.png",document.currentScript.src).href;
  panel07Art.addEventListener("load",draw);georgeArt.addEventListener("load",draw);
  const panel08Art=new Image();
  panel08Art.src=new URL("art/team3_panel_08.webp?v=2470624",document.currentScript.src).href;
  panel08Art.addEventListener("error",()=>{if(!panel08Art.src.includes("(1)")&&!panel08Art.src.includes("%281%29"))panel08Art.src=new URL("art/team3_panel_08(1).webp",document.currentScript.src).href;});
  panel08Art.addEventListener("load",draw);
  const panel13Art=new Image();
  panel13Art.src=new URL("art/team3_panel_13.webp",document.currentScript.src).href;
  panel13Art.addEventListener("error",()=>{if(!panel13Art.src.includes("%282%29")&&!panel13Art.src.includes("(2)"))panel13Art.src=new URL("art/team3_panel_13(2).webp",document.currentScript.src).href;});
  panel13Art.addEventListener("load",draw);
  const panel18Art=new Image();
  panel18Art.src=new URL("art/team3_panel_18.webp",document.currentScript.src).href;
  panel18Art.addEventListener("error",()=>{if(!panel18Art.src.includes("(3)")&&!panel18Art.src.includes("%283%29"))panel18Art.src=new URL("art/team3_panel_18(3).webp",document.currentScript.src).href;});
  panel18Art.addEventListener("load",draw);
  const lateArt={};
  for(const n of [4,5,9,10,14,15,16,17,19,20,21,22,23,24,25]){const im=lateArt[n]=new Image();im.src=new URL("art/team3_panel_"+String(n).padStart(2,"0")+".webp",document.currentScript.src).href;im.addEventListener("load",draw);}
  const questText = document.querySelector("#quest-text");
  const itemsText = document.querySelector("#items");
  const modal = document.querySelector("#modal");
  const modalTitle = document.querySelector("#modal-title");
  const modalCopy = document.querySelector("#modal-copy");
  const modalButtons = document.querySelector("#modal-buttons");
  const gameState = { panel: 1, inventory: [], quest: "Find Your Sword", world: {}, encounters: {} };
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
    "1-6":.52,"6-11":.15,"11-12":.78,"12-7":.32,
    "7-8":.62,"8-13":.48,"13-18":.56,"18-17":.36,
    "17-16":.72,"16-21":.35,"21-22":.72,"22-23":.54,
    "23-24":.52,"24-19":.472,"19-14":.31,"14-9":.31,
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
    6:[[.51,.20],[.40,.43],[.24,.67],[.15,.85]],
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
  const arena={x:790,y:490,rx:650,ry:370};
  function onRoad(x,y,panel=currentPanel()) {
    if(panel.id===11 && Math.hypot((x-arena.x)/(arena.rx-24),(y-arena.y)/(arena.ry-24))<=1)return true;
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
  const panelSixObstacles=[[[0,0],[260,0],[265,100],[229,161],[185,198],[177,269],[205,313],[170,335],[105,339],[64,315],[34,317],[52,270],[47,210],[0,190]],[[1130,0],[1500,0],[1495,100],[1435,150],[1400,181],[1398,251],[1430,285],[1400,303],[1330,302],[1290,282],[1314,243],[1308,182],[1210,170],[1160,130]],[[895,642],[909,680],[932,710],[921,718],[951,746],[939,755],[976,780],[963,790],[1002,816],[988,825],[1031,854],[1015,880],[969,903],[927,912],[919,959],[869,959],[860,916],[810,911],[764,892],[755,872],[792,840],[781,830],[821,801],[809,790],[847,760],[835,750],[870,714],[860,704]],[[1350,540],[1360,495],[1395,452],[1450,425],[1500,424],[1548,446],[1570,485],[1577,534],[1540,563],[1460,580],[1390,573]],[[8,586],[21,548],[51,520],[86,513],[115,529],[139,563],[143,591],[118,611],[51,610],[15,600]],[[560,753],[578,729],[606,718],[639,722],[662,741],[670,764],[645,780],[590,779]],[[1053,451],[1075,451],[1104,465],[1107,444],[1118,431],[1090,417],[1083,391],[1090,384],[1129,400],[1142,368],[1154,363],[1164,381],[1168,409],[1175,424],[1165,440],[1155,451],[1164,476],[1160,496],[1148,502],[1118,501],[1103,493],[1083,494],[1065,482]],[[1230,435],[1241,423],[1243,391],[1252,380],[1263,391],[1269,421],[1309,405],[1324,409],[1315,432],[1298,449],[1300,463],[1311,477],[1340,470],[1348,474],[1339,497],[1325,511],[1300,516],[1287,522],[1250,522],[1238,512],[1238,486],[1244,470],[1232,459]],[[1174,356],[1182,337],[1174,309],[1176,282],[1186,270],[1200,281],[1214,317],[1233,319],[1255,292],[1276,283],[1286,287],[1282,311],[1265,343],[1261,365],[1271,379],[1264,390],[1252,380],[1243,391],[1238,425],[1229,437],[1235,458],[1223,467],[1197,468],[1187,459],[1188,431],[1179,407],[1188,382],[1175,372]],[[265,0],[470,0],[450,78],[400,120],[370,174],[315,190],[280,168],[300,125]],[[1450,135],[1632,120],[1632,440],[1560,445],[1510,412],[1530,345],[1470,310]],[[1530,505],[1632,650],[1632,960],[1370,960],[1360,850],[1400,720]],[[1140,835],[1170,792],[1220,775],[1270,780],[1300,820],[1308,865],[1260,890],[1190,890]],[[260,350],[280,329],[315,318],[350,330],[375,365],[360,384],[290,383]],[[1130,270],[1150,236],[1190,218],[1240,225],[1270,250],[1280,280],[1250,307],[1160,310]],[[1030,330],[1050,302],[1090,292],[1120,310],[1135,340],[1110,354],[1050,351]]];
  const panelSixPath=[[650,0],[1040,0],[1030,160],[990,270],[920,365],[830,450],[730,520],[625,600],[550,690],[490,790],[475,880],[505,960],[0,960],[0,870],[60,730],[140,620],[240,510],[350,420],[470,340],[570,250],[630,150]];
  function isSolid(x,y) {
    if(treeBlocked(x,y))return true;
    if(inBunnyHome)return homeBlocked(x,y);
    if(inMageHut)return mageBlocked(x,y);
    const radius = 24;
    if (x < radius || x > WORLD_W-radius || y < radius || y > WORLD_H-radius) return true;
    if (gameState.panel===1) {
      // Slightly generous south opening, centered on the actual bottom path.
      if(y>WORLD_H-55 && (x<750 || x>1050)) return true;
      if (polygonBlocks(x,y,panelOneClearPath,8)) return false;
      return panelOneObstacles.some(poly=>polygonBlocks(x,y,poly,18));
    }
    if(gameState.panel===6){
      if(y<55 && (x<640||x>1050))return true;
      if(y>WORLD_H-55 && x>520)return true;
      if(polygonBlocks(x,y,panelSixPath,12))return false;
      return panelSixObstacles.some(poly=>polygonBlocks(x,y,poly,18));
    }
    if(gameState.panel===11){
      if(!gateOpen&&polygonBlocks(x,y,gateOutline,20))return true;
      if(gateOpen&&([[1285,590],[1375,590],[1380,755],[1300,765]].length)&& (polygonBlocks(x,y,[[1285,590],[1375,590],[1380,755],[1300,765]],12)||polygonBlocks(x,y,[[1520,560],[1610,560],[1610,730],[1545,730]],12)))return true;
      const walk=[[125,0],[390,0],[390,135],[510,155],[740,185],[900,205],[1110,210],[1320,220],[1500,275],[1510,390],[1590,510],[1632,650],[1632,855],[1460,820],[1250,750],[980,740],[680,750],[420,720],[230,650],[130,510],[110,330]];
      return !polygonBlocks(x,y,walk,8);
    }
    if(gameState.panel===12){
      if(y<55&&(x<285||x>600))return true;
      if(x<55&&(y<570||y>930))return true;
      if(polygonBlocks(x,y,twelvePath,12))return false;
      return twelveScenery.some(o=>polygonBlocks(x,y,o[2],12))||twelveBorder.some(p=>polygonBlocks(x,y,p,12));
    }
    if(gameState.panel===7){
      if(chameleonSeen&&polygonBlocks(x,y,[[335,175],[393,175],[393,211],[335,211]],12))return true;
      if(y>WORLD_H-55&&(x<245||x>655))return true;
      if(x>WORLD_W-55&&(y<335||y>785))return true;
      if(polygonBlocks(x,y,sevenPath,12))return false;
      if(sevenScenery.some(o=>polygonBlocks(x,y,o[2],12)))return true;
      return y<100||x<105||(x<210&&y>560)||(x>1490&&y>790);
    }
    if(gameState.panel===8){
      if(y<55||x>WORLD_W-55)return true;
      if(x<55&&(y<300||y>780))return true;
      if(y>WORLD_H-55&&(x<550||x>1050))return true;
      if(polygonBlocks(x,y,campPath,12))return false;
      if(campScenery.some(o=>polygonBlocks(x,y,o[2],18)))return true;
      return y<105||(x<220&&y<285)||(x<245&&y>760)||(x>1450&&y>350)||(x>1250&&y>760);
    }
    if(gameState.panel===13){
      if(x<55||x>WORLD_W-55)return true;
      if(y<55&&(x<580||x>1050))return true;
      if(y>WORLD_H-55&&(x<750||x>1140))return true;
      if(polygonBlocks(x,y,thirteenPath,12))return false;
      return thirteenScenery.some(o=>polygonBlocks(x,y,o[2],18))||x<150||x>1490||(y<120&&(x<580||x>1050))||(y>850&&(x<250||x>1400));
    }
    if(gameState.panel===18){
      if(y>WORLD_H-55||x>WORLD_W-55)return true;
      if(y<55&&(x<670||x>1110))return true;
      if(x<55&&(y<110||y>535))return true;
      if(polygonBlocks(x,y,eighteenPath,15))return false;
      return eighteenScenery.some(o=>polygonBlocks(x,y,o[2],18))||(y<150&&(x<670||x>1110))||(x<150&&y>690)||(x>1450&&y<500);
    }
    if(gameState.panel===16&&polygonBlocks(x,y,familyOutline,8))return true;
    if(gameState.panel===17){
      if(y<55||y>905||(x<55&&(y<440||y>890))||(x>1577&&(y<115||y>540)))return true;
      if(polygonBlocks(x,y,latePaths[17],12))return false;
      return lateScenery[17].some(o=>polygonBlocks(x,y,o[2],12))||!polygonBlocks(x,y,latePaths[17],95);
    }
    if(gameState.panel===16||gameState.panel===21||gameState.panel===22||gameState.panel===23||gameState.panel===24||gameState.panel===19||gameState.panel===14||gameState.panel===9||gameState.panel===4||gameState.panel===5||[10,15,20,25].includes(gameState.panel)){
      const n=gameState.panel;
      if(n===16&&((y<55)||(x<55)||(y>905&&(x<240||x>650))||(x>1577&&(y<405||y>880))))return true;
      if(n===21&&((y>905)||(x<55)||(y<55&&(x<330||x>690))||(x>1577&&(y<440||y>800))))return true;
      if([10,15,20,25].includes(n)){
        const gates={10:[[780,1050],[460,940]],15:[[580,890],[440,890]],20:[[920,1150],[720,1030]],25:[[810,1000],null]}[n];
        if(x<55||x>1577||(y<55&&(x<gates[0][0]||x>gates[0][1]))||(y>905&&(!gates[1]||x<gates[1][0]||x>gates[1][1])))return true;
        if(n===25)return !polygonBlocks(x,y,latePaths[n],28);
        if(polygonBlocks(x,y,latePaths[n],12))return false;
        if(n===10||n===15){
          if(lateScenery[n].some(o=>polygonBlocks(x,y,o[2],12)))return true;
          // Open grass beside the trail is walkable; only scenery and outer forest block movement.
          return !polygonBlocks(x,y,latePaths[n],n===10?175:155);
        }
        return lateScenery[n].some(o=>polygonBlocks(x,y,o[2],12))||!polygonBlocks(x,y,latePaths[n],40);
      }
      if(n===4||n===5){
        if(n===4? (y<55||x<55||(y>905&&(x<25||x>405))||(x>1577&&(y<285||y>535))) : (y<55||x>1577||(x<55&&(y<275||y>550))||(y>905&&(x<1050||x>1570))))return true;
        if(polygonBlocks(x,y,latePaths[n],12))return false;
        return lateScenery[n].some(o=>polygonBlocks(x,y,o[2],12)) || (n===4 ? (y<110||x<95||(y>850&&x>405)||(x>1500&&(y<285||y>535))) : (y<100||x>1530||(x<100&&(y<275||y>550))||(y>850&&(x<1050||x>1570))));
      }
      if(n===9){
        if(x<55||x>1577||(y<55&&(x<205||x>640))||(y>905&&(x<275||x>770)))return true;
        if(polygonBlocks(x,y,latePaths[n],12))return false;
        return lateScenery[n].some(o=>polygonBlocks(x,y,o[2],12))||x<100||x>1530||(y<120&&(x<205||x>640))||(y>850&&(x<275||x>770))||polygonBlocks(x,y,[[650,0],[1632,0],[1632,110],[1500,110],[1400,70],[1000,100],[850,120],[720,180]],10);
      }
      if(n===14){
        if(x<55||x>1577||(y<55&&(x<315||x>710))||(y>905&&(x<410||x>830)))return true;
        if(polygonBlocks(x,y,latePaths[n],12))return false;
        return lateScenery[n].some(o=>polygonBlocks(x,y,o[2],12))||x<100||x>1500||(y<120&&(x<315||x>710))||(y>850&&(x<410||x>830))||polygonBlocks(x,y,[[960,0],[1632,0],[1632,350],[1500,350],[1400,280],[1250,250],[1100,270],[1000,180]],10);
      }
      if(n===19){
        if(x<55||x>1577||(y<55&&(x<310||x>705))||(y>905&&(x<475||x>965)))return true;
        if(polygonBlocks(x,y,latePaths[n],12))return false;
        return lateScenery[n].some(o=>polygonBlocks(x,y,o[2],12))||x<105||x>1500||(y<120&&(x<310||x>705))||(y>850&&(x<475||x>965));
      }
      if(n===24){
        if((y<55&&(x<630||x>920))||y>905||x>1577||(x<55&&(y<325||y>565)))return true;
        if(polygonBlocks(x,y,latePaths[n],12))return false;
        return lateScenery[n].some(o=>polygonBlocks(x,y,o[2],12))||[[[0,0],[630,0],[630,130],[500,190],[300,190],[210,285],[0,300]],[[920,0],[1632,0],[1632,120],[1450,100],[1250,150],[1160,275],[1030,290],[950,190]],[[1632,320],[1500,370],[1380,410],[1280,450],[1150,555],[1050,590],[950,650],[830,720],[700,775],[570,835],[390,960],[1632,960]],[[0,600],[110,610],[145,700],[120,850],[0,900]],[[110,760],[200,720],[285,730],[330,810],[320,870],[130,870]]].some(p=>polygonBlocks(x,y,p,10));
      }
      if(n===23){
        if(y<55||y>905||(x<55&&(y<360||y>620))||(x>1577&&(y<395||y>615)))return true;
        if(polygonBlocks(x,y,latePaths[n],12))return false;
        return y<175||y>900||lateScenery[n].some(o=>polygonBlocks(x,y,o[2],12))||[[[0,0],[280,0],[220,100],[160,180],[210,290],[90,260],[0,250]],[[320,0],[540,0],[480,180],[400,210],[350,150]],[[580,0],[850,0],[790,170],[710,210],[650,150]],[[1450,0],[1632,0],[1632,280],[1530,260],[1490,190]],[[0,740],[90,710],[180,900],[220,960],[0,960]],[[350,750],[560,700],[620,830],[560,960],[370,960]],[[630,750],[850,690],[970,820],[920,960],[630,960]],[[1450,740],[1560,620],[1632,740],[1632,960],[1430,960]]].some(p=>polygonBlocks(x,y,p,10));
      }
      if(n===22){
        if(y<55||y>905||(x<55&&(y<400||y>860))||(x>1577&&(y<285||y>680)))return true;
        if(polygonBlocks(x,y,latePaths[n],12))return false;
        return y<245||y>900||lateScenery[n].some(o=>polygonBlocks(x,y,o[2],18))||polygonBlocks(x,y,[[450,820],[495,770],[570,760],[620,790],[650,850],[610,960],[450,960]],12)||polygonBlocks(x,y,[[620,960],[650,880],[680,820],[695,775],[715,835],[760,900],[800,960]],12);
      }
      if(polygonBlocks(x,y,latePaths[n],12))return false;
      return lateScenery[n].some(o=>polygonBlocks(x,y,o[2],18))||(n===16&&((x<300&&y<290)||(y<160)||(x<100)||(y>850&&x>700)))||(n===21&&((x<160)||(y<160&&x>690)||(x>1450&&y<400)||(y>900)));
    }
    if (!onRoad(x,y)) return true;
    return currentPanel().solids.some(s => x+radius>s.x && x-radius<s.x+s.w && y+radius>s.y && y-radius<s.y+s.h);
  }
  function transition(direction, along) {
    if(inBunnyHome||inMageHut)return false;
    if(gameState.panel===8&&campRevealed&&!campClear())return false;
    if(gameState.panel===25&&treeMonster.phase!=="waiting"&&treeMonster.hp>0)return false;
    const exit = currentPanel().exits[direction];
    if (!exit) return false;
    if(gameState.panel===25&&exit.panel===20){if(!carrotCollected||!treeSpeechDone){if(elapsed-treeWarning>2&&!activeObject){treeWarning=elapsed;sevenMessage(!carrotCollected?"I should collect the Golden Carrot before leaving.":"The Talking Tree has something to tell me.");}return false;}startTreeEnding();return false;}
    if(exit.panel===25&&!gameState.inventory.includes('Lightning Wand')){if(elapsed-treeWarning>2){treeWarning=elapsed;sevenMessage('I should find a way to defeat the Talking Tree Monster before continuing.');}return false;}
    if([[21,22],[22,21],[24,19],[19,24]].some(([a,b])=>gameState.panel===a&&exit.panel===b)){if(!activeObject&&elapsed-roseWarning>2){roseWarning=elapsed;sevenMessage("A mysterious magical force blocks the path. The forest will not let you pass.");}return false;}
    const panelOneLink=gameState.panel===1 || exit.panel===1;
    if(gameState.panel===9&&exit.panel===4&&!wizardStarted&&!wizardDone){
      if(!activeObject&&elapsed-mageSearchWarning>2){mageSearchWarning=elapsed;sevenMessage("I should search the mage's hut before venturing farther into the forest.");}
      return false;
    }
    const sixEleven=gameState.panel===6&&exit.panel===11||gameState.panel===11&&exit.panel===6;
    if(gameState.panel===11&&exit.panel===12&&!gateOpen)return false;
    const elevenTwelve=(gameState.panel===11&&exit.panel===12)||(gameState.panel===12&&exit.panel===11);
    const twelveSeven=(gameState.panel===12&&exit.panel===7)||(gameState.panel===7&&exit.panel===12);
    const sevenEight=(gameState.panel===7&&exit.panel===8)||(gameState.panel===8&&exit.panel===7);
    const eightThirteen=(gameState.panel===8&&exit.panel===13)||(gameState.panel===13&&exit.panel===8);
    const thirteenEighteen=(gameState.panel===13&&exit.panel===18)||(gameState.panel===18&&exit.panel===13);
    const eighteenSeventeen=(gameState.panel===18&&exit.panel===17)||(gameState.panel===17&&exit.panel===18);
    const seventeenSixteen=(gameState.panel===17&&exit.panel===16)||(gameState.panel===16&&exit.panel===17);
    const sixteenTwentyOne=(gameState.panel===16&&exit.panel===21)||(gameState.panel===21&&exit.panel===16);
    const twentyOneTwentyTwo=(gameState.panel===21&&exit.panel===22)||(gameState.panel===22&&exit.panel===21);
    const twentyTwoTwentyThree=(gameState.panel===22&&exit.panel===23)||(gameState.panel===23&&exit.panel===22);
    const twentyThreeTwentyFour=(gameState.panel===23&&exit.panel===24)||(gameState.panel===24&&exit.panel===23);
    const twentyFourNineteen=(gameState.panel===24&&exit.panel===19)||(gameState.panel===19&&exit.panel===24);
    const nineteenFourteen=(gameState.panel===19&&exit.panel===14)||(gameState.panel===14&&exit.panel===19);
    const fourteenNine=(gameState.panel===14&&exit.panel===9)||(gameState.panel===9&&exit.panel===14);
    const nineFour=(gameState.panel===9&&exit.panel===4)||(gameState.panel===4&&exit.panel===9);
    const fourFive=(gameState.panel===4&&exit.panel===5)||(gameState.panel===5&&exit.panel===4);
    const fiveTen=(gameState.panel===5&&exit.panel===10)||(gameState.panel===10&&exit.panel===5);
    const tenFifteen=[gameState.panel,exit.panel].includes(10)&&[gameState.panel,exit.panel].includes(15);
    const fifteenTwenty=[gameState.panel,exit.panel].includes(15)&&[gameState.panel,exit.panel].includes(20);
    const twentyTwentyFive=[gameState.panel,exit.panel].includes(20)&&[gameState.panel,exit.panel].includes(25);
    if(tenFifteen ? (gameState.panel===10?(along<460||along>940):(along<580||along>890)) : fifteenTwenty ? (gameState.panel===15?(along<440||along>890):(along<920||along>1150)) : twentyTwentyFive ? (gameState.panel===20?(along<720||along>1030):(along<810||along>1000)) : fourFive ? (gameState.panel===4?(along<285||along>535):(along<275||along>550)) : fiveTen ? (gameState.panel===5?(along<1050||along>1570):(along<780||along>1050)) : nineFour ? (gameState.panel===9?(along<205||along>640):(along<25||along>405)) : nineteenFourteen ? (gameState.panel===19?(along<310||along>705):(along<410||along>830)) : fourteenNine ? (gameState.panel===14?(along<315||along>710):(along<275||along>770)) : twentyFourNineteen ? (gameState.panel===24?(along<630||along>920):(along<475||along>965)) : twentyThreeTwentyFour ? (gameState.panel===23?(along<395||along>615):(along<325||along>565)) : twentyTwoTwentyThree ? (gameState.panel===22?(along<285||along>680):(along<360||along>620)) : seventeenSixteen ? (gameState.panel===16?(along<405||along>880):(along<440||along>890)) : sixteenTwentyOne ? (gameState.panel===16?(along<240||along>650):(along<330||along>690)) : twentyOneTwentyTwo ? (gameState.panel===21?(along<440||along>800):(along<400||along>860)) : eighteenSeventeen ? (gameState.panel===18?(along<110||along>535):(along<115||along>540)) : thirteenEighteen ? (gameState.panel===13?(along<750||along>1140):(along<670||along>1110)) : eightThirteen ? (gameState.panel===8?(along<550||along>1050):(along<580||along>1050)) : sevenEight ? (gameState.panel===7?(along<335||along>785):(along<300||along>780)) : elevenTwelve ? (along<650||along>855) : twelveSeven ? (gameState.panel===7?(along<245||along>655):(along<285||along>600)) : panelOneLink ? (along<750 || along>1050) : sixEleven ? (along<35||along>480) : Math.abs(along - (direction === "east" || direction === "west" ? WORLD_H*exit.fraction : WORLD_W*exit.fraction)) > ROAD_WIDTH/2-24) return false;
    if(gameState.panel===7&&direction==="east"&&!chameleonGift){sevenMessage("Something is hiding nearby. Perhaps you should take a closer look before continuing your adventure.");return false;}
    if(gameState.panel===8&&direction==="south"&&!campRested){sevenMessage(!campClear()?"The campsite is not safe yet. Deal with the hidden goblins first.":"Goblins hunt at night. Rest at the campsite until morning.");return false;}
    const old = gameState.panel, ox=hero.x, oy=hero.y;
    gameState.panel=exit.panel;
    if (direction==="east") {hero.x=32;hero.y=along;}
    if (direction==="west") {hero.x=WORLD_W-32;hero.y=along;}
    if (direction==="north") {hero.x=along;hero.y=WORLD_H-32;}
    if (direction==="south") {hero.x=along;hero.y=32;}
    if(sixEleven)hero.x=245;
    if(twelveSeven)hero.x=440;
    if(sevenEight)hero.y=gameState.panel===7?550:550;
    if(eightThirteen)hero.x=800;
    if(thirteenEighteen)hero.x=gameState.panel===13?940:880;
    if(eighteenSeventeen)hero.y=gameState.panel===18?320:325;
    if(seventeenSixteen)hero.y=gameState.panel===16?650:665;
    if(sixteenTwentyOne)hero.x=gameState.panel===16?450:510;
    if(twentyOneTwentyTwo)hero.y=620;
    if(twentyTwoTwentyThree)hero.y=480;
    if(twentyThreeTwentyFour)hero.y=gameState.panel===23?505:445;
    if(twentyFourNineteen)hero.x=gameState.panel===24?770:720;
    if(nineteenFourteen)hero.x=gameState.panel===14?620:505;
    if(fourteenNine)hero.x=505;
    if(nineFour)hero.x=gameState.panel===9?420:210;
    if(fourFive)hero.y=410;
    if(fiveTen)hero.x=gameState.panel===5?1320:910;
    if(tenFifteen)hero.x=gameState.panel===10?700:735;
    if(fifteenTwenty)hero.x=gameState.panel===15?660:1035;
    if(twentyTwentyFive)hero.x=gameState.panel===20?875:900;
    if (isSolid(hero.x,hero.y)) {gameState.panel=old;hero.x=ox;hero.y=oy;return false;}
    if(gameState.panel===6&&foxHintAssignments.size<3&&gameState.quest==="Explore the Forest"){gameState.quest="Talk To Fox Family";refreshUI();}
    if(gameState.panel===11&&foxHintAssignments.size>0&&(gameState.quest==="Talk To Fox Family"||gameState.quest==="Explore the Forest")){gameState.quest="Attack Flowers";refreshUI();}
    if(gameState.panel===7)enterSeven();
    if(gameState.panel===8)enterCamp();
    if(gameState.panel===9&&!wizardStarted&&!wizardDone){gameState.quest="Search Mage's Hut";refreshUI();}
    if(gameState.panel===16&&!roseStarted&&!roseDone){gameState.quest="Talk to Fox Family";refreshUI();}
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
    return (inBunnyHome?homeObjects:inMageHut?mageObjects:currentPanel().objects).filter(o => !o.hidden && (!o.visibleWhen || o.visibleWhen(gameState)));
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
  const foxHints=["Beware, brave knight! A magical wiener dog lurks ahead. He's rather good at disappearing when trouble comes his way.","Those golden flowers hold a little secret. A sharp blade might stir up more than just pollen!","When the golden dust reveals your foe, don't dawdle! That sneaky little sausage never hides in the same spot for long."];
  const foxHintAssignments=new Map();
  function foxHint(name){
    if(!foxHintAssignments.has(name))foxHintAssignments.set(name,foxHints[foxHintAssignments.size]);
    if(foxHintAssignments.size===3&&gameState.quest==="Talk To Fox Family"){gameState.quest="Explore the Forest";refreshUI();}

    return foxHintAssignments.get(name);
  }
  for(const [name,description,outline] of [["Fennec Fox (Blue)","Strike one of the four pollen plants with your sword! Its golden dust can reveal a dog hiding nearby.",[[1053,451],[1075,451],[1104,465],[1107,444],[1118,431],[1090,417],[1083,391],[1090,384],[1129,400],[1142,368],[1154,363],[1164,381],[1168,409],[1175,424],[1165,440],[1155,451],[1164,476],[1160,496],[1148,502],[1118,501],[1103,493],[1083,494],[1065,482]]],["Fennec Fox (Green)","When he appears, strike quickly! You have only three seconds before he vanishes and hides by another plant.",[[1230,435],[1241,423],[1243,391],[1252,380],[1263,391],[1269,421],[1309,405],[1324,409],[1315,432],[1298,449],[1300,463],[1311,477],[1340,470],[1348,474],[1339,497],[1325,511],[1300,516],[1287,522],[1250,522],[1238,512],[1238,486],[1244,470],[1232,459]]],["Fennec Fox (Red)","Beware, brave knight! A magical wiener dog guards the road ahead. He can vanish into thin air!",[[1174,356],[1182,337],[1174,309],[1176,282],[1186,270],[1200,281],[1214,317],[1233,319],[1255,292],[1276,283],[1286,287],[1282,311],[1265,343],[1261,365],[1271,379],[1264,390],[1252,380],[1243,391],[1238,425],[1229,437],[1235,458],[1223,467],[1197,468],[1187,459],[1188,431],[1179,407],[1188,382],[1175,372]]],["Oak Tree","An ancient oak with roots fit to trip a careless giant.",[[0,0],[260,0],[265,100],[229,161],[185,198],[177,269],[205,313],[170,335],[105,339],[64,315],[34,317],[52,270],[47,210],[0,190]]],["Oak Tree","A leafy guardian of the woodland road.",[[1130,0],[1500,0],[1495,100],[1435,150],[1400,181],[1398,251],[1430,285],[1400,303],[1330,302],[1290,282],[1314,243],[1308,182],[1210,170],[1160,130]]],["Pine Tree","Its pointed crown could almost be a wizard's hat.",[[895,642],[909,680],[932,710],[921,718],[951,746],[939,755],[976,780],[963,790],[1002,816],[988,825],[1031,854],[1015,880],[969,903],[927,912],[919,959],[869,959],[860,916],[810,911],[764,892],[755,872],[792,840],[781,830],[821,801],[809,790],[847,760],[835,750],[870,714],[860,704]]],["Boulder","A stone as stubborn as a sleeping troll.",[[1350,540],[1360,495],[1395,452],[1450,425],[1500,424],[1548,446],[1570,485],[1577,534],[1540,563],[1460,580],[1390,573]]],["Boulder","A mossy stone, warmed by the afternoon sun.",[[8,586],[21,548],[51,520],[86,513],[115,529],[139,563],[143,591],[118,611],[51,610],[15,600]]],["Boulder","A tiny mountain for a very ambitious ant.",[[560,753],[578,729],[606,718],[639,722],[662,741],[670,764],[645,780],[590,779]]]]){
    panels[5].objects.push({name,outline,highlight:{points:outline},edgeRange:100,
      actions:[{label:"EXAMINE",secondary:true,run:()=>({"Fennec Fox (Blue)":"This little fox wears a blue scarf like a royal adventurer. Those enormous ears could hear a carrot crunch from across the kingdom!","Fennec Fox (Green)":"A green-scarfed fox with a mischievous grin. You suspect no woodland secret stays secret for long around this one.","Fennec Fox (Red)":"The watchful elder of the fox family wears a scarlet scarf. Even the bravest forest creatures seem to respect those keen eyes."}[name]||description)},...(name.startsWith("Fennec")?[{label:"TALK",secondary:true,run:()=>foxHint(name)}]:[])]});
  }
  const twelvePath=[[310,0],[565,0],[580,130],[620,240],[665,350],[675,450],[650,530],[590,610],[490,680],[360,745],[220,815],[0,920],[0,595],[120,560],[250,515],[330,460],[365,390],[375,310],[350,190]];
  const twelveScenery=[
  ["Lily Pond","Pink lilies drift upon the sparkling water. A peaceful refuge for a weary knight.",[[850,480],[875,435],[920,400],[945,365],[980,360],[1000,310],[1040,280],[1080,286],[1110,318],[1140,310],[1160,290],[1200,290],[1235,330],[1260,330],[1280,350],[1290,280],[1335,250],[1390,270],[1425,310],[1400,370],[1440,380],[1470,415],[1470,445],[1490,470],[1475,500],[1420,530],[1370,550],[1280,575],[1200,590],[1130,575],[1080,580],[1030,560],[980,550],[920,520],[875,495]]],
  ["Mossy Boulder","A giant stone wearing a coat of moss. It looks as though it has guarded this forest for centuries.",[[82,169],[104,145],[150,127],[190,137],[220,164],[240,207],[233,239],[205,255],[145,255],[105,232]]],
  ["Ancient Oak","Its mighty roots have held fast through a thousand woodland storms.",[[1090,0],[1370,0],[1370,90],[1300,125],[1270,170],[1290,200],[1320,220],[1270,239],[1220,235],[1170,240],[1140,220],[1180,190],[1190,145],[1150,110]]],
  ["Pine Tree","The evergreen branches whisper secrets to the passing breeze.",[[1575,516],[1595,560],[1632,590],[1632,960],[1490,960],[1490,920],[1460,895],[1480,850],[1450,825],[1485,780],[1470,750],[1510,710],[1490,690],[1530,650],[1515,630],[1550,590]]],
  ["Mossy Boulder","Not even a mighty sword could persuade this old boulder to move.",[[1240,960],[1255,900],[1290,855],[1340,828],[1390,822],[1430,840],[1455,880],[1475,930],[1470,960]]],
  ["Mossy Boulder","A sturdy resting place for a knight with tired paws.",[[300,960],[315,915],[350,880],[390,866],[430,880],[460,915],[470,960]]]
  ];
  const twelveBorder=[[[0,0],[310,0],[305,85],[270,110],[245,135],[80,125],[65,190],[80,260],[45,340],[0,385]],[[565,0],[1090,0],[1100,110],[1060,140],[970,155],[900,170],[820,155],[760,135],[690,150],[620,110]],[[1370,0],[1632,0],[1632,360],[1530,350],[1490,300],[1500,245],[1450,200],[1400,140]],[[0,920],[120,875],[180,850],[250,870],[300,960],[0,960]],[[470,960],[490,890],[540,850],[590,870],[640,900],[675,845],[710,900],[760,960]],[[1470,720],[1400,700],[1360,650],[1400,610],[1460,610],[1500,640],[1530,690]]];
  for(const [name,description,outline] of twelveScenery)panels[11].objects.push({name,outline,highlight:{points:outline},edgeRange:100,actions:[{label:"EXAMINE",run:()=>description}]});
  let chameleonSeen=false,chameleonGift=false,chameleonIntro=false,chameleonPoof=-Infinity;
  const chameleonRock=[[432,150],[451,123],[478,104],[520,90],[555,96],[590,111],[619,136],[636,163],[612,181],[570,196],[514,201],[469,190],[443,175]];
  const chameleonOutline=[[322,75],[405,75],[405,211],[322,211]];
  const sevenPath=[[275,960],[265,770],[248,610],[233,490],[245,400],[285,345],[350,310],[440,270],[550,225],[680,178],[790,143],[875,140],[990,165],[1110,207],[1250,250],[1400,295],[1530,337],[1632,365],[1632,755],[1500,718],[1360,680],[1200,630],[1050,580],[920,540],[820,510],[750,510],[680,535],[630,580],[605,630],[612,780],[625,960]];
  const sevenScenery=[
  ["Mossy Rock","A sun-warmed rock. Something about it seems unusually interesting.",chameleonRock],
  ["Ancient Tree","Its roots curl through the earth like the claws of a sleeping dragon.",[[110,0],[250,0],[250,100],[220,155],[219,205],[245,245],[270,258],[240,267],[202,255],[182,286],[163,268],[150,240],[120,236],[110,200]]],
  ["Pine Tree","The branches sway gently, as if waving to a passing knight.",[[56,90],[72,145],[96,179],[85,188],[125,230],[109,237],[151,280],[130,290],[185,330],[152,351],[103,362],[85,405],[120,430],[72,439],[48,426],[17,443],[28,410],[0,405],[0,220]]],
  ["Mossy Boulders","Two old stones stand shoulder to shoulder, like loyal guards.",[[1150,820],[1160,790],[1190,760],[1230,744],[1260,751],[1290,777],[1325,785],[1360,810],[1385,850],[1370,890],[1320,920],[1260,920],[1210,890],[1180,850]]],
  ["Mossy Boulder","A great stone crowned with a tiny kingdom of moss.",[[1330,200],[1345,155],[1380,120],[1420,102],[1460,105],[1500,130],[1520,165],[1535,195],[1500,222],[1450,238],[1390,232],[1350,220]]]
  ];
  for(const [name,description,outline] of sevenScenery)panels[6].objects.push({name,outline,highlight:{points:outline},edgeRange:95,visibleWhen:()=>true,actions:[{label:"EXAMINE",run:()=>description}]});
  panels[6].objects.unshift({name:"George",outline:chameleonOutline,highlight:{points:chameleonOutline},edgeRange:165,visibleWhen:()=>chameleonSeen,actions:[{label:"EXAMINE",secondary:true,run:()=>"A young boy dressed as though his parents expect him at a royal tea party. A faint magical shimmer clings to his clothes. Perhaps his outfit is not his only secret!"},{label:"TALK",run:()=>{if(chameleonGift)return "Good luck, brave knight! And please don’t tell Grandpa about the potions!";chameleonGift=true;gameState.inventory.push("Detect Invisibility Potion");gameState.quest="Continue your adventure";return ["Surprise! I'm George! I ‘borrowed’ a few invisibility potions from my grandpa, the old wise mage.","Why? Just look at how my parents dress me! You'd want to be invisible too!","Here, take this Detect Invisibility Potion. It might come in handy on your adventure!"];}}]});
  function sevenMessage(copy){openPopup({name:"",protected:true,actions:[{label:"OK",run:()=>null}]});modalCopy.textContent=copy;}
  function enterSeven(){if(!chameleonIntro&&!chameleonGift){chameleonIntro=true;sevenMessage("You have a strange feeling that someone is watching you...");}}
  function drawChameleonPoof(){if(gameState.panel!==7)return;const p=(elapsed-chameleonPoof)/.8;if(p<0||p>=1)return;ctx.save();ctx.globalAlpha=1-p;for(let i=0;i<40;i++){const a=i*2.399,r=12+p*(45+i%8*9);ctx.fillStyle=["#fff7cb","#a8ff9c","#e2b5ff"][i%3];ctx.beginPath();ctx.arc(364+Math.cos(a)*r,145+Math.sin(a)*r-p*20,3+(i%5)*2,0,Math.PI*2);ctx.fill();}ctx.restore();}
  let campRested=false,restStart=null;
const goblinSprites={north:{},south:{},west:{},east:{}};
const goblinDirection=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?(dx<0?'west':'east'):(dy<0?'north':'south');
async function loadGoblinSprites(){
 try{
  const response=await fetch('../alpha-team-4-first-playable/assets/team4_goblin_sprites_v1.zip',{cache:'no-store'});
  if(!response.ok)throw Error('Goblin ZIP unavailable');
  const bytes=await response.arrayBuffer(),view=new DataView(bytes);
  let end=bytes.byteLength-22;
  while(end>=0&&view.getUint32(end,true)!==0x06054b50)end--;
  if(end<0)throw Error('Invalid hero ZIP');
  let pos=view.getUint32(end+16,true);
  const count=view.getUint16(end+10,true);
  const dirs={forward:'south',back:'north',left:'west',right:'east'};
  for(let i=0;i<count;i++){
   if(view.getUint32(pos,true)!==0x02014b50)throw Error('Invalid ZIP directory');
   const method=view.getUint16(pos+10,true),size=view.getUint32(pos+20,true),n=view.getUint16(pos+28,true),extra=view.getUint16(pos+30,true),comment=view.getUint16(pos+32,true),offset=view.getUint32(pos+42,true);
   const name=new TextDecoder().decode(new Uint8Array(bytes,pos+46,n));
   pos+=46+n+extra+comment;
   const file=name.split('/').pop().toLowerCase();
   if(!file.endsWith('.png'))continue;
   const direction=file.match(/(?:^|[_ -])(forward|front|down|south|back|backward|up|north|left|west|right|east)(?=[_. -]|$)/);
   if(!direction)continue;
   const dir=({forward:'south',front:'south',down:'south',south:'south',back:'north',backward:'north',up:'north',north:'north',left:'west',west:'west',right:'east',east:'east'})[direction[1]];
   const pose=/wind[_ -]?up|anticipation|prepare/.test(file)?'windup':/lunge|strike|attack|swing/.test(file)?'strike':'idle';
   const start=offset+30+view.getUint16(offset+26,true)+view.getUint16(offset+28,true);
   let blob=new Blob([new Uint8Array(bytes,start,size)]);
   if(method===8)blob=await new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
   else if(method!==0)continue;
   const url=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(new Blob([blob],{type:'image/png'}));});
   const img=new Image();img.src=url;
   await img.decode();
   const crop=document.createElement('canvas');crop.width=img.naturalWidth;crop.height=img.naturalHeight;
   const cc=crop.getContext('2d',{willReadFrequently:true});cc.drawImage(img,0,0);
   const pixels=cc.getImageData(0,0,crop.width,crop.height).data;
   let l=crop.width,t=crop.height,rr=-1,b=-1;
   for(let yy=0;yy<crop.height;yy++)for(let xx=0;xx<crop.width;xx++)if(pixels[(yy*crop.width+xx)*4+3]>24){l=Math.min(l,xx);t=Math.min(t,yy);rr=Math.max(rr,xx);b=Math.max(b,yy);}
   if(rr>=l&&b>=t){const sprite=document.createElement('canvas');sprite.width=rr-l+1;sprite.height=b-t+1;sprite.getContext('2d').drawImage(img,l,t,sprite.width,sprite.height,0,0,sprite.width,sprite.height);goblinSprites[dir][pose]={img:sprite,l:0,t:0,w:sprite.width,h:sprite.height};}
  }
 }catch(error){console.warn('Goblin sprites:',error);}
}

loadGoblinSprites();

  let campRevealed=false,campIntro=false,campHP=100,campLastHit=-100,campKnockedOut=false;
  const campSpawns=[[390,365],[690,350],[850,490],[800,700]];
  const goblins=campSpawns.map(([x,y],variant)=>({x,y,variant,hp:50,lastAttack:-10,attackStart:-10,hitDone:false}));
  const campClear=()=>goblins.every(g=>g.hp<=0);
  const campClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function campCards(cards){
    openPopup({name:"",protected:true,actions:[]});let i=0;
    const show=()=>{modalCopy.textContent=cards[i];const b=document.createElement("button");b.textContent=i<cards.length-1?"NEXT":"OK";b.onclick=()=>{if(++i<cards.length)show();else closePopup();};modalButtons.replaceChildren(b);};show();
  }
  function enterCamp(){
    if(campIntro&&campRevealed){refreshUI();return;}campIntro=true;gameState.quest="Use Detect Invisibility Potion";refreshUI();
    openPopup({name:"",protected:true,actions:[{label:"USE DETECT INVISIBILITY POTION",when:()=>gameState.inventory.includes("Detect Invisibility Potion"),run:()=>{useCampPotion();return undefined;}}]});
    modalCopy.textContent="A foul stench hangs in the air. You sense that strange magic is at play here...";
  }
  function useCampPotion(){
    if(gameState.panel!==8||campRevealed||!gameState.inventory.includes("Detect Invisibility Potion"))return;
    gameState.inventory=gameState.inventory.filter(x=>x!=="Detect Invisibility Potion");campRevealed=true;gameState.quest="Defeat Goblins 0/4";refreshUI();playCombatSound("reveal");
    sevenMessage("Four shimmering figures appear! Goblins have invaded the campsite!");
  }
function drawCampHealth(){
 // Combat health floats above the player rather than occupying the HUD.
 if(gameState.panel!==8||!campRevealed||campClear()||campRested)return;
 const width=84,height=10,x=hero.x-width/2,y=hero.y-82;
 const ratio=Math.max(0,Math.min(1,campHP/100));
 const color=ratio<.25?'#e44942':ratio<=.5?'#f2c644':'#42c76b';
 // Critical health pulses visibly without hiding the bar completely.
 const alpha=ratio<.25?.35+.65*(.5+.5*Math.sin(elapsed*13)):1;
 ctx.save();
 ctx.globalAlpha=alpha;
 ctx.fillStyle='rgba(18,34,25,.85)';ctx.beginPath();ctx.roundRect(x-2,y-2,width+4,height+4,4);ctx.fill();
 ctx.fillStyle='#343c37';ctx.fillRect(x,y,width,height);
 ctx.fillStyle=color;if(ratio>0)ctx.fillRect(x,y,width*ratio,height);
 ctx.restore();
}

  function combatSwordHit(x,y,reach=155,radius=38){const [vx,vy]=vectors[attackFacing],dx=x-hero.x,dy=y-hero.y;const forward=dx*vx+dy*vy,side=Math.abs(dx*vy-dy*vx);return forward>=-radius&&forward<=reach+radius&&side<=65+radius&&Math.hypot(dx,dy)<=reach+radius;}
  function campSwordHit(g){return combatSwordHit(g.x,g.y,155,38);}
  function campStrike(){
    if(!campRevealed||campClear())return;
    for(const g of goblins){if(g.hp<=0||!campSwordHit(g))continue;g.hp=Math.max(0,g.hp-10);g.hitFlash=elapsed;playCombatSound("hit");const [vx,vy]=vectors[attackFacing],x=g.x+vx*37.5,y=g.y+vy*37.5;if(!isSolid(x,y)){g.x=x;g.y=y;}}
    gameState.quest="Defeat Goblins "+goblins.filter(g=>g.hp<=0).length+"/4";
    if(campClear()){gameState.quest="Rest at Campsite";campCards(["Goblins! They must have been using invisibility magic to ambush unsuspecting travelers.","Goblins hunt at night. It would be too dangerous to continue. You should rest at the campsite until morning."]);}
    refreshUI();
  }
  function campKnockout(){
    campKnockedOut=true;openPopup({name:"You Got Knocked Out!",protected:true,actions:[{label:"TRY AGAIN",run:()=>{campHP=100;campLastHit=-100;campKnockedOut=false;hero.x=110;hero.y=550;goblins.forEach((g,i)=>Object.assign(g,{x:campSpawns[i][0],y:campSpawns[i][1],hp:50,alert:false,lastAttack:-10,attackStart:-10,retreatUntil:0,hitDone:false}));gameState.quest="Defeat Goblins 0/4";return null;}}]});
  }
  function drawCampGoblins(){
    if(gameState.panel!==8||!campRevealed||campRested)return;
    for(const g of goblins){
      const age=elapsed-g.attackStart,pose=age>=0&&age<.5?"windup":age>=.5&&age<.65?"strike":"idle";
      const frames=goblinSprites[g.direction||"south"],frame=frames[g.hp<=0?"idle":pose]||frames.idle||goblinSprites.south.idle;
      if(!frame)continue;
      const h=115,w=frame.w*h/frame.h,alpha=[.10,.28,.50,.75,1][Math.max(0,Math.min(4,Math.round((50-g.hp)/10)))];
      ctx.save();ctx.translate(g.x,g.y);
      if(g.hp<=0){ctx.save();ctx.translate(0,10);ctx.rotate(-Math.PI/2);ctx.drawImage(frame.img,-w/2,-h/2,w,h);ctx.restore();
   for(let i=0;i<3;i++){
    const t=elapsed*2.1+i*Math.PI*2/3;
    const sx=Math.cos(t)*28.5,sy=-52+Math.sin(t)*9;
    ctx.save();ctx.translate(sx,sy);ctx.rotate(t);
    ctx.fillStyle='#ffe77c';ctx.beginPath();
    for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,rad=k%2?4:9;ctx.lineTo(Math.cos(a)*rad,Math.sin(a)*rad)}
    ctx.closePath();ctx.fill();ctx.restore();
   }
}
      else{
        ctx.globalAlpha=alpha;ctx.drawImage(frame.img,-w/2,22-h,w,h);
        if(alpha<1){
          const veil=1-alpha;
          ctx.globalAlpha=veil*(.045+.025*Math.sin(elapsed*8+g.variant));
          ctx.shadowColor="#c8faff";ctx.shadowBlur=5;
          ctx.drawImage(frame.img,-w/2+Math.sin(elapsed*12+g.variant)*2,22-h,w,h);
          ctx.shadowBlur=0;
        }
        ctx.globalAlpha=1;ctx.fillStyle="#412e29";ctx.fillRect(-23,-105,46,5);ctx.fillStyle="#dc5b4d";ctx.fillRect(-23,-105,46*g.hp/50,5);
      }ctx.restore();
    }

  }
function updateGoblins(dt){
 if(gameState.panel!==8||!campRevealed||campKnockedOut||activeObject)return;
 for(const g of goblins){
  if(g.hp<=0)continue;
  const dx=hero.x-g.x,dy=hero.y-g.y,d=Math.hypot(dx,dy);
  const attacking=elapsed-g.attackStart<1.25;
  // Damage lands during the sword's forward swing, not on approach.
  if(attacking){
   if(!g.hitDone&&elapsed-g.attackStart>=.5){
    g.hitDone=true;
    const vx=Math.cos(g.attackFacing),vy=Math.sin(g.attackFacing);
    const fx=hero.x-g.x,fy=hero.y-g.y;
    const forward=fx*vx+fy*vy,sideways=Math.abs(fx*vy-fy*vx);
    if(forward>0&&forward<114&&sideways<57&&elapsed-campLastHit>=.55){
     campLastHit=elapsed;campHP=Math.max(0,campHP-10);
     const knock=45,tx=campClamp(hero.x+vx*knock,25,WORLD_W-25),ty=campClamp(hero.y+vy*knock,60,WORLD_H-25);
     if(!isSolid(tx,ty)){hero.x=tx;hero.y=ty;}
     if(campHP===0){campKnockout();return}
    }
   }
   if(elapsed-g.attackStart>=.65)g.retreatUntil=g.attackStart+1.65;
   continue;
  }
  if(d<285)g.alert=true;
  if(!g.alert)continue;
  g.direction=goblinDirection(dx,dy);
  const otherAttacking=goblins.some(o=>o!==g&&o.hp>0&&elapsed-o.attackStart<.65);
  const retreat=elapsed<(g.retreatUntil||0);
  const angle=Math.atan2(g.y-hero.y,g.x-hero.x);
  const orbitSign=g.variant===1?-1:1;
  const flank=(g.variant-1)*.55;
  const targetRadius=retreat?162:otherAttacking?157.5:87;
  const turn=retreat?.55:otherAttacking?.65:Math.abs(d-targetRadius)>52.5?flank:.12*Math.sin(elapsed*2+g.variant*2);
  const tx=hero.x+Math.cos(angle+turn*orbitSign)*targetRadius;
  const ty=hero.y+Math.sin(angle+turn*orbitSign)*targetRadius;
  if(!retreat&&!otherAttacking&&d<=103.5&&elapsed-g.lastAttack>=1.25){
   g.lastAttack=elapsed;g.attackStart=elapsed;g.hitDone=false;
   g.attackFacing=({east:0,south:Math.PI/2,west:Math.PI,north:-Math.PI/2})[g.direction];
  }else{
   let vx=tx-g.x,vy=ty-g.y;
   for(const o of goblins){
    if(o===g||o.hp<=0)continue;
    const ax=g.x-o.x,ay=g.y-o.y,dist=Math.hypot(ax,ay);
    if(dist<142.5&&dist>0){const force=(142.5-dist)*1.8;vx+=ax/dist*force;vy+=ay/dist*force;}
   }
   const len=Math.hypot(vx,vy);
   if(len<2)continue;
   const heading=Math.atan2(vy,vx),step=Math.min((retreat?132:112.5)*dt,len);
   for(const offset of [0,.55*orbitSign,-.55*orbitSign,1.1*orbitSign,-1.1*orbitSign,1.65*orbitSign,-1.65*orbitSign]){
    const nx=campClamp(g.x+Math.cos(heading+offset)*step,25,WORLD_W-25),ny=campClamp(g.y+Math.sin(heading+offset)*step,60,WORLD_H-25);
    if([[0,0],[-12,0],[12,0],[0,-12],[0,12]].some(([x,y])=>isSolid(nx+x,ny+y)))continue;
    if(Math.hypot(nx-hero.x,ny-hero.y)<60)continue;
    if(goblins.some(o=>o!==g&&o.hp>0&&Math.hypot(nx-o.x,ny-o.y)<90&&Math.hypot(nx-o.x,ny-o.y)<=Math.hypot(g.x-o.x,g.y-o.y)))continue;
    g.x=nx;g.y=ny;break;
   }
  }
 }
}

  const campPath=[[0,330],[180,265],[330,180],[450,145],[550,150],[700,215],[870,290],[990,365],[1050,460],[1080,560],[1050,720],[1020,960],[580,960],[610,770],[650,635],[480,560],[340,610],[180,680],[0,750]];
  const campScenery=[
  ["Campsite","A cozy tent awaits a weary knight. The fire crackles invitingly.",[[1100,252],[1140,204],[1235,105],[1348,65],[1370,100],[1450,209],[1455,255],[1420,280],[1360,312],[1290,297],[1210,275],[1140,263]]],
  ["Campfire","Warm flames dance above the embers, keeping the woodland shadows at bay.",[[1090,342],[1100,320],[1120,310],[1130,274],[1150,230],[1170,275],[1190,307],[1220,325],[1230,350],[1210,370],[1170,380],[1120,373]]],
  ["Barrel","A barrel of supplies for travelers on the long road.",[[960,180],[975,165],[1015,165],[1030,180],[1035,225],[1020,245],[975,245],[958,230]]],
  ["Supply Crate","A sturdy crate packed for a knight's journey.",[[1420,265],[1460,248],[1510,266],[1505,305],[1460,321],[1420,300]]],
  ["Travel Pack","A rolled blanket and a well-worn pack, ready for another adventure.",[[1350,260],[1380,248],[1410,252],[1420,270],[1425,315],[1405,337],[1370,337],[1350,315]]],
  ["Fallen Log","An old log makes a fine seat for a woodland traveler.",[[1215,590],[1240,565],[1300,580],[1360,610],[1380,640],[1370,665],[1340,678],[1270,650],[1215,625]]],
  ["Mossy Boulder","A weathered stone wearing a green crown.",[[690,140],[710,108],[750,90],[790,95],[830,120],[850,155],[820,183],[770,195],[720,182]]],
  ["Mossy Boulder","A silent guardian of the campsite.",[[1280,495],[1300,460],[1340,435],[1390,440],[1430,470],[1440,510],[1410,535],[1350,540],[1300,525]]],
  ["Tree Stump","A perfect little seat for tired paws.",[[1018,275],[1030,260],[1070,258],[1085,275],[1080,315],[1050,330],[1020,320]]],
  ["Tree Stump","A seat beside the warm fire.",[[1165,398],[1180,382],[1220,382],[1240,398],[1235,438],[1200,452],[1170,440]]],
  ["Tree Stump","A little seat beneath the stars.",[[1265,355],[1280,340],[1320,340],[1335,355],[1330,395],[1300,410],[1265,395]]]
  ];
  for(const [name,description,outline] of campScenery){
    const actions=[{label:"EXAMINE",run:()=>description}];
    if(name==="Campsite")actions.push({label:"REST",when:()=>!campRested&&campClear(),run:()=>{restStart=performance.now();keys.clear();return null;}});
    panels[7].objects.push({name,outline,highlight:{points:outline},edgeRange:name==="Campsite"?155:95,actions});
  }
  const restOverlay=document.createElement("div");
  restOverlay.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#000;display:none;align-items:center;justify-content:center;color:white;font:bold 32px Georgia,serif;pointer-events:auto;";
  const restCaption=document.createElement("span");restCaption.textContent="Time Passes...";restOverlay.appendChild(restCaption);document.body.appendChild(restOverlay);
  function updateRest(now){
    if(restStart===null)return;
    const t=now-restStart;
    restOverlay.style.display="flex";
    restOverlay.style.opacity=String(Math.max(0,Math.min(1,t/850,(3500-t)/850)));
    restCaption.style.opacity=String(Math.max(0,Math.min(1,(t-850)/350,(2650-t)/350)));
    keys.clear();
    // Remove sleeping goblins while the screen is fully black, before morning fade-in.
    if(t>=1750&&!campRested){campRested=true;gameState.quest="Continue your adventure";refreshUI();}
    if(t>=3500){restStart=null;restOverlay.style.display="none";keys.clear();}
  }
  const thirteenPath=[[610,0],[1025,0],[1025,220],[1000,280],[950,325],[865,360],[760,390],[690,420],[655,450],[660,480],[710,510],[810,530],[950,560],[1050,600],[1130,660],[1175,730],[1180,800],[1150,860],[1110,920],[1110,960],[775,960],[790,910],[830,850],[865,790],[870,750],[840,715],[770,690],[660,660],[550,635],[450,600],[370,550],[330,500],[320,450],[345,390],[390,350],[470,310],[550,275],[595,235],[610,190]];
  const thirteenScenery=[
  ["Stone Cairn","Three stones balanced with remarkable care. Perhaps an earlier traveler left this marker to guide wandering knights.",[[160,755],[175,710],[205,680],[260,660],[260,646],[280,635],[275,615],[290,603],[289,580],[302,565],[322,563],[335,580],[335,600],[350,610],[348,635],[366,650],[365,668],[400,685],[420,720],[425,760],[400,782],[340,800],[260,800],[200,780]]],
  ["Stone Cairn","A tiny tower of stones stands watch over the winding trail.",[[1080,470],[1095,430],[1120,400],[1145,385],[1140,365],[1160,350],[1158,330],[1175,320],[1172,303],[1185,286],[1203,285],[1215,300],[1215,320],[1228,333],[1225,350],[1242,365],[1245,385],[1280,400],[1300,435],[1310,475],[1270,495],[1200,505],[1130,495]]],
  ["Mossy Boulder","A mighty boulder with a soft green blanket of moss.",[[1250,795],[1265,750],[1300,710],[1340,690],[1380,685],[1425,705],[1460,735],[1480,775],[1470,805],[1430,825],[1370,830],[1310,815]]],
  ["Ancient Tree","Its sprawling roots look as though they could walk away at any moment.",[[75,130],[115,155],[165,165],[220,145],[260,125],[235,205],[220,250],[250,290],[290,310],[245,320],[220,300],[215,345],[185,330],[160,350],[140,310],[100,325],[70,315],[115,280],[130,235],[120,200]]],
  ["Ancient Tree","The leaves whisper softly above the road.",[[1360,150],[1400,170],[1450,175],[1500,160],[1540,145],[1510,220],[1500,265],[1530,305],[1560,330],[1510,335],[1470,365],[1440,350],[1420,325],[1380,345],[1350,330],[1400,295],[1415,245],[1400,200]]]
  ];
  for(const [name,description,outline] of thirteenScenery)panels[12].objects.push({name,outline,highlight:{points:outline},edgeRange:95,actions:[{label:"EXAMINE",run:()=>description}]});
  const eighteenPath=[[0,140],[180,200],[380,275],[520,300],[610,280],[670,230],[700,0],[1080,0],[1070,220],[1070,350],[1030,490],[950,590],[840,660],[710,700],[540,705],[350,675],[180,620],[0,505]];
  const eighteenScenery=[
  ["Lily Pond","Pink lilies drift upon the sparkling water. Even a brave knight would rather keep his paws dry!",[[1120,630],[1150,590],[1200,580],[1240,550],[1300,540],[1350,525],[1400,530],[1450,555],[1500,550],[1560,520],[1632,515],[1632,850],[1530,875],[1440,900],[1360,925],[1260,910],[1180,880],[1100,885],[1030,865],[980,835],[990,795],[1030,750],[1060,705]]],
  ["Mossy Boulder","A little mountain for a very ambitious beetle.",[[490,245],[505,210],[530,185],[555,177],[585,190],[610,215],[625,245],[605,258],[540,260]]],
  ["Forest Boulder","This old stone has weathered more adventures than most knights.",[[1250,180],[1270,145],[1310,120],[1350,108],[1390,125],[1410,150],[1400,185],[1370,215],[1310,220]]],
  ["Ancient Tree","Its roots grip the earth like the claws of a sleeping dragon.",[[120,0],[285,0],[270,65],[240,95],[240,125],[280,155],[260,165],[225,150],[215,180],[195,155],[170,175],[160,150],[125,165],[140,140],[165,115],[170,80],[145,65]]],
  ["Mossy Boulder","A sturdy stone tucked among the wildflowers.",[[335,875],[350,845],[380,825],[420,813],[460,830],[485,855],[500,890],[470,910],[410,920],[360,905]]]
  ];
  for(const [name,description,outline] of eighteenScenery)panels[17].objects.push({name,outline,highlight:{points:outline},edgeRange:95,actions:[{label:"EXAMINE",run:()=>description}]});
  const latePaths={
  17:[[0,465],[130,400],[300,335],[480,275],[600,255],[850,255],[1000,240],[1200,200],[1400,155],[1632,130],[1632,515],[1400,555],[1200,590],[1000,625],[800,645],[600,640],[500,660],[300,745],[120,820],[0,875]],
  10:[[790,0],[1030,0],[1040,180],[1010,240],[930,300],[800,350],[700,400],[680,440],[720,475],[900,510],[1010,560],[1080,620],[1100,690],[1070,750],[990,820],[940,870],[920,960],[475,960],[475,860],[510,810],[590,765],[690,720],[740,675],[700,635],[570,600],[470,550],[410,490],[395,430],[410,370],[470,310],[580,265],[700,225],[780,180],[790,100]],
  15:[[590,0],[880,0],[880,180],[850,240],[780,300],[700,350],[660,400],[690,450],[780,490],[900,530],[990,580],[1040,640],[1040,700],[990,760],[920,810],[890,880],[870,960],[450,960],[470,880],[520,820],[620,770],[690,720],[700,660],[660,610],[550,560],[450,510],[390,450],[380,390],[410,330],[470,280],[550,230],[590,170]],
  20:[[930,0],[1130,0],[1145,160],[1130,240],[1080,300],[980,340],[810,370],[690,400],[630,450],[650,490],[740,525],[930,550],[1060,600],[1140,660],[1170,720],[1140,780],[1060,840],[1020,900],[1010,960],[735,960],[735,900],[770,840],[830,780],[880,730],[870,690],[800,660],[650,630],[510,590],[430,540],[390,480],[400,420],[440,360],[530,310],[650,270],[810,235],[900,200],[940,150]],
  25:[[825,0],[985,0],[985,115],[950,230],[890,340],[870,400],[970,440],[1110,475],[1280,500],[1400,545],[1420,615],[1370,675],[1240,715],[1160,780],[1050,825],[900,850],[760,850],[620,825],[480,790],[365,750],[285,680],[235,620],[230,570],[310,525],[450,490],[580,450],[650,385],[710,290],[775,190],[810,95]],
  4:[[0,830],[70,755],[200,690],[315,625],[410,510],[510,425],[650,365],[820,335],[1200,330],[1500,330],[1632,290],[1632,515],[1450,520],[900,520],[800,540],[725,595],[670,700],[610,770],[490,850],[420,900],[390,960],[0,960]],
  5:[[0,295],[220,305],[480,300],[800,285],[880,300],[950,350],[1030,460],[1100,535],[1230,620],[1380,750],[1500,870],[1570,960],[1070,960],[980,850],[860,740],[750,635],[690,615],[350,625],[170,610],[0,530]],
  9:[[230,0],[610,0],[590,95],[590,160],[615,230],[660,300],[710,390],[745,470],[765,550],[760,620],[730,710],[715,790],[735,880],[745,960],[300,960],[290,880],[280,800],[285,730],[310,660],[340,600],[355,540],[340,470],[310,390],[275,300],[240,220],[225,150],[235,70]],
  14:[[350,0],[690,0],[675,80],[670,160],[700,220],[765,290],[835,350],[880,420],[905,490],[890,550],[850,610],[790,680],[750,735],[735,790],[760,850],[790,910],[800,960],[440,960],[435,900],[410,840],[370,780],[325,720],[315,675],[340,620],[400,565],[455,520],[480,470],[465,420],[420,365],[375,300],[350,240],[335,175],[340,90]],
  19:[[330,0],[680,0],[665,85],[715,150],[780,220],[810,290],[790,350],[730,420],[700,480],[720,535],[790,610],[860,700],[920,790],[940,865],[920,960],[505,960],[525,875],[500,800],[445,720],[380,650],[325,575],[300,500],[310,440],[365,380],[425,320],[455,260],[440,200],[380,135],[345,70]],
  24:[[0,350],[260,350],[480,360],[570,340],[630,290],[660,210],[650,0],[890,0],[900,110],[935,220],[960,320],[950,410],[910,500],[840,565],[740,610],[630,640],[500,635],[380,600],[250,560],[100,540],[0,540]],
  23:[[0,385],[160,385],[270,410],[380,455],[480,470],[560,445],[620,375],[680,300],[760,255],[850,240],[950,245],[1040,275],[1120,330],[1200,405],[1280,445],[1380,450],[1500,430],[1632,420],[1632,590],[1500,590],[1380,610],[1280,610],[1180,585],[1100,545],[1030,465],[970,405],[900,380],[840,385],[780,420],[730,490],[670,550],[590,590],[490,610],[390,590],[280,550],[210,550],[100,580],[0,595]],
  22:[[0,425],[110,390],[220,350],[330,310],[1632,310],[1632,655],[370,655],[270,685],[160,750],[0,835]],
  16:[[270,960],[290,850],[340,720],[430,570],[395,510],[340,430],[335,350],[375,290],[450,245],[570,220],[690,230],[850,270],[1050,285],[1250,320],[1450,380],[1632,435],[1632,850],[1450,810],[1250,745],[1050,675],[950,630],[850,605],[790,625],[730,690],[680,800],[620,960]],
  21:[[365,0],[660,0],[650,160],[650,260],[690,320],[770,375],[870,405],[1100,400],[1300,430],[1500,465],[1632,470],[1632,770],[1450,760],[1300,730],[1150,680],[1000,655],[850,680],[720,680],[570,650],[450,590],[350,500],[300,410],[280,320],[310,220],[350,110]]};
  const lateScenery={
  17:[
  ["Old Oak","Its roots reach deep into the forest floor.",[[90,140],[210,140],[200,205],[220,260],[235,280],[195,270],[165,245],[135,285],[105,280],[125,245],[75,270],[90,230]]],
  ["Mossy Boulder","Soft green moss covers the weathered stone.",[[365,218],[385,180],[420,145],[460,138],[500,155],[530,185],[540,220],[510,242],[450,245],[400,235]]],
  ["Forest Boulder","A sturdy stone beside the woodland trail.",[[315,880],[330,835],[365,800],[410,785],[450,800],[485,835],[500,880],[470,910],[400,920],[350,910]]],
  ["Mossy Boulder","Tiny patches of moss grow across its surface.",[[1160,825],[1180,770],[1220,740],[1270,715],[1320,725],[1360,755],[1380,800],[1370,835],[1320,865],[1250,870],[1190,855]]],
  ["Pine Tree","A tall evergreen watches over the trail.",[[1545,580],[1580,640],[1565,655],[1610,710],[1590,730],[1632,780],[1632,870],[1580,855],[1540,875],[1510,850],[1530,815],[1440,805],[1480,760],[1460,750],[1510,695],[1495,685]]]
  ],
  10:[
  ["Stone Arch","An ancient arch stands among the wildflowers.",[[35,560],[55,480],[110,435],[190,405],[260,415],[325,455],[370,520],[385,590],[320,610],[300,550],[270,510],[220,495],[175,510],[145,555],[135,610],[70,620]]],
  ["Tree Stump","A wide stump left by an old forest tree.",[[55,725],[90,700],[160,695],[225,715],[240,750],[240,790],[280,830],[320,850],[270,875],[210,855],[180,900],[130,875],[80,890],[35,855]]],
  ["Carved Stone","A mysterious spiral is carved into the mossy stone.",[[1155,830],[1190,750],[1240,690],[1300,660],[1350,680],[1390,730],[1410,800],[1380,850],[1280,870],[1200,860]]],
  ["Hollow Tree","Something glimmers inside the dark hollow.",[[1430,85],[1510,70],[1570,100],[1560,200],[1600,260],[1580,310],[1500,300],[1450,345],[1390,350],[1400,300],[1320,325],[1280,310],[1380,240]]],
  ["Rock Ledge","A mossy ledge rises above the trail.",[[970,360],[1010,310],[1090,290],[1150,320],[1190,380],[1280,405],[1310,470],[1290,520],[1190,540],[1100,490],[1040,465],[970,440]]]
  ],
  15:[
  ["Rune Stone","A strange purple symbol marks this ancient stone.",[[1190,255],[1210,175],[1240,125],[1290,110],[1350,130],[1370,185],[1350,260],[1310,310],[1250,320]]],
  ["Mossy Rocks","The stones are darkening as the forest changes.",[[1030,390],[1050,340],[1100,320],[1120,270],[1170,250],[1220,270],[1240,330],[1200,390],[1140,415],[1070,415]]],
  ["Glowing Mushrooms","These mushrooms glow with an eerie purple light.",[[255,245],[270,220],[305,210],[340,225],[355,250],[330,260],[320,300],[290,300],[285,260]]],
  ["Thorny Vines","Twisted thorns creep across the forest floor.",[[305,700],[330,645],[380,610],[440,600],[500,620],[550,660],[580,710],[550,730],[510,680],[450,650],[400,655],[360,690]]],
  ["Glowing Mushrooms","Purple light flickers among the shadows.",[[1170,650],[1190,615],[1230,595],[1260,610],[1280,630],[1310,615],[1330,645],[1300,670],[1290,690],[1210,690]]]
  ],
  20:[
  ["Twisted Tree","The twisted branches cast unsettling shadows.",[[130,110],[200,140],[245,180],[260,260],[245,310],[300,340],[360,370],[320,400],[260,380],[230,430],[180,410],[160,370],[100,410],[60,390],[100,330],[130,270]]],
  ["Ancient Arch","The ruined arch is covered in dark moss.",[[1210,420],[1225,320],[1260,250],[1320,210],[1370,205],[1420,240],[1450,280],[1410,310],[1380,260],[1340,250],[1300,280],[1280,330],[1270,430]]],
  ["Rune Stone","A purple rune glows on the standing stone.",[[1360,490],[1370,390],[1390,320],[1440,285],[1490,300],[1510,350],[1490,440],[1450,510],[1400,520]]],
  ["Fallen Log","A hollow log lies among the strange mushrooms.",[[200,675],[240,635],[300,640],[380,690],[480,730],[560,760],[620,770],[640,810],[620,850],[580,870],[520,850],[400,810],[300,760],[220,720]]],
  ["Glowing Mushrooms","An eerie glow comes from these mushrooms.",[[1330,770],[1350,750],[1380,740],[1410,755],[1425,780],[1400,790],[1390,820],[1360,815],[1360,790]]]
  ],
  25:[
  ["Rune Stone","A violet sigil is carved into this ancient monolith. The air around it hums with restless magic.",[[1315,315],[1350,205],[1380,153],[1430,135],[1490,143],[1540,170],[1545,215],[1510,305],[1470,355],[1400,373],[1350,350]]],
  ["Glowing Mushrooms","These violet mushrooms thrive where dark magic seeps into the soil.",[[376,350],[400,325],[431,309],[460,320],[486,345],[486,354],[458,363],[451,379],[466,365],[493,355],[518,374],[525,387],[503,395],[497,416],[470,420],[451,405],[438,416],[414,415],[412,387],[390,387],[382,378],[400,367],[410,361]]],
  ["Glowing Mushrooms","Their eerie purple light flickers like tiny enchanted lanterns.",[[1417,596],[1438,576],[1460,575],[1450,559],[1475,539],[1500,527],[1525,538],[1548,558],[1544,570],[1520,576],[1542,576],[1562,590],[1554,601],[1544,624],[1527,626],[1522,602],[1510,601],[1507,630],[1484,634],[1478,607],[1462,605],[1456,633],[1437,634],[1436,608]]],
  ["Crystal Cluster","Brilliant blue crystals resist the darkness, their facets alive with ancient magic.",[[203,411],[216,399],[216,365],[238,383],[239,352],[259,320],[280,350],[279,384],[299,370],[306,395],[324,407],[312,430],[285,439],[239,439],[210,430]]],
  ["Crystal Cluster","A cold blue light shines from these enchanted mineral spires.",[[1210,453],[1224,438],[1225,407],[1240,420],[1256,392],[1290,360],[1304,399],[1295,430],[1318,423],[1315,451],[1330,462],[1305,475],[1250,480],[1220,470]]],
  ["Crystal Cluster","The crystals sparkle like frozen lightning beneath the thorny branches.",[[219,768],[233,751],[234,711],[259,730],[261,697],[284,665],[307,698],[305,737],[330,722],[335,755],[350,765],[338,784],[300,795],[252,795]]],
  ["Crystal Cluster","A cluster of luminous blue shards casts light into the shadowy clearing.",[[1264,770],[1286,755],[1288,718],[1310,739],[1324,705],[1353,673],[1370,706],[1360,742],[1386,733],[1388,755],[1374,777],[1330,791],[1290,788]]],
  ["Mossy Boulder","A weathered boulder lies beneath the twisted branches.",[[560,240],[575,205],[605,190],[635,197],[657,225],[670,254],[642,270],[595,264]]],
  ["Mossy Boulder","Dark moss clings to the stone.",[[375,705],[390,685],[412,680],[439,695],[450,710],[430,720],[395,720]]],
  ["Thorny Vines","A tangled wall of wicked thorns seals the edge of the clearing.",[[365,960],[400,900],[440,850],[480,830],[530,820],[580,840],[620,880],[650,860],[700,855],[750,890],[780,930],[840,900],[900,880],[960,875],[1020,895],[1080,850],[1140,830],[1200,845],[1250,880],[1300,850],[1350,800],[1410,780],[1480,800],[1530,850],[1632,900],[1632,960]]]
  ],
  4:[
  ["Waterfall","Cool water tumbles into a sparkling forest pool.",[[290,0],[560,0],[590,65],[640,85],[660,150],[630,175],[760,200],[890,175],[960,175],[1060,195],[1100,135],[1170,120],[1230,155],[1260,215],[1240,275],[1120,280],[1020,260],[900,270],[760,295],[620,330],[510,330],[420,280],[360,220],[310,160]]],
  ["Crystal Cluster","Blue crystals sparkle beside the trail.",[[170,500],[175,480],[195,490],[210,465],[230,440],[245,460],[248,490],[270,470],[285,490],[275,515],[250,535],[205,540]]],
  ["Mossy Boulder","Moss covers this large forest rock.",[[55,490],[70,410],[100,365],[150,350],[195,365],[230,400],[260,450],[260,500],[210,530],[120,535]]],
  ["Tree Stump","An old stump sits among the mushrooms.",[[1070,710],[1090,695],[1150,690],[1185,710],[1180,770],[1200,800],[1240,825],[1200,830],[1160,815],[1150,850],[1110,830],[1080,840],[1085,805],[1020,820],[1050,780]]],
  ["Mossy Boulder","A large moss-covered stone.",[[1150,665],[1180,610],[1230,585],[1290,570],[1340,585],[1370,620],[1385,690],[1350,720],[1270,730],[1190,705]]],
  ["Pine Tree","A tall evergreen shades the forest floor.",[[730,650],[765,620],[795,680],[830,710],[815,730],[850,760],[830,780],[870,820],[815,840],[790,890],[740,900],[720,850],[670,830],[705,790],[690,770],[725,730],[710,710]]],
  ["Mossy Boulder","A weathered rock beside the pine.",[[830,750],[850,700],[900,675],[950,680],[980,705],[1010,770],[980,800],[910,805],[850,790]]]
  ],
  5:[
  ["Watermill","A wooden waterwheel turns beside a little forest mill.",[[1240,70],[1300,65],[1380,10],[1430,0],[1580,0],[1625,85],[1590,120],[1590,230],[1550,270],[1490,280],[1440,300],[1370,300],[1310,275],[1280,230],[1275,180],[1300,130],[1240,125]]],
  ["Forest Stream","Clear water flows past the mill and over the rocks.",[[485,175],[530,140],[620,125],[690,140],[760,175],[890,180],[960,130],[1020,100],[1090,105],[1150,155],[1160,200],[1200,225],[1270,235],[1320,275],[1440,300],[1480,330],[1400,370],[1290,390],[1170,380],[1090,350],[1050,290],[990,250],[890,245],[780,240],[650,245],[550,225],[490,205]]],
  ["Tree Stump","A sturdy stump surrounded by sparkling crystals.",[[235,190],[255,175],[310,170],[345,190],[350,225],[365,255],[330,280],[300,265],[275,285],[245,260],[225,250]]],
  ["Crystal Cluster","These blue crystals catch the forest light.",[[105,825],[110,790],[140,760],[160,790],[165,825],[190,810],[200,845],[170,865],[125,870]]],
  ["Mossy Boulder","An old rock rests beside the winding trail.",[[1440,650],[1460,610],[1500,580],[1550,580],[1590,600],[1620,645],[1610,690],[1560,710],[1490,700]]],
  ["Mossy Boulders","A cluster of weathered forest stones.",[[400,850],[420,790],[440,750],[480,740],[520,760],[540,790],[580,800],[610,840],[620,880],[580,900],[470,900],[420,880]]]
  ],
  9:[
  ["Wizard's Hut","A curious little hut with a roof shaped like a wizard's hat. A warm light glows inside.",[[930,260],[980,220],[1050,180],[1120,150],[1160,95],[1210,30],[1250,0],[1310,0],[1350,20],[1360,45],[1340,65],[1315,70],[1300,55],[1280,65],[1285,100],[1320,155],[1370,190],[1370,115],[1460,110],[1460,235],[1525,280],[1500,295],[1465,295],[1460,390],[1435,430],[1370,450],[1300,465],[1240,475],[1210,500],[1050,500],[1040,470],[990,445],[980,290],[945,280]]],
  ["Potion Bottles","Two colorful potions shimmer in the sunlight.",[[886,365],[885,350],[897,335],[898,322],[910,318],[916,325],[914,337],[925,348],[924,358],[930,345],[937,337],[940,345],[940,354],[946,365],[942,375],[925,380],[900,375]]],
  ["Spellbooks","These well-worn books might hold some extraordinary spells.",[[925,435],[950,420],[980,420],[992,430],[990,450],[985,463],[950,467],[925,455]]],
  ["Magic Staff","A bright blue gem crowns this mysterious staff.",[[1230,548],[1250,480],[1265,420],[1255,400],[1260,380],[1275,370],[1295,370],[1310,385],[1310,405],[1295,420],[1280,425],[1265,480],[1245,550]]],
  ["Open Spellbook","Strange symbols fill the pages of this enormous book.",[[1295,515],[1315,480],[1340,465],[1370,465],[1390,475],[1415,470],[1445,490],[1430,515],[1405,540],[1375,535],[1350,525],[1320,525]]],
  ["Mossy Boulder","A soft blanket of moss covers this forest boulder.",[[115,570],[130,540],[165,515],[205,515],[240,530],[265,565],[275,610],[250,635],[210,645],[155,630],[120,610]]],
  ["Mossy Boulder","This old stone rests quietly among the flowers.",[[910,785],[925,750],[950,725],[985,710],[1025,715],[1060,735],[1080,775],[1090,815],[1050,835],[1000,840],[950,830],[915,815]]],
  ["Ancient Tree","Its broad roots have grown here for many years.",[[810,155],[850,145],[890,150],[920,145],[905,220],[915,260],[945,295],[920,315],[880,300],[850,325],[825,310],[800,325],[785,310],[810,270],[780,280],[730,295],[720,280],[765,250],[800,220]]]
  ],
  14:[
  ["Ancient Archway","Moss and vines embrace the stones of a forgotten gateway.",[[30,310],[45,275],[75,240],[110,220],[145,212],[180,220],[215,240],[240,270],[250,285],[270,292],[270,325],[250,335],[250,435],[220,450],[190,435],[190,320],[180,280],[155,265],[130,275],[115,310],[120,470],[90,490],[55,475],[50,350],[30,340]]],
  ["Rune Stone","A blue spiral glows softly on this ancient stone.",[[265,375],[290,355],[325,360],[350,375],[355,480],[365,500],[335,515],[285,505],[265,490]]],
  ["Carved Pillar","This weathered pillar has stood here for many seasons.",[[145,485],[170,465],[205,460],[230,480],[230,510],[215,520],[215,550],[240,565],[240,595],[210,615],[160,610],[140,590],[150,550]]],
  ["Blue Crystals","The crystals sparkle like tiny blue stars.",[[20,610],[32,565],[48,550],[57,570],[62,540],[75,520],[92,545],[95,585],[110,565],[122,580],[115,610],[137,605],[130,630],[100,640],[55,635]]],
  ["Blossom Tree","Pink petals drift from its branches, carrying the scent of spring.",[[1190,100],[1230,90],[1300,120],[1380,115],[1440,100],[1490,130],[1510,180],[1500,230],[1520,270],[1560,295],[1530,315],[1490,300],[1450,340],[1420,320],[1380,345],[1350,330],[1390,290],[1410,245],[1400,195],[1350,160],[1270,150],[1210,130]]],
  ["Golden Lantern","A warm golden light welcomes travelers beneath the blossoms.",[[1180,112],[1200,105],[1220,120],[1220,140],[1210,155],[1230,165],[1235,180],[1230,210],[1215,230],[1205,242],[1190,230],[1175,210],[1170,180],[1175,165],[1195,155],[1195,140],[1180,135]]],
  ["Waterfall and Lily Pond","Water tumbles into a peaceful pool where pink lilies float.",[[1250,250],[1300,240],[1340,270],[1310,310],[1270,345],[1240,380],[1230,430],[1280,470],[1350,500],[1380,550],[1340,590],[1270,615],[1160,615],[1080,590],[1020,565],[980,530],[970,490],[1020,465],[1080,455],[1120,430],[1140,375],[1150,345],[1200,315]]],
  ["Fallen Log","A hollow log shelters little forest creatures.",[[1260,720],[1280,695],[1310,680],[1350,690],[1400,710],[1450,730],[1500,750],[1520,775],[1510,800],[1490,820],[1460,810],[1420,790],[1370,775],[1320,760],[1270,750]]],
  ["Mossy Boulder","Soft moss covers this sturdy old stone.",[[825,815],[840,785],[875,765],[915,760],[950,775],[970,805],[980,835],[960,860],[910,870],[865,855],[835,840]]],
  ["Mossy Boulders","These stones look as though they have been resting here forever.",[[770,170],[785,140],[820,125],[860,120],[890,145],[895,165],[930,165],[965,180],[985,210],[1000,225],[1010,260],[995,280],[950,280],[910,260],[870,240],[830,215],[790,210]]]
  ],
  19:[
  ["Ancient Archway","An arch from a forgotten kingdom, now wrapped in a cloak of moss.",[[1155,150],[1170,120],[1200,90],[1240,76],[1280,82],[1320,100],[1350,130],[1370,165],[1370,205],[1355,210],[1360,315],[1330,335],[1295,320],[1295,220],[1305,170],[1290,140],[1260,125],[1230,135],[1210,165],[1210,310],[1170,330],[1155,310]]],
  ["Rune Boulder","A glowing spiral seems to hold a secret from long ago.",[[1110,710],[1140,655],[1165,615],[1200,585],[1240,570],[1280,580],[1320,610],[1345,655],[1360,710],[1335,745],[1290,760],[1220,760],[1160,750]]],
  ["Fallen Log","A mossy log makes a splendid home for tiny woodland creatures.",[[105,725],[125,698],[160,690],[205,705],[250,720],[290,735],[335,750],[375,765],[393,790],[385,815],[365,835],[335,830],[300,805],[245,790],[190,775],[135,755],[105,745]]],
  ["Mossy Boulder","A sturdy stone wearing a bright green cap.",[[70,520],[90,490],[125,470],[160,465],[195,485],[220,515],[240,555],[245,590],[220,610],[180,605],[145,580],[110,555]]],
  ["Ancient Tree","Its roots curl into the earth like a sleeping dragon's claws.",[[970,550],[1010,555],[1050,545],[1060,600],[1055,635],[1080,660],[1100,675],[1060,680],[1030,665],[1005,690],[980,675],[950,680],[930,665],[965,640],[975,600]]],
  ["Carved Stones","Weathered carvings hint at a story the forest has almost forgotten.",[[1245,365],[1260,345],[1290,350],[1310,365],[1320,340],[1350,325],[1380,335],[1395,355],[1390,415],[1365,430],[1330,420],[1310,405],[1280,410],[1245,395]]],
  ["Blue Crystals","These little crystals shine like fallen stars.",[[1010,325],[1025,300],[1035,310],[1038,275],[1055,290],[1060,315],[1075,300],[1080,330],[1065,350],[1035,345]]],
  ["Blue Crystals","A cool blue light dances across their pointed faces.",[[1375,330],[1385,300],[1395,310],[1405,275],[1420,295],[1425,320],[1440,305],[1450,325],[1430,350],[1400,350]]]
  ],
  24:[
  ["Ancient Archway","An old stone arch stands watch over the rushing water.",[[1235,195],[1250,153],[1290,110],[1330,86],[1370,85],[1410,100],[1440,130],[1450,160],[1430,178],[1430,270],[1390,290],[1370,270],[1380,170],[1360,143],[1335,145],[1300,180],[1305,320],[1270,350],[1235,330]]],
  ["Carved Pillar","A mysterious spiral is carved into this weathered stone.",[[1455,180],[1485,160],[1535,175],[1540,200],[1530,265],[1565,285],[1575,310],[1540,325],[1490,310],[1450,285]]],
  ["Waterfall","Cool water tumbles into the stream with a gentle roar.",[[1330,450],[1380,440],[1430,465],[1490,480],[1470,525],[1440,570],[1390,600],[1330,580],[1290,550],[1310,500]]],
  ["Blue Crystals","Bright blue crystals peek out from behind a mossy rock.",[[125,760],[140,710],[165,730],[177,675],[198,650],[220,690],[220,720],[245,693],[250,725],[270,775],[290,790],[275,815],[245,790],[175,785]]],
  ["Mossy Boulder","A sturdy boulder covered in soft green moss.",[[425,275],[450,242],[490,222],[535,215],[570,230],[590,260],[595,290],[565,315],[515,325],[460,315],[425,300]]],
  ["Fallen Log","A hollow log rests beside the stream.",[[1210,805],[1235,780],[1290,750],[1350,720],[1410,695],[1445,705],[1465,730],[1470,755],[1440,785],[1380,810],[1320,845],[1270,875],[1240,885],[1215,860]]]
  ],
  23:[
  ["Fallen Log","A hollow log fit for a mushroom kingdom.",[[295,218],[310,200],[320,185],[350,195],[385,211],[420,220],[465,233],[490,245],[501,264],[495,289],[480,308],[458,312],[430,293],[380,275],[340,258],[300,246]]],
  ["Rune Stone","A blue spiral glimmers like a spell waiting to be spoken.",[[1319,210],[1332,197],[1355,178],[1378,183],[1395,204],[1411,220],[1420,245],[1418,309],[1403,324],[1365,329],[1320,311]]],
  ["Ancient Ruins","These carved stones are all that remain of a forgotten kingdom.",[[110,660],[139,645],[165,639],[196,649],[219,661],[219,710],[250,714],[272,732],[270,781],[242,799],[204,800],[166,780],[166,753],[128,747],[111,725]]],
  ["Blue Crystals","They sparkle with the colors of a wizard's midnight sky.",[[1345,735],[1354,696],[1372,715],[1376,674],[1396,649],[1414,677],[1415,712],[1431,690],[1441,708],[1433,739],[1449,729],[1443,751],[1424,768],[1390,766],[1364,751]]],
  ["Mossy Boulder","A mighty stone wearing a little green crown.",[[1170,787],[1187,751],[1210,726],[1240,709],[1275,703],[1305,718],[1335,735],[1353,763],[1365,800],[1350,825],[1310,842],[1260,838],[1210,822]]],
  ["Forest Boulder","A resting place for wandering forest spirits.",[[970,182],[986,155],[1010,138],[1040,127],[1075,134],[1104,146],[1120,174],[1125,195],[1100,209],[1050,215],[1000,205]]],
  ["Old Oak","Its roots have guarded this trail for generations.",[[1090,0],[1280,0],[1250,80],[1210,120],[1200,175],[1245,220],[1210,228],[1170,210],[1140,245],[1110,240],[1140,195],[1150,135],[1110,95]]]
  ],
  22:[
  ["Ancient Archway","An arch from a forgotten age. Its stones whisper of adventures long past.",[[961,110],[970,86],[994,65],[1020,53],[1050,51],[1080,61],[1105,83],[1125,112],[1138,116],[1139,142],[1130,144],[1130,227],[1110,239],[1078,230],[1076,145],[1070,119],[1054,96],[1034,91],[1016,105],[1011,133],[1010,226],[990,242],[967,231],[966,140],[960,130]]],
  ["Blue Crystals","These crystals shine like tiny stars that have fallen into the forest.",[[909,214],[918,195],[919,180],[929,163],[940,180],[944,200],[952,190],[959,208],[952,230],[931,228]]],
  ["Blue Crystals","A gentle blue glow dances across the crystal faces.",[[1148,228],[1153,202],[1165,213],[1167,188],[1182,168],[1194,183],[1193,207],[1209,200],[1203,224],[1190,241],[1170,235]]],
  ["Mossy Boulder","A fine throne for a king of beetles.",[[289,222],[306,196],[326,190],[341,169],[370,158],[406,158],[439,174],[460,197],[471,226],[457,244],[420,259],[370,258],[330,250],[301,244]]],
  ["Fallen Log","Perhaps a tiny woodland knight lives inside this hollow log.",[[1064,776],[1080,762],[1102,765],[1108,750],[1140,754],[1178,776],[1205,782],[1234,770],[1238,791],[1278,809],[1305,817],[1321,835],[1328,858],[1320,880],[1301,903],[1278,906],[1255,889],[1222,875],[1195,862],[1162,878],[1146,874],[1150,852],[1104,833],[1071,814],[1053,796]]],
  ["Forest Boulder","Even the strongest knight would struggle to lift this one.",[[1248,789],[1268,765],[1294,750],[1320,743],[1350,749],[1380,765],[1400,787],[1413,815],[1403,842],[1380,856],[1330,852],[1320,824],[1280,810]]],
  ["Mossy Boulder","Soft moss makes this old stone look almost comfortable.",[[280,849],[298,822],[323,803],[350,790],[385,790],[415,806],[437,830],[444,858],[428,882],[395,897],[350,899],[310,885],[282,873]]]
  ],
  16:[
  ["Old Oak","Its mighty branches shelter the smallest forest travelers.",[[0,0],[300,0],[280,60],[165,110],[150,190],[190,240],[225,270],[150,255],[105,300],[75,275],[90,235],[20,240],[55,200],[65,120],[0,90]]],
  ["Mossy Boulder","A giant's stepping stone, now claimed by moss.",[[730,165],[760,110],[800,82],[850,75],[900,95],[935,135],[950,180],[910,200],[830,195],[770,185]]],
  ["Pine Tree","A towering pine with a crown fit for a forest king.",[[0,420],[55,460],[95,520],[75,540],[125,600],[105,615],[165,670],[135,690],[75,710],[65,755],[20,780],[0,765]]],
  ["Forest Boulder","A sturdy resting place for a weary traveler.",[[75,780],[95,740],[135,710],[185,710],[230,735],[265,775],[270,815],[230,840],[150,835],[100,815]]],
  ["Mossy Boulder","Tiny kingdoms of moss flourish on this stone.",[[970,880],[1000,840],[1040,810],[1100,810],[1150,835],[1190,880],[1180,920],[1100,925],[1020,910]]]],
  21:[
  ["Ancient Archway","Forgotten runes shimmer faintly. Whatever magic once opened this arch has long since fallen silent.",[[1210,290],[1220,130],[1240,85],[1280,48],[1320,35],[1370,45],[1410,75],[1450,125],[1470,170],[1450,305],[1400,325],[1360,305],[1370,180],[1350,120],[1320,110],[1290,140],[1290,270],[1260,300]]],
  ["Glowing Crystals","Blue crystals sparkle like captured starlight.",[[1150,280],[1170,235],[1180,190],[1200,205],[1220,260],[1230,300],[1190,310]]],
  ["Rune Stone","A mysterious blue symbol glows upon the weathered stone.",[[185,555],[205,535],[270,530],[305,550],[305,650],[320,675],[280,695],[205,685],[185,660]]],
  ["Sword in Stone","An ancient blade rests in stone. Your own trusty sword will serve you well.",[[250,770],[270,720],[320,700],[350,720],[400,650],[420,620],[440,630],[425,670],[440,690],[425,705],[400,700],[380,755],[420,780],[430,800],[350,810],[280,795]]],
  ["Fallen Log","A mossy old log, home to a kingdom of tiny woodland creatures.",[[1060,780],[1080,750],[1130,730],[1210,750],[1300,790],[1340,820],[1335,860],[1300,890],[1230,870],[1140,830],[1070,810]]],
  ["Ancient Tree","This old tree has stood guard over the ruins for centuries.",[[760,0],[1040,0],[1010,90],[940,130],[935,175],[970,215],[930,230],[900,210],[865,235],[830,220],[855,185],[850,130],[790,100]]]
  ]};
  for(const n of [4,5,9,10,14,15,16,17,19,20,21,22,23,24,25])for(const [name,description,outline] of lateScenery[n])panels[n-1].objects.push({name,outline,highlight:{points:outline},edgeRange:95,actions:[{label:"EXAMINE",run:()=>description}]});
  let roseStarted=false,roseDone=false,roseWarning=-Infinity;
  const roseCollected=new Set();
  const roseNames=["Sunpetal","Golden Starbloom","Honeybell","Dawnblossom","Amber Rose"];
  const roseDescriptions=["Its golden petals hold the warmth of a summer sunrise.","Tiny star-shaped blossoms remember the paths of the heavens.","Sweet as honey, this flower calls friendly woodland spirits.","A bright blossom said to reveal trails hidden by magic.","Its amber petals resist even the darkest enchantments."];
  const roseScale=p=>p.map(([x,y])=>[x*WORLD_W/1440,y*WORLD_H/846]);
  const familyOutline=roseScale([[160,207],[164,187],[190,180],[179,130],[203,131],[226,151],[249,107],[260,108],[260,165],[279,175],[279,90],[294,88],[320,119],[343,85],[350,91],[345,146],[374,165],[381,188],[369,202],[337,207],[310,202],[300,216],[267,217],[251,205],[239,222],[205,225],[178,219]]);
  function roseTalk(){
    if(roseDone)return "May the Golden Rose Compass guide your paws safely through the forest!";
    if(!roseStarted){roseStarted=true;gameState.quest="Collect Golden Flowers 0/5";return ["Hello again, brave knight! Evil magic has twisted the paths ahead. Even the wisest travelers lose their way.","Bring us five different golden flowers from these nearby clearings. We can weave their magic into a Golden Rose Compass.","With the compass, no dark enchantment can lead you astray!"];}
    if(roseCollected.size<5)return "You have found "+roseCollected.size+" of the five golden flowers. Keep searching the nearby forest!";
    roseDone=true;gameState.inventory=gameState.inventory.filter(x=>!roseNames.includes(x));gameState.inventory.push("Golden Rose Compass");gameState.quest="Follow Compass Arrow";
    return ["Wonderful! All five flowers are here. Their magic will guide you through the enchanted forest.","When the forest deceives your eyes, trust the golden light. Follow its arrow, brave knight, for forgotten stones may open paths unseen."];
  }
  panels[15].objects.unshift({name:"Fox Family",outline:familyOutline,highlight:{points:familyOutline},edgeRange:125,actions:[{label:"EXAMINE",run:()=>"Three fennec foxes huddle beneath the old oak. Their keen ears and ancient woodland wisdom make them excellent guides."},{label:"TALK",run:roseTalk}]});
  const roseSpots=[
    [16,0,981,201,20,20],[16,1,825,582,24,20],
    [17,2,440,671,46,30],[17,3,876,642,52,29],
    [21,4,870,209,49,30],
    [18,0,501,87,52,34],[18,4,930,550,53,35],[18,2,802,737,58,37]
  ];
  for(const [panel,i,x,y,rx,ry] of roseSpots){
    const outline=roseScale(Array.from({length:12},(_,j)=>[x+Math.cos(j*Math.PI/6)*rx,y+Math.sin(j*Math.PI/6)*ry]));
    panels[panel-1].objects.unshift({name:roseNames[i],outline,highlight:{points:outline},edgeRange:150,visibleWhen:()=>!roseCollected.has(i),actions:[{label:"EXAMINE",run:()=>roseDescriptions[i]},{label:"COLLECT",when:()=>roseStarted&&!roseDone&&!roseCollected.has(i),run:()=>{roseCollected.add(i);gameState.inventory.push(roseNames[i]);gameState.quest=roseCollected.size===5?"Return to Fox Family":"Collect Golden Flowers "+roseCollected.size+"/5";return "You carefully gather the magical blossom.";}}]});
  }
  let rosePortalUsed=false;
  function enterRoseArch(){
    if(!gameState.inventory.includes("Golden Rose Compass"))return "The ancient stones are silent. Perhaps a little woodland magic could awaken them.";
    const from=gameState.panel,to=({21:22,22:21,24:19,19:24})[from],ox=hero.x,oy=hero.y;
    gameState.panel=to;
    const arch=panels[to-1].objects.find(o=>o.name==="Ancient Archway");
    const anchor=({21:[1330,365],22:[1050,285],24:[1330,350],19:[1260,370]})[to];
    const candidates=[];for(let y=45;y<WORLD_H-45;y+=8)for(let x=45;x<WORLD_W-45;x+=8)candidates.push([x,y]);
    candidates.sort((a,b)=>Math.hypot(a[0]-anchor[0],a[1]-anchor[1])-Math.hypot(b[0]-anchor[0],b[1]-anchor[1]));
    const spot=candidates.find(([x,y])=>!polygonBlocks(x,y,arch.outline,32)&&[[0,0],[-20,0],[20,0],[0,-20],[0,20]].every(([dx,dy])=>!isSolid(x+dx,y+dy)));
    if(!spot){gameState.panel=from;hero.x=ox;hero.y=oy;return "The passage is obstructed.";}
    [hero.x,hero.y]=spot;facing="south";rosePortalUsed=true;
    if(from===24&&to===19){
      gameState.inventory=gameState.inventory.filter(item=>item!=="Golden Rose Compass");
      gameState.quest="Continue your adventure";
      roseArrow.style.display="none";refreshUI();closePopup();
      return ["The Golden Rose Compass has exhausted its magical energy. It disintegrates into a shimmering cloud of golden dust."];
    }
    gameState.quest="Follow Compass Arrow";refreshUI();closePopup();return null;
  }
  for(const n of [21,22,24,19]){
    const arch=panels[n-1].objects.find(o=>o.name==="Ancient Archway");
    if(arch){
      // Bridge the inner arch cutout for interaction only; preserve stone collision.
      const p=arch.outline;
      const cuts={19:[12,18],24:[12,17],22:[13,20],21:[10,16]};
      const [a,b]=cuts[n];
      const full=p.filter((_,i)=>i<a||i>b);
      arch.outline=full;arch.highlight={...arch.highlight,points:full};
      arch.edgeRange=n===24?430: n===19?260:170;arch.actions.push({label:"ENTER",run:enterRoseArch});
    }
  }
  const roseArrow=document.createElement("span");
  roseArrow.textContent="➤";roseArrow.setAttribute("aria-hidden","true");
  roseArrow.style.cssText="position:absolute;left:50%;top:50%;font-size:32px;line-height:1;color:#ffc52b;text-shadow:0 0 3px #8b5500,0 0 8px #ffda55;pointer-events:none;display:none;z-index:2;";
  document.querySelector(".compass")?.appendChild(roseArrow);
  function drawRoseArrow(){
    if(!gameState.inventory.includes("Golden Rose Compass")){roseArrow.style.display="none";return;}
    const n=gameState.panel;
    const angles={16:90,17:180,18:180,22:0,23:0,19:-90};
    if(n===21||n===24){
      const arch=panels[n-1].objects.find(o=>o.name==="Ancient Archway");
      const points=arch?.highlight?.points||arch?.outline;
      if(points?.length){
        const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
        const x=(Math.min(...xs)+Math.max(...xs))/2,y=(Math.min(...ys)+Math.max(...ys))/2;
        angles[n]=Math.atan2((y-hero.y)*canvas.height/WORLD_H,(x-hero.x)*canvas.width/WORLD_W)*180/Math.PI;
      }
    }
    if(!(n in angles)){roseArrow.style.display="none";return;}
    roseArrow.style.display="block";roseArrow.style.transform="translate(-50%,-50%) rotate("+angles[n]+"deg)";
    roseArrow.style.opacity=String(.8+.2*Math.sin(elapsed*4));
  }
  let inMageHut=false,mageReturn=null;
  const mageArt=new Image();mageArt.src=new URL("art/team3_mage_hut_interior.webp",document.currentScript.src).href;
  const mageObjects=[];
  const mageFurniture=[["Fireplace","A cheerful enchanted fire crackles in the hearth.",[[386,358],[678,358],[678,607],[386,607]]],["Writing Desk","An unfinished spell lies open beside a quill.",[[703,429],[1004,429],[1004,575],[703,575]]],["Bookshelf","Centuries of magical wisdom fill these shelves.",[[1201,182],[1460,182],[1460,499],[1201,499]]],["Treasure Chest","A sturdy chest with a golden lock.",[[1156,454],[1332,454],[1332,615],[1156,615]]],["Potion Table","Colorful brews bubble with mysterious promise.",[[1240,756],[1303,716],[1502,706],[1575,755],[1575,854],[1530,917],[1258,911]]],["Barrel","It smells faintly of herbs and old oak.",[[0,688],[153,688],[153,880],[0,880]]],["Crystal Ball","Swirling violet light dances inside the enchanted glass.",[[916,342],[991,342],[991,450],[916,450]]],["Bed","Even a wizard needs a good night's rest.",[[61,501],[125,463],[238,460],[264,507],[263,542],[397,558],[451,593],[451,694],[288,740],[68,688]]],["Bedside Table","A lantern keeps the darkness at bay.",[[283,492],[433,492],[433,581],[283,581]]],["Supply Sack","A sack of mysterious spell ingredients.",[[1309,504],[1420,504],[1420,630],[1309,630]]],["Wooden Crate","A crate of magical odds and ends.",[[1426,508],[1576,508],[1576,642],[1426,642]]],["Potted Plant","A vigorous plant thrives on stray magic.",[[130,740],[331,740],[331,905],[130,905]]]];
  for(const [name,description,outline] of mageFurniture)mageObjects.push({name,outline,highlight:{points:outline},edgeRange:110,actions:[{label:"EXAMINE",run:()=>description}]});
  const mageExit=[[691,881],[941,881],[972,960],[657,960]];
  function leaveMage(){inMageHut=false;[hero.x,hero.y]=mageReturn;facing="south";closePopup();return null;}
  mageObjects.push({name:"Exit",outline:mageExit,highlight:{points:mageExit},edgeRange:90,actions:[{label:"EXAMINE",run:()=>"The doorway leads back to the woodland trail."},{label:"EXIT",run:leaveMage}]});
  panels[8].objects.find(o=>o.name==="Wizard's Hut").actions.push({label:"ENTER",run:()=>{if(!mageArt.naturalWidth)return "The hut is not ready yet.";mageReturn=[hero.x,hero.y];inMageHut=true;hero.x=816;hero.y=815;facing="north";closePopup();return null;}});
  function mageBlocked(x,y){return x<45||x>1580||y<490||y>880||polygonBlocks(x,y,[[770,575],[850,575],[850,630],[770,630]],16)||mageFurniture.some(o=>o[0]!=="Crystal Ball"&&polygonBlocks(x,y,o[2],18));}
  const wizardSprites={north:{},south:{},west:{},east:{}};
  async function loadWizardSprites(){
 const response=await fetch('./assets/team3_wizard_sprites_v1.zip',{cache:'no-store'});
 if(!response.ok)throw Error('Hero attack ZIP unavailable');
 const bytes=await response.arrayBuffer(),view=new DataView(bytes);
 let end=bytes.byteLength-22;
 while(end>=0&&view.getUint32(end,true)!==0x06054b50)end--;
 if(end<0)throw Error('Invalid attack ZIP');
 let pos=view.getUint32(end+16,true);
 const count=view.getUint16(end+10,true),dirs={forward:'south',back:'north',left:'west',right:'east'};
 for(let i=0;i<count;i++){
  if(view.getUint32(pos,true)!==0x02014b50)throw Error('Invalid ZIP directory');
  const method=view.getUint16(pos+10,true),size=view.getUint32(pos+20,true),n=view.getUint16(pos+28,true),extra=view.getUint16(pos+30,true),comment=view.getUint16(pos+32,true),offset=view.getUint32(pos+42,true);
  const name=new TextDecoder().decode(new Uint8Array(bytes,pos+46,n));pos+=46+n+extra+comment;
  const match=name.match(/team3_wizard_(forward|back|left|right)_(0[1-4])\.png$/);
  if(!match)continue;
  const start=offset+30+view.getUint16(offset+26,true)+view.getUint16(offset+28,true);
  let blob=new Blob([new Uint8Array(bytes,start,size)]);
  if(method===8)blob=await new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
  else if(method!==0)continue;
  const url=URL.createObjectURL(new Blob([blob],{type:'image/png'}));
  const img=new Image();img.src=url;await img.decode();URL.revokeObjectURL(url);
  wizardSprites[dirs[match[1]]][match[2]]=img;
 }
}


  loadWizardSprites().catch(e=>console.warn("Wizard sprites:",e));
  let mageSearchWarning=-Infinity;
  let wizardStarted=false,wizardDone=false,wizardCrystal=false;
  const elderSources=new Set();
  function wizardQuest(){gameState.quest=elderSources.size===3&&wizardCrystal?"Return to Wizard":"Elder Wood "+elderSources.size+"/3\nPure Crystal "+Number(wizardCrystal)+"/1";}
  let wizardCraftAt=-Infinity;
  function wizardTalk(){
    if(wizardDone)return "May the lightning guide your courage, young knight!";
    if(!wizardStarted){wizardStarted=true;wizardQuest();return ["The road ahead is treacherous, young knight. Your sword alone will not be enough.","A Talking Tree Monster lurks ahead. I can craft a Lightning Wand to help you defeat it.","Bring me three shards of elder wood and one pure crystal. With these, I can harness the power of the storm."]; }
    if(elderSources.size<3||!wizardCrystal)return "The wand still needs "+(3-elderSources.size)+" elder wood shard(s) and "+Number(!wizardCrystal)+" pure crystal.";
    wizardCraftAt=performance.now();wizardDone=true;gameState.inventory=gameState.inventory.filter(x=>x!=="Elder Wood Shard"&&x!=="Pure Crystal");gameState.inventory.push("Lightning Wand");gameState.quest="Continue your adventure";return ["Excellent! Elder wood to channel the storm, and pure crystal to focus its power.","Behold! I bind the storm within the elder wood.","Take this Lightning Wand. It draws its lightning power from nearby crystal clusters.","Its magic will be vital against the Talking Tree Monster!"];
  }
  for(const [n,name] of [[9,"Ancient Tree"],[4,"Tree Stump"],[5,"Tree Stump"],[4,"Crystal Cluster"],[5,"Crystal Cluster"]]){
    const o=panels[n-1].objects.find(o=>o.name===name),wood=name!=="Crystal Cluster";
    if(!o)throw Error("Missing wizard ingredient");
    o.actions.push({label:"COLLECT",when:()=>wizardStarted&&!wizardDone&&(wood?!elderSources.has(n):!wizardCrystal),run:()=>{if(wood){elderSources.add(n);gameState.inventory.push("Elder Wood Shard");}else{wizardCrystal=true;gameState.inventory.push("Pure Crystal");}wizardQuest();return wood?"You gather a loose shard of ancient elder wood.":"You carefully select a crystal of remarkable purity.";}});
  }
  const wizardOutline=[[755,470],[865,470],[885,640],[745,640]];
  mageObjects.unshift({name:"Wizard",outline:wizardOutline,highlight:{points:wizardOutline},edgeRange:130,actions:[{label:"EXAMINE",run:()=>"An old mage whose robes seem to carry the scent of thunderstorms and dusty spellbooks."},{label:"TALK",run:wizardTalk}]});
  function drawWizardCraft(){
const t=(performance.now()-wizardCraftAt)/1000;if(t<0||t>3.2)return;
ctx.save();ctx.globalCompositeOperation="screen";const x=765,y=555,a=Math.sin(Math.PI*t/3.2);
const g=ctx.createRadialGradient(x,y,2,x,y,110);g.addColorStop(0,"rgba(220,250,255,"+a*.85+")");g.addColorStop(1,"rgba(90,150,255,0)");ctx.fillStyle=g;ctx.fillRect(x-110,y-110,220,220);
ctx.strokeStyle="#c4f5ff";ctx.shadowColor="#66aaff";ctx.shadowBlur=15;ctx.lineWidth=3;ctx.globalAlpha=a;
for(let i=0;i<7;i++){const angle=i*Math.PI*2/7+t*2;ctx.beginPath();ctx.moveTo(x,y);for(let j=1;j<=5;j++){const d=j*15;ctx.lineTo(x+Math.cos(angle)*d+Math.sin(t*30+j*7+i)*9,y+Math.sin(angle)*d);}ctx.stroke();}
ctx.restore();
}
  function drawWizard(){if(!inMageHut)return;const frame=wizardSprites.south["01"];if(frame){const h=170,w=h*frame.naturalWidth/frame.naturalHeight;ctx.drawImage(frame,810-w/2,470,w,h);}else{ctx.save();ctx.fillStyle="#69489b";ctx.beginPath();ctx.moveTo(810,475);ctx.lineTo(760,625);ctx.lineTo(860,625);ctx.closePath();ctx.fill();ctx.fillStyle="#f1d5a9";ctx.beginPath();ctx.arc(810,535,20,0,Math.PI*2);ctx.fill();ctx.restore();}}
  let inBunnyHome=true,hasSword=false,homeReturn=[535,315];
  const homeArt=new Image();homeArt.src=new URL("art/team3_bunny_house_interior.webp",document.currentScript.src).href;
  const homeObjects=[],homeSolids=[];
  function homeObject(name,description,outline,solid=true,actions=[]){
    homeObjects.push({name,outline,highlight:{points:outline},edgeRange:120,actions:[{label:"EXAMINE",run:()=>description},...actions]});if(solid)homeSolids.push(outline);
  }
  const boxPoly=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  homeObject("Sword Chest","A little chest at the foot of your bed, where you keep your most treasured adventuring gear.",[[306,703],[328,671],[402,651],[450,657],[487,690],[487,763],[376,802],[306,772]],true,[{label:"OPEN",when:()=>!hasSword,run:()=>{hasSword=true;gameState.inventory.push("Sword");gameState.quest="Explore the Forest";return "Your trusty sword! No knight should leave home without it.";}}]);
  homeObject("Bed","A cozy bed fit for a knight who dreams of heroic deeds and enormous carrots.",[[33,493],[102,461],[226,450],[260,493],[260,533],[396,555],[481,595],[475,652],[306,697],[294,776],[247,789],[40,716]]);
  homeObject("Bedside Table","A warm lantern keeps the monsters under the bed at bay.",[[276,476],[430,476],[430,567],[276,567]]);
  homeObject("Bookshelf","Tales of brave rabbits and faraway kingdoms fill these shelves.",[[1285,161],[1478,161],[1478,567],[1285,567]]);
  homeObject("Writing Table","A quiet spot for planning your next grand adventure.",[[659,397],[996,397],[996,518],[659,518]]);
  homeObject("Large Chest","Winter blankets and spare tunics, neatly packed away.",[[1141,434],[1171,400],[1251,407],[1311,432],[1317,507],[1283,551],[1141,525]],true,[{label:"OPEN",run:()=>["Nothing but spare blankets and tunics."]}]);
  homeObject("Supply Sack","A sack of provisions for a hungry traveler.",[[1290,459],[1381,459],[1381,566],[1290,566]],true,[{label:"OPEN",run:()=>["Dried herbs and travel snacks."]}]);
  homeObject("Reading Table","A candle illuminates a stack of favorite stories.",[[1285,697],[1347,665],[1545,651],[1630,698],[1630,814],[1483,864],[1307,829]]);
  homeObject("Fireplace","A merry fire keeps your little home warm.",[[390,334],[636,334],[636,538],[390,538]]);
  homeObject("Crystal Ball","A violet glow swirls inside the glass.",[[903,295],[977,295],[977,401],[903,401]],false);
  homeObject("Exit","The woodland trail awaits beyond your doorstep.",[[699,852],[933,852],[970,960],[665,960]],false,[{label:"EXIT",run:()=>{if(!hasSword)return ["I should find my trusty sword before leaving home."];inBunnyHome=false;[hero.x,hero.y]=homeReturn;facing="south";return null;}}]);
  panels[0].objects.find(o=>o.name==="Home").actions.push({label:"ENTER",run:()=>{homeReturn=[hero.x,hero.y];inBunnyHome=true;hero.x=815;hero.y=780;facing="north";return null;}});
  function homeBlocked(x,y){return x<65||x>1560||y<490||y>880||homeSolids.some(p=>polygonBlocks(x,y,p,22));}
  function drawHomeLights(t){
    ctx.save();ctx.globalCompositeOperation="screen";
    for(const [x,y,r] of [[647,147,78],[992,147,78],[352,442,65],[1455,611,48],[515,435,75]]){
      const f=.8+.12*Math.sin(t*5+x)+.08*Math.sin(t*11+y),g=ctx.createRadialGradient(x,y,3,x,y,r*f);
      g.addColorStop(0,"rgba(255,211,85,0.35)");g.addColorStop(.45,"rgba(255,153,40,0.13)");g.addColorStop(1,"rgba(255,120,20,0)");ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<5;i++){const p=(t*.8+i/5)%1;ctx.globalAlpha=.55*Math.sin(Math.PI*p);ctx.fillStyle="#ffd98b";ctx.beginPath();ctx.ellipse(1455+Math.sin(t*5+i)*4,611-p*38,1.5,3,0,0,Math.PI*2);ctx.fill();}
    ctx.restore();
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
  let protectedPopup=false;
  function closePopup() {
    if(carrotCollected&&!treeSpeechDone&&gameState.panel===25&&modal.classList.contains("open")){if(treeSpeechPage<0&&!treeApproaching){beginTreeApproach();}return;}
    modal.classList.remove("open");
    protectedPopup=false;
    activeObject = null;
    keys.clear();
  }
  function showItemReward(copy,items) {
    protectedPopup=true;
    modalCopy.textContent=copy;
    for(const item of items){
      const reward=document.createElement("div");
      reward.textContent="YOU GOT "+(/^[aeiou]/i.test(item)?"AN ":"A ")+item.toUpperCase()+"!";
      reward.style.cssText="margin-top:18px;font-weight:900;font-size:1.12em;color:#30483d;letter-spacing:.02em";
      modalCopy.appendChild(reward);
    }
    const ok=document.createElement("button");
    ok.textContent="OK";
    ok.addEventListener("click",closePopup);
    modalButtons.replaceChildren(ok);
  }
  function openPopup(o) {
    protectedPopup=!!o.protected;
    activeObject = o;
    modalTitle.textContent = o.name || "";
    modalCopy.style.paddingRight="30px";
    modalCopy.textContent = "";
    modalButtons.replaceChildren();
    const actions = (o.actions || []).filter(a => !a.when || a.when(gameState));
    for (const action of actions) {
      const button = document.createElement("button");
      button.textContent = action.label;
      if (action.secondary || action.label === "EXAMINE" || action.label === "TALK") button.classList.add("secondary");
      button.addEventListener("click", () => {
        const before=gameState.inventory.slice();
        const result = action.run?.(gameState, o);
        if(action.label==="USE DETECT INVISIBILITY POTION")return;
        const remaining=before.slice();
        const acquired=gameState.inventory.filter(item=>{const i=remaining.indexOf(item);if(i<0)return true;remaining.splice(i,1);return false;});
        modalCopy.textContent = typeof result === "string" ? result : "";
        refreshUI();
        if(Array.isArray(result)){
          protectedPopup=true;
          let page=0;
          const show=()=>{
            if(page===result.length-1&&acquired.length){showItemReward(result[page],acquired);return;}
            modalCopy.textContent=result[page];
            const next=document.createElement("button");next.textContent=page<result.length-1?"NEXT":"OK";next.classList.add("secondary");
            next.addEventListener("click",()=>{if(page<result.length-1){page++;show();}else closePopup();});modalButtons.replaceChildren(next);
          };show();
        }
        else if(acquired.length)showItemReward(typeof result==="string"?result:"",acquired);
        else if (result === null) closePopup();
        else if ((action.label === "EXAMINE" || action.label === "TALK") && typeof result === "string") {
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
    questText.style.whiteSpace="pre-line";
    if(controlsText)controlsText.textContent=hasSword?"Move: WASD / Arrow Keys | Attack: Right-click / Spacebar":"Move: WASD / Arrow Keys";
    const counts=new Map();
    for(const item of gameState.inventory){
      const label=roseNames.includes(item)?"Golden Flower":item==="Elder Wood Shard"?"Elder Wood":item;
      counts.set(label,(counts.get(label)||0)+1);
    }
    if(controlsText&&gameState.inventory.includes("Lightning Wand"))controlsText.textContent+=" | Wand: F";
    itemsText.textContent=Array.from(counts,([label,count])=>count>1?label+" x"+count:label).join(", ")||"Empty";

  }
  canvas.addEventListener("pointerdown", event => {
    if(event.button===2){event.preventDefault();swingSword();return;}
    if (modal.classList.contains("open")) return;
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * WORLD_W / bounds.width;
    const y = (event.clientY - bounds.top) * WORLD_H / bounds.height;
    const object = visibleObjects().find(o => near(o) && hit(o, x, y));
    if (object) {openPopup(object);if(ftueStage===2&&object.highlight&&modal.classList.contains("open"))showFtue(3);}
  });
  document.addEventListener("contextmenu",e=>e.preventDefault(),true);
  modal.addEventListener("pointerdown", event => { if (event.target === modal && !protectedPopup) closePopup(); });
  document.querySelector("#modal-close").addEventListener("click", closePopup);
  document.addEventListener("keydown", event => {
    if(endingStarted){event.preventDefault();return;}
    if(event.key.toLowerCase()==="f"&&wandHere()){event.preventDefault();if(!event.repeat)wandFire();return;}
    if(wandWaiting||wandShot){event.preventDefault();return;}
    if (event.key === "Escape" && !protectedPopup) closePopup();
    if(protectedPopup&&modal.classList.contains("open")&&(event.code==="Space"||event.key==="Enter")){event.preventDefault();return;}
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key.startsWith("Arrow")) event.preventDefault();
    if(event.code==="Space"||key===" "||key==="Spacebar"){if(!modal.classList.contains("open")&&!event.target?.closest?.("button,input,select,textarea")){event.preventDefault();if(!event.repeat)swingSword();}return;}
    if (!modal.classList.contains("open")) keys.add(key);
  });
  document.addEventListener("keyup", event => keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key));
  window.addEventListener("blur", () => keys.clear());
  document.querySelectorAll(".touch button").forEach(button => {
    const key = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" }[button.dataset.dir];
    button.addEventListener("pointerdown", event => { event.preventDefault(); if (!modal.classList.contains("open")) keys.add(key); button.setPointerCapture(event.pointerId); });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) button.addEventListener(type, () => keys.delete(key));
  });
  function drawPanelOneRiver(time){
    if(gameState.panel!==1)return;
    ctx.save();ctx.scale(WORLD_W/1442,WORLD_H/843);
    // Trace visible water separately on either side of the bridge.
    const banks=[[[0,628],[45,640],[115,642],[150,660],[235,674],[310,691],[390,702],[430,694],[520,708],[605,719],[615,776],[555,786],[510,780],[460,770],[400,782],[350,780],[310,780],[250,779],[205,770],[165,744],[120,730],[75,690],[0,681]],[[960,726],[1000,738],[1080,742],[1150,750],[1220,751],[1300,746],[1370,724],[1442,698],[1442,746],[1390,754],[1350,779],[1300,802],[1240,818],[1180,818],[1130,806],[1080,797],[1020,794],[970,803],[914,800],[920,766]]];
    ctx.beginPath();for(const poly of banks){poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();}
    // Exclude the exposed midstream stones from the water mask.
    for(const [x,y,rx,ry] of [[298,754,45,25],[106,669,16,8],[507,727,13,6],[1325,762,23,12]]){ctx.moveTo(x+rx,y);ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);}
    ctx.clip("evenodd");ctx.lineCap="round";
    const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
    for(let i=0;i<95;i++){
      const p=(time*(.045+hash(i+100)*.035)+hash(i+200))%1,x=p*1500-30,y=640+hash(i+300)*185;
      const len=12+hash(i+400)*39;
      ctx.globalAlpha=Math.sin(Math.PI*p)*(.18+hash(i+500)*.25);
      ctx.strokeStyle=i%3?"#c0f3ff":"#ffffff";ctx.lineWidth=1.2+hash(i+600)*1.8;
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+len*.5,y+3*Math.sin(time+i),x+len,y+2);ctx.stroke();
    }
    for(const [x,y,rx,ry] of [[298,754,45,25],[106,669,16,8],[507,727,13,6],[1325,762,23,12],[190,655,45,20],[565,705,39,17],[1145,730,40,17],[1300,727,48,20]]){
      for(let j=0;j<3;j++){const p=(time*.65+j/3)%1;ctx.globalAlpha=.55*(1-p);ctx.strokeStyle="#e0faff";ctx.lineWidth=1.7;ctx.beginPath();ctx.ellipse(x+p*12,y,rx+4+p*24,ry+3+p*10,0,.05,Math.PI*1.85);ctx.stroke();}
    }
    ctx.restore();
  }
  function drawPanelElevenFlowerGlows(time){
    if(gameState.panel!==11)return;
    ctx.save();ctx.scale(WORLD_W/1443,WORLD_H/847);ctx.globalCompositeOperation="screen";
    const flowers=[[[535,170],[566,154],[598,170]],[[1041,233],[1073,216],[1105,233]],[[1227,361],[1252,349],[1278,361]],[[419,490],[451,474],[482,490]]];
    flowers.forEach((bulbs,j)=>{
      bulbs.forEach(([x,y],i)=>{
        const phase=time*2.5+j*1.7+i*.65,f=.75+.25*Math.sin(phase),r=27*f+12;
        const g=ctx.createRadialGradient(x,y,2,x,y,r);
        g.addColorStop(0,"rgba(255,248,155,"+(.48*f)+")");g.addColorStop(.35,"rgba(255,205,45,"+(.24*f)+")");g.addColorStop(1,"rgba(255,180,20,0)");
        ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
      });
      const [x,y]=bulbs[1];
      for(let i=0;i<9;i++){
        const p=(time*.42+i/9+j*.17)%1,px=x+Math.sin(i*2.4+p*5)*38,py=y+24-p*65;
        ctx.globalAlpha=Math.sin(Math.PI*p)*.72;ctx.fillStyle="#fff4a0";ctx.beginPath();ctx.arc(px,py,1.3+i%3*.45,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;
    });ctx.restore();
  }
  function drawPanelTwentyOneMagic(time){
    if(gameState.panel!==21)return;
    ctx.save();ctx.scale(WORLD_W/1440,WORLD_H/846);ctx.globalCompositeOperation="screen";
    for(const [x,y,rx,ry,phase] of [[224,555,28,35,0],[1054,211,27,45,1],[1037,235,20,28,2],[1320,243,25,43,3],[1300,265,19,24,4]]){
      const pulse=.78+.22*Math.sin(time*2.5+phase);
      ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
      const g=ctx.createRadialGradient(0,0,0,0,0,1.65);
      g.addColorStop(0,"rgba(130,245,255,"+(.40*pulse)+")");
      g.addColorStop(.45,"rgba(35,195,255,"+(.22*pulse)+")");
      g.addColorStop(1,"rgba(25,155,255,0)");
      ctx.fillStyle=g;ctx.fillRect(-1.65,-1.65,3.3,3.3);ctx.restore();
    }
    ctx.restore();
  }
  function drawPanelTwentyThreeMagic(time){
    if(gameState.panel!==23)return;
    ctx.save();ctx.scale(WORLD_W/1440,WORLD_H/846);ctx.globalCompositeOperation="screen";
    for(const [x,y,rx,ry,phase] of [[1205,229,24,32,0],[1230,616,23,43,1],[1204,632,15,26,2],[1258,640,17,29,3],[1270,657,12,18,4]]){
      const pulse=.78+.22*Math.sin(time*2.5+phase);
      ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
      const g=ctx.createRadialGradient(0,0,0,0,0,1.65);
      g.addColorStop(0,"rgba(130,245,255,"+(.40*pulse)+")");
      g.addColorStop(.45,"rgba(35,195,255,"+(.22*pulse)+")");
      g.addColorStop(1,"rgba(25,155,255,0)");
      ctx.fillStyle=g;ctx.fillRect(-1.65,-1.65,3.3,3.3);ctx.restore();
    }
    ctx.restore();
  }
  function drawPanelFourteenMagic(time){
    if(gameState.panel!==14)return;
    ctx.save();ctx.scale(WORLD_W/1440,WORLD_H/846);ctx.globalCompositeOperation="screen";
    for(const [x,y,rx,ry,phase] of [[292,381,23,34,0],[66,500,23,40,1],[42,518,15,27,2],[91,526,16,29,3],[112,542,10,15,4]]){
      const pulse=.78+.22*Math.sin(time*2.5+phase);
      ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
      const g=ctx.createRadialGradient(0,0,0,0,0,1.65);
      g.addColorStop(0,"rgba(130,245,255,"+(.40*pulse)+")");
      g.addColorStop(.45,"rgba(35,195,255,"+(.22*pulse)+")");
      g.addColorStop(1,"rgba(25,155,255,0)");
      ctx.fillStyle=g;ctx.fillRect(-1.65,-1.65,3.3,3.3);ctx.restore();
    }
    ctx.restore();
  }
  function drawPanelNineLights(time){
    if(gameState.panel!==9||inMageHut||inBunnyHome)return;
    ctx.save();ctx.scale(WORLD_W/1440,WORLD_H/846);ctx.globalCompositeOperation="screen";
    for(const [x,y,rx,ry,phase] of [[889,292,33,45,0],[1199,299,48,46,1.7]]){
      const pulse=.85+.10*Math.sin(time*3.2+phase)+.05*Math.sin(time*8+phase);
      ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
      const g=ctx.createRadialGradient(0,0,0,0,0,1.65);
      g.addColorStop(0,"rgba(255,218,105,"+(.40*pulse)+")");
      g.addColorStop(.45,"rgba(255,160,45,"+(.22*pulse)+")");
      g.addColorStop(1,"rgba(255,130,20,0)");
      ctx.fillStyle=g;ctx.fillRect(-1.65,-1.65,3.3,3.3);ctx.restore();
    }
    ctx.restore();
  }
  function drawPanelFourteenWater(time){
    if(gameState.panel!==14)return;
    ctx.save();ctx.scale(WORLD_W/1443,WORLD_H/844);ctx.lineCap="round";
    const bank=[[1190,205],[1240,211],[1220,240],[1180,258],[1140,270],[1110,289],[1087,320],[1080,375],[1082,412],[1100,435],[1150,450],[1190,456],[1198,484],[1170,513],[1130,531],[1080,540],[1030,535],[980,534],[950,518],[944,493],[920,482],[880,481],[862,453],[870,430],[910,421],[950,409],[985,398],[1007,373],[1015,328],[1030,296],[1065,278],[1100,269],[1125,245],[1150,230]];
    const pads=[[965,464,43,15],[1004,494,20,9],[1105,501,51,17]];
    ctx.beginPath();bank.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
    for(const [x,y,rx,ry] of pads){ctx.moveTo(x+rx,y);ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);}
    ctx.clip("evenodd");
    const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
    for(let i=0;i<35;i++){const p=(time*.45+hash(i))%1,x=1120-p*95+hash(i+100)*55,y=250+p*160;ctx.globalAlpha=.36*Math.sin(Math.PI*p);ctx.strokeStyle="#d9faff";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4,y+13);ctx.stroke();}
    for(const [x,y,rx,ry] of [...pads,[1034,415,48,12],[901,423,22,10],[1144,447,36,13]]){
      for(let j=0;j<3;j++){const p=(time*.45+j/3+x*.001)%1;ctx.globalAlpha=.5*Math.sin(Math.PI*p);ctx.strokeStyle="#e0faff";ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(x,y,rx+4+p*23,ry+3+p*12,0,0,Math.PI*2);ctx.stroke();}
    }
    ctx.restore();
  }
  function drawPanelNineteenMagic(time){
    if(gameState.panel!==19)return;
    ctx.save();ctx.scale(WORLD_W/1440,WORLD_H/846);ctx.globalCompositeOperation="screen";
    for(const [x,y,rx,ry,phase] of [[920,267,19,32,0],[903,286,12,18,1],[936,287,12,19,2],[1249,272,19,34,3],[1228,288,12,20,4],[1270,291,13,19,5]]){
      const pulse=.78+.22*Math.sin(time*2.5+phase);
      ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
      const g=ctx.createRadialGradient(0,0,0,0,0,1.65);
      g.addColorStop(0,"rgba(130,245,255,"+(.40*pulse)+")");
      g.addColorStop(.45,"rgba(35,195,255,"+(.22*pulse)+")");
      g.addColorStop(1,"rgba(25,155,255,0)");
      ctx.fillStyle=g;ctx.fillRect(-1.65,-1.65,3.3,3.3);ctx.restore();
    }
    ctx.restore();
  }
  function drawPanelFourMagic(time){
    if(gameState.panel!==4)return;
    ctx.save();ctx.scale(WORLD_W/1440,WORLD_H/846);ctx.globalCompositeOperation="screen";
    for(const [x,y,rx,ry,phase] of [[200,430,20,38,0],[163,445,14,25,1],[235,434,14,24,2],[1355,174,20,36,3],[1325,195,14,24,4],[1381,177,12,21,5]]){
      const pulse=.78+.22*Math.sin(time*2.5+phase);
      ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
      const g=ctx.createRadialGradient(0,0,0,0,0,1.65);
      g.addColorStop(0,"rgba(130,245,255,"+(.40*pulse)+")");
      g.addColorStop(.45,"rgba(35,195,255,"+(.22*pulse)+")");
      g.addColorStop(1,"rgba(25,155,255,0)");
      ctx.fillStyle=g;ctx.fillRect(-1.65,-1.65,3.3,3.3);ctx.restore();
    }
    ctx.restore();
  }
  function drawPanelFiveMagic(time){
    if(gameState.panel!==5)return;
    ctx.save();ctx.scale(WORLD_W/1440,WORLD_H/846);ctx.globalCompositeOperation="screen";
    for(const [x,y,rx,ry,phase] of [[213,137,17,29,0],[187,166,13,23,1],[329,202,17,25,2],[132,706,18,35,3],[105,737,13,24,4],[153,721,10,17,5]]){
      const pulse=.78+.22*Math.sin(time*2.5+phase);
      ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
      const g=ctx.createRadialGradient(0,0,0,0,0,1.65);
      g.addColorStop(0,"rgba(130,245,255,"+(.40*pulse)+")");
      g.addColorStop(.45,"rgba(35,195,255,"+(.22*pulse)+")");
      g.addColorStop(1,"rgba(25,155,255,0)");
      ctx.fillStyle=g;ctx.fillRect(-1.65,-1.65,3.3,3.3);ctx.restore();
    }
    ctx.restore();
  }
  function drawPanelFiveWater(time){
    if(gameState.panel!==5)return;
    ctx.save();ctx.scale(WORLD_W/1438,WORLD_H/843);ctx.lineCap="round";
    const bank=[[426,151],[454,126],[500,115],[565,117],[606,132],[630,151],[690,161],[750,163],[810,151],[843,138],[850,114],[890,103],[903,118],[890,143],[917,157],[974,163],[1009,180],[1017,202],[1045,219],[1081,225],[1120,226],[1145,238],[1195,249],[1245,259],[1265,282],[1230,301],[1190,315],[1140,323],[1090,337],[1040,335],[1000,320],[974,304],[958,273],[960,244],[974,220],[950,197],[905,190],[850,194],[800,207],[750,210],[690,204],[630,209],[575,204],[520,215],[477,204],[450,187]];
    const pads=[[548,161,44,17],[1072,281,46,20]],rocks=[[919,216,35,23],[1090,212,31,20],[1280,263,27,24]];
    ctx.beginPath();bank.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
    for(const [x,y,rx,ry] of [...pads,...rocks]){ctx.moveTo(x+rx,y);ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);}
    ctx.clip("evenodd");
    const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
    for(let i=0;i<100;i++){const p=(time*(.05+hash(i+100)*.03)+hash(i))%1,x=430+p*850,y=145+Math.max(0,p-.55)*240+hash(i+200)*75,len=10+hash(i+300)*25;ctx.globalAlpha=.3*Math.sin(Math.PI*p);ctx.strokeStyle="#c0f3ff";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+len*.5,y+3,x+len,y+2);ctx.stroke();}
    for(let i=0;i<24;i++){const p=(time*1.4+hash(i+400))%1,x=850+hash(i+500)*39,y=119+p*39;ctx.globalAlpha=.45*Math.sin(Math.PI*p);ctx.strokeStyle="#d9faff";ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-2,y+8);ctx.stroke();}
    for(const [x,y,rx,ry] of [...pads,...rocks,[877,161,43,10],[1183,247,46,12]])for(let j=0;j<3;j++){const p=(time*.5+j/3+x*.001)%1;ctx.globalAlpha=.5*Math.sin(Math.PI*p);ctx.strokeStyle="#e0faff";ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(x,y,rx+4+p*22,ry+3+p*10,0,0,Math.PI*2);ctx.stroke();}
    ctx.restore();
  }
  function drawPanelFourWater(time){
    if(gameState.panel!==4)return;
    ctx.save();ctx.scale(WORLD_W/1440,WORLD_H/844);ctx.lineCap="round";
    const bank=[[290,0],[395,0],[425,35],[437,104],[463,135],[506,148],[552,164],[602,178],[650,177],[704,166],[760,150],[819,151],[876,166],[925,179],[968,180],[1000,202],[1060,214],[1130,241],[1050,247],[980,240],[920,232],[860,233],[810,229],[760,242],[704,245],[650,261],[600,272],[550,289],[500,295],[450,281],[410,261],[385,235],[360,213],[329,200],[309,173],[340,135],[345,94],[335,49],[320,22]];
    const pads=[[535,222,56,24],[456,244,25,12],[487,261,13,7],[818,193,55,22]];
    const rocks=[[660,211,29,15],[706,211,15,9]];
    ctx.beginPath();bank.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
    for(const [x,y,rx,ry] of [...pads,...rocks]){ctx.moveTo(x+rx,y);ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);}
    ctx.clip("evenodd");
    const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
    for(let i=0;i<80;i++){const p=(time*(.045+hash(i+100)*.035)+hash(i))%1,x=320+p*820,y=155+hash(i+200)*135,len=12+hash(i+300)*30;ctx.globalAlpha=.3*Math.sin(Math.PI*p);ctx.strokeStyle="#c0f3ff";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+len*.5,y+3,x+len,y);ctx.stroke();}
    for(let i=0;i<30;i++){const p=(time*1.2+hash(i+400))%1,x=345+hash(i+500)*80+p*8,y=22+p*125;ctx.globalAlpha=.42*Math.sin(Math.PI*p);ctx.strokeStyle="#d9faff";ctx.lineWidth=1.5+hash(i+600)*2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2,y+14);ctx.stroke();}
    for(const [x,y,rx,ry] of [...pads,...rocks,[397,159,65,17]])for(let j=0;j<3;j++){const p=(time*.5+j/3+x*.001)%1;ctx.globalAlpha=.5*Math.sin(Math.PI*p);ctx.strokeStyle="#e0faff";ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(x,y,rx+4+p*22,ry+3+p*10,0,0,Math.PI*2);ctx.stroke();}
    ctx.restore();
  }
  function drawPanelTwentyFourMagic(time){
    if(gameState.panel!==24)return;
    ctx.save();ctx.scale(WORLD_W/1440,WORLD_H/846);ctx.globalCompositeOperation="screen";
    for(const [x,y,rx,ry,phase] of [[171,614,24,42,0],[132,652,18,27,1],[207,631,14,22,2],[242,699,12,18,3],[114,678,10,14,4]]){
      const pulse=.78+.22*Math.sin(time*2.5+phase);
      ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
      const g=ctx.createRadialGradient(0,0,0,0,0,1.65);
      g.addColorStop(0,"rgba(130,245,255,"+(.40*pulse)+")");
      g.addColorStop(.45,"rgba(35,195,255,"+(.22*pulse)+")");
      g.addColorStop(1,"rgba(25,155,255,0)");
      ctx.fillStyle=g;ctx.fillRect(-1.65,-1.65,3.3,3.3);ctx.restore();
    }
    ctx.restore();
  }
  function drawPanelTwentyFourRiver(time){
    if(gameState.panel!==24)return;
    ctx.save();ctx.scale(WORLD_W/1440,WORLD_H/846);ctx.lineCap="round";
    const banks=[[1440,299],[1390,322],[1340,337],[1300,354],[1250,369],[1200,385],[1175,407],[1160,443],[1150,478],[1100,491],[1050,493],[1010,517],[960,535],[910,550],[870,575],[840,605],[820,635],[780,660],[730,680],[680,698],[625,720],[580,746],[520,759],[470,783],[410,813],[350,846],[680,846],[715,815],[750,790],[765,755],[785,723],[830,696],[900,691],[950,705],[985,677],[1005,649],[1030,622],[1070,604],[1100,574],[1140,550],[1200,540],[1240,525],[1260,480],[1290,444],[1330,418],[1380,395],[1440,382]];
    const pads=[[1345,391,29,13],[980,583,22,11],[970,625,45,19],[670,760,43,18]];
    ctx.beginPath();banks.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
    for(const [x,y,rx,ry] of [...pads,[1218,423,19,23]]){ctx.moveTo(x+rx,y);ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);}
    ctx.clip("evenodd");
    const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
    for(let i=0;i<130;i++){
      const p=(time*(.035+hash(i+100)*.035)+hash(i+200))%1,x=1470-p*1150,y=310+p*540+(hash(i+300)-.5)*170,len=12+hash(i+400)*30;
      ctx.globalAlpha=.28*Math.sin(Math.PI*p);ctx.strokeStyle="#c0f3ff";ctx.lineWidth=1.5;
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-len*.5,y+len*.2,x-len,y+len*.45);ctx.stroke();
    }
    for(const [x,y,rx,ry] of [...pads,[565,731,45,22],[768,644,36,18],[1000,506,28,14],[1167,493,25,10],[1220,510,29,12]]){
      for(let j=0;j<3;j++){const p=(time*.5+j/3+x*.001)%1;ctx.globalAlpha=.5*Math.sin(Math.PI*p);ctx.strokeStyle="#e0faff";ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(x,y,rx+4+p*22,ry+3+p*10,0,0,Math.PI*2);ctx.stroke();}
    }
    for(let i=0;i<24;i++){const p=(time*1.4+hash(i+700))%1,x=1177+hash(i+800)*101-p*17,y=410+hash(i+800)*27+p*76;ctx.globalAlpha=.42*Math.sin(Math.PI*p);ctx.strokeStyle="#d9faff";ctx.lineWidth=1.5+hash(i+900)*2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-3,y+12);ctx.stroke();}
    ctx.restore();
  }
  function drawPanelTwentyTwoMagic(time){
    if(gameState.panel!==22)return;
    ctx.save();ctx.scale(WORLD_W/1440,WORLD_H/846);ctx.globalCompositeOperation="screen";
    for(const [x,y,rx,ry,phase] of [[820,168,17,29,0],[832,186,15,23,1],[1045,176,18,30,2],[1031,194,15,23,3],[1060,199,14,20,4]]){
      const pulse=.78+.22*Math.sin(time*2.5+phase);
      ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
      const g=ctx.createRadialGradient(0,0,0,0,0,1.65);
      g.addColorStop(0,"rgba(130,245,255,"+(.40*pulse)+")");
      g.addColorStop(.45,"rgba(35,195,255,"+(.22*pulse)+")");
      g.addColorStop(1,"rgba(25,155,255,0)");
      ctx.fillStyle=g;ctx.fillRect(-1.65,-1.65,3.3,3.3);ctx.restore();
    }
    ctx.restore();
  }
  function drawPanelTwelvePond(time){
    if(gameState.panel!==12)return;
    ctx.save();ctx.scale(WORLD_W/1440,WORLD_H/846);
    const water=[[779,400],[801,376],[833,367],[878,367],[911,345],[969,350],[1008,319],[1045,315],[1091,312],[1128,326],[1160,350],[1200,355],[1208,385],[1235,402],[1255,409],[1240,438],[1212,457],[1170,472],[1120,481],[1080,488],[1040,479],[1010,467],[970,448],[935,462],[897,475],[860,462],[825,449],[790,430]];
    ctx.beginPath();water.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
    const pads=[[880,416,66,29],[936,375,24,11],[1133,368,43,18],[1175,433,44,19]];
    for(const [x,y,rx,ry] of pads){ctx.moveTo(x+rx,y);ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);}
    ctx.clip("evenodd");ctx.lineCap="round";
    pads.forEach(([x,y,rx,ry],j)=>{
      for(let i=0;i<3;i++){
        const p=(time*.36+j*.173+i/3)%1;
        ctx.strokeStyle="rgba(220,250,255,"+(.55*Math.sin(Math.PI*p))+")";
        ctx.lineWidth=1.6;
        ctx.beginPath();ctx.ellipse(x,y,rx+4+22*p,ry+3+12*p,0,.05,Math.PI*2-.05);ctx.stroke();
      }
    });ctx.restore();
  }
  function drawPanelEighteenPond(time){
    if(gameState.panel!==18)return;
    ctx.save();ctx.scale(WORLD_W/1440,WORLD_H/846);
    const water=[[950,665],[977,632],[1015,610],[1050,578],[1090,558],[1115,527],[1150,520],[1190,510],[1235,511],[1270,524],[1300,552],[1350,558],[1385,579],[1420,584],[1440,600],[1440,660],[1400,685],[1370,723],[1330,750],[1280,774],[1240,778],[1200,780],[1160,778],[1120,766],[1080,750],[1040,722],[1000,695]];
    ctx.beginPath();water.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
    const pads=[[1091,646,29,12],[1061,674,37,17],[1132,690,46,19],[1252,569,31,14],[1224,600,37,17],[1303,605,47,20],[1281,626,36,16]];
    for(const [x,y,rx,ry] of pads){ctx.moveTo(x+rx,y);ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);}
    ctx.clip("evenodd");ctx.lineCap="round";
    pads.forEach(([x,y,rx,ry],j)=>{
      for(let i=0;i<3;i++){
        const p=(time*.36+j*.173+i/3)%1;
        ctx.strokeStyle="rgba(220,250,255,"+(.55*Math.sin(Math.PI*p))+")";
        ctx.lineWidth=1.6;
        ctx.beginPath();ctx.ellipse(x,y,rx+4+22*p,ry+3+12*p,0,.05,Math.PI*2-.05);ctx.stroke();
      }
    });ctx.restore();
  }
  function drawOutdoorAmbient(time){
    const panel=gameState.panel,width=WORLD_W,height=WORLD_H;
    if(panel===25)return;
    const village=[1,6].includes(panel);
    const forest=!village;
    const peaceful=![11,20,24].includes(panel);
    const ambientHash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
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

const bubbleArt={normal:new Image(),shout:new Image()};
 bubbleArt.normal.src="../alpha-team-2-first-playable/assets/items/team2_speech_bubble.png";
 bubbleArt.shout.src="../alpha-team-2-first-playable/assets/items/team2_speech_bubble_shout.png";
 const comicFontLink=document.createElement("link");
 comicFontLink.rel="stylesheet";comicFontLink.href="https://fonts.googleapis.com/css2?family=Comic+Neue:wght@700&display=swap";document.head.append(comicFontLink);
 function comicBubble(words,x,y,tailX,tailY,forceShout=false){
   ctx.save();ctx.font='700 32px "Comic Neue", "Comic Sans MS", cursive';
   const im=bubbleArt[(forceShout||words==="FLUFFY PET!"||words==="HEY!"||words==="I'M HANGRY! FEED ME!"||words==="TO ATTENTION, SOLDIER!")?"shout":"normal"];
   const lines=[];let line="";
   for(const word of words.split(" ")){const next=line?line+" "+word:word;if(line&&ctx.measureText(next).width>490){lines.push(line);line=word;}else line=next;}if(line)lines.push(line);
   const shout=forceShout||words==="FLUFFY PET!"||words==="HEY!"||words==="I'M HANGRY! FEED ME!"||words==="TO ATTENTION, SOLDIER!";
   const w=Math.max(240,Math.max(...lines.map(l=>ctx.measureText(l).width))/(shout?0.58:0.66)+24),h=Math.max(shout?130:112,lines.length*36+84);
   const left=Math.max(12,Math.min(WORLD_W-w-12,tailX-w/2)),top=Math.max(8,Math.min(WORLD_H-h-22,tailY-h));
   if(im.complete&&im.naturalWidth){ctx.imageSmoothingEnabled=true;ctx.drawImage(im,left,top,w,h);}
   else{ctx.fillStyle="#fffaf1";ctx.strokeStyle="#503329";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(left+w*.45,top+h*.72);ctx.lineTo(left+w*.5,top+h);ctx.lineTo(left+w*.58,top+h*.72);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.roundRect(left,top,w,h*.78,24);ctx.fill();ctx.stroke();}
   ctx.fillStyle="#38251e";ctx.textAlign="center";ctx.textBaseline="middle";
   lines.forEach((l,i)=>ctx.fillText(l,left+w/2,top+h*(shout?.46:.43)+(i-(lines.length-1)/2)*36));
   ctx.restore();
 }

  let foxCallSeen=false,foxCallUntil=0;
  function drawFoxCall(){
    if(gameState.panel!==16||inBunnyHome||inMageHut||roseStarted)return;
    if(!foxCallSeen){foxCallSeen=true;foxCallUntil=performance.now()+2800;}
    if(performance.now()<foxCallUntil)comicBubble("Hey, over here!",435,90,465,110);
  }
  const treeSprites={north:{},south:{},west:{},east:{}};
  const treeMonster={x:820,y:780,direction:"north",animation:"idle",animationStart:0};
  async function loadTreeSprites(){
    try{
      const response=await fetch("./assets/team3_tree_monster_sprites_v1.zip");
      if(!response.ok)throw Error("Tree sprite ZIP unavailable");
      const bytes=await response.arrayBuffer(),view=new DataView(bytes);
      let end=bytes.byteLength-22;
      while(end>=0&&view.getUint32(end,true)!==0x06054b50)end--;
      if(end<0)throw Error("Invalid tree ZIP");
      let pos=view.getUint32(end+16,true);
      const count=view.getUint16(end+10,true),dirs={forward:"south",back:"north",left:"west",right:"east"};
      for(let i=0;i<count;i++){
        if(view.getUint32(pos,true)!==0x02014b50)throw Error("Invalid tree ZIP directory");
        const method=view.getUint16(pos+10,true),size=view.getUint32(pos+20,true),n=view.getUint16(pos+28,true),extra=view.getUint16(pos+30,true),comment=view.getUint16(pos+32,true),offset=view.getUint32(pos+42,true);
        const name=new TextDecoder().decode(new Uint8Array(bytes,pos+46,n)).split("/").pop();
        pos+=46+n+extra+comment;
        const m=name.match(/^team3_tree_(forward|back|left|right)_(idle|walk|slam_windup|slam_attack|acorn_barrage|charge_windup|charging|burning|defeated)_(0[1-4])\.png$/);
        if(!m)continue;
        const start=offset+30+view.getUint16(offset+26,true)+view.getUint16(offset+28,true);
        let blob=new Blob([new Uint8Array(bytes,start,size)]);
        if(method===8)blob=await new Response(blob.stream().pipeThrough(new DecompressionStream("deflate-raw"))).blob();
        else if(method!==0)continue;
        const img=await createImageBitmap(new Blob([blob],{type:"image/png"}));
        const poses=treeSprites[dirs[m[1]]];(poses[m[2]]||(poses[m[2]]=[]))[Number(m[3])-1]=img;
      }
    }catch(error){console.warn("Tree sprites:",error);}
  }

  const carrotArt=new Image();carrotArt.src="./assets/team3_golden_carrot.png";
  let carrotDrop=null,carrotCollected=false,treeSpeechDone=false,treeSpeechPage=-1,endingStarted=false,treeApproaching=false;
  const treeSpeech=[
    "Oh, my aching branches! I haven't felt this terrible in a hundred years!",
    "I was once an ordinary tree. Birds nested in my branches, and travelers rested beneath my leaves.",
    "An evil spell turned me into a monster. Thanks to you, young knight, I am finally free!",
    "Legend says the Golden Carrot can rid our world of all evil. But I'm afraid there may be an even greater evil out there.",
    "Keep that carrot safe, brave knight. Something tells me your adventure has only just begun!"
  ];
  function treeSpeechNext(){
    treeSpeechPage++;
    if(treeSpeechPage>=treeSpeech.length){treeSpeechDone=true;treeSpeechPage=-1;gameState.quest="Leave the forest";refreshUI();closePopup();return;}
    modalTitle.textContent="Talking Tree";modalCopy.textContent=treeSpeech[treeSpeechPage];
    const b=document.createElement("button");b.textContent=treeSpeechPage===treeSpeech.length-1?"OK":"NEXT";b.addEventListener("click",treeSpeechNext);modalButtons.replaceChildren(b);
  }
  function collectGoldenCarrot(){
    carrotCollected=true;gameState.inventory.push("Golden Carrot");gameState.quest="Listen to the Talking Tree";refreshUI();
    openPopup({name:"",protected:true,actions:[]});showItemReward("",["Golden Carrot"]);
    const b=modalButtons.querySelector("button");b.replaceWith(b.cloneNode(true));modalButtons.querySelector("button").addEventListener("click",beginTreeApproach);
  }
  function beginTreeApproach(){
    if(treeApproaching)return;
    treeApproaching=true;modal.classList.remove("open");activeObject=null;protectedPopup=false;keys.clear();
    treePhase("rising","idle",.8);
  }
  function drawGoldenCarrot(){
    if(gameState.panel!==25||!carrotDrop||carrotCollected)return;
    const p=Math.min(1,Math.max(0,(elapsed-carrotDrop.start-.55)/.85));
    const x=carrotDrop.x+(816-carrotDrop.x)*p,y=carrotDrop.y+(480-carrotDrop.y)*p-Math.sin(p*Math.PI)*150;
    ctx.save();ctx.translate(x,y);ctx.rotate((1-p)*Math.PI*2);ctx.shadowColor="#ffcf42";ctx.shadowBlur=22+Math.sin(elapsed*5)*8;
    if(carrotArt.naturalWidth)ctx.drawImage(carrotArt,-52,-52,104,104);ctx.restore();
  }
  const endingLines=["With courage and a little magic, the Bunny Knight broke the evil spell and earned the legendary Golden Carrot.","Peace returned to the enchanted forest, and its grateful inhabitants celebrated their brave new hero.","The Bunny Knight had become the hero they always dreamed of being. And beyond the forest, a whole world of adventure was waiting."];
  const endingArt=endingLines.map((_,i)=>{const img=new Image();img.src=new URL("art/team3_ending_cutscene_0"+(i+1)+".webp",document.currentScript.src).href;return img;});
  const endingReady=Promise.all(endingArt.map(img=>img.decode().catch(()=>{})));
  function startTreeEnding(){
    if(endingStarted)return;endingStarted=true;keys.clear();window.actionQuestMusic?.set('ending');window.actionQuestMusic?.hide();
    if(typeof ftue!=="undefined")ftue.style.visibility="hidden";
    const root=document.querySelector("#game");
    const cover=document.createElement("div");cover.style.cssText="position:absolute;inset:0;background:black;opacity:0;transition:opacity 1.6s ease;z-index:10000;display:flex;align-items:center;justify-content:center;pointer-events:auto";
    const title=document.createElement("div");title.textContent="To Be Continued...";title.style.cssText="color:white;font:700 clamp(24px,4vw,56px) Georgia,serif;opacity:0;transition:opacity 1.6s ease;text-align:center";
    cover.appendChild(title);root.appendChild(cover);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{cover.style.opacity="1";}));
    setTimeout(async()=>{
      await endingReady;
      const style=document.createElement("style");style.textContent="#ending-story-screen{position:absolute;inset:0;z-index:9999;background:linear-gradient(#172b42dd,#101d32),url('art/team3_cutscene_01.webp') center/cover;display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:0;transition:opacity .5s ease;container-type:inline-size}\n#ending-story-screen.visible{opacity:1}\n#ending-story-screen[hidden]{display:none}\n#ending-story-card{width:78%;padding:2%;border:3px solid #d6b878;border-radius:20px;background:linear-gradient(#fff9e8,#eee2c4);box-shadow:0 0 0 4px #234675,0 10px 30px #0008;text-align:center;transition:opacity .25s ease}\n#ending-story-card img{display:block;width:100%;aspect-ratio:2/1;object-fit:contain;border:3px solid #234675;border-radius:12px}\n#ending-story-narration{font:bold clamp(14px,2.5cqw,42px)/1.2 Georgia,serif;color:#17365e;margin:1.5% 0;min-height:2.4em;display:flex;align-items:center;justify-content:center}\n#ending-story-continue{font:700 clamp(10px,1.05cqw,18px) system-ui;color:#526582;margin:1% 0}\n#ending-story-screen{container-type:size}\n#ending-story-card{width:min(78cqw,132cqh);padding:2cqw}\n#ending-story-narration{font-size:clamp(12px,min(2.5cqw,4.1cqh),42px);height:3.6em;min-height:3.6em;margin:1.5% 0}\n#ending-story-continue{font-size:clamp(10px,min(1.05cqw,2cqh),18px)}\n#ending-story-screen.finishing{background:#000}\n";document.head.appendChild(style);
      const story=document.createElement("div");story.id="ending-story-screen";story.style.zIndex="10001";
      story.innerHTML='<div id="ending-story-card"><img id="ending-story-image" alt=""><div id="ending-story-narration"></div><div id="ending-story-continue">Click to Continue</div></div>';
      root.appendChild(story);
      const card=story.querySelector("#ending-story-card"),image=story.querySelector("#ending-story-image"),narration=story.querySelector("#ending-story-narration");
      let scene=0,busy=true;
      function render(){image.src=endingArt[scene].src;narration.textContent=endingLines[scene];}
      render();requestAnimationFrame(()=>requestAnimationFrame(()=>story.classList.add("visible")));setTimeout(()=>busy=false,700);
      story.addEventListener("click",e=>{
        e.preventDefault();e.stopImmediatePropagation();if(busy)return;busy=true;
        if(scene<endingLines.length-1){card.style.opacity="0";setTimeout(()=>{scene++;render();card.style.opacity="1";setTimeout(()=>busy=false,260);},260);return;}
        story.classList.add("finishing");card.style.opacity="0";
        setTimeout(()=>{story.remove();title.style.opacity="1";window.actionQuestMusic?.finish();},500);
      });
    },1750);
  }
  const treeFX={},treeAcorns=[],treeEffects=[],treeCrystals=[[260,420],[1290,465],[285,780],[1350,775]];
  Object.assign(treeMonster,{hp:300,playerHP:100,phase:"waiting",until:0,cycle:0,lastHit:-100,lastWand:-100});
  let treeMoving=false,treeWarning=-100,treeYell="",treeYellUntil=0,treeWeakYell=-100,treeHurtYell=-100;
  async function loadTreeFX(){
    try{
      const response=await fetch("./assets/team3_tree_monster_vfx_v1.zip");
      if(!response.ok)throw Error("Tree VFX ZIP unavailable");
      const bytes=await response.arrayBuffer(),v=new DataView(bytes);let e=bytes.byteLength-22;
      while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;
      if(e<0)throw Error("Invalid ZIP");
      let p=v.getUint32(e+16,true);
      for(let i=0;i<v.getUint16(e+10,true);i++){
        if(v.getUint32(p,true)!==0x02014b50)throw Error("Invalid directory");
        const method=v.getUint16(p+10,true),size=v.getUint32(p+20,true),n=v.getUint16(p+28,true),o=v.getUint32(p+42,true);
        const name=new TextDecoder().decode(new Uint8Array(bytes,p+46,n)).split("/").pop();
        p+=46+n+v.getUint16(p+30,true)+v.getUint16(p+32,true);
        if(!name.endsWith(".png"))continue;
        const start=o+30+v.getUint16(o+26,true)+v.getUint16(o+28,true);
        let blob=new Blob([new Uint8Array(bytes,start,size)]);
        if(method===8)blob=await new Response(blob.stream().pipeThrough(new DecompressionStream("deflate-raw"))).blob();else if(method!==0)continue;
        treeFX[name.slice(0,-4)]=await createImageBitmap(new Blob([blob],{type:"image/png"}));
      }
    }catch(e){console.warn("Tree VFX:",e);}
  }
  loadTreeFX();
  function treePhase(phase,animation,duration){
    Object.assign(treeMonster,{phase,animation,animationStart:elapsed,until:elapsed+duration});
  }
  function treeReset(){
    Object.assign(treeMonster,{x:820,y:780,hp:300,playerHP:100,cycle:0,lastHit:-100,lastWand:-100});
    treeAcorns.length=treeEffects.length=0;treeYellUntil=0;treeWeakYell=treeHurtYell=-100;hero.x=900;hero.y=300;
    treePhase("waiting","idle",Infinity);gameState.quest="Defeat Talking Tree Monster";refreshUI();
  }
  function treeDamage(amount){
    const g=treeMonster;if(g.playerHP<=0||elapsed-g.lastHit<.65)return;
    g.lastHit=elapsed;g.playerHP=Math.max(0,g.playerHP-amount);
    if(!g.playerHP){treePhase("knockout","idle",Infinity);keys.clear();openPopup({name:"You Got Knocked Out!",protected:true,actions:[{label:"TRY AGAIN",run:()=>{treeReset();return null;}}]});}
  }
  function treeEffect(name,x,y,size,duration=.65){treeEffects.push({name,x,y,size,start:elapsed,duration});}
  function treeFace(dx,dy){treeMonster.direction=Math.abs(dx)>Math.abs(dy)?(dx>0?"east":"west"):(dy>0?"south":"north");}
  function treeMove(dx,dy){
    const g=treeMonster;treeMoving=true;
    let moved=false;
    const nx=Math.max(180,Math.min(WORLD_W-180,g.x+dx)),ny=Math.max(380,Math.min(820,g.y+dy));
    if(!isSolid(nx,g.y)){moved ||= nx!==g.x;g.x=nx;}
    if(!isSolid(g.x,ny)){moved ||= ny!==g.y;g.y=ny;}
    treeMoving=false;return moved;
  }
  function treeBlocked(x,y){
    if(gameState.panel!==25||treeMoving)return false;
    const g=treeMonster;
    return false;
  }
  function treeUpdate(dt){
    if(gameState.panel!==25||activeObject||modal.classList.contains("open"))return;
    const g=treeMonster;
    if(g.phase==="waiting"){if(!gameState.inventory.includes("Lightning Wand"))return;treeFace(hero.x-g.x,hero.y-g.y);treeYell="IMPOSTER!";treeYellUntil=elapsed+2.3;treePhase("intro","idle",2.3);gameState.quest="Defeat Talking Tree Monster";refreshUI();return;}
    if(g.phase==="intro"){if(elapsed<g.until)return;const dx=hero.x-g.x,dy=hero.y-g.y,d=Math.hypot(dx,dy)||1;treeFace(dx,dy);g.vx=dx/d;g.vy=dy/d;treePhase("chargeWind","charge_windup",1.2);return;}
    if(g.phase==="defeated"){if(carrotDrop&&!carrotCollected&&elapsed-carrotDrop.start>=1.4&&Math.hypot(hero.x-816,hero.y-480)<80)collectGoldenCarrot();return;}
    if(g.phase==="rising"){if(elapsed>=g.until)treePhase("friendlyWalk","walk",8);return;}
    if(g.phase==="friendlyWalk"){const dx=hero.x-g.x,dy=hero.y-g.y,d=Math.hypot(dx,dy);treeFace(dx,dy);if(d>195&&elapsed<g.until){const step=Math.min(d-185,200*dt);g.x+=dx/d*step;g.y+=dy/d*step;if(Math.hypot(hero.x-g.x,hero.y-g.y)>195)return;}treePhase("friendly","idle",Infinity);treeApproaching=false;openPopup({name:"Talking Tree",protected:true,actions:[]});treeSpeechNext();return;}
    if(g.phase==="friendly"||g.phase==="knockout")return;
    for(let i=treeEffects.length-1;i>=0;i--)if(elapsed-treeEffects[i].start>treeEffects[i].duration)treeEffects.splice(i,1);
    for(const a of treeAcorns)if(!a.grounded&&elapsed>=a.land){a.grounded=true;treeEffect("team3_tree_acorn_impact",a.x,a.y,145);if(Math.hypot(hero.x-a.x,hero.y-a.y)<65)treeDamage(10);}
    for(let i=treeAcorns.length-1;i>=0;i--)if(treeAcorns[i].grounded)treeAcorns.splice(i,1);
    if(g.phase==="burning"){if(elapsed>=g.until){treeEffect("team3_tree_burnout",g.x,g.y-85,260);treePhase("approach","idle",1);}return;}
    if(g.phase==="charging"){
      const ox=g.x,oy=g.y;treeMove(g.vx*620*dt,g.vy*620*dt);
      if(Math.hypot(hero.x-g.x,hero.y-g.y)<110)treeDamage(25);
      if(elapsed>=g.until||Math.hypot(g.x-ox,g.y-oy)<1){treeEffect("team3_tree_charge_impact",g.x,g.y,180);treePhase("stunned","idle",2.8);}return;
    }
    if(g.phase==="barrage"&&g.remaining>0&&elapsed>=g.nextAcorn){
      g.remaining--;g.nextAcorn=elapsed+.55;
      const x=hero.x,y=hero.y;treeAcorns.push({x,y,land:elapsed+.9,grounded:false});
    }
    if(g.phase==="approach"&&elapsed<g.until){
      const dx=hero.x-g.x,dy=hero.y-g.y,d=Math.hypot(dx,dy);if(d>175){treeFace(dx,dy);g.animation="walk";treeMove(dx/d*100*dt,dy/d*100*dt);}else g.animation="idle";return;
    }
    if(g.phase==="recover"&&g.animation==="slam_attack"&&!g.thornHit&&Math.hypot(hero.x-g.x,hero.y-g.y)<=255*Math.min(1,(elapsed-g.animationStart)/.65)){g.thornHit=true;treeDamage(20);}
    if(elapsed<g.until)return;
    if(g.phase==="slamWind"){treeEffect("team3_tree_thorn_ring",g.x,g.y,510,.85);treeEffect("team3_tree_root_impact",g.x,g.y,260);g.thornHit=false;treePhase("recover","slam_attack",.85);return;}
    if(g.phase==="chargeWind"){treePhase("charging","charging",1.65);return;}
    if(g.phase==="approach"){
      const dx=hero.x-g.x,dy=hero.y-g.y,d=Math.hypot(dx,dy)||1;treeFace(dx,dy);
      const attack=g.cycle++%3;
      if(attack===0)treePhase("slamWind","slam_windup",1.15);
      else if(attack===1){treePhase("barrage","acorn_barrage",3);g.remaining=4;g.nextAcorn=elapsed+.2;}
      else{g.vx=dx/d;g.vy=dy/d;treePhase("chargeWind","charge_windup",1.2);}
      return;
    }
    treePhase("approach","walk",1.5);
  }
  function treeStrike(){
    const g=treeMonster;
    for(let i=treeAcorns.length-1;i>=0;i--){const a=treeAcorns[i];if(a.grounded&&inSwing(a.x,a.y,150)){treeEffect("team3_tree_acorn_break",a.x,a.y,135);treeAcorns.splice(i,1);}}
    if(g.hp<=0||g.phase==="waiting"||g.phase==="intro"||g.phase==="knockout")return;
    const [vx,vy]=vectors[attackFacing],dx=g.x-hero.x,dy=g.y-hero.y;
    if(g.phase==="burning"){if(Math.hypot(dx,dy)>270)return;}else if(dx*vx+dy*vy< -65||Math.hypot(dx,dy)>235||Math.abs(dx*vy-dy*vx)>145)return;
    g.hp=Math.max(0,g.hp-(g.phase==="burning"?20:2));
    if(g.hp>0&&elapsed>=treeYellUntil&&elapsed-Math.max(treeHurtYell,treeWeakYell)>=5){if(g.phase==="burning"){treeHurtYell=elapsed;treeYell="OW! That really hurts!";}else{treeWeakYell=elapsed;treeYell="Your attacks are weak!";}treeYellUntil=elapsed+2.3;}
    if(!g.hp){treePhase("defeated","defeated",Infinity);treeAcorns.length=treeEffects.length=0;carrotDrop={x:g.x,y:g.y-90,start:elapsed};gameState.quest="Collect Golden Carrot";refreshUI();}
  }
  const TREE_CRYSTAL_RANGE=260,TREE_BURN_TIME=5,TREE_RECHARGE_TIME=5;
  function readyTreeCrystal(){const g=treeMonster;if(activeObject||modal.classList.contains("open")||g.hp<=0||["waiting","intro","burning","knockout","defeated","rising","friendlyWalk","friendly"].includes(g.phase)||elapsed-g.lastWand<TREE_BURN_TIME+TREE_RECHARGE_TIME)return null;return treeCrystals.find(([x,y])=>Math.hypot(hero.x-x,hero.y-y)<=TREE_CRYSTAL_RANGE&&Math.hypot(g.x-x,g.y-y)<=TREE_CRYSTAL_RANGE)||null;}
  function treeWand(){
    const g=treeMonster;const c=readyTreeCrystal();
    if(!c)return;
    wandPose(...c,.7);g.lastWand=elapsed;g.lightning=c;g.hp=Math.max(1,g.hp-10);treeEffect("team3_wand_crystal_impact",...c,220);treeEffect("team3_tree_ignition",g.x,g.y-100,300);
    treePhase("burning","burning",TREE_BURN_TIME);
  }
  function treeImage(name,x,y,w,h=w,alpha=1){
    const img=treeFX[name];if(!img)return;
    ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,alpha));ctx.drawImage(img,x-w/2,y-h/2,w,h);ctx.restore();
  }
  function treeDanger(x,y,r,t){
    ctx.save();ctx.globalAlpha=.22+.28*(Math.floor(t*6)%2);ctx.fillStyle="#ff3322";ctx.strokeStyle="#ffad50";ctx.lineWidth=5;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();
  }
  function drawTreeBattle(){
    if(gameState.panel!==25)return;const g=treeMonster;
    if(g.hp>0&&gameState.inventory.includes("Lightning Wand")){
      const ready=readyTreeCrystal();ctx.save();
      for(const c of treeCrystals){const [x,y]=c,near=Math.hypot(hero.x-x,hero.y-y)<=TREE_CRYSTAL_RANGE,active=c===ready;if((elapsed-g.lastWand<TREE_BURN_TIME+TREE_RECHARGE_TIME)||(!near&&!active))continue;
        const pulse=.7+.3*Math.sin(elapsed*9);const glow=ctx.createRadialGradient(x,y-45,8,x,y-45,active?150:90);glow.addColorStop(0,active?"rgba(190,245,255,.85)":"rgba(90,180,255,.25)");glow.addColorStop(1,"rgba(60,160,255,0)");ctx.fillStyle=glow;ctx.fillRect(x-150,y-195,300,300);
        if(active){ctx.strokeStyle="#b9f5ff";ctx.lineWidth=5;ctx.shadowColor="#42cfff";ctx.shadowBlur=18;ctx.globalAlpha=pulse;ctx.beginPath();ctx.moveTo(x,y-45);ctx.lineTo(x+15,y-85);ctx.lineTo(x-10,y-105);ctx.lineTo(x+12,y-145);ctx.stroke();ctx.globalAlpha=1;ctx.shadowBlur=0;}
      }
      if(ready){const x=Math.max(180,Math.min(WORLD_W-180,hero.x)),y=Math.max(185,hero.y-145);ctx.font="bold 28px system-ui";ctx.textAlign="center";ctx.fillStyle="#17334aee";ctx.strokeStyle="#b9f5ff";ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x-155,y-25,310,50,12);ctx.fill();ctx.stroke();ctx.fillStyle="#fff";ctx.fillText("PRESS F — LIGHTNING!",x,y+10);}
      ctx.restore();
    }
    if(g.phase==="slamWind")treeDanger(g.x,g.y,255,g.until-elapsed);
    if(g.phase==="chargeWind"){ctx.save();ctx.translate(g.x,g.y);ctx.rotate(Math.atan2(g.vy,g.vx));ctx.globalAlpha=.2+.25*(Math.floor(elapsed*6)%2);ctx.fillStyle="#ff4422";ctx.fillRect(0,-90,1020,180);ctx.restore();}
    for(const a of treeAcorns){if(a.grounded)treeImage("team3_tree_acorn_grounded",a.x,a.y-30,90);else{treeDanger(a.x,a.y,65,a.land-elapsed);treeImage("team3_tree_acorn_falling",a.x,a.y-35-Math.max(0,a.land-elapsed)*460,100);}}
    for(const e of treeEffects){const p=Math.max(0,Math.min(1,(elapsed-e.start)/e.duration));if(e.name==="team3_tree_thorn_ring"){const radius=255*Math.min(1,p/.76);treeImage(e.name,e.x,e.y,radius*2,radius*2,p<.76?1:1-(p-.76)/.24);}else treeImage(e.name,e.x,e.y,e.size,e.size,1-p);}
    if(g.phase==="charging")treeImage("team3_tree_charge_dust",g.x-g.vx*90,g.y-g.vy*90,180);
    if(g.phase==="burning"){
      for(let i=0;i<3;i++)treeImage("team3_tree_flame_0"+(1+Math.floor(elapsed*9+i)%4),g.x+(i-1)*65,g.y-110,155,190,.85);
      treeImage("team3_tree_smoke",g.x,g.y-260,170,180,.55);
      if(elapsed-g.lastWand<.7&&g.lightning){const [x,y]=g.lightning;treeImage("team3_wand_lightning_bolt",x,y/2,140,y);ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(g.y-100-y,g.x-x));const d=Math.hypot(g.x-x,g.y-100-y);treeImage("team3_wand_chain_lightning",d/2,0,d,95);ctx.restore();}
    }
  }
  function drawTreeHealth(){
    const g=treeMonster;if(gameState.panel!==25||g.phase==="waiting"||g.hp<=0)return;
    ctx.save();const bar=(x,y,w,h,p,color,label)=>{ctx.fillStyle="#36262b";ctx.fillRect(x-3,y-3,w+6,h+6);ctx.strokeStyle="#e8d4a2";ctx.lineWidth=3;ctx.strokeRect(x-3,y-3,w+6,h+6);ctx.fillStyle=color;ctx.fillRect(x,y,w*p,h);ctx.fillStyle="white";ctx.font="bold 23px sans-serif";ctx.textAlign="center";ctx.strokeStyle="#442c2a";ctx.lineWidth=4;ctx.strokeText(label,x+w/2,y-12);ctx.fillText(label,x+w/2,y-12);};
    bar(638,144,356,18,g.playerHP/100,g.playerHP<=25?(Math.floor(elapsed*5)%2?"#ff3535":"#8e2222"):g.playerHP<=50?"#eac332":"#49ce62","PLAYER HEALTH");
    bar(516,835,600,18,g.hp/300,"#bc434c","TALKING TREE MONSTER");ctx.restore();
    drawWandRecharge();
  }

  function drawWandRecharge(){
    const g=treeMonster,age=elapsed-g.lastWand,total=TREE_BURN_TIME+TREE_RECHARGE_TIME;
    if(g.hp<=0||g.phase==="knockout"||modal.classList.contains("open")||age<0||age>=total+1.2)return;
    const p=Math.max(0,Math.min(1,age/total)),ready=age>=total;
    // Below the player health bar to avoid overlapping the inventory or health HUD.
    const x=661,y=177,w=310,h=58;
    ctx.save();ctx.globalAlpha=ready?Math.min(1,(total+1.2-age)/.45):1;
    ctx.fillStyle="#fff9eb";ctx.strokeStyle="#e7d7ad";ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x,y,w,h,12);ctx.fill();ctx.stroke();
    ctx.font="bold 17px system-ui";ctx.textAlign="center";ctx.fillStyle="#31483c";ctx.fillText(ready?"WAND READY!":"WAND RECHARGING",x+w/2,y+21);
    ctx.fillStyle="#253b48";ctx.beginPath();ctx.roundRect(x+12,y+30,w-24,16,5);ctx.fill();
    if(p>0){ctx.fillStyle=ready?"#49ce62":"#52b9ef";ctx.beginPath();ctx.roundRect(x+12,y+30,(w-24)*p,16,Math.min(5,(w-24)*p/2));ctx.fill();}
    ctx.restore();
  }
  function drawTreeMonster(){
    if(gameState.panel!==25||inMageHut||inBunnyHome)return;
    const g=treeMonster,frames=treeSprites[g.direction][g.animation]||treeSprites.south.idle;
    if(!frames)return;
    const index=Math.floor(Math.max(0,elapsed-g.animationStart)*5);
    const loop=["idle","walk","charging","burning"].includes(g.animation);
    const img=frames[loop?index%4:Math.min(3,index)]||frames[0];
    if(!img)return;
    const size=340;
    if(g.phase==="defeated"||g.phase==="rising"){const p=g.phase==="rising"?1-Math.min(1,Math.max(0,(elapsed-g.animationStart)/.8)):Math.min(1,Math.max(0,(elapsed-g.animationStart)/.55));ctx.save();ctx.translate(g.x,g.y-65*p);ctx.rotate(-Math.PI/2*p);ctx.drawImage(img,-size/2,-size*(.91-.19*p),size,size);ctx.restore();}else ctx.drawImage(img,g.x-size/2,g.y-size*.91,size,size);
  }
  loadTreeSprites();

  function draw() {
    drawRoseArrow();if(inMageHut||inBunnyHome)roseArrow.style.display="none";
    const magicalCompassActive=roseArrow.style.display==="block";
    const compassFace=roseArrow.parentElement;
    if(compassFace){
      for(const graphic of compassFace.querySelectorAll("b,i"))graphic.style.visibility=magicalCompassActive?"hidden":"";
    }
    if (!canvas.width || !canvas.height) return;
    ctx.setTransform(canvas.width / WORLD_W, 0, 0, canvas.height / WORLD_H, 0, 0);
    if (!grassPattern) makeGrassPattern();
    ctx.fillStyle = grassPattern; ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    if(inBunnyHome){if(homeArt.naturalWidth)ctx.drawImage(homeArt,0,0,WORLD_W,WORLD_H);drawHomeLights(performance.now()/1000);}
    else if(inMageHut){ctx.drawImage(mageArt,0,0,WORLD_W,WORLD_H);}
    else if (gameState.panel === 1 && panelOneArt.complete && panelOneArt.naturalWidth) {
      ctx.drawImage(panelOneArt,0,0,WORLD_W,WORLD_H);
    } else if(gameState.panel===6 && panelSixArt.complete && panelSixArt.naturalWidth){
      ctx.drawImage(panelSixArt,0,0,WORLD_W,WORLD_H);
    } else if(gameState.panel===11 && panelElevenArt.complete && panelElevenArt.naturalWidth){
      ctx.drawImage(gateOpen&&openGateArt.naturalWidth?openGateArt:panelElevenArt,0,0,WORLD_W,WORLD_H);
    } else if(gameState.panel===12&&panelTwelveArt.complete&&panelTwelveArt.naturalWidth){
      ctx.drawImage(panelTwelveArt,0,0,WORLD_W,WORLD_H);
    } else if(gameState.panel===7&&panel07Art.naturalWidth){
      ctx.drawImage(panel07Art,0,0,WORLD_W,WORLD_H);
    } else if(gameState.panel===8&&panel08Art.naturalWidth){
      ctx.drawImage(panel08Art,0,0,WORLD_W,WORLD_H);
    } else if(lateArt[gameState.panel]?.naturalWidth){
      ctx.drawImage(lateArt[gameState.panel],0,0,WORLD_W,WORLD_H);
    } else if(gameState.panel===18&&panel18Art.naturalWidth){
      ctx.drawImage(panel18Art,0,0,WORLD_W,WORLD_H);
    } else if(gameState.panel===13&&panel13Art.naturalWidth){
      ctx.drawImage(panel13Art,0,0,WORLD_W,WORLD_H);
    } else {
    // A sandy, walkable corridor. The grass outside the road is impassable.
    ctx.lineCap="round";ctx.lineJoin="round";
    // Stroke all outer edges first, then all sand. This prevents the brown
    // outlines of overlapping segments from appearing inside the road.
    const roadWidth=currentPanel().id===1 ? 250 : ROAD_WIDTH;
    for (const [color,width] of [["#ad8b5e",roadWidth+16],["#dfc394",roadWidth]]) {
      ctx.strokeStyle=color;ctx.lineWidth=width;
      if (gameState.panel===13 || gameState.panel===11) {
        const extra=(width-roadWidth)/2;
        ctx.fillStyle=color;
        ctx.beginPath();
        const c=gameState.panel===11?arena:wizardClearing;
        ctx.ellipse(c.x,c.y,c.rx+extra,c.ry+extra,0,0,Math.PI*2);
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
    if(!inBunnyHome)drawPanelOneRiver(performance.now()/1000);
    drawPanelElevenFlowerGlows(performance.now()/1000);
    drawPanelTwelvePond(performance.now()/1000);
    drawPanelTwentyOneMagic(performance.now()/1000);
    drawPanelTwentyTwoMagic(performance.now()/1000);
    drawPanelTwentyThreeMagic(performance.now()/1000);
    drawPanelTwentyFourRiver(performance.now()/1000);
    drawPanelTwentyFourMagic(performance.now()/1000);
    drawPanelNineteenMagic(performance.now()/1000);
    drawPanelFourWater(performance.now()/1000);
    drawPanelFourMagic(performance.now()/1000);
    drawPanelFiveWater(performance.now()/1000);
    drawPanelFiveMagic(performance.now()/1000);
    drawPanelFourteenWater(performance.now()/1000);
    drawPanelFourteenMagic(performance.now()/1000);
    drawPanelNineLights(performance.now()/1000);
    drawPanelEighteenPond(performance.now()/1000);
    if(!inMageHut&&!inBunnyHome)drawOutdoorAmbient(performance.now()/1000);
    if(gameState.panel===7&&chameleonSeen&&georgeArt.naturalWidth){const h=145,w=h*georgeArt.naturalWidth/georgeArt.naturalHeight;ctx.drawImage(georgeArt,364-w/2,211-h,w,h);}
    drawTreeMonster();drawTreeBattle();drawGoldenCarrot();drawWandTrial();drawCampGoblins();drawBoss();drawChameleonPoof();
    drawWizard();
    if(inMageHut)drawWizardCraft();
    const now = performance.now();
    for (const o of visibleObjects()) {
      if (!near(o) || !o.highlight) continue;
      ctx.save();
      ctx.strokeStyle = "#80ff91";
      ctx.lineWidth = 6 + Math.sin(now / 260) * 1.5;
      ctx.shadowColor = "#3aff65"; ctx.shadowBlur = 14;
      const h = o.highlight;
      if(GOLD_SPARKLE_HIGHLIGHTS){
        const shape=new Path2D();
        if(h.points?.length){shape.moveTo(...h.points[0]);for(const p of h.points.slice(1))shape.lineTo(...p);shape.closePath();}
        else if(h.w&&h.h)shape.rect(h.x,h.y,h.w,h.h);
        goldSparkleHighlight(shape,0,0,WORLD_W,WORLD_H);
      }else if (h.points?.length) {
        ctx.beginPath(); ctx.moveTo(h.points[0][0], h.points[0][1]);
        for (const p of h.points.slice(1)) ctx.lineTo(p[0], p[1]);
        ctx.closePath(); ctx.stroke();
      } else if (h.w && h.h) ctx.strokeRect(h.x, h.y, h.w, h.h);
      ctx.restore();
    }
    const age=elapsed-lastSwing,pose=age<.3?"windup":age<.45?"strike":"recovery";
    const attacking=elapsed<swingUntil;
    const frame=(wandCastUntil>elapsed&&heroAttackSprites[wandFacing]?.wand)|| (attacking?heroAttackSprites[attackFacing]?.[pose]:heroWalkingSprites[facing]?.[walking?"0"+(1+Math.floor(walkTime*8)%4):"01"]);
    if(frame){const scale=heroSize/214;ctx.drawImage(frame,hero.x-128*scale,hero.y+heroSize/2-239*scale,256*scale,256*scale);}
    else if(heroImage.complete&&heroImage.naturalWidth){const w=heroSize*heroImage.naturalWidth/heroImage.naturalHeight;ctx.drawImage(heroImage,hero.x-w/2,hero.y-heroSize/2,w,heroSize);}
    drawSwing();drawFoxCall();drawCampHealth();drawTreeHealth();
    if(gameState.panel===25&&treeMonster.hp>0&&elapsed<treeYellUntil)comicBubble(treeYell,treeMonster.x,treeMonster.y-230,treeMonster.x,Math.max(310,treeMonster.y-220),true);
  }
  let attackFacing="south",facing="south",swingUntil=0,lastSwing=-Infinity,elapsed=0,wandCastUntil=0,wandFacing="south";
  function wandPose(x,y,duration){const dx=x-hero.x,dy=y-hero.y;wandFacing=Math.abs(dx)>Math.abs(dy)?(dx>0?"east":"west"):(dy>0?"south":"north");facing=wandFacing;wandCastUntil=elapsed+duration;keys.clear();}
  const heroAttackSprites={north:{},south:{},west:{},east:{}},heroWalkingSprites={north:{},south:{},west:{},east:{}};
async function loadHeroAttackSprites(){
 const response=await fetch('./assets/team3_hero_attack_sprites_v1.zip',{cache:'no-store'});
 if(!response.ok)throw Error('Hero attack ZIP unavailable');
 const bytes=await response.arrayBuffer(),view=new DataView(bytes);
 let end=bytes.byteLength-22;
 while(end>=0&&view.getUint32(end,true)!==0x06054b50)end--;
 if(end<0)throw Error('Invalid attack ZIP');
 let pos=view.getUint32(end+16,true);
 const count=view.getUint16(end+10,true),dirs={forward:'south',back:'north',left:'west',right:'east'};
 for(let i=0;i<count;i++){
  if(view.getUint32(pos,true)!==0x02014b50)throw Error('Invalid ZIP directory');
  const method=view.getUint16(pos+10,true),size=view.getUint32(pos+20,true),n=view.getUint16(pos+28,true),extra=view.getUint16(pos+30,true),comment=view.getUint16(pos+32,true),offset=view.getUint32(pos+42,true);
  const name=new TextDecoder().decode(new Uint8Array(bytes,pos+46,n));pos+=46+n+extra+comment;
  const match=name.match(/team3_hero_attack_(forward|back|left|right)_(ready|windup|strike|recovery|wand)\.png$/);
  if(!match)continue;
  const start=offset+30+view.getUint16(offset+26,true)+view.getUint16(offset+28,true);
  let blob=new Blob([new Uint8Array(bytes,start,size)]);
  if(method===8)blob=await new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
  else if(method!==0)continue;
  const url=URL.createObjectURL(new Blob([blob],{type:'image/png'}));
  const img=new Image();img.src=url;await img.decode();URL.revokeObjectURL(url);
  heroAttackSprites[dirs[match[1]]][match[2]]=img;
 }
}

async function loadHeroWalkingSprites(){
 const response=await fetch('./assets/team3_hero_sprites_v1.zip',{cache:'no-store'});
 if(!response.ok)throw Error('Hero attack ZIP unavailable');
 const bytes=await response.arrayBuffer(),view=new DataView(bytes);
 let end=bytes.byteLength-22;
 while(end>=0&&view.getUint32(end,true)!==0x06054b50)end--;
 if(end<0)throw Error('Invalid attack ZIP');
 let pos=view.getUint32(end+16,true);
 const count=view.getUint16(end+10,true),dirs={forward:'south',back:'north',left:'west',right:'east'};
 for(let i=0;i<count;i++){
  if(view.getUint32(pos,true)!==0x02014b50)throw Error('Invalid ZIP directory');
  const method=view.getUint16(pos+10,true),size=view.getUint32(pos+20,true),n=view.getUint16(pos+28,true),extra=view.getUint16(pos+30,true),comment=view.getUint16(pos+32,true),offset=view.getUint32(pos+42,true);
  const name=new TextDecoder().decode(new Uint8Array(bytes,pos+46,n));pos+=46+n+extra+comment;
  const match=name.match(/team3_hero_(forward|back|left|right)_(0[1-4])\.png$/);
  if(!match)continue;
  const start=offset+30+view.getUint16(offset+26,true)+view.getUint16(offset+28,true);
  let blob=new Blob([new Uint8Array(bytes,start,size)]);
  if(method===8)blob=await new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
  else if(method!==0)continue;
  const url=URL.createObjectURL(new Blob([blob],{type:'image/png'}));
  const img=new Image();img.src=url;await img.decode();URL.revokeObjectURL(url);
  heroWalkingSprites[dirs[match[1]]][match[2]]=img;
 }
}

  let walkTime=0,walking=false,strikeDone=true;
  Promise.all([loadHeroAttackSprites(),loadHeroWalkingSprites()]).catch(e=>console.warn("Hero sprites:",e));
  const plants=[[642,270],[1215,335],[1418,465],[510,635]];
  const boss={hp:100,plant:Math.floor(Math.random()*4),until:0,x:697,y:270,dir:1};
  let gateOpen=false, defeatAt=-Infinity, rewardPending=false;
  const gateOutline=[[1285,604],[1330,585],[1370,600],[1400,595],[1440,584],[1490,587],[1520,570],[1560,553],[1610,568],[1605,728],[1550,735],[1370,766],[1300,765]];
  panels[10].objects.push({name:"Locked Gate",outline:gateOutline,highlight:{points:gateOutline},edgeRange:125,visibleWhen:()=>!gateOpen,actions:[{label:"EXAMINE",run:()=>"A weathered gate guards the woodland road. Its golden lock gleams with stubborn determination, as though daring a knight to find its key."},{label:"USE KEY",when:()=>gameState.inventory.includes("Key"),run:()=>{gateOpen=true;gameState.inventory=gameState.inventory.filter(i=>i!=="Key");gameState.quest="Continue your adventure";playCombatSound("reveal");return null;}}]});
  const clouds=[];
  const vectors={north:[0,-1],south:[0,1],west:[-1,0],east:[1,0]};
  function drawCombatSword(c,length=53,enemy=false){
 c.save();
 c.fillStyle=enemy?'#6c4330':'#9a6d2d';
 c.strokeStyle='#2a2830';c.lineWidth=2;
 c.beginPath();c.roundRect(-4,-3,8,23,2);c.fill();c.stroke();
 c.fillStyle=enemy?'#a1a7ad':'#f1bd43';
 c.beginPath();c.roundRect(-15,-6,30,7,2);c.fill();c.stroke();
 c.fillStyle=enemy?'#b8c1c7':'#eaf8ff';
 c.beginPath();c.moveTo(-7,-7);c.lineTo(-6,-length+13);c.lineTo(0,-length);c.lineTo(6,-length+13);c.lineTo(7,-7);c.closePath();c.fill();c.stroke();
 c.strokeStyle=enemy?'#e5edf0':'#ffffff';c.lineWidth=2;c.beginPath();c.moveTo(-2,-11);c.lineTo(-1,-length+12);c.stroke();
 c.fillStyle=enemy?'#747e87':'#f6d36b';c.beginPath();c.arc(0,20,5,0,Math.PI*2);c.fill();c.stroke();
 c.restore();
}

  function inSwing(x,y,reach=95){
    const [vx,vy]=vectors[facing],dx=x-hero.x,dy=y-hero.y;
    return dx*vx+dy*vy>=0 && dx*vx+dy*vy<=reach && Math.abs(dx*vy-dy*vx)<=45;
  }
  const plantOutlines=[[[540,270],[560,240],[580,230],[576,218],[600,208],[590,191],[606,176],[625,188],[627,171],[642,156],[657,171],[656,205],[672,179],[691,183],[697,200],[680,217],[704,228],[735,252],[746,272],[722,277],[735,298],[688,298],[670,314],[625,310],[600,300],[552,299]],[[1108,337],[1130,313],[1150,303],[1149,289],[1174,280],[1164,263],[1178,249],[1194,259],[1200,242],[1215,228],[1230,242],[1228,277],[1240,252],[1257,250],[1268,267],[1252,286],[1278,299],[1300,318],[1320,342],[1300,349],[1310,368],[1260,369],[1240,385],[1190,380],[1160,365],[1125,365]],[[1335,464],[1354,445],[1372,432],[1375,415],[1376,400],[1390,395],[1405,408],[1406,392],[1418,380],[1430,392],[1430,417],[1440,398],[1455,400],[1462,415],[1450,430],[1475,446],[1498,474],[1480,480],[1488,496],[1445,495],[1420,508],[1380,500],[1350,492]],[[510,635],[532,610],[550,598],[553,580],[569,575],[568,558],[582,545],[597,556],[603,540],[617,526],[632,540],[631,575],[644,550],[659,550],[669,565],[650,584],[680,598],[700,620],[716,640],[697,647],[705,666],[660,670],[635,681],[590,677],[560,666],[530,667]]];
  plantOutlines[3]=plantOutlines[3].map(([x,y])=>[x-107,y-5]);
  function plantHit(i){
    const [vx,vy]=vectors[facing];
    const poly=plantOutlines[i].map(([x,y])=>[(x-hero.x)*vx+(y-hero.y)*vy,(x-hero.x)*vy-(y-hero.y)*vx]);
    // Clip the full plant silhouette against the directional sword hit area.
    let points=poly;
    for(const [axis,limit,sign] of [[0,0,1],[0,165,-1],[1,-45,1],[1,45,-1]]){
      const next=[];
      for(let j=0;j<points.length;j++){
        const a=points[j],b=points[(j+1)%points.length],da=(a[axis]-limit)*sign,db=(b[axis]-limit)*sign;
        if(da>=0)next.push(a);
        if((da>=0)!==(db>=0)){const t=da/(da-db);next.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}
      }
      points=next;
    }
    return points.length>0;
  }
  const controlsText=document.querySelector(".controls span");
  let ftueStage=0;
  const ftue=document.createElement("div"),ftueControls=document.querySelector(".controls");
  ftue.setAttribute("role","status");
  ftue.style.cssText="position:absolute;left:0;bottom:calc(100% + 8px);width:max-content;max-width:min(340px,80vw);box-sizing:border-box;padding:9px 13px;border:2px solid #e7d7ad;border-radius:12px;background:#233e32ed;color:#fff9e8;font:800 clamp(11px,1.1vw,16px)/1.35 Nunito,system-ui,sans-serif;box-shadow:0 4px 12px #0004;pointer-events:none;opacity:0;transition:opacity .25s ease;visibility:hidden;text-align:left";
  if(ftueControls)ftueControls.appendChild(ftue);
  function showFtue(stage){
    ftueStage=stage;
    if(stage===3){ftue.style.opacity="0";setTimeout(()=>ftue.remove(),260);return;}
    ftue.textContent=stage===1?"Use WASD or Arrow Keys to move":"Click highlighted objects or characters to interact";
    ftue.style.visibility="visible";ftue.style.opacity="1";
  }
  function updateFtue(){
    if(ftueStage!==1&&ftueStage!==2)return;
    const hidden=modal.classList.contains("open")||!!activeObject||treeApproaching||restStart!==null||!!document.querySelector("#game.title-active")||!document.querySelector("#debug-panel")?.hidden;
    ftue.style.visibility=hidden?"hidden":"visible";
  }
  if(controlsText)controlsText.textContent="Move: WASD / Arrow Keys | Attack: Right-click / Spacebar";
  function dogPosition(){return [boss.x,boss.y];}
  function fleeDog(dt){
    const dx=boss.x-hero.x,dy=boss.y-hero.y,a=boss.plant===2?Math.PI:Math.atan2(dy,dx),step=77.08*dt;
    for(const offset of (boss.plant===2?[0,.45,-.45,.9,-.9,1.4,-1.4]:[0,.45,-.45,.9,-.9,1.4,-1.4,2,-2,Math.PI])){
      const x=boss.x+Math.cos(a+offset)*step,y=boss.y+Math.sin(a+offset)*step;
      if(x<65||x>WORLD_W-65||y<65||y>WORLD_H-65||isSolid(x,y))continue;
      if(Math.abs(x-boss.x)>.2)boss.dir=x>boss.x?1:-1;
      boss.x=x;boss.y=y;break;
    }
  }
  function swingSword(){
    if(!hasSword||treeApproaching||wandWaiting||wandShot||elapsed<wandCastUntil)return;
    if(restStart!==null||activeObject||modal.classList.contains("open")||elapsed<swingUntil)return;
    lastSwing=elapsed;swingUntil=elapsed+.9;attackFacing=facing;strikeDone=false;
  }
  function applyStrike(){
    playCombatSound("swing");
    if(gameState.panel===4){wandStrike();return;}
    if(gameState.panel===25){treeStrike();return;}
    if(gameState.panel===8){campStrike();return;}
    if(gameState.panel!==11||boss.hp<=0)return;
    const visible=boss.until>elapsed;
    if(visible&&combatSwordHit(...dogPosition(),155,48)){
      boss.hp=Math.max(0,boss.hp-20);boss.hitFlash=elapsed;playCombatSound("hit");
      if(!boss.hp){defeatAt=elapsed;rewardPending=true;clouds.push({x:boss.x,y:boss.y,start:elapsed});playCombatSound("pollen");}
    }
    for(let i=0;i<plants.length;i++){
      const [x,y]=plants[i];
      if(!plantHit(i))continue;
      clouds.push({x,y:y-55,start:elapsed});playCombatSound("pollen");
      if(!visible&&i===boss.plant&&boss.hp>0){boss.x=x+(i===2?-55:55);boss.y=y; if(i===2)boss.dir=-1;boss.until=elapsed+3;gameState.quest="Defeat Weiner Dog";refreshUI();playCombatSound("reveal");}
    }
  }
  let combatAudio;
  function playCombatSound(kind){
    try{
      const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
      combatAudio ||= new Audio();const a=combatAudio;if(a.state==="suspended")a.resume().catch(()=>{});
      const t=a.currentTime,d=kind==="pollen"?.48:kind==="swing"?.19:.3;
      const b=a.createBuffer(1,Math.ceil(a.sampleRate*d),a.sampleRate),data=b.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/data.length)**2;
      const n=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();n.buffer=b;f.type="bandpass";f.frequency.setValueAtTime(kind==="swing"?2200:1000,t);f.frequency.exponentialRampToValueAtTime(350,t+d);g.gain.value=.19;n.connect(f).connect(g).connect(a.destination);n.start();
      if(kind!=="swing"){for(let i=0;i<3;i++){const o=a.createOscillator(),v=a.createGain(),st=t+i*.055;o.type="sine";o.frequency.value=(kind==="reveal"?660:440)*[1,1.25,1.5][i];v.gain.setValueAtTime(.001,st);v.gain.exponentialRampToValueAtTime(.055,st+.025);v.gain.exponentialRampToValueAtTime(.001,st+.2);o.connect(v).connect(a.destination);o.start(st);o.stop(st+.21);}}
    }catch(e){}
  }
  function drawSwing(){
    const age=elapsed-lastSwing;if(age<.3||age>=.45)return;
    const p=(age-.3)/.15,[vx,vy]=vectors[attackFacing],a=Math.atan2(vy,vx),tip=a-1.4+p*2.8;
    ctx.save();ctx.translate(hero.x,hero.y-18);ctx.globalAlpha=.75*Math.sin(Math.PI*p);
    for(const [width,color,r] of [[22,"rgba(100,210,255,.35)",120],[9,"#e1faff",120],[3,"#ffffff",130]]){
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.arc(0,0,r,tip-.95,tip+.1);ctx.stroke();
    } for(let i=0;i<12;i++){const angle=tip-.95+i*.085,r=125+p*(12+i%4*5);ctx.fillStyle=i%2?"#b6edff":"#ffffff";ctx.beginPath();ctx.arc(Math.cos(angle)*r,Math.sin(angle)*r,1.5+i%3,0,Math.PI*2);ctx.fill();}ctx.restore();
  }
  function drawBoss(){
    if(gameState.panel!==11)return;
    for(const c of clouds){
      const age=elapsed-c.start,p=Math.min(1,age/1.2);
      ctx.save();ctx.globalAlpha=(1-p)*.65;
      const glow=ctx.createRadialGradient(c.x,c.y,4,c.x,c.y,35+p*125);glow.addColorStop(0,"#fff4a0");glow.addColorStop(.4,"#efc34b88");glow.addColorStop(1,"#efc34b00");ctx.fillStyle=glow;ctx.fillRect(c.x-165,c.y-165,330,330);
      for(let i=0;i<65;i++){const a=i*2.399,d=12+p*(50+i%11*10);ctx.fillStyle=i%3?"#ffdc62":"#fffbd4";ctx.beginPath();ctx.arc(c.x+Math.cos(a)*d,c.y+Math.sin(a)*d-p*35,2+i%5,0,Math.PI*2);ctx.fill();}ctx.restore();
    }
    if(!boss.hp||boss.until<=elapsed)return;
    const [x,y]=dogPosition();ctx.save();ctx.translate(x,y);if(boss.hp){ctx.globalAlpha=Math.min(1,(3-(boss.until-elapsed))/.18,(boss.until-elapsed)/.15);ctx.shadowColor="#ffe68a";ctx.shadowBlur=18*Math.max(0,1-(3-(boss.until-elapsed))/.5);}
    if(!boss.hp)ctx.rotate(-.2);else {ctx.translate(0,Math.sin(elapsed*25)*3);ctx.scale(boss.dir,1);}
    const phase=elapsed*24;
    function oval(x,y,rx,ry,color,angle=0){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);ctx.fill();ctx.stroke();}
    ctx.strokeStyle="#63351f";ctx.lineWidth=2.4;ctx.lineJoin="round";
    for(let i=0;i<4;i++){const lx=i<2?-31:26,far=i%2===0,ang=Math.sin(phase+(i%2)*Math.PI+(i<2?0:Math.PI))*0.65;ctx.save();ctx.translate(lx+(far?5:0),10);ctx.rotate(ang);oval(0,9,6,13,far?"#92502c":"#c98242");oval(4,19,9,5,"#e4a65e");ctx.restore();}
    ctx.beginPath();ctx.moveTo(-42,-3);ctx.quadraticCurveTo(-66,-10,-64,-28+Math.sin(phase)*5);ctx.strokeStyle="#63351f";ctx.lineWidth=9;ctx.stroke();ctx.strokeStyle="#b96e38";ctx.lineWidth=5;ctx.stroke();
    ctx.strokeStyle="#63351f";ctx.lineWidth=2.4;oval(-3,-2,46,21,"#b96e38");oval(-8,-9,35,12,"#d38c49");oval(30,-13,17,22,"#c77b3e");oval(43,-20,22,20,"#d68e49");oval(58,-11,19,11,"#e8ad6b");oval(72,-14,6,6,"#30231f");oval(29,-10,11,23,"#814322",-.2+Math.sin(phase)*.12);oval(48,-25,4,5,"#2b211c");ctx.fillStyle="#fff";ctx.fillRect(49,-27,2,2);ctx.strokeStyle="#724024";ctx.beginPath();ctx.moveTo(57,-5);ctx.quadraticCurveTo(64,-1,69,-6);ctx.stroke();
    ctx.restore();ctx.save();ctx.translate(x,y);ctx.fillStyle="#352b2b";ctx.fillRect(-50,-56,100,10);ctx.fillStyle="#e45a54";ctx.fillRect(-50,-56,boss.hp,10);
    ctx.restore();
  }
  const wandTargets=[{cx:227,cy:488,x:340,y:565,down:false},{cx:1535,cy:205,x:1450,y:345,down:false}];
  let wandIntro=false,wandWaiting=false,wandShot=null;
  function wandQuest(){const n=wandTargets.filter(g=>g.down).length;gameState.quest=n===2?"Continue your adventure":"Defeat Goblins "+n+"/2\nOptional: Use F To Fire Wand Near Crystals";refreshUI();}
  function wandStrike(){if(!wandHere())return;for(const g of wandTargets){if(!g.down&&combatSwordHit(g.x,g.y,155,38)){g.down=true;wandQuest();}}}
  function wandHere(){return [4,25].includes(gameState.panel)&&!inMageHut&&!inBunnyHome&&gameState.inventory.includes("Lightning Wand");}
  function readyWandTrialTarget(){return wandTargets.filter(g=>!g.down&&Math.hypot(hero.x-g.cx,hero.y-g.cy)<360).sort((a,b)=>Math.hypot(hero.x-a.cx,hero.y-a.cy)-Math.hypot(hero.x-b.cx,hero.y-b.cy))[0];}
  function wandFire(){
    if(gameState.panel===25){if(wandHere())treeWand();return;}
    if(!wandHere()||wandShot)return;
    const target=readyWandTrialTarget();
    if(!target){closePopup();return;}
    wandWaiting=false;closePopup();wandShot={target,start:performance.now()};wandPose(target.cx,target.cy,1.15);
  }
  function wandUpdate(now){
    if(gameState.panel!==4||!wandHere())return;
    if(!wandIntro){wandIntro=true;wandWaiting=true;wandQuest();}
    if(wandWaiting&&!activeObject){wandWaiting=false;openPopup({name:"",protected:true,actions:[{label:"F TO FIRE!",run:()=>{wandFire();return null;}}]});modalCopy.textContent="There's an enemy near that crystal cluster! Let's summon lightning with our new wand!";}
    if(!activeObject&&!modal.classList.contains("open")){
      for(let i=0;i<wandTargets.length;i++){
        const g=wandTargets[i];if(g.down||wandShot?.target===g)continue;
        g.homeX??=g.x;g.homeY??=g.y;
        const t=elapsed*2.1+i*2.4;
        g.x=g.homeX+Math.sin(t)*23;g.y=g.homeY+Math.sin(t*2)*7;
      }
    }
    if(wandShot){const t=now-wandShot.start;if(t>=480&&!wandShot.target.down){wandShot.target.down=true;wandQuest();}if(t>=1150){wandShot=null;keys.clear();}}
  }
  function drawWandTrial(){
    if(gameState.panel!==4||!wandHere())return;
    const now=performance.now(),frame=goblinSprites.south.idle;
    for(const g of wandTargets){
      ctx.save();ctx.translate(g.x,g.y);
      if(frame){const h=100,w=frame.w*h/frame.h;ctx.globalAlpha=g.down?1:.45;if(g.down){ctx.rotate(-Math.PI/2);ctx.drawImage(frame.img,-w/2,-h/2,w,h);}else {const bob=Math.sin(elapsed*8+g.cx)*3;ctx.rotate(Math.sin(elapsed*4+g.cx)*.055);ctx.drawImage(frame.img,-w/2,-h+bob,w,h);}}
      ctx.globalAlpha=1;
      if(g.down){ctx.fillStyle="#ffe77c";for(let i=0;i<3;i++){const a=now*.003+i*2.094;ctx.save();ctx.translate(Math.cos(a)*28,-48+Math.sin(a)*9);ctx.beginPath();for(let k=0;k<10;k++){const b=k*Math.PI/5-Math.PI/2,d=k%2?4:9;ctx.lineTo(Math.cos(b)*d,Math.sin(b)*d);}ctx.closePath();ctx.fill();ctx.restore();}}
      ctx.restore();
    }
    const ready=!wandShot&&!activeObject&&!modal.classList.contains("open")&&readyWandTrialTarget();
    if(ready){ctx.save();const pulse=.7+.3*Math.sin(elapsed*9),glow=ctx.createRadialGradient(ready.cx,ready.cy-45,8,ready.cx,ready.cy-45,150);glow.addColorStop(0,"rgba(190,245,255,.85)");glow.addColorStop(1,"rgba(70,170,255,0)");ctx.globalAlpha=pulse;ctx.fillStyle=glow;ctx.fillRect(ready.cx-150,ready.cy-195,300,300);ctx.restore();}
    ctx.save();
      if(ready){const x=Math.max(180,Math.min(WORLD_W-180,hero.x)),y=Math.max(185,hero.y-145);ctx.font="bold 28px system-ui";ctx.textAlign="center";ctx.fillStyle="#17334aee";ctx.strokeStyle="#b9f5ff";ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x-155,y-25,310,50,12);ctx.fill();ctx.stroke();ctx.fillStyle="#fff";ctx.fillText("PRESS F — LIGHTNING!",x,y+10);}
    ctx.restore();
    if(!wandShot)return;
    const g=wandShot.target,t=(now-wandShot.start)/1000;
    const bolt=(x,y,ex,ey,seed)=>{ctx.beginPath();ctx.moveTo(x,y);for(let i=1;i<12;i++){const p=i/12;ctx.lineTo(x+(ex-x)*p+Math.sin(i*7+seed+Math.floor(now/45))*19,y+(ey-y)*p+Math.cos(i*5+seed)*10);}ctx.lineTo(ex,ey);ctx.stroke();};
    ctx.save();ctx.globalCompositeOperation="screen";ctx.globalAlpha=Math.max(0,1-t/1.15);ctx.shadowColor="#48baff";ctx.shadowBlur=24;ctx.strokeStyle="#72caff";ctx.lineWidth=12;bolt(g.cx-65,0,g.cx,g.cy,1);if(t>.18)bolt(g.cx,g.cy,g.x,g.y-55,2);ctx.strokeStyle="#f1ffff";ctx.lineWidth=4;bolt(g.cx-65,0,g.cx,g.cy,1);if(t>.18)bolt(g.cx,g.cy,g.x,g.y-55,2);const glow=ctx.createRadialGradient(g.cx,g.cy,0,g.cx,g.cy,105);glow.addColorStop(0,"rgba(210,250,255,.9)");glow.addColorStop(1,"rgba(70,170,255,0)");ctx.fillStyle=glow;ctx.fillRect(g.cx-105,g.cy-105,210,210);ctx.restore();
  }
  function update(now) {
    if(endingStarted)return;
    const dt = Math.min((now - lastTime) / 1000, .04);
    lastTime = now;
    if(gameState.panel===11&&!activeObject){elapsed+=dt;if(boss.hp>0&&boss.until&&elapsed>=boss.until){boss.until=0;boss.plant=(boss.plant+1+Math.floor(Math.random()*3))%4;}else if(boss.hp>0&&boss.until>elapsed)fleeDog(dt); }else if(!activeObject)elapsed+=dt;
    if(!strikeDone&&elapsed-lastSwing>=.3){strikeDone=true;applyStrike();}
    if(rewardPending&&elapsed-defeatAt>=.65&&gameState.panel===11){rewardPending=false;gameState.inventory.push("Key");gameState.quest="Unlock the gate";refreshUI();openPopup({name:"Victory!",actions:[{label:"OK",run:()=>null}]});showItemReward("The magical wiener dog dropped a key!",["Key"]);}
    while(clouds.length&&elapsed-clouds[0].start>1.2)clouds.shift();
    if(gameState.panel===8&&campIntro&&!campRevealed&&!activeObject&&gameState.inventory.includes("Detect Invisibility Potion"))enterCamp();
    wandUpdate(now);
    treeUpdate(dt);
    updateGoblins(dt);
    updateRest(now);
    walking=false;
    if (!treeApproaching&&!wandWaiting&&!wandShot&&elapsed>=wandCastUntil&&restStart===null&&!modal.classList.contains("open")&&elapsed>=swingUntil) {
      let dx = Number(keys.has("d") || keys.has("ArrowRight")) - Number(keys.has("a") || keys.has("ArrowLeft"));
      let dy = Number(keys.has("s") || keys.has("ArrowDown")) - Number(keys.has("w") || keys.has("ArrowUp"));
      if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
      if(dx||dy)facing=Math.abs(dx)>Math.abs(dy)?(dx>0?"east":"west"):(dy>0?"south":"north");
      const ox=hero.x,oy=hero.y;const speed=gameState.panel===8&&campRevealed&&!campClear()?322.5:hero.speed;move(dx * speed * dt, dy * speed * dt);walking=!!(dx||dy)&&(ox!==hero.x||oy!==hero.y);if(walking)walkTime+=dt;else walkTime=0;
      if(ftueStage===1&&(dx||dy)&&Math.hypot(hero.x-ox,hero.y-oy)>0.00001)showFtue(2);
    }
    if(gameState.panel===7&&!chameleonSeen&&!activeObject&&polygonBlocks(hero.x,hero.y,chameleonOutline,125)&&georgeArt.naturalWidth){chameleonSeen=true;chameleonPoof=elapsed;playCombatSound("pollen");}
    if(!endingStarted){const danger=!inBunnyHome&&!inMageHut&&((gameState.panel===4&&gameState.inventory.includes("Lightning Wand")&&wandTargets.some(g=>!g.down))||(gameState.panel===8&&campRevealed&&!campClear())||(gameState.panel===11&&boss.hp>0)||(gameState.panel===25&&treeMonster.hp>0&&treeMonster.phase!=="waiting"));window.actionQuestMusic?.set(danger?'danger':'main',modal.classList.contains('open'));}
    updateFtue();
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
  // Developer tools remain wired; flip this flag to restore the debug HUD.
  const DEBUG_ENABLED = false;
  const debugToggle = document.querySelector("#debug-toggle");
  debugToggle.closest(".debug").style.display=DEBUG_ENABLED?"":"none";
  const musicToggle=document.querySelector("#music-toggle");
  if(musicToggle)musicToggle.style.bottom=DEBUG_ENABLED?"48px":"14px";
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
    inBunnyHome=false;inMageHut=false;hasSword=true;
    gameState.panel = target;
    if(target===25&&!gameState.inventory.includes("Lightning Wand")){gameState.inventory.push("Lightning Wand");refreshUI();}
    const safe = target===1 ? [535,315] : target===6 ? [820,100] : target===11 ? [245,100] : target===7 ? [440,900] : target===8 ? [80,550] : target===13 ? [800,90] : target===18 ? [880,90] : target===16 ? [1450,620] : target===21 ? [510,90] : target===22 ? [90,620] : target===23 ? [90,480] : target===10 ? [910,90] : target===15 ? [735,90] : target===20 ? [1035,90] : target===25 ? [900,90] : target===4 ? [210,870] : target===5 ? [90,410] : target===9 ? [505,870] : target===14 ? [620,870] : target===19 ? [720,870] : target===24 ? [90,445] : currentPanel().roads[0]?.[0] || [WORLD_W / 2, WORLD_H / 2];
    hero.x = safe[0] === 0 ? 32 : safe[0] === WORLD_W ? WORLD_W-32 : safe[0];
    hero.y = safe[1] === 0 ? 32 : safe[1] === WORLD_H ? WORLD_H-32 : safe[1];
    keys.clear();
    closePopup();
    debugPanel.hidden = true;
    debugToggle.setAttribute("aria-expanded", "false");
    if(target===7)enterSeven();
    draw();
  });
  // Show the actual latest Team 3 source commit rather than a stale hardcoded number.
  // GitHub's public API is used only to read the commit; gameplay works if unavailable.
  if(DEBUG_ENABLED)fetch("https://api.github.com/repos/clarkwyatt/prototypes/commits?path=alpha-team-3-first-playable%2Fgame.js&per_page=1", {cache:"no-store"})
    .then(response => { if (!response.ok) throw Error("Commit lookup unavailable"); return response.json(); })
    .then(commits => {
      const sha = commits[0]?.sha;
      debugCommit.textContent = sha ? "Commit: " + sha.slice(0, 7) : "Commit: Unavailable";
    })
    .catch(() => { debugCommit.textContent = "Commit: Unavailable"; });
  window.addEventListener("resize", resize);
  refreshUI();
  resize();
  showFtue(1);
  // Suppress native context menus throughout the game, including HUD overlays.
  document.addEventListener("contextmenu",event=>{
    if(event.target instanceof Element&&event.target.closest("#game"))event.preventDefault();
  },true);
  window.addEventListener("blur",()=>keys.clear());
  document.addEventListener("visibilitychange",()=>{if(document.hidden)keys.clear();});
  window.actionQuestMusic?.show();
  updateFtue();
  requestAnimationFrame(update);
})();
