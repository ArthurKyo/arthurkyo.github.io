import { motion } from 'motion/react';
import { useId } from 'react';

export interface SlidingTabItem<T extends string> {
  id: T;
  label: string;
}

interface SlidingTabsProps<T extends string> {
  items: SlidingTabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  variant?: 'default' | 'compact';
  roleMode?: 'tablist' | 'group';
}

export function SlidingTabs<T extends string>({
  items,
  activeId,
  onChange,
  ariaLabel,
  variant = 'default',
  roleMode = 'tablist',
}: SlidingTabsProps<T>) {
  const layoutGroupId = useId();

  return (
    <div
      className={`sliding-tabs is-${variant}`}
      role={roleMode}
      aria-label={ariaLabel}
    >
      {items.map((item) => {
        const selected = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role={roleMode === 'tablist' ? 'tab' : undefined}
            aria-selected={roleMode === 'tablist' ? selected : undefined}
            aria-pressed={roleMode === 'group' ? selected : undefined}
            className={`sliding-tab-btn ${selected ? 'is-active' : ''}`}
            onClick={() => onChange(item.id)}
          >
            {selected && (
              <motion.span
                layoutId={`tab-pill-${layoutGroupId}`}
                className="sliding-tabs-motion-pill"
                transition={{
                  type: 'spring',
                  stiffness: 420,
                  damping: 32,
                  mass: 0.75,
                }}
                aria-hidden="true"
              />
            )}
            <span className="sliding-tab-label">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
