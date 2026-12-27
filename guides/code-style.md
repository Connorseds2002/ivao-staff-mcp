---
title: Use IVAO's code style
description: Sets this project up to format and write code the way IVAO does
---

Set this project up to use IVAO's code style.

1. Read the pages `prettier-config`, `eslint-config` and `contributing` with `ivao_read_page`, and follow their install steps. Use the package manager this project already has.
2. If the project has its own formatting set-up, show the user the difference first. Don't run two set-ups next to each other.
3. Format the whole project in one separate commit with nothing else in it, so that real changes stay easy to find.
4. Write new code the way IVAO does:
   - Function components and hooks in React.
   - Small parts first (atoms), then bigger parts made from them (molecules).
   - Anything used more than once goes in one shared place.
   - Clear names, and comments only where the reason isn't obvious.
5. For work on IVAO's own GitHub: branch from `develop`, keep each pull request small, add a picture of what changed, link the issue, and start commit messages with a type, such as `feat:` or `fix:`.
