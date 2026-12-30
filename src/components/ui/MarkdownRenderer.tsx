import React from "react";
import { slugifyVietnamese } from "@/lib/utils";

function renderInline(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-cream">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("*") && token.endsWith("*")) {
      return (
        <em key={idx} className="italic text-chestnut">
          {token.slice(1, -1)}
        </em>
      );
    }
    if (token.startsWith("`") && token.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded bg-white/8 px-1.5 py-0.5 font-mono text-[0.88em] text-chestnut"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      const isExternal = href.startsWith("http");
      return (
        <a
          key={idx}
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="text-chestnut underline decoration-chestnut/40 underline-offset-4 transition hover:text-cream hover:decoration-chestnut"
        >
          {label}
        </a>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

export function extractHeadings(markdown: string): { id: string; text: string; level: 2 | 3 }[] {
  const lines = markdown.split("\n");
  const result: { id: string; text: string; level: 2 | 3 }[] = [];
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.startsWith("## ")) {
      const text = line.replace(/^##\s+/, "").trim();
      result.push({ id: slugifyVietnamese(text), text, level: 2 });
    } else if (line.startsWith("### ")) {
      const text = line.replace(/^###\s+/, "").trim();
      result.push({ id: slugifyVietnamese(text), text, level: 3 });
    }
  }
  return result;
}

export function MarkdownRenderer({ content }: { content: string }) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i++;
      continue;
    }

    // Image ![alt](url)
    const imgMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      const [, alt, src] = imgMatch;
      elements.push(
        <figure key={`img-${i}`} className="my-7 overflow-hidden rounded-2xl border border-white/10 bg-obsidian-card">
          <img src={src} alt={alt} className="w-full object-cover" />
          {alt ? (
            <figcaption className="px-4 py-2.5 text-center font-mono text-xs text-cream-muted">
              {alt}
            </figcaption>
          ) : null}
        </figure>
      );
      i++;
      continue;
    }

    // H2
    if (line.startsWith("## ")) {
      const text = line.replace(/^##\s+/, "").trim();
      elements.push(
        <h2
          key={`h2-${i}`}
          id={slugifyVietnamese(text)}
          className="mt-10 mb-4 scroll-mt-28 text-2xl font-semibold tracking-tight text-cream sm:text-[1.7rem]"
        >
          {text}
        </h2>
      );
      i++;
      continue;
    }

    // H3
    if (line.startsWith("### ")) {
      const text = line.replace(/^###\s+/, "").trim();
      elements.push(
        <h3
          key={`h3-${i}`}
          id={slugifyVietnamese(text)}
          className="mt-7 mb-3 scroll-mt-28 text-lg font-semibold text-chestnut sm:text-xl"
        >
          {text}
        </h3>
      );
      i++;
      continue;
    }

    // Blockquote / Callout
    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().replace(/^>\s+/, ""));
        i++;
      }
      elements.push(
        <blockquote
          key={`bq-${i}`}
          className="my-6 rounded-2xl border border-chestnut/30 bg-chestnut/[0.07] px-5 py-4 text-[0.98rem] leading-relaxed text-cream/90"
        >
          {renderInline(quoteLines.join(" "))}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (line.startsWith("- ") || line.startsWith("* ")) {
      const items: string[] = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith("- ") || lines[i].trim().startsWith("* "))
      ) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} className="my-5 space-y-2.5 pl-1">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-3 leading-relaxed text-cream-muted">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-chestnut" />
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      elements.push(
        <ol key={`ol-${i}`} className="my-5 space-y-3 pl-1">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-3 leading-relaxed text-cream-muted">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-chestnut/30 bg-chestnut/10 font-mono text-xs text-chestnut">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph
    elements.push(
      <p key={`p-${i}`} className="my-4 text-[1.02rem] leading-[1.82] text-cream-muted">
        {renderInline(line)}
      </p>
    );
    i++;
  }

  return <div className="max-w-none">{elements}</div>;
}
