import { TikTokShopClient } from "../node/index.mjs";

const client = new TikTokShopClient();
const kw = await client.getShopTrendingKeywords({ region: "US", count: 5 });
console.log("US TikTok Shop Keywords:", kw.trending_shop_keywords.map((k) => k.keyword));
