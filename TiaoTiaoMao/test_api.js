#!/usr/bin/env node
/**
 * 挑挑猫后端API自动化测试脚本
 * 测试所有API端点，生成详细测试报告
 */

const http = require('http');
const db = require('better-sqlite3');

const API_BASE = 'http://localhost:3000';
let testResults = [];
let totalTests = 0;
let passedTests = 0;

// 发送HTTP请求
function httpRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, data: json, headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, data: data, headers: res.headers });
        }
      });
    });
    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

// 测试用例模板
async function testCase(name, testFn) {
  totalTests++;
  process.stdout.write(`  ⏳ ${name}... `);
  
  try {
    const result = await testFn();
    testResults.push({ name, status: 'PASS', ...result });
    passedTests++;
    console.log(`✅ PASS (${result.duration}ms)`);
    if (result.details) console.log(`    ${result.details}`);
  } catch (error) {
    testResults.push({ name, status: 'FAIL', error: error.message });
    console.log(`❌ FAIL: ${error.message}`);
  }
}

// 测试1：健康检查
async function testHealthCheck() {
  const start = Date.now();
  const result = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/health',
    method: 'GET'
  });
  
  if (result.status !== 200) throw new Error(`状态码: ${result.status}`);
  if (!result.data.success) throw new Error('success字段不为true');
  
  return { duration: Date.now() - start, details: `返回: ${JSON.stringify(result.data).substring(0, 50)}...` };
}

// 测试2：获取产品列表（电视分类）
async function testGetProducts() {
  const start = Date.now();
  const result = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/products?category=电视',
    method: 'GET'
  });
  
  if (result.status !== 200) throw new Error(`状态码: ${result.status}`);
  if (!result.data.success) throw new Error('success字段不为true');
  if (!result.data.data || result.data.data.length === 0) throw new Error('未返回产品数据');
  
  const hasImage = result.data.data[0].image !== undefined;
  return { 
    duration: Date.now() - start, 
    details: `返回${result.data.count}条数据，image字段${hasImage ? '存在' : '缺失'}` 
  };
}

// 测试3：获取热门产品
async function testHotProducts() {
  const start = Date.now();
  const result = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/products/hot',
    method: 'GET'
  });
  
  if (result.status !== 200) throw new Error(`状态码: ${result.status}`);
  if (!result.data.success) throw new Error('success字段不为true');
  if (!result.data.data || result.data.data.length === 0) throw new Error('未返回热门产品');
  
  return { duration: Date.now() - start, details: `返回${result.data.data.length}个热门产品` };
}

// 测试4：获取高评分产品
async function testTopRatedProducts() {
  const start = Date.now();
  const result = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/products/top-rated',
    method: 'GET'
  });
  
  if (result.status !== 200) throw new Error(`状态码: ${result.status}`);
  if (!result.data.success) throw new Error('success字段不为true');
  
  return { duration: Date.now() - start, details: `返回${result.data.data.length}个高评分产品` };
}

// 测试5：价格区间统计
async function testPriceRange() {
  const start = Date.now();
  const result = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/products/price-range',
    method: 'GET'
  });
  
  if (result.status !== 200) throw new Error(`状态码: ${result.status}`);
  if (!result.data.success) throw new Error('success字段不为true');
  
  return { duration: Date.now() - start, details: `返回${result.data.data.length}个价格区间` };
}

// 测试6：搜索产品
async function testSearchProducts() {
  const start = Date.now();
  const result = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/search?q=康佳',
    method: 'GET'
  });
  
  if (result.status !== 200) throw new Error(`状态码: ${result.status}`);
  if (!result.data.success) throw new Error('success字段不为true');
  
  return { duration: Date.now() - start, details: `搜索"康佳"返回${result.data.count}条数据` };
}

// 测试7：获取单个产品详情
async function testGetProductDetail() {
  const start = Date.now();
  const result = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/products/14',  // 康佳K7J护眼电视
    method: 'GET'
  });
  
  if (result.status !== 200) throw new Error(`状态码: ${result.status}`);
  if (!result.data.success) throw new Error('success字段不为true');
  if (!result.data.data.image) throw new Error('产品详情缺少image字段');
  
  return { duration: Date.now() - start, details: `产品: ${result.data.data.name}, 图片: ${result.data.data.image.substring(0, 30)}...` };
}

