
import { db } from '../db';
import { postsTable } from '../db/schema';
import { type UpdatePostInput, type Post } from '../schema';
import { eq } from 'drizzle-orm';

export const updatePost = async (input: UpdatePostInput): Promise<Post> => {
  try {
    // Build update object with only provided fields
    const updateData: Partial<typeof postsTable.$inferInsert> = {
      updated_at: new Date()
    };

    if (input.title !== undefined) {
      updateData.title = input.title;
    }

    if (input.context !== undefined) {
      updateData.context = input.context;
    }

    if (input.status !== undefined) {
      updateData.status = input.status;
    }

    if (input.generated_content !== undefined) {
      updateData.generated_content = input.generated_content;
    }

    if (input.design_data !== undefined) {
      updateData.design_data = input.design_data;
    }

    // Update the post
    const result = await db.update(postsTable)
      .set(updateData)
      .where(eq(postsTable.id, input.id))
      .returning()
      .execute();

    if (result.length === 0) {
      throw new Error(`Post with id ${input.id} not found`);
    }

    return result[0];
  } catch (error) {
    console.error('Post update failed:', error);
    throw error;
  }
};
