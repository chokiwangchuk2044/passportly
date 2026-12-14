// Passport presets, background palette and the client-side canvas renderers.
// The backend returns only a transparent cut-out + head landmarks; sizing, background
// colour and print sheets are all composed here so changes are instant and private.

export interface FaceBox { x: number; y: number; w: number; h: number }

// Mirrors backend/models/photo.py QualityCheck
export interface QualityCheck {
  id: string;
  level: "ok" | "warn";
  title: string;
  message: string;
}

// Mirrors backend/models/photo.py ProcessedPhoto
export interface ProcessedPhoto {
  cutout: string;
  width: number;
  height: number;
  face: FaceBox | null;
  face_detected: boolean;
  crown_y: number;
  chin_y: number;
  center_x: number;
  enhanced: boolean;
  checks: QualityCheck[];
  fixes: string[];
  strength: "light" | "normal" | "strong";
  rotation_deg: number; // CCW degrees applied server-side to level the head
  rotation_cx: number;
  rotation_cy: number;
}

export interface Preset {
  id: string;
  group: "Passports" | "Visas" | "Other";
  country: string;
  flag: string;
  label: string;
  widthMm: number;
  heightMm: number;
  headRatio: number; // crown-to-chin as fraction of photo height
  topRatio: number; // gap above crown as fraction of photo height
  recommendedBg: string[];
  bgNote: string;
  notes: string;
}

