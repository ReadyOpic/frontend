import '../../styles/common/Button.scss'

/**
 * 공통 버튼.
 * variant: primary, danger, ghost (생략하면 기본 흰 버튼)
 * size: large, small (생략하면 보통)
 * corner: true면 화면 오른쪽 아래에 고정
 * 클릭 같은 이벤트는 부모에서 onClick으로 넘긴다.
 */
export default function Button({ variant, size, corner = false, className = '', children, ...props }) {
  const classes = ['btn', variant, size, corner && 'corner', className].filter(Boolean).join(' ')
  return (
    <button className={classes} {...props}>
      {children}
    </button>
  )
}
