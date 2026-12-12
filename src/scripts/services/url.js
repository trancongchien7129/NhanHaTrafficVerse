const INTERNAL_ORIGIN = "https://trafficverse.invalid";
const SCHEME_PREFIX = /^[a-z][a-z\d+.-]*:/i;

export function parseQuery(search = "") {
  if (typeof search !== "string") {
    throw new TypeError("Chuỗi query phải là văn bản.");
  }

  return new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
}

export function getQueryParam(name, search = "") {
  if (typeof name !== "string") {
    throw new TypeError("Tên tham số query phải là văn bản.");
  }

  return parseQuery(search).get(name);
}

export function normalizeInternalUrl(value) {
  if (typeof value !== "string") return null;

  const candidate = value.trim();
  if (!candidate || candidate.startsWith("//") || candidate.includes("\\") || SCHEME_PREFIX.test(candidate)) {
    return null;
  }

  try {
    const url = new URL(candidate, `${INTERNAL_ORIGIN}/`);
    if (url.origin !== INTERNAL_ORIGIN) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch (error) {
    if (error instanceof TypeError) return null;
    throw error;
  }
}

export function safeInternalRedirect(value, fallback = "/") {
  return normalizeInternalUrl(value) ?? normalizeInternalUrl(fallback) ?? "/";
}

export function setQueryParams(path, params) {
  const internalPath = normalizeInternalUrl(path);
  if (internalPath === null) {
    throw new TypeError("Chỉ chấp nhận đường dẫn nội bộ.");
  }
  if (params === null || typeof params !== "object" || Array.isArray(params)) {
    throw new TypeError("Tham số query phải là một đối tượng.");
  }

  const url = new URL(internalPath, `${INTERNAL_ORIGIN}/`);
  for (const [name, value] of Object.entries(params)) {
    if (value === null || value === undefined) {
      url.searchParams.delete(name);
    } else if (["string", "number", "boolean"].includes(typeof value)) {
      url.searchParams.set(name, String(value));
    } else {
      throw new TypeError(`Giá trị query "${name}" phải là chuỗi, số, boolean hoặc null.`);
    }
  }

  return `${url.pathname}${url.search}${url.hash}`;
}
