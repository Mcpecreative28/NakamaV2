import { sql } from "drizzle-orm";
import { boolean, check, integer, jsonb, numeric, pgEnum, pgTable, primaryKey, smallint, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["user", "moderator", "admin", "owner"]);
export const userStatusEnum = pgEnum("user_status", ["active", "banned", "deleted"]);
export const titleTypeEnum = pgEnum("title_type", ["anime", "donghua", "manga", "manhwa", "manhua"]);
export const titleStatusEnum = pgEnum("title_status", ["ongoing", "completed", "hiatus"]);
export const reportStatusEnum = pgEnum("report_status", ["open", "resolved", "ignored"]);
export const roomKindEnum = pgEnum("room_kind", ["global", "title", "episode"]);

const createdAt = () => timestamp("created_at", { withTimezone: true }).defaultNow().notNull();

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
  passwordHash: text("password_hash"),
  role: roleEnum("role").default("user").notNull(),
  status: userStatusEnum("status").default("active").notNull(),
  createdAt: createdAt(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true })
});

export const oauthAccounts = pgTable(
  "oauth_accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull()
  },
  (t) => [uniqueIndex("oauth_provider_account_idx").on(t.provider, t.providerAccountId)]
);

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  ua: text("ua"),
  ip: text("ip"),
  createdAt: createdAt(),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  revokedAt: timestamp("revoked_at", { withTimezone: true })
});

export const totpSecrets = pgTable("totp_secrets", {
  userId: uuid("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  secretEncrypted: text("secret_encrypted").notNull(),
  confirmedAt: timestamp("confirmed_at", { withTimezone: true })
});

export const recoveryCodes = pgTable("recovery_codes", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  codeHash: text("code_hash").notNull(),
  usedAt: timestamp("used_at", { withTimezone: true })
});

export const profiles = pgTable("profiles", {
  userId: uuid("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  username: text("username").notNull().unique(),
  displayName: text("display_name").notNull(),
  bio: text("bio"),
  avatarKey: text("avatar_key"),
  bannerKey: text("banner_key"),
  links: jsonb("links").$type<string[]>().default([]).notNull(),
  locale: text("locale").default("id").notNull(),
  theme: text("theme").default("dark").notNull(),
  prefs: jsonb("prefs").$type<Record<string, unknown>>().default({}).notNull(),
  usernameChangedAt: timestamp("username_changed_at", { withTimezone: true }),
  displayNameChangedAt: timestamp("display_name_changed_at", { withTimezone: true })
});

export const titles = pgTable("titles", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  type: titleTypeEnum("type").notNull(),
  status: titleStatusEnum("status").notNull(),
  title: text("title").notNull(),
  altTitles: text("alt_titles").array().default([]).notNull(),
  synopsis: text("synopsis").default("").notNull(),
  coverKey: text("cover_key"),
  backdropKey: text("backdrop_key"),
  year: integer("year"),
  genres: text("genres").array().default([]).notNull(),
  ratingAvg: numeric("rating_avg", { precision: 3, scale: 2 }).default("0").notNull(),
  ratingCount: integer("rating_count").default(0).notNull(),
  popularity: integer("popularity").default(0).notNull(),
  featured: boolean("featured").default(false).notNull(),
  published: boolean("published").default(true).notNull(),
  createdAt: createdAt()
});

export const titleSources = pgTable(
  "title_sources",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    titleId: uuid("title_id").notNull().references(() => titles.id, { onDelete: "cascade" }),
    sourceId: text("source_id").notNull(),
    externalId: text("external_id").notNull(),
    language: text("language").default("id").notNull(),
    lastSyncedAt: timestamp("last_synced_at", { withTimezone: true })
  },
  (t) => [uniqueIndex("title_source_external_idx").on(t.sourceId, t.externalId)]
);

export const chapters = pgTable("chapters", {
  id: uuid("id").primaryKey().defaultRandom(),
  titleId: uuid("title_id").notNull().references(() => titles.id, { onDelete: "cascade" }),
  sourceId: text("source_id"),
  externalId: text("external_id"),
  number: numeric("number", { precision: 8, scale: 2 }).notNull(),
  title: text("title"),
  releasedAt: timestamp("released_at", { withTimezone: true }),
  pages: jsonb("pages").$type<string[]>(),
  durationSec: integer("duration_sec"),
  thumbnailKey: text("thumbnail_key")
});

