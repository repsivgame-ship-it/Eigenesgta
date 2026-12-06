WESTHAVEN 0.9 – Third-person only
Open WESTHAVEN_OFFLINE.html directly, or extract the ZIP and open index.html via START_WINDOWS.bat.
Mobile: arrow buttons move on foot; while driving up/down accelerate/reverse and left/right steer. E enters/exits when close to a vehicle. Reset returns to the starting position. Cam changes perspective.
Daylight sky, corrected model scale and spawn, overlap escape for vehicles, more compact mobile HUD. Stylized non-graphic near-miss stumble and medical dispatch with no death or repeated-hit mechanics. Collision protection remains.

WESTHAVEN 0.7 — City Services
Six supplied Emergency Pack models integrated: ambulance, hospital, police station, parked police car, static officer and paramedic. 21 animated pedestrians use existing character models (not 21 unique models). Independent medical call includes visible stationary medic during pickup. Map H/P and building signage. Existing non-graphic stumble/recovery and collision protection unchanged. No death mechanic. Imported model identity follows previous pack manifest; exact appearance and placement not visually verified. No new external downloads. The ZIP includes the generated WAV files, but omits the original ONNX voice models; copy them from Westhaven-Piper.zip to voices/ only if regenerating audio. Older version notes follow for reference.

WESTHAVEN 0.6 — NPC Update
Two supplied skinned models added: Aarav and Ananya. Rotation-only walk retargeting is implemented; visual alignment not tested. Pedestrians can perform a stylized stumble and recovery after a close vehicle encounter and safe displacement. Collision guard remains. No damage escalation or death. Existing independent medical events unchanged.

WESTHAVEN 0.5 / Harbor Stories

Open WESTHAVEN_OFFLINE.html (WebGL browser). WASD/arrows, E enter/exit, F talk, P phone, X switch character, R reset. Phone > Garage: swap between ten models when near your parked car. Phone > Community medical call: independent medical response event, vehicle travels to resident and then hospital (H on map). Pedestrians visibly dodge approaching vehicles where space permits; the collision guard remains when no safe move exists. Nine parked car-share vehicles are available using E; no forced removal of drivers or repeated hit mechanics. The medical van is the supplied delivery van with a medical marker, not a dedicated ambulance model. No siren or hospital interior model.

Piper: both supplied ONNX models and configs are in voices/. No eSpeak audio. 15 English dialogue WAVs included, generated using supplied Piper neural ONNX voice models via the native ONNX Runtime; eSpeak was used only for phoneme conversion, not audio synthesis. To generate actual voices, use GENERATE_PIPER_WINDOWS.bat (requires Python and internet for Piper installation), which generates WAV files and rebuilds offline HTML. All WAV files were validated for format and signal; in-game playback and listening quality not tested.

Vehicle models are the nine supplied GLBs plus existing sports car. Labels are fictional; exact visual alignment, scale and browser rendering require testing. City and missions unchanged.

QUELLEN / CREDITS (aus vorhandenem Projekt RUHR_RUN_Handy):
Stadt: Amazon Lumberyard Bistro / ORCA, Amazon Lumberyard (2017), CC BY 4.0, veränderte Geometrie, glTF-Ausgangsgeometrie kelteseth / QuickRender3D. https://developer.nvidia.com/orca/amazon-lumberyard-bistro
Ferrari 458 Italia: vicent091036, CC BY 4.0.
Figur und Animationen: Adobe Mixamo / Vanguard by T. Choonyung.
PBR und HDR: Poly Haven, CC0. https://polyhaven.com/
Engine: Three.js, MIT, Copyright 2010-2024 Three.js Authors. https://github.com/mrdoob/three.js
Michelle: bereitgestellte GLB-Datei aus three.js Beispielen. Lantern: bereitgestellte Khronos-Beispieldatei (nicht platziert). Lizenzdetails dieser beiden Dateien wurden nicht unabhängig verifiziert.
CC BY 4.0: https://creativecommons.org/licenses/by/4.0/
Diese Fassung ist für den privaten Projekt-/Entwicklungstest gedacht. Rechte an Drittanbieter-Modellen vor öffentlicher Weiterverbreitung einzeln prüfen.

Additional models: supplied Westhaven-Vehicle-Pack ZIP, source mint.gg. Verify individual licenses before public distribution.

Version 0.9: camera toggle removed. Third-person follow view on foot, in cars and in interiors. No other gameplay systems changed.

Version 0.10: Cinematic menu, controls and credits panels. Same third-person gameplay as 0.9.
