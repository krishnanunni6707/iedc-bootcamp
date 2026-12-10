"use client";

import { useEffect, useState } from "react";
import { getSceneState, getServerSceneState, subscribeSceneState } from "@/lib/sceneState";

export function useSceneState() {
  const [snap, setSnap] = useState(getServerSceneState);
  useEffect(() => {
    const sync = () => setSnap({ ...getSceneState() });
    sync();
    return subscribeSceneState(sync);
  }, []);
  return snap;
}
