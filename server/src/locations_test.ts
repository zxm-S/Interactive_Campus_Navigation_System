import * as assert from 'assert';
import {centroid, distance, sameLocation, squaredDistance, distanceMoreThan,Location,Region} from './locations';


describe('locations', function() {

  it('sameLocations', function() {
    assert.strictEqual(sameLocation({x: 0, y: 0}, {x: 0, y: 0}), true);
    assert.strictEqual(sameLocation({x: 0, y: 1}, {x: 0, y: 1}), true);
    assert.strictEqual(sameLocation({x: 1, y: 0}, {x: 1, y: 0}), true);
    assert.strictEqual(sameLocation({x: 1, y: 1}, {x: 1, y: 1}), true);

    assert.strictEqual(sameLocation({x: 0, y: 0}, {x: 0, y: 1}), false);
    assert.strictEqual(sameLocation({x: 0, y: 0}, {x: 1, y: 0}), false);
    assert.strictEqual(sameLocation({x: 0, y: 0}, {x: 1, y: 1}), false);

    assert.strictEqual(sameLocation({x: 0, y: 1}, {x: 0, y: 0}), false);
    assert.strictEqual(sameLocation({x: 0, y: 1}, {x: 1, y: 0}), false);
    assert.strictEqual(sameLocation({x: 0, y: 1}, {x: 1, y: 1}), false);

    assert.strictEqual(sameLocation({x: 1, y: 0}, {x: 0, y: 0}), false);
    assert.strictEqual(sameLocation({x: 1, y: 0}, {x: 0, y: 1}), false);
    assert.strictEqual(sameLocation({x: 1, y: 0}, {x: 1, y: 1}), false);

    assert.strictEqual(sameLocation({x: 1, y: 1}, {x: 0, y: 0}), false);
    assert.strictEqual(sameLocation({x: 1, y: 1}, {x: 0, y: 1}), false);
    assert.strictEqual(sameLocation({x: 1, y: 1}, {x: 1, y: 0}), false);
  });

  it('squaredDistance', function() {
    assert.strictEqual(squaredDistance({x: 0, y: 0}, {x: 1, y: 1}), 2);
    assert.strictEqual(squaredDistance({x: 0, y: 0}, {x: 0, y: 1}), 1);
    assert.strictEqual(squaredDistance({x: 0, y: 0}, {x: 1, y: 0}), 1);
    assert.strictEqual(squaredDistance({x: 0, y: 0}, {x: 2, y: 0}), 4);
    assert.strictEqual(squaredDistance({x: 0, y: 0}, {x: 0, y: 2}), 4);
    assert.strictEqual(squaredDistance({x: 0, y: 0}, {x: 2, y: 2}), 8);
  });

  it('distance', function() {
    assert.ok(Math.abs(distance({x: 0, y: 0}, {x: 1, y: 1}) - Math.sqrt(2)) < 1e-3);
    assert.ok(Math.abs(distance({x: 0, y: 0}, {x: 0, y: 1}) - 1) < 1e-3);
    assert.ok(Math.abs(distance({x: 0, y: 0}, {x: 1, y: 0}) - 1) < 1e-3);
    assert.ok(Math.abs(distance({x: 0, y: 0}, {x: 2, y: 0}) - 2) < 1e-3);
    assert.ok(Math.abs(distance({x: 0, y: 0}, {x: 0, y: 2}) - 2) < 1e-3);
    assert.ok(Math.abs(distance({x: 0, y: 0}, {x: 2, y: 2}) - Math.sqrt(8)) < 1e-3);
  });

  it('centroid', function() {
    assert.deepStrictEqual(centroid([{x: 0, y: 1}]), {x: 0, y: 1});
    assert.deepStrictEqual(centroid([{x: 1, y: 2}]), {x: 1, y: 2});

    assert.deepStrictEqual(centroid([{x: 0, y: 0}, {x: 1, y: 2}]), {x: 0.5, y: 1});
    assert.deepStrictEqual(centroid([{x: 0, y: 0}, {x: 1, y: 2}]), {x: 0.5, y: 1});
    assert.deepStrictEqual(centroid([{x: 0, y: 1}, {x: 1, y: 2}]), {x: 0.5, y: 1.5});
    assert.deepStrictEqual(
        centroid([{x: 0, y: 1}, {x: 1, y: 2}, {x: 2, y: 3}]), {x: 1, y: 2});
  });

  it('distanceMoreThan', function() {
    // TODO: write these in task 3
    /**
     * Case coverage:
     * case1: loc is inside the region – the closest point is loc itself (distance 0) so any positive distance should return false.
     * case2: loc is directly left of the region – the closest point is on the right boundary (x1), with a horizontal gap.
     * case3: loc is directly below the region – the closest point is on the top boundary (y2), with a vertical gap.
     * case4: loc is diagonally above-left of the region – the closest point is the upper-left corner.
     * case5: loc lies exactly on a boundary – the distance is 0 so should return false.
     */
    const region: Region = { x1: 5, x2: 10, y1: 5, y2: 10 };
    const locInside: Location = { x: 7, y: 7 };

    const result1 = distanceMoreThan(locInside, region, 0);
    const result2 = distanceMoreThan(locInside, region, 1);

    
    const locLeft: Location = { x: 3, y: 7 };

    const result3 = distanceMoreThan(locLeft, region, 1);
    const result4 = distanceMoreThan(locLeft, region, 2);

    
    const locBelow: Location = { x: 7, y: 12 };
    
    const result5 = distanceMoreThan(locBelow, region, 1);
    const result6 = distanceMoreThan(locBelow, region, 2);

    
    const locDiag: Location = { x: 3, y: 3 };
   
    const result7 = distanceMoreThan(locDiag, region, 2);
    const result8 = distanceMoreThan(locDiag, region, 3);

   
    const locOnBoundary: Location = { x: 5, y: 8 };
   
    const result9 = distanceMoreThan(locOnBoundary, region, 0);
    const result10 = distanceMoreThan(locOnBoundary, region, 1);

    
    assert.deepStrictEqual(result1, false);
    assert.deepStrictEqual(result2, false);

    assert.deepStrictEqual(result3, true);
    assert.deepStrictEqual(result4, false);

    assert.deepStrictEqual(result5, true);
    assert.deepStrictEqual(result6, false);

    assert.deepStrictEqual(result7, true);
    assert.deepStrictEqual(result8, false);

    assert.deepStrictEqual(result9, false);
    assert.deepStrictEqual(result10, false);


  });

});
