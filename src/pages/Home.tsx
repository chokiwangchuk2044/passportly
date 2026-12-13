import { motion } from "motion/react";
import { BadgeCheck, Eraser, Gift, Lock, Printer, ShieldCheck, Sparkles, Upload, Wand2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import Studio from "@/components/studio/Studio";
import { FaceGuide, FreeStamp, PassportBook, PlaneDoodle, PrivacySeal, ScissorsSticker, VisaStamp } from "@/components/ClipArt";
import { PRESETS } from "@/lib/passport";
import { cn } from "@/lib/utils";

const STEPS = [
  { icon: Upload, title: "Drop any photo", body: "A selfie against a messy wall is fine. Drag in one photo or a whole batch." },
  { icon: Eraser, title: "AI cleans it up", body: "Background removed with your outline kept exactly as-is, loose specks cleared, glare and spots softened, head and shoulders levelled — face shape untouched." },
  { icon: Wand2, title: "Pick country & colour", body: "Exact size presets with auto head positioning, plus any background colour a country requires." },
  { icon: Printer, title: "Download & print", body: "Get a 300 DPI JPG for online forms, or a 4x6 in sheet with several copies for a cheap print." },
];

const FAQ = [
  { q: "Is it really free?", a: "Yes. 100% free with unlimited photos, no watermarks and no credit card. You don't even need an account. Just drop your photo and download." },
  { q: "Do you store my photos?", a: "Never. Photos are processed in server memory and discarded the moment your result is returned. Sizing, colours and print sheets are generated right in your browser." },
  { q: "Will it change my face?", a: "No reshaping, ever. We balance lighting and colour, reduce grain, sharpen, soften glasses glare and smooth tiny spots on clear skin. You can switch off glare and spot fixes if your passport office forbids any retouching." },
  { q: "Can I print at a pharmacy or photo kiosk?", a: "Yes. Download the 4x6 in print sheet and order a standard 4x6 photo print. Cut along the dashed lines." },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <SiteHeader />

      {/* Free banner */}
      <div className="border-b border-emerald-100 bg-[#ECFDF5]" data-testid="free-statement-banner">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 py-2 text-xs font-semibold text-emerald-800 sm:text-sm">
          <span className="inline-flex items-center gap-1.5"><Gift className="size-4" /> 100% free forever — no watermark, no paywall</span>
          <span className="hidden sm:inline text-emerald-300">•</span>
          <span className="inline-flex items-center gap-1.5"><Lock className="size-4" /> Photos never stored</span>
        </div>
      </div>

      {/* Hero */}
      <section className="relative overflow-clip">
        <div className="pointer-events-none absolute -top-40 -left-40 size-[520px] rounded-full bg-[#0F52BA]/10 blur-3xl" />
        <div className="pointer-events-none absolute top-40 -right-32 size-[420px] rounded-full bg-[#00A86B]/10 blur-3xl" />
        <PlaneDoodle className="pointer-events-none absolute top-6 left-[38%] hidden w-56 opacity-70 lg:block" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-start gap-10 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:pt-16">
          <div className="relative flex flex-col justify-center space-y-6 lg:col-span-5 lg:pt-6">
            <div className="flex items-center justify-between gap-4">
            <span
              className="inline-flex w-fit items-center gap-2 rounded-full border border-[#FF6B35]/30 bg-[#FF6B35]/10 px-3 py-1 text-xs font-bold tracking-wider text-[#C2410C] uppercase"
              data-testid="free-statement-badge"
            >
              <Sparkles className="size-3.5" /> 100% Free · Unlimited photos
            </span>
            <FreeStamp className="w-24 shrink-0 animate-stamp-in sm:w-28" style={{ ["--r" as string]: "-12deg" }} />
            </div>
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-4xl leading-[1.05] font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem]"
            >
              Passport photos in seconds.{" "}
              <span className="relative whitespace-nowrap text-[#0F52BA]">
                Free.
                <svg viewBox="0 0 200 20" className="absolute -bottom-2 left-0 w-full" aria-hidden>
                  <path d="M3 14 C60 2 140 2 197 12" fill="none" stroke="#FF6B35" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </span>
            </motion.h1>
            <p className="max-w-md text-base leading-relaxed text-slate-600 sm:text-lg">
              Turn any photo into a compliant passport or visa photo. AI swaps the background to the exact colour your country
              needs, cleans up stray hairs, glare and spots, and makes it crisp and clear — without reshaping your face.
            </p>
            <div
              className="flex w-fit items-center gap-3 rounded-2xl border border-emerald-200 bg-white/80 p-3 pr-4 shadow-sm backdrop-blur"
              data-testid="privacy-statement-badge"
            >
              <ShieldCheck className="size-9 shrink-0 text-[#00A86B]" />
              <div>
                <p className="text-sm font-bold text-slate-900">100% private</p>
                <p className="text-xs text-slate-600">Processed in memory, deleted instantly. We store nothing.</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a href="#studio" className={cn(buttonVariants({ size: "lg" }), "h-12 bg-[#0F52BA] px-6 text-white shadow-lg shadow-blue-900/20 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#0D4195]")} data-testid="hero-start-cta">
                Make my passport photo
              </a>
              <span className="text-sm font-medium text-slate-600" data-testid="hero-no-signup-note">No sign-up · No email · No card</span>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
              {["No sign-up", "No watermark", "300 DPI", "20+ country presets", "Batch upload"].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5"><BadgeCheck className="size-4 text-[#00A86B]" /> {t}</span>
              ))}
            </div>
          </div>

          <div className="relative w-full lg:col-span-7">
            <PrivacySeal className="pointer-events-none absolute -top-20 right-8 z-10 hidden w-20 animate-float sm:block" style={{ ["--r" as string]: "-8deg" }} />
            <ScissorsSticker className="pointer-events-none absolute -bottom-12 -left-10 z-10 hidden w-32 animate-wiggle sm:block" style={{ ["--r" as string]: "6deg" }} />
            <Studio />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="relative border-y border-slate-200 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-bold tracking-wider text-[#0F52BA] uppercase">How it works</p>
              <h2 className="mt-2 max-w-xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">From selfie to passport-ready in four steps</h2>
            </div>
            <VisaStamp className="w-48 -rotate-6 opacity-90" label="APPROVED" />
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <div
                key={s.title}
                className={cn(
                  "group relative rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg",
                  i % 2 === 1 && "lg:translate-y-6 lg:hover:translate-y-5",
                )}
                data-testid={`how-step-${i + 1}`}
              >
                <span className="absolute top-5 right-5 font-mono text-xs text-slate-400">0{i + 1}</span>
                <span className="flex size-11 items-center justify-center rounded-xl bg-white text-[#0F52BA] shadow-sm ring-1 ring-slate-200 transition-transform duration-300 group-hover:rotate-[-6deg]">
                  <s.icon className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Countries */}
      <section id="countries" className="relative overflow-hidden py-20">
        <PassportBook className="pointer-events-none absolute top-10 -right-6 hidden w-32 rotate-12 opacity-90 md:block" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-wider text-[#0F52BA] uppercase">Country presets</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">The right size and the right background colour</h2>
          <p className="mt-3 max-w-xl text-slate-600">Some countries want white, others grey, blue or even red. Pick from 20+ passport and visa presets (or set a custom size) and we position your head to spec automatically.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PRESETS.filter((p) => p.id !== "custom").map((p) => (
              <div key={p.id} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md" data-testid={`country-card-${p.id}`}>
                <span className="text-3xl leading-none">{p.flag}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-heading font-bold text-slate-900">{p.country}{p.group === "Visas" && <span className="ml-1.5 rounded bg-blue-50 px-1.5 py-0.5 align-middle text-[10px] font-bold text-[#0F52BA] uppercase">Visa</span>}</p>
                  <p className="font-mono text-xs text-slate-500">{p.label}</p>
                  <p className="mt-2 text-xs text-slate-600">{p.bgNote}</p>
                  {p.recommendedBg.length > 0 && (
                    <div className="mt-2 flex gap-1.5">
                      {p.recommendedBg.map((c) => (
                        <span key={c} className="size-5 rounded-full border border-slate-300" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Promise bento */}
      <section className="pb-20">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 sm:px-6 md:grid-cols-5 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-[#0F52BA] p-8 text-white md:col-span-3">
            <FreeStamp className="absolute -right-6 -bottom-8 w-44 opacity-30 [&_*]:stroke-white [&_text]:fill-white" />
            <p className="text-xs font-bold tracking-wider text-blue-200 uppercase">Our free promise</p>
            <h3 className="mt-3 max-w-md text-3xl font-extrabold tracking-tight">Studios charge $15 for this. We charge nothing.</h3>
            <p className="mt-3 max-w-md text-blue-100">Unlimited passport photos, unlimited print sheets, unlimited re-dos. No accounts, no watermarks, no trial, no hidden upgrade.</p>
            <a href="#studio" className={cn(buttonVariants({ size: "lg" }), "mt-6 h-11 bg-white text-[#0F52BA] hover:bg-blue-50")} data-testid="promise-start-cta">
              Start free now
            </a>
          </div>
          <div className="relative overflow-hidden rounded-3xl border border-emerald-200 bg-[#ECFDF5] p-8 md:col-span-2">
            <FaceGuide className="absolute -right-4 -bottom-6 w-28 rotate-6 opacity-90" />
            <p className="text-xs font-bold tracking-wider text-emerald-700 uppercase">Your face, untouched but enhanced</p>
            <h3 className="mt-3 max-w-[15rem] text-2xl font-extrabold tracking-tight text-emerald-950">Clearer — never reshaped.</h3>
            <p className="mt-3 max-w-[15rem] text-sm text-emerald-800">Auto light, colour and sharpness fixes plus glare and spot clean-up. Features are never moved or reshaped.</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-slate-200 bg-white py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-4">
            <p className="text-xs font-bold tracking-wider text-[#0F52BA] uppercase">FAQ</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Questions, answered</h2>
          </div>
          <div className="divide-y divide-slate-200 lg:col-span-8">
            {FAQ.map((f, i) => (
              <details key={f.q} className="group py-5" data-testid={`faq-item-${i + 1}`}>
                <summary className="flex cursor-pointer list-none items-center justify-between font-heading text-lg font-semibold text-slate-900">
                  {f.q}
                  <span className="ml-4 text-2xl text-slate-400 transition-transform duration-200 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-2xl text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
