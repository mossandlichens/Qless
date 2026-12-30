// Shared Design System v2 — TaskFlow's components for Ant Design apps. See DESIGN.md.
// Every size, corner, weight and state below copies a shadcn/ui base-nova rule from TaskFlow.
// Colours are yours: pass your brand colours, and set the same ones in antd-overrides.css.
//
//   import { theme } from 'antd';
//   import { sharedAntdTheme } from './antd-theme';
//   <ConfigProvider theme={sharedAntdTheme({ dark, algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
//     colors: { primary: '#2F54EB', ring: 'rgba(47, 84, 235, 0.5)' } })}>
//
// Also load antd-overrides.css, the Geist @font-face rules from tokens.css, and use Lucide icons.

export const sharedFont = "'Geist', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

export const sharedRadius = { sm: 6, md: 8, lg: 10, xl: 14, pill: 26 };

export const sharedShadow = {
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
};

// TaskFlow's neutral colours, used when a project passes none of its own.
const NEUTRAL = {
  light: { primary: '#171717', ring: 'rgba(115, 115, 115, 0.5)', muted: '#F5F5F5', border: '#E5E5E5', input: '#8F8F8F', card: '#FFFFFF', page: '#FFFFFF' },
  dark: { primary: '#E5E5E5', ring: 'rgba(115, 115, 115, 0.5)', muted: '#262626', border: 'rgba(255,255,255,0.1)', input: 'rgba(255,255,255,0.35)', card: '#171717', page: '#0A0A0A' },
};

export function sharedAntdTheme({ dark = false, algorithm, colors = {} } = {}) {
  const c = { ...NEUTRAL[dark ? 'dark' : 'light'], ...colors };
  const ink = dark ? '255, 255, 255' : '0, 0, 0';
  return {
    algorithm,
    token: {
      colorPrimary: c.primary,
      colorBgLayout: c.page,
      colorBgContainer: c.card,
      colorBgElevated: c.card,
      colorBorder: c.input, // shadcn `input`: fields and selects
      colorBorderSecondary: c.border, // shadcn `border`: decoration, outline buttons
      colorSplit: c.border,
      colorFillTertiary: c.muted,
      colorFillSecondary: c.muted,
      controlItemBgHover: c.muted,
      controlItemBgActive: c.muted,
      controlOutline: c.ring,
      controlOutlineWidth: 3,
      colorBgMask: 'rgba(0, 0, 0, 0.1)',
      colorBgSpotlight: dark ? '#FAFAFA' : '#171717',
      fontFamily: sharedFont,
      fontSize: 14,
      lineHeight: 20 / 14,
      fontWeightStrong: 500,
      fontSizeHeading1: 24,
      fontSizeHeading2: 20,
      fontSizeHeading3: 18,
      fontSizeHeading4: 16,
      fontSizeHeading5: 14,
      borderRadius: sharedRadius.lg,
      borderRadiusLG: sharedRadius.xl,
      borderRadiusSM: sharedRadius.md,
      borderRadiusXS: sharedRadius.sm,
      boxShadow: sharedShadow.lg,
      boxShadowSecondary: sharedShadow.md,
      boxShadowTertiary: 'none',
      controlHeight: 32,
      controlHeightLG: 36,
      controlHeightSM: 28,
      controlPaddingHorizontal: 10,
      motionDurationFast: '0.1s',
      motionDurationMid: '0.15s',
      motionDurationSlow: '0.15s',
      wireframe: false,
    },
    components: {
      Button: {
        fontWeight: 500,
        paddingInline: 10,
        paddingInlineLG: 12,
        primaryShadow: 'none',
        defaultShadow: 'none',
        dangerShadow: 'none',
        defaultBorderColor: c.border,
        defaultHoverBg: c.muted,
        defaultHoverColor: `rgba(${ink}, 0.88)`,
        defaultHoverBorderColor: c.border,
        defaultActiveBg: c.muted,
        defaultActiveBorderColor: c.border,
        textHoverBg: c.muted,
      },
      Input: { paddingInline: 10, paddingBlock: 6, hoverBorderColor: c.input, activeShadow: `0 0 0 3px ${c.ring}` },
      InputNumber: { paddingInline: 10, hoverBorderColor: c.input, activeShadow: `0 0 0 3px ${c.ring}` },
      Select: { hoverBorderColor: c.input, activeOutlineColor: c.ring, optionSelectedBg: 'transparent', optionSelectedFontWeight: 400, optionActiveBg: c.muted, optionHeight: 28, optionPadding: '4px 6px' },
      Card: { paddingLG: 16, padding: 12, headerFontSize: 16, headerFontSizeSM: 14, headerPadding: 16 },
      Modal: { titleFontSize: 16, contentPadding: 16, headerPadding: 0, bodyPadding: 0, footerPadding: 0, footerBg: 'transparent' },
      Drawer: { paddingLG: 16, padding: 16, footerPaddingBlock: 16, footerPaddingInline: 16 },
      Menu: { itemBorderRadius: 8, itemHeight: 32, itemPaddingInline: 8, itemMarginInline: 8, iconSize: 16, collapsedIconSize: 16, iconMarginInlineEnd: 8, itemHoverBg: c.muted, groupTitleFontSize: 12, activeBarBorderWidth: 0 },
      Dropdown: { paddingBlock: 4, controlPaddingHorizontal: 6 },
      Tooltip: { borderRadius: 8, fontSize: 12 },
      Table: { headerBg: 'transparent', headerColor: `rgba(${ink}, 0.88)`, headerSplitColor: 'transparent', borderColor: c.border, cellPaddingBlock: 10, cellPaddingInline: 8 },
      Form: { verticalLabelPadding: '0 0 8px', itemMarginBottom: 16, labelFontSize: 14, labelHeight: 20 },
      Tag: { borderRadiusSM: sharedRadius.pill, fontSizeSM: 12, defaultBg: c.muted },
      Segmented: { trackBg: c.muted, trackPadding: 3, borderRadius: 10, borderRadiusSM: 8, itemHoverBg: 'transparent' },
      Switch: { trackHeight: 18, trackMinWidth: 32, handleSize: 14, trackPadding: 2 },
      Checkbox: { borderRadiusSM: 4 },
      Pagination: { itemActiveBg: 'transparent', itemSize: 32 },
      Notification: { width: 356 },
    },
  };
}
