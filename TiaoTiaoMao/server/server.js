const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// 中间件
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 静态文件服务（PWA前端）
app.use(express.static(path.join(__dirname, '../pwa')));

// 初始化SQLite数据库
const db = new sqlite3.Database('./tiaotiaomao.db', (err) => {
    if (err) {
        console.error('数据库连接失败:', err.message);
    } else {
        console.log('✅ 已连接到SQLite数据库');
        initDatabase();
    }
});

// 创建数据库表并插入初始数据
function initDatabase() {
    db.serialize(() => {
        // 创建产品表
        db.run(`CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            brand TEXT NOT NULL,
            category TEXT NOT NULL,
            price REAL NOT NULL,
            original_price REAL,
            emoji TEXT,
            rating REAL DEFAULT 4.5,
            review_count INTEGER DEFAULT 100,
            tags TEXT,
            features TEXT,
            specs TEXT,
            match_score INTEGER DEFAULT 85,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) {
                console.error('创建产品表失败:', err.message);
            } else {
                console.log('✅ 产品表已就绪');
                // 注意：不在这里插入示例数据，因为我们已经有135条数据
            }
        });

        // 创建用户咨询记录表
        db.run(`CREATE TABLE IF NOT EXISTS consultations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT,
            question TEXT NOT NULL,
            answer TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) {
                console.error('创建咨询表失败:', err.message);
            }
        });
    });
}

// ============================================
// API 端点
// ============================================

// 1. 获取所有产品（支持分类筛选）
app.get('/api/products', (req, res) => {
    const { category, brand, min_price, max_price, sort } = req.query;
    
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category) {
        sql += ' AND category = ?';
        params.push(category);
    }
    if (brand) {
        sql += ' AND brand = ?';
        params.push(brand);
    }
    if (min_price) {
        sql += ' AND price >= ?';
        params.push(min_price);
    }
    if (max_price) {
        sql += ' AND price <= ?';
        params.push(max_price);
    }

    // 排序
    if (sort === 'price_asc') {
        sql += ' ORDER BY price ASC';
    } else if (sort === 'price_desc') {
        sql += ' ORDER BY price DESC';
    } else if (sort === 'rating') {
        sql += ' ORDER BY rating DESC';
    } else if (sort === 'match') {
        sql += ' ORDER BY match_score DESC';
    } else {
        sql += ' ORDER BY id DESC';
    }

    db.all(sql, params, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json({ success: true, count: rows.length, data: rows });
        }
    });
});

// 2. 搜索产品（必须放在 /:id 之前）
app.get('/api/search', (req, res) => {
    const { q } = req.query;
    
    if (!q) {
        return res.status(400).json({ error: '请提供搜索关键词' });
    }

    const sql = `SELECT * FROM products WHERE name LIKE ? OR brand LIKE ? OR tags LIKE ? OR features LIKE ? ORDER BY match_score DESC`;
    const keyword = `%${q}%`;

    db.all(sql, [keyword, keyword, keyword, keyword], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json({ success: true, count: rows.length, data: rows });
        }
    });
});

// 3. 获取热门产品（按销量排序，必须放在 /:id 之前）
app.get('/api/products/hot', (req, res) => {
    const sql = 'SELECT * FROM products ORDER BY sales DESC LIMIT 6';
    
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json({ success: true, data: rows });
        }
    });
});

// 4. 获取高评分产品（必须放在 /:id 之前）
app.get('/api/products/top-rated', (req, res) => {
    const sql = 'SELECT * FROM products WHERE rating >= 4.7 ORDER BY rating DESC LIMIT 6';
    
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json({ success: true, data: rows });
        }
    });
});

// 5. 价格区间统计（必须放在 /:id 之前）
app.get('/api/products/price-range', (req, res) => {
    const sql = `
        SELECT 
            CASE 
                WHEN price < 3000 THEN '3000以下'
                WHEN price >= 3000 AND price < 5000 THEN '3000-5000'
                WHEN price >= 5000 AND price < 8000 THEN '5000-8000'
                ELSE '8000以上'
            END as price_range,
            COUNT(*) as count
        FROM products
        GROUP BY price_range
        ORDER BY MIN(price)
    `;
    
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json({ success: true, data: rows });
        }
    });
});

