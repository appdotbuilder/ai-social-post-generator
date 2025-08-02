
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, brandsTable, postsTable } from '../db/schema';
import { type UpdatePostInput } from '../schema';
import { updatePost } from '../handlers/update_post';
import { eq } from 'drizzle-orm';

describe('updatePost', () => {
  let testUserId: number;
  let testBrandId: number;
  let testPostId: number;

  beforeEach(async () => {
    await createDB();

    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashedpassword',
        full_name: 'Test User'
      })
      .returning()
      .execute();
    testUserId = userResult[0].id;

    // Create test brand
    const brandResult = await db.insert(brandsTable)
      .values({
        user_id: testUserId,
        name: 'Test Brand',
        description: 'A test brand'
      })
      .returning()
      .execute();
    testBrandId = brandResult[0].id;

    // Create test post
    const postResult = await db.insert(postsTable)
      .values({
        user_id: testUserId,
        brand_id: testBrandId,
        title: 'Original Title',
        context: 'Original context',
        platform: 'instagram',
        post_type: 'image',
        status: 'draft'
      })
      .returning()
      .execute();
    testPostId = postResult[0].id;
  });

  afterEach(resetDB);

  it('should update post title', async () => {
    const input: UpdatePostInput = {
      id: testPostId,
      title: 'Updated Title'
    };

    const result = await updatePost(input);

    expect(result.id).toEqual(testPostId);
    expect(result.title).toEqual('Updated Title');
    expect(result.context).toEqual('Original context'); // Should remain unchanged
    expect(result.status).toEqual('draft'); // Should remain unchanged
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update post context', async () => {
    const input: UpdatePostInput = {
      id: testPostId,
      context: 'Updated context information'
    };

    const result = await updatePost(input);

    expect(result.id).toEqual(testPostId);
    expect(result.title).toEqual('Original Title'); // Should remain unchanged
    expect(result.context).toEqual('Updated context information');
    expect(result.status).toEqual('draft'); // Should remain unchanged
  });

  it('should update post status', async () => {
    const input: UpdatePostInput = {
      id: testPostId,
      status: 'generated'
    };

    const result = await updatePost(input);

    expect(result.id).toEqual(testPostId);
    expect(result.title).toEqual('Original Title'); // Should remain unchanged
    expect(result.context).toEqual('Original context'); // Should remain unchanged
    expect(result.status).toEqual('generated');
  });

  it('should update generated content', async () => {
    const input: UpdatePostInput = {
      id: testPostId,
      generated_content: 'Generated content from AI'
    };

    const result = await updatePost(input);

    expect(result.id).toEqual(testPostId);
    expect(result.generated_content).toEqual('Generated content from AI');
  });

  it('should update design data', async () => {
    const designData = JSON.stringify({ theme: 'modern', colors: ['#FF0000', '#00FF00'] });
    const input: UpdatePostInput = {
      id: testPostId,
      design_data: designData
    };

    const result = await updatePost(input);

    expect(result.id).toEqual(testPostId);
    expect(result.design_data).toEqual(designData);
  });

  it('should update multiple fields at once', async () => {
    const input: UpdatePostInput = {
      id: testPostId,
      title: 'Multi-field Update',
      context: 'Updated context',
      status: 'downloaded',
      generated_content: 'AI generated content'
    };

    const result = await updatePost(input);

    expect(result.id).toEqual(testPostId);
    expect(result.title).toEqual('Multi-field Update');
    expect(result.context).toEqual('Updated context');
    expect(result.status).toEqual('downloaded');
    expect(result.generated_content).toEqual('AI generated content');
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update the database record', async () => {
    const input: UpdatePostInput = {
      id: testPostId,
      title: 'Database Update Test',
      status: 'generated'
    };

    await updatePost(input);

    // Verify database was updated
    const posts = await db.select()
      .from(postsTable)
      .where(eq(postsTable.id, testPostId))
      .execute();

    expect(posts).toHaveLength(1);
    expect(posts[0].title).toEqual('Database Update Test');
    expect(posts[0].status).toEqual('generated');
    expect(posts[0].updated_at).toBeInstanceOf(Date);
  });

  it('should update the updated_at timestamp', async () => {
    // Get original timestamp
    const originalPost = await db.select()
      .from(postsTable)
      .where(eq(postsTable.id, testPostId))
      .execute();
    const originalTimestamp = originalPost[0].updated_at;

    // Wait a small amount to ensure timestamp difference
    await new Promise(resolve => setTimeout(resolve, 10));

    const input: UpdatePostInput = {
      id: testPostId,
      title: 'Timestamp Test'
    };

    const result = await updatePost(input);

    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at.getTime()).toBeGreaterThan(originalTimestamp.getTime());
  });

  it('should set nullable fields to null when provided', async () => {
    const input: UpdatePostInput = {
      id: testPostId,
      generated_content: null,
      design_data: null
    };

    const result = await updatePost(input);

    expect(result.id).toEqual(testPostId);
    expect(result.generated_content).toBeNull();
    expect(result.design_data).toBeNull();
  });

  it('should throw error when post does not exist', async () => {
    const input: UpdatePostInput = {
      id: 99999,
      title: 'Non-existent post'
    };

    expect(updatePost(input)).rejects.toThrow(/Post with id 99999 not found/i);
  });

  it('should preserve original values for fields not being updated', async () => {
    // First, set some initial values
    await db.update(postsTable)
      .set({
        generated_content: 'Original AI content',
        design_data: '{"original": "data"}'
      })
      .where(eq(postsTable.id, testPostId))
      .execute();

    // Update only title
    const input: UpdatePostInput = {
      id: testPostId,
      title: 'Only Title Updated'
    };

    const result = await updatePost(input);

    expect(result.title).toEqual('Only Title Updated');
    expect(result.context).toEqual('Original context');
    expect(result.generated_content).toEqual('Original AI content');
    expect(result.design_data).toEqual('{"original": "data"}');
    expect(result.status).toEqual('draft');
    expect(result.platform).toEqual('instagram');
    expect(result.post_type).toEqual('image');
  });
});
