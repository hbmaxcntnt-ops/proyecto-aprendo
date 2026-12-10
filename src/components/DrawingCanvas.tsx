import React, { useEffect, useRef, useState } from 'react';
import { Eraser, RotateCcw, Save } from 'lucide-react';
import { playSfx } from '../utils/audio';

const BRUSH_COLORS = [
  { name: 'Azul', hex: '#0284C7' },
  { name: 'Rojo', hex: '#DC2626' },
  { name: 'Verde', hex: '#16A34A' },
  { name: 'Ámbar', hex: '#D97706' },
  { name: 'Morado', hex: '#7C3AED' },
  { name: 'Negro', hex: '#0F172A' },
];

interface DrawingCanvasProps {
  width?: number;
  height?: number;
  guideSvgPath?: string;
  guideText?: string;
  startPoint?: { x: number; y: number };
  overlayChildren?: React.ReactNode;
  sfxEnabled: boolean;
  onStrokeCompleted?: () => void;
  onSaveDataUrl?: (dataUrl: string) => void;
  saveLabel?: string;
  resetKey?: string;
}

export const DrawingCanvas: React.FC<DrawingCanvasProps> = ({
  width = 520,
  height = 300,
  guideSvgPath,
  guideText,
  startPoint,
  overlayChildren,
  sfxEnabled,
  onStrokeCompleted,
  onSaveDataUrl,
  saveLabel = 'Guardar dibujo',
  resetKey,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState('#0284C7');
  const [brushSize, setBrushSize] = useState(8);
  const [isEraser, setIsEraser] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    playSfx('pop', sfxEnabled);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  }, [resetKey]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pos = getCoords(e);
    lastPosRef.current = pos;
    setIsDrawing(true);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.globalCompositeOperation = isEraser ? 'destination-out' : 'source-over';
      ctx.fillStyle = brushColor;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, (isEraser ? brushSize * 2 : brushSize) / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (!hasDrawn) {
      setHasDrawn(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !lastPosRef.current) return;
    const pos = getCoords(e);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.globalCompositeOperation = isEraser ? 'destination-out' : 'source-over';
      ctx.strokeStyle = brushColor;
      ctx.lineWidth = isEraser ? brushSize * 2.2 : brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      ctx.restore();
    }
    lastPosRef.current = pos;
  };

  const handlePointerUp = () => {
    if (isDrawing) {
      setIsDrawing(false);
      lastPosRef.current = null;
      onStrokeCompleted?.();
    }
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas || !onSaveDataUrl) return;
    // Composite white background so saved PNG looks clean
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;
    const ectx = exportCanvas.getContext('2d');
    if (ectx) {
      ectx.fillStyle = '#FFFFFF';
      ectx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
      ectx.drawImage(canvas, 0, 0);
      onSaveDataUrl(exportCanvas.toDataURL('image/png'));
      playSfx('success', sfxEnabled);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2" role="group" aria-label="Colores del pincel">
          {BRUSH_COLORS.map((color) => {
            const active = !isEraser && brushColor === color.hex;
            return (
              <button
                key={color.hex}
                type="button"
                onClick={() => {
                  setIsEraser(false);
                  setBrushColor(color.hex);
                  playSfx('pop', sfxEnabled);
                }}
                aria-label={`Color ${color.name}`}
                className={`w-9 h-9 rounded-full border-2 transition-transform cursor-pointer ${
                  active ? 'scale-110 border-slate-900 ring-2 ring-sky-400' : 'border-slate-300 hover:scale-105'
                }`}
                style={{ backgroundColor: color.hex }}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            {[5, 10, 18].map((sz, i) => (
              <button
                key={sz}
                type="button"
                onClick={() => {
                  setBrushSize(sz);
                  setIsEraser(false);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !isEraser && brushSize === sz
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {i === 0 ? 'Fino' : i === 1 ? 'Medio' : 'Grueso'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsEraser((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isEraser
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Eraser className="w-4 h-4" />
            Borrador
          </button>

          <button
            type="button"
            onClick={clearCanvas}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Limpiar
          </button>
        </div>
      </div>

      <div className="relative w-full overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* Background guidelines */}
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="pointer-events-none absolute inset-0 w-full h-full select-none"
          aria-hidden="true"
        >
          {/* Notebook ruling lines */}
          <line x1="20" y1={height * 0.25} x2={width - 20} y2={height * 0.25} stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="6 6" />
          <line x1="20" y1={height * 0.5} x2={width - 20} y2={height * 0.5} stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="6 6" />
          <line x1="20" y1={height * 0.75} x2={width - 20} y2={height * 0.75} stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="6 6" />

          {guideSvgPath && (
            <path
              d={guideSvgPath}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="6"
              strokeDasharray="10 10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {guideText && (
            <text
              x={width / 2}
              y={height * 0.65}
              textAnchor="middle"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="3"
              strokeDasharray="6 5"
              fontSize="135"
              fontWeight="700"
              fontFamily="Fredoka, sans-serif"
            >
              {guideText}
            </text>
          )}

          {startPoint && (
            <g>
              <circle cx={startPoint.x} cy={startPoint.y} r="10" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2.5" />
            </g>
          )}
        </svg>

        {overlayChildren && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            {overlayChildren}
          </div>
        )}

        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative z-10 block w-full h-auto touch-none cursor-crosshair"
        />
      </div>

      {onSaveDataUrl && (
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs text-slate-500">
            {hasDrawn ? 'Trazo listo para guardar en tu galería.' : 'Dibuja con el ratón o el dedo sobre el lienzo.'}
          </span>
          <button
            type="button"
            disabled={!hasDrawn}
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saveLabel}
          </button>
        </div>
      )}
    </div>
  );
};
