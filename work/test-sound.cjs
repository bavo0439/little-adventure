require('node:fs').mkdirSync('temp',{recursive:true})
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=f=>fs.readFileSync('outputs/paper-craft/'+f,'utf8');
const events={},sources=[],buffers=[];
let contexts=0;
class AudioContext{
 constructor(){contexts++;this.state='suspended';this.currentTime=0}
 resume(){this.state='running';return Promise.resolve()}
 createBuffer(n,length,rate){const data=new Float32Array(length);buffers.push(data);return {getChannelData:()=>data}}
 createBufferSource(){return {connect(){},disconnect(){},start(){sources.push(this)},stop(t){this.stopped=t}}}
 createGain(){return {connect(){},disconnect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}}}}
}
const document={hidden:false,addEventListener(name,fn){events[name]=fn}};
const ctx=vm.createContext({document,AudioContext});
const sounds=vm.runInContext(read('sound-art.js')+read('sound-effects.js')+';GameSound',ctx);
events.pointerdown();
sounds.sail(true);sounds.sail(true);assert.equal(sources.length,1);assert(sources[0].loop);
document.hidden=true;events.visibilitychange();assert(sources[0].stopped);
document.hidden=false;events.visibilitychange();assert.equal(sources.length,2);
sounds.sail(false);assert(sources[1].stopped);
sounds.flame();sounds.slash();sounds.slash();sounds.coin();sounds.explosion();
assert.equal(contexts,1);assert.equal(buffers.length,5);assert.equal(sources.length,7);
assert(sources.slice(2).every(s=>!s.loop));
for(const data of buffers){
 const rms=Math.sqrt(data.reduce((v,x)=>v+x*x,0)/data.length);
 assert(rms>.01&&rms<.25);
 assert(data.every(x=>Math.abs(x)<1))
}
console.log('Audio: five buffers, level checks, shared context, no duplicate wake, stop/resume and repeated sword passed');
if(process.argv.includes('--preview')){
 const pcm=[];
 for(const data of buffers){
  const n=Math.min(48000,data.length);
  for(let i=0;i<n;i++)pcm.push(Math.round(data[i]*32767*Math.min(1,(n-i)/1200,i/100+0.25)));
  pcm.push(...Array(9600).fill(0))
 }
 const file=Buffer.alloc(44+pcm.length*2);
 file.write('RIFF');file.writeUInt32LE(file.length-8,4);file.write('WAVEfmt ',8);file.writeUInt32LE(16,16);
 file.writeUInt16LE(1,20);file.writeUInt16LE(1,22);file.writeUInt32LE(24000,24);file.writeUInt32LE(48000,28);
 file.writeUInt16LE(2,32);file.writeUInt16LE(16,34);file.write('data',36);file.writeUInt32LE(file.length-44,40);
 pcm.forEach((v,i)=>file.writeInt16LE(v,44+2*i));fs.writeFileSync('temp/sound-demo.wav',file);
 const last=file.subarray(file.length-2*(buffers.at(-1).length+9600),file.length-19200);
 const explosion=Buffer.concat([file.subarray(0,44),last]);
 explosion.writeUInt32LE(explosion.length-8,4);explosion.writeUInt32LE(last.length,40);
 fs.writeFileSync('temp/explosion.wav',explosion)
}
for(const name of ['defeat','victory']){
 sounds.result(name);
 const data=buffers.at(-1);
 assert(data.length>48000&&data.every(x=>Math.abs(x)<1)&&data.some(x=>x>.1));
 assert(!sources.at(-1).loop);
 sounds.stopMusic();assert(sources.at(-1).stopped);
 if(process.argv.includes('--music')){
  const wav=Buffer.alloc(44+data.length*2);
  wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
  for(const [offset,value] of [[16,16],[24,24000],[28,48000],[40,data.length*2]])wav.writeUInt32LE(value,offset);
  for(const [offset,value] of [[20,1],[22,1],[32,2],[34,16]])wav.writeUInt16LE(value,offset);
  wav.write('data',36);
  data.forEach((x,i)=>wav.writeInt16LE(Math.round(x*32767),44+i*2));
  fs.writeFileSync('temp/'+name+'.wav',wav)
 }
 console.log(name,data.length/24000,'seconds OK')
}
