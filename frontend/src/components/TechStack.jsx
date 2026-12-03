import React from 'react'
import Reveal from './Reveal'

const TECH = [
  'Node.js',
  'TypeScript',
  'NestJS',
  'Express.js',
  'PostgreSQL',
  'AWS',
  'React',
  'Docker',
  'CI/CD',
  'Java',
  'Spring Boot',
  'Python',
  'Django',
  'MongoDB',
  'JavaScript',
]

// Two identical halves so the strip loops seamlessly; the second is hidden from screen readers.
export default function TechStack() {
  return (
    <section id="stack" className="py-10" aria-labelledby="stack-heading">
      <Reveal>
        <h2 id="stack-heading" className="theme-soft text-sm font-medium uppercase tracking-[0.2em] mb-5 text-center">
          Tools I build with
        </h2>
        <div className="marquee tech-marquee">
          <div className="marquee-track tech-track">
            {[0, 1].map(half => (
              <ul key={half} className="flex" aria-hidden={half === 1 || undefined} data-clone={half === 1 || undefined}>
                {TECH.map(name => (
                  <li key={name} className="tech-pill theme-panel">
                    <span className="tech-dot" aria-hidden="true" />
                    {name}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  )
}
