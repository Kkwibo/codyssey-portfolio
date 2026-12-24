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
