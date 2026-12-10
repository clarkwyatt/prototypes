// Team 4 foundation. Keep the existing route and wait for the team's map before adding more.
(() => {
// Shared Team 1 gold sparkle treatment. Set false for the original outline.
const GOLD_SPARKLE_HIGHLIGHTS=true;
const sparkleMaskCanvas=document.createElement("canvas");
const sparkleMaskCtx=sparkleMaskCanvas.getContext("2d");
function goldSparkleHighlight(shape,ox,oy,w,h,ctxOverride){
  const ctx=ctxOverride||worldHighlightContext();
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

const canvas=document.querySelector('#world'),ctx=canvas.getContext('2d'),game=document.querySelector('#game');
function worldHighlightContext(){return ctx;}
const questEl=document.querySelector('#quest-text'),itemsEl=document.querySelector('#items');
const layer=document.querySelector('#popup-layer'),closeButton=document.querySelector('#popup-close'),titleEl=document.querySelector('#popup-title'),copyEl=document.querySelector('#popup-copy'),actionsEl=document.querySelector('#popup-actions');
const W=1120,H=720,keys=new Set(),hero={x:W/2,y:H/2,speed:215};
const GRID_SIZE=5;
const sides={west:[-1,0,'east'],east:[1,0,'west'],north:[0,-1,'south'],south:[0,1,'north']};
const bounds={left:22,right:W-22,top:42,bottom:H-22};
let last=performance.now(),panel=1,elapsed=0;
let heroAttack=null;
let facing='south',heroHP=100,lastHeroHit=-1,knockedOut=false;
let activeHouse=0,houseExitPosition=null,interiorHouse=0;
let treehouseIntro=true;const roomHero={x:50,y:48};
// Interior art coordinates use percentages of the full room image.
const treehouseDoorShape='polygon(8% 100%,8% 30%,12% 20%,19% 10%,29% 3%,50% 0%,71% 3%,81% 10%,88% 20%,92% 30%,92% 100%)';
const treehouseDoorBounds={left:39, right:61, top:65, bottom:100};
function treehouseDoorNearby(){return Math.abs(roomHero.x-50)<17&&roomHero.y>=49&&roomHero.y<=67;}
function treehouseFloorBlocked(x,y){
 // Room movement is expressed in percentages of the INNER .treehouse-room
 // (the same coordinate space as the painted image and the room hero).
 // These are the boy's floor-contact coordinates, not screen/canvas pixels.
 if(interiorHouse===5){
  // House 5 cartographer's study. All positions are percentages of the
  // displayed inner room image; fy is the boy's floor-contact position.
  const fy=y+4;
  if(x<5||x>95||fy<16||fy>91)return true;
  if(fy<29)return true; // rear wall and mounted bookcases
  // Left bookcase, map drawers, ladder and scroll storage.
  if(x<25&&fy<62)return true;
  if(x<24&&fy>57&&fy<83)return true; // chests and stacked crates
  // Desk beneath the window, stool and writing supplies.
  if(x>39&&x<72&&fy>36&&fy<49)return true;
  if(x>49&&x<60&&fy>47&&fy<59)return true; // stool
  // Tall locked wardrobe and right-hand scroll shelves.
  if(x>72&&fy<59)return true;
  // Map table, books, globe and lower-right crates.
  if(x>76&&fy>54&&fy<83)return true;
  if(x>39&&x<61&&fy>72)return true; // painted foreground door
  return false;
 }
 if(interiorHouse===4){
  // House 4 carpenter's workshop: percentages of the inner room artwork.
  // Collision follows floor-contact (feet), not the sprite center.
  const fy=y+4;
  if(x<5||x>95||fy<16||fy>91)return true;
  if(fy<29)return true; // back wall, window and mounted tools
  // Workbench, timber barrel, tools and stool along the left.
  if(x<44&&fy>31&&fy<65)return true;
  if(x<16&&fy>62&&fy<82)return true; // lower-left wooden crate
  // Chopping stump, axe and upright boards beneath the window.
  if(x>45&&x<60&&fy>38&&fy<60)return true;
  // Right-hand drawer cabinet: allow approach along its front and left side.
  if(x>64&&x<80&&fy>38&&fy<58)return true;
  // Tall locked cupboard and barrel, behind the approach to the drawers.
  if(x>80&&fy>25&&fy<59)return true;
  // Two stacked crates along the right edge.
  if(x>82&&fy>53&&fy<83)return true;
  // Keep the foreground doorway solid while leaving both rugs walkable.
  if(x>39&&x<61&&fy>72)return true;
  return false;
 }
 if(interiorHouse===3){
  // House 3 apothecary: coordinates are percentages of the displayed room,
  // and fy tracks the character's feet rather than the sprite center.
  const fy=y+4;
  if(x<5||x>95||fy<17||fy>91)return true;
  if(fy<28)return true; // rear wall, shelves and window
  if(x<28&&fy<62)return true; // left potion shelves and drawers
  if(x<17&&fy>58&&fy<83)return true; // left chest and crate; leave room to approach
  if(x>28&&x<72&&fy>33&&fy<52)return true; // apothecary workbench
  if(x>72&&fy<62)return true; // right-hand drawer cabinet and barrel
  if(x>76&&fy>59&&fy<85)return true; // herb crate and mushroom box
  if(x>39&&x<61&&fy>72)return true; // foreground exit door
  return false;
 }
 if(interiorHouse===2){
  // House 2 study: room-relative percentages, using the boy's feet.
  const fy=y+4;
  if(x<5||x>95||fy<16||fy>91)return true;
  if(fy<29)return true;
  if(x<17&&fy<69)return true; // globe, drawers, plants and bookcase
  if(x>17&&x<39&&fy>35&&fy<65)return true; // desk, chair and lamp
  if(x>39&&x<64&&fy<48)return true; // window cabinet
  if(x>64&&x<80&&fy<55)return true; // tall cabinet and drawers
  if(x>80&&fy<58)return true; // right-hand cabinets
  if(x>79&&fy>55&&fy<78)return true; // emerald chest and scroll crate
  if(x>91&&fy>77)return true; // lower-right books and planter
  if(x<13&&fy>79)return true; // lower-left planter
  if(x>39&&x<61&&fy>72)return true; // painted exit door
  return false;
 }
 if(interiorHouse===1){
  const fy=y+4; // the sprite is centered at y; its feet extend below that
  if(x<5||x>95||fy<13||fy>91)return true;
  // Top wall and mounted shelving, with open floor beneath.
  if(fy<24)return true;
  // Locker and hanging rope at left; stay out of the painted cabinet.
  if(x<24&&fy<55)return true;
  // Table, stools and fruit bowl: close fitting footprint.
  if(x>21&&x<47&&fy>39&&fy<59)return true;
  // Main chest, baskets, barrel and bed on the right.
  if(x>49&&x<62&&fy>36&&fy<51)return true;
  if(x>63&&x<77&&fy>34&&fy<49)return true;
  if(x>75&&fy>39&&fy<72)return true;
  // Lower left storage chest and coil of rope.
  if(x<22&&fy>63&&fy<84)return true;
  // Lower right basket and crate.
  if(x>76&&fy>67&&fy<86)return true;
  // Solid painted exit door, while allowing approach from the rug.
  if(x>39&&x<61&&fy>72)return true;
  return false;
 }
 // Other house interiors retain their existing movement limits.
 // Do NOT apply these limits to the starting treehouse: its left floor
 // extends well beyond x=29% and was being blocked invisibly.
 if(interiorHouse){
  if(x<29||x>79||y<31||y>76)return true;
  if(x>39&&x<61&&y>64)return true;
  return false;
 }
 // Starting treehouse: preserve the clear floor to the left of the table.
 // All coordinates follow the full painted room, with feet at y+4.
 const fy=y+4;
 if(x<7||x>94||fy<29||fy>91)return true;
 if(x>39&&x<61&&fy>72)return true; // arched exit door
 if(x>17&&x<39&&fy>35&&fy<62)return true; // round table and stools
 if(x<18&&fy>64&&fy<86)return true; // left storage chest and scrolls
 if(x>68&&x<90&&fy>32&&fy<70)return true; // bed and footlocker
 if(x>79&&fy>69&&fy<87)return true; // berry basket and travel chest
 return false;
}
const inventory=new Set(),flags=new Set();
const panels=Array.from({length:GRID_SIZE*GRID_SIZE},(_,i)=>({
 id:i+1,row:Math.floor(i/GRID_SIZE),col:i%GRID_SIZE,exits:{},objects:[]
}));
const quest={started:false,emeralds:0,gateKey:false,gateOpen:false};
// Register both ends together so the opening and path line up across the seam.
function connect(id,side,at,halfWidth,canExit=()=>true){
 const from=panels[id-1], [dx,dy,opposite]=sides[side];
 if(!from)return;
 const col=from.col+dx,row=from.row+dy;
 if(col<0||col>=GRID_SIZE||row<0||row>=GRID_SIZE)return;
 const to=panels[row*GRID_SIZE+col];
 from.exits[side]={to:to.id,at,halfWidth,canExit};
 to.exits[opposite]={to:from.id,at,halfWidth,canExit};
}
// Global path tolerance: generous transition openings for art-width variations.
const PATH_EXIT_HALF_WIDTH=90;
connect(1,'east',H/2,PATH_EXIT_HALF_WIDTH);
connect(2,'east',H/2,PATH_EXIT_HALF_WIDTH,()=>quest.gateOpen);
// Exact student-approved routes. Register each seam once; connect() makes it reciprocal.
// Unlisted panels have no paths.
const mapLinks=[
 [3,'south'],  // 3 ↔ 8
 [8,'east'],   // 8 ↔ 9
 [8,'south'],  // 8 ↔ 13
 [9,'south'],  // 9 ↔ 14
 [13,'east'],  // 13 ↔ 14
 [13,'south'], // 13 ↔ 18
 [14,'east'],  // 14 ↔ 15
 [15,'south'], // 15 ↔ 20
 [16,'east'],  // 16 ↔ 17
 [16,'south'], // 16 ↔ 21
 [17,'east'],  // 17 ↔ 18
 [21,'east'],  // 21 ↔ 22
 [22,'east'],  // 22 ↔ 23
 [23,'east'],  // 23 ↔ 24
 [24,'east']   // 24 ↔ 25
];
for(const [id,side] of mapLinks)connect(id,side,side==='north'||side==='south'?W/2:H/2,PATH_EXIT_HALF_WIDTH);
// Panel 9's organic path exits south right of center. Match Panel 14's
// north entry to the same seam coordinate so both directions are traversable.
// Panel 16's lower opening and Panel 21's upper entrance share a wide corridor.
const campExit=panels[15].exits.south;
if(campExit){campExit.at=W/2;campExit.halfWidth=155;}
const campEntrance=panels[20].exits.north;
if(campEntrance){campEntrance.at=W/2;campEntrance.halfWidth=155;}
// Match each end to its painted path, including the offset camp gate.
for(const [id,side,at,halfWidth] of [[21,'east',315,70],[22,'west',445,60],[22,'east',315,60],[23,'west',315,60],[23,'east',340,65],[24,'west',450,55]]){
 const e=panels[id-1].exits[side];if(e){e.at=at;e.halfWidth=halfWidth;}
}
const forestSeamX=W*0.595;
for(const [id,side] of [[9,'south'],[14,'north']]){
 const exit=panels[id-1].exits[side];
 if(exit){exit.at=forestSeamX;exit.halfWidth=105;}
}


// A thicket blocks the southern path from Panel 8 until cut with the sword.
const brambleOutline=new Path2D('M -93 24 L -88 -22 L -58 -40 L -20 -25 L 17 -43 L 57 -25 L 90 -19 L 95 24 Z');
const brambleArt={};
for(const orientation of ['horizontal','vertical']){
 const img=new Image();brambleArt[orientation]={img};
 img.onload=()=>{
  const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
  const g=c.getContext('2d');g.drawImage(img,0,0);
  const p=g.getImageData(0,0,c.width,c.height).data;
  let l=c.width,t=c.height,r=-1,b=-1;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(p[(y*c.width+x)*4+3]>24){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}
  if(r<l)return;
  const w=r-l+1,h=b-t+1,dw=orientation==='horizontal'?210:Math.min(110,210*w/h),dh=orientation==='vertical'?210:Math.min(110,210*h/w);
  Object.assign(brambleArt[orientation],{l,t,w,h,dw,dh});
  const left=[],right=[];
  for(let y=t;y<=b;y+=Math.max(1,Math.floor(h/70))){
   let lo=r+1,hi=l-1;
   for(let x=l;x<=r;x++)if(p[(y*c.width+x)*4+3]>48){lo=Math.min(lo,x);hi=Math.max(hi,x);}
   if(hi>=lo){left.push([(lo-l)/w*dw-dw/2,(y-t)/h*dh-dh/2]);right.push([(hi-l)/w*dw-dw/2,(y-t)/h*dh-dh/2]);}
  }
  if(left.length){const q=new Path2D();q.moveTo(...left[0]);for(const pt of left.slice(1))q.lineTo(...pt);for(const pt of right.reverse())q.lineTo(...pt);q.closePath();
   for(const panel of panels)for(const o of panel.objects)if((orientation==='horizontal'?['southBrambles','northBrambles']:['westBrambles','eastBrambles']).includes(o.id))o.outline=q;
  }
 };
 img.src='./assets/obstacles/team4_brambles_'+orientation+'.png';
}
function drawBrambleArt(ctx,x,y,orientation){
 const a=brambleArt[orientation];if(!a.w)return;
 ctx.drawImage(a.img,a.l,a.t,a.w,a.h,x-a.dw/2,y-a.dh/2,a.dw,a.dh);
}
panels[7].objects.push({
 id:'southBrambles',name:'Thorny Brambles',x:W/2,y:H-65,
 outline:brambleOutline,reach:75,solid:true,
 isVisible:()=>!flags.has('southBramblesCleared'),
 description:'A wall of cruel, tangled thorns seals the southern trail. Bare hands cannot break these iron-hard vines. A keen blade may be the only way through.',
 draw(ctx){drawBrambleArt(ctx,this.x,this.y,'horizontal')},
 actions:[{label:'CUT BRAMBLES',primary:true,available:()=>flags.has('swordEquipped'),run:()=>{
  beginBrambleCut('southBramblesCleared');
 }}]
});
// The two ends of the 8 ↔ 13 trail are one shared bramble barrier.
panels[12].objects.push({
 id:'northBrambles',name:'Thorny Brambles',x:W/2,y:65,
 outline:brambleOutline,reach:85,solid:true,
 isVisible:()=>!flags.has('southBramblesCleared'),
 description:'A dense tangle of thorns seals the northern path. The vines seem to be part of the same stubborn growth blocking the trail farther north. A sharp sword might cut through them.',
 draw(ctx){drawBrambleArt(ctx,this.x,this.y,'horizontal')},
 actions:[{label:'CUT BRAMBLES',primary:true,available:()=>flags.has('swordEquipped'),run:()=>{
  beginBrambleCut('southBramblesCleared');
 }}]
});
// Panel 14: the western trail stays sealed until this route is introduced later.
// Reuse the Panel 8 bramble artwork, rotated across the horizontal path.
const westBramblesY=H/2;
const westBramblesOutline=new Path2D('M -24 -93 L 22 -88 L 40 -58 L 25 -20 L 43 17 L 25 57 L 19 90 L -24 95 Z');
panels[13].objects.push({
 id:'westBrambles',name:'Thorny Brambles',x:65,y:westBramblesY,
 outline:westBramblesOutline,reach:85,solid:true,
 isVisible:()=>!flags.has('westBramblesCleared'),
 description:'A vicious snarl of thorny vines has swallowed the western trail. Your sword may be able to cut through them.',
 draw(ctx){drawBrambleArt(ctx,this.x,this.y,'vertical')},
 actions:[{label:'CUT BRAMBLES',primary:true,available:()=>flags.has('swordEquipped'),run:()=>{
  beginBrambleCut('westBramblesCleared');
 }}]
});
panels[12].objects.push({
 id:'eastBrambles',name:'Thorny Brambles',x:W-65,y:westBramblesY,
 outline:westBramblesOutline,reach:85,solid:true,
 isVisible:()=>!flags.has('westBramblesCleared'),
 description:'A vicious snarl of thorny vines has swallowed the eastern trail. Your sword may be able to cut through them.',
 draw(ctx){drawBrambleArt(ctx,this.x,this.y,'vertical')},
 actions:[{label:'CUT BRAMBLES',primary:true,available:()=>flags.has('swordEquipped'),run:()=>{
  beginBrambleCut('westBramblesCleared');
 }}]
});
// Panel 1 art: the treehouse doorway is part of the painted background.
// Keep its interactive outline separate from the image and never repaint it.
const DOOR_REACH=48;
const treehouseDoorOutline=new Path2D('M -54 70 L -54 -15 Q -54 -64 0 -64 Q 54 -64 54 -15 L 54 70 Z');
panels[0].objects.push({
 id:'treehouseDoor',name:'Treehouse Door',x:270,y:181,
 outline:treehouseDoorOutline,reach:DOOR_REACH,solid:false,
 description:'The doorway back into the treehouse.',
 draw(){},
 actions:[{label:'ENTER',primary:true,run:()=>{closePopup();showTreehouse()}}]
});
// Collision polygons trace the permanent treehouse, roots, rocks and forest edges.
// Doorway remains a clickable hotspot; solid scenery never draws over the artwork.
// Panel 1: only the elevated treehouse structure is solid. The complete
// winding dirt path and every stepping stone remain walkable.
// Obstacles traced from the approved 1632x960 Panel 1 artwork, scaled to W/H.
// Keep the central winding trail, stepping stones and treehouse steps walkable.
function insideEllipse(x,y,cx,cy,rx,ry){return ((x-cx)/rx)**2+((y-cy)/ry)**2<1}
function panelOneBlocked(x,y){
 const edge=26;
 if(x<edge||y<edge||y>H-edge)return true;
 if(x>W-edge&&Math.abs(y-H/2)>PATH_EXIT_HALF_WIDTH-14)return true;
 // Treehouse walls, supporting trunk and roots, excluding the steps.
 if(x<205&&y<360)return true;
 if(insideEllipse(x,y,110,365,105,62))return true;
 if(insideEllipse(x,y,465,305,115,92))return true; // broad right-hand roots
 // Fallen log and large rune stones in the forest.
 if(insideEllipse(x,y,697,275,88,36))return true;
 if(insideEllipse(x,y,566,208,54,58))return true;
 if(insideEllipse(x,y,855,225,52,80))return true;
 if(insideEllipse(x,y,922,490,55,86))return true;
 // Dense shrubs and rock clusters along the lower edge.
 if(insideEllipse(x,y,247,575,65,48))return true;
 if(insideEllipse(x,y,470,604,38,37))return true;
 if(insideEllipse(x,y,845,680,75,43))return true;
 return false;
}
const housePositions=[[210,230],[410,230],[610,230],[310,520],[570,520]];
// Measured from approved Panel 2 art, converted from 1632x960 to 1120x720 canvas.
const houseDoorPositions=[[190,221],[438,221],[665,221],[229,547],[600,547]];
// These local outlines are shared by the art, green glow, clicks, and collision.
const houseOutline=new Path2D('M -53 -24 L 0 -65 L 53 -24 H 43 V 44 H -43 V -24 Z');
const villagerOutline=new Path2D('M -12 -29 H 12 V -21 C 17 -11 8 -4 6 -4 H 13 V 25 H 10 V 37 H 3 V 25 H -2 V 37 H -9 V 25 H -13 V -4 H -6 C -8 -4 -17 -11 -12 -21 Z');
// The gate is painted at the northeast bend of the approved Panel 2 art.
// Its silhouette includes the two posts and arched double doors.
const gateOutline=new Path2D('M -91 68 L -91 -59 L -79 -75 L -63 -75 L -54 -60 Q 0 -112 54 -60 L 63 -75 L 79 -75 L 91 -59 L 91 68 Z');
const house=(x,y,index)=>({
 id:'house'+index,name:'Village House',x:houseDoorPositions[index-1][0],y:houseDoorPositions[index-1][1],
 outline:new Path2D('M -19 29 L -19 -17 Q -19 -38 0 -38 Q 19 -38 19 -17 L 19 29 Z'),solid:false,reach:DOOR_REACH,
 description:'A village house. Inside is a chest that may contain an emerald.',
 draw(ctx){if(!panelTwoArtReady())drawHouse(ctx,x,y)},
 actions:[{label:'OPEN',primary:true,run:()=>enterHouse(index)}],
 emeraldAction:[{label:'SEARCH',primary:true,available:()=>!flags.has('emerald'+index),run:()=>{
  if(!quest.started){copyEl.textContent='A cozy room with shelves and a small chest.';actionsEl.replaceChildren();return}
  flags.add('emerald'+index);quest.emeralds++;for(const name of [...inventory])if(name.endsWith(' / 5 Emeralds'))removeItem(name);addItem(quest.emeralds+' / 5 Emeralds');
  copyEl.textContent='You search the house and find an emerald!';actionsEl.replaceChildren();
  setQuest(quest.emeralds<5?'Find 5 Emeralds in the Houses ('+quest.emeralds+'/5)':'Bring 5 Emeralds to the Villager');
 }}]
});
panels[1].objects.push(...housePositions.map(([x,y],i)=>house(x,y,i+1)));
panels[1].objects.push({
 id:'villager',name:'Villager',kind:'npc',x:108,y:276,outline:villagerOutline,reach:100,
 description:'An elder keeps watch over the sealed village gate, his expression heavy with an old secret.',
 dialogue:'Long ago, five green stars were entrusted to the keepers of this village. Their light has faded from memory, yet the old gate remembers. Seek the scattered stones where our people guard their dearest possessions. Bring their light together, and I shall open the road beyond.',
 draw(ctx){drawVillager(ctx,this.x,this.y)},
 actions:[{label:'TALK',primary:true,run:()=>{
  if(quest.gateKey||quest.gateOpen){copyEl.textContent='The road is yours now, brave traveler. May the old stars watch over your steps.';return}
  if(!quest.started){quest.started=true;setQuest('Find 5 Emeralds in the Houses ('+quest.emeralds+'/5)');copyEl.textContent='Five green stars once protected this village. Their keepers hid them among treasured belongings. Search carefully, and bring the stones to me. Only then may the ancient gate be unsealed.';return}
  if(quest.emeralds<5){copyEl.textContent='I sense '+quest.emeralds+' of the five green stars in your keeping. The others still slumber somewhere in the village. Seek what our people have hidden away.';return}
  quest.gateKey=true;for(const name of [...inventory])if(name.endsWith(' / 5 Emeralds'))removeItem(name);addItem('Gate Key');setQuest('Unlock the Village Gate');copyEl.textContent='The five stars shine as one again! You have restored an ancient promise. Take this key, brave traveler, and let the road beyond our walls be yours.';
   appendItemReward('a Gate Key');
 }}]
});
panels[1].objects.push({
 id:'gate',name:'Village Gate',x:982,y:266,outline:gateOutline,solid:false,reach:90,
 description:'The ancient village gate stands open, revealing the road into the forest.',
 draw(ctx){/* Gate is already painted into the locked/unlocked background. */},
 actions:[{label:quest.gateOpen?'ENTER':'OPEN',primary:true,run:()=>{
 if(quest.gateOpen){closePopup();panel=3;placeHeroSafely(bounds.left+45,H/2);return;}
 if(!quest.gateKey){copyEl.textContent='The gate is locked. A villager might have the key.';return}
 quest.gateOpen=true;quest.gateKey=false;removeItem('Gate Key');setQuest('Explore Beyond the Village');closePopup();
 }}]
});
// Step 3: simple interactive unicorn in Panel 3. Art polish comes later.
let unicornOutline=new Path2D('M -48 -60 L 48 -60 L 48 24 L -48 24 Z');
const unicornArt=new Image();
let unicornCrop=null;
unicornArt.onload=()=>{
 const c=document.createElement('canvas');c.width=unicornArt.naturalWidth;c.height=unicornArt.naturalHeight;
 const g=c.getContext('2d');g.drawImage(unicornArt,0,0);
 const p=g.getImageData(0,0,c.width,c.height).data;
 let l=c.width,t=c.height,r=-1,b=-1;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(p[(y*c.width+x)*4+3]>24){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}
 if(r<l||b<t)return;
 const w=r-l+1,h=b-t+1,scale=1.25*Math.min(96/w,93/h),dw=w*scale,dh=h*scale;
 unicornCrop={l,t,w,h,dw,dh};
 const outline=new Path2D();
 for(let y=t;y<=b;y+=Math.max(1,Math.floor(h/100))){
  let start=-1;
  for(let x=l;x<=r+1;x++){
   const opaque=x<=r&&p[(y*c.width+x)*4+3]>48;
   if(opaque&&start<0)start=x;
   if(!opaque&&start>=0){outline.rect((start-l)*scale-dw/2,(y-t)*scale+24-dh,(x-start)*scale,Math.min(Math.max(1,Math.floor(h/100)),b-y+1)*scale);start=-1;}
  }
 }
 // Use a single outer contour rather than stroking individual scan lines.
 const left=[],right=[];
 for(let y=t;y<=b;y+=Math.max(1,Math.floor(h/40))){
  let lo=r+1,hi=l-1;
  for(let x=l;x<=r;x++)if(p[(y*c.width+x)*4+3]>48){lo=Math.min(lo,x);hi=Math.max(hi,x);}
  if(hi>=lo){left.push([(lo-l)*scale-dw/2,(y-t)*scale+24-dh]);right.push([(hi-l)*scale-dw/2,(y-t)*scale+24-dh]);}
 }
 if(left.length){const q=new Path2D();q.moveTo(...left[0]);for(const pt of left.slice(1))q.lineTo(...pt);for(const pt of right.reverse())q.lineTo(...pt);q.closePath();unicornOutline=q;for(const id of [3,15,23])for(const o of panels[id-1].objects)if(o.id==='unicorn'||o.id==='returningUnicorn'||o.id==='dragonWarningUnicorn'){if(id===15){const mirrored=new Path2D();mirrored.addPath(q,new DOMMatrix([-1,0,0,1,0,0]));o.outline=mirrored;}else o.outline=q;}}
};
unicornArt.src='./assets/npcs/team4_unicorn.png';
function drawUnicorn(ctx,x,y,flip=false){
 if(!unicornCrop)return;
 const {l,t,w,h,dw,dh}=unicornCrop;
 ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.drawImage(unicornArt,l,t,w,h,-dw/2,24-dh,dw,dh);ctx.restore();
}
panels[2].objects.push({
 id:'unicorn',name:'Unicorn',kind:'npc',x:775,y:490,outline:unicornOutline,reach:100,
 description:'A beautiful unicorn stands beside the path.',
 dialogue:'Hush, wanderer. Beyond these trees, shadows have begun to stir. Do not face them empty-handed. Deep within the forest lies a blade forgotten by time. Seek it, and you may yet walk these paths unharmed.',
 draw(ctx){drawUnicorn(ctx,this.x,this.y)},
 actions:[{label:'TALK',primary:true,run:()=>{
  flags.add('unicornWarning');
  setQuest('Find the Rainbow Sword');
  copyEl.textContent='Hush, wanderer. Beyond these trees, shadows have begun to stir. Do not face them empty-handed. Deep within the forest lies a blade forgotten by time. Seek it, and you may yet walk these paths unharmed.';
 }}]
});
// Step 4 foundation: find and equip the sword; combat will be added later.
const swordOutline=new Path2D('M -8 -64 L 8 -64 L 9 -30 L 24 -30 L 24 -17 L 10 -17 L 10 64 L 0 88 L -10 64 L -10 -17 L -24 -17 L -24 -30 L -9 -30 Z');
function drawSword(ctx,x,y){
 ctx.save();ctx.translate(x,y);
 ctx.fillStyle='#cbd9e0';ctx.fill(swordOutline);
 ctx.fillStyle='#89b7d0';ctx.fillRect(-3,-48,6,52);
 ctx.fillStyle='#8c663a';ctx.fillRect(-19,6,38,7);ctx.fillRect(-4,13,8,17);
 ctx.fillStyle='#e4c565';ctx.beginPath();ctx.arc(0,30,6,0,Math.PI*2);ctx.fill();
 ctx.restore();
}
// The unicorn reappears at the sword once it has been equipped.
panels[14].objects.push({
 id:'returningUnicorn',name:'Unicorn',kind:'npc',x:390,y:480,
 outline:unicornOutline,reach:110,
 description:'The Unicorn has stepped through a shimmer of ancient starlight.',
 isVisible:()=>flags.has('swordEquipped')&&!swordRevealPending,
 draw(ctx){drawUnicorn(ctx,this.x,this.y,true)},
 actions:[{label:'TALK',primary:true,run:()=>{
  flags.add('armorWarning');
  setQuest('Find Leather Armor');
  copyEl.textContent=unicornSwordWarning;
 }}]
});
panels[14].objects.push({
 id:'forestSword',name:'Rainbow Sword',x:805,y:270,outline:swordOutline,reach:145,
 description:'An enchanted blade rests upon an ancient tree stump, shimmering with every color of the rainbow. Its golden hilt holds a brilliant sapphire, and ribbons of magical light swirl around its edge. A legendary weapon worthy of a brave hero.',
 isVisible:()=>!flags.has('swordEquipped'),
 draw(ctx){if(!(panelFifteenSwordArt.complete&&panelFifteenSwordArt.naturalWidth>0))drawSword(ctx,this.x,this.y)},
 actions:[{label:'EQUIP',primary:true,run:()=>{
  if(flags.has('swordEquipped'))return;
  flags.add('swordEquipped');
  addItem('Rainbow Sword');
  setQuest('Talk to the Unicorn');
  closePopup();
  beginSwordReveal();
 }}]
});
// Leather armor pickups appear after the sword is equipped.
// Keep these small and away from the center paths until the art pass.
const armorPieces=[
 {panel:14,name:'Breastplate',x:230,y:514,outline:new Path2D('M -51 -15 L -34 -34 L -17 -26 L -3 -41 L 7 -26 L 27 -30 L 41 -11 L 31 4 L 51 19 L 31 38 L 10 26 L -7 34 L -24 19 L -45 11 Z')},
 {panel:13,name:'Helm',x:319,y:161,outline:new Path2D('M -46 -22 L -27 -52 L -14 -34 L 7 -45 L 17 -26 L 38 -19 L 24 0 L 51 15 L 34 34 L 10 26 L 0 45 L -17 26 L -38 15 Z')},
 {panel:18,name:'Gauntlets',x:319,y:165,outline:new Path2D('M -46 -22 L -31 -52 L -15 -35 L 3 -47 L 17 -26 L 34 -22 L 24 -4 L 48 11 L 31 30 L 10 23 L 0 41 L -17 23 L -38 11 Z')},
 {panel:17,name:'Greaves',x:477,y:585,outline:new Path2D('M -67 -34 L -55 -60 L -31 -45 L -14 -60 L -3 -34 L 21 -45 L 38 -22 L 65 0 L 51 26 L 27 38 L 3 23 L -17 53 L -38 30 L -58 19 Z')},
 {panel:16,name:'Boots',x:144,y:480,outline:new Path2D('M -48 -49 L -27 -60 L -12 -45 L 7 -47 L 24 -34 L 45 -22 L 27 -11 L 14 15 L -3 4 L -21 23 L -31 -4 L -45 -11 Z')}
];
// Each armor piece is concealed in a patch of outer foliage; no armor art is drawn.
const foliageOutline=new Path2D('M -49 17 Q -64 -7 -44 -26 Q -35 -51 -8 -38 Q 17 -53 37 -31 Q 62 -20 49 7 Q 56 31 25 35 Q -5 48 -25 33 Q -48 39 -49 17 Z');
const armorDescriptions={
 Breastplate:'The branches are tangled around a battered leather breastplate. A goblin must have hidden it here, then forgotten its hiding place.',
 Helm:'Beneath the leaves rests a leather helm, tucked away from prying eyes by a careless goblin.',
 Gauntlets:'A pair of sturdy leather gauntlets lies beneath the brambles, wrapped in damp moss.',
 Greaves:'Two leather greaves have been pushed into the undergrowth, nearly swallowed by the ferns.',
 Boots:'Deep in the thicket, a pair of goblin-stashed leather boots awaits a new owner.'
};
for(const piece of armorPieces){
 panels[piece.panel-1].objects.push({
  id:'armor'+piece.name,name:'Dense Foliage',x:piece.x,y:piece.y,
  outline:piece.outline||foliageOutline,reach:105,
  description:'The leaves here have been disturbed. Something may be hidden beneath them.',
  isVisible:()=>flags.has('swordEquipped')&&!flags.has('equipped'+piece.name),
  // The existing foliage belongs to the background artwork, not a new drawn object.
  draw(){},
  actions:[{label:'SEARCH',primary:true,run:()=>{
   if(flags.has('equipped'+piece.name))return;
   flags.add('equipped'+piece.name);
   updateEquipment();
   const count=armorPieces.filter(p=>flags.has('equipped'+p.name)).length;
   setQuest(count===armorPieces.length?'Explore the Goblin Camp':'Find Leather Armor ('+count+'/5)');
   copyEl.textContent=armorDescriptions[piece.name];
   appendItemReward(piece.name==='Gauntlets'?'Leather Gauntlets':'Leather '+piece.name);
  }}]
 });
}
// Step 5: lightweight combat prototype; goblins only live in the camp.
const goblins=[
 {x:355,y:390,hp:50,lastAttack:-1,attackStart:-10,hitDone:false,variant:0},
 {x:755,y:445,hp:50,lastAttack:-1,attackStart:-10,hitDone:false,variant:1},
 {x:500,y:555,hp:50,lastAttack:-1,attackStart:-10,hitDone:false,variant:2}
];
// Reusable, fully drawn sword with blade, crossguard, grip and pommel.
// Tip points toward local negative Y; rotate the whole weapon to swing.
const campGateOutline=new Path2D('M -52 -95 L 53 -65 L 53 95 L -52 45 Z');
panels[20].objects.push({
 id:'campGate',name:'Goblin Camp Gate',x:975,y:260,outline:campGateOutline,reach:55,
 isVisible:()=>!flags.has('campGateOpen'),solid:true,
 description:'The heavy wooden gate is locked.',
 draw(){},
 actions:[{label:'USE GOBLIN CAMP KEY',primary:true,available:()=>inventory.has('Goblin Camp Key'),run:()=>{
  flags.add('campGateOpen');removeItem('Goblin Camp Key');
  setQuest('Explore Beyond the Goblin Camp');closePopup();
 }}]
});
panels[20].objects.push({
 id:'campGateOpen',name:'Goblin Camp Gate',x:975,y:260,outline:campGateOutline,reach:55,solid:false,
 isVisible:()=>flags.has('campGateOpen'),description:'The gate stands open.',
 draw(){},
 actions:[{label:'ENTER',primary:true,run:()=>{closePopup();panel=22;placeHeroSafely(bounds.left+45,445);}}]
});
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
const goblinSprites={north:{},south:{},west:{},east:{}};
const goblinDirection=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?(dx<0?'west':'east'):(dy<0?'north':'south');
async function loadGoblinSprites(){
 try{
  const response=await fetch('./assets/team4_goblin_sprites_v1.zip',{cache:'no-store'});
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
function drawGoblins(){
 if(panel!==21)return;
 for(const g of goblins){
  const age=elapsed-g.attackStart;
  const pose=age>=0&&age<.5?'windup':age>=.5&&age<.65?'strike':'idle';
  const dir=g.direction||'south',frames=goblinSprites[dir];
  const idle=frames.idle||goblinSprites.south.idle||Object.values(goblinSprites).find(f=>f.idle)?.idle;
  const frame=g.hp<=0?idle:frames[pose]||idle;
  if(!frame)continue;
  const h=74,w=frame.w*h/frame.h;
  ctx.save();ctx.translate(g.x,g.y);
  ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(0,22,23,7,0,0,Math.PI*2);ctx.fill();
  if(g.hp<=0){
   ctx.save();ctx.translate(0,10);ctx.rotate(-Math.PI/2);
   ctx.drawImage(frame.img,-w/2,-h/2,w,h);ctx.restore();
   for(let i=0;i<3;i++){
    const t=elapsed*2.1+i*Math.PI*2/3;
    const sx=Math.cos(t)*19,sy=-43+Math.sin(t)*6;
    ctx.save();ctx.translate(sx,sy);ctx.rotate(t);
    ctx.fillStyle='#ffe77c';ctx.beginPath();
    for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,rad=k%2?4:9;ctx.lineTo(Math.cos(a)*rad,Math.sin(a)*rad)}
    ctx.closePath();ctx.fill();ctx.restore();
   }

  }else{
   ctx.drawImage(frame.img,-w/2,22-h,w,h);
   ctx.fillStyle='#412e29';ctx.fillRect(-23,-60,46,5);
   ctx.fillStyle='#dc5b4d';ctx.fillRect(-23,-60,46*g.hp/50,5);
  }
  ctx.restore();
 }
}

const dragonSprites={north:{},south:{},west:{},east:{}};
let dragonRenderScale=0;
function dragonScale(){return dragonRenderScale||0.25;}
async function loadDragonSprites(){
 try{
  const response=await fetch('./assets/team4_dragon_sprites_v1.zip',{cache:'no-store'});
  if(!response.ok)throw Error('Dragon ZIP unavailable');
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
   const pose=/defeat|knockout|lying|fallen/.test(file)?'defeated':/stun/.test(file)?'stunned':/exhaust|vulnerab|recover/.test(file)?'recover':/damage|hurt|hit/.test(file)?'hurt':/fly|flying|flight|wing/.test(file)?(/lower|down|02/.test(file.replace(direction[0],''))?'fly2':'fly1'):/earth|slam|stomp/.test(file)?(/wind|prepare|rear/.test(file)?'slamWind':'slam'):/fire|breath/.test(file)?(/wind|prepare|inhale/.test(file)?'fireWind':'fire'):/walk/.test(file)?'walk':'idle';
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
   if(rr>=l&&b>=t){const sprite=document.createElement('canvas');sprite.width=rr-l+1;sprite.height=b-t+1;sprite.getContext('2d').drawImage(img,l,t,sprite.width,sprite.height,0,0,sprite.width,sprite.height);dragonSprites[dir][pose]={img:sprite,l:0,t:0,w:sprite.width,h:sprite.height};}
  }
  const reference=dragonSprites.west.idle||dragonSprites.east.idle;
  const fallback=dragonSprites.south.idle||dragonSprites.north.idle;
  dragonRenderScale=reference?420/reference.w:fallback?180/fallback.h:0.25;
 }catch(error){console.warn('Dragon sprites:',error);}
}


loadDragonSprites();
const dragon={x:650,y:470,hp:300,state:'waiting',t:0,dir:'west',angle:Math.PI,cycle:0,attack:'fire',targets:[],hit:false,hurt:0};
function resetDragon(){Object.assign(dragon,{x:650,y:470,hp:300,state:'waiting',t:0,dir:'west',angle:Math.PI,cycle:0,attack:'fire',targets:[],hit:false,hurt:0});}
function dragonState(state){dragon.state=state;dragon.t=0;dragon.hit=false;}
function dragonDamage(amount,x,y){
 if(elapsed-lastHeroHit<1||knockedOut)return;
 lastHeroHit=elapsed;heroHP=Math.max(0,heroHP-amount);
 const a=Math.atan2(hero.y-y,hero.x-x);const nx=hero.x+Math.cos(a)*25,ny=hero.y+Math.sin(a)*25;
 if(!blocked(nx,ny)){hero.x=nx;hero.y=ny;}
 if(!heroHP)knockout();
}
function dragonSwordHit(){
 const d=dragon;if(!['aim','wind','recover','strike'].includes(d.state))return;
 const dx=d.x-hero.x,dy=d.y-hero.y,v={north:[0,-1],south:[0,1],west:[-1,0],east:[1,0]}[facing];
 if(Math.hypot(dx,dy)>155||dx*v[0]+dy*v[1]<-15)return;
 d.hp=Math.max(0,d.hp-(d.state==='recover'?20:10));d.hurt=elapsed+.15;
 if(!d.hp){dragonState('defeated');flags.add('dragonDefeated');addItem('Castle Key');setQuest('Unlock the Castle Gate');
 activeObject={id:'dragonReward'};titleEl.textContent='Dragon Vanquished!';copyEl.textContent='The mighty Dragon has been vanquished! The treasures of the castle are finally within your reach.';appendItemReward('Castle Key');showDialogueCard();}
}
const DRAGON_SLAM_RANGE=245,DRAGON_SLAM_DURATION=.85;
function dragonSlamRadius(d){return DRAGON_SLAM_RANGE*Math.min(1,d.t/DRAGON_SLAM_DURATION);}
function updateDragon(dt){
 if(panel!==24||activeObject||knockedOut||flags.has('dragonDefeated'))return;
 const d=dragon;d.t+=dt;
 const phase=d.hp>210?1:d.hp>90?2:3;
 if(d.state==='waiting'){if(!dragonRenderScale||!Object.values(dragonSprites).some(f=>f.idle))return;heroHP=100;setQuest('Defeat the Dragon');dragonState('aim');return;}
 if(d.state==='aim'){
  const dx=hero.x-d.x,dy=hero.y-d.y,dist=Math.hypot(dx,dy);
  d.dir=goblinDirection(dx,dy);
  if(d.t<.35)return;
  d.angle=({west:Math.PI,east:0,north:-Math.PI/2,south:Math.PI/2})[d.dir];d.attack=dist<DRAGON_SLAM_RANGE&&d.cycle%2===1?'slam':d.cycle%3===2||dist>310?'barrage':'fire';d.cycle++;d.targets=[];dragonState('wind');return;
 }
 if(d.state==='wind'&&d.t>(phase===3?.8:1.2)){dragonState('strike');return;}
 if(d.state==='strike'){
  if(d.attack==='barrage'){
   const n=Math.floor(d.t/.65);
   if(n<4&&!d.targets[n])d.targets[n]={x:hero.x,y:hero.y,time:d.t,hit:false};
   for(const p of d.targets)if(!p.hit&&d.t-p.time>.85){p.hit=true;if(Math.hypot(hero.x-p.x,hero.y-p.y)<58)dragonDamage(10,p.x,p.y);}
   if(d.t>3.1){dragonState('recover');}return;
  }
  if(d.attack==='fire'){
   const mouth=dragonMouth(d),arc=dragonFireArc(d),dx=hero.x-mouth.x,dy=hero.y-mouth.y;
   const a=Math.atan2(Math.sin(Math.atan2(dy,dx)-arc.angle),Math.cos(Math.atan2(dy,dx)-arc.angle));
   if(d.t>.12&&Math.hypot(dx,dy)<arc.range&&Math.abs(a)<arc.half)dragonDamage(18,mouth.x,mouth.y);
   if(d.t>=arc.duration)dragonState('recover');
   return;
  }
  if(!d.hit&&Math.hypot(hero.x-d.x,hero.y-d.y)<=dragonSlamRadius(d)){d.hit=true;dragonDamage(20,d.x,d.y);}
  if(d.t>=DRAGON_SLAM_DURATION)dragonState('recover');return;
 }
 if(d.state==='recover'&&d.t>(phase===3?.65:phase===2?.9:1.2))dragonState('aim');
}
function dragonFireArc(d){
 const duration=d.hp>210?2:d.hp>90?2.4:2.8;
 const progress=Math.min(1,d.t/duration);
 return {duration,range:410,half:.66,angle:d.angle+(d.state==='strike'?Math.sin(progress*Math.PI*2)*.38:0)};
}
function dragonMouth(d){
 const f=dragonSprites[d.dir],frame=f.fire||f.idle||Object.values(dragonSprites).find(v=>v.idle)?.idle;
 const scale=dragonScale();
 const w=frame?frame.w*scale:280,h=frame?frame.h*scale:180;
 const p={west:[.09,.43],east:[.91,.43],north:[.5,.18],south:[.5,.64]}[d.dir];
 return {x:d.x-w/2+w*p[0],y:d.y+18-h+h*p[1]};
}
const dragonVFX={};
async function loadDragonVFX(){
 try{
  const response=await fetch('./assets/team4_dragon_vfx_v1.zip',{cache:'no-store'});
  if(!response.ok)throw Error('Dragon VFX ZIP unavailable');
  const bytes=await response.arrayBuffer(),view=new DataView(bytes);
  let end=bytes.byteLength-22;
  while(end>=0&&view.getUint32(end,true)!==0x06054b50)end--;
  if(end<0)throw Error('Invalid VFX ZIP');
  let pos=view.getUint32(end+16,true);
  const count=view.getUint16(end+10,true);
  for(let i=0;i<count;i++){
   if(view.getUint32(pos,true)!==0x02014b50)throw Error('Invalid ZIP directory');
   const method=view.getUint16(pos+10,true),size=view.getUint32(pos+20,true),n=view.getUint16(pos+28,true),extra=view.getUint16(pos+30,true),comment=view.getUint16(pos+32,true),offset=view.getUint32(pos+42,true);
   const name=new TextDecoder().decode(new Uint8Array(bytes,pos+46,n)).split('/').pop().toLowerCase();
   pos+=46+n+extra+comment;
   if(!name.endsWith('.png'))continue;
   const key=name.match(/(fire_breath|fireball|fire_impact|shockwave|ember|mouth_charge)\.png$/)?.[1];
   if(!key)continue;
   const start=offset+30+view.getUint16(offset+26,true)+view.getUint16(offset+28,true);
   let blob=new Blob([new Uint8Array(bytes,start,size)]);
   if(method===8)blob=await new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
   else if(method!==0)continue;
   const url=URL.createObjectURL(new Blob([blob],{type:'image/png'}));
   try{const img=new Image();img.src=url;await img.decode();dragonVFX[key]=img;}finally{URL.revokeObjectURL(url);}
  }
 }catch(error){console.warn('Dragon VFX:',error);}
}
loadDragonVFX();
function dragonVFXAt(key,x,y,w,h,alpha=1,angle=0){
 const img=dragonVFX[key];if(!img)return false;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=alpha;ctx.drawImage(img,-w/2,-h/2,w,h);ctx.restore();return true;
}
function dragonDangerStyle(t){
 ctx.globalAlpha*=.22+.28*(Math.floor(Math.max(0,t)*6)%2);
 ctx.fillStyle='#ff3322';ctx.strokeStyle='#ffad50';ctx.lineWidth=5;
}
function drawDragon(){
 if(panel!==24||dragon.state==='waiting')return;
 const d=dragon,air=0;
 ctx.save();
 const mouth=dragonMouth(d),arc=dragonFireArc(d);
 if(['wind','strike'].includes(d.state)&&d.attack!=='barrage'){
  ctx.save();if(d.state==='wind')dragonDangerStyle((d.hp<=90?.8:1.2)-d.t);else ctx.fillStyle='rgba(255,135,20,.65)';
  ctx.beginPath();if(d.attack==='slam')ctx.arc(d.x,d.y,d.state==='wind'?DRAGON_SLAM_RANGE:dragonSlamRadius(d),0,Math.PI*2);else{ctx.moveTo(mouth.x,mouth.y);ctx.arc(mouth.x,mouth.y,arc.range,arc.angle-arc.half,arc.angle+arc.half);ctx.closePath();}if(d.state==='wind'){ctx.fill();ctx.stroke();}else if(d.attack==='slam'&&!dragonVFX.shockwave)ctx.fill();ctx.restore();
  if(d.state==='wind'&&d.attack==='fire'){const g=ctx.createRadialGradient(mouth.x,mouth.y,0,mouth.x,mouth.y,24);g.addColorStop(0,'#fff4a0');g.addColorStop(.4,'#ff922f');g.addColorStop(1,'rgba(255,60,0,0)');ctx.fillStyle=g;ctx.fillRect(mouth.x-24,mouth.y-24,48,48);}
  if(d.state==='strike'&&d.attack==='fire'&&!dragonVFX.fire_breath){
   for(let i=0;i<140;i++){
    const p=(d.t*2.4+i/140)%1,a=arc.angle+Math.sin(i*8.17)*arc.half*.94*p;
    const x=mouth.x+Math.cos(a)*p*arc.range,y=mouth.y+Math.sin(a)*p*arc.range,r=7+25*p;
    const glow=ctx.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,'rgba(255,250,180,.95)');glow.addColorStop(.35,'rgba(255,177,35,.85)');glow.addColorStop(.7,'rgba(245,65,12,.5)');glow.addColorStop(1,'rgba(220,35,0,0)');
    ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,r*2,r*2);
   }
  }
 }
 if(d.attack==='barrage'&&d.state==='strike')for(const p of d.targets){const age=d.t-p.time;if(age>1.18)continue;ctx.save();if(age<.85)dragonDangerStyle(.85-age);else ctx.fillStyle='rgba(255,190,50,.8)';ctx.beginPath();ctx.arc(p.x,p.y,58,0,Math.PI*2);ctx.fill();if(age<.85)ctx.stroke();ctx.restore();if(age<.85){if(!dragonVFXAt('fireball',p.x,p.y-(.85-age)*220,78,78,1,-Math.PI/3)){ctx.fillStyle='#ffb52e';ctx.beginPath();ctx.arc(p.x,p.y-(.85-age)*220,12,0,Math.PI*2);ctx.fill();}}else{const t=Math.min(1,(age-.85)/.33);dragonVFXAt('fire_impact',p.x,p.y-(85+55*t)*.30,85+55*t,85+55*t,1-t);}}
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(d.x,d.y+15,65,19,0,0,Math.PI*2);ctx.fill();
 const pose=d.state==='defeated'?'defeated':d.hurt>elapsed?'hurt':d.state==='stunned'?'stunned':d.state==='recover'?'idle':air?(Math.floor(elapsed*6)%2?'fly1':'fly2'):d.state==='wind'?(d.attack==='slam'?'slamWind':'fireWind'):d.state==='strike'?(d.attack==='slam'?'slam':'fire'):'idle';
 const f=dragonSprites[d.dir],frame=f[pose]||f.idle||Object.values(dragonSprites).find(v=>v.idle)?.idle;
 if(frame){const scale=dragonScale(),h=frame.h*scale,w=frame.w*scale;ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(frame.img,d.x-w/2,d.y+18-h-air,w,h);ctx.restore();}
 if(d.attack==='fire'&&d.state==='wind')dragonVFXAt('mouth_charge',mouth.x,mouth.y,48+10*Math.sin(elapsed*15),48+10*Math.sin(elapsed*15),1,elapsed*2);
 if(d.attack==='fire'&&d.state==='strike'&&dragonVFX.fire_breath){
  ctx.save();ctx.translate(mouth.x,mouth.y);ctx.rotate(arc.angle);
  // The painted nozzle is at (4,369) in the 1024x512 source,
  // not at the vertical midpoint. Straighten its rising centerline
  // with a shear so the flame follows the actual attack direction.
  const width=arc.range,height=width*.72;
  const img=dragonVFX.fire_breath;
  ctx.transform(1,.32*height/width,0,1,0,0);
  const pulse=.98+.02*Math.sin(elapsed*23);
  ctx.globalAlpha=.98;
  ctx.drawImage(img,-4*width/1024,-height*.72,width*pulse,height);
  ctx.restore();
  for(let i=0;i<22;i++){const p=(d.t*1.8+i/22)%1,a=arc.angle+Math.sin(i*7.9)*arc.half*.85;dragonVFXAt('ember',mouth.x+Math.cos(a)*p*arc.range,mouth.y+Math.sin(a)*p*arc.range,12+12*p,12+12*p,1-p,a+Math.PI*.78);}
 }
 if(d.attack==='slam'&&d.state==='strike'){const t=Math.min(1,d.t/DRAGON_SLAM_DURATION),diameter=2*dragonSlamRadius(d);dragonVFXAt('shockwave',d.x,d.y,diameter,diameter,1-.85*Math.pow(t,5));}
 if(d.state!=='defeated'){ctx.fillStyle='#302322';ctx.fillRect(d.x-65,d.y-185-air,130,9);ctx.fillStyle='#e65b45';ctx.fillRect(d.x-65,d.y-185-air,130*d.hp/300,9);}
 if(d.state==='stunned'){drawUnicorn(ctx,170,475,true);if(d.t<1){ctx.lineWidth=12;for(let i=0;i<5;i++){ctx.strokeStyle='hsla('+i*65+',100%,65%,.7)';ctx.beginPath();ctx.moveTo(195,440+i*5);ctx.lineTo(d.x,d.y-70+i*5);ctx.stroke();}}}
 if(d.state==='defeated'){for(let i=0;i<3;i++){const a=elapsed*3+i*2.094;ctx.fillStyle='#ffe977';ctx.font='22px sans-serif';ctx.fillText('★',d.x+Math.cos(a)*38-10,d.y-165+Math.sin(a)*10);}}
 ctx.restore();
}

function drawCombatHUD(){
 // Combat health floats above the player rather than occupying the HUD.
 if(panel!==21&&(panel!==24||dragon.state==='waiting'||dragon.state==='defeated'))return;
 const width=56,height=7,x=hero.x-width/2,y=hero.y-57;
 const ratio=Math.max(0,Math.min(1,heroHP/100));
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
let brambleCut=null;
const brambleDebris=[];
function beginBrambleCut(flag){
 const o=activeObject;
 if(!o||brambleCut)return;
 const dir={southBrambles:'south',northBrambles:'north',westBrambles:'west',eastBrambles:'east'}[o.id];
 if(!dir||!heroAttackSprites[dir]?.strike)return;
 closePopup();keys.clear();facing=dir;
 brambleCut={flag,o,panel,dir,count:0};
 heroAttack={start:elapsed,panel,hit:false};
}
function brambleImpact(cut,final){
 const o=cut.o;
 const a=brambleArt[cut.dir==='north'||cut.dir==='south'?'horizontal':'vertical'];
 for(let i=0;i<(final?65:18);i++){
  const angle=Math.random()*Math.PI*2,speed=35+Math.random()*(final?190:85);
  brambleDebris.push({panel,x:o.x+(Math.random()-.5)*(a.dw||100),y:o.y+(Math.random()-.5)*(a.dh||60),vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-35,start:elapsed,life:.35+Math.random()*.65,spin:Math.random()*8-4,size:3+Math.random()*7,color:['#527c24','#92b83c','#c7df65','#76502e','#a77a42'][i%5]});
 }
 if(final)flags.add(cut.flag);
}
function drawBrambleDebris(){
 for(let i=brambleDebris.length-1;i>=0;i--){
  const p=brambleDebris[i],t=elapsed-p.start;
  if(t>=p.life||p.panel!==panel){brambleDebris.splice(i,1);continue;}
  ctx.save();ctx.globalAlpha=1-t/p.life;
  ctx.translate(p.x+p.vx*t,p.y+p.vy*t+95*t*t);ctx.rotate(p.spin*t);
  ctx.fillStyle=p.color;ctx.beginPath();ctx.ellipse(0,0,p.size,p.size*.38,0,0,Math.PI*2);ctx.fill();ctx.restore();
 }
}
function attackPose(){
 if(!heroAttack||heroAttack.panel!==panel||knockedOut)return null;
 const t=elapsed-heroAttack.start;
 return t<.3?'windup':t<.45?'strike':t<.9?'recovery':null;
}
function drawSwing(){
 if(attackPose()!=='strike')return;
 const progress=Math.max(0,Math.min(1,(elapsed-heroAttack.start-.3)/.15));
 const angle={north:-Math.PI/2,south:Math.PI/2,west:Math.PI,east:0}[facing];
 const alpha=.5*Math.sin(progress*Math.PI);
 ctx.save();ctx.translate(hero.x,hero.y-12);ctx.rotate(angle);
 const colors=['#ff426d','#ff9b38','#fff05a','#55f58b','#40dfff','#7185ff','#d66aff'];
 const sweep=-.95+progress*.9;
 ctx.globalCompositeOperation='lighter';
 ctx.globalAlpha=alpha*.8;ctx.shadowBlur=9;
 for(let i=0;i<colors.length;i++){
  ctx.strokeStyle=colors[i];ctx.shadowColor=colors[i];ctx.lineWidth=3.2;ctx.lineCap='round';
  ctx.beginPath();ctx.arc(0,0,55-i*3,sweep-.85,sweep+.85);ctx.stroke();
 }
 ctx.shadowBlur=0;ctx.fillStyle='#fff';
 for(let i=0;i<7;i++){
  const a=sweep-.8+i*.26,r=58+progress*14+(i%3)*4;
  const x=Math.cos(a)*r,y=Math.sin(a)*r,z=2.5*(1-progress)+.5;
  ctx.globalAlpha=alpha*(.5+(i%3)*.2);
  ctx.beginPath();ctx.moveTo(x-z*2,y);ctx.lineTo(x,y-z);ctx.lineTo(x+z*2,y);ctx.lineTo(x,y+z);ctx.closePath();ctx.fill();
 }
 ctx.restore();
}
// Same synthesized sword swish as Team 3 (The Action Quest).
function playSwordSwish(){
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  const a=playUnicornArrivalChime.context||(playUnicornArrivalChime.context=new Audio());
  if(a.state==='suspended')a.resume().catch(()=>{});
  const t=a.currentTime,d=.19;
  const b=a.createBuffer(1,Math.ceil(a.sampleRate*d),a.sampleRate),data=b.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/data.length)**2;
  const n=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();
  n.buffer=b;f.type='bandpass';f.frequency.setValueAtTime(2200,t);
  f.frequency.exponentialRampToValueAtTime(350,t+d);g.gain.value=.19;
  n.connect(f).connect(g).connect(a.destination);n.start();
 }catch(e){}
}
function swingSword(){
 if(brambleCut||treehouseIntro||activeObject||knockedOut||!flags.has('swordEquipped')||attackPose())return;
 if(!heroAttackSprites[facing]?.strike)return;
 heroAttack={start:elapsed,panel,hit:false};
}
function updateHeroAttack(){
 if(!heroAttack)return;
 if(heroAttack.panel!==panel||knockedOut||treehouseIntro||activeObject){heroAttack=null;brambleCut=null;return;}
 const t=elapsed-heroAttack.start;
 if(t>=.3&&!heroAttack.hit){
  heroAttack.hit=true;
  playSwordSwish();
  if(brambleCut){brambleCut.count++;brambleImpact(brambleCut,brambleCut.count===3);}
  else applyHeroStrike();
 }
 if(t>=.9){
  if(brambleCut&&brambleCut.count<3){facing=brambleCut.dir;heroAttack={start:elapsed,panel,hit:false};}
  else{heroAttack=null;brambleCut=null;}
 }
}
function applyHeroStrike(){
 if(panel===24){dragonSwordHit();return;}
 if(panel!==21)return;
 const v={north:[0,-1],south:[0,1],west:[-1,0],east:[1,0]}[facing];
 for(const g of goblins){
  if(g.hp<=0)continue;
  const dx=g.x-hero.x,dy=g.y-hero.y;
  const forward=dx*v[0]+dy*v[1],sideways=Math.abs(dx*v[1]-dy*v[0]);
  if(forward<0||forward>95||sideways>36)continue;
  g.hp=Math.max(0,g.hp-10);
  g.x=clamp(g.x+v[0]*25,35,W-35);
  g.y=clamp(g.y+v[1]*25,65,H-35);
 }
 if(goblins.every(g=>g.hp<=0)&&!flags.has('campKeyAwarded')){
  flags.add('campKeyAwarded');addItem('Goblin Camp Key');setQuest('Unlock the Goblin Camp Gate');
  activeObject={id:'campKeyReward'};titleEl.textContent='Goblins Defeated!';
  copyEl.textContent='The last goblin drops a key to the camp gate.';
  appendItemReward('Goblin Camp Key');showDialogueCard();
 }
}
function knockout(){
 knockedOut=true;keys.clear();
 activeObject={id:'knockout'};
 titleEl.textContent='You Got Knocked Out!';
 copyEl.textContent='';
 actionsEl.replaceChildren();
 const retry=document.createElement('button');retry.type='button';retry.className='primary';retry.textContent='TRY AGAIN';
 retry.addEventListener('click',()=>{
  const dragonRetry=panel===24;knockedOut=false;heroHP=100;panel=dragonRetry?23:16;hero.x=W/2;hero.y=H/2;if(dragonRetry){resetDragon();setQuest('Defeat the Dragon');placeHeroSafely(hero.x,hero.y);}
  for(const g of goblins)g.lastAttack=-1;
  closePopup();
 });
 actionsEl.appendChild(retry);layer.hidden=false;retry.focus();
}
function updateGoblins(dt){
 if(panel!==21||knockedOut||activeObject)return;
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
    if(forward>0&&forward<76&&sideways<38&&elapsed-lastHeroHit>=.55){
     lastHeroHit=elapsed;heroHP=Math.max(0,heroHP-10);
     const knock=30,tx=clamp(hero.x+vx*knock,25,W-25),ty=clamp(hero.y+vy*knock,60,H-25);
     if(!blocked(tx,ty)){hero.x=tx;hero.y=ty;}
     if(heroHP===0){knockout();return}
    }
   }
   if(elapsed-g.attackStart>=.65)g.retreatUntil=g.attackStart+1.65;
   continue;
  }
  if(d<190)g.alert=true;
  if(!g.alert)continue;
  g.direction=goblinDirection(dx,dy);
  const otherAttacking=goblins.some(o=>o!==g&&o.hp>0&&elapsed-o.attackStart<.65);
  const retreat=elapsed<(g.retreatUntil||0);
  const angle=Math.atan2(g.y-hero.y,g.x-hero.x);
  const orbitSign=g.variant===1?-1:1;
  const flank=(g.variant-1)*.55;
  const targetRadius=retreat?108:otherAttacking?105:58;
  const turn=retreat?.55:otherAttacking?.65:Math.abs(d-targetRadius)>35?flank:.12*Math.sin(elapsed*2+g.variant*2);
  const tx=hero.x+Math.cos(angle+turn*orbitSign)*targetRadius;
  const ty=hero.y+Math.sin(angle+turn*orbitSign)*targetRadius;
  if(!retreat&&!otherAttacking&&d<=69&&elapsed-g.lastAttack>=1.25){
   g.lastAttack=elapsed;g.attackStart=elapsed;g.hitDone=false;
   g.attackFacing=({east:0,south:Math.PI/2,west:Math.PI,north:-Math.PI/2})[g.direction];
  }else{
   let vx=tx-g.x,vy=ty-g.y;
   for(const o of goblins){
    if(o===g||o.hp<=0)continue;
    const ax=g.x-o.x,ay=g.y-o.y,dist=Math.hypot(ax,ay);
    if(dist<95&&dist>0){const force=(95-dist)*1.8;vx+=ax/dist*force;vy+=ay/dist*force;}
   }
   const len=Math.hypot(vx,vy);
   if(len<2)continue;
   const heading=Math.atan2(vy,vx),step=Math.min((retreat?88:75)*dt,len);
   for(const offset of [0,.55*orbitSign,-.55*orbitSign,1.1*orbitSign,-1.1*orbitSign,1.65*orbitSign,-1.65*orbitSign]){
    const nx=clamp(g.x+Math.cos(heading+offset)*step,25,W-25),ny=clamp(g.y+Math.sin(heading+offset)*step,60,H-25);
    if([[0,0],[-12,0],[12,0],[0,-12],[0,12]].some(([x,y])=>forestFoliageBlocked(nx+x,ny+y)))continue;
    if(Math.hypot(nx-hero.x,ny-hero.y)<40)continue;
    if(goblins.some(o=>o!==g&&o.hp>0&&Math.hypot(nx-o.x,ny-o.y)<60&&Math.hypot(nx-o.x,ny-o.y)<=Math.hypot(g.x-o.x,g.y-o.y)))continue;
    g.x=nx;g.y=ny;break;
   }
  }
 }
}
function returnGoblinIdle(g){} // Goblins wait until the boy approaches.
function drawTreehouse(){
 const x=340,y=230;
 ctx.save();ctx.translate(x,y);
 ctx.fillStyle='#72503a';ctx.beginPath();ctx.ellipse(0,92,65,20,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#825331';ctx.fillRect(-19,-4,38,108);
 ctx.fillStyle='#4b8a51';for(const [dx,dy,r] of [[-70,-52,66],[0,-100,84],[75,-55,65]]){ctx.beginPath();ctx.arc(dx,dy,r,0,Math.PI*2);ctx.fill()}
 ctx.fillStyle='#c2935c';ctx.fillRect(-55,-36,110,85);
 ctx.fillStyle='#8a5437';ctx.beginPath();ctx.moveTo(-67,-37);ctx.lineTo(0,-91);ctx.lineTo(67,-37);ctx.closePath();ctx.fill();
 ctx.fillStyle='#6c452c';ctx.fillRect(-13,5,26,44);ctx.fillStyle='#b6dfdf';ctx.fillRect(20,-19,22,24);
 ctx.strokeStyle='#8b603d';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(-18,45);ctx.lineTo(-18,116);ctx.moveTo(18,45);ctx.lineTo(18,116);for(let yy=60;yy<116;yy+=17){ctx.moveTo(-18,yy);ctx.lineTo(18,yy)}ctx.stroke();ctx.restore();
}
function drawHouse(ctx,x,y){
 ctx.save();ctx.translate(x,y);ctx.fillStyle='#9b744d';ctx.fill(houseOutline);
 ctx.fillStyle='#f4d9a4';ctx.fillRect(-38,-18,76,58);
 ctx.fillStyle='#8e4936';ctx.beginPath();ctx.moveTo(-53,-24);ctx.lineTo(0,-65);ctx.lineTo(53,-24);ctx.closePath();ctx.fill();
 ctx.fillStyle='#79543c';ctx.fillRect(-11,8,22,32);ctx.fillStyle='#e4b967';ctx.fillRect(6,23,4,4);
 ctx.fillStyle='#7cbdcf';ctx.fillRect(-30,-5,15,17);ctx.fillRect(15,-5,15,17);ctx.restore();
}
const villagerArt=new Image();
let villagerCrop=null;
villagerArt.onload=()=>{
 const c=document.createElement('canvas');c.width=villagerArt.naturalWidth;c.height=villagerArt.naturalHeight;
 const g=c.getContext('2d');g.drawImage(villagerArt,0,0);
 const p=g.getImageData(0,0,c.width,c.height).data;
 let l=c.width,t=c.height,r=-1,b=-1;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(p[(y*c.width+x)*4+3]>24){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}
 if(r>=l&&b>=t)villagerCrop={l,t,w:r-l+1,h:b-t+1};
};
villagerArt.src='./assets/npcs/team4_old_villager.png';
function drawVillager(ctx,x,y){
 if(!villagerCrop)return;
 const {l,t,w,h}=villagerCrop,dh=71,dw=w*dh/h;
 ctx.drawImage(villagerArt,l,t,w,h,x-dw/2,y+37-dh,dw,dh);
}
function drawGate(ctx,x,y){ctx.save();ctx.translate(x,y);ctx.fillStyle='#6c4931';ctx.fill(gateOutline);for(let j=-55;j<55;j+=21){ctx.fillStyle='#a8774a';ctx.fillRect(-17,j,34,13)}ctx.restore()}
function drawPath(){
 const exits=panels[panel-1].exits;
 // Paths are terrain and must be drawn even when a gate temporarily locks travel.
 const open=Object.entries(exits);
 if(!open.length)return;
 ctx.save();ctx.fillStyle='#668657';ctx.strokeStyle='#7e9c66';ctx.lineWidth=2;
 const centerX=W/2,centerY=H/2,half=49;
 // The center junction connects only the directions actually open on this panel.
 for(const [side,e] of open){
  if(side==='west'||side==='east'){
   const left=side==='west'?0:centerX,right=side==='west'?centerX:W;
   ctx.fillRect(left,centerY-half,right-left,half*2);
  }else{
   const top=side==='north'?0:centerY,bottom=side==='north'?centerY:H;
   ctx.fillRect(centerX-half,top,half*2,bottom-top);
  }
 }
 // Panel 3 intentionally has only a west entrance and a south exit.
 ctx.restore();
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function resize(){
 const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.max(1,Math.round(rect.width*dpr));canvas.height=Math.max(1,Math.round(rect.height*dpr));
 ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
}
new ResizeObserver(resize).observe(game);resize();
function setQuest(value=''){
 questEl.textContent=value;
 const equipment=document.querySelector('.right-hud .equipment');
 if(equipment){
  const visible=flags.has('armorWarning');
  const wasHidden=equipment.hidden;
  equipment.hidden=!visible;
  if(visible&&wasHidden)equipment.animate([{opacity:0},{opacity:1}],{duration:250,easing:'ease-out'});
 }
}
function updateEquipment(){
 for(const part of ['Helm','Breastplate','Gauntlets','Greaves','Boots']){
  const shape=document.querySelector('[data-armor="'+part+'"]');
  if(!shape)continue;
  const equipped=flags.has('equipped'+part);
  shape.classList.toggle('equipped',equipped);
  shape.querySelector('title').textContent=part+': '+(equipped?'equipped':'not equipped');
 }
}
function updateInventory(){itemsEl.textContent=[...inventory].filter(item=>!/^Leather (Breastplate|Helm|Gauntlets|Greaves|Boots) \(Equipped\)$/.test(item)).join(' · ')||'Empty';updateEquipment()}
function addItem(name){inventory.add(name);updateInventory()}
function removeItem(name){inventory.delete(name);updateInventory()}
let activeObject=null;
let endingStarted=false;
const endingLines=[
 'With courage and the power of the Rainbow Sword, the young hero defeated the mighty Dragon and discovered the legendary Flawless Diamond.',
 'The young hero returned home with his magical friend, bringing joy to the village. His dream of becoming a brave adventurer had finally come true.',
 'The young hero had discovered that the greatest magic was the courage to follow his dreams. And with his Unicorn by his side, there were still many adventures waiting beyond the horizon.'
];
const endingArt=endingLines.map((_,i)=>{const img=new Image();img.src='./art/team4_ending_cutscene_0'+(i+1)+'.webp';return img;});
function startClosingStory(){
 if(endingStarted)return;endingStarted=true;keys.clear();window.magicQuestMusic?.set('ending');
 const overlay=document.createElement('div');
 Object.assign(overlay.style,{position:'absolute',inset:'0',zIndex:'10001',background:'#000',opacity:'0',transition:'opacity .5s ease',pointerEvents:'auto'});
 game.appendChild(overlay);
 const block=e=>{e.preventDefault();e.stopImmediatePropagation();};
 window.addEventListener('keydown',block,true);window.addEventListener('keyup',block,true);
 overlay.addEventListener('contextmenu',block);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{overlay.style.opacity='1';}));
 setTimeout(async()=>{
  for(const el of game.children)if(el!==overlay&&el.id!=='music-toggle')el.style.visibility='hidden';
  await Promise.all(endingArt.map(img=>img.decode().catch(()=>{})));
  overlay.id='story-screen';overlay.style.cssText='z-index:10001;opacity:1;background:#000';
  const card=document.createElement('div');card.id='story-card';card.style.opacity='0';
  const image=document.createElement('img');image.alt='';
  const narration=document.createElement('div');narration.id='story-narration';
  const next=document.createElement('div');next.id='story-continue';next.textContent='Click to Continue';
  card.append(image,narration,next);overlay.appendChild(card);
  let index=0,busy=true;
  function render(){image.src=endingArt[index].src;narration.textContent=endingLines[index];}
  render();overlay.style.background='';requestAnimationFrame(()=>{card.style.opacity='1';});setTimeout(()=>busy=false,550);
  overlay.addEventListener('click',e=>{
   block(e);if(busy)return;busy=true;card.style.opacity='0';
   if(index<endingLines.length-1){setTimeout(()=>{index++;render();card.style.opacity='1';setTimeout(()=>busy=false,260);},260);return;}
   overlay.style.background='#000';
   setTimeout(()=>{overlay.replaceChildren();window.magicQuestMusic?.finish();const end=document.createElement('div');end.textContent='To Be Continued...';end.setAttribute('role','status');Object.assign(end.style,{color:'#fff',fontSize:'clamp(28px,5vw,64px)',fontWeight:'700',textAlign:'center',opacity:'0',transition:'opacity 1.2s ease'});overlay.appendChild(end);requestAnimationFrame(()=>requestAnimationFrame(()=>end.style.opacity='1'));},500);
  });
 },550);
}
function closePopup(){
 if(!activeObject)return;
 const finalReward=activeObject.id==='treasureChest'&&flags.has('treasureChestOpen');
 activeObject=null;
 layer.hidden=true;
 actionsEl.replaceChildren();
 if(finalReward){startClosingStory();return;}
 canvas.focus({preventScroll:true});
}
closeButton.addEventListener('click',closePopup);
layer.addEventListener('click',e=>{if(e.target===layer)closePopup()});
layer.addEventListener('keydown',e=>{
 if(e.key!=='Tab')return;
 const buttons=[closeButton,...actionsEl.querySelectorAll('button')];
 const edge=e.shiftKey?buttons[0]:buttons.at(-1);
 if(document.activeElement===edge){
  e.preventDefault();
  (e.shiftKey?buttons.at(-1):buttons[0]).focus();
 }
});
// Match A Village Tale: action choices are replaced by the dialogue card's close button.
function appendItemReward(item){
 const reveal=document.createElement('div');
 const phrase=/^(a |an |the |some |\d)/i.test(item)||/\b(gauntlets|greaves|boots)\b$/i.test(item)?item:'a '+item;
 reveal.textContent='YOU GOT '+phrase.toUpperCase()+'!';
 Object.assign(reveal.style,{marginTop:'14px',fontWeight:'900',fontSize:'1.12em',letterSpacing:'.03em',color:'#147c4a'});
 copyEl.appendChild(reveal);
}
function showDialogueCard(message){
 if(message!==undefined)copyEl.textContent=message;
 // Paginate prose at sentence boundaries; keep formatted rewards on the final card.
 const prose=[...copyEl.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).map(n=>n.textContent).join('').trim();
 const rewards=[...copyEl.children];
 const sentences=prose.match(/[^.!?]+(?:[.!?]+|$)/g)||[prose];
 const pages=[];let page='';
 for(const sentence of sentences){
  const next=sentence.trim();
  if(page&&(page+' '+next).length>155){pages.push(page);page='';}
  page+=(page?' ':'')+next;
 }
 if(page||!pages.length)pages.push(page);
 let index=0;
 actionsEl.replaceChildren();
 const done=document.createElement('button');
 done.type='button';done.className='primary';done.dataset.dialogueCard='true';
 function render(){
  copyEl.textContent=pages[index];
  if(index===pages.length-1)copyEl.append(...rewards);
  done.textContent=index<pages.length-1?'NEXT':'OK';
 }
 done.addEventListener('click',()=>{
  if(index<pages.length-1){index++;render();done.focus();}
  else closePopup();
 });
 actionsEl.appendChild(done);
 render();layer.hidden=false;done.focus();
}
let ftueStage=0;
const ftue=document.createElement('div'),ftueControls=document.querySelector('.controls');
ftue.setAttribute('role','status');
ftue.style.cssText='position:absolute;left:0;bottom:calc(100% + 8px);width:max-content;max-width:min(340px,80vw);box-sizing:border-box;padding:9px 13px;border:2px solid #e7d7ad;border-radius:12px;background:#233e32ed;color:#fff9e8;font:800 clamp(11px,1.1vw,16px)/1.35 Nunito,system-ui,sans-serif;text-align:left;box-shadow:0 4px 12px #0004;pointer-events:none;opacity:0;transition:opacity .25s ease;visibility:hidden';
ftueControls?.appendChild(ftue);
function showFtue(stage){
 ftueStage=stage;
 if(stage===3){ftue.style.opacity='0';setTimeout(()=>ftue.remove(),260);return;}
 ftue.textContent=stage===1?'Use WASD or Arrow Keys to move':'Click highlighted objects or characters to interact';
 ftue.style.visibility='visible';ftue.style.opacity='1';
}
function updateFtueVisibility(){
 if(ftueStage!==1&&ftueStage!==2)return;
 ftue.style.visibility=activeObject||!layer.hidden||knockedOut||document.querySelector('#story-screen')||document.querySelector('#title-screen')||document.querySelector('#debug-menu:not([hidden])')?'hidden':'visible';
}
function openPopup(object){
 if(endingStarted||treehouseIntro||activeObject||!visibleObjects().includes(object)||!canInteract(object)||!nearby(object))return;
 activeObject=object;
 titleEl.textContent=object.name||'';
 copyEl.textContent='';
 actionsEl.replaceChildren();
 const state={inventory,flags,panel,addItem,removeItem,setQuest,closePopup};
 const available=(object.actions||[]).filter(action=>!action.available||action.available(state));
 const options=[{label:'EXAMINE',primary:false,run:()=>{copyEl.textContent=object.description||''}}];
 if(object.kind==='npc'&&object.dialogue&&!(object.actions||[]).some(action=>action.label==='TALK')){
  options.push({label:'TALK',primary:true,run:()=>{copyEl.textContent=object.dialogue}});
 }
 options.push(...available);
 for(const option of options){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=option.label;
  button.classList.toggle('primary',Boolean(option.primary));
  button.addEventListener('click',()=>{
   const selected=activeObject;
   option.run?.(state);
   updateInventory();
   // Once an action displays dialogue, hide EXAMINE/TALK and show only Got it!
   if(activeObject===selected&&!layer.hidden&&copyEl.textContent.trim()&&!actionsEl.querySelector("[data-dialogue-card]")){
    showDialogueCard();
   }
  });
  actionsEl.appendChild(button);
 }
 layer.hidden=false;
 if(ftueStage===2)showFtue(3);
 closeButton.focus();
}
function visibleObjects(){
 return panels[panel-1].objects.filter(o=>o.visible!==false&&!o.removed&&o.draw&&o.outline&&(!o.isVisible||o.isVisible()));
}
const canInteract=o=>o.interactive!==false;
function hitsOutline(o,x,y,margin=0){
 const localX=x-o.x,localY=y-o.y;
 ctx.save();
 ctx.resetTransform();
 const inside=ctx.isPointInPath(o.outline,localX,localY);
 if(margin){ctx.lineWidth=2*margin;ctx.lineJoin='round';}
 const hit=inside||(margin>0&&ctx.isPointInStroke(o.outline,localX,localY));
 ctx.restore();
 return hit;
}
// Global proximity rule: highlights and clicks require standing near the object.
const nearby=o=>hitsOutline(o,hero.x,hero.y,(o.id==='forestSword'||o.id.startsWith('armor'))?o.reach:Math.min(o.reach??48,55));
const grass=document.createElement('canvas'),ground=grass.getContext('2d');
grass.width=W;grass.height=H;
let grassPanel=0;
function drawGrass(){
 if(grassPanel!==panel){
  grassPanel=panel;
  ground.fillStyle='#b4d6a3';ground.fillRect(0,0,W,H);
  // Each panel has a stable texture that does not shift as the player moves.
  let seed=(panel*1973+17)>>>0;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  for(let i=0;i<680;i++){
   const x=random()*W,y=random()*H,lean=(random()-.5)*3;
   ground.strokeStyle=random()>.5?'#a3c794':'#c1deaf';ground.lineWidth=1;
   ground.beginPath();ground.moveTo(x-2,y-2);ground.lineTo(x,y+2);ground.lineTo(x+2+lean,y-3);ground.stroke();
  }
  for(let i=0;i<14;i++){
   const x=18+random()*(W-36),y=18+random()*(H-36);
   ground.fillStyle=random()>.5?'#fff2d2':'#f5e2ed';
   ground.beginPath();
   for(let p=0;p<5;p++){
    const a=p*Math.PI*2/5,px=x+Math.cos(a)*2,py=y+Math.sin(a)*2;
    ground.moveTo(px+1.5,py);ground.arc(px,py,1.5,0,Math.PI*2);
   }
   ground.fill();ground.fillStyle='#dfb451';ground.beginPath();ground.arc(x,y,1.3,0,Math.PI*2);ground.fill();
  }
 }
 ctx.drawImage(grass,0,0);
}
// Load the uploaded directional PNG frames directly from the ZIP.
const heroSprites={north:[],south:[],west:[],east:[]};
let heroWalkTime=0,heroWalking=false;
async function loadHeroSprites(){
 try{
  const response=await fetch('./assets/team4_hero_sprites_v1.zip',{cache:'no-store'});
  if(!response.ok)throw Error('Hero ZIP unavailable');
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
   const match=name.match(/team4_hero_(forward|back|left|right)_(0[1-4])\.png$/);
   if(!match)continue;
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
   if(rr>=l&&b>=t){const sprite=document.createElement('canvas');sprite.width=rr-l+1;sprite.height=b-t+1;sprite.getContext('2d').drawImage(img,l,t,sprite.width,sprite.height,0,0,sprite.width,sprite.height);heroSprites[dirs[match[1]]][Number(match[2])-1]={img:sprite,l:0,t:0,w:sprite.width,h:sprite.height};}
  }
 }catch(error){console.warn('Hero sprites:',error);throw error;}
}
const heroAttackSprites={north:{},south:{},west:{},east:{}};
async function loadHeroAttackSprites(){
 const response=await fetch('./assets/team4_hero_attack_sprites_v1.zip',{cache:'no-store'});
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
  const match=name.match(/team4_hero_attack_(forward|back|left|right)_(ready|windup|strike|recovery)\.png$/);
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
const heroSpritesReady=Promise.all([loadHeroSprites(),loadHeroAttackSprites().catch(error=>console.warn('Hero attack sprites:',error))]);
function paintRoomHero(){
 const el=document.querySelector('#room-hero');
 // Use an independent canvas backing store, resetting all drawing state.
 el.width=100;el.height=130;
 const hc=el.getContext('2d');hc.setTransform(1.6,0,0,1.6,50,83);
 hc.globalAlpha=1;hc.globalCompositeOperation='source-over';
 drawHero(hc,0,0);
 el.style.left=roomHero.x+'%';el.style.top=roomHero.y+'%';
}
function drawHero(c=ctx,x=hero.x,y=hero.y){
 const frames=heroSprites[facing]||heroSprites.south;
 const frame=frames[heroWalking?Math.floor(heroWalkTime*8)%4:0]||frames[0]||heroSprites.south[0];
 const pose=attackPose();
 const attack=heroAttackSprites[facing]?.[pose];
 if(attack&&!treehouseIntro){
  // Attack art has ~123 opaque pixels of standing height on a 256px canvas.
  // Match the 60px walking hero using one scale for every pose.
  const size=256*60/123;
  c.save();c.translate(x,y);
  c.fillStyle='#0003';c.beginPath();c.ellipse(0,25,18,6,0,0,Math.PI*2);c.fill();
  c.drawImage(attack,-size/2,22-size*(244/256),size,size);c.restore();return;
 }
 if(frame){
  const h=60,w=frame.w*h/frame.h;
  c.save();c.translate(x,y);
  c.fillStyle='#0003';c.beginPath();c.ellipse(0,25,18,6,0,0,Math.PI*2);c.fill();
  try{c.drawImage(frame.img,frame.l,frame.t,frame.w,frame.h,-w/2,22-h,w,h);c.restore();return;}catch(error){c.restore();}
 }

}
const houseInteriorArt=Array.from({length:5},(_,i)=>{
 const image=new Image();image.src='./art/team4_house_0'+(i+1)+'_interior.webp';return image;
});
const interiorExit={x:W/2,y:H-108,width:70,height:75};
const interiorExitOutline=new Path2D('M -35 35 V -15 Q -35 -40 0 -40 Q 35 -40 35 -15 V 35 Z');
const interiorNear=(x,y)=>Math.hypot(hero.x-x,hero.y-y)<=85;
function enterHouse(index){
 houseExitPosition={x:houseDoorPositions[index-1][0],y:houseDoorPositions[index-1][1]+70};
 interiorHouse=index;roomHero.x=50;roomHero.y=46;keys.clear();
 showTreehouse();
}
function collectHouseEmerald(){
 if(!interiorHouse||flags.has('emerald'+interiorHouse))return;
 flags.add('emerald'+interiorHouse);quest.emeralds++;
 for(const name of [...inventory])if(name.endsWith(' / 5 Emeralds'))removeItem(name);
 addItem(quest.emeralds+' / 5 Emeralds');
 setQuest(quest.emeralds<5?'Find 5 Emeralds in the Houses ('+quest.emeralds+'/5)':'Bring 5 Emeralds to the Villager');
}
function exitHouse(){
 const destination=houseExitPosition;
 interiorHouse=0;activeHouse=0;treehouseIntro=false;
 document.querySelector('#treehouse-scene').hidden=true;
 placeHeroSafely(destination.x,destination.y);keys.clear();canvas.focus({preventScroll:true});
}
function drawHouseInterior(){
 const image=houseInteriorArt[activeHouse-1];
 if(image.complete&&image.naturalWidth)ctx.drawImage(image,0,0,W,H);
 else{ctx.fillStyle='#d2ae7d';ctx.fillRect(0,0,W,H)}
 // Door highlight is attached to the interaction zone, not painted onto the art.
 if(Math.hypot(hero.x-interiorExit.x,hero.y-interiorExit.y)<95){
  ctx.save();ctx.strokeStyle='rgba(48,196,94,'+(0.65+0.3*Math.sin(elapsed*5))+')';
  ctx.lineWidth=4;ctx.shadowColor='#6af08c';ctx.shadowBlur=14;
  ctx.save();ctx.translate(interiorExit.x,interiorExit.y);if(GOLD_SPARKLE_HIGHLIGHTS)goldSparkleHighlight(interiorExitOutline,interiorExit.x,interiorExit.y,W,H);else ctx.stroke(interiorExitOutline);ctx.restore();
  ctx.restore();
 }
 // Temporary center-room search zone until individual interior objects are mapped.
 if(quest.started&&!flags.has('emerald'+activeHouse)&&Math.hypot(hero.x-W/2,hero.y-H/2)<95){
  ctx.save();ctx.strokeStyle='#40d777';ctx.lineWidth=4;if(GOLD_SPARKLE_HIGHLIGHTS){const shape=new Path2D();shape.rect(W/2-50,H/2-45,100,90);goldSparkleHighlight(shape,0,0,W,H);}else ctx.strokeRect(W/2-50,H/2-45,100,90);ctx.restore();
 }
 drawHero();
}
function houseBlocked(x,y){
 // Keep the character in the room and out of the painted door at the bottom.
 if(x<65||x>W-65||y<105||y>H-150)return true;
 // Keep the player in front of the exit, never on top of its painted door.
 if(x>interiorExit.x-65&&x<interiorExit.x+65&&y>interiorExit.y-95)return true;
 return false;
}
const panelOneArt=new Image();
panelOneArt.src='./art/team4_panel_01.webp';
const panelTwoLockedArt=new Image(),panelTwoUnlockedArt=new Image();
panelTwoLockedArt.src='./art/team4_panel_02_locked.webp';
panelTwoUnlockedArt.src='./art/team4_panel_02_unlocked.webp';
const panelFifteenSwordArt=new Image(),panelFifteenNoSwordArt=new Image();
panelFifteenSwordArt.src='./art/team4_panel_15_sword.webp';
panelFifteenNoSwordArt.src='./art/team4_panel_15_no_sword.webp';
let swordFlash=0;
let swordRevealPending=false;
let unicornArrivalStart=-10;
let dragonWarningArrival=-10;
const dragonWarningUnicorn={
 id:'dragonWarningUnicorn',name:'Unicorn',kind:'npc',x:725,y:285,outline:unicornOutline,reach:110,
 description:'The Unicorn has returned to guide you before your greatest challenge.',
 isVisible:()=>dragonWarningArrival>=0&&!flags.has('dragonDefeated'),
 draw(ctx){drawUnicorn(ctx,this.x,this.y,false)},
 actions:[{label:'TALK',primary:true,run:()=>showDragonWarning()}]
};
panels[22].objects.push(dragonWarningUnicorn);
function showDragonWarning(){
 flags.add('dragonWarningHeard');
 activeObject=dragonWarningUnicorn;
 titleEl.textContent='Unicorn';
 showDialogueCard('Brave adventurer, you have come far and overcome many dangers. But your greatest challenge lies just ahead. A mighty Dragon guards the castle. Make sure you are fully prepared before facing it. Trust in your Rainbow Sword, your armor, and your courage!');
}
function updateDragonWarning(){
 if(panel!==23||treehouseIntro||flags.has('dragonDefeated')||activeObject)return;
 if(dragonWarningArrival<0){
  dragonWarningArrival=elapsed;
  playUnicornArrivalChime();
 }
 if(!flags.has('dragonWarningHeard')&&elapsed-dragonWarningArrival>=.85&&Math.hypot(hero.x-dragonWarningUnicorn.x,hero.y-dragonWarningUnicorn.y)<210)showDragonWarning();
}
const unicornSwordWarning='A fine blade, brave traveler! But beware, there is a goblin camp nearby. You will need armor before you face them. The goblins have hidden pieces of leather armor along the path to their camp. Search carefully, and you may find what you need.';
function beginSwordReveal(){
 swordFlash=1.35;
 swordRevealPending=true;
 unicornArrivalStart=-10;
}
function finishSwordReveal(){
 // The unicorn appears in the clearing; the player must approach and TALK.
 swordRevealPending=false;
 unicornArrivalStart=elapsed;
 playUnicornArrivalChime();
}
function playUnicornArrivalChime(){
 try{
  const AudioCtx=window.AudioContext||window.webkitAudioContext;
  if(!AudioCtx)return;
  const ac=playUnicornArrivalChime.context||(playUnicornArrivalChime.context=new AudioCtx());
  if(ac.state==='suspended')ac.resume().catch(()=>{});
  const start=ac.currentTime;
  [659.25,830.61,987.77,1318.51].forEach((freq,i)=>{
   const osc=ac.createOscillator(),gain=ac.createGain(),at=start+i*.115;
   osc.type='sine';osc.frequency.setValueAtTime(freq,at);
   gain.gain.setValueAtTime(.0001,at);
   gain.gain.exponentialRampToValueAtTime(.065,at+.025);
   gain.gain.exponentialRampToValueAtTime(.0001,at+.85);
   osc.connect(gain);gain.connect(ac.destination);
   osc.start(at);osc.stop(at+.9);
  });
 }catch(e){}
}
function drawUnicornArrival(){
 const arrival=panel===15?unicornArrivalStart:panel===23?dragonWarningArrival:-10;
 if(arrival<0)return;
 const age=elapsed-arrival;
 if(age>2.3)return;
 const fade=Math.max(0,1-age/2.3);
 ctx.save();ctx.translate(panel===23?dragonWarningUnicorn.x:390,panel===23?dragonWarningUnicorn.y:480);
 ctx.strokeStyle='rgba(170,244,255,'+(fade*.8)+')';
 ctx.lineWidth=3+fade*3;ctx.shadowColor='#a9f4ff';ctx.shadowBlur=22;
 ctx.beginPath();ctx.ellipse(0,10,18+age*29,8+age*10,0,0,Math.PI*2);ctx.stroke();
 const glow=ctx.createRadialGradient(0,-15,4,0,-15,85);
 glow.addColorStop(0,'rgba(255,250,215,'+(fade*.5)+')');
 glow.addColorStop(1,'rgba(190,155,255,0)');
 ctx.fillStyle=glow;ctx.fillRect(-90,-110,180,180);
 for(let i=0;i<22;i++){
  const phase=i*2.39996+age*3.8,radius=9+age*22+(i%5)*5;
  const px=Math.cos(phase)*radius,py=-15-Math.sin(phase)*radius*.55-age*35-(i%4)*9;
  const alpha=fade*(.5+.5*Math.sin(elapsed*10+i*2));
  ctx.save();ctx.translate(px,py);ctx.rotate(phase);
  ctx.strokeStyle=i%3===0?'rgba(255,230,138,'+alpha+')':'rgba(206,249,255,'+alpha+')';
  ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-5,0);ctx.lineTo(5,0);ctx.moveTo(0,-5);ctx.lineTo(0,5);ctx.stroke();ctx.restore();
 }
 ctx.restore();
}

