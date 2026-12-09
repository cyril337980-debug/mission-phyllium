import type { ComponentType, SVGProps } from 'react';
import { NAVIGATION_ITEMS, type NavItemText } from '@/content/config/ui-texts';
import {
  AcademicIcon,
  CompassIcon,
  HomeIcon,
  NotebookIcon,
  PuzzleIcon,
} from '@/design-system/components/Icons';

export interface NavEntry extends NavItemText {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const ICONS: Record<NavItemText['id'], ComponentType<SVGProps<SVGSVGElement>>> = {
  home: HomeIcon,
  missions: CompassIcon,
  games: PuzzleIcon,
  notebook: NotebookIcon,
  educators: AcademicIcon,
};

export const APP_NAV_ENTRIES: readonly NavEntry[] = NAVIGATION_ITEMS.map((item) => ({
  ...item,
  icon: ICONS[item.id],
}));
