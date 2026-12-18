const express = require('express')
const next = require('next')
const {Pool, types} = require('pg')
const fs = require('node:fs')
const {fields, validId, validate, readQuery, writeQuery} = require('./model.cjs')
const port = Number(process.env.PORT || 3000)
const host = '127.0.0.1'
const dev = !process.argv.includes('--production')
process.env.NODE_ENV = dev ? 'development' : 'production'
process.env.API_ORIGIN = 'http://' + host + ':' + port
types.setTypeParser(1082, date => date) // DATE без часового пояса
const pool = new Pool({connectionString: process.env.DATABASE_URL ||
  'postgresql://forma:forma@127.0.0.1:55432/forma', connectionTimeoutMillis: 3500})
pool.on('error', console.error)
async function init() {
  const db = await pool.connect()
  try {
    await db.query('BEGIN')
    await db.query(fs.readFileSync(__dirname+'/init.sql','utf8'))
    const result = await db.query('SELECT version FROM migrations WHERE version=1')
    if (!result.rowCount) await db.query(fs.readFileSync(__dirname+'/demo.sql','utf8'))
    await db.query('COMMIT')
  } catch (e) {
    await db.query('ROLLBACK')
    throw e
  } finally { db.release() }
}
const app = express()
app.use('/api', express.json({limit:'32kb'}), (req,res,next)=>{
  res.set('Cache-Control','no-store')
  next()
})
const missing = res => res.status(404).json({error:'Запись не найдена.'})
// Имена таблиц и полей только из заранее заданного списка.
for (const type of Object.keys(fields)) {
  const url = '/api/'+type
  app.get(url, async (req,res)=>res.json((await pool.query(readQuery(type,false))).rows))
  app.get(url+'/:id', async (req,res)=>{
    const id = Number(req.params.id)
    if (!validId(id)) return missing(res)
    const result = await pool.query(readQuery(type,true),[id])
    return result.rowCount ? res.json(result.rows[0]) : missing(res)
  })
  async function save(req,res) {
    const id = req.method === 'PUT' ? Number(req.params.id) : null
    if (id !== null && !validId(id)) return missing(res)
    let data
    try { data = validate(type,req.body) }
    catch (e) { return res.status(400).json({error:e.message}) }
    const result = await pool.query(writeQuery(type,data,id))
    if (!result.rowCount) return missing(res)
    res.status(id ? 200 : 201).json(result.rows[0])
  }
  app.post(url,save)
  app.put(url+'/:id',save)
}
app.use('/api', (req,res)=>missing(res))
app.use((err,req,res,next)=>{
  if (err.code === '23503') return res.status(400).json({error:'Площадка или организатор не найдены.'})
  if (err.status === 400 || err.status === 413) return res.status(err.status).json({error:'Проверьте формат и размер запроса.'})
  console.error(err)
  res.status(500).json({error:'Ошибка базы данных. Попробуйте ещё раз.'})
})
async function main() {
  await init()
  const site = next({dev,hostname:host,port})
  await site.prepare()
  const handle = site.getRequestHandler()
  const server = require('node:http').createServer((req,res)=>{
    if (req.url.startsWith('/api/')) return app(req,res)
    return handle(req,res)
  })
  server.listen(port,host,()=>console.log('Афиша: '+process.env.API_ORIGIN+'   Бэкофис: '+process.env.API_ORIGIN+'/admin'))
}
main().catch(e=>{console.error(e); process.exit(1)})
