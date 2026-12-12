# AI Usage

AI coding tools were allowed for this assignment. This file records how I used them. I have read, run and tested the code in this repository and can explain how it works.

## Tools used

- **Claude Code (Claude Opus 5.5)**, used inside VS Code for planning, writing code, writing tests and drafting the docs.

## What I used AI for

| Area | How AI helped | What I did myself |
|---|---|---|
| Planning | Read the brief and worked out my domain and twist from my index number (234079K: Sports + Infinite scroll). Proposed the architecture and folder structure | Chose TheSportsDB as the API, approved the plan, and asked to stay with React Navigation v7 to match the lectures |
| Project setup | Set up Expo, TypeScript, ESLint and Jest | Installed and ran the project on my own iPhone with Expo Go, and fixed my PowerShell execution policy, Expo Go version and Expo login issues |
| Auth | Wrote the Zod schemas, the react-hook-form screens and the secure token storage | Tested login, validation errors and logout with the DummyJSON demo account |
| Infinite scroll | Suggested one league per page, RTK Query `merge` / `serializeQueryArgs`, and `mergeUniqueTeams` | Scrolled through the leagues on my phone and checked that there were no duplicate teams and that pull-to-refresh worked |
| UI / UX | Built the animated splash, welcome slides, skeletons, haptics and the Undo toast | Asked for a less crowded, less "AI-generated" design, chose the font (Plus Jakarta Sans), and reviewed every screen on my phone |
| Release setup | Wrote `app.json` and `eas.json` | Decided the app should be deployment-ready but **not** deployed |
| Tests | Wrote the Jest suites (37 tests) | Ran them with `npm run verify` |
| Docs | Drafted the README, including the "Key decisions" section, and this file | Took the screenshots, then read and edited both files |

## Cases where I corrected or changed the AI's output

### 1. Theme selector and logout button on the Profile screen

- **What the AI produced:** On the Auto / Light / Dark selector, the chosen option was marked only by a small shadow. The Logout button was solid red.
- **The problem I noticed:** When I tested in dark mode on my phone, the shadow was almost invisible, so I couldn't see which theme was selected. The solid red Logout button was the loudest thing on the screen, even though it is the action users should be least likely to press.
- **What I changed and why:** I asked for the selected option to get a clearly tinted background instead of the shadow, and for Logout to become an outlined red button. It is still clearly a "danger" button, but it no longer pulls the eye. A confirmation dialog before logging out was also kept.
- **Where in the code:** `src/features/profile/screens/ProfileScreen.tsx`, `src/shared/ui/AppButton.tsx`

### 2. Screens felt crowded and "generated"

- **What the AI produced:** The first version worked, but the Home header had a greeting squeezed into the navigation bar, the cards packed in a lot of information, and the app used the default system font.
- **The problem I noticed:** It looked like a template and felt busy on a phone screen.
- **What I changed and why:** I asked for a calmer layout and a custom font. The header greeting was moved into the feed header, the team cards were simplified to two lines, the details screen was cut down to a single facts list, and Plus Jakarta Sans was added (one file per weight, so Android shows the bold text correctly).
- **Where in the code:** `src/features/teams/components/`, `src/navigation/MainTabs.tsx`, `src/shared/theme/tokens.ts`

### 3. TypeScript error in VS Code: "File 'expo/tsconfig.base' not found"

- **What the AI produced:** `tsconfig.json` extended `expo/tsconfig.base`.
- **The problem I noticed:** `npx tsc` passed, but VS Code kept showing this error on line 2 of `tsconfig.json`.
- **What I changed and why:** I reported it twice, and the second time we changed it to the relative path `./node_modules/expo/tsconfig.base.json`, so the editor's TypeScript server can find the file.
- **Where in the code:** `tsconfig.json`

## What I learned

TheSportsDB's free API has no paging, and I learned that infinite scroll doesn't need real page numbers from the server. If the "page" is something I define myself, like one league, and RTK Query merges every page into a single cache entry, the list grows naturally and pull-to-refresh can simply replace it. I also learned the difference between SecureStore and AsyncStorage: secrets like the auth token go in the Keychain or Keystore, while plain preferences can go in AsyncStorage. Finally, testing on a real phone in dark mode showed me problems, like the invisible selected theme, that I would never have seen in the code alone.
