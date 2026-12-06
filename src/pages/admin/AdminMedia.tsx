import React, { useState } from 'react';
import { Check, Copy, Trash2, Upload } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { SafeImage } from '../../components/common/SafeImage';
import { LocalizedInput } from '../../components/admin/LocalizedInput';

export default function AdminMedia() {
  const { data, updateData, uploadMediaFile } = useSite();
  const [selectedId, setSelectedId] = useState<string | null>(data.media[0]?.id ?? null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const selected = data.media.find((m) => m.id === selectedId) || null;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadError(null);
    try {
      for (const file of Array.from(files)) {
        const cleanLabel = file.name.replace(/\.[^.]+$/, '');
        const uploaded = await uploadMediaFile(file, { fr: cleanLabel, en: cleanLabel });
        setSelectedId(uploaded.id);
      }
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Impossible de téléverser cette image (formats acceptés : JPEG, PNG, WebP, max 5 Mo).'
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleCopy = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDelete = async (id: string) => {
    const res = await updateData((prev) => ({
      ...prev,
      media: prev.media.filter((m) => m.id !== id),
    }));
    if (res.ok && selectedId === id) setSelectedId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-stone-200">
        <div>
          <p className="text-xs text-stone-500">Administration / Médiathèque</p>
          <h1 className="font-serif text-3xl font-semibold text-[var(--color-primary)] mt-1">
            Médiathèque ({data.media.length})
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Formats acceptés : JPEG, PNG, WebP (5 Mo max, redimensionnés automatiquement en WebP ≤ 1920 px).
          </p>
        </div>
        <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] cursor-pointer whitespace-nowrap">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'Téléversement...' : 'Téléverser des images'}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={uploading}
            onChange={handleUpload}
            className="sr-only"
          />
        </label>
      </div>

      {uploadError && (
        <div
          role="alert"
          className="p-4 bg-red-50 border border-red-200 text-xs text-red-800 flex items-center justify-between gap-3"
        >
          <span>{uploadError}</span>
          <button
            type="button"
            onClick={() => setUploadError(null)}
            className="underline cursor-pointer shrink-0"
          >
            Fermer
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Grid */}
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-4">
          {data.media.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`text-left bg-white border overflow-hidden cursor-pointer transition-colors ${
                selectedId === item.id
                  ? 'border-[var(--color-primary)] ring-1 ring-[var(--color-primary)]'
                  : 'border-stone-200 hover:border-stone-400'
              }`}
            >
              <div className="aspect-[4/3] bg-stone-100 overflow-hidden">
                <SafeImage
                  src={item.url}
                  alt={item.alt.fr}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-2.5">
                <div className="text-xs font-medium text-stone-800 truncate">{item.filename}</div>
                <div className="text-[11px] font-mono-tabular text-stone-500 mt-0.5">
                  {item.dimensions || 'Image'} · {item.uploadedAt}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Inspector */}
        <div className="lg:col-span-4 bg-white border border-stone-200 p-5 sticky top-6">
          {selected ? (
            <div className="space-y-4">
              <div className="aspect-[4/3] bg-stone-100 border border-stone-200 overflow-hidden">
                <SafeImage
                  src={selected.url}
                  alt={selected.alt.fr}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="text-sm font-semibold text-[var(--color-primary)] break-all">
                  {selected.filename}
                </div>
                <div className="text-xs font-mono-tabular text-stone-500 mt-0.5">
                  {selected.dimensions || 'Image'} · Ajoutée le {selected.uploadedAt}
                </div>
              </div>

              <LocalizedInput
                label="Texte alternatif (Accessibilité & SEO)"
                value={selected.alt}
                onChange={(alt) =>
                  updateData((prev) => ({
                    ...prev,
                    media: prev.media.map((m) => (m.id === selected.id ? { ...m, alt } : m)),
                  }))
                }
              />

              <div className="flex items-center justify-between pt-3 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => handleCopy(selected.id, selected.url)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-primary)] hover:underline cursor-pointer"
                >
                  {copiedId === selected.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      <span>URL copiée</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copier l’URL</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(selected.id)}
                  className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Supprimer</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-stone-500">
              Sélectionnez un média pour modifier son texte alternatif.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
