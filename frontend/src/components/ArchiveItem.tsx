import { type ReactElement } from 'react';
import {
  Box,
  Typography,
  Button,
  Chip,
  Stack,
  Card,
  CardContent
} from '@mui/material';
import { Stop, Download } from '@mui/icons-material';
import type { Archive } from '../types';

interface ArchiveItemProps {
  archive: Archive;
  onStopArchive: (archiveId: string) => void;
}

const ArchiveItem = ({ archive, onStopArchive }: ArchiveItemProps): ReactElement => {
  const handleDownload = () => {
    if (archive.url) {
      // Open the download URL in a new tab
      window.open(archive.url, '_blank');
    }
  };
  return (
    <Card variant="outlined" sx={{ bgcolor: 'grey.50' }}>
      <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ flex: 1, minWidth: 200 }}>
            <Typography variant="h6" component="h4" gutterBottom>
              {archive.name}
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
              <Chip 
                label={archive.status} 
                size="small" 
                color={archive.status === 'started' ? 'success' : 'default'}
              />
              <Chip 
                label={archive.outputMode} 
                size="small" 
                variant="outlined"
              />
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
              ID: {archive.id}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
            {archive.status === 'started' && (
              <Button 
                onClick={() => onStopArchive(archive.id)}
                variant="contained"
                color="error"
                size="small"
                startIcon={<Stop />}
              >
                Stop Archive
              </Button>
            )}
            {(archive.status === 'available' || archive.status === 'uploaded') && archive.url && (
              <Button 
                onClick={handleDownload}
                variant="contained"
                color="primary"
                size="small"
                startIcon={<Download />}
              >
                Download
              </Button>
            )}
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ArchiveItem;
