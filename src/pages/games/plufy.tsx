import { PlufyGameFrame } from '@/components/games/plufy/PlufyGameFrame'
import {
  PLUFY_APP_STORE_BASE_URL,
  buildPlufyAppStoreUrl,
  buildPlufySmartAppBannerContent,
  resolvePlufyWebLandingSource,
  trackPlufyAppStoreClick,
} from '@/lib/plufyLinks'
import { Seo } from '@/lib/seo'
import {
  ArrowLeftIcon,
  BookOpenIcon,
  PaletteIcon,
  ShapesIcon,
  ShieldCheckIcon,
  SparklesIcon,
  Volume2Icon,
} from 'lucide-react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { FaApple as Apple } from 'react-icons/fa'

const STORYBOOKS = [
  {
    icon: PaletteIcon,
    badge: '1. Kitap',
    title: 'Plufy ile Renkleri Bul',
    desc: 'Kavanozlardan hamur seç, kasede parmağınla karıştır, oklavayla aç, kalıpla kes ve 3B detaylarla tamamla.',
  },
  {
    icon: ShapesIcon,
    badge: '2. Kitap',
    title: 'Plufy ile Şekilleri Bul',
    desc: 'Tepsideki kil şekilleri, meyveleri, hayvanları ve sebzeleri sürükleyip kendi gölge yuvasına yerleştir.',
  },
  {
    icon: BookOpenIcon,
    badge: '3. Kitap',
    title: 'Plufy ile Sayılarla Oyna',
    desc: 'Çizgileri, rakamları ve iki basamaklı sayıları parmağınla izle; oyuklar gökkuşağı ve yıldızlarla dolsun.',
  },
] as const

const TRUST_POINTS = [
  {
    icon: SparklesIcon,
    title: 'Abonelik Duvarı Yok',
    desc: 'iPhone’da ücretsiz indirilir; açılışta kart istemez, ilk 3 sayfayı kurulumsuz hemen yukarıda deneyebilirsiniz.',
  },
  {
    icon: Volume2Icon,
    title: 'Türkçe & İngilizce Sesli Okuma',
    desc: 'İnternetsiz çalışan cihaz üstü sesli okuma ve sakin kil dokulu görsellerle acele ettirmeyen oyun ritmi.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Ebeveyn Kapısı & Gizlilik',
    desc: 'Ayarlar ve dış bağlantılar 1,5 saniye basılı tutulan ebeveyn kapısı arkasındadır; IDFA veya izleme izni yoktur.',
  },
] as const

export default function PlufyGamePage() {
  const router = useRouter()
  const search = router.asPath.includes('?')
    ? router.asPath.slice(router.asPath.indexOf('?'))
    : ''
  const landingSource = router.isReady
    ? resolvePlufyWebLandingSource(search)
    : 'web_demo'

  const appStoreUrl = buildPlufyAppStoreUrl(landingSource)
  const smartAppBanner = buildPlufySmartAppBannerContent()

  return (
    <>
      <Seo
        rawTitle="Plufy'nin Dünyası Oyunu | Hüseyin DOL"
        description="Plufy'nin Dünyası: iPhone (App Store) ve Flutter Web demosunda oynanabilen sakin, kil dokulu hikâye kitabı oyunu. İlk 3 sayfayı tarayıcıda oyna."
        canonical="/games/plufy"
      />
      <Head>
        <meta
          name="apple-itunes-app"
          content={smartAppBanner}
          key="apple-itunes-app"
        />
      </Head>
      <div className="bg-muted/30 min-h-screen">
        <div className="container mx-auto max-w-5xl px-4 py-8 md:py-12">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Link
                href="/projects#flutter-games"
                className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                Projeler
              </Link>
              <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">
                Plufy&apos;nin Dünyası
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
                iPhone için App Store’da yayında; aşağıda ilk 3 sayfayı
                tarayıcıda kurulumsuz deneyebilirsiniz. Sağ alttaki
                <span className="font-medium text-foreground"> Tam ekran </span>
                düğmesi veya Esc ile tam ekrandan çıkabilirsiniz.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 sm:ml-auto">
              <a
                href={appStoreUrl || PLUFY_APP_STORE_BASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackPlufyAppStoreClick(landingSource, 'landing_top')
                }
                className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:scale-105 hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <Apple className="h-4 w-4" />
                <span>App Store’da İndir</span>
              </a>
              <Link
                href="/games/plufy/gizlilik-politikasi"
                className="text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                Gizlilik Politikası
              </Link>
              <Link
                href="/games/plufy/destek"
                className="text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                Destek
              </Link>
            </div>
          </div>

          <PlufyGameFrame />

          <section className="mt-10 grid gap-4 md:grid-cols-3">
            {STORYBOOKS.map(({ icon: Icon, badge, title, desc }) => (
              <div
                key={title}
                className="shadow-xs rounded-xl border border-border bg-card p-5"
              >
                <div className="mb-3 flex items-center gap-2.5">
                  <div className="bg-primary/10 flex h-9 w-9 items-center justify-center rounded-lg text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {badge}
                  </span>
                </div>
                <h2 className="text-base font-bold">{title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {desc}
                </p>
              </div>
            ))}
          </section>

          <section className="mt-6 grid gap-4 md:grid-cols-3">
            {TRUST_POINTS.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="border-border/70 bg-background/80 rounded-xl border p-5"
              >
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <Icon className="h-4 w-4 text-primary" />
                  <span>{title}</span>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {desc}
                </p>
              </div>
            ))}
          </section>

          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold">
                3 Kitap · 60 Sayfalık Tam Deneyim
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Plufy &amp; Pobi ile çayır, piknik ve hikâye kitapları iPhone’da
                ücretsiz.
              </p>
            </div>
            <a
              href={appStoreUrl || PLUFY_APP_STORE_BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackPlufyAppStoreClick(landingSource, 'landing_bottom')
              }
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:scale-105 hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <Apple className="h-4 w-4" />
              <span>App Store’da Ücretsiz İndir</span>
            </a>
          </div>
        </div>
      </div>
    </>
  )
}
