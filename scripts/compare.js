#!/usr/bin/env node

/**
 * House Fetcher - 房源对比工具
 * 对比多个房源的优缺点，生成对比报告
 */

const fs = require('fs');
const path = require('path');
const { program } = require('commander');

program
  .description('房源对比工具 - 对比多个房源的优缺点')
  .argument('<files...>', '房源 Markdown 文件路径（多个）')
  .option('-o, --output <path>', '输出文件路径', null)
  .option('-m, --metrics <metrics>', '对比指标，逗号分隔', 'price,area,unitPrice,floor,year,direction')
  .option('-r, --rank', '是否排名', false)
  .helpOption('-h, --help')
  .parse(process.argv);

const options = program.opts();
const files = program.args;

if (files.length < 2) {
  console.error('❌ 至少需要 2 个房源文件进行对比');
  console.log('用法：node compare.js <file1.md> <file2.md> [file3.md...]');
  console.log('示例：node compare.js house1.md house2.md house3.md -o comparison.md');
  process.exit(1);
}

// 解析 Markdown 文件，提取房源数据
function parseHouseMarkdown(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  
  const house = {
    file: filePath,
    name: '',
    price: null,
    area: null,
    unitPrice: null,
    floor: '',
    direction: '',
    decoration: '',
    year: null,
    address: '',
    description: '',
    url: '',
    raw: {},
  };
  
  let currentSection = '';
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    // 提取标题（第一行 #）
    if (trimmed.startsWith('# ') && !house.name) {
      house.name = trimmed.replace('# ', '').trim();
      continue;
    }
    
    // 提取字段
    if (trimmed.startsWith('**价格**:')) {
      const value = trimmed.replace('**价格**:', '').trim();
      house.price = parsePrice(value);
      house.raw.price = value;
    }
    
    if (trimmed.startsWith('**单价**:')) {
      const value = trimmed.replace('**单价**:', '').trim();
      house.unitPrice = parseNumber(value);
      house.raw.unitPrice = value;
    }
    
    if (trimmed.startsWith('**面积**:') || trimmed.startsWith('**户型**:')) {
      const value = trimmed.replace(/\*\*.*?\*\*:/, '').trim();
      const areaMatch = value.match(/(\d+(?:\.\d+)?)\s*㎡/);
      if (areaMatch) {
        house.area = parseFloat(areaMatch[1]);
      }
      house.raw.area = value;
      
      // 提取楼层
      const floorMatch = value.match(/(高|中|低|顶层|底层)\s*楼层/);
      if (floorMatch) {
        house.floor = floorMatch[1] + '楼层';
      }
      
      // 提取朝向
      const directionMatch = value.match(/(南|北|东|西|东南|东北|西南|西北)/);
      if (directionMatch) {
        house.direction = directionMatch[1];
      }
    }
    
    if (trimmed.startsWith('**装修**:')) {
      house.decoration = trimmed.replace('**装修**:', '').trim();
    }
    
    if (trimmed.startsWith('**年代**:')) {
      const value = trimmed.replace('**年代**:', '').trim();
      house.year = parseInt(value);
      house.raw.year = value;
    }
    
    if (trimmed.startsWith('**地址**:')) {
      house.address = trimmed.replace('**地址**:', '').trim();
    }
    
    if (trimmed.startsWith('## 房源描述')) {
      currentSection = 'description';
      continue;
    }
    
    if (trimmed.startsWith('**链接**:')) {
      house.url = trimmed.replace('**链接**:', '').trim();
      currentSection = '';
      continue;
    }
    
    // 收集描述内容
    if (currentSection === 'description' && !trimmed.startsWith('**')) {
      house.description += trimmed + '\n';
    }
  }
  
  return house;
}

// 解析价格（支持"850 万"格式）
function parsePrice(str) {
  const match = str.match(/(\d+(?:\.\d+)?)\s*万/);
  if (match) {
    return parseFloat(match[1]);
  }
  return null;
}

// 解析数字
function parseNumber(str) {
  const match = str.match(/(\d+(?:\.\d+)?)/);
  if (match) {
    return parseFloat(match[1]);
  }
  return null;
}

// 计算性价比（面积/价格，越大越好）
function calculateValueScore(house) {
  if (!house.price || !house.area) return null;
  return (house.area / house.price * 10000).toFixed(2);
}

// 计算房龄（越小越好）
function calculateHouseAge(year) {
  if (!year) return null;
  const currentYear = new Date().getFullYear();
  return currentYear - year;
}

// 楼层评分（中楼层最好）
function scoreFloor(floor) {
  const scores = {
    '中楼层': 5,
    '中间层': 5,
    '高楼层': 4,
    '高层': 4,
    '低楼层': 3,
    '底层': 2,
    '顶层': 2,
  };
  
  for (const [key, score] of Object.entries(scores)) {
    if (floor.includes(key)) {
      return score;
    }
  }
  return 3; // 默认
}

// 朝向评分
function scoreDirection(direction) {
  const scores = {
    '南': 5,
    '东南': 4.5,
    '西南': 4,
    '东': 3.5,
    '西': 3,
    '北': 2.5,
    '东北': 3,
    '西北': 2.5,
  };
  
  return scores[direction] || 3;
}

