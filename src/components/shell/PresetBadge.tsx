import type { ReactNode } from 'react'

interface PresetBadgeProps {
  label: string
  fullSpecTitle?: string
  radiusCss?: string
  showSpecs: boolean
  hideSpecPill?: boolean
  pillPosition?: 'bottom' | 'top'
  showSafeZone: boolean
  fill?: boolean
  children: ReactNode
}

export function PresetBadge({
  label,
  fullSpecTitle,
  radiusCss = '0px',
  showSpecs,
  hideSpecPill = false,
  pillPosition = 'bottom',
  showSafeZone,
  fill = false,
  children,
}: PresetBadgeProps) {
  return (
    <div
      className={`spec-anchor${fill ? ' spec-fill' : ''}`}
      style={{ borderRadius: radiusCss }}
      title={showSpecs ? (fullSpecTitle ?? label) : undefined}
    >
      {children}
      {showSafeZone && (
        <div className="safe-zone-guide" aria-hidden="true">
          <div className="safe-zone-crosshair-h" />
          <div className="safe-zone-crosshair-v" />
          <div className="safe-zone-inner" />
        </div>
      )}
      {showSpecs && (
        <>
          <div className="spec-ring" aria-hidden="true" />
          {!hideSpecPill && (
            <span className={`spec-pill${pillPosition === 'top' ? ' is-top' : ''}`} aria-hidden="true">
              {label}
            </span>
          )}
        </>
      )}
    </div>
  )
}
