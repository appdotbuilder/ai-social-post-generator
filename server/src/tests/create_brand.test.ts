
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { brandsTable, usersTable } from '../db/schema';
import { type CreateBrandInput } from '../schema';
import { createBrand } from '../handlers/create_brand';
import { eq } from 'drizzle-orm';

describe('createBrand', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  let testUserId: number;

  beforeEach(async () => {
    // Create a test user first since brands require a valid user_id
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        full_name: 'Test User'
      })
      .returning()
      .execute();
    
    testUserId = userResult[0].id;
  });

  const testInput: CreateBrandInput = {
    user_id: 0, // Will be set in each test
    name: 'Test Brand',
    description: 'A test brand for our application',
    primary_color: '#FF0000',
    secondary_color: '#00FF00',
    logo_url: 'https://example.com/logo.png'
  };

  it('should create a brand with all fields', async () => {
    const input = { ...testInput, user_id: testUserId };
    const result = await createBrand(input);

    // Basic field validation
    expect(result.name).toEqual('Test Brand');
    expect(result.description).toEqual('A test brand for our application');
    expect(result.primary_color).toEqual('#FF0000');
    expect(result.secondary_color).toEqual('#00FF00');
    expect(result.logo_url).toEqual('https://example.com/logo.png');
    expect(result.user_id).toEqual(testUserId);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should create a brand with minimal fields', async () => {
    const minimalInput: CreateBrandInput = {
      user_id: testUserId,
      name: 'Minimal Brand'
    };

    const result = await createBrand(minimalInput);

    expect(result.name).toEqual('Minimal Brand');
    expect(result.user_id).toEqual(testUserId);
    expect(result.description).toBeNull();
    expect(result.primary_color).toBeNull();
    expect(result.secondary_color).toBeNull();
    expect(result.logo_url).toBeNull();
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save brand to database', async () => {
    const input = { ...testInput, user_id: testUserId };
    const result = await createBrand(input);

    // Query using proper drizzle syntax
    const brands = await db.select()
      .from(brandsTable)
      .where(eq(brandsTable.id, result.id))
      .execute();

    expect(brands).toHaveLength(1);
    expect(brands[0].name).toEqual('Test Brand');
    expect(brands[0].description).toEqual('A test brand for our application');
    expect(brands[0].primary_color).toEqual('#FF0000');
    expect(brands[0].secondary_color).toEqual('#00FF00');
    expect(brands[0].logo_url).toEqual('https://example.com/logo.png');
    expect(brands[0].user_id).toEqual(testUserId);
    expect(brands[0].created_at).toBeInstanceOf(Date);
    expect(brands[0].updated_at).toBeInstanceOf(Date);
  });

  it('should handle null optional fields correctly', async () => {
    const inputWithNulls: CreateBrandInput = {
      user_id: testUserId,
      name: 'Brand with Nulls',
      description: null,
      primary_color: null,
      secondary_color: null,
      logo_url: null
    };

    const result = await createBrand(inputWithNulls);

    expect(result.name).toEqual('Brand with Nulls');
    expect(result.description).toBeNull();
    expect(result.primary_color).toBeNull();
    expect(result.secondary_color).toBeNull();
    expect(result.logo_url).toBeNull();

    // Verify in database
    const brands = await db.select()
      .from(brandsTable)
      .where(eq(brandsTable.id, result.id))
      .execute();

    expect(brands[0].description).toBeNull();
    expect(brands[0].primary_color).toBeNull();
    expect(brands[0].secondary_color).toBeNull();
    expect(brands[0].logo_url).toBeNull();
  });

  it('should throw error for invalid user_id', async () => {
    const invalidInput: CreateBrandInput = {
      user_id: 99999, // Non-existent user ID
      name: 'Invalid Brand'
    };

    await expect(createBrand(invalidInput)).rejects.toThrow(/foreign key constraint/i);
  });
});
