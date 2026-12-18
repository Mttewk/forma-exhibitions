import {useState} from 'react'
import {Poster,dates,Failure} from '../components/shared'
import {load} from '../server/public'

export function getServerSideProps(ctx) {
  return load(ctx,'exhibitions')
}
export default function Home({data}) {
  const [venue,setVenue] = useState('')
  if (!data) return <Failure/>
  const venues = new Map(data.map(row=>[row.venue_id,row.venue]))
  const rows = data.filter(row=>!venue || row.venue_id===Number(venue))
  return <>
    <div className="bar"><h1>Выставки<sup>{rows.length}</sup></h1>
    {!!data.length && <select aria-label="Площадка" value={venue} onChange={e=>setVenue(e.target.value)}>
      <option value="">Все площадки</option>
      {[...venues].map(([id,name])=><option key={id} value={id}>{name}</option>)}
    </select>}</div>
    {!data.length && <section><h2>Выставок пока нет</h2><p>Загляните позже, здесь появятся новые события.</p></section>}
    <div className="grid">{rows.map(row=><a className="card" key={row.id} href={'/exhibitions/'+row.id}>
      <Poster n={row.poster}/><small>{dates(row)}</small>
      <h2>{row.name} <span>↗</span></h2><p>{row.venue}</p>
    </a>)}</div>
  </>
}
