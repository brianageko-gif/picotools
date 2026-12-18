"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  SlidersHorizontal,
  Image as ImageIcon,
} from "lucide-react";
import { trackEvent } from "@/lib/analytics";

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function renderToCanvas(img, { width, height, maxWidth, maxHeight, format }) {
  let targetW = img.naturalWidth || img.width;
  let targetH = img.naturalHeight || img.height;

  if (width && height) {
    targetW = Number(width);
    targetH = Number(height);
  } else {
    const limitW = maxWidth ? Number(maxWidth) : Infinity;
    const limitH = maxHeight ? Number(maxHeight) : Infinity;
    const scale = Math.min(1, limitW / targetW, limitH / targetH);
    targetW = Math.max(1, Math.round(targetW * scale));
    targetH = Math.max(1, Math.round(targetH * scale));
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;

  const ctx = canvas.getContext("2d");
  if (format === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetW, targetH);
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);

  return { canvas, width: targetW, height: targetH };
}

function canvasToBlob(canvas, format, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), format, quality);
  });
}

async function compressToTargetKB(img, config) {
  const targetBytes = Math.max(5, Number(config.targetKB) || 100) * 1024;
  const format = config.format || "image/jpeg";

  let currentMaxW = config.width
    ? Number(config.width)
    : config.maxWidth
    ? Number(config.maxWidth)
    : null;
  let currentMaxH = config.height
    ? Number(config.height)
    : config.maxHeight
    ? Number(config.maxHeight)
    : null;
  const exactDims = Boolean(config.width && config.height);

  let bestBlob = null;
  let finalDims = { width: 0, height: 0 };

  for (let pass = 0; pass < 6; pass++) {
    const { canvas, width, height } = renderToCanvas(img, {
      width: exactDims ? Number(config.width) : null,
      height: exactDims ? Number(config.height) : null,
      maxWidth: exactDims ? null : currentMaxW,
      maxHeight: exactDims ? null : currentMaxH,
      format,
    });
    finalDims = { width, height };

    if (format === "image/png") {
      bestBlob = await canvasToBlob(canvas, format);
      break;
    }

    let low = 0.15;
    let high = 0.95;
    let fittingBlob = null;

    for (let i = 0; i < 7; i++) {
      const mid = (low + high) / 2;
      const blob = await canvasToBlob(canvas, format, mid);
      if (!blob) break;

      if (blob.size <= targetBytes) {
        fittingBlob = blob;
        low = mid;
      } else {
        high = mid;
      }
    }

    if (fittingBlob) {
      bestBlob = fittingBlob;
      break;
    }

    bestBlob = await canvasToBlob(canvas, format, 0.15);

    if (exactDims) {
      break;
    }

    const baseW = currentMaxW || width;
    const baseH = currentMaxH || height;
    currentMaxW = Math.max(120, Math.round(baseW * 0.82));
    currentMaxH = Math.max(120, Math.round(baseH * 0.82));
  }

  return {
    blob: bestBlob,
    width: finalDims.width,
    height: finalDims.height,
    underTarget: bestBlob ? bestBlob.size <= targetBytes : false,
  };
}

