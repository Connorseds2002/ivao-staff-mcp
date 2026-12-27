---
title: Audit the IVAO branding
description: Checks all the code in this project for IVAO branding and updates whatever doesn't match
---

Check that all the code in this project uses IVAO's branding, and update whatever doesn't match. Only look at branding. Don't change how anything works, and don't check rules, wording or security.

1. **Check.** Run `ivao_audit_branding` on the whole project. Tell the user in one or two lines what it found, then carry on without waiting for an answer.
2. **Make a backup.**
   - With git, run `git status --short` first. If it shows nothing, the last commit is the backup, so leave the stash alone. If it shows something, run `git stash push --include-untracked -m "before IVAO branding"` and then `git stash apply`. The files stay as they are, and there is a copy to go back to.
   - Without git, or if that gives an error, first copy every file you are going to change into a folder called `before-ivao`.
   - To go back with git, put the new version aside with `git stash push --include-untracked -m "after IVAO branding"`. Then, only if `git stash list` has a "before IVAO branding", apply the newest one of those by its number.
3. **Update, in this order.**
   - **Atmosphere missing or set up the old way:** run `ivao_install_branding` and follow its steps. For the old way, also read the page `atmosphere-upgrade`.
   - **Colours:** use the IVAO variable the audit suggests, but choose by meaning. Atmos blue is the main colour, ocean blue is second, fuselage is for greys. Green, yellow and red are only for success, warnings and errors. All text must stay easy to read. Atmosphere makes headings dark by itself, so a heading on a blue background needs `className="text-white"` of its own.
   - **Fonts:** `var(--ivao-font-head)` for headings and `var(--ivao-font-sans)` for text. Remove links to Google Fonts.
   - **Home-made parts:** swap them for the Atmosphere component of the same name. The page `atmosphere-components` lists what there is. Look up the options of each one in `node_modules/@ivao/atmosphere-react/dist/react-components.d.ts` first, because they can differ from HTML: a badge is written as `<Badge text="Open" />`. Keep every click, form field and label working. Skip a part if swapping it would change how it works.
   - **Logos:** look at each picture in the list. Replace an old, stretched, recoloured or home-made IVAO logo with the official file. Keep it at least 80 pixels wide, with free space around it of a third of the symbol, and without shadows, outlines, boxes or effects.
4. **Leave these alone, and list them for the user:** flags, photos, maps, charts where a colour has a meaning, logos of airlines and partners, code from other people, and division logos (the user has to supply the official file).
5. **Check again.** Run `ivao_audit_branding` once more, and keep going until only things from step 4 are left. Then run the project's own build and tests, and open every page if you can. Compare it with the old one: is all the text still there and easy to read? Code can't show that.
6. **Tell the user** what you changed, what you left alone and why, and how to go back to the backup. Use a short table and plain words.
