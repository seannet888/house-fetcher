#!/usr/bin/env node

/**
 * House Fetcher - Firecrawl 抓取脚本（增强版）
 * 
 * 使用 Firecrawl API 抓取房产网站房源信息
 * 支持 Cookie 注入，绕过反爬虫
 * 添加可观测性：warnings + raw_snippet
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { program } = require('commander');

// 加载环境变量
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const FIRECRAWL_API_KEY = process.env.FIRECRAWL_API_KEY;
const RATE_LIMIT_SECONDS = parseInt(process.env.RATE_LIMIT_SECONDS) || 2;
const HTTP_TIMEOUT = parseInt(process.env.HTTP_TIMEOUT) || 25;
const USER_AGENT = process.env.USER_AGENT || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
const INCLUDE_JSONLD = process.env.INCLUDE_JSONLD === 'true';

// 命令行参数
program
  .description('使用 Firecrawl 抓取房产网站房源（增强可观测性）')
  .argument('<url>', '房产网站 URL')
  .option('-o, --output <path>', '输出文件路径', null)
  .option('-c, --cookie <cookie>', '链家 Cookie（人机验证后）', null)
  .option('-w, --wait <ms>', '等待时间（毫秒）', '5000')
  .option('--only-main', '仅主内容', false)
  .option('--json', '输出 JSON 格式（包含 warnings 和 raw_snippet）', false)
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

// 频率限制
function rateLimit() {
  return new Promise(resolve => {
    setTimeout(resolve, RATE_LIMIT_SECONDS * 1000);
  });
}

// 构建 curl 命令
function buildCommand() {
  let formats = '["markdown"';
  if (INCLUDE_JSONLD) {
    formats += ', "structuredData"';
  }
  formats += ']';
  
  let data = `{
    "url": "${url}",
    "formats": ${formats},
    "waitFor": ${options.wait},
    "timeout": ${HTTP_TIMEOUT * 1000}`;
  
  if (options.onlyMain) {
    data += `,\n    "onlyMainContent": true`;
  }
  
  if (options.cookie) {
    data += `,\n    "headers": {\n      "Cookie": "${options.cookie}",\n      "User-Agent": "${USER_AGENT}"\n    }`;
  } else {
    data += `,\n    "headers": {\n      "User-Agent": "${USER_AGENT}"\n    }`;
  }
  
  data += `\n  }`;
  
  return `curl -s -X POST 'https://api.firecrawl.dev/v2/scrape' \\
    -H 'Authorization: Bearer ${FIRECRAWL_API_KEY}' \\
    -H 'Content-Type: application/json' \\
    -d '${data}'`;
}

// 检测警告
function detectWarnings(markdown, rawHtml) {
  const warnings = [];
  
  if (markdown.includes('人机验证') || markdown.includes('CAPTCHA')) {
    warnings.push('captcha_detected');
  }
  
  if (markdown.includes('登录') || markdown.includes('login')) {
    warnings.push('login_required');
  }
  
  if (markdown.includes('访问被拒绝') || markdown.includes('access denied')) {
    warnings.push('access_denied');
  }
  
  if (markdown.includes('403') || markdown.includes('404')) {
    warnings.push('http_error');
  }
  
  if (!markdown || markdown.length < 100) {
    warnings.push('content_too_short');
  }
  
  return warnings;
}

// 主函数
async function main() {
  console.log('🕷️  House Fetcher - Firecrawl (增强版)');
  console.log(`📍 目标 URL: ${url}`);
  console.log(`⏳ 等待时间：${options.wait}ms`);
  console.log(`🔄 频率限制：${RATE_LIMIT_SECONDS}s`);
  if (options.cookie) {
    console.log('🍪 Cookie: 已提供');
  }
  console.log('');
  
  try {
    // 频率限制
    await rateLimit();
    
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
    const structuredData = response.data?.structuredData;
    
    if (!markdown) {
      console.error('❌ 未获取到内容');
      process.exit(1);
    }
    
    // 检测警告
    const warnings = detectWarnings(markdown, result);
    
    // 检查是否返回验证码
    if (warnings.includes('captcha_detected') || warnings.includes('login_required')) {
      console.error('⚠️  需要人机验证或登录');
      console.error('请在浏览器完成验证后复制新的 Cookie');
      
      if (options.json) {
        console.log(JSON.stringify({
          success: false,
          warnings: warnings,
          timestamp: new Date().toISOString()
        }, null, 2));
      }
      
      process.exit(1);
    }
    
    // 输出结果
    console.log('✅ 抓取成功');
    
    if (warnings.length > 0) {
      console.log('⚠️  警告:', warnings.join(', '));
    }
    
    if (options.json) {
      // JSON 输出（包含可观测性数据）
      const output = {
        success: true,
        data: {
          markdown: markdown,
          structuredData: structuredData || null
        },
        metadata: {
          url: url,
          timestamp: new Date().toISOString(),
          warnings: warnings,
          rawSnippet: markdown.substring(0, 1000) + '...'
        }
      };
      
      if (options.output) {
        const outputPath = path.resolve(options.output);
        fs.writeFileSync(outputPath, JSON.stringify(output, null, 2), 'utf-8');
        console.log(`💾 JSON 已保存到：${outputPath}`);
      } else {
        console.log(JSON.stringify(output, null, 2));
      }
    } else {
      // Markdown 输出
      if (options.output) {
        const outputPath = path.resolve(options.output);
        fs.writeFileSync(outputPath, markdown, 'utf-8');
        console.log(`💾 已保存到：${outputPath}`);
      } else {
        console.log('📄 输出内容:');
        console.log('');
        console.log(markdown.substring(0, 2000) + '...');
      }
    }
    
  } catch (error) {
    console.error('❌ 错误:', error.message);
    
    if (options.json) {
      console.log(JSON.stringify({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      }, null, 2));
    }
    
    process.exit(1);
  }
}

// 运行主函数
main();
