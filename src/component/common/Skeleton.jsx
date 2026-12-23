import '../../styles/common/Skeleton.scss'

/** 내용이 들어올 자리를 미리 보여 주는 회색 블록. 크기는 className으로 정한다. */
export default function Skeleton({ className = '' }) {
  return <span className={`skeleton ${className}`.trim()} aria-hidden="true" />
}
