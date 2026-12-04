import { useLayoutEffect, useRef, useState } from "react";

export type MoveDirection = "left" | "right" | "up" | "down";

const TILE_MOVE_DURATION = 255;
const TILE_MERGE_DURATION = 230;

interface GameBoardProps {
  cells: number[];
  direction?: MoveDirection;
}

interface VisualTile {
  id: number;
  value: number;
  index: number;
  fromIndex?: number;
  merged?: boolean;
  spawned?: boolean;
  mergeGhost?: boolean;
}

interface TilePosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const GameBoard = ({ cells, direction }: GameBoardProps) => {
  const [tiles, setTiles] = useState<VisualTile[]>([]);
  const [positions, setPositions] = useState<TilePosition[]>([]);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const cellRefs = useRef<(HTMLDivElement | null)[]>([]);
  const previousCellsRef = useRef<number[]>([]);
  const previousTilesRef = useRef<VisualTile[]>([]);
  const animatedTilesRef = useRef<VisualTile[] | null>(null);
  const tileElementRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const nextTileIdRef = useRef(0);

  function createTiles(values: number[]): VisualTile[] {
    return values.reduce<VisualTile[]>((result, value, index) => {
      if (value !== 0) {
        result.push({ id: nextTileIdRef.current++, value, index });
      }
      return result;
    }, []);
  }

  function createMovedTiles(
    previousTiles: VisualTile[],
    nextCells: number[],
    moveDirection: MoveDirection
  ): VisualTile[] {
    const result: VisualTile[] = [];
    const occupied = new Set<number>();

    for (let line = 0; line < 4; line++) {
      let indexes: number[];
      if (moveDirection === "left" || moveDirection === "right") {
        indexes = Array.from({ length: 4 }, (_, offset) => line * 4 + offset);
      } else {
        indexes = Array.from({ length: 4 }, (_, offset) => offset * 4 + line);
      }

      if (moveDirection === "right" || moveDirection === "down") {
        indexes.reverse();
      }

      const rowTiles = indexes
        .map((index) =>
          previousTiles.find((tile) => tile.index === index && !tile.mergeGhost)
        )
        .filter((tile): tile is VisualTile => tile !== undefined);

      const outputs: {
        tile: VisualTile;
        merged: boolean;
        mergeGhost?: VisualTile;
      }[] = [];
      for (let tileIndex = 0; tileIndex < rowTiles.length; tileIndex++) {
        const current = rowTiles[tileIndex];
        const next = rowTiles[tileIndex + 1];
        if (next && current.value === next.value) {
          outputs.push({
            tile: {
              id: current.id,
              value: current.value * 2,
              index: current.index,
            },
            merged: true,
            mergeGhost: {
              id: next.id,
              value: next.value,
              index: next.index,
            },
          });
          tileIndex++;
        } else {
          outputs.push({
            tile: {
              id: current.id,
              value: current.value,
              index: current.index,
            },
            merged: false,
          });
        }
      }

      outputs.forEach(({ tile, merged, mergeGhost }, position) => {
        const index = indexes[position];
        if (nextCells[index] === 0) return;
        result.push({
          ...tile,
          value: nextCells[index],
          fromIndex: tile.index,
          index,
          merged,
        });
        if (mergeGhost) {
          result.push({
            ...mergeGhost,
            fromIndex: mergeGhost.index,
            index,
            mergeGhost: true,
          });
        }
        occupied.add(index);
      });
    }

    nextCells.forEach((value, index) => {
      if (value !== 0 && !occupied.has(index)) {
        result.push({
          id: nextTileIdRef.current++,
          value,
          index,
          spawned: true,
        });
      }
    });

    return result;
  }

  useLayoutEffect(() => {
    if (cells.length !== 16) {
      previousCellsRef.current = [];
      previousTilesRef.current = [];
      setTiles([]);
      return;
    }

    const previousCells = previousCellsRef.current;
    const previousTiles = previousTilesRef.current;
    let nextTiles: VisualTile[];

    if (previousCells.length === 16 && direction) {
      nextTiles = createMovedTiles(previousTiles, cells, direction);
    } else {
      nextTiles = createTiles(cells);
    }

    previousCellsRef.current = [...cells];
    previousTilesRef.current = nextTiles;
    setTiles(nextTiles);
  }, [cells, direction]);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const measureCells = () => {
      setPositions(
        cellRefs.current.map((cell) => {
          if (!cell) return { x: 0, y: 0, width: 0, height: 0 };
          return {
            x: cell.offsetLeft,
            y: cell.offsetTop,
            width: cell.offsetWidth,
            height: cell.offsetHeight,
          };
        })
      );
    };

