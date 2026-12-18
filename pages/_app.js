import './style.css'
import Head from 'next/head'
export default function App({ Component, pageProps, router }) {
  const admin = router.pathname === '/admin'
  return <>
    <Head><title>Форма · Афиша выставок</title></Head>
    <header><nav><a className="brand" href="/">◒ ФОРМА</a><a aria-current={!admin?'page':undefined} href="/">Афиша</a><a aria-current={admin?'page':undefined} href="/admin">Бэкофис</a></nav></header>
    <main><Component {...pageProps}/></main>
    <footer>ФОРМА &nbsp; / &nbsp; Учебная афиша выставок</footer>
  </>
}
