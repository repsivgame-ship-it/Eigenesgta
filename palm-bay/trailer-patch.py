from pathlib import Path
p=Path("src.js")
s=p.read_text()
s=s.replace("const dt=Math.min(.35,clock.getDelta()),time=clock.elapsedTime;", "const dt=window.trailerStep??Math.min(.35,clock.getDelta()),time=window.trailerTime??clock.elapsedTime;")
s=s.replace("sun.shadow.mapSize.set(2048,2048)", "sun.shadow.mapSize.set(1024,1024)")
s=s.replace("skyDome.position.copy(camera.position);renderWorld();", "if(window.trailerCamera){camera.position.set(...window.trailerCamera.pos);camera.lookAt(...window.trailerCamera.target);}skyDome.position.copy(camera.position);renderWorld();")
s=s.replace("window.captureFrame=()=>", "window.trailerAPI={camera,renderer,scene,mission:startMission,get car(){return car},get cash(){return cash},setYaw:a=>{yaw=a}};window.captureFrame=()=>")
p.write_text(s)
