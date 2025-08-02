
import { serial, text, pgTable, timestamp, integer, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const platformEnum = pgEnum('platform', ['instagram', 'linkedin']);
export const postTypeEnum = pgEnum('post_type', ['image', 'carousel']);
export const postStatusEnum = pgEnum('post_status', ['draft', 'generated', 'downloaded']);
export const assetTypeEnum = pgEnum('asset_type', ['image', 'carousel_slide']);

// Users table
export const usersTable = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  password_hash: text('password_hash').notNull(),
  full_name: text('full_name').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Brands table
export const brandsTable = pgTable('brands', {
  id: serial('id').primaryKey(),
  user_id: integer('user_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  primary_color: text('primary_color'),
  secondary_color: text('secondary_color'),
  logo_url: text('logo_url'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Posts table
export const postsTable = pgTable('posts', {
  id: serial('id').primaryKey(),
  user_id: integer('user_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }),
  brand_id: integer('brand_id').notNull().references(() => brandsTable.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  context: text('context').notNull(),
  platform: platformEnum('platform').notNull(),
  post_type: postTypeEnum('post_type').notNull(),
  status: postStatusEnum('status').notNull().default('draft'),
  ai_prompt: text('ai_prompt'),
  generated_content: text('generated_content'),
  design_data: text('design_data'), // JSON string for design configuration
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Post assets table (for storing generated images and carousel slides)
export const postAssetsTable = pgTable('post_assets', {
  id: serial('id').primaryKey(),
  post_id: integer('post_id').notNull().references(() => postsTable.id, { onDelete: 'cascade' }),
  asset_type: assetTypeEnum('asset_type').notNull(),
  file_url: text('file_url').notNull(),
  file_name: text('file_name').notNull(),
  file_size: integer('file_size').notNull(),
  order_index: integer('order_index').notNull().default(0),
  created_at: timestamp('created_at').defaultNow().notNull()
});

// Relations
export const usersRelations = relations(usersTable, ({ many }) => ({
  brands: many(brandsTable),
  posts: many(postsTable)
}));

export const brandsRelations = relations(brandsTable, ({ one, many }) => ({
  user: one(usersTable, {
    fields: [brandsTable.user_id],
    references: [usersTable.id]
  }),
  posts: many(postsTable)
}));

export const postsRelations = relations(postsTable, ({ one, many }) => ({
  user: one(usersTable, {
    fields: [postsTable.user_id],
    references: [usersTable.id]
  }),
  brand: one(brandsTable, {
    fields: [postsTable.brand_id],
    references: [brandsTable.id]
  }),
  assets: many(postAssetsTable)
}));

export const postAssetsRelations = relations(postAssetsTable, ({ one }) => ({
  post: one(postsTable, {
    fields: [postAssetsTable.post_id],
    references: [postsTable.id]
  })
}));

// TypeScript types for the table schemas
export type User = typeof usersTable.$inferSelect;
export type NewUser = typeof usersTable.$inferInsert;
export type Brand = typeof brandsTable.$inferSelect;
export type NewBrand = typeof brandsTable.$inferInsert;
export type Post = typeof postsTable.$inferSelect;
export type NewPost = typeof postsTable.$inferInsert;
export type PostAsset = typeof postAssetsTable.$inferSelect;
export type NewPostAsset = typeof postAssetsTable.$inferInsert;

// Export all tables for proper query building
export const tables = {
  users: usersTable,
  brands: brandsTable,
  posts: postsTable,
  postAssets: postAssetsTable
};
