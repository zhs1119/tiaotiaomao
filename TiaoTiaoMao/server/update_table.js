const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./tiaotiaomao.db');

console.log('开始修改products表结构...');

// 检查当前表结构
db.all("PRAGMA table_info(products)", (err, columns) => {
  if (err) {
    console.error('查询表结构失败:', err);
    db.close();
    return;
  }

  console.log('当前表结构:');
  columns.forEach(col => {
    console.log(`  ${col.name} (${col.type})`);
  });

  const columnNames = columns.map(c => c.name);
  const alterQueries = [];

  // 检查并添加缺少的字段
  if (!columnNames.includes('sales')) {
    alterQueries.push("ALTER TABLE products ADD COLUMN sales INTEGER DEFAULT 0");
  }
  if (!columnNames.includes('image')) {
    alterQueries.push("ALTER TABLE products ADD COLUMN image TEXT");
  }
  if (!columnNames.includes('description')) {
    alterQueries.push("ALTER TABLE products ADD COLUMN description TEXT");
  }
  if (!columnNames.includes('tags')) {
    alterQueries.push("ALTER TABLE products ADD COLUMN tags TEXT");
  }

  if (alterQueries.length === 0) {
    console.log('✅ 表结构已完整，无需修改');
    db.close();
    return;
  }

  console.log(`需要添加 ${alterQueries.length} 个字段...`);

  // 依次执行ALTER语句
  let completed = 0;
  alterQueries.forEach((query, index) => {
    db.run(query, (err) => {
      if (err) {
        console.error(`执行失败: ${query}`, err);
      } else {
        console.log(`✅ 成功: ${query}`);
      }
      
      completed++;
      if (completed === alterQueries.length) {
        console.log('✅ 表结构修改完成!');
        
        // 验证新结构
        db.all("PRAGMA table_info(products)", (err, newColumns) => {
          if (err) {
            console.error('验证失败:', err);
          } else {
            console.log('新表结构:');
            newColumns.forEach(col => {
              console.log(`  ${col.name} (${col.type})`);
            });
          }
          db.close();
        });
      }
    });
  });
});