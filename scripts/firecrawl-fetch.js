#!/usr/bin/env node

/**
 * House Fetcher - Firecrawl 抓取脚本
 * 
 * 使用 Firecrawl API 抓取房产网站房源信息
 * 支持 Cookie 注入，绕过反爬虫
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { program } = require('commander');

// 加载环境变量
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const FIRECRAWL_API_KEY = process.env.FIRECRAWL_API_KEY;

// 命令行参数
program
  .description('使用 Firecrawl 抓取房产网站房源')
  .argument('<url>', '房产网站 URL')
  .option('-o, --output <path>', '输出文件路径', null)
  .option('-c, --cookie <cookie>', '链家 Cookie（人机验证后）', null)
  .option('-w, --wait <ms>', '等待时间（毫秒）', '5000')
  .option('--only-main', '仅主内容', false)
  .helpOption('-h, --help')
  .parse(process.argv);

const options = program.opts();
const url = program.args[0];

// 验证 API Key
if (!FIRECRAWL_API_KEY) {
  console.error('❌ 错误：FIRECRAWL_API_KEY 未配置');
  console.error('请复制 .env.example 为 .env 并填入 API Key');
  process.exit(1);
}

if (!url) {
  console.error('❌ 请提供 URL 参数');
  console.log('用法：node firecrawl-fetch.js <url> [选项]');
  process.exit(1);
}

// 构建 curl 命令
function buildCommand() {
  let data = `{
    "url": "${url}",
    "formats": ["markdown"],
    "waitFor": ${options.wait}`;
  
  if (options.onlyMain) {
    data += `,\n    "onlyMainContent": true`;
  }
  
  if (options.cookie) {
    data += `,\n    "headers": {\n      "Cookie": "${options.cookie}",\n      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"\n    }`;
  }
  
  data += `\n  }`;
  
  return `curl -s -X POST 'https://api.firecrawl.dev/v2/scrape' \\
    -H 'Authorization: Bearer ${FIRECRAWL_API_KEY}' \\
    -H 'Content-Type: application/json' \\
    -d '${data}'`;
}

// 主函数
function main() {
  console.log('🕷️  House Fetcher - Firecrawl');
  console.log(`📍 目标 URL: ${url}`);
  console.log(`⏳ 等待时间：${options.wait}ms`);
  if (options.cookie) {
    console.log('🍪 Cookie: 已提供');
  }
  console.log('');
  
  try {
    // 执行抓取
    console.log('🚀 正在抓取...');
    const result = execSync(buildCommand(), { encoding: 'utf-8' });
    
    // 解析响应
    let response;
    try {
      response = JSON.parse(result);
    } catch (e) {
      console.error('❌ 响应解析失败:', result);
      process.exit(1);
    }
    
    if (response.error) {
      console.error('❌ API 错误:', response.error);
      process.exit(1);
    }
    
    const markdown = response.data?.markdown;
    
    if (!markdown) {
      console.error('❌ 未获取到内容');
      process.exit(1);
    }
    
    // 检查是否返回验证码
    if (markdown.includes('人机验证') || markdown.includes('CAPTCHA')) {
      console.error('⚠️  需要人机验证');
      console.error('请在浏览器完成验证后复制新的 Cookie');
      process.exit(1);
    }
    
    // 输出结果
    console.log('✅ 抓取成功');
    
    if (options.output) {
      const outputPath = path.resolve(options.output);
      fs.writeFileSync(outputPath, markdown, 'utf-8');
      console.log(`💾 已保存到：${outputPath}`);
    } else {
      console.log('📄 输出内容:');
      console.log('');
      console.log(markdown.substring(0, 2000) + '...');
    }
    
  } catch (error) {
    console.error('❌ 错误:', error.message);
    process.exit(1);
  }
}

// 运行主函数
main();
