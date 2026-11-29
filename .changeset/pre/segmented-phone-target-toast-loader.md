---
'@atom63/ui-react': patch
---

`SegmentedControl` floors every segment's hit area at 44px inside a phone layout (`data-a63-form-factor="phone"`), also where the pointer query reads fine, such as a desktop preview of the phone shell; before, sm and md segments fell short there (#401). `Toaster` hides the loader's status word once a `toast.promise` settles, so a screen reader no longer reads "Loading: Success: Saved".
