import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "python"))
from tiktok_shop_sdk import TikTokShopClient

client = TikTokShopClient()
kw = client.get_shop_trending_keywords(region="US", count=5)
keywords = [k["keyword"] for k in kw.get("trending_shop_keywords", [])]
print(f"US TikTok Shop Keywords ({len(keywords)}): {keywords}")
vid = client.get_video("https://www.tiktok.com/@tiktok/video/7106594312292453675")
data = vid.get("data", {})
metrics = data.get("metrics") or {}
print(f"Video {data.get('id')} | Views: {metrics.get('views')} | Likes: {metrics.get('likes')}")
