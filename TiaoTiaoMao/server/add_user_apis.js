const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'server.js');
let content = fs.readFileSync(filePath, 'utf8');

console.log('🔧 开始添加用户注册/登录API...\n');

// 在"错误处理中间件"之前插入新API端点
const insertPoint = '// 错误处理中间件';
const newAPIs = `// 12. 用户注册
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
        const sql = \`INSERT INTO users (username, password_hash, email, phone) VALUES (?, ?, ?, ?)\`;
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

${insertPoint}`;

if (content.includes(insertPoint)) {
  content = content.replace(insertPoint, newAPIs);
  console.log('✅ 用户注册/登录API添加成功！');
  console.log('   添加端点:');
  console.log('   - POST /api/users/register (用户注册)');
  console.log('   - POST /api/users/login (用户登录)');
  console.log('   - GET /api/users/profile (获取用户信息)');
} else {
  console.log('❌ 未找到插入点');
}

// 更新启动日志中的API列表
const oldAPIList = `    console.log('   POST /api/feedback - 用户反馈');
    console.log('\\n✨ PWA前端已启用，可直接访问以上地址\\n');`;
const newAPIList = `    console.log('   POST /api/feedback - 用户反馈');
    console.log('   POST /api/users/register - 用户注册');
    console.log('   POST /api/users/login - 用户登录');
    console.log('   GET /api/users/profile - 获取用户信息');
    console.log('\\n✨ PWA前端已启用，可直接访问以上地址\\n');`;

if (content.includes(oldAPIList)) {
  content = content.replace(oldAPIList, newAPIList);
  console.log('✅ 启动日志已更新！');
} else {
  console.log('⚠️ 启动日志未找到（可能已更新）');
}

// 写回文件
fs.writeFileSync(filePath, content, 'utf8');
console.log('\n✅ server.js 修改完成！');
console.log('\n📋 修改内容：');
console.log('  1. 添加用户注册API (POST /api/users/register)');
console.log('  2. 添加用户登录API (POST /api/users/login)');
console.log('  3. 添加获取用户信息API (GET /api/users/profile)');
console.log('  4. 简化版认证（实际项目应使用jsonwebtoken和bcrypt）');
console.log('\n💡 下一步：测试用户注册/登录功能');
