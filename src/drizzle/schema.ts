import { relations } from "drizzle-orm";
import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  varchar,
  boolean,
  decimal,
  customType,
  pgEnum,
  primaryKey,
} from "drizzle-orm/pg-core";


export const roleEnum = pgEnum("role_enum", [
  "ADMIN",
  "DEVELOPER",
  "TESTER",
]);

export const bugStatusEnum = pgEnum("bug_status_enum", [
  "OPEN",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
  "REOPENED",
]);

export const priorityEnum = pgEnum("priority_enum", [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
]);

export const activityEnum = pgEnum("activity_enum", [
  "STATUS_CHANGED",
  "ASSIGNED",
  "PRIORITY_CHANGED",
  "CREATED",
  "UPDATED",
]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),

  name: text("name").notNull(),

  email: varchar("email", { length: 255 })
    .notNull()
    .unique(),

  password: text("password").notNull(),

  role: roleEnum("role").default("TESTER").notNull(),

  is_active: boolean("is_active").default(true).notNull(),

  created_at: timestamp("created_at", { mode: "date" })
    .defaultNow()
    .notNull(),

  updated_at: timestamp("updated_at", { mode: "date" })
    .defaultNow()
    .notNull(),
});


export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),

  name: text("name").notNull(),

  description: text("description").default(""),

  created_by: integer("created_by")
    .references(() => users.id, { onDelete: "restrict" })
    .notNull(),

  created_at: timestamp("created_at", { mode: "date" })
    .defaultNow()
    .notNull(),

  updated_at: timestamp("updated_at", { mode: "date" })
    .defaultNow()
    .notNull(),
});


export const project_members = pgTable(
  "project_members",
  {
    project_id: integer("project_id")
      .references(() => projects.id, { onDelete: "cascade" })
      .notNull(),

    user_id: integer("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),

    added_at: timestamp("added_at", { mode: "date" })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.project_id, table.user_id] }),
  })
);



export const bugs = pgTable("bugs", {
  id: serial("id").primaryKey(),

  title: text("title").notNull(),

  description: text("description").notNull(),

  status: bugStatusEnum("status")
    .default("OPEN")
    .notNull(),

  priority: priorityEnum("priority")
    .default("MEDIUM")
    .notNull(),

  project_id: integer("project_id")
    .references(() => projects.id, { onDelete: "cascade" })
    .notNull(),

  reported_by: integer("reported_by")
    .references(() => users.id, { onDelete: "restrict" })
    .notNull(),

  assigned_to: integer("assigned_to")
    .references(() => users.id, { onDelete: "set null" }),

  due_date: timestamp("due_date", { mode: "date" }),

  created_at: timestamp("created_at", { mode: "date" })
    .defaultNow()
    .notNull(),

  updated_at: timestamp("updated_at", { mode: "date" })
    .defaultNow()
    .notNull(),
});



export const bug_comments = pgTable("bug_comments", {
  id: serial("id").primaryKey(),

  bug_id: integer("bug_id")
    .references(() => bugs.id, { onDelete: "cascade" })
    .notNull(),

  user_id: integer("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),

  comment: text("comment").notNull(),

  created_at: timestamp("created_at", { mode: "date" })
    .defaultNow()
    .notNull(),
});


export const bug_activity = pgTable("bug_activity", {
  id: serial("id").primaryKey(),

  bug_id: integer("bug_id")
    .references(() => bugs.id, { onDelete: "cascade" })
    .notNull(),

  action: activityEnum("action").notNull(),

  old_value: text("old_value"),
  new_value: text("new_value"),

  changed_by: integer("changed_by")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),

  created_at: timestamp("created_at", { mode: "date" })
    .defaultNow()
    .notNull(),
});




export const userRelations = relations(users, ({ many }) => ({
  projectsCreated: many(projects),
  reportedBugs: many(bugs, { relationName: "reporter" }),
  assignedBugs: many(bugs, { relationName: "assignee" }),
  comments: many(bug_comments),
  activities: many(bug_activity),
}));

export const projectRelations = relations(projects, ({ one, many }) => ({
  creator: one(users, {
    fields: [projects.created_by],
    references: [users.id],
  }),
  bugs: many(bugs),
  members: many(project_members),
}));

export const bugRelations = relations(bugs, ({ one, many }) => ({
  project: one(projects, {
    fields: [bugs.project_id],
    references: [projects.id],
  }),
  reporter: one(users, {
    fields: [bugs.reported_by],
    references: [users.id],
    relationName: "reporter",
  }),
  assignee: one(users, {
    fields: [bugs.assigned_to],
    references: [users.id],
    relationName: "assignee",
  }),
  comments: many(bug_comments),
  activities: many(bug_activity),
}));