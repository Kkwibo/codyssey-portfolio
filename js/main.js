// 각 기능은 "이벤트 → 상태 변경 → 화면 업데이트(render)" 순서로 동작한다.
//
// 이벤트는 HTML의 onclick 대신 addEventListener로 연결한다.
// - HTML(구조)과 JS(동작)가 분리되어 유지보수하기 쉽다.
// - 한 요소에 여러 이벤트 처리를 연결해도 서로 덮어쓰지 않는다.
// - 페이지가 열릴 때 한 번만 등록하고 render 함수 안에서는 등록하지 않아, 중복 실행을 막는다.

// ==================== 0. 상태 (STATE) ====================
const THEME_KEY = "theme";

// 화면을 결정하는 값을 한곳에 모은다. 이벤트는 STATE만 바꾸고, render 함수는 STATE만 읽는다.
const STATE = {
  isMenuOpen: false,
  // 저장된 설정이 있으면 불러오고, 없으면 라이트 모드로 시작한다
  theme: localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light",
  form: {
    errors: { name: "", email: "", message: "" }, // 빈 문자열이면 정상
    isSubmitted: false,
  },
  projects: {
    status: "loading", // "loading" | "success" | "error" | "empty"
    repos: [],
  },
};

// ==================== 1. 햄버거 메뉴 ====================
const menuToggle = document.querySelector("#menu-toggle");
const navMenu = document.querySelector("#nav-menu");

const renderMenu = () => {
  const isOpen = STATE.isMenuOpen;
  navMenu.classList.toggle("active", isOpen);
  menuToggle.textContent = isOpen ? "✕" : "☰";
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "메뉴 닫기" : "메뉴 열기");
};

menuToggle.addEventListener("click", () => {
  STATE.isMenuOpen = !STATE.isMenuOpen;
  renderMenu();
});

// 메뉴 링크를 누르면 해당 섹션으로 이동하면서 메뉴를 닫는다
navMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    STATE.isMenuOpen = false;
    renderMenu();
  });
});

// ==================== 2. 다크 모드 ====================
const themeToggle = document.querySelector("#theme-toggle");

const renderTheme = () => {
  const isDark = STATE.theme === "dark";
  // CSS의 [data-theme="dark"], .dark 규칙이 색상 변수를 바꾼다
  document.documentElement.dataset.theme = STATE.theme;
  document.documentElement.classList.toggle("dark", isDark);
  themeToggle.textContent = isDark ? "☀️" : "🌙";
  themeToggle.setAttribute("aria-label", isDark ? "라이트 모드로 전환" : "다크 모드로 전환");
};

themeToggle.addEventListener("click", () => {
  STATE.theme = STATE.theme === "dark" ? "light" : "dark";
  localStorage.setItem(THEME_KEY, STATE.theme);
  renderTheme();
});

renderTheme();

// ==================== 3. 스크롤 탑 버튼 ====================
const SCROLL_TOP_THRESHOLD = 300; // 버튼이 나타나는 스크롤 위치(px)
const scrollTopButton = document.querySelector("#scroll-top");

const renderScrollTop = () => {
  scrollTopButton.classList.toggle("visible", window.scrollY >= SCROLL_TOP_THRESHOLD);
};

window.addEventListener("scroll", renderScrollTop);

// 부드러운 이동은 CSS의 scroll-behavior: smooth가 처리한다
scrollTopButton.addEventListener("click", () => {
  window.scrollTo({ top: 0 });
});

renderScrollTop();

// ==================== 4. 스크롤 시 헤더 스타일 변경 ====================
const HEADER_SCROLL_THRESHOLD = 60; // 헤더 배경색이 바뀌는 스크롤 위치(px)
const header = document.querySelector("#header");

const renderHeader = () => {
  header.classList.toggle("scrolled", window.scrollY >= HEADER_SCROLL_THRESHOLD);
};

window.addEventListener("scroll", renderHeader);

renderHeader();

// ==================== 5. 스크롤 애니메이션 ====================
const FADE_IN_THRESHOLD = 0.2; // 섹션이 20% 이상 보이면 나타난다

const fadeInObserver = new IntersectionObserver((entries) => {
  entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    target.classList.add("visible");
    fadeInObserver.unobserve(target); // 한 번 나타난 섹션은 더 관찰하지 않는다
  });
}, { threshold: FADE_IN_THRESHOLD });

document.querySelectorAll(".section").forEach((section) => {
  section.classList.add("fade-in");
  fadeInObserver.observe(section);
});

// ==================== 6. 폼 검증 ====================
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // 예: name@example.com
const contactForm = document.querySelector("#contact-form");
const formSuccess = document.querySelector("#form-success");
const formFields = contactForm.querySelectorAll("input, textarea");

