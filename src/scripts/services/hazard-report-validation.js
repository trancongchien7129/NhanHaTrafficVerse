import { HAZARD_CATEGORIES } from "../../data/nhanha.js";

export const HAZARD_PHOTO_MAX_BYTES = 5 * 1024 * 1024;
const PHOTO_EXTENSIONS = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

// Kiểm tra dữ liệu báo cáo và ảnh trước khi gửi lên dịch vụ.
export function getHazardReportValidationErrors({ category, title, description, latitude, longitude, photo }) {
  const errors = {};
  const lat = Number(latitude);
  const lng = Number(longitude);

  if (!HAZARD_CATEGORIES.some((item) => item.id === category)) {
    errors.category = "Vui lòng chọn danh mục.";
  }
  if (typeof title !== "string" || title.trim().length < 3 || title.trim().length > 120) {
    errors.title = "Tiêu đề cần có từ 3 đến 120 ký tự.";
  }
  if (typeof description !== "string" || !description.trim() || description.length > 1000) {
    errors.description = "Vui lòng nhập mô tả, tối đa 1.000 ký tự.";
  }
  if (!String(latitude ?? "").trim() || !Number.isFinite(lat) || lat < 20.4 || lat > 20.7) {
    errors.latitude = "Vĩ độ phải nằm trong khoảng 20.4–20.7.";
  }
  if (!String(longitude ?? "").trim() || !Number.isFinite(lng) || lng < 106 || lng > 106.25) {
    errors.longitude = "Kinh độ phải nằm trong khoảng 106–106.25.";
  }
  // Từ chối ảnh có định dạng không được hỗ trợ.
  if (photo && !PHOTO_EXTENSIONS.has(photo.type)) {
    errors.photo = "Chỉ nhận ảnh JPEG, PNG hoặc WebP.";
  } else if (photo && (photo.size <= 0 || photo.size > HAZARD_PHOTO_MAX_BYTES)) {
    errors.photo = "Ảnh phải có dung lượng lớn hơn 0 và không vượt quá 5 MB.";
  }

  return errors;
}

// Tạo đường dẫn ảnh nằm trong thư mục riêng của người gửi báo cáo.
export function createHazardPhotoPath(userId, photoType) {
  const extension = PHOTO_EXTENSIONS.get(photoType);
  // Không tạo đường dẫn nếu MIME không nằm trong danh sách ảnh được chấp nhận.
  if (!extension) {
    throw new Error("Định dạng ảnh không được hỗ trợ.");
  }

  return `${userId}/${crypto.randomUUID()}.${extension}`;
}
