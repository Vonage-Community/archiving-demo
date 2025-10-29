import { type ReactElement } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Alert
} from '@mui/material';
import { Close, Download, Archive as ArchiveIcon } from '@mui/icons-material';
import type { Archive } from '../types';

interface ArchivePlayModalProps {
  open: boolean;
  onClose: () => void;
  archive: Archive | null;
}

const ArchivePlayModal = ({ open, onClose, archive }: ArchivePlayModalProps): ReactElement => {
  if (!archive) {
    return <></>;
  }

  // Check if the archive URL is a zip file
  const isZipFile = archive.url?.toLowerCase().endsWith('.zip') || 
                   archive.url?.toLowerCase().includes('.zip');

  const handleDownload = () => {
    if (archive.url) {
      const link = document.createElement('a');
      link.href = archive.url;
      link.download = `${archive.name}${isZipFile ? '.zip' : '.mp4'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        Play Archive: {archive.name}
        <IconButton onClick={onClose} size="small">
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        {isZipFile ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <ArchiveIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Individual Archive (ZIP File)
            </Typography>
            <Alert severity="info" sx={{ mb: 2 }}>
              This is an Individual Archive containing separate recording files. 
              Download the ZIP file to access individual recordings.
            </Alert>
            <Button 
              variant="contained" 
              startIcon={<Download />} 
              onClick={handleDownload}
              sx={{ mt: 2 }}
            >
              Download Archive
            </Button>
          </Box>
        ) : archive.url ? (
          <Box sx={{ width: '100%', height: 400 }}>
            <video 
              controls 
              width="100%" 
              height="100%"
              src={archive.url}
              style={{ backgroundColor: '#000' }}
            >
              Your browser does not support the video tag.
            </video>
          </Box>
        ) : (
          <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
            Archive not available
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="outlined">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ArchivePlayModal;
