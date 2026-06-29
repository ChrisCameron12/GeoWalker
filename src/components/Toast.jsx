import { useEffect } from 'react'

// Transient notification used for fragment rewards and locked-exit messages.
export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(onDismiss, 5200)
    return () => clearTimeout(t)
  }, [toast, onDismiss])

  if (!toast) return null
  return (
    <div className="toast" role="status" onClick={onDismiss}>
      <div className="toast-title">{toast.title}</div>
      {toast.body && <div className="toast-body">{toast.body}</div>}
    </div>
  )
}
