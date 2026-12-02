"use client";

import SiteHeader, { usePortfolioTheme } from "../components/SiteHeader";
import { Suspense, useRef, useState, type KeyboardEvent } from "react";

type Board = number[][];
type CellPosition = [number, number];
type SudokuPuzzle = {
  board: Board;
  solution: Board;
};

const getCandidates = (board: Board, row: number, col: number): number[] => {
  const candidates: number[] = [];

  for (let number = 1; number <= 9; number++) {
    if (isValid(board, row, col, number)) {
      candidates.push(number);
    }
  }

  return candidates;
};

const isValid = (board: Board, row: number, col: number, number: number): boolean => {
  for (let index = 0; index < 9; index++) {
    if (board[row][index] === number || board[index][col] === number) {
      return false;
    }
  }

  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;

  for (let currentRow = boxRow; currentRow < boxRow + 3; currentRow++) {
    for (let currentCol = boxCol; currentCol < boxCol + 3; currentCol++) {
      if (board[currentRow][currentCol] === number) {
        return false;
      }
    }
  }

  return true;
};

const solveBoard = (board: Board): boolean => {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] !== 0) continue;

      const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
      for (let index = numbers.length - 1; index > 0; index--) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [numbers[index], numbers[randomIndex]] = [numbers[randomIndex], numbers[index]];
      }

      for (const number of numbers) {
        if (!isValid(board, row, col, number)) continue;

        board[row][col] = number;
        if (solveBoard(board)) return true;
        board[row][col] = 0;
      }

      return false;
    }
  }

  return true;
};

const createSolvedBoard = (): Board => {
  const board: Board = Array.from({ length: 9 }, () => Array<number>(9).fill(0));
  if (!solveBoard(board)) {
    throw new Error("Unable to generate a Sudoku solution.");
  }
  return board;
};

const canSolveWithSingles = (board: Board): boolean => {
  const workingBoard = board.map((row) => [...row]);

  while (true) {
    let foundSingle = false;

    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (workingBoard[row][col] !== 0) continue;

        const candidates = getCandidates(workingBoard, row, col);
        if (candidates.length === 1) {
          workingBoard[row][col] = candidates[0];
          foundSingle = true;
        }
      }
    }

    if (!foundSingle) break;
  }

  return workingBoard.every((row) => row.every((cell) => cell !== 0));
};

const generatePuzzle = (): SudokuPuzzle => {
  const solution = createSolvedBoard();
  const board = solution.map((row) => [...row]);
  const cells: CellPosition[] = [];

  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      cells.push([row, col]);
    }
  }

  for (let index = cells.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [cells[index], cells[randomIndex]] = [cells[randomIndex], cells[index]];
  }

  for (const [row, col] of cells) {
    const value = board[row][col];
    board[row][col] = 0;

    if (!canSolveWithSingles(board)) {
      board[row][col] = value;
    }
  }

  return { board, solution };
};

const hasConflict = (board: Board, row: number, col: number): boolean => {
  const value = board[row][col];
  if (value === 0) return false;

  for (let index = 0; index < 9; index++) {
    if (index !== col && board[row][index] === value) return true;
    if (index !== row && board[index][col] === value) return true;
  }

  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;

  for (let currentRow = boxRow; currentRow < boxRow + 3; currentRow++) {
    for (let currentCol = boxCol; currentCol < boxCol + 3; currentCol++) {
      if ((currentRow !== row || currentCol !== col) && board[currentRow][currentCol] === value) {
        return true;
      }
    }
  }

  return false;
};

export default function SudokuGamePage() {
  const theme = usePortfolioTheme();

  return (
    <div className="site-shell" data-theme={theme}>
      <SiteHeader />
      <Suspense fallback={<SudokuLoading />}>
        <SudokuGame />
      </Suspense>
    </div>
  );
}

function SudokuLoading() {
  return (
    <main className="sudoku-page">
      <div className="sudoku-container">
        <section className="sudoku-intro">
          <p className="sudoku-eyebrow">GETTING THINGS READY</p>
          <h1>Sudoku Game</h1>
          <p role="status">Preparing your puzzle...</p>
        </section>
      </div>
    </main>
  );
}

