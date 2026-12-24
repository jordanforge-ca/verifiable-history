const fs=require('fs'), {pathToFileURL}=require('url'), path=require('path')
const {chromium}=require('playwright'), axe=require('axe-core')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch()
 try{
 const p=await b.newPage()
 await p.goto(pathToFileURL(path.resolve('index.html')).href)
 console.log('Chromium',b.version(),'axe-core',axe.version)
 for(const [width,height] of [[320,680],[390,844],[744,1133],[768,1024],[820,1180],[1024,768],[1180,820],[1366,1024]]){
 await p.setViewportSize({width,height})
 const edges=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,targets:[...document.querySelectorAll('label,a')].every(e=>e.getBoundingClientRect().height>=44),cards:document.querySelector('.cards').getBoundingClientRect().bottom}))
 console.log(width,edges)
 assert(!edges.overflow && edges.targets)
 if(process.env.PROOFDIR)await p.screenshot({path:process.env.PROOFDIR+'/'+width+'.png',fullPage:width===820||width===320})
 }
 await p.setViewportSize({width:820,height:1180})
 await p.addScriptTag({content:axe.source})
 await p.keyboard.press('Tab')
 assert.equal(await p.evaluate(()=>document.activeElement.id),'colour')
 for(const id of ['colour','ink','reverse']){
 if(id!=='colour')await p.keyboard.press('ArrowRight')
 assert(await p.locator('#'+id).isChecked())
 const result=await p.evaluate(async()=>({bg:getComputedStyle(document.querySelector('.plate')).backgroundColor,violations:(await axe.run()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])}))
 console.log(id,JSON.stringify(result))
 assert.equal(result.bg,({colour:'rgb(212, 235, 225)',ink:'rgb(255, 255, 255)',reverse:'rgb(25, 28, 28)'})[id])
 assert.equal(result.violations.length,0)
 }
 await p.keyboard.press('Tab')
 await p.keyboard.press('Enter')
 await p.waitForURL('**/index.html#folio')
 for(const id of ['folio','register','quill']){
 await p.locator('a[href="#'+id+'"]').click()
 await p.waitForURL('**/index.html#'+id)
 await p.locator('#'+id+' a').click()
 await p.waitForURL('**/index.html#compare')
 }
 await p.locator('label[for=colour]').click()
 await p.evaluate(()=>window.scrollTo(0,0))
 await p.pdf({path:'VH-review.pdf',preferCSSPageSize:true,printBackground:true,tagged:true,outline:true})
 await p.setViewportSize({width:1240,height:960})
 await p.addStyleTag({content:".go{display:none}"})
 await p.locator('.cards').screenshot({path:'proofs/shortlist.png'})
 }finally{await b.close()}
})()
