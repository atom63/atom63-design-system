---
'@atom63/demo-recorder': patch
---

The video ends where the scene ends: the encode is capped at the computed length, since ffmpeg 9 held the concat list's repeated last frame for a second full duration (a 20 s scene came out 29.9 s, frozen for the last 10).
