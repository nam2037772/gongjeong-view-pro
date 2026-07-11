# TECH STACK: 기술 스택 및 AI 연동 설계

공정뷰 Pro는 가볍고 비용 효율적이며, 사용자의 도면 정보가 안전하게 관리되는 **Stateless, Serverless, Local-First** 아키텍처를 지향합니다.

---

## 1. 프론트엔드 (Frontend Tech Stack)
- **프레임워크**: React (Vite) + TypeScript
- **스타일링**: Vanilla CSS
  - 기존 문서방 프로젝트의 공식 디자인 시스템인 **MDS (Munseobang Design System)** 표준 스타일 사양을 고스란히 이식하여, 일관되고 프리미엄한 다크모드/글래스모피즘 인터페이스와 마이크로 애니메이션을 그대로 유지합니다.
- **3D 렌더링 라이브러리(Three.js) 배제 검토**:
  - **결론**: **Version 1 (MVP) 릴리즈에서는 Three.js를 사용하지 않습니다.**
  - **사유**: 3D 엔진 구동은 모바일 브라우저나 저사양 현장 PC에서 웹앱을 무겁게 만들고, 사용자가 3D 매스(Mass)를 다듬는 데 30초 이상의 시간이 소요되어 '5초 만에 이해하는 시각화'라는 제품 철학에 어긋납니다. V1은 순수하게 **2D 이미지 도면 입력 ➔ AI 분석 ➔ 개념 이미지 출력**의 파이프라인으로 속도에 집중합니다. 3D 매스 조절 기능은 향후 로드맵의 상위 단계(V2)로 넘깁니다.

---

## 2. 백엔드 및 클라우드 호스팅 (Serverless & Hosting)
- **정적 호스팅**: Cloudflare Pages (또는 GitHub Pages)
  - CDN 배포로 초기 로딩 속도를 극대화하고, 트래픽 호스팅 비용을 완전히 무료(0원)로 수렴시킵니다.
- **API 프록시 및 미들웨어**: Cloudflare Workers (Serverless Functions)
  - 프론트엔드 브라우저에서 AI API Key(OpenAI, Stable Diffusion 등)가 노출되는 보안 위협을 막기 위해, API Key를 대리 호출하고 응답을 포매팅하는 최소한의 서버리스 프록시 게이트웨이만 구동합니다.
  - 별도의 서버나 Node.js/Python 백엔드 서버를 24시간 띄워둘 필요가 없어, 상시 서버 유지비용이 전혀 발생하지 않습니다.

---

## 3. AI 파이프라인 아키텍처 (AI API Integration)
1. **도면 파싱 단계 (OpenAI GPT-4o Vision API)**:
   - 사용자가 업로드한 2D 도면 이미지 파일의 Base64 바이너리를 프록시 서버를 통해 GPT-4o API로 전송합니다.
   - 프롬프트 지시를 통해 도면의 구조적 정보(건물의 외형 스타일, 층수, 창호 배치, 지붕 형태, 마감 예정 자재 등)를 체계적인 JSON 형식으로 반환받습니다.
2. **프롬프트 조립 단계 (Rule-based Engine)**:
   - 파싱된 JSON 데이터와 사용자가 선택한 공정 진행도(기초, 골조, 마감, 완공) 매개변수를 결합하여 최종 이미지 생성용 프롬프트를 3개 완성합니다.
3. **이미지 생성 단계 (Stable Diffusion API 또는 DALL-E 3 API)**:
   - **추천**: **Stable Diffusion (SDXL 또는 Flux Dev/Schnell) via RunPod/Replicate API**
     - DALL-E 3는 실사 풍의 정밀 제어나 건축적 도면-이미지 변환(ControlNet 등)에 제약이 많고 단가가 비교적 높습니다.
     - Stable Diffusion API를 활용하여 `Architectural White Mass model render`, `Line and pencil sketch render` 등의 프리셋 스타일 프롬프트를 주입하고, 시드(Seed)를 고정하거나 구조 제어(ControlNet LineArt/Scribble)를 적용하여 3장의 예측 시각화 조감도를 고화질로 렌더링합니다.
