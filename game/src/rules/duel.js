// ROOKERY duel rules (compact)
import{CARD_CATALOG as CC,STARTER_DECKS as SD,getEffectiveCost as gec,COUNTERED_BY as CB}from'../data/cards.js';import{RIVALS as RV,VENUES as VN,PRESETS as PR,DIFFICULTIES as DF}
from'../data/campaign.js';import{createPrng,shuffleArray as sh}from'../state/storage.js';import{evaluatePerchSide as ev}from'./combos.js';import{checkFinalJudgement as cfj,evalSide as es}
from'./clash.js';import{planRivalCommitment as prc,rivalIntentText as rit}from'../ai/rival.js';import{findBestHintLine as hint}from'../ai/hint.js';const{min,max,floor}
=Math,has=(d,t)=>d.trinkets.includes(t),bad=reason=>({ok:!1,reason,peeked:[]}),no=reason=>({ok:!1,reason});const inst=(uid,id,faceUp)=>({uid,id,suit:CC[id].suit,baseValue:CC[id].value,nestBonus:0,faceUp,veiled:!1}
);function dc(d,who,n){const hand=d[who+'Hand'],deck=d[who+'Deck'],disc=d[who+'Discard'];let drawn=0;while(drawn<n&&hand.length<6){if(!deck.length){if(!disc.length)break;
for(const c of disc){c.nestBonus=0;c.veiled=!1;c.faceUp=who=='player'}deck.push(...disc.splice(0));sh(deck,d.rng)}hand.push(deck.pop());drawn++}return drawn}export const createDuelState=(config={
})=>{const cfg={mode:'campaign',deckId:'balanced',rivalIndex:0,difficulty:'trickster',seed:1,trinkets:[],wave:1,...config};const{mode,deckId,rivalIndex,difficulty,seed,trinkets,wave}
=cfg;const rng=createPrng(seed),rival=RV[rivalIndex]||RV[0],deck=SD.find(d=>d.id===deckId)||SD[deckId]||SD[0];let pids=cfg.perchIds||PR.find(p=>p.id===cfg.presetId)?.perchIds||null;
if(!pids&&mode=='campaign')pids=rival.campaignPerches;if(!pids)pids=sh(VN.map(v=>v.id),rng).slice(0,3);const playerDeck=deck.cardIds.map((id,i)=>inst('p_'+i,id,!0));
sh(playerDeck,rng);const rivalDeck=rival.deckIds.map((id,i)=>inst('r_'+i,id,!1));sh(rivalDeck,rng);const heart=trinkets.includes('gilded_heart')?6:0,pLife=(DF[difficulty]?.playerLife??30)+heart,rLife=rival.life[difficulty]+(mode=='gauntlet'?(wave-1)*3:0),d={
config:cfg,seed,rng,round:1,phase:'planning',playerLife:pLife,playerMaxLife:pLife,playerStartLife:pLife,rivalLife:rLife,rivalMaxLife:rLife,rivalStartLife:rLife,playerDeck,playerHand:[],playerDiscard:[],playerNest:null,rivalDeck,rivalHand:[],rivalDiscard:[],perches:pids.map(venue=>({
player:[],rival:[],venue})),playerGlint:0,playerGlintCap:0,rivalGlint:0,rivalGlintCap:0,playerCarryGlint:0,rivalCarryGlint:0,undoStack:[],undoLocked:!1,stashedThisRound:!1,lastPlay:null,log:[`Duel vs ${rival.name} (${rival.title})`],stats:{
damageDealt:0,damageTaken:0,playerEffectiveHealed:0,rivalEffectiveHealed:0,perchesWon:0,perchesLost:0,combosTriggered:0,bestPlay:null,turningPoint:null},outcome:null,rival,deck,trinkets:[...trinkets],hint:'',rivalIntent:'',clashEvents:[],deckSize:deck.cardIds.length,rivalDeckSize:rival.deckIds.length,habits:{
playerFavoriteSuit:null,counterTargetSuit:null,lastSuitCounts:{}}};startRound(d);return d};export const startRound=(d)=>{if(d.outcome){d.phase='over';return d}const base=min(7,3+d.round);
d.playerGlintCap=min(10,base+(has(d,'lantern_wick')?1:0)+d.playerCarryGlint);d.rivalGlintCap=min(10,base+(d.rival.id=='rook'&&(d.round==3||d.round==5)?1:0)+d.rivalCarryGlint);
d.playerGlint=d.playerGlintCap;d.rivalGlint=d.rivalGlintCap;d.playerCarryGlint=0;d.rivalCarryGlint=0;for(const who of['player','rival']){const hand=who=='player'?d.playerHand:d.rivalHand;
dc(d,who,min(6-hand.length,max(3,5-hand.length)))}prc(d);if(has(d,'telescope_eye')&&(d.round==1||d.round==3)){const hidden=d.perches.flatMap(p=>p.rival).filter(c=>!c.faceUp),pick=hidden.find(c=>c.veiled)||hidden[floor(d.rng()*hidden.length)];
if(pick){pick.faceUp=!0;pick.veiled=!1;d.log.push(`Telescope Eye revealed ${CC[pick.id].name}`)}}d.undoStack=[];d.undoLocked=!1;d.stashedThisRound=!1;d.lastPlay=null;
d.phase='planning';d.clashEvents=[];d.rivalIntent=rit(d);d.hint=hint(d);d.log.push(`Round ${d.round}: Glint ${d.playerGlintCap} · ${d.rivalIntent}`);return d};const UKEYS=['playerNest','playerGlint','stashedThisRound','lastPlay'];
function sn(d){const s={playerHand:[...d.playerHand],perchPlayer:d.perches.map(p=>[...p.player])};for(const k of UKEYS)s[k]=d[k];d.undoStack.push(s)}export const playCardToPerch=(d,source,idx,pi)=>{
if(d.phase!='planning')return bad('Not planning phase');const fromNest=source=='nest',card=fromNest?d.playerNest:d.playerHand[idx];if(!card)return bad('No such card');
if(pi<0||pi>2)return bad('No such perch');if(d.perches[pi].player.length>=4)return bad('Perch full (4/4)');const def=CC[card.id],kw=def.kw,cost=gec(def,!0,d.trinkets),P=d.perches[pi];
if(cost>d.playerGlint)return bad(`Need ${cost} Glint`);const prevTotal=es(d,pi,!0).total;sn(d);if(fromNest)d.playerNest=null;else d.playerHand.splice(idx,1);d.playerGlint-=cost;
card.faceUp=!0;P.player.push(card);const peeked=[];if(kw.peekAll){for(const c of P.rival)if(!c.faceUp){c.faceUp=!0;c.veiled=!1;peeked.push(c)}}else if(kw.peek){
for(let k=0;k<3&&!peeked.length;k++){const c=d.perches[(pi+k)%3].rival.find(x=>!x.faceUp);if(c){c.faceUp=!0;c.veiled=!1;peeked.push(c)}}}if(kw.swift)dc(d,'player',1);
if(kw.peek||kw.peekAll||kw.swift){d.undoLocked=!0;d.undoStack=[]}d.lastPlay={cardId:card.id,perchIdx:pi,prevTotal,nextTotal:es(d,pi,!0).total};d.hint=hint(d);return{ok:!0,peeked}
};export const stashToNest=(d,idx)=>{if(d.phase!='planning')return no('Not planning phase');if(d.stashedThisRound)return no('1 stash per round');if(d.playerNest)return no('Play nested card first');
const card=d.playerHand[idx];if(!card)return no('No such card');sn(d);d.playerHand.splice(idx,1);card.nestBonus=0;d.playerNest=card;d.stashedThisRound=!0;d.hint=hint(d);
return{ok:!0}};export const undoLast=(d)=>{if(d.phase!='planning'||d.undoLocked||!d.undoStack.length)return!1;const s=d.undoStack.pop();d.playerHand=s.playerHand;
d.perches.forEach((p,i)=>p.player=s.perchPlayer[i]);for(const k of UKEYS)d[k]=s[k];d.hint=hint(d);return!0};export const endRoundCleanup=(d)=>{if(d.outcome){d.phase='over';
return!1}const counts={},sums={};let bestSuit=null,bestVal=-1;for(const c of d.perches.flatMap(p=>p.player)){counts[c.suit]=(counts[c.suit]||0)+1;sums[c.suit]=(sums[c.suit]||0)+c.baseValue}
for(const suit of['ruby','emerald','sapphire','amber'])if(counts[suit]>=2&&sums[suit]>bestVal){bestVal=sums[suit];bestSuit=suit}d.habits={playerFavoriteSuit:bestSuit,counterTargetSuit:bestSuit?CB[bestSuit]:null,lastSuitCounts:counts}
;for(const p of d.perches){for(const c of p.player){c.nestBonus=0;c.faceUp=!0;c.veiled=!1;d.playerDiscard.push(c)}for(const c of p.rival){c.nestBonus=0;c.faceUp=!1;
c.veiled=!1;d.rivalDiscard.push(c)}p.player=[];p.rival=[]}if(d.playerNest){const c=d.playerNest,velvet=has(d,'velvet_nest'),a3=c.id=='A3',gain=(velvet?2:1)+(a3&&c.nestBonus==0?1:0),cap=velvet&&a3?4:(velvet||a3)?3:2;
c.nestBonus=min(cap,c.nestBonus+gain);d.log.push(`Nest ${c.id} grows to +${c.nestBonus}`)}d.playerCarryGlint=min(2,d.playerCarryGlint+d.playerGlint);d.rivalCarryGlint=min(2,d.rivalCarryGlint+d.rivalGlint);
d.round++;if(d.round>8){cfj(d);return!0}startRound(d);return!0};export const autoPlayRound=(d)=>{let played=0;const P=d.perches,H=d.playerHand,er=p=>P[p].rival.map((c,i)=>c.faceUp?c:{
uid:'e'+i,id:'A3',suit:c.veiled?null:c.suit,baseValue:c.veiled?4.5:3.1+i*.4,nestBonus:0,faceUp:!1,veiled:c.veiled});const swing=pl=>{let total=0;for(let p=0;p<3;
p++){const mine=[...P[p].player,...pl.filter(x=>x.perch===p).map(x=>x.card)],pe=ev(mine,P[p].rival,{isPlayer:!0,handCount:H.length,trinkets:d.trinkets,venue:P[p].venue}
);const re=ev(er(p),mine,{isPlayer:!1,venue:P[p].venue,rivalId:d.rival?.id});const diff=pe.total-re.total;total+=diff>0?max(0,diff+pe.strike-re.ward)+pe.mend+1.2*min(2,pe.gild):diff<0?-max(0,-diff+re.strike-pe.ward):0}
return total};for(let iter=0;iter<4&&d.phase=='planning';iter++){const pool=[...H.map(card=>({card,source:'hand'})),...(d.playerNest?[{card:d.playerNest,source:'nest'}
]:[])];let beam=[{pl:[],glint:d.playerGlint,score:swing([])}],best=beam[0];for(let depth=0;depth<3;depth++){const next=[];for(const st of beam){const used=new Set(st.pl.map(x=>x.card.uid));
for(const{card,source}of pool){if(used.has(card.uid))continue;const cost=gec(CC[card.id],!0,d.trinkets);if(cost>st.glint)continue;for(let p=0;p<3;p++){if(P[p].player.length+st.pl.filter(x=>x.perch===p).length>=4)continue;
const pl=[...st.pl,{card,source,perch:p}];next.push({pl,glint:st.glint-cost,score:swing(pl)})}}}if(!next.length)break;next.sort((a,b)=>b.score-a.score);beam=next.slice(0,4);
if(beam[0].score>best.score)best=beam[0]}if(!best.pl.length)break;const pk=x=>CC[x.card.id].kw.peek||CC[x.card.id].kw.peekAll?1:0,ordered=[...best.pl].sort((a,b)=>pk(b)-pk(a));
let pgd=!1;for(const x of ordered){const idx=x.source=='nest'?0:H.indexOf(x.card);if(idx<0)continue;if(playCardToPerch(d,x.source,idx,x.perch).ok){played++;pgd=!0}
}if(!pgd)break}if(d.phase=='planning'&&!d.playerNest&&!d.stashedThisRound&&H.length>1){let idx=0;H.forEach((c,i)=>{if(c.baseValue<H[idx].baseValue)idx=i});stashToNest(d,idx)}
return played};
