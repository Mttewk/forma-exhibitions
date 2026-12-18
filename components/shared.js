export const posters = ['Ритм','Глубина','Тишина','Точка','Строки','Солнце']
export function Poster({n}) {
  const [bg,ink] = [['#ff552d','#251c24'],['#2526ba','#a8e7ff'],['#dae594','#24493f'],['#f5b5df','#872059'],['#282428','#e7e2ce'],['#ffc439','#ec4021']][n-1]
  return <svg viewBox="0 0 400 290" style={{background:bg}} aria-hidden="true">
    <g fill={ink}>{Array.from({length:18},(_,i)=>{
      switch(n){
        case 1:return <rect key={i} x={i*24-8} y={97+69*Math.sin(i/2)} width="16" height="260" transform="rotate(-14 200 145)"/>
        case 2:return <ellipse key={i} cx={110+i*11} cy="145" rx="96" ry="176" fill="none" stroke={ink} strokeWidth="3" transform={`rotate(${i*5-36} 200 145)`}/>
        case 3:return i<3 && <ellipse key={i} cx={90+110*i} cy={i===1?184:88} rx="68" ry="142" transform={`rotate(${i===1?32:-28} ${90+110*i} 145)`}/>
        case 4:return <circle key={i} cx={35+i%6*66} cy={62+Math.floor(i/6)*83} r={8+i*1.52}/>
        case 5:return <rect key={i} x={20+52*Math.cos(i/2)} y={i*17} width="355" height="8" transform="rotate(23 200 145)"/>
        case 6:return <path key={i} d="M200 145 L175 -100 H225 Z" transform={`rotate(${i*20} 200 145)`}/>
      }
    })}</g>
  </svg>
}
export function dates(row) {
  const fmt = date => new Date(date).toLocaleDateString('ru-RU',{day:'numeric',month:'short',timeZone:'UTC'})
  return fmt(row.starts)+' — '+fmt(row.ends)+' '+row.ends.slice(0,4)
}
export function Failure() {
  return <section><h2>Не удалось загрузить афишу</h2><p>Сервер временно недоступен.</p><button onClick={()=>location.reload()}>Повторить</button></section>
}
