# 이창환 포트폴리오

외부 라이브러리 없이 순수 HTML, CSS, JavaScript로 만든 반응형 자기소개 웹사이트입니다.

- **배포 URL:** https://kkwibo.github.io/codyssey-portfolio/
- **저장소:** https://github.com/Kkwibo/codyssey-portfolio

## 사용 기술

- **HTML5:** 시맨틱 태그로 구조 작성
- **CSS3:** CSS 변수, Flexbox(네비게이션), Grid(프로젝트 카드), 미디어 쿼리
- **JavaScript(ES6+):** DOM 조작, 이벤트 처리, `fetch`와 `async/await`, Intersection Observer, `localStorage`
- **GitHub REST API:** 저장소 목록 조회
- **GitHub Pages:** 배포

## 주요 기능

- **반응형 레이아웃:** 모바일 퍼스트로 작성했으며 768px(태블릿)과 1024px(데스크톱)에서 레이아웃이 바뀝니다.
- **햄버거 메뉴:** 768px 미만에서 버튼으로 메뉴를 여닫습니다.
- **다크 모드:** 설정을 `localStorage`에 저장해 새로고침 후에도 유지합니다.
- **프로젝트 카드:** GitHub API로 저장소를 최근 수정 순으로 최대 6개 보여줍니다. 로딩, 에러(다시 시도 버튼), 빈 상태를 각각 표시합니다.
- **문의 폼 검증:** 빈 칸과 이메일 형식을 검사하고 입력 칸 아래에 에러 메시지를 표시합니다. 입력 검증까지만 구현했으며 실제 메일은 전송하지 않습니다.

### 스크롤 기준값

| 기능 | 기준값 | `js/main.js`의 상수 |
|---|---|---|
| 스크롤 탑 버튼 표시 | 300px 이상 | `SCROLL_TOP_THRESHOLD` |
| 헤더 배경색 변경 | 60px 이상 | `HEADER_SCROLL_THRESHOLD` |
| 섹션 등장 애니메이션 | 섹션이 20% 이상 보일 때(threshold 0.2) | `FADE_IN_THRESHOLD` |

## 상태 관리 흐름

모든 기능은 **사용자 이벤트 → 상태 변경 → 화면 업데이트** 순서로 동작합니다.

| 이벤트 | 상태 | 화면 업데이트 |
|---|---|---|
| 다크 모드 버튼 클릭 | `theme` | `renderTheme()`이 전체 색상과 아이콘 변경 |
| 페이지 열기, 다시 시도 클릭 | `projects.status` | `renderProjects()`가 로딩, 카드, 에러, 빈 상태 중 하나를 표시 |
| 폼 입력, 제출 | `formErrors`, `isSubmitted` | `renderForm()`이 에러 또는 성공 메시지 표시 |

## 폴더 구조

```text
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── images/
│   ├── profile.svg
│   └── screenshots/
└── README.md
```

## 실행 방법

저장소를 내려받아 VS Code로 연 뒤, `index.html`을 Live Server로 실행합니다.

GitHub API는 인증 없이 호출하면 시간당 60회로 제한됩니다. 한도를 넘으면 Projects 섹션에 에러 화면이 표시됩니다.

## 스크린샷

### 데스크톱

![데스크톱 화면](images/screenshots/desktop.png)

### 다크 모드

![다크 모드 화면](images/screenshots/dark.png)

### 모바일

<img src="images/screenshots/mobile.png" alt="모바일 화면" width="320">
