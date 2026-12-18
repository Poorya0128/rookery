// ROOKERY campaign: rivals, venues, presets, trinkets, feats, difficulties.
// Rows are |-joined; ids slug from names, venue refs are VENUES indexes.
import{SUITS,expandDeck}from'./cards.js';
const slug=n=>n.toLowerCase().replace(/'/g,'').replace(/[^a-z]+/g,'_');
const rows=(s,f)=>s.split('\n').map(r=>f(...r.split('|')));
export const VENUES=rows(`Bell Eaves|ruby
Ivy Conservatory|emerald
Moonlit Spire|sapphire
Gilded Weathervane|amber
Chimney Vault|Chorus combos here gain +3 extra power.|Chorus +3
Clockwork Dormer|Twin combos here gain +3 extra power.|Twin +3
Velvet Attic|Flock combos here gain +2 extra power.|Flock +2
Blood Belfry|Winner of this Perch deals +2 damage.|Win +2 Dmg
Lantern Bridge|Prism combos here gain +3 extra power.|Prism +3`,(name,a,b)=>b
 ?{id:slug(name),name,desc:a,effect:b,theme:'neutral'}
 :{id:slug(name),name,desc:`Every ${SUITS[a].name} ${SUITS[a].glyph} card here gains +1 power.`,
   effect:`${SUITS[a].glyph} +1 each`,theme:a});
export const VENUE_MAP=Object.fromEntries(VENUES.map(v=>[v.id,v]));
const venueIds=ds=>[...ds].map(i=>VENUES[i].id);
// Rival rows: id|name|title|life f,t,s|deck|passive|desc|species|
// perchIdxs|preferred|primarySuit initial|winLine|lossLine|color?
export const RIVALS=rows(`pipkin|Pipkin the Finch|Windowbox Scavenger|20,24,28|E1 E2x2 E3x2 E4x2 E5 E6 R1-5 S1-5 A1-5|Bough Nesting: +1 power on any Perch with 2+ Emerald cards.|Stacks Emerald ✿ on his rightmost Perch. Ruby ▲ beats Emerald ✿.|finch|160|2|e|Pipkin drops his mossy hoard. The windowboxes fall silent.|Pipkin's green flocks seal the eaves. Your court withdraws.
vesper|Dame Vesper|The Belfry Owl|22,26,30|S1 S2x2 S3x2 S4x2 S5-7 A1-6 E1-5 R1-5|Night Watch: first Sapphire card each round gains +1 power.|Leads Sapphire ☾ on the Center Perch to control tempo. Emerald ✿ beats Sapphire ☾.|owl|284|1|s|Dame Vesper folds her silver wings. The belfry clock strikes yours.|Dame Vesper outreads your tempo. The moonlit belfry holds.
rook|Alderman Rook|The Guilded Ledger|24,28,32|A1-3 A3-5 A5-8 R1-6 S1-6 E1-6|Coin Hoarder: +1 Glint cap on Rounds 3 and 5.|Hoards Amber ⬡ Twin Pairs on high-bonus Perches. Sapphire ☾ beats Amber ⬡.|rook|356|1|a|Alderman Rook's brass ledger snaps shut. The treasury is yours.|Alderman Rook's coin pairs overwhelm the eaves. Retreat to regroup.
shrike|Baroness Shrike|The Iron Eaves|26,30,34|R1 R2x2 R3 R4x2 R5 R6x2 R7 R8 A1-7 S1-6 E1-6|Blood Talon: +1 damage when she wins a Perch by margin 5+.|Stacks Ruby ▲ heavily on her strongest Perch. Amber ⬡ beats Ruby ▲.|shrike|024|0|r|Baroness Shrike yields the iron eaves. Your court claims the ridge.|Baroness Shrike shatters your line. Your court retreats.
corvus|Sovereign Corvus|Crown of the Spire|28,34,38|R1-8 E1-8 S1-8 A1-8|Veiled Monarch: highest-cost card each round is Veiled (?); reads your top suit.|Reads your top suit and hides a Veiled card. Peek it with Sapphire ☾.|raven|783|1|r|Sovereign Corvus bows from the spire. You rule the entire Rookery!|Sovereign Corvus keeps the veiled crown. Return sharper next dusk.|#8F1D2C`,
 (id,name,title,life,deck,passive,desc,species,perches,pref,prim,winLine,lossLine,color)=>{
  const[fledgling,trickster,sovereign]=life.split(',').map(Number);
  const primarySuit=Object.keys(SUITS).find(s=>s[0]===prim);
  return{id,name,title,life:{fledgling,trickster,sovereign},deckIds:expandDeck(deck),
   passive,desc,color:color||SUITS[primarySuit].color,species,
   campaignPerches:venueIds(perches),preferredPerch:+pref,primarySuit,winLine,lossLine};});
export const PRESETS=rows(`Random
Elemental|012
Combo Hall|456
Belfry Clash|783`,(name,p)=>
 ({id:slug(name),name,perchIds:p?venueIds(p):null}));
export const TRINKETS=rows(`Lantern Wick|+1 max Glint every round (max 10 with GILD).|flame
Gilded Heart|+6 Starting & Max Resolve at the start of every duel.|heart
Prism Spyglass|Your Counter Wheel bonus increases from +2 to +3 per card.|spyglass
Songbird Whistle|Your Chorus combos score +2 extra power.|whistle
Brass Signet|Your Twin combos score +2 extra power per Perch.|signet
Velvet Nest|Nest cards gain +2 power per round (max +3; +4 on Locket Jackdaw).|nest
Sharpened Talon|Each of your STRIKE cards deals +1 extra damage when you win.|talon
Mossy Aegis|Each of your WARD cards blocks +1 extra damage when you lose.|shield
Telescope Eye|Auto-PEEK 1 hidden Rival card at start of Rounds 1 & 3 (never locks Undo).|eye
Flock Bell|Flock of 3+ matching-suit cards grants +2 extra power.|bell
Magpie's Mirror|Your Prism combos grant +3 extra power per Perch.|mirror
Royal Charter|All ROYAL (Value 8) cards in your deck cost 3 Glint instead of 4.|scroll`,(name,desc,icon)=>({id:slug(name),name,desc,icon}));
export const FEATS=rows(`First Roost|Win your first duel in any mode.
Crown of the Spire|Defeat Sovereign Corvus to conquer the 5-Rival Campaign.
Sovereign Prism|Trigger a 4-suit Prism Court (+9) combo on a single Perch.
Perfect Chorus|Trigger a 4-card Chorus (+7) straight on a single Perch.
Counter-Master|Deal 12 or more damage in one Perch while triggering the Counter Wheel.
Gilded Ambush|Win a Perch using a Nest-stashed card carrying +2 or higher bonus.
Unscratched Court|Win any duel with at least 20 Resolve remaining.
Daily Victor|Win a UTC Daily Seed Challenge duel.`,(name,desc)=>({id:slug(name),name,desc}));
export const DIFFICULTIES=Object.fromEntries(rows(`Fledgling|34|1|Gentle rivals, 34 Resolve.
Trickster|30|1.25|The intended duel, 30 Resolve.
Sovereign|28|1.5|Rivals read your habits, 28 Resolve.`,(name,life,mult,desc)=>{
 const id=slug(name);
 return[id,{id,name,playerLife:+life,scoreMult:+mult,desc}];}));
