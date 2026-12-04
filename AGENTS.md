# Project Guide

## Overview

This repository contains a browser-based 2048 game built with React 17, TypeScript, Create React App, Sass, and styled-components. The application is client-side only; there is no backend or routing layer.

## Commands

- `yarn start` - run the development server.
- `yarn build` - create a production build.
- `yarn test` - run the Create React App Jest test runner.

`yarn.lock` is the checked-in dependency lockfile. Prefer Yarn for dependency operations and do not edit the lockfile by hand.

## Source layout

- `src/index.tsx` mounts the React application; `src/App.tsx` renders the main page.
- `src/pages/PageMain.tsx` composes the game page.
- `src/components/BodyGame.tsx` owns the logical board state, move calculations, keyboard input, score calculation, persistence, and win/game-over checks.
- `src/components/GameBoard.tsx` renders the board UI. It keeps visual tile identities and animates their positions while consuming the logical number array from `BodyGame.tsx`.
- `src/components/TitleGame.tsx` displays the score and best score and starts a new game confirmation.
- `src/components/NewGamePopup.tsx` renders the new-game, win, and game-over dialogs.
- `src/components/StyledComponents.ts` contains the styled-components layout and controls.
- `src/index.scss` contains global layout and tile-color styles; `src/App.scss` is currently empty.
- `src/utils/` contains shared colors and the color-opacity helper.
- `public/` contains the Create React App HTML template, PWA manifest, and static images/icons.

## Implementation guidance

- Keep TypeScript strictness enabled and type component props and game data explicitly.
- The board is a flat 16-element `number[]` in row-major order. Rows are groups of four; columns use an index stride of four. Preserve this representation unless a full, coherent migration is intended.
- Keep presentation and animation changes in `GameBoard.tsx` and its styles. Do not move or rewrite the move rules in `BodyGame.tsx` when changing tile visuals.
- Keep move operations pure where practical. A valid move compresses tiles toward the chosen edge, merges equal neighboring tiles at most once per move, and adds one new `2` only when the board actually changes.
- Preserve the current browser storage keys (`cells`, `best`, and `IsWinGamePopupShow`) when changing persistence behavior, or migrate existing saved games deliberately.
- Keep visual changes consistent with the existing split: page/component layout in `StyledComponents.ts`, global and tile styles in `index.scss`.
- The project uses React 17 and `ReactDOM.render`; do not assume React 18 APIs are available without updating dependencies and entry-point code together.

## Tests and verification

- Tests live under `src/` and use Jest with React Testing Library through `react-scripts`.
- `src/App.test.tsx` is still the Create React App starter test and expects a "learn react" link that this game does not render. Treat it as stale when interpreting test results; update it to cover the game UI when changing test coverage.
- For code changes, use the narrowest relevant verification first, then `yarn build` when checking TypeScript and production compilation. Do not claim a check passed unless it was run.

