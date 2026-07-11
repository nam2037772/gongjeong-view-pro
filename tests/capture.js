import { chromium } from '@playwright/test';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function run() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  await page.setViewportSize({ width: 1200, height: 1200 });
  
  console.log('1. 로컬 개발서버 접속 중...');
  await page.goto('http://localhost:5173/');
  
  console.log('2. 평면도 파일 선택...');
  const floorChooserPromise = page.waitForEvent('filechooser');
  await page.locator('#floor-plan-upload').click();
  const floorChooser = await floorChooserPromise;
  await floorChooser.setFiles(path.resolve('tests/dummy.png'));
  
  console.log('3. 입면도 파일 선택...');
  const elevChooserPromise = page.waitForEvent('filechooser');
  await page.locator('#elevation-upload').click();
  const elevChooser = await elevChooserPromise;
  await elevChooser.setFiles(path.resolve('tests/dummy.png'));
  
  console.log('4. 공정 단계 버튼 클릭...');
  await page.click('button:has-text("기초공사")');
  await page.click('button:has-text("1층 골조")');
  
  console.log('5. 번역 번추 클릭...');
  await page.locator('#generate-btn').click();
  
  console.log('6. 쇼룸 대기...');
  await page.waitForSelector('#report-sheet', { timeout: 6000 });
  
  console.log('7. 원본 도면 접이식 버튼 클릭...');
  await page.click('.mds-collapse-trigger');
  await page.waitForSelector('#original-drawings-panel', { timeout: 2000 });
  
  console.log('8. 실제 웹 화면 캡처본 저장 중...');
  const targetPath = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\b75f62b4-b5da-4171-9744-cbd86426a2b0\\real_runtime_captured.png';
  await page.screenshot({ path: targetPath, fullPage: true });
  
  console.log('성공적으로 화면을 캡처하여 저장했습니다!');
  await browser.close();
}

run().catch(err => {
  console.error('캡처 도중 에러가 발생했습니다:', err);
  process.exit(1);
});
