
import { db } from '../db';
import { postsTable } from '../db/schema';
import { type CreatePostInput, type Post } from '../schema';

export const createPost = async (input: CreatePostInput): Promise<Post> => {
  try {
    // Insert post record
    const result = await db.insert(postsTable)
      .values({
        user_id: input.user_id,
        brand_id: input.brand_id,
        title: input.title,
        context: input.context,
        platform: input.platform,
        post_type: input.post_type,
        status: 'draft' // Default status for new posts
      })
      .returning()
      .execute();

    const post = result[0];
    return post;
  } catch (error) {
    console.error('Post creation failed:', error);
    throw error;
  }
};
