import rawSigns from "@/data/road-signs.json";

export type RoadSignGroup = "prohibition" | "mandatory" | "warning" | "guide" | "supplementary";
export type RoadSign = {
  id: string;
  code: string;
  name: string;
  group: RoadSignGroup;
  image: string;
  page: number;
};

const images = import.meta.glob("../assets/gplx/signs/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

export const ROAD_SIGN_GROUP_LABELS: Record<RoadSignGroup, string> = {
  prohibition: "Biển báo cấm",
  mandatory: "Biển hiệu lệnh",
  warning: "Biển nguy hiểm, cảnh báo",
  guide: "Biển chỉ dẫn",
  supplementary: "Biển phụ",
};

export const ROAD_SIGNS: RoadSign[] = rawSigns.flatMap((sign) => {
  const path = sign.image.replace("/src/assets/", "../assets/");
  const image = images[path];
  return image ? [{ ...sign, group: sign.group as RoadSignGroup, image }] : [];
});
