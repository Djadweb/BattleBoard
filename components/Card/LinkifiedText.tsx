import React from 'react';

const URL_PATTERN = /(?:https?:\/\/|www\.)[^\s<>"']+/gi;
const TRAILING_PUNCTUATION = /[.,;:!?]$/;
const CLOSING_PAIRS: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

function splitTrailing(text: string): { url: string; trailing: string } {
  let url = text;
  let trailing = '';

  // Keep sentence punctuation (and unmatched closing brackets) outside the link.
  while (url.length > 0) {
    const last = url.slice(-1);

    if (TRAILING_PUNCTUATION.test(last)) {
      trailing = last + trailing;
      url = url.slice(0, -1);
      continue;
    }

    const opening = CLOSING_PAIRS[last];
    if (opening) {
      const opens = url.split(opening).length - 1;
      const closes = url.split(last).length - 1;
      if (closes > opens) {
        trailing = last + trailing;
        url = url.slice(0, -1);
        continue;
      }
    }

    break;
  }

  return { url, trailing };
}

export default function LinkifiedText({ text }: { text: string }) {
  if (!text) return null;

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  URL_PATTERN.lastIndex = 0;

  while ((match = URL_PATTERN.exec(text)) !== null) {
    const raw = match[0];
    const start = match.index;

    if (start > lastIndex) {
      parts.push(text.slice(lastIndex, start));
    }

    const { url, trailing } = splitTrailing(raw);
    if (!url) {
      parts.push(raw);
      lastIndex = start + raw.length;
      continue;
    }

    const href = /^https?:\/\//i.test(url) ? url : `https://${url}`;

    parts.push(
      <a
        key={`${start}-${url}`}
        className="inline-link"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        draggable={false}
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        {url}
      </a>
    );

    if (trailing) {
      parts.push(trailing);
    }

    lastIndex = start + raw.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <>{parts}</>;
}
