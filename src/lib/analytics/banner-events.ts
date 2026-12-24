import { analyticsEnabled, capture } from "./posthog";

export function trackBanner(id: string, action: "dismiss" | "impression") {
  capture("banner_interaction", { id, action });
}

export function observeBanner(element: HTMLElement, id: string) {
  if (!analyticsEnabled) return;
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry || entry.intersectionRatio < 0.5 || document.hidden) return;
      trackBanner(id, "impression");
      stop();
    },
    { threshold: 0.5 },
  );
  function observe() {
    observer.disconnect();
    if (!document.hidden) observer.observe(element);
  }
  function stop() {
    observer.disconnect();
    document.removeEventListener("visibilitychange", observe);
  }
  document.addEventListener("visibilitychange", observe);
  observe();
  return stop;
}
