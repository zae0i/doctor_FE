export default function StartScreen({ onStart }) {
  return (
    <div className="screen start-screen">
      <div className="app-logo">🏥</div>

      <div>
        <h1 className="app-title">AI 진료 도우미</h1>
        <p className="app-subtitle" style={{ marginTop: 10 }}>
          진료실에서 의사 선생님 말씀을<br />쉽게 정리해 드립니다
        </p>
      </div>

      <ul className="instruction-steps">
        <li>
          <span className="step-num">1</span>
          진료실에 들어가기 직전, 아래 버튼을 눌러주세요
        </li>
        <li>
          <span className="step-num">2</span>
          진료가 끝나면 <strong>진료 종료</strong> 버튼을 눌러주세요
        </li>
        <li>
          <span className="step-num">3</span>
          쉬운 말로 정리된 설명을 확인하세요
        </li>
      </ul>

      <button className="btn btn-primary" onClick={onStart}>
        진료 시작하기
      </button>
    </div>
  )
}
