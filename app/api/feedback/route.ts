import { handleFeedbackPost } from "../../../lib/feedback-store.js";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handleFeedbackPost(request);
}
