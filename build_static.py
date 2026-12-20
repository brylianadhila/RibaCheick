from pathlib import Path
from jinja2 import Environment, FileSystemLoader, select_autoescape
import shutil

ROOT = Path(__file__).parent
OUT = ROOT / "dist"
if OUT.exists():
    shutil.rmtree(OUT)
(OUT / "static").mkdir(parents=True)
shutil.copytree(ROOT / "static", OUT / "static", dirs_exist_ok=True)

env = Environment(
    loader=FileSystemLoader(str(ROOT / "templates")),
    autoescape=select_autoescape(["html", "xml"])
)
routes = {
    "home": "/", "cek": "/cek/", "landasan": "/landasan/",
    "edukasi": "/edukasi/", "panduan": "/panduan/",
    "tentang": "/tentang/"
}
def url_for(endpoint, **kwargs):
    if endpoint == "static":
        filename = kwargs.get("filename", "")
        return "/static/" + filename.lstrip("/")
    return routes.get(endpoint, "/")
env.globals["url_for"] = url_for
env.globals["get_flashed_messages"] = lambda **kwargs: []
pages = {
    "index.html": "index.html",
    "cek/index.html": "cek.html",
    "landasan/index.html": "landasan.html",
    "edukasi/index.html": "edukasi.html",
    "panduan/index.html": "panduan.html",
    "tentang/index.html": "tentang.html",
    "hasil/index.html": "hasil.html",
}
for output, template in pages.items():
    target = OUT / output
    target.parent.mkdir(parents=True, exist_ok=True)
    html = env.get_template(template).render(csrf_token="")
    target.write_text(html, encoding="utf-8")
print("Generated static site:", OUT)
