import type { ReactNode } from 'react'

type Props = {
  chapter: string
  tone?: 'pitch' | 'var' | 'alert'
  title: ReactNode
  intro?: ReactNode
}

const toneClass = {
  pitch: 'bg-pitch text-on-accent',
  var: 'bg-var text-ink',
  alert: 'bg-alert text-on-alert',
}

export default function SectionHeader({ chapter, tone = 'pitch', title, intro }: Props) {
  return (
    <header className="mb-10 max-w-3xl">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <span className={`font-tv rounded-full px-3.5 py-1.5 text-sm font-bold uppercase leading-none tracking-wide ${toneClass[tone]}`}>
          {chapter}
        </span>
        <h2 className="section-title">{title}</h2>
      </div>
      {intro && <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">{intro}</p>}
    </header>
  )
}
