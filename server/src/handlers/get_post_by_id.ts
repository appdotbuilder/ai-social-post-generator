
import { db } from '../db';
import { postsTable, brandsTable, usersTable } from '../db/schema';
import { type Post } from '../schema';
import { eq } from 'drizzle-orm';

export const getPostById = async (postId: number): Promise<Post | null> => {
  try {
    const results = await db.select()
      .from(postsTable)
      .innerJoin(brandsTable, eq(postsTable.brand_id, brandsTable.id))
      .innerJoin(usersTable, eq(postsTable.user_id, usersTable.id))
      .where(eq(postsTable.id, postId))
      .execute();

    if (results.length === 0) {
      return null;
    }

    const result = results[0];
    return {
      id: result.posts.id,
      user_id: result.posts.user_id,
      brand_id: result.posts.brand_id,
      title: result.posts.title,
      context: result.posts.context,
      platform: result.posts.platform,
      post_type: result.posts.post_type,
      status: result.posts.status,
      ai_prompt: result.posts.ai_prompt,
      generated_content: result.posts.generated_content,
      design_data: result.posts.design_data,
      created_at: result.posts.created_at,
      updated_at: result.posts.updated_at
    };
  } catch (error) {
    console.error('Failed to get post by ID:', error);
    throw error;
  }
};
