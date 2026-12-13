import {
  PLUFY_APP_STORE_BASE_URL,
  PLUFY_DEFAULT_APPLE_PT,
  buildPlufyAppStoreUrl,
  buildPlufySmartAppBannerContent,
  classifyPlufySource,
  normalizePlufySource,
  resolvePlufySourceFromLocation,
  resolvePlufyWebLandingSource,
} from '@/lib/plufyLinks'
import { afterEach, describe, expect, it, vi } from 'vitest'

describe('plufyLinks', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('normalizes tracking sources safely within Apple 40-char limit', () => {
    expect(normalizePlufySource('ig-bio')).toBe('ig_bio')
    expect(normalizePlufySource('YT-Shorts!')).toBe('yt_shorts')
    expect(normalizePlufySource('')).toBe('direct')
    expect(normalizePlufySource('a'.repeat(60))).toHaveLength(40)
  })

  it('resolves source from path segment first, then query params', () => {
    expect(
      resolvePlufySourceFromLocation('/games/plufy/indir/yt-bio', ''),
    ).toBe('yt_bio')
    expect(
      resolvePlufySourceFromLocation('/games/plufy/indir', '?src=ig-reels'),
    ).toBe('ig_reels')
    expect(
      resolvePlufySourceFromLocation(
        '/games/plufy/indir',
        '?utm_source=youtube',
      ),
    ).toBe('youtube')
    expect(resolvePlufySourceFromLocation('/games/plufy/indir', '')).toBe(
      'direct',
    )
  })

  it('resolves landing page source from social utm_source', () => {
    expect(resolvePlufyWebLandingSource('')).toBe('web_demo')
    expect(resolvePlufyWebLandingSource('?utm_source=instagram')).toBe('web_ig')
    expect(resolvePlufyWebLandingSource('?utm_source=youtube')).toBe('web_yt')
    expect(resolvePlufyWebLandingSource('?src=newsletter')).toBe(
      'web_newsletter',
    )
  })

  it('classifies channel and placement correctly', () => {
    expect(classifyPlufySource('ig-bio')).toEqual({
      source: 'ig_bio',
      channel: 'instagram',
      placement: 'bio',
    })
    expect(classifyPlufySource('yt-shorts')).toEqual({
      source: 'yt_shorts',
      channel: 'youtube',
      placement: 'shorts',
    })
    expect(classifyPlufySource('web-ig')).toEqual({
      source: 'web_ig',
      channel: 'web',
      placement: 'ig',
    })
  })

  it('builds campaign URL using default Apple provider token, supports env override, and falls back when empty', () => {
    expect(buildPlufyAppStoreUrl('yt-bio')).toBe(
      `https://apps.apple.com/app/apple-store/id6831783212?pt=${PLUFY_DEFAULT_APPLE_PT}&ct=yt_bio&mt=8`,
    )
    expect(buildPlufySmartAppBannerContent()).toBe(
      `app-id=6831783212, affiliate-data=pt=${PLUFY_DEFAULT_APPLE_PT}&ct=web_banner`,
    )

    expect(buildPlufyAppStoreUrl('yt-bio', '')).toBe(PLUFY_APP_STORE_BASE_URL)
    expect(buildPlufySmartAppBannerContent('')).toBe('app-id=6831783212')

    vi.stubEnv('NEXT_PUBLIC_PLUFY_APPLE_PT', '99999999')
    expect(buildPlufyAppStoreUrl('ig-bio')).toBe(
      'https://apps.apple.com/app/apple-store/id6831783212?pt=99999999&ct=ig_bio&mt=8',
    )
    expect(buildPlufySmartAppBannerContent()).toBe(
      'app-id=6831783212, affiliate-data=pt=99999999&ct=web_banner',
    )
  })
})
