#!/usr/bin/env node
/**
 * 挑挑猫后端API简单测试脚本
 */

const http = require('http');

const API_BASE = 'http://localhost:3000';
let passed = 0;
let failed = 0;

function request(options) {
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
  console.log('🧪 挑挑猫后端API测试');
  console.log('='.repeat(60) + '\n');

  // 1. 健康检查
  await test('健康检查', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/health',
      method: 'GET'
    });
    if (res.status !== 200) throw new Error(`状态码: ${res.status}`);
    return res.data;
  });

  // 2. 获取产品列表
  const productsResult = await test('获取产品列表（电视）', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/products?category=' + encodeURIComponent('电视'),
      method: 'GET'
    });
    if (res.status !== 200) throw new Error(`状态码: ${res.status}`);
    if (!res.data.data || res.data.data.length === 0) throw new Error('无数据');
    return res.data;
  });

  // 3. 获取热门产品
  await test('获取热门产品', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/products/hot',
      method: 'GET'
    });
    if (res.status !== 200) throw new Error(`状态码: ${res.status}`);
    return res.data;
  });

  // 4. 获取高评分产品
  await test('获取高评分产品', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/products/top-rated',
      method: 'GET'
    });
    if (res.status !== 200) throw new Error(`状态码: ${res.status}`);
    return res.data;
  });

  // 5. 价格区间统计
  await test('价格区间统计', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/products/price-range',
      method: 'GET'
    });
    if (res.status !== 200) throw new Error(`状态码: ${res.status}`);
    return res.data;
  });

  // 6. 搜索产品
  await test('搜索产品（康佳）', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/search?q=' + encodeURIComponent('康佳'),
      method: 'GET'
    });
    if (res.status !== 200) throw new Error(`状态码: ${res.status}`);
    return res.data;
  });

  // 7. 获取产品详情
  await test('获取产品详情（ID=14）', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/products/14',
      method: 'GET'
    });
    if (res.status !== 200) throw new Error(`状态码: ${res.status}`);
    if (!res.data.data.image) throw new Error('缺少image字段');
    console.log(`    图片URL: ${res.data.data.image.substring(0, 50)}...`);
    return res.data;
  });

  // 8. AI推荐
  await test('AI推荐', async () => {
    const postData = JSON.stringify({
      question: '我想买电视',
      budget: 5000,
      category: '电视'
    });
    
    const res = await new Promise((resolve, reject) => {
      const req = http.request({
        hostname: 'localhost',
        port: 3000,
        path: '/api/ai/recommend',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        }
      }, (res) => {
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
      req.write(postData);
      req.end();
    });
    
    if (res.status !== 200) throw new Error(`状态码: ${res.status}`);
    return res.data;
  });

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
