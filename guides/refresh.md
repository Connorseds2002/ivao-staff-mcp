---
title: Get the latest from IVAO
description: Gets the latest rules and branding from IVAO right now
---

1. Run `ivao_update`.
2. Tell the user what changed, in plain words. For each changed rule, look it up with `ivao_find_rule` and say what it says now. If nothing changed, one line is enough.
3. If it says that something needs an edit, offer to fix those files in the MCP's own folder.
4. If the user wants to add a new IVAO page, it needs one line in `src/sources.js` in the MCP's folder. Only public pages may be added.

This also happens by itself once a day, the first time the MCP is used.
