# multi-ai-setup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `npx github:<계정>/multi-ai-setup` 한 줄로 Claude Code + ChatGPT(Codex) + Gemini 교차 확인 환경을 설치하는 초보자용 CLI.

**Architecture:** 단계 목록(`check`/`run`)을 순서대로 돌리는 작은 러너. 이미 된 단계는 건너뛰고, 실패해도 다음 단계로 계속하며 끝에 요약표를 낸다. 셸 명령은 한 래퍼로만 실행해 `--dry-run`과 테스트를 쉽게 한다.

**Tech Stack:** Node.js ≥ 20, ESM, 내장 모듈만(`node:child_process`, `node:readline/promises`, `node:fs`, `node:os`, `node:path`, `node:test`).

**Spec:** `docs/superpowers/specs/2026-12-08-multi-ai-setup-design.md`

## Global Constraints
- Node ≥ 20. 외부 의존성 0개. `package.json` `"type": "module"`, `"engines": {"node": ">=20"}`.
- 사용자에게 보이는 문구는 모두 한국어. README는 한국어 + 영어 요약.
- 사용자 파일 수정 전 백업(`<파일>.bak-multi-ai-setup`). API 키·비밀번호를 묻거나 저장하지 않음.
- 모든 명령은 실행 전 `▶ <명령>` 한 줄로 알린다.
- 마커: `<!-- multi-ai-setup:start -->` / `<!-- multi-ai-setup:end -->`.
- 작업 폴더: `~/.multi-ai-setup`. Gemini 모델: `gemini-3.5-flash-lite`.

## Review Focus
1. Windows 사용자 이름에 한글·공백이 있는 홈 경로 → 경로가 깨지지 않아야 함 (Task 2 테스트).
2. 명령이 없을 때(ENOENT, "is not recognized") → `check`가 false를 돌려줄 뿐 프로그램이 죽지 않아야 함 (Task 2 테스트).
3. 두 번 실행 → CLAUDE.md 블록이 중복되지 않고 교체됨 (Task 1 테스트).
4. CRLF 줄바꿈의 기존 CLAUDE.md → 블록 밖 내용이 바이트 그대로 보존 (Task 1 테스트).
5. 입력이 TTY가 아님(파이프, CI) → 질문은 기본값 "아니오"로 처리하고 멈추지 않음 (Task 3 테스트).

---

### Task 1: 프로젝트 뼈대 + CLAUDE.md 병합

**Files:**
- Create: `package.json`, `LICENSE` (MIT, 2026), `.gitignore` (`node_modules/`), `src/claudeMd.mjs`, `src/rules.md`, `test/claudeMd.test.mjs`

**Interfaces:**
- Produces: `mergeRules(existing: string, rules: string) -> string`, `hasRules(existing: string) -> boolean`, `RULES_PATH` (URL of `src/rules.md`).

- [ ] **Step 1:** `git init` in `multi-ai-setup/`, create `package.json` (`name: "multi-ai-setup"`, `version: "0.1.0"`, `bin: {"multi-ai-setup": "bin/multi-ai-setup.mjs"}`, `scripts.test: "node --test"`, `files: ["bin","src"]`, `license: "MIT"`).
- [ ] **Step 2: Write failing tests** in `test/claudeMd.test.mjs`:
  - `mergeRules("", R)` === `START + "\n" + R + "\n" + END + "\n"`
  - `mergeRules("# Mine\n", R)` starts with `"# Mine\n"` and contains block once
  - `mergeRules(mergeRules("a\n", R1), R2)` contains `R2`, not `R1`, exactly one START
  - CRLF: `mergeRules("x\r\ny\r\n", R)` starts with `"x\r\ny\r\n"`
  - `hasRules(mergeRules("", R))` true; `hasRules("plain")` false
