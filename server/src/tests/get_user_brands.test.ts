
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, brandsTable } from '../db/schema';
import { type GetUserBrandsInput, type CreateUserInput, type CreateBrandInput } from '../schema';
import { getUserBrands } from '../handlers/get_user_brands';

// Test data
const testUser: CreateUserInput = {
  email: 'test@example.com',
  password: 'password123',
  full_name: 'Test User'
};

const testBrand1: Omit<CreateBrandInput, 'user_id'> = {
  name: 'Brand One',
  description: 'First test brand',
  primary_color: '#FF0000',
  secondary_color: '#00FF00',
  logo_url: 'https://example.com/logo1.png'
};

const testBrand2: Omit<CreateBrandInput, 'user_id'> = {
  name: 'Brand Two',
  description: 'Second test brand',
  primary_color: '#0000FF',
  secondary_color: '#FFFF00',
  logo_url: 'https://example.com/logo2.png'
};

describe('getUserBrands', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return brands for a user', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: testUser.email,
        password_hash: 'hashed_password',
        full_name: testUser.full_name
      })
      .returning()
      .execute();

    const userId = userResult[0].id;

    // Create test brands
    await db.insert(brandsTable)
      .values([
        {
          user_id: userId,
          name: testBrand1.name,
          description: testBrand1.description,
          primary_color: testBrand1.primary_color,
          secondary_color: testBrand1.secondary_color,
          logo_url: testBrand1.logo_url
        },
        {
          user_id: userId,
          name: testBrand2.name,
          description: testBrand2.description,
          primary_color: testBrand2.primary_color,
          secondary_color: testBrand2.secondary_color,
          logo_url: testBrand2.logo_url
        }
      ])
      .execute();

    const input: GetUserBrandsInput = { user_id: userId };
    const result = await getUserBrands(input);

    expect(result).toHaveLength(2);
    
    // Check first brand
    const brand1 = result.find(b => b.name === 'Brand One');
    expect(brand1).toBeDefined();
    expect(brand1!.user_id).toEqual(userId);
    expect(brand1!.description).toEqual('First test brand');
    expect(brand1!.primary_color).toEqual('#FF0000');
    expect(brand1!.secondary_color).toEqual('#00FF00');
    expect(brand1!.logo_url).toEqual('https://example.com/logo1.png');
    expect(brand1!.created_at).toBeInstanceOf(Date);
    expect(brand1!.updated_at).toBeInstanceOf(Date);

    // Check second brand
    const brand2 = result.find(b => b.name === 'Brand Two');
    expect(brand2).toBeDefined();
    expect(brand2!.user_id).toEqual(userId);
    expect(brand2!.description).toEqual('Second test brand');
    expect(brand2!.primary_color).toEqual('#0000FF');
    expect(brand2!.secondary_color).toEqual('#FFFF00');
    expect(brand2!.logo_url).toEqual('https://example.com/logo2.png');
  });

  it('should return empty array for user with no brands', async () => {
    // Create test user but no brands
    const userResult = await db.insert(usersTable)
      .values({
        email: testUser.email,
        password_hash: 'hashed_password',
        full_name: testUser.full_name
      })
      .returning()
      .execute();

    const userId = userResult[0].id;
    const input: GetUserBrandsInput = { user_id: userId };
    const result = await getUserBrands(input);

    expect(result).toHaveLength(0);
  });

  it('should return only brands for the specified user', async () => {
    // Create two users
    const user1Result = await db.insert(usersTable)
      .values({
        email: 'user1@example.com',
        password_hash: 'hashed_password',
        full_name: 'User One'
      })
      .returning()
      .execute();

    const user2Result = await db.insert(usersTable)
      .values({
        email: 'user2@example.com',
        password_hash: 'hashed_password',
        full_name: 'User Two'
      })
      .returning()
      .execute();

    const user1Id = user1Result[0].id;
    const user2Id = user2Result[0].id;

    // Create brands for both users
    await db.insert(brandsTable)
      .values([
        {
          user_id: user1Id,
          name: 'User 1 Brand',
          description: 'Brand for user 1',
          primary_color: '#FF0000',
          secondary_color: null,
          logo_url: null
        },
        {
          user_id: user2Id,
          name: 'User 2 Brand',
          description: 'Brand for user 2',
          primary_color: '#0000FF',
          secondary_color: null,
          logo_url: null
        }
      ])
      .execute();

    // Get brands for user 1
    const input: GetUserBrandsInput = { user_id: user1Id };
    const result = await getUserBrands(input);

    expect(result).toHaveLength(1);
    expect(result[0].name).toEqual('User 1 Brand');
    expect(result[0].user_id).toEqual(user1Id);
  });

  it('should handle brands with nullable fields', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: testUser.email,
        password_hash: 'hashed_password',
        full_name: testUser.full_name
      })
      .returning()
      .execute();

    const userId = userResult[0].id;

    // Create brand with null values
    await db.insert(brandsTable)
      .values({
        user_id: userId,
        name: 'Minimal Brand',
        description: null,
        primary_color: null,
        secondary_color: null,
        logo_url: null
      })
      .execute();

    const input: GetUserBrandsInput = { user_id: userId };
    const result = await getUserBrands(input);

    expect(result).toHaveLength(1);
    expect(result[0].name).toEqual('Minimal Brand');
    expect(result[0].description).toBeNull();
    expect(result[0].primary_color).toBeNull();
    expect(result[0].secondary_color).toBeNull();
    expect(result[0].logo_url).toBeNull();
  });
});
