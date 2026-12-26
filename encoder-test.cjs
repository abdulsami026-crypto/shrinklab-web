const fs=require('fs'), vm=require('vm'), assert=require('assert');
const path=require('path');
const source=fs.readFileSync(path.join(__dirname,'index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(source);
function grab(name,next) { const start=source.indexOf('      function '+name+'('); const end=source.indexOf(next,start); assert(start>=0&&end>start); return source.slice(start,end); }
const context={Blob,ArrayBuffer,DataView,Uint8Array,Math,Map,console,Float32Array};
vm.createContext(context);
vm.runInContext(grab('encodeGif','      async function exportGif')+grab('audioBufferToWavBlob','      async function exportWav'),context);
(async()=>{
 const w=160,h=90,frames=[];
 for(let n=0;n<5;n++){ const a=new Uint8Array(w*h); let state=123+n; for(let i=0;i<a.length;i++){state=(Math.imul(state,1664525)+1013904223)>>>0;a[i]=state>>>24;}frames.push(a);}
 const gif=await context.encodeGif(frames,w,h,10).arrayBuffer();
 assert.equal(Buffer.from(gif).subarray(0,6).toString(),'GIF89a');
 assert.equal(new Uint8Array(gif)[gif.byteLength-1],0x3b);
 const data=[Float32Array.from([0,.25,.5,.75,-.5,-.25]),Float32Array.from([0,.5,.25,-.75,.5,.25])];
 const buffer={numberOfChannels:2,sampleRate:48000,length:6,getChannelData:i=>data[i]};
 const wav=await context.audioBufferToWavBlob(buffer,{reverse:true,gain:2}).arrayBuffer();
 const view=new DataView(wav); assert.equal(Buffer.from(wav).subarray(0,4).toString(),'RIFF');
 assert.equal(view.getUint16(22,true),2); assert.equal(view.getUint32(40,true),24);
 assert.equal(view.getInt16(44,true),-16384); assert.equal(view.getInt16(46,true),16383);
 const mono=await context.audioBufferToWavBlob(buffer,{mono:true,fadeOut:1}).arrayBuffer();
 const m=new DataView(mono); assert.equal(m.getUint16(22,true),1); assert.equal(m.getInt16(mono.byteLength-2,true),0);
 console.log('PASS WAV PCM stereo, reverse, gain, mono and fade-out');
 console.log('PASS GIF generation and header/trailer');
})().catch(err=>{console.error(err);process.exitCode=1;});
