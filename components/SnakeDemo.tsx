"use client";

import { useEffect, useRef } from "react";

// An illustration of SnakeSense, not footage of it: the snake plays itself on
// a stand-in for the 4.3-inch LCD cape (480 × 272, so 30 × 17 cells of 16 px).
// Same as the real game: a green snake chasing a square red apple.

const COLS = 30;
const ROWS = 17;
const STEP_MS = 125;
const MAX_LENGTH = 24;

const HEAD: [number, number, number] = [112, 232, 138];
const TAIL: [number, number, number] = [36, 138, 72];
const APPLE = "#e5383b";
const SCREEN = "#0b141b";

type Cell = { x: number; y: number };

const DIRECTIONS: Cell[] = [
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
  { x: 0, y: -1 },
];

const key = (c: Cell) => c.y * COLS + c.x;
const inside = (c: Cell) => c.x >= 0 && c.y >= 0 && c.x < COLS && c.y < ROWS;

export function SnakeDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let snake: Cell[] = [];
    let food: Cell = { x: 0, y: 0 };

    function placeFood() {
      const taken = new Set(snake.map(key));
      let c: Cell;
      do {
        c = {
          x: 1 + Math.floor(Math.random() * (COLS - 2)),
          y: 1 + Math.floor(Math.random() * (ROWS - 2)),
        };
      } while (taken.has(key(c)));
      food = c;
    }

    function reset() {
      snake = [8, 7, 6, 5, 4].map((x) => ({ x, y: 8 }));
      placeFood();
    }

    function room(from: Cell, blocked: Set<number>) {
      const seen = new Set([key(from)]);
      const queue = [from];
      while (queue.length && seen.size < 160) {
        const c = queue.shift()!;
        for (const d of DIRECTIONS) {
          const n = { x: c.x + d.x, y: c.y + d.y };
          if (inside(n) && !blocked.has(key(n)) && !seen.has(key(n))) {
            seen.add(key(n));
            queue.push(n);
          }
        }
      }
      return seen.size;
    }

    // Shortest path to the apple with the body (minus the tail, which moves
    // out of the way) as walls. Falls back to whichever move leaves the most room.
    function plan(): Cell | null {
      const head = snake[0];
      const blocked = new Set(snake.slice(0, -1).map(key));
      const start = key(head);
      const prev = new Map<number, number>([[start, -1]]);
      const queue: Cell[] = [head];
      let first: Cell | null = null;

      while (queue.length) {
        const c = queue.shift()!;
        if (c.x === food.x && c.y === food.y) {
          let k = key(c);
          while (prev.get(k) !== start) k = prev.get(k)!;
          first = { x: (k % COLS) - head.x, y: Math.floor(k / COLS) - head.y };
          break;
        }
        for (const d of DIRECTIONS) {
          const n = { x: c.x + d.x, y: c.y + d.y };
          if (!inside(n) || blocked.has(key(n)) || prev.has(key(n))) continue;
          prev.set(key(n), key(c));
          queue.push(n);
        }
      }

      if (first) {
        const next = { x: head.x + first.x, y: head.y + first.y };
        if (room(next, blocked) >= snake.length) return first;
      }

      let best: Cell | null = null;
      let bestRoom = 0;
      for (const d of DIRECTIONS) {
        const n = { x: head.x + d.x, y: head.y + d.y };
        if (!inside(n) || blocked.has(key(n))) continue;
        const r = room(n, blocked);
        if (r > bestRoom) {
          bestRoom = r;
          best = d;
        }
      }
      return best;
    }

    function step() {
      const dir = plan();
      if (!dir) {
        reset();
        return;
      }
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      const ate = head.x === food.x && head.y === food.y;
      snake.unshift(head);
      if (!ate || snake.length > MAX_LENGTH) snake.pop();
      if (ate) placeFood();
      if (!inside(head) || snake.slice(1).some((c) => c.x === head.x && c.y === head.y)) reset();
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas!.clientWidth;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(((width * ROWS) / COLS) * dpr);
    }

    function draw() {
      const cw = canvas!.width / COLS;
      const ch = canvas!.height / ROWS;
      ctx!.fillStyle = SCREEN;
      ctx!.fillRect(0, 0, canvas!.width, canvas!.height);
      ctx!.fillStyle = "rgba(255, 255, 255, 0.045)";
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) ctx!.fillRect(x * cw + cw * 0.45, y * ch + ch * 0.45, cw * 0.1, ch * 0.1);
      }
      const square = (c: Cell) => {
        ctx!.beginPath();
        ctx!.roundRect(c.x * cw + cw * 0.08, c.y * ch + ch * 0.08, cw * 0.84, ch * 0.84, Math.min(cw, ch) * 0.12);
        ctx!.fill();
      };
      ctx!.fillStyle = APPLE;
      square(food);
      snake.forEach((c, i) => {
        const t = i / Math.max(1, snake.length - 1);
        const [r, g, b] = HEAD.map((h, j) => Math.round(h + (TAIL[j] - h) * t));
        ctx!.fillStyle = `rgb(${r}, ${g}, ${b})`;
        square(c);
      });
    }

    let raf = 0;
    let last = 0;
    let acc = 0;
    let running = false;

    function frame(now: number) {
      if (!last) last = now;
      acc += Math.min(now - last, 250);
      last = now;
      while (acc >= STEP_MS) {
        step();
        acc -= STEP_MS;
      }
      draw();
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running || reduceMotion) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    reset();
    if (reduceMotion) {
      snake = [
        [15, 6], [14, 6], [13, 6], [12, 6], [12, 7], [12, 8], [11, 8],
        [10, 8], [9, 8], [9, 9], [9, 10], [8, 10], [7, 10],
      ].map(([x, y]) => ({ x, y }));
      food = { x: 21, y: 6 };
    }
    resize();
    draw();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      draw();
    });
    resizeObserver.observe(canvas);

    const visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), {
      threshold: 0.1,
    });
    visibility.observe(canvas);

    return () => {
      stop();
      resizeObserver.disconnect();
      visibility.disconnect();
    };
  }, []);

  return (
    <figure className="snake">
      <div className="snake__board">
        <span className="snake__hole" />
        <span className="snake__hole" />
        <span className="snake__hole" />
        <span className="snake__hole" />
        <canvas
          ref={canvasRef}
          className="snake__screen"
          role="img"
          aria-label="Illustration of SnakeSense: a green snake moving across a small LCD screen toward a red apple."
        />
      </div>
      <figcaption>Illustration of the game on the 4.3-inch LCD cape</figcaption>
    </figure>
  );
}
