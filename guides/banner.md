---
title: Make event banners
description: Makes event banners in every size IVAO asks for, with real and free photos
---

Make event banners that follow IVAO's template.

1. You need the event's name, the date and time in UTC, the airports, and who runs it. Ask for everything that is missing in one message. Never make up a date, time or airport.
2. Pick the kind of event. It decides which logo is allowed:
   - `hq`: an event by IVAO HQ. Gets the full IVAO logo and the "HQ event" label.
   - `multi-division`: several divisions together. Gets the IVAO symbol with their flags next to it.
   - `division`: one division. Gets that division's official logo, which the user has to supply.
   - `user`: an event by a member who is not staff. No IVAO logo, and no division logo or name.
3. Find a background with `ivao_find_photo`, or use a photo the user made. Search for the place first ("Oslo airport"), then something general ("airport sunset"). Look at the results and pick one that is calm behind the text. Never use an AI-made picture or one from Google Images.
4. Run `ivao_make_banner`. Look at every size, and try another photo if the text is hard to read or the photo is cut off badly.
5. Give the user the folder, and a one-sentence description of the picture to use as alt text.
6. If it helps, offer to write the post (`post`) or to ask HQ to promote the event (`pr-request`).

For a Special Operations event the banner must show the title, date and time. Read the pages `so-event-banners` and `soi-5-international-events` for where to send it.
