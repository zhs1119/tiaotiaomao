const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'index.html');
let content = fs.readFileSync(filePath, 'utf8');

console.log('🔧 修改 renderResult() 函数...');

// 使用正则表达式匹配并替换
const oldPattern = /(<div class="p-img" style="background:linear-gradient\(135deg,#e3f2fd,#bbdefb\)"><span style="font-size:50px">\$\{p\.emoji \|\| '📺'\}<\/span><\/div>)/;

const newReplacement = `<div class="p-img" style="background:linear-gradient(135deg,#e3f2fd,#bbdefb);overflow:hidden;">
          <img src="\${p.image || 'https://via.placeholder.com/90x90/0066CC/FFFFFF?text='+p.name.substring(0,5)}" alt="\${p.name}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
          <span style="font-size:50px;display:none;width:100%;height:100%;align-items:center;justify-content:center;">\${p.emoji || '📺'}</span>
        </div>`;

if (oldPattern.test(content)) {
  content = content.replace(oldPattern, newReplacement);
  console.log('✅ renderResult() 函数修改成功！');
} else {
  console.log('⚠️ 未找到目标字符串，尝试手动修改...');
  
  // 更宽松的匹配
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('class="p-img"') && lines[i].includes('background:linear-gradient(135deg,#e3f2fd,#bbdefb)')) {
      console.log(`  找到目标行 ${i+1}，正在修改...`);
      lines[i] = lines[i].replace(
        '<div class="p-img" style="background:linear-gradient(135deg,#e3f2fd,#bbdefb)"><span style="font-size:50px">${p.emoji || \'📺\'}</span></div>',
        '<div class="p-img" style="background:linear-gradient(135deg,#e3f2fd,#bbdefb);overflow:hidden;">\n          <img src="${p.image || \'https://via.placeholder.com/90x90/0066CC/FFFFFF?text=\'+p.name.substring(0,5)}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">\n          <span style="font-size:50px;display:none;width:100%;height:100%;align-items:center;justify-content:center;">${p.emoji || \'📺\'}</span>\n        </div>'
      );
      console.log('✅ 修改成功！');
      break;
    }
  }
  content = lines.join('\n');
}

// 写回文件
fs.writeFileSync(filePath, content, 'utf8');
console.log('\n✅ index.html 修改完成！');
console.log('📋 修改内容：');
console.log('  renderResult() 函数 - 搜索结果产品卡片添加图片显示');
console.log('\n💡 图片加载失败时，自动显示 emoji 占位符');
