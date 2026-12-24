const {chromium}=require('playwright'), fs=require('fs')
;(async()=>{
const b=await chromium.launch(),p=await b.newPage()
for(const dir of ['studies','finalists']){
 const files=fs.readdirSync(dir).filter(f=>f.endsWith('.svg')).sort()
 if(!files.length) continue
 const cols=dir==='studies'?4:3
 const cells=files.map(f=>{
 const svg=fs.readFileSync(dir+'/'+f,'utf8')
 const test=[16,24,32,48,64].map(n=>'<div style="width:'+n+'px">'+svg+'</div>').join('')
 return '<section><div class="name">'+f.replace('.svg','').replace('-',' / ')+'</div><div class="large">'+svg+'</div><div class="row">'+test+'</div><div class="row neg">'+test+'</div></section>'
 })
 await p.setViewportSize({width:cols*300,height:Math.ceil(files.length/cols)*342})
 await p.setContent('<style>body{margin:0;display:grid;grid-template-columns:repeat('+cols+',1fr)}section{border:1px solid #dedede}.name{font:13px/36px Menlo,monospace;text-transform:uppercase;letter-spacing:1px;padding-left:18px}.large,.row{display:flex;align-items:center;justify-content:center;gap:17px}.large{height:160px}svg{display:block;width:100%}.large svg{width:200px;height:128px}.row{height:72px}.neg{background:#191919}.neg svg{filter:brightness(0) invert(1)}</style>'+cells.join(''))
 await p.screenshot({path:'proofs/'+dir+'.png'})
}
await b.close()
})()
