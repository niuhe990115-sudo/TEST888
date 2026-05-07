# 物流批量下单系统

一个用于物流行业批量下单的 Web 应用，支持自动识别 Excel 模板格式并批量提交订单。

## 功能特性

### 模块一：模板管理与文件导入
- ✅ 支持 .xlsx / .xls 文件上传（拖拽 + 点击）
- ✅ 自动识别不同模板格式（列名/列序）
- ✅ 模板记忆学习：用户手动映射后自动保存
- ✅ 实时进度条显示
- ✅ 支持 1000+ 条数据流畅处理
- ✅ 完善的错误提示

### 模块二：数据预览与编辑
- ✅ 类 Excel 表格展示，表头固定
- ✅ 单元格点击直接编辑
- ✅ 行内实时校验（必填、电话格式、数值范围等）
- ✅ 全部错误一次性展示
- ✅ 外部编码重复检测
- ✅ 支持删除行、新增空行
- ✅ 导出 Excel 功能

### 模块三：提交下单
- ✅ 有错误的行禁止提交
- ✅ 提交进度条显示
- ✅ 持久化到 Supabase 数据库
- ✅ 返回结果汇总（成功/失败统计）

### 模块四：已导入运单列表
- ✅ 查看所有历史运单
- ✅ 筛选/搜索（外部编码、收件人姓名）
- ✅ 分页展示

## 技术栈

- **前端框架**: Next.js 14 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **Excel 处理**: SheetJS (xlsx)
- **数据库**: Supabase (PostgreSQL)
- **部署**: Vercel

## 快速开始

### 1. 环境准备

确保已安装 Node.js 18+ 和 npm。

### 2. 创建 Supabase 项目

1. 访问 [https://supabase.com](https://supabase.com) 创建账号
2. 创建新项目
3. 在 SQL Editor 中执行以下 SQL 创建数据表：

```sql
-- 运单表
CREATE TABLE waybills (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    external_code VARCHAR(255),
    sender_name VARCHAR(255) NOT NULL,
    sender_phone VARCHAR(50) NOT NULL,
    sender_address TEXT NOT NULL,
    receiver_name VARCHAR(255) NOT NULL,
    receiver_phone VARCHAR(50) NOT NULL,
    receiver_address TEXT NOT NULL,
    weight DECIMAL(10, 2) NOT NULL CHECK (weight > 0),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    temperature_zone VARCHAR(20) NOT NULL CHECK (temperature_zone IN ('常温', '冷藏', '冷冻')),
    remark TEXT,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 模板配置表
CREATE TABLE template_configs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    template_hash VARCHAR(64) UNIQUE NOT NULL,
    column_mapping JSONB NOT NULL,
    template_name VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_waybills_external_code ON waybills(external_code);
CREATE INDEX idx_waybills_receiver_name ON waybills(receiver_name);
CREATE INDEX idx_waybills_created_at ON waybills(created_at);
```

4. 获取项目 URL 和 API Key：
   - 进入 Settings → API
   - 复制 Project URL 和 anon public key

### 3. 配置环境变量

在项目根目录创建 `.env.local` 文件：

```bash
cp .env.local.example .env.local
```

编辑 `.env.local`，填入你的 Supabase 配置：

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. 安装依赖

```bash
npm install
```

### 5. 运行开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

## 部署到 Vercel

### 方法一：通过 Vercel CLI

1. 安装 Vercel CLI：
   ```bash
   npm install -g vercel
   ```

2. 登录 Vercel：
   ```bash
   vercel login
   ```

3. 部署项目：
   ```bash
   vercel
   ```

4. 设置环境变量：
   - 在 Vercel 控制台进入项目
   - 进入 Settings → Environment Variables
   - 添加 `NEXT_PUBLIC_SUPABASE_URL` 和 `NEXT_PUBLIC_SUPABASE_ANON_KEY`

5. 重新部署：
   ```bash
   vercel --prod
   ```

### 方法二：通过 GitHub 集成

1. 将代码推送到 GitHub 仓库

2. 访问 [https://vercel.com/new](https://vercel.com/new)

3. 导入你的 GitHub 仓库

4. 配置环境变量：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

5. 点击 Deploy

## 使用指南

### 批量导入流程

1. **上传 Excel 文件**
   - 点击或拖拽 Excel 文件到上传区域
   - 系统自动解析并识别列映射

2. **预览和编辑数据**
   - 检查自动识别的数据是否正确
   - 点击单元格可直接编辑
   - 红色标记表示存在验证错误
   - 可以新增或删除行

3. **修正错误**
   - 查看顶部的错误提示
   - 根据提示修正数据
   - 所有错误修正后才能提交

4. **提交订单**
   - 点击"提交下单"按钮
   - 等待提交完成
   - 查看成功/失败统计

### Excel 模板格式

系统支持任意列名和列序的 Excel 模板，只要能识别以下字段即可：

| 字段 | 可能的列名示例 |
|------|---------------|
| 外部编码 | 外部编码、外部编号、订单编号、订单号 |
| 发件人姓名 | 发件人姓名、寄件人、发件人 |
| 发件人电话 | 发件人电话、寄件人电话、联系方式 |
| 发件人地址 | 发件人地址、寄件人地址、详细地址 |
| 收件人姓名 | 收件人姓名、收货人、收件人 |
| 收件人电话 | 收件人电话、收货人电话、联系方式 |
| 收件人地址 | 收件人地址、收货人地址、详细地址 |
| 重量(kg) | 重量、重量(kg)、公斤 |
| 件数 | 件数、数量、包裹数 |
| 温层 | 温层、温度、温控、温区 |
| 备注 | 备注、说明、附加说明 |

## 注意事项

1. **数据验证规则**
   - 手机号：必须是 11 位中国大陆手机号（1开头）
   - 重量：必须是正数
   - 件数：必须是正整数
   - 温层：必须是"常温"、"冷藏"或"冷冻"之一

2. **性能优化**
   - 建议单次上传不超过 2000 条数据
   - 大量数据时建议使用分批提交

3. **数据安全**
   - 生产环境请配置 Supabase RLS (Row Level Security)
   - 建议添加用户认证机制

## 常见问题

### Q: 如何自定义列名识别规则？

A: 修改 `lib/excelParser.ts` 中的 `fieldPatterns` 对象，添加你的列名模式。

### Q: 如何修改数据库字段？

A: 在 Supabase SQL Editor 中执行 ALTER TABLE 语句，同时更新 `types/waybill.ts` 中的类型定义。

### Q: 部署后无法连接数据库？

A: 检查 Vercel 环境变量是否正确配置，确保 Supabase 项目允许跨域访问。

## 许可证

MIT License

## 技术支持

如有问题，请提交 Issue 或联系开发团队。
