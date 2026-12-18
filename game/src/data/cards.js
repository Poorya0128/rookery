if(typeof CanvasRenderingContext2D!=="undefined"){const _p=CanvasRenderingContext2D.prototype;for(const[k,v]of Object.entries({F:"fillStyle",S:"strokeStyle",W:"lineWidth",a:"globalAlpha",y:"textAlign",b:"textBaseline",n:"font",h:"shadowColor",d:"shadowBlur",g:"globalCompositeOperation"}))Object.defineProperty(_p,k,{get(){return this[v]},set(x){this[v]=x}});for(const[k,v]of Object.entries({B:"beginPath",L:"lineTo",v:"save",s:"stroke",f:"fill",M:"moveTo",r:"restore",R:"fillRect",G:"createLinearGradient",D:"createRadialGradient",C:"closePath",t:"translate",Q:"quadraticCurveTo",Z:"bezierCurveTo",E:"ellipse",c:"arc",j:"rect",k:"clip",x:"fillText",o:"rotate",e:"scale",m:"measureText",l:"setLineDash"}))_p[k]=function(...a){return this[v](...a)};CanvasGradient.prototype.A=function(...a){return this.addColorStop(...a)};for(const P of[Array.prototype,String.prototype])Object.defineProperty(P,"L",{get(){return this.length},set(x){this.length=x}});for(const[k,v]of Object.entries({E:"forEach",I:"includes",F:"filter",S:"slice",P:"push"}))Array.prototype[k]=function(...a){return this[v](...a)};for(const[k,v]of Object.entries({S:"slice",I:"includes"}))String.prototype[k]=function(...a){return this[v](...a)};}const WHEEL="ruby emerald sapphire amber".split(" ");export const SUITS=Object.fromEntries(`ruby|\u25B2|#E03B4E|#8F1D2C|#4A141D
emerald|\u273F|#20A86B|#126340|#103D29
sapphire|\u263E|#2D86EB|#194E91|#123057
amber|\u2B21|#F0A81E|#9A6309|#4D3307`.split("\n").map((r,i)=>{const[id,glyph,color,deep,pill]=r.split("|");return[id,{name:id[0].toUpperCase()+id.slice(1),glyph,color,deep,pill,counters:WHEEL[(i+1)%4]}]}));export const COUNTER_MAP=Object.fromEntries(WHEEL.map((s,i)=>[s,WHEEL[(i+1)%4]]));export const COUNTERED_BY=Object.fromEntries(WHEEL.map((s,i)=>[s,WHEEL[(i+3)%4]]));export const expandDeck=s=>s.split(" ").flatMap(t=>{const m=/^([RESA])(\d)(?:-(\d)|x(\d))?$/.exec(t);return m[3]?Array.from({length:m[3]-m[2]+1},(_,i)=>m[1]+(+m[2]+i)):Array(+m[4]||1).fill(m[1]+m[2])});const SP="finch jay magpie owl raven rook shrike wren".split(" "),PO="perched proud royal swoop".split(" "),PR="blade coin crown ember monocle prism shield vial".split(" ");const SUIT_OF={R:"ruby",E:"emerald",S:"sapphire",A:"amber"};const RULE={strike:n=>`STRIKE +${n}: If you win this Perch, deal +${n} bonus Resolve damage.`,ward:n=>`WARD ${n}: If you lose this Perch, reduce Resolve damage taken by ${n}.`,mend:n=>`MEND ${n}: If you win this Perch, restore ${n} Resolve (up to max).`,gild:n=>`GILD +${n}: If you win this Perch, gain +${n} bonus Glint next round (max +2/round).`,hoard:n=>`HOARD +${n}: Gains +${n} power if at least 1 Combo (Flock/Chorus/Twin/Prism) triggers here.`};export const CARD_LIST=`R1|Ember Wren|SWIFT|703|~|SWIFT: Draw 1 card immediately when played (hand cap 6).
R2|Thorn Shrike|STRIKE +1|600|s1
R3|Cinder Magpie|STRIKE +2|233|s2
R4|Talon Jay|FLOCK+|130|:flock_ruby_plus1|FLOCK+: Gains +1 power if at least one other Ruby card is on your side here.
R5|Scarlet Raven|STRIKE +2|410|s2
R6|Blood Kestrel|PIERCE|634|x|PIERCE: Ignores all Rival WARD (and Mossy Aegis) in this Perch.
R7|Pyre Falcon|STRIKE +3|433|s3
R8|Crimson Sovereign|ROYAL STRIKE|422|s3:per_ruby|ROYAL: Win Perch: +3 damage. Gains +1 power per Ruby card here (incl. self).
E1|Moss Robin|WARD 2|706|w2
E2|Clover Finch|MEND 2|007|m2
E3|Bough Thrush|WARD 3|016|w3
E4|Briar Magpie|MEND 3|207|m3
E5|Fern Owl|WARD 4|316|w4
E6|Canopy Rook|MEND 4|517|m4
E7|Thorn Warden|WARD 5|316|w5
E8|Verdant Sovereign|ROYAL WARD|322|w5m4|ROYAL: Win Perch: Mend 4 Resolve. Lose Perch: Ward 5 damage.
S1|Dusk Swallow|PEEK|735|p
S2|Eaves Spy|PEEK|104|p
S3|Mist Jay|PEEK \xB7 SWIFT|135|~p|PEEK \xB7 SWIFT: Flip 1 hidden Rival card face up, then draw 1 card (cap 6).
S4|Cloud Heron|PEEK|615|p:foe_face_up|PEEK: Flip 1 Rival card. Gains +1 power if any Rival card here is face up.
S5|Frost Starling|PEEK|005|p:foe_two_plus|PEEK: Flip 1 Rival card. Gains +2 power if Rival has 2+ cards in this Perch.
S6|Night Magpie|SWIFT|214|~:per_hand_max2|SWIFT: Draw 1 card. Gains +1 power per card in your hand (max +2).
S7|Moon Crow|PEEK ALL|435|P|PEEK ALL: Flip ALL hidden Rival cards in this Perch face up. Locks Undo.
S8|Sapphire Sovereign|ROYAL PEEK|322|P:if_counter|ROYAL: Flip ALL Rival cards here. Gains +2 power if Counter Wheel triggers here.
A1|Penny Sparrow|GILD +1|701|g1
A2|Coin Rook|GILD +1|501|g1
A3|Locket Jackdaw|NEST+|513|n|NEST+: Gains +2 power (not +1) on its first round in Nest (max +3; +4 w/ Velvet Nest).
A4|Gildwright Magpie|GILD +1|204|g1
A5|Vault Jackdaw|HOARD +2|511|h2:hoard_2|HOARD +2: Gains +2 power if at least 1 Combo (Flock/Chorus/Twin/Prism) triggers here.
A6|Bullion Crow|GILD +2|411|g2
A7|Crown Raven|HOARD +3|412|h3:hoard_3|HOARD +3: Gains +3 power if at least 1 Combo (Flock/Chorus/Twin/Prism) triggers here.
A8|Gilded Sovereign|ROYAL GILD|222|g2:per_combo_2|ROYAL: Win Perch: +2 Glint next round. Gains +2 power per active Combo axis here.`.split("\n").map(r=>{const[id,name,pill,art,code,rule]=r.split("|"),value=+id[1];const kw={strike:0,ward:0,mend:0,gild:0,swift:false,peek:false,peekAll:false,pierce:false,nestPlus:false,hoard:0,cond:null};const[base,cond]=code.split(":");for(const[,k,n]of base.matchAll(/([swmgh])(\d)/g))kw[{s:"strike",w:"ward",m:"mend",g:"gild",h:"hoard"}[k]]=+n;kw.swift=base.includes("~");kw.peek=base.includes("p");kw.peekAll=base.includes("P");kw.pierce=base.includes("x");kw.nestPlus=base.includes("n");kw.cond=cond||null;const lone=Object.keys(RULE).find(k=>kw[k]);return{id,name,suit:SUIT_OF[id[0]],value,cost:value+1>>1,royal:value===8,pill,species:SP[art[0]],pose:PO[art[1]],prop:PR[art[2]],ruleText:rule||(lone?RULE[lone](kw[lone]):"PEEK: Flip 1 hidden Rival card here face up (wraps to next Perch). Locks Undo."),kw}});export const CARD_CATALOG=Object.fromEntries(CARD_LIST.map(c=>[c.id,c]));export const STARTER_DECKS=`balanced|Balanced Court|All 32 cards. Answers every counter, excels at Prism and Chorus.
crimson|Crimson Talon|28 cards, Ruby aggro: duplicate STRIKE birds for Flock+Twin bursts.|R1 R2x2 R3 R4x2 R5x2 R6-8 A1-4 A6 A8 E1-5 E7 S1-4 S6
moonlit|Moonlit Spy|28 cards, Sapphire tempo: PEEK everything, draw with SWIFT.|S1x2 S2x2 S3 S4x2 S5-8 E1-4 E6 E8 R1-5 R7 A1-4 A6
gilded|Gilded Vault|28 cards, Amber economy: GILD every round into HOARD combo spikes.|A1 A2x2 A3 A4x2 A5x2 A6-8 S1-4 S6 S8 E1-5 E7 R1-4 R6`.split("\n").map(r=>{const[id,name,desc,code]=r.split("|");return{id,name,desc,cardIds:code?expandDeck(code):CARD_LIST.map(c=>c.id)}});export function getEffectiveCost(def,isPlayer,trinkets=[]){return isPlayer&&def.royal&&Array.isArray(trinkets)&&trinkets.includes("royal_charter")?3:def.cost}
