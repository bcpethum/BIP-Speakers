function isLocalNetworkHost(hostname: string) {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host === "::1" ||
    host.startsWith("fc") ||
    host.startsWith("fd") ||
    host.startsWith("fe80:")
  ) {
    return true;
  }

  const octets = host.split(".").map(Number);
  if (octets.length !== 4 || octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)) {
    return false;
  }

  const [first, second] = octets;
  return first === 0 || first === 10 || first === 127 ||
    (first === 169 && second === 254) ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 168);
}

const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
const isProduction = process.env.NODE_ENV === "production";
const isUnsafeProductionApiUrl = (() => {
  if (!configuredApiUrl || !isProduction) return false;
  try {
    const url = new URL(configuredApiUrl);
    return url.protocol !== "https:" || isLocalNetworkHost(url.hostname);
  } catch {
    return true;
  }
})();

const useConfiguredApiUrl = Boolean(configuredApiUrl) && !isUnsafeProductionApiUrl;
export const API_URL = useConfiguredApiUrl && configuredApiUrl
  ? configuredApiUrl
  : isProduction ? "/api" : "http://localhost:5000/api";

export function productImageUrl(source: string) {
  if (!source) return "";

  const assetBase = API_URL
    ? new URL(API_URL, typeof window === "undefined" ? "http://localhost" : window.location.origin).origin
    : typeof window === "undefined" ? "http://localhost" : window.location.origin;

  try {
    const imageUrl = new URL(source, assetBase);
    if (isLocalNetworkHost(imageUrl.hostname)) {
      if (!API_URL.startsWith("http")) return "";
      return new URL(`${imageUrl.pathname}${imageUrl.search}${imageUrl.hash}`, assetBase).href;
    }
    return imageUrl.href;
  } catch {
    return source;
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (!response.ok) throw new Error("Unable to reach BIP Speakers");
  const body = await response.json();
  return body.data as T;
}

export function whatsappUrl(message?: string) {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
  const url = `https://wa.me/${number}`;
  return message ? `${url}?text=${encodeURIComponent(message)}` : url;
}
