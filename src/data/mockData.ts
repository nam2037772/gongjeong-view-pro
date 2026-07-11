import type { ConstructionStage } from '../types'

// 1. 터파기 (Excavation)
const svgExcavation = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <rect width="400" height="300" fill="%23fcfbf9"/>
  <!-- 땅 굴착면 선 -->
  <path d="M20 250 L80 250 L110 280 L290 280 L320 250 L380 250" stroke="%2357534e" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- 흙 쌓인 매스 -->
  <path d="M120 280 L130 265 L150 265 L160 280 M240 280 L250 260 L275 260 L285 280" fill="%23d6d3d1" stroke="%2378716c" stroke-width="1.5"/>
  <!-- 굴삭기 실루엣 스케치 -->
  <path d="M40 250 L50 220 L80 220 L90 250" fill="%23fef08a" stroke="%23a8a29e" stroke-width="1.5"/>
  <path d="M60 220 L70 180 L100 170 L115 195" stroke="%23a8a29e" stroke-width="1.5" fill="none"/>
  <text x="200" y="50" font-family="sans-serif" font-size="15" font-weight="bold" fill="%23292524" text-anchor="middle">터파기 단계 (Excavation)</text>
  <text x="200" y="75" font-family="sans-serif" font-size="11" fill="%2378716c" text-anchor="middle">대지 굴착 및 지반 정리 공정 진행 현황</text>
</svg>`

// 2. 기초공사 (Foundation)
const svgFoundation = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <rect width="400" height="300" fill="%23fcfbf9"/>
  <path d="M20 250 L380 250" stroke="%2357534e" stroke-width="1.5"/>
  <!-- 기초 매트 매스 -->
  <rect x="100" y="210" width="200" height="40" fill="%23e7e5e4" stroke="%2357534e" stroke-width="2" rx="2"/>
  <!-- 철근 기둥 앵커 배근선 -->
  <path d="M120 210 L120 180 M280 210 L280 180 M130 210 L130 190 M270 210 L270 190" stroke="%23dc2626" stroke-width="2"/>
  <!-- 겹쳐진 격자선 -->
  <path d="M100 230 L300 230 M110 210 L110 250 M140 210 L140 250 M170 210 L170 250 M200 210 L200 250 M230 210 L230 250 M260 210 L260 250 M290 210 L290 250" stroke="%23a8a29e" stroke-width="1"/>
  <text x="200" y="50" font-family="sans-serif" font-size="15" font-weight="bold" fill="%23292524" text-anchor="middle">기초공사 단계 (Foundation)</text>
  <text x="200" y="75" font-family="sans-serif" font-size="11" fill="%2378716c" text-anchor="middle">콘크리트 매트 타설 및 기둥 하부 버림 배근</text>
</svg>`

// 3. 지하층 골조 (Underground Frame)
const svgUnderground = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <rect width="400" height="300" fill="%23fcfbf9"/>
  <path d="M20 250 L380 250" stroke="%2357534e" stroke-width="1.5"/>
  <!-- 지상면 하단 지하층 벽체 박스 -->
  <rect x="90" y="190" width="220" height="60" fill="%23d6d3d1" stroke="%2357534e" stroke-width="2"/>
  <!-- 흙막이 판넬 배후 벽체 -->
  <path d="M90 190 L70 150 M310 190 L330 150" stroke="%23a8a29e" stroke-width="1.5" stroke-dasharray="3,3"/>
  <!-- 지하 옹벽 거푸집 형상 -->
  <path d="M120 190 L120 250 M280 190 L280 250" stroke="%23dc2626" stroke-width="1.5"/>
  <text x="200" y="50" font-family="sans-serif" font-size="15" font-weight="bold" fill="%23292524" text-anchor="middle">지하층 골조 단계 (Underground Frame)</text>
  <text x="200" y="75" font-family="sans-serif" font-size="11" fill="%2378716c" text-anchor="middle">지하 옹벽 콘크리트 타설 및 유로폼 조립</text>
