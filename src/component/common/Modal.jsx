import { useEffect } from 'react'
import Button from './Button.jsx'
import '../../styles/common/Modal.scss'

/**
 * 공통 모달.
 * isOpen이 true일 때만 보이고, 바깥 영역 클릭, Esc 키로 onClose를 부른다.
 * - 알림: 확인 버튼만 있고 누르면 onClose를 부른다.
 * - 선택: onConfirm, cancelLabel, onCancel을 넘기면 버튼이 두 개가 된다. (예: 이어하기 / 새로 하기)
 */
export default function Modal({
  isOpen,
  title,
  message,
  confirmLabel = '확인',
  onConfirm,
  cancelLabel,
  onCancel,
  onClose,
}) {
  // Esc 키로 닫기
  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-box"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        {title && <h3 id="modal-title" className="modal-title">{title}</h3>}
        <p className="modal-message">{message}</p>
        <div className="modal-actions">
          {cancelLabel && <Button onClick={onCancel ?? onClose}>{cancelLabel}</Button>}
          <Button variant="primary" onClick={onConfirm ?? onClose} autoFocus>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
