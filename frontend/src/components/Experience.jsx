import React from 'react'
import Reveal from './Reveal'
import { trackSpotlight } from '../lib/spotlight'

const JOBS = [
  {
    company: 'Enyata',
    role: 'Senior Software Engineer',
    dates: '2023 – Present',
    points: [
      'Architected and delivered high-performance backend services with Node.js and cloud practices.',
      'Built the monitoring and alerting behind production uptime, and led code reviews and mentoring.',
    ],
    impact: ['+35% throughput & reliability', '99.9% uptime', '−25% production incidents'],
  },
  {
    company: 'Septa Software',
    role: 'Senior Software Engineer (Contract)',
    dates: '2024 – 2025',
    points: [
      'Engineered a real-time data processing application in Node.js and TypeScript for high-frequency streams.',
      'Streamlined server-side business logic with NestJS across distributed systems.',
    ],
    impact: ['30% faster responses', '10,000+ concurrent users', '−20% server load'],
  },
]

export default function Experience() {
  return (
    <section id="experience" className="py-16">
      <Reveal>
        <h2 className="theme-heading text-3xl font-bold mb-8">Experience</h2>
      </Reveal>

      <ol className="timeline">
        {JOBS.map((job, i) => (
          <li key={job.company} className="timeline-item">
            <span className="timeline-dot" aria-hidden="true" />
            <Reveal delay={i * 100}>
              <article className="card spotlight" onMouseMove={trackSpotlight}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h3 className="theme-heading text-xl font-semibold">{job.company}</h3>
                  <span className="theme-soft text-sm">{job.dates}</span>
                </div>
                <p className="text-emerald-400 text-sm font-medium mb-3">{job.role}</p>
                <ul className="theme-muted text-sm leading-relaxed space-y-1.5 mb-4 list-disc pl-5">
                  {job.points.map(p => <li key={p}>{p}</li>)}
                </ul>
                <ul className="flex flex-wrap gap-2" aria-label="Impact">
                  {job.impact.map(m => <li key={m} className="impact-chip">{m}</li>)}
                </ul>
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  )
}
