import {Blinks,eyeRatio} from './measure.mjs?v=25';
const el=id=>document.getElementById(id);
const panel=el('eyePanel'),video=el('eyeVideo'),overlay=el('eyeMarks'),ctx=overlay.getContext('2d');
const ids=[[33,160,158,133,153,144],[362,385,387,263,373,380]];
let stream=null,detector=null,epoch=0,frame=0,reading=new Blinks(),lastVideo=-1;
let enabled=true;
function stop(){
  epoch++;cancelAnimationFrame(frame);el('eyeMenu').textContent='瞬目率・閉眼率を確認';
  if(stream)stream.getTracks().forEach(t=>t.stop());
  stream=null;video.srcObject=null;detector?.close();detector=null;
  ctx.clearRect(0,0,overlay.width,overlay.height);el('eyeStart').disabled=false;el('eyeStop').disabled=true;
}
function update(){
  el('eyeValues').textContent=(reading.time>=1000?(60000*reading.count/reading.time).toFixed(1):'—')+' 回/分　｜　'+reading.count+' 回　｜　有効 '+(reading.time/1000).toFixed(1)+' 秒　｜　閉眼率 '+(reading.time>=1000?(100*reading.closedTime/reading.time).toFixed(1)+'%':'—');}
function fail(err){enabled=false;stop();el('eyeMsg').textContent=err.name==='NotAllowedError'?'カメラ使用を許可してから、もう一度開始してください。':'開始・追跡エラー：'+err.message;}
function loop(){
  try{
    if(video.readyState>=2 && video.currentTime!==lastVideo){
      lastVideo=video.currentTime;
      const t=performance.now(),w=video.videoWidth,h=video.videoHeight;
      if(overlay.width!==w||overlay.height!==h){overlay.width=w;overlay.height=h;}
      const points=detector.detectForVideo(video,t).faceLandmarks[0];
      const valid=points&&ids.flat().every(i=>points[i].x>=0&&points[i].x<=1&&points[i].y>=0&&points[i].y<=1);
      if(panel.open)ctx.drawImage(video,0,0,w,h);
      if(panel.open && valid){for(const i of ids.flat()){ctx.beginPath();ctx.arc(points[i].x*w,points[i].y*h,Math.max(2,w/420),0,2*Math.PI);ctx.fillStyle='#6fffe2';ctx.fill();}}
      const previousTime=reading.time, previousCount=reading.count, previousClosed=reading.closedTime;
      reading.sample(t,valid?ids.map(eye=>eyeRatio(points,eye,w,h)):null);
      window.tracePond?.recordEyes(t,reading.time-previousTime,reading.count-previousCount,reading.closedTime-previousClosed);
      el('eyeMsg').textContent=!valid?'両目をカメラに向けてください':!reading.threshold?'自然に目を開けてください（校正中）':'測定中';
      update();
    }
    frame=requestAnimationFrame(loop);
  }catch(err){fail(err);}
}
async function start(reset=true){
 stop();const ticket=epoch;el('eyeStart').disabled=true;el('eyeStop').disabled=false;
 if(reset)reading=new Blinks();else reading.gap();update();lastVideo=-1;el('eyeMsg').textContent='カメラを準備しています…';
 try{
  const media=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'user'},width:{ideal:1280},height:{ideal:960},aspectRatio:{ideal:4/3},frameRate:{ideal:30},resizeMode:{ideal:'none'}}});
  if(ticket!==epoch){media.getTracks().forEach(t=>t.stop());return;}
  stream=media;el('eyeMenu').textContent='瞬目率・閉眼率を確認（計測中）';const track=media.getVideoTracks()[0],zoom=track.getCapabilities?.().zoom;
  if(zoom)try{await track.applyConstraints({advanced:[{zoom:zoom.min}]});}catch{}
  if(ticket!==epoch)return;
  video.srcObject=media;await video.play();
  if(ticket!==epoch)return;
  el('eyeSize').textContent=video.videoWidth+' × '+video.videoHeight+'　'+(track.label||'カメラ');
  el('eyeMsg').textContent='目の特徴点モデルを読み込み中…';
  const {FilesetResolver,FaceLandmarker}=await import('./vision_bundle.mjs');
  const files=await FilesetResolver.forVisionTasks(new URL('./wasm',import.meta.url).href);
  if(ticket!==epoch)return;
  const model=await FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:new URL('./blinkface.task',import.meta.url).href},runningMode:'VIDEO',numFaces:1});
  if(ticket!==epoch){model.close();return;}detector=model;loop();
 }catch(err){if(ticket===epoch)fail(err);}
}
el('eyeStart').onclick=()=>{enabled=true;start();};el('eyeStop').onclick=()=>{enabled=false;stop();el('eyeMsg').textContent='測定を停止しました';};
el('eyeReturn').onclick=()=>{
  panel.close();
  if(el('panel').open)el('panel').close();
};

function syncCamera(){
 if(document.hidden){stop();return;}
 if(enabled && !el('eyeStart').disabled)start(false);
}
document.addEventListener('visibilitychange',syncCamera);
window.addEventListener('pagehide',stop);
window.addEventListener('pageshow',syncCamera);
syncCamera();
