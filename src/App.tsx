import { useState, useRef } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import type { ConstructionStage, RenderPreset } from './types'
import { STAGE_LABELS, NEXT_STAGE_LABELS } from './types'
import { getMockImages } from './data/mockData'
import './App.css'

function App() {
  // 1. 상태 정의
  const [projectName, setProjectName] = useState<string>('제주 아라 주택 신축공사')
  const [currentStage, setCurrentStage] = useState<ConstructionStage>('foundation')
  const [targetDate, setTargetDate] = useState<string>('2026-08-15')
  const [preset, setPreset] = useState<RenderPreset>('sketch')
  const [isMockMode, setIsMockMode] = useState<boolean>(true)
  
  // 도면 이미지 바이너리 저장 상태
  const [planImage, setPlanImage] = useState<string | null>(null)
  const [elevationImage, setElevationImage] = useState<string | null>(null)
  const [sectionImage, setSectionImage] = useState<string | null>(null)

  // 생성 완료 상태 및 로딩 제어
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [showReport, setShowReport] = useState<boolean>(false)
  const [reportData, setReportData] = useState<{
    projectName: string
    currentStage: ConstructionStage
    targetDate: string
    currentUrl: string
    targetUrl: string
  } | null>(null)

  // 파일 인풋 참조
  const planInputRef = useRef<HTMLInputElement>(null)
  const elevationInputRef = useRef<HTMLInputElement>(null)
  const sectionInputRef = useRef<HTMLInputElement>(null)

  // 2. 파일 핸들링 로직
  const processFile = (file: File, type: 'plan' | 'elevation' | 'section') => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      if (type === 'plan') setPlanImage(result)
      if (type === 'elevation') setElevationImage(result)
      if (type === 'section') setSectionImage(result)
    }
    reader.readAsDataURL(file)
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>, type: 'plan' | 'elevation' | 'section') => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0], type)
    }
  }

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>, type: 'plan' | 'elevation' | 'section') => {
    e.preventDefault()
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0], type)
    }
  }

  const triggerInput = (type: 'plan' | 'elevation' | 'section') => {
    if (type === 'plan') planInputRef.current?.click()
    if (type === 'elevation') elevationInputRef.current?.click()
    if (type === 'section') sectionInputRef.current?.click()
  }

  // 3. 생성하기 로직
  const handleGenerate = () => {
    if (!projectName.trim()) {
      alert('현장명을 입력해 주세요.')
      return
    }

    setIsLoading(true)

    // AI 이미지 생성 딜레이 모사 (800ms)
    setTimeout(() => {
      // Mock 이미지 매칭
      const { currentUrl, targetUrl } = getMockImages(currentStage)

      setReportData({
        projectName,
        currentStage,
        targetDate,
        currentUrl,
        targetUrl
      })

      setIsLoading(false)
      setShowReport(true)
    }, 800)
  }

  const handleReset = () => {
    setShowReport(false)
    setReportData(null)
  }

  // 4. PDF 인쇄 보고서화
  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="mds-container">
      {/* 1. 상단 바 */}
      <header className="mds-header no-print">
        <div className="mds-header__brand">
          <div className="mds-logo">🛠️</div>
          <h1 className="mds-title">공정뷰 Pro</h1>
          <span className="mds-badge">MVP V1</span>
        </div>
        <div className="mds-header__actions">
          {showReport && (
            <>
              <button className="mds-btn mds-btn--secondary" onClick={handleReset}>
                초기화
              </button>
              <button className="mds-btn mds-btn--primary" id="print-report-btn" onClick={handlePrint}>
                🖨️ PDF 보고서 출력
              </button>
            </>
          )}
        </div>
      </header>

      <main className="mds-main-layout">
        {/* 2. 좌측 컨트롤 영역 */}
        <aside className="mds-sidebar no-print">
          <section className="mds-card mds-card--control">
            <h2 className="mds-card-title">현장 설정</h2>

            <div className="mds-field">
              <label htmlFor="site-name">현장명</label>
              <input
                id="site-name"
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="예: 제주 아라 주택 신축공사"
              />
            </div>

            {/* 도면 파일 업로드 드롭존 그룹 */}
            <div className="mds-field">
              <label>도면 업로드</label>
              
              {/* 평면도 */}
              <div 
                className={`mds-dropzone ${planImage ? 'is-active' : ''}`}
                id="plan-upload"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, 'plan')}
                onClick={() => triggerInput('plan')}
              >
                <input 
                  type="file" 
                  ref={planInputRef} 
                  onChange={(e) => handleFileChange(e, 'plan')} 
                  accept="image/*"
                  style={{ display: 'none' }}
                />
                {planImage ? (
                  <div className="mds-dropzone__preview">
                    <span>📄 평면도 등록됨</span>
                    <button className="mds-btn-clear" onClick={(e) => { e.stopPropagation(); setPlanImage(null); }}>×</button>
                  </div>
                ) : (
                  <span>📂 평면도 업로드 (Drag & Drop)</span>
                )}
              </div>

              {/* 입면도 */}
              <div 
                className={`mds-dropzone ${elevationImage ? 'is-active' : ''}`}
                id="elevation-upload"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, 'elevation')}
                onClick={() => triggerInput('elevation')}
              >
                <input 
                  type="file" 
                  ref={elevationInputRef} 
                  onChange={(e) => handleFileChange(e, 'elevation')} 
                  accept="image/*"
                  style={{ display: 'none' }}
                />
                {elevationImage ? (
                  <div className="mds-dropzone__preview">
                    <span>📄 입면도 등록됨</span>
                    <button className="mds-btn-clear" onClick={(e) => { e.stopPropagation(); setElevationImage(null); }}>×</button>
                  </div>
                ) : (
                  <span>📂 입면도 업로드 (Drag & Drop)</span>
                )}
              </div>

              {/* 단면도 (선택) */}
              <div 
                className={`mds-dropzone ${sectionImage ? 'is-active' : ''}`}
                id="section-upload"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, 'section')}
                onClick={() => triggerInput('section')}
              >
                <input 
                  type="file" 
                  ref={sectionInputRef} 
                  onChange={(e) => handleFileChange(e, 'section')} 
                  accept="image/*"
                  style={{ display: 'none' }}
                />
                {sectionImage ? (
                  <div className="mds-dropzone__preview">
                    <span>📄 단면도 등록됨</span>
                    <button className="mds-btn-clear" onClick={(e) => { e.stopPropagation(); setSectionImage(null); }}>×</button>
                  </div>
                ) : (
                  <span>📂 (선택) 단면도 업로드</span>
                )}
              </div>
            </div>

            {/* 현재 공정 선택 */}
            <div className="mds-field">
              <label>현재 공종 상태</label>
              <div className="mds-stage-selector">
                {(['foundation', 'frame', 'finishing', 'completion'] as ConstructionStage[]).map((stage) => (
                  <button
                    key={stage}
                    type="button"
                    className={`mds-stage-btn ${currentStage === stage ? 'is-active' : ''}`}
                    onClick={() => setCurrentStage(stage)}
                  >
                    {STAGE_LABELS[stage]}
                  </button>
                ))}
              </div>
            </div>

            {/* 예상 기준일 선택 */}
            <div className="mds-field">
              <label htmlFor="target-date">예상일 기준</label>
              <input
                id="target-date"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
              />
            </div>

            {/* 스타일 프리셋 선택 */}
            <div className="mds-field">
              <label>조감 스타일 프리셋</label>
              <select value={preset} onChange={(e) => setPreset(e.target.value as RenderPreset)}>
                <option value="sketch">연필 펜 스케치 (Sketch)</option>
                <option value="white-mass">화이트 석고 매스 (White Mass)</option>
                <option value="concept">풍경식 개념 조감도 (Concept)</option>
              </select>
            </div>

            {/* AI 기동 모드 */}
            <div className="mds-field mds-field--checkbox">
              <label>
                <input 
                  type="checkbox" 
                  checked={isMockMode} 
                  onChange={(e) => setIsMockMode(e.target.checked)} 
                />
                AI 시뮬레이션 모드 (API 키 없이 즉시 생성)
              </label>
            </div>

            <button
              className="mds-btn mds-btn--primary mds-btn--large mds-btn--block"
              id="generate-btn"
              onClick={handleGenerate}
              disabled={isLoading}
            >
              {isLoading ? '⏳ 공정 이미지 생성 중...' : '✨ 공정 예측 이미지 생성'}
            </button>
          </section>
        </aside>

        {/* 3. 우측 결과 / 회의 자료 보고서 영역 */}
        <section className="mds-content">
          {isLoading && (
            <div className="mds-loading-overlay">
              <div className="mds-spinner"></div>
              <p>도면을 다차원 스케치 조감 이미지로 분석·생성하는 중입니다...</p>
            </div>
          )}

          {!showReport ? (
            <div className="mds-empty-state no-print">
              <div className="mds-empty-state__icon">📐</div>
              <h3>도면 기반 시각적 공정뷰</h3>
              <p>좌측 현장 정보와 도면을 등록한 뒤 생성 버튼을 누르면,<br />회의 보고용 예상 조감도가 즉시 빌드됩니다.</p>
            </div>
          ) : (
            <article className="mds-report-sheet" id="report-sheet">
              {/* 회의록 상단 타이틀 구조 */}
              <header className="mds-report-header">
                <div className="mds-report-header__main">
                  <h2>현장 공정 예측 보고서</h2>
                  <p className="mds-report-subtitle">건축주 및 발주처 의사결정 회의 설명 자료</p>
                </div>
                <div className="mds-report-meta">
                  <div className="mds-meta-item">
                    <span className="label">현 장 명 :</span>
                    <span className="value">{reportData?.projectName}</span>
                  </div>
                  <div className="mds-meta-item">
                    <span className="label">작성기준일 :</span>
                    <span className="value">{new Date().toISOString().slice(0, 10)}</span>
                  </div>
                  <div className="mds-meta-item">
                    <span className="label">공정예상일 :</span>
                    <span className="value">{reportData?.targetDate}</span>
                  </div>
                </div>
              </header>

              {/* 현재/예상 이미지 조감도 그리드 */}
              <div className="mds-report-grid">
                {/* ① 현재 상태 */}
                <div className="mds-report-card">
                  <div className="mds-report-card__label">① 현재 단계 현황</div>
                  <div className="mds-report-card__media">
                    {reportData?.currentUrl && (
                      <img src={reportData.currentUrl} alt="현재 단계 조감도" />
                    )}
                  </div>
                  <div className="mds-report-card__content">
                    <h4>공정 상태: <span className="highlight">{STAGE_LABELS[reportData?.currentStage || 'foundation']}</span></h4>
                    <p className="description">
                      업로드된 입면도 구조 분석에 의거하여 현재 {STAGE_LABELS[reportData?.currentStage || 'foundation']} 단계의 예상 매스 스케치를 도시하였습니다.
                    </p>
                  </div>
                </div>

                {/* ② 예상일 기준 상태 */}
                <div className="mds-report-card">
                  <div className="mds-report-card__label">② 예상일 기준 ({reportData?.targetDate}) 예측 현황</div>
                  <div className="mds-report-card__media">
                    {reportData?.targetUrl && (
                      <img src={reportData.targetUrl} alt="예상일 조감도" />
                    )}
                  </div>
                  <div className="mds-report-card__content">
                    <h4>다음 예정 공정: <span className="highlight highlight--blue">{NEXT_STAGE_LABELS[reportData?.currentStage || 'foundation']}</span></h4>
                    <p className="description">
                      해당 예상일 기준일에 도달하면 골조 및 외부 구조 완료에 따른 {NEXT_STAGE_LABELS[reportData?.currentStage || 'foundation']} 작업 단계로 이행될 것임을 예측 시각화하였습니다.
                    </p>
                  </div>
                </div>
              </div>

              {/* 회의록 하단 하이드 서명/안내 란 */}
              <footer className="mds-report-footer">
                <p>본 시뮬레이션은 도면 기반의 개략적 형상 변환 이미지이며, 실제 시공 디테일 및 마감 사양과는 차이가 있을 수 있습니다.</p>
                <div className="mds-report-sign-wrap">
                  <div className="sign-box">
                    <span>작성자(감리/시공사)</span>
                    <div className="sign-line"></div>
                  </div>
                  <div className="sign-box">
                    <span>확인자(건축주/발주처)</span>
                    <div className="sign-line"></div>
                  </div>
                </div>
              </footer>
            </article>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
