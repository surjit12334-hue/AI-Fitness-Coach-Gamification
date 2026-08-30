/**
 * ExerciseSelector — lets the user pick which exercise to train.
 */

import { EXERCISE_DEFS } from '../../utils/postureAnalysis'

export default function ExerciseSelector({ value, onChange, disabled }) {
  return (
    <div className="chips" style={{ marginBottom: 16 }}>
      {Object.values(EXERCISE_DEFS).map((ex) => (
        <button
          key={ex.id}
          className={`chip ${value === ex.id ? 'selected' : ''}`}
          onClick={() => onChange(ex.id)}
          disabled={disabled}
          style={disabled ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
        >
          {ex.icon} {ex.name}
        </button>
      ))}
    </div>
  )
}
