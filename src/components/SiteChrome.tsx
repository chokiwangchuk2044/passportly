import { Link } from "react-router-dom";
import { Camera } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2" data-testid="nav-logo-link">
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#0F52BA] text-white shadow-md shadow-blue-900/20">
            <Camera className="size-5" />
          </span>
          <span className="font-heading text-lg font-extrabold tracking-tight text-slate-900">
            PassPortly<span className="text-[#0F52BA]">.</span>
          </span>
          <span className="ml-1 hidden rounded-full bg-[#FF6B35]/10 px-2 py-0.5 text-[10px] font-bold text-[#FF6B35] sm:inline" data-testid="nav-free-pill">
            FREE
          </span>
        </Link>
        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          <a href="#how" className="transition-colors hover:text-slate-900" data-testid="nav-how-link">How it works</a>
          <a href="#countries" className="transition-colors hover:text-slate-900" data-testid="nav-countries-link">Countries</a>
          <a href="#faq" className="transition-colors hover:text-slate-900" data-testid="nav-faq-link">FAQ</a>
        </nav>
        <div className="flex items-center gap-2">
          <span className="hidden text-xs font-medium text-emerald-700 sm:inline" data-testid="nav-no-signup-label">No sign-up needed</span>
          <a href="#studio" className={cn(buttonVariants({ size: "sm" }), "bg-[#0F52BA] text-white hover:bg-[#0D4195]")} data-testid="nav-start-button">
            Make my photo
          </a>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-[#0F172A] text-slate-300" data-testid="site-footer">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <p className="font-heading text-lg font-extrabold text-white">PassPortly<span className="text-[#38BDF8]">.</span></p>
          <p className="mt-2 max-w-xs text-sm text-slate-400">Professional passport & visa photos, free forever. Your photos are processed in memory and deleted instantly.</p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-white">Popular sizes</p>
          <ul className="mt-2 space-y-1 text-slate-400">
            <li>US passport 2 x 2 in</li>
            <li>UK / EU / India 35 x 45 mm</li>
            <li>China 33 x 48 mm · Canada 50 x 70 mm</li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-white">Our promise</p>
          <ul className="mt-2 space-y-1 text-slate-400">
            <li>100% free — no watermarks, no paywall</li>
            <li>Zero photo storage</li>
            <li>Your face is never changed</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} PassPortly Studio · Always check your government's latest photo rules before submitting.
      </div>
    </footer>
  );
}
