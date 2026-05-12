const db = require('better-sqlite3');
const database = db('C:/Users/KK/WorkBuddy/2026-05-11-task-44/TiaoTiaoMao/server/tiaotiaomao.db');

console.log('🔧 开始添加用户表...\n');

// 1. 创建users表
const createUsersTable = `
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    avatar TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`;

try {
  database.exec(createUsersTable);
  console.log('✅ users表创建成功！');
} catch (error) {
  if (error.message.includes('already exists')) {
    console.log('⚠️ users表已存在');
  } else {
    console.error('❌ 创建users表失败:', error.message);
  }
}

// 2. 创建favorites表（收藏功能）
const createFavoritesTable = `
  CREATE TABLE IF NOT EXISTS favorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  )
`;

try {
  database.exec(createFavoritesTable);
  console.log('✅ favorites表创建成功！');
} catch (error) {
  if (error.message.includes('already exists')) {
    console.log('⚠️ favorites表已存在');
  } else {
    console.error('❌ 创建favorites表失败:', error.message);
  }
}

// 3. 验证表结构
console.log('\n📋 数据库表结构:');
const tables = database.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
tables.forEach(table => {
  const tableName = table.name;
  const columns = database.prepare(`PRAGMA table_info(${tableName})`).all();
  console.log(`\n  ${tableName}表:`);
  columns.forEach(col => {
    console.log(`    - ${col.name} (${col.type})`);
  });
});

database.close();
console.log('\n🎉 数据库更新完成！');
