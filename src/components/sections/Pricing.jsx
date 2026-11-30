import { Link } from "react-router"
import { ArrowRightIcon, CheckIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import Reveal from "@/components/common/Reveal"
import { packages } from "@/data/site"
import { cn } from "@/lib/utils"
import SectionHeading from "./SectionHeading"
import { Em, Mark } from "@/components/common/Type"

const defaultTitle = <>Simple packages, <Em className="text-marigold">clear prices</Em></>
const defaultIntro =
  "Pick a starting point. Every package includes a mobile-friendly design, an enquiry form connected to Google Sheets and a WhatsApp chat button."

// Other pages (like /gyms) pass their own packages, heading and footer.
export default function Pricing({ items = packages, title = defaultTitle, intro = defaultIntro, children }) {
  return (
    <section id="pricing" data-tone="plum" className="px-4 py-20 sm:px-6 sm:py-28">
      <SectionHeading inverted eyebrow="Pricing" title={title} intro={intro} />
      <div className="mx-auto mt-14 grid max-w-5xl items-stretch gap-5 md:grid-cols-3">
        {items.map((pkg, i) => (
          <Reveal key={pkg.name} delay={i * 120} className="h-full">
          <article
            className={cn(
              "relative flex h-full flex-col rounded-2xl p-6 transition duration-300 ease-out hover:-translate-y-1",
              pkg.popular
                ? "border-2 border-marigold bg-background text-ink shadow-2xl shadow-black/30"
                : "border border-white/10 bg-band-soft text-white hover:border-white/25"
            )}
          >
            {pkg.popular && (
              <Badge className="absolute -top-3 right-5 rounded-full bg-marigold px-3 text-plum">
                Most popular
              </Badge>
            )}
            <h3 className="text-xl">{pkg.name}</h3>
            <p className={cn("mt-1 text-sm", pkg.popular ? "text-muted-foreground" : "text-white/65")}>
              {pkg.blurb}
            </p>
            <p className="mt-6 flex items-baseline gap-2">
              {pkg.from && (
                <span className={cn("text-sm", pkg.popular ? "text-muted-foreground" : "text-white/60")}>from</span>
              )}
              <span className="text-4xl font-semibold tracking-[-0.03em] tabular-nums">{pkg.price}</span>
              <span className={cn("text-xs", pkg.popular ? "text-muted-foreground" : "text-white/60")}>
                one-time
              </span>
            </p>
            <a
              href="#contact"
              data-package={pkg.name}
              className={cn(
                buttonVariants({ variant: pkg.popular ? "default" : "outline" }),
                "mt-6 h-10 rounded-full",
                !pkg.popular && "border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
              )}
            >
              Choose {pkg.name}
              <ArrowRightIcon className="transition-transform duration-300 group-hover/button:translate-x-0.5" />
            </a>
            <ul className="mt-6 space-y-2.5 text-sm">
              {pkg.features.map((feature) => (
                <li key={feature} className="flex gap-2.5">
                  <CheckIcon className="mt-0.5 size-4 shrink-0 text-marigold" />
                  <span className={pkg.popular ? "text-ink" : "text-white/85"}>{feature}</span>
                </li>
              ))}
            </ul>
          </article>
          </Reveal>
        ))}
      </div>
      {children ?? (
        <>
          <p className="mt-10 text-center text-sm text-white/55">
            Domain and hosting billed at actual cost. <Mark>No monthly fees.</Mark>
          </p>
          <p className="mt-3 text-center">
            <a
              href="#estimate"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-marigold underline-offset-4 hover:underline"
            >
              Need something different? Build your own package
              <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </a>
          </p>
          <Link
            to="/gyms"
            className="group mx-auto mt-8 flex w-fit max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl border border-white/15 bg-band-soft px-5 py-2.5 sm:rounded-full text-center text-sm text-white/80 transition-colors hover:border-marigold/60 hover:text-white"
          >
            <span className="rounded-full bg-marigold px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-plum uppercase">
              New
            </span>
            Running a gym or fitness studio? See gym packages
            <ArrowRightIcon className="size-4 text-marigold transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </>
      )}
    </section>
  )
}
