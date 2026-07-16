import { motion } from 'framer-motion';

type ProbabilityChartProps = {
  probabilities: number[];
  highlightedDigit?: number;
};

export function ProbabilityChart({ probabilities, highlightedDigit }: ProbabilityChartProps) {
  const maxProbability = Math.max(...probabilities, 0.01);

  return (
    <div className="rounded-3xl border border-white/10 bg-surface-900/90 p-5 shadow-glow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-white">Confidence Bar</p>
          <p className="text-xs text-slate-400">Model output distribution</p>
        </div>
        <span className="text-xs text-slate-500">10 classes</span>
      </div>

      <div className="mt-5 grid gap-3">
        {probabilities.map((value, digit) => {
          const width = `${(value / maxProbability) * 100}%`;
          const isActive = highlightedDigit === digit;
          return (
            <div key={digit} className="grid grid-cols-[24px_1fr_52px] items-center gap-3">
              <span className={`text-xs font-medium ${isActive ? 'text-cyan-300' : 'text-slate-400'}`}>
                {digit}
              </span>
              <div className="h-3 overflow-hidden rounded-full bg-white/5">
                <motion.div
                  className={`h-full rounded-full ${isActive ? 'bg-cyan-400' : 'bg-slate-500/70'}`}
                  initial={false}
                  animate={{ width }}
                  transition={{ type: 'spring', stiffness: 160, damping: 22 }}
                />
              </div>
              <span className={`text-right text-xs ${isActive ? 'text-cyan-100' : 'text-slate-300'}`}>
                {value.toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

