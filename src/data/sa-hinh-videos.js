export const SA_HINH_VIDEO_GROUPS = [
  {
    id: "do-thi",
    label: "Đô thị",
    files: [
      "video sa hình (giao thông đô thị 1).webm",
      "video sa hình (giao thông đô thị 2).webm",
      "video sa hình (giao thông đô thị 3).webm",
      "video sa hình (giao thông đô thị 4).webm",
      "video sa hình (giao thông đô thị 5).webm",
      "video sa hình (giao thông đô thị 6).webm",
    ],
  },
  {
    id: "ngoai-do-thi",
    label: "Ngoài đô thị",
    files: [
      "video sa hình (giao thông ngoài đô thị 1).webm",
      "video sa hình (giao thông ngoài đô thị 2).webm",
      "video sa hình (giao thông ngoài đô thị 3).webm",
      "video sa hình (giao thông ngoài đô thị 4).webm",
      "video sa hình (giao thông ngoài đô thị 5).webm",
      "video sa hình (giao thông ngoài đô thị 6).webm",
    ],
  },
  {
    id: "cao-toc",
    label: "Cao tốc",
    files: [
      "video sa hình (giao thông trên cao tốc 1).webm",
      "video sa hình (giao thông trên cao tốc 2.webm",
      "video sa hình (giao thông trên cao tốc 3.webm",
      "video sa hình (giao thông trên cao tốc 4.webm",
      "video sa hình (giao thông trên cao tốc 5.webm",
      "video sa hình (giao thông trên cao tốc 6.webm",
      "video sa hình (giao thông trên cao tốc 7.webm",
    ],
  },
  {
    id: "quoc-lo",
    label: "Quốc lộ",
    files: [
      "video sa hình giao thông trên quốc lộ 1.webm",
      "video sa hình giao thông trên quốc lộ 2.webm",
      "video sa hình giao thông trên quốc lộ 3.webm",
      "video sa hình giao thông trên quốc lộ 4.webm",
      "video sa hình giao thông trên quốc lộ 5.webm",
      "video sa hình giao thông trên quốc lộ 6.webm",
      "video sa hình giao thông trên quốc lộ 7.webm",
    ],
  },
  {
    id: "duong-nui",
    label: "Đường núi",
    files: [
      "video sa hình giao thông trên đường núi 1.webm",
      "video sa hình giao thông trên đường núi 2.webm",
      "video sa hình giao thông trên đường núi 3.webm",
      "video sa hình giao thông trên đường núi 4.webm",
      "video sa hình giao thông trên đường núi 5.webm",
      "video sa hình giao thông trên đường núi 6.webm",
      "video sa hình giao thông trên đường núi 7.webm",
    ],
  },
];

export const SA_HINH_VIDEOS = SA_HINH_VIDEO_GROUPS.flatMap((group) =>
  group.files.map((file, index) => ({
    id: `${group.id}-${index + 1}`,
    groupId: group.id,
    title: `Tình huống ${index + 1}`,
    file,
    src: `/src/assets/video-sa-hinh/${encodeURIComponent(file)}`,
  })),
);
