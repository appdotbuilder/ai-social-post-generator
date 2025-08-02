
import { db } from '../db';
import { postsTable, postAssetsTable } from '../db/schema';
import { eq } from 'drizzle-orm';

export const downloadPostAssets = async (postId: number): Promise<string[]> => {
  try {
    // First verify the post exists and is in the correct status
    const posts = await db.select()
      .from(postsTable)
      .where(eq(postsTable.id, postId))
      .execute();

    if (posts.length === 0) {
      throw new Error('Post not found');
    }

    const post = posts[0];
    if (post.status !== 'generated') {
      throw new Error('Post must be in generated status to download assets');
    }

    // Get all assets for this post ordered by order_index
    const assets = await db.select()
      .from(postAssetsTable)
      .where(eq(postAssetsTable.post_id, postId))
      .orderBy(postAssetsTable.order_index)
      .execute();

    if (assets.length === 0) {
      throw new Error('No assets found for this post');
    }

    // Update post status to 'downloaded'
    await db.update(postsTable)
      .set({ status: 'downloaded' })
      .where(eq(postsTable.id, postId))
      .execute();

    // Return array of file URLs for download
    return assets.map(asset => asset.file_url);
  } catch (error) {
    console.error('Download post assets failed:', error);
    throw error;
  }
};
