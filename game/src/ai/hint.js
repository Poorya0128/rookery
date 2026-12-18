// Fair hint: visible board only. Hidden rival cards estimated (suit crest 3.5, veiled 4.5).
import {CARD_CATALOG,getEffectiveCost} from '../data/cards.js';
import {VENUE_MAP} from '../data/campaign.js';
import {evaluatePerchSide} from '../rules/combos.js';

function estRivalCards(perch){
 return perch.rival.map((c,i)=>c.faceUp?c:
  c.veiled?{uid:'est'+i,id:'A3',suit:null,baseValue:4.5,nestBonus:0,faceUp:false,veiled:true}
  :{uid:'est'+i,id:'A3',suit:c.suit,baseValue:3.1+i*0.4,nestBonus:0,faceUp:false,veiled:false});
}
function scoreLine(duel,placements){
 // placements: [{card,perch}] added on top of current player perch cards.
 let swing=0;const totals=[0,0,0];
 for(let p=0;p<3;p++){
  const mine=[...duel.perches[p].player,...placements.filter(x=>x.perch===p).map(x=>x.card)];
  const pe=evaluatePerchSide(mine,duel.perches[p].rival,
   {isPlayer:true,handCount:duel.playerHand.length,trinkets:duel.trinkets,venue:duel.perches[p].venue});
  const re=evaluatePerchSide(estRivalCards(duel.perches[p]),mine,
   {isPlayer:false,venue:duel.perches[p].venue,rivalId:duel.rival?.id});
  totals[p]=pe.total;
  const diff=pe.total-re.total;
  if(diff>0)swing+=Math.max(0,diff+pe.strike-re.ward)+pe.mend+1.2*Math.min(2,pe.gild);
  else if(diff<0)swing-=Math.max(0,-diff+re.strike-pe.ward);
 }
 for(const {card,perch} of placements){
  const kw=CARD_CATALOG[card.id].kw,hidden=duel.perches[perch].rival.filter(c=>!c.faceUp).length;
  const anyHidden=duel.perches.some(pp=>pp.rival.some(c=>!c.faceUp));
  if(kw.peekAll&&hidden>=2)swing+=1.35;else if((kw.peek||kw.peekAll)&&anyHidden)swing+=0.9;
 }
 return {swing,totals};
}
export function findBestHintLine(duel){
 if(!duel||duel.phase!=='planning')return 'No affordable plays left — press CLASH! [Enter]';
 const pool=[...duel.playerHand,...(duel.playerNest?[duel.playerNest]:[])];
 let beam=[{placements:[],glint:duel.playerGlint,swing:scoreLine(duel,[]).swing}];
 let best=beam[0];
 for(let depth=0;depth<3;depth++){
  const next=[];
  for(const state of beam){
   const used=new Set(state.placements.map(x=>x.card.uid));
   for(const card of pool){
    if(used.has(card.uid))continue;
    const cost=getEffectiveCost(CARD_CATALOG[card.id],true,duel.trinkets);
    if(cost>state.glint)continue;
    for(let p=0;p<3;p++){
     if(duel.perches[p].player.length+state.placements.filter(x=>x.perch===p).length>=4)continue;
     const placements=[...state.placements,{card,perch:p}];
     next.push({placements,glint:state.glint-cost,swing:scoreLine(duel,placements).swing});
    }
   }
  }
  if(!next.length)break;
  next.sort((a,b)=>b.swing-a.swing);
  beam=next.slice(0,6);
  if(beam[0].swing>best.swing)best=beam[0];
  if(duel.playerGlint<4&&depth>=1)break;
 }
 if(!best.placements.length)return 'No affordable plays left — press CLASH! [Enter]';
 const keys=['Q','W','E'],groups=[[],[],[]];
 for(const x of best.placements)groups[x.perch].push(x.card.id);
 const parts=groups.map((g,p)=>g.length?`${g.join(' + ')} -> ${VENUE_MAP[duel.perches[p].venue]?.name} [${keys[p]}]`:null).filter(Boolean);
 const {totals}=scoreLine(duel,best.placements);
 const shown=groups.map((g,p)=>g.length?`+${totals[p]}`:null).filter(Boolean).join(' & ');
 let text=`HINT: Play ${parts.join(', ')} (${shown})`;
 if(text.length>90)text=`HINT: Play ${best.placements.map(x=>`${x.card.id}[${keys[x.perch]}]`).join(' ')} (${shown})`;
 return text.slice(0,90);
}
