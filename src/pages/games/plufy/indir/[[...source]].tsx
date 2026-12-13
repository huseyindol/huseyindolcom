import type { NextPageWithLayout } from '@/pages/_app'
import {
  PLUFY_APP_STORE_BASE_URL,
  buildPlufyAppStoreUrl,
  classifyPlufySource,
  resolvePlufySourceFromLocation,
  trackPlufyAppStoreClick,
} from '@/lib/plufyLinks'
import { Gamepad2Icon } from 'lucide-react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useEffect, useRef } from 'react'
import { FaApple as Apple } from 'react-icons/fa'

const PlufyIndirPage: NextPageWithLayout = () => {
  const router = useRouter()
  const hasDispatchedRef = useRef(false)

  const qIndex = router.asPath.indexOf('?')
  const asPathname =
    qIndex >= 0 ? router.asPath.slice(0, qIndex) : router.asPath
  const asSearch = qIndex >= 0 ? router.asPath.slice(qIndex) : ''

  const resolvedSource = router.isReady
    ? resolvePlufySourceFromLocation(asPathname, asSearch)
    : 'direct'
  const meta = classifyPlufySource(resolvedSource)
  const targetUrl =
    buildPlufyAppStoreUrl(meta.source) || PLUFY_APP_STORE_BASE_URL

  useEffect(() => {
    if (!router.isReady || hasDispatchedRef.current) return
    hasDispatchedRef.current = true

    const liveSource = resolvePlufySourceFromLocation(
      window.location.pathname,
      window.location.search,
    )
    const liveMeta = classifyPlufySource(liveSource)
    const nextUrl =
      buildPlufyAppStoreUrl(liveMeta.source) || PLUFY_APP_STORE_BASE_URL

    trackPlufyAppStoreClick(liveMeta.source, 'redirect', () => {
      window.location.replace(nextUrl)
    })
  }, [router.isReady])

  const webFallbackHref =
    meta.channel === 'instagram' || meta.channel === 'youtube'
      ? `/games/plufy?utm_source=${encodeURIComponent(meta.channel)}&utm_medium=indir_fallback`
      : '/games/plufy?utm_source=indir_page&utm_medium=indir_fallback'

  return (
    <>
      <Head>
        <title key="title">Plufy&apos;nin Dünyası — App Store</title>
        <meta
          name="description"
          content="Plufy'nin Dünyası iPhone uygulaması için App Store sayfasına ve tarayıcı hikâye kitabı demosuna hızlı geçiş."
          key="description"
        />
        <meta name="robots" content="noindex, nofollow" key="robots" />
      </Head>
      <main className="bg-muted/30 flex min-h-screen items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-7 text-center shadow-sm">
          <div className="bg-primary/10 mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl text-primary">
            <Apple className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-foreground">
            Plufy&apos;nin Dünyası
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            App Store&apos;a yönlendiriliyorsunuz… Açılış birkaç saniye sürerse
            aşağıdaki düğmeye dokunabilirsiniz.
          </p>

          <div className="mt-6 flex flex-col gap-3">
            <a
              href={targetUrl}
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-zinc-900 px-6 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <Apple className="h-4 w-4" />
              <span>App Store&apos;da Aç</span>
            </a>

            <Link
              href={webFallbackHref}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border bg-background px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Gamepad2Icon className="h-4 w-4 text-primary" />
              <span>Tarayıcıda Kurulumsuz Oyna</span>
            </Link>
          </div>
        </div>
      </main>
    </>
  )
}

PlufyIndirPage.getLayout = page => page

export default PlufyIndirPage
