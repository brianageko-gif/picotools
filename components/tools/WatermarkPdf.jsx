'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';

let pdfjsPromise = null;

async function getPdfJs() {
  if (typeof window === 'undefined') {
    throw new Error('PDF processing is only available in the browser.');
  }
  if (!pdfjsPromise) {
    pdfjsPromise = import('pdfjs-dist/webpack.mjs').then((mod) => {
      const pdfjs = mod?.default || mod;
      if (pdfjs?.GlobalWorkerOptions) {
        pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      }
      return pdfjs;
    });
  }
  return pdfjsPromise;
}

function formatBytes(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

function sanitizeOutputName(raw, fallback = 'watermarked-pdf') {
  const cleaned = (raw || fallback)
    .trim()
    .replace(/\.pdf$/i, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${cleaned || fallback}.pdf`;
}

function uint8ToBase64(bytes) {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, chunk);
  }
  return btoa(binary);
}

function Spinner({ className = 'h-4 w-4' }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

const PRESETS = ['CONFIDENTIAL', 'DRAFT', 'SAMPLE', 'COPY'];

const LETTER_STYLES = {
  normal: {
    label: 'As Typed',
    letterSpacing: '0em',
    fontVariant: 'normal',
    whiteSpace: 'pre',
    transformText: (s) => s,
  },
  uppercase: {
    label: 'ALL CAPS',
    letterSpacing: '0.04em',
    fontVariant: 'normal',
    whiteSpace: 'pre',
    transformText: (s) => s.toUpperCase(),
  },
  title: {
    label: 'Title Case',
    letterSpacing: '0.02em',
    fontVariant: 'normal',
    whiteSpace: 'pre',
    transformText: (s) =>
      s.replace(/([^\s]+)/g, (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()),
  },
  smallcaps: {
    label: 'Small Caps',
    letterSpacing: '0.12em',
    fontVariant: 'small-caps',
    whiteSpace: 'pre',
    transformText: (s) => s.toUpperCase(),
  },
  spaced: {
    label: 'WIDE SPACED',
    letterSpacing: '0.24em',
    fontVariant: 'normal',
    whiteSpace: 'pre',
    transformText: (s) => s.toUpperCase().split('').join(' '),
  },
};

const FONT_OPTIONS = {
  helveticaBold: {
    label: 'Sans Bold',
    pdfFont: StandardFonts.HelveticaBold,
    cssFamily: 'Helvetica, Arial, sans-serif',
    cssWeight: 700,
  },
  helvetica: {
    label: 'Sans Regular',
    pdfFont: StandardFonts.Helvetica,
    cssFamily: 'Helvetica, Arial, sans-serif',
    cssWeight: 400,
  },
  timesBold: {
    label: 'Serif Bold',
    pdfFont: StandardFonts.TimesRomanBold,
    cssFamily: '"Times New Roman", Times, Georgia, serif',
    cssWeight: 700,
  },
  times: {
    label: 'Serif Regular',
    pdfFont: StandardFonts.TimesRoman,
    cssFamily: '"Times New Roman", Times, Georgia, serif',
    cssWeight: 400,
  },
  courierBold: {
    label: 'Mono Bold',
    pdfFont: StandardFonts.CourierBold,
    cssFamily: '"Courier New", Courier, monospace',
    cssWeight: 700,
  },
};

const TILT_PRESETS = [
  { label: 'Flat 0°', val: 0 },
  { label: 'Tilt -35°', val: -35 },
  { label: 'Tilt +35°', val: 35 },
  { label: 'Vertical -90°', val: -90 },
];

async function inspectPdf(file) {
  const buffer = await file.arrayBuffer();
  try {
    const pdfjs = await getPdfJs();
    const loadingTask = pdfjs.getDocument({ data: buffer.slice(0) });
    try {
      const doc = await loadingTask.promise;
      return { pageCount: doc.numPages, buffer };
    } finally {
      await loadingTask?.destroy?.().catch(() => {});
    }
  } catch {
    const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
    return { pageCount: pdfDoc.getPageCount(), buffer };
  }
}

export default function WatermarkPdf() {
  const fileInputRef = useRef(null);
  const activeUrlRef = useRef(null);

  const [fileInfo, setFileInfo] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [letterStyleKey, setLetterStyleKey] = useState('uppercase');
  const [fontKey, setFontKey] = useState('helveticaBold');
  const [angleDeg, setAngleDeg] = useState(-35);
  const [fontSize, setFontSize] = useState(42);
  const [opacity, setOpacity] = useState(0.22);
  const [outputName, setOutputName] = useState('watermarked-pdf');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const revokeResultUrl = useCallback(() => {
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current);
      activeUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      revokeResultUrl();
    };
  }, [revokeResultUrl]);

  const handleSelectFile = useCallback(
    async (file) => {
      if (!file) return;
      const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
      if (!isPdf) {
        setError('Please select a valid PDF file (.pdf).');
        return;
      }

      setError('');
      revokeResultUrl();
      setResult(null);
      setIsInspecting(true);

      try {
        const { pageCount, buffer } = await inspectPdf(file);
        const base = sanitizeOutputName(file.name, 'document').replace(/\.pdf$/i, '');
        setFileInfo({
          name: file.name,
          size: file.size,
          pageCount,
          buffer,
        });
        setOutputName(`${base}-watermarked`);
      } catch (err) {
        setError(err?.message || 'Unable to inspect this PDF.');
      } finally {
        setIsInspecting(false);
      }
    },
    [revokeResultUrl]
  );

  const activeLetterStyle = LETTER_STYLES[letterStyleKey] || LETTER_STYLES.normal;
  const activeFont = FONT_OPTIONS[fontKey] || FONT_OPTIONS.helveticaBold;
  const safeSize = Math.min(96, Math.max(16, Number(fontSize) || 42));
  const safeOpacity = Math.min(0.85, Math.max(0.05, Number(opacity) || 0.22));
  const safeAngle = Math.min(90, Math.max(-90, Number(angleDeg) || 0));

  const rawSourceText = watermarkText.length > 0 ? watermarkText : 'WATERMARK';
  const previewText = activeLetterStyle.transformText(rawSourceText);
  const previewFontSize = Math.max(12, Math.min(44, Math.round(safeSize * 0.58)));

  const handleApplyWatermark = async () => {
    if (!fileInfo?.buffer) {
      setError('Select a PDF file first.');
      return;
    }

    if (!watermarkText.trim()) {
      setError('Enter watermark text first.');
      return;
    }

    const finalText = activeLetterStyle.transformText(watermarkText);

    setError('');
    setIsApplying(true);
    revokeResultUrl();
    setResult(null);

    try {
      const pdfDoc = await PDFDocument.load(fileInfo.buffer.slice(0), {
        ignoreEncryption: true,
      });
      const font = await pdfDoc.embedFont(activeFont.pdfFont);
      const pages = pdfDoc.getPages();
      const totalPages = pages.length;

      const rad = (safeAngle * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);

      for (let idx = 0; idx < totalPages; idx += 1) {
        const page = pages[idx];
        const { width, height } = page.getSize();
        const textWidth = font.widthOfTextAtSize(finalText, safeSize);
        const textHeight = font.heightAtSize(safeSize);

        const cx = width / 2;
        const cy = height / 2;
        const halfW = textWidth / 2;
        const halfH = textHeight / 2;
        const x = cx - (halfW * cos - halfH * sin);
        const y = cy - (halfW * sin + halfH * cos);

        page.drawText(finalText, {
          x,
          y,
          size: safeSize,
          font,
          color: rgb(0.35, 0.38, 0.45),
          opacity: safeOpacity,
          rotate: degrees(safeAngle),
        });
      }

      const bytes = await pdfDoc.save();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const dataUrl = `data:application/pdf;base64,${uint8ToBase64(bytes)}`;
      activeUrlRef.current = url;

      setResult({
        url,
        dataUrl,
        filename: sanitizeOutputName(outputName),
        size: blob.size,
        totalPages,
        text: finalText.trim(),
      });
    } catch (err) {
      setError(err?.message || 'Failed to apply watermark to PDF.');
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <Link
          href="/"
          className="inline-flex items-center gap-1 font-medium text-blue-600 hover:text-blue-700"
        >
          <span>&larr;</span> Back to Store
        </Link>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600">
          PDF Tools
        </span>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            100% Browser-Based &middot; Files Never Leave Your Device
          </span>
          {fileInfo && (
            <button
              type="button"
              onClick={() => {
                revokeResultUrl();
                setResult(null);
                setFileInfo(null);
                setError('');
              }}
              className="text-xs font-medium text-slate-500 hover:text-rose-600"
            >
              Choose another PDF
            </button>
          )}
        </div>

        {/* 1. Browse / Drop File Box */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const dropped = e.dataTransfer?.files?.[0];
            if (dropped) handleSelectFile(dropped);
          }}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition ${
            isDragging
              ? 'border-blue-500 bg-blue-50/70'
              : 'border-slate-300 bg-slate-50/60 hover:border-blue-400 hover:bg-slate-50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              const picked = e.target.files?.[0];
              if (picked) handleSelectFile(picked);
              e.target.value = '';
            }}
          />
          <div className="mx-auto mb-2 inline-flex rounded-lg bg-blue-600 px-3 py-1 text-xs font-bold tracking-wide text-white">
            WATERMARK
          </div>
          <p className="text-sm font-semibold text-slate-800">
            {isInspecting
              ? 'Inspecting PDF pages...'
              : fileInfo
              ? `${fileInfo.name} (${fileInfo.pageCount} pages · ${formatBytes(fileInfo.size)})`
              : 'Drop a PDF here, or click to browse'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Stamp text watermarks across every page locally in your browser.
          </p>
        </div>

        {/* 2. Live Demo Right After Browse Box */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">
            <span>
              Live Demo {fileInfo ? `· ${fileInfo.name} (${fileInfo.pageCount}p)` : '· Sample Page'}
            </span>
            <span>
              {activeFont.label} &middot; {safeAngle}&deg; &middot; {Math.round(safeOpacity * 100)}%
            </span>
          </div>
          <div className="relative flex min-h-[170px] items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-5 select-none">
            <div className="w-full max-w-md space-y-2 opacity-20 pointer-events-none">
              <div className="h-2.5 w-2/3 rounded bg-slate-400" />
              <div className="h-2 w-full rounded bg-slate-300" />
              <div className="h-2 w-11/12 rounded bg-slate-300" />
              <div className="h-2 w-4/5 rounded bg-slate-300" />
              <div className="h-2 w-full rounded bg-slate-300" />
            </div>
            <span
              style={{
                fontFamily: activeFont.cssFamily,
                fontWeight: activeFont.cssWeight,
                fontSize: `${previewFontSize}px`,
                letterSpacing: activeLetterStyle.letterSpacing,
                fontVariant: activeLetterStyle.fontVariant,
                whiteSpace: activeLetterStyle.whiteSpace,
                color: `rgba(89, 97, 115, ${safeOpacity})`,
                transform: `rotate(${safeAngle}deg)`,
                lineHeight: 1.15,
                textAlign: 'center',
              }}
              className="pointer-events-none absolute"
            >
              {previewText}
            </span>
          </div>
        </div>

        {/* 3. Watermark Controls */}
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Watermark Text (spaces kept as typed)
              <input
                type="text"
                value={watermarkText}
                onChange={(e) => {
                  setWatermarkText(e.target.value);
                  revokeResultUrl();
                  setResult(null);
                }}
                placeholder="CONFIDENTIAL"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setWatermarkText(preset);
                    revokeResultUrl();
                    setResult(null);
                  }}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-slate-700 mb-1.5">Letter Style</p>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(LETTER_STYLES).map(([key, cfg]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setLetterStyleKey(key);
                      revokeResultUrl();
                      setResult(null);
                    }}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                      letterStyleKey === key
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {cfg.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 mb-1.5">Font</p>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(FONT_OPTIONS).map(([key, cfg]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setFontKey(key);
                      revokeResultUrl();
                      setResult(null);
                    }}
                    style={{ fontFamily: cfg.cssFamily, fontWeight: cfg.cssWeight }}
                    className={`rounded-md border px-3 py-1 text-xs transition ${
                      fontKey === key
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {cfg.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-700">
                Tilt Angle ({safeAngle}&deg;)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {TILT_PRESETS.map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => {
                      setAngleDeg(opt.val);
                      revokeResultUrl();
                      setResult(null);
                    }}
                    className={`rounded-md border px-2 py-1 text-[11px] font-medium transition ${
                      safeAngle === opt.val
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="range"
              min={-90}
              max={90}
              step={1}
              value={safeAngle}
              onChange={(e) => {
                setAngleDeg(Number(e.target.value));
                revokeResultUrl();
                setResult(null);
              }}
              className="w-full accent-blue-600"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700">
              Font size ({safeSize} pt)
              <input
                type="range"
                min={20}
                max={84}
                step={2}
                value={safeSize}
                onChange={(e) => {
                  setFontSize(Number(e.target.value));
                  revokeResultUrl();
                  setResult(null);
                }}
                className="mt-2 w-full accent-blue-600"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Opacity ({Math.round(safeOpacity * 100)}%)
              <input
                type="range"
                min={0.08}
                max={0.65}
                step={0.02}
                value={safeOpacity}
                onChange={(e) => {
                  setOpacity(Number(e.target.value));
                  revokeResultUrl();
                  setResult(null);
                }}
                className="mt-2 w-full accent-blue-600"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
            <label className="block text-xs font-medium text-slate-700">
              Output filename
              <div className="mt-1 flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm">
                <input
                  type="text"
                  value={outputName}
                  onChange={(e) => setOutputName(e.target.value)}
                  className="w-44 bg-transparent text-slate-900 focus:outline-none"
                  placeholder="watermarked-pdf"
                />
                <span className="text-slate-400">.pdf</span>
              </div>
            </label>

            <button
              type="button"
              disabled={!fileInfo || isApplying || isInspecting}
              onClick={handleApplyWatermark}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isApplying && <Spinner className="h-4 w-4 text-white" />}
              {isApplying ? 'Applying Watermark...' : 'Apply Watermark Now'}
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {result && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-emerald-950">
                  Stamped &ldquo;{result.text}&rdquo; onto {result.totalPages} {result.totalPages === 1 ? 'page' : 'pages'}
                </p>
                <p className="text-xs text-emerald-800">
                  Output size: {formatBytes(result.size)} &middot; File: {result.filename}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={result.dataUrl}
                  download={result.filename}
                  onClick={() => {
                    setIsDownloading(true);
                    setTimeout(() => setIsDownloading(false), 600);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
                >
                  {isDownloading && <Spinner className="h-4 w-4 text-white" />}
                  {isDownloading ? 'Downloading...' : 'Download Watermarked PDF'}
                </a>
                <a
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100/60"
                >
                  Open PDF
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
      <section data-adsense-notes className="mt-8 rounded-xl border border-slate-200 p-5 space-y-3 text-sm">
        <h2 className="text-base font-semibold">Watermark PDF Notes & Edge Cases</h2>
        <p>Stamp DRAFT, CONFIDENTIAL, or sample labels across pages before external review.</p>
        <p className="text-slate-600">Caveat: Watermarks deter casual reuse, not determined copying—flatten or restrict permissions only when appropriate.</p>
        <div className="space-y-2 pt-1">
          <p><strong>How do I keep text readable under a stamp?</strong> Lower opacity and angle diagonal text across whitespace rather than dark headers.</p>
          <p><strong>Should I watermark every page?</strong> Use diagonal stamps on review drafts; final approved exports usually omit them.</p>
        </div>
      </section>
    </div>
  );
}
