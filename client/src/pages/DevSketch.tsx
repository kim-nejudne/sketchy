// `/dev/sketch`: every Sketchbook primitive (F56) on one page, to set beside the mockup
// (docs/design/sketchbook.html), and below them the Craft table primitives (F86) to set beside
// docs/design/craft.html while M15 restyles the app (F97 makes this `/dev/craft`). App.tsx registers
// this route only in development builds, and the page is its own lazy chunk.

import { AVATARS, CHOOSE_MS, PLAYER_COLORS } from '../../../shared/constants.js';
import { Avatar } from '../components/Avatar.js';
import { CardButton } from '../components/craft/CardButton.js';
import { KraftTape } from '../components/craft/KraftTape.js';
import { Sheet } from '../components/craft/Sheet.js';
import { Sticker } from '../components/craft/Sticker.js';
import { Highlight } from '../components/sketch/Highlight.js';
import { Blanks } from '../components/sketch/Blanks.js';
import { CountdownRing } from '../components/sketch/CountdownRing.js';
import { Paper } from '../components/sketch/Paper.js';
import { SketchButton } from '../components/sketch/SketchButton.js';
import { SpiralRings } from '../components/sketch/SpiralRings.js';
import { Tape } from '../components/sketch/Tape.js';
import { Tagline } from './Landing.js';

