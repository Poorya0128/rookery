// ROOKERY art (compact)
export const SUIT_ART=Object.fromEntries([['ruby','#E03B4E','#8F1D2C','#4A141D','#FF8A96','▲'],['emerald','#20A86B','#126340','#103D29','#4CE095','✿'],['sapphire','#2D86EB','#194E91','#123057','#5AC8FA','☾'],['amber','#F0A81E','#9A6309','#4D3307','#FFD15C','⬡'],].map(([k,main,deep,bg,light,glyph])=>[k,{
main,deep,bg,light,glyph,letter:k[0].toUpperCase(),name:k[0].toUpperCase()+k.slice(1)}])),suitArt=suit=>SUIT_ART[String(suit||'').toLowerCase()]||SUIT_ART.amber;
const SP='wren shrike magpie jay raven finch owl rook'.split(' '),PO='perched swoop proud royal'.split(' '),PR='ember blade monocle crown shield vial prism coin'.split(' ');
export const CARD_ART={};'000101210311421112410433004505524205624725624633016302316126506222416633007707720202727427423233'.match(/.../g).forEach((d,i)=>CARD_ART['RESA'[i>>3]+(i%8+1)]=[SP[d[0]],PO[d[1]],PR[d[2]]]);
const INK='#1D1712',IV='#FFF9EC',BR='#D4A43C',BH='#F2C14E',RD='#E03B4E',GN='#20A86B',YL='#FFD15C',OR='#C9820B',SK='#5AC8FA',BL='#2D86EB',DB='#8F6D2B',{max,min,PI,cos,sin,round}
=Math;const bp=c=>c.beginPath(),mt=(c,x,y)=>c.moveTo(x,y),lt=(c,x,y)=>c.lineTo(x,y),sv=c=>c.save(),rs=c=>c.restore(),fl=(c,...a)=>c.fill(...a),st=c=>c.stroke(),tr=(c,x,y)=>c.translate(x,y),sc=(c,x,y)=>c.scale(x,y),ro=(c,a)=>c.rotate(a),arc=(c,...a)=>c.arc(...a),xf=(c,x,y,u)=>{
sv(c);tr(c,x,y);sc(c,u,u);jc(c)},burst=(c,x,y,r1,r2,al)=>{sv(c);c.globalAlpha=al;sty(c,BH);for(let i=0;i<12;i++){const t=i*PI/6;poly(c,[x+cos(t)*r1,y+sin(t)*r1,x+cos(t+.13)*r2,y+sin(t+.13)*r2,x+cos(t-.13)*r2,y+sin(t-.13)*r2],BH)}
rs(c)};function rr(c,x,y,w,h,r){r=min(r,w/2,h/2);bp(c);mt(c,x+r,y);for(const[a,b,d,e]of[[x+w,y,x+w,y+h],[x+w,y+h,x,y+h],[x,y+h,x,y],[x,y,x+w,y]])c.arcTo(a,b,d,e,r);
c.closePath()}const fs=(c,fill,stroke,lw,join)=>{if(fill){c.fillStyle=fill;fl(c)}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1.5;if(join)c.lineJoin='round';
st(c)}};const ngon=(n,r,x=0,y=0,ys=1)=>{const pts=[];for(let k=0;k<n;k++){const t=k*PI/(n/2);pts.push(x+r*cos(t),y+r*sin(t)*ys)}return pts};function poly(c,pts,fill,stroke,lw){
bp(c);mt(c,pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)lt(c,pts[i],pts[i+1]);c.closePath();fs(c,fill,stroke,lw,1)}function ell(c,x,y,rx,ry,fill,stroke,lw,rot){
bp(c);c.ellipse(x,y,rx,ry,rot||0,0,PI*2);fs(c,fill,stroke,lw)}function circ(c,x,y,r,fill,stroke,lw){ell(c,x,y,r,r,fill,stroke,lw)}const txc=(c,str,x,y,font)=>{c.font=font;
c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y)};const qt=(c,a,b,x,y)=>c.quadraticCurveTo(a,b,x,y),fr=(c,x,y,w,h)=>c.fillRect(x,y,w,h),sty=(c,f,s,w)=>{
if(f)c.fillStyle=f;if(s){c.strokeStyle=s;c.lineWidth=w}},jc=c=>{c.lineJoin='round';c.lineCap='round'};export const drawEmblem=(c,suit,x,y,r,o={})=>{const a=suitArt(suit);
sv(c);circ(c,x,y+r*.08,r,'rgba(10,12,10,0.35)');if(suit=='ruby'){poly(c,[x,y-r,x+.92*r,y+.78*r,x-.92*r,y+.78*r],a.main,IV,max(1,r*.09));poly(c,[x,y-.72*r,x-.56*r,y+.52*r,x,y+.12*r],'rgba(255,255,255,0.28)')}
else if(suit=='emerald'){for(const[dx,dy]of[[0,-.42],[.42,0],[0,.42],[-.42,0]])circ(c,x+dx*r,y+dy*r,.48*r,a.main,IV,max(1,r*.07));sty(c,0,a.deep,max(1.5,r*.14));
c.lineCap='round';bp(c);mt(c,x,y+.5*r);lt(c,x+.16*r,y+r);st(c);circ(c,x,y,.2*r,a.light)}else if(suit=='sapphire'){bp(c);arc(c,x,y,.94*r,0,PI*2);arc(c,x+.44*r,y-.16*r,.76*r,0,PI*2);
sty(c,a.main);fl(c,'evenodd');bp(c);arc(c,x,y,.94*r,PI*.55,PI*1.5);sty(c,0,IV,max(1,r*.09));st(c);circ(c,x+.48*r,y-.14*r,.15*r,IV)}else{const pts=ngon(6,r,x,y);
poly(c,pts,a.main,IV,max(1,r*.09));const inner=pts.map((v,i)=>(i%2?y:x)+(v-(i%2?y:x))*.64);poly(c,inner,null,'#FFF4CC',max(1,r*.08))}if(o.colourblind||o.colorblind){
sty(c,suit=='amber'?INK:IV);txc(c,a.letter,x,y+r*.06,`800 ${round(r*1.05)}px 'Trebuchet MS','Segoe UI',sans-serif`)}rs(c)};const SPECIES={};[[24,20,14,-14,14,[-18,0,-44,-28,-33,-7,-14,9],13,'',.5],[30,16,18,-14,15,[-28,4,-66,17,-61,24,-22,13],18,'mask hook'],[28,19,16,-16,14,[-24,8,-78,40,-67,46,-18,17],18,'pied'],[26,19,15,-15,14,[-22,5,-52,24,-45,30,-16,15],18,'crest wingbars'],[36,24,18,-20,17,[-34,12,-68,28,-59,36,-24,21],28,'hook'],[26,22,14,-15,15,[-22,4,-48,20,-42,26,-16,14],15,'cone',.75],[28,27,0,-16,23,[-18,26,18,26,14,38,-14,38],7,'owl'],[30,22,16,-18,15,[-26,8,-58,28,-50,34,-20,18],25,'paleBase'],].forEach(([bw,bh,hx,hy,hr,tail,beak,fl,belly],i)=>{
const k=SP[i];const o={body:[bw,bh],head:[hx,hy,hr],tail,beak};fl.split(' ').forEach(f=>{if(f)o[f]=1});if(belly)o.belly=belly;SPECIES[k]=o});function dpr(c,prop,x,y,u,ac){
if(!prop)return;xf(c,x,y,u);const pr={ember(){bp(c);mt(c,0,-15);qt(c,9,-2,6,7);qt(c,3,13,0,13);qt(c,-7,12,-7,3);qt(c,-7,-5,0,-15);sty(c,RD);fl(c);sty(c,0,INK,1.6);
st(c);ell(c,0,5,3.4,5.5,YL);circ(c,10,-10,1.8,YL);circ(c,-10,-6,1.5,'#FF8A96');circ(c,8,2,1.4,YL)},blade(){ro(c,.5);poly(c,[0,-20,5,6,0,10,-4,6],'#E6ECF2',INK,1.6);
sty(c,BR);fr(c,-7,9,14,4);sty(c,'#5A4030');fr(c,-2.5,13,5,9);circ(c,0,24,3.2,RD,INK,1.2)},shield(){poly(c,[-12,-14,12,-14,12,2,0,17,-12,2],'#3E4D54',BR,2.2);sty(c,0,BR,1.6);
bp(c);mt(c,0,-14);lt(c,0,15);st(c);ell(c,-6,-4,4,2.4,GN,null,0,-.6);ell(c,6,3,4,2.4,GN,null,0,.6);ell(c,-5,7,3.4,2,'#4CE095',null,0,-.4)},vial(){sty(c,'#6B4A2D');
fr(c,-4,-16,8,6);rr(c,-9,-11,18,25,7);sty(c,'rgba(220,245,255,0.5)');fl(c);sty(c,0,IV,1.6);st(c);rr(c,-7,0,14,12,5);sty(c,GN);fl(c);circ(c,-2,6,1.8,'#9AE8B8');circ(c,3,9,1.4,'#9AE8B8')}
,monocle(){circ(c,0,0,12,'rgba(90,200,250,0.32)',BH,2.6);sty(c,0,'rgba(255,255,255,0.8)',2);bp(c);mt(c,-6,6);lt(c,5,-7);st(c);sty(c,0,BR,1.6);bp(c);mt(c,8,9);qt(c,16,20,8,30);
st(c)},prism(){poly(c,[0,-16,11,2,0,16,-11,2],SK,INK,1.6);poly(c,[0,-16,11,2,0,2],'rgba(255,255,255,0.55)');sty(c,0,IV,1.8);bp(c);mt(c,-14,-12);lt(c,14,12);mt(c,14,-12);
lt(c,-14,12);st(c)},coin(){for(let i=2;i>=0;i--){const pts=ngon(6,11,0,i*5,.55);poly(c,pts,i==0?BH:OR,INK,1.4)}},crown(){poly(c,[-19,8,-19,-8,-9,2,0,-14,9,2,19,-8,19,8],BH,INK,1.8);
sty(c,'#C58A1E');fr(c,-19,8,38,5);for(const[gx,gy,gr,gc]of[[-11,2,3.4,RD],[0,-4,3.8,BL],[11,2,3.4,GN]])circ(c,gx,gy,gr,ac||gc,INK,1)},feather(){ro(c,.6);ell(c,0,-4,6,15,ac||BR,INK,1.5,.25);
sty(c,0,INK,1.6);bp(c);mt(c,0,16);lt(c,2,-16);st(c)},};(pr[prop]||pr.feather)();rs(c)}export const drawBird=(c,x,y,s,o={})=>{const sp=SPECIES[o.species]||SPECIES.magpie,pose=o.pose||'perched',{
color='#23262E',deep='#12141A',accent:ac=BH}=o;const u=(s||120)/130;xf(c,x,y,u);if(pose=='royal')burst(c,0,-14,26,62,.3);if(pose=='swoop'||pose=='proud')ro(c,pose=='swoop'?-.24:.07);
const spread=pose=='swoop'||pose=='royal';if(spread){poly(c,[6,-12,58,-50,66,-40,30,-8,44,-4,16,4],deep,INK,2.2);poly(c,[-12,-8,-78,-44,-84,-32,-44,-4,-62,2,-24,8],color,INK,2.2)}
poly(c,sp.tail,sp.pied?deep:color,INK,2.2);if(sp.pied){sty(c,0,'rgba(90,200,250,0.5)',3);bp(c);mt(c,-34,16);lt(c,-62,36);st(c)}ell(c,0,4,sp.body[0],sp.body[1],color,INK,2.4);
if(sp.pied)ell(c,7,11,17,10.5,IV);else if(sp.belly)ell(c,9,10,sp.body[0]*.52,sp.body[1]*.6,o.belly||'rgba(255,249,236,0.85)');if(!spread&&!sp.owl){bp(c);mt(c,-20,-8);
qt(c,8,-14,14,2);qt(c,2,16,-16,12);qt(c,-24,2,-20,-8);sty(c,deep);fl(c);sty(c,0,INK,2);st(c);sty(c,0,'rgba(255,249,236,0.35)',1.6);for(let i=0;i<3;i++){bp(c);mt(c,-14+i*7,-4+i*2);
qt(c,-4+i*7,4,-10+i*8,10);st(c)}if(sp.wingbars){sty(c,0,IV,2.4);bp(c);mt(c,-16,0);lt(c,6,5);mt(c,-14,7);lt(c,8,11);st(c)}}if(sp.owl){sty(c,0,'rgba(29,23,18,0.45)',1.8);
for(let rI=0;rI<2;rI++)for(let cI=-1;cI<=1;cI++){bp(c);arc(c,cI*13,12+rI*11,7,.15*PI,.85*PI);st(c)}for(const sgn of[1,-1])poly(c,[-15,-30,-27,-47,-6,-34].map((v,i)=>i%2?v:v*sgn),color,INK,2)}
const[hx,hy,hr]=sp.head;if(sp.crest)poly(c,[hx-9,hy-8,hx-13,hy-24,hx-3,hy-13,hx+1,hy-26,hx+6,hy-13,hx+12,hy-21,hx+10,hy-7],color,INK,2);ell(c,hx,hy,hr,hr*(sp.owl?.88:.94),sp.owl?(o.face||'#EFE2C6'):color,INK,2.4);
if(sp.mask){sty(c,0,'#0C0D10',7);bp(c);mt(c,hx-12,hy-1);lt(c,hx+13,hy-1);st(c)}if(sp.pied)ell(c,hx-2,hy+7,9,6,IV);if(sp.owl){poly(c,[-5,hy+2,5,hy+2,0,hy+12],OR,INK,1.6)}
else{const bx=hx+hr-2,bl=sp.beak;if(sp.hook)poly(c,[bx,hy-5,bx+bl,hy+1,bx+bl-4,hy+8,bx,hy+6],'#2A2D34',INK,1.8);else if(sp.cone)poly(c,[bx,hy-6,bx+bl,hy,bx,hy+7],OR,INK,1.8);
else poly(c,[bx,hy-4,bx+bl,hy+1,bx,hy+5],'#2A2D34',INK,1.8);if(sp.paleBase){sty(c,'#B8B3A6');fr(c,bx,hy-4,8,9)}}if(sp.owl){for(const ex of[-9,9]){circ(c,ex,hy-2,6,'#F2C14E',INK,1.6);
circ(c,ex,hy-2,2.8,INK);circ(c,ex-1.4,hy-3.6,1.1,IV)}}else{circ(c,hx+4,hy-3,3.1,INK);circ(c,hx+3,hy-4.2,1.15,IV)}if(pose=='perched'){sty(c,'#2C1E16');fr(c,-58,30,116,7);
sty(c,'#5A4030');fr(c,-58,30,116,2.4);sty(c,0,OR,2.4);for(const tx of[-8,9]){bp(c);mt(c,tx,24);lt(c,tx,31);st(c)}}else if(pose=='proud'){sty(c,'#2E3538');fr(c,-46,32,104,12);
sty(c,'#46525A');fr(c,-46,32,104,3);sty(c,0,'rgba(0,0,0,0.4)',1.4);bp(c);mt(c,-20,35);lt(c,-20,44);mt(c,14,35);lt(c,14,44);st(c)}rs(c);if(o.prop){const px=x+(sp.owl?30:hx+hr+sp.beak*.55)*u,py=y+(o.prop=='crown'?hy-hr-8:sp.owl?16:hy+8)*u;
dpr(c,o.prop,o.prop=='crown'?x+hx*u:px,py,u*.95,ac)}};export const drawCardBack=(c,x,y,w,h,suit,o={})=>{sv(c);rr(c,x,y,w,h,min(10,w*.08));sty(c,'#2A1713');fl(c);
sty(c,0,BR,2);st(c);c.clip();sty(c,0,'rgba(212,164,60,0.16)',1);const step=max(10,w/8);bp(c);for(let d=-h;d<w+h;d+=step){mt(c,x+d,y);lt(c,x+d+h,y+h);mt(c,x+d+h,y);
lt(c,x+d,y+h)}st(c);rs(c);rr(c,x+w*.055,y+h*.04,w*.89,h*.92,min(7,w*.05));sty(c,0,DB,1.2);st(c);const cx=x+w/2,cy=y+h/2,sr=min(w,h)*.27;circ(c,cx,cy,sr,'#122A24',BR,2.4);
circ(c,cx,cy,sr*.86,null,'rgba(242,193,78,0.5)',1);if(suit&&SUIT_ART[suit])drawEmblem(c,suit,cx,cy,sr*.58,o);else if(suit=='veiled'){sty(c,BH);c.textAlign='center';
c.textBaseline='middle';c.font=`700 ${round(sr*1.25)}px Georgia,'Palatino Linotype',serif`;c.fillText('?',cx,cy+sr*.05)}else{sv(c);tr(c,cx,cy);const u=sr/34;sc(c,u,u);
for(const sgn of[1,-1])poly(c,[-4,2,-30,-14,-26,-2,-32,2,-8,10].map((v,i)=>i%2?v:v*sgn),BR,INK,1.4);poly(c,[-9,-6,-9,-16,-4,-9,0,-19,4,-9,9,-16,9,-6],BH,INK,1.4);
circ(c,0,8,4.5,BH,INK,1.2);rs(c)}};const RIVAL_ART={};[['pipkin',5,'emerald','#2E7D52','#17452E','#1A5438','#0B261A','cap'],['vesper',6,'sapphire','#7E93B0','#42536B','#1D4A82','#0C1E38','specs','#E8EEF6'],['rook',7,'amber','#262A33','#14161D','#6B4610','#291905','monocle'],['shrike',1,'ruby','#8F1D2C','#4A1019','#6E1826','#26080E','ironcrown'],['corvus',4,'amber','#191C26','#0C0E14','#382848','#100C18','crown'],['player',2,'emerald','#1B1E26','#0E1016','#1A3C33','#0B1815','coronet'],].forEach(([k,spi,suit,color,deep,b0,b1,acc,face])=>RIVAL_ART[k]={
species:SP[spi],suit,color,deep,bg:[b0,b1],acc,...(face?{face}:{})});export const drawPortrait=(c,rival,x,y,r,o={})=>{const id=String((rival&&(rival.id||rival.key))||rival||'player').toLowerCase(),key=Object.keys(RIVAL_ART).find(k=>id.includes(k))||'player',a=RIVAL_ART[key],suit=(rival&&rival.suit)||a.suit;
sv(c);circ(c,x,y+2,r,'rgba(0,0,0,0.45)');bp(c);arc(c,x,y,r,0,PI*2);c.clip();const g=c.createRadialGradient(x,y-r*.35,r*.1,x,y,r*1.25);g.addColorStop(0,a.bg[0]);
g.addColorStop(1,a.bg[1]);sty(c,g);fr(c,x-r,y-r,r*2,r*2);if(key=='corvus'){c.globalAlpha=.22;sty(c,BH);for(let i=0;i<12;i++){const t=i*PI/6;poly(c,[x+cos(t)*r*.4,y-r*.2+sin(t)*r*.4,x+cos(t+.12)*r,y-r*.2+sin(t+.12)*r,x+cos(t-.12)*r,y-r*.2+sin(t-.12)*r],BH)}
c.globalAlpha=1}if(key=='vesper')drawEmblem(c,'sapphire',x+r*.55,y-r*.5,r*.3);drawBird(c,x-r*.08,y+r*.22,r*1.85,{species:(rival&&rival.species)||a.species,pose:'proud',color:a.color,deep:a.deep,face:a.face,accent:suitArt(suit).main}
);jc(c);const hx=x+r*.14,hy=y-r*.28;if(a.acc=='cap'){bp(c);arc(c,hx,hy+r*.1,r*.34,PI,0);c.closePath();sty(c,'#126340');fl(c);sty(c,0,INK,1.6);st(c);circ(c,hx-r*.3,hy-r*.22,r*.11,BH,INK,1.2)}
else if(a.acc=='specs'){sty(c,0,BH,max(1.6,r*.045));circ(c,x-r*.2,y-r*.18,r*.19,null,BH,max(1.6,r*.045));circ(c,x+r*.2,y-r*.18,r*.19,null,BH,max(1.6,r*.045));bp(c);
mt(c,x-r*.02,y-r*.18);lt(c,x+r*.02,y-r*.18);st(c)}else if(a.acc=='monocle'){circ(c,hx+r*.1,hy+r*.08,r*.17,'rgba(90,200,250,0.3)',BH,max(1.8,r*.05));sty(c,0,BR,1.4);
bp(c);mt(c,hx+r*.22,hy+r*.2);qt(c,hx+r*.3,y+r*.5,hx,y+r*.72);st(c)}else if(a.acc=='ironcrown'||a.acc=='crown'||a.acc=='coronet'){const iron=a.acc=='ironcrown',w=r*(a.acc=='coronet'?.55:.85),top=hy-r*(iron?.62:.55),pts=[hx-w/2,hy,hx-w/2,top+r*.18,hx-w/4,hy-r*.16,hx,top,hx+w/4,hy-r*.16,hx+w/2,top+r*.18,hx+w/2,hy];
poly(c,pts,iron?'#23262E':BH,iron?RD:INK,1.8);if(!iron){circ(c,hx,hy-r*.14,r*.07,RD,INK,1);circ(c,hx-w/3,hy-r*.08,r*.055,BL,INK,1);circ(c,hx+w/3,hy-r*.08,r*.055,GN,INK,1)}
}rs(c);circ(c,x,y,r,null,o.dim?DB:BR,max(2,r*.055));circ(c,x,y,r*.94,null,'rgba(255,244,204,0.55)',1);if(o.dim){sv(c);c.globalAlpha=.35;circ(c,x,y,r,'#0B1815');
rs(c)}};export const drawIcon=(c,icon,x,y,s,color)=>{const col=color||BH,u=(s||32)/40;xf(c,x,y,u);c.strokeStyle=col;sty(c,col);const id=String(icon||'').toLowerCase(),cb=()=>{
circ(c,0,0,18,'#11221D',BR,2);circ(c,0,0,15.5,null,'rgba(212,164,60,0.45)',1)};switch(id){case'lantern_wick':case'lantern':case'flame':cb();dpr(c,'ember',0,-1,.95,col);
sty(c,DB);fr(c,-6,11,12,4);break;case'gilded_heart':case'heart':cb();bp(c);mt(c,0,12);c.bezierCurveTo(-15,1,-11,-11,-5,-11);c.bezierCurveTo(-1,-11,0,-7,0,-5);c.bezierCurveTo(0,-7,1,-11,5,-11);
c.bezierCurveTo(11,-11,15,1,0,12);sty(c,GN);fl(c);sty(c,0,BH,1.8);st(c);break;case'prism_spyglass':case'spyglass':case'telescope_eye':case'eye':cb();circ(c,0,0,11,null,BR,2.4);
circ(c,0,0,7.5,BL);circ(c,0,0,3.6,'#0C1B33');circ(c,-2.6,-2.6,1.5,IV);break;case'songbird_whistle':case'whistle':case'music':cb();sv(c);ro(c,-.4);rr(c,-14,-3,27,7,3);
sty(c,'#DCE6F2');fl(c);sty(c,0,INK,1.2);st(c);for(const dx of[-4,2,8])circ(c,dx,.5,1.5,INK);rs(c);sty(c,0,SK,2);bp(c);mt(c,9,-8);lt(c,9,-15);lt(c,15,-13);st(c);
circ(c,6.5,-7,2.6,SK);break;case'brass_signet':case'signet':cb();circ(c,0,3,9,null,BH,3.4);drawEmblem(c,'amber',0,-9,6);break;case'velvet_nest':case'nest':cb();
sty(c,0,'#6B4A2D',4);bp(c);arc(c,0,-4,13,.15*PI,.85*PI);st(c);ell(c,0,1,11,4,GN);ell(c,-4,-2,3.4,2.6,BH);ell(c,4,-2,3.4,2.6,BH);break;case'sharpened_talon':case'talon':cb();
bp(c);mt(c,-9,-12);qt(c,12,-12,8,13);qt(c,2,2,-4,-3);qt(c,-8,-7,-9,-12);sty(c,IV);fl(c);sty(c,0,RD,1.8);st(c);break;case'mossy_aegis':case'shield':cb();dpr(c,'shield',0,0,.95,col);
break;case'flock_bell':case'bell':cb();poly(c,[-4,-12,4,-12,7,2,11,9,-11,9,-7,2],BH,INK,1.6);circ(c,0,13,3.2,RD,INK,1.2);sty(c,0,BH,1.8);bp(c);arc(c,13,-4,5,-.9,.9);
st(c);break;case'magpies_mirror':case'mirror':cb();sty(c,BR);fr(c,-2,8,4,8);ell(c,0,-3,8.5,11,'#B8DCF2',BH,2.4);sty(c,0,'rgba(255,255,255,0.85)',2.4);bp(c);mt(c,-4,4);
lt(c,3,-9);st(c);break;case'royal_charter':case'charter':case'scroll':cb();rr(c,-10,-11,20,22,3);sty(c,IV);fl(c);sty(c,0,INK,1.4);st(c);sty(c,'#D9C7A3');fr(c,-11,-13,22,5);
fr(c,-11,8,22,5);circ(c,0,1,5,RD,INK,1.2);circ(c,0,1,1.8,BH);break;case'coin':case'glint':dpr(c,'coin',0,-4,1.15,col);break;case'crown':dpr(c,'crown',0,0,1.05,col);
break;case'star':{const pts=[];for(let i=0;i<10;i++){const t=-PI/2+i*PI/5,rad=i%2?7:16;pts.push(cos(t)*rad,sin(t)*rad)}poly(c,pts,col,INK,1.4);break}case'help':case'?':txc(c,'?',0,1,'800 30px Georgia,serif');
break;case'settings':case'gear':{for(let i=0;i<8;i++){sv(c);ro(c,i*PI/4);fr(c,-3,-17,6,8);rs(c)}circ(c,0,0,11,col);circ(c,0,0,4.5,'#142621');break}case'sound':case'sound_on':case'mute':case'sound_off':{
poly(c,[-13,-4,-6,-4,3,-12,3,12,-6,4,-13,4],col,INK,1.2);c.lineWidth=2.4;if(id.includes('off')||id=='mute'){c.strokeStyle='#FF5768';bp(c);mt(c,7,-7);lt(c,16,7);
mt(c,16,-7);lt(c,7,7);st(c)}else for(const r of[7,12]){bp(c);arc(c,6,0,r,-.9,.9);st(c)}break}case'pause':fr(c,-11,-14,8,28);fr(c,3,-14,8,28);break;case'play':poly(c,[-9,-14,14,0,-9,14],col,INK,1.4);
break;case'close':case'x':c.lineWidth=4;bp(c);mt(c,-10,-10);lt(c,10,10);mt(c,10,-10);lt(c,-10,10);st(c);break;case'lock':rr(c,-10,-2,20,15,3);fl(c);c.lineWidth=3.4;
bp(c);arc(c,0,-2,7,PI,0);st(c);circ(c,0,5,2.6,'#142621');break;case'feather':dpr(c,'feather',0,0,1.1,col);break;case'key':circ(c,-7,0,7,null,col,3.4);c.lineWidth=3.4;
bp(c);mt(c,0,0);lt(c,15,0);mt(c,10,0);lt(c,10,6);mt(c,15,0);lt(c,15,7);st(c);break;default:cb();sty(c,col);txc(c,(id[0]||'R').toUpperCase(),0,1,'800 19px Georgia,serif')}
rs(c)};
