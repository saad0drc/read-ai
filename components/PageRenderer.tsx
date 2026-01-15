
import React, { useEffect, useRef, useState } from 'react';
import * as pdfjs from 'pdfjs-dist';

const pdfjsLib = (pdfjs as any).default || pdfjs;

interface PageRendererProps {
  pdfDoc: any;
  pageNumber: number;
  zoom: number;
}

const PageRenderer: React.FC<PageRendererProps> = ({ pdfDoc, pageNumber, zoom }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  
  const [pageSize, setPageSize] = useState<{ width: number; height: number } | null>(null);
  const [isRendered, setIsRendered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { rootMargin: '800px 0px' }
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const fetchSize = async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        const viewport = page.getViewport({ scale: 1.0 });
        setPageSize({ width: viewport.width, height: viewport.height });
      } catch (err) {
        console.error("Error fetching page size", err);
      }
    };
    fetchSize();
  }, [pdfDoc, pageNumber]);

  useEffect(() => {
    if (!isVisible || !pageSize) return;

    let isCancelled = false;
    let renderTask: any = null;
    let textTask: any = null;

    const performRender = async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (isCancelled) return;

        const dpr = window.devicePixelRatio || 1;
        const viewport = page.getViewport({ scale: zoom });
        
        // 1. SHARP CANVAS RENDERING
        const canvas = canvasRef.current;
        if (canvas) {
          // 'desynchronized' can improve latency, alpha: false for performance
          const context = canvas.getContext('2d', { 
            alpha: false,
            desynchronized: true 
          });

          if (context) {
            // Use Math.ceil to ensure we don't cut off pixels and avoid subpixel blur
            const canvasWidth = Math.ceil(viewport.width * dpr);
            const canvasHeight = Math.ceil(viewport.height * dpr);

            canvas.width = canvasWidth;
            canvas.height = canvasHeight;
            canvas.style.width = `${viewport.width}px`;
            canvas.style.height = `${viewport.height}px`;

            // Reset transform and apply DPR scaling for crisp lines
            context.setTransform(dpr, 0, 0, dpr, 0, 0);
            context.fillStyle = '#fffefb';
            context.fillRect(0, 0, viewport.width, viewport.height);

            renderTask = page.render({ 
              canvasContext: context, 
              viewport: viewport,
              intent: 'display' 
            });
            await renderTask.promise;
          }
        }

        if (isCancelled) return;

        // 2. TEXT LAYER RENDERING (Strictly managed to prevent duplicates)
        if (textLayerRef.current) {
          const textContent = await page.getTextContent();
          if (isCancelled) return;

          // Clear existing content immediately before starting new render task
          textLayerRef.current.innerHTML = '';
          textLayerRef.current.style.setProperty('--scale-factor', viewport.scale.toString());
          
          textTask = pdfjsLib.renderTextLayer({
            textContentSource: textContent,
            container: textLayerRef.current,
            viewport: viewport,
            enhanceTextSelection: true 
          });

          await textTask.promise;
          
          // Secondary guard: If task was cancelled during the await, clear again
          if (isCancelled) {
             textLayerRef.current.innerHTML = '';
          }
        }

        if (!isCancelled) setIsRendered(true);
      } catch (err: any) {
        if (err.name !== 'RenderingCancelledException') {
          console.error(`Render error ${pageNumber}:`, err);
        }
      }
    };

    setIsRendered(false);
    performRender();

    return () => {
      isCancelled = true;
      if (renderTask) renderTask.cancel();
      if (textTask) textTask.cancel();
      // Ensure we leave no ghost text elements on unmount or re-render
      if (textLayerRef.current) textLayerRef.current.innerHTML = '';
    };
  }, [isVisible, pageSize, pdfDoc, pageNumber, zoom]);

  const width = pageSize ? Math.round(pageSize.width * zoom) : 800;
  const height = pageSize ? Math.round(pageSize.height * zoom) : 1100;

  return (
    <div 
      ref={containerRef}
      className="page-container relative shadow-[var(--page-shadow)] ink-fade"
      style={{ 
        width: `${width}px`, 
        height: `${height}px`
      }}
    >
      <canvas 
        ref={canvasRef} 
        className={`absolute inset-0 ${isRendered ? 'opacity-100' : 'opacity-0'}`}
        style={{ 
          pointerEvents: 'none',
          imageRendering: 'crisp-edges' 
        }}
      />
      
      <div 
        ref={textLayerRef}
        className="textLayer absolute inset-0 z-10"
      />
      
      {!isRendered && isVisible && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#fffefb] z-20">
           <div className="w-6 h-6 border-2 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
        </div>
      )}
      <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-black/[0.015] to-transparent pointer-events-none z-30" />
    </div>
  );
};

export default PageRenderer;
