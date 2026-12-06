from pathlib import Path
import json,subprocess,sys
r=Path(__file__).resolve().parent
for i,(name,line) in enumerate(json.loads((r/'dialogues.json').read_text())):
 v='ryan' if i%2==0 else 'lessac'
 model=r/'voices'/f'en_US-{v}-medium.onnx'
 cmd=[sys.executable,'-m','piper','--model',str(model),'--output_file',str(r/'assets'/f'voice{i:02}.wav')]
 subprocess.run(cmd,input=line+'\n',text=True,check=True)
subprocess.run([sys.executable,str(r/'build_offline.py')],check=True)