export default function FormPhotoResizer({ tool }) {
  const presets = tool.presets || [];
  const defaultPreset =
    presets.find((p) => p.id === "under-100kb") || presets[0];

  const [selectedPresetId, setSelectedPresetId] = useState(
    defaultPreset?.id || "custom"
  );
  const [targetKB, setTargetKB] = useState(defaultPreset?.targetKB || 100);
  const [exactWidth, setExactWidth] = useState(
    defaultPreset?.width ? String(defaultPreset.width) : ""
  );
  const [exactHeight, setExactHeight] = useState(
    defaultPreset?.height ? String(defaultPreset.height) : ""
  );
  const [maxDimension, setMaxDimension] = useState(
    !defaultPreset?.width && defaultPreset?.maxWidth
      ? String(defaultPreset.maxWidth)
      : "1200"
  );
  const [format, setFormat] = useState(defaultPreset?.format || "image/jpeg");

  const [sourceFile, setSourceFile] = useState(null);
  const [resultUrl, setResultUrl] = useState("");
  const [resultMeta, setResultMeta] = useState(null);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const applyPreset = useCallback((preset) => {
    setSelectedPresetId(preset.id);
    setTargetKB(preset.targetKB || 100);
    setFormat(preset.format || "image/jpeg");
    if (preset.width && preset.height) {
      setExactWidth(String(preset.width));
      setExactHeight(String(preset.height));
    } else {
      setExactWidth("");
      setExactHeight("");
      setMaxDimension(String(preset.maxWidth || 1200));
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const presetParam = params.get("preset");
    if (!presetParam) return;
    const found = presets.find((p) => p.id === presetParam);
    if (found) {
      applyPreset(found);
    }
  }, [presets, applyPreset]);

  useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [resultUrl]);

  const runProcessing = async (file, overrideConfig = null) => {
    if (!file) return;
    setBusy(true);
    setErrorMsg("");
    setStatusMsg("");

    try {
      const img = await loadImageFromFile(file);
      const cfg = overrideConfig || {
        targetKB: Number(targetKB) || 100,
        width: exactWidth ? Number(exactWidth) : null,
        height: exactHeight ? Number(exactHeight) : null,
        maxWidth: maxDimension ? Number(maxDimension) : null,
        maxHeight: maxDimension ? Number(maxDimension) : null,
        format,
      };

      const res = await compressToTargetKB(img, cfg);
      if (!res.blob) {
        throw new Error("Could not encode output image in this browser.");
      }

      if (resultUrl) URL.revokeObjectURL(resultUrl);
      const nextUrl = URL.createObjectURL(res.blob);
      setResultUrl(nextUrl);

      const outKB = (res.blob.size / 1024).toFixed(1);
      const inKB = (file.size / 1024).toFixed(1);
      setResultMeta({
        inKB,
        outKB,
        width: res.width,
        height: res.height,
        underTarget: res.underTarget,
      });

      trackEvent("tool_action_completed", {
        tool_slug: tool.slug,
        preset_id: selectedPresetId,
        status: res.underTarget ? "target_met" : "closest_fit",
      });

      if (!res.underTarget && format === "image/jpeg") {
        setStatusMsg(
          `Closest achievable JPEG size is ${outKB} KB (target was ${cfg.targetKB} KB).`
        );
      }
    } catch (err) {
      trackEvent("tool_error_occurred", {
        tool_slug: tool.slug,
        preset_id: selectedPresetId,
        error_code: "image_process_failed",
      });
      setErrorMsg(err?.message || "Unable to process that image file.");
    } finally {
      setBusy(false);
    }
  };

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    trackEvent("tool_input_started", {
      tool_slug: tool.slug,
      preset_id: selectedPresetId,
    });
    setSourceFile(file);
    runProcessing(file);
  };

  const handlePresetSelect = (preset) => {
    applyPreset(preset);
    if (sourceFile) {
      runProcessing(sourceFile, {
        targetKB: preset.targetKB || 100,
        width: preset.width || null,
        height: preset.height || null,
        maxWidth: preset.maxWidth || null,
        maxHeight: preset.maxHeight || null,
        format: preset.format || "image/jpeg",
      });
    }
  };

  const activePreset = presets.find((p) => p.id === selectedPresetId);
  const ext = format === "image/png" ? "png" : "jpg";
  const baseName = sourceFile
    ? sourceFile.name.replace(/\.[^.]+$/, "")
    : "resized-photo";

  return (
    <main className="min-h-[calc(100vh-220px)] bg-slate-50 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          {/* Top Bar */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:px-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
                <ImageIcon className="h-3.5 w-3.5" />
                <span>{tool?.category || "Image & Forms"}</span>
              </div>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
                {tool?.name || "Photo & Signature Resizer"}
              </h1>
              <p className="mt-1 text-sm text-slate-600">{tool?.summary}</p>
            </div>

            <Link
              href="/"
              className="self-start rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-700 sm:self-center"
            >
              All Tools
            </Link>
          </div>

          {/* Preset Strip */}
          <div className="border-b border-slate-200 bg-slate-50/80 px-6 py-3.5 sm:px-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Presets:
              </span>
              {presets.map((preset) => {
                const active = selectedPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetSelect(preset)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:border-indigo-400 hover:text-indigo-700"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            {activePreset?.note && (
              <p className="mt-2 text-xs text-slate-500">
                {activePreset.note}{" "}
                <span className="text-slate-400">
                  • Verified {activePreset.lastVerified}
                </span>
              </p>
            )}
          </div>

          {/* Split Workbench */}
          <div className="grid gap-0 lg:grid-cols-12">
            {/* Left Controls */}
            <div className="space-y-5 p-6 sm:p-8 lg:col-span-6 lg:border-r lg:border-slate-200">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Size &amp; Dimension Rules</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Target Size (KB)
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="5000"
                    value={targetKB}
                    onChange={(e) => {
                      setSelectedPresetId("custom");
                      setTargetKB(e.target.value);
                    }}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-semibold text-slate-900 focus:border-indigo-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Output Format
                  </label>
                  <select
                    value={format}
                    onChange={(e) => {
                      setSelectedPresetId("custom");
                      setFormat(e.target.value);
                    }}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-600 focus:outline-none"
                  >
                    <option value="image/jpeg">JPG (.jpg)</option>
                    <option value="image/png">PNG (.png)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Exact Width (px)
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="Auto"
                    value={exactWidth}
                    onChange={(e) => {
                      setSelectedPresetId("custom");
                      setExactWidth(e.target.value);
                    }}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Exact Height (px)
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="Auto"
                    value={exactHeight}
                    onChange={(e) => {
                      setSelectedPresetId("custom");
                      setExactHeight(e.target.value);
                    }}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-semibold text-white transition hover:bg-indigo-500">
                  <Upload className="h-4 w-4" />
                  <span>
                    {sourceFile
                      ? "Choose Another Photo"
                      : "Select Photo or Signature"}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFilePick}
                    className="hidden"
                  />
                </label>

                {sourceFile && (
                  <button
                    type="button"
                    onClick={() => runProcessing(sourceFile)}
                    disabled={busy}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    {busy ? "Processing..." : "Re-apply Settings"}
                  </button>
                )}
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {statusMsg && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                  {statusMsg}
                </div>
              )}
            </div>

            {/* Right Output & Preview */}
            <div className="flex flex-col justify-between bg-slate-50/60 p-6 sm:p-8 lg:col-span-6">
              {resultUrl && resultMeta ? (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-slate-950 p-5 text-white">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Output Ready ({ext.toUpperCase()})</span>
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        was {resultMeta.inKB} KB
                      </span>
                    </div>

                    <div className="mt-2 font-mono text-2xl font-bold text-white">
                      {resultMeta.outKB} KB
                    </div>
                    <div className="mt-1 font-mono text-xs text-slate-300">
                      {resultMeta.width} × {resultMeta.height} px
                    </div>
                  </div>

                  <div className="flex items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-3">
                    <img
                      src={resultUrl}
                      alt="Resized output preview"
                      className="max-h-48 w-auto rounded object-contain"
                    />
                  </div>

                  <a
                    href={resultUrl}
                    download={`${baseName}-${Math.round(
                      Number(resultMeta.outKB)
                    )}kb.${ext}`}
                    onClick={() =>
                      trackEvent("tool_result_exported", {
                        tool_slug: tool.slug,
                        preset_id: selectedPresetId,
                      })
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-semibold text-white transition hover:bg-indigo-500"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download {ext.toUpperCase()}</span>
                  </a>
                </div>
              ) : (
                <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
                  <ImageIcon className="h-7 w-7 text-slate-400" />
                  <div className="mt-2 text-sm font-semibold text-slate-800">
                    No image selected yet
                  </div>
                  <p className="mt-1 max-w-xs text-xs text-slate-500">
                    Pick a preset or target KB, then choose a photo or signature from your device. Processing stays in your browser.
                  </p>
                </div>
              )}

              <div className="mt-5 border-t border-slate-200/80 pt-3 text-[11px] text-slate-500">
                Processed locally via HTML5 Canvas. Nothing is uploaded to a server.
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
