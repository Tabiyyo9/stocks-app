import { pgTable, text, timestamp, integer, uuid, boolean } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
    id: uuid('id').primaryKey().defaultRandom(),
    email: text('email').unique().notNull(),
    passwordHint: text('password_hint'), // In complete auth, we'd use proper hashes.
    role: text('role').notNull(), // 'admin' | 'cs_user'
    isActive: boolean('is_active').default(true).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const userPlantAccess = pgTable('user_plant_access', {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id).notNull(),
    plant: text('plant').notNull(), // e.g. 'P1', 'P2'
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const materials = pgTable('materials', {
    id: uuid('id').primaryKey().defaultRandom(),
    category: text('category').notNull(),
    line: text('line').notNull(),
    variant: text('variant').notNull(),
    description: text('description').notNull(),
    satuanKemasan: text('satuan_kemasan').notNull(),
    isiKemasan: integer('isi_kemasan').notNull(),
    isActive: boolean('is_active').default(true).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const stocks = pgTable('stocks', {
    id: uuid('id').primaryKey().defaultRandom(),
    materialId: uuid('material_id').references(() => materials.id).notNull(),
    plant: text('plant').notNull(),
    currentQty: integer('current_qty').default(0).notNull(),
    stockProduksi: integer('stock_produksi').notNull(),
    safetyStockPct: integer('safety_stock_pct').default(30).notNull(),
    leadTimeDays: integer('lead_time_days').default(14).notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const transactions = pgTable('transactions', {
    id: uuid('id').primaryKey().defaultRandom(),
    clientTxnId: uuid('client_txn_id').unique().notNull(),
    userId: uuid('user_id').references(() => users.id).notNull(),
    materialId: uuid('material_id').references(() => materials.id).notNull(),
    trxType: text('trx_type').notNull(), // 'withdrawal' | 'restock'
    qtyUsed: integer('qty_used').notNull(), // always a positive number
    shift: text('shift').notNull(),
    offlineTimestamp: timestamp('offline_timestamp').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    // Snapshot data for audit
    materialSnapshot: text('material_snapshot').notNull(),
    plantSnapshot: text('plant_snapshot').notNull(),
    notes: text('notes'),
});

export const restockLogs = pgTable('restock_logs', {
    id: uuid('id').primaryKey().defaultRandom(),
    materialId: uuid('material_id').references(() => materials.id).notNull(),
    userId: uuid('user_id').references(() => users.id).notNull(),
    qtyAdded: integer('qty_added').notNull(),
    poNumber: text('po_number'),
    notes: text('notes'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const auditLogs = pgTable('audit_logs', {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id).notNull(),
    action: text('action').notNull(), // e.g., 'UPDATE_MATERIAL', 'RESTOCK', 'UPDATE_ALERT'
    entityData: text('entity_data').notNull(), // JSON string of the changes or affected entity
    createdAt: timestamp('created_at').defaultNow().notNull(),
});