const validateField = ({ name, value }) => {
  const text = value.trim();
  if (name === "name" && !text) return "이름을 입력해 주세요.";
  if (name === "email" && !text) return "이메일을 입력해 주세요.";
  if (name === "email" && !EMAIL_PATTERN.test(text)) return "이메일 형식이 올바르지 않습니다. 예: name@example.com";
  if (name === "message" && !text) return "메시지를 입력해 주세요.";
  return "";
};

const renderForm = () => {
  const { errors, isSubmitted } = STATE.form;
  formFields.forEach((field) => {
    const error = errors[field.name];
    field.classList.toggle("invalid", error !== "");
    field.setAttribute("aria-invalid", String(error !== ""));
    document.querySelector(`#${field.name}-error`).textContent = error;
  });
  formSuccess.textContent = isSubmitted ? "입력 내용이 확인되었습니다. 감사합니다!" : "";
};

// 에러가 표시된 필드는 입력할 때마다 다시 검사한다
formFields.forEach((field) => {
  field.addEventListener("input", () => {
    const { errors } = STATE.form;
    if (errors[field.name]) errors[field.name] = validateField(field);
    STATE.form.isSubmitted = false;
    renderForm();
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault(); // 페이지가 새로고침되는 기본 동작을 막는다

  formFields.forEach((field) => {
    STATE.form.errors[field.name] = validateField(field);
  });
  const firstInvalid = [...formFields].find((field) => STATE.form.errors[field.name]);

  STATE.form.isSubmitted = !firstInvalid;
  if (STATE.form.isSubmitted) contactForm.reset();
  renderForm();
  if (firstInvalid) firstInvalid.focus();
});

// ==================== 7. GitHub API 연동 ====================
const GITHUB_USER = "Kkwibo";
const PROJECT_COUNT = 6; // 최근에 수정한 순서로 보여줄 최대 저장소 개수
const HIDDEN_REPOS = ["test2", "kkkk"]; // 카드로 보여주지 않을 저장소
const REPOS_URL = `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`;
const projectList = document.querySelector("#project-list");

// 외부에서 받은 글자가 HTML 태그로 실행되지 않게 바꾼다
const escapeHtml = (text) => {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
};

// 저장소 데이터 1개를 카드 HTML 1개로 바꾼다
const createCard = ({ name, description, language, stargazers_count: stars, html_url: url }) => `
  <article class="project-card">
    <h3><a href="${encodeURI(url)}">${escapeHtml(name)}</a></h3>
    <p>${escapeHtml(description ?? "설명이 없습니다.")}</p>
    <p class="project-meta">${escapeHtml(language ?? "기타")} · ⭐ ${stars}</p>
  </article>
`;

const renderProjects = () => {
  const { status, repos } = STATE.projects;
  const views = {
    loading: () => `<div class="status" role="status"><div class="spinner"></div><p>로딩 중...</p></div>`,
    // map: 저장소 배열을 카드 HTML 배열로 변환
    success: () => repos.map(createCard).join(""),
    error: () => `
      <div class="status" role="alert">
        <p>프로젝트를 불러올 수 없습니다.</p>
        <button class="button" id="retry-button" type="button">다시 시도</button>
      </div>`,
    empty: () => `<p class="status" role="status">표시할 프로젝트가 없습니다.</p>`,
  };
  projectList.innerHTML = views[status]();
};

const loadProjects = async () => {
  STATE.projects = { status: "loading", repos: [] };
  renderProjects();

  try {
    const response = await fetch(REPOS_URL);
    // fetch는 403, 404 응답을 에러로 보지 않으므로 직접 확인한다
    if (!response.ok) throw new Error(`GitHub API 응답 오류: ${response.status}`);
    const allRepos = await response.json();
    // filter: 숨길 저장소를 제외하고, slice: 최대 개수만 남긴다
    const repos = allRepos
      .filter(({ name }) => !HIDDEN_REPOS.includes(name))
      .slice(0, PROJECT_COUNT);
    // 응답은 정상이지만 보여줄 저장소가 없으면 에러가 아니라 빈 상태로 처리한다
    STATE.projects = { status: repos.length > 0 ? "success" : "empty", repos };
  } catch (error) {
    // 네트워크 끊김, 403(호출 한도 초과) 등 모든 실패가 여기로 모인다
    console.error(error);
    STATE.projects = { status: "error", repos: [] };
  }
  renderProjects();
};

// 이벤트 위임: 다시 시도 버튼은 화면을 그릴 때마다 새로 만들어진다.
// 버튼마다 이벤트를 다시 등록하지 않도록, 사라지지 않는 부모 요소에 한 번만 등록한다.
projectList.addEventListener("click", (event) => {
  if (event.target.closest("#retry-button")) loadProjects();
});

loadProjects();
