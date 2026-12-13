import { useEffect, useState } from 'react'
import type { Artwork } from './artworks'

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
        <span className="bar-title">촬영 결과</span>
      </header>
      <div className="stage">
        {url && <img className="composite" src={url} alt={`${artwork.title} 합성 사진`} />}
      </div>
      <p className="credit">
        {artwork.artist}, 「{artwork.title}」 ({artwork.date}) · {artwork.museum} ·{' '}
        <a href={artwork.rights.objectUrl} target="_blank" rel="noreferrer">
          {artwork.rights.label}
        </a>
      </p>
      <div className="actions">
        <button className="secondary" onClick={onRetake}>
          다시 촬영
        </button>
        <button className="primary" onClick={save} disabled={!url}>
          사진 저장
        </button>
      </div>
    </section>
  )
}
