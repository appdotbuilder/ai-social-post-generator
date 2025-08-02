
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, brandsTable, postsTable } from '../db/schema';
import { getPostById } from '../handlers/get_post_by_id';

describe('getPostById', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return a post by ID', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password_123',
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
        context: 'Test context for the post',
        platform: 'instagram',
        post_type: 'image',
        status: 'draft',
        ai_prompt: 'Generate a creative post',
        generated_content: 'Some generated content',
        design_data: '{"color": "blue"}'
      })
      .returning()
      .execute();
    const postId = postResult[0].id;

    const result = await getPostById(postId);

    expect(result).not.toBeNull();
    expect(result!.id).toEqual(postId);
    expect(result!.user_id).toEqual(userId);
    expect(result!.brand_id).toEqual(brandId);
    expect(result!.title).toEqual('Test Post');
    expect(result!.context).toEqual('Test context for the post');
    expect(result!.platform).toEqual('instagram');
    expect(result!.post_type).toEqual('image');
    expect(result!.status).toEqual('draft');
    expect(result!.ai_prompt).toEqual('Generate a creative post');
    expect(result!.generated_content).toEqual('Some generated content');
    expect(result!.design_data).toEqual('{"color": "blue"}');
    expect(result!.created_at).toBeInstanceOf(Date);
    expect(result!.updated_at).toBeInstanceOf(Date);
  });

  it('should return null for non-existent post ID', async () => {
    const result = await getPostById(99999);
    expect(result).toBeNull();
  });

  it('should return post with null optional fields', async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test2@example.com',
        password_hash: 'hashed_password_456',
        full_name: 'Test User 2'
      })
      .returning()
      .execute();
    const userId = userResult[0].id;

    // Create test brand
    const brandResult = await db.insert(brandsTable)
      .values({
        user_id: userId,
        name: 'Test Brand 2'
      })
      .returning()
      .execute();
    const brandId = brandResult[0].id;

    // Create minimal post (without optional fields)
    const postResult = await db.insert(postsTable)
      .values({
        user_id: userId,
        brand_id: brandId,
        title: 'Minimal Post',
        context: 'Basic context',
        platform: 'linkedin',
        post_type: 'carousel'
      })
      .returning()
      .execute();
    const postId = postResult[0].id;

    const result = await getPostById(postId);

    expect(result).not.toBeNull();
    expect(result!.id).toEqual(postId);
    expect(result!.title).toEqual('Minimal Post');
    expect(result!.context).toEqual('Basic context');
    expect(result!.platform).toEqual('linkedin');
    expect(result!.post_type).toEqual('carousel');
    expect(result!.status).toEqual('draft'); // Default value
    expect(result!.ai_prompt).toBeNull();
    expect(result!.generated_content).toBeNull();
    expect(result!.design_data).toBeNull();
  });
});
