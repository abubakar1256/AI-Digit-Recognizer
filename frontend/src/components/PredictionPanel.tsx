import { motion } from 'framer-motion';
import type { Prediction } from '../types.js';

type PredictionPanelProps = {
  prediction: Prediction | null;
  loading: boolean;
  error: string | null;
};

export function PredictionPanel({ prediction, loading, error }: PredictionPanelProps) {
  const topPredictions = prediction?.top_predictions ?? [];

  return (
    <div className="rounded-3xl border border-white/10 bg-surface-900/90 p-5 shadow-glow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-white">Prediction Panel</p>
          <p className="text-xs text-slate-400">CNN classification result</p>
        </div>
        <div
          className={`rounded-full px-3 py-1 text-xs ${
            loading ? 'bg-amber-400/15 text-amber-200' : 'bg-white/5 text-slate-300'
          }`}
        >
          {loading ? 'Predicting...' : 'Ready'}
        </div>
      </div>

      {error ? (
        <div className="mt-4 rounded-2xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="mt-5 grid gap-4 md:grid-cols-[160px_1fr]">
        <motion.div
          key={prediction?.digit ?? 'empty'}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex min-h-[160px] flex-col items-center justify-center rounded-3xl border border-cyan-400/15 bg-gradient-to-br from-cyan-400/10 to-emerald-400/10"
        >
          <span className="text-xs uppercase tracking-[0.3em] text-slate-400">Digit</span>
          <span className="mt-2 text-6xl font-semibold text-white">
            {prediction?.digit ?? '—'}
          </span>
        </motion.div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Confidence</p>
            <p className="mt-2 text-3xl font-semibold text-white">
              {prediction ? `${prediction.confidence.toFixed(2)}%` : '—'}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Top Predictions</p>
            <div className="mt-3 grid gap-2">
              {topPredictions.length > 0 ? (
                topPredictions.map((item, index) => (
                  <div
                    key={`${item.digit}-${index}`}
                    className="flex items-center justify-between rounded-xl bg-black/20 px-3 py-2 text-sm"
                  >
                    <span className="text-slate-100">{item.digit}</span>
                    <span className="text-slate-300">{item.confidence.toFixed(2)}%</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">Draw a digit and run prediction.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
