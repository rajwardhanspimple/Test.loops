import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App editorial shell', () => {
  it('renders banner, main, and contentinfo landmarks', () => {
    render(<App />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('resolves every internal section anchor href to a valid element id in the document', () => {
    const { container } = render(<App />);
    const anchorLinks = Array.from(
      container.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'),
    );

    expect(anchorLinks.length).toBeGreaterThan(0);

    for (const link of anchorLinks) {
      const href = link.getAttribute('href');
      expect(href).toBeTruthy();
      const targetId = href?.slice(1) ?? '';
      expect(targetId.length).toBeGreaterThan(0);
      expect(document.getElementById(targetId)).not.toBeNull();
    }
  });
});
