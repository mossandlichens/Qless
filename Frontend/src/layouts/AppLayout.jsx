import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ThemeMenu } from '@/components/theme-menu';
import { cn } from '@/lib/utils';
import { BellIcon, LogOutIcon, MenuIcon, UserIcon } from '../design-system/icons';
import { BrandMark, LiveBadge, UserAvatar, layout, useTerms } from '../design-system';
import { logout, selectUser } from '../features/auth/authSlice';
import NotificationBell from '../features/notifications/NotificationBell';
import { useLiveUpdates } from '../features/notifications/useLiveUpdates';
import { navFor } from '../app/navigation';

// Side navigation: daily screens, a separator, then setup (admins only).
// Items look like shadcn sidebar menu buttons: 32px, rounded-md, muted when active.
function SideNav({ onNavigate }) {
  const user = useSelector(selectUser);
  const terms = useTerms();
  const groups = navFor(user.role);
  return (
    <nav aria-label="Main" className="flex flex-col gap-2 p-2">
      {groups.map((g, gi) => (
        <div key={g.key} className="flex flex-col gap-2">
          {gi > 0 && <Separator />}
          <ul className="flex flex-col gap-0.5">
            {g.items.map((i) => (
              <li key={i.key}>
                <NavLink
                  to={i.path}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      'qless-nav-link flex h-8 items-center gap-2 rounded-md px-2 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4 [&_svg]:shrink-0',
                      isActive && 'bg-muted font-medium',
                    )
                  }
                >
                  <i.icon aria-hidden />
                  {i.label(terms)}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

// Live-updates status: reassures staff that screens refresh on their own.
function LiveStatus() {
  const live = useSelector((s) => s.ui.liveStatus) === 'connected';
  return (
    <Tooltip>
      <TooltipTrigger render={<span className="hidden sm:inline-flex" tabIndex={0} />}>
        <LiveBadge text={live ? 'Live updates on' : 'Reconnecting…'} offline={!live} />
      </TooltipTrigger>
      <TooltipContent side="bottom">{live ? 'Screens update automatically, no need to refresh' : 'Reconnecting…'}</TooltipContent>
    </Tooltip>
  );
}

// The signed-in person: profile, notifications and sign out.
function AccountMenu() {
  const user = useSelector(selectUser);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const onLogout = async () => {
    await dispatch(logout());
    qc.clear();
    navigate('/login');
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="rounded-full" />}>
        <UserAvatar name={user.name} />
        <span className="qless-sr-only">Account: {user.name}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <span className="block truncate font-medium text-foreground">{user.name}</span>
            <span className="block truncate font-normal">{user.organization?.name ?? user.email}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate('/app/profile')}>
          <UserIcon aria-hidden />
          My profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate('/app/notifications')}>
          <BellIcon aria-hidden />
          Notifications
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={onLogout}>
          <LogOutIcon aria-hidden />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// TaskFlow's layout: a header with the app name on the left and icon buttons on the right
// (border-b px-4 py-3), the page below. Qless adds a side navigation, which becomes a
// sheet on phones and tablets.
export default function AppLayout() {
  useLiveUpdates();
  const [navOpen, setNavOpen] = useState(false);

  return (
    <div className="min-h-svh bg-background">
      <a href="#main" className={cn(buttonVariants(), 'qless-skip')}>
        Skip to main content
      </a>
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b bg-background px-4 py-3">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="lg:hidden" aria-label="Open navigation" onClick={() => setNavOpen(true)}>
            <MenuIcon aria-hidden />
          </Button>
          <BrandMark />
        </div>
        <div className="flex items-center gap-2">
          <LiveStatus />
          <NotificationBell />
          <ThemeMenu />
          <AccountMenu />
        </div>
      </header>

      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent side="left" className="w-64 gap-0 p-0">
          <SheetHeader className="border-b px-4 py-3">
            <SheetTitle>
              <BrandMark />
            </SheetTitle>
          </SheetHeader>
          <SideNav onNavigate={() => setNavOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex">
        <aside
          className="sticky top-[61px] hidden h-[calc(100svh-61px)] shrink-0 overflow-y-auto border-r lg:block"
          style={{ width: layout.navWidth }}
        >
          <SideNav />
        </aside>
        <main id="main" tabIndex={-1} className="min-w-0 flex-1 p-4">
          <div className="mx-auto" style={{ maxWidth: layout.contentMaxWidth }}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
