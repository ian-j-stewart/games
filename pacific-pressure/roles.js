const cn=new URLSearchParams(location.search).get('side')==='china'
const roleName=cn?'China':'United States'
const roleFiles=cn?['beijing.js','domestic.js','china-ui.js','ui.js']:['model.js','events.js','domestic.js','ui.js']
async function loadGame(){
 for(let file of roleFiles)await new Promise((done,fail)=>{let script=document.createElement('script');script.src=file;script.onload=done;script.onerror=fail;document.body.append(script)})
}
loadGame().catch(()=>{document.querySelector('main').textContent='Unable to load the campaign. Reload this page to retry.'})