- [ ] **Step 3:** Run `node --test` → FAIL (module missing).
- [ ] **Step 4:** Implement in `src/claudeMd.mjs`: replace existing START…END span if present, else append (add `\n` separator if `existing` doesn't end with newline).
- [ ] **Step 5:** Write `src/rules.md` = the "Multi-model workflow" rules (copy of current `~/.claude/CLAUDE.md` body: cross-check with `codex exec --skip-git-repo-check` and `gemini -m gemini-3.5-flash-lite -p`, minimal-token answers, `확인:` line, never `--skip-trust`).
- [ ] **Step 6:** `node --test` → PASS. Commit `feat: CLAUDE.md rule merge`.

### Task 2: 명령 실행 래퍼

**Files:** Create `src/run.mjs`, `test/run.test.mjs`

**Interfaces:**
- Produces: `run(command: string, opts?: {dryRun?: boolean, interactive?: boolean, cwd?: string, log?: (s:string)=>void}) -> Promise<{ok: boolean, code: number|null, stdout: string}>`; `exists(command: string) -> Promise<boolean>` (= `run(command + " --version")` ok, quiet).

- [ ] **Step 1: Failing tests:**
  - `run("node --version")` → `ok` true, `stdout` matches `/^v\d+/`
  - `run("definitely-not-a-cmd-xyz")` → resolves `ok` false (no throw)
  - `run("node --version", {dryRun: true})` → `ok` true, `stdout` `""`, logs `"▶ node --version"`
  - `run('node -e "console.log(process.cwd())"', {cwd: <tmp dir named "한글 폴더">})` → stdout contains `"한글 폴더"`
  - `exists("node")` true; `exists("definitely-not-a-cmd-xyz")` false
- [ ] **Step 2:** `node --test` → FAIL.
- [ ] **Step 3:** Implement with `spawn(command, {shell: true, cwd, stdio: interactive ? "inherit" : "pipe"})`; always log `▶ command` first; resolve on `close`/`error`, never reject. `shell: true` is safe: commands are constants from this package, never user input.
- [ ] **Step 4:** `node --test` → PASS. Commit `feat: command runner`.

### Task 3: 단계 러너 + 질문

**Files:** Create `src/runner.mjs`, `test/runner.test.mjs`

**Interfaces:**
- Produces: `type Step = {id: string, title: string, why: string, check: () => Promise<boolean>, run: () => Promise<boolean>, fatal?: boolean}`;
  `runSteps(steps: Step[], io: {ask: (q:string)=>Promise<boolean>, log: (s:string)=>void}) -> Promise<Array<{id, title, status: "already"|"done"|"failed"|"declined"}>>`;
  `makeAsk(input, output) -> (q:string)=>Promise<boolean>` (Y/n, default yes on TTY; returns false immediately when `input.isTTY` is falsy).
- [ ] **Step 1: Failing tests** (fake steps, fake `ask`/`log`):
  - `check` true → status `"already"`, `run` not called, `ask` not called
  - `check` false, `ask` true, `run` true → `"done"`
  - `run` false → `"failed"` and next step still runs
  - `fatal: true` + `run` false → later steps not run (absent from result)
  - `ask` false → `"declined"`, `run` not called
  - `makeAsk({isTTY: false}, out)` resolves false without reading
- [ ] **Step 2:** FAIL → **Step 3:** implement (`log` title + `why` before asking) → **Step 4:** PASS. Commit `feat: step runner`.

### Task 4: 실제 단계 + 진입점

**Files:** Create `src/steps.mjs`, `bin/multi-ai-setup.mjs` (shebang `#!/usr/bin/env node`)

**Interfaces:**
- Consumes: `run`, `exists` (Task 2); `mergeRules`, `hasRules`, `RULES_PATH` (Task 1); `runSteps`, `makeAsk` (Task 3).
- Produces: `makeSteps({dryRun: boolean, home: string}) -> Step[]` with ids in spec order: `node, claude, codex, codexLogin, gemini, geminiLogin, codexPlugin, rules, verify`.

- [ ] **Step 1:** Implement steps per spec table (spec §단계 rows 1–9, exact commands there). Specifics:
  - `node`: check `process.versions.node` major ≥ 20; run prints nodejs.org LTS 안내 and returns false; `fatal: true`.
  - `codexLogin`: check `run("codex login status")`.ok; run `codex login` interactive.
  - `geminiLogin`: check `oauth_creds.json` exists AND `trustedFolders.json` (JSON object keys) includes `~/.multi-ai-setup` path; run: `mkdirSync(~/.multi-ai-setup)`, log "로그인 → '이 폴더 신뢰' 선택 → /quit 입력", then `gemini` interactive with that cwd.
  - `codexPlugin`: first confirm syntax with `claude plugin --help`; check `claude plugin list` stdout includes `codex@openai-codex`.
  - `rules`: backup then write `mergeRules(old, rules.md)` to `~/.claude/CLAUDE.md` (create dir if missing).
  - `verify`: both `Say OK` calls in `~/.multi-ai-setup`; returns true only if both ok; logs each result.
  - `dryRun`: `run` already no-ops; `rules` and `geminiLogin` must also skip fs writes.
- [ ] **Step 2:** bin: parse `--dry-run`, `--help`; print 인사말, run, then 요약표 (✔ 완료 / ✔ 이미 완료 / ✖ 실패 / – 건너뜀) and 다음 할 일: "Claude Code 재시작 → `/codex:setup`", "새 폴더에서 Gemini 처음 쓸 때 그 폴더 신뢰".
- [ ] **Step 3: Verify:** `node bin/multi-ai-setup.mjs --dry-run < /dev/null` → exits 0, prints every step title, writes no files (`git status` clean, `~/.claude/CLAUDE.md` mtime unchanged). Then on this PC (already set up): `node bin/multi-ai-setup.mjs` → most steps "이미 완료", verify ✔.
- [ ] **Step 4:** `node --test` all PASS. Commit `feat: setup steps and CLI`.

### Task 5: 문서 (README)

**Files:** Create `README.md`

- [ ] **Step 1:** Korean first: 무엇을 해 주나(3줄) → 준비물(Node 20+, ChatGPT 계정, Google 계정, Claude 구독) → 실행 한 줄 → 단계별로 화면에 무엇이 나오고 무엇을 누르는지(로그인 2곳) → 설치 후 확인 방법(새 Claude Code 세션에서 질문 → 끝에 `확인: ChatGPT ✓ · Gemini ✓`) → 되돌리기(백업 파일, 마커 블록 삭제) → 자주 묻는 문제(Gemini 429/폴더 신뢰, 모델 이름 바뀌면 `src/rules.md`) → 선택: 리뷰 게이트 `/codex:setup --enable-review-gate`. Then `## English` summary (~10 lines). Screenshot placeholder `docs/demo.png`.
- [ ] **Step 2:** Check every command in README matches `src/steps.mjs`. Commit `docs: README`.
