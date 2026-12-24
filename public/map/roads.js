// マップ: the world and its roads (docs/map-spec.md §3). Shared by the page and the server.
//
// The world is a square of WORLD.size units; x grows to the east, y to the south. The ground is one picture
// (public/assets/map/world.svg) with no roads on it: the roads are drawn from this file.
//
// Roads are a TREE that grows from home: every point names the point it comes `from`, and the chain always ends at
// "home". So there is exactly one way to every spot and nothing ever searches for a route (public/map/trip.js
// routeOf). `by` is how the pet travels the piece of road that ENDS at that point: "walk", "swim" (in a swim ring)
// or "climb" (on a ladder). It changes only the drawing.
//
// A new branch is one new entry here. Nothing else changes.

export const WORLD = Object.freeze({ size: 1000, home: Object.freeze([500, 560]) });

const R = (x, y, from, by = "walk") => Object.freeze({ at: Object.freeze([x, y]), from, by });

export const ROADS = Object.freeze({
  // the town
  center: R(500, 500, "home"),
  west1: R(400, 505, "center"),
  east1: R(600, 510, "center"),
  north1: R(500, 410, "center"),
  south1: R(470, 650, "home"),
  southeast: R(560, 650, "home"),
  // west: the forest
  westgate: R(330, 500, "west1"),
  forest1: R(240, 470, "westgate"),
  forest2: R(150, 420, "forest1"),
  forest3: R(200, 600, "forest1"),
  // …and past the hedgehog's, by the road on the left that nobody recommends
  forest4: R(96, 520, "forest2"),
  // east: the seaside
  eastgate: R(690, 515, "east1"),
  shore: R(780, 520, "eastgate"),
  pier: R(850, 500, "shore"),
  coastnorth: R(800, 360, "shore"),
  cliff: R(830, 200, "coastnorth"),
  coastsouth: R(790, 680, "shore"),
  // north: the hills
  hill1: R(520, 310, "north1"),
  hill2: R(600, 220, "hill1"),
  // …and a path west along the foot of the mountains, to where the steam comes up
  hotspring: R(484, 205, "hill1"),
  // south-west: the fields
  fields1: R(380, 760, "south1"),
  fields2: R(240, 820, "fields1"),
  fields3: R(140, 760, "fields2"),
  // …and on past the windmill: right, left, right, to a field nobody can find twice
  far1: R(62, 812, "fields3"),
  far2: R(118, 872, "far1"),
  // south-east: the desert
  desert1: R(660, 780, "southeast"),
  desert2: R(690, 845, "desert1"),
  // north-west: up through the forest to the snow village
  snow1: R(165, 300, "forest2"),
  snow2: R(180, 215, "snow1"),
});
