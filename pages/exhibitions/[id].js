import {load} from '../../server/public'
import {Poster,dates,Failure} from '../../components/shared'
export function getServerSideProps(ctx) {
  if (!/^\d+$/.test(ctx.params.id)) return {notFound:true}
  return load(ctx,'exhibitions/'+ctx.params.id)
}
export default function Detail({data}) {
  if (!data) return <Failure/>
  return <>
    <a className="back" href="/">← Все выставки</a>
    <article><Poster n={data.poster}/><div>
      <small>{dates(data)}</small><h1>{data.name}</h1>
      <p className="desc">{data.description}</p>
      <section><small>Площадка</small><h3>{data.venue}</h3><p>{data.address}</p></section>
      <section><small>Организатор</small><h3>{data.organizer}</h3><p>{data.email}</p></section>
    </div></article>
  </>
}
