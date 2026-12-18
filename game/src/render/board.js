// ROOKERY table renderer: candlelit Victorian rooftop parlor.
import{drawBird,drawEmblem,drawCardBack,drawPortrait,drawIcon,suitArt,CARD_ART}from'./art.js';
import{SUITS,CARD_CATALOG}from'../data/cards.js';
import{RIVALS,TRINKETS,VENUES}from'../data/campaign.js';
import{evaluatePerchSide}from'../rules/combos.js';

export const PALETTE=Object.fromEntries(`woodDark #1A120E
woodMid #2B1D16
feltCenter #16322B
feltEdge #0B1815
panelBg rgba(14,24,21,0.90)
panelQuiet rgba(11,22,19,0.68)
modalBg rgba(14,24,21,0.96)
modalScrim rgba(6,10,9,0.72)
panelBorder #8F6D2B
brassMid #D4A43C
brassBright #F2C14E
brassDeep #A67518
parchmentTop #FFF9EC
parchmentBot #EFE2C6
cardBack #2A1713
inkDark #1D1712
inkLight #F8F1E1
inkMuted #C2B89F
inkFaint #8E8471
ruby #E03B4E
emerald #20A86B
sapphire #2D86EB
amber #F0A81E
danger #FF5768
heal #4CE095
peek #5AC8FA
defeatScrim rgba(28,6,12,0.86)`.split('\n').map(r=>r.split(' ')));
const P=PALETTE,SERIF="Georgia,'Palatino Linotype'",
 SANS="'Trebuchet MS','Segoe UI','DejaVu Sans',sans-serif";
const sans=w=>s=>`${w} ${s}px ${SANS}`;
export const F={display:s=>`700 ${s}px ${SERIF},'Book Antiqua',serif`,
 italic:s=>`italic 600 ${s}px ${SERIF},serif`,bold:sans(700),reg:sans(600),num:sans(800)};
export const grad=(g,stops)=>{for(const[o,c]of stops)g.addColorStop(o,c);return g;};

export const listOf=v=>Array.isArray(v)?v:v&&typeof v==='object'?Object.values(v):[];
export const byId=(v,id)=>!id?null:Array.isArray(v)
 ?v.find(e=>e&&(e.id===id||e.key===id))||null
 :(v&&(v[id]||Object.values(v).find(e=>e&&e.id===id)))||null;
export const cardDef=card=>{if(!card)return{};
 const id=typeof card==='string'?card:card.id;
 return byId(CARD_CATALOG,id)||(typeof card==='object'?card:{id});};
export const suitOf=card=>{const d=cardDef(card);
 const s=String((card&&card.suit)||d.suit||'').toLowerCase();
 return s||{R:'ruby',E:'emerald',S:'sapphire',A:'amber'}
  [String(d.id||(card&&card.id)||'A')[0]]||'amber';};
export const cardName=card=>{const d=cardDef(card);
 return d.name||d.title||d.id||(card&&card.id)||'Card';};
export const cardCost=card=>{const d=cardDef(card);return d.cost??d.glint??d.price??1;};
export const cardKeyword=card=>{const d=cardDef(card);
 return d.pill||d.keyword||d.ability||suitArt(suitOf(card)).name;};
export const cardRule=card=>{const d=cardDef(card);
 return d.ruleText||d.text||d.description||d.rule||'';};
export const venueOf=v=>{const o=(v&&typeof v==='object'?v:byId(VENUES,v))||{};
 return{...o,suit:o.suit||(['ruby','emerald','sapphire','amber'].includes(o.theme)?o.theme:null),
  pillText:o.pillText||o.pill||o.effect,description:o.description||o.desc||o.text};};
export const rivalOf=r=>{const o=(r&&typeof r==='object'?r:byId(RIVALS,r))||{};
 return{...o,epithet:o.epithet||o.title,tell:o.tell||o.desc,
  victoryLine:o.victoryLine||o.winLine,defeatLine:o.defeatLine||o.lossLine,
  suit:o.suit||o.primarySuit};};
export const trinketOf=t=>{
 const o=(t&&typeof t==='object'?t:byId(TRINKETS,t))||{id:t,name:String(t||'')};
 return{...o,description:o.description||o.desc||o.text||o.rule};};
export const cbOf=app=>{const s=(app&&app.settings)||{};
 return!!(s.colourblind||s.colorblind||s.colorblindLabels);};
export const shortRival=r=>{const o=rivalOf(r);
 if(o.shortName)return o.shortName;
 return String(o.name||'Rival').split(' ')
  .filter(w=>!['the','Dame','Alderman','Baroness','Sovereign'].includes(w))[0]||'Rival';};
export const suitMeta=suit=>({...suitArt(suit),
 ...(byId(SUITS,suit)||listOf(SUITS).find(s=>String(s.name||'').toLowerCase()===suit)||{})});

