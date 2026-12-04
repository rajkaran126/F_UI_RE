import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/jetbrains-mono/500.css';
import RingCarousel from '../components/ring/RingCarousel';
import { RING_ITEMS } from '../components/ring/ringItems';

/** Standalone showcase page for <RingCarousel /> (route /ring-carousel). */
export default function RingDemo() {
  return (
    <main className="grid min-h-[100svh] content-center bg-[#03070c]">
      <header className="px-6 pb-2 pt-10 text-center">
        <p style={{ font: "500 12px/1 'JetBrains Mono', monospace", letterSpacing: '0.2em', color: '#12b8ff' }}>NEXORA / LINEUP</p>
        <h1 style={{ fontFamily: 'Inter, sans-serif' }} className="mt-4 text-[clamp(28px,4vw,48px)] font-semibold tracking-[-0.02em] text-[#e8f1f8]">
          The 2026 range
        </h1>
      </header>
      <RingCarousel items={RING_ITEMS} label="Nexora product range" />
    </main>
  );
}
