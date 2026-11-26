// `/dev/craft`: every Craft table primitive (F86) on one page, to set beside the mockup
// (docs/design/craft.html). App.tsx registers this route only in development builds, and the page
// is its own lazy chunk.

import { AVATARS, CHOOSE_MS, PLAYER_COLORS } from '../../../shared/constants.js';
import { Avatar } from '../components/Avatar.js';
import { CardButton } from '../components/craft/CardButton.js';
import { KraftTape } from '../components/craft/KraftTape.js';
import { Sheet } from '../components/craft/Sheet.js';
import { Sticker } from '../components/craft/Sticker.js';
import { Blanks } from '../components/sketch/Blanks.js';
import { CountdownRing } from '../components/sketch/CountdownRing.js';
import { Tagline } from './Landing.js';

export default function DevCraft() {
  return (
    <main className="min-h-dvh overflow-x-clip bg-desk p-4 font-hand text-ink">
      <section
        aria-label="Craft table"
        data-craft
        className="mx-auto grid max-w-4xl gap-8 [background:var(--paper-grain),var(--paper-fibre),var(--color-desk)] px-4 pt-[30px] pb-8 md:grid-cols-2"
      >
        <Sheet className="flex flex-col gap-4 px-[22px] pt-5 pb-6" data-craft-sheet="grain">
          <h1 className="text-[30px] leading-tight">
            <Tagline />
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
            <CountdownRing remainingMs={10_000} totalMs={CHOOSE_MS} choosing size="58px" />
            <CountdownRing remainingMs={47_000} totalMs={60_000} size="64px" />
            <CountdownRing remainingMs={8_000} totalMs={60_000} size="64px" />
          </div>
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
          <div className="w-40 text-[40px]">
            <Blanks mask={[...'__________ _____']} label="15 letters to guess" size="40px" />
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
