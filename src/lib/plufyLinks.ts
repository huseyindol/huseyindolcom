import { track } from '@vercel/analytics'

export const PLUFY_APP_STORE_ID = '6831783212'
export const PLUFY_APP_STORE_BASE_URL = `https://apps.apple.com/app/id${PLUFY_APP_STORE_ID}`
export const PLUFY_DEFAULT_APPLE_PT = '129555910'

export type PlufyChannel = 'instagram' | 'youtube' | 'web' | 'direct'

export interface PlufySourceMeta {
  source: string
  channel: PlufyChannel
  placement: string
}

type GtagFn = (
  command: 'event' | 'config' | 'js',
  action: string,
  params?: Record<string, unknown>,
) => void

interface WindowWithAnalytics extends Window {
  gtag?: GtagFn
  dataLayer?: Array<Record<string, unknown> | unknown[]>
}

export function getAppleProviderToken(): string {
  return (
    process.env.NEXT_PUBLIC_PLUFY_APPLE_PT ?? PLUFY_DEFAULT_APPLE_PT
  ).trim()
}

export function normalizePlufySource(raw?: string | null): string {
  const cleaned = (raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/-/g, '_')
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 40)

  return cleaned || 'direct'
}

export function resolvePlufySourceFromLocation(
  pathname: string,
  search: string,
): string {
  const match = pathname.match(/\/games\/plufy\/indir\/([^/?#]+)/i)
  if (match && match[1]) {
    return normalizePlufySource(decodeURIComponent(match[1]))
  }

  const params = new URLSearchParams(search)
  const querySource = params.get('src') ?? params.get('utm_source')
  return normalizePlufySource(querySource)
}

export function resolvePlufyWebLandingSource(search: string): string {
  const params = new URLSearchParams(search)
  const raw = (params.get('utm_source') ?? params.get('src') ?? '')
    .trim()
    .toLowerCase()

  if (!raw) return 'web_demo'
  if (raw === 'instagram' || raw.startsWith('ig')) return 'web_ig'
  if (raw === 'youtube' || raw.startsWith('yt')) return 'web_yt'
  return normalizePlufySource(`web_${raw}`)
}

export function classifyPlufySource(
  rawSource?: string | null,
): PlufySourceMeta {
  const source = normalizePlufySource(rawSource)

  if (source === 'instagram' || source.startsWith('ig_')) {
    return {
      source,
      channel: 'instagram',
      placement: source === 'instagram' ? 'bio' : source.slice(3) || 'bio',
    }
  }

  if (source === 'youtube' || source.startsWith('yt_')) {
    return {
      source,
      channel: 'youtube',
      placement: source === 'youtube' ? 'bio' : source.slice(3) || 'bio',
    }
  }

  if (source.startsWith('web_')) {
    return {
      source,
      channel: 'web',
      placement: source.slice(4) || 'demo',
    }
  }

  return {
    source,
    channel: 'direct',
    placement: source,
  }
}

export function buildPlufyAppStoreUrl(
  rawSource?: string | null,
  providerTokenOverride?: string,
): string {
  const pt = (providerTokenOverride ?? getAppleProviderToken()).replace(
    /[^0-9A-Za-z_-]/g,
    '',
  )
  if (!pt) {
    return PLUFY_APP_STORE_BASE_URL
  }

  const ct = normalizePlufySource(rawSource)
  return `https://apps.apple.com/app/apple-store/id${PLUFY_APP_STORE_ID}?pt=${encodeURIComponent(pt)}&ct=${encodeURIComponent(ct)}&mt=8`
}

export function buildPlufySmartAppBannerContent(
  providerTokenOverride?: string,
): string {
  const pt = (providerTokenOverride ?? getAppleProviderToken()).replace(
    /[^0-9A-Za-z_-]/g,
    '',
  )
  if (!pt) {
    return `app-id=${PLUFY_APP_STORE_ID}`
  }

  return `app-id=${PLUFY_APP_STORE_ID}, affiliate-data=pt=${encodeURIComponent(pt)}&ct=web_banner`
}

export function trackPlufyAppStoreClick(
  rawSource: string,
  surface: string,
  onComplete?: () => void,
): void {
  const meta = classifyPlufySource(rawSource)
  let settled = false

  if (typeof window === 'undefined') {
    try {
      track('plufy_appstore_click', {
        source: meta.source,
        channel: meta.channel,
        placement: meta.placement,
        surface,
      })
    } catch {
      // ignore
    }
    onComplete?.()
    return
  }

  const safetyTimer = setTimeout(() => {
    if (settled) return
    settled = true
    onComplete?.()
  }, 550)

  const finishOnce = () => {
    if (settled) return
    settled = true
    clearTimeout(safetyTimer)
    onComplete?.()
  }

  try {
    track('plufy_appstore_click', {
      source: meta.source,
      channel: meta.channel,
      placement: meta.placement,
      surface,
    })
  } catch {
    // Vercel Analytics client betiği henüz hazır değilse akışı bloklama.
  }

  const win = window as WindowWithAnalytics
  const eventParams: Record<string, unknown> = {
    event_category: 'plufy_acquisition',
    event_label: meta.source,
    source: meta.source,
    channel: meta.channel,
    placement: meta.placement,
    surface,
    destination: 'app_store',
    transport_type: 'beacon',
    event_callback: finishOnce,
  }

  if (typeof win.gtag === 'function') {
    win.gtag('event', 'plufy_appstore_click', eventParams)
    return
  }

  // @next/third-parties/google script'i henüz yükleniyorsa kısa bir pencere tanı, sonra dataLayer'a bırak.
  setTimeout(() => {
    if (settled) return
    if (typeof win.gtag === 'function') {
      win.gtag('event', 'plufy_appstore_click', eventParams)
      return
    }
    win.dataLayer = win.dataLayer ?? []
    win.dataLayer.push({
      event: 'plufy_appstore_click',
      event_category: 'plufy_acquisition',
      event_label: meta.source,
      source: meta.source,
      channel: meta.channel,
      placement: meta.placement,
      surface,
      destination: 'app_store',
    })
    finishOnce()
  }, 250)
}
