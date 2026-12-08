#!/usr/bin/env node
/**
 * Zero-dependency MCP stdio server (JSON-RPC 2.0) for the 43-endpoint
 * TikTok & TikTok Shop Global API (RapidAPI) across 22+ countries.
 * Runtime: Node.js 18+ (native fetch, zero npm dependencies).
 */
import readline from "node:readline";

const HOST = process.env.TIKTOK_RAPIDAPI_HOST || "tiktok-data-tiktok-shop-no-watermark-video.p.rapidapi.com";
const API_KEY = process.env.RAPIDAPI_KEY || "";

const TOOLS = [
  {
    name: "tiktok_get_video",
    description: "Get no-watermark HD MP4 download URL, engagement metrics (views, likes, comments, shares), author info, and audio metadata for any TikTok video URL or numeric ID.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "TikTok video URL or numeric video_id" },
      },
      required: ["url"],
    },
  },
  {
    name: "tiktok_shop_trending_keywords",
    description: "Fetch rising TikTok Shop product search keywords across 22+ countries (US, GB, VN, ID, TH, MY, PH, SG, BR).",
    inputSchema: {
      type: "object",
      properties: {
        region: { type: "string", default: "US", description: "2-letter country code (US, GB, VN, ID, TH, MY, PH, SG)" },
        count: { type: "integer", default: 10 },
      },
      required: ["region"],
    },
  },
  {
    name: "tiktok_shop_product",
    description: "Extract TikTok Shop SKU title, live price, sold count, seller info & affiliate metadata from a product URL or product_id.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "TikTok Shop URL (e.g. vt.tiktok.com shortlink) or product_id" },
        region: { type: "string", default: "VN" },
      },
      required: ["url"],
    },
  },
  {
    name: "tiktok_search_videos",
    description: "Search public TikTok videos by keyword and region.",
    inputSchema: {
      type: "object",
      properties: {
        keyword: { type: "string", description: "Search keyword (e.g. skincare, wireless earbuds)" },
        region: { type: "string", default: "US" },
        count: { type: "integer", default: 10 },
      },
      required: ["keyword"],
    },
  },
  {
    name: "tiktok_get_user",
    description: "Fetch TikTok creator profile bio, follower/following counts, total likes, and verification status.",
    inputSchema: {
      type: "object",
      properties: {
        username: { type: "string", description: "TikTok handle without @" },
      },
      required: ["username"],
    },
  },
  {
    name: "tiktok_trending",
    description: "Fetch live regional trending TikTok videos for any supported country.",
    inputSchema: {
      type: "object",
      properties: {
        region: { type: "string", default: "US" },
        limit: { type: "integer", default: 10 },
      },
    },
  },
];

async function callRapidApi(path, params = {}) {
  if (!API_KEY) {
    throw new Error("Missing RAPIDAPI_KEY environment variable. Get a free key at https://rapidapi.com/Techssss/api/tiktok-data-tiktok-shop-no-watermark-video");
  }
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
  }
  const query = qs.toString() ? `?${qs.toString()}` : "";
  const res = await fetch(`https://${HOST}${path}${query}`, {
    headers: {
      "X-RapidAPI-Key": API_KEY,
      "X-RapidAPI-Host": HOST,
      Accept: "application/json",
      "User-Agent": "jistudio-tiktok-mcp/1.0",
    },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 300)}`);
  return JSON.parse(text);
}

async function executeTool(name, args = {}) {
  switch (name) {
    case "tiktok_get_video":
      return callRapidApi("/api/v1/tiktok/video", { url: args.url });
    case "tiktok_shop_trending_keywords":
      return callRapidApi("/api/v1/tiktok/shop-trending-keywords", { region: args.region || "US", count: args.count || 10 });
    case "tiktok_shop_product":
      return callRapidApi("/api/v1/tiktok/shop-product", { url: args.url, region: args.region || "VN" });
    case "tiktok_search_videos":
      return callRapidApi("/api/v1/tiktok/search-videos", { keyword: args.keyword, region: args.region || "US", count: args.count || 10 });
    case "tiktok_get_user":
      return callRapidApi("/api/v1/tiktok/user", { username: args.username });
    case "tiktok_trending":
      return callRapidApi("/api/v1/tiktok/trending", { region: args.region || "US", limit: args.limit || 10 });
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    return;
  }
  const { id, method, params } = req;
  if (method === "notifications/initialized" || method === "notifications/cancelled") return;
  try {
    if (method === "initialize") {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "tiktok-shop-mcp", version: "1.0.0" },
        },
      });
      return;
    }
    if (method === "ping") {
      send({ jsonrpc: "2.0", id, result: {} });
      return;
    }
    if (method === "tools/list") {
      send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
      return;
    }
    if (method === "tools/call") {
      const result = await executeTool(params?.name, params?.arguments || {});
      send({
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] },
      });
      return;
    }
    send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } });
  } catch (err) {
    send({
      jsonrpc: "2.0",
      id,
      result: { isError: true, content: [{ type: "text", text: String(err?.message || err) }] },
    });
  }
});
