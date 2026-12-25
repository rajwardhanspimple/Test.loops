import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { FinishSelector } from '../FinishSelector';
import { HARDWARE_FINISHES } from '../../data/productSpecs';
import type { HardwareFinishId } from '../../data/productSpecs';

function FinishSelectorHarness() {
  const [selectedId, setSelectedId] = useState<HardwareFinishId>(
    HARDWARE_FINISHES[0].id,
  );
  return (
    <FinishSelector
      finishes={HARDWARE_FINISHES}
      selectedId={selectedId}
      onSelect={setSelectedId}
    />
  );
}

describe('FinishSelector', () => {
  it('exposes a radiogroup with four radio controls, roving tabindex, and polite live status', () => {
    render(<FinishSelectorHarness />);

    const group = screen.getByRole('radiogroup', { name: 'Hardware finish' });
    expect(group).toBeInTheDocument();

    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(4);

    expect(radios[0]).toHaveAttribute('aria-checked', 'true');
    expect(radios[0]).toHaveAttribute('tabindex', '0');
    for (const inactive of radios.slice(1)) {
      expect(inactive).toHaveAttribute('aria-checked', 'false');
      expect(inactive).toHaveAttribute('tabindex', '-1');
    }

    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toHaveTextContent(HARDWARE_FINISHES[0].name);
  });

  it('supports Arrow, Home, and End keyboard navigation with wrapping and focus management', async () => {
    const user = userEvent.setup();
    render(<FinishSelectorHarness />);

    const radios = screen.getAllByRole('radio');
    const first = radios[0];
    const second = radios[1];
    const last = radios[3];
    expect(first).toBeDefined();
    expect(second).toBeDefined();
    expect(last).toBeDefined();
    if (!first || !second || !last) {
      return;
    }

    first.focus();
    expect(first).toHaveFocus();

    // ArrowRight moves to Natural Titanium
    await user.keyboard('{ArrowRight}');
    expect(second).toHaveFocus();
    expect(second).toHaveAttribute('aria-checked', 'true');
    expect(second).toHaveAttribute('tabindex', '0');
    expect(first).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('status')).toHaveTextContent('Natural Titanium');

    // End jumps to Midnight Alloy
    await user.keyboard('{End}');
    expect(last).toHaveFocus();
    expect(last).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Midnight Alloy');

    // ArrowDown wraps from last back to first (Space Black)
    await user.keyboard('{ArrowDown}');
    expect(first).toHaveFocus();
    expect(first).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Space Black');

    // ArrowLeft wraps from first back to last (Midnight Alloy)
    await user.keyboard('{ArrowLeft}');
    expect(last).toHaveFocus();
    expect(last).toHaveAttribute('aria-checked', 'true');

    // Home jumps back to Space Black
    await user.keyboard('{Home}');
    expect(first).toHaveFocus();
    expect(first).toHaveAttribute('aria-checked', 'true');
  });
});
