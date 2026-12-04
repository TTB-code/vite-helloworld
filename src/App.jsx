import { useState, useEffect, useMemo } from 'react';
import './App.css';

const LETTERS = {
  H: [
    [1, 0, 0, 1],
    [1, 0, 0, 1],
    [1, 0, 0, 1],
    [1, 1, 1, 1],
    [1, 0, 0, 1],
    [1, 0, 0, 1],
    [1, 0, 0, 1],
  ],
  E: [
    [1, 1, 1, 1],
    [1, 0, 0, 0],
    [1, 0, 0, 0],
    [1, 1, 1, 0],
    [1, 0, 0, 0],
    [1, 0, 0, 0],
    [1, 1, 1, 1],
  ],
  L: [
    [1, 0, 0, 0],
    [1, 0, 0, 0],
    [1, 0, 0, 0],
    [1, 0, 0, 0],
    [1, 0, 0, 0],
    [1, 0, 0, 0],
    [1, 1, 1, 1],
  ],
  O: [
    [0, 1, 1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, 1],
    [1, 0, 0, 1],
    [1, 0, 0, 1],
    [1, 0, 0, 1],
    [0, 1, 1, 0],
  ],
  W: [
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 1, 0, 1],
    [1, 0, 1, 0, 1],
    [1, 1, 0, 1, 1],
    [1, 0, 0, 0, 1],
  ],
  R: [
    [1, 1, 1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, 1],
    [1, 1, 1, 0],
    [1, 0, 1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, 1],
  ],
  D: [
    [1, 1, 1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, 1],
    [1, 0, 0, 1],
    [1, 0, 0, 1],
    [1, 0, 0, 1],
    [1, 1, 1, 0],
  ],
  ' ': [
    [0, 0],
    [0, 0],
    [0, 0],
    [0, 0],
    [0, 0],
    [0, 0],
    [0, 0],
  ],
};

const TEXT = 'HELLO WORLD';

// Bảng màu gradient trải dài theo chiều ngang chữ (từ xanh ngọc -> vàng -> cam -> tím hồng)
const GRADIENT_PALETTE = [
  '#2dd4bf',
  '#39d353',
  '#a3e635',
  '#facc15',
  '#fb923c',
  '#f472b6',
  '#c084fc',
  '#60a5fa',
];

const SHATTER_RADIUS = 3.2; // Bán kính vùng vỡ xung quanh chuột (tính theo đơn vị ô pixel)

function buildGrid() {
  const rows = 7;
  const grid = Array.from({ length: rows }, () => [0, 0]);

  for (let i = 0; i < TEXT.length; i++) {
    const charMatrix = LETTERS[TEXT[i]];
    for (let r = 0; r < rows; r++) {
      grid[r].push(...charMatrix[r]);
      if (i < TEXT.length - 1) grid[r].push(0);
    }
  }

  for (let r = 0; r < rows; r++) {
    grid[r].push(0, 0);
  }
  return grid;
}

const MATRIX = buildGrid();
const TOTAL_COLS = MATRIX[0].length;

// Tạo hướng văng riêng cho từng ô chữ
function buildShardVectors() {
  return MATRIX.map((row, r) =>
    row.map((cell, c) => {
      if (cell !== 1) return { dx: 0, dy: 0, rot: 0 };

      const pseudoAngle = Math.sin(r * 13.7 + c * 7.3) * Math.PI;
      const baseDist = 24 + ((r * 19 + c * 29) % 28); // 24px - 52px
      const rot = Math.round(Math.sin(r * 5.1 + c * 11.9) * 160);

      return {
        pseudoAngle,
        baseDist,
        rot,
      };
    })
  );
}

export default function App() {
  const [hoverCell, setHoverCell] = useState(null);
  const [pulseTick, setPulseTick] = useState(0);

  const shardVectors = useMemo(() => buildShardVectors(), []);

  useEffect(() => {
    const timer = setInterval(() => {
      setPulseTick((prev) => prev + 1);
    }, 900);
    return () => clearInterval(timer);
  }, []);

  const getLetterColor = (c) => {
    const ratio = c / Math.max(1, TOTAL_COLS - 1);
    const shifted = (ratio + pulseTick * 0.04) % 1;
    const idx = Math.floor(shifted * GRADIENT_PALETTE.length);
    return GRADIENT_PALETTE[idx];
  };

  const getShardTransform = (r, c, isLetter) => {
    if (!isLetter || !hoverCell) {
      return { tx: 0, ty: 0, rot: 0, isBroken: false };
    }

    const dr = r - hoverCell.r;
    const dc = c - hoverCell.c;
    const dist = Math.hypot(dr, dc);

    if (dist > SHATTER_RADIUS) {
      return { tx: 0, ty: 0, rot: 0, isBroken: false };
    }

    // Ô càng sát chuột càng văng mạnh; ô rìa vùng chạm văng nhẹ hơn
    const intensity = 1 - dist / (SHATTER_RADIUS + 0.35);
    const awayAngle = dist > 0.01 ? Math.atan2(dr, dc) : shardVectors[r][c].pseudoAngle;
    const finalAngle = awayAngle * 0.75 + shardVectors[r][c].pseudoAngle * 0.25;
    const pushPx = shardVectors[r][c].baseDist * (0.45 + intensity * 0.85);

    return {
      tx: Math.round(Math.cos(finalAngle) * pushPx),
      ty: Math.round(Math.sin(finalAngle) * pushPx),
      rot: Math.round(shardVectors[r][c].rot * intensity),
      isBroken: true,
    };
  };

  const getBgLevel = (r, c) => {
    const bgNoise = (r * 7 + c * 13 + pulseTick) % 19;
    return bgNoise === 0 ? 'level-1' : 'level-0';
  };

  return (
    <main className="github-page">
      <section className="contrib-card">
        <div className="contrib-header">
          <span className="repo-badge">vite-HelloWolrd / main</span>
        </div>

        <div
          className="pixel-board"
          onMouseLeave={() => setHoverCell(null)}
        >
          {MATRIX.map((row, rIdx) => (
            <div key={rIdx} className="pixel-row">
              {row.map((cell, cIdx) => {
                const isLetter = cell === 1;
                const shard = getShardTransform(rIdx, cIdx, isLetter);
                const color = isLetter ? getLetterColor(cIdx) : undefined;

                return (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    onMouseEnter={() => setHoverCell({ r: rIdx, c: cIdx })}
                    className={`pixel-cell ${
                      isLetter
                        ? `is-letter ${shard.isBroken ? 'is-broken' : ''}`
                        : getBgLevel(rIdx, cIdx)
                    }`}
                    style={
                      isLetter
                        ? {
                            backgroundColor: color,
                            boxShadow: shard.isBroken
                              ? `0 0 12px ${color}`
                              : `0 0 6px ${color}55`,
                            transform: shard.isBroken
                              ? `translate(${shard.tx}px, ${shard.ty}px) rotate(${shard.rot}deg) scale(0.9)`
                              : 'translate(0px, 0px) rotate(0deg) scale(1)',
                          }
                        : undefined
                    }
                  />
                );
              })}
            </div>
          ))}
        </div>

        <div className="contrib-footer">
          <div className="legend">
            <span>Less</span>
            <span className="pixel-cell level-0" />
            <span className="pixel-cell level-1" />
            <span className="pixel-cell level-2" />
            <span className="pixel-cell level-3" />
            <span className="pixel-cell level-4" />
            <span>More</span>
          </div>
        </div>
      </section>
    </main>
  );
}