process.env.NODE_ENV = "test";

const { test, after, beforeEach, describe, before } = require("node:test");
const assert = require("node:assert");
const mongoose = require("mongoose");
const supertest = require("supertest");
const app = require("../app");
const Blog = require("../models/blog");
const User = require("../models/user");
const user = require("../models/user");
const jwt = require("jsonwebtoken");

const api = supertest(app);

const blogs = [
  {
    _id: "5a422a851b54a676234d17f7",
    title: "React patterns",
    author: "Michael Chan",
    url: "https://reactpatterns.com/",
    likes: 7,
    __v: 0,
  },
  {
    _id: "5a422aa71b54a676234d17f8",
    title: "Go To Statement Considered Harmful",
    author: "Edsger W. Dijkstra",
    url: "http://www.u.arizona.edu/~rubinson/copyright_violations/Go_To_Considered_Harmful.html",
    likes: 5,
    __v: 0,
  },
  {
    _id: "5a422b3a1b54a676234d17f9",
    title: "Canonical string reduction",
    author: "Edsger W. Dijkstra",
    url: "http://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD808.html",
    likes: 12,
    __v: 0,
  },
];

const newBlog = {
  title: "First class tests",
  author: "Robert C. Martin",
  url: "http://blog.cleancoder.com/uncle-bob/2017/05/05/TestDefinitions.htmll",
  likes: 10,
};

const blogWithNoTitle = {
  author: "Robert C. Martin",
  url: "http://blog.cleancoder.com/uncle-bob/2017/05/05/TestDefinitions.htmll",
  likes: 10,
};

const blogWithNoUrl = {
  title: "First class tests",
  author: "Robert C. Martin",
  likes: 10,
};

const blogWithNoLikes = {
  title: "First class tests",
  author: "Robert C. Martin",
  url: "http://blog.cleancoder.com/uncle-bob/2017/05/05/TestDefinitions.htmll",
};

let token;

beforeEach(async () => {
  await Blog.deleteMany({});
  await User.deleteMany({});

  const user = await User.create({
    username: "root",
    passwordHash: "testihash",
  });

  token = jwt.sign(
    { username: user.username, id: user._id },
    process.env.SECRET
  );

  await Blog.insertMany(blogs.map((blog) => ({ ...blog, user: user._id })));
});

describe("GET /api/blogs", () => {
  test("blogs returned in JSON", async () => {
    await api
      .get("/api/blogs")
      .expect(200)
      .expect("Content-Type", /application\/json/);
  });

  test("correct amount of blogs returned", async () => {
    const response = await api.get("/api/blogs");
    assert.strictEqual(response.body.length, blogs.length);
  });

  test("blogs in db have a field id instead of _id", async () => {
    const response = await api.get("/api/blogs");

    assert.ok(response.body.length > 0);
    response.body.forEach((blog) => {
      assert.ok(blog.id);
      assert.strictEqual(blog._id, undefined);
    });
  });
});

describe("POST /api/blogs", () => {
  test("a new blog can be added", async () => {
    const response = await api
      .post("/api/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect("Content-Type", /application\/json/);

    const blogsInDb = await Blog.find({});
    assert.strictEqual(blogsInDb.length, blogs.length + 1);

    const savedBlog = await Blog.findById(response.body.id);
    assert.strictEqual(savedBlog.title, newBlog.title);
    assert.strictEqual(savedBlog.author, newBlog.author);
    assert.strictEqual(savedBlog.url, newBlog.url);
    assert.strictEqual(savedBlog.likes, newBlog.likes);
  });

  test("returns 400 if title is missing", async () => {
    await api
      .post("/api/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send(blogWithNoTitle)
      .expect(400);

    const blogsInDb = await Blog.find({});
    assert.strictEqual(blogsInDb.length, blogs.length);
  });

  test("returns 400 if url is missing", async () => {
    await api
      .post("/api/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send(blogWithNoUrl)
      .expect(400);

    const blogsInDb = await Blog.find({});
    assert.strictEqual(blogsInDb.length, blogs.length);
  });

  test("likes default to 0 if missing", async () => {
    const response = await api
      .post("/api/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send(blogWithNoLikes)
      .expect(201);

    const savedBlog = await Blog.findById(response.body.id);
    assert.strictEqual(savedBlog.likes, 0);
  });

  test("returns 401 if token is missing", async () => {
    await api.post("/api/blogs").send(newBlog).expect(401);

    const blogsInDb = await Blog.find({});
    assert.strictEqual(blogsInDb.length, blogs.length);
  });
});

describe("DELETE /api/blogs/:id", () => {
  test("a blog can be deleted", async () => {
    const blogToDelete = blogs[0];
    await api
      .delete(`/api/blogs/${blogToDelete._id}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(204);

    const blogsInDb = await Blog.find({});
    assert.strictEqual(blogsInDb.length, blogs.length - 1);

    const deletedBlog = await Blog.findById(blogToDelete._id);
    assert.strictEqual(deletedBlog, null);
  });

  test("returns 400 if id is malformatted", async () => {
    await api
      .delete("/api/blogs/abc")
      .set("Authorization", `Bearer ${token}`)
      .expect(400);

    const blogsInDb = await Blog.find({});
    assert.strictEqual(blogsInDb.length, blogs.length);
  });

  test("returns 401 if token is missing", async () => {
    await api.delete(`/api/blogs/${blogs[0]._id}`).expect(401);

    const blogsInDb = await Blog.find({});
    assert.strictEqual(blogsInDb.length, blogs.length);
  });

  test("returns 403 if user is not the creator", async () => {
    const otherUser = await User.create({
      username: "other",
      passwordHash: "testihash",
    });
    const otherToken = jwt.sign(
      { username: otherUser.username, id: otherUser._id },
      process.env.SECRET
    );

    await api
      .delete(`/api/blogs/${blogs[0]._id}`)
      .set("Authorization", `Bearer ${otherToken}`)
      .expect(403);

    const blogsInDb = await Blog.find({});
    assert.strictEqual(blogsInDb.length, blogs.length);
  });
});

describe("PUT /api/blogs/:id", () => {
  test("a blog can be updated", async () => {
    const { _id, title, author, url, likes } = blogs[0];
    const updatedData = { title, author, url, likes: likes + 1 };

    const response = await api
      .put(`/api/blogs/${_id}`)
      .send(updatedData)
      .expect(200)
      .expect("Content-Type", /application\/json/);

    assert.strictEqual(response.body.likes, likes + 1);

    const blogInDb = await Blog.findById(_id);
    assert.strictEqual(blogInDb.likes, likes + 1);
    assert.strictEqual(blogInDb.title, title);
  });

  test("returns 404 if blog does not exist", async () => {
    const nonExistingId = new mongoose.Types.ObjectId();

    await api.put(`/api/blogs/${nonExistingId}`).send(newBlog).expect(404);
  });
});

after(async () => {
  await mongoose.connection.close();
});
