// Public surface of the Qless design system: product components built from the shared
// TaskFlow (shadcn/ui) components in src/components/ui. Import from here, not deep paths.
export * from './tokens';
export { INDUSTRIES, termsFor, useTerms } from './terminology';
export { default as PageHeader } from './components/PageHeader';
export { default as StatCard } from './components/StatCard';
export { default as SectionTabs } from './components/SectionTabs';
export { default as HowItWorks } from './components/HowItWorks';
export { ToneTag, StatusTag, SourceTag, PriorityTag, RoleTag, LoadTag } from './components/Tags';
export { TokenCode, LiveBadge, UserAvatar, PersonCell, EmptyState, BrandMark, Loading } from './components/Display';
export { formatMinutes, timeAgo, formatTime } from './format';
