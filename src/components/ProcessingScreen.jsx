export default function ProcessingScreen() {
  return (
    <div className="screen processing-screen">
      <div className="spinner-container">
        <div className="spinner-ring" />
        <span className="spinner-icon">🤖</span>
      </div>

      <h2 className="processing-title">정리하고 있어요</h2>

      <p className="processing-sub">
        의사 선생님 말씀을<br />쉬운 말로 바꾸고 있습니다
      </p>

      <div className="processing-dots">
        <span />
        <span />
        <span />
      </div>
    </div>
  )
}
