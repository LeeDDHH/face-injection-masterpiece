import { useEffect, useState } from 'react'
import type { Artwork } from './artworks'
import { useI18n } from './i18n/context'

interface Props {
  artwork: Artwork
  photo: Blob
  onRetake: () => void
}

function fileName(artwork: Artwork): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, '').replace('T', '-')
  return `myeonghwa-${artwork.id}-${stamp}.jpg`
}

export function ResultScreen({ artwork, photo, onRetake }: Props) {
  // The same captured blob is shown and saved, so the file matches the preview.
  // URL is created inside the effect so StrictMode's re-run cannot leave a revoked URL.
  const [url, setUrl] = useState<string | null>(null)
  const { t, locale } = useI18n()
  useEffect(() => {
    const u = URL.createObjectURL(photo)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [photo])

  const save = () => {
    if (!url) return
    const a = document.createElement('a')
    a.href = url
    a.download = fileName(artwork)
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  return (
    <section className="screen result">
      <header className="bar">
        <span className="bar-title">{t.resultTitle}</span>
      </header>
      <div className="stage">
        {url && <img className="composite" src={url} alt={t.resultAlt(artwork.title[locale])} />}
      </div>
      <p className="credit">
        {artwork.artist}, 「{artwork.title[locale]}」 ({artwork.date}) · {artwork.museum[locale]} ·{' '}
        <a href={artwork.rights.objectUrl} target="_blank" rel="noreferrer">
          {artwork.rights.label}
        </a>
      </p>
      <div className="actions">
        <button className="secondary" onClick={onRetake}>
          {t.retake}
        </button>
        <button className="primary" onClick={save} disabled={!url}>
          {t.save}
        </button>
      </div>
    </section>
  )
}
