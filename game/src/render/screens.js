// ROOKERY screens: title, victory, defeat.
import{drawBackdrop,drawPanel,drawButton,drawCardFace,text,rr,F,PALETTE as P,grad,
 listOf,cardDef,rivalOf,trinketOf,wrapText,hb,cbOf,shortRival,textFit}from'./board.js';
import{drawPortrait,drawIcon,drawEmblem}from'./art.js';
import{RIVALS,TRINKETS}from'../data/campaign.js';
import{STARTER_DECKS}from'../data/cards.js';

const saveOf=app=>app.save||{};
const statsOf=app=>(app.duel&&app.duel.stats)||app.stats||{};
const pick=(obj,keys,dflt)=>{for(const k of keys)if(obj&&obj[k]!=null)return obj[k];return dflt;};
function goldTitle(c,str,x,y,size,align='left'){
 c.save();c.font=F.display(size);c.textAlign=align;c.textBaseline='alphabetic';
 c.shadowColor='rgba(0,0,0,0.65)';c.shadowBlur=8;c.shadowOffsetY=4;
 c.fillStyle=grad(c.createLinearGradient(0,y-size,0,y),
  [[0,'#FFF2B2'],[0.55,P.brassMid],[1,'#8F6314']]);
 c.fillText(str,x,y);c.restore();}
function stars(c,cx,y,earned,r=16,gap=48){
 for(let i=0;i<3;i++)
  drawIcon(c,'star',cx+(i-1)*gap,y,r*2,i<earned?P.brassBright:'#4A4232');}
function statTiles(c,tiles,y,border){
 tiles.forEach(([label,value],i)=>{const x=140+i*254;
  drawPanel(c,x,y,238,100,{border:border||P.brassMid});
  textFit(c,label,x+119,y+30,14,P.brassMid,'center',224);
  textFit(c,String(value),x+119,y+82,44,P.inkLight,'center',224,'num');});}
function statValues(app){
 const d=app.duel||{},s=statsOf(app),won=pick(s,['perchesWon','perchWins'],0);
 const total=pick(s,['perchesTotal','perchesPlayed'],won+pick(s,['perchesLost'],0)||'—');
 const score=pick(s,['score'],(app.score&&app.score.score)??0);
 return[['ROUNDS',pick(s,['rounds'],d.round??'—')],['PERCHES WON',`${won} / ${total}`],
  ['DAMAGE DEALT / TAKEN',`${pick(s,['damageDealt','dealt'],0)} / ${pick(s,['damageTaken','taken'],0)}`],
  ['COMBOS · SCORE',`${pick(s,['combos','comboCount','combosTriggered'],0)} · ${Number(score).toLocaleString('en-US')}`]];}
const wrapLines=(c,str,x,y,font,color,maxW,lines,step,align)=>{
 c.font=font;
 wrapText(c,str,maxW,lines).forEach((ln,i)=>text(c,ln,x,y+i*step,font,color,align));};

