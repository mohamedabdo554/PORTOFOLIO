import { useState, useRef, useEffect } from 'react'

export function useTypewriter(text: string, speed: number, onDone?: () => void) {
  const [displayed, setDisplayed] = useState('')
  const idxRef = useRef(0)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  useEffect(() => {
    idxRef.current = 0
    setDisplayed('')
    if (!text) return
    const t = setInterval(() => {
      idxRef.current++
      setDisplayed(text.slice(0, idxRef.current))
      if (idxRef.current >= text.length) {
        clearInterval(t)
        onDoneRef.current?.()
      }
    }, speed)
    return () => clearInterval(t)
  }, [text, speed])

  return displayed
}
