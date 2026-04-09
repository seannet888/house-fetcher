#!/usr/bin/env node

/**
 * House Fetcher 自动化工作流（增强版）
 * 
 * 流程:
 * 1. 加载环境变量（API Key + 频率限制）
 * 2. 提示用户输入 Cookie
 * 3. 使用 Firecrawl 抓取房源（带频率限制）
 * 4. 解析 Markdown 数据
 * 5. 生成 house-fetcher 格式
 * 6. 运行对比工具
 * 
 * 改进：添加可观测性（warnings + raw_snippet）
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

// 加载环境变量
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const SCRIPTS_DIR = __dirname;
const ROOT_DIR = path.dirname(SCRIPTS_DIR);
const OUTPUT_DIR = process.env.OUTPUT_DIR || './output';
const FIRECRAWL_API_KEY = process.env.FIRECRAWL_API_KEY;
const RATE_LIMIT_SECONDS = parseInt(process.env.RATE_LIMIT_SECONDS) || 2;
const HTTP_TIMEOUT = parseInt(process.env.HTTP_TIMEOUT) || 25;

// 验证 API Key
if (!FIRECRAWL_API_KEY) {
  console.error('❌ 错误：FIRECRAWL_API_KEY 未配置');
  console.error('请复制 .env.example 为 .env 并填入 API Key');
  process.exit(1);
}

// 频率限制
function rateLimit() {
  return new Promise(resolve => setTimeout(resolve, RATE_LIMIT_SECONDS * 1000));
}

// 1. 获取用户 Cookie
async function getCookie() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  return new Promise((resolve) => {
    console.log('\n🏠 House Fetcher 自动化工作流（增强版）\n');
    console.log('请输入链家 Cookie（人机验证后的）:');
    console.log('获取方法：F12 → Application → Cookies → 复制所有 Cookie 值\n');
    rl.question('Cookie: ', (cookie) => {
      rl.close();
      resolve(cookie.trim());
    });
  });
}

// 2. 获取目标 URL
async function getTargetURL() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  return new Promise((resolve) => {
    const defaultURL = process.env.DEFAULT_URL || 'https://sh.lianjia.com/ershoufang/pudong/';
    rl.question(`目标 URL（默认：${defaultURL}）: `, (url) => {
      rl.close();
      resolve(url.trim() || defaultURL);
    });
  });
}

// 3. 使用 Firecrawl 抓取
async function scrapeWithFirecrawl(url, cookie) {
  console.log(`\n🕷️  正在抓取：${url}`);
  console.log(`🔄 频率限制：${RATE_LIMIT_SECONDS}s`);
  console.log(`⏱️  超时时间：${HTTP_TIMEOUT}s`);
  
  // 频率限制
  await rateLimit();
  
  const outputFile = path.join(SCRIPTS_DIR, 'lianjia-raw.md');
  
  // 构建 curl 命令
  const command = `curl -s -X POST 'https://api.firecrawl.dev/v2/scrape' \\
    -H 'Authorization: Bearer ${FIRECRAWL_API_KEY}' \\
    -H 'Content-Type: application/json' \\
    -d '{
      "url": "${url}",
      "formats": ["markdown", "structuredData"],
      "waitFor": ${process.env.DEFAULT_WAIT || 5000},
      "timeout": ${HTTP_TIMEOUT * 1000},
      "onlyMainContent": true,
      "headers": {
        "Cookie": "${cookie}",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
      }
    }' > "${outputFile}"`;
  
  try {
    execSync(command, { stdio: 'pipe' });
    
    const result = fs.readFileSync(outputFile, 'utf-8');
    let response;
    
    try {
      response = JSON.parse(result);
    } catch (e) {
      console.error('❌ 响应解析失败');
      return null;
    }
    
    const markdown = response.data?.markdown;
    
    if (!markdown) {
      console.error('❌ 未获取到内容');
      return null;
    }
    
    // 检测警告
    const warnings = [];
    if (markdown.includes('人机验证') || markdown.includes('CAPTCHA')) {
      warnings.push('captcha_detected');
    }
    if (markdown.includes('登录') || markdown.includes('login')) {
      warnings.push('login_required');
    }
    if (markdown.includes('访问被拒绝')) {
      warnings.push('access_denied');
    }
    
    if (warnings.length > 0) {
      console.log('⚠️  警告:', warnings.join(', '));
      
      if (warnings.includes('captcha_detected') || warnings.includes('login_required')) {
        console.error('❌ 需要完成人机验证或登录');
        return null;
      }
    }
    
    console.log('✅ 抓取成功');
    return markdown;
  } catch (error) {
    console.error('❌ 抓取失败:', error.message);
    return null;
  }
}

// 4. 解析 Markdown 数据
function parseMarkdown(markdown) {
  console.log('\n📋 正在解析房源数据...');
  
  const houses = [];
  const lines = markdown.split('\n');
  
  let currentHouse = null;
  
  for (const line of lines) {
    // 匹配房源标题
    const titleMatch = line.match(/^\[([^\]]+)\]\(([^)]+)\)/);
    if (titleMatch && titleMatch[1].includes('室')) {
      if (currentHouse) {
        houses.push(currentHouse);
      }
      
      currentHouse = {
        name: titleMatch[1].split(' ')[0],
        layout: titleMatch[1].split(' ')[1] || '',
        url: titleMatch[2],
        price: null,
        area: null,
        floor: '',
        direction: '',
        decoration: '',
        year: null,
        address: ''
      };
    }
    
    // 匹配价格
    const priceMatch = line.match(/(\d+)\s*_万_/);
    if (priceMatch && currentHouse) {
      currentHouse.price = parseInt(priceMatch[1]);
    }
    
    // 匹配面积和户型信息
    const infoMatch = line.match(/(\d+(?:\.\d+)?)\s*平米\s*\|\s*([东南西北]+)\s*\|\s*([^|]+)\s*\|\s*([^\|]+)\s*\|\s*(\d{4})/);
    if (infoMatch && currentHouse) {
      currentHouse.area = parseFloat(infoMatch[1]);
      currentHouse.direction = infoMatch[2];
      currentHouse.decoration = infoMatch[3];
      currentHouse.floor = infoMatch[4];
      currentHouse.year = parseInt(infoMatch[5]);
    }
  }
  
  if (currentHouse) {
    houses.push(currentHouse);
  }
  
  console.log(`✅ 解析完成：${houses.length} 套房源`);
  return houses;
}

// 5. 生成 house-fetcher 格式
function generateHouseFormat(houses) {
  console.log('\n📝 正在生成房源文件...');
  
  const outputDir = path.join(SCRIPTS_DIR, OUTPUT_DIR);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  houses.forEach((house, index) => {
    if (!house.price || !house.area) return;
    
    const content = `# ${house.name} - ${house.layout}

**价格**: ${house.price}万
**单价**: ${(house.price / house.area).toFixed(1)}万/㎡
**户型**: ${house.area}㎡ | ${house.floor} | ${house.direction}向
**装修**: ${house.decoration}
**年代**: ${house.year}
**地址**: ${house.address || '待定'}
**链接**: ${house.url}

## 房源亮点
- 自动抓取房源
- 数据待完善

---
**抓取时间**: ${new Date().toLocaleString('zh-CN')}
**来源**: 链家网
`;
    
    const filename = path.join(outputDir, `house${index + 1}.md`);
    fs.writeFileSync(filename, content, 'utf-8');
  });
  
  console.log(`✅ 生成 ${houses.length} 个房源文件到 ${outputDir}`);
}

// 6. 运行对比工具
function runCompare() {
  console.log('\n📊 正在生成对比报告...');
  
  const outputDir = path.join(SCRIPTS_DIR, OUTPUT_DIR);
  const houseFiles = fs.readdirSync(outputDir).filter(f => f.startsWith('house') && f.endsWith('.md'));
  
  if (houseFiles.length < 2) {
    console.log('⚠️  至少需要 2 个房源才能对比');
    return;
  }
  
  const files = houseFiles.map(f => path.join(OUTPUT_DIR, f)).join(' ');
  const command = `node compare.js ${files} -o ${path.join(OUTPUT_DIR, 'comparison.md')} -r`;
  
  try {
    execSync(command, { stdio: 'inherit', cwd: SCRIPTS_DIR });
    console.log(`✅ 对比完成：${path.join(OUTPUT_DIR, 'comparison.md')}`);
  } catch (error) {
    console.error('❌ 对比失败:', error.message);
  }
}

// 主流程
async function main() {
  try {
    const cookie = await getCookie();
    const url = await getTargetURL();
    
    const markdown = await scrapeWithFirecrawl(url, cookie);
    if (!markdown) {
      process.exit(1);
    }
    
    const houses = parseMarkdown(markdown);
    if (houses.length === 0) {
      console.error('❌ 未解析到房源数据');
      process.exit(1);
    }
    
    generateHouseFormat(houses);
    runCompare();
    
    console.log('\n🎉 完成！查看输出目录:', path.join(SCRIPTS_DIR, OUTPUT_DIR));
  } catch (error) {
    console.error('\n❌ 错误:', error.message);
    process.exit(1);
  }
}

main();