// 6. 获取单个产品详情【注意：此端点必须放在所有 /api/products/xxx 之后】
app.get('/api/products/:id', (req, res) => {
    const sql = 'SELECT * FROM products WHERE id = ?';
    db.get(sql, [req.params.id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else if (!row) {
            res.status(404).json({ error: '产品不存在' });
        } else {
            res.json({ success: true, data: row });
        }
    });
});

// 7. AI推荐API（核心功能）
app.post('/api/ai/recommend', (req, res) => {
    const { question, budget, category, features } = req.body;
    
    // 记录咨询
    db.run('INSERT INTO consultations (question, answer) VALUES (?, ?)', 
        [question, null], 
        function(err) {
            if (err) {
                console.error('记录咨询失败:', err.message);
            }
        }
    );

    // 构建查询条件
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category) {
        sql += ' AND category = ?';
        params.push(category);
    }

    if (budget) {
        const budgetNum = parseInt(budget);
        if (budgetNum <= 3000) {
            sql += ' AND price <= 3500';
        } else if (budgetNum <= 5000) {
            sql += ' AND price <= 5500';
        } else {
            sql += ' AND price <= 10000';
        }
    }

    sql += ' ORDER BY match_score DESC LIMIT 3';

    db.all(sql, params, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            // 生成AI推荐语
            const recommendations = rows.map((p, index) => {
                const reasons = [
                    `✅ ${p.features ? p.features.split(',')[0] : '质量可靠'}`,
                    `✅ ${p.tags ? p.tags.split(',')[0] : '性价比高'}`,
                    `✅ 用户好评率${p.rating}星`
                ];
                
                return {
                    rank: index + 1,
                    product: p,
                    match_score: p.match_score,
                    reasons: reasons,
                    ai_comment: `这款${p.name}非常适合您的需求。${p.features || '品质优良'}。价格${p.price}元，性价比很高，是${p.category}品类中的热门选择。`
                };
            });

            const answer = `根据您的需求，我为您精选了${recommendations.length}款最适合的产品：\n\n${
                recommendations.map(r => `【第${r.rank}推荐】${r.product.name}\n${r.ai_comment}`).join('\n\n')
            }`;

            // 更新咨询记录
            db.run('UPDATE consultations SET answer = ? WHERE question = ?', [answer, question]);

            res.json({
                success: true,
                data: {
                    question: question,
                    recommendations: recommendations,
                    total_count: rows.length,
                    answer: answer
                }
            });
        }
    });
});

// 8. 产品对比
app.post('/api/products/compare', (req, res) => {
    const { ids } = req.body; // [1, 2, 3]
    
    if (!ids || !Array.isArray(ids) || ids.length < 2) {
        return res.status(400).json({ error: '请提供至少2个产品ID进行对比' });
    }

    const placeholders = ids.map(() => '?').join(',');
    const sql = `SELECT * FROM products WHERE id IN (${placeholders})`;

    db.all(sql, ids, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else if (rows.length < 2) {
            res.status(404).json({ error: '找不到足够的产品进行对比' });
        } else {
            // 生成对比分析
            const analysis = {
                products: rows,
                comparison: {
                    price_range: `${Math.min(...rows.map(p => p.price))} - ${Math.max(...rows.map(p => p.price))}`,
                    rating_winner: rows.reduce((max, p) => p.rating > max.rating ? p : max),
                    best_value: rows.reduce((max, p) => p.match_score > max.match_score ? p : max),
                    features_compare: rows.map(p => ({
                        name: p.name,
                        key_features: p.features ? p.features.split(',') : []
                    }))
                },
                ai_suggestion: `根据对比分析，${rows[0].name}和${rows[1].name}各有优势。如果注重性价比，推荐选择${rows.reduce((max, p) => p.match_score > max.match_score ? p : max).name}。`
            };

            res.json({ success: true, data: analysis });
        }
    });
});

// 9. 获取品牌列表
app.get('/api/brands', (req, res) => {
    const sql = 'SELECT DISTINCT brand, COUNT(*) as count FROM products GROUP BY brand ORDER BY count DESC';
    
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json({ success: true, data: rows });
        }
    });
});

