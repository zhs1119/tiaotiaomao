const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./tiaotiaomao.db');

console.log('正在查询数据库...\n');

// 查询产品总数
db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
  if (err) {
    console.error('查询失败:', err.message);
  } else {
    console.log(`✅ 数据库中共有 ${row.count} 条产品数据`);
    
    if (row.count > 0) {
      // 查询前3条数据
      db.all('SELECT id, name, brand, category, price, sales FROM products LIMIT 3', (err, rows) => {
        if (err) {
          console.error('查询失败:', err.message);
        } else {
          console.log('\n前3条产品数据:');
          rows.forEach(r => {
            console.log(`  ID${r.id}: ${r.name} (${r.brand} ${r.category}) - ¥${r.price} [销量${r.sales}]`);
          });
          
          // 查询电视品类
          db.all('SELECT COUNT(*) as count FROM products WHERE category = ?', ['电视'], (err, row2) => {
            if (err) {
              console.error('查询失败:', err.message);
            } else {
              console.log(`\n电视品类共有 ${row2[0].count} 款`);
            }
            db.close();
          });
        }
      });
    } else {
      db.close();
    }
  }
});