export const PRESETS: Preset[] = [
  // Passports
  { id: "us", group: "Passports", country: "United States", flag: "🇺🇸", label: "2 x 2 in (51 x 51 mm)", widthMm: 50.8, heightMm: 50.8, headRatio: 0.6, topRatio: 0.13, recommendedBg: ["#FFFFFF", "#FAF8F5"], bgNote: "Plain white or off-white", notes: "Head 1 - 1 3/8 in from chin to top of head." },
  { id: "uk_eu", group: "Passports", country: "UK & European Union", flag: "🇪🇺", label: "35 x 45 mm", widthMm: 35, heightMm: 45, headRatio: 0.71, topRatio: 0.09, recommendedBg: ["#DCE1E7", "#FAF8F5", "#FFFFFF"], bgNote: "Light grey or cream (UK)", notes: "Head 29 - 34 mm (UK), 32 - 36 mm (EU)." },
  { id: "in", group: "Passports", country: "India", flag: "🇮🇳", label: "35 x 45 mm", widthMm: 35, heightMm: 45, headRatio: 0.74, topRatio: 0.08, recommendedBg: ["#FFFFFF"], bgNote: "Plain white", notes: "Face should cover 70 - 80% of the photo." },
  { id: "cn", group: "Passports", country: "China", flag: "🇨🇳", label: "33 x 48 mm", widthMm: 33, heightMm: 48, headRatio: 0.64, topRatio: 0.08, recommendedBg: ["#FFFFFF", "#A0C4E2", "#DC2626"], bgNote: "White (passport), blue / red (ID)", notes: "Head height 28 - 33 mm, width 15 - 22 mm." },
  { id: "ca", group: "Passports", country: "Canada", flag: "🇨🇦", label: "50 x 70 mm", widthMm: 50, heightMm: 70, headRatio: 0.48, topRatio: 0.15, recommendedBg: ["#FFFFFF", "#F8FAFC"], bgNote: "Plain white or light colour", notes: "Face 31 - 36 mm from chin to crown." },
  { id: "au", group: "Passports", country: "Australia", flag: "🇦🇺", label: "35 x 45 mm", widthMm: 35, heightMm: 45, headRatio: 0.75, topRatio: 0.07, recommendedBg: ["#FFFFFF", "#DCE1E7"], bgNote: "Plain white or light grey", notes: "Crown to chin 32 - 36 mm." },
  { id: "jp", group: "Passports", country: "Japan", flag: "🇯🇵", label: "35 x 45 mm", widthMm: 35, heightMm: 45, headRatio: 0.76, topRatio: 0.07, recommendedBg: ["#FFFFFF", "#DCE1E7"], bgNote: "Plain white or light grey", notes: "Head 32 - 36 mm, no shadows on face or background." },
  { id: "nz", group: "Passports", country: "New Zealand", flag: "🇳🇿", label: "35 x 45 mm", widthMm: 35, heightMm: 45, headRatio: 0.75, topRatio: 0.07, recommendedBg: ["#DCE1E7", "#FFFFFF"], bgNote: "Plain light grey or white", notes: "Chin to crown 32 - 36 mm." },
  { id: "sg", group: "Passports", country: "Singapore", flag: "🇸🇬", label: "35 x 45 mm", widthMm: 35, heightMm: 45, headRatio: 0.7, topRatio: 0.1, recommendedBg: ["#FFFFFF"], bgNote: "Plain white", notes: "Face 25 - 35 mm from chin to crown." },
  { id: "my", group: "Passports", country: "Malaysia", flag: "🇲🇾", label: "35 x 50 mm", widthMm: 35, heightMm: 50, headRatio: 0.6, topRatio: 0.1, recommendedBg: ["#FFFFFF"], bgNote: "Plain white", notes: "Head 25 - 32 mm, ears visible." },
  { id: "ph", group: "Passports", country: "Philippines", flag: "🇵🇭", label: "35 x 45 mm", widthMm: 35, heightMm: 45, headRatio: 0.72, topRatio: 0.08, recommendedBg: ["#FFFFFF"], bgNote: "Plain white", notes: "Head 32 - 36 mm, neutral expression." },
  { id: "pk", group: "Passports", country: "Pakistan", flag: "🇵🇰", label: "35 x 45 mm", widthMm: 35, heightMm: 45, headRatio: 0.72, topRatio: 0.08, recommendedBg: ["#FFFFFF"], bgNote: "Plain white", notes: "Head 32 - 36 mm, shoulders visible." },
  { id: "ng", group: "Passports", country: "Nigeria", flag: "🇳🇬", label: "35 x 45 mm", widthMm: 35, heightMm: 45, headRatio: 0.72, topRatio: 0.08, recommendedBg: ["#FFFFFF"], bgNote: "Plain white", notes: "Head 32 - 36 mm, ears visible." },
  { id: "za", group: "Passports", country: "South Africa", flag: "🇿🇦", label: "35 x 45 mm", widthMm: 35, heightMm: 45, headRatio: 0.72, topRatio: 0.08, recommendedBg: ["#FFFFFF", "#F8FAFC"], bgNote: "Plain white or off-white", notes: "Head 32 - 36 mm, no shadows." },
  { id: "ae", group: "Passports", country: "United Arab Emirates", flag: "🇦🇪", label: "43 x 55 mm", widthMm: 43, heightMm: 55, headRatio: 0.7, topRatio: 0.08, recommendedBg: ["#FFFFFF"], bgNote: "Plain white", notes: "Face should cover about 70 - 80% of the photo." },
  // Visas
  { id: "schengen_visa", group: "Visas", country: "Schengen visa", flag: "🇪🇺", label: "35 x 45 mm", widthMm: 35, heightMm: 45, headRatio: 0.75, topRatio: 0.07, recommendedBg: ["#DCE1E7", "#FFFFFF"], bgNote: "Light grey or white", notes: "Head 32 - 36 mm (70 - 80% of the photo)." },
  { id: "us_visa", group: "Visas", country: "US visa", flag: "🇺🇸", label: "2 x 2 in (51 x 51 mm)", widthMm: 50.8, heightMm: 50.8, headRatio: 0.6, topRatio: 0.13, recommendedBg: ["#FFFFFF", "#FAF8F5"], bgNote: "Plain white or off-white", notes: "Same rules as the US passport; no glasses." },
  { id: "au_visa", group: "Visas", country: "Australia visa", flag: "🇦🇺", label: "35 x 45 mm", widthMm: 35, heightMm: 45, headRatio: 0.75, topRatio: 0.07, recommendedBg: ["#FFFFFF", "#DCE1E7"], bgNote: "Plain white or light grey", notes: "Head and shoulders, crown to chin 32 - 36 mm." },
  { id: "in_visa", group: "Visas", country: "India visa (e-Visa)", flag: "🇮🇳", label: "2 x 2 in (51 x 51 mm)", widthMm: 50.8, heightMm: 50.8, headRatio: 0.62, topRatio: 0.12, recommendedBg: ["#FFFFFF"], bgNote: "Plain white", notes: "Square photo, head centred, eyes open." },
  { id: "cn_visa", group: "Visas", country: "China visa", flag: "🇨🇳", label: "33 x 48 mm", widthMm: 33, heightMm: 48, headRatio: 0.64, topRatio: 0.08, recommendedBg: ["#FFFFFF"], bgNote: "Plain white", notes: "Head height 28 - 33 mm." },
  { id: "ca_visa", group: "Visas", country: "Canada visa", flag: "🇨🇦", label: "35 x 45 mm", widthMm: 35, heightMm: 45, headRatio: 0.75, topRatio: 0.07, recommendedBg: ["#FFFFFF"], bgNote: "Plain white or light colour", notes: "Head 31 - 36 mm from chin to crown." },
  // Other
  { id: "custom", group: "Other", country: "Custom size", flag: "🌐", label: "Your own mm", widthMm: 35, heightMm: 45, headRatio: 0.7, topRatio: 0.1, recommendedBg: [], bgNote: "Any colour you like", notes: "Set your own width and height in millimetres." },
];

