import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ArchivePlayModal from '../components/ArchivePlayModal';
import type { Archive } from '../types';
import * as api from '../utils/api';

// Mock the API functions
vi.mock('../utils/api', () => ({
  extractArchive: vi.fn(),
  getBackendUrl: vi.fn(() => 'http://localhost:3000'),
}));

describe('ArchivePlayModal', () => {
  const mockOnClose = vi.fn();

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

  describe('Modal State', () => {
    it('does not render when open is false', () => {
      render(<ArchivePlayModal open={false} onClose={mockOnClose} archive={null} />);
      
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renders when open is true with valid archive', () => {
      const archive = createMockArchive();
      render(<ArchivePlayModal open={true} onClose={mockOnClose} archive={archive} />);
      
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Play Archive: Test Archive')).toBeInTheDocument();
    });

    it('renders empty fragment when archive is null', () => {
      const { container } = render(<ArchivePlayModal open={true} onClose={mockOnClose} archive={null} />);
      
      expect(container.firstChild).toBeNull();
    });

    it('calls onClose when close button is clicked', async () => {
      const user = userEvent.setup();
      const archive = createMockArchive();
      render(<ArchivePlayModal open={true} onClose={mockOnClose} archive={archive} />);
      
      const closeButton = screen.getAllByRole('button', { name: /close/i })[0];
      await user.click(closeButton);
      
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('calls onClose when Close action button is clicked', async () => {
      const user = userEvent.setup();
      const archive = createMockArchive();
      render(<ArchivePlayModal open={true} onClose={mockOnClose} archive={archive} />);
      
      const closeButton = screen.getByRole('button', { name: /close/i, hidden: false });
      await user.click(closeButton);
      
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('Regular Video Archive (MP4)', () => {
    it('displays message when archive has no URL', () => {
      const archive = createMockArchive({ url: '' });
      render(<ArchivePlayModal open={true} onClose={mockOnClose} archive={archive} />);
      
      expect(screen.getByText('Archive not available')).toBeInTheDocument();
    });
  });

  describe('ZIP Archive Extraction', () => {
    it('detects zip files by .zip extension', async () => {
      const archive = createMockArchive({ url: 'https://example.com/archive.zip' });
      const extractArchiveSpy = vi.spyOn(api, 'extractArchive').mockResolvedValue({
        success: true,
        files: [{ filename: 'video1.mp4', url: '/extracted/video1.mp4' }],
        count: 1
      });

      render(<ArchivePlayModal open={true} onClose={mockOnClose} archive={archive} />);
      
      await waitFor(() => {
        expect(extractArchiveSpy).toHaveBeenCalledWith('https://example.com/archive.zip', 'test-archive-123');
      });
    });

    it('detects zip files by .zip in URL path', async () => {
      const archive = createMockArchive({ url: 'https://example.com/archive.zip?token=abc' });
      const extractArchiveSpy = vi.spyOn(api, 'extractArchive').mockResolvedValue({
        success: true,
        files: [{ filename: 'video1.mp4', url: '/extracted/video1.mp4' }],
        count: 1
      });

      render(<ArchivePlayModal open={true} onClose={mockOnClose} archive={archive} />);
      
      await waitFor(() => {
        expect(extractArchiveSpy).toHaveBeenCalled();
      });
    });

    it('shows loading state while extracting', async () => {
      const archive = createMockArchive({ url: 'https://example.com/archive.zip' });
      vi.spyOn(api, 'extractArchive').mockImplementation(() => new Promise(() => {})); // Never resolves

      render(<ArchivePlayModal open={true} onClose={mockOnClose} archive={archive} />);
      
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
      expect(screen.getByText('Extracting archive...')).toBeInTheDocument();
    });

    it('displays error when extraction fails', async () => {
      const archive = createMockArchive({ url: 'https://example.com/archive.zip' });
      vi.spyOn(api, 'extractArchive').mockRejectedValue(new Error('Network error'));

      render(<ArchivePlayModal open={true} onClose={mockOnClose} archive={archive} />);
      
      await waitFor(() => {
        expect(screen.getByText(/Failed to extract archive/i)).toBeInTheDocument();
      });
      
      expect(screen.getByRole('button', { name: /download archive/i })).toBeInTheDocument();
    });

    it('displays error when no video files found', async () => {
      const archive = createMockArchive({ url: 'https://example.com/archive.zip' });
      vi.spyOn(api, 'extractArchive').mockResolvedValue({
        success: true,
        files: [],
        count: 0
      });

      render(<ArchivePlayModal open={true} onClose={mockOnClose} archive={archive} />);
      
      await waitFor(() => {
        expect(screen.getByText('No video files found in archive')).toBeInTheDocument();
      });
    });
  });

  describe('Single Video in ZIP', () => {
    it('auto-plays single video file from extraction', async () => {
      const archive = createMockArchive({ url: 'https://example.com/archive.zip' });
      vi.spyOn(api, 'extractArchive').mockResolvedValue({
        success: true,
        files: [{ filename: 'video1.mp4', url: '/extracted/video1.mp4' }],
        count: 1
      });

      render(<ArchivePlayModal open={true} onClose={mockOnClose} archive={archive} />);
      
      await waitFor(() => {
        const video = document.querySelector('video');
        expect(video).toBeInTheDocument();
        expect(video).toHaveAttribute('src', 'http://localhost:3000/extracted/video1.mp4');
      });
    });

    it('displays file count info for single file', async () => {
      const archive = createMockArchive({ url: 'https://example.com/archive.zip' });
      vi.spyOn(api, 'extractArchive').mockResolvedValue({
        success: true,
        files: [{ filename: 'video1.mp4', url: '/extracted/video1.mp4' }],
        count: 1
      });

      render(<ArchivePlayModal open={true} onClose={mockOnClose} archive={archive} />);
      
      await waitFor(() => {
        expect(screen.getByText('Found 1 video file in this archive.')).toBeInTheDocument();
      });
    });

    it('shows download button for original ZIP', async () => {
      const archive = createMockArchive({ url: 'https://example.com/archive.zip' });
      vi.spyOn(api, 'extractArchive').mockResolvedValue({
        success: true,
        files: [{ filename: 'video1.mp4', url: '/extracted/video1.mp4' }],
        count: 1
      });

      render(<ArchivePlayModal open={true} onClose={mockOnClose} archive={archive} />);
      
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /download original zip/i })).toBeInTheDocument();
      });
  describe('Multiple Videos in ZIP', () => {
    it('displays file count for multiple files', async () => {
      const archive = createMockArchive({ url: 'https://example.com/archive.zip' });
      vi.spyOn(api, 'extractArchive').mockResolvedValue({
        success: true,
        files: [
          { filename: 'video1.mp4', url: '/extracted/video1.mp4' },
          { filename: 'video2.mp4', url: '/extracted/video2.mp4' },
          { filename: 'video3.mp4', url: '/extracted/video3.mp4' }
        ],
        count: 3
      });

      render(<ArchivePlayModal open={true} onClose={mockOnClose} archive={archive} />);
      
      await waitFor(() => {
        expect(screen.getByText('Found 3 video files in this archive.')).toBeInTheDocument();
      });
    });

    it('displays list of videos when multiple files exist', async () => {
      const archive = createMockArchive({ url: 'https://example.com/archive.zip' });
      vi.spyOn(api, 'extractArchive').mockResolvedValue({
        success: true,
        files: [
          { filename: 'video1.mp4', url: '/extracted/video1.mp4' },
          { filename: 'video2.mp4', url: '/extracted/video2.mp4' }
        ],
        count: 2
      });

      render(<ArchivePlayModal open={true} onClose={mockOnClose} archive={archive} />);
      
      await waitFor(() => {
        expect(screen.getByText('Select a video to play:')).toBeInTheDocument();
        expect(screen.getByText('video1.mp4')).toBeInTheDocument();
        expect(screen.getByText('video2.mp4')).toBeInTheDocument();
      });
    });

    it('plays selected video when clicked', async () => {
      const user = userEvent.setup();
      const archive = createMockArchive({ url: 'https://example.com/archive.zip' });
      vi.spyOn(api, 'extractArchive').mockResolvedValue({
        success: true,
        files: [
          { filename: 'video1.mp4', url: '/extracted/video1.mp4' },
          { filename: 'video2.mp4', url: '/extracted/video2.mp4' }
        ],
        count: 2
      });

      render(<ArchivePlayModal open={true} onClose={mockOnClose} archive={archive} />);
      
      await waitFor(() => {
        expect(screen.getByText('video2.mp4')).toBeInTheDocument();
      });

      const video2Button = screen.getByRole('button', { name: /video2\.mp4/i });
      await user.click(video2Button);
      
      await waitFor(() => {
        const video = document.querySelector('video');
        expect(video).toHaveAttribute('src', 'http://localhost:3000/extracted/video2.mp4');
        expect(screen.getByText('Playing: video2.mp4')).toBeInTheDocument();
      });
    });

    it('allows switching back to file selection', async () => {
      const user = userEvent.setup();
      const archive = createMockArchive({ url: 'https://example.com/archive.zip' });
      vi.spyOn(api, 'extractArchive').mockResolvedValue({
        success: true,
        files: [
          { filename: 'video1.mp4', url: '/extracted/video1.mp4' },
          { filename: 'video2.mp4', url: '/extracted/video2.mp4' }
        ],
        count: 2
      });

      render(<ArchivePlayModal open={true} onClose={mockOnClose} archive={archive} />);
      
      await waitFor(() => {
        expect(screen.getByText('video1.mp4')).toBeInTheDocument();
      });

      // Select a video
      const video1Button = screen.getByRole('button', { name: /video1\.mp4/i });
      await user.click(video1Button);
      
      await waitFor(() => {
        expect(screen.getByText('Playing: video1.mp4')).toBeInTheDocument();
      });

      // Go back to selection
      const changeButton = screen.getByRole('button', { name: /choose different video/i });
      await user.click(changeButton);
      
      await waitFor(() => {
        expect(screen.getByText('Select a video to play:')).toBeInTheDocument();
        expect(screen.queryByText('Playing: video1.mp4')).not.toBeInTheDocument();
      });
    });
  });   expect(screen.queryByText('Playing: video1.mp4')).not.toBeInTheDocument();
      });
    });
  });