// 10. 获取分类统计
app.get('/api/categories/stats', (req, res) => {
    const sql = 'SELECT category, COUNT(*) as count, AVG(price) as avg_price, MIN(price) as min_price, MAX(price) as max_price FROM products GROUP BY category';
    
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json({ success: true, data: rows });
        }
    });
});

// 11. 用户反馈
app.post('/api/feedback', (req, res) => {
    const { product_id, rating, comment } = req.body;
    
    // 这里可以创建feedbacks表，暂时只返回成功
    res.json({ 
        success: true, 
        message: '感谢您的反馈！我们会持续改进推荐算法。' 
    });
});

// 12. 健康检查
app.get('/api/health', (req, res) => {
    res.json({ 
        success: true, 
        message: '挑挑猫API服务正常运行',
        timestamp: new Date().toISOString(),
        version: '2.0.0'
    });
});

// 12. 用户注册
app.post('/api/users/register', (req, res) => {
    const { username, password, email, phone } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: '用户名和密码不能为空' });
    }
    
    // 检查用户名是否已存在
    db.get('SELECT id FROM users WHERE username = ?', [username], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        if (row) {
            return res.status(409).json({ error: '用户名已存在' });
        }
        
        // 生成密码哈希（实际项目中应使用bcrypt）
        const passwordHash = Buffer.from(password).toString('base64'); // 简化版，实际应使用bcrypt
        
        // 插入用户
        const sql = `INSERT INTO users (username, password_hash, email, phone) VALUES (?, ?, ?, ?)`;
        db.run(sql, [username, passwordHash, email || null, phone || null], function(err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            
            // 生成JWT token（简化版，实际应使用jsonwebtoken）
            const token = Buffer.from(JSON.stringify({ userId: this.lastID, username })).toString('base64');
            
            res.status(201).json({
                success: true,
                message: '注册成功',
                data: {
                    userId: this.lastID,
                    username,
                    token
                }
            });
        });
    });
});

// 13. 用户登录
app.post('/api/users/login', (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: '用户名和密码不能为空' });
    }
    
    // 查找用户
    db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        if (!user) {
            return res.status(401).json({ error: '用户名或密码错误' });
        }
        
        // 验证密码（简化版）
        const passwordHash = Buffer.from(password).toString('base64');
        if (passwordHash !== user.password_hash) {
            return res.status(401).json({ error: '用户名或密码错误' });
        }
        
        // 生成JWT token（简化版）
        const token = Buffer.from(JSON.stringify({ userId: user.id, username: user.username })).toString('base64');
        
        res.json({
            success: true,
            message: '登录成功',
            data: {
                userId: user.id,
                username: user.username,
                token
            }
        });
    });
});

// 14. 获取用户信息（需要认证）
app.get('/api/users/profile', (req, res) => {
    // 简化版：从请求头获取token（实际项目中应验证JWT）
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
        return res.status(401).json({ error: '未提供认证token' });
    }
    
    try {
        const token = authHeader.replace('Bearer ', '');
        const decoded = JSON.parse(Buffer.from(token, 'base64').toString());
        
        db.get('SELECT id, username, email, phone, created_at FROM users WHERE id = ?', [decoded.userId], (err, user) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            
            if (!user) {
                return res.status(404).json({ error: '用户不存在' });
            }
            
            res.json({ success: true, data: user });
        });
    } catch (error) {
        res.status(401).json({ error: '无效的token' });
    }
});

// 12. 用户注册
app.post('/api/users/register', (req, res) => {
    const { username, password, email, phone } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: '用户名和密码不能为空' });
    }
    
    // 检查用户名是否已存在
    db.get('SELECT id FROM users WHERE username = ?', [username], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        if (row) {
            return res.status(409).json({ error: '用户名已存在' });
        }
        
        // 生成密码哈希（实际项目中应使用bcrypt）
        const passwordHash = Buffer.from(password).toString('base64'); // 简化版，实际应使用bcrypt
        
        // 插入用户
        const sql = `INSERT INTO users (username, password_hash, email, phone) VALUES (?, ?, ?, ?)`;
        db.run(sql, [username, passwordHash, email || null, phone || null], function(err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            
            // 生成JWT token（简化版，实际应使用jsonwebtoken）
            const token = Buffer.from(JSON.stringify({ userId: this.lastID, username })).toString('base64');
            
            res.status(201).json({
                success: true,
                message: '注册成功',
                data: {
                    userId: this.lastID,
                    username,
                    token
                }
            });
        });
    });
});

