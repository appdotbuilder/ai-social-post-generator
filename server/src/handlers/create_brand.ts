
import { db } from '../db';
import { brandsTable } from '../db/schema';
import { type CreateBrandInput, type Brand } from '../schema';

export const createBrand = async (input: CreateBrandInput): Promise<Brand> => {
  try {
    // Insert brand record
    const result = await db.insert(brandsTable)
      .values({
        user_id: input.user_id,
        name: input.name,
        description: input.description || null,
        primary_color: input.primary_color || null,
        secondary_color: input.secondary_color || null,
        logo_url: input.logo_url || null
      })
      .returning()
      .execute();

    return result[0];
  } catch (error) {
    console.error('Brand creation failed:', error);
    throw error;
  }
};
