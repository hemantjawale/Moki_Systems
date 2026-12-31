import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage()
page.on('pageerror',e=>console.error(e))
page.on('console',m=>{if(m.type()==='error') console.error(m.text())})
await page.goto('http://localhost:5173/')
await page.waitForTimeout(900)
for(const [width,height] of [[1200,740],[390,844]]){
await page.setViewportSize({width,height})
for(const t of process.argv.slice(2)){
 await page.evaluate(time=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*time/13),Number(t))
 await page.waitForTimeout(450)
 await page.screenshot({path:'.playwright/'+width+'-'+t+'.jpg',quality:85,timeout:8000})
}
}
}finally{await browser.close()}
