// ROOKERY screenshot fixtures: real engine states.
import{createDuelState,playCardToPerch,stashToNest,endRoundCleanup,autoPlayRound}from'../rules/duel.js';
import{resolvePerchClash,computeScore}from'../rules/clash.js';
import{findBestHintLine}from'../ai/hint.js';
import{RIVALS,TRINKETS,VENUE_MAP}from'../data/campaign.js';
import{rivalIntentText}from'../ai/rival.js';
import{STARTER_DECKS,CARD_CATALOG}from'../data/cards.js';
import{draftTrinkets,finishDuel,setModal,setSelected,fxCall}from'../flow/game-flow.js';

const list=v=>Array.isArray(v)?v:Object.entries(v||{})
 .map(([id,x])=>x&&typeof x==='object'?{id,...x}:{id});
const tryCall=(fn,...a)=>{try{return fn?fn(...a):undefined;}catch{return undefined;}};
const trinketIds=n=>list(TRINKETS).slice(0,n).map(t=>t.id??t).filter(Boolean);
const kwOf=c=>CARD_CATALOG[c.id]?.kw||{};
function makeDuel(app,cfg){
 const mode=cfg.mode||'campaign',wave=cfg.wave||1;
 app.duel=createDuelState({mode,seed:cfg.seed,difficulty:cfg.difficulty,
  rivalIdx:cfg.rivalIdx,rivalIndex:cfg.rivalIdx,deckIdx:0,
  deckId:list(STARTER_DECKS)[0]?.id||'balanced',trinkets:cfg.trinkets||[],wave});
 app.mode=mode;app.seed=cfg.seed;app.rivalIdx=cfg.rivalIdx;
 app.difficulty=cfg.difficulty;app.wave=wave;
 app.lastConfig={...cfg,deckIdx:0,presetIdx:0};
 return app.duel;}
function fullRound(duel){
 const roundBefore=duel.round;
 tryCall(autoPlayRound,duel);
 if(duel.outcome)return;
 const planned=(duel.perches||[]).some(p=>(p.player||[]).length>0);
 if(duel.round===roundBefore&&planned){
  for(let p=0;p<3&&!duel.outcome;p++)tryCall(resolvePerchClash,duel,p);
  if(!duel.outcome)tryCall(endRoundCleanup,duel);}}
function playToOutcome(app,cfg,want){
 const run=seed=>{const d=makeDuel(app,{...cfg,seed});
  for(let r=0;r<14&&!d.outcome;r++)fullRound(d);return d;};
 let first=null;
 for(let i=0;i<200;i++){
  const duel=run(cfg.seed+i);
  const got=duel.outcome||(duel.rivalLife<=0?'victory':duel.playerLife<=0?'defeat':null);
  if(got!==want)continue;
  duel.outcome=want;
  if(duel.round>=4&&duel.round<=7)return duel;
  first??=cfg.seed+i;}
 if(first!=null){const duel=run(first);duel.outcome=want;return duel;}
 return app.duel;}
const combosOf=(arr,k)=>{const out=[],rec=(i,p)=>{
 if(p.length===k){out.push([...p]);return;}
 for(let j=i;j<arr.length;j++){p.push(arr[j]);rec(j+1,p);p.pop();}};
 rec(0,[]);return out;};
