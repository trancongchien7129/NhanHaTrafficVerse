import { SA_HINH_VIDEO_GROUPS, SA_HINH_VIDEOS } from "../../data/sa-hinh-videos.js";

export function renderSaHinhPractice(target) {
  const section = createElement("section", "license-sa-hinh");
  section.setAttribute("aria-label", "Mô phỏng tình huống sa hình bằng video");

  const intro = createElement("div");
  intro.append(
    createElement("h3", "", "Luyện tình huống qua video"),
    createElement("p", "", "Nhấn Space hoặc nút ghi nhận khi bạn phát hiện tình huống cần xử lý. Video vẫn tiếp tục phát."),
  );

  const selectors = createElement("div", "license-sa-hinh-selectors");
  const groupField = createElement("label", "license-sa-hinh-field");
  groupField.append(createElement("span", "", "Chọn loại đường"));
  const groupSelect = createElement("select");
  groupSelect.setAttribute("aria-label", "Chọn loại đường");
  SA_HINH_VIDEO_GROUPS.forEach((group) => {
    const option = createElement("option", "", group.label);
    option.value = group.id;
    groupSelect.append(option);
  });
  groupField.append(groupSelect);

  const videoField = createElement("label", "license-sa-hinh-field");
  videoField.append(createElement("span", "", "Chọn video"));
  const videoSelect = createElement("select");
  videoSelect.setAttribute("aria-label", "Chọn video sa hình");
  videoField.append(videoSelect);
  selectors.append(groupField, videoField);

  const video = createElement("video", "license-sa-hinh-video");
  video.controls = true;
  video.preload = "metadata";
  video.playsInline = true;
  video.tabIndex = 0;
  video.setAttribute("aria-label", "Video tình huống sa hình");

  const actions = createElement("div", "license-sa-hinh-actions");
  const reactionButton = createElement("button", "button button-primary", "Ghi nhận phản ứng (Space)");
  reactionButton.type = "button";
  reactionButton.disabled = true;
  const replayButton = createElement("button", "button button-secondary", "Xem lại");
  replayButton.type = "button";
  const nextButton = createElement("button", "button button-secondary", "Video tiếp theo");
  nextButton.type = "button";
  actions.append(reactionButton, replayButton, nextButton);

  const status = createElement("p", "license-sa-hinh-status", "Chọn video rồi nhấn phát để bắt đầu.");
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");

  let reactionTime = null;
  let selectedVideo;

  function setVideos(groupId, selectedId) {
    const videos = SA_HINH_VIDEOS.filter((item) => item.groupId === groupId);
    videoSelect.replaceChildren(...videos.map((item) => {
      const option = createElement("option", "", item.title);
      option.value = item.id;
      return option;
    }));
    videoSelect.value = selectedId ?? videos[0]?.id ?? "";
    loadVideo(videos.find((item) => item.id === videoSelect.value));
  }

  function loadVideo(item) {
    if (!item) throw new Error("Không tìm thấy video sa hình đã chọn.");
    selectedVideo = item;
    reactionTime = null;
    reactionButton.disabled = true;
    status.setAttribute("role", "status");
    status.textContent = "Đang tải video…";
    video.src = item.src;
    video.load();
  }

  function recordReaction() {
    const recordedTime = captureReactionTime(video.currentTime, !video.paused && !video.ended, reactionTime);
    if (recordedTime === reactionTime) return;
    reactionTime = recordedTime;
    reactionButton.disabled = true;
    status.textContent = `Đã ghi nhận phản ứng tại ${formatTime(reactionTime)}. Video vẫn tiếp tục; điểm sẽ được chấm khi có mốc tình huống.`;
  }

  function showPlaybackError(error) {
    status.setAttribute("role", "alert");
    status.textContent = `Không thể phát lại video: ${error instanceof Error ? error.message : String(error)}.`;
  }

  groupSelect.addEventListener("change", () => setVideos(groupSelect.value));
  videoSelect.addEventListener("change", () => {
    loadVideo(SA_HINH_VIDEOS.find((item) => item.id === videoSelect.value));
  });
  reactionButton.addEventListener("click", recordReaction);
  replayButton.addEventListener("click", () => {
    reactionTime = null;
    video.currentTime = 0;
    status.setAttribute("role", "status");
    status.textContent = "Phát lại video và nhấn Space khi phát hiện tình huống.";
    video.play().catch((error) => showPlaybackError(error));
  });
  nextButton.addEventListener("click", () => {
    const nextIndex = (SA_HINH_VIDEOS.findIndex((item) => item.id === selectedVideo.id) + 1) % SA_HINH_VIDEOS.length;
    const nextVideo = SA_HINH_VIDEOS[nextIndex];
    groupSelect.value = nextVideo.groupId;
    setVideos(nextVideo.groupId, nextVideo.id);
  });
  video.addEventListener("playing", () => {
    reactionButton.disabled = reactionTime !== null;
    if (reactionTime === null) status.textContent = "Đang phát — nhấn Space hoặc nút ghi nhận khi cần xử lý.";
  });
  video.addEventListener("pause", () => {
    reactionButton.disabled = true;
  });
  video.addEventListener("ended", () => {
    reactionButton.disabled = true;
    status.textContent = reactionTime === null
      ? "Video đã kết thúc, chưa ghi nhận phản ứng. Điểm sẽ được chấm khi có mốc tình huống."
      : `Video đã kết thúc. Phản ứng của bạn: ${formatTime(reactionTime)}; điểm sẽ được chấm khi có mốc tình huống.`;
  });
  video.addEventListener("error", () => {
    reactionButton.disabled = true;
    status.setAttribute("role", "alert");
    status.textContent = `Không tải được video “${selectedVideo.title}”. Hãy thử chọn lại hoặc tải lại trang.`;
  });
  video.addEventListener("keydown", (event) => {
    if (event.code !== "Space" || video.paused || video.ended) return;
    event.preventDefault();
    recordReaction();
  });

  section.append(intro, selectors, video, actions, status);
  target.append(section);
  setVideos(groupSelect.value);
}

function createElement(tagName, className = "", text = "") {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function formatTime(seconds) {
  const tenths = Math.floor(seconds * 10);
  const minutes = Math.floor(tenths / 600);
  const remainder = ((tenths % 600) / 10).toFixed(1).padStart(4, "0");
  return `${String(minutes).padStart(2, "0")}:${remainder}`;
}

export function captureReactionTime(currentTime, isPlaying, recordedTime) {
  return recordedTime ?? (isPlaying ? currentTime : null);
}
