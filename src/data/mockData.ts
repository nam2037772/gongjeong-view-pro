import type { ConstructionStage } from '../types'

// 1. 기초 공사 단계 SVG
const svgFoundation = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <rect width="400" height="300" fill="%23f8fafc"/>
  <path d="M50 250 L350 250 M50 200 L350 200" stroke="%2394a3b8" stroke-width="2" stroke-dasharray="4,4"/>
  <!-- 땅 절토 및 잡석다짐선 -->
  <path d="M20 250 L100 250 L120 270 L280 270 L300 250 L380 250" stroke="%23475569" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- 콘크리트 버림/기초 매트 매스 -->
  <rect x="110" y="220" width="180" height="40" fill="%23cbd5e1" stroke="%23475569" stroke-width="2" rx="2"/>
  <!-- 기초 철근 배근 형상 -->
  <path d="M120 230 L280 230 M120 240 L280 240 M120 250 L280 250 M130 220 L130 260 M160 220 L160 260 M190 220 L190 260 M220 220 L220 260 M250 220 L250 260 M280 220 L280 260" stroke="%2364748b" stroke-width="1.5"/>
  <!-- 앵커 볼트 및 수평 규준틀 -->
  <path d="M140 220 L140 200 M260 220 L260 200 M140 200 L145 200 M260 200 L255 200" stroke="%23dc2626" stroke-width="2"/>
  <!-- 포크레인 형상 (스케치 선) -->
  <path d="M30 250 L40 230 L65 230 L75 250" fill="%23fef08a" stroke="%23ca8a04" stroke-width="2"/>
  <path d="M50 230 L55 200 L80 190 L90 210" stroke="%23ca8a04" stroke-width="2" fill="none"/>
  <!-- 스케치 가이드선 -->
  <line x1="110" y1="220" x2="60" y2="170" stroke="%2394a3b8" stroke-width="1" stroke-dasharray="2,2"/>
  <line x1="290" y1="220" x2="340" y2="170" stroke="%2394a3b8" stroke-width="1" stroke-dasharray="2,2"/>
  <text x="200" y="50" font-family="sans-serif" font-size="16" font-weight="bold" fill="%23475569" text-anchor="middle">[STEP 1] 기초 콘크리트 매트 공사</text>
  <text x="200" y="80" font-family="sans-serif" font-size="12" fill="%2364748b" text-anchor="middle">접지면 터파기 및 기초 버림 콘크리트 타설 현황</text>
</svg>`

// 2. 골조 공사 단계 SVG
const svgFrame = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <rect width="400" height="300" fill="%23f8fafc"/>
  <path d="M20 250 L380 250" stroke="%23475569" stroke-width="2"/>
  <!-- 1층 벽체 골조 (노출콘크리트 회색 매스) -->
  <rect x="100" y="160" width="200" height="90" fill="%23cbd5e1" stroke="%23475569" stroke-width="2"/>
  <rect x="120" y="190" width="40" height="60" fill="none" stroke="%23475569" stroke-width="1.5"/>
  <rect x="220" y="190" width="60" height="35" fill="none" stroke="%23475569" stroke-width="1.5"/>
  <!-- 2층 거푸집 설치 및 철근 기둥 뼈대 -->
  <rect x="110" y="90" width="80" height="70" fill="%23e2e8f0" stroke="%23475569" stroke-width="1.5" stroke-dasharray="3,1"/>
  <!-- 철근 노출선 -->
  <path d="M210 160 L210 70 M230 160 L230 70 M250 160 L250 70 M270 160 L270 70 M290 160 L290 70" stroke="%2364748b" stroke-width="2"/>
  <path d="M205 80 L295 80 M205 110 L295 110" stroke="%2394a3b8" stroke-width="1"/>
  <!-- 시스템 비계 (Scaffolding 격자) -->
  <path d="M80 70 L80 255 M320 70 L320 255 M80 90 L320 90 M80 160 L320 160 M80 230 L320 230" stroke="%2394a3b8" stroke-width="1"/>
  <path d="M70 70 L330 250 M70 250 L330 70" stroke="%23cbd5e1" stroke-width="0.8" stroke-dasharray="5,5"/>
  <!-- 크레인 갈고리선 -->
  <path d="M200 10 L200 60 L180 80" stroke="%23dc2626" stroke-width="1.5" fill="none"/>
  <rect x="170" y="80" width="20" height="15" fill="%23f87171" stroke="%23b91c1c" stroke-width="1"/>
  <text x="200" y="40" font-family="sans-serif" font-size="16" font-weight="bold" fill="%23475569" text-anchor="middle">[STEP 2] 1~2층 철근 콘크리트 골조</text>
  <text x="200" y="65" font-family="sans-serif" font-size="12" fill="%2364748b" text-anchor="middle">기둥 벽체 유로폼 거푸집 배근 및 동바리 서포트 구조</text>
</svg>`

