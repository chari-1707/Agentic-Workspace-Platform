import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FileText, Kanban, PenTool } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FeatureMock } from "@/app/_components/FeatureMocks";
import {
    AUDIENCE_STRIP,
    CLOSING_CTA,
    FEATURES_SECTION,
    FOOTER_CONTENT,
    HERO_CONTENT,
    HOW_IT_WORKS_SECTION,
    PRICING_SECTION,
    type FeatureIconKey,
} from "@/app/_data/landing";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PricingTable } from "@clerk/nextjs";

const PRICING_TAB =
    "rounded-full px-5 py-1.5 data-active:bg-primary data-active:text-primary-foreground dark:data-active:bg-primary dark:data-active:text-primary-foreground";

const FEATURE_ICONS: Record<FeatureIconKey, typeof PenTool> = {
    "pen-tool": PenTool,
    "file-text": FileText,
    kanban: Kanban,
};

export default function Home() {
    return (
        <main className="flex flex-1 flex-col">
            <section className="topo-bg flex flex-col items-center px-6 pt-20 pb-24 text-center md:pt-28 md:pb-32">
                <p className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase">
                    <span className="size-1.5 rotate-45 bg-primary" aria-hidden="true" />
                    {HERO_CONTENT.eyebrow}
                </p>

                <h1 className="mt-6 max-w-3xl text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-6xl md:text-7xl">
                    {HERO_CONTENT.headline.before}
                    <span className="text-primary">{HERO_CONTENT.headline.highlight}</span>
                    {HERO_CONTENT.headline.after}
                </h1>

                <p className="mt-6 max-w-xl text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
                    {HERO_CONTENT.subtitle}
                </p>

                <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
                    <Button asChild size="lg" className="h-11 px-6">
                        <Link href={HERO_CONTENT.primaryCta.href}>
                            {HERO_CONTENT.primaryCta.label}
                            <ArrowRight data-icon="inline-end" />
                        </Link>
                    </Button>
                    <Button asChild variant="outline" size="lg" className="h-11 px-6">
                        <Link href={HERO_CONTENT.secondaryCta.href}>{HERO_CONTENT.secondaryCta.label}</Link>
                    </Button>
                </div>

                <div className="survey-frame scroll-tilt mt-20 w-full max-w-7xl">
                    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xl shadow-black/50">
                        <video
                            autoPlay
                            muted
                            loop
                            playsInline
                            poster={HERO_CONTENT.video.poster}
                            className="block aspect-video w-full object-cover"
                        >
                            <source src={HERO_CONTENT.video.webm} type="video/webm" />
                            <source src={HERO_CONTENT.video.mp4} type="video/mp4" />
                        </video>
                    </div>
                </div>
            </section>

            {/* Audience strip */}
            <section className="border-y border-border/70 bg-card/30 px-6 py-8">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-4 text-center md:flex-row md:gap-10">
                    <p className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
                        {AUDIENCE_STRIP.label}
                    </p>
                    <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm text-foreground/80">
                        {AUDIENCE_STRIP.groups.map(group => (
                            <li key={group} className="inline-flex items-center gap-2 capitalize">
                                <span className="size-1 rotate-45 bg-primary/80" aria-hidden="true" />
                                {group}
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* Features section */}
            <section id="product" className="scroll-mt-20 px-6 py-24 md:py-32">
                <div className="mx-auto max-w-6xl">
                    <div className="mx-auto max-w-2xl text-center">
                        <p className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase">
                            <span className="size-1.5 rotate-45 bg-primary" aria-hidden="true" />
                            {FEATURES_SECTION.eyebrow}
                        </p>
                        <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
                            {FEATURES_SECTION.headline}
                        </h2>
                    </div>

                    <div className="mt-20 flex flex-col gap-24 md:mt-24 md:gap-32">
                        {FEATURES_SECTION.features.map((feature, index) => {
                            const Icon = FEATURE_ICONS[feature.icon];
                            const isReversed = index % 2 === 1;

                            return (
                                <div key={feature.id} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                                    <div className={isReversed ? "lg:order-2" : undefined}>
                                        <div className="inline-flex size-10 items-center justify-center rounded-lg border border-primary/25 bg-accent/60 text-primary">
                                            <Icon className="size-5" aria-hidden="true" />
                                        </div>

                                        <h3 className="mt-5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                                            {feature.title}
                                        </h3>

                                        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                                            {feature.description}
                                        </p>

                                        <ul className="mt-6 space-y-3">
                                            {feature.bullets.map(bullet => (
                                                <li
                                                    key={bullet}
                                                    className="flex items-start gap-3 text-sm leading-relaxed text-foreground/85"
                                                >
                                                    <span
                                                        className="mt-2 size-1.5 shrink-0 rotate-45 bg-primary"
                                                        aria-hidden="true"
                                                    />
                                                    <span>{bullet}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <div className={isReversed ? "lg:order-1" : undefined}>
                                        <FeatureMock type={feature.mock} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* How it works section */}
            <section id="how-it-works" className="scroll-mt-20 border-t border-border/70 px-6 py-24 md:py-32">
                <div className="mx-auto max-w-6xl">
                    <div className="mx-auto max-w-2xl text-center">
                        <p className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase">
                            <span className="size-1.5 rotate-45 bg-primary" aria-hidden="true" />
                            {HOW_IT_WORKS_SECTION.eyebrow}
                        </p>
                        <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
                            {HOW_IT_WORKS_SECTION.headline}
                        </h2>
                    </div>

                    <ol className="mt-16 grid gap-10 md:mt-20 md:grid-cols-3 md:gap-8">
                        {HOW_IT_WORKS_SECTION.steps.map((item, index) => {
                            const isLast = index === HOW_IT_WORKS_SECTION.steps.length - 1;

                            return (
                                <li key={item.step} className="relative flex gap-5 md:flex-col md:gap-6">
                                    {/* Vertical route line (mobile) */}
                                    {!isLast && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute top-14 -bottom-8 left-6 border-l border-dashed border-primary/40 md:hidden"
                                        />
                                    )}

                                    <div className="relative flex shrink-0 items-center">
                                        <div className="relative flex size-12 items-center justify-center rounded-xl border border-primary/40 bg-card font-mono text-sm font-semibold text-primary shadow-sm">
                                            {item.step}
                                            <span
                                                aria-hidden="true"
                                                className="absolute -right-1 -bottom-1 size-2 rotate-45 bg-primary"
                                            />
                                        </div>

                                        {/* Horizontal route line (desktop) */}
                                        {!isLast && (
                                            <span
                                                aria-hidden="true"
                                                className="hidden md:absolute md:top-1/2 md:left-14 md:-right-6 md:block md:border-t md:border-dashed md:border-primary/40"
                                            />
                                        )}
                                    </div>

                                    <div className="pt-1 md:pt-0">
                                        <h3 className="text-xl font-semibold tracking-tight text-foreground">
                                            {item.title}
                                        </h3>
                                        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                                            {item.description}
                                        </p>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                </div>
            </section>

            {/* Pricing placeholder section */}
            <section id="pricing" className="scroll-mt-20 border-t border-border/70 px-6 py-24 md:py-32">
                <div className="mx-auto max-w-6xl">
                    <div className="mx-auto max-w-2xl text-center">
                        <p className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase">
                            <span className="size-1.5 rotate-45 bg-primary" aria-hidden="true" />
                            {PRICING_SECTION.eyebrow}
                        </p>
                        <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
                            {PRICING_SECTION.headline}
                        </h2>
                    </div>
                </div>
                <Tabs defaultValue="account" className="mx-auto max-w-5xl items-center gap-10">
                    <TabsList>
                        <TabsTrigger value="user" className={PRICING_TAB}>
                            Account
                        </TabsTrigger>
                        <TabsTrigger value="organization" className={PRICING_TAB}>
                            Team
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="user" className="w-full">
                        <PricingTable for="user" />
                    </TabsContent>

                    <TabsContent value="organization" className="w-full">
                        <PricingTable for="organization" />
                    </TabsContent>
                </Tabs>
            </section>

            {/* Closing CTA */}
            <section className="topo-bg flex flex-col items-center border-t border-border/70 px-6 py-24 text-center md:py-32">
                <Image
                    src={CLOSING_CTA.mascot.src}
                    alt={CLOSING_CTA.mascot.alt}
                    width={1975}
                    height={1975}
                    className="size-20 object-contain drop-shadow-[0_0_28px_oklch(0.74_0.16_55/0.2)] sm:size-24"
                />
                <h2 className="mt-7 max-w-2xl text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
                    {CLOSING_CTA.headline.before}
                    <span className="text-primary">{CLOSING_CTA.headline.highlight}</span>
                    {CLOSING_CTA.headline.after}
                </h2>
                <p className="mt-4 max-w-lg text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
                    {CLOSING_CTA.subtitle}
                </p>
                <div className="mt-9">
                    <Button asChild size="lg" className="h-11 px-6">
                        <Link href={CLOSING_CTA.cta.href}>
                            {CLOSING_CTA.cta.label}
                            <ArrowRight data-icon="inline-end" />
                        </Link>
                    </Button>
                </div>
            </section>

            <footer className="border-t border-border/70 bg-background px-6 py-8">
                <div className="mx-auto flex max-w-6xl items-center justify-center">
                    <p className="font-mono text-xs tracking-wide text-muted-foreground">{FOOTER_CONTENT.credit}</p>
                </div>
            </footer>
        </main>
    );
}
