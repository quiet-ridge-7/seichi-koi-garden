(()=>{
if(window.tracePond)return
const el=id=>document.getElementById(id),canvas=el('pond'),page=el('historyView'),clock=()=>performance.now()
let start=null,stop=null,held=null,rows=[],selected=-1,paused=null
const bin=i=>rows[i]??=( {n:0,d:0,t:0,blinkCount:0,trackedMs:0,closedMs:0} )
function begin(){if(start===null)start=clock()}
function advance(now,d=0){
 if(!held)return
 let a=held.time,b=Math.max(a,now-start),length=b-a
 if(!length){bin(Math.floor(a/1000)).d+=d;return}
 while(a<b){let i=Math.floor(a/1000),end=Math.min(b,(i+1)*1000),v=bin(i);v.t+=end-a;v.d+=d*(end-a)/length;a=end}
 held.time=b
}
function release(){advance(clock());held=null}
canvas.addEventListener('pointerdown',e=>{
 if(held||stop!==null)return
 begin();let time=clock()-start;held={id:e.pointerId,x:e.clientX,y:e.clientY,time};bin(Math.floor(time/1000)).n++
})
function move(e){
 if(!held||held.id!==e.pointerId)return
 let d=Math.hypot(e.clientX-held.x,e.clientY-held.y)
 advance(clock(),d);held.x=e.clientX;held.y=e.clientY
}
canvas.addEventListener('pointermove',move)
canvas.addEventListener('pointerup',e=>{if(held?.id===e.pointerId){move(e);release()}})
for(let name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,release)
window.addEventListener('blur',release)
function recordEyes(now, validMs, count, closedMs=0){
 if(stop!==null)return
 begin()
 const end=Math.max(0,now-start)
 let cursor=Math.max(0,end-validMs)
 while(cursor<end){
   const index=Math.floor(cursor/1000)
   const next=Math.min(end,(index+1)*1000)
   bin(index).trackedMs+=next-cursor
   bin(index).closedMs+=closedMs*(next-cursor)/validMs
   cursor=next
 }
 if(count)bin(Math.max(0,Math.ceil(end/1000)-1)).blinkCount+=count
}
window.tracePond={begin,recordEyes,finish(){if(stop!==null)return;release();stop=clock();if(!el('nightEnd').hidden&&page.open)page.close()},reset(){start=stop=held=paused=null;rows=[];selected=-1}}
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
function elapsed(){return start===null?0:Math.max(0,((stop??paused??clock())-start)/1000)}
function groups(step){
 let t=elapsed(),out=[]
 for(let i=0;i<Math.max(Math.ceil(t),rows.length);i+=step){
 let n=0,d=0,ms=0,blinkCount=0,trackedMs=0,closedMs=0
 for(let j=i;j<i+step;j++){let v=rows[j];if(v){n+=v.n;d+=v.d;ms+=v.t;blinkCount+=v.blinkCount;trackedMs+=v.trackedMs;closedMs+=v.closedMs}}
 out.push({a:i,b:Math.min(i+step,Math.max(i,t)),n,d,ms,blinkCount,trackedMs,closedRate:trackedMs?100*closedMs/trackedMs:null,blinkRate:trackedMs?blinkCount*60000/trackedMs:null,v:ms?d*1000/ms:null})
 }
 return out
}
function draw(data,key,color){
 let max=key==="closedRate"?100:Math.max(2,Math.ceil(data.reduce((m,r)=>Math.max(m,r[key]||0),0)/2)*2),step=300/data.length
 let s='<svg style="width:100%;height:auto;display:block" viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg" fill="#bfd6ce" font-size="12">'
 for(let j=0;j<3;j++){let y=114-49*j;s+='<path d="M42 '+y+'h300" stroke="#ffffff23"/><text x="36" y="'+(y+4)+'" text-anchor="end">'+max*j/2+'</text>'}
 let prev=null
 data.forEach((r,i)=>{let x=42+(i+.5)*step,v=r[key],y=114-98*v/max
 if(i===(selected<0?data.length-1:selected))s+='<rect x="'+(x-step/2)+'" y="10" width="'+Math.max(1,step)+'" height="108" fill="#ffffff10"/>'
 if(v===null){prev=null;return}
 if(key==='n'){let width=Math.min(28,step*.72);s+='<rect rx="1" x="'+(x-width/2)+'" y="'+y+'" width="'+width+'" height="'+(114-y)+'" fill="'+color+'"/>'}
 else{if(prev)s+='<path d="M'+prev+' L'+x+' '+y+'" stroke="'+color+'" stroke-width="2"/>';s+='<circle cx="'+x+'" cy="'+y+'" r="2.6" fill="'+color+'"/>';prev=x+' '+y}
 })
 let every=Math.ceil(data.length/4)
 data.forEach((r,i)=>{if(i%every===0)s+='<text x="'+(42+i*step)+'" y="139" text-anchor="middle">'+fmt(r.a)+'</text>'})
 return s+'</svg>'
}
function render(){
 if(!page.open)return
 let data=groups(+el('intervalSize').value),r=data[selected]||data.at(-1)
 el('summaryLine').textContent='経過 '+fmt(elapsed())+'　合計 '+data.reduce((v,r)=>v+r.n,0)+' 回'
 el('blinkChart').innerHTML=draw(data,'blinkRate','#b8a2ff')
 el('blinkDetail').textContent=r&&r.trackedMs?fmt(r.a)+'〜'+fmt(r.b)+'　'+r.blinkRate.toFixed(1)+' 回/分（'+r.blinkCount+' 回／追跡 '+(r.trackedMs/1000).toFixed(1)+' 秒）':'この区間の有効な瞬目データはありません'
 el('closedChart').innerHTML=draw(data,'closedRate','#fed395')
 el('closedDetail').textContent=r?.trackedMs?fmt(r.a)+'〜'+fmt(r.b)+'　閉眼率 '+r.closedRate.toFixed(1)+'%':'この区間の有効な追跡データはありません'
 el('counts').innerHTML=draw(data,'n','#7ad7c1')
 el('speeds').innerHTML=draw(data,'v','#ffba79')
 el('reading').textContent=r?fmt(r.a)+'〜'+fmt(r.b)+'　'+r.n+' 回　'+(r.v===null?'接触なし':r.v.toFixed(1)+' px/秒'):'池に触れると記録が始まります'
 el('saveTouches').disabled=!r
}
for(let id of ['counts','speeds','blinkChart','closedChart'])el(id).onclick=e=>{let b=el(id).getBoundingClientRect(),n=groups(+el('intervalSize').value).length;selected=Math.min(n-1,Math.max(0,Math.floor(((e.clientX-b.left)*360/b.width-42)*n/300)));render()}
el('intervalSize').onchange=()=>{selected=-1;render()}
function openView(){release();selected=-1;page.showModal();render()}
el('chartButton').onclick=el('showCharts').onclick=openView
page.onclose=()=>{if(paused!==null){start+=clock()-paused;paused=null}}
setInterval(render,1000)
el('saveTouches').onclick=()=>{let a=document.createElement('a');a.download='seichi-touch.csv';a.href=URL.createObjectURL(new Blob(['start_s,end_s,touches,contact_s,distance_px,speed_px_s,blinks,eye_tracking_s,blink_rate_per_min,closed_eye_percent\n'+groups(1).map(r=>[r.a,r.b,r.n,r.ms/1000,r.d,r.v??'',r.blinkCount,r.trackedMs/1000,r.blinkRate??'',r.closedRate??''].join(',')).join('\n')],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
})()
