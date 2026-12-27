# IVAO Staff MCP

An add-on for [Claude Code](https://code.claude.com) that knows IVAO's rules, Special Operations, branding, coding style and Public Relations.

**It only does something when you call it.** Installing it does not change your other projects.

## Install it

You only do this once. After that it updates itself.

You need [Node.js](https://nodejs.org) (22 or newer), [Git](https://git-scm.com) and Claude Code. Open a terminal (PowerShell on Windows) and paste these one at a time:

```sh
git clone https://github.com/Connorseds2002/ivao-staff-mcp.git
cd ivao-staff-mcp
npm install
npm run setup
```

Close Claude Code, open it again and type `/ivao`. You should see the commands below.

`npm run setup` runs `claude mcp add` for you and adds the `/ivao` commands.

Keep the `ivao-staff-mcp` folder where it is, because Claude Code runs it from there.

**If something doesn't work, or you moved the folder:** close Claude Code, open a terminal in the `ivao-staff-mcp` folder and run the last two lines again. That also gets the newest version.

## Commands

| Command                    | What it does                                                                             |
| -------------------------- | ---------------------------------------------------------------------------------------- |
| `/ivao-help`               | Shows what you can do and which command to use                                           |
| `/ivao-refresh`            | Gets the latest rules from IVAO right now                                                |
| `/ivao-audit`              | Checks all the code in your project for IVAO branding and updates whatever doesn't match |
| `/ivao-branding`           | Puts IVAO's official branding into your project: Atmosphere, colours, fonts and logos    |
| `/ivao-update-work`        | Brings something you made earlier up to date with IVAO's branding, rules and wording     |
| `/ivao-website`            | Builds an IVAO page or website                                                           |
| `/ivao-banner`             | Makes event banners in every size IVAO asks for                                          |
| `/ivao-post`               | Writes a social media post                                                               |
| `/ivao-pr-request`         | Prepares a request to Public Relations HQ: event promotion, Meta Ads or PDE money        |
| `/ivao-rules`              | Answers a question about the rules, with the exact text and rule number                  |
| `/ivao-special-operations` | Helps with SO flights, events, groups, orders and tours                                  |
| `/ivao-code-style`         | Sets a project up to format code the way IVAO does                                       |

You can type what you want after a command, such as `/ivao-rules sandbagging`.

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

## It keeps itself up to date

**On your computer:** the first time you use it each day, it gets the newest version from GitHub and compares its rules with IVAO's websites. It tells you which rules changed. If a website is down, it uses the saved copy and says so.

**On GitHub:** every morning, and after every change on `main`, GitHub first gets the latest pages from IVAO and then tests everything. If anything is new, it makes a new version and a [release](https://github.com/Connorseds2002/ivao-staff-mcp/releases) with a list of what changed. The steps are in [`new-version.yml`](.github/workflows/new-version.yml).

**New pages on IVAO's wiki** are added automatically if they are about the rules, Special Operations, Public Relations or events. Internal pages and lists of staff are skipped.

To get everything right now, use `/ivao-refresh`.

**Too many emails from GitHub?** Every change makes a release, and GitHub may email you about each one. At the top of the repository page, choose **Watch > Participating and @mentions** to stop that.

## Changing it

| You want to                     | Do this                                                                                             |
| ------------------------------- | --------------------------------------------------------------------------------------------------- |
| Add a command                   | Copy a file in [`guides`](guides), rename it and change the text. The file name becomes the command |
| Change what a command does      | Edit its file in [`guides`](guides). It is plain English, no code                                   |
| Add a page from another website | Add one line to [`src/sources.js`](src/sources.js) and run `npm run update`                         |

Run `git pull` before you start, because GitHub adds its own changes. When you are done, push to `main`. GitHub makes the new version, and everyone gets it automatically.

You can also ask Claude Code to do all of this for you: open it in this folder and say what you want to change.

## Sharing it with other staff

This repository is private. To give someone access, add them on GitHub under **Settings > Collaborators**. They install it with the same four lines.

**Only add people you trust.** Every installed copy updates itself from `main`, so whoever can change `main` can change what runs on everyone's computer. On a personal GitHub account every collaborator can do that. To let people use it without changing it, move the repository to a free GitHub organization and give them read access there.

Before you make it public, ask HQ. It contains IVAO's logos and copies of IVAO's pages.

## What is where

| Folder        | What is in it                                                       |
| ------------- | ------------------------------------------------------------------- |
| `guides`      | One file for each command, in plain English                         |
| `knowledge`   | The saved copy of IVAO's pages. Don't edit these, they are replaced |
| `assets`      | IVAO's logos, colours and fonts                                     |
| `src/tools`   | One file for each thing Claude can do                               |
| `src/helpers` | Code that is shared. If something breaks, fix it here once          |
| `test`        | Checks that everything still works. Run them with `npm test`        |

## Good to know

- **Fonts.** IVAO's own sources disagree. The brand guide uses Nunito Sans for headings and Poppins for text, and Atmosphere has them the other way round. This MCP follows Atmosphere for websites and the brand guide for banners.
- **Photos** come from Wikimedia Commons, and only ones in the public domain are used. Each banner gets a file that says where its photo came from. AI-made pictures are never used.
- **Division logos** are only on the IVAO Branding shared drive, so you have to add yours yourself. The MCP will never draw one, because unofficial logos aren't allowed (SM.5.2.7).
- **Special Operations.** The seven SO Instructions are from 2020 and 2021. The SO Regulations are from 2026, so they win when the two differ.
- **Public pages only.** Never add member details or internal documents here (X.2.11 and the Confidential Information Protection Policy). Member IDs on IVAO's pages are removed when a page is saved.
- **It can be wrong.** Check the link it gives you before making an official decision.

The colours and logos belong to IVAO. Atmosphere is LGPL-3.0, the fonts are SIL Open Font License, and the flags are [circle-flags](https://github.com/HatScripts/circle-flags) (MIT).
