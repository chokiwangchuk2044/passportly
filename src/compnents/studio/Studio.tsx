import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertTriangle,
  Camera,
  Eraser,
  Glasses,
  Wand2,
  Check,
  CheckCircle2,
  Download,
  Grid3x3,
  ImagePlus,
  Loader2,
  Lock,
  Printer,
  RotateCcw,
  RotateCw,
  Scissors,
  ScanFace,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import CameraCapture from "@/components/studio/CameraCapture";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { apiErrorMessage, apiPostForm } from "@/lib/api";
import {
  BG_COLORS,
  PRESETS,
  PRESET_GROUPS,
  downloadCanvas,
  drawPassport,
  drawSheet,
  layout,
  loadImage,
  mmToPx,
  sheetCount,
  type ProcessedPhoto,
  type RenderSpec,
} from "@/lib/passport";
import { cn } from "@/lib/utils";

type Status = "queued" | "processing" | "done" | "error";

interface Item {
  id: string;
  name: string;
  originalUrl: string;
  status: Status;
  result?: ProcessedPhoto;
  cutImg?: HTMLImageElement;
  origImg?: HTMLImageElement;
  error?: string;
}

const SAMPLES = [
  { id: "sample-1", label: "Sample A", url: "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=1200&q=85" },
  { id: "sample-2", label: "Sample B", url: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=1200&q=85" },
];

type Strength = "light" | "normal" | "strong";
interface CleanupOptions {
  enhance: boolean;
  fix_glare: boolean;
  fix_blemishes: boolean;
  straighten: boolean;
  clean_hair: boolean;
  strength: Strength;
}
const DEFAULT_OPTIONS: CleanupOptions = { enhance: true, fix_glare: true, fix_blemishes: true, straighten: false, clean_hair: false, strength: "normal" };
const STRENGTHS: { id: Strength; label: string; hint: string }[] = [
  { id: "light", label: "Light", hint: "Barely-there touch" },
  { id: "normal", label: "Normal", hint: "Balanced (recommended)" },
  { id: "strong", label: "Strong", hint: "For dull or grainy photos" },
];

const ACCEPT = ["image/jpeg", "image/png", "image/webp"];
const PRESET_LABEL: Record<string, string> = Object.fromEntries(PRESETS.map((p) => [p.id, `${p.flag}  ${p.country}`]));

export default function Studio() {

  const [items, setItems] = useState<Item[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [presetId, setPresetId] = useState("us");
  const [customW, setCustomW] = useState("35");
  const [customH, setCustomH] = useState("45");
  const [bg, setBg] = useState("#FFFFFF");
  const [opts, setOpts] = useState<CleanupOptions>(DEFAULT_OPTIONS);
  const optsRef = useRef<CleanupOptions>(DEFAULT_OPTIONS);
  const [guides, setGuides] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [offsetY, setOffsetY] = useState(0);
  const [offsetX, setOffsetX] = useState(0);
  const [split, setSplit] = useState(100);
  const [dragging, setDragging] = useState(false);
  const [camera, setCamera] = useState<{ open: boolean; replaceId?: string }>({ open: false });
  const [pendingDownload, setPendingDownload] = useState<"single" | "sheet" | null>(null);
  const acknowledged = useRef(new Set<string>());

  const files = useRef(new Map<string, File>());
  const queue = useRef<string[]>([]);
  const running = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const afterRef = useRef<HTMLCanvasElement>(null);
  const beforeRef = useRef<HTMLCanvasElement>(null);

  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const clampMm = (v: string, d: number) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? Math.min(120, Math.max(15, n)) : d;
  };
  const spec: RenderSpec = useMemo(
    () => ({
      widthMm: preset.id === "custom" ? clampMm(customW, 35) : preset.widthMm,
      heightMm: preset.id === "custom" ? clampMm(customH, 45) : preset.heightMm,
      headRatio: preset.headRatio,
      topRatio: preset.topRatio,
      zoom,
      offsetY,
      offsetX,
    }),
    [preset, customW, customH, zoom, offsetY, offsetX],
  );

  const active = items.find((i) => i.id === activeId) ?? null;
  const patch = (id: string, p: Partial<Item>) => setItems((list) => list.map((i) => (i.id === id ? { ...i, ...p } : i)));

  const processMutation = useMutation({
    mutationFn: async ({ file, options }: { file: File; options: CleanupOptions }) => {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("enhance", String(options.enhance));
      fd.append("fix_glare", String(options.fix_glare));
      fd.append("fix_blemishes", String(options.fix_blemishes));
      fd.append("straighten", String(options.straighten));
      fd.append("clean_hair", String(options.clean_hair));
      fd.append("strength", options.strength);
      return apiPostForm<ProcessedPhoto>("/photos/process", fd);
    },
  });

  const runOne = useCallback(
    async (id: string, options: CleanupOptions) => {
      const file = files.current.get(id);
      if (!file) return;
      patch(id, { status: "processing", error: undefined });
      try {
        const result = await processMutation.mutateAsync({ file, options });
        const [cutImg, origImg] = await Promise.all([loadImage(result.cutout), loadImage(URL.createObjectURL(file))]);
        patch(id, { status: "done", result, cutImg, origImg });
        const warnCount = result.checks.filter((c) => c.level === "warn").length;
        if (warnCount) toast.warning(`Photo check: ${warnCount} thing${warnCount > 1 ? "s" : ""} to look at`, { description: "See the Photo check panel for tips." });
      } catch (err) {
        const msg = apiErrorMessage(err, "Processing failed. Try another photo.");
        patch(id, { status: "error", error: msg });
        toast.error(msg);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const pump = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    while (queue.current.length) {
      const id = queue.current.shift() as string;
      await runOne(id, optsRef.current);
    }
    running.current = false;
  }, [runOne]);

  const addFiles = (list: File[], replaceId?: string) => {
    const valid = list.filter((f) => ACCEPT.includes(f.type));
    if (valid.length < list.length) toast.error("Some files were skipped — use JPG, PNG or WEBP.");
    if (!valid.length) return;
    const fresh: Item[] = valid.map((f) => {
      const id = crypto.randomUUID();
      files.current.set(id, f);
      return { id, name: f.name, originalUrl: URL.createObjectURL(f), status: "queued" };
    });
    if (replaceId) {
      // Retake: the new photo takes the old one's place in the queue and becomes active.
      files.current.delete(replaceId);
      queue.current = queue.current.filter((q) => q !== replaceId);
      setItems((prev) => {
        const i = prev.findIndex((x) => x.id === replaceId);
        if (i < 0) return [...prev, ...fresh];
        return [...prev.slice(0, i), ...fresh, ...prev.slice(i + 1)];
      });
      setActiveId(fresh[0].id);
    } else {
      setItems((prev) => [...prev, ...fresh]);
      setActiveId((cur) => cur ?? fresh[0].id);
    }
    queue.current.push(...fresh.map((f) => f.id));
    void pump();
  };

  const trySample = async (url: string, label: string) => {
    try {
      const blob = await (await fetch(url)).blob();
      addFiles([new File([blob], `${label.toLowerCase().replace(" ", "-")}.jpg`, { type: "image/jpeg" })]);
    } catch {
      toast.error("Couldn't load the sample photo.");
    }
  };

  const removeItem = (id: string) => {
    files.current.delete(id);
    queue.current = queue.current.filter((q) => q !== id);
    setItems((list) => {
      const next = list.filter((i) => i.id !== id);
      if (activeId === id) setActiveId(next[0]?.id ?? null);
      return next;
    });
  };

  const resetAll = () => {
    files.current.clear();
    queue.current = [];
    setItems([]);
    setActiveId(null);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setSplit(100);
  };

  const setOption = <K extends keyof CleanupOptions>(key: K, v: CleanupOptions[K]) => {
    const next = { ...optsRef.current, [key]: v };
    optsRef.current = next;
    setOpts(next);
    if (active && active.status === "done") void runOne(active.id, next);
  };


  // Redraw canvases whenever the active photo or any setting changes.
  useEffect(() => {
    if (!active?.result || !active.cutImg) return;
    if (afterRef.current) drawPassport(afterRef.current, active.cutImg, active.result, spec, bg);
    if (beforeRef.current && active.origImg) drawPassport(beforeRef.current, active.origImg, active.result, spec, "#E2E8F0", true);
  }, [active, spec, bg]);

  const guideLines = useMemo(() => {
    if (!active?.result) return null;
    const l = layout(active.result, spec);
    return { crown: (l.crown / l.H) * 100, chin: (l.chin / l.H) * 100 };
  }, [active, spec]);

  const fileBase = `passport-${preset.id}-${bg.replace("#", "").toLowerCase()}`;

  const downloadSingle = async () => {
    if (!active?.result || !active.cutImg) return;
    const c = document.createElement("canvas");
    drawPassport(c, active.cutImg, active.result, spec, bg);
    await downloadCanvas(c, `${fileBase}.jpg`);
    toast.success("Passport photo downloaded", { description: `${spec.widthMm} x ${spec.heightMm} mm at 300 DPI` });
  };

  const downloadSheet = async () => {
    if (!active?.result || !active.cutImg) return;
    const c = document.createElement("canvas");
    drawPassport(c, active.cutImg, active.result, spec, bg);
    const sheet = document.createElement("canvas");
    const n = drawSheet(sheet, c);
    await downloadCanvas(sheet, `${fileBase}-4x6-sheet.jpg`);
    toast.success("4x6 print sheet downloaded", { description: `${n} copies — print at 100% scale` });
  };

  const warnings = active?.result?.checks.filter((c) => c.level === "warn") ?? [];

  const requestDownload = (kind: "single" | "sheet") => {
    if (active && warnings.length && !acknowledged.current.has(active.id)) {
      setPendingDownload(kind);
      return;
    }
    void (kind === "single" ? downloadSingle() : downloadSheet());
  };

  const confirmDownload = () => {
    if (active) acknowledged.current.add(active.id);
    const kind = pendingDownload;
    setPendingDownload(null);
    if (kind) void (kind === "single" ? downloadSingle() : downloadSheet());
  };

  const W = mmToPx(spec.widthMm);
  const H = mmToPx(spec.heightMm);
  const copies = sheetCount(spec.widthMm, spec.heightMm);
  const doneCount = items.filter((i) => i.status === "done").length;
  const busy = items.some((i) => i.status === "processing" || i.status === "queued");

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    addFiles(Array.from(e.dataTransfer.files));
  };

  return (
    <div
      id="studio"
      className="relative scroll-mt-24 rounded-3xl border border-slate-200 bg-white/90 shadow-[0_30px_80px_-30px_rgb(15_23_42/0.35)] backdrop-blur-xl"
      data-testid="passport-studio"
    >
      {/* Title bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex gap-1.5" aria-hidden>
            <span className="size-2.5 rounded-full bg-[#FF6B35]" />
            <span className="size-2.5 rounded-full bg-amber-400" />
            <span className="size-2.5 rounded-full bg-[#00A86B]" />
          </span>
          <span className="font-heading text-sm font-bold text-slate-900">Passport Studio</span>
          {items.length > 0 && (
            <Badge variant="secondary" data-testid="studio-progress-badge" className="font-mono text-[11px]">
              {doneCount}/{items.length} ready
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800" data-testid="studio-privacy-chip">
            <Lock className="size-3" /> Processed in memory · never stored
          </span>
          {items.length > 0 && (
            <Button variant="ghost" size="sm" onClick={resetAll} data-testid="reset-photo-tool-button">
              <RotateCcw className="size-3.5" /> Reset
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-0 lg:grid-cols-12">
        {/* Preview / dropzone */}
        <div className="grain dot-grid relative flex flex-col gap-4 border-b border-slate-200 bg-slate-50/80 p-5 lg:col-span-7 lg:border-r lg:border-b-0">
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT.join(",")}
            multiple
            className="hidden"
            data-testid="passport-file-input"
            onChange={(e) => {
              addFiles(Array.from(e.target.files ?? []));
              e.target.value = "";
            }}
          />

          <div className="flex flex-col gap-4 lg:sticky lg:top-20 lg:z-10">
          {!active ? (
            <div
              role="button"
              tabIndex={0}
              data-testid="passport-dropzone"
              onClick={() => inputRef.current?.click()}
              onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={cn(
                "group flex min-h-[380px] cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed bg-white/80 px-6 py-10 text-center transition-[border-color,background-color,transform] duration-200",
                dragging ? "scale-[1.01] border-[#0F52BA] bg-blue-50" : "border-slate-300 hover:border-[#0F52BA] hover:bg-white",
              )}
            >
              <div className="relative">
                <div className="flex size-16 items-center justify-center rounded-2xl bg-[#0F52BA] text-white shadow-lg shadow-blue-900/20 transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[-4deg]">
                  <UploadCloud className="size-8" />
                </div>
                <span className="absolute -top-2 -right-3 rotate-12 rounded-md bg-[#FF6B35] px-1.5 py-0.5 text-[10px] font-black text-white">FREE</span>
              </div>
              <div>
                <p className="font-heading text-xl font-bold text-slate-900">Drop your photos here</p>
                <p className="mt-1 text-sm text-slate-600">or click to browse · JPG, PNG, WEBP · multiple files welcome</p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1"><Check className="size-3.5 text-[#00A86B]" /> AI background removal</span>
                <span className="inline-flex items-center gap-1"><Check className="size-3.5 text-[#00A86B]" /> Auto face centring</span>
                <span className="inline-flex items-center gap-1"><Check className="size-3.5 text-[#00A86B]" /> 300 DPI print-ready</span>
              </div>
              <p className="text-xs font-medium text-[#0F52BA]" data-testid="dropzone-no-signup-hint">No sign-up, no email — just drop and go</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div
                className="relative w-full max-w-[340px] overflow-hidden rounded-lg shadow-xl ring-1 ring-slate-900/10"
                style={{ aspectRatio: `${W} / ${H}` }}
                data-testid="passport-preview"
              >
                {active.status === "done" ? (
                  <>
                    <canvas ref={afterRef} className="absolute inset-0 h-full w-full" data-testid="passport-preview-canvas" />
                    <canvas
                      ref={beforeRef}
                      className="absolute inset-0 h-full w-full"
                      style={{ clipPath: `inset(0 ${split}% 0 0)` }}
                      data-testid="passport-before-canvas"
                    />
                    {split < 100 && (
                      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${100 - split}%` }} />
                    )}
                    {guides && guideLines && (
                      <div className="pointer-events-none absolute inset-0" data-testid="biometric-guides">
                        <div className="absolute inset-x-0 border-t border-dashed border-[#38BDF8]" style={{ top: `${guideLines.crown}%` }}>
                          <span className="absolute right-1 -top-4 rounded bg-[#0F52BA]/85 px-1 font-mono text-[9px] text-white">crown</span>
                        </div>
                        <div className="absolute inset-x-0 border-t border-dashed border-[#38BDF8]" style={{ top: `${guideLines.chin}%` }}>
                          <span className="absolute right-1 top-0.5 rounded bg-[#0F52BA]/85 px-1 font-mono text-[9px] text-white">chin</span>
                        </div>
                        <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-[#38BDF8]/60" />
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <img src={active.originalUrl} alt="Uploaded" className="absolute inset-0 h-full w-full object-cover" />
                    {active.status !== "error" ? (
                      <div className="absolute inset-0 bg-slate-900/30" data-testid="processing-overlay">
                        <div className="absolute inset-x-4 h-0.5 animate-scan rounded bg-[#38BDF8] shadow-[0_0_18px_4px_rgb(56_189_248/0.7)]" />
                        <div className="absolute inset-x-0 bottom-4 flex justify-center">
                          <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow">
                            <Loader2 className="size-3.5 animate-spin text-[#0F52BA]" />
                            {active.status === "queued" ? "Waiting in queue…" : "Cleaning up & removing background…"}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-red-950/50 p-4 text-center">
                        <div className="rounded-lg bg-white p-3 text-xs text-red-700" data-testid="processing-error">
                          {active.error}
                          <Button size="xs" variant="outline" className="mt-2 w-full" onClick={() => runOne(active.id, optsRef.current)} data-testid="retry-processing-button">
                            Retry
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
              {active.status === "done" && (
                <div className="w-full max-w-[340px]">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                    <span>Original</span>
                    <span>Before / after</span>
                    <span>Passport</span>
                  </div>
                  <input
                    type="range"
                    className="range mt-1"
                    min={0}
                    max={100}
                    value={100 - split}
                    onChange={(e) => setSplit(100 - Number(e.target.value))}
                    data-testid="before-after-slider"
                    aria-label="Before and after comparison"
                  />
                </div>
              )}
              <p className="font-mono text-[11px] text-slate-500" data-testid="output-dimensions">
                {spec.widthMm} x {spec.heightMm} mm · {W} x {H} px · 300 DPI
              </p>
            </div>
          )}

          {/* Thumbnail queue */}
          {items.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1" data-testid="photo-queue">
              {items.map((i) => (
                <div key={i.id} className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveId(i.id)}
                    data-testid={`queue-item-${i.id}`}
                    className={cn(
                      "relative size-14 overflow-hidden rounded-lg ring-2 transition-[box-shadow,transform] duration-150 hover:-translate-y-0.5",
                      i.id === activeId ? "ring-[#0F52BA]" : "ring-transparent",
                    )}
                  >
                    <img src={i.originalUrl} alt={i.name} className="h-full w-full object-cover" />
                    {i.status !== "done" && (
                      <span className="absolute inset-0 flex items-center justify-center bg-slate-900/50 text-white">
                        {i.status === "error" ? <X className="size-4" /> : <Loader2 className="size-4 animate-spin" />}
                      </span>
                    )}
                    {i.status === "done" && (
                      <span className="absolute right-0.5 bottom-0.5 rounded-full bg-[#00A86B] p-0.5 text-white"><Check className="size-2.5" /></span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(i.id)}
                    aria-label="Remove photo"
                    data-testid={`queue-remove-${i.id}`}
                    className="absolute -top-1.5 -right-1.5 rounded-full bg-white p-0.5 text-slate-600 shadow ring-1 ring-slate-200 transition-colors hover:text-red-600"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={onDrop}
                data-testid="add-more-photos-button"
                className="flex size-14 shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-slate-300 text-slate-500 transition-colors hover:border-[#0F52BA] hover:text-[#0F52BA]"
                aria-label="Add more photos"
              >
                <ImagePlus className="size-5" />
              </button>
            </div>
          )}

          </div>

          {!active && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <Button size="xs" className="bg-[#0F52BA] text-white hover:bg-[#0D4195]" onClick={() => setCamera({ open: true })} data-testid="open-camera-button">
                <Camera className="size-3.5" /> Use camera
              </Button>
              <span className="font-medium">No photo handy?</span>
              {SAMPLES.map((s) => (
                <Button key={s.id} size="xs" variant="outline" onClick={() => trySample(s.url, s.label)} data-testid={`try-${s.id}-button`}>
                  <img src={`${s.url.split("?")[0]}?w=60&h=60&fit=crop`} alt="" className="size-4 rounded-full object-cover" /> {s.label}
                </Button>
              ))}
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-5 p-5 lg:col-span-5">
          <div className="space-y-2">
            <Label className="text-xs font-semibold tracking-wider text-slate-500 uppercase">1 · Country & size</Label>
            <Select value={presetId} onValueChange={(v: string) => setPresetId(v)}>
              <SelectTrigger className="h-11 w-full" data-testid="country-preset-select">
                <SelectValue>{(v) => PRESET_LABEL[v as string]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {PRESET_GROUPS.map((g) => (
                  <SelectGroup key={g}>
                    <SelectLabel className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">{g}</SelectLabel>
                    {PRESETS.filter((p) => p.group === g).map((p) => (
                      <SelectItem key={p.id} value={p.id} data-testid={`preset-option-${p.id}`}>
                        <span className="mr-1">{p.flag}</span> {p.country}
                        <span className="ml-auto pl-3 font-mono text-[11px] text-slate-500">{p.label}</span>
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>
            {preset.id === "custom" ? (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="cw" className="text-xs text-slate-600">Width (mm)</Label>
                  <Input id="cw" type="number" min={15} max={120} value={customW} onChange={(e) => setCustomW(e.target.value)} data-testid="custom-width-input" />
                </div>
                <div>
                  <Label htmlFor="ch" className="text-xs text-slate-600">Height (mm)</Label>
                  <Input id="ch" type="number" min={15} max={120} value={customH} onChange={(e) => setCustomH(e.target.value)} data-testid="custom-height-input" />
                </div>
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-slate-600" data-testid="preset-notes">
                <span className="font-semibold text-slate-800">{preset.label}.</span> {preset.notes} Background: {preset.bgNote}.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold tracking-wider text-slate-500 uppercase">2 · Background colour</Label>
            <div className="flex flex-wrap items-center gap-2" data-testid="bg-color-picker">
              {BG_COLORS.map((c) => {
                const selected = bg.toUpperCase() === c.hex;
                const rec = preset.recommendedBg.includes(c.hex);
                return (
                  <button
                    key={c.hex}
                    type="button"
                    title={`${c.name} — ${c.hint}`}
                    onClick={() => setBg(c.hex)}
                    data-testid={`bg-swatch-${c.name.toLowerCase().replace(/[^a-z]+/g, "-")}`}
                    className={cn(
                      "relative size-10 rounded-full border border-slate-300 transition-[transform,box-shadow] duration-150 hover:scale-110",
                      selected && "ring-2 ring-[#0F52BA] ring-offset-2",
                    )}
                    style={{ backgroundColor: c.hex }}
                  >
                    {rec && <span className="absolute -top-1 -right-1 size-3 rounded-full border-2 border-white bg-[#00A86B]" />}
                  </button>
                );
              })}
              <label
                className="relative flex size-10 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-slate-300 bg-[conic-gradient(#ef4444,#f59e0b,#22c55e,#06b6d4,#6366f1,#ec4899,#ef4444)] transition-transform duration-150 hover:scale-110"
                title="Custom colour"
              >
                <input type="color" value={bg} onChange={(e) => setBg(e.target.value.toUpperCase())} className="absolute inset-0 cursor-pointer opacity-0" data-testid="bg-custom-color-input" />
              </label>
            </div>
            <p className="text-[11px] text-slate-500"><span className="mr-1 inline-block size-2 rounded-full bg-[#00A86B]" />Recommended for {preset.country}</p>
          </div>

          <div className="space-y-3">
            <Label className="text-xs font-semibold tracking-wider text-slate-500 uppercase">3 · Fine-tune</Label>
            <div className="grid gap-3">
              <SliderRow label="Head size" value={zoom} min={0.8} max={1.2} step={0.01} display={`${Math.round(zoom * 100)}%`} onChange={setZoom} testid="zoom-slider" />
              <SliderRow label="Move up / down" value={offsetY} min={-0.15} max={0.15} step={0.005} display={`${Math.round(offsetY * 100)}`} onChange={setOffsetY} testid="offset-y-slider" />
              <SliderRow label="Move left / right" value={offsetX} min={-0.2} max={0.2} step={0.005} display={`${Math.round(offsetX * 100)}`} onChange={setOffsetX} testid="offset-x-slider" />
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                <Checkbox checked={guides} onCheckedChange={(v) => setGuides(Boolean(v))} data-testid="biometric-guides-toggle" />
                <ScanFace className="size-3.5 text-[#0F52BA]" /> Biometric guides
              </label>
            </div>
          </div>

          <div className="space-y-2" data-testid="auto-fix-panel">
            <Label className="text-xs font-semibold tracking-wider text-slate-500 uppercase">4 · Auto clean-up</Label>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1" role="radiogroup" aria-label="Clean-up strength" data-testid="cleanup-strength-control">
              {STRENGTHS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  role="radio"
                  aria-checked={opts.strength === st.id}
                  title={st.hint}
                  onClick={() => opts.strength !== st.id && setOption("strength", st.id)}
                  data-testid={`cleanup-strength-${st.id}`}
                  className={cn(
                    "rounded-lg px-2 py-1.5 text-xs font-semibold transition-[background-color,color,box-shadow] duration-150",
                    opts.strength === st.id ? "bg-white text-[#0F52BA] shadow-sm" : "text-slate-600 hover:text-slate-900",
                  )}
                >
                  {st.label}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500" data-testid="cleanup-strength-hint">
              {STRENGTHS.find((x) => x.id === opts.strength)?.hint} — controls how much the photo changes.
            </p>
            <div className="grid gap-2">
              <OptionRow
                checked={opts.enhance}
                onChange={(v) => setOption("enhance", v)}
                icon={<Sparkles className="size-3.5 text-[#FF6B35]" />}
                title="Make it clearer"
                hint="Balances light & colour, reduces grain, sharpens"
                testid="clarity-enhancement-toggle"
              />
              <OptionRow
                checked={opts.fix_glare}
                onChange={(v) => setOption("fix_glare", v)}
                icon={<Glasses className="size-3.5 text-[#0F52BA]" />}
                title="Reduce glasses glare"
                hint="Softens bright reflections on lenses"
                testid="glare-fix-toggle"
              />
              <OptionRow
                checked={opts.fix_blemishes}
                onChange={(v) => setOption("fix_blemishes", v)}
                icon={<Eraser className="size-3.5 text-[#00A86B]" />}
                title="Smooth small spots"
                hint="Some offices don't allow retouching — turn off if unsure"
                testid="blemish-fix-toggle"
              />
              <OptionRow
                checked={opts.straighten}
                onChange={(v) => setOption("straighten", v)}
                icon={<RotateCw className="size-3.5 text-[#0F52BA]" />}
                title="Straighten head & shoulders"
                hint="AI finds your eyes and shoulders, then levels both"
                testid="straighten-toggle"
              />
              <OptionRow
                checked={opts.clean_hair}
                onChange={(v) => setOption("clean_hair", v)}
                icon={<Scissors className="size-3.5 text-[#FF6B35]" />}
                title="Clean up hair edges"
                hint="Turn on if wall shows through your hair · a few seconds slower"
                testid="clean-hair-toggle"
              />
            </div>
            <p className="text-[11px] text-slate-500">Your outline is kept as detected with a soft natural edge — only loose background specks are removed unless you turn on hair clean-up. Your face shape is never changed.</p>
            {active?.status === "done" && active.result && active.result.fixes.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1" data-testid="applied-fixes">
                {active.result.fixes.map((f) => (
                  <span key={f} className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-[#0F52BA]">
                    <Wand2 className="size-3" /> {f}
                  </span>
                ))}
              </div>
            )}
          </div>

          {active?.status === "done" && active.result && (
            <QualityPanel
              checks={active.result.checks}
              onStraighten={opts.straighten ? undefined : () => setOption("straighten", true)}
              onRetake={() => setCamera({ open: true, replaceId: active.id })}
            />
          )}

          <div className="mt-auto grid gap-2 border-t border-slate-200 pt-4">
            <Button size="lg" className="h-12 bg-[#0F52BA] text-white hover:bg-[#0D4195]" disabled={active?.status !== "done"} onClick={() => requestDownload("single")} data-testid="download-single-photo-button">
              <Download className="size-4" /> Download photo (JPG)
            </Button>
            <Button size="lg" variant="outline" className="h-12" disabled={active?.status !== "done"} onClick={() => requestDownload("sheet")} data-testid="download-print-sheet-button">
              <Printer className="size-4" /> 4x6 print sheet · {copies} copies
            </Button>
            <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
              {busy ? <Loader2 className="size-3 animate-spin" /> : <Grid3x3 className="size-3" />}
              {busy ? "Processing your photos…" : "Print the sheet at 100% scale on 4x6 in photo paper."}
            </p>
          </div>
        </div>
      </div>
      <CameraCapture
        open={camera.open}
        retake={Boolean(camera.replaceId)}
        onOpenChange={(o) => setCamera((c) => (o ? c : { open: false }))}
        onCapture={(file) => addFiles([file], camera.replaceId)}
      />
      <Dialog open={pendingDownload !== null} onOpenChange={(o) => !o && setPendingDownload(null)}>
        <DialogContent data-testid="quality-warning-dialog">
          <DialogHeader>
            <DialogTitle>A quick heads-up before you download</DialogTitle>
            <DialogDescription>
              We spotted {warnings.length === 1 ? "one thing" : `${warnings.length} things`} that some passport offices reject. You can still download, or retake the photo for the best chance of approval.
            </DialogDescription>
          </DialogHeader>
          <ul className="space-y-2">
            {warnings.map((w) => (
              <li key={w.id} className="flex gap-2 rounded-lg bg-amber-50 p-3 text-sm" data-testid={`quality-dialog-item-${w.id}`}>
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
                <span>
                  <span className="font-semibold text-amber-900">{w.title}</span>
                  <span className="block text-amber-800">{w.message}</span>
                </span>
              </li>
            ))}
          </ul>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setPendingDownload(null);
                if (active) setCamera({ open: true, replaceId: active.id });
              }}
              data-testid="quality-dialog-cancel-button"
            >
              <Camera className="size-4" /> Retake with camera
            </Button>
            <Button className="bg-[#0F52BA] text-white hover:bg-[#0D4195]" onClick={confirmDownload} data-testid="quality-dialog-download-button">Download anyway</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SliderRow(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
  testid: string;
}) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs text-slate-600">
        <span>{props.label}</span>
        <span className="font-mono text-slate-500">{props.display}</span>
      </div>
      <input
        type="range"
        className="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
        data-testid={props.testid}
        aria-label={props.label}
      />
    </div>
  );
}

function QualityPanel({
  checks,
  onStraighten,
  onRetake,
}: {
  checks: ProcessedPhoto["checks"];
  onStraighten?: () => void;
  onRetake: () => void;
}) {
  const warns = checks.filter((c) => c.level === "warn");
  const oks = checks.filter((c) => c.level === "ok");
  return (
    <div className="space-y-2" data-testid="quality-check-panel">
      <Label className="text-xs font-semibold tracking-wider text-slate-500 uppercase">5 · Photo check</Label>
      {warns.length === 0 ? (
        <p className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800" data-testid="quality-all-good">
          <CheckCircle2 className="size-4" /> Looks great — no issues spotted
        </p>
      ) : (
        <ul className="space-y-1.5">
          {warns.map((w) => (
            <li key={w.id} className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs" data-testid={`quality-warning-${w.id}`}>
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-amber-600" />
              <span>
                <span className="font-semibold text-amber-900">{w.title}</span>
                <span className="block text-amber-800">{w.message}</span>
                {(w.id === "tilt" || w.id === "shoulders") && onStraighten && (
                  <Button size="xs" className="mt-1.5 bg-[#0F52BA] text-white hover:bg-[#0D4195]" onClick={onStraighten} data-testid="straighten-now-button">
                    <RotateCw className="size-3" /> Straighten it for me
                  </Button>
                )}
              </span>
            </li>
          ))}
          <li>
            <Button size="sm" variant="outline" className="w-full border-[#0F52BA]/30 text-[#0F52BA]" onClick={onRetake} data-testid="retake-with-camera-button">
              <Camera className="size-4" /> Retake with camera
            </Button>
          </li>
        </ul>
      )}
      {oks.length > 0 && (
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {oks.map((o) => (
            <span key={o.id} className="inline-flex items-center gap-1 text-[11px] text-slate-600" data-testid={`quality-ok-${o.id}`}>
              <Check className="size-3 text-[#00A86B]" /> {o.title}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function OptionRow(props: {
  checked: boolean;
  onChange: (v: boolean) => void;
  icon: React.ReactNode;
  title: string;
  hint: string;
  testid: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 px-3 py-2 transition-colors hover:border-slate-300 hover:bg-slate-50">
      <Checkbox className="mt-0.5" checked={props.checked} onCheckedChange={(v) => props.onChange(Boolean(v))} data-testid={props.testid} />
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 text-sm font-medium text-slate-800">{props.icon} {props.title}</span>
        <span className="block text-[11px] text-slate-500">{props.hint}</span>
      </span>
    </label>
  );
}
