export function syncPlanMasthead(timeline) {
  const masthead = timeline.querySelector(".plan-masthead");
  timeline.style.setProperty("--plan-masthead-height", masthead.offsetHeight + "px");
  syncPlanTrack(timeline);
}

export function syncPlanTrack(timeline) {
  const mastheadBottom = timeline.querySelector(".plan-masthead").getBoundingClientRect().bottom;
  for (const week of timeline.querySelectorAll(".plan-week")) {
    const headingBottom = week.querySelector(".plan-week-heading").getBoundingClientRect().bottom;
    const coveredTop = Math.max(mastheadBottom, headingBottom);
    for (const marker of week.querySelectorAll(".lb-plan-marker")) {
      marker.parentElement.toggleAttribute("data-marker-covered",
        marker.getBoundingClientRect().top < coveredTop);
    }
  }
}

export function focusReviewSection(root, selector) {
  if (!selector) return;
  const section = root.querySelector(selector);
  const scroller = section?.closest(".screen");
  if (!scroller?.offsetHeight) return;
  const viewport = scroller.getBoundingClientRect();
  const scale = viewport.height / scroller.offsetHeight;
  const masthead = scroller.querySelector(":scope > .plan-masthead-sticky");
  const inset = (masthead?.offsetHeight || 0) + 12;
  scroller.scrollTop += (section.getBoundingClientRect().top - viewport.top) / scale - inset;
}

export function focusNextPlanDay(timeline) {
  timeline.style.removeProperty("--plan-scroll-tail");
  const action = timeline.querySelector(".plan-primary");
  if (!action || !timeline.offsetHeight) return;

  const day = action.closest(".plan-day");
  const week = day.closest(".plan-week");
  const weekHeading = week.querySelector(".plan-week-heading");
  const masthead = timeline.querySelector(".plan-masthead");
  const session = action.previousElementSibling;
  const firstSession = session === day.querySelector(".plan-day-link");
  const reminder = firstSession && day === day.parentElement.firstElementChild
    ? week.querySelector(".plan-week-reminder")
    : null;
  const anchor = reminder || (firstSession ? day : session);

  const viewport = timeline.getBoundingClientRect();
  const scale = viewport.height / timeline.offsetHeight;
  const tab = timeline.closest(".phone")?.querySelector(".nav-bottom");
  const tabTop = tab ? (tab.getBoundingClientRect().top - viewport.top) / scale : timeline.clientHeight;
  const aboveTab = Math.min(tabTop, timeline.clientHeight);
  const topInset = masthead.offsetHeight + weekHeading.offsetHeight + 8;
  const cardShift = (anchor.getBoundingClientRect().top - viewport.top) / scale - topInset;
  const buttonShift = (action.getBoundingClientRect().bottom - viewport.top) / scale - aboveTab + 8;
  const top = Math.max(0, timeline.scrollTop + Math.max(cardShift, buttonShift));
  const tail = Math.ceil(top - (timeline.scrollHeight - timeline.clientHeight));
  if (tail > 0) timeline.style.setProperty("--plan-scroll-tail", tail + "px");
  timeline.scrollTop = top;
  syncPlanTrack(timeline);
}
