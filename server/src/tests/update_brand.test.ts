
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, brandsTable } from '../db/schema';
import { type UpdateBrandInput } from '../schema';
import { updateBrand } from '../handlers/update_brand';
import { eq } from 'drizzle-orm';

describe('updateBrand', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  let testUserId: number;
  let testBrandId: number;

  beforeEach(async () => {
    // Create prerequisite user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        full_name: 'Test User'
      })
      .returning()
      .execute();
    
    testUserId = userResult[0].id;

    // Create test brand
    const brandResult = await db.insert(brandsTable)
      .values({
        user_id: testUserId,
        name: 'Original Brand',
        description: 'Original description',
        primary_color: '#000000',
        secondary_color: '#ffffff',
        logo_url: 'https://example.com/logo.png'
      })
      .returning()
      .execute();

    testBrandId = brandResult[0].id;
  });

  it('should update brand with all fields', async () => {
    const updateInput: UpdateBrandInput = {
      id: testBrandId,
      name: 'Updated Brand Name',
      description: 'Updated description',
      primary_color: '#ff0000',
      secondary_color: '#0000ff',
      logo_url: 'https://example.com/new-logo.png'
    };

    const result = await updateBrand(updateInput);

    expect(result.id).toEqual(testBrandId);
    expect(result.user_id).toEqual(testUserId);
    expect(result.name).toEqual('Updated Brand Name');
    expect(result.description).toEqual('Updated description');
    expect(result.primary_color).toEqual('#ff0000');
    expect(result.secondary_color).toEqual('#0000ff');
    expect(result.logo_url).toEqual('https://example.com/new-logo.png');
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update only provided fields', async () => {
    const updateInput: UpdateBrandInput = {
      id: testBrandId,
      name: 'Partially Updated Name',
      primary_color: '#green'
    };

    const result = await updateBrand(updateInput);

    expect(result.name).toEqual('Partially Updated Name');
    expect(result.primary_color).toEqual('#green');
    expect(result.description).toEqual('Original description'); // Should remain unchanged
    expect(result.secondary_color).toEqual('#ffffff'); // Should remain unchanged
    expect(result.logo_url).toEqual('https://example.com/logo.png'); // Should remain unchanged
  });

  it('should handle null values', async () => {
    const updateInput: UpdateBrandInput = {
      id: testBrandId,
      description: null,
      primary_color: null,
      secondary_color: null,
      logo_url: null
    };

    const result = await updateBrand(updateInput);

    expect(result.name).toEqual('Original Brand'); // Should remain unchanged
    expect(result.description).toBeNull();
    expect(result.primary_color).toBeNull();
    expect(result.secondary_color).toBeNull();
    expect(result.logo_url).toBeNull();
  });

  it('should persist changes to database', async () => {
    const updateInput: UpdateBrandInput = {
      id: testBrandId,
      name: 'Database Test Brand',
      description: 'Persisted description'
    };

    await updateBrand(updateInput);

    // Verify changes are persisted
    const brands = await db.select()
      .from(brandsTable)
      .where(eq(brandsTable.id, testBrandId))
      .execute();

    expect(brands).toHaveLength(1);
    expect(brands[0].name).toEqual('Database Test Brand');
    expect(brands[0].description).toEqual('Persisted description');
    expect(brands[0].updated_at).toBeInstanceOf(Date);
  });

  it('should update the updated_at timestamp', async () => {
    // Get original timestamp
    const originalBrand = await db.select()
      .from(brandsTable)
      .where(eq(brandsTable.id, testBrandId))
      .execute();

    const originalUpdatedAt = originalBrand[0].updated_at;

    // Wait a bit to ensure timestamp difference
    await new Promise(resolve => setTimeout(resolve, 10));

    const updateInput: UpdateBrandInput = {
      id: testBrandId,
      name: 'Timestamp Test'
    };

    const result = await updateBrand(updateInput);

    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
  });

  it('should throw error for non-existent brand', async () => {
    const updateInput: UpdateBrandInput = {
      id: 99999,
      name: 'Non-existent Brand'
    };

    expect(updateBrand(updateInput)).rejects.toThrow(/Brand with id 99999 not found/i);
  });
});
