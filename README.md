# IVAO Staff MCP

An add-on for [Claude Code](https://code.claude.com) that knows IVAO's rules, Special Operations, branding, coding style and Public Relations.

**It only does something when you call it.** Installing it does not change your other projects.

[![Sample event banners made with this MCP](examples/banners/overview.jpg)](examples)

**[See more examples](examples)** of what it makes.

## Install it

You only do this once. After that it updates itself.

You need [Node.js](https://nodejs.org) (22 or newer), [Git](https://git-scm.com) and Claude Code. Open a terminal (PowerShell on Windows) and paste these one at a time:

```sh
git clone --branch main https://github.com/Connorseds2002/ivao-staff-mcp.git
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

**On GitHub:** every morning a bot saves the latest pages from IVAO and tests everything. They become part of the next version, see [Changing it](#changing-it). Each version has a [release](https://github.com/Connorseds2002/ivao-staff-mcp/releases) with a list of what changed.

**New pages on IVAO's wiki** are added automatically if they are about the rules, Special Operations, Public Relations or events. Internal pages and lists of staff are skipped.

To get everything right now, use `/ivao-refresh`.

**Too many emails from GitHub?** At the top of the repository page, choose **Watch > Participating and @mentions**. The owner still gets one when a new version is ready.

## Changing it

There are two branches. `dev` collects the changes, and `main` is what everyone has installed.

1. **You open a pull request to `dev`.** Anyone can do this. The easiest way is the pencil at the top of a file on GitHub. GitHub picks `dev` by itself.
2. **GitHub tests it, and the owner merges it into `dev`.** When someone sends their first change, the owner has to press **Approve workflows to run** first. Otherwise the test doesn't start.
3. **A bot opens a pull request from `dev` to `main`** when there is enough for a new version: 300 changed lines, or a change that has waited for a week.
4. **The owner approves and merges it.** Nobody else can approve it. GitHub then makes a release, and everyone gets the new version automatically.

**The version number only changes on `main`.** `dev` counts on from there: after 1.0.9 come 1.0.9-next1, 1.0.9-next2 and so on, until the next merge into `main` makes it 1.0.10.

**Can't wait?** The owner can open [Update main](https://github.com/Connorseds2002/ivao-staff-mcp/actions/workflows/update-main.yml) and press **Run workflow**. The bot then opens its pull request right away.

| You want to                     | Do this                                                                                             |
| ------------------------------- | --------------------------------------------------------------------------------------------------- |
| Add a command                   | Copy a file in [`guides`](guides), rename it and change the text. The file name becomes the command |
| Change what a command does      | Edit its file in [`guides`](guides). It is plain English, no code                                   |
| Add a page from another website | Add one line to [`src/sources.js`](src/sources.js) and run `npm run update`                         |

On your own computer, run `git switch dev` and `git pull` before you start, because the bot adds its own changes.

You can also ask Claude Code to do all of this for you: open it in this folder and say what you want to change.

## Sharing it with other staff

Send them the link to this page. They install it with the same four lines.

**Nothing gets into `main` without the owner's approval.** Every installed copy updates itself from it, so whoever can change `main` can change what runs on everyone's computer. If you are the owner, look at **Files changed** before you approve the bot's pull request.

This repository is public, and it contains IVAO's logos and copies of IVAO's public pages. If HQ doesn't want that, make it private again under **Settings > General**. GitHub then only protects the branches if you have GitHub Pro.

## What is where

| Folder        | What is in it                                                       |
| ------------- | ------------------------------------------------------------------- |
| `guides`      | One file for each command, in plain English                         |
| `knowledge`   | The saved copy of IVAO's pages. Don't edit these, they are replaced |
| `assets`      | IVAO's logos, colours and fonts                                     |
| `src/tools`   | One file for each thing Claude can do                               |
| `src/helpers` | Code that is shared. If something breaks, fix it here once          |
| `examples`    | Pictures of what it makes, for people who visit this page           |
| `test`        | Checks that everything still works. Run them with `npm test`        |
| `.github`     | What GitHub does by itself: the tests, the bot and the releases     |

## Good to know

- **Fonts.** IVAO's own sources disagree. The brand guide uses Nunito Sans for headings and Poppins for text, and Atmosphere has them the other way round. This MCP follows Atmosphere for websites and the brand guide for banners.
- **Photos** come from Wikimedia Commons, and only ones in the public domain are used. Each banner gets a file that says where its photo came from. AI-made pictures are never used.
- **Division logos** are only on the IVAO Branding shared drive, so you have to add yours yourself. The MCP will never draw one, because unofficial logos aren't allowed (SM.5.2.7).
- **Special Operations.** The seven SO Instructions are from 2020 and 2021. The SO Regulations are from 2026, so they win when the two differ.
- **Public pages only.** Never add member details or internal documents here (X.2.11 and the Confidential Information Protection Policy). Member IDs on IVAO's pages are removed when a page is saved.
- **It can be wrong.** Check the link it gives you before making an official decision.

The colours and logos belong to IVAO. Atmosphere is LGPL-3.0, the fonts are SIL Open Font License, and the flags are [circle-flags](https://github.com/HatScripts/circle-flags) (MIT).
