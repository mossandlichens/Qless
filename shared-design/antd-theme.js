// Shared Design System (v1.0) for Ant Design projects. See DESIGN.md.
// Spread these into ConfigProvider's theme, then set your project's brand colour:
//   theme={{ token: { ...sharedAntdTokens, colorPrimary: '#2F54EB' }, components: sharedAntdComponents }}

export const sharedFont = "'Geist', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

export const sharedShadow = {
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
};

export const sharedAntdTokens = {
  fontFamily: sharedFont,
  fontSize: 14,
  fontWeightStrong: 500,
  fontSizeHeading1: 24,
  fontSizeHeading2: 20,
  fontSizeHeading3: 18,
  fontSizeHeading4: 16,
  fontSizeHeading5: 14,
  borderRadius: 10, // buttons, fields, selects
  borderRadiusLG: 14, // cards, dialogs, drawers
  borderRadiusSM: 8, // menu items, tooltips
  borderRadiusXS: 6,
  controlHeight: 32,
  controlHeightLG: 36,
  controlHeightSM: 28,
  boxShadow: sharedShadow.lg, // dialogs, drawers
  boxShadowSecondary: sharedShadow.md, // menus, popovers
  boxShadowTertiary: 'none', // surfaces use a hairline instead
  motionDurationFast: '0.1s',
  motionDurationMid: '0.15s',
  wireframe: false,
};

export const sharedAntdComponents = {
  Button: { fontWeight: 500, paddingInline: 10, paddingInlineLG: 12, primaryShadow: 'none', defaultShadow: 'none', dangerShadow: 'none' },
  Input: { paddingInline: 10 },
  Card: { paddingLG: 16, padding: 12, headerFontSize: 16, headerHeight: 48 },
  Modal: { titleFontSize: 16 },
  Menu: { itemBorderRadius: 8, itemHeight: 36, iconSize: 16, collapsedIconSize: 16, groupTitleFontSize: 12 },
  Tooltip: { borderRadius: 8 },
  Tag: { borderRadiusSM: 26, fontSizeSM: 12 },
};
