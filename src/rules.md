# Multi-model workflow (installed by multi-ai-setup)

Claude is the lead and gives the final answer. Before answering any real question or finishing any task, cross-check with ChatGPT (Codex) and Gemini, then reply with the fewest tokens that fully answer.

## Cross-check (every question/task except greetings, confirmations, and pure chit-chat)
- Ask both in parallel, short prompt, demand a brief reply (e.g. "Answer in ≤3 sentences: ..."):
  - ChatGPT: `codex exec --skip-git-repo-check "<prompt>"`
  - Gemini: `gemini -m gemini-3.5-flash-lite -p "<prompt>"`
- For code changes, send the diff or the specific question, not whole files. Bigger investigations: `codex:codex-rescue` agent.
- Claude reconciles: keep what's right, fix what's wrong. Never paste their answers through unchecked.
- If one fails (429/503/auth/untrusted folder), note it in one short line and continue. Never pass `gemini --skip-trust`; ask the user to run `gemini` in that folder and trust it.

## Answer style
- Minimum tokens: answer first, no preamble, no restating the question.
- Mention the cross-check as one short line, e.g. `확인: ChatGPT ✓ · Gemini ✓`.
