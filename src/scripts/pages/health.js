// Kiểm tra cấu trúc bảng và bucket Supabase bằng các yêu cầu chỉ đọc.
import { supabase } from "../services/supabase.js";

// Liệt kê các cột mà ứng dụng tĩnh thực sự đọc hoặc ghi trên từng bảng.
const tableChecks = [
  {
    name: "Bảng public.profiles",
    table: "profiles",
    columns: ["id", "display_name"],
    anonReadProtected: true,
  },
  {
    name: "Bảng public.lesson_progress",
    table: "lesson_progress",
    columns: ["user_id", "lesson_slug", "completed_at"],
    anonReadProtected: true,
  },
  {
    name: "Bảng public.quiz_attempts",
    table: "quiz_attempts",
    columns: ["user_id", "quiz_id", "score", "total", "answers", "created_at"],
    anonReadProtected: true,
  },
  {
    name: "Bảng public.hazard_reports",
    table: "hazard_reports",
    columns: [
      "id",
      "user_id",
      "lat",
      "lng",
      "category",
      "title",
      "description",
      "photo_path",
      "status",
      "created_at",
    ],
    anonReadProtected: false,
  },
];

const bucketName = "hazard-photos";
const resultsElement = document.querySelector("[data-health-results]");
const summaryElement = document.querySelector("[data-health-summary]");
const runButton = document.querySelector("[data-health-run]");

if (
  !(resultsElement instanceof HTMLOListElement) ||
  !(summaryElement instanceof HTMLElement) ||
  !(runButton instanceof HTMLButtonElement)
) {
  throw new Error("Trang kiểm tra thiếu vùng hiển thị kết quả.");
}

// Giữ trang chỉ có một lượt gọi kiểm tra đang chạy tại mỗi thời điểm.
let isChecking = false;

// Lấy mã lỗi do Supabase trả về hoặc ghi rõ lỗi không có mã.
function getErrorCode(error) {
  if (error instanceof TypeError) return "NETWORK";
  if (error && typeof error === "object") {
    return String(error.code ?? error.statusCode ?? error.status ?? "UNKNOWN");
  }
  return "UNKNOWN";
}

// Lấy nguyên văn thông báo lỗi để người dùng có thể tự đối chiếu.
function getErrorMessage(error) {
  if (error instanceof Error && error.message) return error.message;
  if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
    return error.message;
  }
  return String(error);
}

// Đưa ra bước xử lý phù hợp với mã lỗi và loại tài nguyên đang kiểm tra.
function getErrorSuggestion(code, resourceType) {
  if (code === "PGRST205") {
    return "Không thấy bảng trong schema cache. Chạy schema.sql trên đúng project rồi làm mới schema cache.";
  }
  if (code === "PGRST204" || code === "42703") {
    return "Có thể thiếu hoặc sai tên cột; đối chiếu danh sách cột trong hướng dẫn rồi làm mới schema cache.";
  }
  if (resourceType === "bucket" && (code === "404" || code === "BucketNotFound")) {
    return "Không tìm thấy bucket ảnh. Chạy schema.sql và xác nhận bucket hazard-photos tồn tại.";
  }
  if (code === "42501") {
    return "Quyền truy cập bị từ chối. Kiểm tra GRANT và RLS; không mở quyền anon cho dữ liệu cá nhân.";
  }
  if (code === "NETWORK") {
    return "Không kết nối được Supabase. Kiểm tra mạng, URL project và thử lại.";
  }
  if (code === "UNKNOWN") {
    return "Không nhận được mã lỗi; kiểm tra kết nối mạng và trạng thái project Supabase.";
  }
  return "Đối chiếu thông báo lỗi với schema.sql và hướng dẫn Supabase; không chia sẻ khóa bí mật.";
}

