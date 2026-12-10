"use client";

import { useState } from "react";
import { Check, Copy, Info } from "lucide-react";
import { toast } from "sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// The story sections, in the order the full description should follow
const SECTIONS = [
    { title: "The problem", body: "why and for whom" },
    { title: "How I built it", body: "decisions, trade-offs" },
    { title: "Screens", body: "2 to 4, images go in Gallery" },
    { title: "What I'd do differently", body: "hard parts, lessons" },
    { title: "Where it is now", body: "results or status" },
];

const PROMPT = `Write the full description for one project on my developer portfolio. It opens as the project's case study page.

Read the links at the end before writing: the live site, the GitHub repository (README, code and commit history) and my LinkedIn post or profile. Use only what you find there. Don't invent numbers, users, clients or results. Where you need a fact you can't find, write [fill in: what's missing] so I can add it.

Use exactly these five sections, in this order, each with its title as a heading:

1. The problem
Why the project exists and who it's for. Start with the person and the situation, not the technology.

2. How I built it
The main decisions and the trade-offs behind them: the stack and why, how the main parts fit together, and anything I chose not to do. Name tools only where the choice mattered.

3. Screens
List the two to four screens most worth showing, one line each: which screen, and what someone should notice in it. (I'll add the screenshots myself.)

4. What I'd do differently
What was hard and what I learned, as one section. Be honest and specific: what went wrong or took longer, and what I'd change next time.

5. Where it is now
Results or current status: live or not, who uses it, what happened after launch, what's next.

How to write it:
- First person ("I"), plain and direct, like I'm explaining it to another developer.
- Short paragraphs of two to four sentences. A short bullet list is fine where it helps.
- 350 to 600 words in total.
- No hype or filler words such as "seamless", "robust", "cutting-edge", "leverage", "passionate" or "journey".
- No emoji, and no intro or sign-off: reply with the description only, ready to paste.

Links:
Live site:
GitHub:
LinkedIn: `;

export function DescriptionGuide() {
    const [copied, setCopied] = useState(false);

    async function copyPrompt() {
        try {
            await navigator.clipboard.writeText(PROMPT);
            setCopied(true);
            toast.success("Prompt copied. Paste it into any AI, then add your links at the end.");
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error("Couldn't copy. Your browser blocked the clipboard.");
        }
    }

    return (
        <Popover>
            <PopoverTrigger
                type="button"
                aria-label="How to write the full description"
                title="How to write the full description"
                className="-my-2 -mr-2 inline-flex size-10 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal cursor-pointer data-[state=open]:bg-surface-2 data-[state=open]:text-ink"
            >
                <Info aria-hidden className="size-[18px]" />
            </PopoverTrigger>
            <PopoverContent
                align="end"
                sideOffset={6}
                collisionPadding={12}
                className="w-[min(288px,calc(100vw-24px))] rounded-xl border-line-2 bg-surface p-3 text-ink shadow-xl"
            >
                <div className="flex items-center justify-between gap-2">
                    <p className="label-mono text-ink-muted">Story order</p>
                    <button
                        type="button"
                        onClick={copyPrompt}
                        title="Copy a prompt for any AI. Add your links at the end."
                        className="-mr-1 inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-signal transition-colors hover:bg-signal/10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
                    >
                        {copied ? <Check aria-hidden className="size-3.5" /> : <Copy aria-hidden className="size-3.5" />}
                        {copied ? "Copied" : "Copy AI prompt"}
                    </button>
                </div>
                <ol className="mt-2 space-y-1.5">
                    {SECTIONS.map((s, i) => (
                        <li key={s.title} className="flex gap-2 text-[13px] leading-snug">
                            <span className="w-3 shrink-0 font-mono text-ink-faint">{i + 1}</span>
                            <span>
                                <span className="font-medium text-ink">{s.title}</span>
                                <span className="text-ink-muted"> · {s.body}</span>
                            </span>
                        </li>
                    ))}
                </ol>
            </PopoverContent>
        </Popover>
    );
}
