// Team 2: temporary navigation foundation.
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

 const canvas=document.querySelector("#game"),ctx=canvas.getContext("2d");
 const width=1632,height=960, half=150, radius=36;
 const hero={x:816,y:480,speed:340},keys=new Set();
 const route=[1,6,11,16,21,22,17,12,7,2,3,8,13,18,23,24,19,14,15,20,25];
 const links={};
 for(const p of route) links[p]={};
 for(let i=0;i<route.length-1;i++){
   const a=route[i],b=route[i+1],d=b-a;

   const dir=({1:"right","-1":"left",5:"bottom","-5":"top"})[d];
   const opp={right:"left",left:"right",top:"bottom",bottom:"top"}[dir];
   links[a][dir]=b;links[b][opp]=a;
 }
 delete links[24].left;
 let panel=1,lastTime=performance.now(),kidnapAt=0;
 const backgrounds={};
 for(const p of route){
   const img=new Image();
   img.src="art/team2_panel_"+String(p).padStart(2,"0")+(p===7?"_locked":"")+".webp";
   backgrounds[p]=img;
 }
 const unlocked7=new Image();unlocked7.src="art/team2_panel_07_unlocked.webp";
 canvas.setAttribute("aria-label","Team Candy Bar adventure");
 const state={inventory:[],quest:"",world:{},encounters:{}};
 const objects=[];
 // Panel 01: artwork-traced outlines and separate ground footprints.
 const polygon=pts=>{const p=new Path2D();p.moveTo(...pts[0]);for(const v of pts.slice(1))p.lineTo(...v);p.closePath();return p;};
 const oval=(x,y,rx,ry)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);return p;};
 const footprints={1:[]};
 function scenery(name,description,shape,ground,x,y){
   objects.push({panel:1,name,description,shape,x,y,range:145});
   footprints[1].push(ground);
 }
 scenery("Candy House","A cozy house made of gingerbread and candy.",polygon([[620,145],[700,75],[815,0],[877,45],[880,0],[961,0],[974,92],[1009,151],[995,181],[985,267],[964,300],[870,305],[778,310],[646,297],[636,180]]),polygon([[635,170],[987,170],[987,288],[871,304],[775,304],[641,291]]),816,300);
 scenery("Chocolate Fountain","Warm chocolate flows over the fountain.",polygon([[310,146],[375,146],[379,184],[399,196],[402,243],[425,260],[427,296],[461,313],[474,347],[466,409],[436,434],[342,446],[248,430],[213,408],[212,337],[236,311],[269,299],[268,259],[288,244],[289,203],[310,187]]),oval(344,384,130,58),344,410);
 scenery("Cookie Bench","A bench made from cookies and candy canes.",polygon([[105,481],[127,449],[168,441],[214,437],[241,453],[253,477],[282,481],[300,506],[302,551],[277,562],[263,540],[184,590],[162,591],[151,564],[107,567]]),polygon([[108,495],[240,477],[296,511],[298,552],[185,590],[110,567]]),204,555);
 scenery("Chocolate Bunny","A chocolate bunny statue wearing a pink bow.",polygon([[1264,249],[1292,210],[1311,176],[1334,168],[1346,184],[1375,179],[1398,190],[1393,216],[1360,252],[1387,279],[1413,349],[1421,374],[1441,392],[1435,424],[1395,447],[1305,451],[1240,430],[1226,407],[1244,380],[1263,365],[1273,300]]),oval(1335,409,105,43),1335,425);
 scenery("Candy Lantern","A glowing lantern hangs from a candy cane.",polygon([[1063,437],[1087,420],[1096,389],[1121,363],[1154,354],[1183,366],[1202,393],[1201,455],[1184,590],[1212,607],[1208,622],[1148,626],[1071,608],[1070,578],[1101,547],[1147,541],[1168,408],[1155,385],[1128,386],[1114,418],[1155,439],[1149,478],[1124,505],[1090,503],[1070,480]]),oval(1144,586,74,37),1144,587);
 scenery("Cupcake","A giant cupcake covered in pink frosting.",polygon([[243,620],[260,590],[285,582],[307,565],[330,586],[363,591],[385,620],[391,646],[374,674],[362,704],[286,711],[261,687],[251,659]]),oval(317,670,70,42),317,680);
 scenery("Candy Tree","Colorful candy grows on this tree.",polygon([[1102,165],[1118,126],[1156,106],[1198,104],[1240,129],[1259,164],[1251,207],[1211,232],[1195,261],[1205,283],[1171,294],[1146,284],[1158,239],[1120,222]]),oval(1180,270,36,25),1180,275);
 footprints[1].push(oval(1380,662,112,57),oval(115,389,70,39),oval(1204,810,75,46),oval(1351,868,88,62),oval(302,875,65,52),polygon([[0,0],[1632,0],[1632,105],[0,105]]),polygon([[0,0],[60,0],[60,960],[0,960]]),polygon([[1570,0],[1632,0],[1632,960],[1570,960]]),polygon([[0,879],[570,879],[570,960],[0,960]]),polygon([[968,879],[1632,879],[1632,960],[968,960]]));
 footprints[6]=[];
 function scenery6(name,description,shape,ground,x,y){
   objects.push({panel:6,name,description,shape,x,y,range:145});footprints[6].push(ground);
 }
 scenery6("Chocolate Bunny","A chocolate bunny statue with a pink bow.",polygon([[190,199],[204,182],[231,192],[245,173],[269,174],[288,207],[296,233],[319,250],[330,283],[313,311],[318,359],[326,394],[345,417],[357,453],[335,478],[260,495],[173,487],[117,466],[117,440],[145,416],[149,395],[161,363],[180,347],[207,319],[222,278],[207,248]]),oval(239,444,120,47),239,455);
 scenery6("Candy Well","A candy-striped well with a wooden bucket.",polygon([[1165,315],[1192,284],[1246,245],[1290,228],[1310,227],[1360,255],[1418,305],[1435,332],[1424,351],[1401,353],[1401,429],[1417,448],[1418,511],[1454,524],[1448,547],[1390,558],[1235,558],[1161,544],[1147,516],[1187,481],[1189,444],[1200,420],[1200,351],[1175,346]]),oval(1300,501,125,57),1300,520);
 scenery6("Chocolate Rock","A large chocolate rock with a creamy swirl.",polygon([[140,570],[164,544],[205,531],[250,538],[281,557],[301,586],[306,623],[278,649],[223,661],[171,646],[140,622]]),oval(224,615,79,43),224,640);
 footprints[6].push(oval(119,279,90,45),oval(1551,270,76,53),oval(1210,139,64,34),oval(46,691,54,53),oval(1590,502,55,40),oval(337,814,70,51),oval(400,860,48,30),oval(1421,792,92,62),oval(1256,821,34,24),oval(1177,849,25,20),oval(1430,721,83,34),oval(1570,888,62,45),polygon([[0,0],[620,0],[620,75],[0,75]]),polygon([[1035,0],[1632,0],[1632,75],[1035,75]]),polygon([[0,0],[38,0],[38,960],[0,960]]),polygon([[1594,0],[1632,0],[1632,960],[1594,960]]));
 footprints[11]=[];
 function scenery11(name,description,shape,ground,x,y,range=145){
   objects.push({panel:11,name,description,shape,x,y,range});footprints[11].push(ground);
 }
 scenery11("Chocolate Roll","A giant chocolate roll topped with berries.",polygon([[145,190],[170,151],[234,133],[259,108],[288,113],[302,99],[331,104],[352,128],[392,142],[420,168],[431,210],[410,241],[340,259],[230,276],[177,267],[149,243]]),oval(285,225,140,43),285,250);
 scenery11("Chocolate Waterfall","A waterfall of melted chocolate flows into a pool.",polygon([[1102,295],[1150,253],[1179,211],[1210,184],[1229,128],[1273,85],[1330,65],[1385,58],[1430,78],[1462,104],[1470,145],[1441,193],[1414,244],[1400,296],[1390,335],[1412,360],[1382,395],[1310,420],[1200,419],[1134,392],[1101,351]]),polygon([[1103,298],[1150,263],[1210,220],[1240,120],[1385,75],[1450,120],[1420,260],[1400,332],[1400,381],[1310,420],[1200,420],[1130,392],[1103,350]]),1255,390,180);
 scenery11("Candy Well","A candy well with a wooden bucket.",polygon([[1280,414],[1312,381],[1360,348],[1424,329],[1472,344],[1531,373],[1586,422],[1585,449],[1565,470],[1540,459],[1540,532],[1557,550],[1557,610],[1540,647],[1500,674],[1370,677],[1310,657],[1301,621],[1303,555],[1320,532],[1320,455],[1290,462]]),oval(1430,609,125,66),1430,640);
 scenery11("Chocolate Rocks","Chocolate rocks decorated with icing.",polygon([[518,476],[535,433],[566,407],[603,395],[639,408],[669,450],[685,457],[718,465],[747,492],[760,536],[751,563],[701,581],[630,575],[568,558],[518,531]]),polygon([[523,470],[556,431],[616,416],[660,451],[713,467],[750,509],[755,552],[708,575],[633,570],[568,550],[523,525]]),637,555);
 scenery11("Candy Mushroom","A giant red mushroom with white spots.",polygon([[45,743],[60,704],[95,672],[151,650],[193,653],[238,679],[271,716],[274,747],[249,770],[207,780],[213,837],[229,869],[202,885],[139,880],[118,854],[127,781],[74,777],[48,760]]),oval(170,847,48,38),170,850);
 footprints[11].push(oval(57,251,65,43),oval(416,167,37,30),oval(1202,133,50,32),oval(1580,259,49,42),oval(1575,881,57,48),oval(284,864,28,25),oval(150,617,78,46),oval(1065,382,50,46),oval(1115,286,42,30),oval(1244,642,20,19),oval(1304,650,39,25),oval(1252,893,17,20),oval(1323,865,17,20),polygon([[0,0],[630,0],[630,75],[0,75]]),polygon([[1010,0],[1632,0],[1632,75],[1010,75]]),polygon([[0,0],[38,0],[38,960],[0,960]]),polygon([[1594,0],[1632,0],[1632,960],[1594,960]]),polygon([[0,915],[575,915],[575,960],[0,960]]),polygon([[1080,915],[1632,915],[1632,960],[1080,960]]));
 footprints[16]=[];
 function scenery16(name,description,shape,ground,x,y,range=145){
   objects.push({panel:16,name,description,shape,x,y,range});footprints[16].push(ground);
 }
 scenery16("Chocolate Roll","A hollow chocolate roll covered in icing.",polygon([[142,330],[153,290],[185,259],[237,245],[268,243],[284,233],[311,243],[333,259],[367,278],[390,306],[401,343],[399,380],[378,400],[350,409],[272,411],[224,399],[175,378],[145,355]]),polygon([[145,322],[183,283],[245,266],[327,275],[380,305],[398,350],[395,390],[355,410],[271,411],[207,390],[149,358]]),275,405);
 scenery16("Candy Mushrooms","Colorful mushrooms grow beneath the candy trees.",polygon([[431,207],[435,191],[458,178],[456,155],[469,132],[492,112],[520,103],[547,110],[577,132],[594,158],[595,171],[571,179],[579,187],[596,194],[598,208],[586,216],[581,232],[563,234],[554,220],[546,230],[501,236],[488,228],[483,241],[453,241],[449,214]]),polygon([[449,207],[481,205],[492,190],[553,190],[561,205],[587,207],[586,232],[500,237],[451,241]]),519,235);
 scenery16("Candy Crystals","Bright sugar crystals sparkle among the rocks.",polygon([[4,553],[29,522],[33,470],[63,409],[85,430],[105,480],[145,442],[170,471],[171,513],[219,488],[220,536],[207,568],[238,588],[244,622],[211,650],[120,648],[71,620],[13,610]]),polygon([[8,555],[45,530],[87,537],[116,568],[170,577],[209,573],[242,604],[235,643],[126,649],[64,620],[7,609]]),151,625);
 scenery16("Pink Waterfall","A bright pink waterfall splashes into a candy pool.",polygon([[1055,475],[1082,442],[1105,411],[1145,391],[1164,362],[1213,350],[1236,319],[1264,271],[1287,238],[1328,225],[1370,234],[1408,247],[1465,232],[1513,237],[1540,267],[1530,297],[1577,322],[1617,358],[1628,423],[1600,475],[1539,496],[1504,542],[1451,578],[1384,607],[1297,610],[1191,590],[1114,563],[1074,526]]),polygon([[1058,476],[1095,428],[1144,394],[1171,365],[1225,351],[1264,272],[1291,239],[1370,234],[1411,253],[1508,239],[1540,274],[1530,305],[1609,348],[1627,423],[1600,476],[1539,496],[1504,542],[1451,578],[1384,607],[1297,610],[1191,590],[1114,563],[1074,526]]),1300,595,185);
 scenery16("Giant Cupcake","A giant cupcake topped with frosting and a cherry.",polygon([[1338,730],[1352,701],[1366,679],[1383,665],[1402,651],[1420,646],[1422,624],[1438,610],[1459,612],[1474,628],[1471,649],[1494,665],[1509,688],[1522,708],[1536,741],[1532,770],[1512,802],[1495,839],[1454,851],[1393,844],[1361,813],[1346,778]]),oval(1437,805,83,48),1437,835);
 scenery16("Macarons","Giant colorful macarons sit in the grass.",polygon([[10,754],[30,728],[83,707],[120,706],[119,681],[139,654],[185,638],[236,641],[269,658],[283,686],[279,723],[259,748],[219,759],[180,758],[174,786],[146,812],[174,794],[209,778],[262,775],[301,790],[325,816],[327,853],[305,884],[270,902],[214,910],[172,899],[147,879],[145,840],[116,832],[63,835],[26,818],[12,794]]),polygon([[12,765],[60,736],[123,730],[130,699],[181,680],[250,684],[278,710],[260,746],[180,760],[172,795],[151,812],[190,794],[264,790],[318,818],[324,865],[292,895],[218,910],[169,893],[146,861],[144,832],[67,835],[17,808]]),235,895);
 footprints[16].push(oval(57,274,68,47),oval(403,131,37,31),oval(1280,189,65,37),oval(1585,210,46,39),oval(1595,921,43,36),oval(335,772,74,63),oval(418,827,65,52),oval(1253,818,93,67),oval(1551,711,19,28),polygon([[0,0],[630,0],[630,65],[0,65]]),polygon([[1010,0],[1632,0],[1632,65],[1010,65]]),polygon([[0,0],[35,0],[35,960],[0,960]]),polygon([[1597,0],[1632,0],[1632,960],[1597,960]]),polygon([[0,925],[570,925],[570,960],[0,960]]),polygon([[980,925],[1632,925],[1632,960],[980,960]]));
 footprints[21]=[];
 function scenery21(name,description,shape,ground,x,y,range=145){
   objects.push({panel:21,name,description,shape,x,y,range});footprints[21].push(ground);
 }
 scenery21("Chocolate Roll","A chocolate roll topped with icing and strawberries.",polygon([[205,207],[213,180],[242,161],[281,151],[290,125],[314,113],[340,115],[365,133],[390,146],[436,148],[470,164],[485,190],[489,221],[471,244],[410,263],[320,276],[268,280],[230,265],[209,240]]),oval(347,236,140,43),347,270);
 const river=polygon([[0,437],[35,447],[75,437],[139,445],[160,431],[213,434],[260,456],[282,498],[321,496],[371,501],[414,522],[445,568],[450,615],[492,625],[545,620],[579,641],[604,700],[655,729],[710,757],[773,766],[836,779],[895,794],[951,816],[1024,824],[1090,824],[1160,835],[1230,847],[1290,866],[1350,888],[1410,897],[1460,918],[1500,960],[0,960]]);
 scenery21("Chocolate River","Melted chocolate tumbles over rocks into a winding river.",river,river,450,600,170);
 scenery21("Candy Mushrooms","Colorful mushrooms grow beneath the candy trees.",polygon([[1195,211],[1206,192],[1229,183],[1221,161],[1230,136],[1260,110],[1294,98],[1323,97],[1353,112],[1380,139],[1389,157],[1381,174],[1352,179],[1381,179],[1405,188],[1421,206],[1416,219],[1392,222],[1383,242],[1362,245],[1352,222],[1338,249],[1311,258],[1282,252],[1272,230],[1258,225],[1251,257],[1224,260],[1217,224]]),polygon([[1215,220],[1255,214],[1278,199],[1339,199],[1350,222],[1398,218],[1393,245],[1341,254],[1280,257],[1221,260]]),1305,255);
 scenery21("Giant Cupcake","A cupcake with colorful sprinkles and a cherry on top.",polygon([[1418,633],[1432,609],[1461,592],[1475,583],[1477,569],[1491,563],[1507,565],[1521,581],[1524,593],[1552,606],[1576,628],[1588,650],[1585,672],[1571,690],[1560,731],[1540,749],[1485,750],[1455,732],[1443,692],[1423,674]]),oval(1505,716,73,40),1505,744);
 scenery21("Chocolate Rock","A giant chocolate rock drizzled with icing.",polygon([[1292,744],[1307,710],[1334,687],[1373,671],[1414,670],[1453,686],[1481,713],[1496,754],[1494,789],[1472,817],[1421,836],[1367,831],[1321,812],[1294,782]]),oval(1396,778,99,56),1396,816);
 footprints[21].push(oval(65,280,75,48),oval(415,132,44,30),oval(1155,183,72,44),oval(1417,123,42,31),oval(1570,224,38,27),oval(627,711,16,23),oval(680,751,16,22),oval(1475,914,17,22),polygon([[0,0],[625,0],[625,65],[0,65]]),polygon([[950,0],[1632,0],[1632,65],[950,65]]),polygon([[0,0],[35,0],[35,960],[0,960]]),polygon([[1597,0],[1632,0],[1632,260],[1597,260]]),polygon([[1597,500],[1632,500],[1632,960],[1597,960]]));

 // Candy wall corridor: separate scenery outlines and solid footprints.
 function corridor(p,top,bottom,wall){
   footprints[p]=[polygon(wall),polygon([[0,0],[top[0],0],[top[0],45],[0,45]]),polygon([[top[1],0],[1632,0],[1632,45],[top[1],45]]),polygon([[0,0],[35,0],[35,960],[0,960]]),polygon([[0,925],[bottom[0],925],[bottom[0],960],[0,960]]),polygon([[bottom[1],925],[1632,925],[1632,960],[bottom[1],960]])];
   objects.push({panel:p,name:"Candy Rock Wall",description:"A towering wall of colorful rock candy.",shape:polygon(wall),x:wall[3][0]-35,y:wall[3][1],range:180});
 }
 function candy(p,name,description,pts,ground,x,y){
   objects.push({panel:p,name,description,shape:polygon(pts),x,y,range:145});footprints[p].push(ground);
 }
 corridor(17,[750,1030],[440,1015],[[1330,0],[1280,200],[1250,380],[1250,520],[1290,720],[1280,840],[1200,910],[1360,960],[1632,960],[1632,0]]);
 candy(17,"Chocolate Waterfall","Melted chocolate cascades into a pool.",[[30,480],[40,360],[120,325],[130,240],[180,190],[260,180],[320,220],[390,230],[440,280],[445,410],[505,475],[505,530],[420,570],[230,575],[90,550]],polygon([[30,480],[40,360],[120,325],[130,240],[180,190],[260,180],[320,220],[390,230],[440,280],[445,410],[505,475],[505,530],[420,570],[230,575],[90,550]]),465,530);
 candy(17,"Giant Cupcake","A cupcake topped with a cherry.",[[390,140],[420,100],[455,88],[455,65],[480,60],[501,88],[530,105],[555,145],[540,200],[520,230],[430,230],[400,190]],oval(477,195,73,35),477,225);
 candy(17,"Chocolate Heart","A heart-shaped chocolate decorated with pink icing.",[[205,745],[220,710],[260,693],[300,710],[340,693],[380,710],[405,750],[390,790],[310,850],[250,812],[215,780]],oval(305,782,92,62),305,825);
 footprints[17].push(oval(80,280,80,50),oval(385,120,40,30),oval(610,102,45,30),oval(1200,130,45,35),oval(680,180,45,28),oval(110,610,100,75),oval(200,685,90,70),oval(350,670,65,45),oval(70,902,65,45),oval(1250,807,18,25));
 corridor(12,[740,1030],[590,1090],[[1180,0],[1180,200],[1210,320],[1110,500],[1150,590],[1300,700],[1220,850],[1270,960],[1632,960],[1632,0]]);
 candy(12,"Peppermint Table","A peppermint table surrounded by little candy stools.",[[423,220],[435,203],[480,200],[486,154],[510,132],[570,126],[615,140],[633,163],[632,195],[650,193],[680,197],[692,220],[687,250],[630,254],[610,235],[570,255],[510,251],[503,275],[445,274],[423,255]],polygon([[425,226],[505,217],[520,188],[609,188],[630,216],[690,218],[690,250],[630,255],[610,242],[550,257],[505,250],[500,275],[425,275]]),555,260);
 candy(12,"Chocolate Stump","A chocolate stump topped with icing and a candy swirl.",[[40,450],[55,405],[110,385],[145,380],[145,355],[170,333],[205,330],[240,350],[255,385],[290,400],[305,435],[310,480],[295,550],[255,590],[120,596],[55,560]],oval(173,522,132,73),173,580);
 candy(12,"Giant Cupcake","A giant cupcake with a cherry on top.",[[88,730],[110,690],[145,655],[170,646],[170,620],[190,608],[215,616],[230,650],[260,667],[288,701],[306,740],[292,780],[275,840],[240,865],[150,865],[120,830],[100,780]],oval(200,805,98,62),200,850);
 footprints[12].push(oval(115,295,85,46),oval(447,150,50,35),oval(630,135,40,28),oval(295,365,17,24),oval(350,373,15,22),oval(465,395,34,23),oval(355,540,69,52),oval(270,590,70,45),oval(60,605,58,50),oval(420,795,35,30),oval(485,825,25,22),oval(330,826,65,49),oval(275,878,65,45),oval(1215,665,93,80));
 corridor(7,[650,1050],[445,905],[[1300,0],[1240,200],[1240,350],[1170,510],[1200,610],[1280,740],[1270,850],[1300,960],[1632,960],[1632,0]]);
 candy(7,"Chocolate Roll","A chocolate roll topped with cream and a cherry.",[[240,275],[250,225],[290,200],[350,183],[355,155],[385,142],[390,125],[410,122],[433,140],[450,163],[495,177],[530,210],[544,260],[530,305],[490,330],[400,350],[300,357],[260,335]],oval(390,290,145,60),390,340);
 candy(7,"Chocolate Squares","A stack of giant chocolate squares.",[[985,605],[1010,575],[1030,552],[1100,540],[1170,565],[1190,595],[1195,620],[1220,640],[1230,675],[1210,710],[1160,735],[1100,720],[1060,690],[1000,680]],polygon([[985,605],[1030,570],[1100,550],[1170,580],[1195,620],[1230,675],[1210,710],[1160,735],[1100,720],[1060,690],[1000,680]]),1080,635);
 objects[objects.length-1].range=215;
 candy(7,"Chocolate Heart","A giant chocolate heart drizzled with icing.",[[1080,790],[1100,765],[1140,750],[1180,770],[1210,750],[1250,755],[1270,790],[1270,830],[1240,865],[1190,900],[1130,870],[1090,830]],oval(1175,830,95,58),1175,875);
 candy(7,"Candy Mushroom","A mushroom with icing and sprinkles.",[[120,790],[135,755],[175,720],[220,705],[270,710],[310,735],[340,770],[350,800],[325,825],[280,840],[280,890],[300,915],[270,935],[205,935],[185,910],[200,840],[145,830]],oval(240,900,50,32),240,915);
 footprints[7].push(oval(65,280,75,48),oval(320,130,40,30),oval(540,320,50,40),oval(600,295,45,35),oval(220,380,45,50),oval(280,400,50,40),oval(125,730,18,25),oval(210,710,16,20),oval(340,905,28,25),oval(960,690,45,38),oval(1010,755,50,40));
 const vines=polygon([[540,0],[1140,0],[1120,65],[1080,110],[1080,150],[1035,170],[990,135],[930,130],[870,115],[800,130],[740,140],[680,170],[640,185],[610,150],[580,100]]);
 objects.push({panel:7,name:"Licorice Vines",description:"Thick licorice vines block the path.",shape:vines,x:835,y:155,range:230,visible:s=>!s.world.vinesEaten,actions:[{label:"EAT",primary:true,run:s=>{s.world.vinesEaten=true;}}]});

 footprints[2]=[];
 candy(2,"Candy Picnic","A cupcake and a mug of cocoa on a candy picnic table.",[[208,258],[247,237],[252,218],[270,198],[292,185],[313,202],[331,222],[340,191],[365,173],[388,181],[410,207],[415,221],[433,222],[437,244],[452,260],[455,286],[442,327],[406,352],[330,369],[260,351],[222,323]],oval(332,316,120,48),332,350);
 candy(2,"Chocolate Stream","A stream of melted chocolate flows over the rocks.",[[0,491],[100,480],[177,496],[212,536],[260,552],[321,580],[367,619],[414,656],[475,688],[531,730],[592,770],[578,865],[530,888],[470,846],[420,819],[350,793],[280,760],[220,730],[150,700],[85,670],[0,640]],polygon([[0,491],[100,480],[177,496],[212,536],[260,552],[321,580],[367,619],[414,656],[475,688],[531,730],[592,770],[578,865],[530,888],[470,846],[420,819],[350,793],[280,760],[220,730],[150,700],[85,670],[0,640]]),475,685);
 candy(2,"Candy Mushroom","A purple mushroom with white spots.",[[525,220],[535,199],[560,178],[585,173],[613,181],[638,201],[644,222],[625,233],[606,235],[610,270],[580,283],[550,272],[553,235]],oval(580,263,32,20),580,275);
 const climbOpening=polygon([[1370,150],[1385,103],[1410,78],[1440,75],[1470,110],[1495,120],[1510,160],[1535,194],[1540,229],[1510,251],[1480,240],[1450,224],[1400,220],[1380,200]]);
 objects.push({panel:2,name:"Candy Rock Wall",description:"A rocky opening leads up the candy wall.",shape:climbOpening,x:1450,y:245,range:185,actions:[{label:"CLIMB",primary:true,run:s=>{s.encounters.climbRequested=true;startClimb();}}]});
 footprints[2].push(polygon([[1150,0],[1632,0],[1632,370],[1570,400],[1540,330],[1535,255],[1510,225],[1540,194],[1510,160],[1495,120],[1470,110],[1440,75],[1410,78],[1385,103],[1370,150],[1380,200],[1400,220],[1390,260],[1350,340],[1290,380],[1240,390],[1270,280],[1200,220],[1120,190]]),polygon([[1632,365],[1632,960],[1000,960],[1010,905],[1110,870],[1220,800],[1260,710],[1240,650],[1280,580],[1370,520],[1450,460],[1510,415]]),climbOpening,oval(100,285,100,65),oval(250,430,48,32),oval(1070,275,53,35),oval(1025,45,48,30),oval(500,230,17,25),oval(1110,190,25,25),oval(1175,870,70,40),polygon([[0,0],[35,0],[35,960],[0,960]]),polygon([[0,0],[1632,0],[1632,35],[0,35]]),polygon([[0,925],[560,925],[560,960],[0,960]]),polygon([[1020,925],[1632,925],[1632,960],[1020,960]]));

 footprints[24]=[];
 footprints[24].push(polygon([[0,0],[350,0],[350,120],[390,200],[390,310],[345,365],[285,410],[240,475],[215,535],[245,600],[275,660],[280,730],[260,790],[205,840],[175,910],[160,960],[0,960]]));
 candy(24,"Giant Cupcake","A cupcake topped with frosting and a cherry.",[[540,190],[550,165],[580,150],[585,135],[605,130],[620,150],[642,163],[655,190],[650,220],[630,250],[570,250],[550,225]],oval(600,226,50,26),600,250);
 candy(24,"Chocolate Stump","A chocolate stump covered in icing and sprinkles.",[[1275,190],[1290,165],[1325,150],[1380,150],[1420,165],[1440,190],[1440,225],[1425,270],[1440,300],[1390,315],[1320,315],[1275,290]],oval(1355,270,78,45),1355,310);
 candy(24,"Chocolate Squares","A stack of giant chocolate squares.",[[1245,725],[1280,695],[1290,660],[1370,625],[1450,660],[1470,705],[1510,730],[1525,765],[1510,805],[1430,835],[1360,805],[1300,785],[1245,765]],polygon([[1245,725],[1290,700],[1300,675],[1370,650],[1450,680],[1470,710],[1510,735],[1525,765],[1510,805],[1430,835],[1360,805],[1300,785],[1245,765]]),1380,810);
 footprints[24].push(oval(1260,298,52,40),oval(1395,310,44,32),oval(1535,280,76,55),oval(1300,120,44,35),oval(1250,790,55,45),oval(1320,850,60,48),oval(1515,680,20,25),oval(1480,680,18,24),oval(525,210,15,22),oval(560,195,15,20),oval(245,845,55,65),oval(345,850,55,60),oval(300,905,50,50),polygon([[0,0],[675,0],[675,40],[0,40]]),polygon([[1045,0],[1632,0],[1632,40],[1045,40]]),polygon([[1597,0],[1632,0],[1632,960],[1597,960]]),polygon([[0,925],[1632,925],[1632,960],[0,960]]));

 footprints[19]=[];
 candy(19,"Candy Rock Wall","A towering wall of colorful rock candy.",[[0,0],[230,0],[310,130],[315,300],[230,400],[280,520],[160,600],[145,690],[235,800],[280,960],[0,960]],polygon([[0,0],[230,0],[310,130],[315,300],[230,400],[280,520],[160,600],[145,690],[235,800],[280,960],[0,960]]),290,500);
 candy(19,"Chocolate Bunny","A chocolate bunny statue with a red bow.",[[380,65],[405,54],[435,75],[450,52],[475,72],[488,115],[514,145],[520,175],[505,205],[510,255],[550,260],[580,290],[590,350],[610,410],[580,450],[440,465],[320,425],[310,360],[320,300],[360,265],[365,230],[390,190],[425,155],[400,120]],oval(460,390,143,65),460,445);
 candy(19,"Chocolate Egg","A giant chocolate egg decorated with icing.",[[1300,345],[1310,285],[1340,240],[1380,210],[1420,215],[1455,245],[1480,290],[1490,350],[1480,400],[1450,435],[1390,450],[1340,430],[1310,400]],oval(1395,393,90,54),1395,440);
 candy(19,"Chocolate Shell","A hollow chocolate shell filled with colorful candies.",[[1165,170],[1175,115],[1210,80],[1260,55],[1310,55],[1350,80],[1360,125],[1340,175],[1320,205],[1270,225],[1200,225],[1160,210]],oval(1260,180,100,48),1260,220);
 candy(19,"Chocolate Bars","Chocolate bars rest on a large candy rock.",[[1140,710],[1165,670],[1230,645],[1240,610],[1280,590],[1330,595],[1340,560],[1390,535],[1450,520],[1510,530],[1550,555],[1560,610],[1580,640],[1590,700],[1540,740],[1460,765],[1320,775],[1200,750]],polygon([[1140,710],[1165,670],[1230,645],[1340,620],[1450,610],[1550,610],[1580,640],[1590,700],[1540,740],[1460,765],[1320,775],[1200,750]]),1280,735);
 footprints[19].push(oval(360,515,110,65),oval(220,675,75,65),oval(320,690,55,65),oval(520,130,55,40),oval(625,160,30,23),oval(1530,320,80,55),oval(1510,425,35,40),oval(1450,445,35,38),oval(1290,420,32,35),polygon([[0,0],[805,0],[805,40],[0,40]]),polygon([[1060,0],[1632,0],[1632,40],[1060,40]]),polygon([[1597,0],[1632,0],[1632,960],[1597,960]]),polygon([[0,925],[480,925],[480,960],[0,960]]),polygon([[935,925],[1632,925],[1632,960],[935,960]]));

 footprints[14]=[];
 candy(14,"Snickers Throne","A grand throne made of giant Snickers bars.",[[145,145],[158,110],[190,72],[220,65],[210,42],[250,28],[280,18],[310,12],[325,35],[350,18],[380,32],[382,55],[410,58],[435,82],[450,115],[430,150],[510,180],[550,225],[550,260],[625,300],[625,330],[575,350],[560,375],[470,415],[330,415],[220,375],[170,320],[175,260],[190,190]],polygon([[175,260],[210,230],[430,205],[550,260],[625,300],[625,330],[575,350],[560,375],[470,415],[330,415],[220,375],[170,320]]),475,410);
 candy(14,"Candy Rock Wall","Colorful rock candy crystals tower over the clearing.",[[0,325],[50,325],[90,380],[110,430],[155,400],[210,465],[215,565],[175,620],[100,665],[120,790],[95,880],[0,960]],polygon([[0,325],[50,325],[90,380],[110,430],[155,400],[210,465],[215,565],[175,620],[100,665],[120,790],[95,880],[0,960]]),225,520);
 candy(14,"Chocolate Egg","A giant chocolate egg decorated with icing.",[[1220,180],[1230,125],[1260,80],[1300,65],[1330,80],[1360,125],[1380,180],[1370,220],[1340,245],[1280,245],[1240,225]],oval(1300,205,78,38),1300,245);
 candy(14,"Snickers Bars","A stack of giant Snickers bars.",[[1300,790],[1330,770],[1410,750],[1420,700],[1460,675],[1520,660],[1600,680],[1620,710],[1610,760],[1510,790],[1500,840],[1420,885],[1330,860],[1300,835]],polygon([[1300,790],[1410,750],[1420,700],[1520,675],[1620,710],[1610,760],[1510,790],[1500,840],[1420,885],[1330,860],[1300,835]]),1400,850);
 footprints[14].push(oval(750,190,65,38),oval(1550,270,75,50),oval(1160,210,60,35),oval(1390,255,45,42),oval(1040,195,15,22),oval(1100,190,15,22),oval(190,700,110,70),oval(340,790,85,50),oval(230,600,60,45),oval(185,825,65,65),oval(265,900,55,48),oval(1205,870,80,65),oval(1290,760,65,65),oval(1410,690,85,65),polygon([[0,0],[1632,0],[1632,35],[0,35]]),polygon([[0,0],[35,0],[35,960],[0,960]]),polygon([[1597,0],[1632,0],[1632,325],[1597,325]]),polygon([[1597,530],[1632,530],[1632,960],[1597,960]]),polygon([[0,925],[540,925],[540,960],[0,960]]),polygon([[890,925],[1632,925],[1632,960],[890,960]]));

 footprints[15]=[];
 candy(15,"Twix Dog's Tent","A chocolate-striped tent with a golden paw emblem.",[[890,290],[920,150],[1100,48],[1220,38],[1410,150],[1450,190],[1410,350],[1350,365],[1230,350],[1100,330],[980,320]],polygon([[890,290],[920,150],[1100,110],[1300,130],[1410,190],[1410,350],[1350,365],[1230,350],[1100,330],[980,320]]),1120,340);
 candy(15,"Watchtower","A lookout tower built from chocolate and wafer sticks.",[[260,320],[280,165],[278,65],[350,15],[435,15],[495,60],[490,160],[510,330],[465,345],[350,355],[260,340]],polygon([[260,320],[290,165],[480,165],[510,330],[465,345],[350,355],[260,340]]),385,350);
 candy(15,"Blueprint Table","A blueprint for a candy launcher lies on the workbench.",[[245,750],[280,710],[365,685],[455,695],[565,745],[570,780],[550,830],[345,875],[275,840],[245,800]],polygon([[245,750],[280,710],[365,685],[455,695],[565,745],[570,780],[550,830],[345,875],[275,840],[245,800]]),420,840);
 candy(15,"Chocolate Radar","A chocolate dish mounted on a wooden platform.",[[1370,430],[1400,390],[1450,370],[1415,330],[1420,280],[1470,235],[1530,215],[1580,230],[1590,280],[1550,335],[1510,360],[1550,400],[1632,420],[1632,535],[1370,550]],polygon([[1370,430],[1450,390],[1550,400],[1632,420],[1632,535],[1370,550]]),1370,470);
 candy(15,"Twix Logs","Giant chocolate-covered wafer logs are stacked here.",[[1140,810],[1170,765],[1250,730],[1340,715],[1360,735],[1365,780],[1330,825],[1260,855],[1180,850]],polygon([[1140,810],[1170,765],[1250,730],[1340,715],[1360,735],[1365,780],[1330,825],[1260,855],[1180,850]]),1230,850);
 footprints[15].push(polygon([[1080,490],[1090,420],[1130,420],[1130,430],[1320,460],[1320,450],[1350,450],[1350,575],[1310,575],[1310,500],[1130,465],[1130,525],[1080,525]]),polygon([[0,700],[80,690],[80,620],[190,620],[215,790],[215,900],[0,900]]),oval(250,860,38,42),oval(350,700,65,35),oval(65,660,17,30),oval(240,735,17,30),oval(510,680,17,25),oval(550,285,65,45),oval(825,235,65,40),oval(920,150,55,35),oval(1400,625,75,55),oval(1480,680,60,50),oval(1420,800,62,60),oval(1530,805,65,60),oval(1550,910,80,55),polygon([[0,0],[1632,0],[1632,35],[0,35]]),polygon([[0,0],[35,0],[35,335],[0,335]]),polygon([[0,550],[35,550],[35,960],[0,960]]),polygon([[1597,0],[1632,0],[1632,960],[1597,960]]),polygon([[0,925],[590,925],[590,960],[0,960]]),polygon([[980,925],[1632,925],[1632,960],[980,960]]));

 footprints[20]=[];
 candy(20,"Giant Cupcake","A cupcake topped with frosting and a cherry.",[[314,145],[330,112],[365,98],[375,80],[400,80],[414,105],[442,122],[463,155],[450,190],[438,230],[350,240],[325,205]],oval(390,207,65,29),390,235);
 candy(20,"Chocolate Rock","A large chocolate rock drizzled with icing.",[[250,397],[270,340],[295,310],[350,292],[410,300],[440,330],[470,410],[450,430],[300,435]],polygon([[250,397],[270,340],[295,310],[350,292],[410,300],[440,330],[470,410],[450,430],[300,435]]),360,430);
 candy(20,"Twisted Candy Tree","Dark syrup drips from the twisted branches.",[[0,540],[40,490],[60,450],[25,400],[15,360],[40,335],[65,370],[100,370],[120,390],[85,405],[90,450],[120,480],[175,485],[215,510],[260,480],[290,460],[310,490],[310,550],[285,575],[270,520],[220,550],[145,540],[100,585],[85,650],[110,700],[145,745],[95,755],[40,710],[0,650]],polygon([[0,540],[40,490],[90,450],[120,480],[175,485],[215,510],[260,480],[310,490],[310,550],[270,520],[220,550],[145,540],[100,585],[85,650],[110,700],[145,745],[95,755],[40,710],[0,650]]),160,690);
 candy(20,"Glowing Chocolate Rock","Bright pink syrup seeps through cracks in the chocolate.",[[1130,805],[1170,755],[1240,720],[1280,665],[1330,640],[1430,635],[1500,650],[1580,680],[1620,730],[1600,810],[1510,855],[1360,870],[1240,850]],polygon([[1130,805],[1170,755],[1240,720],[1280,665],[1330,640],[1430,635],[1500,650],[1580,680],[1620,730],[1600,810],[1510,855],[1360,870],[1240,850]]),1230,810);
 footprints[20].push(oval(70,235,65,45),oval(155,320,75,48),oval(485,140,35,28),oval(1020,75,60,35),oval(1185,145,45,35),oval(1280,190,100,55),oval(1580,280,55,40),oval(1460,370,18,25),oval(1510,390,18,25),oval(280,730,18,25),oval(1150,720,18,25),polygon([[1160,500],[1220,480],[1300,470],[1380,510],[1460,490],[1520,450],[1590,380],[1632,390],[1632,650],[1550,660],[1500,580],[1430,550],[1380,570],[1300,530],[1240,550]]),polygon([[0,750],[160,750],[250,810],[450,790],[580,850],[600,960],[0,960]]),polygon([[1000,800],[1080,750],[1130,780],[1180,850],[1400,870],[1632,810],[1632,960],[1000,960]]),polygon([[0,0],[650,0],[650,35],[0,35]]),polygon([[915,0],[1632,0],[1632,35],[915,35]]),polygon([[0,0],[35,0],[35,960],[0,960]]),polygon([[1597,0],[1632,0],[1632,960],[1597,960]]),polygon([[0,925],[600,925],[600,960],[0,960]]),polygon([[1000,925],[1632,925],[1632,960],[1000,960]]));

 footprints[25]=[];
 candy(25,"Glowing Chocolate Rock","Pink syrup flows through cracks in the chocolate.",[[170,785],[190,730],[235,700],[310,685],[390,710],[420,760],[455,830],[410,870],[275,875],[190,840]],polygon([[170,785],[190,730],[235,700],[310,685],[390,710],[420,760],[455,830],[410,870],[275,875],[190,840]]),315,690);
 candy(25,"Candy Crystals","The rock candy glows with an eerie pink light.",[[45,400],[65,330],[95,300],[125,245],[155,285],[170,335],[200,300],[215,345],[245,355],[220,385],[160,410],[90,430],[45,440]],polygon([[45,400],[65,330],[125,245],[155,285],[170,335],[200,300],[215,345],[245,355],[220,385],[160,410],[90,430],[45,440]]),240,405);
 candy(25,"Corrupted Chocolate Rock","The chocolate is cracked and oozing glowing syrup.",[[350,255],[375,195],[405,170],[465,160],[510,185],[535,235],[520,265],[460,280],[390,280]],polygon([[350,255],[375,195],[405,170],[465,160],[510,185],[535,235],[520,265],[460,280],[390,280]]),460,285);
 footprints[25].push(polygon([[0,0],[690,0],[715,55],[700,115],[650,175],[610,245],[540,265],[320,300],[245,345],[0,345]]),polygon([[940,0],[1632,0],[1632,350],[1400,340],[1300,305],[1150,285],[1020,260],[990,210],[945,150],[920,95],[920,45]]),polygon([[0,450],[65,470],[95,520],[170,540],[210,590],[190,630],[100,650],[70,720],[145,750],[160,850],[0,960]]),polygon([[1632,440],[1560,470],[1530,520],[1460,550],[1440,610],[1480,640],[1430,700],[1390,760],[1430,850],[1632,960]]),polygon([[1150,835],[1190,770],[1230,730],[1320,710],[1400,735],[1430,810],[1390,875],[1280,890],[1180,870]]),polygon([[0,850],[170,850],[270,900],[450,870],[550,850],[650,885],[850,900],[1030,865],[1150,850],[1300,890],[1632,850],[1632,960],[0,960]]),polygon([[0,0],[35,0],[35,960],[0,960]]),polygon([[1597,0],[1632,0],[1632,960],[1597,960]]));

 const pawArt={};
 for(const [key,file] of Object.entries({vendor:"team2_raccoon_vendor.png",display:"team2_power_paws_display.png",item:"team2_power_paws.png"})){const im=new Image();im.src="assets/items/"+file;pawArt[key]=im;}
 const coinCount=()=>Object.keys(state.world.pawCoins||{}).length;
 function pawQuest(){if(state.world.powerPaws)return;state.world.pawQuest=true;state.quest=coinCount()===5?"Buy Power Paws":"Find Chocolate Coins ("+coinCount()+"/5)";}
 const vendor={panel:2,name:"Shady Raccoon",x:550,y:345,range:170,shape:oval(550,310,27,39),description:"A shady raccoon with a suspiciously enthusiastic sales pitch.",dialogue:s=>{if(s.world.powerPaws)return "Thanks for backing my PawStarter! Happy jumping!";pawQuest();return ["Hey, kid! Planning on climbing that ridiculously tall wall? Have I got something for you!","Introducing POWER PAWS! My latest invention. I'm trying to get them funded through PawStarter!","These beauties give your jumps an extra boost! Probably. I haven't exactly finished testing them.","Bring me 5 Chocolate Coins and they're yours! You've got to spend chocolate to make chocolate!"];},actions:[{label:"BUY POWER PAWS",primary:true,when:s=>s.world.pawQuest&&!s.world.powerPaws&&coinCount()===5,run:s=>{s.world.powerPaws=true;s.inventory=s.inventory.filter(i=>!i.startsWith("Chocolate Coin"));s.inventory.push("Power Paws");s.quest="";return "YOU GOT\nPOWER PAWS!";}}]};
 objects.push(vendor,{panel:2,name:"Power Paws Prototype",x:625,y:345,range:150,shape:oval(625,320,27,28),description:"Experimental jumping gear. Gives your jumps an extra boost.",visible:s=>!s.world.powerPaws});
 footprints[2].push(oval(550,345,22,12),oval(625,345,22,12));
 objects.push({panel:22,name:"Chocolate Truffle",x:365,y:805,range:170,shape:oval(365,785,95,90),description:"A giant chocolate truffle drizzled with icing."});
 for(const [p,n] of [[7,"Chocolate Squares"],[12,"Chocolate Stump"],[17,"Chocolate Heart"],[22,"Chocolate Truffle"],[21,"Chocolate Roll"]]){
 const o=objects.find(o=>o.panel===p&&o.name===n);if(!o)throw Error("Missing coin object "+p);
 (o.actions||(o.actions=[])).push({label:"SEARCH",primary:true,when:s=>s.world.pawQuest&&!s.world.powerPaws&&!s.world.pawCoins?.[p],run:s=>{(s.world.pawCoins||(s.world.pawCoins={}))[p]=true;s.inventory=s.inventory.filter(i=>!i.startsWith("Chocolate Coin"));s.inventory.push("Chocolate Coins ("+coinCount()+"/5)");pawQuest();return "YOU GOT\nA CHOCOLATE COIN!";}});
 }
 function drawPawArt(key,x,y,size){const im=pawArt[key];if(!im.complete||!im.naturalWidth)return;const scale=size/Math.max(im.naturalWidth,im.naturalHeight),w=im.naturalWidth*scale,h=im.naturalHeight*scale;ctx.drawImage(im,x-w/2,y-h,w,h);}
 function drawPawVendor(){if(panel!==2)return;drawPawArt("vendor",550,345,76);if(!state.world.powerPaws)drawPawArt("display",625,345,55);}
 function blocked(x,y){const shapes=[...(footprints[panel]||[]),...(panel===7&&!state.world.vinesEaten?[vines]:[])];return shapes.some(p=>ctx.isPointInPath(p,x,y)||ctx.isPointInPath(p,x-17,y)||ctx.isPointInPath(p,x+17,y)||ctx.isPointInPath(p,x,y+15)||ctx.isPointInPath(p,x,y-15));}

 const stage=document.createElement("main");
 stage.setAttribute("data-team2-game","");
 stage.style.cssText="position:relative;overflow:hidden;flex:none";
 canvas.before(stage);stage.append(canvas);
 const style=document.createElement("style");
 style.textContent=`
 [data-team2-game],[data-team2-game] *{user-select:none!important;-webkit-user-select:none!important;-webkit-touch-callout:none;}
 #team2hud{position:absolute;inset:12px 14px auto;display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:start;pointer-events:none;font:800 13px system-ui,sans-serif;color:#28513e}
 .t2panel{background:linear-gradient(145deg,#fffdf5,#f8efd9);border:2px solid #e4d0a0;border-radius:15px;padding:8px 13px;box-shadow:0 4px 0 #28473724,0 8px 18px #1a352d35}
 .t2label{display:block;font-size:10px;letter-spacing:.08em;color:#80652f}
 #t2quest{justify-self:start;max-width:250px}#t2inventory{text-align:center;min-width:120px;transform:translateX(clamp(45px,12vw,180px))}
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
 function closePopup(){overlay.hidden=true;keys.clear();}
 el("t2close").onclick=closePopup;overlay.addEventListener("pointerdown",e=>{if(e.target===overlay)closePopup();});
 function nearby(o){return o.panel===panel&&(!o.visible||o.visible(state))&&(Math.hypot(hero.x-o.x,hero.y-o.y)<=(o.range||100));}
 function outline(o){return typeof o.shape==="function"?o.shape(state):o.shape;}
 function highlights(){for(const o of objects){if(!nearby(o))continue;const shape=outline(o);if(!shape)continue;ctx.save();ctx.strokeStyle="rgba(79,255,96,"+(.7+.25*Math.sin(performance.now()/180))+")";ctx.lineWidth=4;ctx.shadowColor="#45ef62";ctx.shadowBlur=12;if(GOLD_SPARKLE_HIGHLIGHTS)goldSparkleHighlight(shape,0,0,width,height);else ctx.stroke(shape);ctx.restore();}}
 function openPopup(o){
   keys.clear();overlay.hidden=false;el("t2title").textContent=o.name;el("t2copy").textContent="";const actions=el("t2actions");actions.replaceChildren();
   const available=[];
   if(o.description)available.push({label:"EXAMINE",run:()=>typeof o.description==="function"?o.description(state):o.description});
   if(o.dialogue&&(!o.canTalk||o.canTalk(state)))available.push({label:"TALK",run:()=>typeof o.dialogue==="function"?o.dialogue(state):o.dialogue});
   available.push(...(o.actions||[]).filter(a=>!a.when||a.when(state)));
   for(const a of available){const b=document.createElement("button");b.textContent=a.label;if(a.primary)b.className="primary";b.onclick=()=>{const result=a.run(state);refreshUI();if(overlay.hidden)return;if(!nearby(o)){closePopup();return;}if((a.label==="EXAMINE"||a.label==="TALK"||a.label==="SEARCH"||a.label==="BUY POWER PAWS")&&(typeof result==="string"||Array.isArray(result))){const cards=Array.isArray(result)?result:[result];let index=0;const showCard=()=>{el("t2copy").textContent=cards[index];el("t2copy").style.whiteSpace="pre-line";if(a.label==="BUY POWER PAWS"){const im=pawArt.item.cloneNode();im.style.cssText="display:block;width:100px;height:100px;object-fit:contain;margin:10px auto";el("t2copy").append(im);}actions.replaceChildren();const b=document.createElement("button");const final=index===cards.length-1;b.textContent=final?"OK":"NEXT";b.className="primary";b.onclick=()=>{if(final)closePopup();else{index++;showCard();}};actions.append(b);};showCard();return;}openPopup(o);if(typeof result==="string")el("t2copy").textContent=result;};actions.append(b);}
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
 let facing="down",walking=false,walkTime=0;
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
  catScreen.innerHTML = '<div style="width:min(690px,100%);padding:12px;border:3px solid #e9d9aa;border-radius:24px;background:#fff9e8;box-shadow:0 20px 60px #102e2566;text-align:center"><h1 style="margin:0 0 20px;color:#286348;font-size:clamp(26px,4vw,38px)">Choose Your Cat</h1><div id="cat-choices" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px"></div><p id="cat-loading" role="status" style="min-height:24px;font-weight:800;color:#53705c">Loading cats…</p><button id="cat-play" type="button" disabled style="background:#2b9257;color:white;border:0;border-radius:14px;padding:14px 34px;font:900 18px Nunito,system-ui,sans-serif;cursor:pointer;opacity:.5">LET\'S PLAY!</button></div>';
  stage.appendChild(catScreen);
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
    portrait.alt = ""; portrait.draggable=false; portrait.width = 64; portrait.height = 64;
    portrait.style.cssText = "width:64px;height:64px;object-fit:contain;image-rendering:auto";
    card.append(portrait,document.createTextNode(name));
    card.addEventListener("click",()=>chooseCat(id));
    catChoices.appendChild(card); catCards.set(id,card);
  }
  catPlay.addEventListener("click",()=>{
    if (!catAssetsReady || !selectedCat) return;
    try { localStorage.setItem("alpha-team2-cat",selectedCat); } catch (_) {}
    catScreen.remove(); keys.clear();
  });
  async function loadCatSprites() {
    const response = await fetch("assets/cats/team2_cat_sprites_v1.zip");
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
    for(const [id] of catKinds){
      catFrames[id]={};
      for(const direction of ["up","down","left","right"]){
        const aliases=id==="gray_tabby"?["gray_tabby","grey_tabby","gray","grey","tabby"]:id==="black"?["black","black_cat"]: [id];
        const dirs={up:["up","back","north"],down:["down","front","forward","south"],left:["left","west"],right:["right","east"]}[direction];
        const normalize=n=>n.toLowerCase().replace(/[^a-z0-9]/g,"");
        const matches=[...files.keys()].filter(n=>{
          const key=normalize(n);
          return /\.png$/i.test(n)&&aliases.some(a=>key.includes(normalize(a)))&&dirs.some(d=>key.includes(d))&&!/sheet|portrait|preview|icon/i.test(n);
        }).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
        if(!matches.length)throw Error("Missing "+id+" "+direction+"; archive entries: "+[...files.keys()].join(", "));
        catFrames[id][direction]=await Promise.all(matches.map(unpack));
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
      const portrait=catCards.get(id).querySelector("img");
      const aliases=id==="gray_tabby"?["graytabby","greytabby","tabby","gray","grey"]:[id];
      const portraitName=[...files.keys()].find(n=>/\.png$/i.test(n)&&/portrait|icon/i.test(n)&&aliases.some(a=>n.toLowerCase().replace(/[^a-z0-9]/g,"").includes(a)));
      const img=portraitName?await unpack(portraitName):catFrames[id].down[0];
      const portraitCanvas=document.createElement("canvas");
      portraitCanvas.width=img.naturalWidth;portraitCanvas.height=img.naturalHeight;
      portraitCanvas.getContext("2d").drawImage(img,0,0);
      portrait.src=portraitCanvas.toDataURL("image/png");
    }
    catAssetsReady=true;
    catStatus.textContent="";
    let saved=null;try{saved=localStorage.getItem("alpha-team2-cat");}catch(_){}
    // Always show character selection at launch. Remember the last choice
    // only as the highlighted default, never auto-start the adventure.
    chooseCat(catKinds.some(([id])=>id===saved) ? saved : "tuxedo");
  }
  loadCatSprites().catch(error=>{
    console.error("Cat sprite loading failed:",error);
    catStatus.textContent="Unable to load cat sprites. Refresh to try again.";
  });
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
    const frame=walking ? Math.floor(walkTime*9)%frames.length
      : (idleCycle>4.75&&idleCycle<5.05 ? Math.min(1,frames.length-1) : 0);
    const img=frames[frame];
    const bounds=catBounds[selectedCat];
    const h=64;
    const scale=h/(bounds?.h||img.naturalHeight);
    const w=img.naturalWidth*scale;
    // Align the bottom of the full frame with the ground point; no frame-by-
    // frame cropping or simulated hopping that makes paws float.
    const bottom=(bounds?.y||0)+(bounds?.h||img.naturalHeight);
    ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
    ctx.fillStyle="rgba(35,55,36,.24)";ctx.beginPath();ctx.ellipse(0,22,18,5,0,0,Math.PI*2);ctx.fill();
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



 const climbPlatforms03=[[370,598,853],[282,424,714],[498,770,610],[304,449,489],[534,707,390],[203,400,299],[344,476,127],[649,875,175],[975,1100,266],[1248,1395,215],[1068,1250,58],[1097,1385,409],[835,990,504],[1123,1270,638],[873,1035,775],[90,260,45],[1410,1580,108]];
 const climbPlatforms08=[[302,641,848],[168,344,699],[487,650,594],[668,872,679],[938,1095,807],[1299,1480,744],[953,1074,605],[1111,1308,491],[307,440,499],[600,920,401],[951,1081,323],[1277,1426,254],[159,446,282],[522,658,218],[781,925,143],[1057,1406,69],[351,484,50],[0,210,34],[0,130,463],[1485,1632,193],[1490,1632,588]];
 const climbPlatforms13=[[438,558,880],[850,972,906],[655,776,805],[992,1110,813],[338,455,742],[1188,1305,733],[819,940,666],[466,585,609],[1085,1207,594],[649,768,537],[871,993,483],[365,483,464],[587,707,377],[1104,1224,371],[846,969,292],[420,540,254],[1050,1167,215],[623,740,170],[826,944,115],[1127,1242,65],[452,566,45],[228,350,205],[145,290,505],[90,267,800],[1280,1405,320],[1340,1508,661]];
 const climbPlatforms18=[[598,712,904],[883,991,887],[449,556,820],[1016,1168,823],[717,825,760],[879,990,686],[542,736,631],[1010,1107,584],[726,834,523],[490,607,466],[903,1087,386],[634,760,335],[495,603,263],[1032,1142,257],[811,968,183],[633,752,128],[1013,1119,54],[525,631,41],[378,474,226],[349,449,518],[1160,1245,432],[1170,1280,695]];
 const climbPlatforms23=[[460,525,862],[824,886,892],[1061,1123,805],[642,704,755],[858,921,684],[545,603,621],[1047,1107,587],[801,865,512],[547,607,451],[930,996,380],[709,772,329],[1058,1118,293],[530,593,255],[910,975,200],[693,754,135],[549,615,50],[1021,1087,50],[378,462,225],[349,449,522],[1160,1245,432],[1170,1280,695]];
 const climbSurfaces={3:climbPlatforms03,8:climbPlatforms08,13:climbPlatforms13,18:climbPlatforms18,23:climbPlatforms23};
 const climbEntry={3:[0,width,936],8:[302,641,848],13:[850,972,906],18:[598,712,904],23:[824,886,892]};
 const climbReturn={3:[1068,1250,58],8:[1057,1406,69],13:[452,566,45],18:[525,631,41]};
 let climbing=false,climbV=0,climbGround=true,jumpHeld=false;
 function startClimb(p=3,fromAbove=false){closePopup();panel=p;climbing=true;const landing=fromAbove?climbReturn[p]:climbEntry[p];hero.x=p===3&&!fromAbove?480:(landing[0]+landing[1])/2;hero.y=landing[2];climbV=0;climbGround=true;jumpHeld=keys.has(" ")||keys.has("w")||keys.has("ArrowUp");facing="right";el("t2controls").innerHTML='<span class="t2label">CONTROLS</span>Move: A/D or ←/→ · Jump: SPACE / W / ↑';}
 function stopClimb(){climbing=false;el("t2controls").innerHTML='<span class="t2label">CONTROLS</span>Move: WASD / Arrow Keys';}
 function climbStep(dt){
   const dx=Number(keys.has("d")||keys.has("ArrowRight"))-Number(keys.has("a")||keys.has("ArrowLeft"));
   const jump=keys.has(" ")||keys.has("w")||keys.has("ArrowUp");
   walking=!!dx&&climbGround;if(dx){facing=dx>0?"right":"left";walkTime+=dt;}
   hero.x=Math.max(35,Math.min(width-35,hero.x+dx*440*dt));
   if(jump&&!jumpHeld&&climbGround){climbV=-Math.sqrt(790*790+(state.world.powerPaws?2*1800*10:0));climbGround=false;}
   jumpHeld=jump;
   const prev=hero.y;climbV+=1800*dt;hero.y+=climbV*dt;climbGround=false;
   if(climbV>=0){
     const surfaces=[...climbSurfaces[panel],...(panel===3?[[0,width,936]]:[])].sort((a,b)=>a[2]-b[2]);
     for(const [l,r,y] of surfaces){if(hero.x+15>=l&&hero.x-15<=r&&prev<=y+1&&hero.y>=y){hero.y=y;climbV=0;climbGround=true;break;}}
   }
   if(hero.y<=22&&climbV<0){if(panel===23){stopClimb();state.encounters.climbCompleted=true;panel=24;hero.x=350;hero.y=480;facing='right';return;}if(climbSurfaces[panel+5]){startClimb(panel+5);return;}hero.y=22;climbV=0;}
   if(hero.y>height+22){if(panel>3)startClimb(panel-5,true);else startClimb();}
 }
 function drawHero(){if(!catAssetsReady||!selectedCat)return;ctx.save();ctx.translate(hero.x,hero.y-(climbing?22:0));drawPixelCat();ctx.restore();}
  const ambientHash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
  // Temporary ambient trial: deterministic, decorative particles only.
  function drawOutdoorAmbient(time){
    const village=[1,2,6,7].includes(panel);
    const forest=[11,12,14,15,16,17,19,21,22,24].includes(panel);
    const peaceful=true;
    if(climbing||(!village&&!forest))return;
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

 function drawCandyLights(time){
   if(panel!==1||climbing)return;
   ctx.save();
   const x=1110,y=470,pulse=.82+.12*Math.sin(time*2.3)+.06*Math.sin(time*5.7);
   const glow=ctx.createRadialGradient(x,y,5,x,y,85);
   glow.addColorStop(0,"rgba(255,244,158,"+(.46*pulse)+")");
   glow.addColorStop(.32,"rgba(255,198,67,"+(.26*pulse)+")");
   glow.addColorStop(1,"rgba(255,185,45,0)");
   ctx.fillStyle=glow;ctx.fillRect(x-85,y-85,170,170);
   for(const [i,c] of [[0,[1395,595]],[1,[1460,563]],[2,[185,792]],[3,[370,65]]]){
     const q=Math.pow(Math.max(0,Math.sin(time*1.1+i*2.1)),14);
     ctx.globalAlpha=q*.8;ctx.strokeStyle="#fff9e9";ctx.lineWidth=1.5;
     ctx.beginPath();ctx.moveTo(c[0]-6,c[1]);ctx.lineTo(c[0]+6,c[1]);ctx.moveTo(c[0],c[1]-8);ctx.lineTo(c[0],c[1]+8);ctx.stroke();
   }
   ctx.restore();
 }


 function drawChocolateWaterfall(time){
   if(panel!==11||climbing)return;
   ctx.save();ctx.scale(width/1439,height/845);
   // Confine falling highlights to the painted chocolate stream.
   ctx.save();ctx.beginPath();
   [[1132,113],[1161,101],[1200,96],[1232,101],[1210,132],[1193,181],[1182,235],[1174,277],[1157,290],[1102,281],[1110,242],[1118,186],[1124,143]].forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
   ctx.closePath();ctx.clip();ctx.lineCap="round";
   for(let i=0;i<19;i++){
     const phase=(time*(.65+ambientHash(i+41)*.4)+ambientHash(i+81))%1;
     const y=105+phase*188,x=1140+ambientHash(i+21)*78-(y-105)*.19;
     ctx.strokeStyle="rgba(255,204,139,"+(.13+.25*Math.sin(phase*Math.PI))+")";
     ctx.lineWidth=1.3+ambientHash(i+61)*2;
     ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-2,y+10,x-5,y+22);ctx.stroke();
   }
   ctx.restore();
   // Expanding elliptical ripples on the chocolate pool, below the foam.
   ctx.save();ctx.beginPath();ctx.moveTo(1020,282);ctx.quadraticCurveTo(1090,272,1188,286);ctx.lineTo(1210,301);ctx.lineTo(1150,328);ctx.quadraticCurveTo(1060,342,1021,317);ctx.closePath();ctx.clip();
   for(let i=0;i<4;i++){
     const q=(time*.72+i/4)%1;
     ctx.strokeStyle="rgba(255,211,155,"+(.48*(1-q))+")";ctx.lineWidth=1.5;
     ctx.beginPath();ctx.ellipse(1127,300,12+q*88,3+q*23,0,0,Math.PI*2);ctx.stroke();
   }
   ctx.restore();ctx.restore();
 }

 function drawPinkWaterfall(time){
   if(panel!==16||climbing)return;
   ctx.save();ctx.scale(width/1439,height/845);
   ctx.save();ctx.beginPath();
   [[1327,248],[1285,249],[1245,260],[1211,278],[1191,303],[1178,342],[1159,397],[1168,414],[1249,419],[1258,376],[1271,333],[1291,294],[1322,266]].forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
   ctx.closePath();ctx.clip();ctx.lineCap="round";
   for(let i=0;i<19;i++){
     const q=(time*(.65+ambientHash(i+41)*.4)+ambientHash(i+81))%1;
     const y=255+q*165,x=1235+ambientHash(i+21)*83-62*Math.sin(q*Math.PI/2);
     ctx.strokeStyle="rgba(255,220,244,"+(.13+.25*Math.sin(q*Math.PI))+")";
     ctx.lineWidth=1.3+ambientHash(i+61)*2;
     ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-4,y+10,x-7,y+22);ctx.stroke();
   }
   ctx.restore();
   ctx.save();ctx.beginPath();
   [[1100,410],[1140,396],[1160,425],[1255,432],[1308,422],[1321,443],[1292,476],[1250,487],[1191,493],[1148,475],[1130,458],[1090,447]].forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
   ctx.closePath();ctx.clip();
   for(let i=0;i<4;i++){
     const q=(time*.72+i/4)%1;
     ctx.strokeStyle="rgba(255,222,246,"+(.48*(1-q))+")";ctx.lineWidth=1.5;
     ctx.beginPath();ctx.ellipse(1201,435,12+q*98,3+q*29,0,0,Math.PI*2);ctx.stroke();
   }
   ctx.restore();ctx.restore();
 }

 function drawChocolateRiver(time){
   if(panel!==21||climbing)return;
   ctx.save();ctx.scale(width/1439,height/846);ctx.lineCap="round";
   if(panel===14||panel===15){ctx.restore();return;}
   const clip=points=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();};
   const h=ambientHash;
   // Two independent streams, clipped to their painted silhouettes.
   for(const [points,x,y,w,drop,lean] of [
     [[[111,439],[153,438],[181,445],[192,473],[202,543],[148,550],[138,497],[126,459]],122,439,62,111,17],
     [[[153,632],[204,625],[249,635],[266,653],[286,721],[210,738],[191,690],[175,649]],165,632,86,105,28]
   ]){
     ctx.save();clip(points);
     for(let i=0;i<18;i++){
       const q=(time*(.7+h(i+41)*.5)+h(i+81))%1;
       const px=x+h(i+21)*w+q*lean,py=y+q*drop;
       ctx.strokeStyle="rgba(255,210,151,"+(.15+.28*Math.sin(q*Math.PI))+")";
       ctx.lineWidth=1.2+h(i+61)*2;
       ctx.beginPath();ctx.moveTo(px,py);ctx.quadraticCurveTo(px+2,py+9,px+4,py+20);ctx.stroke();
     }
     ctx.restore();
   }
   // Surface currents: keep the animated strokes off the banks and foreground candy.
   ctx.save();clip([[26,565],[95,560],[143,574],[210,568],[253,558],[309,572],[352,595],[375,616],[371,639],[400,657],[453,671],[491,682],[539,696],[592,707],[648,725],[700,723],[759,741],[813,754],[865,768],[922,757],[976,761],[1034,769],[1085,789],[1134,807],[1190,819],[1260,834],[1288,846],[748,846],[706,822],[672,804],[637,793],[605,780],[573,779],[542,759],[513,745],[475,736],[438,738],[408,749],[385,773],[362,806],[336,801],[321,776],[295,763],[263,763],[234,751],[206,761],[183,750],[164,732],[142,692],[118,656],[98,631],[67,616],[43,592]]);
   for(let i=0;i<42;i++){
     const q=(time*(.045+h(i+400)*.045)+h(i+100))%1;
     const x=30+q*1270,y=578+x*.205+(h(i+200)-.5)*145;
     const a=Math.sin(q*Math.PI)*(.12+h(i+300)*.23),len=14+h(i+500)*55;
     ctx.strokeStyle="rgba(255,193,122,"+a+")";ctx.lineWidth=1+h(i+600)*2;
     ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+len*.3,y-4,x+len*.7,y+7,x+len,y+len*.19);ctx.stroke();
   }
   ctx.restore();
   // Ripples and tiny foam glints at each waterfall landing.
   for(const [cx,cy,rx,ry,points] of [
     [174,558,83,22,[[88,548],[143,542],[221,545],[254,562],[240,581],[185,591],[114,582]]],
     [252,741,94,24,[[170,726],[218,722],[300,716],[344,735],[360,756],[317,771],[243,766],[190,753]]]
   ]){
     ctx.save();clip(points);
     for(let i=0;i<4;i++){
       const q=(time*.72+i/4)%1;
       ctx.strokeStyle="rgba(255,218,170,"+(.5*(1-q))+")";ctx.lineWidth=1.5;
       ctx.beginPath();ctx.ellipse(cx,cy,10+q*rx,3+q*ry,0,0,Math.PI*2);ctx.stroke();
     }
     for(let i=0;i<9;i++){
       const q=(time*1.2+h(i+700))%1;
       ctx.fillStyle="rgba(255,235,201,"+(.42*(1-q))+")";
       ctx.beginPath();ctx.arc(cx+(h(i+800)-.5)*72*(.5+q),cy-5-Math.sin(q*Math.PI)*13,1+h(i+900)*1.8,0,Math.PI*2);ctx.fill();
     }
     ctx.restore();
   }
   ctx.restore();
 }

 function drawPanel17Waterfalls(time){
   if(panel!==17||climbing)return;
   ctx.save();ctx.scale(width/1438,height/847);ctx.lineCap="round";
   const clip=points=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();};
   for(const [points,x,y,w,drop,lean] of [
     [[[215,219],[253,215],[278,229],[290,263],[297,379],[239,386],[235,329],[228,268]],219,219,58,166,20],
     [[[139,338],[176,333],[198,344],[208,370],[217,428],[165,435],[158,385],[150,355]],143,338,55,97,16]
   ]){
     ctx.save();clip(points);
     for(let i=0;i<19;i++){
       const q=(time*(.65+ambientHash(i+41)*.4)+ambientHash(i+81))%1;
       const px=x+ambientHash(i+21)*w+q*lean,py=y+q*drop;
       ctx.strokeStyle="rgba(255,204,139,"+(.13+.25*Math.sin(q*Math.PI))+")";
       ctx.lineWidth=1.3+ambientHash(i+61)*2;
       ctx.beginPath();ctx.moveTo(px,py);ctx.quadraticCurveTo(px+1,py+10,px+3,py+22);ctx.stroke();
     }
     ctx.restore();
   }
   ctx.save();clip([[100,436],[143,423],[166,414],[215,417],[230,391],[270,385],[309,385],[346,396],[366,414],[380,434],[393,443],[371,465],[333,477],[282,487],[239,475],[190,477],[153,465],[119,452]]);
   for(const [cx,cy,rx,ry] of [[269,392,79,22],[189,438,83,25]]){
     for(let i=0;i<4;i++){
       const q=(time*.72+i/4)%1;
       ctx.strokeStyle="rgba(255,211,155,"+(.48*(1-q))+")";ctx.lineWidth=1.5;
       ctx.beginPath();ctx.ellipse(cx,cy,10+q*rx,3+q*ry,0,0,Math.PI*2);ctx.stroke();
     }
     for(let i=0;i<8;i++){
       const q=(time*1.2+ambientHash(i+700))%1;
       ctx.fillStyle="rgba(255,235,201,"+(.4*(1-q))+")";
       ctx.beginPath();ctx.arc(cx+(ambientHash(i+800)-.5)*60*(.5+q),cy-4-Math.sin(q*Math.PI)*10,1+ambientHash(i+900)*1.5,0,Math.PI*2);ctx.fill();
     }
   }
   ctx.restore();ctx.restore();
 }

 function drawPanel02Effects(time){
   if((panel!==2&&panel!==14&&panel!==15)||climbing)return;
   ctx.save();ctx.scale(width/1439,height/845);ctx.lineCap="round";
   for(const [i,x,y] of (panel===15?[[0,351,82],[1,484,37],[2,483,116],[3,602,101],[4,629,159],[5,733,94],[6,884,87],[7,867,234],[8,1092,270],[9,1217,250],[10,977,350],[11,1172,389],[12,1414,299],[13,1310,137]]:(panel===14?[[0,34,225],[1,426,122],[2,573,155]]:[[0,10,174],[1,148,167],[2,221,126],[3,296,130]]))){
     const pulse=.82+.12*Math.sin(time*2.3+i*1.7)+.06*Math.sin(time*5.7+i);
     const radius=57;
     const glow=ctx.createRadialGradient(x,y,3,x,y,radius);
     glow.addColorStop(0,"rgba(255,244,158,"+(.46*pulse)+")");
     glow.addColorStop(.32,"rgba(255,198,67,"+(.26*pulse)+")");
     glow.addColorStop(1,"rgba(255,185,45,0)");
     ctx.fillStyle=glow;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
   }
   const clip=points=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();};
   ctx.save();clip([[58,459],[89,452],[125,453],[149,466],[163,490],[178,535],[111,547],[99,510],[87,480]]);
   for(let i=0;i<19;i++){
     const q=(time*(.65+ambientHash(i+41)*.4)+ambientHash(i+81))%1;
     const x=65+ambientHash(i+21)*79+q*24,y=455+q*91;
     ctx.strokeStyle="rgba(255,204,139,"+(.13+.25*Math.sin(q*Math.PI))+")";
     ctx.lineWidth=1.3+ambientHash(i+61)*2;
     ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+3,y+10,x+5,y+22);ctx.stroke();
   }
   ctx.restore();
   ctx.save();clip([[90,550],[118,530],[165,524],[199,521],[233,532],[268,545],[290,565],[318,580],[318,599],[355,620],[393,635],[430,649],[458,673],[497,690],[508,706],[501,775],[468,769],[438,747],[402,729],[373,714],[337,698],[306,680],[279,662],[248,647],[214,624],[179,608],[147,589],[120,570]]);
   for(let i=0;i<24;i++){
     const q=(time*(.08+ambientHash(i+400)*.05)+ambientHash(i+100))%1;
     const x=120+q*390,y=549+q*193+(ambientHash(i+200)-.5)*78;
     const len=12+ambientHash(i+500)*27;
     ctx.strokeStyle="rgba(255,193,122,"+(Math.sin(q*Math.PI)*(.12+ambientHash(i+300)*.22))+")";
     ctx.lineWidth=1+ambientHash(i+600)*1.5;
     ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+len*.6,y+2,x+len,y+len*.45);ctx.stroke();
   }
   for(const [cx,cy,rx,ry] of [[146,545,76,23],[290,640,44,15]]){
     for(let i=0;i<4;i++){
       const q=(time*.72+i/4)%1;
       ctx.strokeStyle="rgba(255,211,155,"+(.48*(1-q))+")";ctx.lineWidth=1.5;
       ctx.beginPath();ctx.ellipse(cx,cy,9+q*rx,3+q*ry,0,0,Math.PI*2);ctx.stroke();
     }
   }
   ctx.restore();ctx.restore();
 }

 const monsterFrames={};let monsterReady=false,scene=null;
 async function loadMonster(){
    const response = await fetch("assets/monster/team2_monster_sprites_v1.zip");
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

   for(const dir of ["up","down","left","right"]){
     monsterFrames[dir]={};
     for(const [action,count] of [["walk",4],["attack",4],["hurt",3],["defeat",2]]){
       monsterFrames[dir][action]=await Promise.all(Array.from({length:count},(_,i)=>{
         const suffix=dir+"/"+action+"_"+String(i+1).padStart(2,"0")+".png";
         const name=[...files.keys()].find(n=>n.toLowerCase().endsWith(suffix));
         return unpack(name||suffix);
       }));
     }
   }monsterReady=true;
 }
 loadMonster().catch(e=>console.error("Monster sprites:",e));
 function beginKidnap(){
   if(scene||state.encounters.kidnapped)return;
   keys.clear();closePopup();scene={phase:"shout",t:0,x:810,y:1100,dir:"up",carry:false};
 }
 function scenePhase(phase){scene.phase=phase;scene.t=0;}
 function monsterMove(x,y,dt,speed=330){
   const dx=x-scene.x,dy=y-scene.y,d=Math.hypot(dx,dy);
   if(d<=speed*dt){scene.x=x;scene.y=y;return true;}
   scene.x+=dx/d*speed*dt;scene.y+=dy/d*speed*dt;return false;
 }
 function updateKidnap(dt){
   const m=scene;keys.clear();walking=false;
   if(!monsterReady)return;
   m.t+=dt;
   if(m.phase==="shout"){if(m.t>=2.8)scenePhase("approach");}
   else if(m.phase==="approach"){if(monsterMove(hero.x,hero.y+95,dt)){facing="down";scenePhase("grab");}}
   else if(m.phase==="grab"){if(m.t>=.65){m.dir="down";m.carry=true;scenePhase("leave6");}}
   else if(m.phase==="leave6"){if(monsterMove(810,1100,dt)){panel=11;m.x=810;m.y=-25;scenePhase("enter11");}}
   else if(m.phase==="enter11"){if(monsterMove(810,245,dt))scenePhase("bend11");}
   else if(m.phase==="bend11"){m.dir="left";if(monsterMove(260,445,dt)){m.dir="down";scenePhase("drop");}}
   else if(m.phase==="drop"){m.carry=false;hero.x=260;hero.y=485;facing="down";scenePhase("promise");}
   else if(m.phase==="promise"){if(m.t>=2.8)scenePhase("leave11a");}
   else if(m.phase==="leave11a"){if(monsterMove(290,590,dt)){m.dir="right";scenePhase("leave11b");}}
   else if(m.phase==="leave11b"){if(monsterMove(800,745,dt)){m.dir="down";scenePhase("leave11c");}}
   else if(m.phase==="leave11c"){if(monsterMove(820,1120,dt)){state.encounters.kidnapped=true;delete links[11].top;scene=null;keys.clear();}}
 }
 const bubbleArt={normal:new Image(),shout:new Image()};
 bubbleArt.normal.src="assets/items/team2_speech_bubble.png";
 bubbleArt.shout.src="assets/items/team2_speech_bubble_shout.png";
 const comicFontLink=document.createElement("link");
 comicFontLink.rel="stylesheet";comicFontLink.href="https://fonts.googleapis.com/css2?family=Comic+Neue:wght@700&display=swap";document.head.append(comicFontLink);
 function comicBubble(words,x,y,tailX,tailY){
   ctx.save();ctx.font='700 32px "Comic Neue", "Comic Sans MS", cursive';
   const im=bubbleArt[(words==="FLUFFY PET!"||words==="HEY!"||words==="I'M HANGRY! FEED ME!"||words==="TO ATTENTION, SOLDIER!")?"shout":"normal"];
   const lines=[];let line="";
   for(const word of words.split(" ")){const next=line?line+" "+word:word;if(line&&ctx.measureText(next).width>490){lines.push(line);line=word;}else line=next;}if(line)lines.push(line);
   const shout=words==="FLUFFY PET!"||words==="HEY!"||words==="I'M HANGRY! FEED ME!"||words==="TO ATTENTION, SOLDIER!";
   const w=Math.max(240,Math.max(...lines.map(l=>ctx.measureText(l).width))/(shout?0.58:0.66)+24),h=Math.max(shout?130:112,lines.length*36+84);
   const left=Math.max(12,Math.min(width-w-12,tailX-w/2)),top=Math.max(8,Math.min(height-h-22,tailY-h));
   if(im.complete&&im.naturalWidth){ctx.imageSmoothingEnabled=true;ctx.drawImage(im,left,top,w,h);}
   else{ctx.fillStyle="#fffaf1";ctx.strokeStyle="#503329";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(left+w*.45,top+h*.72);ctx.lineTo(left+w*.5,top+h);ctx.lineTo(left+w*.58,top+h*.72);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.roundRect(left,top,w,h*.78,24);ctx.fill();ctx.stroke();}
   ctx.fillStyle="#38251e";ctx.textAlign="center";ctx.textBaseline="middle";
   lines.forEach((l,i)=>ctx.fillText(l,left+w/2,top+h*(shout?.46:.43)+(i-(lines.length-1)/2)*36));
   ctx.restore();
 }
 function drawKidnap(){
   const m=scene;if(!m)return;
   if(m.phase==="shout"){comicBubble("FLUFFY PET!",810,790,810,970);return;}
   if(!monsterReady)return;
   const action=m.phase==="grab"?"attack":"walk",frames=monsterFrames[m.dir][action];
   const moving=!["grab","promise","drop"].includes(m.phase);
   const img=frames[action==="attack"?Math.min(3,Math.floor(m.t*6)):moving?Math.floor(m.t*7)%4:0];
   const scale=1.05;ctx.save();ctx.imageSmoothingEnabled=true;
   ctx.drawImage(img,m.x-96*scale,m.y-208*scale,192*scale,224*scale);
   if(m.carry){ctx.save();ctx.translate(m.x+(m.dir==="left"?-43:43),m.y-51+Math.sin(m.t*14)*2);ctx.scale(.78,.78);drawPixelCat();ctx.restore();}
   ctx.restore();
   if(m.phase==="promise")comicBubble("I come back for you, keep you forever!",m.x+230,m.y-300,m.x+30,m.y-195);
 }

 const hidingCat={panel:16,name:"Frightened Cat",x:435,y:405,range:145,shape:oval(435,405,24,34),description:"A nervous black cat peeks out from beside the hollow chocolate roll.",dialogue:["You escaped the Candy Monster?! I hid inside this chocolate roll when I heard him coming.","Cats have been disappearing all over Candyland. Every time that monster shows up, another cat goes missing.","We never see them again! Please be careful."]};
 objects.push(hidingCat);footprints[16].push(oval(435,425,20,12));
 function drawHidingCat(){
   if(panel!==16||!catAssetsReady)return;
   const previous=[selectedCat,facing,walking];
   ctx.save();ctx.translate(hidingCat.x,hidingCat.y);selectedCat="black";facing="down";walking=false;drawPixelCat();[selectedCat,facing,walking]=previous;ctx.restore();
 }

 const heightsCat={panel:21,name:"Nervous Cat",x:485,y:390,range:155,shape:oval(485,390,24,34),description:"A gray tabby looks worried about the journey ahead.",dialogue:["Are you heading to the Rock Candy Wall? You're not going to try climbing it, are you?","I couldn't do it. I'm afraid of heights!"]};
 objects.push(heightsCat);footprints[21].push(oval(485,410,20,12));
 function drawHeightsCat(){
   if(panel!==21||!catAssetsReady)return;
   const previous=[selectedCat,facing,walking];
   ctx.save();ctx.translate(heightsCat.x,heightsCat.y);selectedCat="gray_tabby";facing="right";walking=false;drawPixelCat();[selectedCat,facing,walking]=previous;ctx.restore();
 }
 const licoriceCat={panel:7,name:"Picky Cat",x:460,y:405,range:155,shape:oval(460,405,24,34),description:"A frustrated cat eyes the giant licorice vines.",dialogue:s=>s.world.vinesEaten?["You actually ate those things? Yuck! Well, thanks!"]:["I was supposed to meet my buddy at the foot of the Rock Candy Wall.","But these giant licorice vines sprouted up right after the Candy Monster came by!","I'd chew through them myself, but I HATE licorice! Almost as much as I hate taking a bath!"]};
 objects.push(licoriceCat);footprints[7].push(oval(460,425,20,12));
 function drawLicoriceCat(){
   if(panel!==7||!catAssetsReady)return;
   const previous=[selectedCat,facing,walking];
   ctx.save();ctx.translate(licoriceCat.x,licoriceCat.y);selectedCat="tuxedo";facing="right";walking=false;drawPixelCat();[selectedCat,facing,walking]=previous;ctx.restore();
 }
 const warningCat={panel:19,name:"Concerned Cat",x:1190,y:282,range:170,shape:oval(1190,282,24,34),description:"A concerned gray tabby keeps a watchful eye on the path ahead.",dialogue:["Watch out! The bunny up ahead is HANGRY! You know, hungry AND angry!","I wouldn't try talking to him until you've found something to feed him.","Maybe there's something further along that could help. Good luck!"]};
 objects.push(warningCat);footprints[19].push(oval(1190,302,20,12));
 function drawWarningCat(){
   if(panel!==19||!catAssetsReady)return;
   const previous=[selectedCat,facing,walking];
   ctx.save();ctx.translate(warningCat.x,warningCat.y);selectedCat="gray_tabby";facing="left";walking=false;drawPixelCat();[selectedCat,facing,walking]=previous;ctx.restore();
 }

 const bunnyFrames={};let bunnyReady=false;
 const bunny={x:395,y:270,dir:"down",mode:"idle",t:0};
 async function loadBunny(){
    const response = await fetch("assets/animals/team2_snickers_bunny_sprites_v1.zip");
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

   for(const dir of ["up","down","left","right"]){
     const aliases=dir==="up"?["up","back"]:dir==="down"?["down","front","forward"]:[dir];
     const names=[...files.keys()].filter(n=>n.toLowerCase().endsWith(".png")&&aliases.some(d=>new RegExp("(^|[/_-])"+d+"([/_-]|\\.)","i").test(n)));
     const walks=names.filter(n=>/walk/i.test(n)).sort();const chosen=walks.length?walks:names.sort();
     if(!chosen.length)throw Error("Missing bunny direction "+dir);
     bunnyFrames[dir]=await Promise.all(chosen.map(unpack));
   }bunnyReady=true;
 }

 loadBunny().catch(e=>console.error("Bunny sprites:",e));
 const bunnyObject={panel:14,name:"Snickers Bunny",canTalk:s=>s.world.bunnyFed&&bunny.mode!=="eating",get x(){return bunny.x;},get y(){return bunny.y;},range:220,shape:()=>oval(bunny.x,bunny.y-40,40,55),visible:()=>bunnyReady,description:s=>s.world.bunnyFed?"A much happier bunny.":"A very hangry bunny!",dialogue:s=>s.world.bunnyFed?"Ahhh! That's much better. Thank you!":"I'M HANGRY! FEED ME!",actions:[]};
 objects.push(bunnyObject);

 const launcherFrames={},dogFrames={};let dogReady=false;
 const ammoArt=new Image();ammoArt.src="assets/items/team2_snickers_ammo.png";
 async function loadItemArchive(urlPath){
    const response = await fetch(urlPath);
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

 return {files,unpack};
 }

 async function loadCampArt(){
   const z=await loadItemArchive("assets/items/team2_candy_launcher_sprites.zip");
   for(const dir of ["up","down","left","right"])launcherFrames[dir]=await z.unpack("team2_candy_launcher_"+dir+".png");
 }
 async function loadDog(){
   const z=await loadItemArchive("assets/animals/team2_twix_dog_sprites_v1.zip");
   const names=[...z.files.keys()].filter(n=>/\.png$/i.test(n)&&!n.includes("__MACOSX"));
   const happy=names.filter(n=>/happy/i.test(n));const pool=happy.length?happy:names;
   for(const dir of ["up","down","left","right"]){
     const aliases=dir==="up"?["up","back"]:dir==="down"?["down","front","forward"]:[dir];
     const matches=pool.filter(n=>aliases.some(d=>new RegExp("(^|[/_-])"+d+"([/_-]|\\.)","i").test(n)));
     const chosen=matches.find(n=>/idle/i.test(n))||matches.find(n=>/walk/i.test(n))||matches[0]||pool[0];
     if(!chosen)throw Error("Missing Twix Dog sprite");dogFrames[dir]=await z.unpack(chosen);
   }dogReady=true;
 }
 loadCampArt().catch(e=>console.error("Launcher art:",e));loadDog().catch(e=>console.error("Twix Dog:",e));
 function campQuest(){if(state.world.bunnyFed)return;state.quest=!state.world.launcher?"Get Candy Launcher":!state.world.ammoFound?"Find Snickers Ammo":!state.world.launcherLoaded?"Load Candy Launcher":"Feed Snickers Bunny";}
 const twixDog={panel:15,name:"Twix Dog",x:1080,y:405,range:180,shape:oval(1080,365,38,48),visible:()=>dogReady,description:"A cheerful military commander who looks ready for action!",dialogue:s=>{campQuest();return ["AT EASE, SOLDIER! Having trouble with that hangry bunny, are we?","What you need is my latest invention, the CANDY LAUNCHER! You'll find it over by my blueprint table.","But a launcher without ammo is about as useful as a chocolate teapot! Grab some Snickers Ammo from my supply crates.","Load up that launcher and give that bunny a taste of sweet victory! DISMISSED!"];}};
 objects.push(twixDog);footprints[15].push(oval(1080,405,28,15));
 function drawCampSprite(im,x,y,size){if(!im||!im.complete||!im.naturalWidth)return;const k=size/Math.max(im.naturalWidth,im.naturalHeight);ctx.drawImage(im,x-im.naturalWidth*k/2,y-im.naturalHeight*k,im.naturalWidth*k,im.naturalHeight*k);}
 function drawCamp(){if(panel!==15)return;if(dogReady)drawCampSprite(dogFrames.down,1080,405,90);if(launcherObject.visible(state))drawCampSprite(launcherFrames.right,565,885,76);}
 const launcherObject={panel:15,name:"Candy Launcher",x:565,y:885,range:165,shape:oval(565,850,45,38),visible:s=>!s.world.launcher,description:"A launcher designed to fire candy.",actions:[{label:"TAKE",primary:true,run:s=>{s.world.launcher=true;s.inventory.push("Candy Launcher");campQuest();closePopup();}}]};
 const snickersObject={panel:15,name:"Supply Crates",x:550,y:320,range:175,shape:polygon([[495,235],[570,225],[625,275],[625,340],[505,345],[495,305]]),description:"Twix Dog's military supply crates.",actions:[{label:"SEARCH",primary:true,when:s=>!s.world.ammoFound,run:s=>{s.world.ammoFound=true;s.inventory.push("Snickers Ammo");campQuest();return "YOU GOT\nSNICKERS AMMO!";}}]};
 objects.push(launcherObject,snickersObject);
 function loadCandyLauncher(){if(!state.world.launcher||!state.world.ammoFound||state.world.launcherLoaded||state.world.bunnyFed)return;state.world.launcherLoaded=true;state.inventory=state.inventory.filter(i=>i!=="Snickers Ammo"&&i!=="Candy Launcher");state.inventory.push("Candy Launcher (Loaded)");campQuest();refreshUI();closePopup();}
 el("t2inventory").style.pointerEvents="auto";el("t2inventory").addEventListener("click",()=>{if(!state.world.launcher||!state.world.ammoFound||state.world.launcherLoaded||state.world.bunnyFed)return;keys.clear();overlay.hidden=false;el("t2title").textContent="Candy Launcher";el("t2copy").textContent="";const im=ammoArt.cloneNode();im.style.cssText="display:block;width:80px;height:80px;object-fit:contain;margin:8px auto";el("t2copy").append(im);const actions=el("t2actions");actions.replaceChildren();const btn=document.createElement("button");btn.className="primary";btn.textContent="LOAD CANDY LAUNCHER";btn.onclick=loadCandyLauncher;actions.append(btn);});

 let candyShot=null,shotCooldown=0;
 const aimVectors={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
 function canFireCandy(){return panel===14&&bunnyReady&&state.world.launcherLoaded&&!state.world.bunnyFed&&!scene&&!climbing&&overlay.hidden&&!catScreen.isConnected;}
 function fireCandy(){if(!canFireCandy()||candyShot||shotCooldown>0)return;const [dx,dy]=aimVectors[facing]||aimVectors.down;candyShot={x:hero.x+dx*30,y:hero.y-10+dy*30,dx,dy,t:0};shotCooldown=.25;}
 function updateCandyShot(dt){
   shotCooldown=Math.max(0,shotCooldown-dt);
   if(panel!==14){candyShot=null;return;}
   if(bunny.mode==="eating"){bunny.t+=dt;if(bunny.t>=1.6){bunny.mode="fed";bunny.t=0;}return;}
   if(!candyShot)return;const p=candyShot;p.t+=dt;
   const steps=Math.max(1,Math.ceil(720*dt/10));
   for(let i=0;i<steps;i++){p.x+=p.dx*720*dt/steps;p.y+=p.dy*720*dt/steps;
     if(Math.hypot(p.x-bunny.x,p.y-(bunny.y-40))<48){
       candyShot=null;state.world.bunnyFed=true;state.world.launcherLoaded=false;bunny.mode="eating";bunny.t=0;
       state.inventory=state.inventory.filter(i=>i!=="Snickers Ammo"&&i!=="Candy Launcher (Loaded)");state.inventory.push("Candy Launcher");state.quest="";refreshUI();return;
     }
   }
   if(p.t>1.5||p.x<0||p.x>width||p.y<0||p.y>height)candyShot=null;
 }
 function drawCandyCombat(){
   if(panel!==14)return;
   if(state.world.launcherLoaded&&!state.world.bunnyFed){const [dx,dy]=aimVectors[facing]||aimVectors.down;drawCampSprite(launcherFrames[facing],hero.x+dx*24,hero.y+dy*18+10,52);}
   if(candyShot){const p=candyShot;ctx.save();ctx.strokeStyle="rgba(255,213,118,.8)";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(p.x-p.dx*24,p.y-p.dy*24);ctx.lineTo(p.x,p.y);ctx.stroke();if(ammoArt.complete&&ammoArt.naturalWidth)drawCampSprite(ammoArt,p.x,p.y+12,30);else{ctx.fillStyle="#86451e";ctx.fillRect(p.x-10,p.y-7,20,14);}ctx.restore();}
   if(bunny.mode==="eating"){drawCampSprite(ammoArt,bunny.x+20,bunny.y-35,32);for(let i=0;i<5;i++){const a=i*1.26+bunny.t*3;ctx.fillStyle="#e6a64a";ctx.beginPath();ctx.arc(bunny.x+Math.cos(a)*35,bunny.y-50+Math.sin(a)*22,3,0,Math.PI*2);ctx.fill();}}
 }
 function updateBunny(dt){
   if(panel!==14){if(bunny.mode==="eating")bunny.mode="fed";if(!state.world.bunnyFed){bunny.mode="idle";bunny.x=395;bunny.y=270;bunny.t=0;bunny.dir="down";}return;}
   if(!bunnyReady||state.world.bunnyFed)return;
   if(bunny.mode==="idle"&&hero.y<510){bunny.mode="shout";bunny.t=0;if(!state.world.launcherLoaded)campQuest();refreshUI();}
   bunny.t+=dt;
   if(bunny.mode==="shout"&&bunny.t>=2.8){bunny.mode="chase";bunny.y=415;bunny.x=480;}
   if(bunny.mode!=="chase")return;
   const dx=hero.x-bunny.x,dy=hero.y-bunny.y,d=Math.hypot(dx,dy);
   if(d<55){closePopup();panel=19;hero.x=850;hero.y=480;keys.clear();bunny.mode="idle";bunny.x=395;bunny.y=270;return;}
   bunny.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");
   bunny.x+=dx/d*290*dt;bunny.y+=dy/d*290*dt;
 }
 function drawBunny(){
   if(panel===14&&bunnyReady){const frames=bunnyFrames[bunny.dir],im=frames[bunny.mode==="chase"?Math.floor(bunny.t*7)%frames.length:0];const scale=110/Math.max(im.naturalWidth,im.naturalHeight),w=im.naturalWidth*scale,h=im.naturalHeight*scale;ctx.drawImage(im,bunny.x-w/2,bunny.y-h,w,h);if(bunny.mode==="shout")comicBubble("I'M HANGRY! FEED ME!",bunny.x,bunny.y-180,bunny.x,bunny.y-105);}
   drawCamp();
 }
 let lastDrawnPanel=0,hidingCatCallUntil=0;
 function draw(){
   if(panel!==lastDrawnPanel){lastDrawnPanel=panel;hidingCatCallUntil=((panel===16&&!state.world.hidingCatCalled)||panel===19||panel===2||panel===15)?performance.now()+2800:0;if(panel===16)state.world.hidingCatCalled=true;}
   const img=panel===7&&state.world.vinesEaten?unlocked7:backgrounds[panel];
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
   if(img.complete&&img.naturalWidth){const time=performance.now()/1000;drawOutdoorAmbient(time);drawCandyLights(time);drawChocolateWaterfall(time);drawPinkWaterfall(time);drawChocolateRiver(time);drawPanel17Waterfalls(time);drawPanel02Effects(time);}
   drawHidingCat();drawHeightsCat();drawLicoriceCat();drawWarningCat();drawPawVendor();drawBunny();if(!scene?.carry)drawHero();drawCandyCombat();if(scene)drawKidnap();else if(!climbing)highlights();
   if(panel===2&&performance.now()<hidingCatCallUntil&&!state.world.powerPaws)comicBubble("Psst! Wanna jump higher?",550,160,550,265);
   if(panel===15&&dogReady&&performance.now()<hidingCatCallUntil)comicBubble("TO ATTENTION, SOLDIER!",1080,230,1080,315);
   if(panel===19&&performance.now()<hidingCatCallUntil)comicBubble("HEY!",warningCat.x,warningCat.y-125,warningCat.x,warningCat.y-43);
   if(panel===16&&performance.now()<hidingCatCallUntil)comicBubble("Hey! Over Here!",hidingCat.x,hidingCat.y-125,hidingCat.x,hidingCat.y-43);
 }
 function move(dx,dy){
   let x=hero.x+dx,y=hero.y+dy;
   const dir=x<radius?"left":x>width-radius?"right":y<radius?"top":y>height-radius?"bottom":null;
   if(dir){
     const aligned=(dir==="left"||dir==="right")?(panel===15&&dir==="left"?y>=380&&y<=510:panel===14&&dir==="right"?y>=365&&y<=490:panel===21&&dir==="right"?y>=310&&y<=450:Math.abs(y-480)<=half-radius):(panel===25&&dir==="top"?x>=760&&x<=870:panel===20?(dir==="top"?x>=710&&x<=860:x>=665&&x<=930):panel===15&&dir==="bottom"?x>=650&&x<=920:panel===14&&dir==="bottom"?x>=590&&x<=830:panel===19?(dir==="top"?x>=850&&x<=1010:x>=540&&x<=865):panel===24&&dir==="top"?x>=730&&x<=980:panel===2&&dir==="bottom"?x>=620&&x<=950:panel===1&&dir==="bottom"?x>=610&&x<=930:panel===6&&dir==="top"?x>=665&&x<=980:panel===6&&dir==="bottom"?x>=665&&x<=960:panel===11&&dir==="top"?x>=680&&x<=955:panel===11&&dir==="bottom"?x>=640&&x<=950:panel===16&&dir==="top"?x>=680&&x<=945:panel===16&&dir==="bottom"?x>=620&&x<=900:panel===21&&dir==="top"?x>=670&&x<=885:panel===17? (dir==="top"?x>=795&&x<=970:x>=490&&x<=960):panel===12?(dir==="top"?x>=790&&x<=980:x>=640&&x<=1040):panel===7?(dir==="top"?x>=700&&x<=990:x>=500&&x<=850):Math.abs(x-816)<=half-radius);
     if(aligned&&links[panel][dir]&&!(panel===2&&dir==="right")&&!(panel===7&&dir==="top"&&!state.world.vinesEaten)){
       panel=links[panel][dir];
       hero.x=dir==="left"?width-radius-48:dir==="right"?radius+48:x;
       hero.y=dir==="top"?height-radius-48:dir==="bottom"?radius+48:y;
       if(panel===25&&dir==="bottom")hero.x=Math.max(770,Math.min(860,hero.x));
       if(panel===20)hero.x=Math.max(dir==="bottom"?710:665,Math.min(dir==="bottom"?860:930,hero.x));
       if(panel===15&&dir==="right")hero.y=Math.max(380,Math.min(510,hero.y));
       if(panel===15&&dir==="bottom")hero.x=Math.max(650,Math.min(920,hero.x));
       if(panel===14&&dir==="top")hero.x=Math.max(600,Math.min(820,hero.x));
       if(panel===14&&dir==="left")hero.y=Math.max(365,Math.min(490,hero.y));
       if(panel===19)hero.x=Math.max(dir==="top"?550:850,Math.min(dir==="top"?865:1010,hero.x));
       if(panel===24&&dir==="right"){hero.x=350;hero.y=480;}
       if(panel===24&&dir==="bottom")hero.x=Math.max(740,Math.min(980,hero.x));
       if(panel===2&&dir==="top")hero.x=Math.max(620,Math.min(950,hero.x));
       if(panel===1&&dir==="top")hero.x=Math.max(610,Math.min(930,hero.x));
       if(panel===6&&dir==="bottom")hero.x=Math.max(665,Math.min(930,hero.x));
       if(panel===11)hero.x=Math.max(680,Math.min(955,hero.x));
       if(panel===16)hero.x=Math.max(dir==="bottom"?700:630,Math.min(dir==="bottom"?945:925,hero.x));
       if(panel===21&&dir==="bottom")hero.x=Math.max(690,Math.min(880,hero.x));
       if(panel===21&&dir==="left")hero.y=Math.max(315,Math.min(445,hero.y));
       if(panel===22&&dir==="right")hero.y=Math.max(380,Math.min(580,hero.y));
       if(panel===17)hero.x=Math.max(dir==="top"?520:800,Math.min(dir==="top"?950:970,hero.x));
       if(panel===12)hero.x=Math.max(dir==="top"?650:800,Math.min(dir==="top"?1030:980,hero.x));
       if(panel===7)hero.x=Math.max(dir==="top"?510:710,Math.min(dir==="top"?840:980,hero.x));
       if(panel===6&&dir==='bottom')beginKidnap();
       return;
     }
   }
   x=Math.max(radius,Math.min(width-radius,x));y=Math.max(radius,Math.min(height-radius,y));
   if(!blocked(x,hero.y))hero.x=x;
   if(!blocked(hero.x,y))hero.y=y;
 }
 function update(now){
   const dt=Math.min((now-lastTime)/1000,.04);lastTime=now;
   let dx=Number(keys.has("ArrowRight")||keys.has("d"))-Number(keys.has("ArrowLeft")||keys.has("a"));
   let dy=Number(keys.has("ArrowDown")||keys.has("s"))-Number(keys.has("ArrowUp")||keys.has("w"));

   const len=Math.hypot(dx,dy);walking=!!len&&overlay.hidden&&!catScreen.isConnected&&!scene;if(walking){facing=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");walkTime+=dt;}if(catScreen.isConnected||!overlay.hidden){}else if(scene)updateKidnap(dt);else if(climbing)climbStep(dt);else if(len)move(dx/len*hero.speed*dt,dy/len*hero.speed*dt);
   if(!scene&&!climbing&&overlay.hidden&&!catScreen.isConnected){updateCandyShot(dt);updateBunny(dt);}
   if(!climbing)el("t2controls").innerHTML='<span class="t2label">CONTROLS</span>Move: WASD / Arrow Keys'+(canFireCandy()?" · Fire: Mouse / SPACE":"");
   draw();requestAnimationFrame(update);
 }

 canvas.addEventListener("pointerdown",e=>{if((e.button===0||e.button===2)&&canFireCandy()){e.preventDefault();fireCandy();return;}if(e.button===0&&!climbing&&!scene)select(e);});
 canvas.addEventListener("contextmenu",e=>{if(canFireCandy())e.preventDefault();});


 window.addEventListener("resize",resize);
 window.addEventListener("keydown",e=>{if(catScreen.isConnected||scene)return;if(!overlay.hidden){if(e.key==="Escape")closePopup();return;}if(e.key===" "&&canFireCandy()){e.preventDefault();if(!e.repeat)fireCandy();return;}keys.add(e.key.length===1?e.key.toLowerCase():e.key);if(e.key.startsWith("Arrow")||e.key===" ")e.preventDefault();});
 window.addEventListener("keyup",e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
 window.addEventListener("blur",()=>{keys.clear();});
 // Development-only console navigation, including the kidnapping panel.
 window.team2Debug={go(p){if(!links[p])return false;closePopup();scene=null;kidnapAt=0;if(climbSurfaces[p]){startClimb(p);draw();return true;}stopClimb();panel=p;hero.x=p===7?600:816;hero.y=480;draw();return true;},kidnap(){if(panel!==6)return false;state.encounters.kidnapped=false;links[11].top=6;beginKidnap();return true;},get panel(){return panel;},links,state,objects,refreshUI};

 const debug=document.createElement("div");
 debug.id="debug-nav";debug.style.cssText="position:absolute;right:12px;bottom:12px;z-index:12;font:700 12px system-ui,sans-serif;color:#385342";
 debug.innerHTML='<button id="debug-toggle" type="button" aria-expanded="false" aria-controls="debug-menu">Debug</button><div id="debug-menu" hidden><label for="debug-panel">Teleport to panel</label><select id="debug-panel" aria-label="Jump to panel"></select><button id="debug-go" type="button">GO</button><div id="build-commit">Commit: checking…</div></div>';
 stage.append(debug);
 const debugStyle=document.createElement("style");debugStyle.textContent=`
 #debug-toggle{padding:9px 14px;border:2px solid #d9c69c;border-radius:12px;background:#fff9e9ee;color:#385342;font:inherit;cursor:pointer;box-shadow:0 3px 12px #20392b45}
 #debug-menu{position:absolute;right:0;bottom:calc(100% + 8px);width:185px;padding:12px;background:#fff9e9;border:2px solid #d9c69c;border-radius:12px;box-shadow:0 4px 16px #20392b65}
 #debug-menu[hidden]{display:none}#debug-menu label{display:block;margin-bottom:5px}
 #debug-panel{width:100%;font:inherit;padding:6px;border:1px solid #b8b09a;border-radius:7px;background:white;color:#243c2e}
 #debug-go{margin-top:8px;width:100%;font:inherit;padding:7px;border:0;border-radius:7px;background:#358b5d;color:white;cursor:pointer}
 #build-commit{margin-top:10px;padding-top:9px;border-top:1px solid #d9c69c;font:600 11px system-ui,sans-serif;overflow-wrap:anywhere}
 `;document.head.append(debugStyle);
 const debugToggle=el("debug-toggle"),debugMenu=el("debug-menu"),debugPanel=el("debug-panel");
 for(const p of [...route].sort((a,b)=>a-b)){const option=document.createElement("option");option.value=p;option.textContent="Panel "+String(p).padStart(2,"0");debugPanel.append(option);}
 function closeDebug(){debugMenu.hidden=true;debugToggle.setAttribute("aria-expanded","false");}
 debugToggle.onclick=()=>{if(!debugMenu.hidden){closeDebug();return;}debugPanel.value=String(panel);debugMenu.hidden=false;debugToggle.setAttribute("aria-expanded","true");};
 el("debug-go").onclick=()=>{window.team2Debug.go(Number(debugPanel.value));keys.clear();closeDebug();debugToggle.focus();};
 document.addEventListener("pointerdown",e=>{if(!debug.contains(e.target))closeDebug();});
 debug.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Escape"){closeDebug();debugToggle.focus();}});
 async function latestCommit(){try{const response=await fetch("https://api.github.com/repos/clarkwyatt/prototypes/commits?sha=main&per_page=1",{cache:"no-store"});if(!response.ok)throw Error("HTTP "+response.status);const commits=await response.json();el("build-commit").textContent=commits[0]?.sha?"Commit: "+commits[0].sha.slice(0,7):"Commit: unavailable";}catch(e){el("build-commit").textContent="Commit: unavailable";}}
 latestCommit();

 resize();requestAnimationFrame(update);
})();
