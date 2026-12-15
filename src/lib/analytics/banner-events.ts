import { analyticsEnabled, capture } from "./posthog";

export function trackBannerDismissal(id: string) {
  capture("banner_interaction", { id, action: "dismiss" });
}

export function observeBanner(element: HTMLElement, id: string) {
  if (!analyticsEnabled) return;
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting || entry.intersectionRatio < 0.5 || document.hidden) return;
      capture("banner_interaction", { id, action: "impression" });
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
