import { clientEnv } from "./env";

export interface DownloadResponseData {
  productName?: string;
  productId?: string;
  fileType?: string;
  fileSize?: string | number;
  storageKey?: string;
  fileName?: string;
  downloadUrl?: string;
  url?: string;
}

export interface DownloadFallbackInfo {
  productName?: string;
  productId?: string;
  fileType?: string;
}

export interface DownloadOutcome {
  fileName: string;
  kind: "file" | "receipt";
}

export class DownloadRequestError extends Error {
  status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = "DownloadRequestError";
    this.status = status;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function resolveDownloadUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith("/")) return `${clientEnv.apiUrl}${url}`;
  return url;
}

function extractErrorMessage(payload: unknown, status: number): string {
  if (isRecord(payload)) {
    const message = asString(payload.message);
    if (message) return message;
    const error = payload.error;
    if (typeof error === "string" && error.trim()) return error.trim();
    if (isRecord(error)) {
      const nested = asString(error.message);
      if (nested) return nested;
    }
  }
  return status > 0
    ? `Download failed with status ${status}. Please try again.`
    : "Download failed. Please try again.";
}

function unwrapDownloadData(payload: unknown): DownloadResponseData {
  if (!isRecord(payload)) return {};
  if (isRecord(payload.data)) {
    return payload.data as DownloadResponseData;
  }
  return payload as DownloadResponseData;
}

function sanitizeFileName(name: string, fallback: string): string {
  const cleaned = name
    .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\.+/, "");
  return cleaned || fallback;
}

function extensionFromFileType(fileType?: string): string {
  if (!fileType) return "";
  const cleaned = fileType.toLowerCase().split(";")[0].trim();
  if (!cleaned) return "";
  if (cleaned.startsWith(".")) {
    return cleaned.slice(1).replace(/[^a-z0-9]+/g, "");
  }

  const mimeMap: Record<string, string> = {
    "application/pdf": "pdf",
    "application/zip": "zip",
    "application/x-zip-compressed": "zip",
    "application/x-rar-compressed": "rar",
    "application/x-7z-compressed": "7z",
    "application/json": "json",
    "application/xml": "xml",
    "application/octet-stream": "bin",
    "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      "docx",
    "application/vnd.ms-excel": "xls",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
      "xlsx",
    "application/postscript": "ai",
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/webp": "webp",
    "image/gif": "gif",
    "image/svg+xml": "svg",
    "video/mp4": "mp4",
    "audio/mpeg": "mp3",
    "text/plain": "txt",
  };

  if (mimeMap[cleaned]) return mimeMap[cleaned];

  // Short bare identifiers such as "pdf", "zip", "fig" are treated as extensions.
  if (/^[a-z0-9]{1,8}$/.test(cleaned)) return cleaned;

  const slashIndex = cleaned.lastIndexOf("/");
  if (slashIndex >= 0) {
    const subtype = cleaned
      .slice(slashIndex + 1)
      .replace(/[^a-z0-9]+/g, "");
    if (subtype) return subtype === "jpeg" ? "jpg" : subtype;
  }

  return "";
}

function ensureExtension(fileName: string, ext: string): string {
  if (!ext) return fileName;
  if (fileName.toLowerCase().endsWith(`.${ext}`)) return fileName;
  return `${fileName}.${ext}`;
}

function getFilenameFromContentDisposition(
  header: string | null
): string | null {
  if (!header) return null;

  const extended = header.match(/filename\*\s*=\s*([^;]+)/i);
  if (extended) {
    const rawValue = extended[1].trim().replace(/^"|"$/g, "");
    const encoded = rawValue.includes("''")
      ? rawValue.slice(rawValue.indexOf("''") + 2)
      : rawValue;
    try {
      const decoded = decodeURIComponent(encoded);
      if (decoded.trim()) return sanitizeFileName(decoded, "download");
    } catch {
      if (encoded.trim()) return sanitizeFileName(encoded, "download");
    }
  }

  const quoted = header.match(/filename\s*=\s*"([^"]+)"/i);
  if (quoted?.[1]?.trim()) {
    return sanitizeFileName(quoted[1], "download");
  }

  const plain = header.match(/filename\s*=\s*([^;]+)/i);
  if (plain?.[1]?.trim()) {
    return sanitizeFileName(plain[1], "download");
  }

  return null;
}

function pickProductName(
  data: DownloadResponseData,
  fallback: DownloadFallbackInfo
): string {
  return (
    asString(data.productName) ||
    asString(fallback.productName) ||
    "Licensed Digital Asset"
  );
}

function buildLicenseReceipt(
  data: DownloadResponseData,
  fallback: DownloadFallbackInfo
): string {
  const productName = pickProductName(data, fallback);
  const productId =
    asString(data.productId) || asString(fallback.productId) || "N/A";
  const fileType =
    asString(data.fileType) || asString(fallback.fileType) || "N/A";
  const fileSizeValue = data.fileSize;
  const fileSize =
    typeof fileSizeValue === "number"
      ? `${fileSizeValue.toLocaleString()} bytes`
      : asString(fileSizeValue) || "N/A";
  const storageKey = asString(data.storageKey) || "N/A";
  const downloadUrl =
    asString(data.downloadUrl) || asString(data.url) || asString(data.fileName);

  const lines = [
    "PixelMart License Receipt",
    "=========================",
    `Generated: ${new Date().toLocaleString()}`,
    "",
    `Product Name: ${productName}`,
    `Product ID: ${productId}`,
    `File Type: ${fileType}`,
    `File Size: ${fileSize}`,
    `Storage Key: ${storageKey}`,
  ];

  if (downloadUrl) {
    lines.push(`Download URL: ${downloadUrl}`);
  }

  lines.push(
    "",
    "This receipt confirms your licensed access to the digital asset listed above."
  );

  return `${lines.join("\r\n")}\r\n`;
}

export function triggerBlobDownload(blob: Blob, fileName: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = fileName;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

export async function downloadFromEndpoint(
  url: string,
  fallback: DownloadFallbackInfo = {}
): Promise<DownloadOutcome> {
  let response: Response;
  try {
    response = await fetch(resolveDownloadUrl(url), {
      credentials: "include",
    });
  } catch {
    throw new DownloadRequestError(
      "Network error while downloading. Please check your connection and try again."
    );
  }

  const contentType = (
    response.headers.get("content-type") || ""
  ).toLowerCase();

  if (contentType.includes("json")) {
    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      throw new DownloadRequestError(
        extractErrorMessage(payload, response.status),
        response.status
      );
    }

    const data = unwrapDownloadData(payload);
    const productName = pickProductName(data, fallback);
    const receipt = buildLicenseReceipt(data, fallback);
    const baseName = sanitizeFileName(productName, "asset");
    const fileName = `${baseName}-license-receipt.txt`;
    triggerBlobDownload(
      new Blob([receipt], { type: "text/plain;charset=utf-8" }),
      fileName
    );
    return { fileName, kind: "receipt" };
  }

  if (!response.ok) {
    throw new DownloadRequestError(
      extractErrorMessage(null, response.status),
      response.status
    );
  }

  const blob = await response.blob();
  const dispositionName = getFilenameFromContentDisposition(
    response.headers.get("content-disposition")
  );
  const productName =
    asString(fallback.productName) || "licensed-asset";
  const ext =
    extensionFromFileType(fallback.fileType) ||
    extensionFromFileType(blob.type) ||
    "bin";
  const fileName =
    dispositionName ||
    ensureExtension(sanitizeFileName(productName, "asset"), ext);

  triggerBlobDownload(blob, fileName);
  return { fileName, kind: "file" };
}
