import * as assert from 'assert';
import * as httpMocks from 'node-mocks-http';
import { BUILDINGS, parseEdges } from './campus';
import {
    clearDataForTesting, getBuildings, getUserData, getShortestPath,
    setUserData,setFriends
    //,getFriends
  } from './routes';
import { readFileSync } from 'fs';


const content: string = readFileSync("data/campus_edges.csv", {encoding: 'utf-8'});
parseEdges(content.split("\n"));


describe('routes', function() {
  // TODO: add or update tests to verify you can set and get friends in task 5
  afterEach(function() {
    clearDataForTesting();
  });

  it('data_schedule', function() {
    const req1 = httpMocks.createRequest(
        {method: 'GET', url: '/api/userData', query: {}});
    const res1 = httpMocks.createResponse();
    getUserData(req1, res1);
    assert.deepStrictEqual(res1._getStatusCode(), 400);
    assert.deepStrictEqual(res1._getData(),
        'required argument "user" was missing');

    // Request for schedule not present already should return empty.
    const req2 = httpMocks.createRequest(
        {method: 'GET', url: '/api/userData', query: {user: "Kevin"}});
    const res2 = httpMocks.createResponse();
    getUserData(req2, res2);
    assert.deepStrictEqual(res2._getStatusCode(), 200);
    assert.deepStrictEqual(res2._getData(), { schedule: [], friends: [] });//assert.deepStrictEqual(res2._getData(), {schedule: []});

    const req3 = httpMocks.createRequest(
        {method: 'POST', url: '/api/userData', body: {}});
    const res3 = httpMocks.createResponse();
    setUserData(req3, res3);
    assert.deepStrictEqual(res3._getStatusCode(), 400);
    assert.deepStrictEqual(res3._getData(),
            'missing or invalid "user" in POST body');

    // Set the schedule to have two people on it.
    const req5 = httpMocks.createRequest(
        {method: 'POST', url: '/api/userData',
         body: {user: "Kevin", schedule: [
            {hour: "9:30", location: "MLR", desc: "GREEK 101"},
            {hour: "10:30", location: "CS2", desc: "CSE 989"},  // quantum ultra theory
            {hour: "11:30", location: "HUB", desc: "nom nom"},
          ]}});
    const res5 = httpMocks.createResponse();
    setUserData(req5, res5);
    assert.deepStrictEqual(res5._getStatusCode(), 200);
    assert.deepStrictEqual(res5._getData(), {saved: true});

    // Get schedule again to make sure it was saved.
    const req6 = httpMocks.createRequest(
        {method: 'GET', url: '/api/userData', query: {user: "Kevin"}});
    const res6 = httpMocks.createResponse();
    getUserData(req6, res6);
    assert.deepStrictEqual(res6._getStatusCode(), 200);
    assert.deepStrictEqual(res6._getData(), {
        schedule: [
            {hour: "9:30", location: "MLR", desc: "GREEK 101"},
            {hour: "10:30", location: "CS2", desc: "CSE 989"},
            {hour: "11:30", location: "HUB", desc: "nom nom"},
        ],
        friends: []
    });

    clearDataForTesting();
  });

  it('getBuildings', function() {
    const req1 = httpMocks.createRequest(
        {method: 'GET', url: '/api/buildings', query: {}});
    const res1 = httpMocks.createResponse();
    getBuildings(req1, res1);
    assert.deepStrictEqual(res1._getStatusCode(), 200);
    assert.deepStrictEqual(res1._getData(), {buildings: BUILDINGS});
  });

  it('getShortestPath with nearby friend info', function() {

    const req1 = httpMocks.createRequest(
        {method: 'GET', url: '/api/shortestPath', query: {}});
    const res1 = httpMocks.createResponse();
    getShortestPath(req1, res1);
    assert.deepStrictEqual(res1._getStatusCode(), 400);
    assert.deepStrictEqual(res1._getData(), 'required argument "user" was missing');

    const req2 = httpMocks.createRequest(
        {method: 'GET', url: '/api/shortestPath', query: {user: "Kevin"}});
    const res2 = httpMocks.createResponse();
    getShortestPath(req2, res2);
    assert.deepStrictEqual(res2._getStatusCode(), 400);
    assert.deepStrictEqual(res2._getData(), 'required argument "hour" was missing');

    const req3 = httpMocks.createRequest(
        {method: 'GET', url: '/api/shortestPath', query: {user: "Kevin", hour: "9:30"}});
    const res3 = httpMocks.createResponse();
    getShortestPath(req3, res3);
    assert.deepStrictEqual(res3._getStatusCode(), 400);
    assert.deepStrictEqual(res3._getData(), 'user has no saved schedule');

    const req4 = httpMocks.createRequest(
        {method: 'POST', url: '/api/schedule',
         body: {user: "Kevin", schedule: [
            {hour: "9:30", location: "MLR", desc: "GREEK 101"},
            {hour: "10:30", location: "CS2", desc: "CSE 989"},
            {hour: "11:30", location: "HUB", desc: "nom nom"},
          ]}});
    const res4 = httpMocks.createResponse();
    setUserData(req4, res4);
    assert.deepStrictEqual(res4._getStatusCode(), 200);
    assert.deepStrictEqual(res4._getData(), {saved: true});

    const req5 = httpMocks.createRequest(
        {method: 'GET', url: '/api/shortestPath', query: {user: "Kevin", hour: "8:30"}});
    const res5 = httpMocks.createResponse();
    getShortestPath(req5, res5);
    assert.deepStrictEqual(res5._getStatusCode(), 400);
    assert.deepStrictEqual(res5._getData(), 'user has no event starting at this hour');

    const req6 = httpMocks.createRequest(
        {method: 'GET', url: '/api/shortestPath', query: {user: "Kevin", hour: "9:30"}});
    const res6 = httpMocks.createResponse();
    getShortestPath(req6, res6);
    assert.deepStrictEqual(res6._getStatusCode(), 400);
    assert.deepStrictEqual(res6._getData(),
        'user is not walking between classes at this hour');

    const req7 = httpMocks.createRequest(
        {method: 'GET', url: '/api/shortestPath', query: {user: "Kevin", hour: "10:30"}});
    const res7 = httpMocks.createResponse();
    getShortestPath(req7, res7);
    assert.deepStrictEqual(res7._getStatusCode(), 200);
    assert.deepStrictEqual(res7._getData().found, true);
    assert.deepStrictEqual(res7._getData().path.length > 0, true);
    assert.deepStrictEqual(res7._getData().nearby, []);

    // TODO: improve this test to include "nearby" results in Task 5
    const reqSetAlice = httpMocks.createRequest({
        method: 'POST',
        url: '/api/setData',
        body: {
          user: "Alice",
          schedule: [
            { hour: "9:30", location: "MLR", desc: "PHYS 101" },
            { hour: "10:30", location: "CS2", desc: "CSE 101" },
            { hour: "11:30", location: "HUB", desc: "lunch" }
          ]
        }
    });

    const resSetAlice = httpMocks.createResponse();
    setUserData(reqSetAlice, resSetAlice);
    assert.deepStrictEqual(resSetAlice._getStatusCode(), 200);

    const reqSetFriends = httpMocks.createRequest({
        method: 'POST',
        url: '/api/setFriends',
        body: { user: "Kevin", friends: ["Alice"] }
    });

    const resSetFriends = httpMocks.createResponse();
    setFriends(reqSetFriends, resSetFriends);
    assert.deepStrictEqual(resSetFriends._getStatusCode(), 200);
    assert.deepStrictEqual(resSetFriends._getData(), { saved: true, newFriends : ["Alice"] });
    
    const reqSetFriendsOtherWay = httpMocks.createRequest({
      method: 'POST',
      url: '/api/setFriends',
      body: { user: "Alice", friends: ["Kevin"] }
    });

    const resSetFriendsOtherWay = httpMocks.createResponse();
    setFriends(reqSetFriendsOtherWay, resSetFriendsOtherWay);


    const req8 = httpMocks.createRequest({
        method: 'GET',
        url: '/api/shortestPath',
        query: { user: "Kevin", hour: "10:30" }
    });

    const res8 = httpMocks.createResponse();
    getShortestPath(req8, res8);
    assert.deepStrictEqual(res8._getStatusCode(), 200);
    const data = res8._getData();

    assert.deepStrictEqual(data.found, true);
    assert.strictEqual(Array.isArray(data.path), true);
    assert.strictEqual(data.path.length > 0, true);
    assert.strictEqual(Array.isArray(data.nearby), true);

    let aliceRecord;
    for (const record of data.nearby) {
        if (record.friend === "Alice") {
          aliceRecord = record;
          break;
        }
      }
    
    assert.deepStrictEqual(aliceRecord !== undefined, true);

  });

});
