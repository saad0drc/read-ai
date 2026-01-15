
import React, { useEffect, useRef, useState } from 'react';

interface ThumbnailItemProps {
  pdfDoc: any;
  pageNumber: number;
  isActive: boolean;
  onClick: (page: number) => void;
}

const ThumbnailItem: React.FC<ThumbnailItemProps> = ({ pdfDoc, pageNumber, isActive, onClick }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { rootMargin: '200px' }
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible || !pdfDoc) return;

    const renderThumbnail = async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        const viewport = page.getViewport({ scale: 0.2 });
        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext('2d');
        if (context) {
          canvas.height = viewport.height;
          canvas.width = viewport.width;
          await page.render({ canvasContext: context, viewport }).promise;
        }
      } catch (err) {
        console.error("Thumbnail render error", err);
      }
    };

    renderThumbnail();
  }, [isVisible, pdfDoc, pageNumber]);

  return (
    <div 
      ref={containerRef}
      onClick={() => onClick(pageNumber)}
      className={`group flex flex-col items-center gap-2 p-2 cursor-pointer transition-all ${isActive ? 'bg-blue-50' : 'hover:bg-slate-50'}`}
    >
      <div className="relative">
        <div className={`border-2 transition-all ${isActive ? 'border-blue-600 shadow-md scale-105' : 'border-transparent shadow-sm group-hover:border-slate-300'}`}>
          <canvas ref={canvasRef} className="block w-24 bg-white" />
        </div>
        <div className={`absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shadow-sm ${isActive ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
          {pageNumber}
        </div>
      </div>
    </div>
  );
};

export default ThumbnailItem;
