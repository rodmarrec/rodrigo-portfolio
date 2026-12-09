import { useState, useEffect } from 'react'
import Bio from './components/Bio'
import CursorGlow from './components/CursorGlow'
import ThemeToggle from './components/ThemeToggle'
import './App.css'

export default function App() {
  const [isDark, setIsDark] = useState(true)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  return (
    <div className="app">
      <div className="bg-grid" />
      <div className="bg-glow glow-1" />
      <div className="bg-glow glow-2" />
      <div className="bg-glow glow-3" />
      <CursorGlow />

      <nav className="about-nav">
        <a href="/" className="map-btn">
          <span aria-hidden="true">←</span> Career map
        </a>
        <div className="header-top-actions">
          <ThemeToggle isDark={isDark} onToggle={() => setIsDark(d => !d)} />
          <a
            href="https://www.linkedin.com/in/rodrigo-marron/"
            target="_blank"
            rel="noopener noreferrer"
            className="linkedin-btn"
          >
            LinkedIn
          </a>
        </div>
      </nav>

      <Bio />
    </div>
  )
}
