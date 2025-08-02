
import { db } from '../db';
import { postsTable } from '../db/schema';
import { type GetUserPostsInput, type Post } from '../schema';
import { eq, and, type SQL } from 'drizzle-orm';

export const getUserPosts = async (input: GetUserPostsInput): Promise<Post[]> => {
  try {
    // Build conditions array
    const conditions: SQL<unknown>[] = [];

    // Always filter by user_id
    conditions.push(eq(postsTable.user_id, input.user_id));

    // Add optional status filter
    if (input.status) {
      conditions.push(eq(postsTable.status, input.status));
    }

    // Add optional platform filter
    if (input.platform) {
      conditions.push(eq(postsTable.platform, input.platform));
    }

    // Build the final where condition
    const whereCondition = conditions.length === 1 ? conditions[0] : and(...conditions);

    // Build query with all parts at once to avoid type conflicts
    const queryBuilder = db.select().from(postsTable).where(whereCondition);

    // Apply pagination using a separate variable to avoid type conflicts
    const finalQuery = input.limit && input.offset
      ? queryBuilder.limit(input.limit).offset(input.offset)
      : input.limit
        ? queryBuilder.limit(input.limit)
        : input.offset
          ? queryBuilder.offset(input.offset)
          : queryBuilder;

    const results = await finalQuery.execute();

    // Return results as-is since all fields are already the correct types
    return results;
  } catch (error) {
    console.error('Failed to get user posts:', error);
    throw error;
  }
};
