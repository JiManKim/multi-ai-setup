# multi-ai-setup — 쉬운 클로드 연동

[![npm](https://img.shields.io/npm/v/multi-ai-setup)](https://www.npmjs.com/package/multi-ai-setup)
[![test](https://github.com/JiManKim/multi-ai-setup/actions/workflows/test.yml/badge.svg)](https://github.com/JiManKim/multi-ai-setup/actions/workflows/test.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)

**한국어** · [English](README.en.md)

**명령 한 줄로** Claude Code가 메인이 되고, ChatGPT와 Gemini가 답을 함께 확인하는 환경을 만들어 줍니다.
초보자를 위해 단계마다 무엇을 하는지 한국어로 설명하고, 진행할지 물어봅니다.

```
질문 → Claude가 ChatGPT·Gemini에게 확인 → 틀린 건 고치고 짧게 답
       ...
       확인: ChatGPT ✓ · Gemini ✓
```

<!-- 데모 화면: docs/demo.png 를 추가하세요 -->

### 왜 쓰나요?

- **AI 한 개보다 덜 틀립니다.** Claude가 답하기 전에 ChatGPT·Gemini에게 물어보고, 서로 다르면 Claude가 확인해서 고칩니다.
- **API 키가 필요 없습니다.** 이미 가진 ChatGPT·Google 계정으로 브라우저에서 로그인만 하면 됩니다.
- **초보자용입니다.** 9단계를 하나씩 한국어로 설명하고, 할지 말지 물어봅니다. 다시 실행하면 끝난 단계는 건너뜁니다.
- **안전하게 되돌릴 수 있습니다.** 기존 설정은 백업하고, `--uninstall` 한 번이면 넣은 규칙만 지워집니다.

---

## 준비물

| 필요한 것 | 비고 |
|---|---|
| [Node.js](https://nodejs.org) **20 이상** | LTS 버전 설치 |
| Claude 구독 (Pro/Max) | Claude Code 사용 |
| ChatGPT 계정 | 무료 계정도 로그인 가능 (사용량은 요금제에 따름) |
| Google 계정 | Gemini 무료 사용 |

> API 키는 **필요 없습니다.** 이 프로그램은 키나 비밀번호를 묻거나 저장하지 않습니다.

## 실행

PowerShell(Windows) 또는 터미널(Mac/Linux)에서:

```powershell
npx multi-ai-setup
```

(GitHub에서 바로 받으려면: `npx github:JiManKim/multi-ai-setup`)

미리보기만 하려면 (아무것도 바꾸지 않음):

```powershell
npx multi-ai-setup --dry-run
```

### 옵션

| 옵션 | 하는 일 |
|---|---|
| `--dry-run` | 아무것도 바꾸지 않고 할 일만 보여 주기 |
| `-y`, `--yes` | 설치 질문에 모두 '예' (로그인은 직접) |
| `--uninstall` | `~/.claude/CLAUDE.md` 에 넣은 규칙만 지우기 |
| `-v`, `--version` | 버전 보기 |
| `-h`, `--help` | 도움말 |

## 화면에서 하는 일

질문이 나오면 **엔터 = 예** 입니다. 이미 된 단계는 자동으로 건너뜁니다.

| # | 단계 | 내가 할 일 |
|---|---|---|
| 1 | Node.js 20 이상 확인 | 없으면 안내대로 설치 후 다시 실행 |
| 2 | Claude Code 설치 | 엔터 |
| 3 | Codex(ChatGPT) 프로그램 설치 | 엔터 |
| 4 | **ChatGPT 로그인** | 브라우저가 열리면 로그인 → 터미널로 돌아오기 |
| 5 | Gemini 프로그램 설치 | 엔터 |
| 6 | **Google 로그인 + 폴더 신뢰** | Gemini 화면에서 ① Google 로그인 ② `Trust folder` 선택 ③ `/quit` 입력 |
| 7 | Claude Code에 Codex 플러그인 설치 | 엔터 |
| 8 | Claude 전역 규칙 추가 | 엔터 (기존 `~/.claude/CLAUDE.md`는 백업 후 보존) |
| 9 | ChatGPT·Gemini 응답 확인 | 기다리기 (10~30초) |

## 설치 후 확인

1. Claude Code를 껐다가 다시 켭니다.
2. `/codex:setup` 을 입력해 Codex 연결을 확인합니다.
3. 아무 질문이나 해 보세요. 답 끝에 `확인: ChatGPT ✓ · Gemini ✓` 가 붙으면 성공입니다.

## 되돌리기

- 규칙 지우기: `npx multi-ai-setup --uninstall` (직접 지우려면 `~/.claude/CLAUDE.md` 에서 `<!-- multi-ai-setup:start -->` 부터 `<!-- multi-ai-setup:end -->` 까지 삭제)
- 원래 파일로: `~/.claude/CLAUDE.md.bak-multi-ai-setup` 을 `CLAUDE.md` 로 이름 바꾸기
- 프로그램 지우기: `npm uninstall -g @openai/codex @google/gemini-cli`

## 자주 묻는 문제

- **Gemini가 `429` / `Quota exceeded`** — 무료 한도 초과입니다. 잠시 후 다시 쓰거나, 규칙의 모델 이름(`src/rules.md`의 `gemini-3.5-flash-lite`)을 바꾸세요.
- **Gemini가 "not running in a trusted directory"** — 그 폴더에서 `gemini` 를 한 번 실행해 `Trust folder` 를 고르세요.
- **`'codex' is not recognized`** — 설치 직후라면 터미널을 새로 열고 다시 실행하세요.
- **사용량이 걱정돼요** — 매 질문마다 ChatGPT·Gemini를 부르므로 각 서비스 사용량이 늘고 답이 10~20초 늦어집니다. 끄려면 위 "되돌리기"대로 규칙을 지우세요.

## 선택: 작업 끝날 때마다 ChatGPT 자동 검토

Claude Code에서:
```
/codex:setup --enable-review-gate
```

## 개발

```powershell
npm test
```
외부 패키지 없이 Node.js 내장 모듈만 씁니다. 구조: `bin/` 진입점 · `src/cli.mjs` 옵션 · `src/steps.mjs` 단계 정의 · `src/runner.mjs` 단계 실행 · `src/run.mjs` 명령 실행 · `src/claudeMd.mjs` 규칙 병합·제거 · `src/uninstall.mjs` 되돌리기.

기여는 언제나 환영입니다 → [CONTRIBUTING.md](CONTRIBUTING.md). 도움이 됐다면 ⭐ 하나 눌러 주세요!

---

**English:** see [README.en.md](README.en.md).
