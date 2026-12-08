# multi-ai-setup — 설계

## 왜
초보자가 명령 하나로 "Claude Code가 메인, ChatGPT(Codex)·Gemini가 교차 확인" 환경을 갖추게 한다. 오늘 수동으로 한 설정(CLI 설치, 로그인, Codex 플러그인, 전역 CLAUDE.md 규칙, 동작 확인)을 재현한다. 포트폴리오로 GitHub에 공개한다.

## 목표
- `npx github:<계정>/multi-ai-setup` 한 줄로 실행. Windows·macOS·Linux.
- 단계마다 한글로 설명하고 Y/n 동의를 받는다. 이미 된 단계는 "이미 완료"로 건너뛴다 (여러 번 실행해도 안전).
- 끝에 ChatGPT·Gemini 실제 응답 테스트와 요약표.

## 비목표
- npm 레지스트리 배포(계정 필요 — 나중에), GUI, FreeLLMAPI 연동, Codex 리뷰 게이트 자동 활성화(README에 안내만).

## 하면 안 되는 것 (anti-goals)
- 사용자 설정을 덮어쓰기. 수정 전 반드시 백업.
- API 키·비밀번호를 묻거나 저장.
- 무엇을 실행하는지 알리지 않고 명령 실행.

## 제약
- Node.js 20+ 필요(첫 단계에서 확인, 없으면 nodejs.org 안내 후 종료).
- 외부 의존성 0개 (node 내장 모듈만).
- 로그인은 브라우저에서 사용자가 직접 — 프로그램은 대화형 명령을 띄우고 기다린다.

## 접근법 (사용자 선택: B)
- A. PowerShell 한 줄 설치 — Windows 전용, `irm|iex` 신뢰 문제.
- **B. npx Node CLI — 선택.** 크로스플랫폼, Codex·Gemini CLI가 이미 Node 필요, 테스트 가능.
- C. Claude Code 플러그인 — 대화형이라 결과 비결정적, 로그인은 어차피 수동.

## 단계 (순서대로)
| # | 단계 | 확인 방법 | 실행 |
|---|---|---|---|
| 1 | Node 확인 | `process.version` ≥ 20 (Gemini CLI 요구) | 미달이면 nodejs.org LTS 안내 후 종료 |
| 2 | Claude Code | `claude --version` | 없으면 `npm i -g @anthropic-ai/claude-code` 제안 |
| 3 | Codex CLI | `codex --version` | `npm i -g @openai/codex` |
| 4 | Codex 로그인 | `codex login status` 성공 여부 | `codex login` (대화형) |
| 5 | Gemini CLI | `gemini --version` | `npm i -g @google/gemini-cli` |
| 6 | Gemini 로그인·폴더 신뢰 | `~/.gemini/oauth_creds.json` 존재 + `~/.gemini/trustedFolders.json`에 `~/.multi-ai-setup` 포함 | `~/.multi-ai-setup` 폴더를 만들고 그 안에서 `gemini` 대화형 실행 → 로그인·"이 폴더 신뢰" 후 `/quit` 안내. 홈 폴더 전체 신뢰는 권하지 않음 (하위 프로젝트의 설정·MCP·훅까지 신뢰되는 위험) |
| 7 | Codex 플러그인 | `claude plugin list`에 `codex@openai-codex` | `claude plugin marketplace add openai/codex-plugin-cc` → `claude plugin install codex@openai-codex` |
| 8 | 전역 규칙 | `~/.claude/CLAUDE.md`에 마커 블록 존재 | 백업 후 `<!-- multi-ai-setup:start/end -->` 블록 추가·교체 (블록 밖 내용 보존) |
| 9 | 동작 확인 | `~/.multi-ai-setup`에서 `codex exec --skip-git-repo-check "Say OK"`, `gemini -m gemini-3.5-flash-lite -p "Say OK"` | 결과표 + 다음 할 일: "Claude Code 재시작 → `/codex:setup` 실행", 새 프로젝트 폴더에서 Gemini 첫 사용 시 그 폴더 신뢰 |

- 대화형 명령(4, 6단계)은 `stdio: "inherit"`로 실행해 사용자가 직접 입력.
- 7단계 명령 문법은 구현 시 `claude plugin --help`로 재확인.
- 한계: 9단계는 각 CLI 응답만 확인하고, Claude가 실제로 교차 확인하는지는 다음 Claude Code 세션에서 사용자가 확인 (README에 방법 안내).

## 구조
```
bin/multi-ai-setup.mjs   진입점, 단계 순서 실행
src/steps.mjs            단계 정의 {name, check(), run()}
src/run.mjs              명령 실행 래퍼 (dry-run 지원, Windows .cmd 처리)
src/claudeMd.mjs         CLAUDE.md 블록 병합 (순수 함수)
src/rules.md             CLAUDE.md에 넣을 규칙 본문
test/*.test.mjs          node:test
README.md                한글 + 영어 요약, 스크린샷 자리
```
- `--dry-run`: 실제 실행 없이 할 일만 출력. 테스트와 미리보기용.

## 테스트
- `claudeMd` 병합: 빈 파일 / 기존 내용 보존 / 블록 교체(중복 안 생김).
- 단계 흐름: 가짜 실행기로 "이미 완료 → 건너뜀", "실패 → 다음 단계 계속, 요약에 표시".

## 빌더 재량 (내 판단)
- 패키지·저장소 이름 `multi-ai-setup`.
- Gemini 모델은 무료 티어에서 동작 확인된 `gemini-3.5-flash-lite` 고정. 모델이 바뀌면 `rules.md`만 고치면 됨 (README에 명시).
- 라이선스 MIT.
