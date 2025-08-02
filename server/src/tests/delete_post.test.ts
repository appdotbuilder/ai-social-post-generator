
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, brandsTable, postsTable, postAssetsTable } from '../db/schema';
import { deletePost } from '../handlers/delete_post';
import { eq } from 'drizzle-orm';

describe('deletePost', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should delete an existing post', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        full_name: 'Test User'
      })
      .returning()
      .execute();
    const userId = userResult[0].id;

    // Create test brand
    const brandResult = await db.insert(brandsTable)
      .values({
        user_id: userId,
        name: 'Test Brand',
        description: 'A test brand'
      })
      .returning()
      .execute();
    const brandId = brandResult[0].id;

    // Create test post
    const postResult = await db.insert(postsTable)
      .values({
        user_id: userId,
        brand_id: brandId,
        title: 'Test Post',
        context: 'Test context',
        platform: 'instagram',
        post_type: 'image'
      })
      .returning()
      .execute();
    const postId = postResult[0].id;

    // Delete the post
    const result = await deletePost(postId);

    expect(result).toBe(true);

    // Verify post was deleted
    const posts = await db.select()
      .from(postsTable)
      .where(eq(postsTable.id, postId))
      .execute();

    expect(posts).toHaveLength(0);
  });

  it('should delete post and cascade to associated assets', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        full_name: 'Test User'
      })
      .returning()
      .execute();
    const userId = userResult[0].id;

    // Create test brand
    const brandResult = await db.insert(brandsTable)
      .values({
        user_id: userId,
        name: 'Test Brand',
        description: 'A test brand'
      })
      .returning()
      .execute();
    const brandId = brandResult[0].id;

    // Create test post
    const postResult = await db.insert(postsTable)
      .values({
        user_id: userId,
        brand_id: brandId,
        title: 'Test Post',
        context: 'Test context',
        platform: 'instagram',
        post_type: 'carousel'
      })
      .returning()
      .execute();
    const postId = postResult[0].id;

    // Create test assets
    await db.insert(postAssetsTable)
      .values([
        {
          post_id: postId,
          asset_type: 'carousel_slide',
          file_url: 'https://example.com/slide1.jpg',
          file_name: 'slide1.jpg',
          file_size: 1024,
          order_index: 0
        },
        {
          post_id: postId,
          asset_type: 'carousel_slide',
          file_url: 'https://example.com/slide2.jpg',
          file_name: 'slide2.jpg',
          file_size: 2048,
          order_index: 1
        }
      ])
      .execute();

    // Verify assets exist before deletion
    const assetsBefore = await db.select()
      .from(postAssetsTable)
      .where(eq(postAssetsTable.post_id, postId))
      .execute();

    expect(assetsBefore).toHaveLength(2);

    // Delete the post
    const result = await deletePost(postId);

    expect(result).toBe(true);

    // Verify post was deleted
    const posts = await db.select()
      .from(postsTable)
      .where(eq(postsTable.id, postId))
      .execute();

    expect(posts).toHaveLength(0);

    // Verify assets were cascaded (deleted automatically)
    const assetsAfter = await db.select()
      .from(postAssetsTable)
      .where(eq(postAssetsTable.post_id, postId))
      .execute();

    expect(assetsAfter).toHaveLength(0);
  });

  it('should return false when deleting non-existent post', async () => {
    const nonExistentId = 99999;

    const result = await deletePost(nonExistentId);

    expect(result).toBe(false);
  });

  it('should handle multiple delete attempts gracefully', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        full_name: 'Test User'
      })
      .returning()
      .execute();
    const userId = userResult[0].id;

    // Create test brand
    const brandResult = await db.insert(brandsTable)
      .values({
        user_id: userId,
        name: 'Test Brand',
        description: 'A test brand'
      })
      .returning()
      .execute();
    const brandId = brandResult[0].id;

    // Create test post
    const postResult = await db.insert(postsTable)
      .values({
        user_id: userId,
        brand_id: brandId,
        title: 'Test Post',
        context: 'Test context',
        platform: 'linkedin',
        post_type: 'image'
      })
      .returning()
      .execute();
    const postId = postResult[0].id;

    // First deletion should succeed
    const firstResult = await deletePost(postId);
    expect(firstResult).toBe(true);

    // Second deletion should return false
    const secondResult = await deletePost(postId);
    expect(secondResult).toBe(false);
  });
});
