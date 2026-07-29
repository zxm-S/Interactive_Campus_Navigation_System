import * as assert from 'assert';
import { buildTree,findClosestInTree,closestInTree,NO_INFO,LocationTree } from './location_tree';
import { Location, Region, distance } from './locations';

describe('location_tree', function() {

  it('buildTree', function() {
    assert.deepStrictEqual(buildTree([]), {kind: "empty"});

    assert.deepStrictEqual(buildTree([{x: 1, y: 1}]),
        {kind: "single", loc: {x: 1, y: 1}});
    assert.deepStrictEqual(buildTree([{x: 2, y: 2}]),
        {kind: "single", loc: {x: 2, y: 2}});

    assert.deepStrictEqual(buildTree([{x: 1, y: 1}, {x: 3, y: 3}]),
        {kind: "split", at: {x: 2, y: 2},
         nw: {kind: "single", loc: {x: 1, y: 1}},
         ne: {kind: "empty"},
         sw: {kind: "empty"},
         se: {kind: "single", loc: {x: 3, y: 3}}});
    assert.deepStrictEqual(buildTree([{x: 1, y: 3}, {x: 3, y: 1}]),
        {kind: "split", at: {x: 2, y: 2},
         nw: {kind: "empty"},
         ne: {kind: "single", loc: {x: 3, y: 1}},
         sw: {kind: "single", loc: {x: 1, y: 3}},
         se: {kind: "empty"}});

    assert.deepStrictEqual(buildTree(
        [{x: 1, y: 1}, {x: 3, y: 3}, {x: 5, y: 5}, {x: 7, y: 7}]),
        {kind: "split", at: {x: 4, y: 4},
         nw: {kind: "split", at: {x: 2, y: 2},
              nw: {kind: "single", loc: {x: 1, y: 1}},
              ne: {kind: "empty"},
              sw: {kind: "empty"},
              se: {kind: "single", loc: {x: 3, y: 3}}},
         ne: {kind: "empty"},
         sw: {kind: "empty"},
         se: {kind: "split", at: {x: 6, y: 6},
              nw: {kind: "single", loc: {x: 5, y: 5}},
              ne: {kind: "empty"},
              sw: {kind: "empty"},
              se: {kind: "single", loc: {x: 7, y: 7}}}});
    assert.deepStrictEqual(buildTree(
        [{x: 0, y: 0}, {x: 1, y: 1}, {x: 2, y: 2}, {x: 3, y: 3}, {x: 4, y: 4}]),
        {kind: "split", at: {x: 2, y: 2},
          nw: {kind: "split", at: {x: 0.5, y: 0.5},
            nw: {kind: "single", loc: {x: 0, y: 0}},
            ne: {kind: "empty"},
            sw: {kind: "empty"},
            se: {kind: "single", loc: {x: 1, y: 1}}},
          ne: {kind: "empty"},
          sw: {kind: "empty"},
          se: {kind: "split", at: {x: 3, y: 3},
              nw: {kind: "single", loc: {x: 2, y: 2}},
              ne: {kind: "empty"},
              sw: {kind: "empty"},
              se: {kind: "split", at: {x: 3.5, y: 3.5},
                nw: {kind: "single", loc: {x: 3, y: 3}},
                ne: {kind: "empty"},
                sw: {kind: "empty"},
                se: {kind: "single", loc: {x: 4, y: 4}}}}});
    assert.deepStrictEqual(buildTree(
        [{x: 1, y: 1}, {x: 3, y: 3}, {x: 5, y: 3}, {x: 7, y: 1},
         {x: 1, y: 7}, {x: 3, y: 5}, {x: 5, y: 5}, {x: 7, y: 7}]),
        {kind: "split", at: {x: 4, y: 4},
         nw: {kind: "split", at: {x: 2, y: 2},
              nw: {kind: "single", loc: {x: 1, y: 1}},
              ne: {kind: "empty"},
              sw: {kind: "empty"},
              se: {kind: "single", loc: {x: 3, y: 3}}},
         ne: {kind: "split", at: {x: 6, y: 2},
              nw: {kind: "empty"},
              sw: {kind: "single", loc: {x: 5, y: 3}},
              ne: {kind: "single", loc: {x: 7, y: 1}},
              se: {kind: "empty"}},
         sw: {kind: "split", at: {x: 2, y: 6},
              nw: {kind: "empty"},
              ne: {kind: "single", loc: {x: 3, y: 5}},
              sw: {kind: "single", loc: {x: 1, y: 7}},
              se: {kind: "empty"}},
         se: {kind: "split", at: {x: 6, y: 6},
              nw: {kind: "single", loc: {x: 5, y: 5}},
              ne: {kind: "empty"},
              sw: {kind: "empty"},
              se: {kind: "single", loc: {x: 7, y: 7}}}});
  });

  it('closestInTree', function() {
    // TODO: implement this in Task 4
    const tree: LocationTree = {
      kind: "split",
      at: { x: 5, y: 5 },
      nw: { kind: "single", loc: { x: 3, y: 3 } },
      ne: { kind: "single", loc: { x: 7, y: 3 } },
      sw: { kind: "single", loc: { x: 3, y: 7 } },
      se: { kind: "single", loc: { x: 7, y: 7 } }
    };  

    const bounds : Region = {x1: -Infinity, x2: Infinity, y1: -Infinity, y2: Infinity};
    /**
     * Case 1: loc.x < m.x and loc.y < m.y (strictly NW of m)
     *   Query: { x: 4, y: 4 }
     *   Expected: NW leaf: {3,3}
     */
    const query1: Location = { x: 4, y: 4 };
    const expected1 = { loc: { x: 3, y: 3 }, dist: distance(query1, { x: 3, y: 3 }) };
    const result1 = closestInTree(tree, query1, bounds, NO_INFO);
    assert.deepStrictEqual(result1, expected1, "Case 1 (NW) failed");

    /**
     * Case 2: loc.x < m.x and loc.y > m.y (strictly SW of m)
     *   Query: { x: 4, y: 6 }
     *   Expected: SW leaf: {3,7}
     */
    const query2: Location = { x: 4, y: 6 };
    const expected2 = { loc: { x: 3, y: 7 }, dist: distance(query2, { x: 3, y: 7 }) };
    const result2 = closestInTree(tree, query2, bounds, NO_INFO);
    assert.deepStrictEqual(result2, expected2, "Case 2 (SW) failed");

    /**
     * Case 3: loc.x > m.x and loc.y < m.y (strictly NE of m)
     *   Query: { x: 6, y: 4 }
     *   Expected: NE leaf: {7,3}
     */
    const query3: Location = { x: 6, y: 4 };
    const expected3 = { loc: { x: 7, y: 3 }, dist: distance(query3, { x: 7, y: 3 }) };
    const result3 = closestInTree(tree, query3, bounds, NO_INFO);
    assert.deepStrictEqual(result3, expected3, "Case 3 (NE) failed");

    /**
     * Case 4: loc.x > m.x and loc.y > m.y (strictly SE of m)
     *   Query: { x: 6, y: 6 }
     *   Expected: SE leaf: {7,7}
     */
    const query4: Location = { x: 6, y: 6 };
    const expected4 = { loc: { x: 7, y: 7 }, dist: distance(query4, { x: 7, y: 7 }) };
    const result4 = closestInTree(tree, query4, bounds, NO_INFO);
    assert.deepStrictEqual(result4, expected4, "Case 4 (SE) failed");

    /**
     * Case 5: loc.x === m.x and loc.y < m.y (exactly above m)
     *   Query: { x: 5, y: 4 }
     *   Expected: With our ordering (NW then NE then SW then SE), NW leaf: {3,3}
     */
    const query5: Location = { x: 5, y: 4 };
    const expected5 = { loc: { x: 3, y: 3 }, dist: distance(query5, { x: 3, y: 3 }) };
    const result5 = closestInTree(tree, query5, bounds, NO_INFO);
    assert.deepStrictEqual(result5, expected5, "Case 5 (exactly above) failed");

    /**
     * Case 6: loc.x === m.x and loc.y > m.y (exactly below m)
     *   Query: { x: 5, y: 6 }
     *   Expected: Order: SW then SE then NW then NE; SW leaf: {3,7} is encountered first.
     */
    const query6: Location = { x: 5, y: 6 };
    const expected6 = { loc: { x: 3, y: 7 }, dist: distance(query6, { x: 3, y: 7 }) };
    const result6 = closestInTree(tree, query6, bounds, NO_INFO);
    assert.deepStrictEqual(result6, expected6, "Case 6 (exactly below) failed");

    /**
     * Case 7: loc.x < m.x and loc.y === m.y (exactly to the left of m)
     *   Query: { x: 4, y: 5 }
     *   Expected: Order: NW then SW then NE then SE; NW leaf: {3,3} is chosen.
     */
    const query7: Location = { x: 4, y: 5 };
    const expected7 = { loc: { x: 3, y: 3 }, dist: distance(query7, { x: 3, y: 3 }) };
    const result7 = closestInTree(tree, query7, bounds, NO_INFO);
    assert.deepStrictEqual(result7, expected7, "Case 7 (exactly left) failed");

    /**
     * Case 8: loc.x > m.x and loc.y === m.y (exactly to the right of m)
     *   Query: { x: 6, y: 5 }
     *   Expected: Order: NE then SE then NW then SW; NE leaf: {7,3} is chosen.
     */
    const query8: Location = { x: 6, y: 5 };
    const expected8 = { loc: { x: 7, y: 3 }, dist: distance(query8, { x: 7, y: 3 }) };
    const result8 = closestInTree(tree, query8, bounds, NO_INFO);
    assert.deepStrictEqual(result8, expected8, "Case 8 (exactly right) failed");
  });

 //TODO: uncomment these in Task 4
  it('findClosestInTree', function() {
    assert.deepStrictEqual(findClosestInTree(
        buildTree([{x: 2, y: 1}]),
        [{x: 1, y: 1}]),
      [{x: 2, y: 1}, 1]);
    assert.deepStrictEqual(findClosestInTree(
        buildTree([{x: 3, y: 1}, {x: 2, y: 1}, {x: 1, y: 3}]),
        [{x: 1, y: 1}]),
      [{x: 2, y: 1}, 1]);
    assert.deepStrictEqual(findClosestInTree(
        buildTree([{x: 1, y: 1}, {x: 1, y: 5}, {x: 5, y: 1}, {x: 5, y: 5}]),
        [{x: 2, y: 1}]),
      [{x: 1, y: 1}, 1]);
    assert.deepStrictEqual(findClosestInTree(
        buildTree([{x: 1, y: 1}, {x: 1, y: 5}, {x: 5, y: 1}, {x: 5, y: 5}]),
        [{x: 2, y: 1}, {x: 4.9, y: 4.9}]),
      [{x: 5, y: 5}, Math.sqrt((5-4.9)**2+(5-4.9)**2)]);
    assert.deepStrictEqual(findClosestInTree(
        buildTree([{x: 1, y: 1}, {x: 1, y: 5}, {x: 5, y: 1}, {x: 5, y: 5}]),
        [{x: 2, y: 1}, {x: -1, y: -1}]),
      [{x: 1, y: 1}, 1]);
    assert.deepStrictEqual(findClosestInTree(
        buildTree([{x: 1, y: 1}, {x: 1, y: 5}, {x: 5, y: 1}, {x: 5, y: 5}]),
        [{x: 4, y: 1}, {x: -1, y: -1}, {x: 10, y: 10}]),
      [{x: 5, y: 1}, 1]);
  });


});
