import { eq } from "drizzle-orm";
import db from "../drizzle/db";
import {
    bug_activity,
  bugs,
  type TBugInsert,
  type TBugSelect,
} from "../types/types";
import { logBugActivityService } from "../bug_activity/activity.service";

type BugWithRelations = TBugSelect;

//
// 🔹 Create Bug
//
export const createBugService = async (
  bug: TBugInsert,
  reporterId: number
): Promise<TBugSelect> => {
  try {
    const result = await db
      .insert(bugs)
      .values({
        ...bug,
        reported_by: reporterId,
      })
      .returning();

    if (!result.length) {
      throw new Error("Bug creation failed");
    }

    const createdBug = result[0];

    // 🔹 Log CREATED activity
    await logBugActivityService({
      bug_id: createdBug.id,
      action: "CREATED",
      old_value: null,
      new_value: "Bug created",
      changed_by: reporterId,
    });

    return createdBug;
  } catch (error) {
    console.error("Error creating bug:", error);
    throw new Error("Unable to create bug");
  }
};

//
// 🔹 Get All Bugs
//
export const getBugsService = async (): Promise<BugWithRelations[]> => {
  try {
    const result = await db.query.bugs.findMany({
      with: {
        project: true,
        reporter: { columns: { password: false } },
        assignee: { columns: { password: false } },
        comments: true,
        activities: true,
      },
    });

    return result as BugWithRelations[];
  } catch (error) {
    console.error("Error fetching bugs:", error);
    throw new Error("Unable to fetch bugs");
  }
};

//
// 🔹 Get Bug By ID
//
export const getBugByIdService = async (
  bugId: number
): Promise<BugWithRelations | null> => {
  try {
    const result = await db.query.bugs.findFirst({
      where: eq(bugs.id, bugId),
      with: {
        project: true,
        reporter: { columns: { password: false } },
        assignee: { columns: { password: false } },
        comments: true,
        activities: true,
      },
    });

    return result as BugWithRelations | null;
  } catch (error) {
    console.error("Error fetching bug:", error);
    throw new Error("Unable to fetch bug");
  }
};

//
// 🔹 Update Bug
//
export const updateBugService = async (
  bugId: number,
  updates: Partial<TBugInsert>,
  userId: number
): Promise<string> => {
  try {
    await db.transaction(async (tx) => {

      // 🔹 Get existing bug
      const existingBug = await tx.query.bugs.findFirst({
        where: eq(bugs.id, bugId),
      });

      if (!existingBug) {
        throw new Error("Bug not found");
      }

      // 🔹 Update bug
      const result = await tx
        .update(bugs)
        .set({
          ...updates,
          updated_at: new Date(),
        })
        .where(eq(bugs.id, bugId))
        .returning();

      if (!result.length) {
        throw new Error("Bug update failed");
      }

      // 🔥 Activity Logging Inside SAME transaction

      // Status changed
      if (
        updates.status &&
        updates.status !== existingBug.status
      ) {
        await tx.insert(bug_activity).values({
          bug_id: bugId,
          action: "STATUS_CHANGED",
          old_value: existingBug.status,
          new_value: updates.status,
          changed_by: userId,
        });
      }

      // Priority changed
      if (
        updates.priority &&
        updates.priority !== existingBug.priority
      ) {
        await tx.insert(bug_activity).values({
          bug_id: bugId,
          action: "PRIORITY_CHANGED",
          old_value: existingBug.priority,
          new_value: updates.priority,
          changed_by: userId,
        });
      }

      // Assignee changed
      if (
        updates.assigned_to !== undefined &&
        updates.assigned_to !== existingBug.assigned_to
      ) {
        await tx.insert(bug_activity).values({
          bug_id: bugId,
          action: "ASSIGNED",
          old_value: existingBug.assigned_to?.toString() ?? null,
          new_value: updates.assigned_to?.toString() ?? null,
          changed_by: userId,
        });
      }

      // Generic update
      if (
        !updates.status &&
        !updates.priority &&
        updates.assigned_to === undefined
      ) {
        await tx.insert(bug_activity).values({
          bug_id: bugId,
          action: "UPDATED",
          old_value: null,
          new_value: "Bug details updated",
          changed_by: userId,
        });
      }
    });

    return "Bug updated successfully";

  } catch (error) {
    console.error("Error updating bug:", error);
    throw new Error("Unable to update bug");
  }
};

//
// 🔹 Delete Bug
//
export const deleteBugService = async (
  bugId: number
): Promise<boolean> => {
  try {
    const result = await db
      .delete(bugs)
      .where(eq(bugs.id, bugId))
      .returning();

    return result.length > 0;
  } catch (error) {
    console.error("Error deleting bug:", error);
    throw new Error("Unable to delete bug");
  }
};