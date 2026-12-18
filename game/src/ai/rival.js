// Rival AI: bounded subset/distribution search, habit counter-pick, hidden commitment.
import{CARD_CATALOG,SUITS,COUNTERED_BY}from'../data/cards.js';
import{VENUE_MAP}from'../data/campaign.js';
import{evaluatePerchSide}from'../rules/combos.js';
import{shuffleArray}from'../state/storage.js';

export function habitWeight(duel){
 const d=duel.config?.difficulty||'trickster',corvus=duel.rival?.id==='corvus';
 if(d==='fledgling')return corvus&&duel.round>=3?0.5:0;
 if(d==='sovereign')return duel.round>=2?1:0;
 return duel.round>=(corvus?2:3)?(corvus?1:0.5):0;} // trickster
function subsets(hand,maxSize,glint){
 const out=[],rec=(i,picked,cost)=>{
  if(picked.length)out.push([...picked]);
  if(picked.length>=maxSize)return;
  for(let j=i;j<hand.length;j++){const c=CARD_CATALOG[hand[j].id].cost;
   if(cost+c<=glint){picked.push(hand[j]);rec(j+1,picked,cost+c);picked.pop();}}};
 rec(0,[],0);return out;}
function distributions(sub,duel){
 const plans=[],seen=new Set(),add=assign=>{
  const key=assign.map(a=>a.map(c=>c.id).sort().join('+')).join('|');
  if(!seen.has(key)){seen.add(key);plans.push(assign);}};
 for(let p=0;p<3;p++){const a=[[],[],[]];a[p]=[...sub];add(a);}
 const spread=[[],[],[]];sub.forEach((c,i)=>spread[i%3].push(c));add(spread);
 const pref=duel.rival?.preferredPerch??1,anch=[[],[],[]];
 sub.forEach((c,i)=>anch[i===0?pref:(pref+1)%3].push(c));add(anch);
 const suitFit=[[],[],[]];
 for(const c of sub){let best=0,bs=-1;
  for(let p=0;p<3;p++){
   const ev=evaluatePerchSide([...suitFit[p],c],[],
    {isPlayer:false,venue:duel.perches[p].venue,rivalId:duel.rival?.id});
   if(ev.total>bs){bs=ev.total;best=p;}}
  suitFit[best].push(c);}
 add(suitFit);
 return plans.filter(a=>a.every(x=>x.length<=4));}
const sum=(cards,f)=>cards.reduce((s,c)=>s+f(c),0);
const suitN=(cards,suit)=>cards.filter(c=>c.suit===suit).length;
export function planRivalCommitment(duel){
 const diff=duel.config?.difficulty||'trickster',rid=duel.rival?.id;
 const hw=habitWeight(duel),target=duel.habits?.counterTargetSuit;
 let subs=subsets(duel.rivalHand,diff==='fledgling'?3:4,duel.rivalGlint);
 subs.sort((a,b)=>sum(b,c=>c.baseValue)-sum(a,c=>c.baseValue));
 subs=subs.slice(0,20);
 let best=null;
 for(const sub of subs)for(const assign of distributions(sub,duel)){
  let score=0;const spent=sum(sub,c=>CARD_CATALOG[c.id].cost);
  for(let p=0;p<3;p++){
   if(!assign[p].length)continue;
   const venue=duel.perches[p].venue;
   const ev=evaluatePerchSide(assign[p],duel.perches[p].player,
    {isPlayer:false,handCount:duel.rivalHand.length-sub.length,venue,rivalId:rid});
   score+=ev.total+ev.strike*0.6+ev.mend*0.5+ev.gild*0.7;
   // Archetype biases.
   if(rid==='pipkin'&&p===2)score+=1.5*suitN(assign[p],'emerald');
   if(rid==='vesper'&&p===1)score+=1.8*suitN(assign[p],'sapphire');
   if(rid==='rook'&&(venue==='clockwork_dormer'||venue==='gilded_weathervane'))
    score+=2*suitN(assign[p],'amber')+(ev.twin>0?2:0);
   if(rid==='shrike')score+=2.2*Math.max(0,suitN(assign[p],'ruby')-1);
   if(rid==='corvus'&&venue==='lantern_bridge'&&ev.prism>0)score+=1.5;
   if(hw>0&&target)score+=hw*3*suitN(assign[p],target);}
  score-=0.2*(duel.rivalGlint-spent);
  if(diff==='fledgling')score+=(duel.rng()-0.5)*4;
  const cand={assign,spent,score,value:sum(sub,c=>c.baseValue),
   key:assign.map((a,p)=>`p${p}:${a.map(c=>c.id).sort().join('+')}`).join('|')};
  if(!best||cand.score>best.score+1e-9||(Math.abs(cand.score-best.score)<=1e-9&&
   (cand.spent>best.spent||(cand.spent===best.spent&&(cand.value>best.value||
   (cand.value===best.value&&cand.key<best.key))))))best=cand;}
 if(!best){duel.rivalIntent=rivalIntentText(duel);return[];}
 const committed=[];
 for(let p=0;p<3;p++)for(const card of best.assign[p]){
  duel.rivalHand.splice(duel.rivalHand.indexOf(card),1);
  card.faceUp=false;card.veiled=false;
  duel.perches[p].rival.push(card);committed.push(card);}
 duel.rivalGlint-=best.spent;
 // Rival SWIFT draws immediately (cap 6, reshuffle discard if needed).
 for(const card of committed)if(CARD_CATALOG[card.id].kw.swift&&duel.rivalHand.length<6){
  if(!duel.rivalDeck.length&&duel.rivalDiscard.length){
   duel.rivalDeck.push(...duel.rivalDiscard.splice(0));shuffleArray(duel.rivalDeck,duel.rng);}
  if(duel.rivalDeck.length)duel.rivalHand.push(duel.rivalDeck.pop());}
 // Corvus veil: highest cost, then value, then rightmost perch, then leftmost slot.
 if(rid==='corvus'&&committed.length){
  let pick=null;
  for(let p=2;p>=0;p--)for(const c of duel.perches[p].rival)
   if(!pick||CARD_CATALOG[c.id].cost>CARD_CATALOG[pick.id].cost||
    (CARD_CATALOG[c.id].cost===CARD_CATALOG[pick.id].cost&&c.baseValue>pick.baseValue))pick=c;
  if(pick)pick.veiled=true;}
 duel.rivalIntent=rivalIntentText(duel);
 return committed;}
export function rivalIntentText(duel){
 const counts=duel.perches.map(p=>p.rival.length),n=sum(counts,x=>x);
 if(!n)return'Holds back (0 cards committed)';
 let heavy=0;for(let p=1;p<3;p++)if(counts[p]>counts[heavy])heavy=p;
 const spent=duel.rivalGlintCap-duel.rivalGlint;
 let text=`Commits ${n} card${n>1?'s':''} (${spent}/${duel.rivalGlintCap} Glint) · Heavy: ${VENUE_MAP[duel.perches[heavy].venue]?.name||''}`;
 const hw=habitWeight(duel),fav=duel.habits?.playerFavoriteSuit;
 if(hw>0&&fav&&duel.habits?.counterTargetSuit){
  const cnt=duel.habits.lastSuitCounts?.[fav]||2,t=duel.habits.counterTargetSuit;
  text+=` · READS YOU: ${cnt}× ${SUITS[fav].name} -> brings ${SUITS[t].name} ${SUITS[t].glyph}`;}
 return text;}
export{COUNTERED_BY};
