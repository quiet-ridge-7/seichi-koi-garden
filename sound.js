(()=>{
if(window.audio)return
const [player,on,beat,water,level,playing,wave,sound,testSound,restartSound,panel,pond,mode,detail]='mainAudio on beat water level playing wave sound testSound restartSound panel pond mode detail'.split(' ').map(id=>document.getElementById(id))
const gap=document.getElementById('gap'),pitch=document.getElementById("pitch"),osc=[]
const T=2*Math.PI,S=Math.sin,R=Math.random
let ctx,g,n,testing=false,key='0/true/65/440',url,err='',last=-1,moving=false
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
function mix(test=false){
 const rate=16000,n=rate*(test?10:12),buf=new ArrayBuffer(44+n*4),v=new DataView(buf)
 for(const [pos,str] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])for(let i=0;i<str.length;i++)v.setUint8(pos+i,str.charCodeAt(i))
 for(const [pos,num] of [[4,36+n*4],[16,16],[24,rate],[28,4*rate],[40,n*4]])v.setUint32(pos,num,true)
 for(const [pos,num] of [[20,1],[22,2],[32,4],[34,16]])v.setUint16(pos,num,true)
 let noise=0,g=beat.checked?level.value*.0024:0
 for(let i=0;i<n;i++){
 if(test){let t=i/rate,k=t<2?0:t<4?1:2,f=Math.max(0,Math.min(1,(t-[0,2,4][k])*30,([2,4,10][k]-t)*30));for(let j=0;j<2;j++)v.setInt16(44+i*4+j*2,(k===2||k===j)?4000*f*S(T*(200+8*j)*t):0,true);continue}
 noise=.94*noise+.035*(R()-.5)
 let fade=Math.min(1,i/400,(n-i-1)/400)
 for(let j=0;j<2;j++)v.setInt16(44+i*4+j*2,32767*fade*(noise*water.value/70+g*S(T*(+pitch.value+j*Number(gap.value))*i/rate)),true)
 }
 return URL.createObjectURL(new Blob([buf],{type:'audio/wav'}))
}

function report(){
 const alt=mode.checked,time=alt?(ctx?.currentTime||0):player.currentTime
 const live=alt?ctx?.state==='running':!player.paused
 const label=testing?'左右を確認中':!on.checked?'消音':err?err:!live?'水面にタッチ':!moving?'開始待ち':(beat.checked&&+level.value?gap.value+' Hz':+water.value?'水音':'音量 0')+' · '+Math.floor(time)+'秒'
 playing.textContent=label;detail.textContent=(alt?'直接合成':'音声ファイル')+'　'+label+'　'+time.toFixed(1)+' 秒'
 wave.setAttribute('d',on.checked?'M16 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6')
 sound.setAttribute('aria-pressed',String(on.checked))
 return time
}
setInterval(()=>{let x=report();moving=x!==last;last=x},500)
function fades(){
 if(!ctx||!g||!n)return
 let now=ctx.currentTime,elapsed=window.sleepAt?(Date.now()-window.sleepAt)/1000:0
 for(let [node,volume,start,end] of [[g,beat.checked?level.value*.0024:0,300,780],[n,water.value/70,600,900]]){
 let a=node.gain,scale=Math.max(0,Math.min(1,(end-elapsed)/(end-start)))
 a.cancelScheduledValues(now);a.setValueAtTime(a.value,now);a.linearRampToValueAtTime(volume*scale,now+.18)
 if(window.sleepAt&&elapsed<end){a.linearRampToValueAtTime(volume*scale,now+Math.max(.19,start-elapsed));a.linearRampToValueAtTime(0,now+Math.max(.2,end-elapsed))}
 }
}
function synth(){
 if(!ctx){
 ctx=new AudioContext();g=ctx.createGain();g.gain.value=0;g.connect(ctx.destination)
 let stereo=ctx.createChannelMerger(2);stereo.connect(g)
 for(let i=0;i<2;i++){let o=ctx.createOscillator();osc.push(o);o.frequency.value=+pitch.value+i*Number(gap.value);o.connect(stereo,0,i);o.start()}
 n=ctx.createGain();n.gain.value=0;n.connect(ctx.destination)
 let b=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),d=b.getChannelData(0),v=0
 for(let i=0;i<d.length;i++)d[i]=v=.94*v+.035*(R()-.5)
 let src=ctx.createBufferSource();src.buffer=b;src.loop=true;src.connect(n);src.start()
 }
 osc.forEach((o,i)=>o.frequency.setTargetAtTime(+pitch.value+i*Number(gap.value),ctx.currentTime,.02))
 fades()
 return ctx.resume()
}
function fail(e){err=e.name==='NotAllowedError'?'水面にタッチ':e.name;report()}
function display(){
 for(const el of [water,level])document.getElementById(el.id+'Val').textContent=el.value+'%'
 document.getElementById('frequencies').textContent='左 '+pitch.value+' Hz　右 '+(+pitch.value + +gap.value)+' Hz　差 '+gap.value+' Hz'
}
for(const el of [water,level])el.oninput=()=>{display();if(mode.checked&&on.checked&&!testing)run()}
document.getElementById('both').onclick=()=>{testSound.pause();testing=false;on.checked=beat.checked=true;if(!+water.value)water.value=55;if(!+level.value)level.value=20;run()}
function run(){
 display()
 err=''
 if(!on.checked||testing||!mode.checked)ctx?.suspend()
 if(!on.checked||testing||mode.checked)player.pause()
 if(!on.checked||testing)return report()
 try{
 if(mode.checked)synth().catch(fail)
 else{
 let k=[water.value,beat.checked,level.value,pitch.value,gap.value].join('/')
 if(k!==key||player.error){if(url)URL.revokeObjectURL(url);url=mix();player.src=url;key=k}
 player.muted=false;player.play().then(()=>err='').catch(e=>{if(e.name!=='AbortError')fail(e)})
 }
 }catch(e){fail(e)}
 report()
}
window.audio=run
testSound.src=mix(true)
testSound.onplay=()=>{testing=true;run()}
testSound.onpause=()=>{testing=false;report()}
restartSound.onclick=()=>{testSound.pause();testing=false;on.checked=true;run()}
panel.onclose=()=>{testSound.pause();testing=false;run()}
sound.onclick=()=>{testSound.pause();testing=false;on.checked=!(mode.checked?ctx?.state==='running':!player.paused);run()}
playing.onclick=()=>panel.showModal()
for(let el of [on,beat,water,level,mode,pitch,gap])el.onchange=()=>{testSound.pause();testing=false;run()}
function resumeOnFirstInteraction(event) {
 if (!on.checked || testing || !mode.checked || ctx?.state === 'running') return;
 if (event.target.closest?.('#sound, #on, #testSound')) return;
 run();
}
for (const eventName of ['touchend','pointerup','keydown','click']) {
 document.addEventListener(eventName, resumeOnFirstInteraction, {capture:true, passive:true});
}
for(let ev of ['touchend','click'])pond.addEventListener(ev,()=>{if(on.checked)run()},{passive:true})
document.getElementById("solo").onclick=()=>{testSound.pause();testing=false;on.checked=beat.checked=true;water.value=0;if(!+level.value)level.value=20;run()}
document.getElementById('waterOnly').onclick=()=>{testSound.pause();testing=false;on.checked=true;beat.checked=false;if(!+water.value)water.value=55;run()}
window.addEventListener('pageshow', event => {
 if (!event.persisted) { on.checked=true; run() }
})
pitch.value=250;gap.value=6;on.checked=beat.checked=true;water.value=55;level.value=20;mode.checked=true;run()
})()
