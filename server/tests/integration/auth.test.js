import request from 'supertest';
import { startTestApp, stopTestApp } from '../helpers/testApp.js';

const base = '/api/v1/auth';
const student = { name: 'Test Student', email: 'student@example.com', password: 'Pass1234', role: 'student' };

let app;

beforeAll(async () => {
  app = await startTestApp();
});

afterAll(async () => {
  await stopTestApp();
});

describe('POST /auth/register', () => {
  test('creates a student and never returns the password', async () => {
    const res = await request(app).post(`${base}/register`).send(student);
    expect(res.status).toBe(201);
    expect(res.body.data.user.email).toBe(student.email);
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  test('rejects a duplicate email with 409', async () => {
    const res = await request(app).post(`${base}/register`).send(student);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  test('treats email case-insensitively', async () => {
    const res = await request(app).post(`${base}/register`).send({ ...student, email: 'STUDENT@EXAMPLE.COM' });
    expect(res.status).toBe(409);
  });

  test('rejects the coordinator role', async () => {
    const res = await request(app).post(`${base}/register`).send({ ...student, email: 'c@example.com', role: 'coordinator' });
    expect(res.status).toBe(422);
  });

  test('rejects a short password and a password without a number', async () => {
    const short = await request(app).post(`${base}/register`).send({ ...student, email: 'a@example.com', password: 'abc' });
    const noNumber = await request(app).post(`${base}/register`).send({ ...student, email: 'b@example.com', password: 'abcdefgh' });
    expect(short.status).toBe(422);
    expect(noNumber.status).toBe(422);
  });

  test('rejects an invalid email and an empty body', async () => {
    const badEmail = await request(app).post(`${base}/register`).send({ ...student, email: 'not-an-email' });
    const empty = await request(app).post(`${base}/register`).send({});
    expect(badEmail.status).toBe(422);
    expect(empty.status).toBe(422);
    expect(empty.body.error.details.length).toBe(4);
  });

  test('ignores fields that are not allowed, such as status', async () => {
    const res = await request(app)
      .post(`${base}/register`)
      .send({ ...student, email: 'mass@example.com', status: 'disabled' });
    expect(res.status).toBe(201);
    expect(res.body.data.user.status).toBe('active');
  });

  test('rejects an object where text is expected (NoSQL injection)', async () => {
    const res = await request(app)
      .post(`${base}/register`)
      .send({ ...student, email: 'obj@example.com', password: { $gt: '' } });
    expect(res.status).toBe(422);
  });
});

describe('POST /auth/login', () => {
  test('logs in and sets the refresh cookie', async () => {
    const res = await request(app).post(`${base}/login`).send({ email: student.email, password: student.password });
    expect(res.status).toBe(200);
    expect(typeof res.body.data.accessToken).toBe('string');
    expect(res.headers['set-cookie'].join(';')).toContain('refreshToken=');
  });

  test('gives the same 401 message for a wrong password and an unknown email', async () => {
    const wrong = await request(app).post(`${base}/login`).send({ email: student.email, password: 'WrongPass1' });
    const unknown = await request(app).post(`${base}/login`).send({ email: 'nobody@example.com', password: 'Pass1234' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.error.message).toBe(unknown.body.error.message);
  });
});

describe('GET /auth/me', () => {
  let token;

  beforeAll(async () => {
    const res = await request(app).post(`${base}/login`).send({ email: student.email, password: student.password });
    token = res.body.data.accessToken;
  });

  test('returns the user with a valid token', async () => {
    const res = await request(app).get(`${base}/me`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(student.email);
  });

  test('returns 401 without a token', async () => {
    const res = await request(app).get(`${base}/me`);
    expect(res.status).toBe(401);
  });

  test('returns INVALID_TOKEN for a garbage token', async () => {
    const res = await request(app).get(`${base}/me`).set('Authorization', 'Bearer abc123');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_TOKEN');
  });
});

describe('refresh and logout', () => {
  test('rotates the session, and logout ends it', async () => {
    const agent = request.agent(app); // keeps cookies between requests

    await agent.post(`${base}/login`).send({ email: student.email, password: student.password }).expect(200);

    const refreshed = await agent.post(`${base}/refresh`);
    expect(refreshed.status).toBe(200);
    expect(typeof refreshed.body.data.accessToken).toBe('string');

    await agent.post(`${base}/logout`).expect(204);

    const after = await agent.post(`${base}/refresh`);
    expect(after.status).toBe(401);
  });

  test('refresh without a cookie returns 401', async () => {
    const res = await request(app).post(`${base}/refresh`);
    expect(res.status).toBe(401);
  });
});