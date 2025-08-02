
import { db } from '../db';
import { postsTable } from '../db/schema';
import { eq } from 'drizzle-orm';

export const deletePost = async (postId: number): Promise<boolean> => {
  try {
    // Delete the post (cascade will handle associated assets)
    const result = await db.delete(postsTable)
      .where(eq(postsTable.id, postId))
      .execute();

    // Return true if a row was deleted, false otherwise
    return (result.rowCount ?? 0) > 0;
  } catch (error) {
    console.error('Post deletion failed:', error);
    throw error;
  }
};
