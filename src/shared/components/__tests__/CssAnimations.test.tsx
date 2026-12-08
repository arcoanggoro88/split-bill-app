import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CollapseTransition } from '../CollapseTransition';
import { PageTransition } from '../PageTransition';

describe('Reusable plain-CSS animation components', () => {
  it('toggles CollapseTransition data-open, aria-hidden, and inert attributes', () => {
    const { container, rerender } = render(
      <CollapseTransition open={false}>
        <input aria-label="Hidden nominal" />
      </CollapseTransition>
    );

    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper).toHaveClass('anim-collapse');
    expect(wrapper).toHaveAttribute('data-open', 'false');
    expect(wrapper).toHaveAttribute('aria-hidden', 'true');
    expect(wrapper).toHaveAttribute('inert');

    rerender(
      <CollapseTransition open={true}>
        <input aria-label="Hidden nominal" />
      </CollapseTransition>
    );

    expect(wrapper).toHaveAttribute('data-open', 'true');
    expect(wrapper).toHaveAttribute('aria-hidden', 'false');
    expect(wrapper).not.toHaveAttribute('inert');
    expect(screen.getByLabelText('Hidden nominal')).toBeInTheDocument();
  });

  it('applies directional plain-CSS animation classes in PageTransition', () => {
    const { container, rerender } = render(
      <PageTransition stepKey={2} direction={1}>
        <span>Step 2</span>
      </PageTransition>
    );

    const forwardEl = container.firstElementChild as HTMLElement;
    expect(forwardEl).toHaveClass('anim-page-forward');
    expect(forwardEl).toHaveAttribute('data-step', '2');

    rerender(
      <PageTransition stepKey={1} direction={-1}>
        <span>Step 1</span>
      </PageTransition>
    );

    const backwardEl = container.firstElementChild as HTMLElement;
    expect(backwardEl).toHaveClass('anim-page-backward');
    expect(backwardEl).toHaveAttribute('data-step', '1');
  });
});
