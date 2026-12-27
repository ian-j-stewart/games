"use strict";
// Run with Node.js 20 or later. Only use the original, trusted Safeguards v0.3 download.

function loadKestrelArchive(source, fs, path, zlib) {
  // Read an extracted source folder or the original ZIP.
  if (fs.statSync(source).isDirectory()) {
    const dist = [source, path.join(source,'dist'),path.join(source,'Safeguards','dist')].find(dir => fs.existsSync(path.join(dir,'game.js')) && fs.existsSync(path.join(dir,'art/site0.webp')))
    if(!dist)throw Error('Could not find the original game in this folder.')
    const all=fs.readdirSync(dist).concat(fs.readdirSync(path.join(dist,'art')).map(f=>'art/'+f))
    return {all, file:f=>fs.readFileSync(path.join(dist,f))}
  }
  const zip=fs.readFileSync(source)
  let end=zip.length-22
  while(end>=0 && zip.readUInt32LE(end)!==0x06054b50)end--
  if(end<0)throw Error('Select the original source ZIP or its extracted folder.')
  let pos=zip.readUInt32LE(end+16)
  const entries=new Map()
  for(let i=0;i<zip.readUInt16LE(end+10);i++){
    if(zip.readUInt32LE(pos)!==0x02014b50)throw Error('Unreadable ZIP directory')
    const len=zip.readUInt16LE(pos+28)
    const filename=zip.subarray(pos+46,pos+46+len).toString('utf8')
    const entry={method:zip.readUInt16LE(pos+10),size:zip.readUInt32LE(pos+20),raw:zip.readUInt32LE(pos+24),at:zip.readUInt32LE(pos+42)}
    if(!filename.endsWith('/'))entries.set(filename,entry)
    pos+=46+len+zip.readUInt16LE(pos+30)+zip.readUInt16LE(pos+32)
  }
  const game=[...entries.keys()].find(k=>k.endsWith('/dist/game.js')||k==='dist/game.js')
  if(!game)throw Error('Missing dist/game.js in the original ZIP.')
  const prefix=game.slice(0,-7)
  const all=[...entries.keys()].filter(k=>k.startsWith(prefix)).map(k=>k.slice(prefix.length))
  function file(f){
    const entry=entries.get(prefix+f)
    if(!entry)throw Error('Missing game file '+f)
    const {method,size,raw,at}=entry
    if(zip.readUInt32LE(at)!==0x04034b50||raw>10*1024*1024||![0,8].includes(method))throw Error('Unsupported ZIP entry '+f)
    const data=at+30+zip.readUInt16LE(at+26)+zip.readUInt16LE(at+28)
    const chunk=zip.subarray(data,data+size)
    const out=method===0?chunk:zlib.inflateRawSync(chunk,{maxOutputLength:10*1024*1024})
    if(out.length!==raw)throw Error('Truncated game file '+f)
    return out
  }
  return {all,file}
}

