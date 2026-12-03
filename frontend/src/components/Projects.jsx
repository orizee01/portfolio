import React, { useEffect, useRef, useState } from 'react'
import Reveal from './Reveal'
import { trackSpotlight } from '../lib/spotlight'
import { API_URL, IMAGE_TYPES, adminFetch, imageProblem, useAdmin } from '../lib/admin'

// `id` names the project's picture on the backend; keep it stable once pictures are uploaded.
// `img` is the default picture, shown until the admin uploads one.
const sampleProjects = [
  {
    id: 'eightmedical',
    title: 'EightMedical',
    desc: 'Delivered the backend for an emergency care platform, improving booking accuracy, reducing triage time, and enabling real-time patient updates for ambulance and urgent care requests.',
    stack: 'TypeScript • Node.js • PostgreSQL • AWS',
    link: '#',
    img: '/Screenshot%202026-07-21%20at%2010.42.27%E2%80%AFAM.png'
  },

  {
    id: 'swiftdrop',
    title: 'SwiftDrop Logistics',
    desc: 'Built the full stack, frontend and backend, for a delivery platform where customers book pickups and track packages door to door, dispatchers assign riders, and riders update delivery status from their own dashboard.',
    stack: 'Full-stack • React • Node.js • TypeScript • REST API • AWS',
    link: 'https://swiftdrop.orizee.online',
    img: '/swiftdrop.png'
  }
]

// The strip scrolls by exactly half its width, so it holds two identical halves; each half repeats
// the projects enough times to be wider than a large screen, or a gap shows before the loop restarts.
const COPIES_PER_HALF = Math.max(2, Math.ceil(6 / sampleProjects.length))
const loopItems = Array.from({ length: COPIES_PER_HALF * 2 }, () => sampleProjects).flat()
const SECONDS_PER_CARD = 3.5

// The domain shown on a card's link, or '' when the link isn't a full http(s) URL,
// so a mistyped link shows "Private project" instead of crashing the page.
function linkHost(link) {
  try {
    const url = new URL(link)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.hostname : ''
  } catch {
    return ''
  }
}

// Clones are the strip's repeated copies: still clickable with a mouse, but skipped by
// keyboard Tab and screen readers so each project is only announced once.
function ProjectCard({ project, clone, uploadedImg, isAdmin, onChange }) {
  const tabIndex = clone ? -1 : undefined
  const [busy, setBusy] = useState('') // '' or a status label
  const [error, setError] = useState('')
  const fileRef = useRef(null)
  const img = uploadedImg || project.img

  async function handleFile(e) {
    const file = e.target.files && e.target.files[0]
    if (fileRef.current) fileRef.current.value = ''
    if (!file) return
    const problem = imageProblem(file)
    if (problem) return setError(problem)

    setBusy('Uploading…')
    setError('')
    try {
      const body = new FormData()
      body.append('image', file)
      const data = await adminFetch(`/api/upload?project=${project.id}`, { method: 'POST', body })
      onChange(project.id, data.url)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  async function useDefault() {
    if (!window.confirm(`Go back to the default picture for ${project.title}?`)) return
    setBusy('Removing…')
    setError('')
    try {
      await adminFetch(`/api/project-images/${project.id}`, { method: 'DELETE' })
      onChange(project.id, null)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  return (
    <article onMouseMove={trackSpotlight} className="card card-top-accent spotlight h-full flex flex-col hover:scale-[1.03] transform transition-all duration-300">
      <div className="h-40 rounded-lg mb-4 overflow-hidden relative">
        {img ? (
          <img src={img} alt={project.title} className="w-full h-full object-cover" />
        ) : (
          <div className="h-full bg-gradient-to-tr from-indigo-600 via-pink-600 to-rose-500" />
        )}
        <div className="absolute inset-x-0 bottom-0 text-white font-semibold bg-black/20 px-3 py-1">{project.title}</div>

        {isAdmin && (
          <>
            <input ref={fileRef} type="file" accept={IMAGE_TYPES.join(',')} onChange={handleFile} className="hidden" />
            {!busy && (
              <div className="absolute right-2 top-2 z-10 flex gap-1.5">
                <button
                  tabIndex={tabIndex}
                  type="button"
                  onClick={() => fileRef.current && fileRef.current.click()}
                  className="rounded-full bg-emerald-400 px-3 py-1.5 text-xs font-semibold text-slate-950 shadow-lg transition hover:bg-emerald-300"
                >
                  Change picture
                </button>
                {uploadedImg && (
                  <button
                    tabIndex={tabIndex}
                    type="button"
                    onClick={useDefault}
                    className="rounded-full border border-white/20 bg-slate-950/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-slate-950/80"
                  >
                    Use default
                  </button>
                )}
              </div>
            )}
            {busy && (
              <div className="absolute inset-0 z-10 flex items-center justify-center gap-2 bg-slate-950/60 text-sm font-medium text-white backdrop-blur-sm" role="status">
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-emerald-400" />
                {busy}
              </div>
            )}
          </>
        )}
      </div>
      {isAdmin && error && (
        <p className="relative z-10 mb-3 flex items-start gap-2 rounded-lg bg-rose-500/90 px-3 py-2 text-xs text-white" role="alert">
          <span className="flex-1">{error}</span>
          <button type="button" tabIndex={tabIndex} onClick={() => setError('')} aria-label="Dismiss error" className="font-bold leading-none">×</button>
        </p>
      )}
      <div className="theme-soft mb-3 text-sm">{project.stack}</div>
      <p className="theme-muted text-sm mb-4">{project.desc}</p>
      {linkHost(project.link) ? (
        // The ::after layer stretches the link over the whole card, so clicking anywhere on it opens the project.
        <a href={project.link} target="_blank" rel="noopener noreferrer" tabIndex={tabIndex} className="mt-auto text-emerald-400 text-sm font-medium hover:underline after:absolute after:inset-0 after:rounded-[inherit] after:content-['']">
          {linkHost(project.link)} →
        </a>
      ) : (
        <span className="theme-soft mt-auto text-sm">Private project</span>
      )}
    </article>
  )
}

export default function Projects() {
  const { admin: isAdmin } = useAdmin()
  // Pictures uploaded by the admin, by project id; projects without one use their default `img`.
  const [uploaded, setUploaded] = useState({})

  useEffect(() => {
    const ids = sampleProjects.map(p => p.id).join(',')
    fetch(`${API_URL}/api/project-images?ids=${ids}`)
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data && data.images) setUploaded(data.images)
      })
      .catch(() => {})
  }, [])

  function handleChange(id, url) {
    setUploaded(prev => {
      const next = { ...prev }
      if (url) next[id] = url
      else delete next[id]
      return next
    })
  }

  return (
    <section id="projects" className="py-16">
      <Reveal>
        <h2 className="theme-heading text-3xl font-bold mb-6">Projects</h2>
      </Reveal>
      <Reveal>
        <div className="marquee">
          <div className="marquee-track" style={{ animationDuration: `${loopItems.length * SECONDS_PER_CARD}s` }}>
            {loopItems.map((p, i) => {
              const clone = i >= sampleProjects.length
              return (
                <div
                  key={`${p.id}-${i}`}
                  className="marquee-item"
                  data-clone={clone || undefined}
                  aria-hidden={clone || undefined}
                >
                  <ProjectCard project={p} clone={clone} uploadedImg={uploaded[p.id]} isAdmin={isAdmin} onChange={handleChange} />
                </div>
              )
            })}
          </div>
        </div>
      </Reveal>
    </section>
  )
}
