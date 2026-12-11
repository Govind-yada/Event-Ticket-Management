const { authenticate, authorizeRoles } = require('../../src/middleware/authMiddleware');
const { signToken } = require('../../src/utils/jwt');
const User = require('../../src/models/User');

jest.mock('../../src/models/User');

describe('authMiddleware', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test('authenticate rejects missing Authorization header with 401', async () => {
    const req = { headers: {} };
    const next = jest.fn();

    await authenticate(req, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(401);
  });

  test('authenticate rejects malformed or invalid JWT with 401', async () => {
    const req = { headers: { authorization: 'Bearer invalid.jwt.token' } };
    const next = jest.fn();

    await authenticate(req, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(401);
  });

  test('authenticate attaches req.user when JWT and user are valid', async () => {
    const token = signToken({ userId: '507f1f77bcf86cd799439011', role: 'user' });
    User.findById.mockResolvedValue({
      _id: '507f1f77bcf86cd799439011',
      name: 'Alice',
      email: 'alice@example.com',
      role: 'user',
    });

    const req = { headers: { authorization: `Bearer ${token}` } };
    const next = jest.fn();

    await authenticate(req, {}, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.user).toMatchObject({
      email: 'alice@example.com',
      role: 'user',
    });
  });

  test('authorizeRoles rejects non-admin user with 403 Forbidden', () => {
    const middleware = authorizeRoles('admin');
    const req = { user: { role: 'user' } };
    const next = jest.fn();

    middleware(req, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(403);
  });

  test('authorizeRoles permits admin user', () => {
    const middleware = authorizeRoles('admin');
    const req = { user: { role: 'admin' } };
    const next = jest.fn();

    middleware(req, {}, next);

    expect(next).toHaveBeenCalledWith();
  });
});