</svg>`

// 4. 1층 골조 (First Floor Frame)
const svgFirstFloor = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <rect width="400" height="300" fill="%23fcfbf9"/>
  <path d="M20 250 L380 250" stroke="%2357534e" stroke-width="1.5"/>
  <!-- 1층 콘크리트 벽체 -->
  <rect x="100" y="160" width="200" height="90" fill="%23e7e5e4" stroke="%2357534e" stroke-width="2"/>
  <rect x="120" y="190" width="40" height="60" fill="none" stroke="%2357534e" stroke-width="1.5"/>
  <rect x="220" y="190" width="60" height="40" fill="none" stroke="%2357534e" stroke-width="1.5"/>
  <!-- 슬래브 기둥 철근 노출선 -->
  <path d="M110 160 L110 110 M290 160 L290 110" stroke="%2378716c" stroke-width="2"/>
  <text x="200" y="50" font-family="sans-serif" font-size="15" font-weight="bold" fill="%23292524" text-anchor="middle">1층 골조 단계 (1F Frame)</text>
  <text x="200" y="75" font-family="sans-serif" font-size="11" fill="%2378716c" text-anchor="middle">1층 벽체 양생 완료 및 상부 슬래브 거푸집 준비</text>
</svg>`

// 5. 전체 골조 (Full Frame)
const svgFullFrame = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <rect width="400" height="300" fill="%23fcfbf9"/>
  <path d="M20 250 L380 250" stroke="%2357534e" stroke-width="1.5"/>
  <!-- 1층 벽체 -->
  <rect x="100" y="170" width="200" height="80" fill="%23e7e5e4" stroke="%2357534e" stroke-width="2"/>
  <!-- 2층 벽체 및 지붕 골조 프레임 -->
  <rect x="100" y="100" width="200" height="70" fill="%23f5f5f4" stroke="%2357534e" stroke-width="1.5" stroke-dasharray="4,2"/>
  <polygon points="90,100 200,50 310,100" fill="none" stroke="%2378716c" stroke-width="2"/>
  <!-- 시스템 가설 비계 격자선 -->
  <path d="M80 50 L80 250 M320 50 L320 250 M80 100 L320 100 M80 170 L320 170" stroke="%23d6d3d1" stroke-width="1"/>
  <text x="200" y="30" font-family="sans-serif" font-size="15" font-weight="bold" fill="%23292524" text-anchor="middle">전체 골조 완료 (Full Frame)</text>
  <text x="200" y="55" font-family="sans-serif" font-size="11" fill="%2378716c" text-anchor="middle">최상층 슬래브 콘크리트 타설 및 지붕 구조 완성</text>
</svg>`

// 6. 외장공사 (Exterior Work)
const svgExterior = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <rect width="400" height="300" fill="%23fcfbf9"/>
  <path d="M20 250 L380 250" stroke="%2357534e" stroke-width="1.5"/>
  <!-- 건물 전체 매스 -->
  <rect x="100" y="100" width="200" height="150" fill="%23e7e5e4" stroke="%2357534e" stroke-width="2"/>
  <polygon points="90,100 200,50 310,100" fill="%23a8a29e" stroke="%2357534e" stroke-width="2"/>
  <!-- 창틀 유리 삽입 및 코킹 공정 -->
  <rect x="120" y="170" width="40" height="60" fill="%23bae6fd" stroke="%230284c7" stroke-width="1.5"/>
  <rect x="220" y="130" width="50" height="35" fill="%23bae6fd" stroke="%230284c7" stroke-width="1.5"/>
  <!-- 외벽 석재 타일 매지 라인 -->
  <path d="M100 130 L200 130 M100 160 L300 160 M200 100 L200 250" stroke="%23cbd5e1" stroke-width="1"/>
  <text x="200" y="30" font-family="sans-serif" font-size="15" font-weight="bold" fill="%23292524" text-anchor="middle">외장공사 단계 (Exterior)</text>
  <text x="200" y="55" font-family="sans-serif" font-size="11" fill="%2378716c" text-anchor="middle">외장 석재 패널 시공, 시스템 창호유리 설치 완료</text>
</svg>`

