"""Visual-only derivation of an educational micrograph. No biological measurements."""
import hashlib
import io
import json
import pathlib
import urllib.request
from PIL import Image, ImageDraw, ImageOps, ImageFilter
import random

OUT = pathlib.Path(__file__).resolve().parent / "generated-art"
URL = "https://upload.wikimedia.org/wikipedia/commons/b/b9/Chlamydomonas_%2810000x%29.jpg"
RECORD = "https://commons.wikimedia.org/wiki/File:Chlamydomonas_(10000x).jpg"
# Manually annotated polygon from the displayed 976 x 1000 reference preview.
# Deliberately isolates the central cell body only; flagella and neighbours excluded.
OUTLINE = [(57,278),(61,248),(80,209),(108,181),(150,150),(205,123),
 (260,111),(305,113),(353,129),(398,147),(448,171),(493,193),(540,219),
 (588,249),(626,279),(658,314),(679,352),(688,393),(684,430),
 (670,469),(648,506),(614,531),(572,552),(525,562),(470,563),
 (421,556),(374,545),(330,532),(285,514),(241,495),(198,473),
 (160,451),(126,425),(96,395),(74,359),(60,322)]
PREVIEW = (976, 1000)
EXPECTED = (1024, 1049)
PALETTES = {"legion":("#204c45","#d6efd0"),"guard":("#61353e","#f7c4a0")}

def sha(data):
    return hashlib.sha256(data).hexdigest()

def ink_sprite(texture, mask, team):
    # The original annotated alpha silhouette remains authoritative.
    # Source luminance controls the intensity of the artistic wash.
    size = (256, round(256 * mask.height / mask.width))
    alpha = mask.resize(size, Image.Resampling.LANCZOS)
    grey = texture.resize(size, Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(2))
    dark, light = {"legion":("#729888","#e7e7bb"), "guard":("#b77965","#f3d9b4")}[team]
    wash = ImageOps.colorize(grey, dark, light).convert("RGBA")
    rng = random.Random(713)
    marks = Image.new("RGBA",size)
    draw = ImageDraw.Draw(marks)
    # Artistic hatching, paper grain and ink density; not measured structures.
    for y in range(5,size[1]-4,7):
        for x in range(5,size[0]-4,8):
            v = grey.getpixel((x,y))
            if rng.random() < (255-v)/340:
                dx,dy=rng.randrange(-2,3),rng.randrange(-2,3)
                draw.line((x+dx,y+dy,x+dx+5,y+dy-4),fill=(52,49,40,85),width=1)
    for i in range(480):
        x,y=rng.randrange(size[0]),rng.randrange(size[1])
        draw.point((x,y),fill=(61,52,38,rng.randrange(15,65)))
    wash = Image.alpha_composite(wash,marks)
    edge = ImageOps.invert(alpha.filter(ImageFilter.MinFilter(5)))
    # Inner contour only; transparent pixels outside the source silhouette.
    ink = Image.new("RGBA",size,(55,49,39,0))
    ink.putalpha(edge.point(lambda x: round(x*.88)))
    wash = Image.alpha_composite(wash,ink)
    wash.putalpha(alpha)
    return wash

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    source = OUT / "alga-original.jpg"
    if not source.exists():
        request = urllib.request.Request(URL, headers={"User-Agent":"EVO-Microscopy-Art/1.0 (educational game; https://github.com/southernadd-cmyk/evo)"})
        with urllib.request.urlopen(request, timeout=25) as response:
            raw = response.read(2_000_001)
        if len(raw)>2_000_000:
            raise ValueError("Unexpected source size")
    else:
        raw = source.read_bytes()
    original = Image.open(io.BytesIO(raw))
    if original.format != "JPEG" or original.size != EXPECTED:
        raise ValueError(f"Unexpected original: {original.format} {original.size}")
    original.load()
    source.write_bytes(raw)
    points = [(round(x*EXPECTED[0]/PREVIEW[0]),round(y*EXPECTED[1]/PREVIEW[1])) for x,y in OUTLINE]
    mask = Image.new("L", original.size)
    ImageDraw.Draw(mask).polygon(points, fill=255)
    bbox = mask.getbbox()
    if not bbox or bbox[2]-bbox[0]<500 or bbox[3]-bbox[1]<350:
        raise ValueError("Empty or invalid annotation")
    cropped_mask = mask.crop(bbox)
    pixels = sum(cropped_mask.histogram()[1:])
    if not 0.55 < pixels/(cropped_mask.width*cropped_mask.height) < 0.95:
        raise ValueError("Unexpected silhouette coverage")
    # Preserve actual greyscale surface texture; no invented internal structure.
    texture = ImageOps.grayscale(original.crop(bbox))
    lo,hi = texture.getextrema()
    if hi-lo<50:
        raise ValueError("Unexpected texture contrast")
    assets = {}
    for team,(dark,light) in PALETTES.items():
        sprite = ImageOps.colorize(texture, dark, light).convert("RGBA")
        sprite.putalpha(cropped_mask)
        sprite.thumbnail((256,256), Image.Resampling.LANCZOS)
        name = f"alga-{team}.png"
        sprite.save(OUT / name)
        assert sprite.getchannel("A").getextrema() == (0,255)
        assets[team] = {"file":name,"sha256":sha((OUT/name).read_bytes()),"size":list(sprite.size)}
    ink_assets = {}
    for team in PALETTES:
        name = f"alga-ink-{team}.png"
        ink = ink_sprite(texture,cropped_mask,team)
        ink.save(OUT / name)
        assert ink.getchannel("A").getextrema() == (0,255)
        ink_assets[team] = {"file":name,"sha256":sha((OUT/name).read_bytes()),"size":list(ink.size)}
    cropped_mask.save(OUT / "alga-mask.png")
    record = {"source":URL,"record":RECORD,"credit":"Dartmouth Electron Microscope Facility, Dartmouth College","license":"Public domain (author release)","source_sha256":sha(raw),"source_size":list(original.size),"source_bytes":len(raw),"method":"Manual polygon annotation on source image, alpha mask, crop, greyscale texture and artistic team tint. Body only; not automated segmentation or 3D geometry.","preview_size":list(PREVIEW),"outline_preview":OUTLINE,"outline_source":points,"crop":bbox,"mask_pixels":pixels,"mask_sha256":sha((OUT/"alga-mask.png").read_bytes()),"assets":assets,"ink_assets":ink_assets,"ink_method":"Original masked silhouette and blurred source luminance; artistic wash, stipple, hatch and inner ink contour. No new measured structures."}
    (OUT/"manifest.json").write_text(json.dumps(record,indent=2)+"\n")
    print(json.dumps(record,sort_keys=True))

if __name__ == "__main__":
    main()
