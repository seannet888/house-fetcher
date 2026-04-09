#!/usr/bin/env node

/**
 * House Fetcher - 房产网站爬虫
 * 使用 Playwright + Stealth 插件抓取房产网站房源信息
 */

const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth');
const TurndownService = require('turndown');
const { program } = require('commander');
const path = require('path');
const fs = require('fs');

// 启用 Stealth 插件
chromium.use(stealth());

// 命令行参数
program
  .description('房产网站房源抓取工具')
  .argument('<url>', '房产网站 URL')
  .option('-o, --output <path>', '输出文件路径', null)
  .option('-p, --pages <number>', '抓取页数', '1')
  .option('-w, --wait <ms>', '等待时间（毫秒）', '3000')
  .option('-t, --type <type>', '输出类型：list 或 detail', 'auto')
  .option('-v, --verbose', '详细输出', false)
  .helpOption('-h, --help')
  .parse(process.argv);

const options = program.opts();

// 房产网站选择器配置
const SELECTORS = {
  lianjia: {
    list: {
      container: '[data-el="list"]',
      item: '[data-el="ershoufangListItem"]',
      title: '.title',
      price: '.totalPrice',
      area: '.area',
      floor: '.floor',
      link: 'a[href*="/ershoufang/"]',
    },
    detail: {
      title: 'h1',
      price: '.housePrice',
      unitPrice: '.unitPrice',
      area: '.area',
      floor: '.floor',
      direction: '.direction',
      decoration: '.decoration',
      year: '.year',
      address: '.address',
      description: '.houseDescription',
    },
  },
  ke: {
    list: {
      container: '.house-list',
      item: '.house-card',
      title: '.house-title',
      price: '.price',
      area: '.area',
      floor: '.floor',
      link: 'a[href*="/ershoufang/"]',
    },
    detail: {
      title: 'h1',
      price: '.price',
      unitPrice: '.unitPrice',
      area: '.area',
      floor: '.floor',
      direction: '.direction',
      decoration: '.decoration',
      year: '.year',
      address: '.address',
      description: '.description',
    },
  },
  anjuke: {
    list: {
      container: '.prop-list',
      item: '.prop-item',
      title: '.prop-title',
      price: '.prop-price',
      area: '.prop-area',
      floor: '.prop-floor',
      link: 'a[href*="/ershoufang/"]',
    },
    detail: {
      title: 'h1',
      price: '.price',
      unitPrice: '.unit-price',
      area: '.area',
      floor: '.floor',
      direction: '.direction',
      decoration: '.decoration',
      year: '.year',
      address: '.address',
      description: '.description',
    },
  },
};

// 识别网站类型
function detectSite(url) {
  if (url.includes('lianjia.com')) return 'lianjia';
  if (url.includes('ke.com')) return 'ke';
  if (url.includes('anjuke.com')) return 'anjuke';
  return 'generic';
}

// 判断是列表页还是详情页
function detectPageType(url, html) {
  if (options.type !== 'auto') return options.type;
  
  if (url.includes('.html') || url.includes('/ershoufang/1')) {
    return 'detail';
  }
  
  // 检查页面内容
  const site = detectSite(url);
  const selectors = SELECTORS[site] || SELECTORS.lianjia;
  
  if (html.includes(selectors.list.container)) {
    return 'list';
  }
  
  return 'detail';
}

// 抓取列表页
async function scrapeList(page, url, site) {
  const selectors = SELECTORS[site]?.list || SELECTORS.lianjia.list;
  
  // 等待房源列表加载
  await page.waitForSelector(selectors.container, { timeout: 10000 });
  await page.waitForTimeout(parseInt(options.wait));
  
  // 提取房源数据
  const houses = await page.evaluate((selectors) => {
    const items = document.querySelectorAll(selectors.item);
    const results = [];
    
    items.forEach(item => {
      const titleEl = item.querySelector(selectors.title);
      const priceEl = item.querySelector(selectors.price);
      const areaEl = item.querySelector(selectors.area);
      const floorEl = item.querySelector(selectors.floor);
      const linkEl = item.querySelector(selectors.link);
      
      if (titleEl && priceEl) {
        results.push({
          title: titleEl.textContent?.trim() || '',
          price: priceEl.textContent?.trim() || '',
          area: areaEl?.textContent?.trim() || '',
          floor: floorEl?.textContent?.trim() || '',
          url: linkEl?.href || '',
        });
      }
    });
    
    return results;
  }, selectors);
  
  return houses;
}

