# Excel 解析问题排查与测试

## 🔍 问题分析

### 发现的问题
上传的表格在预览时有些字段的值丢失了。

### 可能的原因

1. **列名识别失败** - `autoDetectMapping` 没有正确识别某些列名
2. **数据映射错误** - `mapRowToWaybill` 中的索引查找失败
3. **空值处理问题** - `getValue()` 返回 undefined 后被默认值覆盖
4. **Excel 格式问题** - 合并单元格、空行等导致数据偏移

---

## 🧪 测试用例设计

### TC-EXCEL-001: 标准列名完整数据测试
**目的**: 验证标准列名的数据能完整解析  
**测试步骤**:
1. 创建包含所有标准列名的 Excel
2. 每列都填入有效数据
3. 上传并检查预览

**预期结果**: 所有字段都有值

---

### TC-EXCEL-002: 列名识别测试
**目的**: 验证各种列名变体都能识别  
**测试列名变体**:

| 字段 | 测试列名 |
|------|---------|
| 发件人姓名 | 发件人姓名、寄件人、发件人、Sender_Name |
| 收件人电话 | 收件人电话、收货人电话、联系方式、Receiver_Phone |
| 重量 | 重量、重量(kg)、公斤、Weight |
| 温层 | 温层、温度、温控、Temperature |

**预期结果**: 所有变体都能正确映射

---

### TC-EXCEL-003: 空值和空格处理
**目的**: 验证空值和前后空格的处理  
**测试数据**:
- 正常值: `"张三"`
- 前空格: `" 张三"`
- 后空格: `"张三 "`
- 前后空格: `" 张三 "`
- 空字符串: `""`
- null 值: (空单元格)

**预期结果**: 
- 有空格的值 trim 后保留
- 空单元格显示为空但不丢失字段

---

### TC-EXCEL-004: 特殊数据类型
**目的**: 验证不同数据类型的处理  
**测试数据**:
- 数字: `5.5`, `10`, `0`
- 文本数字: `"5.5"`, `"10"`
- 布尔值: `TRUE`, `FALSE`
- 日期: `2024-01-01`
- 公式: `=A1+B1`

**预期结果**: 所有类型都能转换为字符串

---

### TC-EXCEL-005: 列顺序打乱
**目的**: 验证列顺序不影响解析  
**测试**: 将列顺序完全打乱  
**预期结果**: 数据仍然正确映射到对应字段

---

### TC-EXCEL-006: 部分列缺失
**目的**: 验证缺少某些列时的处理  
**测试**: Excel 中只包含部分必需列  
**预期结果**: 
- 存在的列正确解析
- 缺失的列显示为空
- 不会崩溃

---

### TC-EXCEL-007: 多余列处理
**目的**: 验证多余列不影响解析  
**测试**: Excel 中包含系统不认识的列  
**预期结果**: 多余的列被忽略，不影响其他列

---

### TC-EXCEL-008: 大数据量完整性
**目的**: 验证 1000+ 条数据的完整性  
**测试**: 上传包含 1000 条记录的 Excel  
**预期结果**: 
- 所有行都被解析
- 没有数据丢失
- 最后一行也正确

---

## 🐛 调试方法

### 方法一：浏览器控制台调试

在浏览器控制台中添加日志：

```javascript
// 在 FileUpload 组件中添加
console.log('Headers:', headers);
console.log('Mapping:', mapping);
console.log('First row:', rows[0]);
console.log('Mapped waybill:', mapRowToWaybill(rows[0], headers, mapping));
```

### 方法二：创建测试页面

创建一个简单的测试页面来验证解析逻辑：

