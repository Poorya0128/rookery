// Pure perch evaluation: combos, counter wheel, conditionals, venue/trinket/passive.
import {CARD_CATALOG,COUNTER_MAP} from '../data/cards.js';
const kwOf=c=>CARD_CATALOG[c.id]?.kw||{};
export function evaluatePerchSide(cards,oppCards=[],ctx={}){
 const {isPlayer=true,handCount=0,trinkets=[],venue=null,rivalId=null,nightWatch=false}=ctx;
 const venueId=typeof venue==='string'?venue:venue?.id||null;
 const zero={total:0,base:0,comboBonus:0,counterBonus:0,chips:[],strike:0,ward:0,mend:0,gild:0,
  comboAxes:0,comboAxesCount:0,flock:0,chorus:0,twin:0,prism:0,venueBonus:0,trinketBonus:0,rivalPassiveBonus:0,pierce:false};
 if(!cards?.length)return zero;
 // Combos from suit + baseValue only (nestBonus never changes baseValue).
 const suitCount={},valCount={};
 for(const c of cards){suitCount[c.suit]=(suitCount[c.suit]||0)+1;valCount[c.baseValue]=(valCount[c.baseValue]||0)+1;}
 let flock=0;for(const n of Object.values(suitCount))if(n>=2)flock+=(n-1)*2;
 const vals=[...new Set(cards.map(c=>c.baseValue))].sort((a,b)=>a-b);
 let maxRun=vals.length?1:0,run=1;
 for(let i=1;i<vals.length;i++){run=vals[i]===vals[i-1]+1?run+1:1;maxRun=Math.max(maxRun,run);}
 const chorus=maxRun>=4?7:maxRun===3?4:0;
 let twin=0;for(const k of Object.values(valCount))twin+=k===2?3:k===3?7:k>=4?12:0;
 const distinct=Object.keys(suitCount).length;
 const prism=distinct===4?9:distinct===3?4:0;
 const comboAxes=(flock>0)+(chorus>0)+(twin>0)+(prism>0);
 // Counter wheel: known opposing suits (veiled excluded), +2/card (+3 prism_spyglass for player).
 const known=new Set((oppCards||[]).filter(c=>!c.veiled).map(c=>c.suit));
 const per=isPlayer&&trinkets.includes('prism_spyglass')?3:2;
 let counterBonus=0;for(const c of cards)if(known.has(COUNTER_MAP[c.suit]))counterBonus+=per;
 // Card power + conditionals.
 let base=0;
 for(const c of cards){
  let p=c.baseValue+(c.nestBonus||0);const cond=kwOf(c).cond;
  if(cond==='flock_ruby_plus1'&&(suitCount.ruby||0)>=2)p+=1;
  else if(cond==='per_ruby')p+=suitCount.ruby||0;
  else if(cond==='foe_face_up'&&(oppCards||[]).some(o=>o.faceUp))p+=1;
  else if(cond==='foe_two_plus'&&(oppCards||[]).length>=2)p+=2;
  else if(cond==='per_hand_max2')p+=Math.min(2,handCount);
  else if(cond==='if_counter'&&counterBonus>0)p+=2;
  else if(cond==='hoard_2'&&comboAxes>=1)p+=2;
  else if(cond==='hoard_3'&&comboAxes>=1)p+=3;
  else if(cond==='per_combo_2')p+=2*comboAxes;
  base+=p;
 }
 // Venue (both sides).
 const suitVenue={bell_eaves:'ruby',ivy_conservatory:'emerald',moonlit_spire:'sapphire',gilded_weathervane:'amber'};
 let venueBonus=0,suitVenueBonus=0;
 if(suitVenue[venueId]){suitVenueBonus=suitCount[suitVenue[venueId]]||0;venueBonus=suitVenueBonus;}
 else if(venueId==='chimney_vault'&&chorus>0)venueBonus=3;
 else if(venueId==='clockwork_dormer'&&twin>0)venueBonus=3;
 else if(venueId==='velvet_attic'&&flock>0)venueBonus=2;
 else if(venueId==='lantern_bridge'&&prism>0)venueBonus=3;
 // Trinkets (player only, once per perch).
 const maxSuit=Math.max(...Object.values(suitCount));
 let trinketBonus=0;
 if(isPlayer){
  if(chorus>0&&trinkets.includes('songbird_whistle'))trinketBonus+=2;
  if(twin>0&&trinkets.includes('brass_signet'))trinketBonus+=2;
  if(maxSuit>=3&&trinkets.includes('flock_bell'))trinketBonus+=2;
  if(prism>0&&trinkets.includes('magpies_mirror'))trinketBonus+=3;
 }
 // Rival passives (rival side only).
 let rivalPassiveBonus=0;
 if(!isPlayer){
  if(rivalId==='pipkin'&&(suitCount.emerald||0)>=2)rivalPassiveBonus+=1;
  if(rivalId==='vesper'&&nightWatch)rivalPassiveBonus+=1;
 }
 const comboBonus=flock+chorus+twin+prism;
 const total=base+comboBonus+counterBonus+venueBonus+trinketBonus+rivalPassiveBonus;
 // Chips: consolidated, top 2, tie order Prism>Chorus>Twin>Flock>Counter>Venue.
 const cand=[
  ['Prism',prism+(venueId==='lantern_bridge'&&prism>0?3:0)+(isPlayer&&trinkets.includes('magpies_mirror')&&prism>0?3:0)],
  ['Chorus',chorus+(venueId==='chimney_vault'&&chorus>0?3:0)+(isPlayer&&trinkets.includes('songbird_whistle')&&chorus>0?2:0)],
  ['Twin',twin+(venueId==='clockwork_dormer'&&twin>0?3:0)+(isPlayer&&trinkets.includes('brass_signet')&&twin>0?2:0)],
  ['Flock',flock+(venueId==='velvet_attic'&&flock>0?2:0)+(isPlayer&&trinkets.includes('flock_bell')&&maxSuit>=3?2:0)],
  ['Counter',counterBonus],['Venue',suitVenueBonus]];
 const chips=cand.map(([label,amount],i)=>({label,amount,i})).filter(x=>x.amount>0)
  .sort((a,b)=>b.amount-a.amount||a.i-b.i).slice(0,2).map(x=>`${x.label} +${x.amount}`);
 const sum=k=>cards.reduce((s,c)=>s+(kwOf(c)[k]||0),0);
 return {total,base,comboBonus,counterBonus,chips,strike:sum('strike'),ward:sum('ward'),
  mend:sum('mend'),gild:sum('gild'),comboAxes,comboAxesCount:comboAxes,flock,chorus,twin,prism,
  venueBonus,trinketBonus,rivalPassiveBonus,pierce:cards.some(c=>kwOf(c).pierce)};
}