const venueTheme=(d,p)=>VENUE_MAP[d.perches[p].venue]?.theme;
// Best 3-4 card line covering all 3 perches, leaving hand 3-4.
function planFor(d){
 const hand=d.playerHand||[];let best=null;
 for(const k of[4,3])for(const sub of combosOf(hand,k)){
  const cost=sub.reduce((a,c)=>a+(CARD_CATALOG[c.id]?.cost??9),0);
  if(cost>d.playerGlint)continue;
  const swift=sub.filter(c=>kwOf(c).swift).length;
  const peek=sub.some(c=>kwOf(c).peek||kwOf(c).peekAll);
  const stash=!d.playerNest,finalHand=hand.length-k+swift-(stash?1:0);
  if(finalHand<3||finalHand>4)continue;
  const assign=Array(k).fill(0),tryAssign=i=>{
   if(i===k){
    if(new Set(assign).size<3)return;
    const per=[[],[],[]];sub.forEach((c,j)=>per[assign[j]].push(c));
    let score=(peek?16:0)+swift*3+(k===4?22:0)
     +(d.playerGlint-cost>=2?12:d.playerGlint-cost===1?6:-18)
     +new Set(sub.map(c=>c.suit)).size*3
     +Math.min(10,hand.filter(c=>!sub.includes(c)).reduce((a,c)=>a+c.baseValue,0)*0.5);
    per.forEach((g,p)=>{
     const gv=g.reduce((a,c)=>a+c.baseValue,0);
     score+=gv*1.6+Math.min(gv,8)*1.2-(gv<4?14:0);
     g.forEach(c=>{if(venueTheme(d,p)===c.suit)score+=3;});
     if(g.length===2&&(g[0].suit===g[1].suit||g[0].baseValue===g[1].baseValue))score+=7;
     if(g.length===2&&Math.abs(g[0].baseValue-g[1].baseValue)===1)score+=3;});
    if(!best||score>best.score)
     best={score,stash,plays:sub.map((c,j)=>({uid:c.uid,perch:assign[j]}))};
    return;}
   for(let p=0;p<3;p++){assign[i]=p;tryAssign(i+1);}};
  tryAssign(0);}
 return best;}
// Rival AI concentrates; spread is one of its own candidate plans, so
// re-deal the SAME committed cards (same Glint) 2/1/1 or 1/1/1.
function spreadRival(d){
 const cards=d.perches.flatMap(p=>p.rival).sort((a,b)=>b.baseValue-a.baseValue);
 if(cards.length<3)return;
 const caps=cards.length>=4?[2,1,1]:[1,1,1],placed=[[],[],[]];
 for(const c of cards.slice(0,4)){
  let bp=-1,bs=-1e9;
  for(let p=0;p<3;p++){
   if(placed[p].length>=caps[p])continue;
   const sc=(venueTheme(d,p)===c.suit?4:0)
    +placed[p].filter(x=>x.suit===c.suit||x.baseValue===c.baseValue).length*5
    +(c.faceUp?1:0)-p*0.1;
   if(sc>bs){bs=sc;bp=p;}}
  if(bp>=0)placed[bp].push(c);}
 if(placed.some(g=>!g.length))return;
 d.perches.forEach((p,i)=>{p.rival=placed[i];});
 cards.forEach(c=>{if(c.faceUp)c.peeked=true;});
 d.rivalIntent=rivalIntentText(d);
 const li=d.log.length-1;
 if(li>=0&&/^Round \d+:/.test(d.log[li]))
  d.log[li]=`Round ${d.round}: Glint ${d.playerGlintCap} · ${d.rivalIntent}`;}
