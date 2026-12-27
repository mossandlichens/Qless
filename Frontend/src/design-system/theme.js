import { theme as antdTheme } from 'antd';
import { brand, font, layout, radius } from './tokens';

// Builds the AntD ConfigProvider theme for a color mode.
// Global tokens set the brand; component tokens tune individual components.
export const getTheme = (mode = 'light') => {
  const dark = mode === 'dark';
  return {
    cssVar: { key: 'qless' },
    algorithm: dark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: brand.primary,
      colorInfo: brand.info,
      colorSuccess: brand.success,
      colorWarning: brand.warning,
      colorError: brand.error,
      colorLink: brand.primary,
      fontFamily: font.family,
      fontFamilyCode: font.mono,
      fontSize: 14,
      borderRadius: radius.sm + 2,
      borderRadiusLG: radius.md + 2,
      borderRadiusSM: radius.sm - 2,
      colorBgLayout: dark ? '#0B0F19' : '#F4F6FB',
      colorBgContainer: dark ? '#141A26' : '#FFFFFF',
      colorBorderSecondary: dark ? '#222B3B' : '#EAEDF3',
      controlHeight: 36,
      wireframe: false,
      motionDurationMid: '0.2s',
    },
    components: {
      Layout: {
        siderBg: dark ? '#0F1522' : '#FFFFFF',
        headerBg: dark ? '#0F1522' : '#FFFFFF',
        headerHeight: layout.headerHeight,
        headerPadding: '0 24px',
        bodyBg: dark ? '#0B0F19' : '#F4F6FB',
        triggerBg: dark ? '#0F1522' : '#FFFFFF',
      },
      Menu: {
        itemBorderRadius: radius.sm + 2,
        itemMarginInline: 12,
        itemHeight: 42,
        iconSize: 17,
        collapsedIconSize: 18,
        itemBg: 'transparent',
        subMenuItemBg: 'transparent',
        itemSelectedBg: dark ? 'rgba(47,84,235,0.18)' : '#EEF2FF',
        itemSelectedColor: brand.primary,
        groupTitleFontSize: 11,
      },
      Card: { paddingLG: 20, headerFontSize: 15 },
      Table: { headerBg: dark ? '#182033' : '#F8FAFC', headerColor: dark ? '#A3ACBF' : '#5B6479', rowHoverBg: dark ? '#1A2233' : '#F8FAFF' },
      Statistic: { contentFontSize: 28 },
      Button: { fontWeight: 500, primaryShadow: 'none', defaultShadow: 'none' },
      Tag: { defaultBg: dark ? '#1F2737' : '#F5F7FA' },
      Segmented: { itemSelectedBg: dark ? '#2A3448' : '#FFFFFF' },
    },
  };
};
