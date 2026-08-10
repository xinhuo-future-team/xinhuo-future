import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { DOMAIN_ROUTES, routeOwner } = require("../functions/xinhuo-api/domains/manifest.js");

test("CloudBase routes have one explicit owner", () => {
  const expected = new Map([
    ["/auth/me", "shared"],
    ["/growth-path/evidence", "group-2-growth"],
    ["/mentors", "group-2-growth"],
    ["/career/jobs/job-1/match", "group-3-career"],
    ["/career/applications/app-1/events", "group-3-career"],
    ["/interview/resume/parse", "group-1-interview"],
    ["/interview/asr", "group-1-interview"],
  ]);
  for (const [path, owner] of expected) assert.equal(routeOwner(path), owner, path);
  for (const path of expected.keys()) {
    const matches = DOMAIN_ROUTES.filter(domain => domain.patterns.some(pattern => pattern.test(path)));
    assert.equal(matches.length, 1, `${path} matched ${matches.length} domains`);
  }
});

test("three group modules and backend domains exist", () => {
  for (const group of ["group-1-interview", "group-2-growth", "group-3-career"]) {
    assert.ok(existsSync(new URL(`../modules/${group}/README.md`, import.meta.url)), `${group} frontend module missing`);
    assert.ok(existsSync(new URL(`../functions/xinhuo-api/domains/${group}`, import.meta.url)), `${group} backend domain missing`);
  }
});

test("the application shell provides shared navigation motion and account controls", () => {
  const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
  const portal = readFileSync(new URL("../modules/shared/components/PortalFrame.tsx", import.meta.url), "utf8");
  const motionPreference = readFileSync(new URL("../modules/shared/motion/motion-preference.ts", import.meta.url), "utf8");
  assert.match(layout, /RouteMotionProvider/);
  assert.match(portal, /app-back/);
  assert.match(portal, /app-profile-menu/);
  assert.match(portal, /app-motion-setting/);
  assert.match(portal, /@phosphor-icons\/react/);
  assert.match(motionPreference, /"system"\s*\|\s*"full"\s*\|\s*"reduced"/);
  assert.match(motionPreference, /xinhuo:motion-preference/);
  assert.match(motionPreference, /!clientReady/);
  for (const route of ["dashboard", "growth-map", "portrait", "ai", "interview", "account", "teacher", "admin"]) {
    const page = readFileSync(new URL(`../app/${route}/page.tsx`, import.meta.url), "utf8");
    assert.match(page, /PortalFrame/, `${route} must use the shared shell`);
  }
});

test("charts and four-year journey use composited, reduced-motion-aware animation", () => {
  const charts = readFileSync(new URL("../modules/shared/components/DataViz.tsx", import.meta.url), "utf8");
  const journey = readFileSync(new URL("../modules/group-2-growth/components/FourYearJourney.tsx", import.meta.url), "utf8");
  const legacyCss = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  const redesignCss = readFileSync(new URL("../app/xinhuo-redesign.css", import.meta.url), "utf8");
  assert.match(charts, /scaleY/);
  assert.match(charts, /viz-bar-rise/);
  assert.match(charts, /strokeDasharray/);
  assert.match(charts, /svgOrigin/);
  assert.match(charts, /IntersectionObserver/);
  assert.match(charts, /useMotionPreference/);
  assert.match(journey, /journey-river-bank/);
  assert.match(journey, /journey-river-progress/);
  assert.match(journey, /fromScreenLeft/);
  assert.match(journey, /strokeDashoffset/);
  assert.match(journey, /overwrite:\s*"auto"/);
  assert.match(journey, /clearProps:\s*"strokeDasharray,strokeDashoffset"/);
  assert.match(journey, /useMotionPreference/);
  assert.doesNotMatch(`${legacyCss}\n${redesignCss}`, /transition:\s*all/);
});

test("static export includes explicit loading, error, and not-found experiences", () => {
  for (const file of ["loading.tsx", "error.tsx", "not-found.tsx"]) {
    assert.ok(existsSync(new URL(`../app/${file}`, import.meta.url)), `${file} missing`);
  }
});

test("the 3D mentor and active interview stop wasting work off screen", () => {
  const mentor = readFileSync(new URL("../modules/group-1-interview/components/VirtualInterviewer.tsx", import.meta.url), "utf8");
  const interview = readFileSync(new URL("../app/interview/page.tsx", import.meta.url), "utf8");
  const motion = readFileSync(new URL("../modules/shared/motion/RouteMotionProvider.tsx", import.meta.url), "utf8");
  assert.match(mentor, /IntersectionObserver/);
  assert.match(mentor, /visibilitychange/);
  assert.match(mentor, /useMotionPreference/);
  assert.match(interview, /useMotionPreference/);
  assert.match(interview, /data-navigation-guard/);
  assert.match(motion, /navigationAllowed/);
});
