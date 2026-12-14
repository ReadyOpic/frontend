/** 내용을 화면 가운데에 놓는 페이지 틀 (로딩, 오류 화면 등) */
export default function CenteredPage({ children }) {
  return <div className="page center">{children}</div>
}
