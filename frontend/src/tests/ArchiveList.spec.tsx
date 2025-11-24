import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ArchiveList from '../components/ArchiveList';
import type { Archive } from '../types';

vi.mock('../components/ArchiveItem', () => ({
  default: ({ archive, onStopArchive }: { archive: Archive; onStopArchive: (id: string) => void }) => (
    <div data-testid={`archive-item-${archive.id}`}>
      <span>{archive.name}</span>
      <button onClick={() => onStopArchive(archive.id)}>Stop</button>
    </div>
  ),
}));

describe('ArchiveList', () => {
  const mockOnStopArchive = vi.fn();
  const mockOnRefreshArchives = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const createMockArchive = (id: string, name: string, overrides?: Partial<Archive>): Archive => ({
    id,
    name,
    status: 'available',
    url: 'https://example.com/archive.mp4',
    sessionId: 'test-session-id',
    outputMode: 'composed',
    ...overrides,
  });

  const defaultProps = {
    archives: [],
    onStopArchive: mockOnStopArchive,
    onRefreshArchives: mockOnRefreshArchives,
  };

  describe('Rendering', () => {
    it('renders the component with title and archive count', () => {
      const archives = [
        createMockArchive('1', 'Archive 1'),
        createMockArchive('2', 'Archive 2'),
      ];
      render(<ArchiveList {...defaultProps} archives={archives} />);
      
      expect(screen.getByText('Recent Archives (2)')).toBeInTheDocument();
    });

    it('renders refresh button', () => {
      render(<ArchiveList {...defaultProps} />);
      
      expect(screen.getByRole('button', { name: /refresh/i })).toBeInTheDocument();
    });

    it('renders accordion with correct summary text when no archives', () => {
      render(<ArchiveList {...defaultProps} />);
      
      expect(screen.getByText('No archives yet')).toBeInTheDocument();
    });

    it('renders accordion with correct summary text for single archive', () => {
      const archives = [createMockArchive('1', 'Archive 1')];
      render(<ArchiveList {...defaultProps} archives={archives} />);
      
      expect(screen.getByText('View 1 archive')).toBeInTheDocument();
    });

    it('renders accordion with correct summary text for multiple archives', () => {
      const archives = [
        createMockArchive('1', 'Archive 1'),
        createMockArchive('2', 'Archive 2'),
        createMockArchive('3', 'Archive 3'),
      ];
      render(<ArchiveList {...defaultProps} archives={archives} />);
      
      expect(screen.getByText('View 3 archives')).toBeInTheDocument();
    });
  });

  describe('Empty State', () => {
    it('displays empty state message when no archives exist', async () => {
      const user = userEvent.setup();
      render(<ArchiveList {...defaultProps} />);
      
      // Expand accordion
      const accordion = screen.getByRole('button', { name: /no archives yet/i });
      await user.click(accordion);
      
      expect(screen.getByText('No archives found. Start an archive to see it listed here.')).toBeInTheDocument();
    });

    it('does not render pagination when no archives exist', async () => {
      const user = userEvent.setup();
      render(<ArchiveList {...defaultProps} />);
      
      // Expand accordion
      const accordion = screen.getByRole('button', { name: /no archives yet/i });
      await user.click(accordion);
      
      expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    });
  });

  describe('Archive Items', () => {
    it('renders all archive items when count is within page limit', async () => {
      const user = userEvent.setup();
      const archives = [
        createMockArchive('1', 'Archive 1'),
        createMockArchive('2', 'Archive 2'),
        createMockArchive('3', 'Archive 3'),
      ];
      render(<ArchiveList {...defaultProps} archives={archives} />);
      
      // Expand accordion
      const accordion = screen.getByRole('button', { name: /view 3 archives/i });
      await user.click(accordion);
      
      expect(screen.getByTestId('archive-item-1')).toBeInTheDocument();
      expect(screen.getByTestId('archive-item-2')).toBeInTheDocument();
      expect(screen.getByTestId('archive-item-3')).toBeInTheDocument();
    });

    it('passes correct props to ArchiveItem components', async () => {
      const user = userEvent.setup();
      const archives = [createMockArchive('test-123', 'Test Archive')];
      render(<ArchiveList {...defaultProps} archives={archives} />);
      
      // Expand accordion
      const accordion = screen.getByRole('button', { name: /view 1 archive/i });
      await user.click(accordion);
      
      const archiveItem = screen.getByTestId('archive-item-test-123');
      expect(within(archiveItem).getByText('Test Archive')).toBeInTheDocument();
      
      const stopButton = within(archiveItem).getByRole('button', { name: /stop/i });
      await user.click(stopButton);
      
      expect(mockOnStopArchive).toHaveBeenCalledWith('test-123');
    });
  });

  describe('Pagination', () => {
    it('displays only first 5 archives on first page', async () => {
      const user = userEvent.setup();
      const archives = Array.from({ length: 8 }, (_, i) => 
        createMockArchive(`${i + 1}`, `Archive ${i + 1}`)
      );
      render(<ArchiveList {...defaultProps} archives={archives} />);
      
      // Expand accordion
      const accordion = screen.getByRole('button', { name: /view 8 archives/i });
      await user.click(accordion);
      
      // Should show items 1-5
      expect(screen.getByTestId('archive-item-1')).toBeInTheDocument();
      expect(screen.getByTestId('archive-item-5')).toBeInTheDocument();
      expect(screen.queryByTestId('archive-item-6')).not.toBeInTheDocument();
    });

    it('displays pagination controls when archives exceed 5', async () => {
      const user = userEvent.setup();
      const archives = Array.from({ length: 8 }, (_, i) => 
        createMockArchive(`${i + 1}`, `Archive ${i + 1}`)
      );
      render(<ArchiveList {...defaultProps} archives={archives} />);
      
      // Expand accordion
      const accordion = screen.getByRole('button', { name: /view 8 archives/i });
      await user.click(accordion);
      
      expect(screen.getByRole('navigation')).toBeInTheDocument();
    });

    it('does not display pagination when archives are 5 or fewer', async () => {
      const user = userEvent.setup();
      const archives = Array.from({ length: 5 }, (_, i) => 
        createMockArchive(`${i + 1}`, `Archive ${i + 1}`)
      );
      render(<ArchiveList {...defaultProps} archives={archives} />);
      
      // Expand accordion
      const accordion = screen.getByRole('button', { name: /view 5 archives/i });
      await user.click(accordion);
      
      expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    });

    it('navigates to second page when page 2 button is clicked', async () => {
      const user = userEvent.setup();
      const archives = Array.from({ length: 8 }, (_, i) => 
        createMockArchive(`${i + 1}`, `Archive ${i + 1}`)
      );
      render(<ArchiveList {...defaultProps} archives={archives} />);
      
      // Expand accordion
      const accordion = screen.getByRole('button', { name: /view 8 archives/i });
      await user.click(accordion);
      
      // Click page 2
      const page2Button = screen.getByRole('button', { name: 'Go to page 2' });
      await user.click(page2Button);
      
      // Should now show items 6-8
      expect(screen.queryByTestId('archive-item-1')).not.toBeInTheDocument();
      expect(screen.getByTestId('archive-item-6')).toBeInTheDocument();
      expect(screen.getByTestId('archive-item-8')).toBeInTheDocument();
    });

    it('displays correct total page count', async () => {
      const user = userEvent.setup();
      const archives = Array.from({ length: 12 }, (_, i) => 
        createMockArchive(`${i + 1}`, `Archive ${i + 1}`)
      );
      render(<ArchiveList {...defaultProps} archives={archives} />);
      
      // Expand accordion
      const accordion = screen.getByRole('button', { name: /view 12 archives/i });
      await user.click(accordion);
      
      // Should have 3 pages (12 / 5 = 2.4, rounded up to 3)
      expect(screen.getByRole('button', { name: 'Go to page 3' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Go to page 4' })).not.toBeInTheDocument();
    });

    it('shows first and last buttons in pagination', async () => {
      const user = userEvent.setup();
      const archives = Array.from({ length: 20 }, (_, i) => 
        createMockArchive(`${i + 1}`, `Archive ${i + 1}`)
      );
      render(<ArchiveList {...defaultProps} archives={archives} />);
      
      // Expand accordion
      const accordion = screen.getByRole('button', { name: /view 20 archives/i });
      await user.click(accordion);
      
      expect(screen.getByRole('button', { name: 'Go to first page' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Go to last page' })).toBeInTheDocument();
    });
  });

  describe('Refresh Functionality', () => {
    it('calls onRefreshArchives when refresh button is clicked', async () => {
      const user = userEvent.setup();
      render(<ArchiveList {...defaultProps} />);
      
      const refreshButton = screen.getByRole('button', { name: /refresh/i });
      await user.click(refreshButton);
      
      expect(mockOnRefreshArchives).toHaveBeenCalledTimes(1);
    });

    it('resets to page 1 when refresh button is clicked', async () => {
      const user = userEvent.setup();
      const archives = Array.from({ length: 8 }, (_, i) => 
        createMockArchive(`${i + 1}`, `Archive ${i + 1}`)
      );
      render(<ArchiveList {...defaultProps} archives={archives} />);
      
      // Expand accordion
      const accordion = screen.getByRole('button', { name: /view 8 archives/i });
      await user.click(accordion);
      
      // Go to page 2
      const page2Button = screen.getByRole('button', { name: 'Go to page 2' });
      await user.click(page2Button);
      
      // Verify we're on page 2
      expect(screen.getByTestId('archive-item-6')).toBeInTheDocument();
      
      // Click refresh
      const refreshButton = screen.getByRole('button', { name: /refresh/i });
      await user.click(refreshButton);
      
      // Should be back on page 1
      expect(screen.getByTestId('archive-item-1')).toBeInTheDocument();
      expect(screen.queryByTestId('archive-item-6')).not.toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles exactly 5 archives without pagination', async () => {
      const user = userEvent.setup();
      const archives = Array.from({ length: 5 }, (_, i) => 
        createMockArchive(`${i + 1}`, `Archive ${i + 1}`)
      );
      render(<ArchiveList {...defaultProps} archives={archives} />);
      
      // Expand accordion
      const accordion = screen.getByRole('button', { name: /view 5 archives/i });
      await user.click(accordion);
      
      expect(screen.getAllByTestId(/archive-item-/)).toHaveLength(5);
      expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    });

    it('handles exactly 6 archives with pagination', async () => {
      const user = userEvent.setup();
      const archives = Array.from({ length: 6 }, (_, i) => 
        createMockArchive(`${i + 1}`, `Archive ${i + 1}`)
      );
      render(<ArchiveList {...defaultProps} archives={archives} />);
      
      // Expand accordion
      const accordion = screen.getByRole('button', { name: /view 6 archives/i });
      await user.click(accordion);
      
      expect(screen.getAllByTestId(/archive-item-/)).toHaveLength(5);
      expect(screen.getByRole('navigation')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Go to page 2' })).toBeInTheDocument();
    });
  });
});
