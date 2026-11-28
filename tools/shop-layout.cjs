// Static shop shell/furniture authoring, no runtime dependencies.
module.exports=function(){const arms=[],market=[],labels=[];const armsScene=arms,wood='wood',wood2='wood2',wallShop='wallShop',shopWindowMat='shopWindowMat',emDark='emDark';function emBox(g,x,y,z,w,h,d,mat){g.push({x,y,z,w,h,d,mat});}
const marketMat88=c=>c,marketWhite88=0xe4e9e6,marketSteel88=0x687a80,marketGreen88=0x16765d,marketWood88=0xb9874e,marketDark88=0x26373e,marketFloor88=0xbfc6bf;
function mb88(x,y,z,w,h,d,m=marketWhite88){emBox(market,x,y,z,w,h,d,m);}function blockMarket88(){}function marketLabel88(text,w,h,x,y,z,rot=0){labels.push({text,w,h,x,y,z,rot});}
for(let i=0;i<28;i++)emBox(armsScene,-6.75+i*.5,.04,0,.49,.12,10,i%3?wood:wood2);for(const a of [-1,1])emBox(armsScene,a*7,1.8,0,.2,3.6,10,wallShop);emBox(armsScene,0,1.8,-5,14,3.6,.2,wallShop);emBox(armsScene,0,.5,5,14,1,.2,wallShop);emBox(armsScene,0,3.3,5,14,.6,.2,wallShop);for(let i=-5;i<=5;i+=2){emBox(armsScene,i,2,5,1.8,2.4,.12,shopWindowMat);emBox(armsScene,i+1,2,5,.1,2.5,.2,emDark);}emBox(armsScene,0,.6,-3,8,1.2,1,wood2);for(let i=-5;i<=5;i+=2){emBox(armsScene,i,1.5,-4.7,1.6,.12,.5,emDark);emBox(armsScene,i,1.8,-4.7,1,.35,.3,emDark);}
mb88(0,.04,-3,18,.12,16,marketFloor88);mb88(0,3.8,-3,18,.2,16,marketWhite88);
for(const x of [-9,9])mb88(x,1.9,-3,.18,3.8,16);
mb88(0,1.9,-11,18,3.8,.18);for(const x of [-5.4,5.4])mb88(x,1.9,5,7.2,3.8,.18);
const marketStripe88=marketMat88(0xd5a64b);for(const x of [-5.7,-1.8,1.8,5.7]){mb88(x-.43,.105,-4.55,.035,.01,5.7,marketStripe88);mb88(x+.43,.105,-4.55,.035,.01,5.7,marketStripe88);}for(const x of [-8.65,8.65])mb88(x,2.85,-3,.1,.22,16,marketGreen88);
// Gondolas: two-sided access and unobstructed cross aisles.
function shelf88(x,z,w,d,mat=marketSteel88){blockMarket88(x,z,w,d);mb88(x,.23,z,w,.25,d,mat);mb88(x,1.37,z,.09,2.3,d,mat);for(let j=0;j<4;j++){mb88(x,.43+j*.48,z,w,.08,d,marketWhite88);for(const a of [-1,1])mb88(x+a*(w/2-.025),.45+j*.48,z,.04,.12,d,marketGreen88);}for(const a of [-1,1])mb88(x,1.27,z+a*(d/2-.04),w,2.35,.08,mat);}
for(const x of [-3.6,0,3.6])shelf88(x,-4.55,1.1,5.6);
for(const [x,label] of [[-3.6,'BAKERY'],[0,'DRINKS'],[3.6,'PANTRY']])marketLabel88(label,2.3,.52,x,3.05,-1.7);
// Refrigerated wall: milk, yoghurt, sandwiches and burgers only.
blockMarket88(-8.05,-4.55,1.25,5.9);mb88(-8.55,1.45,-4.55,.18,2.65,5.9,marketSteel88);for(let j=0;j<4;j++)mb88(-8.05,.43+j*.48,-4.55,1.25,.09,5.9,marketWhite88);for(const z of [-7.5,-4.55,-1.6])mb88(-8.05,1.4,z,1.25,2.6,.08,marketSteel88);mb88(-8.05,2.65,-4.55,1.25,.18,5.9,marketGreen88);marketLabel88('CHILLED FOOD',3.3,.45,-7.38,2.78,-4.55,Math.PI/2);
// Produce island: raised crates with shallow sloped-looking fronts.
blockMarket88(7.95,-4.55,1.4,5.9);mb88(7.95,.45,-4.55,1.4,.65,5.9,marketWood88);for(const z of [-6.65,-4.55,-2.45]){mb88(7.95,.83,z,1.35,.12,1.8,marketWood88);for(const a of [-1,1])mb88(7.95,.99,z+a*.87,1.35,.25,.06,marketWood88);mb88(8.57,.99,z,.09,.25,1.8,marketWood88);}marketLabel88('FRESH PRODUCE',3.3,.48,7.18,2.35,-4.55,-Math.PI/2);
// Warehouse behind a partition, two wide openings for staff.
for(const [x,w] of [[-7.9,2.2],[0,9],[7.9,2.2]]){mb88(x,1.9,-8.85,w,3.8,.15);blockMarket88(x,-8.85,w,.15);}marketLabel88('STOCKROOM',3,.5,0,2.95,-8.74);
for(const x of [-3,0,3]){mb88(x,.58,-10.25,2.2,.95,.8,marketWood88);blockMarket88(x,-10.25,2.2,.8);for(let k=0;k<3;k++)mb88(x+(k-1)*.65,1.23,-10.25,.6,.35,.65,marketMat88(0xc9a773));}
const marketTills88=[{x:-2.95,z:2.1,clerkX:-5.05,counterX:-4.05},{x:2.95,z:2.1,clerkX:5.05,counterX:4.05}];
for(let i=0;i<2;i++){const t=marketTills88[i];blockMarket88(t.counterX,2.1,1.0,1.9);mb88(t.counterX,.55,2.1,1,1.05,1.9,marketGreen88);mb88(t.counterX,1.11,2.1,1.05,.1,1.95,marketDark88);mb88(t.counterX,1.2,1.4,.84,.12,.48,marketSteel88);mb88(t.counterX,1.42,2.72,.47,.46,.12,marketDark88);mb88(t.counterX,1.25,2.42,.34,.12,.27,marketSteel88);marketLabel88('CHECKOUT '+(i+1),1.8,.48,t.counterX,2.85,2.1);for(let j=0;j<3;j++)mb88(t.x,.107,.95-j*.43,.78,.012,.06,marketStripe88);}
marketLabel88('CORAZON SUPERMARKET',5,.65,0,3.15,4.85,Math.PI);marketLabel88('BASKETS / CARTS',2.4,.45,6.8,2.5,4.7,Math.PI);

// Continuous floor, closed entrance panel and lintel; interaction teleports at the existing exit zone.
for(let i=0;i<28;i++)arms[i].w=.5;
const armsClean=arms.filter(p=>Math.abs(p.z-5)>.001);for(const x of [-4.1,4.1])emBox(armsClean,x,1.8,5,5.8,3.6,.2,wallShop);emBox(armsClean,0,3.12,5,2.4,.96,.2,wallShop);emBox(armsClean,0,1.35,5,2.35,2.7,.16,shopWindowMat);emBox(armsClean,0,3.65,0,14,.2,10,wallShop);for(const x of [-1.17,0,1.17])emBox(armsClean,x,1.35,4.88,.055,2.7,.09,emDark);
mb88(0,1.35,5,3.55,2.7,.14,marketSteel88);mb88(0,3.25,5,3.6,1.1,.18,marketWhite88);
return {arms:armsClean,market,labels,tills:marketTills88};};
