import React, { useEffect, useRef, useState } from 'react';
import { Crop, Image as ImageIcon, Upload, X } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { SafeImage } from '../common/SafeImage';

type AspectOption = '16:9' | '4:3' | '3:4' | '1:1';

const ASPECT_MAP: Record<AspectOption, { w: number; h: number }> = {
  '16:9': { w: 960, h: 540 },
  '4:3': { w: 800, h: 600 },
  '3:4': { w: 600, h: 800 },
  '1:1': { w: 640, h: 640 },
};

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (newUrl: string) => void;
  defaultAspect?: AspectOption;
  disabled?: boolean;
}

/**
 * Full-featured Admin image selector with:
 * - Current preview
 * - Pick from existing Media Library
 * - Local file upload + interactive HTML5 Canvas Cropper (aspect ratio, zoom, X/Y offset)
 * - Automatic persistence to Media Library (compressed JPEG so localStorage stays lightweight)
 */
export function ImageField({
  label,
  value,
  onChange,
  defaultAspect = '16:9',
  disabled = false,
}: ImageFieldProps) {
  const { data, updateData } = useSite();
  const [modalOpen, setModalOpen] = useState(false);
  const [tab, setTab] = useState<'library' | 'crop'>('library');
  const [rawSrc, setRawSrc] = useState<string | null>(null);
  const [filename, setFilename] = useState('image-recadree.jpg');
  const [aspect, setAspect] = useState<AspectOption>(defaultAspect);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadedImgRef = useRef<HTMLImageElement | null>(null);

  const openCropForUrl = (url: string, name: string) => {
    setRawSrc(url);
    setFilename(name);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setTab('crop');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        openCropForUrl(reader.result, file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  // Draw live crop preview onto canvas
  useEffect(() => {
    if (!rawSrc || tab !== 'crop') return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImgRef.current = img;
      drawCanvas(img);
    };
    img.src = rawSrc;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawSrc, tab]);

  const drawCanvas = (img: HTMLImageElement) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { w, h } = ASPECT_MAP[aspect];
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0B1D3A';
    ctx.fillRect(0, 0, w, h);

    const baseScale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const scale = baseScale * zoom;
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const maxShiftX = Math.max(0, (drawW - w) / 2);
    const maxShiftY = Math.max(0, (drawH - h) / 2);
    const dx = (w - drawW) / 2 + (offsetX / 100) * maxShiftX;
    const dy = (h - drawH) / 2 + (offsetY / 100) * maxShiftY;

    ctx.drawImage(img, dx, dy, drawW, drawH);
  };

  useEffect(() => {
    if (loadedImgRef.current && tab === 'crop') {
      drawCanvas(loadedImgRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aspect, zoom, offsetX, offsetY]);

  const handleSaveCropped = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    await updateData((prev) => ({
      ...prev,
      media: [
        {
          id: `media-${Date.now()}`,
          url: dataUrl,
          filename: filename.replace(/\.[^.]+$/, '') + `-${aspect.replace(':', 'x')}.jpg`,
          alt: { fr: label, en: label },
          uploadedAt: new Date().toISOString().slice(0, 10),
          dimensions: aspect,
        },
        ...prev.media,
      ],
    }));
    onChange(dataUrl);
    setModalOpen(false);
  };

  return (
    <div className="space-y-2">
      <div className="text-xs font-semibold text-stone-700">{label}</div>
      <div className="flex flex-col sm:flex-row items-start gap-4 p-3 bg-white border border-stone-200">
        <div className="w-40 aspect-[16/10] bg-stone-100 border border-stone-200 overflow-hidden shrink-0">
          <SafeImage src={value} alt={label} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 min-w-0 space-y-2 w-full">
          <input
            type="text"
            disabled={disabled}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="URL ou image de la médiathèque"
            className="w-full px-2.5 py-1.5 text-xs font-mono-tabular bg-stone-50 border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={disabled}
              onClick={() => {
                setTab('library');
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] disabled:opacity-50 cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Médiathèque / Importer</span>
            </button>
            {value && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => {
                  openCropForUrl(value, 'image-recadree.jpg');
                  setModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-stone-300 text-stone-700 hover:border-[var(--color-primary)] disabled:opacity-50 cursor-pointer"
              >
                <Crop className="w-3.5 h-3.5" />
                <span>Recadrer</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Modal Picker + Canvas Cropper */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 p-4 flex items-center justify-center">
          <div className="bg-white border border-stone-300 shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <h3 className="font-serif text-lg font-semibold text-[var(--color-primary)]">
                  Gestion d’image & Recadrage
                </h3>
                <div className="flex items-center gap-1 p-0.5 bg-stone-100 border border-stone-200">
                  <button
                    type="button"
                    onClick={() => setTab('library')}
                    className={`px-3 py-1 text-xs font-medium cursor-pointer ${
                      tab === 'library' ? 'bg-[var(--color-primary)] text-white' : 'text-stone-600'
                    }`}
                  >
                    Médiathèque ({data.media.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('crop')}
                    className={`px-3 py-1 text-xs font-medium cursor-pointer ${
                      tab === 'crop' ? 'bg-[var(--color-primary)] text-white' : 'text-stone-600'
                    }`}
                  >
                    Importer & Recadrer
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-stone-500 hover:text-[var(--color-primary)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              {tab === 'library' ? (
                <div className="space-y-4">
                  <label className="flex items-center justify-center gap-2 p-4 border border-dashed border-stone-400 bg-stone-50 hover:bg-stone-100 cursor-pointer text-xs font-medium text-stone-700">
                    <Upload className="w-4 h-4 text-[var(--color-accent-dark)]" />
                    <span>Téléverser une image depuis votre ordinateur (recadrage inclus)</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="sr-only"
                    />
                  </label>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {data.media.map((item) => (
                      <div
                        key={item.id}
                        className="border border-stone-200 bg-stone-50 overflow-hidden flex flex-col"
                      >
                        <div className="aspect-[4/3] bg-stone-200 overflow-hidden">
                          <SafeImage
                            src={item.url}
                            alt={item.alt.fr}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-2.5 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-stone-600 truncate">
                            {item.filename}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => openCropForUrl(item.url, item.filename)}
                              className="px-2 py-1 text-[11px] border border-stone-300 bg-white hover:border-[var(--color-primary)] cursor-pointer"
                            >
                              Recadrer
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onChange(item.url);
                                setModalOpen(false);
                              }}
                              className="px-2 py-1 text-[11px] font-medium bg-[var(--color-primary)] text-white cursor-pointer"
                            >
                              Choisir
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-stone-300 bg-stone-50 hover:bg-stone-100 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Choisir un fichier local</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="sr-only"
                      />
                    </label>
                    <div className="flex items-center gap-1">
                      {(['16:9', '4:3', '3:4', '1:1'] as AspectOption[]).map((ratio) => (
                        <button
                          key={ratio}
                          type="button"
                          onClick={() => setAspect(ratio)}
                          className={`px-2.5 py-1 text-xs font-mono-tabular border cursor-pointer ${
                            aspect === ratio
                              ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]'
                              : 'bg-white text-stone-700 border-stone-300'
                          }`}
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                  </div>

                  {rawSrc ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      <div className="lg:col-span-8 bg-stone-900 p-3 flex items-center justify-center">
                        <canvas
                          ref={canvasRef}
                          className="max-w-full max-h-[380px] object-contain border border-white/20"
                        />
                      </div>
                      <div className="lg:col-span-4 space-y-4 text-xs">
                        <div>
                          <label className="flex justify-between font-medium text-stone-700 mb-1">
                            <span>Zoom</span>
                            <span className="font-mono-tabular">{Math.round(zoom * 100)}%</span>
                          </label>
                          <input
                            type="range"
                            min={1}
                            max={2.5}
                            step={0.05}
                            value={zoom}
                            onChange={(e) => setZoom(Number(e.target.value))}
                            className="w-full"
                          />
                        </div>
                        <div>
                          <label className="flex justify-between font-medium text-stone-700 mb-1">
                            <span>Décalage horizontal</span>
                            <span className="font-mono-tabular">{offsetX}%</span>
                          </label>
                          <input
                            type="range"
                            min={-100}
                            max={100}
                            value={offsetX}
                            onChange={(e) => setOffsetX(Number(e.target.value))}
                            className="w-full"
                          />
                        </div>
                        <div>
                          <label className="flex justify-between font-medium text-stone-700 mb-1">
                            <span>Décalage vertical</span>
                            <span className="font-mono-tabular">{offsetY}%</span>
                          </label>
                          <input
                            type="range"
                            min={-100}
                            max={100}
                            value={offsetY}
                            onChange={(e) => setOffsetY(Number(e.target.value))}
                            className="w-full"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleSaveCropped}
                          className="w-full py-2.5 px-4 text-xs font-semibold bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] cursor-pointer"
                        >
                          Appliquer & Ajouter à la médiathèque
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="py-16 text-center text-sm text-stone-500 border border-dashed border-stone-300">
                      Sélectionnez un fichier local ci-dessus ou choisissez une image de la médiathèque à recadrer.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
