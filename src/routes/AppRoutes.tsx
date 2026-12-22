import { useRoutes, type RouteObject } from "react-router";
import { ESSAY_BASE, ROUTES } from "@/constants/routes";
import { SiteLayout } from "@/layouts/SiteLayout";
import AboutPage from "@/pages/AboutPage";
import BooksPage from "@/pages/BooksPage";
import EssayPage from "@/pages/EssayPage";
import FoundersPage from "@/pages/FoundersPage";
import HomePage from "@/pages/HomePage";
import JoinPage from "@/pages/JoinPage";
import LeadersPage from "@/pages/LeadersPage";
import NotFoundPage from "@/pages/NotFoundPage";
import PrivacyPage from "@/pages/PrivacyPage";
import ProgramsPage from "@/pages/ProgramsPage";
import WritingPage from "@/pages/WritingPage";

/*
  Pages are bundled together rather than loaded on demand: every page is prerendered to HTML,
  the whole site's script is small, and this keeps hydration simple and instant.
*/
const routes: RouteObject[] = [
  {
    element: <SiteLayout />,
    children: [
      { path: ROUTES.home, element: <HomePage /> },
      { path: ROUTES.programs, element: <ProgramsPage /> },
      { path: ROUTES.leaders, element: <LeadersPage /> },
      { path: ROUTES.founders, element: <FoundersPage /> },
      { path: ROUTES.writing, element: <WritingPage /> },
      { path: `${ESSAY_BASE}/:slug`, element: <EssayPage /> },
      { path: ROUTES.books, element: <BooksPage /> },
      { path: ROUTES.about, element: <AboutPage /> },
      { path: ROUTES.join, element: <JoinPage /> },
      { path: ROUTES.privacy, element: <PrivacyPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

export function AppRoutes() {
  return useRoutes(routes);
}