// 生成对比表格
function generateComparisonTable(houses, metrics) {
  let md = '| 房源 | ' + metrics.map(m => getMetricName(m)).join(' | ') + ' |\n';
  md += '|' + '-'.repeat(20) + '|' + metrics.map(() => '-'.repeat(12)).join('|') + '|\n';
  
  houses.forEach((house, index) => {
    const name = house.name || `房源${index + 1}`;
    md += `| **${name}** |`;
    
    metrics.forEach(metric => {
      const value = getMetricValue(house, metric);
      md += ` ${value} |`;
    });
    
    md += '\n';
  });
  
  return md;
}

// 获取指标名称（中文）
function getMetricName(metric) {
  const names = {
    'price': '价格 (万)',
    'area': '面积 (㎡)',
    'unitPrice': '单价 (万/㎡)',
    'floor': '楼层',
    'year': '年代',
    'direction': '朝向',
    'decoration': '装修',
    'address': '地址',
    'valueScore': '性价比',
    'houseAge': '房龄 (年)',
    'floorScore': '楼层分',
    'directionScore': '朝向分',
  };
  return names[metric] || metric;
}

// 获取指标值
function getMetricValue(house, metric) {
  switch (metric) {
    case 'price':
      return house.price ? `${house.price}万` : '未知';
    case 'area':
      return house.area ? `${house.area}㎡` : '未知';
    case 'unitPrice':
      return house.unitPrice ? `${house.unitPrice}` : '未知';
    case 'floor':
      return house.floor || '未知';
    case 'year':
      return house.year || '未知';
    case 'direction':
      return house.direction || '未知';
    case 'decoration':
      return house.decoration || '未知';
    case 'address':
      return house.address || '未知';
    case 'valueScore':
      return calculateValueScore(house) || 'N/A';
    case 'houseAge':
      return calculateHouseAge(house.year) || 'N/A';
    case 'floorScore':
      return scoreFloor(house.floor);
    case 'directionScore':
      return scoreDirection(house.direction);
    default:
      return '未知';
  }
}

// 生成综合评分
function generateRanking(houses) {
  const scored = houses.map(house => {
    const scores = {
      valueScore: parseFloat(calculateValueScore(house)) || 0,
      floorScore: scoreFloor(house.floor),
      directionScore: scoreDirection(house.direction),
      houseAge: calculateHouseAge(house.year) || 20, // 默认 20 年
    };
    
    // 综合评分（权重可调）
    const total = 
      scores.valueScore * 0.4 +      // 性价比 40%
      scores.floorScore * 0.2 +       // 楼层 20%
      scores.directionScore * 0.2 +   // 朝向 20%
      (30 - scores.houseAge) * 0.2;   // 房龄 20%（越新越好）
    
    return {
      house,
      scores,
      total: total.toFixed(2),
    };
  });
  
  // 按总分排序
  scored.sort((a, b) => parseFloat(b.total) - parseFloat(a.total));
  
  return scored;
}

// 生成优缺点分析
function generateAnalysis(houses) {
  let md = '## 优缺点分析\n\n';
  
  houses.forEach((house, index) => {
    const name = house.name || `房源${index + 1}`;
    md += `### ${name}\n\n`;
    
    // 优点
    md += '**优点**:\n';
    const pros = [];
    
    if (house.price && houses.some(h => h.price && h.price > house.price)) {
      pros.push('价格相对较低');
    }
    if (house.area && house.area > 80) {
      pros.push('面积宽敞');
    }
    if (house.unitPrice && houses.some(h => h.unitPrice && h.unitPrice > house.unitPrice)) {
      pros.push('单价有优势');
    }
    if (house.floor && house.floor.includes('中')) {
      pros.push('楼层好（中楼层）');
    }
    if (house.direction && ['南', '东南', '西南'].includes(house.direction)) {
      pros.push(`朝向好（${house.direction}）`);
    }
    if (house.year && house.year >= 2010) {
      pros.push('房龄较新');
    }
    if (house.decoration && ['精装', '豪华装修'].includes(house.decoration)) {
      pros.push('装修好');
    }
    
    if (pros.length > 0) {
      pros.forEach(pro => md += `- ✅ ${pro}\n`);
    } else {
      md += '- 无明显优势\n';
    }
    
    // 缺点
    md += '\n**缺点**:\n';
    const cons = [];
    
    if (house.price && houses.some(h => h.price && h.price < house.price)) {
      cons.push('价格相对较高');
    }
    if (house.area && house.area < 60) {
      cons.push('面积较小');
    }
    if (house.floor && (house.floor.includes('底') || house.floor.includes('顶'))) {
      cons.push('楼层一般（底层/顶层）');
    }
    if (house.direction && ['北', '西北', '东北'].includes(house.direction)) {
      cons.push(`朝向一般（${house.direction}）`);
    }
    if (house.year && house.year < 2000) {
      cons.push('房龄较老');
    }
    if (house.decoration && ['简装', '毛坯'].includes(house.decoration)) {
      cons.push('装修一般');
    }
    
    if (cons.length > 0) {
      cons.forEach(con => md += `- ⚠️ ${con}\n`);
    } else {
      md += '- 无明显劣势\n';
    }
    
    md += '\n---\n\n';
  });
  
  return md;
}