// 13. 用户登录
app.post('/api/users/login', (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: '用户名和密码不能为空' });
    }
    
    // 查找用户
    db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        if (!user) {
            return res.status(401).json({ error: '用户名或密码错误' });
        }
        
        // 验证密码（简化版）
        const passwordHash = Buffer.from(password).toString('base64');
        if (passwordHash !== user.password_hash) {
            return res.status(401).json({ error: '用户名或密码错误' });
        }
        
        // 生成JWT token（简化版）
        const token = Buffer.from(JSON.stringify({ userId: user.id, username: user.username })).toString('base64');
        
        res.json({
            success: true,
            message: '登录成功',
            data: {
                userId: user.id,
                username: user.username,
                token
            }
        });
    });
});

// 14. 获取用户信息（需要认证）
app.get('/api/users/profile', (req, res) => {
    // 简化版：从请求头获取token（实际项目中应验证JWT）
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
        return res.status(401).json({ error: '未提供认证token' });
    }
    
    try {
        const token = authHeader.replace('Bearer ', '');
        const decoded = JSON.parse(Buffer.from(token, 'base64').toString());
        
        db.get('SELECT id, username, email, phone, created_at FROM users WHERE id = ?', [decoded.userId], (err, user) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            
            if (!user) {
                return res.status(404).json({ error: '用户不存在' });
            }
            
            res.json({ success: true, data: user });
        });
    } catch (error) {
        res.status(401).json({ error: '无效的token' });
    }
});

// 错误处理中间件
app.use((err, req, res, next) => {
    console.error('服务器错误:', err.stack);
    res.status(500).json({ 
        success: false, 
        error: '服务器内部错误，请稍后重试' 
    });
});

// 启动服务器
app.listen(PORT, '0.0.0.0', () => {
    console.log('\n🐱 挑挑猫后端API服务器启动成功！v2.0');
    console.log(`📍 本地访问: http://localhost:${PORT}`);
    console.log(`📍 局域网访问: http://${getLocalIP()}:${PORT}`);
    console.log('📋 可用API端点:');
    console.log('   GET  /api/health - 健康检查');
    console.log('   GET  /api/products - 获取产品列表');
    console.log('   GET  /api/products/hot - 热门产品（按销量）');
    console.log('   GET  /api/products/top-rated - 高评分产品');
    console.log('   GET  /api/products/price-range - 价格区间统计');
    console.log('   GET  /api/products/:id - 获取产品详情');
    console.log('   POST /api/ai/recommend - AI推荐');
    console.log('   POST /api/products/compare - 产品对比');
    console.log('   GET  /api/search?q=关键词 - 搜索产品');
    console.log('   GET  /api/brands - 获取品牌列表');
    console.log('   GET  /api/categories/stats - 分类统计');
    console.log('   POST /api/feedback - 用户反馈');
    console.log('   POST /api/users/register - 用户注册');
    console.log('   POST /api/users/login - 用户登录');
    console.log('   GET /api/users/profile - 获取用户信息');
    console.log('\n✨ PWA前端已启用，可直接访问以上地址\n');
});

// 获取本地IP地址
function getLocalIP() {
    const os = require('os');
    const interfaces = os.networkInterfaces();
    for (let devName in interfaces) {
        const iface = interfaces[devName];
        for (let i = 0; i < iface.length; i++) {
            const alias = iface[i];
            if (alias.family === 'IPv4' && alias.address !== '127.0.0.1' && !alias.internal) {
                return alias.address;
            }
        }
    }
    return 'localhost';
}

// 优雅关闭
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('关闭数据库连接失败:', err.message);
        } else {
            console.log('\n✅ 数据库连接已关闭');
        }
        process.exit(0);
    });
});
