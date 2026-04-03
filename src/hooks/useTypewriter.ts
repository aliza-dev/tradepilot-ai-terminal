import { startTransition, useEffect, useState } from 'react'

/**
 * Reveals `text` one character at a time while `isActive` is true.
 * Restarts when `text` or `isActive` changes.
 */
export function useTypewriter(text: string, isActive: boolean, msPerChar = 10): string {
  const [display, setDisplay] = useState('')

  useEffect(() => {
    if (!isActive || !text) {
      startTransition(() => {
        setDisplay('')
      })
      return
    }

    startTransition(() => {
      setDisplay('')
    })

    let i = 0
    const id = window.setInterval(() => {
      i += 1
      const next = text.slice(0, i)
      startTransition(() => {
        setDisplay(next)
      })
      if (i >= text.length) {
        window.clearInterval(id)
      }
    }, msPerChar)

    return () => {
      window.clearInterval(id)
    }
  }, [text, isActive, msPerChar])

  return display
}
