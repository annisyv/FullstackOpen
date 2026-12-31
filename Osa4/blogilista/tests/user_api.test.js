process.env.NODE_ENV = "test";

const { test, after, beforeEach, describe, before } = require("node:test");
const assert = require("node:assert");
const mongoose = require("mongoose");
const supertest = require("supertest");
const app = require("../app");
const User = require("../models/user");

const api = supertest(app);

const initialUser = {
  username: "root",
  name: "Superuser",
  passwordHash: "testihash",
};

const newUser = {
  username: "testaaja",
  name: "Testi Testaaja",
  password: "salasana",
};

const assertUserIsRejected = async (user, expectedError) => {
  const response = await api.post("/api/users").send(user).expect(400);
  assert.match(response.body.error, expectedError);

  const usersInDb = await User.find({});
  assert.strictEqual(usersInDb.length, 1);
};

before(async () => {
  await User.init();
});

beforeEach(async () => {
  await User.deleteMany({});
  await User.create(initialUser);
});

describe("POST /api/users", () => {
  test("a valid user can be added", async () => {
    const response = await api
      .post("/api/users")
      .send(newUser)
      .expect(201)
      .expect("Content-Type", /application\/json/);

    assert.strictEqual(response.body.username, newUser.username);
    assert.strictEqual(response.body.passwordHash, undefined);

    const usersInDb = await User.find({});
    assert.strictEqual(usersInDb.length, 2);
  });

  test("returns 400 if username is too short", async () => {
    await assertUserIsRejected({ ...newUser, username: "ab" }, /username/);
  });

  test("returns 400 if username is missing", async () => {
    const { username, ...userWithNoUsername } = newUser;
    await assertUserIsRejected(userWithNoUsername, /username/);
  });

  test("returns 400 if password is too short", async () => {
    await assertUserIsRejected({ ...newUser, password: "ab" }, /password/);
  });

  test("returns 400 if password is missing", async () => {
    const { password, ...userWithNoPassword } = newUser;
    await assertUserIsRejected(userWithNoPassword, /password/);
  });

  test("returns 400 if username is already taken", async () => {
    await assertUserIsRejected(
      { ...newUser, username: initialUser.username },
      /unique/
    );
  });
});

after(async () => {
  await mongoose.connection.close();
});