
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { postsTable, usersTable, brandsTable } from '../db/schema';
import { type CreatePostInput } from '../schema';
import { createPost } from '../handlers/create_post';
import { eq } from 'drizzle-orm';

// Test input
const testInput: CreatePostInput = {
  user_id: 1, // Will be created in beforeEach
  brand_id: 1, // Will be created in beforeEach
  title: 'Test Post',
  context: 'This is a test post for our social media campaign',
  platform: 'instagram',
  post_type: 'image'
};

describe('createPost', () => {
  beforeEach(async () => {
    await createDB();
    
    // Create prerequisite user
    await db.insert(usersTable).values({
      email: 'test@example.com',
      password_hash: 'hashed_password',
      full_name: 'Test User'
    }).execute();

    // Create prerequisite brand
    await db.insert(brandsTable).values({
      user_id: 1,
      name: 'Test Brand',
      description: 'A test brand'
    }).execute();
  });
  
  afterEach(resetDB);

  it('should create a post with correct fields', async () => {
    const result = await createPost(testInput);

    // Basic field validation
    expect(result.id).toBeDefined();
    expect(result.user_id).toEqual(1);
    expect(result.brand_id).toEqual(1);
    expect(result.title).toEqual('Test Post');
    expect(result.context).toEqual('This is a test post for our social media campaign');
    expect(result.platform).toEqual('instagram');
    expect(result.post_type).toEqual('image');
    expect(result.status).toEqual('draft');
    expect(result.ai_prompt).toBeNull();
    expect(result.generated_content).toBeNull();
    expect(result.design_data).toBeNull();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save post to database', async () => {
    const result = await createPost(testInput);

    // Query database to verify post was saved
    const posts = await db.select()
      .from(postsTable)
      .where(eq(postsTable.id, result.id))
      .execute();

    expect(posts).toHaveLength(1);
    const savedPost = posts[0];
    expect(savedPost.title).toEqual('Test Post');
    expect(savedPost.context).toEqual('This is a test post for our social media campaign');
    expect(savedPost.platform).toEqual('instagram');
    expect(savedPost.post_type).toEqual('image');
    expect(savedPost.status).toEqual('draft');
    expect(savedPost.user_id).toEqual(1);
    expect(savedPost.brand_id).toEqual(1);
    expect(savedPost.created_at).toBeInstanceOf(Date);
  });

  it('should create posts with different platforms and types', async () => {
    const linkedinInput: CreatePostInput = {
      ...testInput,
      title: 'LinkedIn Post',
      platform: 'linkedin',
      post_type: 'carousel'
    };

    const result = await createPost(linkedinInput);

    expect(result.title).toEqual('LinkedIn Post');
    expect(result.platform).toEqual('linkedin');
    expect(result.post_type).toEqual('carousel');
    expect(result.status).toEqual('draft');
  });

  it('should throw error when referencing non-existent user', async () => {
    const invalidInput: CreatePostInput = {
      ...testInput,
      user_id: 999 // Non-existent user
    };

    expect(createPost(invalidInput)).rejects.toThrow(/violates foreign key constraint/i);
  });

  it('should throw error when referencing non-existent brand', async () => {
    const invalidInput: CreatePostInput = {
      ...testInput,
      brand_id: 999 // Non-existent brand
    };

    expect(createPost(invalidInput)).rejects.toThrow(/violates foreign key constraint/i);
  });
});
