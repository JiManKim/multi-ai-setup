# 기여하기 (Contributing)

처음 오픈소스에 기여하는 분도 환영합니다! 🙌

## 가장 쉬운 기여
- ⭐ 저장소에 스타 누르기
- 🐛 설치하다 막힌 부분을 [이슈](https://github.com/JiManKim/multi-ai-setup/issues/new/choose)로 알려 주기. "여기서 헷갈렸어요"도 좋은 신고입니다.
- 📝 README에서 이해하기 어려운 문장 고치기

## 코드 기여
```bash
git clone https://github.com/JiManKim/multi-ai-setup
cd multi-ai-setup
npm test                               # 외부 패키지 없음, 설치 불필요
node bin/multi-ai-setup.mjs --dry-run  # 아무것도 바꾸지 않고 실행해 보기
```

- 외부 의존성은 추가하지 않습니다 (Node.js 내장 모듈만).
- 화면에 나오는 문구는 초보자가 이해할 수 있는 한국어로 씁니다.
- 기능을 바꾸면 `test/` 에 테스트를 함께 넣어 주세요. PR을 열면 Windows·macOS·Linux에서 자동으로 테스트가 돌아갑니다.

## English
PRs and issues in English are welcome too. Zero dependencies, `npm test` to run the suite, `node bin/multi-ai-setup.mjs --dry-run` to try it without changing anything.