function bundleKestrel(read) {
  // The v0.3 source modules have named imports and exports only.
  const wrapped = ['game', 'screens', 'map', 'app'].map(name => {
    const published = []
    let code = read(name+'.js').replace(/^\s*import\s*\{([^}]+)\}\s*from\s*['"]\.\/(game|map|screens)\.js['"];?/gm, (_,names,from)=>'\nconst {' + names + '} = modules.' + from + ';\n')
    code = code.replace(/^export\s+(const|let|function|class)\s+(\w+)/gm,(_,kind,key)=>{
      published.push(key)
      return kind+' '+key
    }).replaceAll('icons.svg#','#')
    if(/^\s*(?:export|import)\s/m.test(code))throw Error('Unsupported module syntax in '+name+'.js')
    return `modules.${name} = (() => {\n${code}\nreturn {${published.join(',')}};\n})();`
  })
  let js = `// Safeguards v0.3, packaged for local play.\n(() => {\n"use strict";\nconst modules = {};\n${wrapped.join('\n\n')}\n})();\n`
  let html = read('index.html')
  const icons=read('icons.svg').replace(/^[\s\S]*?<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,'')
  if(!icons.includes('<symbol')||!html.includes('type="module" src="app.js"'))throw Error('Expected the original v0.3 game files')
  html=html.replace(/<link [^>]*href="inter\.woff2"[^>]*>\s*/,'')
    .replace('<body>',()=>'<body>\n<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="0" height="0" style="position:absolute;overflow:hidden">'+icons+'</svg>')
    .replace('type="module" src="app.js"','src="kestrel.js"')
  const style=read('style.css').replaceAll('inter.woff2','data:font/woff2;base64,'+read('inter.woff2','base64'))
  return {'index.html':html,'kestrel.js':js,'style.css':style,'desk.css':read('desk.css')}
}

function promote(index, readme) {
  const href = './kestrel-facility/index.html'
  const next=String((index.match(/<article\b/g)||[]).length+1).padStart(2,'0')
  const card=`<article>
<a class="art" href="${href}" aria-label="Open Safeguards at Kestrel Facility" style="background:radial-gradient(ellipse at 50% 35%,#406374,#182e44 77%)">
<img src="./kestrel-facility/art/site0.webp" alt="The Kestrel Facility cutaway" loading="lazy" style="display:block;width:97%;height:auto;filter:drop-shadow(0 12px 9px #09142566)">
</a>
<div class="copy"><small>${next} &nbsp; / &nbsp; Simulation · Two roles</small>
<h2>Safeguards</h2>
<p>Run the day shift at Kestrel Facility or inspect it. Negotiate access to the halls, compare cylinder seals with the register and follow a discrepancy through to its resolution.</p>
<a class="play" href="${href}">Play Safeguards <span>→</span></a></div>
</article>
`
  const entry="### [Safeguards · Kestrel Facility](./kestrel-facility/)\n\nManage a shift or inspect the same fictional facility. Set up ten equipment bays, negotiate access, and check records in the Feed and Withdrawal Halls. Switch roles or pass one device between players.\n\nOpen `kestrel-facility/index.html` directly to skip the library. Use **Menu → New game** to set the initial agreement. Local progress is separate from the hosted edition.\n\n"
  if(!index.includes('<footer>')||!readme.includes('## Adding another game'))throw Error('Check the current library layout')
  return {'index.html':index.includes(href)?index:index.replace('<footer>',()=>card+'<footer>'),'README.md':readme.includes('](./kestrel-facility/)')?readme:readme.replace('## Adding another game',()=>entry+'## Adding another game')}
}

function prepare(archive, index, readme){
  const read=(f,fmt='utf8')=>archive.file(f).toString(fmt)
  const built=bundleKestrel(read)
  new Function(built['kestrel.js']) // Parse, never run the bundle in the build process.
  if(!built['kestrel.js'].includes('kestrel-shift-v1')||!built['kestrel.js'].includes('v0.3'))throw Error('Expected Safeguards v0.3')
  const outputs=promote(index,readme)
  for(const [name,contents] of Object.entries(built))outputs['kestrel-facility/'+name]=contents
  for(const p of archive.all){
    if(/^(art\/[a-zA-Z0-9_-]+\.webp|mark\.svg|[\w.-]+\.(?:txt|md)|(?:LICENSE|OFL)[\w.-]*)$/i.test(p)){
      outputs['kestrel-facility/'+p]=archive.file(p)
    }
  }
  for(const p of ['mark.svg','art/site0.webp','art/site1.webp','art/bank0.webp','art/rack1.webp','art/council0.webp']){
    if(!outputs['kestrel-facility/'+p])throw Error('Missing original asset '+p)
  }
  return outputs
}

function install(){
  const fs=require('node:fs'), path=require('node:path'), zlib=require('node:zlib')
  const root=path.resolve(__dirname,'..')
  const source=process.argv[2]
  if(!source)throw Error('Usage: node tools/kestrel-build.cjs <source ZIP or extracted directory>')
  const read=f=>fs.readFileSync(path.join(root,f),'utf8')
  const archive=loadKestrelArchive(path.resolve(source),fs,path,zlib)
  const result=prepare(archive,read('index.html'),read('README.md'))
  const files=Object.keys(result).filter(p=>p.startsWith('kestrel-facility/'))
  for(const p of files){
    const existing=path.join(root,p)
    if (fs.existsSync(existing)&&!fs.readFileSync(existing).equals(Buffer.from(result[p])))throw Error('Local file differs, keeping it unchanged: '+p)
  }
  for(const p of [...files,'index.html','README.md']){
    const file=path.join(root,p)
    fs.mkdirSync(path.dirname(file),{recursive:true})
    fs.writeFileSync(file,result[p])
  }
  console.log('Packaged '+files.length+' files. Open kestrel-facility/index.html to play.')
}

install();
