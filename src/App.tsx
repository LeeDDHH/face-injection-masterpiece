import { useState } from 'react'
import { artworks, type Artwork } from './artworks'
import { CameraScreen } from './CameraScreen'
import { DEFAULT_MODE, type CompositeMode } from './compositeMode'
import { ResultScreen } from './ResultScreen'
import { useI18n } from './i18n/context'
import { LanguageSwitch } from './i18n/LanguageSwitch'
import './App.css'

type Screen =
  | { kind: 'select' }
  | { kind: 'camera'; artwork: Artwork }
  | { kind: 'result'; artwork: Artwork; photo: Blob }

export default function App() {
  const [screen, setScreen] = useState<Screen>({ kind: 'select' })
  // Kept here so the choice survives retakes and artwork changes.
  const [mode, setMode] = useState<CompositeMode>(DEFAULT_MODE)
  const [flipped, setFlipped] = useState(false)
  const { t, locale } = useI18n()

  let content
  if (screen.kind === 'camera') {
    content = (
      <CameraScreen
        artwork={screen.artwork}
        mode={mode}
        onModeChange={setMode}
        flipped={flipped}
        onFlippedChange={setFlipped}
        onBack={() => setScreen({ kind: 'select' })}
        onCapture={(photo) => setScreen({ kind: 'result', artwork: screen.artwork, photo })}
      />
    )
  } else if (screen.kind === 'result') {
    content = (
      <ResultScreen
        artwork={screen.artwork}
        photo={screen.photo}
        onRetake={() => setScreen({ kind: 'camera', artwork: screen.artwork })}
      />
    )
  } else {
    content = (
      <section className="screen select">
        <header className="intro">
          <h1>{t.appTitle}</h1>
          <p>{t.intro}</p>
          <p className="privacy">{t.privacy}</p>
        </header>
        <ul className="gallery">
          {artworks.map((art) => (
            <li key={art.id}>
              <button className="card" onClick={() => setScreen({ kind: 'camera', artwork: art })}>
                <img src={art.image} alt="" loading="lazy" />
                <span className="card-title">{art.title[locale]}</span>
                <span className="card-meta">
                  {art.artist} · {art.date}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    )
  }

  return (
    <>
      <LanguageSwitch />
      {content}
    </>
  )
}
