import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ArchiveControls from '../components/ArchiveControls';
import type { LoadingState } from '../types';

describe('ArchiveControls', () => {
  const mockProps = {
    currentSession: 'test-session-id',
    currentArchiveId: '',
    loading: '' as LoadingState,
    onStartArchive: vi.fn(),
    onListArchives: vi.fn(),
    onStopArchive: vi.fn(),
  };

  it('renders the component with all buttons', () => {
    render(<ArchiveControls {...mockProps} />);
    
    expect(screen.getByText('Archive Management')).toBeInTheDocument();
    expect(screen.getByText('Start Audio-Only')).toBeInTheDocument();
    expect(screen.getByText('Start Composed')).toBeInTheDocument();
    expect(screen.getByText('Start Individual')).toBeInTheDocument();
    expect(screen.getByText('List Archives')).toBeInTheDocument();
    expect(screen.getByText('Stop Current Archive')).toBeInTheDocument();
  });

  it('calls onStartArchive with "audio-only" when Audio-Only button is clicked', async () => {
    const user = userEvent.setup();
    render(<ArchiveControls {...mockProps} />);
    
    const audioButton = screen.getByText('Start Audio-Only');
    await user.click(audioButton);
    
    expect(mockProps.onStartArchive).toHaveBeenCalledWith('audio-only');
  });

  it('calls onStartArchive with "composed" when Composed button is clicked', async () => {
    const user = userEvent.setup();
    render(<ArchiveControls {...mockProps} />);
    
    const composedButton = screen.getByText('Start Composed');
    await user.click(composedButton);
    
    expect(mockProps.onStartArchive).toHaveBeenCalledWith('composed');
  });

  it('calls onStartArchive with "individual" when Individual button is clicked', async () => {
    const user = userEvent.setup();
    render(<ArchiveControls {...mockProps} />);
    
    const individualButton = screen.getByText('Start Individual');
    await user.click(individualButton);
    
    expect(mockProps.onStartArchive).toHaveBeenCalledWith('individual');
  });

  it('calls onListArchives when List Archives button is clicked', async () => {
    const user = userEvent.setup();
    render(<ArchiveControls {...mockProps} />);
    
    const listButton = screen.getByText('List Archives');
    await user.click(listButton);
    
    expect(mockProps.onListArchives).toHaveBeenCalled();
  });

  it('calls onStopArchive when Stop button is clicked', async () => {
    const user = userEvent.setup();
    const propsWithArchive = {
      ...mockProps,
      currentArchiveId: 'test-archive-id',
    };
    render(<ArchiveControls {...propsWithArchive} />);
    
    const stopButton = screen.getByText('Stop Current Archive');
    await user.click(stopButton);
    
    expect(mockProps.onStopArchive).toHaveBeenCalled();
  });

  it('disables start buttons when no session exists', () => {
    const propsWithoutSession = {
      ...mockProps,
      currentSession: '',
    };
    render(<ArchiveControls {...propsWithoutSession} />);
    
    expect(screen.getByText('Start Audio-Only')).toBeDisabled();
    expect(screen.getByText('Start Composed')).toBeDisabled();
    expect(screen.getByText('Start Individual')).toBeDisabled();
  });

  it('disables stop button when no archive is active', () => {
    render(<ArchiveControls {...mockProps} />);
    
    expect(screen.getByText('Stop Current Archive')).toBeDisabled();
  });

  it('disables start buttons when loading archive', () => {
    const propsWithLoading = {
      ...mockProps,
      loading: 'archive-audio-only' as LoadingState,
    };
    render(<ArchiveControls {...propsWithLoading} />);
    
    expect(screen.getByText('Starting...')).toBeInTheDocument();
    expect(screen.getByText('Start Composed')).toBeDisabled();
    expect(screen.getByText('Start Individual')).toBeDisabled();
  });

  it('shows loading text for List Archives button when loading', () => {
    const propsWithLoading = {
      ...mockProps,
      loading: 'archives' as LoadingState,
    };
    render(<ArchiveControls {...propsWithLoading} />);
    
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('shows loading text for Stop button when stopping', () => {
    const propsWithLoading = {
      ...mockProps,
      currentArchiveId: 'test-archive-id',
      loading: 'stop' as LoadingState,
    };
    render(<ArchiveControls {...propsWithLoading} />);
    
    expect(screen.getByText('Stopping...')).toBeInTheDocument();
  });

  it('displays current archive ID when archive is active', () => {
    const propsWithArchive = {
      ...mockProps,
      currentArchiveId: 'test-archive-123',
    };
    render(<ArchiveControls {...propsWithArchive} />);
    
    expect(screen.getByText('Current Archive ID:')).toBeInTheDocument();
    expect(screen.getByText('test-archive-123')).toBeInTheDocument();
  });

  it('does not display archive ID when no archive is active', () => {
    render(<ArchiveControls {...mockProps} />);
    
    expect(screen.queryByText('Current Archive ID:')).not.toBeInTheDocument();
  });
});
