import '../../styles/common/Toggle.scss'

/**
 * 켜고 끄는 스위치.
 * checked: 켜짐 여부, onChange(다음 값), label: 옆에 보이는 글자, description: 아래 설명
 */
export default function Toggle({ checked, onChange, label, description, disabled = false }) {
  return (
    <label className={`toggle ${checked ? 'on' : ''} ${disabled ? 'disabled' : ''}`}>
      <span className="toggle-text">
        <strong>{label}</strong>
        {description && <small>{description}</small>}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="toggle-track" aria-hidden="true"><span className="toggle-thumb" /></span>
    </label>
  )
}
