import { useState } from 'react'

// Collected Compass Fragments and the clues attached to them.
export default function InventoryHUD({ fragments }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`inventory ${open ? 'inventory--open' : ''}`}>
      <button className="inventory-toggle" onClick={() => setOpen((o) => !o)}>
        <span className="inventory-icon">🧭</span>
        <span>Satchel ({fragments.length})</span>
      </button>
      {open && (
        <div className="inventory-panel">
          <h3>Compass Fragments</h3>
          {fragments.length === 0 && (
            <p className="inventory-empty">
              No fragments yet. Find hotspots (magnifying glasses) and solve their
              challenges.
            </p>
          )}
          <ul>
            {fragments.map((f) => (
              <li key={f.id}>
                <strong>{f.name}</strong>
                <p>{f.clue}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
