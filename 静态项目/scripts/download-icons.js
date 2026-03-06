const https = require('https');
const fs = require('fs');
const path = require('path');

// 图标配置列表
const icons = [
  // 互动模块
  { name: 'heart', weight: 'fill', color: 'EF4444', category: 'interaction', size: 24 },
  { name: 'heart', weight: 'regular', color: '9CA3AF', category: 'interaction', size: 24, suffix: '_empty' },
  { name: 'star', weight: 'fill', color: 'F59E0B', category: 'interaction', size: 24 },
  { name: 'star', weight: 'regular', color: '9CA3AF', category: 'interaction', size: 24, suffix: '_empty' },
  { name: 'chat-circle', weight: 'regular', color: '9CA3AF', category: 'interaction', size: 24 },
  { name: 'chat-circle', weight: 'regular', color: '0891B2', category: 'interaction', size: 20, suffix: '_reply' },
  { name: 'share-fat', weight: 'regular', color: '9CA3AF', category: 'interaction', size: 24 },
  { name: 'export', weight: 'regular', color: '9CA3AF', category: 'interaction', size: 24 },
  { name: 'eye', weight: 'regular', color: '9CA3AF', category: 'interaction', size: 20 },
  
  // 发布页面
  { name: 'article', weight: 'regular', color: '0891B2', category: 'publish', size: 32 },
  { name: 'video-camera', weight: 'regular', color: 'F97316', category: 'publish', size: 32 },
  { name: 'question', weight: 'regular', color: '3B82F6', category: 'publish', size: 32 },
  
  // 个人中心
  { name: 'graduation-cap', weight: 'fill', color: '0891B2', category: 'profile', size: 24 },
  { name: 'heart', weight: 'fill', color: 'EF4444', category: 'profile', size: 32, suffix: '_menu' },
  { name: 'star', weight: 'fill', color: 'F59E0B', category: 'profile', size: 32, suffix: '_menu' },
  { name: 'note', weight: 'regular', color: '0891B2', category: 'profile', size: 32 },
  { name: 'chats', weight: 'regular', color: 'F97316', category: 'profile', size: 32 },
  { name: 'user', weight: 'regular', color: '4B5563', category: 'profile', size: 24 },
  { name: 'gear', weight: 'regular', color: '4B5563', category: 'profile', size: 24 },
  { name: 'info', weight: 'regular', color: '3B82F6', category: 'profile', size: 24 },
  { name: 'sign-out', weight: 'regular', color: '9CA3AF', category: 'profile', size: 24 },
  
  // 首页功能
  { name: 'map-trifold', weight: 'fill', color: 'F97316', category: 'home', size: 48 },
  { name: 'calendar', weight: 'fill', color: '10B981', category: 'home', size: 48 },
  { name: 'buildings', weight: 'fill', color: '0891B2', category: 'home', size: 48 },
  { name: 'chat-circle', weight: 'fill', color: 'F59E0B', category: 'home', size: 48, suffix: '_fill' },
  { name: 'backpack', weight: 'fill', color: 'F97316', category: 'home', size: 48 },
  
  // 文化页面
  { name: 'caret-down', weight: 'regular', color: '9CA3AF', category: 'culture', size: 16 },
  { name: 'caret-up', weight: 'regular', color: '9CA3AF', category: 'culture', size: 16 },
  { name: 'tree', weight: 'fill', color: '10B981', category: 'culture', size: 32 },
  { name: 'book-open', weight: 'fill', color: '3B82F6', category: 'culture', size: 32 },
  { name: 'sparkle', weight: 'fill', color: 'F59E0B', category: 'culture', size: 32 },
  { name: 'map-pin', weight: 'fill', color: 'F97316', category: 'culture', size: 16 },
  { name: 'clock', weight: 'regular', color: '9CA3AF', category: 'culture', size: 16 },
  { name: 'tag', weight: 'regular', color: '0891B2', category: 'culture', size: 16 },
  { name: 'push-pin', weight: 'fill', color: 'F97316', category: 'culture', size: 16 },
  { name: 'lightbulb', weight: 'regular', color: 'F59E0B', category: 'culture', size: 16 },
  { name: 'magnifying-glass', weight: 'regular', color: '9CA3AF', category: 'culture', size: 48 },
  { name: 'push-pin', weight: 'regular', color: '0891B2', category: 'culture', size: 20, suffix: '_rule' },
];

// 输出目录 - 改为项目images目录
const outputDir = path.join(__dirname, '..', 'images', 'icons');

// 使用 unpkg CDN 获取SVG
function getSvgUrl(name, weight) {
  // Phosphor Icons 的 fill 版本在 assets/fill/ 目录下
  if (weight === 'fill') {
    return `https://unpkg.com/@phosphor-icons/core@2.1.1/assets/fill/${name}-fill.svg`;
  }
  return `https://unpkg.com/@phosphor-icons/core@2.1.1/assets/${weight}/${name}.svg`;
}