// 抓取详情页
async function scrapeDetail(page, url, site) {
  const selectors = SELECTORS[site]?.detail || SELECTORS.lianjia.detail;
  
  // 等待详情页加载
  await page.waitForSelector(selectors.title, { timeout: 10000 });
  await page.waitForTimeout(parseInt(options.wait));
  
  // 提取房源数据
  const house = await page.evaluate((selectors) => {
    const titleEl = document.querySelector(selectors.title);
    const priceEl = document.querySelector(selectors.price);
    const unitPriceEl = document.querySelector(selectors.unitPrice);
    const areaEl = document.querySelector(selectors.area);
    const floorEl = document.querySelector(selectors.floor);
    const directionEl = document.querySelector(selectors.direction);
    const decorationEl = document.querySelector(selectors.decoration);
    const yearEl = document.querySelector(selectors.year);
    const addressEl = document.querySelector(selectors.address);
    const descriptionEl = document.querySelector(selectors.description);
    
    return {
      title: titleEl?.textContent?.trim() || '',
      price: priceEl?.textContent?.trim() || '',
      unitPrice: unitPriceEl?.textContent?.trim() || '',
      area: areaEl?.textContent?.trim() || '',
      floor: floorEl?.textContent?.trim() || '',
      direction: directionEl?.textContent?.trim() || '',
      decoration: decorationEl?.textContent?.trim() || '',
      year: yearEl?.textContent?.trim() || '',
      address: addressEl?.textContent?.trim() || '',
      description: descriptionEl?.textContent?.trim() || '',
      url: window.location.href,
    };
  }, selectors);
  
  return house;
}

// 生成 Markdown 输出（列表页）
function generateListMarkdown(houses, url) {
  const timestamp = new Date().toLocaleString('zh-CN');
  
  let md = `# 房源列表\n\n`;
  md += `**抓取时间**: ${timestamp}\n`;
  md += `**来源 URL**: ${url}\n`;
  md += `**总房源数**: ${houses.length} 套\n\n`;
  md += `---\n\n`;
  
  houses.forEach((house, index) => {
    md += `### ${index + 1}. ${house.title}\n\n`;
    md += `- **价格**: ${house.price}\n`;
    md += `- **面积**: ${house.area}\n`;
    md += `- **楼层**: ${house.floor}\n`;
    md += `- **链接**: [查看详情](${house.url})\n\n`;
    md += `---\n\n`;
  });
  
  return md;
}

// 生成 Markdown 输出（详情页）
function generateDetailMarkdown(house) {
  const timestamp = new Date().toLocaleString('zh-CN');
  
  let md = `# ${house.title}\n\n`;
  md += `**价格**: ${house.price}\n`;
  md += `**单价**: ${house.unitPrice}\n`;
  md += `**户型**: ${house.area} | ${house.floor} | ${house.direction}\n`;
  md += `**装修**: ${house.decoration}\n`;
  md += `**年代**: ${house.year}\n`;
  md += `**地址**: ${house.address}\n\n`;
  
  if (house.description) {
    md += `## 房源描述\n\n`;
    md += `${house.description}\n\n`;
  }
  
  md += `---\n`;
  md += `**链接**: ${house.url}\n`;
  md += `**抓取时间**: ${timestamp}\n`;
  
  return md;
}

// 主函数
async function main() {
  const url = program.args[0];
  
  if (!url) {
    console.error('❌ 请提供 URL 参数');
    console.log('用法：node fetch.js <url> [选项]');
    console.log('示例：node fetch.js "https://sh.lianjia.com/ershoufang/pudong/"');
    process.exit(1);
  }
  
  console.log(`🏠 House Fetcher 启动`);
  console.log(`📍 目标 URL: ${url}`);
  console.log(`⏳ 等待时间：${options.wait}ms`);
  console.log(`📄 抓取页数：${options.pages}`);
  console.log('');
  
  let browser;
  
  try {
    // 启动浏览器
    console.log('🚀 启动浏览器...');
    browser = await chromium.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
      ],
    });
    
    // 创建页面
    const page = await browser.newPage({
      viewport: { width: 1920, height: 1080 },
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    });
    
    // 访问页面
    console.log('🌐 访问页面...');
    await page.goto(url, {
      waitUntil: 'networkidle',
      timeout: 30000,
    });
    
    // 识别网站类型和页面类型
    const site = detectSite(url);
    console.log(`🏷️  网站类型：${site}`);
    
    const html = await page.content();
    const pageType = detectPageType(url, html);
    console.log(`📄 页面类型：${pageType}`);
    console.log('');
    
    let result;
    let markdown;
    
    if (pageType === 'list') {
      // 抓取列表页
      console.log('📋 抓取房源列表...');
      result = await scrapeList(page, url, site);
      console.log(`✅ 抓取到 ${result.length} 套房源`);
      markdown = generateListMarkdown(result, url);
    } else {
      // 抓取详情页
      console.log('🏠 抓取房源详情...');
      result = await scrapeDetail(page, url, site);
      console.log(`✅ 抓取完成`);
      markdown = generateDetailMarkdown(result);
    }
    
    // 输出结果
    console.log('');
    if (options.output) {
      const outputPath = path.resolve(options.output);
      fs.writeFileSync(outputPath, markdown, 'utf-8');
      console.log(`💾 已保存到：${outputPath}`);
    } else {
      console.log('📄 输出内容:');
      console.log('');
      console.log(markdown);
    }
    
    // 关闭浏览器
    await browser.close();
    
    console.log('');
    console.log('✅ 抓取完成');
    
  } catch (error) {
    console.error('❌ 错误:', error.message);
    
    if (error.message.includes('Timeout')) {
      console.log('💡 提示：尝试增加 --wait 参数或检查网络连接');
    } else if (error.message.includes('Selector')) {
      console.log('💡 提示：网站结构可能已变化，需要更新选择器配置');
    }
    
    if (browser) {
      await browser.close();
    }
    
    process.exit(1);
  }
}

// 运行主函数
main();
