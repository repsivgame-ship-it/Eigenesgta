import pathlib, urllib.request, json, concurrent.futures, struct, re, html
from html.parser import HTMLParser
base="https://raw.githubusercontent.com/Touhid-HZ/shooter-asset-library/main/assets/"
paths={
"building-a":"buildings/k-city-commercial-building-a.glb","building-b":"buildings/k-city-commercial-building-b.glb","building-d":"buildings/k-city-commercial-building-d.glb","building-f":"buildings/k-city-commercial-building-f.glb","tower-a":"buildings/k-city-commercial-building-skyscraper-a.glb","tower-c":"buildings/k-city-commercial-building-skyscraper-c.glb","road":"buildings/k-city-roads-road-straight.glb","crossing":"buildings/k-city-roads-road-crossing.glb","palm":"nature/q-nature150-palmtree-1.glb","palm2":"nature/q-nature150-palmtree-2.glb","parasol":"buildings/k-city-commercial-detail-parasol-a.glb","male":"characters/q-toonshooter-runner-casual-male.glb","female":"characters/q-toonshooter-runner-casual-female.glb","car1":"vehicles/q-cars-normalcar1.glb","car2":"vehicles/q-cars-sportscar.glb","car3":"vehicles/q-cars-sportscar2.glb"}
out=pathlib.Path("public/assets");out.mkdir(parents=True,exist_ok=True)
def get(url): 
    with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0"}),timeout=45) as f:return f.read(70*1024*1024)
def save(name,url):
    b=get(url)
    assert b[:4]==b"glTF" and struct.unpack("<I",b[8:12])[0]==len(b),name
    (out/(name+".glb")).write_bytes(b)
    print(name,len(b),flush=True)
    return {"name":name,"source":url,"bytes":len(b)}
q="https://raw.githubusercontent.com/trebeljahr/quaternius-showcase/main/public/glb/"
characters="https://raw.githubusercontent.com/LuanDucate/Ducz.CharacterCreator/main/public/models/"
extra={"male":characters+"Male/Casual_Hoodie.glb","female":characters+"Female/Casual.glb","male2":characters+"Male/Casual_2.glb","beach":characters+"Male/Beach.glb","female2":characters+"Female/Formal.glb","lamp":q+"street_pack/Streetlight_Single.glb","dock":"https://raw.githubusercontent.com/Hidencod/tge-assets/main/packs/pirate-kit/structure-platform-dock.glb","chair":base+"props/k-furniture-loungechairrelax.glb","bench":base+"buildings/k-retro-urban-detail-bench.glb"}
urls={k:base+v for k,v in paths.items()};urls.update(extra)
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex: report=list(ex.map(lambda x:save(x[0],x[1]),urls.items()))
# The CC0 Miami kit is an optional additional source, not a local replacement mesh.
class Links(HTMLParser):
    def __init__(self):super().__init__();self.urls=[]
    def handle_starttag(self,tag,attrs):
        for k,v in attrs:
            if k in ("href","src") and v and "model.glb" in v and v.startswith("https://"):self.urls.append(v)
try:
    page=get("https://willitblender.dev/assets/c6760789-fc31-46db-befc-351fe152aa27").decode()
    p=Links();p.feed(page)
    candidates=p.urls+re.findall(r'https://[^"\\\s<>]*model\.glb[^"\\\s<>]*',page)
    for url in dict.fromkeys(candidates):
        try:
            url=html.unescape(url).replace("\\u0026","&")
            r=save("miami",url);r["source"]="https://willitblender.dev/assets/c6760789-fc31-46db-befc-351fe152aa27";report.append(r);break
        except Exception as e: print("Miami candidate failed:",type(e).__name__)
except Exception as e: print("Miami optional asset unavailable:",type(e).__name__)
(out/"provenance.json").write_text(json.dumps(report,indent=2))
