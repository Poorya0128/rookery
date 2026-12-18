// ROOKERY sound (compact)
export const createSound=(cfg={})=>{let c=null,mst=null,nb=null,mt=null,step=0,en=cfg.sound!=!1&&cfg.sfx!=!1&&cfg.sfxOn!=!1,mu=cfg.music==!0||cfg.musicOn==!0,vol=typeof cfg.volume=='number'?cfg.volume:typeof cfg.masterVolume=='number'?cfg.masterVolume:.7;
function esu(){if(c){if(c.state=='suspended')c.resume().catch(()=>{});return!0}try{const AC=typeof window!='undefined'&&(window.AudioContext||window.webkitAudioContext);
if(!AC)return!1;c=new AC();mst=c.createGain();mst.gain.value=en?vol:0;mst.connect(c.destination);nb=c.createBuffer(1,c.sampleRate*.5,c.sampleRate);const d=nb.getChannelData(0);
for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return!0}catch{c=null;return!1}}const env=(g,t0,gain,dur,atk)=>{g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(gain,t0+atk);
g.gain.exponentialRampToValueAtTime(.0001,t0+dur)};function t(freq,gain=.14,dur=.2,type='triangle',slide=0,delay=0,lp=0){const t0=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();
o.type=type;o.frequency.setValueAtTime(freq,t0);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,slide),t0+dur);env(g,t0,gain,dur,.01);let node=o;if(lp){
const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;o.connect(f);node=f}node.connect(g);g.connect(mst);o.start(t0);o.stop(t0+dur+.05);o.onended=()=>{
try{o.disconnect();g.disconnect()}catch{}}}function n(gain=.13,dur=.08,freq=1600,slide=0,q=1.4,type='bandpass'){const t0=c.currentTime,src=c.createBufferSource();
src.buffer=nb;src.loop=!0;const f=c.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(freq,t0);if(slide)f.frequency.exponentialRampToValueAtTime(slide,t0+dur);
const g=c.createGain();env(g,t0,gain,dur,.008);src.connect(f);f.connect(g);g.connect(mst);src.start(t0);src.stop(t0+dur+.05);src.onended=()=>{try{src.disconnect();
g.disconnect()}catch{}}}const arp=(notes,gap,gain,dur,type,lp)=>notes.forEach((f,i)=>t(f,gain,dur,type,0,i*gap,lp)),R={deal(){n(.13,.06,1800,0,1.8);t(140,.08,.05,'sine',95)}
,play(){t(110,.26,.1,'triangle',58);n(.15,.035,1200,0,1.2)},flip(){n(.13,.12,600,2200,2.2)},peek(){n(.11,.12,600,2200,2.2);t(987.77,.12,.18,'sine');t(1479.98,.07,.18)}
,counter(){t(880,.13);t(1318.5,.08)},clash(){t(146.83,.11,.3,'sawtooth',0,0,900);t(220,.1,.3,'sawtooth',0,.03,900);n(.07,.16,500,1600,1)},hit(arg){const k=Math.min(1,Math.max(.25,(typeof arg=='number'?arg:8)/12));
t(85,.34*k,.17,'sine',36);n(.2*k,.075,900,0,1.4,'highpass')},win(){arp([261.63,392,523.25,659.25,783.99,1174.66],.11,.15,.45);arp([130.81,196,261.63],.22,.05,.5,'sawtooth',1400)}
,lose(){t(146.83,.2,1.15);t(174.61,.16,1.15,'triangle',0,.02);t(440,.045,.9,'sine',0,.02)},click(){t(900,.08,.03);n(.05,.02,2600)},coin(){t(1318.5,.1,.12);t(1760,.1,.22,'triangle',0,.055)}
,heal(){arp([349.23,440,523.25],.06,.11,.26,'sine')},snap(){R.play()},combo(){arp([523.25,659.25,783.99,987.77],.055,.12,.24)},undo(){t(520,.1,.09,'triangle',340)}
,nest(){t(293.66,.12,.1,'triangle',440)},hover(){t(2600,.025,.025,'sine')},error(){t(160,.05,.14,'square',110,0,700)},};const MELODY=[146.83,220,349.23,329.63,261.63,196,220,293.66,146.83,220,392,349.23,329.63,261.63,246.94,220];
function smu(){if(!mu||mt||!esu())return;const tick=()=>{if(en&&mu)t(MELODY[step++%MELODY.length],.04,.7,'triangle',0,0,1100)};tick();mt=setInterval(tick,950)}const gv=()=>{
if(mst&&c)mst.gain.setTargetAtTime(en?vol:0,c.currentTime,.015)};function tmu(){if(mt){clearInterval(mt);mt=null}}const ALIAS={};'buttonClick click cardSnap play clashStart clash dealCard deal defeat lose victory win impactHit hit nestTuck nest comboChime combo counterPing counter healMend heal cardFlip flip'.split(' ').forEach((v,i,a)=>{
if(!(i%2))ALIAS[v]=a[i+1]});return{play(name,arg){if(!en)return;try{if(!esu())return;(R[ALIAS[name]||name]||R.click)(arg);if(mu)smu()}catch{}},unlock(){if(en){try{
esu()}catch{}}},setSettings(next={}){en=next.sfxOn!=!1&&next.sound!=!1;mu=next.musicOn==!0||next.music==!0;if(typeof next.masterVolume=='number')vol=next.masterVolume;
gv();if(!en||!mu)tmu();else smu()},setEnabled(v){en=!!v;gv();if(!en)tmu();else if(mu)smu()},setMusic(v){mu=!!v;if(mu&&en)smu();else tmu()},startMusic:smu,stopMusic:tmu,get enabled(){
return en},}};export default createSound;
