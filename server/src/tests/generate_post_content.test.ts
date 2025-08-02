
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, brandsTable, postsTable } from '../db/schema';
import { type GeneratePostContentInput } from '../schema';
import { generatePostContent } from '../handlers/generate_post_content';
import { eq } from 'drizzle-orm';

describe('generatePostContent', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  let userId: number;
  let brandId: number;
  let postId: number;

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
    
    userId = userResult[0].id;

    // Create prerequisite brand
    const brandResult = await db.insert(brandsTable)
      .values({
        user_id: userId,
        name: 'Test Brand',
        description: 'A test brand'
      })
      .returning()
      .execute();
    
    brandId = brandResult[0].id;

    // Create prerequisite post
    const postResult = await db.insert(postsTable)
      .values({
        user_id: userId,
        brand_id: brandId,
        title: 'Test Post',
        context: 'This is a test post about our product launch',
        platform: 'instagram',
        post_type: 'image',
        status: 'draft'
      })
      .returning()
      .execute();
    
    postId = postResult[0].id;
  });

  it('should generate content for a post', async () => {
    const input: GeneratePostContentInput = {
      post_id: postId,
      ai_prompt: 'Create engaging content about our product',
      design_preferences: '{"theme": "modern", "colors": ["blue", "white"]}'
    };

    const result = await generatePostContent(input);

    expect(result.id).toEqual(postId);
    expect(result.status).toEqual('generated');
    expect(result.ai_prompt).toEqual('Create engaging content about our product');
    expect(result.generated_content).toContain('Generated content for: Test Post');
    expect(result.generated_content).toContain('This is a test post about our product launch');
    expect(result.design_data).toEqual('{"theme": "modern", "colors": ["blue", "white"]}');
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update the post in database', async () => {
    const input: GeneratePostContentInput = {
      post_id: postId,
      ai_prompt: 'Generate creative content',
      design_preferences: '{"style": "minimalist"}'
    };

    await generatePostContent(input);

    // Verify the post was updated in the database
    const updatedPosts = await db.select()
      .from(postsTable)
      .where(eq(postsTable.id, postId))
      .execute();

    const updatedPost = updatedPosts[0];
    expect(updatedPost.status).toEqual('generated');
    expect(updatedPost.ai_prompt).toEqual('Generate creative content');
    expect(updatedPost.generated_content).toContain('Generated content for: Test Post');
    expect(updatedPost.design_data).toEqual('{"style": "minimalist"}');
    expect(updatedPost.updated_at).toBeInstanceOf(Date);
  });

  it('should handle optional fields', async () => {
    const input: GeneratePostContentInput = {
      post_id: postId
    };

    const result = await generatePostContent(input);

    expect(result.status).toEqual('generated');
    expect(result.ai_prompt).toBeNull();
    expect(result.design_data).toBeNull();
    expect(result.generated_content).toContain('Generated content for: Test Post');
  });

  it('should throw error for non-existent post', async () => {
    const input: GeneratePostContentInput = {
      post_id: 99999,
      ai_prompt: 'Test prompt'
    };

    expect(generatePostContent(input)).rejects.toThrow(/Post with id 99999 not found/);
  });
});