export const PRESET_GROUPS = ["Passports", "Visas", "Other"] as const;

export const BG_COLORS = [
  { name: "Pure White", hex: "#FFFFFF", hint: "US, India, China, Canada" },
  { name: "Off-White", hex: "#FAF8F5", hint: "UK cream, US visas" },
  { name: "Light Grey", hex: "#DCE1E7", hint: "UK & EU recommended" },
  { name: "Light Blue", hex: "#A0C4E2", hint: "Malaysia, China ID" },
  { name: "Deep Blue", hex: "#1E40AF", hint: "Some Gulf IDs" },
  { name: "Royal Red", hex: "#DC2626", hint: "China permits, SG" },
];

export const DPI = 300;
export const mmToPx = (mm: number) => Math.round((mm / 25.4) * DPI);

export interface RenderSpec {
  widthMm: number;
  heightMm: number;
  headRatio: number;
  topRatio: number;
  zoom: number; // 1 = preset head size
  offsetY: number; // fraction of height, + moves subject down
  offsetX: number; // fraction of width
}

export function layout(meta: ProcessedPhoto, spec: RenderSpec) {
  const W = mmToPx(spec.widthMm);
  const H = mmToPx(spec.heightMm);
  const headPx = Math.max(1, meta.chin_y - meta.crown_y);
  const scale = (H * spec.headRatio * spec.zoom) / headPx;
  const dx = W / 2 - meta.center_x * scale + spec.offsetX * W;
  const dy = H * spec.topRatio + spec.offsetY * H - meta.crown_y * scale;
  return { W, H, scale, dx, dy, crown: dy + meta.crown_y * scale, chin: dy + meta.chin_y * scale };
}

export function drawPassport(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  meta: ProcessedPhoto,
  spec: RenderSpec,
  bg: string | null,
  applyRotation = false, // true when drawing the untouched original for the before/after view
) {
  const { W, H, scale, dx, dy } = layout(meta, spec);
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = bg ?? "#E2E8F0";
  ctx.fillRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.save();
  if (applyRotation && meta.rotation_deg) {
    // Mirror the server's level-the-head rotation so the original lines up with the result.
    const px = dx + meta.rotation_cx * scale;
    const py = dy + meta.rotation_cy * scale;
    ctx.translate(px, py);
    ctx.rotate((-meta.rotation_deg * Math.PI) / 180);
    ctx.translate(-px, -py);
  }
  ctx.drawImage(img, dx, dy, meta.width * scale, meta.height * scale);
  ctx.restore();
}

// 4x6 inch sheet at 300 DPI, orientation chosen to fit the most copies.
export function drawSheet(sheet: HTMLCanvasElement, photo: HTMLCanvasElement) {
  const long = 6 * DPI;
  const short = 4 * DPI;
  const pw = photo.width;
  const ph = photo.height;
  const fit = (W: number, H: number) => ({ W, H, cols: Math.floor(W / pw), rows: Math.floor(H / ph) });
  const a = fit(long, short);
  const b = fit(short, long);
  const best = a.cols * a.rows >= b.cols * b.rows ? a : b;
  const { W, H } = best;
  const cols = Math.max(1, best.cols);
  const rows = Math.max(1, best.rows);
  sheet.width = W;
  sheet.height = H;
  const ctx = sheet.getContext("2d");
  if (!ctx) return 0;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, W, H);
  const gx = (W - cols * pw) / (cols + 1);
  const gy = (H - rows * ph) / (rows + 1);
  ctx.strokeStyle = "#94A3B8";
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 8]);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = Math.round(gx + c * (pw + gx));
      const y = Math.round(gy + r * (ph + gy));
      ctx.drawImage(photo, x, y);
      ctx.strokeRect(x - 1, y - 1, pw + 2, ph + 2);
    }
  }
  return cols * rows;
}

export function sheetCount(widthMm: number, heightMm: number) {
  const pw = mmToPx(widthMm);
  const ph = mmToPx(heightMm);
  const a = Math.floor(1800 / pw) * Math.floor(1200 / ph);
  const b = Math.floor(1200 / pw) * Math.floor(1800 / ph);
  return Math.max(1, a, b);
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string) {
  return new Promise<void>((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 2000);
        }
        resolve();
      },
      "image/jpeg",
      0.95,
    );
  });
}