```typescript
// app/test-parse/page.tsx
'use client';

import { useState } from 'react';
import { parseExcel, autoDetectMapping, mapRowToWaybill } from '@/lib/excelParser';

export default function TestParse() {
  const [result, setResult] = useState<any>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const data = await parseExcel(file);
    const headers = data[0].map(String);
    const mapping = autoDetectMapping(headers);
    
    console.log('Headers:', headers);
    console.log('Mapping:', mapping);
    
    const waybills = data.slice(1).map((row, idx) => {
      const wb = mapRowToWaybill(row, headers, mapping);
      console.log(`Row ${idx}:`, row);
      console.log(`Mapped ${idx}:`, wb);
      return wb;
    });
    
    setResult({ headers, mapping, waybills });
  };

  return (
    <div className="p-8">
      <h1>Excel 解析测试</h1>
      <input type="file" accept=".xlsx,.xls" onChange={handleFile} />
      
      {result && (
        <div className="mt-4">
          <h2>Headers:</h2>
          <pre>{JSON.stringify(result.headers, null, 2)}</pre>
          
          <h2>Mapping:</h2>
          <pre>{JSON.stringify(result.mapping, null, 2)}</pre>
          
          <h2>First Waybill:</h2>
          <pre>{JSON.stringify(result.waybills[0], null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
```

---

## 🔧 可能的问题和修复

### 问题 1: 列名匹配失败

**症状**: 某些字段显示为空  
**原因**: `autoDetectMapping` 中的 pattern 不包含用户的列名  
**修复**: 扩展 pattern 列表

```typescript
const fieldPatterns: Record<string, string[]> = {
  sender_name: [
    '发件人姓名', '寄件人', '发件人', '寄件人姓名',
    'Sender', 'From Name', '发货人'  // 添加更多变体
  ],
  // ... 其他字段
};
```

---

### 问题 2: 空字符串被覆盖

**症状**: 有值的字段变成空  
**原因**: `getValue()` 返回空字符串后，`|| ''` 覆盖了原值  
**当前代码**:
```typescript
sender_name: getValue('sender_name') || '',
```

**问题**: 如果 `getValue()` 返回 `""`（空字符串），会被 `|| ''` 覆盖，但实际上应该保留

**修复**: 区分 undefined 和空字符串

```typescript
sender_name: getValue('sender_name') ?? '',
```

使用 `??` (nullish coalescing) 而不是 `||` (logical OR)

---

### 问题 3: 索引查找失败

**症状**: 所有字段都为空  
**原因**: `headers.indexOf(header)` 返回 -1  
**可能原因**: 
- header 中有不可见字符
- 大小写不匹配
- 前后空格未 trim

**修复**: 在比较前统一 trim

```typescript
const index = headers.findIndex(h => h.trim() === header.trim());
```

---

### 问题 4: Excel 合并单元格

**症状**: 某些行的数据错位  
**原因**: SheetJS 对合并单元格的处理方式  
**修复**: 在解析前提示用户取消合并单元格

---

## 📝 快速诊断步骤

1. **打开浏览器控制台**
2. **上传有问题的 Excel 文件**
3. **查看以下信息**:
   ```javascript
   // Headers 是否正确
   console.log('Headers:', headers);
   
   // Mapping 是否完整
   console.log('Mapping:', mapping);
   
   // 原始数据
   console.log('Raw row:', rows[0]);
   
   // 映射后的数据
   console.log('Mapped:', waybills[0]);
   ```

4. **检查哪些字段为空**
5. **对比 headers 和 mapping**
6. **确认列名是否被正确识别**

---

## ✅ 验证清单

- [ ] Headers 数组包含所有列名
- [ ] Mapping 对象包含所有必需字段的映射
- [ ] 每个字段的 index 不是 -1
- [ ] row[index] 有值
- [ ] trim() 后仍有值
- [ ] 没有被 `||` 运算符错误覆盖

---

## 🚀 建议的修复方案

基于分析，我建议进行以下修复：

1. **使用 `??` 替代 `||`** - 避免空字符串被覆盖
2. **增强列名匹配** - 添加更多常见列名变体
3. **添加调试日志** - 方便问题排查
4. **改进错误提示** - 明确指出哪些列未被识别

是否需要我立即实施这些修复？
