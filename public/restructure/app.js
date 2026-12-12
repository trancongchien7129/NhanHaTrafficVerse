// Điều khiển menu điều hướng trên màn hình nhỏ bằng JavaScript thuần.
const menuButton = document.querySelector("[data-menu-toggle]");
const navigation = document.querySelector("[data-navigation]");

if (!(menuButton instanceof HTMLButtonElement) || !(navigation instanceof HTMLElement)) {
  throw new Error("Không tìm thấy các thành phần điều hướng của trang.");
}

// Mở hoặc đóng menu và đồng bộ trạng thái trợ năng.
function setMenuOpen(isOpen) {
  navigation.dataset.open = String(isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Đóng menu" : "Mở menu");
}

// Đóng menu khi người dùng nhấn Escape.
function handleDocumentKeydown(event) {
  if (event.key !== "Escape") {
    return;
  }

  setMenuOpen(false);
  menuButton.focus();
}

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  setMenuOpen(!isOpen);
});

navigation.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) {
    setMenuOpen(false);
  }
});

document.addEventListener("keydown", handleDocumentKeydown);
