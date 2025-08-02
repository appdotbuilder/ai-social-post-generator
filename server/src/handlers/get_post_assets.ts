
import { db } from '../db';
import { postAssetsTable } from '../db/schema';
import { type PostAsset } from '../schema';
import { eq, asc } from 'drizzle-orm';

export const getPostAssets = async (postId: number): Promise<PostAsset[]> => {
  try {
    // Query post assets ordered by their index
    const results = await db.select()
      .from(postAssetsTable)
      .where(eq(postAssetsTable.post_id, postId))
      .orderBy(asc(postAssetsTable.order_index))
      .execute();

    return results;
  } catch (error) {
    console.error('Failed to get post assets:', error);
    throw error;
  }
};
