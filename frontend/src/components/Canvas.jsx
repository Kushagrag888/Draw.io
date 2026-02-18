import React, { useRef, useEffect, useCallback, useState } from 'react';
import { useGame } from '../context/GameContext';

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 500;

export default function Canvas({ isDrawer }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const { socket, sendDraw, gameState, brushColor, brushSize } = useGame();
  const [dimensions, setDimensions] = useState({ width: CANVAS_WIDTH, height: CANVAS_HEIGHT });
  const drawingRef = useRef(false);
  const lastPosRef = useRef(null);

  const getCanvasPoint = useCallback(
    (e) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;
      return { x, y };
    },
    []
  );

  const drawLine = useCallback(
    (from, to, color = '#000', lineWidth = 4) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    },
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  useEffect(() => {
    if (!socket) return;
    const handleDraw = (data) => {
      const canvas = canvasRef.current;
      if (!canvas || !data) return;
      const { from, to, color, lineWidth } = data;
      if (from && to) drawLine(from, to, color, lineWidth);
    };
    const handleClear = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };
    socket.on('draw', handleDraw);
    socket.on('clear_canvas', handleClear);
    return () => {
      socket.off('draw', handleDraw);
      socket.off('clear_canvas', handleClear);
    };
  }, [socket, drawLine]);

  useEffect(() => {
    const onResize = () => {
      const container = containerRef.current;
      if (!container) return;
      const w = Math.min(container.clientWidth, CANVAS_WIDTH);
      const h = Math.min((w / CANVAS_WIDTH) * CANVAS_HEIGHT, CANVAS_HEIGHT);
      setDimensions({ width: w, height: h });
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleMouseDown = useCallback(
    (e) => {
      if (!isDrawer || gameState !== 'playing') return;
      const point = getCanvasPoint(e);
      if (point) {
        drawingRef.current = true;
        lastPosRef.current = point;
      }
    },
    [isDrawer, gameState, getCanvasPoint]
  );

  const handleMouseMove = useCallback(
    (e) => {
      if (!isDrawer || !drawingRef.current || gameState !== 'playing') return;
      const point = getCanvasPoint(e);
      if (point && lastPosRef.current) {
        sendDraw({
          from: lastPosRef.current,
          to: point,
          color: brushColor,
          lineWidth: brushSize,
        });
        drawLine(lastPosRef.current, point, brushColor, brushSize);
        lastPosRef.current = point;
      }
    },
    [isDrawer, gameState, getCanvasPoint, sendDraw, drawLine, brushColor, brushSize]
  );

  const handleMouseUp = useCallback(() => {
    drawingRef.current = false;
    lastPosRef.current = null;
  }, []);

  const handleMouseLeave = useCallback(() => {
    drawingRef.current = false;
    lastPosRef.current = null;
  }, []);

  return (
    <div ref={containerRef} className="relative w-full bg-slate-900 flex items-center justify-center overflow-hidden">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        style={{
          width: dimensions.width,
          height: dimensions.height,
          cursor: isDrawer && gameState === 'playing' ? 'crosshair' : 'default',
          touchAction: isDrawer ? 'none' : 'auto',
        }}
        className="max-w-full bg-white rounded-lg shadow-inner"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onTouchStart={(e) => {
          e.preventDefault();
          const t = e.touches[0];
          if (t) handleMouseDown({ clientX: t.clientX, clientY: t.clientY });
        }}
        onTouchMove={(e) => {
          e.preventDefault();
          const t = e.touches[0];
          if (t) handleMouseMove({ clientX: t.clientX, clientY: t.clientY });
        }}
        onTouchEnd={handleMouseUp}
        onTouchCancel={handleMouseUp}
      />
    </div>
  );
}
