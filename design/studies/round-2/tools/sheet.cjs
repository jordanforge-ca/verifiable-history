const fs=require('fs'), {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch()
 try{
 const p=await b.newPage()
 const studies=!process.argv[2], dir=studies?'studies':'assets'
 const names=studies?['1-strata','2-horizon','3-bloom','4-contour','5-syntax','6-fold']:process.argv.slice(2)
 const headers=['VH Log','did:vh','did:webvh']
 const rows=names.map(name=>'<div>'+name.split('-').pop()+'</div>'+['vh-log','did-vh','did-webvh'].map(role=>{
 const svg=fs.readFileSync(dir+'/'+name+(studies?'-':'/colour/')+role+'.svg','utf8')
 return '<div>'+svg+'</div>'
 }).join('')).join('')
 await p.setContent('<style>body{margin:0;display:grid;grid-template-columns:125px repeat(3,1fr);font:17px Arial;color:#37424b}div{display:grid;place-items:center;border-bottom:1px solid #ddd;height:154px}svg{height:112px;width:230px}header{background:#ebefee;text-align:center;line-height:46px}</style><header></header>'+headers.map(r=>'<header>'+r+'</header>').join('')+rows)
 await p.setViewportSize({width:1000,height:46+names.length*155})
 await p.screenshot({path:'proofs/'+(studies?'studies':'review')+'.png'})
 }finally{await b.close()}
})()
