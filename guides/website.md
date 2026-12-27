---
title: Build an IVAO page or website
description: Builds an IVAO page or website
---

Build the page or website the user wants, with IVAO's branding from the start.

1. If you don't know who it is for (HQ, a division, a department or a tool) and what should be on it, ask once, in one message.
2. Follow `ivao_guide` with the job `branding`.
3. Design it like IVAO:
   - Poppins for headings and Nunito Sans for text. Align text to the left.
   - Atmos blue is the main colour. Ocean blue and grey support it. Green, yellow and red are only for messages such as success, warning and error.
   - Use Atmosphere's components in React projects instead of making your own.
   - Real photos only, from the user or `ivao_find_photo`.
   - It must work on a phone and with only a keyboard, and every picture needs a description.
4. For a division website, look up X.8.1.1 and go through every point. The usual gaps are the English pages, the links to IVAO's main site, rules and "Join IVAO", the legal imprint, and GDPR. It has to run on IVAO's servers (D.5.1, X.8.1.2) and pop-up banners and advertising are not allowed.
5. For live network data, look up D.4. Load it once on the server and share it with every visitor, so the site never goes over the limit in D.4.4. Logging in with IVAO needs approval first (D.3).
6. Never put keys or passwords in the code.
7. Follow `ivao_guide` with the job `code-style` for new projects.
8. Open the result, look at it at phone and computer size, and fix what looks wrong. Then run `ivao_audit_branding`.
9. Finish with what works, and what the user still has to supply, such as the division logo or texts.
