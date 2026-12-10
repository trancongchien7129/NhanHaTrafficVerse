import { describe, expect, it } from "vitest";

import {
  createHazardPhotoPath,
  HAZARD_PHOTO_MAX_BYTES,
  hazardPhotoError,
} from "@/lib/hazard-photos";

describe("hazard report photos", () => {
  it("accepts JPG, PNG and WebP images up to 5 MB", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      expect(hazardPhotoError({ type, size: HAZARD_PHOTO_MAX_BYTES })).toBeNull();
    }
  });

  it("rejects an image larger than 5 MB", () => {
    expect(hazardPhotoError({ type: "image/jpeg", size: HAZARD_PHOTO_MAX_BYTES + 1 })).toBe("Ảnh phải có dung lượng không quá 5 MB.");
  });

  it("rejects files that are not supported images", () => {
    expect(hazardPhotoError({ type: "application/pdf", size: 1000 })).toBe("Chỉ nhận ảnh JPG, PNG hoặc WebP.");
  });

  it("stores each photo below the reporting user's UUID folder", () => {
    const userId = "5f7686b1-02a9-4f5c-b1aa-cf476b3a32a8";
    const path = createHazardPhotoPath(userId, { type: "image/webp" });
    expect(path.startsWith(`${userId}/`)).toBe(true);
    expect(path.endsWith(".webp")).toBe(true);
  });
});
