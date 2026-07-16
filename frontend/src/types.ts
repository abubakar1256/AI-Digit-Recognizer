export type Prediction = {
  digit: number;
  confidence: number;
  probabilities: number[];
  top_predictions: Array<{ digit: number; confidence: number }>;
  inverted?: boolean;
  bbox?: [number, number, number, number] | null;
};

export type PredictionHistoryItem = Prediction & {
  id: string;
  createdAt: number;
};

export type ThemeMode = 'dark' | 'light';