export function drawTitleScreen(c,app){
 drawBackdrop(c,app);
 c.fillStyle='rgba(10,18,16,0.30)';c.fillRect(10,10,1260,780);
 const save=saveOf(app);
 goldTitle(c,'ROOKERY',48,118,92);
 textFit(c,'A Rooftop Card Duel of Rival Magpie Courts',50,154,23,'#F0E6D0','left',560,'italic');
 c.strokeStyle=P.panelBorder;c.lineWidth=1.5;
 c.beginPath();c.moveTo(50,166);c.lineTo(468,166);c.stroke();
 drawIcon(c,'feather',486,166,22,P.brassMid);
 const records=save.records||{},campaign=save.campaign||{};
 const bestScore=Math.max(pick(save,['bestScore','best'],0),records.bestCampaignScore||0,
  records.bestQuickScore||0,campaign.totalScore||0,
  ...Object.values(save.bestScores||{}).map(Number).filter(Number.isFinite),0);
 const featsDone=typeof save.feats==='object'&&save.feats
  ?Object.values(save.feats).filter(Boolean).length:pick(save,['featsUnlocked'],0);
 drawPanel(c,996,36,236,68);
 textFit(c,`BEST SCORE ${Number(bestScore).toLocaleString('en-US')}`,
  1114,65,17,P.brassBright,'center',220,'num');
 textFit(c,`FEATS ${featsDone}/8 · WINS ${Math.max(save.wins||0,records.totalWins||0)}`,
  1114,90,14,P.inkLight,'center',220,'reg');
 const inCampaign=!!(campaign.active||save.campaignActive);
 if(inCampaign){
  drawButton(c,app,'btn_campaign',48,184,320,56,'▶ CONTINUE CAMPAIGN',
   {action:'campaign',primary:true,fontSize:19,r:12});
  drawButton(c,app,'btn_new',376,184,92,56,'NEW',
   {action:'new_campaign',danger:true,fontSize:17,r:12});}
 else drawButton(c,app,'btn_campaign',48,184,420,56,'▶ PLAY CAMPAIGN  [Enter]',
  {action:'campaign',primary:true,fontSize:21,r:12});
 for(const[id,x,label,action]of[['btn_quick',48,'QUICK DUEL','quick'],
  ['btn_daily',191,'DAILY SEED','daily'],['btn_gauntlet',334,'GAUNTLET','gauntlet']])
  drawButton(c,app,id,x,252,134,44,label,{action,fontSize:15});
 const diffs=['Fledgling','Trickster','Sovereign'];
 const diff=pick(app,['difficulty'],pick(save,['difficulty'],1));
 text(c,'RIVAL',48,337,F.bold(13.5),P.brassMid);
 diffs.forEach((label,i)=>drawButton(c,app,`btn_difficulty_${i}`,108+i*112,308,106,44,
  label,{action:`diff_${i}`,selected:diff===i||diff===label.toLowerCase(),fontSize:14}));
 const decks=listOf(STARTER_DECKS);
 const deckNames=(decks.length?decks:[{name:'Balanced'},{name:'Crimson'},{name:'Moonlit'},{name:'Gilded'}])
  .slice(0,4).map(d=>typeof d==='string'?d:d.name||d.id||'Deck');
 const deck=pick(app,['deck','deckIdx'],pick(save,['deck','deckIdx'],0));
 text(c,'DECK',48,393,F.bold(13.5),P.brassMid);
 deckNames.forEach((label,i)=>drawButton(c,app,`btn_deck_${i}`,108+i*91,364,87,44,
  label.split(' ')[0],{action:`deck_${i}`,selected:deck===i||deck===label,fontSize:14.5}));
 for(const[id,x,label,action]of[['btn_help',48,'RULES [H]','help'],
  ['btn_codex',155,'CODEX [C]','codex'],['btn_settings',262,'SETTINGS','settings'],
  ['btn_sound',369,app.settings&&app.settings.sound===false?'SOUND OFF':'SOUND ON','sound']])
  drawButton(c,app,id,x,420,99,44,label,{action,fontSize:14.5});
 drawPanel(c,48,478,420,82,{fill:P.panelQuiet});
 [['ruby','emerald'],['emerald','sapphire'],['sapphire','amber'],['amber','ruby']]
  .forEach(([a,b],i)=>{
   const cx=66+(i%2)*212,cy=500+Math.floor(i/2)*38;
   drawEmblem(c,a,cx,cy,11);text(c,'beats',cx+16,cy+5,F.reg(14),P.inkMuted);
   drawEmblem(c,b,cx+76,cy,11);text(c,'+2 each',cx+92,cy+5,F.bold(14),P.brassBright);});
 const cb=cbOf(app);
 [['R8',706,338,-0.18],['E8',850,314,-0.06],['S8',994,314,0.06],['A8',1138,338,0.18]]
  .forEach(([id,cx,cy,rot])=>{
   const def=cardDef(id);
   c.save();c.translate(cx,cy);c.rotate(rot);
   drawCardFace(c,{id,suit:def.suit,baseValue:def.value??8,faceUp:true},
    -86,-120,172,240,{colourblind:cb});
   c.restore();});
 drawPanel(c,48,588,1184,182,{r:12});
 text(c,'FIVE-RIVAL CAMPAIGN LADDER',64,616,F.bold(14.5),P.brassMid);
 const rivals=listOf(RIVALS).slice(0,5);
 const stage=campaign.rivalIdx??campaign.rivalIndex
  ??pick(save,['campaignIndex','campaignStage','stage'],0);
 const beaten=records.beaten||save.beaten||save.rivalsBeaten||[];
 const starMap=records.stars||save.stars||{};
 c.save();c.setLineDash([7,6]);c.strokeStyle=P.panelBorder;c.lineWidth=2;
 c.beginPath();c.moveTo(166,672);c.lineTo(1110,672);c.stroke();c.restore();
 rivals.forEach((r,i)=>{
  const cx=166+i*236;
  const isBeaten=beaten[i]===true||beaten.includes(r.id)||(inCampaign&&i<stage);
  const isNext=!isBeaten&&i===stage,state=isBeaten?0:isNext?1:2;
  if(isNext){c.beginPath();c.arc(cx,672,42,0,Math.PI*2);
   c.strokeStyle='rgba(242,193,78,0.5)';c.lineWidth=5;c.stroke();}
  drawPortrait(c,r,cx,672,34,{dim:!isBeaten&&!isNext});
  textFit(c,shortRival(r),cx,728,15.5,P.inkLight,'center',214);
  stars(c,cx,744,starMap[i]||starMap[r.id]||(isBeaten?1:0),8,24);
  rr(c,cx-48,755,96,20,6);
  c.fillStyle=['#103D29','#4D3307','#1A2422'][state];c.fill();
  c.strokeStyle=[P.emerald,P.brassBright,'#4A5E55'][state];c.lineWidth=1.2;c.stroke();
  text(c,['BEATEN','NEXT DUEL','LOCKED'][state],cx,770,F.bold(12.5),
   [P.heal,P.brassBright,P.inkMuted][state],'center');});
 if(app.message)textFit(c,app.message,640,793,14,P.brassBright,'center',1100);}

