import os
import time
import requests
from urllib3.util.retry import Retry
from requests.adapters import HTTPAdapter

# 配置
SAVE_DIR = "public/images/posts"
# 使用实际文件名对应北京前三篇
BEIJING_POSTS = {
    "2025-12-01-central-axis-unesco": [
        "beijing central axis drum tower jingshan",
        "beijing yongdingmen central axis gate",
    ],
    "2025-12-05-hutong-cafes-zen": [
        "beijing hutong courtyard cafe",
        "beijing hutong rooftop grey tiles",
    ],
    "2025-12-12-wild-great-wall": [
        "beijing jiankou great wall ridge",
        "beijing jiankou great wall sunrise",
    ],
}


def get_session():
    session = requests.Session()
    retries = Retry(total=5, backoff_factor=1, status_forcelist=[502, 503, 504, 429])
    session.mount("https://", HTTPAdapter(max_retries=retries))
    session.headers.update(
        {
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        }
    )
    return session


def download_images():
    os.makedirs(SAVE_DIR, exist_ok=True)
    session = get_session()

    for post_id, keywords in BEIJING_POSTS.items():
        for i, keyword in enumerate(keywords, start=1):
            file_name = f"{post_id}-{i}.jpg"
            file_path = os.path.join(SAVE_DIR, file_name)
            search_url = f"https://source.unsplash.com/featured/1600x900?{keyword}"
            print(f"🚀 下载 {post_id} 图片{i} (关键词: {keyword}) -> {file_name}")
            try:
                resp = session.get(search_url, timeout=15, allow_redirects=True)
                if resp.status_code == 200:
                    with open(file_path, "wb") as f:
                        f.write(resp.content)
                    print(f"✅ 成功: {file_name}")
                else:
                    print(f"❌ 状态码 {resp.status_code} 跳过 {file_name}")
            except Exception as e:
                print(f"⚠️ 出错 {file_name}: {e}")
            time.sleep(2)


if __name__ == "__main__":
    download_images()
