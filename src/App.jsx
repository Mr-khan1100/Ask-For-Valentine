import React, { useState } from 'react'
import './App.css'

export default function App() {
  const [noHover, setNoHover] = useState(false)
  const [answer, setAnswer] = useState(null) // 'yes' | 'no' | null

  return (
    <div className="page-root">
      <div className="card">
        <div className="card-left">
          <h1 className="title">Will you be my Valentine?</h1>
          <p className="subtitle">Please say yes — I picked out the best treats.</p>

          <div className="buttons">
            <button
              className="btn yes-btn"
              onClick={() => setAnswer('yes')}
              aria-pressed={answer === 'yes'}
            >
              Yes
            </button>

            <button
              className={`btn no-btn ${noHover ? 'hovered' : ''}`}
              onMouseEnter={() => setNoHover(true)}
              onMouseLeave={() => setNoHover(false)}
              onClick={() => setAnswer('no')}
              aria-pressed={answer === 'no'}
            >
              No
            </button>
          </div>

          {answer && (
            <div className="response">You answered: <strong>{answer}</strong></div>
          )}
        </div>

        <div className="card-right">
          <div className={`puppy ${noHover ? 'sad' : 'happy'}`} aria-hidden>
            {/* Simple puppy SVG: face, eyes, mouth that change with class */}
            <svg viewBox="0 0 200 200" className="puppy-svg">
              <defs>
                <linearGradient id="fur" x1="0" x2="1">
                  <stop offset="0" stopColor="#f6d6b8" />
                  <stop offset="1" stopColor="#e2b48c" />
                </linearGradient>
              </defs>

              {/* ears */}
              <ellipse className="ear left" cx="45" cy="60" rx="28" ry="36" />
              <ellipse className="ear right" cx="155" cy="60" rx="28" ry="36" />

              {/* face */}
              <circle className="face" cx="100" cy="100" r="60" />

              {/* eyes */}
              <g className="eyes">
                <ellipse className="eye left-eye" cx="80" cy="95" rx="8" ry="10" />
                <ellipse className="eye right-eye" cx="120" cy="95" rx="8" ry="10" />
              </g>

              {/* mouth paths: happy vs sad controlled by CSS stroke-dashoffset/transform */}
              <path className="mouth happy-mouth" d="M75 120 q25 18 50 0" fill="none" stroke="#5b3523" strokeWidth="4" strokeLinecap="round" />
              <path className="mouth sad-mouth" d="M75 132 q25 -12 50 0" fill="none" stroke="#5b3523" strokeWidth="4" strokeLinecap="round" />

              {/* nose */}
              <ellipse cx="100" cy="110" rx="6" ry="4" fill="#5b3523" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}