// Kiểm tra tên bảng và các cột cần thiết mà không đọc dòng dữ liệu.
async function checkTable(tableCheck) {
  try {
    const { error } = await supabase
      .from(tableCheck.table)
      .select(tableCheck.columns.join(","), { head: true })
      .limit(0);

    if (!error) {
      return {
        name: tableCheck.name,
        state: "pass",
        code: "Không có",
        message: `Đã xác nhận bảng và các cột: ${tableCheck.columns.join(", ")}.`,
        suggestion: "Không cần thao tác thêm.",
      };
    }

    const code = getErrorCode(error);
    if (code === "42501" && tableCheck.anonReadProtected) {
      return {
        name: tableCheck.name,
        state: "protected",
        code,
        message: "Quyền anon bị chặn; trang chưa thể xác nhận các cột. Đây có thể là giới hạn bảo vệ dữ liệu cá nhân.",
        suggestion: "Không cấp quyền đọc công khai chỉ để kiểm tra. Đăng nhập để xác nhận cột và quyền của tài khoản.",
      };
    }

    return {
      name: tableCheck.name,
      state: "fail",
      code,
      message: getErrorMessage(error),
      suggestion: getErrorSuggestion(code, "table"),
    };
  } catch (error) {
    const code = getErrorCode(error);
    return {
      name: tableCheck.name,
      state: "fail",
      code,
      message: getErrorMessage(error),
      suggestion: getErrorSuggestion(code, "table"),
    };
  }
}

// Kiểm tra bucket ảnh bằng thao tác liệt kê chỉ đọc, không tải hoặc sửa tệp.
async function checkPhotoBucket() {
  try {
    const { error } = await supabase.storage.from(bucketName).list("", { limit: 1 });
    if (!error) {
      return {
        name: `Storage bucket ${bucketName}`,
        state: "pass",
        code: "Không có",
        message: "Bucket phản hồi được với yêu cầu đọc; trang không tải lên hay thay đổi ảnh.",
        suggestion: "Không cần thao tác thêm.",
      };
    }

    const code = getErrorCode(error);
    return {
      name: `Storage bucket ${bucketName}`,
      state: "fail",
      code,
      message: getErrorMessage(error),
      suggestion: getErrorSuggestion(code, "bucket"),
    };
  } catch (error) {
    const code = getErrorCode(error);
    return {
      name: `Storage bucket ${bucketName}`,
      state: "fail",
      code,
      message: getErrorMessage(error),
      suggestion: getErrorSuggestion(code, "bucket"),
    };
  }
}

// Tạo một thẻ kết quả bằng textContent để thông báo lỗi không được hiểu thành HTML.
function createResultElement(result) {
  const item = document.createElement("li");
  item.className = `health-result health-result--${result.state}`;

  const heading = document.createElement("div");
  heading.className = "result-heading";
  const title = document.createElement("h2");
  title.textContent = result.name;
  const state = document.createElement("span");
  state.className = "result-state";
  state.textContent =
    result.state === "pass"
      ? "ĐẠT"
      : result.state === "protected"
        ? "CHƯA XÁC NHẬN — BỊ GIỚI HẠN QUYỀN"
        : "KHÔNG ĐẠT";
  heading.append(title, state);

  const code = document.createElement("p");
  code.textContent = `Mã lỗi: ${result.code}`;
  const message = document.createElement("p");
  message.textContent = result.message;
  const suggestion = document.createElement("p");
  suggestion.textContent = `Gợi ý: ${result.suggestion}`;
  item.append(heading, code, message, suggestion);
  return item;
}

// Chạy các phép thử đọc song song và hiển thị kết quả cùng trạng thái tổng quát.
async function runHealthChecks() {
  if (isChecking) return;
  isChecking = true;
  runButton.disabled = true;
  runButton.textContent = "Đang kiểm tra…";
  summaryElement.textContent = "Đang kiểm tra bảng và bucket bằng khóa public…";

  try {
    const results = await Promise.all([
      ...tableChecks.map(checkTable),
      checkPhotoBucket(),
    ]);
    resultsElement.replaceChildren(...results.map(createResultElement));

    const failures = results.filter((result) => result.state === "fail").length;
    const passed = results.filter((result) => result.state === "pass").length;
    const protectedTables = results.filter((result) => result.state === "protected").length;
    summaryElement.textContent =
      failures === 0
        ? `Hoàn tất: ${passed} mục đạt.${
            protectedTables ? ` ${protectedTables} mục chưa xác nhận vì anon bị giới hạn.` : ""
          }`
        : `Hoàn tất: ${passed} mục đạt; ${protectedTables} mục chưa xác nhận vì quyền; ${failures} mục không đạt. Xem gợi ý bên dưới.`;
  } finally {
    isChecking = false;
    runButton.disabled = false;
    runButton.textContent = "Kiểm tra lại";
  }
}

// Cho phép người dùng chạy lại toàn bộ phép thử sau khi sửa cấu hình.
runButton.addEventListener("click", runHealthChecks);
// Kiểm tra ngay khi mở trang để hiện kết quả mà không cần thao tác thêm.
void runHealthChecks();
