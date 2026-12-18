(()=>{
if(window.pondReady)return
const [pond,on,reset,duration,csv,hint,panel,breath,stats]='pond on reset duration csv hint panel breath stats'.split(' ').map(id=>document.getElementById(id))
const c=pond.getContext('2d'),T=Math.PI*2,S=Math.sin,C=Math.cos,R=Math.random,D=Math.hypot,cl=x=>Math.max(0,Math.min(1,x)),layer=()=>document.createElement('canvas').getContext('2d'),b=layer()
let voyage=0,travel=0,w,h,u,t=0,age=0,last=0,p=null,calm=0,rings=[],log=[],started=false,done=false,speed=0,dist=0
function oval(g,x,y,a,b,color,r=0){g.beginPath();g.ellipse(x,y,a,b,r,0,T);g.fillStyle=color;g.fill()}
function glow(g,x,y,r,a,z){let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,a);f.addColorStop(1,z);oval(g,x,y,r,r,f)}
function size(){w=innerWidth||390;h=innerHeight||844;u=Math.min(w,h,700);let d=Math.min(2,devicePixelRatio);for(let g of [b,c]){g.canvas.width=w*d;g.canvas.height=h*d;g.scale(d,d)}pond.style.width=w+'px';pond.style.height=h+'px'
b.fillStyle='#082d34';b.fillRect(0,0,w,h);glow(b,w*.33,h*.38,Math.max(w,h)*.68,'#267573','#082130')
for(let i=0;i<2600;i++){let x=R()*w,y=R()*h,r=u*(.004+R()**4*.069),a=R()*T;oval(b,x,y,r,r*.74,'#01172448',a);oval(b,x-r*.1,y-r*.16,r*.92,r*.68,'#72978722',a)}
for(let i=0;i<180;i++)glow(b,R()*w,R()*h,u*(.03+R()*.25),R()<.5?'#00192652':'#80d7a410','#0000')
for(let [X,Y] of [[0,.2],[1,.8],[.08,1],[.92,0]])for(let j=0;j<19;j++){let x=X*w+(R()-.5)*u*.52,y=Y*h+(R()-.5)*u*.43,r=u*(.016+R()*.062);b.save();b.translate(x,y);b.rotate(R()*T);b.scale(1,.85);oval(b,3,8,r,r,'#001a2088');b.beginPath();b.moveTo(0,0);b.arc(0,0,r,.26,T);b.closePath();let f=b.createLinearGradient(-r,0,r,r);f.addColorStop(0,R()<.5?'#93aa55':'#568849');f.addColorStop(1,'#123e35');b.fillStyle=f;b.fill();for(let k=.3;k<T;k+=.23){b.strokeStyle='#deeb9726';b.beginPath();b.moveTo(0,0);b.lineTo(r*C(k),r*S(k));b.stroke()}b.restore()}
for(let [x,y] of [[.12*u,.21*h],[w-.14*u,.82*h]]){glow(b,x,y,u*.08,'#071421','#0000');for(let k=0;k<36;k++){let a=k*2.4,r=u*(.026-.00048*k);oval(b,x+r*C(a),y+r*S(a),r,r*.34,k<14?'#e899ac':k<27?'#ffdbdd':'#fff3cd',a)}oval(b,x,y,u*.009,u*.009,'#f2bf44')}
}
window.addEventListener('resize',size);window.addEventListener('pageshow',size);size()
function skin(i){let g=layer();g.canvas.width=440;g.canvas.height=220;g.translate(0,110);let red='#f54013',ink='#122029',milk='#fff4d9',gold='#ffbd25',base=[milk,milk,gold,ink,milk,'#809bb2',milk,milk,ink][i]
for(let s of [-1,1])for(let k=0;k<25;k++){let a=k/24;oval(g,155+a*22,s*(64+a*16),45-a*17,7,'#ffefe251',s*(.65-a*.55));oval(g,260,s*30,27,6,'#ffebcc38',s*.6)}
g.beginPath();g.moveTo(15,0);g.bezierCurveTo(19,-93,200,-72,320,-15);g.lineTo(353,-9);g.lineTo(353,9);g.bezierCurveTo(243,26,193,73,96,60);g.bezierCurveTo(42,55,15,28,15,0);g.clip();g.fillStyle=base;g.fillRect(0,-100,360,200)
if(i===4)oval(g,62,0,28,28,red)
else if(i!==2)for(let j=0;j<6;j++){let x=57+j*49,y=(R()-.5)*65,col=base===ink?(i===3&&j%2?red:milk):i===1&&j%2?ink:red;if(i===5)y=55*(j%2?1:-1);for(let k=0;k<42;k++)oval(g,x+R()*50-25,y+R()*48-24,7+R()*12,6+R()*14,col)}
for(let x=105;x<356;x+=10)for(let y=-68;y<70;y+=12){oval(g,x,y+x%4*3,7,6,'#311a2025');oval(g,x-1,y+x%4*3-1,6,5,'#fff8d625')}
let f=g.createLinearGradient(0,-65,0,65);['#07151baa','#ffffff44','#ffffff05','#132034aa'].forEach((v,k)=>f.addColorStop(k/3,v));g.fillStyle=f;g.fillRect(0,-80,355,160);oval(g,217,0,70,5,'#fff9de66');for(let s of [-1,1]){oval(g,59,s*44,9,6,'#bf9957');oval(g,58,s*44,7,5,'#080e19');oval(g,56,s*44,2,2,'white')}g.resetTransform();for(let s of [-1,1])for(let j=0;j<30;j++)oval(g,376,110+s*(9+j*.45),32+j*.84,2.8,'#fff0d955',s*j*.024);return g.canvas}
let fish=Array.from({length:9},(_,i)=>({img:skin(i),x:[.43,.68,.26,.77,.46,.19,.82,.36,.63][i],y:[.29,.56,.68,.16,.77,.44,.4,.52,.89][i],a:i*2.3,v:0,L:[.39,.35,.31,.22,.25,.24,.28,.18,.2][i],q:0}))
const by=id=>document.getElementById(id),moon=by('moon'),toggle=by('nightToggle'),cover=by('nightEnd'),mode=by('mode'),bar=document.querySelector('header')
let priorMode=true,lock=null,reveal=0,timer,notice,night=0
const smooth=x=>{x=cl(x);return x*x*(3-2*x)}
async function awake(){if(!window.sleepAt||cover.hidden===false||document.hidden)return;try{let l=await navigator.wakeLock.request('screen');if(window.sleepAt&&cover.hidden)lock=l;else l.release()}catch{}}
document.addEventListener('visibilitychange',awake)
function endNight(){
 if(!window.sleepAt)return
 on.checked=false;by('testSound').pause();window.audio?.();cover.hidden=false;window.tracePond?.finish();lock?.release();if(panel.open)panel.close()
}
function switchNight(){
 let enter=!window.sleepAt
 clearTimeout(timer);clearTimeout(notice);cover.hidden=true
 if(enter){window.tracePond?.begin();priorMode=mode.checked;mode.checked=true;window.sleepAt=Date.now();reveal=Date.now()+6500;timer=setTimeout(endNight,900000);awake()}
 else{window.sleepAt=0;mode.checked=priorMode;lock?.release();night=0;bar.style.opacity=1;pond.style.filter='';pond.style.opacity=1}
 mode.disabled=duration.disabled=reset.disabled=by('testSound').hidden=enter
 moon.setAttribute('aria-pressed',String(enter));toggle.textContent=enter?'入眠モードを終了する':'入眠モードを始める'
 toggle.nextElementSibling.textContent=enter?'入眠中は通常の時間設定を休止します。暗転後は画面をタップすると戻れます。':'15分で夕暮れから月夜へ。最後は暗転し、音も止まります。'
 by('testSound').pause();if(panel.open)panel.close();window.audio?.()
 hint.innerHTML=enter?'<span>入眠モード · 15分　月を押すと終了</span>':'<span>通常の池に戻りました</span>';hint.style.opacity=1;notice=setTimeout(()=>hint.style.opacity=0,5000)
}
moon.onclick=toggle.onclick=cover.onclick=switchNight
function dusk(){
 let amber=S(Math.PI*cl(night/.65)),blue=smooth((night-.25)/.48)
 c.save();c.fillStyle='rgba(199,87,29,'+(.31*amber)+')';c.fillRect(0,0,w,h)
 c.fillStyle='rgba(12,16,56,'+(.61*blue)+')';c.fillRect(0,0,w,h)
 c.globalAlpha=blue;let x=w*.68,y=h*.26,r=u*.046
 glow(c,x,y,r*4,'#ffe9bc99','#fff0');oval(c,x,y,r,r,'#ffe6b9')
 for(let j=1;j<38;j++)oval(c,x+r*.38*S(j*7+t*.7),y+r+j*r*.18,r*(.2+.6*S(j*3+t)**2),.7,'#ffedc45a')
 c.restore()
}
function touch(e){reveal=Date.now()+6000;let x=e.clientX,y=e.clientY;if(p)dist+=D(x-p.x,y-p.y);p={x,y};if(!started){started=true;hint.style.opacity=0}if(!rings.length||t-rings.at(-1).t>.22)rings.push({x,y,t})}
pond.onpointerdown=e=>{if(on.checked)window.audio?.();pond.setPointerCapture(e.pointerId);touch(e)};pond.onpointermove=e=>{if(p)touch(e)};pond.onlostpointercapture=()=>p=null
reset.onclick=()=>{window.tracePond?.reset();if(done){on.checked=true;window.audio?.()}voyage=age=calm=0;started=done=false;log=[];hint.innerHTML='<span>指を置いて、ゆっくりと</span>';hint.style.opacity=1;panel.close()}
duration.onchange=reset.onclick
csv.onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['seconds,speed_px_s,touch,nearby\n'+log.join('\n')]));a.download='seichi.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function frame(now){let dt=Math.min(.06,(now-last)/1000)||.016;last=now;let sleeping=!!window.sleepAt
 if(sleeping){
 night=cl((Date.now()-window.sleepAt)/900000)
 if(night>=1&&cover.hidden)endNight()
 if(!cover.hidden){requestAnimationFrame(frame);return}
 bar.style.opacity=Date.now()<reveal?1:.24*(1-night)
 pond.style.opacity=String((1-.7*smooth(night))* (1-smooth((night-.78)/.22)))
 pond.style.filter='blur('+(2*smooth(night))+'px)'
 }
 dt*=1-.83*smooth(night);t+=dt;if(!sleeping&&started&&!done&&!panel.open&&!document.getElementById("historyView").open)age+=dt;let end=+duration.value;if(!sleeping&&end&&age>=end&&!done){done=true;window.tracePond?.finish();hint.innerHTML='<span>おつかれさまでした。ゆっくり池を眺めてください</span>';hint.style.opacity=1;on.checked=false;window.audio?.()}
