export const HAZARD_PHOTO_BUCKET = "hazard-photos";
export const HAZARD_PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const HAZARD_PHOTO_ACCEPT = "image/jpeg,image/png,image/webp";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Return a learner-friendly validation error, or null when the photo can be uploaded. */
export function hazardPhotoError(file: Pick<File, "type" | "size">) {
  if (!EXTENSIONS[file.type]) return "Chỉ nhận ảnh JPG, PNG hoặc WebP.";
  if (file.size <= 0) return "Tệp ảnh đang trống. Hãy chọn một ảnh khác.";
  if (file.size > HAZARD_PHOTO_MAX_BYTES) return "Ảnh phải có dung lượng không quá 5 MB.";
  return null;
}

/** Storage policy requires every report photo to live below its owner's UUID folder. */
export function createHazardPhotoPath(userId: string, file: Pick<File, "type">) {
  const extension = EXTENSIONS[file.type];
  if (!extension) throw new Error("Định dạng ảnh không được hỗ trợ.");
  return `${userId}/${crypto.randomUUID()}.${extension}`;
}
