import { useState, useRef, useEffect } from 'react'
import type { DragEvent, ClipboardEvent } from 'react'
import type { ConstructionStage } from './types'
import { STAGE_LABELS } from './types'
import { MOCK_IMAGES } from './data/mockData'
import './App.css'

// 정직한 이미지 로딩 메시지 목록
const LOADING_MESSAGES = [
  '도면의 형태를 읽고 있습니다',
  '건물 높이와 외관을 정리하고 있습니다',
  '현재 공정을 시각화하고 있습니다',
  '예상 공정을 시각화하고 있습니다',
  '이미지를 마무리하고 있습니다'
]

function App() {
  // 1. 입력 도면 상태
  const [floorPlanUrl, setFloorPlanUrl] = useState<string | null>(null)
  const [floorPlanName, setFloorPlanName] = useState<string | null>(null)
  
  const [elevationUrl, setElevationUrl] = useState<string | null>(null)
  const [elevationName, setElevationName] = useState<string | null>(null)

  // 2. 공정 단계 상태
  const [currentStage, setCurrentStage] = useState<ConstructionStage>('foundation')
  const [targetStage, setTargetStage] = useState<ConstructionStage>('first_floor')

  // 3. UI 및 진행 제어 상태
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [loadingStep, setLoadingStep] = useState<number>(0)
  const [showReport, setShowReport] = useState<boolean>(false)

  // 도면 원본 접기/펴기 상태
  const [showOriginalDrawings, setShowOriginalDrawings] = useState<boolean>(false)

  // 파일 인풋 참조
  const floorInputRef = useRef<HTMLInputElement>(null)
  const elevationInputRef = useRef<HTMLInputElement>(null)

  // 4. 로딩 텍스트 진행 타이머
  useEffect(() => {
    let timer: any
    if (isLoading) {
      setLoadingStep(0)
      const interval = 300 // 300ms 마다 메시지 전환
      const runStep = (step: number) => {
        if (step < LOADING_MESSAGES.length) {
          timer = setTimeout(() => {
            setLoadingStep(step)
            runStep(step + 1)
          }, interval)
        }
      }
      runStep(1)
    }
    return () => clearTimeout(timer)
  }, [isLoading])

  // 4-2. 실시간 최신 상태를 비동기 이벤트 핸들러에서 안전하게 참조하기 위한 Mutable Refs
  const floorPlanUrlRef = useRef<string | null>(null)
  const elevationUrlRef = useRef<string | null>(null)

  useEffect(() => {
    floorPlanUrlRef.current = floorPlanUrl
  }, [floorPlanUrl])

  useEffect(() => {
    elevationUrlRef.current = elevationUrl
  }, [elevationUrl])

  // 글로벌 붙여넣기 감지 및 자동 분기 매핑 (Ref 기반 클로저 버그 완벽 예방)
  useEffect(() => {
    const handleGlobalPaste = (e: any) => {
      if (showReport || isLoading) return
      const items = e.clipboardData?.items
      if (!items) return

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile()
          if (file) {
            e.preventDefault()
            if (!floorPlanUrlRef.current) {
              handleFloorFile(file)
            } else if (!elevationUrlRef.current) {
              handleElevationFile(file)
            }
            break
          }
        }
      }
    }

    document.addEventListener('paste', handleGlobalPaste)
    return () => {
      document.removeEventListener('paste', handleGlobalPaste)
    }
  }, [showReport, isLoading])

  // 5. 파일 처리 핸들러
  const handleFloorFile = (file: File) => {
    if (!file) return
    try {
      const reader = new FileReader()
      reader.onload = (e) => {
        if (e.target?.result) {
          setFloorPlanUrl(e.target.result as string)
          setFloorPlanName(file.name || 'floor_plan.png')
        }
      }
      reader.onerror = (err) => {
        console.error('평면도 로드 에러:', err)
      }
      reader.readAsDataURL(file)
    } catch (err) {
      console.error('평면도 FileReader 예외:', err)
    }
  }

  const handleElevationFile = (file: File) => {
    if (!file) return
    try {
      const reader = new FileReader()
      reader.onload = (e) => {
        if (e.target?.result) {
          setElevationUrl(e.target.result as string)
          setElevationName(file.name || 'elevation_plan.png')
        }
      }
      reader.onerror = (err) => {
        console.error('입면도 로드 에러:', err)
      }
      reader.readAsDataURL(file)
    } catch (err) {
      console.error('입면도 FileReader 예외:', err)
    }
  }

  const handleFloorDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFloorFile(e.dataTransfer.files[0])
    }
  }

  const handleElevationDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleElevationFile(e.dataTransfer.files[0])
    }
  }

  const handleFloorPaste = (e: ClipboardEvent<HTMLDivElement>) => {
    if (e.clipboardData.files && e.clipboardData.files.length > 0) {
      e.preventDefault()
      e.stopPropagation()
      handleFloorFile(e.clipboardData.files[0])
    }
  }

  const handleElevationPaste = (e: ClipboardEvent<HTMLDivElement>) => {
    if (e.clipboardData.files && e.clipboardData.files.length > 0) {
      e.preventDefault()
      e.stopPropagation()
      handleElevationFile(e.clipboardData.files[0])
    }
  }

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
  }

  // 6. 생성 및 초기화
  const handleGenerate = () => {
    setIsLoading(true)
    // 총 1500ms 대기 후 렌더링 완료
    setTimeout(() => {
      setIsLoading(false)
      setShowReport(true)
    }, 1500)
  }

  const handleReset = () => {
    setShowReport(false)
    setFloorPlanUrl(null)
    setFloorPlanName(null)
    setElevationUrl(null)
    setElevationName(null)
    setCurrentStage('foundation')
    setTargetStage('first_floor')
    setShowOriginalDrawings(false)
  }

  const handlePrint = () => {
    window.print()
  }

  // 공정 단계 리스트
  const stages: ConstructionStage[] = [
    'excavation',
    'foundation',
    'underground',
    'first_floor',
    'full_frame',
    'exterior',
    'interior',
    'completion'
  ]

  return (
    <div className="mds-container">
      {/* 1. 상단 바 */}
      <header className="mds-header no-print">
        <div className="mds-header__brand">
          <div className="mds-logo">📐</div>
          <h1 className="mds-title">공정뷰 Pro</h1>
          <span className="mds-badge">MVP V1.3</span>
        </div>
        <div className="mds-header__actions">
          {showReport && (
            <>
              <button className="mds-btn mds-btn--secondary" onClick={handleReset}>
                초기화
              </button>
              <button className="mds-btn mds-btn--primary" id="print-report-btn" onClick={handlePrint}>
                🖨️ 인쇄 / PDF 출력
              </button>
            </>
          )}
        </div>
      </header>

      <main className="mds-main-layout">
        {!showReport ? (
          /* ==========================================
             [입력 화면] - 건축 프레젠테이션 보드 질감의 세련된 집중형 카드
             ========================================== */
          <section className="mds-input-container no-print">
            <div className="mds-card mds-card--center">
              <h2 className="mds-card-title mds-card-title--center">도면 기반 공정 시각화</h2>

              {/* 도면 업로드 영역 (평면/입면 이원화) */}
              <div className="mds-upload-grid">
                {/* 1) 평면도 업로드 */}
                <div className="mds-field">
                  <label className="mds-field-label">평면도 업로드 (Floor Plan)</label>
                  <div 
                    className={`mds-dropzone mds-dropzone--v13 ${floorPlanUrl ? 'is-uploaded' : ''}`}
                    id="floor-plan-upload"
                    tabIndex={0}
                    onPaste={handleFloorPaste}
                    onDragOver={handleDragOver}
                    onDrop={handleFloorDrop}
                    onClick={(e) => {
                      if (floorPlanUrl) return;
                      if (e.target !== floorInputRef.current) {
                        floorInputRef.current?.click()
                      }
                    }}
                  >
                    <input 
                      type="file" 
                      ref={floorInputRef}
                      onChange={(e) => {
                        if (e.target.files && e.target.files.length > 0) {
                          handleFloorFile(e.target.files[0])
                          e.target.value = ""
                        }
                      }}
                      accept="image/*"
                      style={{ opacity: 0, position: 'absolute', width: '1px', height: '1px', zIndex: -1 }}
                    />
                    {floorPlanUrl ? (
                      <div className="mds-upload-status">
                        <span className="icon">🟢</span>
                        <span className="filename" title={floorPlanName || ''}>{floorPlanName}</span>
                        <button 
                          className="btn-remove" 
                          onClick={(e) => { e.stopPropagation(); setFloorPlanUrl(null); setFloorPlanName(null); }}
                        >
                          지우기
                        </button>
                      </div>
                    ) : (
                      <div className="mds-upload-prompt">
                        <span className="icon">📁</span>
                        <span>평면도 선택 또는 드래그</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* 2) 입면도 업로드 */}
                <div className="mds-field">
                  <label className="mds-field-label">입면도 업로드 (Elevation)</label>
                  <div 
                    className={`mds-dropzone mds-dropzone--v13 ${elevationUrl ? 'is-uploaded' : ''}`}
                    id="elevation-upload"
                    tabIndex={0}
                    onPaste={handleElevationPaste}
                    onDragOver={handleDragOver}
                    onDrop={handleElevationDrop}
                    onClick={(e) => {
                      if (elevationUrl) return;
                      if (e.target !== elevationInputRef.current) {
                        elevationInputRef.current?.click()
                      }
                    }}
                  >
                    <input 
                      type="file" 
                      ref={elevationInputRef}
                      onChange={(e) => {
                        if (e.target.files && e.target.files.length > 0) {
                          handleElevationFile(e.target.files[0])
                          e.target.value = ""
                        }
                      }}
                      accept="image/*"
                      style={{ opacity: 0, position: 'absolute', width: '1px', height: '1px', zIndex: -1 }}
                    />
                    {elevationUrl ? (
                      <div className="mds-upload-status">
                        <span className="icon">🟢</span>
                        <span className="filename" title={elevationName || ''}>{elevationName}</span>
                        <button 
                          className="btn-remove" 
                          onClick={(e) => { e.stopPropagation(); setElevationUrl(null); setElevationName(null); }}
                        >
                          지우기
                        </button>
                      </div>
                    ) : (
                      <div className="mds-upload-prompt">
                        <span className="icon">📁</span>
                        <span>입면도 선택 또는 드래그</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 3) 현재 공정 단계 선택 */}
              <div className="mds-field">
                <label className="mds-field-label">현재 공정 단계</label>
                <div className="mds-stage-grid">
                  {stages.map((stage) => (
                    <button
                      key={`cur-${stage}`}
                      type="button"
                      className={`mds-stage-selector-btn ${currentStage === stage ? 'is-active' : ''}`}
                      onClick={() => setCurrentStage(stage)}
                    >
                      {STAGE_LABELS[stage]}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4) 예상 공정 단계 선택 */}
              <div className="mds-field">
                <label className="mds-field-label">다음 단계 예상 공정</label>
                <div className="mds-stage-grid">
                  {stages.map((stage) => (
                    <button
                      key={`tar-${stage}`}
                      type="button"
                      className={`mds-stage-selector-btn mds-stage-selector-btn--blue ${targetStage === stage ? 'is-active' : ''}`}
                      onClick={() => setTargetStage(stage)}
                    >
                      {STAGE_LABELS[stage]}
                    </button>
                  ))}
                </div>
              </div>

              {/* 조감도 생성 실행 버튼 */}
              <button 
                className="mds-btn mds-btn--primary mds-btn--large mds-btn--block"
                id="generate-btn"
                onClick={handleGenerate}
                disabled={isLoading}
              >
                {isLoading ? '⏳ 도면 변역 가동 중...' : '📐 조감도 이미지 번역하기'}
              </button>
            </div>
          </section>
        ) : (
          /* ==========================================
             [결과 화면] - 대형 조감도 2열 비교가 주인공인 쇼룸 극장 모드
             ========================================== */
          <div className="mds-result-showroom" id="report-sheet">
            <header className="mds-showroom-header">
              <h2>도면 기반 공정 시각화 결과</h2>
              <p className="mds-showroom-subtitle">사용자가 등록한 도면과 공정 단계를 기준으로 번역된 대형 이미지입니다.</p>
            </header>

            {/* 화면의 80% 이상을 점유하는 2열 대형 조감도 영역 */}
            <div className="mds-showroom-grid">
              {/* ① 현재 공정 모습 */}
              <div className="mds-showroom-card">
                <div className="mds-showroom-card__label">현재 공정 모습 ({STAGE_LABELS[currentStage]})</div>
                <div className="mds-showroom-card__media">
                  {/* 선택한 현재 공정에 대응되는 펜 스케치 풍 mock 조감 이미지 노출 */}
                  <img src={MOCK_IMAGES[currentStage]} alt="현재 공정 조감도" />
                </div>
              </div>

              {/* ② 다음 단계 예상 */}
              <div className="mds-showroom-card">
                <div className="mds-showroom-card__label">다음 단계 예상 ({STAGE_LABELS[targetStage]})</div>
                <div className="mds-showroom-card__media">
                  {/* 선택한 예상 공정에 대응되는 펜 스케치 풍 mock 조감 이미지 노출 */}
                  <img src={MOCK_IMAGES[targetStage]} alt="예상 단계 조감도" />
                </div>
              </div>
            </div>

            {/* 하단 서명란 (A4 인쇄 호환) */}
            <div className="mds-showroom-footer">
              <p>본 이미지는 도면 기반의 시각적 공정 설명 자료이며, 실제 시공 결과와는 다소 차이가 있을 수 있습니다.</p>
              <div className="mds-showroom-sign-wrap">
                <div className="sign-box">
                  <span>작성자(시공사)</span>
                  <div className="sign-line"></div>
                </div>
                <div className="sign-box">
                  <span>확인자(건축주)</span>
                  <div className="sign-line"></div>
                </div>
              </div>
            </div>

            {/* 원본 도면 접이식 토글 패널 (조연 역할화) */}
            <div className="mds-collapsible-drawings no-print">
              <button 
                type="button"
                className="mds-collapse-trigger"
                onClick={() => setShowOriginalDrawings(!showOriginalDrawings)}
              >
                {showOriginalDrawings ? '▲ 업로드 도면 원본 접기' : '▼ 업로드 도면 원본 보기'}
              </button>
              
              {showOriginalDrawings && (
                <div className="mds-collapse-content" id="original-drawings-panel">
                  <div className="drawing-preview-box">
                    <div className="box-title">평면도 원본</div>
                    <div className="box-img-wrap">
                      {floorPlanUrl ? (
                        <img src={floorPlanUrl} alt="평면도 원본" />
                      ) : (
                        <div className="no-img-placeholder">평면도 업로드 없음</div>
                      )}
                    </div>
                  </div>
                  <div className="drawing-preview-box">
                    <div className="box-title">입면도 원본</div>
                    <div className="box-img-wrap">
                      {elevationUrl ? (
                        <img src={elevationUrl} alt="입면도 원본" />
                      ) : (
                        <div className="no-img-placeholder">입면도 업로드 없음</div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 정직하고 솔직한 생성 과정 로딩 오버레이 */}
        {isLoading && (
          <div className="mds-loading-overlay">
            <div className="mds-spinner"></div>
            <div className="mds-loading-status-wrap">
              <p className="mds-loading-msg">{LOADING_MESSAGES[loadingStep]}</p>
              <div className="mds-loading-steps">
                {LOADING_MESSAGES.map((_, idx) => (
                  <span 
                    key={`step-${idx}`} 
                    className={`step-dot ${idx <= loadingStep ? 'is-active' : ''}`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
