import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';

type CanvasProps = {
  brushSize: number;
  onChange?: (hasContent: boolean) => void;
  onStrokeEnd?: (imageDataUrl: string) => void;
};

export type CanvasHandle = {
  clear: () => void;
  getImageDataUrl: () => string;
  loadFromFile: (file: File) => Promise<void>;
  hasContent: () => boolean;
};

type Point = { x: number; y: number };

const CANVAS_SIZE = 280;

function drawBaseContext(
  context: CanvasRenderingContext2D,
  fillStyle: string,
  width: number,
  height: number,
) {
  context.fillStyle = fillStyle;
  context.fillRect(0, 0, width, height);
}

export const Canvas = forwardRef<CanvasHandle, CanvasProps>(function Canvas(
  { brushSize, onChange, onStrokeEnd },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const lastPoint = useRef<Point | null>(null);
  const hasContentRef = useRef(false);

  const brush = useMemo(
    () => ({
      color: '#ffffff',
      size: brushSize,
    }),
    [brushSize],
  );

  const getContext = () => {
    const canvas = canvasRef.current;
    return canvas ? canvas.getContext('2d') : null;
  };

  const drawPoint = (context: CanvasRenderingContext2D, point: Point) => {
    context.beginPath();
    context.fillStyle = brush.color;
    context.arc(point.x, point.y, brush.size / 2, 0, Math.PI * 2);
    context.fill();
  };

  const drawLine = (context: CanvasRenderingContext2D, start: Point, end: Point) => {
    context.beginPath();
    context.strokeStyle = brush.color;
    context.lineWidth = brush.size;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
    context.stroke();
  };

  const pointerPosition = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  };

  const emitChange = () => {
    if (!onChange) return;
    onChange(hasContentRef.current);
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const context = getContext();
    if (!canvas || !context) return;
    drawBaseContext(context, '#000000', canvas.width, canvas.height);
    hasContentRef.current = false;
    lastPoint.current = null;
    emitChange();
  };

  const getImageDataUrl = () => canvasRef.current?.toDataURL('image/png') ?? '';

  const loadFromFile = async (file: File) => {
    const canvas = canvasRef.current;
    const context = getContext();
    if (!canvas || !context) return;

    const image = new Image();
    const url = URL.createObjectURL(file);
    try {
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error('Unable to load image.'));
        image.src = url;
      });

      drawBaseContext(context, '#000000', canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
    } finally {
      URL.revokeObjectURL(url);
    }

    hasContentRef.current = true;
    emitChange();
    onStrokeEnd?.(getImageDataUrl());
  };

  useImperativeHandle(
    ref,
    () => ({
      clear,
      getImageDataUrl,
      loadFromFile,
      hasContent: () => hasContentRef.current,
    }),
    [brush, onStrokeEnd],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = getContext();
    if (!canvas || !context) return;
    drawBaseContext(context, '#000000', canvas.width, canvas.height);
  }, []);

  const beginStroke = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const context = getContext();
    if (!context) return;
    canvasRef.current?.setPointerCapture(event.pointerId);
    const point = pointerPosition(event);
    drawPoint(context, point);
    lastPoint.current = point;
    setIsDrawing(true);
    hasContentRef.current = true;
    emitChange();
  };

  const continueStroke = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const context = getContext();
    const start = lastPoint.current;
    if (!context || !start) return;
    const end = pointerPosition(event);
    drawLine(context, start, end);
    drawPoint(context, end);
    lastPoint.current = end;
  };

  const finishStroke = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    lastPoint.current = null;
    onStrokeEnd?.(getImageDataUrl());
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-surface-900/90 p-4 shadow-glow">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-white">Canvas</p>
          <p className="text-xs text-slate-400">Draw a digit from 0 to 9</p>
        </div>
        <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-200">
          280 x 280
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        className="aspect-square w-full max-w-[280px] touch-none rounded-3xl border border-white/10 bg-black shadow-inner"
        onPointerDown={beginStroke}
        onPointerMove={continueStroke}
        onPointerUp={finishStroke}
        onPointerLeave={finishStroke}
        onContextMenu={(event) => event.preventDefault()}
      />
    </div>
  );
});
