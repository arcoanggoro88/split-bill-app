'use client';

import { createTheme } from '@mui/material/styles';

/**
 * Material UI theme strictly aligned with Splitz DESIGN.md flat fintech palette
 * (#EA580C primary, #18181B ink, #F4F4F5 input fill, #E4E4E7 hairline borders).
 */
export const splitzMuiTheme = createTheme({
  palette: {
    primary: {
      main: '#EA580C',
      light: '#F97316',
      dark: '#C2410C',
      contrastText: '#FFFFFF',
    },
    text: {
      primary: '#18181B',
      secondary: '#52525B',
    },
  },
  typography: {
    fontFamily:
      '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  shape: {
    borderRadius: 16,
  },
  components: {
    MuiTextField: {
      defaultProps: {
        size: 'small',
        variant: 'outlined',
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: '#F4F4F5',
          fontSize: '0.875rem',
          fontWeight: 500,
          color: '#18181B',
          transition: 'background-color 150ms ease, box-shadow 150ms ease',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'transparent',
            transition: 'border-color 150ms ease',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#E4E4E7',
          },
          '&.Mui-focused': {
            backgroundColor: '#FFFFFF',
            boxShadow: '0 0 0 2px rgba(249, 115, 22, 0.25)',
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: '#F97316',
              borderWidth: 1,
            },
          },
          '&.Mui-error': {
            backgroundColor: 'rgba(254, 242, 242, 0.6)',
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: '#F87171',
              borderWidth: 1,
            },
          },
          '& .MuiOutlinedInput-input': {
            paddingTop: '9px',
            paddingBottom: '9px',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 12,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 10,
          fontSize: '0.75rem',
        },
      },
    },
    MuiAccordion: {
      defaultProps: {
        elevation: 0,
        disableGutters: true,
      },
      styleOverrides: {
        root: {
          borderRadius: '16px !important',
          border: '1px solid rgba(228, 228, 231, 0.8)',
          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.03)',
          backgroundColor: '#FFFFFF',
          overflow: 'hidden',
          '&::before': {
            display: 'none',
          },
        },
      },
    },
    MuiAccordionSummary: {
      styleOverrides: {
        root: {
          padding: '0 14px',
          minHeight: 56,
          '&.Mui-expanded': {
            minHeight: 56,
          },
          '&:hover': {
            backgroundColor: 'rgba(250, 250, 250, 0.8)',
          },
        },
        content: {
          margin: '12px 0',
          minWidth: 0,
          '&.Mui-expanded': {
            margin: '12px 0',
          },
        },
      },
    },
    MuiAccordionDetails: {
      styleOverrides: {
        root: {
          padding: '12px 14px 14px',
          borderTop: '1px solid #F4F4F5',
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        root: {
          width: 44,
          height: 24,
          padding: 0,
          display: 'inline-flex',
          alignItems: 'center',
        },
        switchBase: {
          padding: 2,
          transitionDuration: '150ms',
          '&.Mui-checked': {
            transform: 'translateX(20px)',
            color: '#FFFFFF',
            '& + .MuiSwitch-track': {
              backgroundColor: '#F97316',
              opacity: 1,
              border: 0,
            },
          },
          '&.Mui-focusVisible .MuiSwitch-thumb': {
            boxShadow: '0 0 0 3px rgba(249, 115, 22, 0.35)',
          },
        },
        thumb: {
          boxSizing: 'border-box',
          width: 20,
          height: 20,
          backgroundColor: '#FFFFFF',
          boxShadow: '0 1px 2px rgba(24, 24, 27, 0.2)',
        },
        track: {
          borderRadius: 9999,
          backgroundColor: '#D4D4D8',
          opacity: 1,
          transition: 'background-color 150ms ease',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
          border: '1px solid rgba(228, 228, 231, 0.9)',
          boxShadow: '0 16px 40px rgba(24, 24, 27, 0.12)',
          margin: 16,
          width: 'calc(100% - 32px)',
          maxWidth: 400,
        },
      },
    },
    MuiSnackbarContent: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          backgroundColor: '#18181B',
          color: '#FFFFFF',
          fontSize: '0.8125rem',
          fontWeight: 500,
        },
      },
    },
  },
});
