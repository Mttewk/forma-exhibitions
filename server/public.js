export async function load(ctx,path) {
  ctx.res.setHeader('Cache-Control','private, no-store')
  try {
    const response = await fetch(process.env.API_ORIGIN+'/api/'+path,{cache:'no-store',signal:AbortSignal.timeout(6000)})
    if (response.status===404) return {notFound:true}
    if (!response.ok) throw Error('API '+response.status)
    return {props:{data:await response.json()}}
  } catch {
    ctx.res.statusCode = 503
    return {props:{data:null}}
  }
}
