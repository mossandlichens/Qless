import { theme as antdTheme } from 'antd';
import { brand, font, layout, radius, semanticText, shadow } from './tokens';

// Builds the AntD ConfigProvider theme for a color mode.
// Global tokens set the brand; component tokens tune individual components.
// Text tokens are overridden where AntD's defaults fall below WCAG 2.2 AA (4.5:1):
// AntD's "secondary"/description text is 45% black (3.4:1), so it is raised to 62%.
export const getTheme = (mode = 'light') => {
  const dark = mode === 'dark';
  const text = semanticText[mode];
  const ink = dark ? '255, 255, 255' : '0, 0, 0';
  return {
    cssVar: { key: 'qless' },
    algorithm: dark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: brand.primary,
      colorInfo: brand.info,
      colorSuccess: brand.success,
      colorWarning: brand.warning,
      colorError: brand.error,
      colorLink: text.primary,
      colorLinkHover: dark ? '#ADC6FF' : brand.primaryDark,
      colorPrimaryText: text.primary,
      colorSuccessText: text.success,
      colorWarningText: text.warning,
      colorErrorText: text.error,
      colorInfoText: text.info,
      // Alert/feedback grounds. AntD derives these from the dark, text-safe seeds above,
      // which gives muddy olive/beige fills, so they are set explicitly.
      colorSuccessBg: dark ? '#162312' : '#F6FFED',
      colorSuccessBorder: dark ? '#274916' : '#B7EB8F',
      colorWarningBg: dark ? '#2B2111' : '#FFFBE6',
      colorWarningBorder: dark ? '#594214' : '#FFE58F',
      colorErrorBg: dark ? '#2A1215' : '#FFF1F0',
      colorErrorBorder: dark ? '#58181C' : '#FFA39E',
      colorInfoBg: dark ? '#111D2C' : '#E6F4FF',
      colorInfoBorder: dark ? '#15325B' : '#91CAFF',
      colorText: `rgba(${ink}, 0.88)`,
      colorTextSecondary: `rgba(${ink}, 0.7)`,
      colorTextTertiary: `rgba(${ink}, 0.62)`,
      colorTextDescription: `rgba(${ink}, 0.62)`,
      colorTextPlaceholder: `rgba(${ink}, 0.55)`,
      colorTextLabel: `rgba(${ink}, 0.7)`,
      fontFamily: font.family,
      fontFamilyCode: font.mono,
      fontSize: 14,
      // Hierarchy comes from weight more than size: 500 for titles, labels and buttons.
      fontWeightStrong: 500,
      fontSizeHeading1: 24,
      fontSizeHeading2: 20,
      fontSizeHeading3: 18,
      fontSizeHeading4: 16,
      fontSizeHeading5: 14,
      borderRadius: radius.lg,
      borderRadiusLG: radius.xl,
      borderRadiusSM: radius.md,
      borderRadiusXS: radius.sm,
      boxShadow: shadow.lg,
      boxShadowSecondary: shadow.md,
      boxShadowTertiary: 'none',
      colorBgLayout: dark ? '#0B0F19' : '#F4F6FB',
      colorBgContainer: dark ? '#141A26' : '#FFFFFF',
      colorBorderSecondary: dark ? '#222B3B' : '#EAEDF3',
      // Input borders are control boundaries: keep them ≥3:1 against the card.
      colorBorder: dark ? '#5A6478' : '#8C8C8C',
      controlHeight: 32,
      controlHeightLG: 36,
      controlHeightSM: 28,
      wireframe: false,
      motionDurationFast: '0.1s',
      motionDurationMid: '0.15s',
    },
    components: {
      Layout: {
        siderBg: dark ? '#0F1522' : '#FFFFFF',
        headerBg: dark ? '#0F1522' : '#FFFFFF',
        headerHeight: layout.headerHeight,
        headerPadding: '0 16px',
        bodyBg: dark ? '#0B0F19' : '#F4F6FB',
        triggerBg: dark ? '#0F1522' : '#FFFFFF',
      },
      Menu: {
        itemBorderRadius: radius.md,
        itemMarginInline: 12,
        itemHeight: 36,
        iconSize: 16,
        collapsedIconSize: 16,
        itemBg: 'transparent',
        subMenuItemBg: 'transparent',
        itemSelectedBg: dark ? 'rgba(47,84,235,0.24)' : '#EEF2FF',
        itemSelectedColor: dark ? '#ADC6FF' : brand.primaryDark,
        groupTitleColor: `rgba(${ink}, 0.62)`,
        groupTitleFontSize: 12,
      },
      Card: { paddingLG: 16, padding: 12, headerFontSize: 16, headerHeight: 48, headerFontSizeSM: 14 },
      Modal: { titleFontSize: 16 },
      Tooltip: { borderRadius: radius.md },
      // Selected tabs and pages are text in the primary color: use the readable variant in dark mode.
      Tabs: { itemSelectedColor: text.primary, itemActiveColor: text.primary, itemHoverColor: text.primary, inkBarColor: text.primary },
      Pagination: { itemActiveColor: text.primary, itemActiveBg: dark ? '#141A26' : '#FFFFFF' },
      // Form error messages are text: use the readable error color for the theme.
      Form: { colorError: text.error, labelColor: `rgba(${ink}, 0.88)` },
      Table: { headerBg: dark ? '#182033' : '#F8FAFC', headerColor: dark ? '#C2C9D6' : '#4A5263', rowHoverBg: dark ? '#1A2233' : '#F8FAFF' },
      Statistic: { contentFontSize: 28 },
      Input: { paddingInline: 10, activeShadow: `0 0 0 3px ${dark ? 'rgba(133,165,255,0.3)' : 'rgba(47,84,235,0.3)'}` },
      InputNumber: { activeShadow: `0 0 0 3px ${dark ? 'rgba(133,165,255,0.3)' : 'rgba(47,84,235,0.3)'}` },
      Select: { activeOutlineColor: dark ? 'rgba(133,165,255,0.3)' : 'rgba(47,84,235,0.3)' },
      Button: {
        fontWeight: 500,
        paddingInline: 10,
        paddingInlineLG: 12,
        primaryShadow: 'none',
        defaultShadow: 'none',
        // Dark mode: danger text uses the readable red; solid danger buttons get dark text on it (6.8:1).
        ...(dark && { colorError: text.error, colorErrorHover: '#FFA39E', colorErrorActive: '#FF4D4F', dangerColor: '#141A26' }),
      },
      // Tags are badges: pill shaped, 12px medium text.
      Tag: { defaultBg: dark ? '#1F2737' : '#F5F7FA', borderRadiusSM: radius.pill, fontSizeSM: 12 },
      Segmented: { itemSelectedBg: dark ? '#2A3448' : '#FFFFFF', itemColor: `rgba(${ink}, 0.7)` },
    },
  };
};
