import { TYPE_LABEL } from '../../utils/highlight.js'
import '../../styles/components/MistakeType.scss'

/** 틀린 표현의 유형 배지 (시제: 빨강, 단복수: 파랑, 어색한 표현: 노랑) */
export default function MistakeType({ type }) {
  return <span className={`mistake-type ${type.toLowerCase()}`}>{TYPE_LABEL[type]}</span>
}
