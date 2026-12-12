import { supabase } from "./supabase.js";
import {
  createHazardPhotoPath,
  getHazardReportValidationErrors,
} from "./hazard-report-validation.js";

const HAZARD_PHOTO_BUCKET = "hazard-photos";

export async function loadApprovedHazardReports() {
  const { data, error } = await supabase
    .from("hazard_reports")
    .select("id,lat,lng,category,title,description,photo_path,status,created_at")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw error;
  return (data ?? []).filter((report) => report.status === "approved");
}

export async function createHazardPhotoUrl(path) {
  const { data, error } = await supabase.storage.from(HAZARD_PHOTO_BUCKET).createSignedUrl(path, 60 * 60);
  if (error) throw error;
  return data.signedUrl;
}

export async function createHazardReport({ category, title, description, latitude, longitude, photo }) {
  const validationErrors = getHazardReportValidationErrors({
    category,
    title,
    description,
    latitude,
    longitude,
    photo,
  });
  if (Object.keys(validationErrors).length) {
    throw new Error(Object.values(validationErrors)[0]);
  }

  const { data, error: authError } = await supabase.auth.getSession();
  if (authError) throw authError;
  if (!data.session?.user) {
    const error = new Error("Vui lòng đăng nhập để gửi báo cáo.");
    error.code = "AUTH_REQUIRED";
    throw error;
  }

  const user = data.session.user;
  let photoPath = null;
  // Tạo đường dẫn theo thư mục người dùng trước khi tải ảnh lên Storage.
  if (photo) {
    photoPath = createHazardPhotoPath(user.id, photo.type);
    const { error } = await supabase.storage.from(HAZARD_PHOTO_BUCKET).upload(photoPath, photo, {
      contentType: photo.type,
      upsert: false,
    });
    if (error) throw error;
  }

  let reportError;
  try {
    const { error } = await supabase.from("hazard_reports").insert({
      user_id: user.id,
      category,
      title: title.trim(),
      description: description.trim(),
      lat: Number(latitude),
      lng: Number(longitude),
      photo_path: photoPath,
      status: "pending",
    });
    reportError = error;
  } catch (error) {
    reportError = error;
  }

  if (reportError) {
    if (photoPath) {
      let cleanupError;
      try {
        const { error } = await supabase.storage.from(HAZARD_PHOTO_BUCKET).remove([photoPath]);
        cleanupError = error;
      } catch (error) {
        cleanupError = error;
      }
      if (cleanupError) {
        const error = new Error(
          `Không tạo được báo cáo (${reportError.message || "lỗi không xác định"}); ảnh đã tải lên cũng chưa xóa được (${cleanupError.message || "lỗi không xác định"}).`,
        );
        error.cause = reportError;
        throw error;
      }
    }
    throw reportError;
  }
}
