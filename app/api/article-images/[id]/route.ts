import { handleArticleImageGet } from "../../../../lib/article-images.js";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  return handleArticleImageGet(id);
}
