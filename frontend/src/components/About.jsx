import React, { useEffect, useRef, useState } from 'react'
import Reveal from './Reveal'

// Each entry is a command and its output, typed out in order the first time the terminal is seen.
const SESSION = [
  { cmd: 'whoami', out: 'oreoluwa · senior software engineer @ enyata' },
  { cmd: 'cat focus.txt', out: 'backend architecture · api design · distributed systems · cloud' },
  { cmd: 'uptime', out: '~5 years shipping production services · 99.9% uptime targets' },
  { cmd: 'ls certs/', out: 'aws-cloud-practitioner  aws-solutions-architect-associate' },
]
const FULL_TEXT = SESSION.map(l => `$ ${l.cmd}\n${l.out}`).join('\n')
const CHAR_MS = 45

// How much of FULL_TEXT is visible at each tick: commands are typed a character at a time,
// and each output line appears all at once, like a real shell.
const STEPS = (() => {
  const steps = []
  let pos = 0
  SESSION.forEach((l, i) => {
    const cmd = `$ ${l.cmd}\n`
    for (let c = 2; c <= cmd.length; c++) steps.push(pos + c)
    pos += cmd.length
    pos += l.out.length + (i < SESSION.length - 1 ? 1 : 0)
    steps.push(pos, pos, pos, pos) // a short pause after each output
  })
  return steps
})()

function TerminalCard() {
  const ref = useRef(null)
  const [step, setStep] = useState(0)

  useEffect(() => {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || typeof IntersectionObserver === 'undefined') {
      setStep(STEPS.length)
      return
    }
    let timer
    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      obs.disconnect()
      timer = setInterval(() => {
        setStep(s => {
          if (s + 1 >= STEPS.length) clearInterval(timer)
          return Math.min(s + 1, STEPS.length)
        })
      }, CHAR_MS)
    }, { threshold: 0.4 })
    if (ref.current) obs.observe(ref.current)
    return () => {
      obs.disconnect()
      clearInterval(timer)
    }
  }, [])

  const done = step >= STEPS.length
  const shown = done ? FULL_TEXT.length : step === 0 ? 0 : STEPS[step - 1]
  const lines = FULL_TEXT.slice(0, shown).split('\n')

  return (
    <div ref={ref} className="terminal" role="img" aria-label={FULL_TEXT.replace(/\n/g, '. ')}>
      <div className="terminal-bar" aria-hidden="true">
        <span style={{ background: '#ff5f57' }} />
        <span style={{ background: '#febc2e' }} />
        <span style={{ background: '#28c840' }} />
        <p>oreoluwa@portfolio: ~</p>
      </div>
      <pre className="terminal-body" aria-hidden="true">
        {lines.map((line, i) => (
          <div key={i} className={line.startsWith('$') ? 'terminal-cmd' : 'terminal-out'}>
            {line.startsWith('$') ? <><span className="terminal-prompt">$</span>{line.slice(1)}</> : line}
            {i === lines.length - 1 && <span className={`terminal-caret ${done ? 'terminal-caret--idle' : ''}`} />}
          </div>
        ))}
      </pre>
    </div>
  )
}

export default function About() {
  return (
    <section id="about" className="py-16">
      <div className="grid gap-10 md:grid-cols-2 items-center">
        <Reveal>
          <h2 className="theme-heading text-3xl font-bold mb-4">About me</h2>
          <p className="theme-muted leading-relaxed mb-4">
            I'm a backend software engineer with nearly five years of experience building scalable services with
            Node.js, TypeScript, NestJS and cloud technologies.
          </p>
          <p className="theme-muted leading-relaxed">
            I care about the parts users never see but always feel: clean API design, fast and well-indexed databases,
            and production systems that are monitored, reliable and easy to change. I also review code and mentor
            other engineers.
          </p>
        </Reveal>
        <Reveal delay={120}>
          <TerminalCard />
        </Reveal>
      </div>
    </section>
  )
}
