import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

test('断网打开单文件，验证各视口及导览交互', async t => {
  const browser = await chromium.launch({channel:'chrome', args:['--enable-unsafe-swiftshader']})
  t.after(() => browser.close())
  const page = await browser.newPage({offline:true, reducedMotion:'reduce'})
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  page.setDefaultTimeout(5000)
  await page.goto(new URL('./index.html', import.meta.url).href)
  const button = name => page.getByRole('button',{name,exact:true})
  const click = name => button(name).click()
  const canvas = page.locator('canvas')
  await canvas.waitFor()
  assert.ok(await canvas.evaluate(c => c.getContext('webgl2').getError() === 0))
  for (const [width,height] of [[1440,900],[1024,768],[768,1024],[390,844],[320,640]]) {
    await page.setViewportSize({width,height})
    for (const view of ['平面图','三维图']) {
      await click(view)
      assert.equal(await button(view).getAttribute('aria-pressed'),'true')
      await page.waitForFunction(() => document.querySelectorAll('.pin:not([hidden])').length === 5)
      const layout = await page.evaluate(() => {
        const pins = [...document.querySelectorAll('.pin')].map(e=>e.getBoundingClientRect())
        const area = document.querySelector('#stage').getBoundingClientRect()
        return document.documentElement.scrollWidth <= innerWidth &&
          pins.every((a,i)=> a.left>=area.left && a.right<=area.right && a.top>=area.top && a.bottom<=area.bottom &&
            pins.slice(i+1).every(b=>a.right<=b.left || b.right<=a.left || a.bottom<=b.top || b.bottom<=a.top))
      })
      assert.ok(layout, width+' '+view)
      if (view === '平面图') {
        assert.ok(await page.getByText('8.60 m',{exact:true}).isVisible())
        assert.ok(await page.getByText('6.40 m',{exact:true}).isVisible())
      }
    }
  }
  await click('定位无障碍卫浴')
  const intro = await page.evaluate(()=>({
    top:document.querySelector('h3').getBoundingClientRect().top,
    bottom:document.querySelector('article > p').getBoundingClientRect().bottom,
    height:innerHeight
  }))
  assert.ok(intro.top>=0 && intro.bottom<=intro.height, JSON.stringify(intro))
  await click('全屋')
  await page.setViewportSize({width:1280,height:800})
  for (const [room,keyword] of Object.entries({'玄关':'换鞋凳','餐厨':'容膝','起居':'回转','卧室':'转移','无障碍卫浴':'坐浴凳'})) {
    await click('定位'+room)
    assert.ok((await page.locator('article').innerText()).includes(keyword))
    await click('全屋')
  }
  for (const name of ['动线','标注','夜间']) {
    await click(name)
    assert.equal(await button(name).getAttribute('aria-pressed'),name==='夜间'?'true':'false')
    if (name==='标注') assert.doesNotMatch(await page.locator('#hint').innerText(),/点击空间标注/)
  }
  assert.equal(await page.locator('.pin:visible').count(),0)
  assert.match(await page.locator('article').innerText(),/起夜/)
  assert.match(await page.locator('#legend').innerText(),/起夜动线/)
  await click('日间')
  assert.match(await page.locator('#legend').innerText(),/无障碍动线/)
  await click('复位')
  const first = page.locator('.pin').first()
  const start = await first.boundingBox()
  await click('放大')
  assert.notDeepEqual(await first.boundingBox(), start)
  await click('缩小')
  const area = await canvas.boundingBox()
  await page.mouse.move(area.x+area.width/2,area.y+area.height/2)
  await page.mouse.down()
  await page.mouse.move(area.x+area.width*.65,area.y+area.height/2,{steps:4})
  await page.mouse.up()
  assert.notDeepEqual(await first.boundingBox(),start)
  await click('复位')
  assert.deepEqual(await first.boundingBox(),start)
  await button('卧室').focus()
  await page.keyboard.press('Enter')
  assert.match(await page.locator('article').innerText(),/1.20/)
  await page.keyboard.press('Escape')
  assert.equal(await button('全屋').getAttribute('aria-pressed'),'true')
  assert.deepEqual(errors,[])
})
