import CompassRose from './CompassRose.jsx'

// The "Digital Archaeologist's" compass. The needle points toward the exit
// relative to where the player is looking, and the ring fills in as fragments
// are collected. The needle only resolves once a fragment is found ("fog of war").
export default function CompassHUD({ bearingToExit, heading, fragments, required }) {
  const revealed = fragments.length > 0
  const needleRotation = bearingToExit - heading
  const allFound = fragments.length >= required

  return (
    <div className="compass">
      <CompassRose
        size={66}
        total={required}
        lit={fragments.length}
        needleRotation={revealed ? needleRotation : 0}
        lost={!revealed}
        complete={allFound}
      />
      <div className="compass-readout">
        <div className="compass-caption">
          {allFound
            ? 'Compass restored'
            : revealed
              ? `${fragments.length}/${required} fragments`
              : 'Compass uncalibrated'}
        </div>
      </div>
    </div>
  )
}
