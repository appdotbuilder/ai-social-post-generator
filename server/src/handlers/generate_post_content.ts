
import { db } from '../db';
import { postsTable } from '../db/schema';
import { type GeneratePostContentInput, type Post } from '../schema';
import { eq } from 'drizzle-orm';

export const generatePostContent = async (input: GeneratePostContentInput): Promise<Post> => {
  try {
    // First, verify the post exists
    const existingPosts = await db.select()
      .from(postsTable)
      .where(eq(postsTable.id, input.post_id))
      .execute();

    if (existingPosts.length === 0) {
      throw new Error(`Post with id ${input.post_id} not found`);
    }

    const existingPost = existingPosts[0];

    // Generate AI content based on the post context and brand
    // This is a simplified implementation - in a real app, this would call an AI service
    const generatedContent = `Generated content for: ${existingPost.title}. Context: ${existingPost.context}`;

    // Update the post with generated content and change status to 'generated'
    const result = await db.update(postsTable)
      .set({
        ai_prompt: input.ai_prompt || null,
        generated_content: generatedContent,
        design_data: input.design_preferences || null,
        status: 'generated',
        updated_at: new Date()
      })
      .where(eq(postsTable.id, input.post_id))
      .returning()
      .execute();

    return result[0];
  } catch (error) {
    console.error('Post content generation failed:', error);
    throw error;
  }
};
