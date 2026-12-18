const fields = {
  exhibitions: ['name','description','starts','ends','venue_id','organizer_id','poster'],
  venues: ['name','address'],
  organizers: ['name','email']
}
const limits = {name:90, description:1500, address:160, email:150}
function validId(n) {
  return Number.isInteger(n) && n > 0 && n <= 2147483647
}
function validate(type, input) {
  const clean = {}
  for (const key of fields[type]) {
    const value = input?.[key]
    if (limits[key]) {
      if (typeof value !== 'string' || !value.trim() || value.includes('\0') || value.trim().length > limits[key])
        throw Error('Заполните текстовые поля и проверьте длину текста.')
      clean[key] = value.trim()
    } else if (key === 'starts' || key === 'ends') {
      if (typeof value !== 'string' || !/^[1-9]\d{3}-\d\d-\d\d$/.test(value) ||
          !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0,10) !== value)
        throw Error('Укажите существующую дату в формате ГГГГ-ММ-ДД.')
      clean[key] = value
    } else {
      if (!validId(value) || (key === 'poster' && value > 6))
        throw Error('Проверьте выбор площадки, организатора и афиши.')
      clean[key] = value
    }
  }
  if (clean.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) throw Error('Неверный формат почты.')
  if (clean.ends < clean.starts) throw Error('Дата окончания раньше даты открытия.')
  return clean
}
function readQuery(type, one) {
  const base = type === 'exhibitions' ?
    `SELECT t.*, v.name AS venue, v.address, o.name AS organizer, o.email
     FROM exhibitions t JOIN venues v ON v.id=t.venue_id
     JOIN organizers o ON o.id=t.organizer_id` : `SELECT t.* FROM ${type} t`
  return base + (one ? ' WHERE t.id=$1' : ' ORDER BY ' + (type === 'exhibitions' ? 't.starts, t.id' : 't.id'))
}
function writeQuery(type, data, id) {
  const cols = fields[type]
  const params = cols.map((_,i) => '$'+(i+1))
  const values = cols.map(key => data[key])
  const sql = id ?
    `UPDATE ${type} SET ${cols.map((c,i)=>c+'='+params[i]).join(',')} WHERE id=$${values.push(id)}` :
    `INSERT INTO ${type} (${cols.join(',')}) VALUES (${params.join(',')})`
  return {text:sql+' RETURNING *', values}
}
module.exports = {fields, validId, validate, readQuery, writeQuery}
