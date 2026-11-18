import type { Poi } from "./nhanha";

/**
 * Schools in Nhân Thịnh and Xuân Khê (former communes) that are not yet on OpenStreetMap.
 * Facts come from public school/tax directories and local news; positions come from an online
 * place directory and are approximate. Shown with the "reference" data tier, never as OSM data.
 */
export const REFERENCE_SCHOOLS: Poi[] = [
  {
    id: "ref/th-nhan-thinh",
    name: "Trường Tiểu học Nhân Thịnh",
    category: "school",
    lat: 20.551945,
    lon: 106.149248,
    area: "Nhân Thịnh",
    areaBasis: "address",
    tags: { grades: "1-5" },
    source: "reference",
    info: {
      level: "Tiểu học (lớp 1 – 5), công lập",
      address: "Ven đê sông Hồng, Nhân Thịnh (cũ)",
      facts: [
        "Duy trì phong trào “Nuôi heo đất, giúp bạn đến trường” từ năm 2015 để hỗ trợ học sinh khó khăn.",
        "Nằm gần trục đường đê sông Hồng và trụ sở UBND xã Nhân Thịnh (cũ): giờ tan trường cần chú ý xe đi trên đê.",
      ],
      sources: [
        { label: "Báo Ninh Bình (10/2022)", url: "https://baoninhbinh.org.vn/truong-tieu-hoc-nhan-thinh-phat-dong-phong-trao-nuoi-heo-dat-giup-ban-den-truong-2210240503000.html" },
        { label: "Danh bạ đơn vị (MST 0700301362)", url: "https://infodoanhnghiep.com/thong-tin/Truong-tieu-hoc-Nhan-Thinh-01362.html" },
      ],
    },
  },
  {
    id: "ref/thcs-nhan-thinh",
    name: "Trường THCS Nhân Thịnh",
    category: "school",
    lat: 20.551736,
    lon: 106.148165,
    area: "Nhân Thịnh",
    areaBasis: "address",
    tags: { grades: "6-9" },
    source: "reference",
    info: {
      level: "Trung học cơ sở (lớp 6 – 9), công lập",
      address: "Thôn Lam Cầu, Nhân Thịnh (cũ)",
      facts: [
        "Tiền thân là Trường Phổ thông cấp II Nhân Thịnh, thành lập tháng 9/1965.",
        "Đạt chuẩn quốc gia năm 2010; đạt chuẩn quốc gia mức độ 2 năm 2022.",
      ],
      sources: [
        { label: "List.vn – Trường THCS chất lượng tại Hà Nam", url: "https://list.vn/truong-thcs-chat-luong-cao-tai-tinh-ha-nam-51788.htm" },
        { label: "Danh bạ đơn vị (MST 0700300464)", url: "https://infodoanhnghiep.com/thong-tin/Truong-THCS-Nhan-Thinh-00464.html" },
      ],
    },
  },
  {
    id: "ref/mn-nhan-thinh",
    name: "Trường Mầm non xã Nhân Thịnh",
    category: "school",
    lat: 20.559709,
    lon: 106.143469,
    area: "Nhân Thịnh",
    areaBasis: "address",
    tags: {},
    source: "reference",
    info: {
      level: "Mầm non, công lập",
      address: "Xóm Nội, Nhân Thịnh (cũ)",
      facts: ["Trẻ mầm non luôn được người lớn đưa đón: phụ huynh cần dừng xe sát lề, không dừng giữa đường."],
      sources: [
        { label: "Danh bạ đơn vị (MST 0700638045)", url: "https://infodoanhnghiep.com/thong-tin/Truong-mam-non-xa-Nhan-Thinh-38045.html" },
        { label: "Danh bạ địa điểm (vị trí)", url: "https://exa.ai/library/place/5rzc12plm6r" },
      ],
    },
  },
  {
    id: "ref/th-xuan-khe",
    name: "Trường Tiểu học Xuân Khê (nay là TH&THCS Xuân Khê)",
    category: "school",
    lat: 20.524086,
    lon: 106.11667,
    area: "Xuân Khê",
    areaBasis: "address",
    tags: { grades: "1-5" },
    source: "reference",
    info: {
      level: "Tiểu học (lớp 1 – 5), công lập",
      address: "Xóm 4, Xuân Khê (cũ)",
      facts: [
        "Theo thông báo công khai năm học 2025 – 2026, trường hoạt động với tên Trường Tiểu học và THCS Xuân Khê, xã Nhân Hà.",
        "Xuân Khê (cũ) nằm bên Quốc lộ 38B: học sinh đi học cần đặc biệt chú ý xe tải, xe khách.",
      ],
      sources: [
        { label: "Thông báo của TH&THCS Xuân Khê (03/2026)", url: "https://taisancong.vn/truong-tieu-hoc-va-thcs-xuan-khe-xa-nhan-ha-tinh-ninh-binh-thong-bao-ket-qua-lua-chon-doi-tac-lien-ket-day-va-hoc-ky-nang-song-nam-hoc-2025-2026-50181.html" },
        { label: "Danh bạ đơn vị (MST 0700301330)", url: "https://infodoanhnghiep.com/thong-tin/Truong-tieu-hoc-Xuan-Khe-01330.html" },
      ],
    },
  },
  {
    id: "ref/thcs-xuan-khe",
    name: "Trường THCS Xuân Khê (nay là TH&THCS Xuân Khê)",
    category: "school",
    lat: 20.518489,
    lon: 106.119237,
    area: "Xuân Khê",
    areaBasis: "address",
    tags: { grades: "6-9" },
    source: "reference",
    info: {
      level: "Trung học cơ sở (lớp 6 – 9), công lập",
      address: "Xóm 3, Xuân Khê (cũ)",
      facts: [
        "Năm 2024, học sinh được Hội Chữ thập đỏ tỉnh và huyện Lý Nhân tập huấn sơ cấp cứu ban đầu.",
        "Từ năm học 2025 – 2026 thuộc Trường Tiểu học và THCS Xuân Khê, xã Nhân Hà.",
      ],
      sources: [
        { label: "Báo Ninh Bình (09/2024)", url: "https://baoninhbinh.org.vn/tap-huan-so-cap-cuu-ban-dau-cho-thanh-thieu-nien-chu-thap-do-truong-hoc-2409270440000.html" },
        { label: "Danh bạ đơn vị (MST 0700301436)", url: "https://thongtindoanhnghiep.co/0700301436-truong-thcs-xuan-khe" },
      ],
    },
  },
  {
    id: "ref/mn-xuan-khe",
    name: "Trường Mầm non Xuân Khê",
    category: "school",
    lat: 20.524832,
    lon: 106.119232,
    area: "Xuân Khê",
    areaBasis: "address",
    tags: {},
    source: "reference",
    info: {
      level: "Mầm non, công lập",
      address: "Xóm 7, Xuân Khê (cũ)",
      facts: ["Trẻ mầm non luôn được người lớn đưa đón: phụ huynh cần dừng xe sát lề, không dừng giữa đường."],
      sources: [
        { label: "Danh bạ đơn vị (MST 0700637884)", url: "https://infodoanhnghiep.com/thong-tin/Truong-mam-non-xa-Xuan-Khe-37884.html" },
        { label: "Danh bạ địa điểm (vị trí)", url: "https://exa.ai/library/place/zx97kzzx673" },
      ],
    },
  },
];
