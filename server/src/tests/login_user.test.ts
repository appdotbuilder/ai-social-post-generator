
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type LoginInput } from '../schema';
import { loginUser } from '../handlers/login_user';

// Test user data
const testUser = {
  email: 'test@example.com',
  password_hash: 'test_password',
  full_name: 'Test User'
};

const loginInput: LoginInput = {
  email: 'test@example.com',
  password: 'test_password'
};

describe('loginUser', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return user data for valid credentials', async () => {
    // Create test user first
    await db.insert(usersTable)
      .values(testUser)
      .execute();

    const result = await loginUser(loginInput);

    expect(result).toBeDefined();
    expect(result!.email).toEqual('test@example.com');
    expect(result!.full_name).toEqual('Test User');
    expect(result!.password_hash).toEqual('test_password');
    expect(result!.id).toBeDefined();
    expect(result!.created_at).toBeInstanceOf(Date);
    expect(result!.updated_at).toBeInstanceOf(Date);
  });

  it('should return null for invalid email', async () => {
    // Create test user first
    await db.insert(usersTable)
      .values(testUser)
      .execute();

    const invalidEmailInput: LoginInput = {
      email: 'nonexistent@example.com',
      password: 'test_password'
    };

    const result = await loginUser(invalidEmailInput);

    expect(result).toBeNull();
  });

  it('should return null for invalid password', async () => {
    // Create test user first
    await db.insert(usersTable)
      .values(testUser)
      .execute();

    const invalidPasswordInput: LoginInput = {
      email: 'test@example.com',
      password: 'wrong_password'
    };

    const result = await loginUser(invalidPasswordInput);

    expect(result).toBeNull();
  });

  it('should return null when no users exist', async () => {
    // Don't create any users

    const result = await loginUser(loginInput);

    expect(result).toBeNull();
  });

  it('should handle case sensitive email matching', async () => {
    // Create test user first
    await db.insert(usersTable)
      .values(testUser)
      .execute();

    const uppercaseEmailInput: LoginInput = {
      email: 'TEST@EXAMPLE.COM',
      password: 'test_password'
    };

    const result = await loginUser(uppercaseEmailInput);

    // Should return null because email matching is case sensitive in PostgreSQL
    expect(result).toBeNull();
  });
});
