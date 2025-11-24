import { type ReactNode } from 'react';
import {
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
} from '@mui/material';

interface ArchiveModeCardProps {
  icon: ReactNode;
  iconColor: string;
  title: string;
  description: string;
  buttonLabel: string;
  stopButtonLabel: string;
  isActive: boolean;
  isDisabled: boolean;
  onAction: () => void;
  buttonColor: string;
  showUrlInput?: boolean;
  urlValue?: string;
  onUrlChange?: (value: string) => void;
  urlDisabled?: boolean;
}

/**
 * ArchiveModeCard Component
 * 
 * A reusable card component for displaying and controlling different archive modes.
 * Provides a consistent UI for each archive type with icon, description, and action button.
 * Supports optional URL input field for Experience Composer mode.
 * 
 * Features:
 * - Visual feedback for active/disabled states (opacity, elevation, hover effects)
 * - Dynamic button styling based on active state (start vs stop)
 * - Optional URL input field with validation helper text
 * - Flexible icon and color customization
 * 
 * @param {ArchiveModeCardProps} props - Component properties
 * @param {ReactNode} props.icon - Icon component to display at the top of the card
 * @param {string} props.iconColor - Hex color for the icon
 * @param {string} props.title - Title/heading for the archive mode
 * @param {string} props.description - Brief description of the archive mode
 * @param {string} props.buttonLabel - Label for the start button
 * @param {string} props.stopButtonLabel - Label for the stop button (when active)
 * @param {boolean} props.isActive - Whether this archive mode is currently active
 * @param {boolean} props.isDisabled - Whether the card should be disabled (another mode is active)
 * @param {() => void} props.onAction - Callback function when the button is clicked
 * @param {string} props.buttonColor - Hex color for the button when not active
 * @param {boolean} [props.showUrlInput=false] - Whether to show the URL input field
 * @param {string} [props.urlValue=''] - Current value of the URL input
 * @param {(value: string) => void} [props.onUrlChange] - Callback when URL value changes
 * @param {boolean} [props.urlDisabled=false] - Whether the URL input should be disabled
 * @returns {JSX.Element} A Material-UI Card component with archive mode controls
 */
const ArchiveModeCard = ({
  icon,
  iconColor,
  title,
  description,
  buttonLabel,
  stopButtonLabel,
  isActive,
  isDisabled,
  onAction,
  buttonColor,
  showUrlInput = false,
  urlValue = '',
  onUrlChange,
  urlDisabled = false,
}: ArchiveModeCardProps) => {
  return (
    <Card
      elevation={isDisabled ? 1 : 4}
      sx={{
        opacity: isDisabled ? 0.6 : 1,
        transition: 'all 0.3s ease',
        '&:hover': isDisabled ? {} : {
          transform: 'translateY(-4px)',
          boxShadow: 8
        }
      }}
    >
      <CardContent sx={{
        textAlign: 'center',
        p: 4,
        display: 'flex',
        flexDirection: 'column',
        height: '100%'
      }}>
        <div style={{ color: iconColor, marginBottom: 16 }}>
          {icon}
        </div>
        <Typography variant="h6" component="h3" gutterBottom fontWeight="bold">
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: showUrlInput ? 2 : 3, flexGrow: 1 }}>
          {description}
        </Typography>
        {showUrlInput && (
          <TextField
            fullWidth
            label="Composer URL"
            placeholder="https://example.com"
            value={urlValue}
            onChange={(e) => onUrlChange?.(e.target.value)}
            disabled={urlDisabled}
            size="small"
            sx={{ mb: 2 }}
            helperText="Enter a publicly accessible URL (min. 15 characters)"
          />
        )}
        <Button
          onClick={onAction}
          disabled={isDisabled}
          variant="contained"
          fullWidth
          size="large"
          sx={{
            bgcolor: isActive ? '#d32f2f' : buttonColor,
            py: 1.5,
            fontSize: '1.1rem',
            '&:hover': {
              bgcolor: isActive ? '#c62828' : undefined
            }
          }}
        >
          {isActive ? stopButtonLabel : buttonLabel}
        </Button>
      </CardContent>
    </Card>
  );
};

export default ArchiveModeCard;