const panelSixteenArt=new Image();
panelSixteenArt.src='./art/team4_panel_16.webp';
const panelSeventeenArt=new Image();
panelSeventeenArt.src='./art/team4_panel_17.webp';
const panelTwentyFiveLockedArt=new Image(),panelTwentyFiveUnlockedArt=new Image();
panelTwentyFiveLockedArt.src='./art/team4_panel_25_locked.webp';
panelTwentyFiveUnlockedArt.src='./art/team4_panel_25_unlocked.webp';
const treasureArt=()=>flags.has('treasureChestOpen')?panelTwentyFiveUnlockedArt:panelTwentyFiveLockedArt;
// The treasure pile is solid; the chest can be reached from the central steps.
panels[24].objects.push({
 id:'treasureChest',name:'Treasure Chest',x:560,y:325,
 outline:new Path2D('M -104 60 L -104 -22 Q -104 -70 -76 -70 L 78 -70 Q 104 -60 104 -20 L 104 60 Z'),
 reach:55,solid:false,draw(){},isVisible:()=>!flags.has('treasureChestOpen'),
 description:'A magnificent chest rests atop a mountain of gold.',
 actions:[{label:'USE CASTLE KEY',primary:true,available:()=>inventory.has('Castle Key'),run:()=>{
  if(flags.has('treasureChestOpen'))return;
  flags.add('treasureChestOpen');removeItem('Castle Key');addItem('Flawless Diamond');
  setQuest('Flawless Diamond Found!');
  copyEl.textContent='Inside the glorious chest, a brilliant diamond shines among the treasures.';
  appendItemReward('Flawless Diamond');showDialogueCard();
 }}]
});
const panelTwentyFourLockedArt=new Image(),panelTwentyFourUnlockedArt=new Image();
panelTwentyFourLockedArt.src='./art/team4_panel_24_locked.webp';
panelTwentyFourUnlockedArt.src='./art/team4_panel_24_unlocked.webp';
const castleGateArt=()=>flags.has('castleGateOpen')?panelTwentyFourUnlockedArt:panelTwentyFourLockedArt;
const castleGateOutline=new Path2D('M -72 105 L -72 -35 Q -68 -95 0 -105 Q 68 -95 72 -35 L 72 105 Z');
panels[23].objects.push({
 id:'castleGate',name:'Castle Gate',x:933,y:260,outline:castleGateOutline,reach:55,solid:false,draw(){},
 isVisible:()=>!flags.has('castleGateOpen'),description:'The castle gate is locked.',
 actions:[{label:'USE CASTLE KEY',primary:true,available:()=>inventory.has('Castle Key'),run:()=>{
  flags.add('castleGateOpen');setQuest('Find the Flawless Diamond');closePopup();
 }}]
},{
 id:'castleGateOpen',name:'Castle Gate',x:933,y:260,outline:castleGateOutline,reach:55,solid:false,draw(){},
 isVisible:()=>flags.has('castleGateOpen'),description:'The castle gate stands open.',
 actions:[{label:'ENTER',primary:true,run:()=>{closePopup();panel=25;placeHeroSafely(W/2,H-100);}}]
});
const panelTwentyThreeArt=new Image();
panelTwentyThreeArt.src='./art/team4_panel_23.webp';
const panelTwentyTwoArt=new Image();
panelTwentyTwoArt.src='./art/team4_panel_22.webp';
const panelTwentyOneLockedArt=new Image(),panelTwentyOneUnlockedArt=new Image();
panelTwentyOneLockedArt.src='./art/team4_panel_21_locked.webp';
panelTwentyOneUnlockedArt.src='./art/team4_panel_21_unlocked.webp';
const campGateArt=()=>flags.has('campGateOpen')?panelTwentyOneUnlockedArt:panelTwentyOneLockedArt;
const panelEighteenArt=new Image();
panelEighteenArt.src='./art/team4_panel_18.webp';
const panelThirteenArt=new Image();
panelThirteenArt.src='./art/team4_panel_13.webp';
const panelFourteenArt=new Image();
panelFourteenArt.src='./art/team4_panel_14.webp';
const panelNineArt=new Image();
panelNineArt.src='./art/team4_panel_09.webp';
const panelEightArt=new Image();
panelEightArt.src='./art/team4_panel_08.webp';
const panelThreeArt=new Image();
panelThreeArt.src='./art/team4_panel_03.webp';
const panelTwoArtReady=()=>{
 const art=quest.gateOpen?panelTwoUnlockedArt:panelTwoLockedArt;
 return art.complete&&art.naturalWidth>0;
};
const ambientHash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
function drawOutdoorAmbient(time){
    const village=[1,2].includes(panel);
    const forest=[3,8,9,13,14,15,16,17,18,21,22,23].includes(panel);
    if(treehouseIntro||(!village&&!forest))return;
    const peaceful=![21,23].includes(panel);
    const seed=panel*1000, h=n=>ambientHash(seed+n);
    const pixel=Math.max(2,Math.round(Math.min(W/816,H/480)));
    ctx.save();
    // Sparse drifting pollen throughout outdoor panels, reduced in danger areas.
    for(let i=0;i<(peaceful?12:5);i++){
      const phase=(time*(.018+h(i+40)*.012)+h(i+80))%1;
      const x=((h(i+120)+phase*.22)%1)*W;
      const y=(.08+.84*h(i+160)+.018*Math.sin(time*.7+i))*H;
      ctx.globalAlpha=.30*Math.sin(Math.PI*phase);
      ctx.fillStyle="#fff3c0";ctx.fillRect(Math.round(x),Math.round(y),pixel,pixel);
    }
    if(village||forest){
      // Small warm fireflies, with independent pulses and lazy local flight.
      for(let i=0;i<(village||peaceful?10:6);i++){
        const x=(.10+.80*h(i+200)+.035*Math.sin(time*.48+i))*W;
        const y=(.14+.70*h(i+230)+.025*Math.cos(time*.62+i*2))*H;
        const pulse=Math.pow(.5+.5*Math.sin(time*(1.1+h(i+260))+i*2.4),2);
        ctx.globalAlpha=.18*pulse;ctx.fillStyle="#ffe681";
        ctx.fillRect(Math.round(x)-pixel*2,Math.round(y)-pixel*2,pixel*5,pixel*5);
        ctx.globalAlpha=.85*pulse;ctx.fillStyle="#fff5ae";
        ctx.fillRect(Math.round(x),Math.round(y),pixel*2,pixel*2);
      }
      // Pixel butterflies with alternating wing poses and meandering flight.
      for(let i=0;i<(village||peaceful?4:2);i++){
        const t=time*(.42+h(i+300)*.20)+i*2.1;
        const x=(.15+.70*h(i+330)+.075*Math.sin(t))*W;
        const y=(.18+.64*h(i+360)+.035*Math.sin(t*1.7))*H;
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
function drawPondAmbient(time){
 ctx.save();
 // Restrict all effects to the visible water surface.
 ctx.beginPath();ctx.moveTo(775,257);ctx.quadraticCurveTo(790,220,860,199);ctx.quadraticCurveTo(930,175,1000,198);ctx.quadraticCurveTo(1080,215,1120,275);ctx.lineTo(1120,352);ctx.quadraticCurveTo(1060,370,1030,398);ctx.quadraticCurveTo(950,435,875,421);ctx.quadraticCurveTo(800,395,770,350);ctx.closePath();ctx.clip();
 for(const [x,y,phase] of [[838,320,0],[1005,298,.45]]){
  for(let i=0;i<3;i++){
   const p=(time*.35+i/3+phase)%1;
   ctx.strokeStyle='rgba(174,244,255,'+(.38*Math.sin(Math.PI*p))+')';ctx.lineWidth=1.4;
   ctx.beginPath();ctx.ellipse(x,y,35+p*25,15+p*12,0,0,Math.PI*2);ctx.stroke();
  }
 }
 for(const [x,y,phase] of [[900,244,0],[890,380,1.8],[936,350,3.1],[1020,325,4.2]]){
  const p=Math.pow(Math.max(0,Math.sin(time*1.7+phase)),5);
  ctx.strokeStyle='rgba(220,255,255,'+(p*.75)+')';ctx.lineWidth=1.2;
  ctx.beginPath();ctx.moveTo(x-7*p,y);ctx.lineTo(x+7*p,y);ctx.moveTo(x,y-10*p);ctx.lineTo(x,y+10*p);ctx.stroke();
 }
 for(let i=0;i<8;i++){
  const x=800+i*40,y=270+(i%3)*43+Math.sin(time*.7+i)*5;
  ctx.strokeStyle='rgba(155,235,255,'+(.07+.07*Math.sin(time+i))+')';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(x-9,y);ctx.quadraticCurveTo(x,y-2,x+9,y);ctx.stroke();
 }
 ctx.restore();
}
function drawVillageLanternGlow(time){
 // House lanterns and the two gatepost lanterns.
 for(const [x,y,phase] of [[480,204,0],[273,528,1.2],[929,204,2.4],[1086,212,3.6]]){
  const flicker=.78+.13*Math.sin(time*5+phase)+.09*Math.sin(time*9.3+phase);
  ctx.save();ctx.translate(x,y);ctx.scale(1,1.2);ctx.globalCompositeOperation='screen';
  const g=ctx.createRadialGradient(0,0,2,0,0,42);
  g.addColorStop(0,'rgba(255,220,115,'+(.65*flicker)+')');
  g.addColorStop(.3,'rgba(255,171,55,'+(.35*flicker)+')');
  g.addColorStop(1,'rgba(255,125,20,0)');
  ctx.fillStyle=g;ctx.fillRect(-42,-42,84,84);ctx.restore();
 }
}
function drawVillageChimneySmoke(time){
 const outlets=[[216,87],[475,81],[675,87],[275,401],[644,394]];
 for(let j=0;j<outlets.length;j++){
  const [x,y]=outlets[j];
  for(let i=0;i<9;i++){
   const p=(time*.38+i/9+j*.17)%1;
   const px=x+p*32+Math.sin(p*7+j)*p*9,py=y-p*76;
   const radius=6+p*17,alpha=.62*Math.min(1,p*9)*Math.pow(1-p,.85);
   ctx.save();ctx.translate(px,py);ctx.scale(1,.85);
   const g=ctx.createRadialGradient(0,0,0,0,0,radius);
   g.addColorStop(0,'rgba(250,245,232,'+alpha+')');
   g.addColorStop(.45,'rgba(232,227,217,'+(alpha*.8)+')');
   g.addColorStop(1,'rgba(210,205,195,0)');
   ctx.fillStyle=g;ctx.fillRect(-radius,-radius,radius*2,radius*2);ctx.restore();
  }
 }
}
function drawRuneStoneGlow(time){
 // Centers measured from the two painted rune symbols on panel 1.
 for(const [x,y,rx,ry,phase] of [[856,211,21,25,0],[919,474,23,28,1.7]]){
  const pulse=.55+.45*Math.sin(time*1.8+phase);
  ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);
  ctx.globalCompositeOperation='screen';
  const glow=ctx.createRadialGradient(0,0,2,0,0,rx*2.1);
  glow.addColorStop(0,'rgba(110,225,255,'+(.18+.20*pulse)+')');
  glow.addColorStop(.45,'rgba(35,175,255,'+(.12+.19*pulse)+')');
  glow.addColorStop(1,'rgba(25,130,255,0)');
  ctx.fillStyle=glow;ctx.fillRect(-rx*2.1,-rx*2.1,rx*4.2,rx*4.2);
  for(let i=0;i<5;i++){
   const p=(time*.28+i*.2+phase)%1,a=i*2.399+time*.4;
   ctx.globalAlpha=Math.sin(p*Math.PI)*.65;
   ctx.fillStyle='#a6f4ff';ctx.beginPath();ctx.arc(Math.cos(a)*(rx+8),Math.sin(a)*rx*.65-p*20,1.3,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
 }
}
function drawRainbowSwordAura(time){
 const x=809,y=278;
 ctx.save();ctx.globalCompositeOperation='screen';
 const pulse=.65+.35*Math.sin(time*2.1);
 const g=ctx.createRadialGradient(x,y,8,x,y,95);
 g.addColorStop(0,'rgba(255,225,130,'+(.22*pulse)+')');
 g.addColorStop(.5,'rgba(190,105,255,'+(.13*pulse)+')');
 g.addColorStop(1,'rgba(120,190,255,0)');
 ctx.fillStyle=g;ctx.fillRect(x-95,y-95,190,190);
 for(let i=0;i<22;i++){
  const p=(time*.32+i/22)%1,a=p*Math.PI*4+i*.18;
  const px=x+Math.cos(a)*(24+12*Math.sin(p*Math.PI)),py=365-p*190;
  const alpha=Math.sin(p*Math.PI)*.85;
  ctx.fillStyle='hsla('+((p*360+time*45)%360)+',100%,75%,'+alpha+')';
  ctx.beginPath();ctx.arc(px,py,1.4+1.5*Math.sin(p*Math.PI),0,Math.PI*2);ctx.fill();
 }
 for(let i=0;i<7;i++){
  const a=i*2.399,px=x+Math.cos(a)*48,py=y+Math.sin(a)*82;
  const q=Math.pow(Math.max(0,Math.sin(time*2.8+i*1.7)),5),z=2+7*q;
  ctx.strokeStyle='rgba(255,249,195,'+(q*.9)+')';ctx.lineWidth=1.4;
  ctx.beginPath();ctx.moveTo(px-z,py);ctx.lineTo(px+z,py);ctx.moveTo(px,py-z);ctx.lineTo(px,py+z);ctx.stroke();
 }
 ctx.restore();
}
function drawTreasureRoomVFX(t){
 const open=flags.has('treasureChestOpen');
 // Positions measured in the supplied 1632 x 960 room artwork.
 ctx.save();ctx.scale(W/1632,H/960);ctx.globalCompositeOperation='screen';
 const fires=[[114,348,45],[393,344,25],[628,269,24],[1004,269,24],[1240,344,25],[1518,348,45],[135,785,55],[1487,785,55]];
 function glow(x,y,r,color,alpha){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba('+color+','+alpha+')');g.addColorStop(1,'rgba('+color+',0)');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
 }
 for(let j=0;j<fires.length;j++){
  const [x,y,r]=fires[j],f=.8+.12*Math.sin(t*9+j)+.08*Math.sin(t*17+j*3);
  glow(x,y,r*2.8,'255,119,20',.28*f);
  glow(x,y,r*.9,'255,218,91',.48*f);
  for(let i=0;i<9;i++){
   const p=(t*(.55+i*.025)+i*.137+j*.23)%1;
   const px=x+Math.sin(p*7+i*2+j)*r*.42*p,py=y-p*r*2.5;
   glow(px,py,3+3*(1-p),'255,180,45',.8*(1-p));
  }
 }
 // Shimmer across the actual gold pile, never across the walkable carpet.
 for(let i=0;i<55;i++){
  const x=330+(i*137.51)%970, y=650-((i*83.71)%1)*1;
  const top=445+Math.abs(x-815)*.32;
  const py=top+((i*0.61803398875)%1)*(650-top);
  const pulse=Math.pow(Math.max(0,Math.sin(t*2.7+i*2.399)),10);
  if(pulse<.04)continue;
  const r=3+7*pulse;
  glow(x,py,r*2,'255,216,95',pulse*.55);
  ctx.fillStyle='rgba(255,249,207,'+pulse+')';
  ctx.beginPath();ctx.moveTo(x,py-r);ctx.lineTo(x+r*.19,py-r*.19);ctx.lineTo(x+r,py);ctx.lineTo(x+r*.19,py+r*.19);ctx.lineTo(x,py+r);ctx.lineTo(x-r*.19,py+r*.19);ctx.lineTo(x-r,py);ctx.lineTo(x-r*.19,py-r*.19);ctx.closePath();ctx.fill();
 }
 if(open){
  glow(815,413,145,'255,191,36',.48+.13*Math.sin(t*3));
  for(let i=0;i<7;i++){
   const a=-Math.PI/2+(i-3)*.22+.045*Math.sin(t*1.6+i);
   const len=130+35*Math.sin(t*2+i);
   const g=ctx.createLinearGradient(815,415,815+Math.cos(a)*len,415+Math.sin(a)*len);
   g.addColorStop(0,'rgba(255,222,100,.25)');g.addColorStop(1,'rgba(255,205,50,0)');
   ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(815,415);ctx.lineTo(815+Math.cos(a-.055)*len,415+Math.sin(a-.055)*len);ctx.lineTo(815+Math.cos(a+.055)*len,415+Math.sin(a+.055)*len);ctx.closePath();ctx.fill();
  }
  for(let i=0;i<30;i++){
   const p=(t*.45+i/30)%1,x=815+Math.sin(i*2.4+p*3)*p*145,y=414-p*190;
   glow(x,y,4+3*Math.sin(i)**2,'255,240,145',Math.sin(Math.PI*p)*.85);
  }
 }
 ctx.restore();
}
function draw(){
 if(activeHouse){drawHouseInterior();return}
 if(panel===1&&panelOneArt.complete&&panelOneArt.naturalWidth){
  ctx.drawImage(panelOneArt,0,0,W,H);
 }else if(panel===2&&panelTwoArtReady()){
  ctx.drawImage(quest.gateOpen?panelTwoUnlockedArt:panelTwoLockedArt,0,0,W,H);
 }else if(panel===3&&panelThreeArt.complete&&panelThreeArt.naturalWidth>0){
  ctx.drawImage(panelThreeArt,0,0,W,H);
 }else if(panel===8&&panelEightArt.complete&&panelEightArt.naturalWidth>0){
  ctx.drawImage(panelEightArt,0,0,W,H);
 }else if(panel===9&&panelNineArt.complete&&panelNineArt.naturalWidth>0){
  ctx.drawImage(panelNineArt,0,0,W,H);
 }else if(panel===13&&panelThirteenArt.complete&&panelThirteenArt.naturalWidth>0){
  ctx.drawImage(panelThirteenArt,0,0,W,H);
 }else if(panel===16&&panelSixteenArt.complete&&panelSixteenArt.naturalWidth>0){
  ctx.drawImage(panelSixteenArt,0,0,W,H);
 }else if(panel===17&&panelSeventeenArt.complete&&panelSeventeenArt.naturalWidth>0){
  ctx.drawImage(panelSeventeenArt,0,0,W,H);
 }else if(panel===21&&campGateArt().complete&&campGateArt().naturalWidth>0){
  ctx.drawImage(campGateArt(),0,0,W,H);
 }else if(panel===25&&treasureArt().complete&&treasureArt().naturalWidth>0){
  ctx.drawImage(treasureArt(),0,0,W,H);
 }else if(panel===24&&castleGateArt().complete&&castleGateArt().naturalWidth>0){
  ctx.drawImage(castleGateArt(),0,0,W,H);
 }else if(panel===23&&panelTwentyThreeArt.complete&&panelTwentyThreeArt.naturalWidth>0){
  ctx.drawImage(panelTwentyThreeArt,0,0,W,H);
 }else if(panel===22&&panelTwentyTwoArt.complete&&panelTwentyTwoArt.naturalWidth>0){
  ctx.drawImage(panelTwentyTwoArt,0,0,W,H);
 }else if(panel===18&&panelEighteenArt.complete&&panelEighteenArt.naturalWidth>0){
  ctx.drawImage(panelEighteenArt,0,0,W,H);
 }else if(panel===14&&panelFourteenArt.complete&&panelFourteenArt.naturalWidth>0){
  ctx.drawImage(panelFourteenArt,0,0,W,H);
 }else if(panel===15){
  const swordArt=panelFifteenSwordArt.complete&&panelFifteenSwordArt.naturalWidth>0;
  const clearedArt=panelFifteenNoSwordArt.complete&&panelFifteenNoSwordArt.naturalWidth>0;
  if(flags.has('swordEquipped')&&clearedArt)ctx.drawImage(panelFifteenNoSwordArt,0,0,W,H);
  else if(swordArt)ctx.drawImage(panelFifteenSwordArt,0,0,W,H);
  else{drawGrass();drawPath();}
 }else{
  drawGrass();drawPath();
  if(panel===1)drawTreehouse();
 }
 if(panel===1)drawRuneStoneGlow(elapsed);
 if(panel===2){drawVillageLanternGlow(elapsed);drawVillageChimneySmoke(elapsed);}
 if(panel===3)drawPondAmbient(elapsed);
 if(panel===15&&!flags.has('swordEquipped'))drawRainbowSwordAura(elapsed);
 if(panel===25)drawTreasureRoomVFX(elapsed);
 else drawOutdoorAmbient(elapsed);
 for(const o of visibleObjects()){
  o.draw(ctx);
  if(!canInteract(o)||!nearby(o))continue;
  ctx.save();
  ctx.translate(o.x,o.y);
  ctx.strokeStyle='rgba(48,196,94,'+(0.65+0.3*Math.sin(elapsed*5))+')';
  ctx.lineWidth=4;
  ctx.shadowColor='#6af08c';
  ctx.shadowBlur=15;
  if(GOLD_SPARKLE_HIGHLIGHTS)goldSparkleHighlight(o.outline,o.x,o.y,W,H);else ctx.stroke(o.outline);
  ctx.restore();
 }
 drawBrambleDebris();drawGoblins();drawDragon();drawHero();drawSwing();drawCombatHUD();
 drawUnicornArrival();
 if(panel===15&&swordFlash>0){
  const progress=1-swordFlash/1.35;
  const opacity=progress<0.32?progress/0.32:Math.pow(Math.max(0,(1-progress)/0.68),2);
  ctx.save();ctx.fillStyle='rgba(255,250,214,'+Math.min(1,opacity)+')';ctx.fillRect(0,0,W,H);
  ctx.restore();
 }
}
function panelTwoBlocked(x,y){
 const margin=26,opening=Math.abs(y-H/2)<=PATH_EXIT_HALF_WIDTH-14;
 if(y<margin||y>H-margin)return true;
 if((x<margin||x>W-margin)&&!opening)return true;
 // Houses and scenery measured from the approved Panel 2 image.
 // House entrances remain approachable from the path and clearings.
 const buildings=[
  [178,179,96,94],[433,178,97,97],[665,179,96,94],
  [226,483,115,110],[606,484,113,110]
 ];
 for(const [cx,cy,rx,ry] of buildings){
  if(x>cx-rx&&x<cx+rx&&y>cy-ry&&y<cy+ry)return true;
 }
 // Fence segments, large boulders and substantial tree trunks.
 const ellipses=[
  [43,241,49,44],[804,229,48,44],[840,286,42,43],
  [1065,405,45,48],[410,673,43,34],
  [1074,540,54,110],[1006,680,115,65],
  [737,546,45,72],[366,438,40,55],[105,642,75,54]
 ];
 if(ellipses.some(([cx,cy,rx,ry])=>insideEllipse(x,y,cx,cy,rx,ry)))return true;
 // Wooden fence beside the top-right houses and between lower homes.
 if(x>744&&x<807&&y>231&&y<263)return true;
 if(x>325&&x<391&&y>504&&y<550)return true;
 if(x>686&&x<788&&y>506&&y<549)return true;
 // Locked gate's real painted position, not the old right-edge placeholder.
 if(!quest.gateOpen&&hitsOutline({x:982,y:266,outline:gateOutline},x,y,0))return true;
 return false;
}
// Forest scenery: solid outer foliage, with openings only at approved exits.
// Keep a walkable approach to every hidden armor search hotspot. This protects
// the painted forest boundaries without putting invisible walls across trails.
const forestPanels=new Set([3,8,9,13,14,15,16,17,18,21,22,23,24]);
// Painted forest walls extend far inside the screen; a thin 48px border
// leaves the character walking through trees. These masks follow the major
// tree/rock masses while keeping the trail openings and armor searches open.
const forestFoliageShapes={
 18:[[[0,0],[475,0],[467,72],[428,94],[366,98],[335,153],[288,162],[284,221],[249,272],[171,294],[93,289],[0,298]],[[600,0],[1120,0],[1120,281],[1028,281],[966,272],[911,281],[841,268],[794,243],[748,221],[685,213],[639,162],[600,85]],[[0,434],[78,451],[121,502],[132,549],[183,557],[241,587],[269,647],[343,664],[370,720],[0,720]],[[1120,298],[1059,311],[1005,357],[997,434],[966,481],[919,502],[857,519],[794,553],[748,596],[720,655],[701,720],[1120,720]]],
 13:[[[0,0],[474,0],[463,77],[404,94],[358,145],[331,196],[342,242],[303,289],[257,298],[156,281],[93,264],[0,272]],[[595,0],[1120,0],[1120,281],[1034,285],[980,264],[926,272],[848,259],[817,221],[770,217],[716,230],[661,204],[614,153],[583,94]],[[0,298],[78,306],[136,349],[128,408],[97,468],[124,497],[171,502],[233,514],[272,502],[327,523],[350,570],[377,604],[373,659],[311,718],[0,718]],[[1120,400],[1050,408],[996,451],[972,502],[918,514],[879,506],[824,519],[778,565],[770,612],[809,646],[926,672],[972,718],[1120,718]]],
 14:[[[0,0],[708,0],[696,64],[661,107],[614,98],[560,89],[506,128],[459,158],[416,145],[358,166],[342,222],[311,247],[198,251],[175,213],[140,247],[70,264],[0,256]],[[821,0],[1120,0],[1120,264],[1050,264],[996,247],[964,230],[902,239],[856,217],[840,175],[817,132]],[[0,409],[66,426],[117,469],[140,528],[183,533],[241,545],[276,588],[288,648],[358,673],[381,720],[0,720]],[[1120,392],[1042,400],[988,443],[964,503],[933,537],[856,545],[832,596],[778,626],[762,656],[848,682],[902,720],[1120,720]]],
 9:[[[0,0],[1120,0],[1120,255],[1066,264],[1011,247],[964,217],[933,179],[887,136],[848,153],[809,128],[747,153],[700,132],[638,102],[568,106],[506,123],[459,153],[412,157],[366,145],[327,174],[311,221],[264,238],[202,230],[175,196],[148,230],[93,247],[0,264]],[[653,242],[684,213],[747,191],[809,170],[871,145],[926,170],[941,221],[902,255],[957,281],[972,323],[926,349],[848,340],[793,310],[754,327],[716,315],[684,293]],[[0,378],[78,395],[132,425],[163,468],[179,519],[218,531],[272,544],[319,570],[346,625],[362,720],[0,720]],[[1120,289],[1073,298],[1019,332],[972,378],[933,425],[964,472],[1011,502],[988,553],[933,587],[894,621],[918,672],[856,720],[1120,720]]],
 3:[[[0,0],[1120,0],[1120,166],[1063,170],[1024,192],[970,179],[923,165],[869,164],[853,102],[791,89],[752,123],[698,132],[659,122],[628,94],[601,145],[558,153],[531,111],[485,81],[450,123],[438,163],[365,174],[334,132],[314,123],[264,132],[233,172],[171,177],[136,191],[70,221],[0,213]],[[683,221],[725,200],[768,189],[814,166],[884,166],[946,177],[1016,196],[1078,221],[1120,242],[1120,442],[1078,476],[1024,469],[977,451],[931,459],[884,462],[838,455],[807,425],[776,403],[745,374],[698,370],[675,340],[686,293]],[[0,370],[70,387],[116,425],[159,480],[147,519],[194,557],[264,578],[279,625],[302,720],[0,720]],[[876,557],[900,519],[946,508],[985,527],[1001,570],[970,604],[923,612],[876,587]],[[807,633],[861,608],[907,633],[931,663],[993,650],[1024,595],[1120,574],[1120,720],[807,720]],[[349,720],[365,663],[392,625],[427,625],[465,650],[485,689],[496,720]]],
 24:[[[0,0],[1120,0],[1120,393],[1084,393],[1076,372],[1014,372],[1006,363],[858,363],[827,359],[819,368],[760,368],[753,346],[718,338],[663,338],[608,325],[554,316],[507,329],[460,338],[421,351],[374,342],[335,355],[285,351],[242,363],[195,372],[164,398],[113,410],[62,402],[0,393]],[[0,487],[35,496],[66,517],[101,513],[140,522],[172,552],[187,581],[234,581],[269,603],[296,637],[335,650],[374,676],[421,693],[491,720],[0,720]],[[1120,479],[1092,487],[1069,513],[1053,543],[1022,547],[983,564],[967,599],[936,624],[897,637],[858,624],[827,616],[796,641],[772,663],[725,676],[686,684],[640,676],[608,654],[577,646],[546,663],[523,693],[507,720],[1120,720]]],
 23:[[[0,0],[1120,0],[1120,277],[1073,260],[1034,256],[1011,311],[972,320],[941,299],[894,294],[863,303],[809,290],[793,243],[754,235],[743,200],[692,200],[673,235],[634,239],[607,247],[572,239],[544,230],[506,243],[459,264],[428,256],[397,247],[366,264],[327,277],[280,269],[233,273],[202,264],[156,269],[109,260],[62,264],[0,260]],[[439,311],[459,277],[486,252],[529,243],[560,264],[583,303],[595,350],[572,375],[525,380],[482,363],[443,354]],[[0,418],[51,427],[89,461],[124,469],[171,478],[210,512],[241,555],[288,576],[315,627],[362,644],[397,687],[420,720],[0,720]],[[1120,418],[1089,414],[1058,427],[1027,439],[996,448],[957,439],[918,427],[879,444],[840,461],[801,469],[770,478],[739,473],[708,473],[677,495],[657,529],[661,559],[708,572],[739,580],[770,576],[817,555],[856,555],[894,537],[933,520],[972,512],[980,555],[933,576],[871,597],[817,627],[762,657],[731,682],[700,720],[1120,720]],[[544,720],[560,670],[591,640],[626,644],[665,665],[688,720]]],
 22:[[[0,0],[1120,0],[1120,257],[1066,265],[1011,278],[964,274],[918,257],[871,235],[848,222],[793,214],[739,210],[684,231],[638,257],[583,282],[552,304],[506,321],[459,351],[428,359],[381,363],[327,368],[272,372],[226,393],[187,415],[132,419],[93,402],[47,393],[0,389]],[[0,500],[27,487],[58,475],[89,483],[117,513],[140,530],[163,543],[163,599],[128,624],[66,624],[0,607]],[[385,530],[397,505],[428,492],[451,500],[490,526],[490,547],[447,556],[408,547]],[[1120,398],[1073,410],[1034,428],[1003,453],[972,470],[926,462],[887,457],[840,466],[801,487],[766,522],[739,569],[754,599],[809,620],[863,637],[933,641],[980,667],[1011,616],[1058,594],[1120,590],[1120,720],[933,720],[871,688],[809,676],[754,658],[731,624],[716,581],[731,539],[754,496],[778,462],[840,436],[918,419],[1011,406]],[[0,658],[78,676],[163,684],[264,676],[342,663],[404,658],[451,629],[490,599],[537,586],[576,607],[607,646],[646,650],[684,676],[716,720],[0,720]]],
 16:[[[0,0],[1120,0],[1120,264],[1035,272],[942,281],[856,302],[786,323],[724,315],[646,310],[576,310],[506,323],[428,340],[350,374],[304,408],[257,451],[218,485],[171,485],[117,480],[0,476]],[[0,480],[58,485],[101,519],[160,553],[206,561],[241,578],[272,612],[307,655],[331,720],[0,720]],[[1120,387],[1043,395],[973,417],[926,451],[879,434],[817,421],[763,442],[720,489],[685,540],[654,578],[603,599],[584,646],[592,720],[1120,720]]],
 17:[[[0,0],[1120,0],[1120,282],[1052,286],[998,273],[927,273],[865,269],[811,256],[779,230],[725,188],[662,188],[608,213],[553,222],[507,260],[460,299],[448,324],[390,333],[327,333],[273,333],[218,320],[156,307],[78,311],[0,316]],[[0,418],[78,414],[140,427],[203,452],[249,491],[304,512],[359,537],[397,580],[436,627],[468,720],[0,720]],[[1120,380],[1068,384],[1029,401],[998,354],[966,380],[896,401],[857,439],[826,495],[803,555],[748,589],[717,644],[779,674],[818,720],[1120,720]],[[631,392],[662,358],[709,333],[748,358],[787,397],[803,435],[779,469],[740,478],[694,452],[647,444]]],
 21:[
  [[0,0],[410,0],[360,115],[290,170],[220,270],[150,370],[95,480],[0,520]],
  [[720,0],[1120,0],[1120,520],[1030,480],[950,365],[875,255],[790,155]],
  [[0,610],[160,610],[220,650],[270,720],[0,720]],
  [[900,720],[940,640],[1000,605],[1120,610],[1120,720]]
 ],
 8:[
  [[0,0],[475,0],[475,52],[400,67],[350,95],[290,99],[252,120],[245,180],[210,220],[115,230],[70,210],[0,230]],
  [[600,0],[1120,0],[1120,245],[1050,240],[1010,210],[970,225],[925,190],[835,185],[800,140],[745,110],[690,105],[620,70]],
  [[0,345],[70,365],[125,410],[140,470],[115,520],[205,555],[250,615],[230,655],[280,720],[0,720]],
  [[1120,450],[1070,460],[1020,485],[1000,530],[940,515],[880,525],[855,575],[805,605],[790,645],[850,680],[850,720],[1120,720]]
 ],
 15:[[[0,0],[1120,0],[1120,243],[1068,278],[1005,299],[966,273],[920,239],[873,184],[818,128],[756,145],[733,205],[764,243],[733,273],[678,269],[647,226],[655,188],[616,158],[553,162],[507,132],[460,149],[413,188],[366,184],[327,154],[304,192],[265,209],[195,201],[171,167],[140,205],[78,231],[0,239]],[[0,367],[70,384],[121,427],[160,487],[140,521],[195,547],[253,555],[288,598],[312,649],[359,675],[374,720],[0,720]],[[1120,376],[1052,384],[1005,427],[974,487],[998,530],[959,564],[912,598],[857,623],[826,666],[803,720],[1120,720]],[[761,367],[779,351],[826,351],[850,370],[861,404],[873,423],[842,442],[779,440],[740,421],[756,397]]]
};
const forestCollisionPaths=Object.fromEntries(Object.entries(forestFoliageShapes).map(([id,shapes])=>[
 Number(id),shapes.map(points=>{
  const path=new Path2D();path.moveTo(points[0][0],points[0][1]);
  for(const [x,y] of points.slice(1))path.lineTo(x,y);
  path.closePath();return path;
 })
]));
function forestFoliageBlocked(x,y){
 if(panel===25){
  // Walkable foreground and central carpet steps; block gold, walls and braziers.
  if(x<150||x>970||y>H-25)return true;
  if(y<395)return true;
  if(y<550&&(x<425||x>695))return true;
  if(y>560&&(x<165||x>955))return true;
  return false;
 }
 if(!forestPanels.has(panel))return false;
 const exits=panels[panel-1].exits;
 const passage=(side,coordinate)=>{
  const e=exits[side];
  return e&&!(panel===24&&side==='east')&&Math.abs(coordinate-e.at)<=e.halfWidth+15;
 };
 // Armor is hidden in the undergrowth, but the player must be able to
 // approach it from the open side. Preserve the full interaction radius.
 const armor=armorPieces.find(p=>p.panel===panel);
 // Armor interaction reaches into foliage without removing scenery collision.
 // Clear the painted eastern gate approach only after unlocking it.
 if(panel===21&&flags.has('campGateOpen')&&x>850&&y>265&&y<365)return false;
 // Keep all intended screen transitions free of foliage collision.
 if(x<95&&passage('west',y))return false;
 if(x>W-95&&passage('east',y)&&!(panel===21&&!flags.has('campGateOpen')))return false;
 if(y<95&&passage('north',x))return false;
 if(y>H-95&&passage('south',x))return false;
 // Panel 16's painted southbound trail curves across the lower screen.
 // Keep that entire approach open instead of narrowing it to the exit
 // rectangle too early (which trapped the player on the path).

 // Panel 8 has broad open grass; use only its painted scenery masks
 // and narrow perimeter strips, rather than the generic deep border.
 if(panel===8||panel===3||panel===9||panel===14||panel===15||panel===13||panel===18||panel===17||panel===16||panel===22||panel===23||panel===24){
  if(x<24||x>W-24||y<24||y>H-24)return true;
  ctx.save();ctx.resetTransform();
  const hit=forestCollisionPaths[panel].some(shape=>ctx.isPointInPath(shape,x,y));
  ctx.restore();return hit;
 }
 // Deep corner foliage applies throughout the forest, not only to the
 // screen's outermost pixels.
 const corner=155;
 if((x<corner||x>W-corner)&&(y<corner||y>H-corner))return true;
 // Each side is solid except where a painted trail actually exits.
 if(x<70&&!passage('west',y))return true;
 if(x>W-70&&(!passage('east',y)||(panel===21&&!flags.has('campGateOpen'))))return true;
 if(y<80&&!passage('north',x))return true;
 if(y>H-80&&!passage('south',x))return true;
 // Detailed interior tree-line masks for the forest junction and sword glade.
 const shapes=forestCollisionPaths[panel];
 if(shapes){
  ctx.save();ctx.resetTransform();
  const hit=shapes.some(shape=>ctx.isPointInPath(shape,x,y));
  ctx.restore();
  if(hit)return true;
 }
 return false;
}

function blocked(x,y){
 const radius=12;
 const sample=[[0,0],[-radius,0],[radius,0],[0,-radius],[0,radius]];
 return sample.some(([dx,dy])=>
  (panel===1&&panelOneBlocked(x+dx,y+dy))||
  (panel===2&&panelTwoBlocked(x+dx,y+dy))||
  forestFoliageBlocked(x+dx,y+dy)||
  visibleObjects().some(o=>o.solid&&hitsOutline(o,x+dx,y+dy,0))
 );
}
// Global spawn safety: no transition or doorway may place the hero inside
// collision. Search nearby walkable ground before accepting a spawn.
function safeSpawn(x,y){
 const valid=(px,py)=>px>=bounds.left+14&&px<=bounds.right-14&&py>=bounds.top+14&&py<=bounds.bottom-14&&!blocked(px,py);
 if(valid(x,y))return {x,y};
 for(let radius=16;radius<=260;radius+=16){
  for(let angle=0;angle<Math.PI*2;angle+=Math.PI/12){
   const px=x+Math.cos(angle)*radius,py=y+Math.sin(angle)*radius;
   if(valid(px,py))return {x:px,y:py};
  }
 }
 return {x:W/2,y:H/2};
}
function placeHeroSafely(x,y){const p=safeSpawn(x,y);hero.x=p.x;hero.y=p.y;}
function tryExit(side,axis){
 const exit=panels[panel-1].exits[side];
 if(!exit||Math.abs(axis-exit.at)>exit.halfWidth||!exit.canExit())return false;
 // The village gate is a clickable doorway, not an edge-of-screen exit.
 if(panel===2&&side==='east')return false;
 if(panel===21&&side==='east'&&!flags.has('campGateOpen'))return false;
 if(panel===24&&(side==='east'||!flags.has('dragonDefeated')))return false;
 if(panel===25)return false;
 if(panel===23&&exit.to===24&&!flags.has('dragonWarningHeard')&&!flags.has('dragonDefeated')){showDragonWarning();return false;}
 if(panel===8&&side==='south'&&!flags.has('southBramblesCleared'))return false;
 if(panel===13&&side==='north'&&!flags.has('southBramblesCleared'))return false;
 if(panel===14&&side==='west'&&!flags.has('westBramblesCleared'))return false;
 if(panel===13&&side==='east'&&!flags.has('westBramblesCleared'))return false;
 const fromPanel=panel;
 panel=exit.to;
 if(panel===2&&!quest.started&&!quest.gateKey&&!quest.gateOpen)setQuest('Talk to Old Villager');
 if(side==='west')hero.x=bounds.right-6;
 if(side==='east')hero.x=bounds.left+6;
 if(side==='north')hero.y=bounds.bottom-6;
 if(side==='south')hero.y=bounds.top+6;
 if(fromPanel===21&&panel===22)hero.y=445;
 if(fromPanel===22&&panel===21)hero.y=315;
 if(fromPanel===22&&panel===23)hero.y=315;
 if(fromPanel===23&&panel===22)hero.y=315;
 if(fromPanel===23&&panel===24)hero.y=450;
 if(fromPanel===24&&panel===23)hero.y=340;
 if(fromPanel===25&&panel===24){hero.x=933;hero.y=400;}
 placeHeroSafely(hero.x,hero.y);
 return true;
}
function moveHero(dx,dy){
 if(activeHouse){
  if(!houseBlocked(hero.x+dx,hero.y))hero.x+=dx;
  if(!houseBlocked(hero.x,hero.y+dy))hero.y+=dy;
  return;
 }
 const x=hero.x+dx,y=hero.y+dy;
 if(dx&&(x<=bounds.left&&dx<0?tryExit('west',hero.y):x>=bounds.right&&dx>0&&tryExit('east',hero.y)))return;
 const nextX=clamp(x,bounds.left,bounds.right);
 if(!blocked(nextX,hero.y))hero.x=nextX;
 if(dy&&(y<=bounds.top&&dy<0?tryExit('north',hero.x):y>=bounds.bottom&&dy>0&&tryExit('south',hero.x)))return;
 const nextY=clamp(y,bounds.top,bounds.bottom);
 if(!blocked(hero.x,nextY))hero.y=nextY;
}
function tick(now){
 if(endingStarted)return;
 // Danger music follows living threats, not the entire late-game region.
 const dangerActive=!treehouseIntro&&!activeHouse&&(
  (panel===21&&goblins.some(g=>g.hp>0))||
  (panel===24&&dragon.hp>0&&!flags.has('dragonDefeated'))
 );
 window.magicQuestMusic?.set(dangerActive?'danger':'main',!layer.hidden);
 if(debugLastPanel!==panel){debugLastPanel=panel;debugPanel.value=String(panel);}
 const dt=Math.min((now-last)/1000,.04);last=now;elapsed+=dt;
 updateDragonWarning();
 if(swordFlash>0){
  const previous=swordFlash;
  swordFlash=Math.max(0,swordFlash-dt);
  // Reveal the new background while the screen is at peak brightness.
  if(swordRevealPending&&previous>0.48&&swordFlash<=0.48)finishSwordReveal();
 }
 updateHeroAttack();
 heroWalking=false;
 if(treehouseIntro){
 const rx=Number(keys.has('ArrowRight')||keys.has('d'))-Number(keys.has('ArrowLeft')||keys.has('a'));
 const ry=Number(keys.has('ArrowDown')||keys.has('s'))-Number(keys.has('ArrowUp')||keys.has('w'));
 const oldRoomX=roomHero.x,oldRoomY=roomHero.y;
 if(!activeObject){if(Math.abs(rx)>Math.abs(ry))facing=rx>0?'east':'west';else if(ry)facing=ry>0?'south':'north';}
 const nx=roomHero.x+(activeObject?0:rx)*dt*25,ny=roomHero.y+(activeObject?0:ry)*dt*30;
 if(!treehouseFloorBlocked(nx,roomHero.y))roomHero.x=nx;
 if(!treehouseFloorBlocked(roomHero.x,ny))roomHero.y=ny;
 window.updateTeam4RoomDoor?.();
 updateTreehouseFeatures(document.querySelector('.treehouse-room'));
 const el=document.querySelector('#room-hero');el.style.left=roomHero.x+'%';el.style.top=roomHero.y+'%';
 heroWalking=Math.hypot(roomHero.x-oldRoomX,roomHero.y-oldRoomY)>.001;if(heroWalking)heroWalkTime+=dt;
 if(ftueStage===1&&(rx||ry)&&heroWalking&&!activeObject)showFtue(2);
 paintRoomHero();
 }else if(!activeObject){
 let dx=Number(keys.has('ArrowRight')||keys.has('d'))-Number(keys.has('ArrowLeft')||keys.has('a'));
 let dy=Number(keys.has('ArrowDown')||keys.has('s'))-Number(keys.has('ArrowUp')||keys.has('w'));
 if(brambleCut||attackPose()){dx=0;dy=0;}
 if(dx&&dy){dx*=Math.SQRT1_2;dy*=Math.SQRT1_2}
 if(Math.abs(dx)>Math.abs(dy))facing=dx>0?'east':'west';
 else if(dy)facing=dy>0?'south':'north';
 const oldX=hero.x,oldY=hero.y;
 moveHero(dx*hero.speed*dt,dy*hero.speed*dt);
 heroWalking=Math.hypot(hero.x-oldX,hero.y-oldY)>.01;if(heroWalking)heroWalkTime+=dt;
 if(ftueStage===1&&(dx||dy)&&heroWalking&&!knockedOut)showFtue(2);
 updateGoblins(dt);updateDragon(dt);
 }
 updateFtueVisibility();draw();requestAnimationFrame(tick);
}
window.addEventListener('keydown',e=>{const key=e.key.length===1?e.key.toLowerCase():e.key;if(e.code==='Space'&&!activeObject&&!treehouseIntro&&!e.target.closest('button,input,select,textarea,[contenteditable]')){e.preventDefault();if(!e.repeat)swingSword();return;}if(key.startsWith('Arrow'))e.preventDefault();if(key==='Escape'&&activeObject){e.preventDefault();closePopup()}else keys.add(key)});
window.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
window.addEventListener('blur',()=>keys.clear());
document.addEventListener('contextmenu',e=>e.preventDefault(),{capture:true});
canvas.addEventListener('pointerdown',e=>{if(e.button===2){e.preventDefault();swingSword()}});
canvas.addEventListener('click',e=>{
 if(activeObject||treehouseIntro)return;
 const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
 // Click must hit the actual object shape AND the player must be nearby.
 if(activeHouse){
  if(Math.abs(x-W/2)<110&&Math.abs(y-H/2)<90&&Math.hypot(hero.x-x,hero.y-y)<95)collectHouseEmerald();
  if(Math.abs(x-interiorExit.x)<interiorExit.width/2&&Math.abs(y-interiorExit.y)<interiorExit.height/2&&Math.hypot(hero.x-x,hero.y-y)<95)exitHouse();
  return;
 }
 const object=visibleObjects().reverse().find(o=>hitsOutline(o,x,y));
 if(object?.id?.startsWith('house')&&nearby(object)){
  enterHouse(Number(object.id.slice(5)));return;
 }
 if(object?.id==='gate'&&quest.gateOpen&&nearby(object)){
  panel=3;placeHeroSafely(bounds.left+45,H/2);return;
 }
 if(object?.id==='treehouseDoor'&&nearby(object)){
  showTreehouse();return;
 }
 if(object)openPopup(object);
});

// Development-only navigation: bypass quests without changing inventory or world progress.
const debugPanel=document.querySelector('#debug-panel');
for(let id=1;id<=panels.length;id++){
 const option=document.createElement('option');
 option.value=String(id);option.textContent='Panel '+id;
 debugPanel.appendChild(option);
}
debugPanel.value=String(panel);
let debugLastPanel=panel;
document.querySelector('#debug-go').addEventListener('click',()=>{
 const target=Number(debugPanel.value);
 activeHouse=0;interiorHouse=0;
 if(!Number.isInteger(target)||target<1||target>panels.length)return;
 if(activeObject)closePopup();
 treehouseIntro=false;
 document.querySelector('#treehouse-scene').hidden=true;
 
 panel=target;
 // Start at a walkable location rather than inside scenery.
 const positions=[[W/2,H/2],[W/2,460],[W/2,300],[W/2,580],[W/2,180]];
 const safe=positions.find(([x,y])=>!blocked(x,y));
 if(safe){hero.x=safe[0];hero.y=safe[1]}else{hero.x=W/2;hero.y=H/2}
 keys.clear();
 canvas.focus({preventScroll:true});
});

setQuest('Explore Village');updateInventory();
// Interior interactables use the same EXAMINE -> Got it! dialogue treatment.
const treehouseFeatures=[
 {name:'Adventure Table',x:18,y:36,w:20,h:24,shape:'ellipse(48% 46% at 50% 50%)',text:'A glowing lantern, a crisp red apple, and a little leather-bound book sit on the old oak table. The book is titled Adventures I Will Have Someday. Most of its pages are still blank.'},
 {name:'Blue Quilt Bed',x:69,y:29,w:22,h:37,shape:'polygon(12% 0,88% 0,100% 16%,100% 94%,82% 100%,8% 100%,0 17%)',text:'Your favorite blue quilt is stitched with golden leaves. Beneath the pillow lies a wooden toy sword, once mighty enough to defeat entire armies of imaginary goblins.'},
 {name:'Sunlit Window',x:43,y:11,w:17,h:20,shape:'inset(0 round 9%)',text:'Morning sunlight dances through the leaves outside. The forest looks peaceful from here, though something about the distant shadows makes you wonder what lies beyond the village.'},
 {name:'Books and Potions',x:65,y:12,w:24,h:13,shape:'polygon(0 25%,100% 25%,100% 100%,0 100%)',text:'A shelf holds curious spellbooks, sparkling crystals, and tiny bottles of mysterious liquids. One book, The Art of Talking to Unicorns, has a page folded down.'},
 {name:'Travel Chest',x:7,y:64,w:12,h:21,shape:'polygon(8% 0,92% 0,100% 17%,100% 100%,0 100%,0 17%)',text:'A worn travel chest is packed with maps, twine, and a compass that sometimes points toward things you wish for instead of north. It has never led you anywhere ordinary.'},
 {name:'Family Banner',x:18,y:13,w:12,h:19,shape:'polygon(8% 0,92% 0,92% 80%,50% 100%,8% 80%)',text:'The blue banner bears the golden tree of your family. According to an old tale, its roots reach farther than any road, and its branches shelter every brave traveler.'},
 {name:'Hanging Lantern',x:11,y:13,w:8,h:18,shape:'ellipse(43% 48% at 50% 50%)',text:'This enchanted lantern never seems to run out of light. Grandfather claims a tiny star fell into it long ago. You have never been entirely sure he was joking.'},
 {name:'Berry Basket',x:79,y:70,w:12,h:15,shape:'ellipse(48% 48% at 50% 50%)',text:'A basket overflows with sweet forest berries and bright red mushrooms. You remember being warned not to eat the mushrooms, especially the ones that seem to wink at you.'},
 {name:'Bedside Keepsake Chest',x:72,y:59,w:16,h:11,shape:'inset(0 round 13%)',text:'A small chest tucked beneath the bed holds polished stones, childhood treasures, and a note that reads: A brave heart is worth more than a golden crown.'}
];
// Per-house inspectable scenery. Positions are percentages of each interior image.
const houseFeatures={
 1:[
  {name:'Captain’s Locker',x:13,y:21,w:20,h:31,shape:'polygon(0 0,100% 0,100% 96%,8% 100%,0 94%)',text:'The blue locker smells faintly of salt and adventure. A faded mark inside reads: Every great voyage begins with a brave first step.'},
  {name:'Sailor’s Table',x:27,y:48,w:20,h:14,shape:'polygon(5% 10%,95% 10%,100% 80%,90% 100%,10% 100%,0 80%)',text:'A sturdy table laden with a lantern and a bowl of bright red fruit. Someone has been planning a voyage here—or perhaps just a very hearty breakfast.'},
  {name:'Treasure Chest',x:49,y:35,w:13,h:12,shape:'inset(0 round 13%)',text:'Iron bands hold this chest shut. Its worn lock has weathered more storms than most sailors, and it seems unwilling to surrender its secrets.'},
  {name:'Sea View Window',x:43,y:11,w:17,h:23,shape:'inset(0 round 7%)',text:'Beyond the glass, white sails and distant cliffs shimmer beneath a clear sky. The horizon seems to whisper that the world is much bigger than this room.'},
  {name:'Captain’s Bed',x:76,y:42,w:22,h:28,shape:'polygon(15% 0,100% 0,100% 100%,0 100%,0 30%)',text:'A neatly made bunk, its blue blanket embroidered with curling waves. A sailor could dream of faraway shores here without ever leaving the harbor.'},
  {name:'Anchor Rug',x:33,y:54,w:35,h:19,shape:'inset(0 round 12%)',text:'A proud golden anchor decorates this well-traveled rug. Even adventurers need something to keep their feet on the ground.'}
 ],
 2:[{name:'Village Keepsakes',x:12,y:24,w:19,h:25,shape:'inset(0 round 12%)',text:'Small treasures collected over many seasons. Each one carries a story that its owner has promised never to forget.'},{name:'Family Table',x:30,y:44,w:22,h:20,shape:'ellipse(48% 45% at 50% 50%)',text:'The polished tabletop bears the gentle marks of shared meals, laughter, and a few spectacularly spilled soups.'},{name:'Restful Bed',x:73,y:39,w:22,h:29,shape:'inset(0 round 15%)',text:'A welcoming bed tucked into the quiet corner. Its soft covers make even the bravest explorer consider an afternoon nap.'}],
 3:[{name:'Village Keepsakes',x:12,y:24,w:19,h:25,shape:'inset(0 round 12%)',text:'A curious assortment of little heirlooms, each waiting patiently for someone to ask where it came from.'},{name:'Family Table',x:30,y:44,w:22,h:20,shape:'ellipse(48% 45% at 50% 50%)',text:'There is something magical about a table where friends gather. The wood seems to remember every tale told across it.'},{name:'Restful Bed',x:73,y:39,w:22,h:29,shape:'inset(0 round 15%)',text:'A cozy place to rest after a long day. Perhaps tomorrow will bring the adventure its owner has been dreaming of.'}],
 4:[{name:'Village Keepsakes',x:12,y:24,w:19,h:25,shape:'inset(0 round 12%)',text:'Carefully arranged mementos from journeys near and far. One almost seems to hum with a forgotten melody.'},{name:'Family Table',x:30,y:44,w:22,h:20,shape:'ellipse(48% 45% at 50% 50%)',text:'An inviting place for supper and stories. The best tales always seem to grow a little grander by candlelight.'},{name:'Restful Bed',x:73,y:39,w:22,h:29,shape:'inset(0 round 15%)',text:'A peaceful corner, ready for dreams of secret passages and enchanted forests.'}],
 5:[{name:'Village Keepsakes',x:12,y:24,w:19,h:25,shape:'inset(0 round 12%)',text:'These well-loved possessions have traveled through generations, carrying more memories than any map could hold.'},{name:'Family Table',x:30,y:44,w:22,h:20,shape:'ellipse(48% 45% at 50% 50%)',text:'The table has seen birthdays, celebrations, and a hundred ordinary days made wonderful by good company.'},{name:'Restful Bed',x:73,y:39,w:22,h:29,shape:'inset(0 round 15%)',text:'A soft quilt promises a good night’s sleep—and perhaps a dream about tomorrow’s great adventure.'}]
};
// Each village house has one chest. These are separate clickable storage objects,
// with one emerald each; the collected state persists after leaving the house.
for(let i=2;i<=5;i++){
 houseFeatures[i].push({
  name:'Treasure Chest',x:i===2?82:i===3?3:54,y:i===2?55:i===3?54:32,w:i===3?13:13,h:i===2?21:i===3?19:13,
  shape:'inset(0 round 13%)',
  text:i===2?'A blue-and-gold chest with a sturdy golden lock.':i===3?'A wooden storage chest with iron bands.':'A small wooden chest with a brass latch.'
 });
}
// House 4: the visible storage furniture is a drawer cabinet, NOT a chest.
// Do not assign its emerald until the user chooses a hiding place.
// House 5: highlight the visible writing desk, not an imaginary chest.
houseFeatures[5].push({
 name:'Right Storage Chest',x:75,y:64,w:12,h:16,
 shape:'inset(0 round 5%)',
 text:'A sturdy iron-banded storage chest beside the cartographer’s map table.'
});
houseFeatures[5].push({
 name:'Cartographer’s Desk',x:39,y:35,w:32,h:15,
 shape:'inset(0 round 4%)',
 text:'A cartographer’s writing desk covered with maps, books and travel notes.'
});
houseFeatures[4].push({
 name:'Wooden Storage Box',x:3,y:61,w:13,h:18,
 shape:'inset(0 round 3%)',
 text:'A sturdy wooden storage box tucked beside the workshop bench.'
});
houseFeatures[4].push({
 name:'Workshop Drawers',x:64,y:39,w:15,h:22,
 shape:'polygon(0 0,100% 0,100% 100%,0 100%)',
 text:'A sturdy workshop cabinet with rows of small drawers for tools and supplies.'
});
// Additional examination hotspots follow the painted furnishings, never rugs.
const examinationFeatures={
 1:[
  {name:'Fishing Trophies',x:63,y:8,w:14,h:30,text:'Silver fish and a weathered trophy recall the captain’s voyages across distant seas.'},
  {name:'Ship’s Supplies',x:68,y:34,w:19,h:20,text:'Coiled rope, a sturdy barrel, and a small boat stand ready for the next voyage.'}
 ],
 2:[
  {name:'Ancient Bookshelf',x:11,y:12,w:23,h:37,text:'Dusty chronicles speak of forgotten roads, lost kingdoms, and the courage of travelers.'},
  {name:'Scholar’s Writing Desk',x:24,y:36,w:23,h:28,text:'An open tome, ink, and a warm lantern suggest a scholar was interrupted mid-discovery.'},
  {name:'Crystal Cabinet',x:65,y:14,w:18,h:37,text:'Purple crystals and curious bottles gleam behind the carved doors.'}
 ],
 3:[
  {name:'Potion Shelves',x:13,y:18,w:15,h:38,text:'Bottles of many colors hold fragrant herbs and mysterious alchemical mixtures.'},
  {name:'Alchemist’s Workbench',x:29,y:35,w:42,h:22,text:'A simmering violet potion, old recipes, and carefully ground herbs cover the workbench.'},
  {name:'Herbal Drawers',x:73,y:35,w:20,h:29,text:'Tiny labeled drawers contain roots, seeds, and dried flowers from distant groves.'}
 ],
 4:[
  {name:'Carpenter’s Workbench',x:14,y:36,w:29,h:28,text:'Fresh shavings curl around a hand plane, chisels, and unfinished wooden fittings.'},
  {name:'Woodworking Tools',x:61,y:12,w:22,h:30,text:'Well-used saws and hammers hang in neat rows, each with a tale of hard work.'},
  {name:'Locked Timber Cupboard',x:82,y:20,w:12,h:42,text:'An old cupboard bears the village tree crest and a heavy iron lock.'}
 ],
 5:[
  {name:'Travel Library',x:10,y:12,w:23,h:43,text:'Shelves of maps and journals tell of faraway valleys and forgotten pathways.'},
  {name:'Ancient Map Drawers',x:26,y:37,w:16,h:22,text:'The drawers hold hand-drawn charts of lands no traveler has visited in generations.'},
  {name:'Sealed Wardrobe',x:71,y:20,w:14,h:34,text:'A tall wardrobe is sealed with a brass lock bearing the village crest.'}
 ]
};
for(let house=1;house<=5;house++)houseFeatures[house].push(...examinationFeatures[house]);
houseFeatures[1].find(f=>f.name==='Treasure Chest').text='A sturdy wooden chest with iron bands and a worn brass latch.';
function currentInteriorFeatures(){
 // Selective highlights: doors handled separately, quest storage first.
 const features=interiorHouse?(houseFeatures[interiorHouse]||[]):treehouseFeatures;
 if(!interiorHouse)return features;
 if(interiorHouse===1)return features.filter(f=>f.name!=='Anchor Rug');
 const questFeatures=interiorHouse===4?['Workshop Drawers','Wooden Storage Box']:interiorHouse===5?['Cartographer’s Desk','Right Storage Chest']:['Treasure Chest'];
 return features.filter(f=>questFeatures.includes(f.name)||examinationFeatures[interiorHouse].includes(f));
}
function isEmeraldStorage(feature){
 return interiorHouse>0&&(feature.name==='Treasure Chest'||(interiorHouse===4&&feature.name==='Wooden Storage Box')||(interiorHouse===5&&feature.name==='Right Storage Chest'));
}
function openInteriorPopup(feature){
 if(activeObject||!treehouseIntro)return;
 activeObject={name:feature.name};
 titleEl.textContent=feature.name;
 copyEl.textContent='';
 actionsEl.replaceChildren();
 const examine=document.createElement('button');
 examine.type='button';examine.textContent='EXAMINE';
 examine.addEventListener('click',()=>showInteriorDescription(feature));
 actionsEl.appendChild(examine);
 layer.hidden=false;
 if(ftueStage===2)showFtue(3);
 closeButton.focus();
}
function showInteriorDescription(feature){
 if(!activeObject||activeObject.name!==feature.name)return;
 const emeraldStorage=isEmeraldStorage(feature);
 const found=emeraldStorage&&!flags.has('emerald'+interiorHouse);
 let description=feature.text;
 if(emeraldStorage){
  const contents={
   1:'Inside lie a brass compass, a faded sailor’s letter, and a handful of sea-glass.',
   2:'Inside are a silver quill, an old star chart, and a velvet pouch.',
   3:'Inside are dried lavender, a tiny copper mortar, and several corked vials.',
   4:'Inside are carved wooden figures, a spool of twine, and a small brass hinge.',
   5:'Inside are rolled maps, a broken spyglass, and a leather-bound travel journal.'
  };
  description=contents[interiorHouse];
  if(found)collectHouseEmerald();
  else description+=' The emerald has already been taken.';
 }
 activeObject={name:feature.name};titleEl.textContent=feature.name;
 copyEl.textContent=description;
 if(found)appendItemReward('an Emerald');
 showDialogueCard();
 if(ftueStage===2)showFtue(3);
}
function roomSparkleShape(feature,w,h){
 const x=feature.x*w/100,y=feature.y*h/100,bw=feature.w*w/100,bh=feature.h*h/100,p=new Path2D(),shape=feature.shape||'';
 if(shape.startsWith('ellipse'))p.ellipse(x+bw/2,y+bh/2,bw*.48,bh*.46,0,0,Math.PI*2);
 else if(shape.startsWith('polygon')){const pts=shape.slice(8,-1).split(',').map(v=>v.trim().split(/\s+/).map(parseFloat));pts.forEach(([a,b],i)=>{if(i)p.lineTo(x+a*bw/100,y+b*bh/100);else p.moveTo(x+a*bw/100,y+b*bh/100);});p.closePath();}
 else p.roundRect(x,y,bw,bh,Math.min(bw,bh)*.09);
 return p;
}
function updateTreehouseFeatures(room){
 let fx=room.querySelector('.room-sparkle-layer');
 if(!fx){fx=document.createElement('canvas');fx.className='room-sparkle-layer';Object.assign(fx.style,{position:'absolute',inset:'0',width:'100%',height:'100%',zIndex:'21',pointerEvents:'none'});room.appendChild(fx);}
 const fw=room.clientWidth,fh=room.clientHeight;
 if(fx.width!==fw||fx.height!==fh){fx.width=fw;fx.height=fh;}
 const fc=fx.getContext('2d');fc.clearRect(0,0,fw,fh);
 if(GOLD_SPARKLE_HIGHLIGHTS&&treehouseDoorNearby()&&fw&&fh){
 const doorShape=new Path2D('M 5 100 L 5 33 C 5 -10 95 -10 95 33 L 95 100 Z'),p=new Path2D();
 p.addPath(doorShape,new DOMMatrix([fw*.22/100,0,0,fh*.35/100,fw*.39,fh*.65]));
 goldSparkleHighlight(p,0,0,fw,fh,fc);
 }

 for(const feature of currentInteriorFeatures()){
  const el=room.querySelector('[data-room-feature="'+feature.name+'"]');if(!el)continue;
  // House 1: allow a comfortable 35 CSS-pixel reach from the object's visible hotspot.
  // Room percentages must be converted using the displayed popup dimensions.
  const width=room.clientWidth,height=room.clientHeight;
  const px=roomHero.x*width/100,py=(roomHero.y+4)*height/100;
  const left=feature.x*width/100,right=(feature.x+feature.w)*width/100;
  const top=feature.y*height/100,bottom=(feature.y+feature.h)*height/100;
  const dx=Math.max(left-px,0,px-right),dy=Math.max(top-py,0,py-bottom);
  const close=(interiorHouse>=1&&interiorHouse<=5)?Math.hypot(dx,dy)<=35:
    Math.hypot((roomHero.x-feature.x-feature.w/2)*1.25,roomHero.y-feature.y-feature.h/2)<17;
  el.style.pointerEvents=close?'auto':'none';
  el.style.opacity=GOLD_SPARKLE_HIGHLIGHTS?'0':close?String(.78+.22*Math.sin(elapsed*5)):'0';
  if(GOLD_SPARKLE_HIGHLIGHTS&&close&&fw&&fh)goldSparkleHighlight(roomSparkleShape(feature,fw,fh),0,0,fw,fh,fc);
 }
}
function showTreehouse(){
 treehouseIntro=true;
 const scene=document.querySelector('#treehouse-scene');
 scene.hidden=false;
 // Build the art layer from fresh game.js so even a stale Google Sites HTML
 // embed cannot keep showing the old CSS-drawn room.
 const room=scene.querySelector('.treehouse-room');
 roomHero.x=50;roomHero.y=interiorHouse?56:48;
 room.style.background='#9d794f';
 room.style.setProperty('--unused-room-art','none');
 let art=room.querySelector('.treehouse-art');
 if(!art){art=document.createElement('img');art.className='treehouse-art';art.alt='';room.prepend(art)}
 Object.assign(art.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'fill',display:'block',pointerEvents:'none',zIndex:'1'});
 art.src=interiorHouse?'./art/team4_house_0'+interiorHouse+'_interior.webp':'./art/team4_treehouse_interior.webp?v='+Date.now();
 // Warm lantern light, layered above room art and below hero/hotspots.
 room.querySelectorAll('[data-lantern-glow]').forEach(el=>el.remove());
 if(!interiorHouse){
  for(const [x,y,w,h,phase] of [[13.7,20.8,12,18,0],[22.7,39.6,14,19,0.8]]){
   const glow=document.createElement('div');glow.dataset.lanternGlow='true';
   Object.assign(glow.style,{position:'absolute',left:x+'%',top:y+'%',width:w+'%',height:h+'%',transform:'translate(-50%,-50%)',zIndex:'2',pointerEvents:'none',mixBlendMode:'screen',background:'radial-gradient(ellipse, rgba(255,205,91,.48) 0%, rgba(255,157,40,.24) 27%, rgba(255,130,25,.08) 52%, transparent 72%)'});
   room.appendChild(glow);
   glow.animate([{opacity:.62},{opacity:.96},{opacity:.76},{opacity:1},{opacity:.62}],{duration:1900+phase*700,delay:phase*500,iterations:Infinity,easing:'ease-in-out'});
  }
 }
 for(const selector of ['.room-window','.room-bed','.room-table','.room-rug']){
  const old=room.querySelector(selector);if(old)old.style.display='none';
 }
 // Rebuild hotspots for the active room only. Reusing the same DOM element
 // by feature name across five houses previously overwrote chest positions
 // and left click handlers bound to features from the wrong house.
 room.querySelectorAll('[data-room-feature]').forEach(el=>el.remove());
 for(const feature of currentInteriorFeatures()){
  const el=document.createElement('button');el.type='button';
  el.dataset.roomFeature=feature.name;
  el.setAttribute('aria-label','Interact with '+feature.name);
  Object.assign(el.style,{
   position:'absolute',zIndex:'9',padding:'0',background:'transparent',
   border:'3px solid #40e477',boxShadow:'0 0 8px #40e477',
   cursor:'pointer',transition:'opacity .12s',pointerEvents:'none',
   left:feature.x+'%',top:feature.y+'%',width:feature.w+'%',
   height:feature.h+'%',clipPath:feature.shape,opacity:'0'
  });
  el.onclick=()=>{if(currentInteriorFeatures().includes(feature))openInteriorPopup(feature)};
  room.appendChild(el);
 }
 updateTreehouseFeatures(room);
 const door=room.querySelector('#treehouse-door');
 Object.assign(door.style,{background:'transparent',border:'0',boxShadow:'none',color:'transparent',zIndex:'3'});
 // The transparent hotspot follows the painted arched door, not a rectangular box.
 Object.assign(door.style,{left:'39%',top:'65%',bottom:'auto',width:'22%',height:'35%',transform:'none',borderRadius:'0',clipPath:'none',zIndex:'8',overflow:'visible'});
 function updateRoomDoor(){
  const close=treehouseDoorNearby();
  door.style.pointerEvents=close?'auto':'none';
  door.style.outline='none';
  door.style.boxShadow='none';
  door.style.background='transparent';
  door.style.border='0';
  door.style.filter='none';
  door.style.opacity='1';
  let outline=room.querySelector('.treehouse-door-outline');
  if(!outline){
   outline=document.createElementNS('http://www.w3.org/2000/svg','svg');
   outline.classList.add('treehouse-door-outline');
   Object.assign(outline.style,{position:'absolute',left:'39%',top:'65%',width:'22%',height:'35%',zIndex:'9',overflow:'visible',pointerEvents:'none'});
   outline.setAttribute('viewBox','0 0 100 100');
   const path=document.createElementNS('http://www.w3.org/2000/svg','path');
   path.setAttribute('d','M 5 100 L 5 33 C 5 -10 95 -10 95 33 L 95 100 Z');
   path.setAttribute('fill','none');path.setAttribute('stroke','#40e477');path.setAttribute('stroke-width','3');
   path.setAttribute('vector-effect','non-scaling-stroke');
   outline.appendChild(path);room.appendChild(outline);
  }
  outline.style.display=close&&!GOLD_SPARKLE_HIGHLIGHTS?'block':'none';
  outline.style.opacity=String(.78+.22*Math.sin(elapsed*5));
  outline.style.filter='drop-shadow(0 0 5px #40e477)';
 }
 window.updateTeam4RoomDoor=updateRoomDoor;updateRoomDoor();
 const heroCanvas=room.querySelector('#room-hero');room.appendChild(heroCanvas);Object.assign(heroCanvas.style,{position:'absolute',zIndex:'20',display:'block',visibility:'visible',opacity:'1',pointerEvents:'none',width:'70px',height:'91px',transform:'translate(-50%,-50%)'});
 paintRoomHero();
 document.querySelector('#treehouse-door').onclick=()=>{
  if(activeObject||!treehouseDoorNearby())return;
  if(interiorHouse){exitHouse();return;}
  treehouseIntro=false;scene.hidden=true;placeHeroSafely(340,390);keys.clear();canvas.focus({preventScroll:true});
 };
}
heroSpritesReady.then(()=>{if(!heroSprites.south[0])throw Error('No forward sprite decoded');showTreehouse();showFtue(1);last=performance.now();requestAnimationFrame(tick);}).catch(error=>{setQuest('Sprite error: '+error.message);console.error(error);});
// Internal foundation API for later student-designed content.
window.team4={panels,hero,inventory,flags,setQuest,addItem,removeItem,openPopup,closePopup,get panel(){return panel}};
})();