export function drawVictoryScreen(c,app){
 drawBackdrop(c,app);
 const d=app.duel||{},rival=rivalOf(d.rival),s=statsOf(app);
 c.save();c.translate(640,118);c.rotate((app.time||0)*0.05);
 c.fillStyle='rgba(242,193,78,0.10)';
 for(let i=0;i<24;i+=2){const a=i*Math.PI/12;
  c.beginPath();c.moveTo(0,0);
  c.lineTo(Math.cos(a)*900,Math.sin(a)*900);
  c.lineTo(Math.cos(a+Math.PI/12)*900,Math.sin(a+Math.PI/12)*900);
  c.closePath();c.fill();}
 c.restore();
 c.fillStyle='rgba(8,16,13,0.42)';c.fillRect(10,10,1260,780);
 const confetti=[P.brassBright,P.ruby,P.emerald,P.sapphire,P.parchmentTop];
 for(let i=0;i<28;i++){
  const px=30+((i*104729)%1220);
  const py=((i*7919+Math.floor((app.time||0)*(26+(i%5)*9)))%780)+10;
  c.save();c.translate(px,py);c.rotate(i*0.7+(app.time||0));
  c.globalAlpha=0.75;c.fillStyle=confetti[i%confetti.length];
  c.fillRect(-4,-2.5,8,5);c.restore();}
 drawPortrait(c,{id:'player'},120,118,54);
 drawPortrait(c,rival,1160,118,54,{dim:true});
 const complete=d.campaignComplete||s.campaignComplete;
 goldTitle(c,complete?'CAMPAIGN COMPLETE!':'VICTORY',640,106,complete?64:92,'center');
 textFit(c,rival.victoryLine||rival.epilogueWin||'The rival court scatters into the dusk.',
  640,140,18,'#F0E6D0','center',940,'italic');
 textFit(c,`RESOLVE ${d.playerLife??0} / ${d.playerMaxLife??0} · ${String(rival.name||'RIVAL').toUpperCase()} DEFEATED`,
  640,178,28,P.heal,'center',940,'num');
 stars(c,640,206,pick(s,['stars'],(app.score&&app.score.stars)??d.stars??1),18,56);
 statTiles(c,statValues(app),230);
 drawPanel(c,140,342,1000,52,{fill:'#1B2E26',border:P.brassBright});
 const best=pick(s,['bestPlay'],d.bestPlay)||'Best play: the perch that broke their court.';
 textFit(c,typeof best==='string'?`BEST PLAY: ${best}`:`BEST PLAY: ${best.text||''}`,
  640,376,16.5,P.parchmentTop,'center',964);
 const draft=(app.draft||[]).slice(0,3);
 if(draft.length){
  text(c,'CHOOSE 1 TRINKET FOR YOUR COURT  [1 / 2 / 3]',640,426,F.bold(15.5),P.brassBright,'center');
  const sel=app.draftSel??app.selectedTrinket??0;
  draft.forEach((t,i)=>{
   const td=trinketOf(t),x=140+i*342;
   const owned=listOf(TRINKETS).length&&(d.trinkets||[]).includes(td.id);
   drawPanel(c,x,438,316,172,{r:12,border:i===sel?P.brassBright:P.panelBorder,lw:i===sel?3:1.5});
   rr(c,x+14,452,30,24,6);c.fillStyle='#253A33';c.fill();
   c.strokeStyle=P.brassMid;c.lineWidth=1.2;c.stroke();
   text(c,String(i+1),x+29,469,F.bold(14),P.brassBright,'center');
   drawIcon(c,td.icon||td.id,x+158,488,54);
   textFit(c,td.name||td.id,x+158,534,20,P.parchmentTop,'center',292);
   wrapLines(c,td.description||td.text||td.rule||'',x+158,558,F.reg(14),'#D8CEB8',282,3,18,'center');
   if(i===sel){
    rr(c,x+218,452,84,22,6);c.fillStyle='#4D3307';c.fill();
    c.strokeStyle=P.brassBright;c.lineWidth=1.2;c.stroke();
    text(c,owned?'OWNED':'SELECTED',x+260,468,F.bold(12.5),P.brassBright,'center');}
   hb(app,`btn_draft_${i}`,x,438,316,172,{kind:'button',action:`draft_${i}`});});}
 else{
  text(c,'MATCH HIGHLIGHTS',640,426,F.bold(15.5),P.brassBright,'center');
  (s.highlightCards||d.highlightCards||['R8','E8','A8']).slice(0,3).forEach((cd,i)=>{
   const def=cardDef(cd);
   drawCardFace(c,typeof cd==='object'?cd
    :{id:cd,suit:def.suit,baseValue:def.value??8,faceUp:true},394+i*172,442,148,168,{});});}
 const rivals=listOf(RIVALS),nextRivalRaw=d.nextRival
  ||(app.mode==='campaign'&&(app.rivalIdx??0)<rivals.length-1
   ?rivals[(app.rivalIdx??0)+1]:null);
 const next=nextRivalRaw?rivalOf(nextRivalRaw):null;
 if(next&&next.name){
  drawPortrait(c,next,400,682,26);
  textFit(c,`NEXT: ${shortRival(next)}`,436,690,15,P.inkLight,'left',112);}
 drawButton(c,app,'btn_continue',556,654,216,56,
  draft.length?'TAKE & CONTINUE':next?'NEXT RIVAL [Enter]':'PLAY AGAIN [Enter]',
  {action:'continue',primary:true,fontSize:17.5,r:12});
 drawButton(c,app,'btn_menu',784,654,136,56,'TITLE [Esc]',
  {action:'menu',fontSize:16,r:12});
 if(app.message)textFit(c,app.message,640,752,14,P.brassBright,'center',1000);}

