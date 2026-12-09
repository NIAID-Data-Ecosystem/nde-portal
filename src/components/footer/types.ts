export interface FooterRoute {
  label: string;
  type?: 'email' | 'github';
  href: string;
  isExternal?: boolean;
  routes?: Array<FooterRoute>;
}

export interface FooterSection {
  label: string;
  routes: FooterRoute[];
}

export interface FooterContact {
  routes: FooterRoute[];
}

export interface FooterLastUpdate {
  label: string;
  href: string;
}

export interface Footer {
  contact: FooterContact;
  sections: FooterSection[];
  /** Generated at build time by scripts/generate-footer-content.ts, from `contentUpdate`. */
  lastUpdate: FooterLastUpdate[];
  /**
   * What the build script writes into `lastUpdate`: `label` filled with the
   * branch's last commit date (`{{date}}`), or `fallbackLabel` without one.
   */
  contentUpdate: FooterLastUpdate & { fallbackLabel: string };
  /** The latest data harvest; `label` is filled with `{{date}}`. */
  dataHarvest: FooterLastUpdate;
}
