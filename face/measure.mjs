export function eyeRatio(points, ids, width, height) {
  const distance = (i, j) => Math.hypot((points[ids[i]].x-points[ids[j]].x)*width,
    (points[ids[i]].y-points[ids[j]].y)*height);
  return (distance(1,5)+distance(2,4))/(2*distance(0,3));
}
export class Blinks {
  constructor(){ this.time=0; this.closedTime=0; this.wasClosed=false; this.count=0; this.base=[[],[]]; this.last=null; this.open=false; this.closed=null; }
  gap(){this.last=null; this.open=false; this.closed=null;}
  sample(now, eyes){
    if(!eyes || eyes.some(v=>!Number.isFinite(v)||v<0||(!this.threshold && v===0))){this.gap();return;}
    if(!this.threshold){
      eyes.forEach((v,i)=>this.base[i].push(v));
      if(this.base[0].length>=20) this.threshold=this.base.map(a=>a.sort((x,y)=>x-y)[15]);
      return;
    }
    if(this.last!==null && now-this.last>220)this.gap();
    const isClosed=eyes.every((v,i)=>v<=.2*this.threshold[i]);
    if(this.last!==null){
      const interval=now-this.last;
      this.time+=interval;
      this.closedTime+=interval*(Number(this.wasClosed)+Number(isClosed))/2;
    }
    this.wasClosed=isClosed;
    this.last=now;
    const ratios=eyes.map((v,i)=>v/this.threshold[i]);
    if(ratios.every(v=>v>.8)){
      if(this.closed!==null && now-this.closed>=50 && now-this.closed<=500)this.count++;
      this.closed=null; this.open=true;
    }else if(this.open && ratios.every(v=>v<.65)){
      this.closed=now;this.open=false;
    }
  }
}
