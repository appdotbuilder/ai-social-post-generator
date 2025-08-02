
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, brandsTable, postsTable, postAssetsTable } from '../db/schema';
import { downloadPostAssets } from '../handlers/download_post_assets';
import { eq } from 'drizzle-orm';

describe('downloadPostAssets', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should download assets and update post status', async () => {
    // Create prerequisite data
    const user = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        full_name: 'Test User'
      })
      .returning()
      .execute();

    const brand = await db.insert(brandsTable)
      .values({
        user_id: user[0].id,
        name: 'Test Brand',
        description: 'A test brand'
      })
      .returning()
      .execute();

    const post = await db.insert(postsTable)
      .values({
        user_id: user[0].id,
        brand_id: brand[0].id,
        title: 'Test Post',
        context: 'Test context',
        platform: 'instagram',
        post_type: 'carousel',
        status: 'generated'
      })
      .returning()
      .execute();

    // Create test assets
    await db.insert(postAssetsTable)
      .values([
        {
          post_id: post[0].id,
          asset_type: 'carousel_slide',
          file_url: 'https://example.com/slide1.jpg',
          file_name: 'slide1.jpg',
          file_size: 1024,
          order_index: 0
        },
        {
          post_id: post[0].id,
          asset_type: 'carousel_slide',
          file_url: 'https://example.com/slide2.jpg',
          file_name: 'slide2.jpg',
          file_size: 2048,
          order_index: 1
        }
      ])
      .execute();

    const result = await downloadPostAssets(post[0].id);

    // Should return URLs in correct order
    expect(result).toEqual([
      'https://example.com/slide1.jpg',
      'https://example.com/slide2.jpg'
    ]);

    // Verify post status was updated
    const updatedPost = await db.select()
      .from(postsTable)
      .where(eq(postsTable.id, post[0].id))
      .execute();

    expect(updatedPost[0].status).toBe('downloaded');
  });

  it('should throw error if post not found', async () => {
    await expect(downloadPostAssets(999)).rejects.toThrow(/post not found/i);
  });

  it('should throw error if post status is not generated', async () => {
    // Create prerequisite data
    const user = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        full_name: 'Test User'
      })
      .returning()
      .execute();

    const brand = await db.insert(brandsTable)
      .values({
        user_id: user[0].id,
        name: 'Test Brand',
        description: 'A test brand'
      })
      .returning()
      .execute();

    const post = await db.insert(postsTable)
      .values({
        user_id: user[0].id,
        brand_id: brand[0].id,
        title: 'Test Post',
        context: 'Test context',
        platform: 'instagram',
        post_type: 'image',
        status: 'draft' // Wrong status
      })
      .returning()
      .execute();

    await expect(downloadPostAssets(post[0].id)).rejects.toThrow(/must be in generated status/i);
  });

  it('should throw error if no assets found', async () => {
    // Create prerequisite data
    const user = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        full_name: 'Test User'
      })
      .returning()
      .execute();

    const brand = await db.insert(brandsTable)
      .values({
        user_id: user[0].id,
        name: 'Test Brand',
        description: 'A test brand'
      })
      .returning()
      .execute();

    const post = await db.insert(postsTable)
      .values({
        user_id: user[0].id,
        brand_id: brand[0].id,
        title: 'Test Post',
        context: 'Test context',
        platform: 'instagram',
        post_type: 'image',
        status: 'generated'
      })
      .returning()
      .execute();

    await expect(downloadPostAssets(post[0].id)).rejects.toThrow(/no assets found/i);
  });

  it('should return single asset for image post type', async () => {
    // Create prerequisite data
    const user = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        full_name: 'Test User'
      })
      .returning()
      .execute();

    const brand = await db.insert(brandsTable)
      .values({
        user_id: user[0].id,
        name: 'Test Brand',
        description: 'A test brand'
      })
      .returning()
      .execute();

    const post = await db.insert(postsTable)
      .values({
        user_id: user[0].id,
        brand_id: brand[0].id,
        title: 'Test Post',
        context: 'Test context',
        platform: 'linkedin',
        post_type: 'image',
        status: 'generated'
      })
      .returning()
      .execute();

    // Create single image asset
    await db.insert(postAssetsTable)
      .values({
        post_id: post[0].id,
        asset_type: 'image',
        file_url: 'https://example.com/image.jpg',
        file_name: 'image.jpg',
        file_size: 1024,
        order_index: 0
      })
      .execute();

    const result = await downloadPostAssets(post[0].id);

    expect(result).toEqual(['https://example.com/image.jpg']);
    expect(result).toHaveLength(1);
  });
});
