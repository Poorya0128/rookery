// Sequential perch clash, final judgement, score/stars, reconciliation.
import{CARD_CATALOG,getEffectiveCost}from'../data/cards.js';
import{VENUE_MAP,DIFFICULTIES}from'../data/campaign.js';
import{evaluatePerchSide}from'./combos.js';

export function nightWatchPerch(duel){
 if(duel.rival?.id!=='vesper')return-1;
 for(let p=0;p<3;p++)if(duel.perches[p].rival.some(c=>c.suit==='sapphire'))return p;
 return-1;}
export function evalSide(duel,p,isPlayer){
 const perch=duel.perches[p];
 return evaluatePerchSide(isPlayer?perch.player:perch.rival,isPlayer?perch.rival:perch.player,
  {isPlayer,handCount:isPlayer?duel.playerHand.length:duel.rivalHand.length,trinkets:duel.trinkets,
   venue:perch.venue,rivalId:duel.rival?.id,nightWatch:nightWatchPerch(duel)===p});}
const kwCount=(cards,k)=>cards.filter(c=>CARD_CATALOG[c.id].kw[k]>0).length;
export function resolvePerchClash(duel,p){
 const perch=duel.perches[p],venueName=VENUE_MAP[perch.venue]?.name||perch.venue;
 for(const c of perch.rival){c.faceUp=true;c.veiled=false;}
 const pe=evalSide(duel,p,true),re=evalSide(duel,p,false);
 duel.stats.combosTriggered+=pe.comboAxes;
 const ev={perch:p,venue:perch.venue,venueName,round:duel.round,playerTotal:pe.total,
  rivalTotal:re.total,winner:null,damage:0,strike:0,ward:0,mend:0,gild:0,
  standoff:pe.total===re.total,text:''};
 if(ev.standoff){ev.text=`R${duel.round} ${venueName}: ${pe.total}-${re.total} standoff`;
  duel.log.push(ev.text);duel.clashEvents.push(ev);return ev;}
 const playerWins=pe.total>re.total,win=playerWins?pe:re,lose=playerWins?re:pe;
 const winCards=playerWins?perch.player:perch.rival,loseCards=playerWins?perch.rival:perch.player;
 const margin=win.total-lose.total;
 const strike=win.strike+(playerWins&&duel.trinkets.includes('sharpened_talon')?kwCount(winCards,'strike'):0)
  +(perch.venue==='blood_belfry'?2:0)+(!playerWins&&duel.rival?.id==='shrike'&&margin>=5?1:0);
 const ward=win.pierce?0:lose.ward+(!playerWins&&duel.trinkets.includes('mossy_aegis')?kwCount(loseCards,'ward'):0);
 const damage=Math.max(0,margin+strike-ward),s=duel.stats;
 ev.winner=playerWins?'player':'rival';ev.damage=damage;ev.strike=strike;ev.ward=ward;
 if(playerWins){s.perchesWon++;s.damageDealt+=damage;
  duel.rivalLife=Math.max(0,duel.rivalLife-damage);
  if(damage>(s._bestDamage??-1)){s._bestDamage=damage;
   s.bestPlay=`Round ${duel.round}, ${venueName}: ${pe.total}-${re.total} for ${damage} damage`;}}
 else{s.perchesLost++;s.damageTaken+=damage;
  duel.playerLife=Math.max(0,duel.playerLife-damage);
  if(damage>(s._turnDamage??-1)){s._turnDamage=damage;
   s.turningPoint=`Round ${duel.round}, ${venueName}: Rival won ${re.total}-${pe.total} for ${damage} damage`;}}
 // Winner MEND (clamped, effective heal tracked) + GILD carry (cap 2).
 const side=playerWins?'player':'rival';
 if(win.mend>0){const after=Math.min(duel[side+'MaxLife'],duel[side+'Life']+win.mend);
  ev.mend=after-duel[side+'Life'];duel[side+'Life']=after;s[side+'EffectiveHealed']+=ev.mend;}
 if(win.gild>0){ev.gild=win.gild;
  duel[side+'CarryGlint']=Math.min(2,duel[side+'CarryGlint']+win.gild);}
 ev.text=`R${duel.round} ${venueName}: You ${pe.total}-${re.total} (${playerWins?'-':'+'}${damage}`
  +`${damage===0&&ward>0?', blocked by Ward':''}${ev.mend?`, Mend ${ev.mend}`:''}${ev.gild?`, Gild +${ev.gild}`:''})`;
 duel.log.push(ev.text);duel.clashEvents.push(ev);
 if(duel.rivalLife<=0)duel.outcome='victory';
 else if(duel.playerLife<=0)duel.outcome='defeat';
 if(duel.outcome)duel.phase='over';
 return ev;}
