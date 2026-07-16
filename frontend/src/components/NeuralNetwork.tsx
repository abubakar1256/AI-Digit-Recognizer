import { motion } from 'framer-motion';
import type { Prediction } from '../types.js';

type NeuralNetworkProps = {
  prediction: Prediction | null;
};

function Node({
  x,
  y,
  active,
  label,
}: {
  x: number;
  y: number;
  active: boolean;
  label?: string | number;
}) {
  return (
    <g>
      <motion.circle
        cx={x}
        cy={y}
        r={active ? 10 : 7}
        initial={false}
        animate={{
          opacity: active ? 1 : 0.55,
          scale: active ? 1.2 : 1,
        }}
        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
        fill={active ? 'rgba(34,211,238,0.95)' : 'rgba(148,163,184,0.35)'}
        stroke={active ? 'rgba(125,211,252,1)' : 'rgba(148,163,184,0.3)'}
        strokeWidth="1.5"
      />
      {label !== undefined ? (
        <text
          x={x}
          y={y + 24}
          textAnchor="middle"
          className="fill-slate-300 text-[10px]"
        >
          {label}
        </text>
      ) : null}
    </g>
  );
}

export function NeuralNetwork({ prediction }: NeuralNetworkProps) {
  const probability = prediction?.confidence ?? 0;
  const activeDigit = prediction?.digit ?? 0;
  const inputNodes = Array.from({ length: 9 }, (_, index) => index);
  const hiddenNodes = Array.from({ length: 8 }, (_, index) => index);
  const outputNodes = Array.from({ length: 10 }, (_, index) => index);

  return (
    <div className="rounded-3xl border border-white/10 bg-surface-900/90 p-5 shadow-glow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-white">Neural Network Visualization</p>
          <p className="text-xs text-slate-400">Live activations during prediction</p>
        </div>
        <span className="text-xs text-slate-500">Input → Hidden → Output</span>
      </div>

      <div className="mt-5 overflow-hidden rounded-3xl border border-white/5 bg-black/20 p-4">
        <svg viewBox="0 0 900 360" className="h-[260px] w-full">
          <defs>
            <linearGradient id="edgeGlow" x1="0%" x2="100%" y1="0%" y2="0%">
              <stop offset="0%" stopColor="rgba(56,189,248,0.05)" />
              <stop offset="50%" stopColor="rgba(34,211,238,0.7)" />
              <stop offset="100%" stopColor="rgba(16,185,129,0.12)" />
            </linearGradient>
          </defs>

          {inputNodes.map((node, index) => {
            const y = 35 + index * 28;
            return hiddenNodes.map((hiddenNode, hiddenIndex) => {
              const hy = 40 + hiddenIndex * 38;
              const active = (index + hiddenIndex + Math.round(probability / 15)) % 3 !== 0;
              return (
                <motion.line
                  key={`i-${node}-h-${hiddenNode}`}
                  x1={120}
                  y1={y}
                  x2={420}
                  y2={hy}
                  initial={false}
                  animate={{
                    opacity: active ? 0.65 : 0.15,
                    strokeWidth: active ? 1.4 : 0.7,
                  }}
                  transition={{ duration: 0.3 }}
                  stroke="url(#edgeGlow)"
                />
              );
            });
          })}

          {hiddenNodes.map((node, index) => {
            const y = 40 + index * 38;
            return outputNodes.map((outputNode, outputIndex) => {
              const oy = 25 + outputIndex * 31;
              const active =
                outputNode === activeDigit
                  ? true
                  : (outputNode + index + Math.floor(probability)) % 4 === 0;
              return (
                <motion.line
                  key={`h-${node}-o-${outputNode}`}
                  x1={420}
                  y1={y}
                  x2={720}
                  y2={oy}
                  initial={false}
                  animate={{
                    opacity: active ? 0.85 : 0.12,
                    strokeWidth: active ? 1.6 : 0.7,
                  }}
                  transition={{ duration: 0.35 }}
                  stroke="url(#edgeGlow)"
                />
              );
            });
          })}

          <g>
            {inputNodes.map((node, index) => {
              const y = 35 + index * 28;
              return <Node key={`input-${node}`} x={120} y={y} active={index < 6} label="" />;
            })}
            <text x="120" y="16" textAnchor="middle" className="fill-slate-300 text-[12px]">
              28x28 Input
            </text>
          </g>

          <g>
            {hiddenNodes.map((node, index) => {
              const y = 40 + index * 38;
              const active = index % 2 === 0 || probability > 60;
              return <Node key={`hidden-${node}`} x={420} y={y} active={active} />;
            })}
            <text x="420" y="16" textAnchor="middle" className="fill-slate-300 text-[12px]">
              Hidden Layer
            </text>
          </g>

          <g>
            {outputNodes.map((node, index) => {
              const y = 25 + index * 31;
              const active =
                node === activeDigit || ((prediction?.probabilities?.[node] ?? 0) > 8);
              return <Node key={`output-${node}`} x={720} y={y} active={active} label={node} />;
            })}
            <text x="720" y="16" textAnchor="middle" className="fill-slate-300 text-[12px]">
              10 Outputs
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
