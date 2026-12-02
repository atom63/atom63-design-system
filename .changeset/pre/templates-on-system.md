---
'@atom63/cli': patch
'@atom63/create': patch
---

The sign-in, auth card and settings templates use the system's components where they had rebuilt them: `DestinationLink` (inline) for the sign-up and reset-password links, `Label` for setting labels, and the auth card's footer text styled inside the footer instead of repainting `CardFooter`. `flex-[1_1_16rem]` became `grow basis-64`, and the portfolio dock reads the spacing scale instead of `2rem`.
