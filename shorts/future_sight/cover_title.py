"""Adds the title to the rendered cover still (FutureSightNoCaptions, frame 1831: the boy, lightning behind him):
python cover_title.py <still.png> <out.png>"""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"   # Inter (OFL)
LINES = [("HE COULD SEE", 132, "#ffffff"), ("5 SECONDS", 220, "#ffcf3a"), ("INTO THE FUTURE", 132, "#ffffff")]
im = Image.open(sys.argv[1]).convert("RGB"); W, H = im.size
# a dark band at the bottom (over the deck) so the title reads; his face stays clear above it
shade = Image.new("L", (W, H), 0); g = ImageDraw.Draw(shade); top = 1180
for y in range(top, H): g.line([(0, y), (W, y)], fill=int(175 * min(1, (y - top) / 320) ** 1.3))
im = Image.composite(Image.new("RGB", (W, H), (12, 14, 30)), im, shade)
y = 1300
for t, sz, col in LINES:
    d = ImageDraw.Draw(im); f = ImageFont.truetype(FONT, sz)
    while d.textlength(t, font=f) > W - 120: sz -= 4; f = ImageFont.truetype(FONT, sz)
    x = (W - d.textlength(t, font=f)) / 2
    sh = Image.new("L", (W, H), 0); ImageDraw.Draw(sh).text((x + 8, y + 12), t, font=f, fill=150, stroke_width=16, stroke_fill=150)
    im.paste((0, 0, 0), mask=sh.filter(ImageFilter.GaussianBlur(10)))
    ImageDraw.Draw(im).text((x, y), t, font=f, fill=col, stroke_width=max(10, sz // 11), stroke_fill="#120c10")
    y += int(sz * 1.08)
im.save(sys.argv[2]); print(sys.argv[2], im.size, "title ends at y", y)
