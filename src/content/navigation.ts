import { ROUTES } from "@/constants/routes";

export interface NavItem {
  readonly to: string;
  readonly label: string;
}

export const MAIN_NAV: readonly NavItem[] = [
  { to: ROUTES.programs, label: "Programs" },
  { to: ROUTES.leaders, label: "For leaders" },
  { to: ROUTES.founders, label: "For founders" },
  { to: ROUTES.writing, label: "Writing" },
  { to: ROUTES.books, label: "Books" },
  { to: ROUTES.about, label: "About" },
];
