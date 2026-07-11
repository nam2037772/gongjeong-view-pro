import { useState, useRef, useEffect } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import type { ConstructionStage, RenderPreset } from './types'
import { STAGE_LABELS, NEXT_STAGE_LABELS } from './types'
import { getMockImages, MOCK_IMAGES } from './data/mockData'
import { CanvasMarkup } from './components/CanvasMarkup'
import type { MarkupBox } from './components/CanvasMarkup'
import './App.css'

interface UploadedAsset {
  id: string
  name: string
  category: 'plan' | 'elevation' | 'section' | 'general'
  dataUrl: string
  ratio: number
}

function App() {
  // 1. 상태 정의
  const [projectName, setProjectName] = useState<string>('제주 아라 주택 신축공사')
  const [currentStage, setCurrentStage] = useState<ConstructionStage>('foundation')
  const [targetDate, setTargetDate] = useState<string>('2026-08-15')
  const [preset, setPreset] = useState<RenderPreset>('sketch')
  
  // 업로드된 다중 자산 목록 및 대표 도면 선택 상태
  const [uploadedAssets, setUploadedAssets] = useState<UploadedAsset[]>([])
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null)

  // 수동 영역 마킹 상태
  const [currentBox, setCurrentBox] = useState<MarkupBox | null>(null)
  const [nextBox, setNextBox] = useState<MarkupBox | null>(null)

  // 생성 완료 상태 및 로딩 제어
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [showReport, setShowReport] = useState<boolean>(false)
  
  const [reportData, setReportData] = useState<{
    projectName: string
    currentStage: ConstructionStage
    targetDate: string
    currentUrl: string
    targetUrl: string
    // 실제 도면 및 마킹 정보
    hasActualDrawing: boolean
    drawingUrl: string | null
    drawingRatio: number | null
    currentBox: MarkupBox | null
    nextBox: MarkupBox | null
  } | null>(null)

  // 파일 인풋 참조
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 2. 대표 도면 자동 선택 보조 로직
  useEffect(() => {
    if (uploadedAssets.length > 0 && !selectedAssetId) {
      // 업로드 시 첫 번째 파일을 자동으로 대표 도면으로 설정
      setSelectedAssetId(uploadedAssets[0].id)
    }
  }, [uploadedAssets, selectedAssetId])

  // 3. 도면 파일 자동 분류 핸들러 (Mock AI)
  const classifyFile = (fileName: string): 'plan' | 'elevation' | 'section' | 'general' => {
    const lowerName = fileName.toLowerCase()
    if (lowerName.includes('plan') || lowerName.includes('평면')) return 'plan'
    if (lowerName.includes('elevation') || lowerName.includes('facade') || lowerName.includes('입면') || lowerName.includes('외관')) return 'elevation'
    if (lowerName.includes('section') || lowerName.includes('단면')) return 'section'
    return 'general'
  }

  const handleFiles = (files: FileList) => {
    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string
        const category = classifyFile(file.name)
        
        const imgObj = new Image()
        imgObj.onload = () => {
          const ratio = imgObj.naturalWidth / imgObj.naturalHeight
          const newAsset: UploadedAsset = {
            id: crypto.randomUUID(),
            name: file.name,
            category,
            dataUrl,
            ratio
          }
          setUploadedAssets((prev) => [...prev, newAsset])
        }
        imgObj.onerror = () => {
          const newAsset: UploadedAsset = {
            id: crypto.randomUUID(),
            name: file.name,
            category,
            dataUrl,
            ratio: 4 / 3
          }
          setUploadedAssets((prev) => [...prev, newAsset])
        }
        imgObj.src = dataUrl
      }
      reader.readAsDataURL(file)
    })
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files)
    }
  }

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files)
    }
  }

  const removeAsset = (id: string) => {
    setUploadedAssets((prev) => prev.filter((asset) => asset.id !== id))
    if (selectedAssetId === id) {
      setSelectedAssetId(null)
      setCurrentBox(null)
      setNextBox(null)
    }
  }

  // 4. 생성하기 로직
  const handleGenerate = () => {
    if (!projectName.trim()) {
      alert('현장명을 입력해 주세요.')
      return
    }

    setIsLoading(true)

    // AI 이미지 생성 딜레이 모사 (800ms)
    setTimeout(() => {
      const selectedAsset = uploadedAssets.find((a) => a.id === selectedAssetId)
      const hasActualDrawing = !!selectedAsset
      
      const { currentUrl, targetUrl } = getMockImages(currentStage)

      setReportData({
        projectName,
        currentStage,
        targetDate,
        currentUrl,
        targetUrl,
        hasActualDrawing,
        drawingUrl: selectedAsset ? selectedAsset.dataUrl : null,
        drawingRatio: selectedAsset ? selectedAsset.ratio : null,
        currentBox,
        nextBox
      })

      setIsLoading(false)
      setShowReport(true)
    }, 800)
  }

  const handleReset = () => {
    setShowReport(false)
    setReportData(null)
    setUploadedAssets([])
    setSelectedAssetId(null)
    setCurrentBox(null)
    setNextBox(null)
  }

  const handlePrint = () => {
    window.print()
  }

  // 자산 범주에 따른 한글 표시용
  const getCategoryLabel = (category: string) => {
    if (category === 'plan') return '평면도 (Plan)'
    if (category === 'elevation') return '입면도 (Elevation)'
    if (category === 'section') return '단면도 (Section)'
    return '기타 자산 (Asset)'
  }

  // 대표 도면 리소스 조회
  const activeAsset = uploadedAssets.find((a) => a.id === selectedAssetId)

  return (
    <div className="mds-container">
      {/* 1. 상단 바 */}
      <header className="mds-header no-print">
        <div className="mds-header__brand">
          <div className="mds-logo">🛠️</div>
          <h1 className="mds-title">공정뷰 Pro</h1>
          <span className="mds-badge">MVP V1.2</span>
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

            {/* 범용 도면/파일 다중 업로드 드롭존 */}
            <div className="mds-field">
              <label>현장 도면 및 사진 업로드 (PNG, JPG)</label>
              <div 
                className="mds-dropzone mds-dropzone--multiple"
                id="asset-upload"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="image/*"
                  multiple
                  style={{ display: 'none' }}
                />
                <span>📂 도면/파일 끌어다 놓기 (다중 선택 가능)</span>
              </div>

              {/* 업로드된 파일 리스트 */}
              {uploadedAssets.length > 0 && (
                <div className="mds-asset-list" id="uploaded-asset-list">
                  {uploadedAssets.map((asset) => (
                    <div 
                      key={asset.id} 
                      className={`mds-asset-item ${selectedAssetId === asset.id ? 'is-selected' : ''}`}
                      onClick={() => setSelectedAssetId(asset.id)}
                    >
                      <div className="mds-asset-info">
                        <span className={`mds-file-badge mds-file-badge--${asset.category}`}>
                          {getCategoryLabel(asset.category)}
                        </span>
                        <span className="mds-file-name" title={asset.name}>{asset.name}</span>
                      </div>
                      <div className="mds-asset-actions">
                        {selectedAssetId === asset.id ? (
                          <span className="mds-badge-selected">★ 대표</span>
                        ) : (
                          <span className="mds-badge-select-guide">선택</span>
                        )}
                        <button 
                          className="mds-btn-clear" 
                          onClick={(e) => { e.stopPropagation(); removeAsset(asset.id); }}
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 수동 마킹 영역 에디터 (대표 도면이 선택되었을 때만 노출) */}
            {activeAsset && (
              <div className="mds-field">
                <label>대표 도면 공정 마킹 도구</label>
                <CanvasMarkup 
                  imageUrl={activeAsset.dataUrl}
                  currentBox={currentBox}
                  nextBox={nextBox}
                  onUpdateBoxes={(cur, nxt) => {
                    setCurrentBox(cur)
                    setNextBox(nxt)
                  }}
                />
              </div>
            )}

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

            <button
              className="mds-btn mds-btn--primary mds-btn--large mds-btn--block"
              id="generate-btn"
              onClick={handleGenerate}
              disabled={isLoading}
            >
              {isLoading ? '⏳ 공정 보고서 생성 중...' : '✨ 도면 기반 공정 보고서 생성'}
            </button>
          </section>
        </aside>

        {/* 3. 우측 결과 / 회의 자료 보고서 영역 */}
        <section className="mds-content">
          {isLoading && (
            <div className="mds-loading-overlay">
              <div className="mds-spinner"></div>
              <p>도면에 마킹 영역을 동기화하여 설명 보고서를 빌드하는 중입니다...</p>
            </div>
          )}

          {!showReport ? (
            /* 생성 전 화면 개선: 흐릿한 예시 보고서 프리뷰 및 가이드 오버레이 */
            <div className="mds-report-sample-container" id="sample-container">
              <div className="mds-report-sample-overlay no-print">
                <div className="mds-report-sample-overlay__card">
                  <div className="icon">📐</div>
                  <h3>도면 드롭 후 생성하기를 눌러주세요</h3>
                  <p>도면을 등록하고 <b>[마킹 영역 지정]</b>을 완료한 뒤 생성을 누르면,<br />아래 예시와 같은 도면 기반 회의 보고서가 완성됩니다.</p>
                </div>
              </div>
              
              {/* 반투명 예시 보고서 시트 */}
              <article className="mds-report-sheet mds-report-sheet--sample" id="sample-report-sheet">
                <header className="mds-report-header">
                  <div className="mds-report-header__main">
                    <h2>도면 기반 공정 보고서 (예시)</h2>
                    <p className="mds-report-subtitle">건축주 및 발주처 의사결정 회의 설명 자료</p>
                  </div>
                  <div className="mds-report-meta">
                    <div className="mds-meta-item">
                      <span className="label">현 장 명 :</span>
                      <span className="value">서귀포 단독주택 신축공사 (예시)</span>
                    </div>
                    <div className="mds-meta-item">
                      <span className="label">작성기준일 :</span>
                      <span className="value">2026-07-11</span>
                    </div>
                    <div className="mds-meta-item">
                      <span className="label">공정예상일 :</span>
                      <span className="value">2026-08-15</span>
                    </div>
                  </div>
                </header>

                <div className="mds-report-grid">
                  <div className="mds-report-card">
                    <div className="mds-report-card__label">① 현재 단계 현황 (예시)</div>
                    <div className="mds-report-card__media">
                      <img src={MOCK_IMAGES.frame} alt="현재 골조 예시" />
                    </div>
                    <div className="mds-report-card__content">
                      <h4>공정 상태: <span className="highlight">골조 공사</span></h4>
                      <p className="description">
                        사용자가 등록한 도면과 선택한 공정 정보를 기준으로 작성한 시각화입니다.
                      </p>
                    </div>
                  </div>

                  <div className="mds-report-card">
                    <div className="mds-report-card__label">② 예상일 기준 예측 현황 (예시)</div>
                    <div className="mds-report-card__media">
                      <img src={MOCK_IMAGES.finishing} alt="예상 마감 예시" />
                    </div>
                    <div className="mds-report-card__content">
                      <h4>다음 예정 공정: <span className="highlight highlight--blue">마감 공사</span></h4>
                      <p className="description">
                        사용자가 등록한 도면과 선택한 공정 정보를 기준으로 작성한 시각화입니다.
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          ) : (
            /* 실제 생성 완료된 A4 보고서 시트 */
            <article className="mds-report-sheet" id="report-sheet">
              <header className="mds-report-header">
                <div className="mds-report-header__main">
                  <h2>도면 기반 공정 보고서</h2>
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

              <div className="mds-report-grid">
                {/* ① 현재 상태 (실제 도면 + 현재 공정 오버레이) */}
                <div className="mds-report-card">
                  <div className="mds-report-card__label">① 현재 단계 현황</div>
                  <div className="mds-report-card__media mds-report-card__media--actual">
                    {reportData?.hasActualDrawing && reportData?.drawingUrl ? (
                      <div className="mds-report-media-wrapper" style={{ aspectRatio: reportData.drawingRatio || 4/3 }}>
                        <img src={reportData.drawingUrl} alt="현재 단계 조감도" />
                        {reportData.currentBox && (
                          <div 
                            className="mds-report-highlight-overlay mds-report-highlight-overlay--current"
                            style={{
                              left: `${reportData.currentBox.x}%`,
                              top: `${reportData.currentBox.y}%`,
                              width: `${reportData.currentBox.w}%`,
                              height: `${reportData.currentBox.h}%`
                            }}
                          >
                            <span className="overlay-badge">현재 공정</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      reportData?.currentUrl && <img src={reportData.currentUrl} alt="현재 단계 조감도" />
                    )}
                  </div>
                  <div className="mds-report-card__content">
                    <h4>공정 상태: <span className="highlight">{STAGE_LABELS[reportData?.currentStage || 'foundation']}</span></h4>
                    <p className="description">
                      사용자가 등록한 도면과 선택한 공정 정보를 기준으로 작성한 시각화입니다.
                    </p>
                  </div>
                </div>

                {/* ② 예상일 기준 상태 (실제 도면 + 다음 공정 오버레이) */}
                <div className="mds-report-card">
                  <div className="mds-report-card__label">② 예상일 기준 ({reportData?.targetDate}) 예측 현황</div>
                  <div className="mds-report-card__media mds-report-card__media--actual">
                    {reportData?.hasActualDrawing && reportData?.drawingUrl ? (
                      <div className="mds-report-media-wrapper" style={{ aspectRatio: reportData.drawingRatio || 4/3 }}>
                        <img src={reportData.drawingUrl} alt="예상일 조감도" />
                        {reportData.nextBox && (
                          <div 
                            className="mds-report-highlight-overlay mds-report-highlight-overlay--next"
                            style={{
                              left: `${reportData.nextBox.x}%`,
                              top: `${reportData.nextBox.y}%`,
                              width: `${reportData.nextBox.w}%`,
                              height: `${reportData.nextBox.h}%`
                            }}
                          >
                            <span className="overlay-badge">다음 공정</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      reportData?.targetUrl && <img src={reportData.targetUrl} alt="예상일 조감도" />
                    )}
                  </div>
                  <div className="mds-report-card__content">
                    <h4>다음 예정 공정: <span className="highlight highlight--blue">{NEXT_STAGE_LABELS[reportData?.currentStage || 'foundation']}</span></h4>
                    <p className="description">
                      사용자가 등록한 도면과 선택한 공정 정보를 기준으로 작성한 시각화입니다.
                    </p>
                  </div>
                </div>
              </div>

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
