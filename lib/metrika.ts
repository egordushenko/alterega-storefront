export type MetrikaGoalId =
  | "aegacut_modal_open"
  | "aegacut_demo_impression"
  | "aegacut_trial_download_plugin"
  | "aegacut_trial_download_desktop"
  | "aegacut_term_select"
  | "aegacut_renew_mode_open"
  | "aegacut_checkout_click"
  | "aegacut_success_download_plugin"
  | "aegacut_success_download_desktop"
  | "intro_catalog_open_click"
  | "intro_aegacut_flagship_click"
  | "intro_aegasync_click"
  | "intro_panel_click"
  | "intro_aegacut_how_it_works_click"
  | "intro_projects_click"
  | "intro_reviews_click"
  | "intro_sfx_click"
  | "intro_telegram_channel_click"
  | "aegasync_modal_open"
  | "aegasync_catalog_click"
  | "aegasync_trial_click"
  | "aegasync_buy_click"
  | "panel_modal_open"
  | "panel_catalog_click"
  | "panel_trial_click"
  | "panel_buy_click"
  | "yt_pack_modal_open"
  | "yt_pack_buy_click"
  | "edit_pack_modal_open"
  | "edit_pack_buy_click"
  | "sfx_pack_modal_open"
  | "sfx_pack_buy_click"
  | "presets_bundle_buy_click"
  | "warp_edit_modal_open"
  | "warp_edit_download_click"
  | "kjhon_edit_modal_open"
  | "kjhon_edit_download_click"
  | "morph_edit_modal_open"
  | "morph_edit_download_click";

export type MetrikaGoalParams = Record<string, string | number | boolean | null | undefined>;

const productModalOpenGoals = {
  aegacut: "aegacut_modal_open",
  aegasync: "aegasync_modal_open",
  panel: "panel_modal_open",
  "yt-pack": "yt_pack_modal_open",
  "edit-pack": "edit_pack_modal_open",
  "sfx-pack": "sfx_pack_modal_open",
  "warp-edit": "warp_edit_modal_open",
  "kjhon-edit": "kjhon_edit_modal_open",
  "morph-edit": "morph_edit_modal_open"
} as const satisfies Record<string, MetrikaGoalId>;

const productPrimaryActionGoals = {
  aegacut: "aegacut_checkout_click",
  aegasync: "aegasync_buy_click",
  panel: "panel_buy_click",
  "yt-pack": "yt_pack_buy_click",
  "edit-pack": "edit_pack_buy_click",
  "sfx-pack": "sfx_pack_buy_click",
  "presets-bundle": "presets_bundle_buy_click"
} as const satisfies Record<string, MetrikaGoalId>;

const productCatalogClickGoals = {
  aegasync: "aegasync_catalog_click",
  panel: "panel_catalog_click"
} as const satisfies Record<string, MetrikaGoalId>;

const productTrialClickGoals = {
  aegasync: "aegasync_trial_click",
  panel: "panel_trial_click"
} as const satisfies Record<string, MetrikaGoalId>;

const productDownloadGoals = {
  "warp-edit": "warp_edit_download_click",
  "kjhon-edit": "kjhon_edit_download_click",
  "morph-edit": "morph_edit_download_click"
} as const satisfies Record<string, MetrikaGoalId>;

export function getProductModalOpenGoalId(productId: string | null | undefined): MetrikaGoalId | null {
  return productId ? productModalOpenGoals[productId as keyof typeof productModalOpenGoals] ?? null : null;
}

export function getProductPrimaryActionGoalId(productId: string | null | undefined): MetrikaGoalId | null {
  return productId ? productPrimaryActionGoals[productId as keyof typeof productPrimaryActionGoals] ?? null : null;
}

export function getProductDownloadGoalId(productId: string | null | undefined): MetrikaGoalId | null {
  return productId ? productDownloadGoals[productId as keyof typeof productDownloadGoals] ?? null : null;
}

export function getProductCatalogClickGoalId(productId: string | null | undefined): MetrikaGoalId | null {
  return productId ? productCatalogClickGoals[productId as keyof typeof productCatalogClickGoals] ?? null : null;
}

export function getProductTrialClickGoalId(productId: string | null | undefined): MetrikaGoalId | null {
  return productId ? productTrialClickGoals[productId as keyof typeof productTrialClickGoals] ?? null : null;
}

export function getAegacutTermSelectGoalId(): MetrikaGoalId {
  return "aegacut_term_select";
}

export function getAegacutRenewModeOpenGoalId(): MetrikaGoalId {
  return "aegacut_renew_mode_open";
}

export function reachMetrikaGoal(_goalId: MetrikaGoalId, _params?: MetrikaGoalParams) {
  return false;
}