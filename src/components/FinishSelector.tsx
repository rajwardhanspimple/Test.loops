import { useRef } from 'react';
import type { KeyboardEvent } from 'react';
import type { HardwareFinish, HardwareFinishId } from '../data/productSpecs';
import './FinishSelector.css';

export interface FinishSelectorProps {
  readonly finishes: readonly [HardwareFinish, ...HardwareFinish[]];
  readonly selectedId: HardwareFinishId;
  readonly onSelect: (id: HardwareFinishId) => void;
}

export function FinishSelector({
  finishes,
  selectedId,
  onSelect,
}: FinishSelectorProps) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeFinish =
    finishes.find((finish) => finish.id === selectedId) ?? finishes[0];

  const selectByIndex = (nextIndex: number) => {
    const count = finishes.length;
    const wrappedIndex = ((nextIndex % count) + count) % count;
    const nextFinish = finishes[wrappedIndex];
    if (!nextFinish) {
      return;
    }

    onSelect(nextFinish.id);
    buttonRefs.current[wrappedIndex]?.focus();
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault();
        selectByIndex(currentIndex + 1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault();
        selectByIndex(currentIndex - 1);
        break;
      case 'Home':
        event.preventDefault();
        selectByIndex(0);
        break;
      case 'End':
        event.preventDefault();
        selectByIndex(finishes.length - 1);
        break;
      default:
        break;
    }
  };

  return (
    <div className="finish-selector">
      <div
        role="radiogroup"
        aria-label="Hardware finish"
        className="finish-selector__group"
      >
        {finishes.map((finish, index) => {
          const isSelected = finish.id === activeFinish.id;
          return (
            <button
              key={finish.id}
              ref={(element) => {
                buttonRefs.current[index] = element;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={finish.name}
              tabIndex={isSelected ? 0 : -1}
              className={
                isSelected
                  ? 'finish-selector__swatch finish-selector__swatch--selected'
                  : 'finish-selector__swatch'
              }
              onClick={() => {
                onSelect(finish.id);
              }}
              onKeyDown={(event) => {
                handleKeyDown(event, index);
              }}
            >
              <span
                className="finish-selector__dot"
                style={{
                  backgroundColor: finish.swatchColor,
                  boxShadow: isSelected
                    ? `0 0 0 2px var(--color-bg), 0 0 0 4px var(--color-accent)`
                    : `inset 0 1px 2px rgba(255, 255, 255, 0.35), inset 0 0 0 1px ${finish.swatchRing}`,
                }}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      <p
        className="finish-selector__readout"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        <span className="finish-selector__name">{activeFinish.name}</span>
        <span className="finish-selector__separator" aria-hidden="true">
          &mdash;
        </span>
        <span className="finish-selector__tagline">{activeFinish.tagline}</span>
      </p>
    </div>
  );
}
