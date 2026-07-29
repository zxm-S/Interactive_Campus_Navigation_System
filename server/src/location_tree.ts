import {Location, Region, centroid, distanceMoreThan,squaredDistance} from "./locations";


/** Organizes locations into quadrants in s tree structure */
export type LocationTree =
  | {readonly kind: "empty"}
  | {readonly kind: "single", readonly loc: Location}
  | {readonly kind: "split", readonly at: Location,
      readonly nw: LocationTree, readonly ne: LocationTree,
      readonly sw: LocationTree, readonly se: LocationTree};

/**
 * Returns a tree containing exactly the given locations. Some effort is made to
 * try to split the locations evenly so that the resulting tree has low height.
 * 
 * @param locs to put in the tree
 * @returns LocationTree produced by taking the centroid of all points, m,
 *    which divides the locations into 4 quadrants: nw, nw, sw, sw based on 
 *    where they fall in space relative to m, and then splitting up all
 *    quadrants until every leaf of the tree conatins a single location
 *    ** If a point falls on the border lines created by the centroid, 
 *      it will belong to the region to the right/left of the centroid
 */
export const buildTree = (locs: Array<Location>): LocationTree => {
  if (locs.length === 0) {
    return {kind: "empty"};
  } else if (locs.length === 1) {
    return {kind: "single", loc: locs[0]};
  } else {
    // We must be careful to include each point in *exactly* one subtree. The
    // Regions created below touch on the boundary, so we exlude them from the
    // lower side of each boundary.
    const c: Location = centroid(locs);
    return {kind: "split", at: c,
        // excludes bottom & right boundaries
        nw: buildTree(listLocationsInQuadrant(locs,
            {x1: -Infinity, x2: c.x, y1: -Infinity, y2: c.y})), 
        // excludes right boundary
        ne: buildTree(listLocationsInQuadrant(locs,
            {x1: c.x, x2: Infinity, y1: -Infinity, y2: c.y})),
        // excludes bottom boundary
        sw: buildTree(listLocationsInQuadrant(locs,
            {x1: -Infinity, x2: c.x, y1: c.y, y2: Infinity})),
        se: buildTree(listLocationsInQuadrant(locs,
            {x1: c.x, x2: Infinity, y1: c.y, y2: Infinity})),
      };
  }
}

/** 
 * Returns the subset of the given locations inside the given quadrant. 
 * @returns a list of all locations, l, in locs such that 
 *  region.x1 <= l.x < region.x2 and region.y1 <= l.y < region.y2
 */
const listLocationsInQuadrant =
    (locs: Array<Location>, region: Region): Array<Location> => {
  const inLocs: Array<Location> = [];

  // Inv: inLocs = locationsInQuadrant(locs[0 .. i-1], region)
  for (const loc of locs) {
    if (region.x1 <= loc.x && loc.x < region.x2 &&
      region.y1 <= loc.y && loc.y < region.y2)
      inLocs.push(loc);
  }

  return inLocs;
};


/** Bounds that include the entire plane. */
const EVERYWHERE: Region = {x1: -Infinity, x2: Infinity, y1: -Infinity, y2: Infinity};

/**
 * Returns closest of any locations in the tree to any of the given location.
 * @param tree A tree containing locations to compare to
 * @param loc The location to which to compare them
 * @returns the closest point in the tree to that location, paired with its
 *     distance to the closest location in locs
 */
export const findClosestInTree =
    (tree: LocationTree, locs: Array<Location>): [Location, number] => {
  if (locs.length === 0)
    throw new Error('no locations passed in');
  if (tree.kind === "empty")
    throw new Error('no locations in the tree passed in');

  let closest = NO_INFO;
  for (const loc of locs) {
    const cl = closestInTree(tree, loc, EVERYWHERE, NO_INFO);
    if (cl.dist < closest.dist)
      closest = cl;
  }
  if (closest.loc === undefined)
    throw new Error('impossible: no closest found');
  return [closest.loc, closest.dist];
};

/**
 * A record containing the closest point found in the tree to reference point
 * (or undefined if the tree is empty), the distance of that point to the
 * reference point (or infinity if the tree is empty)
 */
type ClosestInfo = {loc: Location | undefined, dist: number};

/** A record that stores no closest point and no calculations performed. */
export const NO_INFO: ClosestInfo = {loc: undefined, dist: Infinity};

/**
 * Helper function to findClosestInTree, exported for testing only
 * 
 * Returns the closest point of all locations in the tree and the given closest
 * point to the given loc, as well as the distance from that point to the loc
 */
