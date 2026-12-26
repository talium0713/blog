"""글이나 링크의 pin 값을 바꿉니다. 사용법: pin.py "pin: posts/why-ai" 또는 "unpin: https://..." """
import re, sys
from pathlib import Path

m = re.fullmatch(r"\s*(pin|unpin):\s*(\S+)\s*", sys.argv[1])
if not m:
    sys.exit("알 수 없는 요청입니다.")
on, key = m[1] == "pin", m[2]

if re.match(r"https?://", key):
    path = Path("links.yml")
    head, *blocks = re.split(r"(?m)^(?=- )", path.read_text(encoding="utf-8"))
    hit = [i for i, b in enumerate(blocks) if re.search(r"(?m)^[- ] path:\s*[\"']?" + re.escape(key) + r"[\"']?\s*$", b)]
    if len(hit) != 1:
        sys.exit("links.yml 에서 그 링크를 찾지 못했습니다.")
    b = re.sub(r"(?m)^  pin:.*\n?", "", blocks[hit[0]])
    if on:
        b = re.sub(r"(?m)^([- ] path:.*)$", r"\1\n  pin: true", b, count=1)
    blocks[hit[0]] = b
    new = head + "".join(blocks)
else:
    if not re.fullmatch(r"posts/[\w-]+", key):
        sys.exit("글 주소가 올바르지 않습니다.")
    path = Path(key) / "index.qmd"
    if not path.is_file():
        sys.exit("그 글을 찾지 못했습니다.")
    _, front, body = path.read_text(encoding="utf-8").split("---\n", 2)
    front = re.sub(r"(?m)^pin:.*\n", "", front) + ("pin: true\n" if on else "")
    new = "---\n" + front + "---\n" + body

path.write_text(new, encoding="utf-8")
print(path)