// 3. 마감 공사 단계 SVG
const svgFinishing = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <rect width="400" height="300" fill="%23f8fafc"/>
  <path d="M20 250 L380 250" stroke="%23475569" stroke-width="2"/>
  <!-- 건물 기본 매스 형태 완성 -->
  <rect x="100" y="90" width="200" height="160" fill="%23e2e8f0" stroke="%23475569" stroke-width="2"/>
  <!-- 지붕 박공 형상 -->
  <polygon points="90,90 200,40 310,90" fill="%2394a3b8" stroke="%23475569" stroke-width="2"/>
  <!-- 창문 유리 및 창틀 (외장 마감 시작) -->
  <rect x="120" y="170" width="40" height="80" fill="%23sky-100" stroke="%230284c7" stroke-width="2" rx="1"/>
  <rect x="220" y="120" width="60" height="40" fill="%23sky-100" stroke="%230284c7" stroke-width="2" rx="1"/>
  <!-- 외벽 단열재/대리석 메지 격자 (일부만 채움) -->
  <path d="M100 120 L200 120 M100 150 L180 150 M100 180 L190 180 M200 90 L200 250 M150 90 L150 170" stroke="%23cbd5e1" stroke-width="1"/>
  <!-- 페인트 롤러 및 가설 사다리 형상 -->
  <path d="M320 250 L340 180 M325 250 L345 180 M320 200 L343 203 M323 220 L346 223" stroke="%2364748b" stroke-width="1.5"/>
  <circle cx="215" cy="115" r="8" fill="%23ef4444" opacity="0.8"/>
  <path d="M215 115 L230 95" stroke="%23b91c1c" stroke-width="1.5"/>
  <text x="200" y="30" font-family="sans-serif" font-size="16" font-weight="bold" fill="%23475569" text-anchor="middle">[STEP 3] 외벽 단열 및 창호 마감</text>
  <text x="200" y="55" font-family="sans-serif" font-size="12" fill="%2364748b" text-anchor="middle">외장 석재 마감재 취부, 창틀 설치 및 일부 외부 도장 진행</text>
</svg>`

// 4. 완공 조감도 SVG
const svgCompletion = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <rect width="400" height="300" fill="%23f0fdf4"/>
  <!-- 땅, 정원 잔디 -->
  <path d="M10 250 Q100 240 200 250 T390 250" fill="%23bbf7d0" stroke="%2322c55e" stroke-width="2"/>
  <rect x="0" y="250" width="400" height="50" fill="%2386efac"/>
  <!-- 완성된 세련된 모던 주택 매스 -->
  <rect x="100" y="90" width="200" height="160" fill="%23ffffff" stroke="%231e293b" stroke-width="2.5" rx="2"/>
  <polygon points="90,90 200,40 310,90" fill="%23475569" stroke="%231e293b" stroke-width="2.5"/>
  <!-- 현관문 (고급 원목 마감 느낌) -->
  <rect x="120" y="170" width="45" height="80" fill="%23b45309" stroke="%2378350f" stroke-width="2"/>
  <circle cx="155" cy="210" r="3" fill="%23f59e0b"/>
  <!-- 통유리창 및 커튼 묘사 -->
  <rect x="200" y="120" width="80" height="60" fill="%23bae6fd" stroke="%230284c7" stroke-width="2" rx="2"/>
  <path d="M210 120 C215 140 215 160 210 180 M270 120 C265 140 265 160 270 180" stroke="%2338bdf8" stroke-width="1.5" fill="none"/>
  <!-- 정원 조경 나무 -->
  <path d="M340 250 L340 210" stroke="%2378350f" stroke-width="3"/>
  <circle cx="340" cy="195" r="20" fill="%2322c55e" stroke="%2315803d" stroke-width="2"/>
  <circle cx="350" cy="185" r="15" fill="%234ade80" opacity="0.9"/>
  <!-- 해와 구름 -->
  <circle cx="60" cy="60" r="15" fill="%23f59e0b" stroke="%23d97706" stroke-width="2"/>
  <path d="M30 60 L40 60 M80 60 L90 60 M60 30 L60 40 M60 80 L60 90" stroke="%23d97706" stroke-width="1.5"/>
  <text x="200" y="280" font-family="sans-serif" font-size="14" font-weight="bold" fill="%2315803d" text-anchor="middle">축 완공 - 공정률 100% 도달</text>
  <text x="200" y="30" font-family="sans-serif" font-size="16" font-weight="bold" fill="%230f172a" text-anchor="middle">최종 예상 조감도</text>
</svg>`

export const MOCK_IMAGES: Record<ConstructionStage, string> = {
  foundation: svgFoundation,
  frame: svgFrame,
  finishing: svgFinishing,
  completion: svgCompletion
}

export const getMockImages = (
  current: ConstructionStage
): { currentUrl: string; targetUrl: string } => {
  // 공정 단계 순서
  const order: ConstructionStage[] = ['foundation', 'frame', 'finishing', 'completion']
  const currentIndex = order.indexOf(current)
  
  // 다음 공정 단계 결정
  const targetIndex = currentIndex < 3 ? currentIndex + 1 : 3
  const target = order[targetIndex]

  return {
    currentUrl: MOCK_IMAGES[current],
    targetUrl: MOCK_IMAGES[target]
  }
}