function tableShot(app,seed){
 const cfg={rivalIdx:Math.min(3,Math.max(0,list(RIVALS).length-1)),
  difficulty:'sovereign',trinkets:trinketIds(3)};
 const toRound3=sd=>{const d=makeDuel(app,{...cfg,seed:sd});
  fullRound(d);if(!d.outcome)fullRound(d);return d;};
 let best=null;
 for(let i=0;i<120;i++){
  const d=toRound3(seed+i);
  if(d.outcome||d.round<3)continue;
  const committed=d.perches.reduce((a,p)=>a+p.rival.length,0);
  if(committed<3)continue;
  const plan=planFor(d);if(!plan)continue;
  const life=(d.playerLife>=12&&d.playerLife<=30?8:-10)
   +(d.rivalLife>=12&&d.rivalLife<=30?8:-10)-Math.abs(d.playerLife-d.rivalLife)*0.4;
  const score=plan.score+committed*20+life+(d.playerNest?8:0)
   +(d.rivalHand.length>=2&&d.rivalHand.length<=4?4:0);
  if(!best||score>best.score)best={seed:seed+i,plan,score};}
 const d=toRound3(best?best.seed:seed);
 spreadRival(d);
 const peeky=c=>(kwOf(c).peek||kwOf(c).peekAll)?1:0;
 const plays=(best?.plan.plays||[]).map(({uid,perch})=>{
  const card=d.playerHand.find(c=>c.uid===uid);
  return card?{card,perch}:null;}).filter(Boolean);
 plays.sort((a,b)=>peeky(b.card)-peeky(a.card)||a.card.baseValue-b.card.baseValue);
 for(const{card,perch}of plays){
  const idx=d.playerHand.indexOf(card);if(idx<0)continue;
  const res=tryCall(playCardToPerch,d,'hand',idx,perch);
  (res?.peeked||[]).forEach(c=>{c.peeked=true;});}
 if(best?.plan.stash&&!d.playerNest&&d.playerHand.length>3){
  let idx=0;
  d.playerHand.forEach((c,i)=>{if(c.baseValue<d.playerHand[idx].baseValue)idx=i;});
  tryCall(stashToNest,d,idx);}
 const hint=typeof d.hint==='string'?d.hint:tryCall(findBestHintLine,d);
 if(hint){d.hint=hint;d.hintVisible=true;app.hint=hint;}
 app.screen='table';app.clashSeq=null;
 app.message=typeof hint==='string'?hint:hint?.bannerText||'';
 app.messageUntil=1e9;
 fxCall(app,['spawnPlaySnap','snap'],app,'hand',0,1);}

export function applyShot(app,params){
 const p=params instanceof URLSearchParams?Object.fromEntries(params)
  :typeof params==='string'?Object.fromEntries(new URLSearchParams(params.replace(/^\?/,'')))
  :(params||{});
 const shot=p.shot||'title',seed=Number(p.seed)||42;
 app.hover=null;app.hoverId=null;app.clashSeq=null;app.draft=[];app.draftIds=[];
 setModal(app,null);setSelected(app,null);
 if(shot==='title'){
  app.screen='title';app.duel=null;app.deckIdx=0;app.difficulty='trickster';
  app.save.campaign={...app.save.campaign,active:true,rivalIdx:2,rivalIndex:2,deckIdx:0,
   difficulty:'trickster',trinkets:trinketIds(2),totalScore:4415};
  app.save.records={...app.save.records,beaten:[true,true,false,false,false],
   stars:[3,3,0,0,0],totalWins:8,totalDuels:10,bestCampaignScore:4415};}
 else if(shot==='table')tableShot(app,seed);
 else if(shot==='victory'){const t2=trinketIds(2);
  app.save.campaign={...app.save.campaign,active:true,rivalIdx:2,rivalIndex:2,trinkets:t2};
  playToOutcome(app,{seed,rivalIdx:Math.min(2,list(RIVALS).length-1),
   difficulty:'trickster',trinkets:t2},'victory');
  finishDuel(app,'victory');
  if(!app.draft.length){app.draft=draftTrinkets(app,t2,3,seed);
   app.draftIds=app.draft.map(t=>t.id);}
  app.draftSel=Math.min(1,app.draft.length-1);app.ui.selectedTrinketIdx=app.draftSel;
  app.ui.draftOptions=app.draftIds;}
 else if(shot==='defeat'){
  playToOutcome(app,{seed,rivalIdx:Math.min(3,list(RIVALS).length-1),
   difficulty:'sovereign',trinkets:[]},'defeat');
  finishDuel(app,'defeat');}
 else app.screen='title';
 app.score=app.score??tryCall(computeScore,app.duel)??null;
 app.time=1.4;
 if(typeof window!=='undefined')window.__ROOKERY_SHOT_READY=true;
 return app;}
