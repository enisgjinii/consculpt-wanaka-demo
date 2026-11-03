/** Preset camera views. Positions/targets in metres (model space), fov in degrees.
 *  Distances stay within the OrbitControls limits (0.3 – 1.4). */
export type ViewKey = "overview" | "top" | "detail" | "side";

export type View = {
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
};

export const VIEWS: Record<ViewKey, View> = {
  overview: { label: "Overview", position: [0.4, 0.44, 0.5], target: [0, 0.03, 0], fov: 30 },
  top: { label: "Top", position: [0.12, 0.66, 0.12], target: [0, 0, 0], fov: 30 },
  detail: { label: "Flute detail", position: [0.34, 0.16, 0.24], target: [0.12, 0.03, 0], fov: 26 },
  side: { label: "Side", position: [0.6, 0.12, 0], target: [0, 0.04, 0], fov: 30 },
};

export const VIEW_ORDER: ViewKey[] = ["overview", "top", "detail", "side"];

/** Starting pose the camera eases out of on first load (intro dolly-in). */
export const INTRO_FROM: View = { label: "", position: [0.8, 0.72, 0.85], target: [0, 0.03, 0], fov: 45 };