    measureCells();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measureCells);
      return () => window.removeEventListener("resize", measureCells);
    }

    const resizeObserver = new ResizeObserver(measureCells);
    resizeObserver.observe(grid);
    return () => resizeObserver.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (animatedTilesRef.current === tiles || positions.length !== 16) return;
    animatedTilesRef.current = tiles;

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    tiles.forEach((tile) => {
      const element = tileElementRefs.current[tile.id];
      if (!element) return;
      if (typeof element.animate !== "function") return;

      element.getAnimations?.().forEach((animation) => animation.cancel());
      const label = element.querySelector("h1");
      label?.getAnimations?.().forEach((animation) => animation.cancel());
      if (reduceMotion) return;

      const destination = positions[tile.index];
      const origin =
        tile.fromIndex === undefined ? undefined : positions[tile.fromIndex];
      const destinationTransform = `translate3d(${destination.x}px, ${destination.y}px, 0)`;

      if (origin && tile.fromIndex !== tile.index) {
        element.animate(
          [
            {
              transform: `translate3d(${origin.x}px, ${origin.y}px, 0) scale(1)`,
              ...(tile.mergeGhost ? { opacity: 1 } : {}),
            },
            {
              transform: `${destinationTransform} scale(1)`,
              ...(tile.mergeGhost ? { opacity: 0 } : {}),
            },
          ],
          {
            duration: TILE_MOVE_DURATION,
            easing: "cubic-bezier(0.18, 0.78, 0.22, 1)",
            fill: tile.mergeGhost ? "forwards" : "both",
          }
        );
      }

      if (tile.spawned && label) {
        element.animate([{ opacity: 0.4 }, { opacity: 1 }], {
          duration: 280,
          easing: "ease-out",
          fill: "both",
        });
        label.animate(
          [
            { transform: "scale(0.55)" },
            { transform: "scale(1.13)", offset: 0.72 },
            { transform: "scale(1)" },
          ],
          { duration: 280, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
        );
      }

      if (tile.merged) {
        const mergeDelay =
          tile.fromIndex !== undefined && tile.fromIndex !== tile.index
            ? TILE_MOVE_DURATION
            : 0;
        element.animate(
          [
            { transform: `${destinationTransform} scale(1)` },
            {
              transform: `${destinationTransform} scale(1.2)`,
              offset: 0.4,
            },
            { transform: `${destinationTransform} scale(1)` },
          ],
          {
            duration: TILE_MERGE_DURATION,
            delay: mergeDelay,
            easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
          }
        );
      }
    });
  }, [tiles, positions]);

  return (
    <div className="game-board">
      <div className="grid-cells" ref={gridRef}>
        {Array.from({ length: 16 }, (_, index) => (
          <div
            key={index}
            ref={(node) => {
              cellRefs.current[index] = node;
            }}
            className="cell-container cell-null"
          />
        ))}
      </div>
      <div className="tile-layer">
        {tiles.map((tile) => {
          const position = positions[tile.index];
          const className = [
            "tile-container",
            `color-${tile.value}`,
            tile.value >= 8 ? "tile-light" : "",
            tile.value >= 1024 ? "tile-small-number" : "",
            tile.value >= 100000 ? "tile-smaller-number" : "",
            tile.merged ? "tile-merged" : "",
            tile.spawned ? "tile-spawned" : "",
            tile.mergeGhost ? "tile-merge-ghost" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <div
              key={tile.id}
              ref={(element) => {
                tileElementRefs.current[tile.id] = element;
              }}
              className={className}
              style={{
                width: position?.width,
                height: position?.height,
                transform: `translate3d(${position?.x ?? 0}px, ${position?.y ?? 0}px, 0)`,
              }}
            >
              <h1>{tile.value}</h1>
            </div>
          );
        })}
      </div>
    </div>
  );
};
