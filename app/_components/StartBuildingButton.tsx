"use client";

import Link from "next/link";
import { Show } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function StartBuildingButton({ label }: { label: string }) {
    return (
        <>
            <Show when="signed-in">
                <Button asChild size="lg" className="h-11 px-6">
                    <Link href="/dashboard">
                        {label}
                        <ArrowRight data-icon="inline-end" />
                    </Link>
                </Button>
            </Show>
            <Show when="signed-out">
                <Button asChild size="lg" className="h-11 px-6">
                    <Link href="/sign-up">
                        {label}
                        <ArrowRight data-icon="inline-end" />
                    </Link>
                </Button>
            </Show>
        </>
    );
}
