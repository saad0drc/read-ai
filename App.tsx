
import React, { useState, useCallback, useRef, useEffect } from 'react';
import * as pdfjs from 'pdfjs-dist';
import PageRenderer from './components/PageRenderer';
import ThumbnailItem from './components/ThumbnailItem';

const pdfjsLib = (pdfjs as any).default || pdfjs;
const PDF_JS_VERSION = '3.11.174';

const definitionCache = new Map<string, any>();

const App: React.FC = () => {
  const [pdfDoc, setPdfDoc] = useState<any | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [zoom, setZoom] = useState<number>(1.3);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [definition, setDefinition] = useState<any | null>(null);
  const [popupPos, setPopupPos] = useState<{ x: number, y: number, placement: 'top' | 'bottom' } | null>(null);
  const [isDefining, setIsDefining] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    try {
      if (pdfjsLib && pdfjsLib.GlobalWorkerOptions) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDF_JS_VERSION}/pdf.worker.min.js`;
      }
    } catch (err) {
      console.warn('Worker init warning:', err);
    }
  }, []);

  const onFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsLoading(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      setPdfDoc(pdf);
      setNumPages(pdf.numPages);
      setCurrentPage(1);
    } catch (error: any) {
      console.error('Error loading PDF:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  const scrollToPage = useCallback((pageNumber: number) => {
    const target = pageRefs.current[pageNumber - 1];
    if (target && containerRef.current) {
      target.scrollIntoView({ behavior: 'auto', block: 'start' });
      setCurrentPage(pageNumber);
    }
  }, []);

  const handleTextSelection = useCallback(async () => {
    const selection = window.getSelection();
    const text = selection?.toString().trim();

    if (text && text.length > 0 && text.split(/\s+/).length <= 4) {
      const range = selection?.getRangeAt(0);
      const rects = range?.getClientRects();
      
      if (rects && rects.length > 0) {
        const rect = rects[0];
        const popupWidth = 300;
        const popupEstHeight = 280; // Estimated height of dictionary popup
        const screenMargin = 24;

        let placement: 'top' | 'bottom' = 'top';
        let y = Math.round(rect.top - 16);

        // Vertical overflow check
        if (rect.top < popupEstHeight + screenMargin) {
          placement = 'bottom';
          y = Math.round(rect.bottom + 16);
        }

        let x = Math.round(rect.left + rect.width / 2);
        const halfWidth = popupWidth / 2;
        
        // Horizontal boundary check (Right and Left)
        if (x + halfWidth > window.innerWidth - screenMargin) {
          x = window.innerWidth - halfWidth - screenMargin;
        } else if (x - halfWidth < screenMargin) {
          x = halfWidth + screenMargin;
        }

        setSelectedWord(text);
        setPopupPos({ x, y, placement });
        setDefinition(null);
        setAudioUrl(null);

        const cacheKey = text.toLowerCase();
        if (definitionCache.has(cacheKey)) {
          const cached = definitionCache.get(cacheKey);
          setDefinition(cached.data);
          setAudioUrl(cached.audio);
          setIsDefining(false);
          return;
        }

        setIsDefining(true);

        try {
          const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cacheKey)}`);
          if (!res.ok) throw new Error("Word not found");
          
          const data = await res.json();
          const entry = data[0];
          
          const result = {
            word: entry.word,
            phonetic: entry.phonetic || (entry.phonetics?.[0]?.text) || "",
            partOfSpeech: entry.meanings?.[0]?.partOfSpeech || "n/a",
            definition: entry.meanings?.[0]?.definitions?.[0]?.definition || "Definition not found in archives.",
            synonyms: entry.meanings?.[0]?.synonyms || []
          };

          const audio = entry.phonetics?.find((p: any) => p.audio)?.audio || null;
          
          definitionCache.set(cacheKey, { data: result, audio });
          
          if (window.getSelection()?.toString().trim().toLowerCase() === cacheKey) {
            setDefinition(result);
            setAudioUrl(audio);
          }
        } catch (err) {
          console.error("Dictionary API failed", err);
          setDefinition({
            word: text,
            phonetic: "error",
            partOfSpeech: "none",
            definition: "The archives are currently unreachable or the word is not indexed.",
            synonyms: []
          });
        } finally {
          setIsDefining(false);
        }
      }
    }
  }, []);

  const clearSelection = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (!target.closest('.dictionary-popup') && !window.getSelection()?.toString()) {
      setSelectedWord(null);
      setDefinition(null);
      setPopupPos(null);
      setAudioUrl(null);
    }
  }, []);

  const playPronunciation = useCallback(() => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play().catch(e => console.error("Audio playback failed", e));
    } else if (selectedWord) {
      const utterance = new SpeechSynthesisUtterance(selectedWord);
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  }, [audioUrl, selectedWord]);

  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const children = Array.from(container.children) as HTMLDivElement[];
    let currentInView = 1;
    let maxVisibleArea = 0;
    children.forEach((child, index) => {
      if (child.classList.contains('page-container-wrapper')) {
        const rect = child.getBoundingClientRect();
        const area = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 72)) * 
                     Math.max(0, Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 72));
        if (area > maxVisibleArea) {
          maxVisibleArea = area;
          currentInView = index + 1;
        }
      }
    });
    if (currentInView !== currentPage && maxVisibleArea > 0) setCurrentPage(currentInView);
  }, [currentPage]);

  if (!pdfDoc) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#f0ede5] p-6">
        <div className="max-w-md w-full text-center">
          <div className="flex items-center justify-center gap-3 mb-10 opacity-80">
            <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center text-white shadow-xl">
              <i className="fas fa-book-open"></i>
            </div>
            <span className="text-2xl font-black tracking-tighter text-slate-900">READAI</span>
          </div>
          <div className="bg-[#fffefb] border border-slate-200/60 rounded-[40px] p-16 shadow-2xl">
            <label className="cursor-pointer block group">
              <div className="w-24 h-24 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-8 transition-all group-hover:scale-110 group-hover:bg-slate-900 group-hover:text-white">
                <i className="fas fa-feather-alt text-3xl"></i>
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">Open a work</h3>
              <p className="text-slate-400 mb-10 text-sm font-medium">PDFs are processed with high-fidelity serif rendering.</p>
              <div className="bg-slate-900 hover:bg-black text-white px-10 py-4 rounded-full font-bold text-sm inline-block shadow-lg transition-all active:scale-95">
                Upload Document
              </div>
              <input type="file" accept=".pdf" onChange={onFileChange} className="hidden" />
            </label>
          </div>
          {isLoading && <div className="mt-12 text-slate-400 font-black tracking-widest text-[10px] uppercase animate-pulse">Typesetting...</div>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#f0ede5]">
      <header className="h-[72px] bg-white/80 backdrop-blur-md flex items-center px-8 justify-between z-50 border-b border-slate-200/40 shadow-sm">
        <div className="flex items-center gap-10">
          <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setPdfDoc(null)}>
            <div className="w-8 h-8 bg-slate-900 rounded flex items-center justify-center text-white text-xs transition-transform group-hover:rotate-6">
              <i className="fas fa-book-open"></i>
            </div>
            <span className="text-xl font-black tracking-tighter text-slate-900">READAI</span>
          </div>
          <button className="text-slate-400 hover:text-slate-900 text-sm font-bold flex items-center gap-2 transition-all">
             <i className="fas fa-cloud-download-alt"></i> Save Copy
          </button>
        </div>

        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3 bg-slate-100/50 rounded-full px-4 py-1.5 border border-slate-200/30">
            <button onClick={() => setZoom(z => Math.max(z - 0.1, 0.5))} className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-white text-slate-400 hover:text-slate-900 transition-all"><i className="fas fa-minus text-[10px]"></i></button>
            <span className="text-[11px] font-black text-slate-900 w-12 text-center">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom(z => Math.min(z + 0.1, 4))} className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-white text-slate-400 hover:text-slate-900 transition-all"><i className="fas fa-plus text-[10px]"></i></button>
          </div>
          <button onClick={toggleFullScreen} className="text-slate-300 hover:text-slate-900 transition-colors">
            <i className="fas fa-expand-alt text-lg"></i>
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className={`flex flex-col border-r border-slate-200/40 bg-white/40 transition-all duration-500 z-40 ${isSidebarOpen ? 'w-[180px]' : 'w-[0px] opacity-0'}`}>
          <div className="flex-1 overflow-y-auto py-8">
            {Array.from({ length: numPages }, (_, i) => (
              <ThumbnailItem key={i} pdfDoc={pdfDoc} pageNumber={i + 1} isActive={currentPage === i + 1} onClick={scrollToPage} />
            ))}
          </div>
          <div className="p-6">
             <div className="bg-slate-900 text-white rounded-2xl py-4 flex flex-col items-center shadow-xl">
                <span className="text-xs font-black tracking-tighter opacity-50 mb-1">PAGE</span>
                <span className="text-xl font-black leading-none">{currentPage}</span>
                <div className="w-8 h-[2px] bg-white/10 my-3"></div>
                <span className="text-xs font-bold opacity-30">{numPages}</span>
             </div>
          </div>
        </aside>

        <main className="flex-1 overflow-hidden flex flex-col relative" onMouseDown={clearSelection}>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
            className="absolute left-6 top-6 z-50 w-10 h-10 bg-white shadow-xl rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 hover:scale-110 transition-all"
          >
            <i className={`fas ${isSidebarOpen ? 'fa-chevron-left' : 'fa-list-ul'}`}></i>
          </button>

          <div 
            ref={containerRef} 
            onScroll={handleScroll} 
            onMouseUp={handleTextSelection}
            className="flex-1 overflow-y-auto py-20 px-10 flex flex-col items-center gap-20 scroll-smooth"
          >
            {Array.from({ length: numPages }, (_, i) => (
              <div key={i + 1} ref={el => { pageRefs.current[i] = el; }} className="page-container-wrapper flex-shrink-0">
                <PageRenderer pdfDoc={pdfDoc} pageNumber={i + 1} zoom={zoom} />
              </div>
            ))}
            <div className="h-[40vh] w-full flex-shrink-0" />
          </div>

          {/* Dictionary Popup - Dynamic Positioning */}
          {selectedWord && popupPos && (
            <div 
              className={`dictionary-popup fixed z-[100] bg-white rounded-[24px] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.25)] border border-slate-200/50 w-[300px] pop-in transform -translate-x-1/2 ${popupPos.placement === 'top' ? '-translate-y-full' : ''}`}
              style={{ 
                left: `${popupPos.x}px`, 
                top: `${popupPos.y}px`
              }}
              onMouseUp={(e) => e.stopPropagation()}
            >
              <div className="p-7 relative antialiased">
                <button onClick={() => {setSelectedWord(null); setPopupPos(null);}} className="absolute top-6 right-6 text-slate-200 hover:text-slate-500 transition-colors">
                  <i className="fas fa-times text-lg"></i>
                </button>
                
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-3xl dictionary-title italic truncate max-w-[200px]">
                    {definition?.word || selectedWord}
                  </span>
                  <button onClick={playPronunciation} className="w-8 h-8 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-900 hover:text-white transition-all">
                    <i className="fas fa-volume-up text-xs"></i>
                  </button>
                </div>
                {!isDefining && definition?.phonetic && <span className="text-[11px] dictionary-phonetic uppercase mb-5 block">{definition?.phonetic}</span>}

                {isDefining ? (
                  <div className="py-5 space-y-3">
                    <div className="h-3 bg-slate-100 rounded-full w-full animate-pulse"></div>
                    <div className="h-3 bg-slate-100 rounded-full w-4/5 animate-pulse"></div>
                    <div className="h-3 bg-slate-100 rounded-full w-2/3 animate-pulse"></div>
                  </div>
                ) : (
                  <>
                    <div className="mb-5">
                      <div className="inline-block px-3 py-1 bg-slate-100 rounded-full text-[8px] font-black uppercase text-slate-600 mb-3 tracking-[0.2em]">{definition?.partOfSpeech}</div>
                      <div className="definition-text">
                        {definition?.definition || "Analyzing literary context..."}
                      </div>
                    </div>

                    {definition?.synonyms?.length > 0 && (
                      <div className="pt-4 border-t border-slate-100/80">
                        <div className="text-[9px] font-black uppercase text-slate-300 mb-2 tracking-[0.3em]">Affinity</div>
                        <div className="flex flex-wrap gap-1.5">
                          {definition?.synonyms?.slice(0, 3).map((syn: string, i: number) => (
                            <span key={i} className="text-slate-900 text-[11px] font-bold bg-slate-50 px-3 py-1 rounded-md hover:bg-slate-900 hover:text-white transition-all cursor-pointer">
                              {syn}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-8 flex items-center justify-between">
                      <a href={`https://www.google.com/search?q=etymology+${selectedWord}`} target="_blank" className="text-slate-400 text-[9px] font-black uppercase tracking-[0.25em] hover:text-slate-900 transition-colors">Etymology »</a>
                      <span className="text-[8px] text-slate-200 uppercase tracking-[0.45em] font-black">LITERARY AI</span>
                    </div>
                  </>
                )}
              </div>
              {/* Intelligent Tail Placement */}
              <div 
                className={`absolute left-1/2 -translate-x-1/2 w-4 h-4 bg-white border border-slate-200/50 rotate-45 ${popupPos.placement === 'top' ? '-bottom-2 border-t-0 border-l-0 shadow-[5px_5px_15px_-5px_rgba(0,0,0,0.05)]' : '-top-2 border-b-0 border-r-0 shadow-[-5px_-5px_15px_-5px_rgba(0,0,0,0.05)]'}`}
              ></div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
