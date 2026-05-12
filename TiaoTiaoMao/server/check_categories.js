const sqlite3 = require('sqlite3');
const db = new sqlite3.Database('./tiaotiaomao.db');

db.all('SELECT DISTINCT category, COUNT(*) as cnt FROM products GROUP BY category', (err, rows) => {
    if (err) {
        console.error('错误:', err.message);
    } else {
        console.log('数据库中的产品分类:');
        rows.forEach(r => {
            console.log(`  ${r.category}: ${r.cnt}个产品`);
        });
    }
    db.close();
});
