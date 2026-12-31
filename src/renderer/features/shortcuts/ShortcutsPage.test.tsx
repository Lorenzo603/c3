import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ShortcutsPage } from './ShortcutsPage';
import type { ShortcutsGateway } from './services/shortcutsGateway';

function createGateway(overrides: Partial<ShortcutsGateway> = {}): ShortcutsGateway {
  return {
    launchShortcut: async (request) => ({
      shortcutId: request.shortcutId,
      accepted: true,
      message: 'Shortcut launched in iTerm2.'
    }),
    ...overrides
  };
}

describe('ShortcutsPage', () => {
  it('launches Transcribe Server shortcut', async () => {
    const launchShortcutSpy = vi
      .fn<ShortcutsGateway['launchShortcut']>()
      .mockResolvedValue({
        shortcutId: 'start-transcribe-server',
        accepted: true,
        message: 'Transcribe server started.'
      });

    const gateway = createGateway({ launchShortcut: launchShortcutSpy });

    render(<ShortcutsPage gateway={gateway} />);

    fireEvent.click(screen.getByRole('button', { name: 'Start Transcribe Server' }));

    await waitFor(() => {
      expect(launchShortcutSpy).toHaveBeenCalledWith({
        shortcutId: 'start-transcribe-server'
      });
    });

    await waitFor(() => {
      expect(screen.getByText('Transcribe server started.')).toBeInTheDocument();
    });
  });

  it('launches Transcribe Proxy shortcut', async () => {
    const launchShortcutSpy = vi
      .fn<ShortcutsGateway['launchShortcut']>()
      .mockResolvedValue({
        shortcutId: 'start-transcribe-proxy',
        accepted: true,
        message: 'Transcribe proxy started.'
      });

    const gateway = createGateway({ launchShortcut: launchShortcutSpy });

    render(<ShortcutsPage gateway={gateway} />);

    fireEvent.click(screen.getByRole('button', { name: 'Start Transcribe Proxy' }));

    await waitFor(() => {
      expect(launchShortcutSpy).toHaveBeenCalledWith({
        shortcutId: 'start-transcribe-proxy'
      });
    });

    await waitFor(() => {
      expect(screen.getByText('Transcribe proxy started.')).toBeInTheDocument();
    });
  });

  it('renders exactly the remaining shortcuts in order', () => {
    render(<ShortcutsPage gateway={createGateway()} />);

    const labels = screen.getAllByRole('button').map((button) => button.textContent);

    expect(labels).toEqual([
      'Start Llama.cpp Router',
      'Start Transcribe Server',
      'Start Transcribe Proxy'
    ]);
  });

  it('does not render VS Code or Bruno launcher shortcuts', () => {
    render(<ShortcutsPage gateway={createGateway()} />);

    expect(screen.queryAllByRole('button', { name: /Open VS Code|Open Bruno/i })).toHaveLength(0);
  });
});
