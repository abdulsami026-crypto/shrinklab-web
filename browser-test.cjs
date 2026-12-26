const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const root = __dirname;
const temp = fs.mkdtempSync(path.join(os.tmpdir(),'shrinklab-test-'));
const file = name=>path.join(temp,name);
function ffmpeg(args){execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...args]);}
function probe(f){return JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',f],{encoding:'utf8'}));}
function stream(p,kind){return p.streams.find(s=>s.codec_type===kind);}
function fixtures(){
  ffmpeg(['-f','lavfi','-i','testsrc2=size=640x360:rate=24','-f','lavfi','-i','sine=frequency=800:sample_rate=48000','-t','3','-c:v','libvpx','-c:a','libopus',file('video.webm')]);
  ffmpeg(['-f','lavfi','-i','testsrc2=size=720x1280:rate=24','-t','2','-c:v','libvpx',file('portrait.webm')]);
  ffmpeg(['-f','lavfi','-i','sine=frequency=800:sample_rate=48000','-t','2',file('audio.wav')]);
}
(async()=>{
 let browser, server;
 try {
  fixtures();
  server=http.createServer((req,res)=>{if(req.url==='/'){res.writeHead(200,{'Content-Type':'text/html'});res.end(fs.readFileSync(path.join(root,'index.html')));}else{res.writeHead(404);res.end();}});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const url='http://127.0.0.1:'+server.address().port+'/';
  browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});
  const errors=[]; const external=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(url))external.push(r.url());});
  page.on('dialog',d=>d.dismiss());
  await page.goto(url);
  await page.getByRole('button',{name:'Enter ShrinkLab'}).click();
  async function idle(){await page.waitForFunction(()=>!document.querySelector('#fileInput').disabled,{timeout:30000});}
  async function load(name,expected=name){
   await page.locator('#fileInput').setInputFiles(file(name)); await idle();
   await page.waitForFunction(n=>document.querySelector('#mediaName').textContent===n,expected);
   console.log('PASS load',name);
  }
  async function tool(tab,button,label){
    await page.locator('[data-tab="'+tab+'"]').click();
    const before=await page.locator('.out-card').count();
    await page.locator('#'+button).click();
    await page.waitForFunction(n=>document.querySelectorAll('.out-card').length>n,before,{timeout:45000});
    await idle();
    const [dl]=await Promise.all([page.waitForEvent('download'),page.locator('.out-card a').first().click()]);
    const dest=file(label+'-'+dl.suggestedFilename()); await dl.saveAs(dest);
    assert.ok(fs.statSync(dest).size>50);
    console.log('PASS',label,fs.statSync(dest).size,'bytes'); return dest;
  }
  await load('video.webm');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'mobile horizontal overflow');
  const video=await tool('video','btnExportVideo','video-export'); let p=probe(video);
  assert.equal(stream(p,'video').width,640); assert.ok(stream(p,'audio'),'audio track missing');
  await page.locator('#vidMute').check();
  const muted=await tool('video','btnExportVideo','muted-export'); assert.ok(!stream(probe(muted),'audio'),'mute still has audio');
  const wav=await tool('audio','btnExportWav','wav-export'); assert.equal(stream(probe(wav),'audio').codec_name,'pcm_s16le');
  for(const mode of ['normal','reverse','boomerang']){
   await page.locator('[data-tab="gif"]').click(); await page.locator('#gifOrder').selectOption(mode);
   const gif=await tool('gif','btnExportGif','gif-'+mode); assert.equal(stream(probe(gif),'video').codec_name,'gif');
  }
  for(const mime of ['image/png','image/jpeg','image/webp']){
   await page.locator('[data-tab="frame"]').click(); await page.locator('#frameFormat').selectOption(mime);
   const still=await tool('frame','btnGrabFrame','frame-'+mime.split('/')[1]); assert.equal(stream(probe(still),'video').width,640);
  }
  const sheet=await tool('frame','btnContactSheet','contact-sheet'); assert.equal(stream(probe(sheet),'video').width,960);
  await load('portrait.webm');
  await page.locator('#vidScale').selectOption('640');
  const portrait=await tool('video','btnExportVideo','portrait-resize'); let s=stream(probe(portrait),'video');
  assert.ok(s.width<=360&&s.height<=640&&s.width>0&&s.height>0);
  await load('audio.wav');
  assert.equal(await page.locator('.tab-btn:visible').count(),1);
  await page.locator('#audReverse').check(); await page.locator('#audMono').check();
  const wave=await tool('audio','btnExportWav','reverse-mono'); assert.equal(stream(probe(wave),'audio').channels,1);
  await page.locator('#fileInput').setInputFiles({name:'invalid.mp4',mimeType:'video/mp4',buffer:Buffer.from('invalid')});
  await idle(); assert.equal(await page.locator('#mediaName').innerText(),'audio.wav'); assert.match(await page.locator('#toast').innerText(),/Cannot open file/);
  console.log('PASS invalid file recovery');
  await load('audio.wav');
  await page.locator('#btnDemoNav').click(); await idle();
  await page.waitForFunction(()=>document.querySelector('#mediaName').textContent==='shrinklab-demo.webm',{timeout:30000});
  const max=Number(await page.locator('#trimEnd').getAttribute('max')); assert.ok(max>=3.5&&max<=5,'demo duration '+max);
  console.log('PASS demo load',max);
  await page.locator('#btnTheme').click(); assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  await page.reload(); assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  assert.deepEqual(errors,[]); assert.deepEqual(external,[]);
  console.log('PASS theme persistence; no page errors or external network requests');
 }finally{if(browser)await browser.close();if(server)server.close();fs.rmSync(temp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1});
