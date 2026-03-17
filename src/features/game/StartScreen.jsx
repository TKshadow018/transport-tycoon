import { useState } from 'react'

function StartScreen({ onStart, onLoadSavedGame, hasSavedGame, loadError }) {
  const [playerName, setPlayerName] = useState('Md Al Amin')
  const [companyName, setCompanyName] = useState('Shadow Transport Ltd')
  const [logoDataUrl, setLogoDataUrl] = useState('')
  const [logoError, setLogoError] = useState('')

  function handleLogoChange(event) {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setLogoError('Please upload an image file.')
      setLogoDataUrl('')
      return
    }

    setLogoError('')
    const reader = new FileReader()
    reader.onload = () => {
      setLogoDataUrl(String(reader.result || ''))
    }
    reader.readAsDataURL(file)
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!playerName.trim() || !companyName.trim() || !logoDataUrl) {
      setLogoError('Name, company name, and logo are required.')
      return
    }

    onStart({
      playerName: playerName.trim(),
      companyName: companyName.trim(),
      logoDataUrl,
    })
  }

  return (
    <div className="start-screen">
      <div className="start-screen-card">
        <h1>Transport Tycoon</h1>
        <p>Launch your company and take over Bangladesh road logistics.</p>

        <form onSubmit={handleSubmit} className="start-form">
          <label>
            Your Name
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name"
            />
          </label>

          <label>
            Company Name
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Enter transport company name"
            />
          </label>

          <label>
            Company Logo
            <input type="file" accept="image/*" onChange={handleLogoChange} />
          </label>

          {logoDataUrl ? (
            <div className="logo-preview-wrap">
              <img src={logoDataUrl} alt="Company logo preview" className="logo-preview" />
            </div>
          ) : null}

          {logoError ? <p className="form-error">{logoError}</p> : null}

          <button type="submit" className="primary-btn">
            Start Game
          </button>

          <button
            type="button"
            className="secondary-btn"
            onClick={onLoadSavedGame}
            disabled={!hasSavedGame}
          >
            Load Saved Game
          </button>

          {!hasSavedGame ? <p className="empty-text">No saved game found in this browser.</p> : null}
          {loadError ? <p className="form-error">{loadError}</p> : null}
        </form>
      </div>
    </div>
  )
}

export default StartScreen
