import { red } from '@mui/material/colors';
import { createTheme, responsiveFontSizes, adaptV4Theme } from '@mui/material';
// LOCAL
import NotoSan from '../assets/fonts/NotoSans/NotoSansMyanmar-Regular.woff2';

const MMFont = {
      fontFamily: 'NotoSansMyanmar',
      fontStyle: 'normal',
      fontDisplay: 'swap',
      fontWeight: 400,
      src: `local('NotoSansMyanmar'),
    local('NotoSansMyanmar-Regular'),
    url(${NotoSan}) format('woff2')`,
      unicodeRange:
            'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF',
};


let theme = {
      main: {
            breakpoints: {
                  keys: ["xs", "sm", "md", "lg", "xl"],
                  values: { xs: 0, lg: 1280, sm: 600, md: 960, xl: 1920 }
            },
            mixins:
            {
                  toolbar: { minHeight: 48 },
                  '@media (min-width:0px)': { minHeight: 48 },
                  '@media (min-width:600px)': { minHeight: 48 },
            },
            spacing: 4,
            typography: {
                  fontFamily: 'Noto Sans Myanmar, Arial',
                  fontSize: 12,
                  fontWeightLight: 300,
                  fontWeightRegular: 400,
                  fontWeightMedium: 500,
                  fontWeightBold: 700,
                  root: {
                        margin: 0,
                  },
                  button: {
                        fontSize: 11,
                        fontWeight: 400,
                        textTransform: 'uppercase',
                  },
                  h1: {
                        fontSize: 24,
                        fontWeight: 800,
                        margin: '13px 0px',
                  },
                  h2: {
                        fontSize: 22,
                        fontWeight: 600,
                        margin: '12px 0px',
                  },
                  h3: {
                        fontSize: 20,
                        fontWeight: 600,
                        margin: '10px 0px',
                  },
                  h4: {
                        fontSize: 18,
                        fontWeight: 600,
                        margin: '9px 0px',
                  },
                  h5: {
                        fontSize: 16,
                        fontWeight: 600,
                        margin: '9px 0px',
                  },
                  h6: {
                        fontSize: 14,
                        fontWeight: 600,
                        margin: '8px 0px',
                        color: '#777',
                  },
                  caption: {
                        fontSize: 12,
                        fontWeight: 600,
                        margin: '8px 0px 6px 0',
                  },
                  subtitle1: {
                        fontSize: 11,
                        fontWeight: 400,
                        margin: '8px 0px',
                  },
                  subtitle2: {
                        fontSize: 10,
                        fontWeight: 400,
                        margin: '8px 0px',
                  },
                  overline: {
                        fontSize: 11,
                        fontWeight: 400,
                        textTransform: 'uppercase',
                        margin: '8px 0px',
                  },
                  body1: {
                        fontSize: 11,
                        fontWeight: 400,
                        lineHeight: 1.8,
                        margin: '12px 0px'
                  },
                  body2: {
                        fontSize: 10,
                        fontWeight: 400,
                        lineHeight: 1.8,
                        margin: '8 px 0px'
                  },
            },
            shape:
            {
                  borderRadius: 6,
            },
            zIndex: {
                  mobileStepper: 1000,
                  speedDial: 1050,
                  appBar: 1100,
                  drawer: 1200,
                  modal: 1300,
                  snackbar: 1400,
                  tooltip: 1500,
            },
            overrides: {
                  MuiCssBaseline: {
                        '@global': {
                              '@font-face': [MMFont],
                              html: {
                                    WebkitFontSmoothing: 'auto',
                              },
                        },
                  },
                  MuiButton: {
                        root: {
                              height: 28,
                              margin: '8px 0px'
                        },
                        contained: {
                              boxShadow: 'none',
                              '&:active': {
                                    boxShadow: 'none',
                                    color: '#fff'
                              },
                        },
                        outlined: {
                              boxShadow: 'none',
                              '&:active': {
                                    boxShadow: 'none',
                                    color: '#000'
                              },
                        },
                  },
                  MuiBadge: {
                        root: {
                              color: red,
                        },
                        colorPrimary: {
                              color: '#fff',
                              backgroundColor: '#f44336',
                        },
                        colorSecondary: {
                              color: '#fff',
                              backgroundColor: '#f44336',
                        },
                  },
                  MuiDataGrid: {
                        root: {
                              paddingLeft: 16,
                              paddingRight: 16,
                        },
                  },
                  MuiTab: {
                        root: {
                              minHeight: 30
                        }
                  },
                  MuiTabs: {
                        root: {
                              minHeight: 30
                        }
                  },
            },
      },
      light: (config, color) => ({
            ...config,
            palette: {
                  mode: "light",
                  common: {
                        black: "#000",
                        white: "#fff"
                  },
                  primary: {
                        main: color,
                        contrastText: "rgba(255, 255, 255, 1)"
                  },
                  secondary: {
                        light: "rgba(255, 255, 255, 1)",
                        main: "rgba(255, 255, 255, 1)",
                        dark: "rgba(204, 204, 204, 1)",
                        contrastText: "rgba(70, 70, 70, 1)"
                  },
                  error: {
                        light: "#e57373",
                        main: "#f44336",
                        dark: "#d32f2f",
                        contrastText: "rgba(255, 255, 255, 1)"
                  },
                  text: {
                        primary: "rgba(0, 0, 0, 1)",
                        secondary: "rgba(49, 48, 48, 1)",
                        disabled: "rgba(0, 0, 0, 0.38)",
                        hint: "rgba(0, 0, 0, 0.38)"
                  },
                  divider: "rgba(0, 0, 0, 0.12)",
                  background: {
                        paper: "#fff",
                        default: "#F6F7F9",
                        trans: "#0000000"
                  },
                  action: {
                        active: "rgba(0, 0, 0, 0.54)",
                        hover: "rgba(0, 0, 0, 0.04)",
                        hoverOpacity: 0.04,
                        selected: "rgba(0, 0, 0, 0.04)",
                        selectedOpacity: 0.04,
                        disabled: "rgba(0, 0, 0, 0.26)",
                        disabledBackground: "rgba(0, 0, 0, 0.12)",
                        disabledOpacity: 0.38,
                        focus: "rgba(0, 0, 0, 0.12)",
                        focusOpacity: 0.12,
                        activatedOpacity: 0.12,
                  },
            },
      }),
      dark: (config2) => ({
            ...config2,
            palette: {
                  mode: "dark",
                  primary: {
                        main: '#ffffff',
                        contrastText: '#fff',
                  },
                  secondary: {
                        light: '#616161',
                        main: '#3a3a3a',
                        dark: '#282828',
                        contrastText: '#fff',
                  },
                  text: {
                        primary: "#f2f2f2",
                        secondary: "rgba(255, 255, 255, 0.7)",
                        disabled: "rgba(255, 255, 255, 0.5)",
                        hint: "rgba(255, 255, 255, 0.5)",
                        icon: "rgba(255, 255, 255, 0.5)",
                  },
                  divider: "rgba(255, 255, 255, 0.12)",
                  background: {
                        paper: "#424242",
                        default: "#303030",
                        trans: "#00000000",
                  },
                  action: {
                        active: "#fff",
                        hover: "rgba(255, 255, 255, 0.08)",
                        hoverOpacity: 0.08,
                        selected: "rgba(255, 255, 255, 0.16)",
                        selectedOpacity: 0.16,
                        disabled: "rgba(255, 255, 255, 0.3)",
                        disabledBackground: "rgba(255, 255, 255, 0.12)",
                        disabledOpacity: 0.38,
                        focus: "rgba(255, 255, 255, 0.12)",
                        focusOpacity: 0.12,
                        activatedOpacity: 0.24,
                  }
            },
            ...config2,
      }),
};

function getThemeConfig(mode, color) {
      if (mode === 'light') {
            const tmptheme = responsiveFontSizes(createTheme(adaptV4Theme(theme.light(theme.main, color), Object)), Object)
            return tmptheme
      } else if
            (mode === 'dark') {
            const tmptheme = responsiveFontSizes(createTheme(adaptV4Theme(theme.dark(theme.main), Object)), Object)
            return tmptheme
      }
}
export default getThemeConfig;