import '../../styles/layout/BottomBar.scss'

/** 화면 아래 가운데에 고정되는 버튼 영역 */
export default function BottomBar({ className = '', children }) {
  return <div className={`bottom-center ${className}`.trim()}>{children}</div>
}
