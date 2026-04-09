# House Fetcher 使用指南

## 快速开始

### 1. 安装依赖

首次使用前安装 npm 依赖：

```bash
cd /home/sean/.openclaw/workspace/skills/house-fetcher/scripts
npm install
```

这会自动安装：
- playwright-extra
- puppeteer-extra-plugin-stealth
- turndown
- commander

### 2. 安装 Playwright 浏览器

```bash
npx playwright install chromium
```

### 3. 测试运行

```bash
node fetch.js "https://sh.lianjia.com/ershoufang/pudong/" --wait 5000
```

---

## 完整使用流程

### 场景 1: 首次看房，探索区域

```bash
# 1. 抓取目标区域房源列表（3 页）
node fetch.js "https://sh.lianjia.com/ershoufang/pudong/" \
  --output ./pudong-houses.md \
  --pages 3 \
  --wait 5000

# 2. 查看输出文件，筛选意向房源
cat ./pudong-houses.md

# 3. 抓取意向房源详情
node fetch.js "https://sh.lianjia.com/ershoufang/107111444221.html" \
  --output ./house-1.md
```

### 场景 2: 对比多个小区

```bash
# 抓取多个小区房源
node fetch.js "https://sh.lianjia.com/xiaoqu/pudong-123/" \
  --output ./community-1.md

node fetch.js "https://sh.lianjia.com/xiaoqu/pudong-456/" \
  --output ./community-2.md

# 手动或使用工具对比
```

### 场景 3: 监控房价变化

```bash
# 定期抓取同一区域
node fetch.js "https://sh.lianjia.com/ershoufang/pudong/" \
  --output ./pudong-$(date +%Y%m%d).md \
  --pages 1

# 对比不同时间的文件
```

---

## 参数详解

### 必填参数

| 参数 | 说明 | 示例 |
|------|------|------|
| `url` | 房产网站 URL | `"https://sh.lianjia.com/ershoufang/pudong/"` |

### 可选参数

| 参数 | 默认值 | 说明 |
|------|--------|------|
| `--output, -o` | null | 输出文件路径（不填则输出到控制台） |
| `--pages, -p` | 1 | 抓取页数（仅列表页有效） |
| `--wait, -w` | 3000 | 等待时间毫秒（网站加载慢时增加） |
| `--type, -t` | auto | 输出类型：list/detail/auto |
| `--verbose, -v` | false | 详细输出模式 |

---

## 输出示例

### 列表页输出

```markdown
# 房源列表

**抓取时间**: 2026-04-09 18:00
**来源 URL**: https://sh.lianjia.com/ershoufang/pudong/
**总房源数**: 50 套

---

### 1. 陆家嘴花园
- **价格**: 850 万
- **面积**: 89㎡
- **楼层**: 中楼层
- **链接**: [查看详情](https://...)

---

### 2. 仁恒滨江园
- **价格**: 1200 万
- **面积**: 120㎡
- **楼层**: 高楼层
- **链接**: [查看详情](https://...)

---
```

### 详情页输出

```markdown
# 陆家嘴花园 - 3 室 2 厅

**价格**: 850 万
**单价**: 9.5 万/㎡
**户型**: 89㎡ | 中楼层 | 南向
**装修**: 精装
**年代**: 2015
**地址**: 浦东新区陆家嘴 XXX 路

## 房源描述

房源详细描述内容...

---
**链接**: https://...
**抓取时间**: 2026-04-09 18:00
```

---

## 常见问题

### Q1: 安装依赖失败

**解决**:
```bash
# 清理缓存
npm cache clean --force

# 删除 node_modules
rm -rf node_modules package-lock.json

# 重新安装
npm install

# 检查 Node.js 版本
node --version  # 需要 v18+
```

### Q2: 抓取结果为空

**解决**:
```bash
# 1. 增加等待时间
node fetch.js "<url>" --wait 10000

# 2. 使用调试模式检查
node debug.js "<url>"

# 3. 检查 URL 是否正确
# 确保是完整的 http/https URL
```

### Q3: 被网站拦截

**解决**:
- 降低抓取频率（增加 --wait）
- 减少抓取页数（--pages 1-3）
- 使用代理 IP（需要修改代码）
- 手动完成验证码后继续

### Q4: 选择器不匹配

**解决**:
```javascript
// 修改 scripts/fetch.js 中的 SELECTORS 配置
const SELECTORS = {
  lianjia: {
    list: {
      item: '.新的选择器',
      // ...
    },
  },
};
```

---

## 最佳实践

### 1. 控制频率

```bash
# ✅ 好的做法
node fetch.js "<url>" --wait 5000 --pages 3

# ❌ 避免
node fetch.js "<url>" --wait 1000 --pages 10
```

### 2. 及时保存

```bash
# 每次抓取都保存文件
node fetch.js "<url>" --output ./data/$(date +%Y%m%d-%H%M).md
```

### 3. 使用调试工具

```bash
# 遇到未知网站，先用 debug.js 测试
node debug.js "<url>"
```

### 4. 遵守规则

- ✅ 仅供个人使用
- ✅ 低频抓取
- ✅ 遵守 robots.txt
- ❌ 不要商业用途
- ❌ 不要高频抓取

---

## 扩展配置

### 添加新网站支持

编辑 `scripts/fetch.js`，在 SELECTORS 中添加：

```javascript
const SELECTORS = {
  // ... 现有配置
  newSite: {
    list: {
      container: '.列表容器选择器',
      item: '.房源项选择器',
      title: '.标题选择器',
      price: '.价格选择器',
      area: '.面积选择器',
      floor: '.楼层选择器',
      link: '链接选择器',
    },
    detail: {
      // 详情页选择器
    },
  },
};
```

### 自定义输出格式

修改 `generateListMarkdown` 或 `generateDetailMarkdown` 函数。

---

## 性能优化

### 加快抓取速度

```javascript
// 在 fetch.js 中添加
await page.setRequestInterception(true);
page.on('request', req => {
  if (['image', 'stylesheet', 'font'].includes(req.resourceType())) {
    req.abort();
  } else {
    req.continue();
  }
});
```

### 减少内存占用

```javascript
// 限制并发
const CONCURRENCY = 1;

// 定期清理
await page.close();
await browser.close();
```

---

## 更新日志

### v1.0.0 (2026-04-09)

- ✅ 初始版本
- ✅ 支持链家、贝壳、安居客
- ✅ 列表页和详情页抓取
- ✅ Markdown 输出
- ✅ Stealth 反爬虫
- ✅ 调试工具

---

## 许可证

MIT License - 仅供个人学习使用

---

## 支持

遇到问题或有改进建议，欢迎反馈。
