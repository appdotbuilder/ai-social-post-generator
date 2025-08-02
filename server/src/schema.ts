
import { z } from 'zod';

// User schema
export const userSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  password_hash: z.string(),
  full_name: z.string(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type User = z.infer<typeof userSchema>;

// Brand schema
export const brandSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  primary_color: z.string().nullable(),
  secondary_color: z.string().nullable(),
  logo_url: z.string().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Brand = z.infer<typeof brandSchema>;

// Post schema
export const postSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  brand_id: z.number(),
  title: z.string(),
  context: z.string(),
  platform: z.enum(['instagram', 'linkedin']),
  post_type: z.enum(['image', 'carousel']),
  status: z.enum(['draft', 'generated', 'downloaded']),
  ai_prompt: z.string().nullable(),
  generated_content: z.string().nullable(),
  design_data: z.string().nullable(), // JSON string for design configuration
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Post = z.infer<typeof postSchema>;

// Post asset schema (for carousel items and generated images)
export const postAssetSchema = z.object({
  id: z.number(),
  post_id: z.number(),
  asset_type: z.enum(['image', 'carousel_slide']),
  file_url: z.string(),
  file_name: z.string(),
  file_size: z.number(),
  order_index: z.number().int(),
  created_at: z.coerce.date()
});

export type PostAsset = z.infer<typeof postAssetSchema>;

// Input schemas for creating entities
export const createUserInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  full_name: z.string().min(1)
});

export type CreateUserInput = z.infer<typeof createUserInputSchema>;

export const createBrandInputSchema = z.object({
  user_id: z.number(),
  name: z.string().min(1),
  description: z.string().nullable().optional(),
  primary_color: z.string().nullable().optional(),
  secondary_color: z.string().nullable().optional(),
  logo_url: z.string().nullable().optional()
});

export type CreateBrandInput = z.infer<typeof createBrandInputSchema>;

export const createPostInputSchema = z.object({
  user_id: z.number(),
  brand_id: z.number(),
  title: z.string().min(1),
  context: z.string().min(1),
  platform: z.enum(['instagram', 'linkedin']),
  post_type: z.enum(['image', 'carousel'])
});

export type CreatePostInput = z.infer<typeof createPostInputSchema>;

export const generatePostContentInputSchema = z.object({
  post_id: z.number(),
  ai_prompt: z.string().optional(),
  design_preferences: z.string().optional() // JSON string for design preferences
});

export type GeneratePostContentInput = z.infer<typeof generatePostContentInputSchema>;

// Update schemas
export const updatePostInputSchema = z.object({
  id: z.number(),
  title: z.string().optional(),
  context: z.string().optional(),
  status: z.enum(['draft', 'generated', 'downloaded']).optional(),
  generated_content: z.string().nullable().optional(),
  design_data: z.string().nullable().optional()
});

export type UpdatePostInput = z.infer<typeof updatePostInputSchema>;

export const updateBrandInputSchema = z.object({
  id: z.number(),
  name: z.string().optional(),
  description: z.string().nullable().optional(),
  primary_color: z.string().nullable().optional(),
  secondary_color: z.string().nullable().optional(),
  logo_url: z.string().nullable().optional()
});

export type UpdateBrandInput = z.infer<typeof updateBrandInputSchema>;

// Query schemas
export const getUserPostsInputSchema = z.object({
  user_id: z.number(),
  status: z.enum(['draft', 'generated', 'downloaded']).optional(),
  platform: z.enum(['instagram', 'linkedin']).optional(),
  limit: z.number().int().positive().optional(),
  offset: z.number().int().nonnegative().optional()
});

export type GetUserPostsInput = z.infer<typeof getUserPostsInputSchema>;

export const getUserBrandsInputSchema = z.object({
  user_id: z.number()
});

export type GetUserBrandsInput = z.infer<typeof getUserBrandsInputSchema>;

export const loginInputSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

export type LoginInput = z.infer<typeof loginInputSchema>;
