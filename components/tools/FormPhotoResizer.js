"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Download, Upload, CheckCircle2, AlertCircle } from "lucide-react";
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

  let currentMaxW = config.width ? Number(config.width) : config.maxWidth ? Number(config.maxWidth) : null;
  let currentMaxH = config.height ? Number(config.height) : config.maxHeight ? Number(config.maxHeight) : null;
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
  const defaultPreset = presets.find((p) => p.id === "under-100kb") || presets[0];

  const [selectedPresetId, setSelectedPresetId] = useState(defaultPreset?.id || "custom");
  const [targetKB, setTargetKB] = useState(defaultPreset?.targetKB || 100);
  const [exactWidth, setExactWidth] = useState(defaultPreset?.width ? String(defaultPreset.width) : "");
  const [exactHeight, setExactHeight] = useState(defaultPreset?.height ? String(defaultPreset.height) : "");
  const [maxDimension, setMaxDimension] = useState(
    !defaultPreset?.width && defaultPreset?.maxWidth ? String(defaultPreset.maxWidth) : "1200"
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
  const baseName = sourceFile ? sourceFile.name.replace(/\.[^.]+$/, "") : "resized-photo";

  return (
    <div className={`min-h-screen ${tool.theme.pageBg}`}>
      <header className="border-b border-stone-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${tool.theme.badgeClass}`}>
              {tool.shortName}
            </span>
            <span className="text-xs text-stone-500">by Picotools</span>
          </div>
          <Link
            href="/"
            className="text-xs font-medium text-stone-600 hover:text-stone-950"
          >
            All Tools →
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {tool.name}
          </h1>
          <p className="text-sm sm:text-base text-stone-600 mt-1.5">
            {tool.summary}
          </p>
        </div>

        <div className="mb-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
            Quick Presets
          </div>
          <div className="flex flex-wrap gap-2">
            {presets.map((preset) => {
              const active = selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handlePresetSelect(preset)}
                  className={`px-3.5 py-2 rounded-lg border text-xs sm:text-sm font-medium transition ${
                    active ? tool.theme.pillActive : tool.theme.pillIdle
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
          {activePreset?.note && (
            <p className="text-xs text-stone-500 mt-2">
              {activePreset.note}{" "}
              <span className="text-stone-400">• Checked {activePreset.lastVerified}</span>
            </p>
          )}
        </div>

        <div className={`p-4 sm:p-5 rounded-xl border mb-6 ${tool.theme.cardBg}`}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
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
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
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
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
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
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Output Format
              </label>
              <select
                value={format}
                onChange={(e) => {
                  setSelectedPresetId("custom");
                  setFormat(e.target.value);
                }}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
              >
                <option value="image/jpeg">JPG (.jpg)</option>
                <option value="image/png">PNG (.png)</option>
              </select>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm cursor-pointer transition ${tool.theme.primaryBtn}`}>
              <Upload className="w-4 h-4" />
              <span>{sourceFile ? "Choose Another Photo" : "Select Photo or Signature"}</span>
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
                className="px-4 py-2.5 rounded-xl border border-stone-300 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
              >
                {busy ? "Processing..." : "Re-apply Settings"}
              </button>
            )}
          </div>
        </div>

        {errorMsg && (
          <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {statusMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm">
            {statusMsg}
          </div>
        )}

        {resultUrl && resultMeta && (
          <div className={`p-5 rounded-xl border ${tool.theme.cardBg} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-stone-900">
                <CheckCircle2 className={`w-4 h-4 ${tool.theme.accentText}`} />
                <span>Ready: {resultMeta.outKB} KB</span>
                <span className="text-xs font-normal text-stone-500">
                  (was {resultMeta.inKB} KB)
                </span>
              </div>
              <div className="text-xs text-stone-600">
                Dimensions: {resultMeta.width} × {resultMeta.height} px • Format: {ext.toUpperCase()}
              </div>
            </div>

            <a
              href={resultUrl}
              download={`${baseName}-${Math.round(Number(resultMeta.outKB))}kb.${ext}`}
              onClick={() =>
                trackEvent("tool_result_exported", {
                  tool_slug: tool.slug,
                  preset_id: selectedPresetId,
                })
              }
              className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition ${tool.theme.primaryBtn}`}
            >
              <Download className="w-4 h-4" />
              <span>Download {ext.toUpperCase()}</span>
            </a>
          </div>
        )}
      </main>
    </div>
  );
}
