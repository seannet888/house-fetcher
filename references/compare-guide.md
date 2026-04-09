# 房源对比工具使用指南

## 快速开始

### 基本用法

```bash
cd /home/sean/.openclaw/workspace/skills/house-fetcher/scripts
source ~/.nvm/nvm.sh
nvm use 22

# 对比 2 个房源
node compare.js house1.md house2.md

# 对比多个房源，保存到文件
node compare.js house1.md house2.md house3.md -o comparison.md
```

---

## 参数说明

### 必填参数

| 参数 | 说明 | 示例 |
|------|------|------|
| `files...` | 房源 Markdown 文件路径（至少 2 个） | `house1.md house2.md` |

### 可选参数

| 参数 | 默认值 | 说明 |
|------|--------|------|
| `--output, -o` | null | 输出文件路径（不填则输出到控制台） |
| `--metrics, -m` | 默认 6 个指标 | 对比指标，逗号分隔 |
| `--rank, -r` | false | 是否生成综合排名和推荐 |

---

## 对比指标

### 默认指标

```
price,area,unitPrice,floor,year,direction
```

对应中文：
- 价格 (万)
- 面积 (㎡)
- 单价 (万/㎡)
- 楼层
- 年代
- 朝向

### 可用指标列表

| 指标名 | 中文 | 说明 |
|--------|------|------|
| `price` | 价格 (万) | 房屋总价 |
| `area` | 面积 (㎡) | 建筑面积 |
| `unitPrice` | 单价 (万/㎡) | 每平米单价 |
| `floor` | 楼层 | 高/中/低楼层 |
| `year` | 年代 | 建筑年代 |
| `direction` | 朝向 | 南/北/东/西等 |
| `decoration` | 装修 | 精装/简装/毛坯 |
| `address` | 地址 | 详细地址 |
| `valueScore` | 性价比 | 面积/价格比值 |
| `houseAge` | 房龄 (年) | 当前房龄 |
| `floorScore` | 楼层分 | 楼层评分 (1-5) |
| `directionScore` | 朝向分 | 朝向评分 (1-5) |

### 自定义指标示例

```bash
# 只对比价格和面积
node compare.js house1.md house2.md -m price,area

# 对比详细指标
node compare.js house1.md house2.md -m price,area,unitPrice,floor,year,direction,decoration,address

# 包含评分指标
node compare.js house1.md house2.md -m price,area,valueScore,floorScore,directionScore
```

---

## 输出格式

### 控制台输出

```
🏠 房源对比工具启动
📊 对比房源数：3
📏 对比指标：price,area,unitPrice,floor,year,direction

📄 解析文件：/path/to/house1.md
   ✅ 解析成功：陆家嘴花园
📄 解析文件：/path/to/house2.md
   ✅ 解析成功：仁恒滨江园
📄 解析文件：/path/to/house3.md
   ✅ 解析成功：世茂滨江花园

✅ 成功解析 3 个房源

📄 对比报告:

# 房源对比报告
...
```

### Markdown 输出

生成的对比报告包含：

1. **对比表格** - 所有房源的关键指标对比
2. **详细数据** - 每个房源的完整信息
3. **优缺点分析** - 每个房源的优缺点
4. **推荐建议** - 综合排名和购买建议（使用 `-r` 参数）

---

## 使用示例

### 示例 1: 简单对比 2 个房源

```bash
node compare.js house1.md house2.md
```

**输出**:
```markdown
# 房源对比报告

**生成时间**: 2026-04-09 18:00
**对比房源数**: 2 个
**对比指标**: 价格 (万)、面积 (㎡)、单价 (万/㎡)、楼层、年代、朝向

---

## 对比表格

| 房源 | 价格 (万) | 面积 (㎡) | 单价 (万/㎡) | 楼层 | 年代 | 朝向 |
|------|----------|----------|------------|------|------|------|
| **陆家嘴花园** | 850 万 | 89㎡ | 9.5 | 中楼层 | 2015 | 南 |
| **仁恒滨江园** | 1200 万 | 120㎡ | 10.0 | 高楼层 | 2018 | 东南 |

---

## 详细数据

### 陆家嘴花园

- **价格**: 850 万
- **面积**: 89㎡
- **单价**: 9.5
- **楼层**: 中楼层
- **朝向**: 南
- **装修**: 精装
- **年代**: 2015
- **地址**: 浦东新区陆家嘴 XXX 路
- **性价比**: 10.47
- **链接**: https://...

### 仁恒滨江园

...

---

## 优缺点分析

### 陆家嘴花园

**优点**:
- ✅ 价格相对较低
- ✅ 楼层好（中楼层）
- ✅ 朝向好（南）
- ✅ 房龄较新

**缺点**:
- ⚠️ 面积较小

---

### 仁恒滨江园

**优点**:
- ✅ 面积宽敞
- ✅ 朝向好（东南）
- ✅ 房龄较新
- ✅ 装修好

**缺点**:
- ⚠️ 价格相对较高

---
```

---

### 示例 2: 对比 3 个房源并排名

```bash
node compare.js house1.md house2.md house3.md -o comparison.md -r
```

**输出**:
- 生成 `comparison.md` 文件
- 包含综合排名和推荐建议

---

### 示例 3: 自定义对比指标

```bash
# 只关注性价比和评分
node compare.js house1.md house2.md \
  -m price,area,valueScore,floorScore,directionScore,houseAge \
  -o comparison.md \
  -r
```

