import { test, expect } from '@playwright/test'
import * as path from 'path'

test.describe('공정뷰 Pro MVP V1.2 스모크 테스트', () => {
  test.beforeEach(async ({ page }) => {
    // Vite 개발 서버로 이동
    await page.goto('http://localhost:5173/')
  })

  test('1. 메인 대시보드 로딩 및 V1.2 설정 컨트롤 패널 검증', async ({ page }) => {
    // 1) 헤더 타이틀 및 배지 검증
    await expect(page.locator('.mds-title')).toHaveText('공정뷰 Pro')
    await expect(page.locator('.mds-badge')).toHaveText('MVP V1.2')

    // 2) 최소화된 설정 입력 영역 유효성 확인
    await expect(page.locator('#site-name')).toHaveValue('제주 아라 주택 신축공사')
    await expect(page.locator('#asset-upload')).toBeVisible()
    await expect(page.locator('#target-date')).toBeVisible()
    
    // 3) 도면 업로드 전에는 마킹 도구가 존재하지 않는지 검증
    await expect(page.locator('.mds-markup-editor')).toHaveCount(0)
  })

  test('2. 생성 전 반투명 예시 프리뷰 보고서 템플릿 노출 검증', async ({ page }) => {
    // 1) 가이드 오버레이 활성화 확인
    const overlay = page.locator('.mds-report-sample-overlay')
    await expect(overlay).toBeVisible()

    // 2) 반투명 예시 리포트 시트가 배경에 서브 노출되는지 확인
    const sampleSheet = page.locator('#sample-report-sheet')
    await expect(sampleSheet).toBeVisible()
    
    // 3) 실제 액티브 리포트 시트는 아직 존재하지 않는지 검증
    await expect(page.locator('#report-sheet')).toHaveCount(0)
  })

  test('3. 실제 도면 파일 업로드 및 수동 마킹 도구 작동 검증', async ({ page }) => {
    // 1) dummy.png 파일 업로드 시뮬레이션
    const fileChooserPromise = page.waitForEvent('filechooser')
    await page.locator('#asset-upload').click()
    const fileChooser = await fileChooserPromise
    await fileChooser.setFiles(path.resolve('tests/dummy.png'))

    // 2) 업로드 리스트 등록 확인 및 자동 분류 배지(기타 자산) 검출 확인
    const assetList = page.locator('#uploaded-asset-list')
    await expect(assetList).toBeVisible()
    await expect(assetList.locator('.mds-file-name')).toHaveText('dummy.png')
    await expect(assetList.locator('.mds-file-badge')).toContainText('기타 자산')

    // 3) 업로드 성공에 따라 마킹 캔버스 에디터가 활성화되는지 확인
    const markupEditor = page.locator('.mds-markup-editor')
    await expect(markupEditor).toBeVisible()
    await expect(markupEditor.locator('.mds-markup-bg-img')).toBeVisible()
  })

  test('4. 실제 업로드 도면 반영 및 보고서 렌더링 검증', async ({ page }) => {
    // 1) 파일 업로드 기동
    const fileChooserPromise = page.waitForEvent('filechooser')
    await page.locator('#asset-upload').click()
    const fileChooser = await fileChooserPromise
    await fileChooser.setFiles(path.resolve('tests/dummy.png'))

    // 2) 생성 버튼 클릭
    const generateBtn = page.locator('#generate-btn')
    await generateBtn.click()

    // 3) 로딩 완료 후 보고서 생성 확인
    const reportSheet = page.locator('#report-sheet')
    await expect(reportSheet).toBeVisible({ timeout: 5000 })

    // 4) 기존 예시 템플릿 컨테이너가 화면에서 완전히 가려지는지 검증
    await expect(page.locator('#sample-container')).toHaveCount(0)

    // 5) 보고서 내 좌우 카드에 사용자가 올린 실제 도면(dummy.png 기반 base64)이 렌더링되는지 확인
    const actualMedia = reportSheet.locator('.mds-report-card__media--actual')
    await expect(actualMedia).toHaveCount(2)
    const reportImg = actualMedia.first().locator('img')
    await expect(reportImg).toBeVisible()
  })

  test('5. 초기화 시 업로드 파일 및 마킹 상태 완벽 소거 검증', async ({ page }) => {
    // 1) 파일 업로드 및 보고서 생성 진행
    const fileChooserPromise = page.waitForEvent('filechooser')
    await page.locator('#asset-upload').click()
    const fileChooser = await fileChooserPromise
    await fileChooser.setFiles(path.resolve('tests/dummy.png'))
    await page.locator('#generate-btn').click()
    await expect(page.locator('#report-sheet')).toBeVisible({ timeout: 5000 })

    // 2) 초기화 버튼 클릭
    const resetBtn = page.locator('.mds-btn', { hasText: '초기화' })
    await expect(resetBtn).toBeVisible()
    await resetBtn.click()

    // 3) 업로드 목록, 마킹 도구, 결과 보고서가 모두 제거되었는지 검증
    await expect(page.locator('#uploaded-asset-list')).toHaveCount(0)
    await expect(page.locator('.mds-markup-editor')).toHaveCount(0)
    await expect(page.locator('#report-sheet')).toHaveCount(0)
    
    // 4) 다시 빈 상태 가이드 및 예시 템플릿 노출 확인
    await expect(page.locator('.mds-report-sample-overlay')).toBeVisible()
  })
})
