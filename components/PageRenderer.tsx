import React, { useEffect, useRef, useState, useLayoutEffect } from 'react';
import * as pdfjs from 'pdfjs-dist';

const pdfjsLib = (pdfjs as any).default || pdfjs;

interface PageRendererProps {
  pdfDoc: any;
  pageNumber: number;
  zoom: number;
  isDarkMode?: boolean;
}

const PageRenderer: React.FC<PageRendererProps> = ({ pdfDoc, pageNumber, zoom, isDarkMode }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  
  const [pageSize, setPageSize] = useState<{ width: number; height: number } | null>(null);
  const [isRendered, setIsRendered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Intersection Observer for efficient rendering (lazy loading)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { 
        if (entry.isIntersecting) setIsVisible(true); 
      },
      { rootMargin: '1500px 0px' } // Pre-load pages within viewport range
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // TTS Highlight Logic
  useEffect(() => {
    const handleHighlight = (e: any) => {
      if (!textLayerRef.current) return;
      const { text, clear } = e.detail;
      const spans = textLayerRef.current.querySelectorAll('span');
      spans.forEach(span => span.classList.remove('highlight-active'));
      if (clear || !text) return;

      const cleanText = text.toLowerCase().trim();
      spans.forEach(span => {
        const spanText = span.textContent?.toLowerCase().trim();
        if (spanText && cleanText.includes(spanText) && spanText.length > 3) {
          span.classList.add('highlight-active');
        }
      });
    };
    window.addEventListener('readai-highlight', handleHighlight);
    return () => window.removeEventListener('readai-highlight', handleHighlight);
  }, []);

  useEffect(() => {
    const fetchSize = async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        const viewport = page.getViewport({ scale: 1.0 });
        setPageSize({ width: viewport.width, height: viewport.height });
      } catch (err) { console.error(err); }
    };
    fetchSize();
  }, [pdfDoc, pageNumber]);

  useLayoutEffect(() => {
    // Quickly hide content during zoom to avoid blurry transitions
    setIsRendered(false);
  }, [zoom]);

  useEffect(() => {
    if (!isVisible || !pageSize) return;

    let isCancelled = false;
    let renderTask: any = null;
    let textTask: any = null;

    const performRender = async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (isCancelled) return;

        // High quality rendering with proper DPR for sharp text at any zoom
        const dpr = window.devicePixelRatio || 1;
        const renderViewport = page.getViewport({ scale: zoom * dpr });
        const cssViewport = page.getViewport({ scale: zoom });
        
        const canvas = canvasRef.current;
        if (canvas) {
          const context = canvas.getContext('2d', { alpha: false, desynchronized: true });
          if (context) {
            canvas.width = Math.ceil(renderViewport.width);
            canvas.height = Math.ceil(renderViewport.height);
            canvas.style.width = `${cssViewport.width}px`;
            canvas.style.height = `${cssViewport.height}px`;
            
            context.fillStyle = isDarkMode ? '#0f172a' : '#ffffff';
            context.fillRect(0, 0, canvas.width, canvas.height);
            
            renderTask = page.render({ canvasContext: context, viewport: renderViewport });
            await renderTask.promise;
          }
        }

        if (isCancelled) return;

        if (textLayerRef.current) {
          const textContent = await page.getTextContent();
          if (isCancelled) return;
          textLayerRef.current.innerHTML = '';
          textLayerRef.current.style.setProperty('--scale-factor', zoom.toString());
          
          textTask = pdfjsLib.renderTextLayer({
            textContentSource: textContent,
            container: textLayerRef.current,
            viewport: cssViewport,
            enhanceTextSelection: true 
          });
          await textTask.promise;
        }

        if (!isCancelled) setIsRendered(true);
      } catch (err) { 
        if (err.name !== 'RenderingCancelledException') console.error(err); 
      }
    };

    performRender();
    return () => { 
      isCancelled = true; 
      renderTask?.cancel(); 
      textTask?.cancel(); 
    };
  }, [isVisible, pageSize, pdfDoc, pageNumber, zoom]);

  const width = pageSize ? Math.round(pageSize.width * zoom) : 800;
  const height = pageSize ? Math.round(pageSize.height * zoom) : 1100;

  return (
    <div 
      ref={containerRef} 
      className={`page-container relative bg-white dark:bg-slate-900 rounded-xl shadow-[0_25px_70px_-15px_rgba(0,0,0,0.12)] ring-1 ring-slate-200/50 dark:ring-slate-700/50 transition-all duration-300 hover:shadow-[0_30px_90px_-15px_rgba(59,130,246,0.15)] overflow-hidden`} 
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      <div className={`pdf-canvas-wrapper absolute inset-0 transition-opacity duration-300 ${isRendered ? 'opacity-100' : 'opacity-0'} z-0`}>
        <canvas 
          ref={canvasRef} 
          className="absolute inset-0 rounded-xl" 
        />
      </div>
      
      <div 
        ref={textLayerRef} 
        className="textLayer absolute inset-0 z-10" 
      />
      
      {!isRendered && isVisible && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-50/50 dark:bg-slate-900/50 rounded-xl z-20">
           <div className="w-8 h-8 border-2 border-slate-200 border-t-blue-500 rounded-full animate-spin"></div>
        </div>
      )}
    </div>
  );
};

export default PageRenderer;
