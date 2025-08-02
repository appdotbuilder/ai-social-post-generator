
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, brandsTable, postsTable } from '../db/schema';
import { type GetUserPostsInput } from '../schema';
import { getUserPosts } from '../handlers/get_user_posts';

describe('getUserPosts', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should get posts for a user', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashedpassword',
        full_name: 'Test User'
      })
      .returning()
      .execute();
    const userId = userResult[0].id;

    // Create test brand
    const brandResult = await db.insert(brandsTable)
      .values({
        user_id: userId,
        name: 'Test Brand'
      })
      .returning()
      .execute();
    const brandId = brandResult[0].id;

    // Create test posts
    await db.insert(postsTable)
      .values([
        {
          user_id: userId,
          brand_id: brandId,
          title: 'Post 1',
          context: 'Context 1',
          platform: 'instagram',
          post_type: 'image',
          status: 'draft'
        },
        {
          user_id: userId,
          brand_id: brandId,
          title: 'Post 2',
          context: 'Context 2',
          platform: 'linkedin',
          post_type: 'carousel',
          status: 'generated'
        }
      ])
      .execute();

    const input: GetUserPostsInput = {
      user_id: userId
    };

    const result = await getUserPosts(input);

    expect(result).toHaveLength(2);
    expect(result[0].title).toEqual('Post 1');
    expect(result[0].platform).toEqual('instagram');
    expect(result[0].status).toEqual('draft');
    expect(result[1].title).toEqual('Post 2');
    expect(result[1].platform).toEqual('linkedin');
    expect(result[1].status).toEqual('generated');
  });

  it('should filter posts by status', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashedpassword',
        full_name: 'Test User'
      })
      .returning()
      .execute();
    const userId = userResult[0].id;

    // Create test brand
    const brandResult = await db.insert(brandsTable)
      .values({
        user_id: userId,
        name: 'Test Brand'
      })
      .returning()
      .execute();
    const brandId = brandResult[0].id;

    // Create posts with different statuses
    await db.insert(postsTable)
      .values([
        {
          user_id: userId,
          brand_id: brandId,
          title: 'Draft Post',
          context: 'Context',
          platform: 'instagram',
          post_type: 'image',
          status: 'draft'
        },
        {
          user_id: userId,
          brand_id: brandId,
          title: 'Generated Post',
          context: 'Context',
          platform: 'instagram',
          post_type: 'image',
          status: 'generated'
        }
      ])
      .execute();

    const input: GetUserPostsInput = {
      user_id: userId,
      status: 'draft'
    };

    const result = await getUserPosts(input);

    expect(result).toHaveLength(1);
    expect(result[0].title).toEqual('Draft Post');
    expect(result[0].status).toEqual('draft');
  });

  it('should filter posts by platform', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashedpassword',
        full_name: 'Test User'
      })
      .returning()
      .execute();
    const userId = userResult[0].id;

    // Create test brand
    const brandResult = await db.insert(brandsTable)
      .values({
        user_id: userId,
        name: 'Test Brand'
      })
      .returning()
      .execute();
    const brandId = brandResult[0].id;

    // Create posts for different platforms
    await db.insert(postsTable)
      .values([
        {
          user_id: userId,
          brand_id: brandId,
          title: 'Instagram Post',
          context: 'Context',
          platform: 'instagram',
          post_type: 'image',
          status: 'draft'
        },
        {
          user_id: userId,
          brand_id: brandId,
          title: 'LinkedIn Post',
          context: 'Context',
          platform: 'linkedin',
          post_type: 'carousel',
          status: 'draft'
        }
      ])
      .execute();

    const input: GetUserPostsInput = {
      user_id: userId,
      platform: 'linkedin'
    };

    const result = await getUserPosts(input);

    expect(result).toHaveLength(1);
    expect(result[0].title).toEqual('LinkedIn Post');
    expect(result[0].platform).toEqual('linkedin');
  });

  it('should apply pagination', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashedpassword',
        full_name: 'Test User'
      })
      .returning()
      .execute();
    const userId = userResult[0].id;

    // Create test brand
    const brandResult = await db.insert(brandsTable)
      .values({
        user_id: userId,
        name: 'Test Brand'
      })
      .returning()
      .execute();
    const brandId = brandResult[0].id;

    // Create multiple posts
    await db.insert(postsTable)
      .values([
        {
          user_id: userId,
          brand_id: brandId,
          title: 'Post 1',
          context: 'Context 1',
          platform: 'instagram',
          post_type: 'image',
          status: 'draft'
        },
        {
          user_id: userId,
          brand_id: brandId,
          title: 'Post 2',
          context: 'Context 2',
          platform: 'instagram',
          post_type: 'image',
          status: 'draft'
        },
        {
          user_id: userId,
          brand_id: brandId,
          title: 'Post 3',
          context: 'Context 3',
          platform: 'instagram',
          post_type: 'image',
          status: 'draft'
        }
      ])
      .execute();

    const input: GetUserPostsInput = {
      user_id: userId,
      limit: 2,
      offset: 1
    };

    const result = await getUserPosts(input);

    expect(result).toHaveLength(2);
    // Results should be offset by 1 (skip first post)
    expect(result[0].title).toEqual('Post 2');
    expect(result[1].title).toEqual('Post 3');
  });

  it('should return empty array for user with no posts', async () => {
    // Create test user without posts
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashedpassword',
        full_name: 'Test User'
      })
      .returning()
      .execute();
    const userId = userResult[0].id;

    const input: GetUserPostsInput = {
      user_id: userId
    };

    const result = await getUserPosts(input);

    expect(result).toHaveLength(0);
  });

  it('should combine filters correctly', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashedpassword',
        full_name: 'Test User'
      })
      .returning()
      .execute();
    const userId = userResult[0].id;

    // Create test brand
    const brandResult = await db.insert(brandsTable)
      .values({
        user_id: userId,
        name: 'Test Brand'
      })
      .returning()
      .execute();
    const brandId = brandResult[0].id;

    // Create posts with different combinations
    await db.insert(postsTable)
      .values([
        {
          user_id: userId,
          brand_id: brandId,
          title: 'Instagram Draft',
          context: 'Context',
          platform: 'instagram',
          post_type: 'image',
          status: 'draft'
        },
        {
          user_id: userId,
          brand_id: brandId,
          title: 'Instagram Generated',
          context: 'Context',
          platform: 'instagram',
          post_type: 'image',
          status: 'generated'
        },
        {
          user_id: userId,
          brand_id: brandId,
          title: 'LinkedIn Draft',
          context: 'Context',
          platform: 'linkedin',
          post_type: 'carousel',
          status: 'draft'
        }
      ])
      .execute();

    const input: GetUserPostsInput = {
      user_id: userId,
      platform: 'instagram',
      status: 'draft'
    };

    const result = await getUserPosts(input);

    expect(result).toHaveLength(1);
    expect(result[0].title).toEqual('Instagram Draft');
    expect(result[0].platform).toEqual('instagram');
    expect(result[0].status).toEqual('draft');
  });
});
