import { useDispatch, useSelector } from 'react-redux';
import { MoonIcon, SunIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { setTheme } from '@/app/uiSlice';
import { useIsDark } from '@/hooks/use-theme';

// TaskFlow's theme menu (src/features/theme/theme-menu.tsx): an outline icon button at the
// top right that opens Light, Dark and System.
const themeNames = { light: 'Light', dark: 'Dark', system: 'System' };

export function ThemeMenu() {
  const dispatch = useDispatch();
  const theme = useSelector((s) => s.ui.theme);
  const Icon = useIsDark() ? MoonIcon : SunIcon;

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={<DropdownMenuTrigger render={<Button variant="outline" size="icon" />} aria-label={`Theme: ${themeNames[theme]}`} />}
        >
          <Icon aria-hidden />
        </TooltipTrigger>
        <TooltipContent side="bottom">Change theme</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={theme} onValueChange={(v) => dispatch(setTheme(v))}>
          {Object.entries(themeNames).map(([value, name]) => (
            <DropdownMenuRadioItem key={value} value={value} closeOnClick>
              {name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