// 7. 내부 마감 (Interior Work)
const svgInterior = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <rect width="400" height="300" fill="%23fcfbf9"/>
  <path d="M20 250 L380 250" stroke="%2357534e" stroke-width="1.5"/>
  <rect x="100" y="100" width="200" height="150" fill="%23ffffff" stroke="%23292524" stroke-width="2"/>
  <polygon points="90,100 200,50 310,100" fill="%2378716c" stroke="%23292524" stroke-width="2"/>
  <!-- 창문 투명하게 조견 -->
  <rect x="120" y="170" width="40" height="60" fill="%23e0f2fe" stroke="%230ea5e9" stroke-width="1.5"/>
  <rect x="220" y="130" width="50" height="35" fill="%23e0f2fe" stroke="%230ea5e9" stroke-width="1.5"/>
  <!-- 내부 조명 불빛 연출선 -->
  <path d="M140 180 L140 170 M245 140 L245 135" stroke="%23eab308" stroke-width="2"/>
  <text x="200" y="30" font-family="sans-serif" font-size="15" font-weight="bold" fill="%23292524" text-anchor="middle">내부 마감 단계 (Interior)</text>
  <text x="200" y="55" font-family="sans-serif" font-size="11" fill="%2378716c" text-anchor="middle">벽체 수성 페인트 칠, 수장 보드 취부 및 조경 사전 정비</text>
</svg>`

// 8. 완공 (Completion)
const svgCompletion = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <rect width="400" height="300" fill="%23f5f5f4"/>
  <!-- 푸른 잔디 및 정원 조경 스케치 -->
  <path d="M10 250 Q100 240 200 250 T390 250" fill="%23dcfce7" stroke="%2322c55e" stroke-width="1.5"/>
  <!-- 깔끔한 모던 화이트 단독주택 완공 조감 -->
  <rect x="100" y="100" width="200" height="150" fill="%23ffffff" stroke="%231c1917" stroke-width="2.5" rx="3"/>
  <polygon points="90,100 200,50 310,100" fill="%2344403c" stroke="%231c1917" stroke-width="2.5"/>
  <!-- 현관 고급 목재문 -->
  <rect x="120" y="170" width="40" height="80" fill="%23a16207" stroke="%23713f12" stroke-width="2"/>
  <circle cx="150" cy="210" r="2.5" fill="%23ca8a04"/>
  <!-- 커튼이 어우러진 통창 -->
  <rect x="200" y="130" width="55" height="40" fill="%23bae6fd" stroke="%230284c7" stroke-width="2"/>
  <path d="M210 130 C213 140 213 150 210 170 M245 130 C242 140 242 150 245 170" stroke="%2338bdf8" stroke-width="1.5" fill="none"/>
  <!-- 정원수 스케치 -->
  <path d="M340 250 L340 215" stroke="%23713f12" stroke-width="2"/>
  <circle cx="340" cy="200" r="16" fill="%2322c55e" stroke="%23166534" stroke-width="1.5"/>
  <text x="200" y="30" font-family="sans-serif" font-size="15" font-weight="bold" fill="%231c1917" text-anchor="middle">주택 공사 최종 완공 (Completion)</text>
  <text x="200" y="275" font-family="sans-serif" font-size="12" font-weight="bold" fill="%2315803d" text-anchor="middle">공정 통제 100% - 준공 승인 완료</text>
</svg>`

export const MOCK_IMAGES: Record<ConstructionStage, string> = {
  excavation: svgExcavation,
  foundation: svgFoundation,
  underground: svgUnderground,
  first_floor: svgFirstFloor,
  full_frame: svgFullFrame,
  exterior: svgExterior,
  interior: svgInterior,
  completion: svgCompletion
}