function SudokuGame() {
  const [puzzle, setPuzzle] = useState(generatePuzzle);
  const [board, setBoard] = useState(() => puzzle.board.map((row) => [...row]));
  const [selected, setSelected] = useState<CellPosition | null>(null);
  const [keyboardInput, setKeyboardInput] = useState("");
  const keyboardInputRef = useRef<HTMLInputElement>(null);

  const isSolved = board.every((row, rowIndex) =>
    row.every((value, colIndex) => value === puzzle.solution[rowIndex][colIndex])
  );
  const isFull = board.every((row) => row.every((value) => value !== 0));
  const selectedValue = selected ? board[selected[0]][selected[1]] : 0;

  const enterNumber = (number: number) => {
    if (!selected) return;

    const [row, col] = selected;
    if (puzzle.board[row][col] !== 0) return;

    setBoard((currentBoard) => {
      const nextBoard = currentBoard.map((currentRow) => [...currentRow]);
      nextBoard[row][col] = number;
      return nextBoard;
    });
  };

  const eraseSelectedCell = () => {
    if (!selected) return;

    const [row, col] = selected;
    if (puzzle.board[row][col] !== 0) return;

    setBoard((currentBoard) => {
      const nextBoard = currentBoard.map((currentRow) => [...currentRow]);
      nextBoard[row][col] = 0;
      return nextBoard;
    });
  };

  const resetPuzzle = () => {
    const nextPuzzle = generatePuzzle();
    setPuzzle(nextPuzzle);
    setBoard(nextPuzzle.board.map((row) => [...row]));
    setSelected(null);
    setKeyboardInput("");
    keyboardInputRef.current?.blur();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.target instanceof HTMLInputElement) {
      if (event.key === "Backspace" || event.key === "Delete") {
        event.preventDefault();
        eraseSelectedCell();
      }
      return;
    }

    if (/^[1-9]$/.test(event.key)) {
      event.preventDefault();
      enterNumber(Number(event.key));
      return;
    }

    if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      eraseSelectedCell();
    }
  };

  const selectCell = (row: number, col: number) => {
    setSelected([row, col]);
    keyboardInputRef.current?.focus();
  };

  return (
    <main className="sudoku-page" onKeyDown={handleKeyDown}>
      <div className="sudoku-container">

        <section className="sudoku-intro">
          <p className="sudoku-eyebrow">A LITTLE LOGIC GOES A LONG WAY</p>
          <h1>Sudoku Game</h1>
          <p>Fill every row, column, and 3 x 3 box with numbers from 1 to 9.</p>
        </section>

        <div className="sudoku-game-layout">
          <section className="sudoku-board-panel" aria-label="Sudoku puzzle">
            <div className="sudoku-board" role="group" aria-label="Sudoku board">
              {board.map((row, rowIndex) =>
                row.map((value, colIndex) => {
                  const isSelected = selected?.[0] === rowIndex && selected?.[1] === colIndex;
                  const isGiven = puzzle.board[rowIndex][colIndex] !== 0;
                  const hasSameValue = selectedValue !== 0 && value === selectedValue;
                  const className = [
                    "sudoku-cell",
                    isSelected ? "sudoku-cell--selected" : "",
                    isGiven ? "sudoku-cell--given" : "",
                    hasConflict(board, rowIndex, colIndex) ? "sudoku-cell--conflict" : "",
                    hasSameValue ? "sudoku-cell--same-value" : "",
                    colIndex === 2 || colIndex === 5 ? "sudoku-cell--block-right" : "",
                    rowIndex === 2 || rowIndex === 5 ? "sudoku-cell--block-bottom" : "",
                  ].filter(Boolean).join(" ");

                  return (
                    <button
                      key={`${rowIndex}-${colIndex}`}
                      type="button"
                      aria-label={`Row ${rowIndex + 1}, column ${colIndex + 1}${value ? `, ${value}` : ", empty"}`}
                      aria-pressed={isSelected}
                      className={className}
                      onClick={() => selectCell(rowIndex, colIndex)}
                    >
                      {value || ""}
                    </button>
                  );
                })
              )}
            </div>
            <div className="sudoku-board-legend">
              <span><i className="sudoku-legend-given" /> Original clue</span>
              <span><i className="sudoku-legend-entry" /> Your entry</span>
            </div>
          </section>

          <aside className="sudoku-controls">
            <p className="sudoku-control-eyebrow">NUMBER PAD</p>
            <h2>Choose a number</h2>
            <p className="sudoku-control-copy">Select an empty cell, then enter a number. You can use your keyboard or tap a number below.</p>

            <div className="sudoku-number-pad" aria-label="Number pad">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
                <button
                  key={number}
                  type="button"
                  className="sudoku-number-button"
                  onClick={() => enterNumber(number)}
                  aria-label={`Enter ${number}`}
                >
                  {number}
                </button>
              ))}
            </div>

            <div className="sudoku-actions">
              <button type="button" className="sudoku-erase-button" onClick={eraseSelectedCell}>
                Erase cell
              </button>
              <button type="button" className="sudoku-reset-button" onClick={resetPuzzle}>
                New puzzle
              </button>
            </div>

            <p className="sudoku-hint">Red numbers point to a row, column, or box conflict.</p>
          </aside>
        </div>

        {isSolved && <p className="sudoku-status" role="status">Puzzle solved. Nice work!</p>}
        {isFull && !isSolved && <p className="sudoku-status sudoku-status--error" role="status">The board is full, but it does not match the solution yet.</p>}
      </div>

      <input
        ref={keyboardInputRef}
        className="sudoku-keyboard-input"
        type="text"
        inputMode="numeric"
        pattern="[1-9]*"
        maxLength={1}
        value={keyboardInput}
        onChange={(event) => {
          const digit = event.currentTarget.value.replace(/[^1-9]/g, "").slice(-1);
          if (digit) enterNumber(Number(digit));
          setKeyboardInput("");
        }}
        autoComplete="off"
        tabIndex={-1}
        aria-label="Sudoku number input"
      />
    </main>
  );
}