export function drawDefeatScreen(c,app){
 drawBackdrop(c,app);
 c.fillStyle=P.defeatScrim;c.fillRect(10,10,1260,780);
 const d=app.duel||{},rival=rivalOf(d.rival),s=statsOf(app);
 c.save();c.strokeStyle='rgba(255,87,104,0.32)';c.lineWidth=1.5;c.lineCap='round';
 for(let i=0;i<14;i++){
  const a=(i/14)*Math.PI*2+0.2;let px=640,py=118;
  c.beginPath();c.moveTo(px,py);
  for(let seg=1;seg<=4;seg++){
   const dist=seg*190,wob=Math.sin(i*12.9+seg*4.7)*26;
   px=640+Math.cos(a)*dist+Math.cos(a+Math.PI/2)*wob;
   py=118+Math.sin(a)*dist*0.72+Math.sin(a+Math.PI/2)*wob;
   c.lineTo(px,py);}
  c.stroke();}
 c.restore();
 for(let i=0;i<12;i++){
  const px=40+((i*6151)%1200);
  const py=780-((i*104729+Math.floor((app.time||0)*(14+(i%4)*6)))%760);
  c.save();c.globalAlpha=0.5+0.3*Math.sin((app.time||0)*2+i);
  c.fillStyle=i%2?P.danger:P.amber;
  c.beginPath();c.arc(px,py,1.8+(i%3),0,Math.PI*2);c.fill();c.restore();}
 drawPortrait(c,{id:'player'},120,124,54,{dim:true});
 c.strokeStyle=P.danger;c.lineWidth=4;c.lineCap='round';
 c.beginPath();
 c.moveTo(88,92);c.lineTo(152,156);c.moveTo(152,92);c.lineTo(88,156);
 c.stroke();
 drawPortrait(c,rival,1160,124,54);
 c.beginPath();c.arc(1160,124,60,0,Math.PI*2);
 c.strokeStyle='rgba(255,87,104,0.65)';c.lineWidth=3;c.stroke();
 c.save();c.font=F.display(92);c.textAlign='center';
 c.shadowColor='rgba(0,0,0,0.7)';c.shadowBlur=8;c.shadowOffsetY=4;
 c.fillStyle=grad(c.createLinearGradient(0,36,0,118),[[0,'#FFD4D9'],[1,P.ruby]]);
 c.fillText('DEFEAT',640,118);c.restore();
 textFit(c,rival.defeatLine||rival.epilogueLose||'The rival court keeps the rooftops tonight.',
  640,154,18,'#E8C8CE','center',940,'italic');
 textFit(c,`YOUR RESOLVE 0 · ${String(rival.name||'RIVAL').toUpperCase()} REMAINING ${d.rivalLife??0}/${d.rivalMaxLife??0}`,
  640,194,27,P.danger,'center',940,'num');
 statTiles(c,statValues(app),222,'#A83848');
 drawPanel(c,140,340,1000,82,{fill:'#361018',border:P.ruby,lw:2});
 text(c,'TURNING POINT',160,366,F.bold(13.5),'#FF8A96');
 const turning=pick(s,['turningPoint'],d.turningPoint)
  ||'One perch swung hard against you. Check the chronicle, then read the tell below.';
 wrapLines(c,typeof turning==='string'?turning:turning.text||'',160,392,
  F.bold(16),P.parchmentTop,960,2,20);
 drawPanel(c,210,438,860,88,{fill:'#1B1722',border:P.brassMid});
 drawPortrait(c,rival,258,482,28);
 text(c,'NEXT TIME, READ THE TELL:',302,466,F.bold(13.5),P.brassBright);
 wrapLines(c,rival.tell||'Watch which suit they stack, and bring its counter.',
  302,494,F.reg(15),P.inkLight,740,2,20);
 drawButton(c,app,'btn_retry',440,566,220,56,'RETRY DUEL [Enter]',
  {action:'retry',primary:true,fontSize:17.5,r:12});
 drawButton(c,app,'btn_menu',680,566,160,56,'TITLE [Esc]',
  {action:'menu',fontSize:16,r:12});
 text(c,'Trinkets and campaign progress are kept. The rematch starts at Round 1.',
  640,662,F.reg(14),P.inkMuted,'center');
 if(app.message)textFit(c,app.message,640,700,14,P.brassBright,'center',1000);}
