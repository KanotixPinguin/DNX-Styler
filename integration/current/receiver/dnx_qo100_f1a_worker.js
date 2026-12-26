/* QO-100 public F1A Morse receive decoder. Audio only; no networking or receiver controls. */
(()=>{'use strict';
const MORSE={'.-':'A','-...':'B','-.-.':'C','-..':'D','.':'E','..-.':'F','--.':'G','....':'H','..':'I','.---':'J','-.-':'K','.-..':'L','--':'M','-.':'N','---':'O','.--.':'P','--.-':'Q','.-.':'R','...':'S','-':'T','..-':'U','...-':'V','.--':'W','-..-':'X','-.--':'Y','--..':'Z','-----':'0','.----':'1','..---':'2','...--':'3','....-':'4','.....':'5','-....':'6','--...':'7','---..':'8','----.':'9','.-.-.-':'.','--..--':',','..--..':'?','-..-.':'/','-....-':'-','.-..-.':'"','-...-':'=','.-.-.':'+','.--.-.':'@','-.--.':'(','-.--.-':')',':':'?'};
class MorseTiming{
 constructor(emit){this.emit=emit;this.dot=.1;this.units=[];this.marks=[];this.bit=null;this.start=0;this.lastGood=0;this.text='';this.invalid=0;this.candidate=null;this.count=0;this.candidateTime=0}
 unit(d){if(d<.025||d>.27)return;this.units.push(d);if(this.units.length>100)this.units.shift();const a=this.units.slice().sort((x,y)=>x-y),base=a[Math.floor((a.length-1)*.2)],cluster=a.filter(v=>v>=base*.65&&v<=base*1.4);const dot=cluster.reduce((x,y)=>x+y,0)/cluster.length;if(dot>=.025&&dot<=.25)this.dot=dot}
 flush(){if(!this.marks.length)return;const code=this.marks.map(d=>d<this.dot*2?'.':'-').join('');this.marks=[];const char=MORSE[code];if(char)this.write(char);else{this.invalid++;this.write('?')}}
 write(text){if(text===' '&&(!this.text||/\s$/.test(this.text)))return;this.text=(this.text+text).slice(-12000);this.emit(text)}
 clearRun(){this.bit=null;this.marks=[];this.candidate=null;this.count=0}
 feed(t,bit,valid){if(!valid){if(t-this.lastGood>.18)this.clearRun();return}this.lastGood=t;
 if(this.candidate!==bit){this.candidate=bit;this.count=1;this.candidateTime=t}else this.count++;
 if(this.bit===null){if(this.count>=2){this.bit=bit;this.start=this.candidateTime}return}
 if(bit!==this.bit&&this.count>=2){const edge=this.candidateTime,d=edge-this.start;
 if(this.bit===1){if(d>=.02&&d<=Math.max(.7,this.dot*5)){this.marks.push(d);this.unit(d);if(this.marks.length>8){this.marks=[];this.invalid++}}else this.marks=[]}
 else {this.unit(d);if(d>=this.dot*2.15)this.flush();if(d>=this.dot*5.5)this.write(' ')}
 this.bit=bit;this.start=edge}
 if(this.bit===0){const gap=t-this.start;if(gap>=this.dot*2.15)this.flush();if(gap>=this.dot*5.5)this.write(' ')}
 if(this.bit===1&&t-this.start>Math.max(.9,this.dot*6)){this.marks=[]}
 }
}
class F1ADecoder{
 constructor({rate=12000,mark=1000,shift=400,onText=()=>{},onStatus=()=>{}}={}){
 if(!Number.isFinite(rate)||rate<6000||rate>96000||!Number.isFinite(mark)||Math.abs(shift)!==400)throw Error('Ungültige F1A-Audioparameter');this.rate=rate;this.mark=mark;this.shift=shift;this.onText=onText;this.onStatus=onStatus;this.n=Math.round(rate*.02);this.hop=Math.round(rate*.01);this.window=Float64Array.from({length:this.n},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/(this.n-1)));this.banks=[];
 for(let drift=-500;drift<=500;drift+=10){const m=mark+drift,s=m+shift;if(Math.min(m,s)<100||Math.max(m,s)>rate/2-100)continue;this.banks.push({m,s,c1:2*Math.cos(2*Math.PI*m/rate),c2:2*Math.cos(2*Math.PI*s/rate),score:0,em:0,es:0})}
 if(!this.banks.length)throw Error('Beide F1A-Töne liegen außerhalb des Audiobereichs');this.buffer=new Float32Array(0);this.frames=0;this.time=0;this.lastSignal=0;this.locked=false;this.seen=[-100,-100];this.pre=[];this.timing=new MorseTiming(onText);this.quality=0;this.best=null;this.anchor=null;this.meanEnergy=0;this.totalSamples=0;
 }
 power(data,start,coefficient){let a=0,b=0;for(let i=0;i<this.n;i++){const x=data[start+i]*this.window[i]+coefficient*a-b;b=a;a=x}return Math.max(0,a*a+b*b-coefficient*a*b)}
 push(samples){if(!(samples instanceof Float32Array))samples=Float32Array.from(samples);if(samples.length>this.rate*4)throw Error('Audioblock zu groß');const data=new Float32Array(this.buffer.length+samples.length);data.set(this.buffer);data.set(samples,this.buffer.length);let pos=0;this.totalSamples+=samples.length;
 while(pos+this.n<=data.length){this.frame(data,pos);pos+=this.hop}this.buffer=data.slice(pos)
 }
 frame(data,start){this.time+=this.hop/this.rate;this.frames++;let energy=0;for(let i=0;i<this.n;i++){const v=data[start+i]*this.window[i];energy+=v*v}this.meanEnergy=.98*this.meanEnergy+.02*energy;let best=null,bestScore=-1;
 for(const b of this.banks){b.pm=this.power(data,start,b.c1);b.ps=this.power(data,start,b.c2);b.em=.98*b.em+.02*b.pm;b.es=.98*b.es+.02*b.ps;b.score=Math.min(b.em,b.es)+.005*(b.em+b.es);if(this.anchor!==null&&Math.abs(b.m-this.anchor)>70)continue;if(b.score>bestScore){bestScore=b.score;best=b}}
 this.best=best;const total=best.pm+best.ps,dominance=Math.abs(best.pm-best.ps)/(total+1e-30),coherent=2*Math.max(best.pm,best.ps)/(this.n*energy+1e-30),valid=energy>1e-15&&dominance>.52&&coherent>.16,bit=best.pm>best.ps?1:0;this.quality=.94*this.quality+.06*(valid?dominance:0);
 if(valid){this.seen[bit]=this.time;this.lastSignal=this.time;if(this.locked&&this.anchor!==null)this.anchor=.98*this.anchor+.02*best.m}
 const paired=Math.min(...this.seen)>this.time-5,feature=[this.time,bit,valid];
 if(!this.locked){this.pre.push({t:this.time,energy,pm:Float64Array.from(this.banks,b=>b.pm),ps:Float64Array.from(this.banks,b=>b.ps)});if(this.pre.length>120)this.pre.shift();if(paired&&this.time>.35&&2*Math.min(best.em,best.es)/(this.n*this.meanEnergy+1e-30)>.035){this.locked=true;this.anchor=best.m;const index=this.banks.indexOf(best);for(const f of this.pre){const pm=f.pm[index],ps=f.ps[index],total=pm+ps,dominance=Math.abs(pm-ps)/(total+1e-30),coherent=2*Math.max(pm,ps)/(this.n*f.energy+1e-30);this.timing.feed(f.t,pm>ps?1:0,f.energy>1e-15&&dominance>.52&&coherent>.16)}this.pre=[]}}
 else {this.timing.feed(...feature);if(this.time-this.lastSignal>.4||!paired){this.locked=false;this.seen=[-100,-100];this.timing.clearRun();this.pre=[]}}
 if(!this.locked&&this.time-this.lastSignal>5)this.anchor=null;
 if(this.frames%50===0)this.onStatus(this.snapshot())
 }
 snapshot(){return{locked:this.locked,markHz:this.best?.m||this.mark,spaceHz:this.best?.s||this.mark+this.shift,wpm:Math.round(1.2/this.timing.dot),dotMs:Math.round(this.timing.dot*1000),quality:Math.round(this.quality*100),seconds:Math.round(this.time*10)/10,invalid:this.timing.invalid,samples:this.totalSamples}}
}
if(typeof module!=='undefined'&&module.exports){module.exports={F1ADecoder,MorseTiming};return}
let decoder=null,epoch=0;self.onmessage=event=>{const m=event.data||{};try{if(m.type==='start'){epoch=m.epoch;decoder=new F1ADecoder({...m.config,onText:text=>self.postMessage({type:'text',epoch,text}),onStatus:state=>self.postMessage({type:'status',epoch,state})});self.postMessage({type:'ready',epoch})}else if(m.type==='audio'&&m.epoch===epoch&&decoder)decoder.push(m.samples);else if(m.type==='stop'){decoder=null;epoch=m.epoch}}catch(e){self.postMessage({type:'error',epoch,message:String(e.message||e)})}};
})();
