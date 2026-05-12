const https = require('https');
const fs = require('fs');
const path = require('path');

// 产品分类对应的搜索关键词（英文，用于Unsplash）
const categoryKeywords = {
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

// 图片尺寸
const IMAGE_SIZE = '400x400';

// 下载图片函数
function downloadImage(url, filepath) {
  return new Promise((resolve, reject) => {
    https.get(url, (response) => {
      if (response.statusCode === 302 || response.statusCode === 301) {
        // 处理重定向
        const redirectUrl = response.headers.location;
        https.get(redirectUrl, (redirectResponse) => {
          const fileStream = fs.createWriteStream(filepath);
          redirectResponse.pipe(fileStream);
          fileStream.on('finish', () => {
            fileStream.close();
            console.log(`✅ 下载成功: ${filepath}`);
            resolve();
          });
        }).on('error', reject);
      } else {
        const fileStream = fs.createWriteStream(filepath);
        response.pipe(fileStream);
        fileStream.on('finish', () => {
          fileStream.close();
          console.log(`✅ 下载成功: ${filepath}`);
          resolve();
        });
      }
    }).on('error', (err) => {
      console.error(`❌ 下载失败: ${filepath}`, err.message);
      reject(err);
    });
  });
}

// 为单个产品下载图片
async function downloadProductImage(product, index) {
  const { category, name, brand } = product;
  const keyword = categoryKeywords[category] || 'appliance';
  
  // 使用Unsplash Source API（无需API key）
  const imageUrl = `https://source.unsplash.com/${IMAGE_SIZE}/?${keyword}`;
  const filename = `${category}_${brand}_${index}.jpg`.replace(/\s+/g, '_');
  const filepath = path.join(__dirname, 'pwa/images/products', filename);
  
  try {
    await downloadImage(imageUrl, filepath);
    return filename;
  } catch (error) {
    console.error(`❌ 产品 "${name}" 图片下载失败:`, error.message);
    return null;
  }
}

// 主函数
async function main() {
  console.log('🚀 开始下载产品图片...\n');
  
  const db = require('better-sqlite3');
  const database = db('server/tiaotiaomao.db');
  
  const products = database.prepare('SELECT * FROM products').all();
  console.log(`📊 共找到 ${products.length} 个产品\n`);
  
  let successCount = 0;
  let failCount = 0;
  
  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    console.log(`[${i + 1}/${products.length}] 处理: ${product.name}`);
    
    const imageFilename = await downloadProductImage(product, i);
    
    if (imageFilename) {
      // 更新数据库中的图片路径
      const imagePath = `/images/products/${imageFilename}`;
      database.prepare('UPDATE products SET image = ? WHERE id = ?')
        .run(imagePath, product.id);
      successCount++;
    } else {
      failCount++;
    }
    
    // 避免请求过快，每次延迟1秒
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  database.close();
  
  console.log('\n=============================');
  console.log('📊 下载完成！');
  console.log(`✅ 成功: ${successCount}`);
  console.log(`❌ 失败: ${failCount}`);
  console.log('=============================\n');
}

main().catch(console.error);