export function rr(c,x,y,w,h,r=10){
 r=Math.max(0,Math.min(r,w/2,h/2));c.beginPath();
 c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
 c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
export function fitText(c,text,maxW){
 text=String(text??'');
 if(c.measureText(text).width<=maxW)return text;
 let s=text;
 while(s.length&&c.measureText(s+'…').width>maxW)s=s.slice(0,-1);
 return s+'…';}
export function wrapText(c,text,maxW,maxLines=2){
 const words=String(text??'').split(/\s+/).filter(Boolean),lines=[];let line='';
 for(let i=0;i<words.length;i++){
  const test=line?line+' '+words[i]:words[i];
  if(c.measureText(test).width<=maxW){line=test;continue;}
  if(lines.length===maxLines-1){
   lines.push(fitText(c,(line?line+' ':'')+words.slice(i).join(' '),maxW));return lines;}
  if(line)lines.push(line);
  line=words[i];}
 if(line)lines.push(fitText(c,line,maxW));
 return lines.slice(0,maxLines);}
export function textFit(c,str,x,y,size,color,align='left',maxW=1e9,style='bold'){
 str=String(str??'');let s=size;c.font=F[style](s);
 while(s>9.5&&c.measureText(str).width>maxW){s-=0.5;c.font=F[style](s);}
 text(c,str,x,y,c.font,color,align);return s;}
function pill(c,x,y,w,h,fill,border,label,color,size=12.5){
 rr(c,x,y,w,h,6);c.fillStyle=fill;c.fill();
 c.strokeStyle=border;c.lineWidth=1.2;c.stroke();
 textFit(c,label,x+w/2,y+h/2+size*0.36,size,color,'center',w-10);}
export function text(c,str,x,y,font,color,align='left',maxW){
 c.font=font;c.fillStyle=color;c.textAlign=align;c.textBaseline='alphabetic';
 c.fillText(maxW?fitText(c,str,maxW):String(str??''),x,y);}
export function hb(app,id,x,y,w,h,data){
 const rect={x,y,w,h};
 if(app&&typeof app.registerHitbox==='function')app.registerHitbox(id,rect,data);
 else if(app&&Array.isArray(app.hitboxes))app.hitboxes.push({id,rect,...rect,data});}
const isHover=(app,id)=>!!app&&(app.hover===id||(app.hover&&app.hover.id===id));

export function drawBackdrop(c,app){
 c.save();c.translate((app&&app.fx&&app.fx.shakeX)||0,(app&&app.fx&&app.fx.shakeY)||0);
 c.fillStyle=P.woodDark;c.fillRect(-16,-16,1312,832);
 c.fillStyle=grad(c.createRadialGradient(640,310,60,640,310,790),
  [[0,'#1A3C33'],[0.55,'#122A24'],[1,'#091512']]);
 c.fillRect(10,10,1260,780);
 c.fillStyle='rgba(255,255,255,0.028)';
 for(let i=0;i<300;i++)c.fillRect(14+((i*7919)%1252),14+((i*104729)%772),2,2);
 for(const[color,lw,x,y,w,h]of[[P.woodMid,2,10,10,1260,780],
  [P.panelBorder,1.5,13.5,13.5,1253,773],['rgba(212,164,60,0.45)',0.8,17.5,17.5,1245,765]]){
  c.strokeStyle=color;c.lineWidth=lw;c.strokeRect(x,y,w,h);}
 c.strokeStyle=P.brassMid;c.lineWidth=1.5;c.lineCap='round';
 for(const[cx,cy,fx,fy]of[[24,24,1,1],[1256,24,-1,1],[24,776,1,-1],[1256,776,-1,-1]])
  for(const r of[9,4]){c.beginPath();
   c.arc(cx+fx*9,cy+fy*9,r,0,Math.PI*1.5);c.stroke();}
 c.fillStyle=grad(c.createRadialGradient(640,240,40,640,240,540),
  [[0,'rgba(242,193,78,0.09)'],[1,'rgba(242,193,78,0)']]);
 c.fillRect(10,10,1260,780);c.restore();}

export function drawPanel(c,x,y,w,h,o={}){
 c.save();
 if(o.shadow!==false){c.shadowColor='rgba(0,0,0,0.45)';
  c.shadowBlur=10;c.shadowOffsetY=3;}
 rr(c,x,y,w,h,o.r??10);c.fillStyle=o.fill||P.panelBg;c.fill();
 c.shadowColor='transparent';c.strokeStyle=o.border||P.panelBorder;
 c.lineWidth=o.lw||1.5;c.stroke();
 if(o.inset){rr(c,x+4,y+4,w-8,h-8,(o.r??10)-3);
  c.strokeStyle='rgba(212,164,60,0.28)';c.lineWidth=1;c.stroke();}
 c.restore();}

export function drawButton(c,app,id,x,y,w,h,label,o={}){
 const hover=!o.disabled&&isHover(app,id);
 c.save();
 if(hover&&o.primary){c.shadowColor='rgba(242,193,78,0.45)';c.shadowBlur=14;}
 else{c.shadowColor='rgba(0,0,0,0.4)';c.shadowBlur=6;c.shadowOffsetY=2;}
 rr(c,x,y,w,h,o.r??Math.min(10,h/3));
 c.fillStyle=o.disabled?'#101A17'
  :o.primary?grad(c.createLinearGradient(0,y,0,y+h),
    [[0,hover?'#FFD46B':P.brassBright],[1,hover?'#CF9525':'#B8821B']])
  :o.selected?'#264237':o.danger?(hover?'#5E1A26':'#4A141D')
  :hover?'#1E3830':'#142621';
 c.fill();c.shadowColor='transparent';
 c.strokeStyle=o.disabled?'#3C382E':o.primary?'#FFF4CC':o.danger?P.ruby
  :(o.selected||hover)?P.brassBright:P.panelBorder;
 c.lineWidth=o.selected||o.primary?2:1.5;c.stroke();
 if(o.primary&&!o.disabled){
  c.strokeStyle='rgba(255,244,204,0.85)';c.lineWidth=1.4;
  c.beginPath();c.moveTo(x+10,y+2);c.lineTo(x+w-10,y+2);c.stroke();}
 const fs=o.fontSize||Math.max(13,Math.min(19,h*0.38));
 c.font=o.display?F.display(fs):F.bold(fs);
 c.fillStyle=o.disabled?'#7E7563':o.primary?P.inkDark
  :o.selected?P.brassBright:o.danger?'#FF8A96':P.inkLight;
 c.textAlign='center';c.textBaseline='middle';
 const labelW=o.icon?w-34:w-14;let ls=fs;
 while(ls>10.5&&c.measureText(label).width>labelW){
  ls-=0.5;c.font=o.display?F.display(ls):F.bold(ls);}
 c.fillText(label,x+w/2+(o.icon?11:0),y+h/2+1);
 if(o.icon)drawIcon(c,o.icon,x+19,y+h/2,Math.min(24,h-12),
  o.primary?P.inkDark:P.brassBright);
 c.restore();
 if(!o.noHitbox)hb(app,id,x,y,w,h,
  {kind:'button',action:o.action||id,...(o.data||{})});}

export function drawCardFace(c,card,x,y,w,h,o={}){
 if(o.faceDown||(card&&card.faceUp===false&&o.respectFaceUp)){
  drawCardBack(c,x,y,w,h,card&&card.veiled?'veiled':suitOf(card),o);return;}
 const d=cardDef(card),suit=suitOf(card),a=suitMeta(suit);
 const value=(card&&card.baseValue)??d.value??d.baseValue??0;
 const bonus=(card&&card.nestBonus)||0,shown=value+bonus;
 const cost=o.cost??cardCost(card),art=CARD_ART[d.id||(card&&card.id)]||[];
 const species=d.species||art[0]||'magpie';
 const pose=d.pose||art[1]||(shown>=8?'royal':'perched'),prop=d.prop||art[2]||null;
 const royal=shown>=8||d.royal,u=w/142;
 c.save();
 if(o.dim)c.globalAlpha=0.68;
 c.shadowColor='rgba(0,0,0,0.55)';c.shadowBlur=o.selected?22:12;
 c.shadowOffsetY=o.selected?10:5;
 rr(c,x,y,w,h,Math.min(12,w*0.07));
 c.fillStyle=grad(c.createLinearGradient(0,y,0,y+h),
  [[0,P.parchmentTop],[1,P.parchmentBot]]);c.fill();
 c.shadowColor='transparent';
 c.strokeStyle=o.selected?P.brassBright:a.main;
 c.lineWidth=o.selected?3.4:2.2;c.stroke();
 rr(c,x+3.5,y+3.5,w-7,h-7,Math.min(9,w*0.055));
 c.strokeStyle=royal?'rgba(166,117,24,0.75)':'rgba(143,109,43,0.5)';
 c.lineWidth=1.1;c.stroke();
 const vSize=Math.round(w>=142?36*u:Math.max(24,w*0.32));
 text(c,String(shown),x+w*0.07,y+vSize*0.98,F.num(vSize),bonus>0?'#126340':P.inkDark);
 if(bonus>0)text(c,`+${bonus}`,x+w*0.07+vSize*0.72,y+vSize*0.62,
  F.num(Math.max(12,vSize*0.45)),'#126340');
 if(!o.noCost){
  const cx=x+w*0.845,cy=y+h*0.115,r=Math.max(11,w*0.098);
  c.beginPath();
  for(let k=0;k<6;k++){const t=k*Math.PI/3;
   const px=cx+r*Math.cos(t),py=cy+r*Math.sin(t);
   k?c.lineTo(px,py):c.moveTo(px,py);}
  c.closePath();c.fillStyle=o.discount?'#126340':'#2B2111';c.fill();
  c.strokeStyle=P.brassBright;c.lineWidth=2;c.stroke();
  c.font=F.num(Math.max(12,r*1.05));c.fillStyle=P.parchmentTop;
  c.textAlign='center';c.textBaseline='middle';c.fillText(String(cost),cx,cy+1);}
 const fx=x+w*0.09,fy=y+h*(w>=104?0.235:0.25),fw=w*0.82,fh=h*(w>=104?0.38:0.46);
 c.save();rr(c,fx,fy,fw,fh,6);c.clip();
 c.fillStyle=grad(c.createLinearGradient(0,fy,0,fy+fh),[[0,a.deep],[1,a.bg]]);
 c.fillRect(fx,fy,fw,fh);
 c.fillStyle='rgba(10,10,14,0.55)';c.beginPath();
 [[0,1],[0,0.82],[0.3,0.68],[0.55,0.8],[0.8,0.64],[1,0.78],[1,1]]
  .forEach(([px,py],i)=>i?c.lineTo(fx+fw*px,fy+fh*py):c.moveTo(fx+fw*px,fy+fh*py));
 c.closePath();c.fill();
 c.fillStyle='rgba(242,193,78,0.9)';
 c.fillRect(fx+fw*0.12,fy+fh*0.72,fw*0.09,fh*0.16);
 if(suit==='sapphire')drawEmblem(c,'sapphire',fx+fw*0.84,fy+fh*0.24,fw*0.11);
 drawBird(c,fx+fw/2,fy+fh*0.54,fw*(royal?0.78:0.82),{species,pose,prop,accent:a.main,
  color:d.color||{ruby:'#3A2028',emerald:'#1E3A2E',sapphire:'#22344E',amber:'#33302A'}[suit],
  deep:'#14161D',belly:'rgba(255,249,236,0.9)'});
 c.restore();
 rr(c,fx,fy,fw,fh,6);c.strokeStyle=P.panelBorder;c.lineWidth=1.5;c.stroke();
 if(w>=104)drawEmblem(c,suit,x+w*0.17,y+h*0.295,w*0.092,o);
 else drawEmblem(c,suit,x+w*0.8,y+h*0.145,w*0.125,o);
 if(royal&&w>=84){const bh=Math.max(15,h*0.09);
  c.fillStyle='rgba(166,117,24,0.94)';c.fillRect(fx,fy+fh-bh,fw,bh);
  text(c,'ROYAL',x+w/2,fy+fh-bh/2+4.5,F.bold(Math.max(11,w*0.085)),P.parchmentTop,'center');}
 if(w>=104)textFit(c,cardName(card),x+w/2,y+h*0.735,
  Math.max(13,Math.min(18,w*0.11)),P.inkDark,'center',w-12);
 const pw=w*0.86,ph=Math.max(21,h*0.13),px=x+(w-pw)/2,py=y+h-ph-h*0.045;
 rr(c,px,py,pw,ph,6);c.fillStyle=a.bg;c.fill();
 c.strokeStyle=a.main;c.lineWidth=1.2;c.stroke();
 textFit(c,cardKeyword(card),x+w/2,py+ph/2+Math.max(4.5,ph*0.22),
  Math.max(12.5,Math.min(15,w*0.1)),P.parchmentTop,'center',pw-8);
 if(o.hintLabel){const hw=48,hx=x+(w-hw)/2;
  rr(c,hx,y+6,hw,21,5);c.fillStyle='#123057';c.fill();
  c.strokeStyle=P.peek;c.lineWidth=1.5;c.stroke();
  text(c,o.hintLabel,x+w/2,y+21,F.bold(12.5),P.parchmentTop,'center');}
 if(o.peeked){
  rr(c,x,y,w,h,Math.min(12,w*0.07));c.strokeStyle=P.peek;c.lineWidth=3;c.stroke();
  const bw=76;rr(c,x+(w-bw)/2,y-21,bw,19,5);
  c.fillStyle='#123057';c.fill();c.strokeStyle=P.peek;c.lineWidth=1.5;c.stroke();
  text(c,'PEEKED',x+w/2,y-7,F.bold(12.5),P.peek,'center');}
 c.restore();}

export function perchEval(cards,opp,ctxObj){
 const fallback=(cards||[]).reduce((s,c)=>s+((c.baseValue??cardDef(c).value??0)+(c.nestBonus||0)),0);
 try{
  const r=evaluatePerchSide(cards||[],opp||[],ctxObj||{});
  if(typeof r==='number')return{total:r,chips:[]};
  if(r&&typeof r==='object'){
   const chips=(r.chips||r.bonuses||[]).map(c=>typeof c==='string'?c
    :`${c.label||c.name||'Bonus'} ${c.amount>=0?'+':''}${c.amount??''}`.trim());
   return{total:r.total??r.score??r.power??r.value??fallback,
    chips:chips.filter(Boolean).slice(0,2)};}
 }catch{/* fall through to plain sum */}
 return{total:fallback,chips:[]};}

function glintPips(c,x,y,have,cap,r,step){
 const maxPips=step>=20?10:8,n=Math.min(maxPips,cap||0);
 for(let i=0;i<n;i++){const cx=x+i*step;
  c.beginPath();c.arc(cx,y,r,0,Math.PI*2);
  if(i<have){c.fillStyle=P.brassBright;c.fill();c.strokeStyle='#FFF4CC';}
  else{c.fillStyle='#241E14';c.fill();c.strokeStyle='#6B5A34';}
  c.lineWidth=1.3;c.stroke();
  if(i<have){c.beginPath();c.arc(cx-r*0.3,y-r*0.3,r*0.28,0,Math.PI*2);
   c.fillStyle='rgba(255,255,255,0.75)';c.fill();}}
 if((cap||0)>maxPips)text(c,`+${cap-maxPips} GILD`,x+maxPips*step+2,y+4,F.bold(12),P.brassBright);}
function resolveBox(c,x,y,w,h,life,max,accent,fill){
 drawPanel(c,x,y,w,h,{r:8,fill,border:accent,shadow:false});
 text(c,String(Math.max(0,life??0)),x+w/2,y+h*0.57,F.num(h>=80?42:38),P.inkLight,'center');
 text(c,`of ${max??0}`,x+w/2,y+h*0.79,F.reg(13),P.inkMuted,'center');
 const bw=w-14,frac=max?Math.max(0,Math.min(1,life/max)):0;
 rr(c,x+7,y+h-11,bw,5,2.5);c.fillStyle='rgba(255,255,255,0.14)';c.fill();
 if(frac>0){rr(c,x+7,y+h-11,Math.max(5,bw*frac),5,2.5);
  c.fillStyle=accent;c.fill();}}

export function drawTableScreen(c,app){
 const duel=app.duel||{},rival=rivalOf(duel.rival),cb=cbOf(app);
 drawBackdrop(c,app);
 drawPanel(c,16,12,316,88);
 drawPortrait(c,rival,52,56,30);
 textFit(c,rival.name||'Rival',90,38,18,P.inkLight,'left',148);
 textFit(c,rival.epithet||rival.title||'',90,58,13.5,P.inkMuted,'left',148,'italic');
 glintPips(c,96,76,duel.rivalGlint??0,duel.rivalGlintCap??4,5.5,13);
 resolveBox(c,244,20,80,72,duel.rivalLife,duel.rivalMaxLife,P.ruby,'#261116');
 const rh=duel.rivalHand||[],m=rh.length;
 const step=m<=1?0:Math.min(38,Math.floor(190/(m-1)));
 const startX=Math.round(480-(54+(m-1)*step)/2);
 rh.forEach((cd,i)=>{
  c.save();c.translate(startX+i*step+27,52);c.rotate((i-(m-1)/2)*0.052);
  drawCardBack(c,-27,-36,54,72,cd.veiled?'veiled':suitOf(cd),{colourblind:cb});
  c.restore();});
 textFit(c,`RIVAL HAND ${m} · DECK ${(duel.rivalDeck||[]).length} · DISC ${(duel.rivalDiscard||[]).length}`,
  480,97,13.5,P.inkMuted,'center',276,'reg');
 drawPanel(c,628,12,368,88,{fill:P.panelQuiet});
 text(c,'CHRONICLE',640,31,F.bold(13),P.brassMid);
 const cleanLog=t=>String(t).replace(/^Round \d+: Glint \d+ · /,'')
  .replace(/\s*·\s*Heavy:[^·]*/,'').replace(/\s*·\s*READS YOU:.*/,'');
 const log=(duel.log||[]).map(e=>typeof e==='string'?e:e.text||'').filter(Boolean);
 textFit(c,cleanLog(log[log.length-2]||'The court settles. Feathers, then numbers.'),
  640,54,13.5,'#D8CEB8','left',344,'reg');
 textFit(c,cleanLog(log[log.length-1]||'Play cards to the perches, then CLASH!'),
  640,78,15,P.parchmentTop,'left',344);
 drawPanel(c,1012,12,252,88);
 textFit(c,`ROUND ${duel.round??1}`,1024,45,28,P.brassBright,'left',132,'display');
 const phase=String(duel.phase||'plan');
 text(c,phase==='clash'?'CLASHING!':phase==='done'?'DUEL OVER':'PLAN YOUR PERCHES',
  1024,65,F.bold(13),P.inkLight);
 const mode=String(app.mode||duel.mode||(duel.config&&duel.config.mode)||'campaign').toUpperCase();
 pill(c,1024,72,132,20,'#1E352D',P.panelBorder,
  mode==='QUICK'?'QUICK DUEL':mode,P.brassBright,12.5);
 for(const[id,x,icon,action]of[['btn_help',1164,'help','help'],
  ['btn_settings',1198,'gear','settings'],
  ['btn_sound',1232,app.settings&&app.settings.sound===false?'sound_off':'sound','sound']])
  drawButton(c,app,id,x,18,28,28,'',{icon,action,r:7});
 const perches=duel.perches||[],hintPlays=(duel.hint&&duel.hint.plays)||[];
 for(let p=0;p<3;p++){
  const px=16+p*332,perch=perches[p]||{player:[],rival:[]},venue=venueOf(perch.venue);
  const pCards=perch.player||[],rCards=perch.rival||[];
  const ctxObj={venue,perchIdx:p,duel,trinkets:duel.trinkets,side:'player',isPlayer:true,
   handCount:(duel.playerHand||[]).length,rivalId:rival.id};
  const pEval=perchEval(pCards,rCards,ctxObj);
  const rEval=perchEval(rCards,pCards,{...ctxObj,side:'rival',isPlayer:false,trinkets:[]});
  const rHidden=rCards.some(c=>c.faceUp===false)&&phase!=='clash'&&phase!=='done';
  const active=duel.activePerch===p||(duel.lastPlay&&duel.lastPlay.perchIdx===p);
  drawPanel(c,px,116,316,418,{r:12,fill:'rgba(11,22,19,0.72)',
   border:active?P.brassBright:P.panelBorder,lw:active?3:1.5});
  hb(app,`perch_${p}`,px,116,316,418,{kind:'perch',perchIdx:p});
  const row=(cards,yBase,hAvail,isRival)=>{
   const n=Math.min(4,cards.length);
   if(!n)return 0;
   let[cw,ch]=[[114,146],[108,140],[94,129],[71,98]][n-1];
   if(ch>hAvail)ch=hAvail;
   const gap=n<=2?12:n===3?8:4,total=n*cw+(n-1)*gap;
   const sx=px+(316-total)/2,sy=yBase+(hAvail-ch)/2;
   cards.slice(0,4).forEach((cd,i)=>{
    const cx=sx+i*(cw+gap);
    if(isRival&&cd.faceUp===false)
     drawCardBack(c,cx,sy,cw,ch,cd.veiled?'veiled':suitOf(cd),{colourblind:cb});
    else drawCardFace(c,cd,cx,sy,cw,ch,{colourblind:cb,
     peeked:isRival&&cd.faceUp&&(phase==='plan'||phase==='planning')&&cd.peeked});});
   return n;};
  if(!row(rCards,124,138,true))
   text(c,'— rival side empty —',px+158,198,F.italic(14),P.inkFaint,'center');
  const vSuit=venue.suit||(venue.pillText||'').match(/ruby|emerald|sapphire|amber/i)?.[0]?.toLowerCase();
  const vm=vSuit?suitMeta(vSuit):null;
  drawPanel(c,px+8,266,300,88,{r:8,fill:'#11221E',shadow:false,
   border:vSuit?vm.main:P.panelBorder});
  textFit(c,venue.name||`Perch ${p+1}`,px+18,292,16,P.inkLight,'left',156);
  const pillText=venue.pillText||venue.pill||(vSuit?`${vm.glyph} +1`:'Open');
  pill(c,px+180,274,94,24,vSuit?vm.bg:'#1E352D',
   vSuit?vm.main:P.panelBorder,pillText,P.parchmentTop,13);
  rr(c,px+282,274,22,24,5);c.fillStyle='#253A33';c.fill();
  c.strokeStyle=P.brassMid;c.lineWidth=1;c.stroke();
  text(c,'QWE'[p],px+293,291,F.bold(13),P.brassBright,'center');
  const lp=duel.lastPlay;
  const scoreStr=lp&&lp.perchIdx===p&&lp.prevTotal!=null
   ?`YOU ${lp.prevTotal} → ${pEval.total} vs RIVAL ${rHidden?'?':rEval.total}`
   :`YOU ${pEval.total} vs RIVAL ${rHidden?'?':rEval.total}`;
  textFit(c,scoreStr,px+158,326,26,P.parchmentTop,'center',292,'num');
  const chips=[...(pEval.chips||[])].slice(0,2);
  if(chips.length){
   c.font=F.bold(13);
   const widths=chips.map(cd=>Math.min(148,c.measureText(cd).width+22));
   let cx=px+158-(widths.reduce((a,b)=>a+b,0)+(chips.length-1)*6)/2;
   chips.forEach((cd,i)=>{
    pill(c,cx,332,widths[i],19,'#2D210B',P.brassMid,cd,P.brassBright,13);
    cx+=widths[i]+6;});}
  if(!row(pCards,358,158,false)){
   c.save();c.setLineDash([7,6]);rr(c,px+106,372,104,132,10);
   c.strokeStyle='#6A5A3A';c.lineWidth=2;c.stroke();c.restore();
   drawIcon(c,'feather',px+158,424,34,'#6A5A3A');
   text(c,`Play here · ${'QWE'[p]}`,px+158,472,F.reg(13.5),P.inkMuted,'center');}}
 drawPanel(c,1012,116,252,164);
 text(c,'RIVAL INTENT',1024,138,F.bold(13),P.brassMid);
 const intent=duel.rivalIntent||{};
 let intentText=typeof intent==='string'?intent:intent.commit||intent.text||'Commits unknown';
 let heavy=typeof intent==='object'?intent.heavy:null;
 let readsText=typeof intent==='object'?(intent.reads||intent.readsYou):null;
 const readsSplit=intentText.split(/·\s*READS YOU:\s*/i);
 if(readsSplit.length>1){intentText=readsSplit[0];readsText=readsText||readsSplit[1];}
 const heavySplit=intentText.split(/·\s*Heavy:\s*/i);
 if(heavySplit.length>1){intentText=heavySplit[0];heavy=heavy||heavySplit[1];}
 textFit(c,intentText.trim(),1024,166,16,P.inkLight,'left',228);
 let iy=190;
 if(heavy){textFit(c,`Heavy perch: ${String(heavy).trim()}`,1024,iy,13.5,P.brassBright,'left',228);iy+=22;}
 const tell=((typeof intent==='object'&&(intent.tell||intent.hint))||rival.tell||'').split('. ')[0];
 c.font=F.reg(13.5);
 wrapText(c,tell,228,2).forEach((ln,i)=>text(c,ln,1024,iy+i*18,F.reg(13.5),P.inkMuted));
 if(readsText){
  drawPanel(c,1022,238,232,34,{r:7,fill:'#38131B',border:P.ruby,shadow:false});
  textFit(c,`READS YOU: ${String(readsText).replace(' -> brings ',' → ').replace(/\s*[▲✿☾⬡]$/,'')}`,
   1138,260,13.5,'#FFB3BC','center',220);}
 drawPanel(c,1012,288,252,104,{fill:P.panelQuiet});
 text(c,'COUNTER WHEEL · +2 EACH',1024,307,F.bold(12.5),P.brassMid);
 const wheel=[['amber',1138,327],['ruby',1196,353],['emerald',1138,379],['sapphire',1080,353]];
 c.strokeStyle='rgba(212,164,60,0.65)';c.lineWidth=2;c.lineCap='round';
 for(let i=0;i<4;i++){
  const[,x1,y1]=wheel[i],[,x2,y2]=wheel[(i+1)%4];
  const mx=1138+(x1+x2-2276)*0.62,my=353+(y1+y2-706)*0.62;
  c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(mx,my,x2,y2);c.stroke();
  const ang=Math.atan2(y2-my,x2-mx);
  c.beginPath();c.moveTo(x2-Math.cos(ang)*18,y2-Math.sin(ang)*18);
  c.lineTo(x2-Math.cos(ang-0.45)*26,y2-Math.sin(ang-0.45)*26);
  c.lineTo(x2-Math.cos(ang+0.45)*26,y2-Math.sin(ang+0.45)*26);
  c.closePath();c.fillStyle=P.brassMid;c.fill();}
 wheel.forEach(([s,wx,wy])=>{
  c.beginPath();c.arc(wx,wy,15,0,Math.PI*2);
  c.fillStyle='#0E1C18';c.fill();c.strokeStyle=suitMeta(s).main;
  c.lineWidth=1.6;c.stroke();drawEmblem(c,s,wx,wy,10,{colourblind:cb});});
 drawPanel(c,1012,400,252,134,{fill:P.panelQuiet});
 text(c,'COMBOS (STACKABLE)',1024,423,F.bold(13),P.brassMid);
 [['Flock · suit 2/3/4','+2/+4/+6'],['Chorus · row 3/4','+4/+7'],
  ['Twin/Trio/Quad','+3/+7/+12'],['Prism · suits 3/4','+4/+9']]
  .forEach(([l,r],i)=>{
   text(c,l,1024,450+i*24,F.reg(14),P.inkLight);
   text(c,r,1252,450+i*24,F.bold(14),P.brassBright,'right');});
 const hintText=typeof duel.hint==='string'?duel.hint:duel.hint&&duel.hint.text;
 const banner=app.message||hintText;
 drawPanel(c,16,540,980,34,{r:10,shadow:false,
  fill:banner?'#10283D':'#0E1C18',border:banner?P.peek:'#4A5E55',lw:banner?1.5:1});
 if(banner)drawIcon(c,'eye',42,557,22,P.peek);
 textFit(c,banner||'Select a card [1-6], choose a perch [Q/W/E], or press [T] for a tactical hint',
  512,563,banner?15:13.5,banner?P.inkLight:P.inkMuted,'center',912,banner?'bold':'reg');
 drawPanel(c,16,580,280,208,{r:12});
 drawPortrait(c,{id:'player'},48,624,27);
 textFit(c,'YOUR COURT',84,612,16,P.inkLight,'left',102);
 textFit(c,duel.deckName||app.deckName||(duel.deck&&duel.deck.name)||'Balanced Court',
  84,634,13.5,P.inkMuted,'left',102,'reg');
 resolveBox(c,192,592,94,84,duel.playerLife,duel.playerMaxLife,P.emerald,'#102B21');
 const trinkets=duel.trinkets||[];
 for(let i=0;i<Math.max(4,Math.min(6,trinkets.length));i++){
  const tx=26+i*36,t=trinkets[i];
  if(t){const td=trinketOf(t);drawIcon(c,td.icon||td.id,tx+14,700,30);
   hb(app,`trinket_${i}`,tx,686,28,28,{kind:'trinket',idx:i,id:td.id});}
  else{c.save();c.setLineDash([4,4]);
   c.beginPath();c.arc(tx+14,700,13,0,Math.PI*2);
   c.strokeStyle='#5E4B22';c.lineWidth=1.3;c.stroke();c.restore();}}
 text(c,`GLINT ${duel.playerGlint??0}/${duel.playerGlintCap??0}`,26,744,F.bold(13.5),P.brassBright);
 glintPips(c,36,764,duel.playerGlint??0,duel.playerGlintCap??0,8.5,23);
 const hand=duel.playerHand||[],n=hand.length;
 const hStep=n<=4?148:Math.floor(462/(n-1));
 const hStart=308+Math.floor((604-(142+(n-1)*hStep))/2);
 const selIdx=app.selected&&app.selected.source==='hand'?app.selected.idx:-1;
 const order=hand.map((_,i)=>i).sort((a,b)=>(a===selIdx)-(b===selIdx));
 for(const i of order){
  const cd=hand[i],lift=i===selIdx?-18:0;
  const cx=hStart+i*hStep,cy=588+Math.round(Math.abs(i-(n-1)/2)*2)+lift;
  const hp=hintPlays.find(p=>p&&(p.uid===cd.uid||p.idx===i||p.cardIdx===i));
  c.save();c.translate(cx+71,cy+97);c.rotate((i-(n-1)/2)*0.028);c.translate(-71,-97);
  drawCardFace(c,cd,0,0,142,194,{colourblind:cb,selected:i===selIdx,
   dim:cardCost(cd)>(duel.playerGlint??0)&&i!==selIdx,
   hintLabel:hp?`▶ ${'QWE'[hp.perchIdx??hp.perch??0]}`:null});
  c.restore();
  c.beginPath();c.arc(cx+13,cy+3,11,0,Math.PI*2);
  c.fillStyle=i===selIdx?P.brassBright:'#253A33';c.fill();
  c.strokeStyle=P.brassMid;c.lineWidth=1.2;c.stroke();
  text(c,String(i+1),cx+13,cy+7.5,F.bold(13),i===selIdx?P.inkDark:P.brassBright,'center');
  hb(app,`hand_${cd.uid??i}`,cx,cy,142,194,{kind:'hand',idx:i,uid:cd.uid});}
 if(!n)text(c,'Hand empty — CLASH when ready',610,690,F.italic(15),P.inkMuted,'center');
 drawPanel(c,922,580,132,96);
 text(c,'NEST [S]',932,598,F.bold(13),P.brassMid);
 const nest=duel.playerNest;
 if(nest){
  const d=cardDef(nest),suit=suitOf(nest);
  rr(c,932,606,112,62,8);
  c.fillStyle=grad(c.createLinearGradient(0,606,0,668),
   [[0,P.parchmentTop],[1,P.parchmentBot]]);c.fill();
  c.strokeStyle=suitMeta(suit).main;c.lineWidth=2;c.stroke();
  drawEmblem(c,suit,954,632,13,{colourblind:cb});
  text(c,String((nest.baseValue??d.value??0)+(nest.nestBonus||0)),1036,645,F.num(30),
   nest.nestBonus?'#126340':P.inkDark,'right');
  textFit(c,cardName(nest),988,664,13,P.inkDark,'center',104);
  if(nest.nestBonus>0){
   rr(c,1012,594,34,20,6);c.fillStyle='#126340';c.fill();
   c.strokeStyle=P.heal;c.lineWidth=1.2;c.stroke();
   text(c,`+${nest.nestBonus}`,1029,609,F.bold(12.5),P.parchmentTop,'center');}}
 else{
  c.save();c.setLineDash([6,5]);rr(c,932,606,112,62,8);
  c.strokeStyle='#6A5A3A';c.lineWidth=1.6;c.stroke();c.restore();
  drawIcon(c,'nest',988,630,30,'#8E8471');
  text(c,'Stash · 0 Glint',988,660,F.reg(13),P.inkMuted,'center');}
 hb(app,'nest',922,580,132,96,{kind:'nest'});
 drawPanel(c,922,684,62,104,{r:8});
 drawCardBack(c,934,716,38,54,null);
 text(c,'DECK',953,704,F.bold(13),P.brassMid,'center');
 c.beginPath();c.arc(968,720,14,0,Math.PI*2);
 c.fillStyle=P.brassBright;c.fill();c.strokeStyle='#FFF4CC';c.lineWidth=1.5;c.stroke();
 text(c,String((duel.playerDeck||[]).length),968,725,F.num(14),P.inkDark,'center');
 drawPanel(c,992,684,62,104,{r:8,fill:P.panelQuiet});
 text(c,'DISC',1023,704,F.bold(13),P.inkMuted,'center');
 text(c,String((duel.playerDiscard||[]).length),1023,754,F.num(27),P.inkLight,'center');
 if((duel.playerDiscard||[]).length){
  const top=duel.playerDiscard[duel.playerDiscard.length-1];
  drawEmblem(c,suitOf(top),1023,772,9,{colourblind:cb});}
 drawButton(c,app,'btn_hint',1064,580,96,40,'HINT [T]',{action:'hint'});
 drawButton(c,app,'btn_undo',1168,580,96,40,duel.undoLocked?'UNDO':'UNDO [Z]',
  {action:'undo',icon:duel.undoLocked?'lock':null,
   disabled:duel.canUndo===false||duel.undoLocked
    ||(Array.isArray(duel.undoStack)&&!duel.undoStack.length)});
 drawButton(c,app,'btn_clash',1064,630,200,74,'CLASH!',
  {action:'clash',primary:true,display:true,fontSize:29,r:12});
 text(c,'[Enter]',1164,694,F.bold(12),'rgba(29,23,18,0.75)','center');
 drawButton(c,app,'btn_pause',1064,714,96,36,'PAUSE',{action:'pause',icon:'pause'});
 drawButton(c,app,'btn_help2',1168,714,96,36,'HELP [H]',{action:'help'});
 text(c,'1-6 · QWE · S · T · Z',1164,772,F.reg(13),P.inkMuted,'center');}
