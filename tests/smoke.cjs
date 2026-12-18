const assert = require('node:assert/strict')
const base = 'http://127.0.0.1:'+(process.env.PORT||3000)
async function check() {
  const list = await (await fetch(base+'/api/exhibitions')).json()
  assert.ok(list.length,'Нужна хотя бы одна выставка')
  const row = list[0]
  for(const type of ['venues','organizers','exhibitions']){
    const rows = await (await fetch(base+'/api/'+type)).json()
    const detail = await fetch(base+'/api/'+type+'/'+rows[0].id)
    assert.deepEqual(await detail.json(),rows[0])
  }
  for(const path of ['/','/exhibitions/'+row.id]){
    const res = await fetch(base+path)
    assert.equal(res.status,200)
    const html = (await res.text()).split('<script id="__NEXT_DATA__"')[0]
    assert.ok(html.includes('Галерея') || html.includes('Арт-центр') || html.includes('Пространство') || html.includes(row.venue))
  }
  const bad = await fetch(base+'/api/exhibitions/'+row.id,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({...row,ends:'1000-01-01',starts:'2000-01-01'})})
  assert.equal(bad.status,400)
  console.log('Чтение API, HTML и отклонение неверной даты проверены.')
}
check().catch(e=>{console.error(e);process.exitCode=1})
