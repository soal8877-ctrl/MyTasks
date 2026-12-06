interface RitualOverlayProps {
  message: string
}

export function RitualOverlay({ message }: RitualOverlayProps) {
  return (
    <div
      className="ritual-overlay"
      role="alertdialog"
      aria-modal="true"
      aria-busy="true"
      aria-live="assertive"
      aria-label={message}
    >
      <div className="ritual-overlay__panel">
        <div className="ritual-overlay__spinner" aria-hidden />
        <p className="ritual-overlay__message">{message}</p>
      </div>
    </div>
  )
}