export function checkFinalJudgement(duel){
 if(duel.outcome)return duel.outcome;
 const s=duel.stats;let outcome;
 for(const[a,b]of[[duel.playerLife,duel.rivalLife],[s.damageDealt,s.damageTaken],
  [s.perchesWon,s.perchesLost]])if(a!==b){outcome=a>b?'victory':'defeat';break;}
 outcome??='victory'; // challenger edge: never a draw
 duel.outcome=outcome;duel.phase='over';
 duel.log.push(`Final Judgement: Resolve ${duel.playerLife} vs ${duel.rivalLife}, Damage ${s.damageDealt} vs ${s.damageTaken} — ${outcome}`);
 if(!s.bestPlay)s.bestPlay=`Round 8 Final Judgement (Resolve ${duel.playerLife} vs ${duel.rivalLife})`;
 if(!s.turningPoint)s.turningPoint=s.bestPlay;
 return outcome;}
export function computeScore(duel){
 const mult=DIFFICULTIES[duel.config?.difficulty]?.scoreMult??1,s=duel.stats;
 const score=Math.round((s.damageDealt*10+s.perchesWon*50+s.combosTriggered*75
  +duel.playerLife*25+(duel.outcome==='victory'?500:0))*mult);
 const stars=duel.outcome!=='victory'?0
  :duel.playerLife>=Math.ceil(duel.playerMaxLife*0.5)?3
  :duel.playerLife>=Math.ceil(duel.playerMaxLife*0.25)?2:1;
 return{score,stars};}
export function assertDuelReconciled(duel){
 const fail=m=>{throw new Error(`Reconciliation failed: ${m}`);};
 const pCards=[...duel.playerDeck,...duel.playerHand,...duel.playerDiscard,
  ...(duel.playerNest?[duel.playerNest]:[]),...duel.perches.flatMap(p=>p.player)];
 const rCards=[...duel.rivalDeck,...duel.rivalHand,...duel.rivalDiscard,
  ...duel.perches.flatMap(p=>p.rival)];
 for(const[name,cards,size]of[['player',pCards,duel.deckSize],['rival',rCards,duel.rivalDeckSize]]){
  if(size!=null&&cards.length!==size)fail(`${name} cards ${cards.length}!=${size}`);
  if(new Set(cards.map(c=>c.uid)).size!==cards.length)fail(`duplicate ${name} uid`);}
 for(const p of duel.perches)if(p.player.length>4||p.rival.length>4)fail('perch over capacity');
 if(duel.playerHand.length>6||duel.rivalHand.length>6)fail('hand over 6');
 const s=duel.stats;
 for(const[name,start,delta,healed,life]of[
  ['player',duel.playerStartLife,s.damageTaken,s.playerEffectiveHealed,duel.playerLife],
  ['rival',duel.rivalStartLife,s.damageDealt,s.rivalEffectiveHealed,duel.rivalLife]]){
  const exp=Math.max(0,start-delta+healed);
  if(life!==exp)fail(`${name} resolve ${life}!=${exp}`);}
 if(duel.phase==='planning'){
  const spent=duel.perches.flatMap(p=>p.player)
   .reduce((sum,c)=>sum+getEffectiveCost(CARD_CATALOG[c.id],true,duel.trinkets),0);
  if(spent+duel.playerGlint!==duel.playerGlintCap)
   fail(`glint ${spent}+${duel.playerGlint}!=${duel.playerGlintCap}`);}
 return true;}