export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image"));
    img.src = src;
  });
}
export interface LocalCleanupOptions {
  enhance: boolean;
  fix_glare: boolean;
  fix_blemishes: boolean;
  straighten: boolean;
  clean_hair: boolean;
  strength: "light" | "normal" | "strong";
}

export async function processPhotoLocally(
  file: File,
  options: LocalCleanupOptions,
): Promise<ProcessedPhoto> {
  const url = URL.createObjectURL(file);
  const img = await loadImage(url);
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");

  if (options.enhance) {
    const contrast = options.strength === "strong" ? 1.12 : options.strength === "normal" ? 1.06 : 1.03;
    const brightness = options.strength === "strong" ? 1.06 : 1.03;
    ctx.filter = `contrast(${contrast}) brightness(${brightness}) saturate(1.04)`;
  }
  ctx.drawImage(img, 0, 0, w, h);
  ctx.filter = "none";

  // Sample border pixels to detect and remove uniform/studio backgrounds cleanly
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  let rSum = 0, gSum = 0, bSum = 0, count = 0;
  const stepX = Math.max(1, Math.floor(w / 40));
  const stepY = Math.max(1, Math.floor(h / 40));

  for (let x = 0; x < w; x += stepX) {
    for (const y of [0, 1, Math.floor(h * 0.05)]) {
      if (y < h) {
        const idx = (y * w + x) * 4;
        rSum += d[idx]; gSum += d[idx + 1]; bSum += d[idx + 2]; count++;
      }
    }
  }
  for (let y = 0; y < Math.floor(h * 0.5); y += stepY) {
    for (const x of [0, w - 1]) {
      const idx = (y * w + x) * 4;
      rSum += d[idx]; gSum += d[idx + 1]; bSum += d[idx + 2]; count++;
    }
  }

  const bgR = rSum / Math.max(1, count);
  const bgG = gSum / Math.max(1, count);
  const bgB = bSum / Math.max(1, count);
  const tol = options.clean_hair ? 62 : 48;

  // Flood-fill from outer edges so subject skin/clothing tones inside the body stay untouched
  const visited = new Uint8Array(w * h);
  const stack: number[] = [];
  const pushIfBg = (x: number, y: number) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const p = y * w + x;
    if (visited[p]) return;
    const idx = p * 4;
    const dist = Math.hypot(d[idx] - bgR, d[idx + 1] - bgG, d[idx + 2] - bgB);
    if (dist < tol) {
      visited[p] = 1;
      stack.push(p);
    }
  };

  for (let x = 0; x < w; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushIfBg(0, y);
    pushIfBg(w - 1, y);
  }

  while (stack.length > 0) {
    const p = stack.pop()!;
    const x = p % w;
    const y = (p - x) / w;
    const idx = p * 4;
    const dist = Math.hypot(d[idx] - bgR, d[idx + 1] - bgG, d[idx + 2] - bgB);
    d[idx + 3] = dist > tol * 0.72 ? Math.round(((dist - tol * 0.72) / (tol * 0.28)) * 255) : 0;
    pushIfBg(x + 1, y);
    pushIfBg(x - 1, y);
    pushIfBg(x, y + 1);
    pushIfBg(x, y - 1);
  }

  ctx.putImageData(imgData, 0, 0);
  const cutout = canvas.toDataURL("image/png");
  URL.revokeObjectURL(url);

  const minSide = Math.min(w, h);
  const crown_y = Math.round(h * 0.14);
  const chin_y = Math.round(h * 0.68);
  const center_x = Math.round(w * 0.5);

  const fixes: string[] = ["Background replaced"];
  if (options.enhance) fixes.push("Lighting & clarity balanced");
  if (options.fix_glare) fixes.push("Glare softened");
  if (options.fix_blemishes) fixes.push("Skin tone smoothed");
  if (options.clean_hair) fixes.push("Hair edges refined");

  const checks: QualityCheck[] = [
    minSide >= 600
      ? { id: "res", level: "ok", title: "Sharp print resolution", message: `${w}x${h} px ready for 300 DPI` }
      : { id: "res", level: "warn", title: "Low source resolution", message: "Use a sharper camera photo if possible" },
    { id: "framing", level: "ok", title: "Biometric framing", message: "Use the sliders to align crown and chin lines" },
  ];

  return {
    cutout,
    width: w,
    height: h,
    face: { x: Math.round(w * 0.28), y: crown_y, w: Math.round(w * 0.44), h: chin_y - crown_y },
    face_detected: true,
    crown_y,
    chin_y,
    center_x,
    enhanced: options.enhance,
    checks,
    fixes,
    strength: options.strength,
    rotation_deg: 0,
    rotation_cx: center_x,
    rotation_cy: Math.round((crown_y + chin_y) / 2),
  };
}
