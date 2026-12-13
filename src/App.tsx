import { useState } from 'react'
import { artworks, type Artwork } from './artworks'
import { CameraScreen } from './CameraScreen'
import { DEFAULT_MODE, type CompositeMode } from './compositeMode'
import { ResultScreen } from './ResultScreen'
import './App.css'

type Screen =
  | { kind: 'select' }
  | { kind: 'camera'; artwork: Artwork }
  | { kind: 'result'; artwork: Artwork; photo: Blob }

export default function App() {
  const [screen, setScreen] = useState<Screen>({ kind: 'select' })
  // Kept here so the choice survives retakes and artwork changes.
  const [mode, setMode] = useState<CompositeMode>(DEFAULT_MODE)

  if (screen.kind === 'camera') {
    return (
      <CameraScreen
        artwork={screen.artwork}
        mode={mode}
        onModeChange={setMode}
        onBack={() => setScreen({ kind: 'select' })}
        onCapture={(photo) => setScreen({ kind: 'result', artwork: screen.artwork, photo })}
      />
    )
  }

  if (screen.kind === 'result') {
    return <ResultScreen artwork={screen.artwork} photo={screen.photo} onRetake={() => setScreen({ kind: 'camera', artwork: screen.artwork })} />
  }

  return (
    <section className="screen select">
      <header className="intro">
        <h1>명화 표정 카메라</h1>
        <p>작품을 고르면 그림 속 인물의 눈과 입에 내 표정이 들어갑니다.</p>
        <p className="privacy">카메라 영상과 사진은 이 브라우저 안에서만 처리되며 서버로 전송되지 않습니다.</p>
      </header>
      <ul className="gallery">
        {artworks.map((art) => (
          <li key={art.id}>
            <button className="card" onClick={() => setScreen({ kind: 'camera', artwork: art })}>
              <img src={art.image} alt="" loading="lazy" />
              <span className="card-title">{art.title}</span>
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
