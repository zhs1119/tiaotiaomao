const db = require('better-sqlite3');
const database = db('server/tiaotiaomao.db');

// 占位符图片URL（使用产品品牌和名称生成）
function generatePlaceholderImage(product) {
  const { brand, name, category } = product;
  // 使用via.placeholder.com生成带品牌名称的图片
  const text = `${brand}+${name.substring(0, 10)}`.replace(/\s+/g, '+');
  return `https://via.placeholder.com/400x400/0066CC/FFFFFF?text=${text}`;
}

// 为所有产品生成占位符图片
const products = database.prepare('SELECT * FROM products').all();
console.log(`📊 共找到 ${products.length} 个产品\n`);

let updateCount = 0;
const stmt = database.prepare('UPDATE products SET image = ? WHERE id = ?');

for (const product of products) {
  const imageUrl = generatePlaceholderImage(product);
  stmt.run(imageUrl, product.id);
  updateCount++;
  
  if (updateCount % 20 === 0) {
    console.log(`⏳ 已更新 ${updateCount}/${products.length}...`);
  }
}

console.log(`✅ 完成！共更新 ${updateCount} 个产品的图片URL\n`);

// 验证
const check = database.prepare('SELECT id, name, image FROM products LIMIT 5').all();
console.log('📋 前5个产品的图片URL:');
check.forEach(p => {
  console.log(`  ${p.id}. ${p.name}: ${p.image}`);
});

database.close();
