# Inbox

lead: <the lead's Herdr terminal, $HC_TERMINAL_ID>

<!--
What the lead needs from the user, one card each, newest last. The Herdr app's Inbox panel
(herdr-app/lead-inbox, installed by bin/run-herdr-ui) shows the open ones; the user sends the draft as it is,
edits it first, comments, or closes the card, and the panel tells the recipient with hc send:
`User: [<id>] <text>`, or `User: [<id>] comment on your draft: <text>`. Without the panel, the user edits
this file and tells the lead.

A card:
  ## <id> <title as a question>        id: l1, l2, ... (a-z 0-9 -), never reused
  from: <pane, or lead>                whose question it is
  to: lead                             who gets the answer: lead (the terminal above) or a terminal name
  status: open                         open | revise | sent | done | dropped
  detail: <what the user needs to judge: the facts, the paths to open; two or three sentences>
  draft:
    <the answer you recommend, written as the user would send it, ready to go as it is>
  images:                              optional: what the user judges by, shown on the card (click: a viewer)
    <path, relative to the repo's main checkout, absolute or ~/> | <label>
  log: <date time> lead drafted

The panel changes only `status:` and appends `log:` lines. The lead closes a card after acting on the answer
(status: done, a log line saying what it did), redrafts after a comment (new draft, status: open, a log line),
and never deletes cards: the file is the record of what was asked and answered.
-->
