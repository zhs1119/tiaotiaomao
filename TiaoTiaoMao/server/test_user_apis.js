const http = require('http');

const API_BASE = 'http://localhost:3000';
let passed = 0;
let failed = 0;

function request(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });
    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

async function test(name, fn) {
  process.stdout.write(`  ⏳ ${name}... `);
  try {
    const result = await fn();
    passed++;
    console.log(`✅ PASS`);
    return result;
  } catch (error) {
    failed++;
    console.log(`❌ FAIL: ${error.message}`);
    return null;
  }
}

(async () => {
  console.log('\n' + '='.repeat(60));
  console.log('🧪 用户系统API测试');
  console.log('='.repeat(60) + '\n');

  // 1. 用户注册
  const registerResult = await test('用户注册 (POST /api/users/register)', async () => {
    const postData = JSON.stringify({
      username: 'testuser',
      password: '123456',
      email: 'test@example.com',
      phone: '13800138000'
    });
    
    const res = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/users/register',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, postData);
    
    if (res.status !== 201) throw new Error(`状态码: ${res.status}`);
    if (!res.data.success) throw new Error('注册失败');
    console.log(`    Token: ${res.data.data.token.substring(0, 20)}...`);
    return res.data;
  });

  // 2. 用户登录
  const loginResult = await test('用户登录 (POST /api/users/login)', async () => {
    const postData = JSON.stringify({
      username: 'testuser',
      password: '123456'
    });
    
    const res = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/users/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, postData);
    
    if (res.status !== 200) throw new Error(`状态码: ${res.status}`);
    if (!res.data.success) throw new Error('登录失败');
    console.log(`    Token: ${res.data.data.token.substring(0, 20)}...`);
    return res.data;
  });

  // 3. 获取用户信息
  if (loginResult && loginResult.data && loginResult.data.data) {
    await test('获取用户信息 (GET /api/users/profile)', async () => {
      const token = loginResult.data.data.token;
      
      const res = await request({
        hostname: 'localhost',
        port: 3000,
        path: '/api/users/profile',
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (res.status !== 200) throw new Error(`状态码: ${res.status}`);
      if (!res.data.success) throw new Error('获取用户信息失败');
      console.log(`    用户名: ${res.data.data.username}`);
      return res.data;
    });
  }

  // 输出报告
  console.log('\n' + '='.repeat(60));
  console.log('📊 测试报告');
  console.log('='.repeat(60));
  console.log(`总测试: ${passed + failed}`);
  console.log(`通过: ${passed}`);
  console.log(`失败: ${failed}`);
  console.log(`通过率: ${(passed / (passed + failed) * 100).toFixed(1)}%`);
  console.log('='.repeat(60) + '\n');

  process.exit(failed > 0 ? 1 : 0);
})().catch(err => {
  console.error('❌ 错误:', err.message);
  process.exit(1);
});
