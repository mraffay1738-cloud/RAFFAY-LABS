"use client";

import { useState } from "react";
import { OledFace } from "@/components/hardware/OledFace";
import { emotionMeta, type Emotion } from "@/components/hardware/oled";

type Touch = "none" | "happy" | "sad" | "angry";
type Chat = "neutral" | "happy" | "sad" | "angry" | "curious" | "surprised" | "confused" | "excited" | "empathetic";

const touches: { v: Touch; pin?: string }[] = [
  { v: "none" },
  { v: "happy", pin: "T5" },
  { v: "sad", pin: "T4" },
  { v: "angry", pin: "T0" },
];
const chats: Chat[] = ["neutral", "happy", "sad", "angry", "curious", "surprised", "confused", "excited", "empathetic"];

/** Mirrors updateExpression() in expression_controller.cpp. */
function resolve(touch: Touch, sleeping: boolean, thinking: boolean, chat: Chat): { e: Emotion; rule: number } {
  if (touch !== "none") return { e: touch, rule: 1 };
  if (sleeping) return { e: "sleeping", rule: 2 };
  if (thinking) return { e: "thinking", rule: 3 };
  if (chat !== "neutral") return { e: chat, rule: 4 };
  return { e: "idle", rule: 5 };
}

const ladder = [
  { code: "getPersonality() != NORMAL", label: "Personality mode", note: "Overrides everything (not simulated here)" },
  { code: "currentMood: HAPPY | SAD | ANGRY", label: "Touch mood", note: "A pad was touched" },
  { code: "currentMood == SLEEPING", label: "Sleeping", note: "No interaction for a while" },
  { code: "isChatThinking()", label: "Thinking", note: "Waiting for the AI reply" },
  { code: "getChatEmotion()", label: "Chat emotion", note: "Emotion sent back with the AI reply" },
  { code: "default", label: "Idle", note: "Blinks and looks around" },
];

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function EmotionLab() {
  const [touch, setTouch] = useState<Touch>("none");
  const [sleeping, setSleeping] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [chat, setChat] = useState<Chat>("curious");
  const { e, rule } = resolve(touch, sleeping, thinking, chat);

  const active = [false, touch !== "none", sleeping, thinking, chat !== "neutral", true];

  const toggle =
    "label-mono border border-ink px-2.5 py-2 transition-colors hover:bg-paper-2 aria-pressed:bg-ink aria-pressed:text-paper";

  return (
    <div className="grid border border-ink lg:grid-cols-12">
      {/* Inputs */}
      <div className="border-b border-ink p-5 lg:col-span-4 lg:border-b-0 lg:border-r">
        <p className="label-mono text-ink-3">Inputs</p>

        <fieldset className="mt-4">
          <legend className="label-mono mb-2">Touch pads · physical</legend>
          <div className="flex flex-wrap gap-1.5">
            {touches.map((t) => (
              <button key={t.v} type="button" aria-pressed={touch === t.v} onClick={() => setTouch(t.v)} className={toggle}>
                {t.v === "none" ? "No touch" : `${t.pin} ${cap(t.v)}`}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="label-mono mb-2">System state</legend>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" aria-pressed={sleeping} onClick={() => setSleeping((v) => !v)} className={toggle}>
              Sleep timer expired
            </button>
            <button type="button" aria-pressed={thinking} onClick={() => setThinking((v) => !v)} className={toggle}>
              Waiting for AI
            </button>
          </div>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="label-mono mb-2">Chat emotion · from AI reply</legend>
          <div className="grid grid-cols-3 gap-1.5">
            {chats.map((c) => (
              <button key={c} type="button" aria-pressed={chat === c} onClick={() => setChat(c)} className={`${toggle} px-1.5`}>
                {cap(c)}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      {/* Controller */}
      <div className="border-b border-ink p-5 lg:col-span-4 lg:border-b-0 lg:border-r">
        <p className="label-mono flex justify-between text-ink-3">
          <span>expression_controller.cpp</span>
          <span>priority ↓</span>
        </p>
        <ol className="mt-4 space-y-1.5">
          {ladder.map((r, i) => {
            const winner = i === rule;
            const overridden = !winner && active[i] && i > rule;
            return (
              <li
                key={r.label}
                className={`border px-3 py-2 transition-colors ${
                  winner ? "border-cobalt bg-cobalt text-paper" : i === 0 ? "border-dashed border-rule text-ink-3" : "border-rule"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">
                    <span className="mr-2 font-mono text-[10px] opacity-60">{i}</span>
                    {r.label}
                  </span>
                  {winner && <span className="label-mono bg-lime px-1 text-ink">Wins</span>}
                  {overridden && <span className="label-mono text-ink-3 line-through">Overridden</span>}
                </div>
                <code className={`mt-0.5 block font-mono text-[10.5px] ${winner ? "text-paper/75" : "text-ink-3"}`}>
                  {r.code}
                </code>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Output */}
      <div className="flex flex-col bg-blueprint p-5 text-paper lg:col-span-4">
        <p className="label-mono text-paper/70">Output · SSD1306</p>
        <div className="my-auto border border-paper/50 bg-black p-2">
          <OledFace emotion={e} />
        </div>
        <p className="label-mono mt-4" aria-live="polite">
          Showing <span className="bg-lime px-1 text-ink">{emotionMeta[e].label}</span>, via rule {rule}
        </p>
        <p className="mt-2 text-sm text-paper/80">
          Try it: pick a chat emotion, then touch a pad. Touch always wins, so the robot responds to you even mid-conversation.
        </p>
      </div>
    </div>
  );
}