export default function DevSketch() {
  return (
    <main className="min-h-dvh overflow-x-clip bg-desk p-4 font-hand text-ink">
      <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
        <Paper variant="dots" className="relative overflow-hidden" data-sheet="dots">
          <SpiralRings />
          <div className="flex flex-col gap-4 px-[22px] pt-2 pb-6">
            <h1 className="text-[30px] leading-tight">
              <Tagline />
            </h1>
            <p className="text-soft">Dot-grid paper, Patrick Hand, one weight.</p>
            <p className="font-num text-[40px] leading-none font-black">0123456789 KPRW</p>
            <div className="flex flex-wrap gap-3">
              <SketchButton>Join</SketchButton>
              <SketchButton variant="ghost">Start</SketchButton>
              <SketchButton disabled>Busy</SketchButton>
            </div>
            <SketchButton full>Start game</SketchButton>
            <div className="flex items-center gap-4">
              <CountdownRing remainingMs={10_000} totalMs={CHOOSE_MS} choosing size="58px" />
              <CountdownRing remainingMs={47_000} totalMs={60_000} size="64px" />
              <CountdownRing remainingMs={8_000} totalMs={60_000} size="64px" />
            </div>
          </div>
        </Paper>

        <Paper variant="ruled" className="relative overflow-hidden" data-sheet="ruled">
          <SpiralRings />
          <div className="flex flex-col gap-4 pt-2 pr-[22px] pb-6 pl-[62px]">
            <p className="text-[22px]">Ruled paper, text right of the margin.</p>
            <div className="text-[25px]">
              <Blanks mask={[...'b__n____a']} label="6 letters to guess, hints: b, n, a" />
            </div>
            <div className="text-[40px]">
              <Blanks mask={[...'_____ ____']} label="9 letters to guess" size="40px" />
            </div>
            <div className="w-40 text-[40px]">
              <Blanks mask={[...'__________ _____']} label="15 letters to guess" size="40px" />
            </div>
            <ul className="flex flex-wrap gap-2" aria-label="Player colors">
              {PLAYER_COLORS.map((color, i) => (
                <li key={color} className="flex items-center gap-1 text-[18px]" style={{ color }}>
                  <Avatar player={{ color, avatar: AVATARS[i]! }} size="34px" />
                  {color}
                </li>
              ))}
            </ul>
            <div className="flex items-end gap-3">
              <Avatar player={{ color: PLAYER_COLORS[0], avatar: '🦊' }} size="64px" />
              <Avatar player={{ color: PLAYER_COLORS[2], avatar: '🐙' }} size="132px" />
            </div>
          </div>
        </Paper>

        <div className="relative bg-paper p-6 shadow-[6px_7px_0_var(--color-ink)]">
          <Tape place="tl" />
          <Tape place="tr" />
          <Tape place="top" />
          <div className="aspect-square bg-canvas" />
        </div>

        <p className="relative justify-self-center px-4 py-1 font-num text-lg font-black">
          <Tape place="wide" />
          <span className="relative z-[4]">sketchy.kimnejudne.dev · KPRW</span>
        </p>

        <div className="flex h-64 border-2 border-ink bg-paper">
          <div className="flex-1" />
          <SpiralRings direction="column" count={8} />
          <div className="flex-1" />
        </div>
      </div>

      <section
        aria-label="Craft table"
        data-craft
        className="mx-auto mt-10 grid max-w-4xl gap-8 [background:var(--paper-grain),var(--paper-fibre),var(--color-desk)] px-4 pt-[30px] pb-8 md:grid-cols-2"
      >
        <Sheet className="flex flex-col gap-4 px-[22px] pt-5 pb-6" data-craft-sheet="grain">
          <h1 className="text-[30px] leading-tight">
            A <Highlight>drawing game</Highlight> for game night
          </h1>
          <p className="text-soft">Grained paper torn from the pad, Patrick Hand, one weight.</p>
          <p className="font-num text-[40px] leading-none font-black">0123456789 KPRW</p>
          <div className="flex flex-wrap gap-3">
            <CardButton>Join</CardButton>
            <CardButton variant="ghost">Start</CardButton>
            <CardButton variant="armed">Tap again</CardButton>
            <CardButton disabled>Busy</CardButton>
          </div>
          <CardButton full>Start game</CardButton>
          <div className="flex items-center gap-4">
            <Sticker value="+270" caption="this turn" />
            <Sticker value="1st" big />
          </div>
          <div className="flex items-end gap-3">
            <Avatar player={{ color: PLAYER_COLORS[0], avatar: '🦊' }} size="34px" />
            <Avatar player={{ color: PLAYER_COLORS[8], avatar: '🐸' }} size="64px" />
            <Avatar player={{ color: PLAYER_COLORS[2], avatar: '🐙' }} size="132px" />
          </div>
        </Sheet>

        <Sheet
          lined
          className="flex flex-col gap-4 pt-5 pr-[22px] pb-6 pl-[62px]"
          data-craft-sheet="lined"
        >
          <p className="text-[22px]">Lined paper, text right of the margin.</p>
          <div className="text-[25px]">
            <Blanks mask={[...'b__n____a']} label="6 letters to guess, hints: b, n, a" />
          </div>
          <ul className="flex flex-wrap gap-2" aria-label="Player colors on card">
            {PLAYER_COLORS.map((color, i) => (
              <li
                key={color}
                className="flex items-center gap-1 rounded-card bg-card px-2 text-[18px] shadow-card"
                style={{ color }}
              >
                <Avatar player={{ color, avatar: AVATARS[i]! }} size="34px" />
                {color}
              </li>
            ))}
          </ul>
        </Sheet>

        <div className="relative m-4 rounded-[10px] bg-card p-6 shadow-card">
          <KraftTape place="tl" />
          <KraftTape place="tr" />
          <KraftTape place="br" />
          <KraftTape place="top" />
          <div className="aspect-square rounded-[10px] bg-canvas shadow-card" />
        </div>

        <div className="flex flex-col items-center justify-center gap-6">
          <p className="relative px-4 py-1 font-num text-lg font-black">
            <KraftTape place="wide" />
            <span className="relative z-[4]">sketchy.kimnejudne.dev · KPRW</span>
          </p>
          <div className="h-40 w-full rounded-md [background:var(--paper-grain),var(--paper-fibre),var(--color-sugar)] shadow-card" />
        </div>
      </section>
    </main>
  );
}
