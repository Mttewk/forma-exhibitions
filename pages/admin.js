import {useEffect,useState} from 'react'
import {dates,posters} from '../components/shared'

const labels = {exhibitions:'Выставки', venues:'Площадки', organizers:'Организаторы'}
const types = Object.keys(labels)
const blank = {
  exhibitions:{name:'',description:'',starts:'',ends:'',venue_id:'',organizer_id:'',poster:1},
  venues:{name:'',address:''},organizers:{name:'',email:''}
}
async function request(path,options){
  const res = await fetch('/api/'+path,options)
  const result = await res.json()
  if (!res.ok) throw Error(result.error)
  return result
}
export default function Admin(){
  const [type,choose] = useState('exhibitions')
  const [all,setAll] = useState(null)
  const [item,edit] = useState(null)
  const [error,fail] = useState('')
  const [message,tell] = useState('')
  const [busy,lock] = useState(false)
  async function refresh(){
    fail('')
    try {
      const sets = await Promise.all(types.map(t=>request(t)))
      setAll(Object.fromEntries(types.map((t,i)=>[t,sets[i]])))
    } catch {setAll(null);fail('Не удалось получить данные. Проверьте подключение к API.')}
  }
  useEffect(()=>{refresh()},[])
  function open(row){edit(row);fail('');tell('')}
  async function save(e){
    e.preventDefault()
    lock(true);fail('')
    try {
      const body = Object.fromEntries(Object.keys(blank[type]).map(k=>[k,item[k]]))
      await request(type+(item.id?'/'+item.id:''),{
        method:item.id?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)
      })
      edit(null);tell('Сохранено. Обновите открытую страницу афиши.')
      await refresh()
    } catch (e){fail(e.message || 'Ошибка сохранения.')}
    finally {lock(false)}
  }
  function bind(key,numeric=false){
    return {required:true,value:item[key],onChange:e=>edit({...item,[key]:numeric?Number(e.target.value):e.target.value})}
  }
  function dropdown(title,key,options){
    return <label>{title}<select {...bind(key,true)}>
      <option value="" disabled>Выберите из списка</option>
      {options.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}
    </select></label>
  }
  if (!all) return error?<section>{error} <button onClick={refresh}>Повторить</button></section>:<p>Загрузка…</p>
  const show = type==='exhibitions'
  const blocked = show && (!all.venues.length || !all.organizers.length)
  return <>
    <div className="bar"><h1>Бэкофис</h1>{!item && <button disabled={busy||blocked} onClick={()=>open(blank[type])}>+ Добавить</button>}</div>
    <div className="tabs">{types.map(t=><button key={t} disabled={busy} className={t===type?'':'light'} onClick={()=>{choose(t);open(null)}}>{labels[t]}</button>)}</div>
    {message && <p role="status">{message}</p>}
    {blocked && <p>Сначала добавьте площадку и организатора.</p>}
    {item ? <form onSubmit={save}><fieldset disabled={busy}>
      <h2>{item.id?'Редактирование':'Новая запись'}</h2>
      <label>Название<input maxLength="90" {...bind('name')}/></label>
      {show && <>
        <label>Описание<textarea rows="3" maxLength="1500" {...bind('description')}/></label>
        <div className="pair"><label>Открытие<input type="date" {...bind('starts')}/></label>
        <label>Окончание<input type="date" {...bind('ends')}/></label></div>
        <div className="pair">{dropdown('Площадка','venue_id',all.venues)}{dropdown('Организатор','organizer_id',all.organizers)}</div>
        {dropdown('Афиша','poster',posters.map((name,i)=>({name,id:i+1})))}
      </>}
      {type==='venues' && <label>Адрес<input maxLength="160" {...bind('address')}/></label>}
      {type==='organizers' && <label>Электронная почта<input type="email" maxLength="150" {...bind('email')}/></label>}
      {error && <p role="alert">{error}</p>}
      <button>{busy?'Сохранение…':'Сохранить'}</button> <button type="button" className="light" onClick={()=>open(null)}>Отмена</button>
    </fieldset></form> : <>
      {!all[type].length && <p>Записей пока нет.</p>}
      {all[type].map(row=><section className="row" key={row.id}>
        <div><h3>{row.name}</h3><p>{show?dates(row)+' · '+row.venue:row.address||row.email}</p></div>
        <button className="light" disabled={busy} onClick={()=>open(row)}>Изменить</button>
      </section>)}
    </>}
  </>
}