export const streams = pgTable("streams", {
  id: uuid("id").primaryKey().defaultRandom(),
  chapterId: uuid("chapter_id").notNull().references(() => chapters.id, { onDelete: "cascade" }),
  provider: text("provider").notNull(),
  quality: text("quality"),
  urlEncrypted: text("url_encrypted").notNull(),
  headersEncrypted: text("headers_encrypted"),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  extractedAt: createdAt()
});

export const ratings = pgTable(
  "ratings",
  {
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    titleId: uuid("title_id").notNull().references(() => titles.id, { onDelete: "cascade" }),
    score: smallint("score").notNull(),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
  },
  (t) => [primaryKey({ columns: [t.userId, t.titleId] }), check("ratings_score_check", sql`${t.score} between 1 and 10`)]
);

export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    titleId: uuid("title_id").notNull().references(() => titles.id, { onDelete: "cascade" }),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    spoiler: boolean("spoiler").default(false).notNull(),
    helpfulCount: integer("helpful_count").default(0).notNull(),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
  },
  (t) => [uniqueIndex("reviews_user_title_idx").on(t.userId, t.titleId)]
);

export const comments = pgTable("comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  titleId: uuid("title_id").references(() => titles.id, { onDelete: "cascade" }),
  chapterId: uuid("chapter_id").references(() => chapters.id, { onDelete: "cascade" }),
  parentId: uuid("parent_id"),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  editedAt: timestamp("edited_at", { withTimezone: true }),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdAt: createdAt()
});

export const bookmarks = pgTable(
  "bookmarks",
  {
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    titleId: uuid("title_id").notNull().references(() => titles.id, { onDelete: "cascade" }),
    createdAt: createdAt()
  },
  (t) => [primaryKey({ columns: [t.userId, t.titleId] })]
);

export const progress = pgTable(
  "progress",
  {
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    titleId: uuid("title_id").notNull().references(() => titles.id, { onDelete: "cascade" }),
    chapterId: uuid("chapter_id").references(() => chapters.id, { onDelete: "set null" }),
    positionSec: integer("position_sec").default(0).notNull(),
    page: integer("page"),
    completed: boolean("completed").default(false).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
  },
  (t) => [primaryKey({ columns: [t.userId, t.titleId] })]
);

export const rooms = pgTable("rooms", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  kind: roomKindEnum("kind").default("global").notNull(),
  titleId: uuid("title_id").references(() => titles.id, { onDelete: "cascade" }),
  slowModeSec: integer("slow_mode_sec").default(0).notNull(),
  readOnly: boolean("read_only").default(false).notNull()
});

export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  roomId: uuid("room_id").notNull().references(() => rooms.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  replyToId: uuid("reply_to_id"),
  editedAt: timestamp("edited_at", { withTimezone: true }),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdAt: createdAt()
});

export const reactions = pgTable(
  "reactions",
  {
    messageId: uuid("message_id").notNull().references(() => messages.id, { onDelete: "cascade" }),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    emoji: text("emoji").notNull()
  },
  (t) => [primaryKey({ columns: [t.messageId, t.userId, t.emoji] })]
);

export const reports = pgTable("reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  reporterId: uuid("reporter_id").references(() => users.id, { onDelete: "set null" }),
  targetType: text("target_type").notNull(),
  targetId: text("target_id").notNull(),
  reason: text("reason").notNull(),
  status: reportStatusEnum("status").default("open").notNull(),
  resolvedBy: uuid("resolved_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt()
});

export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(),
  payload: jsonb("payload").$type<Record<string, unknown>>().default({}).notNull(),
  readAt: timestamp("read_at", { withTimezone: true }),
  createdAt: createdAt()
});

export const auditLog = pgTable("audit_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  targetType: text("target_type"),
  targetId: text("target_id"),
  ip: text("ip"),
  ua: text("ua"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}).notNull(),
  createdAt: createdAt()
});

export const sourceHealth = pgTable(
  "source_health",
  {
    sourceId: text("source_id").notNull(),
    checkedAt: timestamp("checked_at", { withTimezone: true }).defaultNow().notNull(),
    ok: boolean("ok").notNull(),
    latencyMs: integer("latency_ms"),
    error: text("error")
  },
  (t) => [primaryKey({ columns: [t.sourceId, t.checkedAt] })]
);

export const featureFlags = pgTable("feature_flags", {
  key: text("key").primaryKey(),
  enabled: boolean("enabled").default(false).notNull(),
  payload: jsonb("payload").$type<Record<string, unknown>>().default({}).notNull()
});
