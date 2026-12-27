import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { findMistakes } from '../apis/mistake.js'
import Button from '../component/common/Button.jsx'
import Pager from '../component/common/Pager.jsx'
import Spinner from '../component/common/Spinner.jsx'
import CenteredPage from '../component/layout/CenteredPage.jsx'
import PageHeader from '../component/layout/PageHeader.jsx'
import MistakeRow from '../component/mistake/MistakeRow.jsx'
import { TYPE_LABEL } from '../utils/highlight.js'
import { LIST_PAGE_SIZE, REVIEW_SIZE } from '../utils/mistake.js'
import '../styles/pages/MistakePage.scss'

const FILTERS = [{ type: null, label: '전체' }, ...Object.entries(TYPE_LABEL).map(([type, label]) => ({ type, label }))]

/** 오답노트: 시험에서 틀린 표현을 자주 틀린 순으로, 한 줄씩 접어서 보여 준다 */
export default function MistakePage() {
  const navigate = useNavigate()
  const [notes, setNotes] = useState(null) // 전체 유형. 유형과 쪽은 화면에서 나눈다
  const [type, setType] = useState(null)   // 고른 유형 (null이면 전체)
  const [page, setPage] = useState(0)
  const [openId, setOpenId] = useState(null) // 펼친 표현 (한 번에 하나만)
  const [error, setError] = useState('')

  useEffect(() => {
    findMistakes().then(setNotes).catch((e) => setError(e.message))
  }, [])

  const changeType = (nextType) => {
    setType(nextType)
    changePage(0)
  }

  const changePage = (nextPage) => {
    setPage(nextPage)
    setOpenId(null)
  }

  if (!notes && !error) return <CenteredPage><Spinner /></CenteredPage>

  const filtered = (notes ?? []).filter((note) => type === null || note.type === type)
  const pageNotes = filtered.slice(page * LIST_PAGE_SIZE, (page + 1) * LIST_PAGE_SIZE)

  return (
    <div className="page mistake">
      <PageHeader backTo="/mypage" backLabel="← 마이페이지" title="오답노트" />

      {error && <p className="error">{error}</p>}
      {notes?.length === 0 && (
        <p className="muted">복습할 표현이 없어요. 일반 모드로 시험을 끝내면 틀린 표현이 여기에 모여요.</p>
      )}

      {notes?.length > 0 && (
        <>
          <div className="mistake-filter" role="group" aria-label="유형">
            {FILTERS.map((f) => (
              <button
                key={f.label}
                type="button"
                className={`mistake-tab ${type === f.type ? 'active' : ''}`}
                aria-pressed={type === f.type}
                onClick={() => changeType(f.type)}
              >
                {f.type && <i className={`mistake-dot ${f.type.toLowerCase()}`} />}
                {f.label}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <p className="muted">이 유형은 복습할 표현이 없어요.</p>
          ) : (
            <>
              <div className="mistake-toolbar">
                <span>자주 틀린 순</span>
                <Button variant="primary" onClick={() => navigate('/mistake/review', { state: { type } })}>
                  카드 {Math.min(REVIEW_SIZE, filtered.length)}장 복습하기
                </Button>
              </div>
              <ul className="mistake-list">
                {pageNotes.map((note) => (
                  <MistakeRow
                    key={note.mistakeNoteId}
                    note={note}
                    open={openId === note.mistakeNoteId}
                    onToggle={() => setOpenId(openId === note.mistakeNoteId ? null : note.mistakeNoteId)}
                  />
                ))}
              </ul>
              <Pager page={page} pageCount={Math.ceil(filtered.length / LIST_PAGE_SIZE)} onChange={changePage} />
            </>
          )}
        </>
      )}
    </div>
  )
}
