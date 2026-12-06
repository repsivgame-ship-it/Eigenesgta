from pathlib import Path
import base64,json,mimetypes
r=Path(__file__).resolve().parent
assets={}
for p in (r/'assets').iterdir():
 if p.is_file():
  kind={'.glb':'model/gltf-binary','.hdr':'application/octet-stream','.wav':'audio/wav'}.get(p.suffix,mimetypes.guess_type(p.name)[0] or 'application/octet-stream')
  assets[p.name]='data:'+kind+';base64,'+base64.b64encode(p.read_bytes()).decode()
ready=False # Text-only by default; original WAVs are preserved.
(r/'voice-ready.js').write_text('window.WH_PIPER_READY='+str(ready).lower()+';')
s=(r/'offline-template.html').read_text().replace('__ASSET_DATA__',json.dumps(assets,separators=(',',':'))).replace('__PIPER_READY__',str(ready).lower()).replace('__HARBOR_CODE__',(r/'harbor.js').read_text()).replace('__GAME_CODE__',(r/'game.js').read_text())
(r/'WESTHAVEN_OFFLINE.html').write_text(s)
print('Offline HTML rebuilt; Piper audio ready:',ready)
