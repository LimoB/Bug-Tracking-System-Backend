import { eq, desc } from "drizzle-orm";
import db from "../drizzle/db";
import {
  bug_activity,
  bugs,
  type TBugActivityInsert,
  type TBugActivitySelect,
} from "../types/types";

type ActivityWithRelations = TBugActivitySelect;

//
// 🔹 Log Activity (Reusable)
//
export const logBugActivityService = async (
  activity: TBugActivityInsert
): Promise<TBugActivitySelect> => {
  try {
    const result = await db
      .insert(bug_activity)
      .values(activity)
      .returning();

    if (!result.length) {
      throw new Error("Activity log failed");
    }

    return result[0];
  } catch (error) {
    console.error("Error logging activity:", error);
    throw new Error("Unable to log activity");
  }
};

//
// 🔹 Get Activity By Bug ID
//
export const getBugActivityService = async (
  bugId: number
): Promise<ActivityWithRelations[]> => {
  try {
    const result = await db.query.bug_activity.findMany({
      where: eq(bug_activity.bug_id, bugId),
      with: {
        changed_by: {
          columns: { password: false },
        },
      },
      orderBy: (bug_activity, { desc }) => [
        desc(bug_activity.created_at),
      ],
    });

    return result as ActivityWithRelations[];
  } catch (error) {
    console.error("Error fetching activity:", error);
    throw new Error("Unable to fetch activity logs");
  }
};