speed+=(dist/dt-speed)*dt*5;dist=0;let limit=u*(.72-.61*cl(age/(end||600)));calm+=((p&&!done?cl(1-speed/limit):0)-calm)*dt*.7
// Mirror adjoining stretches of water so their edges meet continuously.
if(!panel.open)voyage+=dt
let pace=.055+.945*Math.exp(-4*voyage/(end||600))
let drift=panel.open?0:Math.min(h*.038,u*.064)*pace
travel=(travel+dt*drift/h)%2
let offset=Math.round(travel*h)
for(let n=-2;n<=0;n++){
 let top=offset+n*h
 if(top>=h||top+h<=0)continue
 c.save();c.translate(0,top+(n%2?h:0));if(n%2)c.scale(1,-1)
 c.drawImage(b.canvas,0,0,w,h);c.restore()
}
let near=0
fish.forEach((f,i)=>{let x=f.x*w,y=f.y*h,L=f.L*u,A=t*.32+i*2.4,tx=p?p.x+u*(.09+i*.013)*C(A):0,ty=p?p.y+u*(.09+i*.013)*S(A):0;f.q+=(cl((calm-.08*i)*4)-f.q)*dt*.9;let dx=tx-x,dy=ty-y,d=D(dx,dy)||1;if(p&&D(x-p.x,y-p.y)<u*.27)near++
let a=f.a+.65*S(t*.71+i*4)+.33*C(t*.37+i),k=f.q,X=C(a)*(1-k)+k*dx/d,Y=S(a)*(1-k)+k*dy/d
for(let o of fish)if(o!==f){let m=x-o.x*w,n=y-o.y*h,r=D(m,n)||1,F=cl(1-r/(u*.145))*2;X+=m/r*F;Y+=n/r*F}
let edge=u*.15;X+=3*(cl(1-x/edge)-cl(1-(w-x)/edge));Y+=3*(cl(1-y/edge)-cl(1-(h-y)/edge));let da=Math.atan2(Y,X)-f.a;f.a+=Math.max(-1.35,Math.min(1.35,Math.atan2(S(da),C(da))*2))*dt;f.v+=dt*(.043+.016*S(t*1.6+i)+k*(.16*cl(d/u*3)-.022)-f.v);f.x+=C(f.a)*dt*u*f.v*(.78+.22*pace)/w;f.y+=(S(f.a)*u*f.v*(.78+.22*pace)+drift*.22*(1-f.q)*cl((h-y)/edge))*dt/h
c.save();c.translate(x,y);c.rotate(f.a+Math.PI);c.scale(L/440,L*.70/440);glow(c,28,24,172,'#00121dab','#0000');for(let j=0;j<440;j+=4){let z=j/440;c.drawImage(f.img,j,0,4,220,j-145,Math.round(-110+z*z*44*S(t*(3+i*.08)-z*4+i)),4.6,220)}c.restore()})
for(let j=0;j<125;j++){let x=(j*173.31+t*2)%w,y=(j*97.17+travel*h*1.5+4*S(t*.5+j))%h;oval(c,x,y,1+j%3,.8,'#ffe9a65a')}
rings=rings.filter(r=>t-r.t<2);for(let r of rings){let v=(t-r.t)/2;c.strokeStyle='rgba(211,255,245,'+(.52*(1-v))+')';c.beginPath();c.ellipse(r.x,r.y,4+v*u*.24,4+v*u*.21,0,0,T);c.stroke()}
if(sleeping)dusk();c.globalAlpha=1-smooth((night-.12)/.28);if(breath.checked&&c.globalAlpha>0)try{let z=(sleeping?night*900:t)%10,v=(1-C(Math.PI*(z<4?z/4:(10-z)/6)))/2,r=u*(.06+.09*v);glow(c,w/2,h/2,r,'#fff2bb55','#fff0');c.strokeStyle='#fff9';c.beginPath();c.arc(w/2,h/2,r,0,T);c.stroke();c.save();c.textAlign="center";c.font="17px serif";c.shadowColor="black";c.shadowBlur=6;c.fillStyle="ivory";c.fillText(z<4?"吸う":"吐く",w/2,h/2+6);c.restore()}catch(e){breath.checked=false;console.error(e)}
c.globalAlpha=1;if(!sleeping&&started&&!done&&age>=log.length)log.push([Math.floor(age),Math.round(speed),+!!p,near]);if(panel.open)stats.textContent='経過 '+Math.floor(age)+' 秒　記録 '+log.length+' 件（この画面内のみ）';requestAnimationFrame(frame)}
requestAnimationFrame(frame)
// A single native stereo media stream keeps both channels and water in sync.

window.pondReady=true
})()