// 生成推荐
function generateRecommendation(ranking) {
  let md = '## 推荐建议\n\n';
  
  if (ranking.length === 0) return md;
  
  const top = ranking[0];
  const second = ranking[1];
  
  md += `### 🏆 首选推荐：**${top.house.name || '房源 1'}**\n\n`;
  md += `**综合评分**: ${top.total} 分\n\n`;
  md += '**推荐理由**:\n';
  
  if (top.scores.valueScore > 0) {
    md += `- 性价比指数：${top.scores.valueScore.toFixed(2)}\n`;
  }
  md += `- 楼层评分：${top.scores.floorScore}/5\n`;
  md += `- 朝向评分：${top.scores.directionScore}/5\n`;
  if (top.scores.houseAge < 30) {
    md += `- 房龄：${top.scores.houseAge}年\n`;
  }
  
  if (second) {
    md += `\n### 🥈 备选推荐：**${second.house.name || '房源 2'}**\n\n`;
    md += `**综合评分**: ${second.total} 分\n\n`;
    md += '可作为备选方案考虑。\n';
  }
  
  md += '\n---\n\n';
  md += '**注意**: 评分仅供参考，实际购房还需考虑以下因素：\n';
  md += '- 个人预算限制\n';
  md += '- 通勤距离\n';
  md += '- 学区需求\n';
  md += '- 周边配套\n';
  md += '- 个人偏好\n';
  md += '- 实地看房感受\n';
  
  return md;
}

// 主函数
function main() {
  console.log('🏠 房源对比工具启动');
  console.log(`📊 对比房源数：${files.length}`);
  console.log(`📏 对比指标：${options.metrics}`);
  console.log('');
  
  // 解析所有房源文件
  const houses = files.map((file, index) => {
    try {
      const resolvedPath = path.resolve(file);
      console.log(`📄 解析文件：${resolvedPath}`);
      
      if (!fs.existsSync(resolvedPath)) {
        console.warn(`⚠️  文件不存在：${resolvedPath}`);
        return null;
      }
      
      const house = parseHouseMarkdown(resolvedPath);
      console.log(`   ✅ 解析成功：${house.name || '未知房源'}`);
      return house;
    } catch (error) {
      console.warn(`⚠️  解析失败：${file} - ${error.message}`);
      return null;
    }
  }).filter(Boolean);
  
  if (houses.length < 2) {
    console.error('❌ 有效房源数量不足 2 个，无法对比');
    process.exit(1);
  }
  
  console.log('');
  console.log(`✅ 成功解析 ${houses.length} 个房源`);
  console.log('');
  
  // 解析对比指标
  const metrics = options.metrics.split(',').map(m => m.trim());
  
  // 生成 Markdown 报告
  const timestamp = new Date().toLocaleString('zh-CN');
  
  let md = `# 房源对比报告\n\n`;
  md += `**生成时间**: ${timestamp}\n`;
  md += `**对比房源数**: ${houses.length} 个\n`;
  md += `**对比指标**: ${metrics.map(m => getMetricName(m)).join('、')}\n\n`;
  md += `---\n\n`;
  
  // 对比表格
  md += `## 对比表格\n\n`;
  md += generateComparisonTable(houses, metrics);
  md += '\n';
  
  // 详细数据
  md += `## 详细数据\n\n`;
  houses.forEach((house, index) => {
    const name = house.name || `房源${index + 1}`;
    md += `### ${name}\n\n`;
    md += `- **价格**: ${getMetricValue(house, 'price')}\n`;
    md += `- **面积**: ${getMetricValue(house, 'area')}\n`;
    md += `- **单价**: ${getMetricValue(house, 'unitPrice')}\n`;
    md += `- **楼层**: ${getMetricValue(house, 'floor')}\n`;
    md += `- **朝向**: ${getMetricValue(house, 'direction')}\n`;
    md += `- **装修**: ${getMetricValue(house, 'decoration')}\n`;
    md += `- **年代**: ${getMetricValue(house, 'year')}\n`;
    md += `- **地址**: ${getMetricValue(house, 'address')}\n`;
    md += `- **性价比**: ${getMetricValue(house, 'valueScore')}\n`;
    if (house.url) {
      md += `- **链接**: ${house.url}\n`;
    }
    md += '\n';
  });
  
  // 优缺点分析
  md += generateAnalysis(houses);
  
  // 排名和推荐
  if (options.rank) {
    console.log('📊 计算综合排名...');
    const ranking = generateRanking(houses);
    md += generateRecommendation(ranking);
  }
  
  // 输出结果
  console.log('');
  if (options.output) {
    const outputPath = path.resolve(options.output);
    fs.writeFileSync(outputPath, md, 'utf-8');
    console.log(`💾 对比报告已保存到：${outputPath}`);
  } else {
    console.log('📄 对比报告:');
    console.log('');
    console.log(md);
  }
  
  console.log('');
  console.log('✅ 对比完成');
}

// 运行主函数
main();
