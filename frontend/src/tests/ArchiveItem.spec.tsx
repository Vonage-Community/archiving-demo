import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ArchiveItem from '../components/ArchiveItem';
import type { Archive } from '../types';

vi.mock('../components/ArchivePlayModal', () => ({
  default: ({ open, onClose, archive }: { open: boolean; onClose: () => void; archive: Archive }) => (
    open ? (
      <div data-testid="archive-play-modal">
        <span>Modal for {archive.id}</span>
        <button onClick={onClose}>Close Modal</button>
      </div>
    ) : null
  ),
}));

describe('ArchiveItem', () => {
  const mockOnStopArchive = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const createMockArchive = (overrides?: Partial<Archive>): Archive => ({
    id: 'test-archive-123',
    name: 'Test Archive',
    status: 'available',
    url: 'https://example.com/archive.mp4',
    sessionId: 'test-session-id',
    outputMode: 'composed',
    ...overrides,
  });

  describe('Rendering', () => {
    it('renders archive name', () => {
      const archive = createMockArchive({ name: 'My Test Archive' });
      render(<ArchiveItem archive={archive} onStopArchive={mockOnStopArchive} />);
      
      expect(screen.getByText('My Test Archive')).toBeInTheDocument();
    });

    it('renders archive ID with external link', () => {
      const archive = createMockArchive({ id: 'archive-abc-123' });
      render(<ArchiveItem archive={archive} onStopArchive={mockOnStopArchive} />);
      
      const link = screen.getByRole('link', { name: /archive-abc-123/i });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', 'https://tokbox.com/developer/tools/archive-inspector/archive/archive-abc-123');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });

    it('renders status chip with correct status', () => {
      const archive = createMockArchive({ status: 'started' });
      render(<ArchiveItem archive={archive} onStopArchive={mockOnStopArchive} />);
      
      expect(screen.getByText('started')).toBeInTheDocument();
    });
  });

  describe('Started Archive', () => {
    it('displays Stop Archive button when status is started', () => {
      const archive = createMockArchive({ status: 'started' });
      render(<ArchiveItem archive={archive} onStopArchive={mockOnStopArchive} />);
      
      expect(screen.getByRole('button', { name: /stop archive/i })).toBeInTheDocument();
    });

    it('calls onStopArchive with archive ID when Stop button is clicked', async () => {
      const user = userEvent.setup();
      const archive = createMockArchive({ status: 'started', id: 'archive-to-stop' });
      render(<ArchiveItem archive={archive} onStopArchive={mockOnStopArchive} />);
      
      const stopButton = screen.getByRole('button', { name: /stop archive/i });
      await user.click(stopButton);
      
      expect(mockOnStopArchive).toHaveBeenCalledWith('archive-to-stop');
      expect(mockOnStopArchive).toHaveBeenCalledTimes(1);
    });

    it('does not display play or download buttons when status is started', () => {
      const archive = createMockArchive({ status: 'started', url: 'https://example.com/video.mp4' });
      render(<ArchiveItem archive={archive} onStopArchive={mockOnStopArchive} />);
      
      expect(screen.queryByTitle('Play Video')).not.toBeInTheDocument();
      expect(screen.queryByTitle('Download')).not.toBeInTheDocument();
    });
  });

  describe('Available Archive', () => {
    it('displays play and download buttons when status is available and URL exists', () => {
      const archive = createMockArchive({ status: 'available', url: 'https://example.com/video.mp4' });
      render(<ArchiveItem archive={archive} onStopArchive={mockOnStopArchive} />);
      
      expect(screen.getByTitle('Play Video')).toBeInTheDocument();
      expect(screen.getByTitle('Download')).toBeInTheDocument();
    });

    it('does not display Stop button when status is available', () => {
      const archive = createMockArchive({ status: 'available' });
      render(<ArchiveItem archive={archive} onStopArchive={mockOnStopArchive} />);
      
      expect(screen.queryByRole('button', { name: /stop archive/i })).not.toBeInTheDocument();
    });

    it('opens download URL in new tab when download button is clicked', async () => {
      const user = userEvent.setup();
      const windowOpenSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
      const archive = createMockArchive({ 
        status: 'available', 
        url: 'https://example.com/archive-download.mp4' 
      });
      render(<ArchiveItem archive={archive} onStopArchive={mockOnStopArchive} />);
      
      const downloadButton = screen.getByTitle('Download');
      await user.click(downloadButton);
      
      expect(windowOpenSpy).toHaveBeenCalledWith('https://example.com/archive-download.mp4', '_blank');
      windowOpenSpy.mockRestore();
    });

    it('opens play modal when play button is clicked', async () => {
      const user = userEvent.setup();
      const archive = createMockArchive({ status: 'available', url: 'https://example.com/video.mp4' });
      render(<ArchiveItem archive={archive} onStopArchive={mockOnStopArchive} />);
      
      expect(screen.queryByTestId('archive-play-modal')).not.toBeInTheDocument();
      
      const playButton = screen.getByTitle('Play Video');
      await user.click(playButton);
      
      expect(screen.getByTestId('archive-play-modal')).toBeInTheDocument();
    });

    it('closes play modal when close is triggered', async () => {
      const user = userEvent.setup();
      const archive = createMockArchive({ status: 'available', url: 'https://example.com/video.mp4' });
      render(<ArchiveItem archive={archive} onStopArchive={mockOnStopArchive} />);
      
      const playButton = screen.getByTitle('Play Video');
      await user.click(playButton);
      
      expect(screen.getByTestId('archive-play-modal')).toBeInTheDocument();
      
      const closeButton = screen.getByRole('button', { name: /close modal/i });
      await user.click(closeButton);
      
      expect(screen.queryByTestId('archive-play-modal')).not.toBeInTheDocument();
    });

    it('does not display buttons when URL is missing', () => {
      const archive = createMockArchive({ status: 'available', url: '' });
      render(<ArchiveItem archive={archive} onStopArchive={mockOnStopArchive} />);
      
      expect(screen.queryByTitle('Play Video')).not.toBeInTheDocument();
      expect(screen.queryByTitle('Download')).not.toBeInTheDocument();
    });
  });

  describe('Uploaded Archive', () => {
    it('displays play and download buttons when status is uploaded and URL exists', () => {
      const archive = createMockArchive({ status: 'uploaded', url: 'https://example.com/uploaded.mp4' });
      render(<ArchiveItem archive={archive} onStopArchive={mockOnStopArchive} />);
      
      expect(screen.getByTitle('Play Video')).toBeInTheDocument();
      expect(screen.getByTitle('Download')).toBeInTheDocument();
    });
  });

  describe('Other Statuses', () => {
    it('does not display any action buttons for paused status without URL', () => {
      const archive = createMockArchive({ status: 'paused', url: '' });
      render(<ArchiveItem archive={archive} onStopArchive={mockOnStopArchive} />);
      
      expect(screen.queryByRole('button', { name: /stop archive/i })).not.toBeInTheDocument();
      expect(screen.queryByTitle('Play Video')).not.toBeInTheDocument();
      expect(screen.queryByTitle('Download')).not.toBeInTheDocument();
    });

    it('renders status chip correctly for failed status', () => {
      const archive = createMockArchive({ status: 'failed' });
      render(<ArchiveItem archive={archive} onStopArchive={mockOnStopArchive} />);
      
      expect(screen.getByText('failed')).toBeInTheDocument();
    });
  });
});
