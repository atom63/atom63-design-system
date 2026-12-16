---
'@atom63/styles': patch
'@atom63/cli': patch
---

Weather condition faces now hold WCAG AA for their white text. The day tones (clear day, partly cloudy day, overcast, fog, rain, snow) move one to three steps deeper on their ramps, and light mode no longer washes the condition gradient 18% toward white, so the primary ink and the muted line reach 4.5:1 at both ends of every tone in both modes (before: as low as 1.37:1 on snow in light mode). Night tones are unchanged. Snow takes a cold cyan end to stay apart from overcast and fog.
