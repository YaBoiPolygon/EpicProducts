import React from 'react';

interface KineticTextProps {
  text: string;
  className?: string;
  charClassName?: string;
  staggerMs?: number;
  baseDelayMs?: number;
  interactiveHover?: boolean;
  as?: 'h1' | 'h2' | 'h3' | 'span' | 'div';
}

export function KineticText({
  text,
  className = '',
  charClassName = '',
  staggerMs = 36,
  baseDelayMs = 80,
  interactiveHover = true,
  as: Tag = 'div',
}: KineticTextProps) {
  const words = text.split(' ');
  let charIndex = 0;

  return (
    <Tag className={`preserve-3d inline-flex flex-wrap ${className}`} aria-label={text}>
      {words.map((word, wIdx) => {
        const chars = Array.from(word);
        return (
          <span key={`${word}-${wIdx}`} className="inline-flex whitespace-nowrap mr-[0.26em] last:mr-0">
            {chars.map((ch, cIdx) => {
              const delay = baseDelayMs + charIndex * staggerMs;
              charIndex += 1;
              return (
                <span
                  key={`${wIdx}-${cIdx}-${ch}`}
                  aria-hidden="true"
                  style={{ animationDelay: `${delay}ms` }}
                  className={`animate-letter-3d inline-block will-change-transform ${
                    interactiveHover
                      ? 'transition-transform duration-200 hover:-translate-y-2 hover:scale-110 hover:text-cyan-300'
                      : ''
                  } ${charClassName}`}
                >
                  {ch}
                </span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}
