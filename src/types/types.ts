// ==============================
// USERS

import { users, projects, project_members, bugs, bug_comments, bug_activity } from "../drizzle/schema";

// ==============================
export type TUserInsert = typeof users.$inferInsert;
export type TUserSelect = typeof users.$inferSelect;

// ==============================
// PROJECTS
// ==============================
export type TProjectInsert = typeof projects.$inferInsert;
export type TProjectSelect = typeof projects.$inferSelect;

// ==============================
// PROJECT MEMBERS (Join Table)
// ==============================
export type TProjectMemberInsert = typeof project_members.$inferInsert;
export type TProjectMemberSelect = typeof project_members.$inferSelect;

// ==============================
// BUGS
// ==============================
export type TBugInsert = typeof bugs.$inferInsert;
export type TBugSelect = typeof bugs.$inferSelect;

// ==============================
// BUG COMMENTS
// ==============================
export type TBugCommentInsert = typeof bug_comments.$inferInsert;
export type TBugCommentSelect = typeof bug_comments.$inferSelect;

// ==============================
// BUG ACTIVITY (Audit Log)
// ==============================
export type TBugActivityInsert = typeof bug_activity.$inferInsert;
export type TBugActivitySelect = typeof bug_activity.$inferSelect;

export { users, project_members, projects, bugs, bug_activity, bug_comments };
