const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'index.html');
let content = fs.readFileSync(filePath, 'utf8');

console.log('🔧 开始修改 index.html...n');

// 修改1：renderHome() 函数中的产品卡片（已在之前修改，这里验证）
const oldHomeImg = '<div class="hcard-img" style="background:linear-gradient(135deg,#e3f2fd,#bbdefb)">n        <span style="font-size:50px">${p.emoji || \'📺\'}</span>';
const newHomeImg = '<div class="hcard-img" style="background:linear-gradient(135deg,#e3f2fd,#bbdefb);overflow:hidden;">n          <img src="${p.image || \'https://via.placeholder.com/400x400/0066CC/FFFFFF?text=\'+p.name.substring(0,10)}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">n          <span style="font-size:50px;display:none;width:100%;height:100%;align-items:center;justify-content:center;">${p.emoji || \'📺\'}</span>';

if (content.includes(oldHomeImg)) {
  content = content.replace(oldHomeImg, newHomeImg);
  console.log('✅ 修改1：renderHome() 函数 - 添加产品图片显示');
} else {
  console.log('⚠️ 修改1：renderHome() 函数的目标字符串未找到（可能已修改）');
}

// 修改2：renderResult() 函数中的产品图片
const oldResultImg = '<div class="p-img" style="background:linear-gradient(135deg,#e3f2fd,#bbdefb)"><span style="font-size:50px">${p.emoji || \'📺\'}</span></div>';
const newResultImg = '<div class="p-img" style="background:linear-gradient(135deg,#e3f2fd,#bbdefb);overflow:hidden;">n          <img src="${p.image || \'https://via.placeholder.com/90x90/0066CC/FFFFFF?text=\'+p.name.substring(0,5)}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">n          <span style="font-size:50px;display:none;width:100%;height:100%;align-items:center;justify-content:center;">${p.emoji || \'📺\'}</span>';

if (content.includes(oldResultImg)) {
  content = content.replace(oldResultImg, newResultImg);
  console.log('✅ 修改2：renderResult() 函数 - 添加产品图片显示');
} else {
  console.log('⚠️ 修改2：renderResult() 函数的目标字符串未找到（可能已修改）');
}

// 修改3：showDetail() 函数 - 添加产品大图显示
const oldDetailEmoji = "  document.getElementById('detail-emoji').textContent = product.emoji || '📺';";
const newDetailEmoji = `  // 显示产品图片或emoji
  const detailHero = document.getElementById('detail-hero');
  const existingImg = detailHero.querySelector('img');
  if (existingImg) existingImg.remove();
  
  if (product.image) {
    const img = document.createElement('img');
    img.src = product.image;
    img.alt = product.name;
    img.style = 'width:100%;height:100%;object-fit:cover;border-radius:16px 16px 0 0;';
    img.onerror = function() {
      this.style.display = 'none';
      document.getElementById('detail-emoji').textContent = product.emoji || '📺';
    };
    detailHero.insertBefore(img, document.getElementById('detail-match'));
    document.getElementById('detail-emoji').textContent = '';
  } else {
    document.getElementById('detail-emoji').textContent = product.emoji || '📺';
  }`;

if (content.includes(oldDetailEmoji)) {
  content = content.replace(oldDetailEmoji, newDetailEmoji);
  console.log('✅ 修改3：showDetail() 函数 - 添加产品大图显示');
} else {
  console.log('⚠️ 修改3：showDetail() 函数的目标字符串未找到');
}

// 写回文件
fs.writeFileSync(filePath, content, 'utf8');
console.log('n✅ index.html 修改完成！');
console.log('n📋 修改内容：');
console.log('  1. renderHome() - 首页热门产品卡片添加图片显示');
console.log('  2. renderResult() - 搜索结果产品卡片添加图片显示');
console.log('  3. showDetail() - 产品详情页添加大图显示');
console.log('n💡 图片加载失败时，自动显示 emoji 占位符');
