# House Fetcher 工作流指南

**版本**: 2.1.0  
**更新日期**: 2026-04-09

---

## 📋 目录

1. [工作流概述](#工作流概述)
2. [前置准备](#前置准备)
3. [运行步骤](#运行步骤)
4. **Cookie 获取](#cookie-获取)
5. [输出说明](#输出说明)
6. [故障排查](#故障排查)
7. [最佳实践](#最佳实践)

---

## 工作流概述

### 流程图

```
开始
  ↓
输入 Cookie
  ↓
输入 URL
  ↓
Firecrawl 抓取
  ↓
解析 Markdown
  ↓
生成房源文件
  ↓
运行对比工具
  ↓
生成对比报告
  ↓
完成
```

### 功能特点

- ✅ **交互式输入** - 引导式操作
- ✅ **自动化处理** - 一键完成全流程
- ✅ **错误处理** - 友好的错误提示
- ✅ **结构化输出** - 易于阅读的格式

---

## 前置准备

### 1. 检查 Node.js 版本

```bash
node --version
# 应该显示 v18+ 或 v22+
```

**如果版本过低**:
```bash
# 使用 nvm 升级
nvm install 22
nvm use 22
```

### 2. 安装依赖

```bash
cd scripts
npm install
```

### 3. 配置环境变量

```bash
cd ..
cp .env.example .env
# 编辑 .env，填入 FIRECRAWL_API_KEY
```

### 4. 准备 Cookie

**获取方法**:
1. 打开链家网站
2. 登录账户
3. 完成人机验证
4. F12 → Application → Cookies
5. 复制所有 Cookie 值

---

## 运行步骤

### 步骤 1: 启动工作流

```bash
cd scripts
node workflow.js
```

### 步骤 2: 输入 Cookie

```
🏠 House Fetcher 自动化工作流

请输入链家 Cookie（人机验证后的）:
获取方法：F12 → Application → Cookies → 复制所有 Cookie 值

Cookie: [粘贴你的 Cookie]
```

**注意**:
- Cookie 会过期，建议使用最新的
- 不要分享你的 Cookie
- Cookie 仅用于本次抓取

### 步骤 3: 输入 URL

```
目标 URL（默认：https://sh.lianjia.com/ershoufang/pudong/）: 
[直接回车使用默认，或输入新 URL]
```

### 步骤 4: 等待抓取

```
🕷️  正在抓取：https://sh.lianjia.com/ershoufang/pudong/
✅ 抓取成功
```

**时间**: 约 5-10 秒

### 步骤 5: 解析数据

```
📋 正在解析房源数据...
✅ 解析完成：30 套房源
```

### 步骤 6: 生成文件

```
📝 正在生成房源文件...
✅ 生成 30 个房源文件到 ./output
```

### 步骤 7: 生成对比报告

```
📊 正在生成对比报告...
✅ 对比完成：./output/comparison.md
```

### 步骤 8: 查看结果

```bash
# 查看房源列表
ls output/

# 查看对比报告
cat output/comparison.md
```

---

## Cookie 获取

### 详细步骤

#### Chrome/Edge 浏览器

1. **打开链家网站**
   ```
   https://sh.lianjia.com
   ```

2. **登录账户**
   - 点击右上角"登录"
   - 扫码或账号密码登录

3. **完成人机验证**（如果有）
   - 按提示完成验证
   - 确保能正常浏览房源

4. **打开开发者工具**
   - 按 `F12` 或 `Ctrl+Shift+I` (Windows)
   - 按 `Cmd+Option+I` (Mac)

5. **查看 Cookies**
   - 点击 `Application` 标签
   - 展开 `Cookies` → `https://sh.lianjia.com`

6. **复制 Cookie**
   - 选中所有 Cookie
   - 右键 → Copy → Copy All
   - 或手动复制 Name=Value 对

7. **格式化 Cookie**
   ```
   select_city=310000; lianjia_uuid=xxx; lianjia_token=xxx; ...
   ```

### Cookie 有效期

- **短期**: 几小时到一天
- **长期**: 可能几天到一周
- **建议**: 每次使用前获取新 Cookie

### 常见问题

#### Q: Cookie 无效？

A: 
1. 确保已完成人机验证
2. 重新登录获取新 Cookie
3. 检查 Cookie 格式是否正确

#### Q: 哪里找到 Cookie？

A: F12 → Application → Cookies → https://sh.lianjia.com

---

## 输出说明

### 输出目录结构

```
output/
├── house1.md          # 房源 1
├── house2.md          # 房源 2
├── house3.md          # 房源 3
├── ...
└── comparison.md      # 对比报告
```

### 房源文件格式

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

---
**抓取时间**: 2026-04-09 21:00
**来源**: 链家网
```

### 对比报告格式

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

## 故障排查

### 问题 1: FIRECRAWL_API_KEY 未配置

**错误**:
```
❌ 错误：FIRECRAWL_API_KEY 未配置
```

**解决**:
```bash
cd ..
cp .env.example .env
# 编辑 .env，填入 API Key
```

### 问题 2: Cookie 过期

**错误**:
```
❌ 抓取失败：可能需要重新验证
```

**解决**:
1. 重新登录链家
2. 完成人机验证
3. 复制新 Cookie
4. 重新运行

### 问题 3: 未解析到房源

**错误**:
```
❌ 未解析到房源数据
```

**解决**:
1. 检查 URL 是否正确
2. 确认 Cookie 有效
3. 查看原始输出文件

### 问题 4: 依赖缺失

**错误**:
```
Error: Cannot find module 'dotenv'
```

**解决**:
```bash
npm install
```

### 问题 5: Node.js 版本过低

**错误**:
```
Error: Node.js v18+ required
```

**解决**:
```bash
nvm install 22
nvm use 22
```

---

## 最佳实践

### 1. Cookie 管理

- ✅ 使用最新 Cookie
- ✅ 完成人机验证后获取
- ✅ 不存储到文件
- ✅ 不分享给他人

### 2. 抓取频率

- ✅ 每次间隔 5 秒以上
- ✅ 单次不超过 10 页
- ✅ 每日不超过 100 次
- ❌ 避免高频抓取

### 3. 数据保存

```bash
# 按日期保存
node workflow.js
mv output output-$(date +%Y%m%d-%H%M)
```

### 4. 对比分析

```bash
# 对比多个区域
node compare.js pudong/*.md -o pudong-comparison.md -r
node compare.js minhang/*.md -o minhang-comparison.md -r
```

### 5. 错误处理

```bash
# 添加错误检查
node workflow.js || echo "抓取失败，检查 Cookie 和 API Key"
```

---

## 自动化脚本示例

### 批量抓取多个区域

```bash
#!/bin/bash

# 定义区域列表
AREAS=("pudong" "minhang" "baoshan")

for AREA in "${AREAS[@]}"; do
  echo "抓取 $AREA..."
  node workflow.js << EOF
你的 Cookie
https://sh.lianjia.com/ershoufang/${AREA}/
EOF
  
  mv output output-${AREA}
done
```

### 定期监控

```bash
#!/bin/bash

# 每天抓取一次
while true; do
  node workflow.js
  mv output output-$(date +%Y%m%d)
  sleep 86400  # 24 小时
done
```

---

## 相关文档

- [使用指南](usage-guide.md) - 完整使用说明
- [对比指南](compare-guide.md) - 对比工具使用
- [主文档](../SKILL.md) - 技能总览

---

**版本**: 2.1.0  
**更新**: 2026-04-09
