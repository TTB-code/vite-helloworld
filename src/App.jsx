import { useState, useEffect } from 'react';
import './App.css';

// Ma trận 7 hàng cho từng chữ cái (1 = pixel chữ, 0 = pixel nền)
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

function buildGrid() {
  const rows = 7;
  // Thêm 2 cột lề trái & phải cho cân đối giống khung GitHub
  const grid = Array.from({ length: rows }, () => [0, 0]);

  for (let i = 0; i < TEXT.length; i++) {
    const charMatrix = LETTERS[TEXT[i]];
    for (let r = 0; r < rows; r++) {
      grid[r].push(...charMatrix[r]);
      if (i < TEXT.length - 1) grid[r].push(0); // Khoảng cách 1 cột giữa các chữ
    }
  }

  for (let r = 0; r < rows; r++) {
    grid[r].push(0, 0);
  }
  return grid;
}

const MATRIX = buildGrid();

export default function App() {
  const [hoveredCell, setHoveredCell] = useState(null);
  const [pulseTick, setPulseTick] = useState(0);

  // Hiệu ứng gợn sóng xanh nhẹ theo thời gian giống commit tự động
  useEffect(() => {
    const timer = setInterval(() => {
      setPulseTick((prev) => prev + 1);
    }, 900);
    return () => clearInterval(timer);
  }, []);

  const getCellLevel = (r, c, isLetter) => {
    if (hoveredCell) {
      const dist = Math.hypot(hoveredCell.r - r, hoveredCell.c - c);
      if (dist === 0) return 'hover-core';
      if (dist <= 1.5) return 'hover-near';
      if (dist <= 2.6) return 'hover-outer';
    }

    if (isLetter) {
      // Tạo sắc độ xanh lá sáng đan xen như mức độ commit cao trên GitHub
      const wave = (r + c + pulseTick) % 4;
      return wave === 0 ? 'level-4' : 'level-3';
    }

    // Các ô nền thỉnh thoảng nhấp nháy level-1 cho sinh động
    const bgNoise = (r * 7 + c * 13 + pulseTick) % 19;
    return bgNoise === 0 ? 'level-1' : 'level-0';
  };

  return (
    <div className="github-page">
      <div className="contrib-card">
        <div className="contrib-header">
          <span className="repo-badge">vite-HelloWolrd / main</span>
          <span className="contrib-count">1,337 contributions in the last year</span>
        </div>

        <div
          className="pixel-board"
          onMouseLeave={() => setHoveredCell(null)}
        >
          {MATRIX.map((row, rIdx) => (
            <div key={rIdx} className="pixel-row">
              {row.map((cell, cIdx) => {
                const isLetter = cell === 1;
                const levelClass = getCellLevel(rIdx, cIdx, isLetter);
                return (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    className={`pixel-cell ${isLetter ? 'is-letter' : ''} ${levelClass}`}
                    onMouseEnter={() => setHoveredCell({ r: rIdx, c: cIdx })}
                    title={isLetter ? `Pixel [${rIdx}, ${cIdx}] - Hello World!` : 'No commits'}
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
      </div>
    </div>
  );
}