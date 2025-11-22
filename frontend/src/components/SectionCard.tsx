import type { ReactNode } from 'react'

type SectionCardProps = {
  title: string
  subtitle?: string
  actions?: ReactNode
  children: ReactNode
}

export function SectionCard({ title, subtitle, actions, children }: SectionCardProps) {
  return (
    <section className="section-card">
      <header>
        <div>
          <h2>{title}</h2>
          {subtitle && <p className="muted">{subtitle}</p>}
        </div>
        {actions && <div className="card-actions">{actions}</div>}
      </header>
      <div>{children}</div>
    </section>
  )
}

