const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
const [,, out, fps='30', only] = process.argv;
(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('console',m=>console.log('page:',m.text()));p.on('pageerror',e=>console.log('err',e.message));
await p.goto('http://127.0.0.1:8790/'+(process.env.PAGE||'index.html'));await p.evaluate(()=>document.fonts.ready);
if(only){for(const t of only.split(',')){await p.evaluate(t=>renderFrame(t),+t);
 const d=await p.evaluate(()=>document.getElementById('c').toDataURL('image/png'));
 fs.writeFileSync(`${out}-${t}.png`,Buffer.from(d.split(',')[1],'base64'));}
 await b.close();return;}
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','slow','-crf','16','-pix_fmt','yuv420p','-r',fps,'-movflags','+faststart','-an',out],{stdio:['pipe','inherit','inherit']});
const N=10*+fps;
for(let i=0;i<N;i++){const t=i/+fps;await p.evaluate(t=>renderFrame(t),t);
 const d=await p.evaluate(()=>document.getElementById('c').toDataURL('image/jpeg',0.95));
 if(!ff.stdin.write(Buffer.from(d.split(',')[1],'base64')))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();
})();
