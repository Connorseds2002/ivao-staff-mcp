# IVAO Staff MCP

An add-on for [Claude Code](https://code.claude.com) that knows IVAO's rules, Special Operations, branding, coding style and Public Relations.

**It only does something when you call it.** Installing it does not change your other projects.

> **Status:** still being built. This page shows how it will work when it is finished.

## Install it

You need [Node.js](https://nodejs.org) (20.6 or newer), [Git](https://git-scm.com) and Claude Code. Open a terminal (PowerShell on Windows) and paste these one at a time:

```sh
git clone https://github.com/Connorseds2002/ivao-staff-mcp.git
cd ivao-staff-mcp
npm install
claude mcp add --scope user ivao node "$PWD/src/server.js"
```

Close Claude Code, open it again and type `/ivao`. You should see the commands below.

Keep the `ivao-staff-mcp` folder where it is, because Claude Code runs it from there.

## Commands

| Command                    | What it does                                                                                |
| -------------------------- | ------------------------------------------------------------------------------------------- |
| `/ivao:help`               | Shows what you can do and which command to use                                              |
| `/ivao:audit`              | Checks all the code in your project for IVAO branding and updates whatever doesn't match     |
| `/ivao:branding`           | Puts IVAO's official branding into your project: Atmosphere, colours, fonts and logos        |
| `/ivao:update-work`        | Brings something you made earlier up to date with IVAO's branding, rules and wording        |
| `/ivao:website`            | Builds an IVAO page or website                                                              |
| `/ivao:banner`             | Makes event banners in every size IVAO asks for                                             |
| `/ivao:post`               | Writes a social media post                                                                  |
| `/ivao:pr-request`         | Prepares a request to Public Relations HQ: event promotion, Meta Ads or PDE money           |
| `/ivao:rules`              | Answers a question about the rules, with the exact text and rule number                     |
| `/ivao:special-operations` | Helps with SO flights, events, groups, orders and tours                                     |
| `/ivao:code-style`         | Sets a project up to format code the way IVAO does                                          |
| `/ivao:refresh`            | Gets the latest rules from IVAO right now                                                   |

You don't have to use a command. You can also just ask, as long as you mention IVAO:

> What does IVAO say about intercepting another pilot?

> Write an Instagram post for our IVAO division about Saturday's fly-in.

## When it is switched on

- **On:** you use an `/ivao` command, or say IVAO in your message. IVAO's branding and rules are then used for that piece of work.
- **Off:** everything else.

To have it always on for one project, add this line to the `CLAUDE.md` file in that project:

```md
This is an IVAO project. Use the ivao MCP for branding, rules and code style.
```

## Keeping it up to date

**The rules update by themselves.** The first time you use it each day, it compares its copy with IVAO's websites, saves what changed and tells you which rules are different. If IVAO's website is down, it uses the saved copy and says so.

**To update the MCP itself,** open a terminal in the `ivao-staff-mcp` folder:

```sh
npm run upgrade
```

## Adding something new

**A new IVAO page:** add one line to [`src/sources.js`](src/sources.js) and run `npm run update`. The daily check only knows the pages in that list, so a brand-new page has to be added once.

**A new command:** copy a file in [`guides`](guides), rename it and change the text. The file name becomes the command. No code needed.

## What is where

| Folder        | What is in it                                                              |
| ------------- | -------------------------------------------------------------------------- |
| `guides`      | One file for each command, in plain English                                |
| `knowledge`   | The saved copy of IVAO's pages. Don't edit these, they are replaced        |
| `assets`      | IVAO's logos, colours and fonts                                            |
| `src/tools`   | One file for each thing Claude can do                                      |
| `src/helpers` | Code that is shared. If something breaks, fix it here once                 |
| `test`        | Checks that everything still works. Run them with `npm test`               |

## Good to know

- **Fonts.** IVAO's own sources disagree. The brand guide uses Nunito Sans for headings and Poppins for text, and Atmosphere has them the other way round. This MCP follows Atmosphere for websites and the brand guide for banners.
- **Division logos** are only on the IVAO Branding shared drive, so you have to add yours yourself. The MCP will never draw one, because unofficial logos aren't allowed (SM.5.2.7).
- **Special Operations.** The seven SO Instructions are from 2020 and 2021. The SO Regulations are from 2026, so they win when the two differ.
- **Public pages only.** Never add member details or internal documents here (X.2.11 and the Confidential Information Protection Policy). Member IDs on IVAO's pages are removed when a page is saved.
- **It can be wrong.** Check the link it gives you before making an official decision.

The colours and logos belong to IVAO. Atmosphere is LGPL-3.0, the fonts are SIL Open Font License, and the flags are [circle-flags](https://github.com/HatScripts/circle-flags) (MIT).
