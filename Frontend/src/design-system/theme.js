import { theme as antdTheme } from 'antd';
import { brand, font, layout, radius, semanticText, shadow } from './tokens';

// Builds the AntD ConfigProvider theme for a color mode.
// Qless keeps its own colours; every component's shape and behaviour follows the shared
// TaskFlow design system (shadcn/ui base-nova). Each value below names the shadcn rule it copies,
// and the rest (hairline rings, dialog footers, toasts) is in index.css.
// Text tokens are overridden where AntD's defaults fall below WCAG 2.2 AA (4.5:1):
// AntD's "secondary"/description text is 45% black (3.4:1), so it is raised to 62%.
export const getTheme = (mode = 'light') => {
  const dark = mode === 'dark';
  const text = semanticText[mode];
  const ink = dark ? '255, 255, 255' : '0, 0, 0';
  // shadcn's quiet surfaces: muted (hover, quiet fills), accent (focused menu item), border (decoration).
  const muted = dark ? '#1F2737' : '#F5F5F5';
  const border = dark ? 'rgba(255, 255, 255, 0.1)' : '#E5E5E5';
  const halo = dark ? 'rgba(133, 165, 255, 0.5)' : 'rgba(47, 84, 235, 0.5)';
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
      colorTextLabel: `rgba(${ink}, 0.88)`,
      fontFamily: font.family,
      fontFamilyCode: font.mono,
      fontSize: 14,
      lineHeight: 20 / 14,
      // Hierarchy comes from weight more than size: 500 for titles, labels and buttons.
      fontWeightStrong: 500,
      fontSizeHeading1: 24,
      fontSizeHeading2: 20,
      fontSizeHeading3: 18,
      fontSizeHeading4: 16,
      fontSizeHeading5: 14,
      borderRadius: radius.lg, // rounded-lg: buttons, fields, selects, menus
      borderRadiusLG: radius.xl, // rounded-xl: cards, dialogs
      borderRadiusSM: radius.md, // rounded-md: menu items, tooltips, icon-sm buttons
      borderRadiusXS: radius.sm,
      boxShadow: shadow.lg,
      boxShadowSecondary: shadow.md,
      boxShadowTertiary: 'none',
      colorBgLayout: dark ? '#0B0F19' : '#F4F6FB',
      colorBgContainer: dark ? '#141A26' : '#FFFFFF',
      colorBgElevated: dark ? '#141A26' : '#FFFFFF',
      colorBorderSecondary: border,
      colorSplit: border,
      // shadcn `input`: borders of things you type in or pick from, ≥3:1 against the card.
      colorBorder: dark ? 'rgba(255, 255, 255, 0.35)' : '#8F8F8F',
      colorFillTertiary: muted,
      colorFillSecondary: muted,
      colorFillQuaternary: dark ? 'rgba(255, 255, 255, 0.03)' : '#FAFAFA',
      controlItemBgHover: muted,
      controlItemBgActive: muted,
      controlItemBgActiveHover: muted,
      controlOutline: halo,
      controlOutlineWidth: 3,
      controlHeight: 32, // h-8
      controlHeightLG: 36, // h-9
      controlHeightSM: 28, // h-7
      controlPaddingHorizontal: 10, // px-2.5
      paddingContentHorizontal: 10,
      wireframe: false,
      motionDurationFast: '0.1s',
      motionDurationMid: '0.15s',
      motionDurationSlow: '0.15s',
      colorBgMask: 'rgba(0, 0, 0, 0.1)', // shadcn overlay: black at 10% with a 4px blur
      colorBgSpotlight: dark ? '#FAFAFA' : '#171717', // tooltip: the foreground colour
      colorTextLightSolid: '#FFFFFF',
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
      // shadcn sidebar menu button: h-8, rounded-md, px-2, gap-2, text-sm, active item font-medium.
      Menu: {
        itemBorderRadius: radius.md,
        itemMarginInline: 8,
        itemMarginBlock: 2,
        itemHeight: 32,
        itemPaddingInline: 8,
        iconSize: 16,
        collapsedIconSize: 16,
        iconMarginInlineEnd: 8,
        itemBg: 'transparent',
        subMenuItemBg: 'transparent',
        itemHoverBg: muted,
        itemActiveBg: muted,
        itemSelectedBg: dark ? 'rgba(47,84,235,0.24)' : '#EEF2FF',
        itemSelectedColor: dark ? '#ADC6FF' : brand.primaryDark,
        groupTitleColor: `rgba(${ink}, 0.62)`,
        groupTitleFontSize: 12,
        activeBarBorderWidth: 0,
      },
      // shadcn Card: no header bar or divider; title 16/500; 16px padding (12 for compact cards).
      Card: { paddingLG: 16, padding: 12, headerFontSize: 16, headerFontSizeSM: 14, headerHeight: 52, headerHeightSM: 44, headerPadding: 16 },
      // shadcn Dialog: 16px padding, 16/500 title, footer on a muted band (index.css).
      Modal: { titleFontSize: 16, titleLineHeight: 1.5, contentPadding: 16, headerPadding: 0, bodyPadding: 0, footerPadding: 0, footerBg: 'transparent', headerBg: 'transparent', contentBg: dark ? '#141A26' : '#FFFFFF' },
      Drawer: { paddingLG: 16, padding: 16, footerPaddingBlock: 16, footerPaddingInline: 16 },
      // shadcn Tooltip: foreground fill, 12px text, px-3 py-1.5, rounded-md.
      Tooltip: { borderRadius: radius.md, paddingSM: 12, paddingXS: 6, fontSize: 12 },
      Tabs: { itemSelectedColor: text.primary, itemActiveColor: text.primary, itemHoverColor: text.primary, inkBarColor: text.primary },
      // shadcn Pagination: active page is an outline button.
      Pagination: { itemActiveColor: `rgba(${ink}, 0.88)`, itemActiveBg: 'transparent', itemSize: 32, borderRadius: radius.lg },
      // Form error messages are text: use the readable error color for the theme.
      // shadcn Field: label 14/500 with 8px to the control; fields 16px apart.
      Form: { colorError: text.error, labelColor: `rgba(${ink}, 0.88)`, verticalLabelPadding: '0 0 8px', itemMarginBottom: 16, labelFontSize: 14, labelHeight: 20, labelRequiredMarkColor: text.error },
      // shadcn Table: plain header in medium text, hairline rows, muted hover, 8px cells.
      Table: {
        headerBg: 'transparent',
        headerColor: `rgba(${ink}, 0.88)`,
        headerSplitColor: 'transparent',
        headerSortActiveBg: muted,
        headerSortHoverBg: muted,
        rowHoverBg: dark ? 'rgba(255,255,255,0.03)' : '#FAFAFA',
        borderColor: border,
        cellPaddingBlock: 10,
        cellPaddingInline: 8,
        cellPaddingBlockMD: 8,
        cellPaddingInlineMD: 8,
        cellPaddingBlockSM: 6,
        cellPaddingInlineSM: 8,
        headerBorderRadius: 0,
      },
      Statistic: { contentFontSize: 28 },
      // shadcn Input / Select: input border, no hover colour change, ring border + 3px ring at 50% on focus.
      Input: { paddingInline: 10, paddingBlock: 6, hoverBorderColor: dark ? 'rgba(255, 255, 255, 0.35)' : '#8F8F8F', activeShadow: `0 0 0 3px ${halo}` },
      InputNumber: { paddingInline: 10, hoverBorderColor: dark ? 'rgba(255, 255, 255, 0.35)' : '#8F8F8F', activeShadow: `0 0 0 3px ${halo}` },
      Select: {
        hoverBorderColor: dark ? 'rgba(255, 255, 255, 0.35)' : '#8F8F8F',
        activeOutlineColor: halo,
        optionSelectedBg: 'transparent',
        optionSelectedFontWeight: 400,
        optionActiveBg: muted,
        optionHeight: 28,
        optionPadding: '4px 6px',
        optionFontSize: 14,
      },
      // shadcn Dropdown Menu: p-1, items px-1.5 py-1, rounded-md, accent on focus.
      Dropdown: { paddingBlock: 4, controlPaddingHorizontal: 6 },
      // shadcn Button: h-8 px-2.5, 14/500, no shadows. Outline = light `border` and muted hover;
      // the text keeps its colour on hover. Destructive is a red tint (index.css).
      Button: {
        fontWeight: 500,
        paddingInline: 10,
        paddingInlineLG: 12,
        paddingInlineSM: 8,
        primaryShadow: 'none',
        defaultShadow: 'none',
        dangerShadow: 'none',
        defaultBorderColor: border,
        defaultBg: dark ? 'rgba(255,255,255,0.04)' : '#FFFFFF',
        defaultColor: `rgba(${ink}, 0.88)`,
        defaultHoverBg: muted,
        defaultHoverColor: `rgba(${ink}, 0.88)`,
        defaultHoverBorderColor: border,
        defaultActiveBg: muted,
        defaultActiveColor: `rgba(${ink}, 0.88)`,
        defaultActiveBorderColor: border,
        textHoverBg: muted,
        textTextHoverColor: `rgba(${ink}, 0.88)`,
        colorPrimaryHover: dark ? 'rgba(47, 84, 235, 0.8)' : 'rgba(47, 84, 235, 0.8)',
        colorPrimaryActive: brand.primary,
        // Dark mode: danger text uses the readable red.
        ...(dark && { colorError: text.error, colorErrorHover: '#FFA39E', colorErrorActive: '#FF4D4F' }),
      },
      // shadcn Badge: pill, h-5, px-2, 12/500.
      Tag: { defaultBg: muted, borderRadiusSM: radius.pill, fontSizeSM: 12 },
      // shadcn Tabs list: muted track with 3px padding, the active item on the page colour.
      Segmented: {
        trackBg: muted,
        trackPadding: 3,
        itemSelectedBg: dark ? '#141A26' : '#FFFFFF',
        itemColor: `rgba(${ink}, 0.7)`,
        itemHoverColor: `rgba(${ink}, 0.88)`,
        itemHoverBg: 'transparent',
        itemActiveBg: 'transparent',
        borderRadius: radius.lg,
        borderRadiusSM: radius.md,
      },
      // shadcn Switch: 32 × 18 track, 16px thumb.
      Switch: { trackHeight: 18, trackMinWidth: 32, handleSize: 14, trackPadding: 2, innerMaxMargin: 18, innerMinMargin: 6 },
      Checkbox: { borderRadiusSM: 4 },
      Alert: { withDescriptionPadding: '12px 16px', defaultPadding: '8px 12px' },
      Message: { contentPadding: '12px 16px', contentBg: dark ? '#141A26' : '#FFFFFF' },
      Notification: { width: 356 },
      Collapse: { headerPadding: '12px 0', contentPadding: '0 0 12px', headerBg: 'transparent' },
      Popover: { titleMinWidth: 0 },
      Avatar: { textFontSize: 12 },
      Skeleton: { blockRadius: radius.md },
      Divider: { colorSplit: border },
    },
  };
};
