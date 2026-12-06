import { ElementType } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface KineticTextProps {
  text: string;
  as?: ElementType;
  className?: string;
  trigger?: 'mount' | 'scroll';
  baseDelayMs?: number;
  staggerMs?: number;
}

export function KineticText({
  text,
  as: Tag = 'h2',
  className = '',
  trigger = 'scroll',
  baseDelayMs = 0,
  staggerMs = 45,
}: KineticTextProps) {
  const { ref, visible } = useScrollReveal<HTMLElement>(0.15);
  const isShown = trigger === 'mount' ? true : visible;
  const words = text.split(' ');

  return (
    <Tag
      ref={trigger === 'scroll' ? ref : undefined}
      className={`kinetic-text ${trigger === 'mount' ? 'is-mount' : ''} ${
        isShown ? 'is-shown' : ''
      } ${className}`}
      aria-label={text}
    >
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="kinetic-word-mask" aria-hidden="true">
          <span
            className="kinetic-word"
            style={{
              transitionDelay: `${baseDelayMs + idx * staggerMs}ms`,
              animationDelay: `${baseDelayMs + idx * staggerMs}ms`,
            }}
          >
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </span>
        </span>
      ))}
    </Tag>
  );
}
