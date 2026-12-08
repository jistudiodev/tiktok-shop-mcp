"""Zero-dependency Python SDK for the 43-endpoint TikTok & TikTok Shop Global API (RapidAPI)."""
import json
import os
import urllib.parse
import urllib.request

DEFAULT_HOST = "tiktok-data-tiktok-shop-no-watermark-video.p.rapidapi.com"


class TikTokShopClient:
    def __init__(self, rapidapi_key: str | None = None, host: str = DEFAULT_HOST, timeout: int = 25):
        self.api_key = rapidapi_key or os.environ.get("RAPIDAPI_KEY", "")
        if not self.api_key:
            raise ValueError("Provide rapidapi_key or set RAPIDAPI_KEY environment variable.")
        self.host = host
        self.timeout = timeout

    def _get(self, path: str, params: dict | None = None) -> dict:
        qs = ""
        if params:
            clean = {k: v for k, v in params.items() if v is not None and v != ""}
            if clean:
                qs = "?" + urllib.parse.urlencode(clean)
        url = f"https://{self.host}{path}{qs}"
        req = urllib.request.Request(
            url,
            headers={
                "X-RapidAPI-Key": self.api_key,
                "X-RapidAPI-Host": self.host,
                "Accept": "application/json",
                "User-Agent": "jistudio-tiktok-sdk-py/1.0",
            },
        )
        with urllib.request.urlopen(req, timeout=self.timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))

    def get_video(self, url_or_id: str) -> dict:
        return self._get("/api/v1/tiktok/video", {"url": url_or_id})

    def get_user(self, username: str) -> dict:
        return self._get("/api/v1/tiktok/user", {"username": username})

    def get_user_posts(self, username: str, limit: int = 6) -> dict:
        return self._get("/api/v1/tiktok/user-posts", {"username": username, "limit": limit})

    def get_creator_analytics(self, username: str) -> dict:
        return self._get("/api/v1/tiktok/creator-analytics", {"username": username})

    def get_comments(self, url_or_id: str, limit: int = 20, cursor: int = 0) -> dict:
        return self._get("/api/v1/tiktok/comments", {"url": url_or_id, "limit": limit, "cursor": cursor})

    def get_comment_replies(self, video_id: str, comment_id: str, count: int = 20, cursor: int = 0) -> dict:
        return self._get("/api/v1/tiktok/comment-replies", {"video_id": video_id, "comment_id": comment_id, "count": count, "cursor": cursor})

    def get_trending(self, region: str = "US", limit: int = 10) -> dict:
        return self._get("/api/v1/tiktok/trending", {"region": region, "limit": limit})

    def search_videos(self, keyword: str, region: str = "US", count: int = 10) -> dict:
        return self._get("/api/v1/tiktok/search-videos", {"keyword": keyword, "region": region, "count": count})

    def get_video_transcript(self, url_or_id: str) -> dict:
        return self._get("/api/v1/tiktok/video-transcript", {"url": url_or_id})

    def get_shop_product(self, url_or_id: str, region: str = "VN") -> dict:
        return self._get("/api/v1/tiktok/shop-product", {"url": url_or_id, "region": region})

    def get_shop_seller(self, seller_id: str, region: str = "VN") -> dict:
        return self._get("/api/v1/tiktok/shop-seller", {"seller_id": seller_id, "region": region})

    def get_shop_trending_keywords(self, region: str = "US", count: int = 10) -> dict:
        return self._get("/api/v1/tiktok/shop-trending-keywords", {"region": region, "count": count})

    def get_live_room(self, username_or_room_id: str) -> dict:
        return self._get("/api/v1/tiktok/live-room", {"username": username_or_room_id})
