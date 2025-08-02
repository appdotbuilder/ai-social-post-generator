
import { db } from '../db';
import { brandsTable } from '../db/schema';
import { type UpdateBrandInput, type Brand } from '../schema';
import { eq } from 'drizzle-orm';

export const updateBrand = async (input: UpdateBrandInput): Promise<Brand> => {
  try {
    // Build update object with only provided fields
    const updateData: Partial<typeof brandsTable.$inferInsert> = {
      updated_at: new Date()
    };

    if (input.name !== undefined) {
      updateData.name = input.name;
    }
    if (input.description !== undefined) {
      updateData.description = input.description;
    }
    if (input.primary_color !== undefined) {
      updateData.primary_color = input.primary_color;
    }
    if (input.secondary_color !== undefined) {
      updateData.secondary_color = input.secondary_color;
    }
    if (input.logo_url !== undefined) {
      updateData.logo_url = input.logo_url;
    }

    // Update brand record
    const result = await db.update(brandsTable)
      .set(updateData)
      .where(eq(brandsTable.id, input.id))
      .returning()
      .execute();

    if (result.length === 0) {
      throw new Error(`Brand with id ${input.id} not found`);
    }

    return result[0];
  } catch (error) {
    console.error('Brand update failed:', error);
    throw error;
  }
};
