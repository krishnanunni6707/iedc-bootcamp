import { SCENES } from "@/data/scenes";

export type SceneFrame = {
  activeIndex: number;
  fromIndex: number;
  toIndex: number;
  transitionT: number;
  backdropOpacity: number;
  sceneSettled: boolean;
};

export type SceneTarget = {
  id: string;
  navHref: string;
  holdScrollPx: number;
};

type Listener = () => void;

let stageEnabled = false;
let activeIndex = 0;
let activeId = SCENES[0]?.id ?? "home";
let targets: SceneTarget[] = [];
let frame: SceneFrame = { activeIndex: 0, fromIndex: 0, toIndex: 0, transitionT: 0, backdropOpacity: 0, sceneSettled: false };

const stateListeners = new Set<Listener>();
const frameListeners = new Set<(f: SceneFrame) => void>();

export function setStageEnabled(enabled: boolean) {
  if (stageEnabled === enabled) return;
  stageEnabled = enabled;
  stateListeners.forEach((l) => l());
}

export function isStageEnabled() {
  return stageEnabled;
}

export function setActiveScene(index: number) {
  const clamped = Math.max(0, Math.min(SCENES.length - 1, index));
  const nextId = SCENES[clamped]?.id ?? activeId;
  if (activeIndex === clamped && activeId === nextId) return;
  activeIndex = clamped;
  activeId = nextId;
  stateListeners.forEach((l) => l());
}

export function getSceneState() {
  return { stageEnabled, activeIndex, activeId };
}

const serverSnapshot = { stageEnabled: false, activeIndex: 0, activeId: SCENES[0]?.id ?? "home" };
export function getServerSceneState() {
  return serverSnapshot;
}

export function subscribeSceneState(listener: Listener) {
  stateListeners.add(listener);
  return () => {
    stateListeners.delete(listener);
  };
}

export function setSceneTargets(next: SceneTarget[]) {
  targets = next;
}

export function getSceneScrollTarget(hashOrId: string): number | null {
  if (!stageEnabled || !targets.length) return null;
  const clean = hashOrId.replace(/^#/, "");
  const exact = targets.find((t) => t.id === clean || t.navHref === `#${clean}`);
  return exact ? exact.holdScrollPx : null;
}

/** How many scenes away a link target is; 0 or 1 can be reached by simply scrolling there */
export function getSceneDistance(hashOrId: string): number {
  const clean = hashOrId.replace(/^#/, "");
  return Math.abs(targets.findIndex((t) => t.id === clean || t.navHref === `#${clean}`) - activeIndex);
}

export function emitSceneFrame(next: SceneFrame) {
  frame = next;
  frameListeners.forEach((l) => l(next));
}

export function getSceneFrame() {
  return frame;
}

export function subscribeSceneFrame(listener: (f: SceneFrame) => void) {
  frameListeners.add(listener);
  return () => {
    frameListeners.delete(listener);
  };
}
