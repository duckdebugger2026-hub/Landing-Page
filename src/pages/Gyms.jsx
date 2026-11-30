import { useEffect, useState } from "react"
import { Accordion } from "@base-ui/react/accordion"
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BadgeIndianRupeeIcon,
  CalendarCheckIcon,
  DumbbellIcon,
  ImagesIcon,
  LayoutDashboardIcon,
  MonitorSmartphoneIcon,
  PlusIcon,
  SaladIcon,
} from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import DotField from "@/components/common/DotField"
import Reveal from "@/components/common/Reveal"
import { Em, Mark } from "@/components/common/Type"
import CoachFigure from "@/components/gym/CoachFigure"
import Footer from "@/components/layout/Footer"
import Header from "@/components/layout/Header"
import Contact from "@/components/sections/Contact"
import Pricing from "@/components/sections/Pricing"
import SectionHeading, { Eyebrow } from "@/components/sections/SectionHeading"
import { coachMoves, demoLinks, demoUrl, gymAddons, gymFaqs, gymFeatures, gymPackages } from "@/data/gym"
import { site } from "@/data/site"
import { useScrollTone } from "@/hooks/useScrollTone"
import { cn } from "@/lib/utils"

const links = [
  { label: "Demo", href: "#demo" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
]

const icons = {
  calendar: CalendarCheckIcon,
  dumbbell: DumbbellIcon,
  salad: SaladIcon,
  rupee: BadgeIndianRupeeIcon,
  images: ImagesIcon,
  panel: LayoutDashboardIcon,
}
const demoIcons = [MonitorSmartphoneIcon, LayoutDashboardIcon]

function Hero() {
  return (
    <section id="top" data-tone="petal" className="px-4 pt-14 pb-20 sm:px-6 sm:pt-20 sm:pb-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <Reveal>
          <Eyebrow>For gyms and fitness studios</Eyebrow>
          <h1 className="mt-5 text-[2.6rem] leading-[1.04] text-balance text-ink sm:text-[3.6rem]">
            A gym website that <Em>books classes</Em> and teaches the lifts
          </h1>
          <p className="mt-5 max-w-xl text-lg text-pretty text-muted-foreground">
            Members check the timetable, book a spot and learn proper form from an animated coach, all from
            their phone. You take attendance, track fees and send WhatsApp reminders from one staff panel.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#pricing" className={cn(buttonVariants(), "h-11 rounded-full px-6")}>
              See gym packages
              <ArrowRightIcon />
            </a>
            <a
              href={demoUrl + demoLinks[0].file}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-full bg-surface px-6")}
            >
              Try the live demo
              <ArrowUpRightIcon />
            </a>
          </div>
          <p className="mt-6 text-sm text-muted-foreground">
            One-time price from <span className="font-medium text-ink">₹14,999</span>. No monthly fees.
          </p>
        </Reveal>
        <Reveal delay={150}>
          <CoachFigure moves={coachMoves} />
        </Reveal>
      </div>
    </section>
  )
}

function Features() {
  return (
    <section id="features" data-tone="cream" className="px-4 py-20 sm:px-6 sm:py-28">
      <SectionHeading
        eyebrow="What's included"
        title={<>Built for how <Em>gyms</Em> actually run</>}
        intro="Fewer calls to the front desk about timings and prices, and a reason for members to open your site every week."
      />
      <div className="mx-auto mt-14 grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {gymFeatures.map((f, i) => {
          const Icon = icons[f.icon]
          return (
            <Reveal key={f.title} delay={(i % 3) * 100} className="h-full">
              <article className="h-full rounded-2xl border border-border bg-surface p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-11 place-items-center rounded-xl bg-haldi text-plum">
                    <Icon className="size-5" />
                  </span>
                  <span className="rounded-full border border-border px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
                    {f.tier === "Gym Starter" ? "All packages" : `From ${f.tier}`}
                  </span>
                </div>
                <h3 className="mt-5 text-xl text-ink">{f.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-pretty text-muted-foreground">{f.body}</p>
              </article>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

function Demo() {
  return (
    <section id="demo" data-tone="lilac" className="px-4 py-20 sm:px-6 sm:py-28">
      <SectionHeading
        eyebrow="Live demo"
        title={<>Try a <Em>real gym site</Em></>}
        intro="A working demo for a made-up gym. Book a class, watch the exercise coach, browse the gallery, then sign in to the staff panel as the owner or a trainer."
      />
      <div className="mx-auto mt-12 grid max-w-4xl gap-5 sm:grid-cols-2">
        {demoLinks.map((d, i) => {
          const Icon = demoIcons[i] || MonitorSmartphoneIcon
          return (
            <Reveal key={d.file} delay={i * 120} className="h-full">
              <a
                href={demoUrl + d.file}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-ink/25 hover:shadow-xl"
              >
                <span className="grid size-12 place-items-center rounded-xl bg-[#0e1630] text-[#f5c518]">
                  <Icon className="size-6" />
                </span>
                <h3 className="mt-6 text-2xl text-ink">{d.label}</h3>
                <p className="mt-2 flex-1 text-[15px] text-pretty text-muted-foreground">{d.detail}</p>
                <span className={cn(buttonVariants(), "mt-6 h-11 w-fit rounded-full px-6")}>
                  Open the demo
                  <ArrowUpRightIcon className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </a>
            </Reveal>
          )
        })}
      </div>
      <p className="mt-8 text-center text-sm text-muted-foreground">
        Opens in a new tab. The demo uses sample data, and anything you change stays in your browser.
      </p>
    </section>
  )
}

function Addons() {
  return (
    <div className="mx-auto mt-14 max-w-5xl">
      <p className="text-center font-mono text-[11px] tracking-[0.18em] text-white/55 uppercase">Add-ons</p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {gymAddons.map((a) => (
          <li
            key={a.name}
            className="flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-band-soft px-5 py-4"
          >
            <div>
              <p className="font-medium text-white">{a.name}</p>
              <p className="mt-0.5 text-sm text-white/60">{a.detail}</p>
            </div>
            <p className="shrink-0 text-sm font-medium text-marigold tabular-nums">{a.price}</p>
          </li>
        ))}
      </ul>
      <p className="mt-10 text-center text-sm text-white/55">
        50% to start and 50% before launch. Domain billed at actual cost. <Mark>No monthly fees.</Mark>
      </p>
    </div>
  )
}

function Faq() {
  const [open, setOpen] = useState([gymFaqs[0].q])
  return (
    <section id="faq" data-tone="petal" className="px-4 py-20 sm:px-6 sm:py-28">
      <SectionHeading eyebrow="FAQ" title={<>Gym owners <Em>usually ask</Em></>} />
      <Reveal delay={100} className="mx-auto mt-12 max-w-3xl">
        <Accordion.Root
          value={open}
          onValueChange={setOpen}
          className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface shadow-xl shadow-plum/5 dark:shadow-black/30"
        >
          {gymFaqs.map((f) => (
            <Accordion.Item key={f.q} value={f.q} className="group/item relative transition-colors duration-300 data-[open]:bg-glow/30">
              <span
                aria-hidden
                className="absolute inset-y-0 left-0 w-[3px] origin-top scale-y-0 bg-marigold transition-transform duration-300 group-data-[open]/item:scale-y-100"
              />
              <Accordion.Header>
                <Accordion.Trigger className="flex w-full items-center gap-4 px-5 py-5 text-left outline-none focus-visible:bg-background sm:px-6">
                  <span className="flex-1 font-sans text-base font-medium tracking-normal text-ink sm:text-[17px]">{f.q}</span>
                  <span className="grid size-8 shrink-0 place-items-center rounded-full border border-border text-ink transition-all duration-300 group-data-[open]/item:rotate-45 group-data-[open]/item:border-primary group-data-[open]/item:bg-primary group-data-[open]/item:text-primary-foreground">
                    <PlusIcon className="size-4" />
                  </span>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-300 ease-out data-[ending-style]:h-0 data-[starting-style]:h-0">
                <p className="px-5 pb-6 text-[15px] leading-relaxed text-pretty text-muted-foreground sm:px-6 sm:pr-16">{f.a}</p>
              </Accordion.Panel>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </Reveal>
    </section>
  )
}

export default function Gyms() {
  useScrollTone()
  useEffect(() => {
    const previous = document.title
    document.title = `Gym websites with class booking | ${site.name}`
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <>
      <DotField />
      <Header links={links} />
      <main>
        <Hero />
        <Features />
        <Demo />
        <Pricing
          items={gymPackages}
          title={<>Gym packages, <Em className="text-marigold">clear prices</Em></>}
          intro="Every gym package includes a mobile-friendly design, a WhatsApp chat button and enquiries straight to your Google Sheet."
        >
          <Addons />
        </Pricing>
        <Faq />
        <Contact
          packageList={gymPackages}
          defaultPackage="Gym Pro"
          title={<>Tell us about <Em>your gym</Em></>}
        />
      </main>
      <Footer home={false} />
    </>
  )
}
