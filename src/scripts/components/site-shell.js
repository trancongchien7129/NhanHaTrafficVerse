import { initializeChatWidget } from "./chat.js";

const navigationItems = [
  { label: "Bản đồ", path: "pages/map.html", page: "map" },
  { label: "Học tập", path: "pages/learning.html", page: "learning" },
  { label: "Ôn GPLX", path: "pages/license.html", page: "license" },
  { label: "Kiểm tra", path: "pages/quiz.html", page: "quiz" },
  { label: "Hỏi đáp", path: "pages/ask.html", page: "ask" },
  { label: "Giới thiệu", path: "pages/about.html", page: "about" },
];

export function renderSiteShell() {
  const { body } = document;
  const siteRoot = body.dataset.siteRoot;
  const page = body.dataset.page;
  const header = document.querySelector("[data-site-header]");
  const footer = document.querySelector("[data-site-footer]");

  if (!siteRoot || !page || !(header instanceof HTMLElement) || !(footer instanceof HTMLElement)) {
    throw new Error("Thiếu cấu hình hoặc vùng hiển thị khung trang.");
  }

  initializeTheme();

  const activePage = page === "lesson" ? "learning" : page;
  const activeLogin = page === "login" ? ' aria-current="page"' : "";
  const navigation = navigationItems
    .map(({ label, path, page: itemPage, className = "" }) => {
      const current = itemPage === activePage ? ' aria-current="page"' : "";
      return `<a class="${className}" href="${siteRoot}${path}"${current}>${label}</a>`;
    })
    .join("");

  header.innerHTML = `
    <header class="site-header">
      <a class="brand" href="${siteRoot}" aria-label="Trang chủ Nhân Hà Trafficverse">
        <img class="brand-mark" src="${siteRoot}src/assets/nhan-ha-logo.png" width="48" height="48" alt="" />
        <span class="brand-name">NHÂN HÀ <span>TRAFFICVERSE</span></span>
      </a>
      <button class="menu-toggle" type="button" aria-label="Mở menu" aria-controls="primary-navigation" aria-expanded="false" data-menu-toggle>
        <span></span><span></span><span></span>
      </button>
      <nav class="site-nav" id="primary-navigation" aria-label="Điều hướng chính" data-navigation>
        ${navigation}
          <button class="theme-toggle" type="button" data-theme-toggle aria-pressed="false" aria-label="Chuyển sang chế độ tối" title="Chuyển sang chế độ tối">
            <svg class="theme-toggle__sun" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="3.5"></circle>
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path>
            </svg>
            <svg class="theme-toggle__moon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20 15.2A8.5 8.5 0 0 1 8.8 4a8.5 8.5 0 1 0 11.2 11.2Z"></path>
            </svg>
          </button>
        <div class="nav-account" data-auth-account>
          <a class="nav-login" href="${siteRoot}pages/login.html"${activeLogin} data-auth-login>Đăng nhập</a>
          <span class="nav-account-name" data-auth-name hidden></span>
          <button class="nav-login" type="button" data-auth-change-password hidden>Đổi mật khẩu</button>
          <button class="nav-login nav-logout" type="button" data-auth-logout hidden>Đăng xuất</button>
          <span class="nav-auth-message" data-auth-message role="status" aria-live="polite" hidden></span>
        </div>
      </nav>
    </header>`;

  footer.innerHTML = `
    <footer class="site-footer">
      <p>Học từ chính những cung đường quen thuộc.</p>
      <p>Dữ liệu bản đồ © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors.</p>
    </footer>`;

  const menuButton = header.querySelector("[data-menu-toggle]");
  const navigationElement = header.querySelector("[data-navigation]");

  if (!(menuButton instanceof HTMLButtonElement) || !(navigationElement instanceof HTMLElement)) {
    throw new Error("Không thể khởi tạo điều hướng trang.");
  }

  function setMenuOpen(isOpen) {
    navigationElement.dataset.open = String(isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Đóng menu" : "Mở menu");
  }

  menuButton.addEventListener("click", () => {
    setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
  });
  navigationElement.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) setMenuOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
      menuButton.focus();
    }
  });

  initializeThemeToggle(header);
  initializeAuthNavigation(header, siteRoot);
  initializeChatWidget();
}

const themeStorageKey = "nhanha-theme";

