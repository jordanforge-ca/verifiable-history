// Run from the repository root. The generated HTML is standalone.
const fs = require('node:fs')
const {pathToFileURL} = require('node:url')
const {chromium} = require('playwright')
const axe = require('axe-core')

function drawings(dir) {
  return fs.readdirSync(dir).filter(file=>file.endsWith('.svg')).sort().map(file=>{
    const [key, slug] = file.slice(0,-4).split('-')
    const name = slug[0].toUpperCase()+slug.slice(1)
    const source = fs.readFileSync(dir+'/'+file,'utf8')
    const desc = source.match(/<desc[^>]*>(.*?)<\/desc>/)[1]
    const svg = source.replace(/<svg[^>]*>/,tag=>tag.replace(/aria-labelledby="[^"]+"/,'aria-label="'+desc+'"'))
      .replace(/<title.*?<\/title>|<desc.*?<\/desc>/g,'').replace(/ id="[^"]*"/g,'')
      .replace(/#[a-f0-9]{6}/gi,'currentColor')
    return {key,name,svg}
  })
}
const studies = drawings('studies')
const finalists = drawings('finalists')
const original = item=>studies.find(s=>s.name===item.name)
function plate(item,label=item.name){
  return '<figure>'+item.svg+'<figcaption><b>'+item.key+'</b> '+label+'</figcaption></figure>'
}
const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Verifiable History · All eleven drawings</title>
<style>
*{box-sizing:border-box}
body{background:#f6f5ef;color:#19201f;margin:0;font:1rem/1.35 "Helvetica Neue",Arial,sans-serif}
main{max-width:1320px;margin:auto;padding:0 3.6%}
header,h2,nav{display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap}
header{padding:1.6rem 0 1.1rem;border-bottom:1px solid}
h1,h2,figure{margin:0}
h1{font:normal clamp(2.2rem,4vw,3.6rem)/1.06 Baskerville,Georgia,serif;letter-spacing:-.045em}
header span,h2,b{font:600 .84rem/1.4 "Helvetica Neue",Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase}
header span,b{color:#00634f}
h2{padding:1.3rem 0 .7rem}
h2 span{font-weight:400;letter-spacing:normal;text-transform:none;color:#535854;font-size:1rem}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:2px}
.final{grid-template-columns:repeat(3,1fr)}
figure{background:white;display:grid;justify-items:center;gap:1.25rem;padding:clamp(16px,2vw,30px) 4px 1rem}
svg{width:88%;height:clamp(78px,10.9vw,144px);display:block}
figcaption{font-size:clamp(1rem,1.6vw,1.35rem);font-weight:500;line-height:1.35;text-align:center}
b{margin-right:.4rem;font-variant-numeric:tabular-nums}
small{font-size:.85em;color:#535854}
#all{padding:0 3.6% 1.6rem;margin:0 -3.6%}
#paired{padding-bottom:2rem}
.pair{grid-template-columns:1fr 1fr;margin-bottom:1rem}
.pair svg{height:clamp(96px,20vw,260px)}
nav{border-top:1px solid #aaa;align-items:center;padding:.4rem 0}
a{color:#005a48;padding:.8rem 0;text-underline-offset:4px}
@media(max-width:670px){
.grid{grid-template-columns:1fr 1fr}
.final figure:last-child{grid-column:1/-1}
header span{display:none}
b{font-size:.75rem;margin-right:.2rem}
small{display:block}
}
</style>
<main>
<section id="all">
<header><h1>Verifiable History</h1><span>Design comparison</span></header>
<h2>Eight original concepts</h2>
<div class="grid">${studies.map(x=>plate(x)).join('')}</div>
<h2>Three refined finalists</h2>
<div class="grid final">${finalists.map(x=>plate(x,x.name+' <small>· from '+original(x).key+'</small>')).join('')}</div>
</section>
<nav><a href="#paired">Compare each redraw with its original ↓</a></nav>
<section id="paired">
<h2>Original and refined</h2>
${finalists.map(x=>'<div class="grid pair">'+plate(original(x),x.name+' <small>· original</small>')+plate(x,x.name+' <small>· refined</small>')+'</div>').join('')}
<a href="#all">Back to all eleven ↑</a>
</section>
</main>
</html>`
fs.writeFileSync('comparison.html',html)
;(async()=>{
  const browser=await chromium.launch()
  try{
    const p=await browser.newPage({deviceScaleFactor:1.5})
    await p.goto(pathToFileURL('comparison.html').href)
    await p.addScriptTag({content:axe.source})
    for(const width of [320,768,820,1024,1180,1200]){
      await p.setViewportSize({width,height:1024})
      const widthOK = await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)
      if(!widthOK)throw Error('Width overflow at '+width)
    }
    const issues=await p.evaluate(async()=> (await axe.run()).violations.map(v=>v.id))
    console.log('Accessibility findings',issues)
    if(issues.length)throw Error('Check findings')
    await p.locator('#all').screenshot({path:'proofs/comparison.png'})
    await p.locator('#paired .pair').first().waitFor()
    console.log('Drawings',await p.locator('#all svg').count(),'pairs',await p.locator('.pair').count())
  }finally{await browser.close()}
})()
