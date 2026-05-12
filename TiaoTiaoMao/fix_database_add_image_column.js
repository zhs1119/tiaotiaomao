const db = require('better-sqlite3');
const database = db('C:/Users/KK/WorkBuddy/2026-05-11-task-44/TiaoTiaoMao/server/tiaotiaomao.db');

console.log('🔧 开始修复数据库...\n');

// 1. 检查products表是否有image列
const tableInfo = database.prepare('PRAGMA table_info(products)').all();
const hasImageColumn = tableInfo.some(col => col.name === 'image');

console.log('📋 当前products表结构:');
tableInfo.forEach(col => {
  console.log(`  - ${col.name} (${col.type})`);
});

// 2. 如果没有image列，添加它
if (!hasImageColumn) {
  console.log('\n🔧 添加image列到products表...');
  database.exec('ALTER TABLE products ADD COLUMN image TEXT');
  console.log('✅ image列已添加！\n');
} else {
  console.log('\n✅ image列已存在，无需添加\n');
}

// 3. 为所有产品生成占位符图片URL
const products = database.prepare('SELECT * FROM products').all();
console.log(`📊 共找到 ${products.length} 个产品\n`);

let updateCount = 0;
const stmt = database.prepare('UPDATE products SET image = ? WHERE id = ?');

for (const product of products) {
  // 生成占位符图片URL（使用via.placeholder.com）
  const text = `${product.brand}+${product.name.substring(0, 8)}`.replace(/\s+/g, '+');
  const imageUrl = `https://via.placeholder.com/400x400/0066CC/FFFFFF?text=${text}`;
  
  stmt.run(imageUrl, product.id);
  updateCount++;
  
  if (updateCount % 20 === 0) {
    console.log(`⏳ 已更新 ${updateCount}/${products.length}...`);
  }
}

console.log(`\n✅ 完成！共更新 ${updateCount} 个产品的图片URL\n`);

// 4. 验证
const check = database.prepare('SELECT id, name, image FROM products LIMIT 5').all();
console.log('📋 前5个产品的图片URL:');
check.forEach(p => {
  console.log(`  ${p.id}. ${p.name}: ${p.image.substring(0, 60)}...`);
});

database.close();
console.log('\n🎉 数据库修复完成！');
