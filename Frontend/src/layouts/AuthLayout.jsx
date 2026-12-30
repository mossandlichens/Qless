import { buttonVariants } from '@/components/ui/button';
import { ThemeMenu } from '@/components/theme-menu';
import { cn } from '@/lib/utils';
import { BrandMark } from '../design-system';
import AuthShowcase from './AuthShowcase';

// Split screen: a three-slide product showcase on a blue panel (large screens only), the form
// on the page ground on the right, and TaskFlow's theme menu at the top right.
export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-[5fr_7fr]">
      <a href="#main" className={cn(buttonVariants(), 'qless-skip')}>
        Skip to main content
      </a>
      <div className="hidden flex-col justify-between gap-8 bg-primary px-14 py-12 text-white lg:flex dark:bg-[#1D39C4]">
        <BrandMark size={32} inverted />
        <AuthShowcase />
        <div className="h-8" aria-hidden="true" />
      </div>
      <div className="relative flex items-center justify-center px-4 py-16">
        <div className="absolute top-3 right-4">
          <ThemeMenu />
        </div>
        <main id="main" tabIndex={-1} className="w-full max-w-sm">
          {children}
        </main>
      </div>
    </div>
  );
}
