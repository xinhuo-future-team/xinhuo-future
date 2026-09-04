"use strict";

const DOMAIN_ROUTES = Object.freeze([
  {
    id: "shared",
    team: "platform-maintainers",
    patterns: [
      /^\/health$/,
      /^\/auth(?:\/|$)/,
      /^\/account(?:\/|$)/,
      /^\/management(?:\/|$)/,
      /^\/admin(?:\/|$)/,
      /^\/cloud-state$/,
    ],
  },
  {
    id: "group-1-interview",
    team: "group-1",
    patterns: [/^\/interview(?:\/|$)/],
  },
  {
    id: "group-2-growth",
    team: "group-2",
    patterns: [/^\/growth-path(?:\/|$)/, /^\/evidence-files$/, /^\/portrait$/, /^\/mentors$/, /^\/decision$/],
  },
  {
    id: "group-3-career",
    team: "group-3",
    patterns: [/^\/career(?:\/|$)/],
  },
]);

function routeOwner(path) {
  return DOMAIN_ROUTES.find(domain => domain.patterns.some(pattern => pattern.test(path)))?.id || null;
}

module.exports = { DOMAIN_ROUTES, routeOwner };
