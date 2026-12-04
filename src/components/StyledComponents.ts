import styled from "styled-components";
import { colors } from "../utils/colors";
import { colorOp } from "../utils/utils";

interface IButton {
  width?: number;
}

export const Button = styled.button<IButton>`
  background-color: ${colors.secondaryLight};
  color: ${colors.white};
  cursor: pointer;
  border-radius: 9px;
  padding: 0 1rem;
  border: none;
  font-weight: bold;
  height: 54px;
  width: ${({ width }) => `${width}px`};
  box-shadow: 0 4px 10px rgba(84, 62, 42, 0.14);
  transition:
    transform 140ms ease,
    box-shadow 140ms ease,
    background-color 140ms ease;

  &:hover {
    background-color: #7d6956;
    box-shadow: 0 7px 16px rgba(84, 62, 42, 0.2);
    transform: translateY(-2px);
  }
  &:active {
    transform: translateY(0) scale(0.98);
  }
  &:focus-visible {
    outline: 3px solid #edc22e;
    outline-offset: 3px;
  }
`;

//Page Main
export const StyledPageMain = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

//title game
export const Header = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  color: #776e65;
  h1 {
    color: #776e65;
    font-size: 3.5rem;
    font-weight: 800;
    letter-spacing: -0.07em;
    line-height: 0.95;
  }
  .title-game {
    display: flex;
    flex: 1;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    margin-inline-start: 1rem;
    .score,
    .best {
      background-color: ${colors.secondaryLight};
      border-radius: 9px;
      box-shadow: 0 4px 10px rgba(84, 62, 42, 0.12);
      min-width: 88px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 0 8px;
      height: 54px;
      h3,
      p {
        width: 100%;
        text-align: center;
      }
      h3 {
        font-size: 1rem;
        line-height: 1.1;
        color: ${colors.white};
      }
      p {
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        color: #f5eee6;
        opacity: 0.9;
      }
    }
  }

  @media (max-width: 600px) {
    flex-wrap: wrap;
    h1 {
      font-size: 3.25rem;
    }
    .title-game {
      flex-basis: 100%;
      margin-inline-start: 0;
      margin-top: 14px;
      .score,
      .best {
        flex: 1;
        min-width: 0;
      }
      button {
        flex: 1;
        width: auto;
      }
    }
  }
`;

// body game
export const StyledBodyGame = styled.div`
  display: block;
  margin: 50px 0;
  background-color: ${colors.secondary};
  width: min(30rem, 100%);
  height: auto;
  aspect-ratio: 1;
  --board-inset: clamp(10px, 3vw, 15px);
  --grid-gap: clamp(8px, 2.5vw, 15px);
  padding: var(--board-inset);
  border-radius: 12px;
  position: relative;
  box-shadow:
    0 20px 42px rgba(95, 73, 48, 0.16),
    inset 0 1px 0 rgba(255, 255, 255, 0.22);

  .game-board {
    position: absolute;
    inset: var(--board-inset);
  }
  .grid-cells,
  .tile-layer {
    position: absolute;
    inset: 0;
  }
  .grid-cells {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    grid-template-rows: repeat(4, 1fr);
    row-gap: var(--grid-gap);
    column-gap: var(--grid-gap);
  }
  .tile-layer {
    pointer-events: none;
  }
  .cell-container {
    display: grid;
    place-items: center;
    border-radius: 8px;
    color: ${colors.white};
  }
  .tile-container {
    position: absolute;
    top: 0;
    left: 0;
    display: grid;
    place-items: center;
    border-radius: 8px;
    color: #776e65;
    background-color: #3c3a32;
    transform-origin: center;
    backface-visibility: hidden;
    box-shadow: 0 3px 8px rgba(77, 58, 40, 0.12);
    transition: background-color 140ms ease-in-out;
    will-change: transform;
    &.tile-light {
      color: ${colors.white};
    }
    h1 {
      font-size: 2.15rem;
      font-weight: 700;
      line-height: 1;
      transform-origin: center;
    }
    &.tile-small-number h1 {
      font-size: 1.35rem;
    }
    &.tile-smaller-number h1 {
      font-size: 1rem;
    }
  }
  .cell-null {
    background-color: ${colors.primary};
    transition: background-color 120ms ease-in-out;
  }
  @media (prefers-reduced-motion: reduce) {
    .tile-merge-ghost {
      display: none;
    }
  }
  .popup {
    border-radius: 12px;
    position: absolute;
    inset: 0;
    background-color: ${colorOp(colors.primaryLight, "75%")};
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 2;
    .info-popup {
      min-width: min(260px, calc(100% - 32px));
      padding: 22px;
      border-radius: 12px;
      color: #776e65;
      background: rgba(250, 248, 239, 0.96);
      box-shadow: 0 16px 40px rgba(57, 43, 29, 0.2);
      text-align: center;
      h2 {
        margin-bottom: 14px;
      }
      button {
        margin: 6px;
      }
    }
  }
`;
