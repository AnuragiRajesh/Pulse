// End-to-end API smoke tests against an in-memory MongoDB.
// Run with: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test-secret';
process.env.NODE_ENV = 'test';

const { createApp } = require('../src/app');

let mongod;
let app;

test.before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri('pulse_test'));
  app = createApp();
});

test.after(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

const alice = { username: 'alice', email: 'alice@example.com', password: 'secret1' };
const bob = { username: 'bob', email: 'bob@example.com', password: 'secret2' };
let aliceToken;
let bobToken;
let textPostId;

test('health check', async () => {
  const res = await request(app).get('/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
});

test('signup validates input', async () => {
  const bad = await request(app).post('/api/auth/signup').send({ username: 'x', email: 'nope', password: '123' });
  assert.equal(bad.status, 400);
  assert.equal(bad.body.success, false);
});

test('signup creates users and rejects duplicates (case-insensitive)', async () => {
  const r1 = await request(app).post('/api/auth/signup').send(alice);
  assert.equal(r1.status, 201);
  assert.ok(r1.body.data.token);
  aliceToken = r1.body.data.token;

  const r2 = await request(app).post('/api/auth/signup').send(bob);
  assert.equal(r2.status, 201);
  bobToken = r2.body.data.token;

  const dupEmail = await request(app).post('/api/auth/signup').send({ ...alice, username: 'alice2' });
  assert.equal(dupEmail.status, 409);
  const dupUser = await request(app).post('/api/auth/signup').send({ ...alice, username: 'ALICE', email: 'a2@example.com' });
  assert.equal(dupUser.status, 409);
});

test('login and me', async () => {
  const bad = await request(app).post('/api/auth/login').send({ email: alice.email, password: 'wrong' });
  assert.equal(bad.status, 401);
  const res = await request(app).post('/api/auth/login').send({ email: alice.email, password: alice.password });
  assert.equal(res.status, 200);
  const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${res.body.data.token}`);
  assert.equal(me.status, 200);
  assert.equal(me.body.data.user.username, 'alice');
  const noAuth = await request(app).get('/api/auth/me');
  assert.equal(noAuth.status, 401);
});

test('create posts: text only, image only, both, and empty is blocked', async () => {
  const empty = await request(app).post('/api/posts').set('Authorization', `Bearer ${aliceToken}`).field('text', '   ');
  assert.equal(empty.status, 400);

  const textOnly = await request(app).post('/api/posts').set('Authorization', `Bearer ${aliceToken}`).field('text', 'Hello Pulse');
  assert.equal(textOnly.status, 201);
  assert.equal(textOnly.body.data.post.text, 'Hello Pulse');
  assert.equal(textOnly.body.data.post.author.username, 'alice');
  textPostId = textOnly.body.data.post.id;

  const png = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');
  const imageOnly = await request(app)
    .post('/api/posts')
    .set('Authorization', `Bearer ${bobToken}`)
    .attach('image', png, { filename: 'a.png', contentType: 'image/png' });
  assert.equal(imageOnly.status, 201);
  assert.ok(imageOnly.body.data.post.imageUrl.startsWith('data:image/png;base64,'));

  const both = await request(app)
    .post('/api/posts')
    .set('Authorization', `Bearer ${bobToken}`)
    .field('text', 'With image')
    .attach('image', png, { filename: 'b.png', contentType: 'image/png' });
  assert.equal(both.status, 201);

  const noAuth = await request(app).post('/api/posts').field('text', 'x');
  assert.equal(noAuth.status, 401);
});

test('feed is public, sorted, and paginated', async () => {
  const pub = await request(app).get('/api/posts?page=1&limit=2');
  assert.equal(pub.status, 200);
  assert.equal(pub.body.data.items.length, 2);
  assert.equal(pub.body.data.total, 3);
  assert.equal(pub.body.data.hasMore, true);
  assert.equal(pub.body.data.items[0].text, 'With image'); // newest first

  const page2 = await request(app).get('/api/posts?page=2&limit=2');
  assert.equal(page2.body.data.items.length, 1);
  assert.equal(page2.body.data.hasMore, false);
});

test('like toggles once per user and stores usernames', async () => {
  const like = await request(app).post(`/api/posts/${textPostId}/like`).set('Authorization', `Bearer ${bobToken}`);
  assert.equal(like.status, 200);
  assert.equal(like.body.data.liked, true);
  assert.equal(like.body.data.likesCount, 1);
  assert.deepEqual(like.body.data.likedBy.map((u) => u.username), ['bob']);

  const feed = await request(app).get('/api/posts').set('Authorization', `Bearer ${bobToken}`);
  const post = feed.body.data.items.find((p) => p.id === textPostId);
  assert.equal(post.likedByMe, true);
  assert.equal(post.likesCount, 1);

  const likedSort = await request(app).get('/api/posts?sort=liked');
  assert.equal(likedSort.body.data.items[0].id, textPostId);

  const unlike = await request(app).post(`/api/posts/${textPostId}/like`).set('Authorization', `Bearer ${bobToken}`);
  assert.equal(unlike.body.data.liked, false);
  assert.equal(unlike.body.data.likesCount, 0);
});

test('comments are saved with username and counted', async () => {
  const r1 = await request(app)
    .post(`/api/posts/${textPostId}/comments`)
    .set('Authorization', `Bearer ${bobToken}`)
    .send({ text: 'Nice post!' });
  assert.equal(r1.status, 201);
  assert.equal(r1.body.data.comment.username, 'bob');
  assert.equal(r1.body.data.commentsCount, 1);

  await request(app)
    .post(`/api/posts/${textPostId}/comments`)
    .set('Authorization', `Bearer ${aliceToken}`)
    .send({ text: 'Thanks!' });

  const detail = await request(app).get(`/api/posts/${textPostId}`);
  assert.equal(detail.status, 200);
  assert.equal(detail.body.data.post.comments.length, 2);
  assert.deepEqual(detail.body.data.post.comments.map((c) => c.username), ['bob', 'alice']);

  const sorted = await request(app).get('/api/posts?sort=commented');
  assert.equal(sorted.body.data.items[0].id, textPostId);
  assert.equal(sorted.body.data.items[0].commentsCount, 2);

  const empty = await request(app)
    .post(`/api/posts/${textPostId}/comments`)
    .set('Authorization', `Bearer ${bobToken}`)
    .send({ text: '  ' });
  assert.equal(empty.status, 400);
});

test('only users and posts collections are used', async () => {
  const names = (await mongoose.connection.db.listCollections().toArray()).map((c) => c.name).sort();
  assert.deepEqual(names, ['posts', 'users']);
});
