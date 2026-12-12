---
---

Radio, SegmentedControl, Slider, Select and DropdownMenu specify their transitions in `packages/design`, and the ui-react conformance runner proves them. The runner now keeps each kind of event on its own channel where one input causes two (choosing an option also closes the list), and lets a component settle a frame after each input.