function initializeTheme() {
  let theme = "light";
  try {
    if (window.localStorage.getItem(themeStorageKey) === "dark") theme = "dark";
  } catch (error) {
    console.warn("Không thể đọc chế độ giao diện đã lưu.", error);
  }
  applyTheme(theme);
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const themeColor = theme === "dark" ? "#07111f" : "#f6faf7";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColor);
}

function initializeThemeToggle(header) {
  const themeToggle = header.querySelector("[data-theme-toggle]");
  if (!(themeToggle instanceof HTMLButtonElement)) {
    throw new Error("Không thể khởi tạo nút chuyển giao diện.");
  }

  function renderThemeState() {
    const isDark = document.documentElement.dataset.theme === "dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute("aria-label", isDark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối");
    themeToggle.title = isDark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối";
  }

  renderThemeState();
  themeToggle.addEventListener("click", () => {
    const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(theme);
    try {
      window.localStorage.setItem(themeStorageKey, theme);
    } catch (error) {
      console.warn("Không thể lưu chế độ giao diện.", error);
    }
    renderThemeState();
  });
}

function initializeAuthNavigation(header, siteRoot) {
  const loginLink = header.querySelector("[data-auth-login]");
  const accountName = header.querySelector("[data-auth-name]");
  const changePasswordButton = header.querySelector("[data-auth-change-password]");
  const logoutButton = header.querySelector("[data-auth-logout]");
  const authMessage = header.querySelector("[data-auth-message]");
  if (
    !(loginLink instanceof HTMLAnchorElement) ||
    !(accountName instanceof HTMLElement) ||
    !(changePasswordButton instanceof HTMLButtonElement) ||
    !(logoutButton instanceof HTMLButtonElement) ||
    !(authMessage instanceof HTMLElement)
  ) {
    throw new Error("Không thể khởi tạo trạng thái tài khoản trong điều hướng.");
  }

  let revision = 0;
  let supabase;
  async function renderAccount(session) {
    const currentRevision = ++revision;
    const user = session?.user ?? null;
    loginLink.hidden = Boolean(user);
    accountName.hidden = !user;
    changePasswordButton.hidden = !user;
    logoutButton.hidden = !user;
    authMessage.hidden = true;
    authMessage.textContent = "";
    if (!user) {
      accountName.textContent = "";
      return;
    }

    accountName.textContent = user.email || "Tài khoản";
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", user.id)
        .maybeSingle();
      if (error) throw error;
      if (currentRevision !== revision) return;
      accountName.textContent = data?.display_name?.trim() || user.email || "Tài khoản";
    } catch (error) {
      if (currentRevision !== revision) return;
      console.error("Không thể tải tên hiển thị từ hồ sơ Supabase.", error);
      authMessage.textContent = "Không tải được tên hồ sơ.";
      authMessage.hidden = false;
    }
  }

  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    logoutButton.textContent = "Đang đăng xuất...";
    authMessage.hidden = true;
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      window.location.assign(`${siteRoot}pages/login.html`);
    } catch (error) {
      console.error("Đăng xuất Supabase thất bại.", error);
      authMessage.textContent = "Không thể đăng xuất. Hãy thử lại.";
      authMessage.hidden = false;
      logoutButton.disabled = false;
      logoutButton.textContent = "Đăng xuất";
    }
  });

  changePasswordButton.addEventListener("click", () => {
    const currentUrl = new URL(window.location.href);
    if (
      currentUrl.pathname.endsWith("/pages/login.html") ||
      currentUrl.pathname.endsWith("/login")
    ) {
      currentUrl.searchParams.delete("mode");
      currentUrl.searchParams.delete("redirect");
    }
    const returnPath = `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`;
    const loginUrl = new URL(`${siteRoot}pages/login.html`, window.location.origin);
    loginUrl.searchParams.set("mode", "change-password");
    loginUrl.searchParams.set("redirect", returnPath);
    window.location.assign(loginUrl.href);
  });

  void import("../services/supabase.js")
    .then(({ supabase: client }) => {
      supabase = client;
      supabase.auth.onAuthStateChange((_event, session) => {
        window.setTimeout(() => {
          void renderAccount(session);
        }, 0);
      });
      return supabase.auth.getSession();
    })
    .then(({ data, error }) => {
      if (error) throw error;
      if (revision === 0) return renderAccount(data.session);
    })
    .catch((error) => {
      console.error("Không thể khởi tạo phiên Supabase trong header.", error);
      authMessage.textContent = "Không thể kiểm tra phiên đăng nhập.";
      authMessage.hidden = false;
    });
}
