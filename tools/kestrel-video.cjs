"use strict";
// Capture only the packaged game in an isolated Chromium session.

function storyboard(){
  // The values before each action give viewers time to read the previous screen.
  return [
    [1.9,'#details [data-do="cascade"][data-id="0"]'],
    [1.5,'#modal [data-do="check"]'],
    [1.3,'.dock [data-do="agreement"]'],
    [1.25,'#modal [data-id="view/screened"]'],
    [.65,'#modal [data-id="monitor/online"]'],
    [.75,'#modal [data-id="offer"]'],
    [.7,'#modal [data-do="pass"]'],
    [1.2,'#modal [data-id="accept"]'],
    [.6,'#modal [data-do="close"]'],
    [1.3,'#details [data-do="reviewDeclaration"]'],
    [.75,'.pin[data-id="feed"]'],
    [.8,'#details [data-do="cylinder"][data-id="0"]'],
    [1.25,'#modal [data-do="measure"]'],
    [1.55,'#modal [data-do="flag"]'],
    [1,'#modal [data-do="close"]'],
    [.6,'.dock [data-do="dashboard"]'],
    [2,'#modal [data-do="close"]'],
    [2.1,null]
  ]
}

function recordingClock(){
  // Control the game clock one video frame at a time, independent of CPU speed.
  // Pick the existing scenario with a clerical mismatch on the first record.
  const originalRandom = Math.random
  Math.random=()=>.05
  let time=0, serial=0
  const queue=new Map()
  Object.defineProperty(performance,'now',{value:()=>time})
  window.requestAnimationFrame=fn=>{queue.set(++serial,fn);return serial}
  window.cancelAnimationFrame=n=>queue.delete(n)
  window.advanceCapture=ms=>{
    time=ms
    const frames=[...queue.values()]
    queue.clear()
    for(const fn of frames)fn(time)
  }
  window.addEventListener('load',()=>{Math.random=originalRandom})
}

function installPointer(){
  const dot=document.createElement('div')
  dot.id='capture-cursor'
  dot.style.cssText='position:fixed;pointer-events:none;z-index:2147483647;border-radius:100%;width:17px;height:17px;background:#ffb93e;border:2px solid white;box-shadow:0 2px 5px #0006'
  document.body.append(dot)
  window.framePointer=({x,y,pulse})=>{
    const panel=document.querySelector('dialog[open]')||document.body
    if(dot.parentElement!==panel)panel.append(dot)
    dot.style.left=(x-8.5)+'px'
    dot.style.top=(y-8.5)+'px'
    dot.style.boxShadow=`0 2px 5px #0006,0 0 0 ${5+pulse*14}px rgba(255,174,49,${.17+pulse*.28})`
  }
}

function targetPoint(selector){
  const el=document.querySelector(selector)
  if(!el||el.disabled||!el.getClientRects().length)throw Error('Missing control '+selector)
  el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
  const r=el.getBoundingClientRect()
  return [r.left+r.width*.6,r.top+r.height*.55]
}

async function shoot(page,folder,fs,path){
  const fps=24
  let frame=0, from=[848,648],pulse=0
  const shots=storyboard()
  for(const [delay,selector] of shots){
    const to=selector?await page.evaluate(targetPoint,selector):[892,630]
    const count=Math.round(delay*fps)
    for(let i=1;i<=count;i++){
      const v=Math.min(1,Math.max(0,(i-count+11)/10))
      const u=v*v*(3-2*v)
      const [x,y]=from.map((n,j)=>n+(to[j]-n)*u)
      const at=frame*1000/fps
      await page.evaluate(({at,x,y,pulse})=>{window.advanceCapture(at);window.framePointer({x,y,pulse})},{at,x,y,pulse})
      pulse=Math.max(0,pulse-.12)
      const img=await page.screenshot({type:'png',animations:'disabled',timeout:15000})
      fs.writeFileSync(path.join(folder,String(frame).padStart(5,'0')+'.png'),img)
      frame++
    }
    if(selector){
      await page.evaluate(sel=>document.querySelector(sel).click(),selector)
      await page.evaluate(async()=>{await Promise.all([...document.images].map(im=>im.decode()))})
      pulse=1
    }
    from=to
  }
  return {fps,frame}
}

function encode(folder,video,{frame,fps},run,fs,path){
  const limit=5_000_000
  const rate=Math.floor(4_750_000 * 8 * fps / frame / 1000)
  const input=['-hide_banner','-loglevel','error','-y','-framerate',String(fps),'-i',path.join(folder,'%05d.png')]
  const params=['-an','-c:v','libx264','-preset','medium','-pix_fmt','yuv420p','-profile:v','high','-level:v','4.0','-vf','scale=1280:720:flags=lanczos','-g',String(2*fps)]
  const videoFile=path.join(folder,'preview.mp4')
  for(const kb of [rate,Math.floor(rate*.85),Math.floor(rate*.65)]){
    const cmd=[...input,...params,'-b:v',kb+'k','-passlogfile',path.join(folder,'stats')]
    run('ffmpeg',[...cmd,'-pass','1','-f','null','-'],{stdio:['ignore','ignore','inherit']})
    run('ffmpeg',[...cmd,'-pass','2','-movflags','+faststart',videoFile],{stdio:'inherit'})
    const bytes=fs.statSync(videoFile).size
    if(bytes>=limit)continue
    const info=JSON.parse(run('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height,codec_name,nb_frames,pix_fmt','-of','json',videoFile],{encoding:'utf8'})).streams[0]
    if(info.width!==1280||info.height!==720||info.codec_name!=='h264'||info.pix_fmt!=='yuv420p'||Number(info.nb_frames)!==frame)throw Error('Video validation failed')
    fs.copyFileSync(videoFile,video,fs.constants.COPYFILE_EXCL)
    console.log(video,bytes,'bytes',frame+' frames')
    return
  }
  throw Error('Encoded clip exceeded 5 MB')
}

async function capture(){
  const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
  const {execFileSync:run}=require('node:child_process')
  const {pathToFileURL}=require('node:url')
  const {chromium}=require('playwright')
  const source=path.resolve(__dirname,'../kestrel-facility/index.html')
  if(!fs.existsSync(source))throw Error('Package the original Kestrel game first.')
  const video=path.resolve(process.argv[2]||'Kestrel.mp4')
  if(fs.existsSync(video))throw Error('Select a new output file. Existing recording preserved.')
  for(const tool of ['ffmpeg','ffprobe'])run(tool,['-version'],{stdio:'ignore'})
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'kestrel-film-'))
  let browser
  try{
    browser=await chromium.launch({headless:true})
    const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    page.on('requestfailed',req=>errors.push(req.url().slice(0,140)))
    await page.route(/^https?:/,route=>route.abort())
    await page.addInitScript(recordingClock)
    await page.goto(pathToFileURL(source).href,{waitUntil:'load'})
    await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))})
    await page.evaluate(installPointer)
    const timing=await shoot(page,tmp,fs,path)
    if(errors.length)throw Error(errors.join('\n'))
    const summary=await page.evaluate(()=>JSON.parse(localStorage.getItem('kestrel-shift-v1')))
    if(summary.role!=='inspector'||summary.agreement.terms.view!=='screened'||summary.agreement.terms.monitor!=='online'||summary.ledger['F-01'].finding?.decision!=='flag')throw Error('Unexpected game result')
    await browser.close()
    browser=null
    encode(tmp,video,timing,run,fs,path)
  }finally{
    if(browser)await browser.close()
    fs.rmSync(tmp,{recursive:true,force:true})
  }
}

capture().catch(e=>{console.error(e);process.exitCode=1})
