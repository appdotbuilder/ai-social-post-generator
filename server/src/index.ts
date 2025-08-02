
import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';
import { z } from 'zod';

// Import schemas
import {
  createUserInputSchema,
  loginInputSchema,
  createBrandInputSchema,
  getUserBrandsInputSchema,
  updateBrandInputSchema,
  createPostInputSchema,
  getUserPostsInputSchema,
  generatePostContentInputSchema,
  updatePostInputSchema
} from './schema';

// Import handlers
import { createUser } from './handlers/create_user';
import { loginUser } from './handlers/login_user';
import { createBrand } from './handlers/create_brand';
import { getUserBrands } from './handlers/get_user_brands';
import { updateBrand } from './handlers/update_brand';
import { createPost } from './handlers/create_post';
import { getUserPosts } from './handlers/get_user_posts';
import { getPostById } from './handlers/get_post_by_id';
import { generatePostContent } from './handlers/generate_post_content';
import { updatePost } from './handlers/update_post';
import { deletePost } from './handlers/delete_post';
import { getPostAssets } from './handlers/get_post_assets';
import { downloadPostAssets } from './handlers/download_post_assets';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // User authentication routes
  createUser: publicProcedure
    .input(createUserInputSchema)
    .mutation(({ input }) => createUser(input)),

  loginUser: publicProcedure
    .input(loginInputSchema)
    .mutation(({ input }) => loginUser(input)),

  // Brand management routes
  createBrand: publicProcedure
    .input(createBrandInputSchema)
    .mutation(({ input }) => createBrand(input)),

  getUserBrands: publicProcedure
    .input(getUserBrandsInputSchema)
    .query(({ input }) => getUserBrands(input)),

  updateBrand: publicProcedure
    .input(updateBrandInputSchema)
    .mutation(({ input }) => updateBrand(input)),

  // Post management routes
  createPost: publicProcedure
    .input(createPostInputSchema)
    .mutation(({ input }) => createPost(input)),

  getUserPosts: publicProcedure
    .input(getUserPostsInputSchema)
    .query(({ input }) => getUserPosts(input)),

  getPostById: publicProcedure
    .input(z.object({ postId: z.number() }))
    .query(({ input }) => getPostById(input.postId)),

  generatePostContent: publicProcedure
    .input(generatePostContentInputSchema)
    .mutation(({ input }) => generatePostContent(input)),

  updatePost: publicProcedure
    .input(updatePostInputSchema)
    .mutation(({ input }) => updatePost(input)),

  deletePost: publicProcedure
    .input(z.object({ postId: z.number() }))
    .mutation(({ input }) => deletePost(input.postId)),

  // Asset management routes
  getPostAssets: publicProcedure
    .input(z.object({ postId: z.number() }))
    .query(({ input }) => getPostAssets(input.postId)),

  downloadPostAssets: publicProcedure
    .input(z.object({ postId: z.number() }))
    .mutation(({ input }) => downloadPostAssets(input.postId)),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`TRPC server listening at port: ${port}`);
}

start();
