import { test, expect } from '@playwright/test'
import * as path from 'path'

test.describe('공정뷰 Pro MVP V1.3 피벗 스모크 테스트', () => {
  test.beforeEach(async ({ page }) => {
    // Vite 개발 서버 이동
    await page.goto('http://localhost:5173/')
  })

  test('1. 메인 대시보드 로딩 및 V1.3 평면/입면 분리 업로드 영역 확인', async ({ page }) => {
    // 1) 헤더 및 배지 명세 확인
    await expect(page.locator('.mds-title')).toHaveText('공정뷰 Pro')
    await expect(page.locator('.mds-badge')).toHaveText('MVP V1.3')

    // 2) 평면도 및 입면도 분리 드롭존 노출 확인
    await expect(page.locator('#floor-plan-upload')).toBeVisible()
    await expect(page.locator('#elevation-upload')).toBeVisible()

    // 3) 8단계 공정 버튼 시트 존재 확인
    const stageButtons = page.locator('.mds-stage-selector-btn')
    await expect(stageButtons).toHaveCount(16) // 현재 8개 + 예상 8개 = 총 16개
  })

  test('2. 도면 파일 이원화 업로드 작동 검증', async ({ page }) => {
    // 1) 평면도 업로드 기동
    const floorFileChooserPromise = page.waitForEvent('filechooser')
    await page.locator('#floor-plan-upload').click()
    const floorChooser = await floorFileChooserPromise
    await floorChooser.setFiles(path.resolve('tests/dummy.png'))

    // 업로드 성공 마크(파일명) 검사
    const floorUploadStatus = page.locator('#floor-plan-upload .mds-upload-status')
    await expect(floorUploadStatus).toBeVisible()
    await expect(floorUploadStatus.locator('.filename')).toHaveText('dummy.png')

    // 2) 입면도 업로드 기동
    const elevFileChooserPromise = page.waitForEvent('filechooser')
    await page.locator('#elevation-upload').click()
    const elevChooser = await elevFileChooserPromise
    await elevChooser.setFiles(path.resolve('tests/dummy.png'))

    // 업로드 성공 마크 검사
    const elevUploadStatus = page.locator('#elevation-upload .mds-upload-status')
    await expect(elevUploadStatus).toBeVisible()
    await expect(elevUploadStatus.locator('.filename')).toHaveText('dummy.png')
  })

  test('3. 조감도 번역 및 쇼룸 2열 대형 조감 이미지 결과물 검증', async ({ page }) => {
    // 1) 두 도면 업로드 완료
    const floorPromise = page.waitForEvent('filechooser')
    await page.locator('#floor-plan-upload').click()
    const fChooser = await floorPromise
    await fChooser.setFiles(path.resolve('tests/dummy.png'))

    const elevPromise = page.waitForEvent('filechooser')
    await page.locator('#elevation-upload').click()
    const eChooser = await elevPromise
    await eChooser.setFiles(path.resolve('tests/dummy.png'))

    // 2) 공정 단계 튜닝 (현재: 지하층 골조, 예상: 전체 골조)
    await page.click('button:has-text("지하층 골조")')
    await page.click('button:has-text("전체 골조")')

    // 3) 조감도 생성 버튼 클릭
    await page.locator('#generate-btn').click()

    // 4) 로딩 창 노출 및 정직한 번역 안내 메시지 검출 확인
    const loadingOverlay = page.locator('.mds-loading-overlay')
    await expect(loadingOverlay).toBeVisible()
    await expect(loadingOverlay.locator('.mds-loading-msg')).toBeVisible()

    // 5) 쇼룸 결과지 활성화 확인
    const showroom = page.locator('#report-sheet')
    await expect(showroom).toBeVisible({ timeout: 5000 })

    // 6) 좌우 2장의 대형 조감 이미지 렌더 확인
    const cardMedia = showroom.locator('.mds-showroom-card__media img')
    await expect(cardMedia).toHaveCount(2)
  })

  test('4. 결과지 하단 원본 도면 접이식 아코디언 토글 검증', async ({ page }) => {
    // 1) 생성 진행
    const floorPromise = page.waitForEvent('filechooser')
    await page.locator('#floor-plan-upload').click()
    const fChooser = await floorPromise
    await fChooser.setFiles(path.resolve('tests/dummy.png'))
    await page.locator('#generate-btn').click()
    await expect(page.locator('#report-sheet')).toBeVisible({ timeout: 5000 })

    // 2) 아코디언 기본 접힘 상태 검사 (패널 미노출)
    await expect(page.locator('#original-drawings-panel')).toHaveCount(0)

    // 3) 원본 보기 버튼 클릭
    const trigger = page.locator('.mds-collapse-trigger')
    await expect(trigger).toBeVisible()
    await trigger.click()

    // 4) 원본 보기 패널 개방 및 업로드 이미지 노출 확인
    await expect(page.locator('#original-drawings-panel')).toBeVisible()
    await expect(page.locator('#original-drawings-panel img')).toHaveCount(1) // 평면도만 올렸으므로 1개 노출
  })

  test('5. 초기화 리셋 시 입력 폼 완전 복원 확인', async ({ page }) => {
    // 1) 업로드 및 생성
    const floorPromise = page.waitForEvent('filechooser')
    await page.locator('#floor-plan-upload').click()
    const fChooser = await floorPromise
    await fChooser.setFiles(path.resolve('tests/dummy.png'))
    await page.locator('#generate-btn').click()
    await expect(page.locator('#report-sheet')).toBeVisible({ timeout: 5000 })

    // 2) 초기화 클릭
    await page.click('button:has-text("초기화")')

    // 3) 초기 입력 대시보드로 돌아왔는지 확인
    await expect(page.locator('#floor-plan-upload')).toBeVisible()
    await expect(page.locator('#floor-plan-upload .mds-upload-status')).toHaveCount(0)
    await expect(page.locator('#report-sheet')).toHaveCount(0)
  })
})
