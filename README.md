# 🃏 홀덤 GTO 트레이너 (Holdem GTO Trainer)

6-Max 100bb 기준 **프리플랍 GTO 레인지 퀴즈**와 **팟 오즈·아웃츠 계산기**로 홀덤 실전 감각을 기르는 웹 트레이너입니다.

**라이브:** https://yeonggyulim.github.io/holdem-gto-trainer/

## 기능

### 1. 프리플랍 GTO 퀴즈
- UTG / HJ / CO / BTN / SB 오픈(RFI)과 BTN vs UTG·CO, BB vs BTN·SB 등 9가지 상황
- 실제 카드 2장과 6맥스 테이블 포지션을 보고 `Fold` / `Call` / `Raise(3-Bet)` 선택
- 즉시 정답 피드백 + 13×13 핸드 매트릭스에서 현재 핸드 하이라이트
- 세션 정답률, 연속 콤보, 포지션별 정답률을 `localStorage`에 저장
- 키보드 단축키: `F` 폴드 · `C` 콜 · `R` 레이즈 · `Space` 다음 문제

### 2. 팟 오즈 · 아웃츠 계산기
- 팟 / 상대 베팅 / 아웃츠 / 스트리트 입력 → 필요 승률(팟 오즈), 예상 에퀴티(4-2 법칙), `+EV 콜` / `−EV 폴드` 판정, 콜 EV(bb)
- 플러시 드로우(9), 오픈엔드(8), 것샷(4) 등 아웃츠 원클릭 프리셋
- 같은 화면의 **실전 퀴즈** 모드에서 무작위 시나리오로 빠르게 콜/폴드 판단 연습

### 3. 13×13 레인지 뷰어
- 포지션별 오픈·방어 레인지 차트를 눌러 보며 액션·콤보 수 확인

## 개발

```bash
npm install
npm run dev       # http://localhost:5173/holdem-gto-trainer/
npm run build     # 타입체크 + 프로덕션 빌드
npm run check:ranges  # 레인지 문자열 검증(표기 오류·중복 확인)
```

## 배포

현재는 **`gh-pages` 브랜치 정적 배포**로 운영합니다.

- 코드 수정 후 `./scripts/deploy.sh` 실행 → `dist` 빌드를 `gh-pages` 브랜치로 푸시
- GitHub Pages 설정: Settings → Pages → Deploy from a branch → `gh-pages` / (root)
- 라이브: https://yeonggyulim.github.io/holdem-gto-trainer/

`.github/workflows/deploy.yml`(Actions 자동 배포)은 Pickle GitHub 앱에 `workflows` 권한이 없어
현재 푸시할 수 없습니다. 권한 승인 후 `docs/github-actions-deploy.yml.pending`을
`.github/workflows/deploy.yml`로 옮기고 Pages 소스를 "GitHub Actions"로 바꾸면 됩니다.

## 참고

- 레인지는 6맥스 노앤티 100bb 기준 GTO 솔버 차트를 학습용으로 정리한 **근사치**입니다. 상대 성향·스택·안티에 따라 달라집니다.
- 모든 기록은 브라우저 로컬 저장소에만 남습니다.
