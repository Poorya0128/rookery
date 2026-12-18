// ROOKERY flow (compact)
import{createDuelState as cds,playCardToPerch as play,stashToNest as stash,undoLast as undo,endRoundCleanup as cleanup}from'../rules/duel.js';import{resolvePerchClash as resolve,computeScore as scoreOf}
from'../rules/clash.js';import{findBestHintLine as hintLine}from'../ai/hint.js';import{defaultSave,loadSave,persistSave,dailySeed}from'../state/storage.js';import{
RIVALS,TRINKETS,PRESETS}from'../data/campaign.js';import{STARTER_DECKS}from'../data/cards.js';import{createFx}from'../fx/effects.js';import{createSound}from'../audio/sound.js';
const{max,min,abs,floor}=Math;export const DIFFICULTIES=['fledgling','trickster','sovereign'];const list=v=>Array.isArray(v)?v.map((x,i)=>(x&&typeof x=='object'?{
id:x.id??String(i),...x}:{id:String(x)})):Object.entries(v||{}).map(([id,x])=>(x&&typeof x=='object'?{id,...x}:{id,cards:x}));export const rivals=()=>list(RIVALS),trinkets=()=>list(TRINKETS),presets=()=>list(PRESETS),decks=()=>list(STARTER_DECKS);
const rv=rivals,dk=decks,pr=presets,tr=trinkets,ci=(i,n)=>max(0,min(max(0,n-1),floor(Number(i)||0))),tc=(fn,...args)=>{try{return fn?fn(...args):void 0}catch{return void 0}
};export const sfx=(a,name)=>{const s=a.sound;if(!s)return;const cap=name[0].toUpperCase()+name.slice(1);tc(s['play'+cap]?.bind(s))??tc(s[name]?.bind(s))??tc(s.play?.bind(s),name)};
export const fxCall=(a,names,...args)=>{const f=a.fx;if(!f)return;for(const n of[].concat(names))if(typeof f[n]=='function'){tc(f[n].bind(f),...args);return}};export const say=(a,msg,secs=3.2)=>{
a.message=msg||'';a.messageUntil=a.time+secs;if(a.ui){a.ui.bannerMsg=a.message;a.ui.bannerUntil=a.messageUntil}};export const setSelected=(a,sel)=>{a.selected=sel;
a.selectedIdx=sel&&sel.source=='hand'?sel.idx:-1;const card=sel&&a.duel?(sel.source=='nest'?a.duel.playerNest:(a.duel.playerHand||[])[sel.idx]):null;a.ui.selectedCardRef=sel?{
source:sel.source,idx:sel.idx,uid:card?.uid??null}:null};export const setModal=(a,modal)=>{a.modal=modal;a.overlay=modal;a.ui.modalTab=a.ui.modalTab||0};const sm=(a,m,o)=>startMode(a,m,o),ss=setSelected,smd=setModal;
function ps(a){const s=a.settings,v=a.save;s.sound=s.sfxOn!=!1;s.music=s.musicOn!=!1;s.colorblind=s.colourblind=!!s.colorblindLabels;s.difficulty=a.difficulty;s.deckId=dk()[a.deckIdx]?.id||'balanced';
v.settings=s;if(v.campaign)v.campaign.rivalIndex=v.campaign.rivalIdx;v.deckIdx=a.deckIdx;v.difficulty=a.difficulty;v.rivalIdx=a.rivalIdx;v.presetIdx=a.presetIdx;
tc(persistSave,v)}const df=(o,d)=>({...d,...(o||{})});function normalizeSave(raw){let save=raw&&typeof raw=='object'?raw:{};try{save={...defaultSave(),...save}}
catch{}save.settings=df(save.settings,{masterVolume:.7,sfxOn:!0,musicOn:!0,animSpeed:'normal',reducedMotion:!1,colorblindLabels:!1,autoHint:!1});save.campaign=df(save.campaign,{
active:!1,rivalIdx:0,rivalIndex:0,trinkets:[],totalScore:0,seed:0});save.campaign.rivalIdx=save.campaign.rivalIdx??save.campaign.rivalIndex??0;save.campaign.rivalIndex=save.campaign.rivalIdx;
if(!Array.isArray(save.campaign.trinkets))save.campaign.trinkets=[];save.records=df(save.records,{beaten:[],stars:[],totalWins:0,totalDuels:0,bestQuickScore:0,bestGauntletWave:0,dailyCompleted:{
}});return save}export const createApp=(canvas)=>{const save=normalizeSave(tc(loadSave)),a={canvas,ctx:canvas?.getContext?.('2d')||null,screen:'title',save,settings:save.settings,selectedIdx:-1,hitboxes:[],message:'',messageUntil:0,draft:[],draftIds:[],draftSel:0,time:0,deckIdx:ci(save.deckIdx??dk().findIndex(d=>d.id===save.settings.deckId),dk().length||1),difficulty:DIFFICULTIES.includes(save.difficulty)?save.difficulty:(save.settings.difficulty||save.campaign.difficulty||'trickster'),rivalIdx:ci(save.rivalIdx??0,rv().length||1),presetIdx:ci(save.presetIdx??0,pr().length||1),wave:1,seed:0,passArmed:!1,gauntletTrinkets:[],data:{
rivals:rv(),trinkets:tr(),presets:pr(),decks:dk()},ui:{selectedCardRef:null,hoverCardRef:null,hoverHitboxId:null,dragState:null,modalTab:0,modalPage:0,suitFilter:'all',bannerMsg:'',bannerUntil:0,selectedTrinketIdx:0,draftOptions:[],titleDeckId:null,titleDifficulty:null,quickDraft:{
}},registerHitbox(id,rect,data){const r=rect||{};this.hitboxes.push({id,x:r.x||0,y:r.y||0,w:r.w||0,h:r.h||0,rect:r,data:data||{},payload:data||{},action:(data&&data.action)||id}
)},};for(const k of'modal overlay returnModal returnOverlay duel selected hover hoverId fx sound clashSeq score hint mode lastConfig'.split(' '))a[k]=null;a.ui.titleDifficulty=a.difficulty;
a.ui.titleDeckId=dk()[a.deckIdx]?.id??'balanced';a.fx=tc(createFx)||null;a.sound=tc(createSound,a.settings)||null;return a};function rh(a,force){if(!a.duel||(!force&&!a.settings.autoHint))return;
const hint=tc(hintLine,a.duel);if(hint){a.hint=hint;a.duel.hint=hint;a.duel.hintVisible=!0}}function beginDuel(a,cfg){const{mode,seed,difficulty,rivalIdx,deckIdx,presetIdx}
=cfg,wave=cfg.wave||1;const deck=dk()[deckIdx]||{},preset=pr()[presetIdx]||null;a.duel=cds({mode,seed,difficulty,wave,rivalIdx,rivalIndex:rivalIdx,deckIdx,deckId:deck.id||'balanced',deck,trinkets:[...(cfg.trinkets||[])],presetIdx,preset,presetId:preset?.id??null,perchIds:cfg.perchIds??preset?.perchIds??preset?.perches??null}
);Object.assign(a,{mode,seed,wave,rivalIdx,deckIdx,difficulty,presetIdx:presetIdx??a.presetIdx,lastConfig:{...cfg},screen:'table',returnModal:null,returnOverlay:null,clashSeq:null,draft:[],draftIds:[],score:null,hint:null,passArmed:!1,deckName:deck.name||deck.id||'Balanced Court'}
);smd(a,null);ss(a,null);rh(a,!1);fxCall(a,['spawnDealArcs','deal','burst'],a);sfx(a,'dealCard');const rival=rv()[rivalIdx];say(a,mode=='gauntlet'?`Wave ${wave} — ${rival?.name||'Rival'}`:`${rival?.name||'Rival'} — Round ${a.duel.round||1}`);
ps(a);return a.duel}export const startMode=(a,mode,o={})=>{const nR=rv().length||5,base={deckIdx:a.deckIdx,difficulty:a.difficulty,rivalIdx:a.rivalIdx,presetIdx:a.presetIdx,trinkets:[],seed:o.seed??((Date.now()%9e5)+1e3),wave:1,...o,mode}
;if(mode=='campaign'){const c=a.save.campaign;if(o.fresh||!c.active){c.active=!0;c.rivalIdx=c.rivalIndex=o.rivalIdx??0;c.trinkets=o.trinkets??[];c.totalScore=o.fresh?0:(c.totalScore||0);
c.seed=base.seed}base.rivalIdx=ci(o.rivalIdx??c.rivalIdx??0,nR);base.trinkets=o.trinkets??[...c.trinkets];base.deckIdx=o.deckIdx??c.deckIdx??a.deckIdx;base.difficulty=o.difficulty??c.difficulty??a.difficulty;
c.active=!0;c.rivalIdx=c.rivalIndex=base.rivalIdx;c.trinkets=[...base.trinkets];c.deckIdx=base.deckIdx;c.difficulty=base.difficulty;c.seed=base.seed}else if(mode=='daily'){
const d=tc(dailySeed);base.seed=o.seed??(typeof d=='number'?d:d?.seed)??Number(new Date().toISOString().slice(0,10).replaceAll('-',''));a.dailyKey=(d&&d.dateKey)||String(base.seed);
base.rivalIdx=o.rivalIdx??(abs(base.seed)%nR);base.difficulty=o.difficulty??'trickster';base.deckIdx=o.deckIdx??0;base.trinkets=o.trinkets??[]}else if(mode=='gauntlet'){
base.wave=o.wave??1;base.rivalIdx=o.rivalIdx??((base.wave-1)%nR);base.trinkets=o.trinkets??(base.wave==1?[]:[...a.gauntletTrinkets]);a.gauntletTrinkets=[...base.trinkets]}
else{base.mode='quick'}base.rivalIdx=ci(base.rivalIdx,nR);base.deckIdx=ci(base.deckIdx,dk().length||1);return beginDuel(a,base)};export const draftTrinkets=(a,ownedIds=[],count=3,seed=1)=>{
const owned=new Set(ownedIds),pool=tr().filter(t=>!owned.has(t.id));let s=(abs(floor(seed))||1)>>>0;const rnd=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;for(let i=pool.length-1;
i>0;i--){const j=floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}return pool.slice(0,count)};function oo(duel){if(!duel)return null;if(duel.outcome=='victory'||duel.outcome=='defeat')return duel.outcome;
const p=duel.playerLife??duel.playerResolve,r=duel.rivalLife??duel.rivalResolve;if(typeof r=='number'&&r<=0&&(typeof p!='number'||p>0))return'victory';if(typeof p=='number'&&p<=0)return'defeat';
return null}export const finishDuel=(a,outcome)=>{const duel=a.duel;a.clashSeq=null;a.screen=outcome;smd(a,null);ss(a,null);a.score=tc(scoreOf,duel)??null;const fsc=a.score?.fsc??a.score?.score??(typeof a.score=='number'?a.score:0),v=a.save,rec=v.records,m=a.mode;
if(outcome=='victory')v.wins=(v.wins||0)+1;else v.losses=(v.losses||0)+1;rec.totalDuels=(rec.totalDuels||0)+1;if(outcome=='victory'){rec.totalWins=(rec.totalWins||0)+1;
const owned=m=='campaign'?v.campaign.trinkets:m=='gauntlet'?a.gauntletTrinkets:(duel?.trinkets||[]),wd=(m=='campaign'&&a.rivalIdx<rv().length-1)||(m=='gauntlet'&&owned.length<6);
a.draft=wd?draftTrinkets(a,owned,3,(a.seed||1)+a.rivalIdx*97+a.wave*131):[];a.draftIds=a.draft.map(t=>t.id);a.draftSel=0;a.ui.selectedTrinketIdx=0;a.ui.draftOptions=a.draftIds;
if(m=='campaign'){rec.beaten[a.rivalIdx]=!0;const stars=a.score?.stars??(duel?.playerLife>=(duel?.playerMaxLife||30)/2?3:duel?.playerLife>=8?2:1);rec.stars[a.rivalIdx]=max(rec.stars[a.rivalIdx]||0,stars);
v.campaign.totalScore=(v.campaign.totalScore||0)+fsc;if(a.rivalIdx>=rv().length-1){v.campaign.active=!1;rec.bestCampaignScore=max(rec.bestCampaignScore||0,v.campaign.totalScore)}
}if(m=='quick')rec.bestQuickScore=max(rec.bestQuickScore||0,fsc);if(m=='daily'&&a.dailyKey){rec.dailyCompleted[a.dailyKey]=max(rec.dailyCompleted[a.dailyKey]||0,fsc);
v.dailyCompleted=rec.dailyCompleted}if(m=='gauntlet'){rec.bestGauntletWave=max(rec.bestGauntletWave||0,a.wave);v.gauntletBest=max(v.gauntletBest||0,a.wave)}fxCall(a,['initVictoryParticles','victory','burst'],a.fx,1.4);
sfx(a,'victory')}else{a.draft=[];a.draftIds=[];if(m=='gauntlet')rec.bestGauntletWave=max(rec.bestGauntletWave||0,a.wave-1);fxCall(a,['initDefeatParticles','defeat'],a.fx,1);
sfx(a,'defeat')}ps(a)};const busy=a=>!a.duel||a.screen!='table'||a.modal||a.clashSeq;export const handlePlayCard=(a,source,idx,perch)=>{if(busy(a))return{ok:!1,reason:'Not in planning'}
;const res=tc(play,a.duel,source,idx,perch);if(res&&res.ok==!1){say(a,res.reason||'Cannot play that card');sfx(a,'error');return res}ss(a,null);a.passArmed=!1;fxCall(a,['spawnPlaySnap','snap','burst'],a,source,idx,perch);
sfx(a,'cardSnap');rh(a,!1);return res||{ok:!0}};function handleStash(a,idx){if(busy(a))return;const res=tc(stash,a.duel,idx);if(res==!1||(res&&res.ok==!1)){say(a,res?.reason||'Nest is full');
sfx(a,'error');return}ss(a,null);a.passArmed=!1;sfx(a,'nestTuck');rh(a,!1)}export const startClash=(a)=>{if(busy(a))return!1;const played=(a.duel.perches||[]).some(p=>(p.player||[]).length>0);
if(!played&&!a.passArmed){a.passArmed=!0;say(a,'No cards played — press CLASH again to pass');sfx(a,'error');return!1}a.passArmed=!1;ss(a,null);const speed=a.settings.animSpeed=='fast'?.55:a.settings.animSpeed=='instant'?0:1;
a.clashSeq={perch:0,perchIdx:0,timer:0,step:.65*speed,results:[],resolved:!1};sfx(a,'clashStart');return!0};export const stepClash=(a,dt)=>{const seq=a.clashSeq;
if(!seq||a.modal)return;let step=Number(dt)||0;if(step>5)step/=1e3;seq.timer+=step;const resolveAt=min(.18,seq.step*.3);if(!seq.resolved&&seq.timer>=resolveAt){
seq.resolved=!0;const res=tc(resolve,a.duel,seq.perch);if(res)seq.results.push(res);fxCall(a,['spawnClashBeam','clashBeam','burst'],a,seq.perch,res);sfx(a,'impactHit')}
if(seq.timer<seq.step)return;const outcome=oo(a.duel);if(outcome){finishDuel(a,outcome);return}seq.perch+=1;seq.perchIdx=seq.perch;seq.timer=0;seq.resolved=!1;if(seq.perch<3)return;
a.clashSeq=null;tc(cleanup,a.duel);const after=oo(a.duel);if(after){finishDuel(a,after);return}rh(a,!1);say(a,`Round ${a.duel.round||''}`.trim());ps(a)};function continueAfterVictory(a){
const pk=a.draft[a.draftSel],seed=(a.seed||1)+1;if(a.mode=='campaign'){if(pk&&!a.save.campaign.trinkets.includes(pk.id))a.save.campaign.trinkets.push(pk.id);const next=a.rivalIdx+1;
if(next>=rv().length){a.save.campaign.active=!1;a.screen='title';a.duel=null;ps(a);return}sm(a,'campaign',{rivalIdx:next,seed})}else if(a.mode=='gauntlet'){if(pk&&!a.gauntletTrinkets.includes(pk.id))a.gauntletTrinkets.push(pk.id);
sm(a,'gauntlet',{wave:a.wave+1,seed,trinkets:[...a.gauntletTrinkets]})}else if(a.mode=='daily')sm(a,'daily',{seed:a.seed});else sm(a,'quick',{...(a.lastConfig||{
}),seed})}function retry(a){const cfg=a.lastConfig||{},seed=(a.seed||1)+1;if(a.mode=='daily')sm(a,'daily',{seed:a.seed});else if(a.mode=='gauntlet')sm(a,'gauntlet',{
wave:1,trinkets:[],seed});else if(a.mode=='campaign')sm(a,'campaign',{rivalIdx:a.rivalIdx,seed});else sm(a,'quick',{...cfg,seed})}function closeModal(a){a.confirmReset=!1;
if(a.returnModal=='pause'){smd(a,'pause');a.returnModal=a.returnOverlay=null}else smd(a,null);sfx(a,'buttonClick')}function openModal(a,name){a.confirmReset=!1;
if(a.modal=='pause'&&name!='pause'){a.returnModal='pause';a.returnOverlay='pause'}smd(a,name);a.ui.modalTab=0;a.ui.modalPage=0;sfx(a,'buttonClick')}export const handleAction=(a,action,data={
})=>{if(!action)return;const[head,tail]=String(action).split(/_(.+)/),d=data||{},ui=a.ui,s=a.settings,quick=a.modal=='quick'||a.modal=='quick_duel';sfx(a,'buttonClick');
tc(a.sound?.unlock?.bind(a.sound));const IDX={deck:['deckIdx',dk],rival:['rivalIdx',rv],preset:['presetIdx',pr]}[head];if(IDX){a[IDX[0]]=ci(tail,IDX[1]().length||1);
if(head=='deck')ui.titleDeckId=dk()[a.deckIdx]?.id;ps(a);return}switch(head){case'campaign':case'daily':case'gauntlet':return sm(a,head,d);case'new':return sm(a,'campaign',{
fresh:!0,...d});case'quick':if(quick||d.start)return sm(a,'quick',d);return openModal(a,'quick');case'start':return sm(a,a.modal?'quick':(a.mode||'campaign'),d);
case'help':case'codex':case'settings':case'pause':return openModal(a,head);case'close':case'resume':return closeModal(a);case'menu':case'title':smd(a,null);a.screen='title';
a.clashSeq=null;ps(a);return;case'clash':return startClash(a);case'undo':{if(!a.duel||a.clashSeq)return;const res=tc(undo,a.duel);if(res==!1||(res&&res.ok==!1))say(a,res?.reason||(a.duel.undoLocked?'Locked after Peek/Draw':'Nothing to undo'));
else{ss(a,null);rh(a,!1)}return}case'hint':{rh(a,!0);const h=a.hint;say(a,typeof h=='string'?h:h?.bannerText||h?.text||'No hint line found',5);return}case'retry':return retry(a);
case'continue':if(quick)return sm(a,'quick',d);if(a.screen=='victory')return continueAfterVictory(a);if(a.screen=='defeat')return retry(a);return sm(a,'campaign',d);
case'diff':a.difficulty=DIFFICULTIES.includes(tail)?tail:DIFFICULTIES[ci(tail,3)];ui.titleDifficulty=a.difficulty;ps(a);return;case'draft':a.draftSel=ci(tail,max(1,a.draft.length));
ui.selectedTrinketIdx=a.draftSel;return;case'sound':return handleAction(a,'toggle_sfxOn');case'toggle':{const key={mute:'sfxOn',sound:'sfxOn',music:'musicOn',colorblind:'colorblindLabels',colourblind:'colorblindLabels'}
[tail]||tail;if(key=='animSpeed')s.animSpeed={normal:'fast',fast:'instant',instant:'normal'}[s.animSpeed]||'normal';else s[key]=!s[key];tc(a.sound?.setSettings?.bind(a.sound),s);
ps(a);return}case'hand':{const idx=data?.idx??Number(tail);ss(a,a.selected?.source=='hand'&&a.selected.idx===idx?null:{source:'hand',idx});return}case'nest':if(a.selected?.source=='hand')return handleStash(a,a.selected.idx);
ss(a,a.selected?.source=='nest'?null:{source:'nest',idx:0});return;case'perch':if(a.selected)return handlePlayCard(a,a.selected.source,a.selected.idx,Number(tail));
return;case'reset':{if(!a.confirmReset){a.confirmReset=!0;say(a,'Press CONFIRM WIPE to erase the save');return}a.confirmReset=!1;a.save=normalizeSave(defaultSave());
a.settings=a.save.settings;a.deckIdx=ci(dk().findIndex(d=>d.id===a.settings.deckId),dk().length||1);a.difficulty='trickster';a.rivalIdx=0;a.presetIdx=0;a.gauntletTrinkets=[];
a.draft=[];a.draftIds=[];ui.titleDeckId=dk()[a.deckIdx]?.id??'balanced';ui.titleDifficulty=a.difficulty;tc(a.sound?.setSettings?.bind(a.sound),a.settings);ps(a);
say(a,'Save wiped');return}case'tab':ui.modalTab=Number(tail)||0;ui.modalPage=0;return;case'page':ui.modalPage=max(0,(ui.modalPage||0)+(tail=='next'?1:tail=='prev'?-1:Number(tail)||0));
return;case'suit':ui.suitFilter=tail||'all';ui.modalPage=0;return;default:if(d.source&&d.perch!==void 0)return handlePlayCard(a,d.source,d.idx,d.perch);if(d.source){
ss(a,{source:d.source,idx:d.idx??0})}}};export{handleStash,closeModal,openModal,oo as outcomeOf,ps as persistApp};
