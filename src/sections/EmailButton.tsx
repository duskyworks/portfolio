import { useEffect, useRef, useState } from 'react'
import { EMAIL } from '../config/links'

export function EmailButton() {
  const address = useRef<HTMLSpanElement>(null)
  const [feedback, setFeedback] = useState('')
  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(''), 2500)
    return () => window.clearTimeout(timer)
  }, [feedback])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setFeedback('Email copied')
    } catch {
      if (!address.current) return
      const range = document.createRange()
      range.selectNodeContents(address.current)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      setFeedback('Select and copy the address')
    }
  }

  return (
    <button className="email" onClick={copyEmail} aria-label={`Copy email ${EMAIL}`} title="Copy email address">
      <span ref={address}>{EMAIL}</span>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden>
        <path d="M5.5 5.5h9v9h-9zM2 11h-.5V1.5H11V3" />
      </svg>
      <span className="ui feedback" role="status">{feedback}</span>
    </button>
  )
}
