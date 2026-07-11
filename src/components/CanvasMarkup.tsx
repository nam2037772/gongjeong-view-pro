import { useState, useRef } from 'react'
import type { MouseEvent } from 'react'

export interface MarkupBox {
  x: number // % 비율 (0 ~ 100)
  y: number // % 비율 (0 ~ 100)
  w: number
  h: number
}

interface CanvasMarkupProps {
  imageUrl: string
  currentBox: MarkupBox | null
  nextBox: MarkupBox | null
  onUpdateBoxes: (current: MarkupBox | null, next: MarkupBox | null) => void
}

type DrawingMode = 'current' | 'next' | 'idle'

export function CanvasMarkup({ imageUrl, currentBox, nextBox, onUpdateBoxes }: CanvasMarkupProps) {
  const [mode, setMode] = useState<DrawingMode>('current')
  const [isDrawing, setIsDrawing] = useState<boolean>(false)
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null)
  const [aspectRatio, setAspectRatio] = useState<number>(4 / 3)
  
  const containerRef = useRef<HTMLDivElement>(null)

  // 마우스 좌표를 컨테이너 대비 % 비율로 변환하는 함수
  const getRelativePercent = (e: MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return { x: 0, y: 0 }
    const rect = containerRef.current.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    return {
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y))
    }
  }

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    if (mode === 'idle') return
    setIsDrawing(true)
    const pos = getRelativePercent(e)
    setStartPos(pos)

    // 임시로 크기 0인 박스 생성
    const tempBox: MarkupBox = { x: pos.x, y: pos.y, w: 0, h: 0 }
    if (mode === 'current') {
      onUpdateBoxes(tempBox, nextBox)
    } else {
      onUpdateBoxes(currentBox, tempBox)
    }
  }

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isDrawing || !startPos) return
    const currentPos = getRelativePercent(e)
    
    // 드래그 방향에 상관없이 사각형의 양수 가로/세로 크기 계산
    const x = Math.min(startPos.x, currentPos.x)
    const y = Math.min(startPos.y, currentPos.y)
    const w = Math.abs(startPos.x - currentPos.x)
    const h = Math.abs(startPos.y - currentPos.y)

    const updatedBox: MarkupBox = { x, y, w, h }
    if (mode === 'current') {
      onUpdateBoxes(updatedBox, nextBox)
    } else {
      onUpdateBoxes(currentBox, updatedBox)
    }
  }

  const handleMouseUp = () => {
    setIsDrawing(false)
    setStartPos(null)
  }

  const clearCurrent = () => {
    onUpdateBoxes(null, nextBox)
  }

  const clearNext = () => {
    onUpdateBoxes(currentBox, null)
  }

  const clearAll = () => {
    onUpdateBoxes(null, null)
  }

  return (
    <div className="mds-markup-editor">
      {/* 마킹 제어 툴바 */}
      <div className="mds-markup-toolbar">
        <button
          type="button"
          className={`mds-toolbar-btn mds-toolbar-btn--red ${mode === 'current' ? 'is-active' : ''}`}
          onClick={() => setMode('current')}
        >
          🔴 현재 공정 영역 지정
        </button>
        <button
          type="button"
          className={`mds-toolbar-btn mds-toolbar-btn--blue ${mode === 'next' ? 'is-active' : ''}`}
          onClick={() => setMode('next')}
        >
          🔵 다음 공정 영역 지정
        </button>
        <button
          type="button"
          className="mds-toolbar-btn mds-toolbar-btn--secondary"
          onClick={clearAll}
        >
          🔄 마킹 전체 초기화
        </button>
      </div>

      <div className="mds-markup-instruction">
        {mode === 'current' && <p className="instruction-txt red">도면 위를 드래그하여 [현재 공정 영역]을 지정해 주세요.</p>}
        {mode === 'next' && <p className="instruction-txt blue">도면 위를 드래그하여 [다음 공정 영역]을 지정해 주세요.</p>}
      </div>

      {/* 마킹 드로잉 작업대 */}
      <div 
        className="mds-markup-workspace"
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        style={{ aspectRatio }}
      >
        <img 
          src={imageUrl} 
          alt="대표 도면 마킹용" 
          className="mds-markup-bg-img"
          draggable="false"
          onLoad={(e) => {
            const img = e.currentTarget
            if (img.naturalWidth && img.naturalHeight) {
              setAspectRatio(img.naturalWidth / img.naturalHeight)
            }
          }}
        />

        {/* 현재 공정 영역 오버레이 (Red Box) */}
        {currentBox && (
          <div 
            className="mds-markup-overlay-box mds-markup-overlay-box--current"
            style={{
              left: `${currentBox.x}%`,
              top: `${currentBox.y}%`,
              width: `${currentBox.w}%`,
              height: `${currentBox.h}%`
            }}
          >
            <span className="box-badge">현재 공정</span>
            <button 
              type="button"
              className="box-remove-btn" 
              onClick={(e) => { e.stopPropagation(); clearCurrent(); }}
            >
              ×
            </button>
          </div>
        )}

        {/* 다음 공정 영역 오버레이 (Blue Box) */}
        {nextBox && (
          <div 
            className="mds-markup-overlay-box mds-markup-overlay-box--next"
            style={{
              left: `${nextBox.x}%`,
              top: `${nextBox.y}%`,
              width: `${nextBox.w}%`,
              height: `${nextBox.h}%`
            }}
          >
            <span className="box-badge">다음 공정</span>
            <button 
              type="button"
              className="box-remove-btn" 
              onClick={(e) => { e.stopPropagation(); clearNext(); }}
            >
              ×
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