// 下载单个图标
function downloadIcon(icon) {
  return new Promise((resolve, reject) => {
    const { name, weight, color, category, size, suffix = '' } = icon;
    
    // 构建文件名
    const fileName = `${name}${suffix}_${weight}_${color}_${size}px.svg`;
    const categoryDir = path.join(outputDir, category);
    const filePath = path.join(categoryDir, fileName);
    
    // 确保目录存在
    if (!fs.existsSync(categoryDir)) {
      fs.mkdirSync(categoryDir, { recursive: true });
    }
    
    // 下载SVG
    const url = getSvgUrl(name, weight);
    console.log(`  ⬇ 下载: ${fileName}`);
    
    const req = https.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    }, (response) => {
      if (response.statusCode === 302 || response.statusCode === 301) {
        // 处理重定向
        https.get(response.headers.location, {
          timeout: 10000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        }, (redirectResponse) => {
          handleResponse(redirectResponse, filePath, color, resolve, reject);
        }).on('error', (err) => {
          console.error(`    ✗ 重定向失败: ${err.message}`);
          reject(err);
        });
      } else {
        handleResponse(response, filePath, color, resolve, reject);
      }
    });
    
    req.on('error', (err) => {
      console.error(`    ✗ 请求失败: ${err.message}`);
      reject(err);
    });
    
    req.on('timeout', () => {
      req.destroy();
      console.error(`    ✗ 请求超时`);
      reject(new Error('Request timeout'));
    });
  });
}

// 处理响应
function handleResponse(response, filePath, color, resolve, reject) {
  if (response.statusCode !== 200) {
    console.error(`HTTP ${response.statusCode}: ${filePath}`);
    reject(new Error(`HTTP ${response.statusCode}`));
    return;
  }
  
  let data = '';
  response.on('data', chunk => data += chunk);
  response.on('end', () => {
    try {
      // 修改SVG颜色 - 添加fill属性到svg标签
      let coloredSvg = data;
      
      // 如果SVG已经有fill属性，替换它
      if (coloredSvg.includes('fill="')) {
        coloredSvg = coloredSvg.replace(/fill="[^"]*"/g, `fill="#${color}"`);
      } else {
        // 如果没有fill属性，在svg标签中添加
        coloredSvg = coloredSvg.replace('<svg', `<svg fill="#${color}"`);
      }
      
      fs.writeFileSync(filePath, coloredSvg);
      console.log(`    ✓ 保存成功`);
      resolve(filePath);
    } catch (err) {
      console.error(`    ✗ 处理失败: ${err.message}`);
      reject(err);
    }
  });
}

// 主函数
async function downloadAll() {
  console.log('='.repeat(60));
  console.log('  Phosphor Icons 批量下载工具');
  console.log('='.repeat(60));
  console.log(`\n输出目录: ${outputDir}\n`);
  
  // 确保输出目录存在
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  // 按类别分组
  const byCategory = icons.reduce((acc, icon) => {
    if (!acc[icon.category]) acc[icon.category] = [];
    acc[icon.category].push(icon);
    return acc;
  }, {});
  
  // 下载统计
  let success = 0;
  let failed = 0;
  const failedIcons = [];
  
  // 逐个下载
  for (const [category, categoryIcons] of Object.entries(byCategory)) {
    console.log(`\n【${category}】分类:`);
    
    for (const icon of categoryIcons) {
      try {
        await downloadIcon(icon);
        success++;
      } catch (err) {
        failed++;
        failedIcons.push(`${icon.name} (${icon.category})`);
      }
      
      // 添加小延迟避免请求过快
      await new Promise(r => setTimeout(r, 100));
    }
  }
  
  // 生成索引文件
  generateIndexFile();
  
  console.log('\n' + '='.repeat(50));
  console.log(`下载完成: ${success} 成功, ${failed} 失败`);
  
  if (failedIcons.length > 0) {
    console.log('\n失败列表:');
    failedIcons.forEach(name => console.log(`  - ${name}`));
  }
}

// 生成图标索引文件
function generateIndexFile() {
  const indexContent = `/*
 * 图标索引文件
 * 生成时间: ${new Date().toLocaleString()}
 * 
 * 使用说明:
 * 1. 图标按功能分类存储
 * 2. 命名规则: {name}_{suffix}_{weight}_{color}_{size}px.svg
 * 3. 颜色说明:
 *    - 0891B2: 主色青蓝 (品牌、导航)
 *    - F97316: 辅助橙 (功能、地点)
 *    - F59E0B: 强调琥珀 (收藏、特色)
 *    - 10B981: 成功绿 (成功状态、生态)
 *    - 3B82F6: 信息蓝 (信息、校史)
 *    - EF4444: 危险红 (点赞、警告)
 *    - 4B5563: 文字主要 (菜单)
 *    - 9CA3AF: 文字次要 (默认、未激活)
 */

// 图标路径映射
const ICONS = ${JSON.stringify(icons.reduce((acc, icon) => {
  const key = `${icon.category}_${icon.name}${icon.suffix || ''}`;
  acc[key] = `/images/icons/${icon.category}/${icon.name}${icon.suffix}_${icon.weight}_${icon.color}_${icon.size}px.svg`;
  return acc;
}, {}), null, 2)};

module.exports = { ICONS };
`;

  fs.writeFileSync(path.join(outputDir, 'index.js'), indexContent);
  console.log('\n已生成图标索引文件: index.js');
}

// 运行
downloadAll().catch(console.error);
