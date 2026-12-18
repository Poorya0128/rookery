// ROOKERY input: pointer hitboxes (reverse paint order, topmost wins),
// hover, click-vs-drag (>=10px), and the full keyboard map.
import{handleAction,handlePlayCard,setSelected,startClash,sfx}from'./game-flow.js';

const W=1280,H=800;
function pos(canvas,e){
 const r=canvas.getBoundingClientRect();
 return{x:(e.clientX-r.left)*W/Math.max(1,r.width),y:(e.clientY-r.top)*H/Math.max(1,r.height)};}
export function hitTest(app,x,y){
 for(let i=app.hitboxes.length-1;i>=0;i--){const b=app.hitboxes[i];
  if(x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)return b;}
 return null;}
function activate(app,box){
 if(!box){if(app.screen==='table'&&!app.modal)setSelected(app,null);return;}
 const d=box.data||{};
 if(d.source&&d.perch!==undefined)return handlePlayCard(app,d.source,d.idx,d.perch);
 handleAction(app,d.action||box.action||box.id,d);}
export function attachInput(canvas,app){
 let down=null;
 canvas.addEventListener('pointermove',e=>{
  const p=pos(canvas,e),box=hitTest(app,p.x,p.y);
  app.hover=box?{x:p.x,y:p.y,id:box.id,data:box.data,box}
   :{x:p.x,y:p.y,id:null,data:null,box:null};
  app.hoverId=box?.id??null;
  app.ui.hoverHitboxId=app.hoverId;
  app.ui.hoverCardRef=box?.data?.source
   ?{source:box.data.source,idx:box.data.idx,uid:box.data.uid??null}:null;
  if(down){down.curX=p.x;down.curY=p.y;
   down.active=down.active||Math.hypot(p.x-down.x,p.y-down.y)>=10;
   app.ui.dragState=down.active?down:null;}
  canvas.style.cursor=box?'pointer':'default';});
 canvas.addEventListener('pointerdown',e=>{
  canvas.focus?.();
  const p=pos(canvas,e);
  down={x:p.x,y:p.y,curX:p.x,curY:p.y,active:false,box:hitTest(app,p.x,p.y)};});
 canvas.addEventListener('pointerup',e=>{
  const p=pos(canvas,e),wasDrag=down?.active,startBox=down?.box;
  down=null;app.ui.dragState=null;
  if(wasDrag&&startBox?.data?.source&&app.screen==='table'&&!app.modal){
   const target=hitTest(app,p.x,p.y),id=target?.data?.action||target?.id||'';
   const perch=/^perch_(\d)$/.exec(id);
   if(perch)return handlePlayCard(app,startBox.data.source,startBox.data.idx,Number(perch[1]));
   if(id==='nest'&&startBox.data.source==='hand'){
    setSelected(app,{source:'hand',idx:startBox.data.idx});return handleAction(app,'nest');}
   sfx(app,'dealCard');return;} // cancelled drag: zero mutation
  activate(app,hitTest(app,p.x,p.y));});
 canvas.addEventListener('pointerleave',()=>{
  app.hover=null;app.hoverId=null;app.ui.hoverHitboxId=null;});

 window.addEventListener('keydown',e=>{
  const k=e.key.length===1?e.key.toLowerCase():e.key;
  if([' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))e.preventDefault();
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const act=a=>handleAction(app,a);
  // Modal isolation: only close / confirm / paging keys reach a modal.
  if(app.modal){
   if(k==='Escape')return act('close');
   if(k==='Enter')return act(app.modal==='quick'||app.modal==='quick_duel'?'quick':'close');
   if({h:'help',c:'codex',o:'settings'}[k]===app.modal)return act('close');
   if(app.modal==='pause'&&(k==='h'||k==='o'))return act(k==='h'?'help':'settings');
   if(k==='ArrowRight'||k==='ArrowLeft'){
    app.ui.modalTab=k==='ArrowRight'?Math.min(4,(app.ui.modalTab||0)+1)
     :Math.max(0,(app.ui.modalTab||0)-1);
    app.ui.modalPage=0;}
   if(k==='m')return act('toggle_mute');
   return;}
  const global={m:'toggle_mute',h:'help',c:'codex',o:'settings'}[k];
  if(global)return act(global);
  if(app.screen==='title'){
   const a={Enter:'campaign',d:'quick',y:'daily',g:'gauntlet'}[k];
   if(a)return act(a);
   if(k==='l'){const order=['fledgling','trickster','sovereign'];
    return act('diff_'+order[(order.indexOf(app.difficulty)+1)%3]);}
   return;}
  if(app.screen==='victory'){
   if(k>='1'&&k<='3')return act('draft_'+(Number(k)-1));
   if(k==='ArrowRight')return act('draft_'+Math.min(2,app.draftSel+1));
   if(k==='ArrowLeft')return act('draft_'+Math.max(0,app.draftSel-1));
   if(k==='Enter')return act('continue');
   if(k==='Escape')return act('menu');
   return;}
  if(app.screen==='defeat'){
   if(k==='Enter')return act('retry');
   if(k==='Escape')return act('menu');
   return;}
  // Table (planning or clash).
  if(k==='Escape')return act('pause');
  if(app.clashSeq){
   if(k==='Enter'||k===' ')app.clashSeq.timer=Math.max(app.clashSeq.timer,app.clashSeq.step);
   return;}
  if(k>='1'&&k<='6')return act('hand_'+(Number(k)-1));
  if(k==='0'){setSelected(app,app.selected?.source==='nest'?null:{source:'nest',idx:0});return;}
  const perch={q:0,w:1,e:2}[k];
  if(perch!==undefined){
   if(app.selected)handlePlayCard(app,app.selected.source,app.selected.idx,perch);
   return;}
  const a={n:'nest',s:'nest',z:'undo',t:'hint'}[k];
  if(a)return act(a);
  if(k==='Enter'||k===' ')return startClash(app);});}
