
import { db } from '../db';
import { brandsTable } from '../db/schema';
import { type GetUserBrandsInput, type Brand } from '../schema';
import { eq } from 'drizzle-orm';

export const getUserBrands = async (input: GetUserBrandsInput): Promise<Brand[]> => {
  try {
    const results = await db.select()
      .from(brandsTable)
      .where(eq(brandsTable.user_id, input.user_id))
      .execute();

    return results;
  } catch (error) {
    console.error('Failed to get user brands:', error);
    throw error;
  }
};
