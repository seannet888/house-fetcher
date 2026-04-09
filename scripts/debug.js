#!/usr/bin/env node

/**
 * House Fetcher - 调试工具
 * 用于测试选择器和页面分析
 */

const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth');

const url = process.argv[2];

if (!url) {
  console.error('❌ 请提供 URL 参数');
  console.log('用法：node debug.js <url>');
  process.exit(1);
}

async function debug() {
  console.log(`🔍 调试模式：${url}`);
  console.log('');
  
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  
  const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 },
  });
  
  try {
    console.log('🌐 访问页面...');
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    
    console.log('✅ 页面加载成功');
    console.log('');
    
    // 获取页面标题
    const title = await page.title();
    console.log(`📄 页面标题：${title}`);
    console.log('');
    
    // 检测网站类型
    const site = url.includes('lianjia.com') ? 'lianjia' :
                 url.includes('ke.com') ? 'ke' :
                 url.includes('anjuke.com') ? 'anjuke' : 'generic';
    console.log(`🏷️  网站类型：${site}`);
    console.log('');
    
    // 尝试查找房源元素
    console.log('🔍 查找房源元素...');
    
    const elements = await page.evaluate(() => {
      const selectors = [
        '.houseList-item',
        '.house-card',
        '.prop-item',
        '[data-el="houseList"]',
        '.ershoufang-list',
      ];
      
      const results = {};
      
      selectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          results[selector] = {
            count: elements.length,
            sample: elements[0]?.textContent?.slice(0, 100),
          };
        }
      });
      
      return results;
    });
    
    if (Object.keys(elements).length > 0) {
      console.log('✅ 找到以下元素:');
      Object.entries(elements).forEach(([selector, data]) => {
        console.log(`  - ${selector}: ${data.count} 个`);
        console.log(`    示例：${data.sample}`);
      });
    } else {
      console.log('❌ 未找到常见房源元素');
      console.log('💡 可能需要手动检查页面结构');
    }
    
    console.log('');
    
    // 截图
    const screenshotPath = `/tmp/house-debug-${Date.now()}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`📸 截图已保存：${screenshotPath}`);
    
  } catch (error) {
    console.error('❌ 错误:', error.message);
  } finally {
    await browser.close();
    console.log('');
    console.log('✅ 调试完成');
  }
}

debug();
