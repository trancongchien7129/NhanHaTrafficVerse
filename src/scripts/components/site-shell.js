import { initializeAskWidget } from "./ask-widget.js";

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
        <img class="brand-mark" src="${siteRoot}src/assets/trafficverse-mark.svg" width="38" height="38" alt="" />
        <span class="brand-name">NHÂN HÀ <span>TRAFFICVERSE</span></span>
      </a>
      <button class="menu-toggle" type="button" aria-label="Mở menu" aria-controls="primary-navigation" aria-expanded="false" data-menu-toggle>
        <span></span><span></span><span></span>
      </button>
      <nav class="site-nav" id="primary-navigation" aria-label="Điều hướng chính" data-navigation>
        ${navigation}
        <div class="nav-account" data-auth-account>
          <a class="nav-login" href="${siteRoot}pages/login.html"${activeLogin} data-auth-login>Đăng nhập</a>
          <span class="nav-account-name" data-auth-name hidden></span>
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

  initializeAuthNavigation(header, siteRoot);
  initializeAskWidget(siteRoot);
}

function initializeAuthNavigation(header, siteRoot) {
  const loginLink = header.querySelector("[data-auth-login]");
  const accountName = header.querySelector("[data-auth-name]");
  const logoutButton = header.querySelector("[data-auth-logout]");
  const authMessage = header.querySelector("[data-auth-message]");
  if (
    !(loginLink instanceof HTMLAnchorElement) ||
    !(accountName instanceof HTMLElement) ||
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
