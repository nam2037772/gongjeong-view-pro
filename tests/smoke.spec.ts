import { test, expect } from '@playwright/test'

test.describe('공정뷰 Pro MVP V1 스모크 테스트', () => {
  test.beforeEach(async ({ page }) => {
    // Vite 개발 서버로 이동
    await page.goto('http://localhost:5173/')
  })

  test('1. 메인 대시보드 로딩 및 설정 컨트롤 패널 검증', async ({ page }) => {
    // 1) 헤더 타이틀 및 배지 검증
    await expect(page.locator('.mds-title')).toHaveText('공정뷰 Pro')
    await expect(page.locator('.mds-badge')).toHaveText('MVP V1')

    // 2) 설정 입력 영역 유효성 확인
    await expect(page.locator('#site-name')).toHaveValue('제주 아라 주택 신축공사')
    await expect(page.locator('#plan-upload')).toBeVisible()
    await expect(page.locator('#elevation-upload')).toBeVisible()
    await expect(page.locator('#section-upload')).toBeVisible()
    await expect(page.locator('#target-date')).toBeVisible()
    await expect(page.locator('#generate-btn')).toBeVisible()
  })

  test('2. 생성 버튼 클릭 전 빈 상태 가이드 확인', async ({ page }) => {
    // 1) 빈 안내 가이드가 활성화되어 있는지 확인
    const emptyState = page.locator('.mds-empty-state')
    await expect(emptyState).toBeVisible()
    await expect(emptyState.locator('h3')).toHaveText('도면 기반 시각적 공정뷰')

    // 2) 아직 보고서 시트가 렌더링되지 않았는지 확인
    await expect(page.locator('#report-sheet')).toHaveCount(0)
  })

  test('3. 공정 예측 이미지 생성 프로세스 및 보고서 출력 결과 검증', async ({ page }) => {
    // 1) 현장명 변경 입력
    const testSiteName = '서귀포 펜션 신축공사 현장'
    await page.fill('#site-name', testSiteName)

    // 2) 생성 버튼 클릭
    const generateBtn = page.locator('#generate-btn')
    await generateBtn.click()

    // 3) 로딩 스피너 및 안내 텍스트 노출 확인
    const loading = page.locator('.mds-loading-overlay')
    await expect(loading).toBeVisible()

    // 4) 로딩 완료 후 보고서 생성 검증
    const reportSheet = page.locator('#report-sheet')
    await expect(reportSheet).toBeVisible({ timeout: 5000 })

    // 5) 보고서 메타데이터 정보 매칭 검증
    await expect(reportSheet.locator('.mds-meta-item', { hasText: '현 장 명' })).toContainText(testSiteName)

    // 6) 현재 상태 및 예상 상태 이미지 2장 렌더링 확인
    const currentImg = reportSheet.locator('img[alt="현재 단계 조감도"]')
    const targetImg = reportSheet.locator('img[alt="예상일 조감도"]')
    await expect(currentImg).toBeVisible()
    await expect(targetImg).toBeVisible()

    // 7) PDF 출력 버튼 노출 확인
    const printBtn = page.locator('#print-report-btn')
    await expect(printBtn).toBeVisible()
  })

  test('4. 모바일 반응형 레이아웃 뷰포트 정렬 검증', async ({ page }) => {
    // 375x667 스마트폰 화면 리사이징
    await page.setViewportSize({ width: 375, height: 667 })
    
    // 모바일 뷰포트 상태에서도 입력 영역과 버튼이 깨지지 않고 접근 가능한지 체크
    await expect(page.locator('#site-name')).toBeVisible()
    await expect(page.locator('#generate-btn')).toBeVisible()
  })
})
