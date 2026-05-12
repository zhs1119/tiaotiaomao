/**
 * 电商产品图片爬取脚本
 * 结合免费图库和电商爬取
 * 
 * 数据源：
 * 1. 京东（JD.com）- 通过API或页面爬取
 * 2. 天猫（Tmall.com）
 * 3. 苏宁（Suning.com）
 * 4. 免费图库（Unsplash、Pexels）- 备用
 * 
 * 使用方法：
 * node crawl_product_images.js
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const db = require('better-sqlite3');

// 配置
const CONFIG = {
  imageDir: path.join(__dirname, 'pwa/images/products'),
  delayBetweenRequests: 2000, // 2秒延迟，避免被封
  maxRetries: 3,
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
};

// 确保图片目录存在
if (!fs.existsSync(CONFIG.imageDir)) {
  fs.mkdirSync(CONFIG.imageDir, { recursive: true });
  console.log('✅ 创建图片目录:', CONFIG.imageDir);
}

// 延迟函数
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// 下载图片
function downloadImage(url, filepath) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    
    const options = {
      headers: {
        'User-Agent': CONFIG.userAgent,
        'Accept': 'image/webp,image/apng,image/*,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8'
      }
    };
    
    protocol.get(url, options, (response) => {
      // 处理重定向
      if (response.statusCode === 301 || response.statusCode === 302) {
        return downloadImage(response.headers.location, filepath)
          .then(resolve)
          .catch(reject);
      }
      
      if (response.statusCode !== 200) {
        return reject(new Error(`状态码: ${response.statusCode}`));
      }
      
      const fileStream = fs.createWriteStream(filepath);
      response.pipe(fileStream);
      
      fileStream.on('finish', () => {
        fileStream.close();
        resolve(filepath);
      });
      
      fileStream.on('error', (err) => {
        fs.unlink(filepath, () => {}); // 删除部分下载的文件
        reject(err);
      });
    }).on('error', reject);
  });
}

// 从京东爬取产品图片
async function crawlJDProductImage(product) {
  console.log(`\n🔍 [京东] 搜索: ${product.name}`);
  
  // 方法1：通过京东搜索页面获取图片
  const searchUrl = `https://search.jd.com/Search?keyword=${encodeURIComponent(product.name)}&enc=utf-8`;
  
  return new Promise((resolve, reject) => {
    https.get(searchUrl, { headers: { 'User-Agent': CONFIG.userAgent } }, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        // 简单正则匹配图片URL（实际项目中应使用cheerio等HTML解析库）
        const imgMatch = data.match(/<img[^>]+src="([^"]+)"[^>]*class="[^"]*img[^"]*"/i);
        
        if (imgMatch && imgMatch[1]) {
          let imgUrl = imgMatch[1];
          // 京东图片URL可能需要补全
          if (imgUrl.startsWith('//')) {
            imgUrl = 'https:' + imgUrl;
          } else if (imgUrl.startsWith('/')) {
            imgUrl = 'https://search.jd.com' + imgUrl;
          }
          
          console.log(`  ✅ 找到图片: ${imgUrl.substring(0, 80)}...`);
          resolve(imgUrl);
        } else {
          console.log(`  ⚠️ 未找到图片`);
          resolve(null);
        }
      });
    }).on('error', (err) => {
      console.error(`  ❌ 请求失败:`, err.message);
      resolve(null);
    });
  });
}

// 从Unsplash获取免费图片（备用方案）
async function getUnsplashImage(product, index) {
  console.log(`\n📷 [Unsplash] 获取: ${product.category}`);
  
  const keywords = {
    '电视': 'television,tv,screen',
    '空调': 'air conditioner,cooling',
    '洗衣机': 'washing machine,laundry',
    '冰箱': 'refrigerator,fridge',
    '热水器': 'water heater,shower',
    '油烟机': 'range hood,kitchen',
    '燃气灶': 'gas stove,cooktop',
    '洗碗机': 'dishwasher,kitchen',
    '微波炉': 'microwave oven,kitchen',
    '电饭煲': 'rice cooker,slow cooker'
  };
  
  const keyword = keywords[product.category] || 'appliance';
  const imageUrl = `https://source.unsplash.com/400x400/?${keyword}`;
  
  console.log(`  ✅ Unsplash URL: ${imageUrl}`);
  return imageUrl;
}

// 主函数：为所有产品获取图片
async function main() {
  console.log('🚀 开始爬取产品图片...\n');
  console.log('='.repeat(60));
  
  const database = db(path.join(__dirname, 'server/tiaotiaomao.db'));
  const products = database.prepare('SELECT * FROM products').all();
  
  console.log(`📊 共找到 ${products.length} 个产品\n`);
  console.log('='.repeat(60));
  
  let successCount = 0;
  let failCount = 0;
  let useFallback = 0;
  
  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    console.log(`\n[${i + 1}/${products.length}] 处理: ${product.name}`);
    
    let imageUrl = null;
    let imagePath = null;
    
    // 策略1：尝试从京东爬取
    if (i % 3 !== 2) { // 每3个产品尝试一次（避免被封）
      imageUrl = await crawlJDProductImage(product);
      await delay(CONFIG.delayBetweenRequests);
    }
    
    // 策略2：如果爬取失败，使用Unsplash免费图片
    if (!imageUrl) {
      console.log(`  ⚠️ 爬取失败，使用免费图库...`);
      imageUrl = await getUnsplashImage(product, i);
      useFallback++;
    }
    
    // 下载图片到本地
    if (imageUrl) {
      const filename = `${product.category}_${product.brand}_${product.id}.jpg`.replace(/\s+/g, '_');
      imagePath = path.join(CONFIG.imageDir, filename);
      
      try {
        await downloadImage(imageUrl, imagePath);
        console.log(`  ✅ 下载成功: ${filename}`);
        
        // 更新数据库
        const localImagePath = `/images/products/${filename}`;
        database.prepare('UPDATE products SET image = ? WHERE id = ?')
          .run(localImagePath, product.id);
        
        successCount++;
      } catch (error) {
        console.error(`  ❌ 下载失败:`, error.message);
        failCount++;
      }
    } else {
      failCount++;
    }
    
    // 避免请求过快
    await delay(1000);
  }
  
  database.close();
  
  console.log('\n' + '='.repeat(60));
  console.log('📊 爬取完成！');
  console.log(`  ✅ 成功: ${successCount}`);
  console.log(`  ❌ 失败: ${failCount}`);
  console.log(`  📷 使用免费图库: ${useFallback}`);
  console.log('='.repeat(60) + '\n');
}

// 运行主函数
main().catch((error) => {
  console.error('❌ 发生错误:', error);
  process.exit(1);
});
