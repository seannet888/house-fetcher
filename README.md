# House Fetcher - 房产网站爬虫技能

> 使用 Firecrawl 或 Playwright 抓取链家、贝壳、安居客等房产网站房源信息，自动生成对比报告。

**版本**: 2.1.0  
**许可**: MIT  
**作者**: sean

---

## ⚠️ 法律免责声明

- ✅ 仅供个人学习使用
- ⚠️ 使用前请阅读网站服务条款
- ⚠️ 低频抓取，避免对网站造成压力
- ⚠️ 数据仅供参考，以实际为准
- ⚠️ 使用者自行承担法律责任

---

## 🚀 快速开始

### 前置条件

- ✅ Node.js v18+ (推荐 v22)
- ✅ npm 包管理器
- ✅ Firecrawl API Key

### 1. 安装依赖

```bash
cd scripts
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，填入 Firecrawl API Key
```

### 3. 运行自动化工作流

```bash
node workflow.js
```

### 4. 测试安装

```bash
# 验证 Node.js 版本
node --version  # 应该显示 v18+ 或 v22+

# 测试 Firecrawl
node firecrawl-fetch.js "https://example.com" -o test.md
cat test.md  # 应该显示 example.com 内容
```

**完成！** 🎉

---

## 📋 目录

- [功能特性](#-功能特性)
- [快速开始](#-快速开始)
- [使用方法](#-使用方法)
- [环境变量](#-环境变量)
- [Cookie 获取](#-cookie-获取)
- [输出格式](#-输出格式)
- [文件结构](#-文件结构)
- [安全说明](#-安全说明)
- [常见问题](#-常见问题)
- [更新日志](#-更新日志)

---

## ✨ 功能特性

### 核心功能

- ✅ **Firecrawl 集成** - 专业反爬虫，支持 JS 渲染
- ✅ **Cookie 支持** - 使用登录 Cookie 绕过验证
- ✅ **自动化工作流** - 一键完成抓取→解析→对比
- ✅ **结构化输出** - 提取关键字段（价格、面积、户型等）
- ✅ **对比工具** - 自动生成对比报告和推荐

### 支持网站

| 网站 | 支持度 | 要求 |
|------|--------|------|
| 链家 | ⭐⭐⭐⭐⭐ | Cookie（人机验证后） |
| 贝壳 | ⭐⭐⭐⭐ | Cookie |
| 安居客 | ⭐⭐⭐ | 可选 Cookie |
| 房天下 | ⭐⭐⭐ | 可选 Cookie |

---

## 📖 使用方法

### 方法 1: 自动化工作流（推荐）

```bash
cd scripts
node workflow.js
```

**流程**:
1. 输入链家 Cookie
2. 输入目标 URL
3. 自动抓取房源
4. 自动生成对比报告

### 方法 2: 手动抓取

```bash
# Firecrawl（需要 Cookie）
node firecrawl-fetch.js "<url>" --cookie "xxx" -o output.md

# Playwright（简单网站）
node fetch.js "<url>" -o output.md --type list
```

### 方法 3: 对比房源

```bash
node compare.js house1.md house2.md house3.md -o comparison.md -r
```

---

## 🔐 环境变量

### 配置步骤

1. **复制模板**
   ```bash
   cp .env.example .env
   ```

2. **编辑 .env**
   ```bash
   # Firecrawl API Key（必填）
   FIRECRAWL_API_KEY=fc-your-api-key-here
   
   # 默认 URL（可选）
   DEFAULT_URL=https://sh.lianjia.com/ershoufang/pudong/
   
   # 等待时间（可选）
   DEFAULT_WAIT=5000
   ```

3. **获取 API Key**
   - 访问 https://firecrawl.dev
   - 注册账户
   - 获取 API Key

### 环境变量列表

| 变量 | 必填 | 说明 |
|------|------|------|
| `FIRECRAWL_API_KEY` | ✅ | Firecrawl API Key |
| `DEFAULT_URL` | ❌ | 默认抓取 URL |
| `DEFAULT_WAIT` | ❌ | 默认等待时间（毫秒） |
| `DEFAULT_PAGES` | ❌ | 默认抓取页数 |
| `OUTPUT_DIR` | ❌ | 输出目录 |

---

## 🍪 Cookie 获取

### 链家/贝壳需要 Cookie

**步骤**:

1. **打开浏览器** (Chrome/Edge)
2. **访问链家网站** (https://sh.lianjia.com)
3. **登录账户**
4. **完成人机验证**（如果有）
5. **按 F12** 打开开发者工具
6. **进入 Application → Cookies**
7. **复制所有 Cookie 值**
8. **粘贴到工作流脚本**

### Cookie 格式

```
select_city=310000; lianjia_uuid=xxx; lianjia_token=xxx; security_ticket=xxx; ...
```

### 注意事项

- ⚠️ Cookie 会过期，需定期更新
- ⚠️ 不要分享 Cookie
- ⚠️ Cookie 仅用于本次抓取

---

## 📄 输出格式

### 房源详情 (house1.md)

```markdown
# 小区名称 - 户型

**价格**: 850 万
**单价**: 9.5 万/㎡
**户型**: 89㎡ | 中楼层 | 南向
**装修**: 精装
**年代**: 2015
**地址**: 浦东新区 XXX 路
**链接**: https://...

## 房源亮点
- 自动抓取房源
- 数据待完善
```

### 对比报告 (comparison.md)

```markdown
# 房源对比报告

**对比房源数**: 3 个

## 对比表格
| 房源 | 价格 | 面积 | 单价 | 楼层 | 朝向 |
|------|------|------|------|------|------|
| 小区 A | 850 万 | 89㎡ | 9.5 | 中楼层 | 南 |
| 小区 B | 1200 万 | 120㎡ | 10 | 高楼层 | 东南 |

## 推荐建议
### 🏆 首选推荐：小区 A
**综合评分**: 8.52 分

**推荐理由**:
- 性价比指数：10.47
- 楼层评分：5/5
- 朝向评分：5/5
```

---

## 📁 文件结构

```
house-fetcher/
├── SKILL.md                      # 主技能文件
├── README.md                     # 详细文档
├── .env                          # 环境变量（不提交）
├── .env.example                  # 环境变量模板
├── .gitignore                    # Git 忽略配置
├── scripts/
│   ├── fetch.js                  # Playwright 抓取
│   ├── firecrawl-fetch.js        # Firecrawl 抓取
│   ├── compare.js                # 对比工具
│   ├── workflow.js               # 自动化工作流
│   ├── debug.js                  # 调试工具
│   └── package.json              # 依赖配置
└── references/
    ├── usage-guide.md            # 使用指南
    ├── compare-guide.md          # 对比指南
    └── workflow-guide.md         # 工作流指南
```

---

## 🔒 安全说明

### API Key 保护

- ✅ API Key 存储在 `.env` 文件
- ✅ `.env` 已添加到 `.gitignore`
- ✅ 不要将 `.env` 提交到版本控制
- ✅ 不要公开分享 API Key

### Cookie 安全

- ✅ Cookie 仅用于本次抓取
- ✅ 不存储 Cookie 到文件
- ✅ 使用后立即丢弃
- ⚠️ Cookie 过期时间较短

### 法律合规

- ✅ 仅供个人学习使用
- ✅ 遵守网站服务条款
- ✅ 低频抓取
- ❌ 不要商业用途
- ❌ 不要高频抓取

---

## ❓ 常见问题

### Q: 为什么抓取返回验证码？

**A**: 链家/贝壳有反爬虫保护，需要：
1. 在浏览器完成人机验证
2. 复制验证后的 Cookie
3. 使用 Firecrawl + Cookie 抓取

### Q: Cookie 在哪里获取？

**A**: F12 → Application → Cookies → 复制所有值

### Q: Firecrawl API Key 免费吗？

**A**: Firecrawl 有免费额度，超出后需付费。查看 https://firecrawl.dev 定价。

### Q: 如何对比多个房源？

**A**: 使用 `node compare.js house1.md house2.md house3.md -r`

### Q: 依赖安装失败？

**A**: 
```bash
# 清理缓存
npm cache clean --force

# 删除 node_modules
rm -rf node_modules package-lock.json

# 重新安装
npm install
```

---

## 📝 更新日志

### v2.0.0 (2026-04-09)

**新增**:
- ✅ Firecrawl 集成
- ✅ 自动化工作流
- ✅ Cookie 支持
- ✅ 环境变量管理
- ✅ 对比工具

**改进**:
- ✅ 路径改为相对路径
- ✅ API Key 保护
- ✅ 完善文档

### v1.0.0 (2026-04-09)

- ✅ 初始版本
- ✅ Playwright 抓取
- ✅ Markdown 输出

---

## 📞 支持

- **文档**: 查看 `references/` 目录
- **问题**: 检查 `.env` 配置
- **API**: https://firecrawl.dev

---

## 📄 许可证

MIT License - 仅供个人学习使用

---

**祝找房顺利！** 🏠
