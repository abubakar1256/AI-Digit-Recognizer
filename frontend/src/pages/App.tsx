import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { QueryClient, QueryClientProvider, useMutation } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Canvas, type CanvasHandle } from '../components/Canvas.js';
import { Header } from '../components/Header.js';
import { NeuralNetwork } from '../components/NeuralNetwork.js';
import { PredictionPanel } from '../components/PredictionPanel.js';
import { ProbabilityChart } from '../components/ProbabilityChart.js';
import { predictDigit } from '../lib/api.js';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';
import type { Prediction, PredictionHistoryItem, ThemeMode } from '../types.js';

const queryClient = new QueryClient();

function AppShell() {
  const canvasRef = useRef<CanvasHandle | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [brushSize, setBrushSize] = useState(18);
  const [autoPredict, setAutoPredict] = useState(true);
  const [currentImage, setCurrentImage] = useState('');
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<PredictionHistoryItem[]>([]);
  const [canvasDirty, setCanvasDirty] = useState(false);

  const debouncedImage = useDebouncedValue(currentImage, 700);

  const predictMutation = useMutation({
    mutationFn: predictDigit,
    onSuccess: (data: Prediction) => {
      setPrediction(data);
      setError(null);
      setHistory((items) => [
        {
          ...data,
          id: crypto.randomUUID(),
          createdAt: Date.now(),
        },
        ...items,
      ].slice(0, 10));
    },
    onError: (mutationError: unknown) => {
      const message =
        mutationError instanceof Error ? mutationError.message : 'Prediction request failed.';
      setError(message);
    },
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (event.key.toLowerCase() === 'p') {
        void handlePredict();
      }
      if (event.key.toLowerCase() === 'c') {
        handleClear();
      }
      if (event.key.toLowerCase() === 'a') {
        setAutoPredict((value) => !value);
      }
      if (event.key === '+' || event.key === '=') {
        setBrushSize((value) => Math.min(42, value + 2));
      }
      if (event.key === '-' || event.key === '_') {
        setBrushSize((value) => Math.max(6, value - 2));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handlePredict = async (image?: string) => {
    const imageToPredict = image ?? canvasRef.current?.getImageDataUrl() ?? '';
    if (!imageToPredict) {
      setError('Nothing to predict. Draw or upload a digit first.');
      return;
    }
    setError(null);
    await predictMutation.mutateAsync(imageToPredict);
  };

  const handleClear = () => {
    canvasRef.current?.clear();
    setCurrentImage('');
    setPrediction(null);
    setError(null);
    setCanvasDirty(false);
  };

  const handleCanvasChange = (hasContent: boolean) => {
    setCanvasDirty(hasContent);
  };

  const handleStrokeEnd = (imageDataUrl: string) => {
    setCurrentImage(imageDataUrl);
  };

  const handleUploadClick = () => fileInputRef.current?.click();

  const handleFileUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      await canvasRef.current?.loadFromFile(file);
      setCurrentImage(canvasRef.current?.getImageDataUrl() ?? '');
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Upload failed.');
    } finally {
      event.target.value = '';
    }
  };

  const handleDownload = () => {
    const image = canvasRef.current?.getImageDataUrl();
    if (!image) return;
    const anchor = document.createElement('a');
    anchor.href = image;
    anchor.download = `ai-digit-${Date.now()}.png`;
    anchor.click();
  };

  useEffect(() => {
    if (!autoPredict || !canvasDirty || !debouncedImage) return;
    void handlePredict(debouncedImage);
  }, [autoPredict, canvasDirty, debouncedImage]);

  const latestHistory = useMemo(() => history.slice(0, 5), [history]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.12),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(16,185,129,0.08),transparent_24%),linear-gradient(180deg,#050816_0%,#08111f_100%)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 md:px-6 lg:px-8">
        <Header
          theme={theme}
          onToggleTheme={() => setTheme((value) => (value === 'dark' ? 'light' : 'dark'))}
          brushSize={brushSize}
          onBrushSizeChange={setBrushSize}
          autoPredict={autoPredict}
          onToggleAutoPredict={() => setAutoPredict((value) => !value)}
        />

        <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
          <div className="space-y-6">
            <Canvas
              ref={canvasRef}
              brushSize={brushSize}
              onChange={handleCanvasChange}
              onStrokeEnd={handleStrokeEnd}
            />

            <div className="rounded-3xl border border-white/10 bg-surface-900/90 p-5 shadow-glow">
              <p className="text-sm font-medium text-white">Actions</p>
              <p className="mt-1 text-xs text-slate-400">
                Keyboard shortcuts: `P` predict, `C` clear, `A` toggle auto, `+/-` brush.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => void handlePredict()}
                  className="rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={predictMutation.isPending}
                >
                  Predict
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/10"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={handleUploadClick}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/10"
                >
                  Upload Image
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/10"
                >
                  Download Drawing
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileUpload}
              />
            </div>

            <div className="rounded-3xl border border-white/10 bg-surface-900/90 p-5 shadow-glow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-white">Prediction History</p>
                  <p className="text-xs text-slate-400">Last 5 predictions</p>
                </div>
                <span className="text-xs text-slate-500">{history.length} items</span>
              </div>
              <div className="mt-4 space-y-2">
                <AnimatePresence>
                  {latestHistory.length > 0 ? (
                    latestHistory.map((item) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 px-4 py-3"
                      >
                        <div>
                          <p className="text-sm text-white">Digit {item.digit}</p>
                          <p className="text-xs text-slate-400">
                            {new Date(item.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                        <span className="text-sm text-cyan-200">{item.confidence.toFixed(2)}%</span>
                      </motion.div>
                    ))
                  ) : (
                    <p className="rounded-2xl border border-dashed border-white/10 px-4 py-6 text-sm text-slate-500">
                      No predictions yet. Draw a digit and press Predict or enable auto mode.
                    </p>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <PredictionPanel
              prediction={prediction}
              loading={predictMutation.isPending}
              error={error}
            />

            <ProbabilityChart
              probabilities={prediction?.probabilities ?? Array.from({ length: 10 }, () => 0)}
              highlightedDigit={prediction?.digit}
            />

            <NeuralNetwork prediction={prediction} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppShell />
    </QueryClientProvider>
  );
}
