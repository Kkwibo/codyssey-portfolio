// 각 기능은 "이벤트 → 상태 변경 → 화면 업데이트(render)" 순서로 동작한다.

// ==================== 1. 햄버거 메뉴 ====================
const menuToggle = document.querySelector("#menu-toggle");
const navMenu = document.querySelector("#nav-menu");

const renderMenu = () => {
  const isOpen = navMenu.classList.contains("active");
  menuToggle.textContent = isOpen ? "✕" : "☰";
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "메뉴 닫기" : "메뉴 열기");
};

menuToggle.addEventListener("click", () => {
  navMenu.classList.toggle("active");
  renderMenu();
});

// 메뉴 링크를 누르면 해당 섹션으로 이동하면서 메뉴를 닫는다
navMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("active");
    renderMenu();
  });
});

// ==================== 2. 다크 모드 ====================
const THEME_KEY = "theme";
const themeToggle = document.querySelector("#theme-toggle");

// 저장된 설정이 있으면 불러오고, 없으면 라이트 모드로 시작한다
let theme = localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";

const renderTheme = () => {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = theme;
  themeToggle.textContent = isDark ? "☀️" : "🌙";
  themeToggle.setAttribute("aria-label", isDark ? "라이트 모드로 전환" : "다크 모드로 전환");
};

themeToggle.addEventListener("click", () => {
  theme = theme === "dark" ? "light" : "dark";
  localStorage.setItem(THEME_KEY, theme);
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

// 상태: 필드별 에러 메시지(빈 문자열이면 정상)와 제출 성공 여부
const formErrors = { name: "", email: "", message: "" };
let isSubmitted = false;

const validateField = ({ name, value }) => {
  const text = value.trim();
  if (name === "name" && !text) return "이름을 입력해 주세요.";
  if (name === "email" && !text) return "이메일을 입력해 주세요.";
  if (name === "email" && !EMAIL_PATTERN.test(text)) return "이메일 형식이 올바르지 않습니다. 예: name@example.com";
  if (name === "message" && !text) return "메시지를 입력해 주세요.";
  return "";
};

const renderForm = () => {
  formFields.forEach((field) => {
    const error = formErrors[field.name];
    field.classList.toggle("invalid", error !== "");
    field.setAttribute("aria-invalid", String(error !== ""));
    document.querySelector(`#${field.name}-error`).textContent = error;
  });
  formSuccess.textContent = isSubmitted ? "입력 내용이 확인되었습니다. 감사합니다!" : "";
};

// 에러가 표시된 필드는 입력할 때마다 다시 검사한다
formFields.forEach((field) => {
  field.addEventListener("input", () => {
    if (formErrors[field.name]) formErrors[field.name] = validateField(field);
    isSubmitted = false;
    renderForm();
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault(); // 페이지가 새로고침되는 기본 동작을 막는다

  formFields.forEach((field) => {
    formErrors[field.name] = validateField(field);
  });
  const firstInvalid = [...formFields].find((field) => formErrors[field.name]);

  isSubmitted = !firstInvalid;
  if (isSubmitted) contactForm.reset();
  renderForm();
  if (firstInvalid) firstInvalid.focus();
});

// ==================== 7. GitHub API 연동 ====================
const GITHUB_USER = "Kkwibo";
const PROJECT_COUNT = 6; // 최근에 수정한 순서로 보여줄 최대 저장소 개수
const HIDDEN_REPOS = ["test2", "kkkk"]; // 카드로 보여주지 않을 저장소
const REPOS_URL = `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`;
const projectList = document.querySelector("#project-list");

// 상태: status는 "loading" | "success" | "error" | "empty" 중 하나
let projects = { status: "loading", repos: [] };

// 외부에서 받은 글자가 HTML 태그로 실행되지 않게 바꾼다
const escapeHtml = (text) => {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
};

const createCard = ({ name, description, language, stargazers_count: stars, html_url: url }) => `
  <article class="project-card">
    <h3><a href="${encodeURI(url)}">${escapeHtml(name)}</a></h3>
    <p>${escapeHtml(description ?? "설명이 없습니다.")}</p>
    <p class="project-meta">${escapeHtml(language ?? "기타")} · ⭐ ${stars}</p>
  </article>
`;

const renderProjects = () => {
  const { status, repos } = projects;
  const views = {
    loading: () => `<div class="status" role="status"><div class="spinner"></div><p>로딩 중...</p></div>`,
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
  projects = { status: "loading", repos: [] };
  renderProjects();

  try {
    const response = await fetch(REPOS_URL);
    // fetch는 403, 404 응답을 에러로 보지 않으므로 직접 확인한다
    if (!response.ok) throw new Error(`GitHub API 응답 오류: ${response.status}`);
    const allRepos = await response.json();
    const repos = allRepos
      .filter(({ name }) => !HIDDEN_REPOS.includes(name))
      .slice(0, PROJECT_COUNT);
    projects = { status: repos.length > 0 ? "success" : "empty", repos };
  } catch (error) {
    console.error(error);
    projects = { status: "error", repos: [] };
  }
  renderProjects();
};

// 다시 시도 버튼은 나중에 생기므로 부모 요소에서 클릭을 받는다
projectList.addEventListener("click", (event) => {
  if (event.target.closest("#retry-button")) loadProjects();
});

loadProjects();
