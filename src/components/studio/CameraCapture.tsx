import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, RefreshCw, SwitchCamera, Check, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const TIPS = ["Face the camera, shoulders square", "Even light on your face, no shadows", "Plain wall behind you", "Neutral expression, eyes open"];

// Webcam / phone camera capture with a face guide. Produces a JPEG File for the Studio queue.
export default function CameraCapture({
  open,
  onOpenChange,
  onCapture,
  retake,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCapture: (file: File) => void;
  retake?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fallbackRef = useRef<HTMLInputElement>(null);
  const [facing, setFacing] = useState<"user" | "environment">("user");
  const [error, setError] = useState<string | null>(null);
  const [shot, setShot] = useState<{ url: string; blob: Blob } | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [useTimer, setUseTimer] = useState(true);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  // Start / restart the camera while the dialog is open and no shot is being reviewed.
  useEffect(() => {
    if (!open || shot) return;
    let cancelled = false;
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Your browser can't open the camera here. Use the button below to take a photo instead.");
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => undefined);
        }
      })
      .catch((e: unknown) => {
        const name = e instanceof DOMException ? e.name : "";
        setError(
          name === "NotAllowedError"
            ? "Camera access was blocked. Allow camera access in your browser, or take a photo with the button below."
            : "We couldn't find a camera. Take a photo with the button below instead.",
        );
      });
    return () => {
      cancelled = true;
      stop();
    };
  }, [open, facing, shot, stop]);

  useEffect(() => {
    if (!open) {
      setShot(null);
      setCountdown(null);
    }
  }, [open]);

  const capture = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(v, 0, 0); // saved un-mirrored, like a real photo
    c.toBlob((blob) => blob && setShot({ url: URL.createObjectURL(blob), blob }), "image/jpeg", 0.95);
  };

  const startCapture = () => {
    if (!useTimer) return capture();
    let n = 3;
    setCountdown(n);
    const tick = () => {
      n -= 1;
      if (n <= 0) {
        setCountdown(null);
        capture();
      } else {
        setCountdown(n);
        setTimeout(tick, 1000);
      }
    };
    setTimeout(tick, 1000);
  };

  const usePhoto = () => {
    if (!shot) return;
    onCapture(new File([shot.blob], `camera-${Date.now()}.jpg`, { type: "image/jpeg" }));
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl" data-testid="camera-dialog">
        <DialogHeader>
          <DialogTitle>{retake ? "Retake your photo" : "Take a photo"}</DialogTitle>
          <DialogDescription>Line your face up with the oval. Nothing is saved until you choose "Use this photo".</DialogDescription>
        </DialogHeader>

        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-900" data-testid="camera-viewport">
          {shot ? (
            <img src={shot.url} alt="Captured" className="h-full w-full object-cover" data-testid="camera-shot-preview" />
          ) : error ? (
            <div className="flex h-full items-center justify-center p-6 text-center text-sm text-slate-200" data-testid="camera-error">{error}</div>
          ) : (
            <>
              <video ref={videoRef} playsInline muted className={cn("h-full w-full object-cover", facing === "user" && "-scale-x-100")} data-testid="camera-video" />
              <svg viewBox="0 0 400 300" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
                <defs>
                  <mask id="oval-cut">
                    <rect width="400" height="300" fill="white" />
                    <ellipse cx="200" cy="135" rx="70" ry="92" fill="black" />
                  </mask>
                </defs>
                <rect width="400" height="300" fill="rgb(15 23 42 / 0.45)" mask="url(#oval-cut)" />
                <ellipse cx="200" cy="135" rx="70" ry="92" fill="none" stroke="#38BDF8" strokeWidth="2" strokeDasharray="6 5" />
                <path d="M110 300 C120 245 160 232 200 232 C240 232 280 245 290 300" fill="none" stroke="#38BDF8" strokeWidth="2" strokeDasharray="6 5" />
                <line x1="40" y1="120" x2="360" y2="120" stroke="#38BDF8" strokeOpacity="0.5" strokeWidth="1" strokeDasharray="3 4" />
              </svg>
              {countdown !== null && (
                <div className="absolute inset-0 flex items-center justify-center" data-testid="camera-countdown">
                  <span className="font-heading text-7xl font-extrabold text-white drop-shadow-lg">{countdown}</span>
                </div>
              )}
            </>
          )}
        </div>

        {!shot && (
          <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-slate-600">
            {TIPS.map((t) => (
              <li key={t} className="flex items-center gap-1.5"><Check className="size-3 text-[#00A86B]" /> {t}</li>
            ))}
          </ul>
        )}

        <input
          ref={fallbackRef}
          type="file"
          accept="image/*"
          capture="user"
          className="hidden"
          data-testid="camera-fallback-input"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              onCapture(f);
              onOpenChange(false);
            }
            e.target.value = "";
          }}
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          {shot ? (
            <>
              <Button variant="outline" onClick={() => setShot(null)} data-testid="camera-retake-button">
                <RefreshCw className="size-4" /> Try again
              </Button>
              <Button className="bg-[#0F52BA] text-white hover:bg-[#0D4195]" onClick={usePhoto} data-testid="camera-use-photo-button">
                <Check className="size-4" /> Use this photo
              </Button>
            </>
          ) : error ? (
            <Button className="w-full bg-[#0F52BA] text-white hover:bg-[#0D4195]" onClick={() => fallbackRef.current?.click()} data-testid="camera-fallback-button">
              <Camera className="size-4" /> Take photo with device camera
            </Button>
          ) : (
            <>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setFacing((f) => (f === "user" ? "environment" : "user"))} data-testid="camera-flip-button">
                  <SwitchCamera className="size-4" /> Flip
                </Button>
                <Button variant={useTimer ? "secondary" : "outline"} size="sm" onClick={() => setUseTimer((t) => !t)} data-testid="camera-timer-toggle">
                  <Timer className="size-4" /> {useTimer ? "3s timer on" : "Timer off"}
                </Button>
              </div>
              <Button className="bg-[#0F52BA] text-white hover:bg-[#0D4195]" onClick={startCapture} disabled={countdown !== null} data-testid="camera-capture-button">
                <Camera className="size-4" /> Take photo
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
