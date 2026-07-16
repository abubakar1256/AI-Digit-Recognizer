import { motion } from 'framer-motion';

type HeaderProps = {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  brushSize: number;
  onBrushSizeChange: (value: number) => void;
  autoPredict: boolean;
  onToggleAutoPredict: () => void;
};

export function Header({
  theme,
  onToggleTheme,
  brushSize,
  onBrushSizeChange,
  autoPredict,
  onToggleAutoPredict,
}: HeaderProps) {
  return (
    <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-surface-900/90 px-6 py-5 shadow-glow backdrop-blur">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(56,189,248,0.18),transparent_36%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.14),transparent_35%)]" />
      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs uppercase tracking-[0.4em] text-cyan-300/80"
          >
            AI Digit Recognizer
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="mt-2 text-3xl font-semibold text-white md:text-5xl"
          >
            Draw a digit. Let the model think aloud.
          </motion.h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 md:text-base">
            A production-style handwritten digit recognizer with a CNN backend, live prediction
            controls, and a TensorFlow Playground-inspired neural visualization.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <label className="block text-xs uppercase tracking-[0.24em] text-slate-400">
              Brush Size
            </label>
            <input
              className="mt-2 w-44 accent-cyan-400"
              type="range"
              min="6"
              max="42"
              value={brushSize}
              onChange={(event) => onBrushSizeChange(Number(event.target.value))}
            />
            <p className="mt-1 text-right text-xs text-slate-400">{brushSize}px</p>
          </div>

          <button
            type="button"
            onClick={onToggleAutoPredict}
            className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
              autoPredict
                ? 'border-emerald-400/40 bg-emerald-400/15 text-emerald-200'
                : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            Auto Predict {autoPredict ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/10"
          >
            {theme === 'dark' ? 'Light Theme' : 'Dark Theme'}
          </button>
        </div>
      </div>
    </header>
  );
}

