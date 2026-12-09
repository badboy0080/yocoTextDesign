import { handleArticleImagePost } from "../../../lib/article-images.js";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handleArticleImagePost(request);
}