export const closestInTree =
    (tree: LocationTree, loc: Location, bounds: Region, closest: ClosestInfo): ClosestInfo => {
  // TODO: implement in Task 4
  if(distanceMoreThan(loc,bounds, closest.dist)){
    return closest;
  }

  if(tree.kind === "empty"){
    return closest;
  } else if(tree.kind === "single"){
    const squared = squaredDistance(loc, tree.loc);
        const result = Math.sqrt(squared);
        if (result < closest.dist) {
          return { loc: tree.loc, dist: result };
        } else {
          return closest;
        }
  } else if(tree.kind === "split"){
    const currLocation = tree.at;
    // Define quadrant bounds based on the current bounds and split point m.
    const nwBounds: Region = { x1: bounds.x1, x2: currLocation.x, y1: bounds.y1, y2: currLocation.y };
    const neBounds: Region = { x1: currLocation.x, x2: bounds.x2, y1: bounds.y1, y2: currLocation.y };
    const swBounds: Region = { x1: bounds.x1, x2: currLocation.x, y1: currLocation.y, y2: bounds.y2 };
    const seBounds: Region = { x1: currLocation.x, x2: bounds.x2, y1: currLocation.y, y2: bounds.y2 };

    let currentClosest = closest;

    // Eight cases based on the relative position of loc to m:
    // Case 1: loc.x < m.x and loc.y < m.y (strictly NW of m)
    if (loc.x < currLocation.x && loc.y < currLocation.y) {
      currentClosest = closestInTree(tree.nw, loc, nwBounds, currentClosest);
      currentClosest = closestInTree(tree.ne, loc, neBounds, currentClosest);
      currentClosest = closestInTree(tree.sw, loc, swBounds, currentClosest);
      currentClosest = closestInTree(tree.se, loc, seBounds, currentClosest);
    }
    // Case 2: loc.x < m.x and loc.y > m.y (strictly SW of m)
    else if (loc.x < currLocation.x && loc.y > currLocation.y) {
      currentClosest = closestInTree(tree.sw, loc, swBounds, currentClosest);
      currentClosest = closestInTree(tree.se, loc, seBounds, currentClosest);
      currentClosest = closestInTree(tree.nw, loc, nwBounds, currentClosest);
      currentClosest = closestInTree(tree.ne, loc, neBounds, currentClosest);
    }
    // Case 3: loc.x > m.x and loc.y < m.y (strictly NE of m)
    else if (loc.x > currLocation.x && loc.y < currLocation.y) {
      currentClosest = closestInTree(tree.ne, loc, neBounds, currentClosest);
      currentClosest = closestInTree(tree.nw, loc, nwBounds, currentClosest);
      currentClosest = closestInTree(tree.se, loc, seBounds, currentClosest);
      currentClosest = closestInTree(tree.sw, loc, swBounds, currentClosest);
    }
    // Case 4: loc.x > m.x and loc.y > m.y (strictly SE of m)
    else if (loc.x > currLocation.x && loc.y > currLocation.y) {
      currentClosest = closestInTree(tree.se, loc, seBounds, currentClosest);
      currentClosest = closestInTree(tree.sw, loc, swBounds, currentClosest);
      currentClosest = closestInTree(tree.ne, loc, neBounds, currentClosest);
      currentClosest = closestInTree(tree.nw, loc, nwBounds, currentClosest);
    }
    // Case 5: loc.x === m.x and loc.y < m.y (exactly above m)
    else if (loc.x === currLocation.x && loc.y < currLocation.y) {
      // When directly above, search the two northern quadrants first.
      currentClosest = closestInTree(tree.nw, loc, nwBounds, currentClosest);
      currentClosest = closestInTree(tree.ne, loc, neBounds, currentClosest);
      currentClosest = closestInTree(tree.sw, loc, swBounds, currentClosest);
      currentClosest = closestInTree(tree.se, loc, seBounds, currentClosest);
    }
    // Case 6: loc.x === m.x and loc.y > m.y (exactly below m)
    else if (loc.x === currLocation.x && loc.y > currLocation.y) {
      // When directly below, search the two southern quadrants first.
      currentClosest = closestInTree(tree.sw, loc, swBounds, currentClosest);
      currentClosest = closestInTree(tree.se, loc, seBounds, currentClosest);
      currentClosest = closestInTree(tree.nw, loc, nwBounds, currentClosest);
      currentClosest = closestInTree(tree.ne, loc, neBounds, currentClosest);
    }
    // Case 7: loc.x < m.x and loc.y === m.y (exactly to the left of m)
    else if (loc.x < currLocation.x && loc.y === currLocation.y) {
      // When directly left, search the two western quadrants first.
      currentClosest = closestInTree(tree.nw, loc, nwBounds, currentClosest);
      currentClosest = closestInTree(tree.sw, loc, swBounds, currentClosest);
      currentClosest = closestInTree(tree.ne, loc, neBounds, currentClosest);
      currentClosest = closestInTree(tree.se, loc, seBounds, currentClosest);
    }
    // Case 8: loc.x > m.x and loc.y === m.y (exactly to the right of m)
    else if (loc.x > currLocation.x && loc.y === currLocation.y) {
      // When directly right, search the two eastern quadrants first.
      currentClosest = closestInTree(tree.ne, loc, neBounds, currentClosest);
      currentClosest = closestInTree(tree.se, loc, seBounds, currentClosest);
      currentClosest = closestInTree(tree.nw, loc, nwBounds, currentClosest);
      currentClosest = closestInTree(tree.sw, loc, swBounds, currentClosest);
    }
    // Fallback: loc is exactly at m (degenerate case)
    else {
      currentClosest = closestInTree(tree.nw, loc, nwBounds, currentClosest);
      currentClosest = closestInTree(tree.ne, loc, neBounds, currentClosest);
      currentClosest = closestInTree(tree.sw, loc, swBounds, currentClosest);
      currentClosest = closestInTree(tree.se, loc, seBounds, currentClosest);
    }
    return currentClosest;
  }
  return closest;
};