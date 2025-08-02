
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, brandsTable, postsTable, postAssetsTable } from '../db/schema';
import { getPostAssets } from '../handlers/get_post_assets';

describe('getPostAssets', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return assets ordered by index', async () => {
    // Create prerequisite data
    const user = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hash123',
        full_name: 'Test User'
      })
      .returning()
      .then(rows => rows[0]);

    const brand = await db.insert(brandsTable)
      .values({
        user_id: user.id,
        name: 'Test Brand'
      })
      .returning()
      .then(rows => rows[0]);

    const post = await db.insert(postsTable)
      .values({
        user_id: user.id,
        brand_id: brand.id,
        title: 'Test Post',
        context: 'Test context',
        platform: 'instagram',
        post_type: 'carousel'
      })
      .returning()
      .then(rows => rows[0]);

    // Create assets with different order indices
    await db.insert(postAssetsTable)
      .values([
        {
          post_id: post.id,
          asset_type: 'carousel_slide',
          file_url: 'https://example.com/slide2.jpg',
          file_name: 'slide2.jpg',
          file_size: 2048,
          order_index: 1
        },
        {
          post_id: post.id,
          asset_type: 'carousel_slide',
          file_url: 'https://example.com/slide1.jpg',
          file_name: 'slide1.jpg',
          file_size: 1024,
          order_index: 0
        },
        {
          post_id: post.id,
          asset_type: 'carousel_slide',
          file_url: 'https://example.com/slide3.jpg',
          file_name: 'slide3.jpg',
          file_size: 3072,
          order_index: 2
        }
      ])
      .execute();

    const result = await getPostAssets(post.id);

    expect(result).toHaveLength(3);
    
    // Verify ordering by index
    expect(result[0].order_index).toBe(0);
    expect(result[0].file_name).toBe('slide1.jpg');
    expect(result[1].order_index).toBe(1);
    expect(result[1].file_name).toBe('slide2.jpg');
    expect(result[2].order_index).toBe(2);
    expect(result[2].file_name).toBe('slide3.jpg');

    // Verify all fields are present
    result.forEach(asset => {
      expect(asset.id).toBeDefined();
      expect(asset.post_id).toBe(post.id);
      expect(asset.asset_type).toBe('carousel_slide');
      expect(asset.file_url).toMatch(/^https:\/\/example\.com\//);
      expect(asset.file_size).toBeGreaterThan(0);
      expect(asset.created_at).toBeInstanceOf(Date);
    });
  });

  it('should return empty array for post with no assets', async () => {
    // Create prerequisite data
    const user = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hash123',
        full_name: 'Test User'
      })
      .returning()
      .then(rows => rows[0]);

    const brand = await db.insert(brandsTable)
      .values({
        user_id: user.id,
        name: 'Test Brand'
      })
      .returning()
      .then(rows => rows[0]);

    const post = await db.insert(postsTable)
      .values({
        user_id: user.id,
        brand_id: brand.id,
        title: 'Post Without Assets',
        context: 'Test context',
        platform: 'linkedin',
        post_type: 'image'
      })
      .returning()
      .then(rows => rows[0]);

    const result = await getPostAssets(post.id);

    expect(result).toHaveLength(0);
  });

  it('should return empty array for non-existent post', async () => {
    const result = await getPostAssets(999);

    expect(result).toHaveLength(0);
  });

  it('should handle mixed asset types correctly', async () => {
    // Create prerequisite data
    const user = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hash123',
        full_name: 'Test User'
      })
      .returning()
      .then(rows => rows[0]);

    const brand = await db.insert(brandsTable)
      .values({
        user_id: user.id,
        name: 'Test Brand'
      })
      .returning()
      .then(rows => rows[0]);

    const post = await db.insert(postsTable)
      .values({
        user_id: user.id,
        brand_id: brand.id,
        title: 'Mixed Assets Post',
        context: 'Test context',
        platform: 'instagram',
        post_type: 'carousel'
      })
      .returning()
      .then(rows => rows[0]);

    // Create assets with different types
    await db.insert(postAssetsTable)
      .values([
        {
          post_id: post.id,
          asset_type: 'image',
          file_url: 'https://example.com/main.jpg',
          file_name: 'main.jpg',
          file_size: 5000,
          order_index: 0
        },
        {
          post_id: post.id,
          asset_type: 'carousel_slide',
          file_url: 'https://example.com/slide1.jpg',
          file_name: 'slide1.jpg',
          file_size: 3000,
          order_index: 1
        }
      ])
      .execute();

    const result = await getPostAssets(post.id);

    expect(result).toHaveLength(2);
    expect(result[0].asset_type).toBe('image');
    expect(result[0].order_index).toBe(0);
    expect(result[1].asset_type).toBe('carousel_slide');
    expect(result[1].order_index).toBe(1);
  });
});
