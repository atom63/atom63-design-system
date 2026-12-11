---
'@atom63/demo-recorder': patch
---

Encode on current ffmpeg: the filtergraph file is passed as `-/filter_complex` where ffmpeg no longer has `-filter_complex_script` (ffmpeg 9.1 here), and as `-filter_complex_script` where it does.
