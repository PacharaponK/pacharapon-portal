import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ModelLoaderOverlay } from './ModelLoaderOverlay';

describe('ModelLoaderOverlay', () => {
  it('renders loading label, model title, and progress percentage when visible', () => {
    render(
      <ModelLoaderOverlay
        visible={true}
        modelTitle="Little Witch Academia"
        progressOverride={42}
      />,
    );

    const status = screen.getByRole('status', { name: /Loading 3D model/i });
    expect(status).toHaveClass('opacity-100');
    expect(screen.getByText('Loading wallpaper…')).toBeInTheDocument();
    expect(screen.getByText('Little Witch Academia')).toBeInTheDocument();
    expect(screen.getByText('42%')).toBeInTheDocument();
  });

  it('shows Preparing text when download progress reaches 100%', () => {
    render(<ModelLoaderOverlay visible={true} progressOverride={100} />);

    expect(screen.getByText('Preparing wallpaper…')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('transitions to hidden opacity when visible is false', () => {
    const { rerender } = render(
      <ModelLoaderOverlay visible={true} progressOverride={65} />,
    );

    rerender(<ModelLoaderOverlay visible={false} progressOverride={100} />);

    const status = screen.getByRole('status', { hidden: true });
    expect(status).toHaveClass('opacity-0');
    expect(status).toHaveAttribute('aria-hidden', 'true');
  });
});
