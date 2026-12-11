"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Browser re-creation of my Programming Fundamentals program One_D_array.cpp.
 * The logic follows the C++ source case by case, including its quirks
 * (option 7 prints the -1 placeholders of unused slots).
 */

const MENU = [
  "1. Sum of the array",
  "2. Find the first occurrence of a given number",
  "3. Find the last occurrence of a given number",
  "4. Delete a given number from the array",
  "5. Find Min and Max",
  "6. Print the current contents of the array",
  "7. Remove duplicates and copy into another array",
  "8. Most frequent number",
  "9. Search a value in array",
  "10. Sort an array",
  "11. Quit",
];

type Line = { t: "out" | "in" | "sys"; s: string };
type Mode = { kind: "off" } | { kind: "choice" } | { kind: "arg"; op: 2 | 3 | 4 | 9 } | { kind: "done" };

const prompts: Record<2 | 3 | 4 | 9, string> = {
  2: "Enter a number to find: ",
  3: "Enter a number to find: ",
  4: "Enter a number to be deleted: ",
  9: "Enter a number to search: ",
};

export function CppTerminal() {
  const [lines, setLines] = useState<Line[]>([
    { t: "sys", s: "$ g++ One_D_array.cpp -o one_d_array" },
    { t: "sys", s: "Press Run to start the program." },
  ]);
  const [mode, setMode] = useState<Mode>({ kind: "off" });
  const [input, setInput] = useState("");
  const arr = useRef<number[]>([]);
  const size = useRef(10);
  const scroller = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const print = (...ls: Line[]) => setLines((prev) => [...prev, ...ls].slice(-400));
  const out = (s: string): Line => ({ t: "out", s });
  const cur = () => arr.current.slice(0, size.current).join(" ") + " ";
  const menu = () => [out(""), ...MENU.map(out), out("Enter your choice: ")];

  const run = () => {
    // srand(time(0)); arr[i] = rand() % 100 + 1;
    arr.current = Array.from({ length: 10 }, () => Math.floor(Math.random() * 100) + 1);
    size.current = 10;
    setLines([{ t: "sys", s: "$ ./one_d_array" }, out(`Random Array: ${cur()}`), ...menu()]);
    setMode({ kind: "choice" });
    field.current?.focus();
  };

  const runChoice = (choice: number): Line[] => {
    const a = arr.current;
    const n = size.current;
    switch (choice) {
      case 1:
        return [out(`Sum of the array is: ${a.slice(0, n).reduce((x, y) => x + y, 0)}`)];
      case 5: {
        if (n === 0) return [out("Array is empty.")];
        let min = a[0], max = a[0], minPos = 0, maxPos = 0;
        for (let i = 1; i < n; i++) {
          if (max < a[i]) { max = a[i]; maxPos = i; }
          if (min > a[i]) { min = a[i]; minPos = i; }
        }
        return [out(`Minimum number: ${min} at position ${minPos}`), out(`Maximum number: ${max} at position ${maxPos}`)];
      }
      case 6:
        return [out(`Current array: ${cur()}`)];
      case 7: {
        const arr2 = Array(10).fill(-1);
        let count = 0;
        for (let i = 0; i < n; i++) if (!arr2.slice(0, count).includes(a[i])) arr2[count++] = a[i];
        return [out(`Array without duplicates: ${arr2.join(" ")} `)];
      }
      case 8: {
        if (n === 0) return [out("Array is empty.")];
        let max = 0, num = a[0];
        for (let i = 0; i < n; i++) {
          let c = 0;
          for (let j = 0; j < n; j++) if (a[i] === a[j]) c++;
          if (c > max) { max = c; num = a[i]; }
        }
        return [out(`Most frequent number: ${num}`), out(`Frequency: ${max}`)];
      }
      case 10: {
        for (let i = 0; i < n - 1; i++)
          for (let j = i + 1; j < n; j++)
            if (a[i] > a[j]) [a[i], a[j]] = [a[j], a[i]];
        return [out(`Sorted array: ${cur()}`)];
      }
      default:
        return [out("Invalid choice.")];
    }
  };

  const runArg = (op: 2 | 3 | 4 | 9, num: number): Line[] => {
    const a = arr.current;
    const n = size.current;
    if (op === 2 || op === 3) {
      let b = -1;
      if (op === 2) { for (let i = 0; i < n; i++) if (a[i] === num) { b = i; break; } }
      else { for (let i = n - 1; i >= 0; i--) if (a[i] === num) { b = i; break; } }
      return [out(b === -1 ? "Element not present in the array." : `Number found at slot # ${b}`)];
    }
    if (op === 4) {
      const b = a.slice(0, n).indexOf(num);
      if (b === -1) return [out("Number not present in the array.")];
      for (let i = b; i < n - 1; i++) a[i] = a[i + 1];
      size.current--;
      return [out("Number successfully deleted."), out(`Updated array: ${cur()}`)];
    }
    const found: Line[] = [];
    for (let i = 0; i < n; i++) if (a[i] === num) found.push(out(`Found at index: ${i}`));
    return [...found, out(found.length ? "Number successfully searched" : "Number not present in the array")];
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = input.trim();
    setInput("");
    if (mode.kind === "off" || mode.kind === "done") return;
    const value = Number.parseInt(raw, 10);
    const echo: Line = { t: "in", s: raw };

    if (Number.isNaN(value)) {
      print(echo, out("Please type a whole number."), out(mode.kind === "choice" ? "Enter your choice: " : prompts[mode.op]));
      return;
    }
    if (mode.kind === "choice") {
      if (value === 11) {
        print(echo, out("Program terminated."), { t: "sys", s: "[process exited with code 0]" });
        setMode({ kind: "done" });
        return;
      }
      if (value === 2 || value === 3 || value === 4 || value === 9) {
        print(echo, out(prompts[value]));
        setMode({ kind: "arg", op: value });
        return;
      }
      print(echo, ...runChoice(value), ...menu());
      return;
    }
    print(echo, ...runArg(mode.op, value), ...menu());
    setMode({ kind: "choice" });
  };

  const running = mode.kind === "choice" || mode.kind === "arg";

  return (
    <div className="border border-ink bg-ink text-paper">
      <div className="flex items-center justify-between border-b border-paper/20 px-4 py-2">
        <span className="label-mono text-paper/60">one_d_array · console</span>
        <button
          type="button"
          onClick={run}
          className="label-mono bg-lime px-2.5 py-1 text-ink hover:bg-paper"
        >
          {mode.kind === "off" ? "▶ Run" : "↻ Re-run (new random array)"}
        </button>
      </div>
      <div
        ref={scroller}
        className="h-[24rem] overflow-y-auto px-4 py-3 font-mono text-[13px] leading-relaxed"
        role="log"
        aria-live="polite"
        aria-label="Program output"
        onClick={() => field.current?.focus()}
      >
        {lines.map((l, i) => (
          <p
            key={i}
            className={`whitespace-pre-wrap ${l.t === "sys" ? "text-paper/45" : l.t === "in" ? "text-lime" : ""}`}
          >
            {l.t === "in" ? `> ${l.s}` : l.s || " "}
          </p>
        ))}
      </div>
      <form onSubmit={submit} className="flex items-center gap-2 border-t border-paper/20 px-4 py-2.5">
        <label htmlFor="cpp-in" className="font-mono text-lime">
          &gt;
        </label>
        <input
          id="cpp-in"
          ref={field}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={!running}
          inputMode="numeric"
          autoComplete="off"
          placeholder={running ? (mode.kind === "choice" ? "Type 1–11 and press Enter" : "Type a number") : "Press Run first"}
          aria-label="Program input"
          className="min-w-0 flex-1 bg-transparent font-mono text-sm text-paper outline-none placeholder:text-paper/35 disabled:opacity-60"
        />
      </form>
    </div>
  );
}
