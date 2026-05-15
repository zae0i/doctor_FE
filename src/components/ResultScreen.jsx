export default function ResultScreen({ result, onReset }) {
  return (
    <div className="screen result-screen">
      <div className="result-header">
        <span className="result-badge">✅ 진료 완료</span>
        <h2 className="result-title">오늘 진료 요약</h2>
      </div>

      {result.summary && (
        <div className="summary-chip">{result.summary}</div>
      )}

      <div className="card card-main">
        <div className="card-title">
          <span>📋</span> 선생님 말씀 (쉬운 말)
        </div>
        <p className="card-text">{result.simplified}</p>
      </div>

      {result.medication && (
        <div className="card card-med">
          <div className="card-title">
            <span>💊</span> 약 복용 방법
          </div>
          <p className="card-text">{result.medication}</p>
        </div>
      )}

      {result.nextVisit && (
        <div className="card card-visit">
          <div className="card-title">
            <span>📅</span> 다음 진료
          </div>
          <p className="card-text">{result.nextVisit}</p>
        </div>
      )}

      {result.caution && (
        <div className="card card-caution">
          <div className="card-title">
            <span>⚠️</span> 주의사항
          </div>
          <p className="card-text">{result.caution}</p>
        </div>
      )}

      <button className="btn btn-secondary" onClick={onReset} style={{ marginTop: 8 }}>
        처음으로 돌아가기
      </button>
    </div>
  )
}