---

### 示例 4: 批量对比工作流

```bash
# 1. 抓取多个房源
node fetch.js "https://sh.lianjia.com/ershoufang/111.html" -o house1.md
node fetch.js "https://sh.lianjia.com/ershoufang/222.html" -o house2.md
node fetch.js "https://sh.lianjia.com/ershoufang/333.html" -o house3.md

# 2. 对比分析
node compare.js house1.md house2.md house3.md -o comparison.md -r

# 3. 查看结果
cat comparison.md
```

---

## 综合评分说明

使用 `-r` 参数时，会生成综合排名。评分基于以下权重：

| 指标 | 权重 | 说明 |
|------|------|------|
| **性价比** | 40% | 面积/价格比值（越大越好） |
| **楼层** | 20% | 中楼层 5 分，高层 4 分，低层 3 分 |
| **朝向** | 20% | 南向 5 分，东南 4.5 分，依次递减 |
| **房龄** | 20% | 越新分数越高 |

**综合评分公式**:
```
总分 = 性价比 × 0.4 + 楼层分 × 0.2 + 朝向分 × 0.2 + (30-房龄) × 0.2
```

---

## 优缺点分析逻辑

### 优点判断

- ✅ **价格优势**: 比其他房源价格低
- ✅ **面积宽敞**: 面积 > 80㎡
- ✅ **单价优势**: 单价低于其他房源
- ✅ **楼层好**: 中楼层
- ✅ **朝向好**: 南、东南、西南
- ✅ **房龄新**: 2010 年后
- ✅ **装修好**: 精装、豪华装修

### 缺点判断

- ⚠️ **价格高**: 价格高于其他房源
- ⚠️ **面积小**: 面积 < 60㎡
- ⚠️ **楼层一般**: 底层、顶层
- ⚠️ **朝向一般**: 北、西北、东北
- ⚠️ **房龄老**: 2000 年前
- ⚠️ **装修一般**: 简装、毛坯

---

## 常见问题

### Q1: 解析失败

**错误**: `解析失败：Cannot parse...`

**原因**: Markdown 格式不标准

**解决**:
- 确保使用 `fetch.js` 生成的文件格式
- 检查文件是否完整

---

### Q2: 指标显示"未知"

**原因**: 房源信息不完整

**解决**:
- 检查原始房源页面
- 手动补充缺失信息

---

### Q3: 排名不合理

**原因**: 评分权重可能不适合你的需求

**解决**:
- 修改 `compare.js` 中的权重配置
- 或手动调整优先级

---

## 自定义权重

编辑 `compare.js` 中的 `generateRanking` 函数：

```javascript
const total = 
  scores.valueScore * 0.4 +      // 性价比 40%
  scores.floorScore * 0.2 +       // 楼层 20%
  scores.directionScore * 0.2 +   // 朝向 20%
  (30 - scores.houseAge) * 0.2;   // 房龄 20%
```

根据你的需求调整权重（总和应为 1.0）。

---

## 最佳实践

### 1. 先抓取后对比

```bash
# 批量抓取
for id in 111 222 333 444; do
  node fetch.js "https://sh.lianjia.com/ershoufang/${id}.html" -o house${id}.md
done

# 统一对比
node compare.js house*.md -o final-comparison.md -r
```

### 2. 多维度对比

```bash
# 第一轮：价格筛选
node compare.js house*.md -m price,area,unitPrice -o price-comparison.md

# 第二轮：质量对比
node compare.js selected*.md -m floor,year,direction,decoration -r -o quality-comparison.md
```

### 3. 保存对比历史

```bash
# 按日期保存
node compare.js house*.md -o comparison-$(date +%Y%m%d).md -r
```

---

## 输出示例（完整版）

```markdown
# 房源对比报告

**生成时间**: 2026-04-09 18:00
**对比房源数**: 3 个
**对比指标**: 价格 (万)、面积 (㎡)、单价 (万/㎡)、楼层、年代、朝向

---

## 对比表格

| 房源 | 价格 (万) | 面积 (㎡) | 单价 (万/㎡) | 楼层 | 年代 | 朝向 |
|------|----------|----------|------------|------|------|------|
| **陆家嘴花园** | 850 万 | 89㎡ | 9.5 | 中楼层 | 2015 | 南 |
| **仁恒滨江园** | 1200 万 | 120㎡ | 10.0 | 高楼层 | 2018 | 东南 |
| **世茂滨江花园** | 950 万 | 95㎡ | 10.0 | 低楼层 | 2012 | 南 |

---

## 推荐建议

### 🏆 首选推荐：**陆家嘴花园**

**综合评分**: 8.52 分

**推荐理由**:
- 性价比指数：10.47
- 楼层评分：5/5
- 朝向评分：5/5
- 房龄：11 年

### 🥈 备选推荐：**世茂滨江花园**

**综合评分**: 7.85 分

可作为备选方案考虑。

---

**注意**: 评分仅供参考，实际购房还需考虑：
- 个人预算限制
- 通勤距离
- 学区需求
- 周边配套
- 实地看房感受
```

---

## 更新日志

### v1.0.0 (2026-04-09)

- ✅ 初始版本
- ✅ 支持多房源对比
- ✅ 综合评分排名
- ✅ 优缺点分析
- ✅ 自定义对比指标

---

**工具已就绪，开始对比吧！** 🏠
