/** Zero-dependency Node.js 18+ ESM SDK for TikTok & TikTok Shop Global API (RapidAPI). */
const DEFAULT_HOST = "tiktok-data-tiktok-shop-no-watermark-video.p.rapidapi.com";

export class TikTokShopClient {
  constructor(rapidapiKey = process.env.RAPIDAPI_KEY || "", host = DEFAULT_HOST) {
    if (!rapidapiKey) throw new Error("Provide rapidapiKey or set RAPIDAPI_KEY.");
    this.apiKey = rapidapiKey;
    this.host = host;
  }

  async _get(path, params = {}) {
    const url = new URL(`https://${this.host}${path}`);
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }
    const res = await fetch(url, {
      headers: { "X-RapidAPI-Key": this.apiKey, "X-RapidAPI-Host": this.host, Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
    return res.json();
  }

  getVideo(urlOrId) { return this._get("/api/v1/tiktok/video", { url: urlOrId }); }
  getUser(username) { return this._get("/api/v1/tiktok/user", { username }); }
  getCreatorAnalytics(username) { return this._get("/api/v1/tiktok/creator-analytics", { username }); }
  getComments(urlOrId, limit = 20, cursor = 0) { return this._get("/api/v1/tiktok/comments", { url: urlOrId, limit, cursor }); }
  getTrending({ region = "US", limit = 10 } = {}) { return this._get("/api/v1/tiktok/trending", { region, limit }); }
  searchVideos({ keyword, region = "US", count = 10 }) { return this._get("/api/v1/tiktok/search-videos", { keyword, region, count }); }
  getShopProduct(urlOrId, region = "VN") { return this._get("/api/v1/tiktok/shop-product", { url: urlOrId, region }); }
  getShopTrendingKeywords({ region = "US", count = 10 } = {}) { return this._get("/api/v1/tiktok/shop-trending-keywords", { region, count }); }
  getVideoTranscript(urlOrId) { return this._get("/api/v1/tiktok/video-transcript", { url: urlOrId }); }
}
