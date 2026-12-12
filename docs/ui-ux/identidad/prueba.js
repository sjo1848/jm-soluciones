async page=>{
 const errors=[],results=[]
 page.on('pageerror',e=>errors.push(e.message))
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const click=selector=>page.locator(selector).first().click()
 await page.emulateMedia({reducedMotion:'reduce'})
 for(const width of [320,390,768,1024,1360]){
  await page.setViewportSize({width,height:844})
  for(const m of ['a','b','c']){
   await page.locator('#switch a[href="#'+m+'"]').click()
   await page.waitForSelector('body.'+m)
   await page.evaluate(()=>document.fonts.ready)
   check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width+m)
   if([390,1360].includes(width)){
    if(m==='c'){
     await click('.intro .arrows button:last-child')
     check((await page.innerText('#caption')).startsWith('02'),'slide')
    }
    await click('nav a[href="#trabajos"]')
    await click('.filters button:last-child')
    check(await page.locator('.grid img').count()===4,'filter')
    await click('.grid button')
    await page.keyboard.press('ArrowRight')
    check((await page.innerText('figcaption')).includes('2 / 4'),'gallery')
    await page.keyboard.press('Escape')
    await click('.filters button')
    while(await page.locator('.grid + button').isVisible())await click('.grid + button')
    check(await page.locator('.grid img').count()===24,'photos')
    check(await page.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode()));return true}),'decode')
    for(const [sel,src] of [['.intro','hero'],['#servicios','servicios'],['#zonas','zona'],['.end','final']]){
     if(sel.startsWith('#')) await click(sel+' summary')
     await click(sel+' .btn')
     await page.fill('textarea','Prueba áé & luz')
     const link=await page.locator('#send').getAttribute('href')
     const msg=decodeURIComponent(link)
     check(msg.includes('Prueba áé & luz')&&msg.endsWith('Origen web: '+src)&&link.startsWith('https://wa.me/5492613465718?'),src)
     await page.keyboard.press('Escape')
    }
    await click('#switch button')
    await page.keyboard.press('Escape')
   }
   results.push(width+m)
  }
 }
 check(!errors.length,errors.join(' '))
 return results
}
