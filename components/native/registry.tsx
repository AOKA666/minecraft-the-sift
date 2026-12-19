import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import HomePage from "./HomePage";
import ContactPage from "./ContactPage";
import DimensionPage from "./DimensionPage";
import LegalPage from "./LegalPage";
import ItemsPage from "./ItemsPage";
import MobsPage from "./MobsPage";
import ModPage from "./ModPage";
import PortalPage from "./PortalPage";
import GuidesSiftMcPage from "./GuidesSiftMcPage";
import UpdatePage from "./UpdatePage";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": HomePage,
  "/contact/": ContactPage,
  "/dimension/": DimensionPage,
  "/cookies/": LegalPage,
  "/items/": ItemsPage,
  "/mod/": ModPage,
  "/mobs/": MobsPage,
  "/portal/": PortalPage,
  "/privacy/": LegalPage,
  "/terms/": LegalPage,
  "/update/": UpdatePage,
  "/guides/sift-mc/": GuidesSiftMcPage,
};

