import { createTheme } from '@mui/material/styles';

/**
 * Scoped Material UI theme strictly aligned with Splitz DESIGN.md Section 7.
 * MUI usage is restricted to Switch, Dialog, and Snackbar primitives;
 * all layout, typography, and spacing use Tailwind CSS utilities.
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