// 测试8：AI推荐
async function testAIRecommend() {
  const start = Date.now();
  const postData = JSON.stringify({
    question: '我想买一台护眼电视，预算5000元左右',
    budget: 5000,
    category: '电视'
  });
  
  const result = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/ai/recommend',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  }, postData);
  
  if (result.status !== 200) throw new Error(`状态码: ${result.status}`);
  if (!result.data.success) throw new Error('success字段不为true');
  
  return { duration: Date.now() - start, details: `推荐返回success: ${result.data.success}` };
}

// 测试9：获取品牌列表
async function testGetBrands() {
  const start = Date.now();
  const result = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/brands',
    method: 'GET'
  });
  
  if (result.status !== 200) throw new Error(`状态码: ${result.status}`);
  
  return { duration: Date.now() - start, details: `返回品牌列表` };
}

// 测试10：获取分类统计
async function testGetCategoryStats() {
  const start = Date.now();
  const result = await httpRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/categories/stats',
    method: 'GET'
  });
  
  if (result.status !== 200) throw new Error(`状态码: ${result.status}`);
  
  return { duration: Date.now() - start, details: `返回分类统计` };
}

// 主测试函数
async function runAllTests() {
  console.log('\n' + '='.repeat(60));
  console.log('🧪 挑挑猫后端API自动化测试');
  console.log('='.repeat(60) + '\n');
  
  console.log('📍 测试配置:');
  console.log(`   API地址: <ADDRESS_REMOVED>
  console.log(`   数据库: tiaotiaomao.db`);
  console.log(`   测试时间: ${new Date().toLocaleString('zh-CN')}\n`);
  
  console.log('🚀 开始测试...\n');
  
  // 执行所有测试
  await testCase('1. 健康检查', testHealthCheck);
  await testCase('2. 获取产品列表（电视）', testGetProducts);
  await testCase('3. 获取热门产品', testHotProducts);
  await testCase('4. 获取高评分产品', testTopRatedProducts);
  await testCase('5. 价格区间统计', testPriceRange);
  await testCase('6. 搜索产品（康佳）', testSearchProducts);
  await testCase('7. 获取产品详情（ID=14）', testGetProductDetail);
  await testCase('8. AI推荐', testAIRecommend);
  await testCase('9. 获取品牌列表', testGetBrands);
  await testCase('10. 获取分类统计', testGetCategoryStats);
  
  // 输出测试报告
  console.log('\n' + '='.repeat(60));
  console.log('📊 测试报告');
  console.log('='.repeat(60));
  console.log(`总测试用例: ${totalTests}`);
  console.log(`通过: ${passedTests}`);
  console.log(`失败: ${totalTests - passedTests}`);
  console.log(`通过率: ${(passedTests / totalTests * 100).toFixed(1)}%`);
  console.log('='.repeat(60) + '\n');
  
  // 详细结果
  console.log('📋 详细结果:');
  testResults.forEach((result, index) => {
    console.log(`  ${index + 1}. ${result.name}`);
    console.log(`     状态: ${result.status === 'PASS' ? '✅ PASS' : '❌ FAIL'}`);
    if (result.status === 'PASS') {
      console.log(`     耗时: ${result.duration}ms`);
      if (result.details) console.log(`     详情: ${result.details}`);
    } else {
      console.log(`     错误: ${result.error}`);
    }
  });
  
  console.log('\n' + '='.repeat(60));
  console.log(testResults.every(r => r.status === 'PASS') ? '🎉 所有测试通过！' : '⚠️ 存在失败的测试，请检查！');
  console.log('='.repeat(60) + '\n');
  
  // 退出码
  process.exit(testResults.every(r => r.status === 'PASS') ? 0 : 1);
}

// 检查服务器是否运行
async function checkServer() {
  try {
    await httpRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/health',
      method: 'GET'
    });
    return true;
  } catch (error) {
    return false;
  }
}

// 主程序
(async () => {
  console.log('🔍 检查后端服务器状态...');
  
  const serverRunning = await checkServer();
  
  if (!serverRunning) {
    console.log('❌ 后端服务器未运行！');
    console.log('');
    console.log('请先启动服务器:');
    console.log('  cd TiaoTiaoMao/server');
    console.log('  node server.js');
    console.log('');
    process.exit(1);
  }
  
  console.log('✅ 后端服务器已运行\n');
  
  // 运行测试
  await runAllTests();
})().catch(error => {
  console.error('❌ 测试过程中发生错误:', error);
  process.exit(1);
});
