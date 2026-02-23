import { eq } from "drizzle-orm";
import db from "../drizzle/db";
import {
  bug_comments,
  bugs,
  type TBugCommentInsert,
  type TBugCommentSelect,
} from "../types/types";
import { logBugActivityService } from "../bug_activity/activity.service";

type CommentWithRelations = TBugCommentSelect;

//
// 🔹 Create Comment
//
export const createCommentService = async (
  comment: TBugCommentInsert,
  userId: number
): Promise<TBugCommentSelect> => {
  try {
    // 🔹 Ensure bug exists
    const existingBug = await db.query.bugs.findFirst({
      where: eq(bugs.id, comment.bug_id),
    });

    if (!existingBug) {
      throw new Error("Bug not found");
    }

    // 🔹 Create comment
    const result = await db
      .insert(bug_comments)
      .values({
        ...comment,
        user_id: userId,
      })
      .returning();

    if (!result.length) {
      throw new Error("Comment creation failed");
    }

    const createdComment = result[0];

    // 🔹 Log activity (Comment Added)
    await logBugActivityService({
      bug_id: comment.bug_id,
      action: "UPDATED", // using your activityEnum
      old_value: null,
      new_value: "Comment added",
      changed_by: userId,
    });

    return createdComment;
  } catch (error) {
    console.error("Error creating comment:", error);
    throw new Error("Unable to create comment");
  }
};


//
// 🔹 Get Comments By Bug ID
//
export const getCommentsByBugService = async (
  bugId: number
): Promise<CommentWithRelations[]> => {
  try {
    const result = await db.query.bug_comments.findMany({
      where: eq(bug_comments.bug_id, bugId),
      with: {
        user: {
          columns: { password: false },
        },
      },
    });

    return result as CommentWithRelations[];
  } catch (error) {
    console.error("Error fetching comments:", error);
    throw new Error("Unable to fetch comments");
  }
};

//
// 🔹 Delete Comment
//
export const deleteCommentService = async (
  commentId: number
): Promise<boolean> => {
  try {
    const result = await db
      .delete(bug_comments)
      .where(eq(bug_comments.id, commentId))
      .returning();

    return result.length > 0;
  } catch (error) {
    console.error("Error deleting comment:", error);
    throw new Error("Unable to delete comment");
  }
};