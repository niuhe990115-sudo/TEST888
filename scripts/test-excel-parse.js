const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

// 模拟 autoDetectMapping 函数
function autoDetectMapping(headers) {
  const mapping = {};
  const lowerHeaders = headers.map(h => h.trim().toLowerCase());
  
  const fieldPatterns = {
    external_code: [
      '外部编码', '外部编号', '订单编号', '订单号', 'order_id', 'order no',
      'external code', 'external id', '业务单号', '客户单号',
      '外部订单号', '业务编号', 'ref code', 'ref_code',
      '客户单号', '订单编号', '业务单号'
    ],
    sender_name: [
      '发件人姓名', '寄件人姓名', 'sender name', 'from name',
      '发货人', '寄件人', '发件人', 'sender', 'shipper'
    ],
    sender_phone: [
      '发件人电话', '发件电话', '寄件人电话', '寄件电话',
      '发件人联系方式', '寄件人联系方式', '发货人电话',
      'sender phone', 'sender tel', 'sender_tel', 'sender mobile',
      'from phone', '寄方电话', '发件手机', '寄件手机',
      '发件人手机', '联系电话', '发货电话'
    ],
    sender_address: [
      '发件人地址', '发件地址', '寄件人地址', '寄件地址',
      '发件人详细地址', '寄件人详细地址', '发货人地址',
      'sender address', 'sender_address', 'sender addr',
      'from address', '寄方地址', '起点地址',
      '发货地址', '发件详细地址'
    ],
    receiver_name: [
      '收件人姓名', '收货人姓名', 'receiver name', 'to name',
      '收货人', '收件人', 'receiver', 'consignee',
      '收货方', '收方'
    ],
    receiver_phone: [
      '收件人电话', '收件电话', '收货人电话', '收货电话',
      '收件人联系方式', '收货人联系方式',
      'receiver phone', 'receiver tel', 'receiver_tel', 'receiver mobile',
      'to phone', '收方电话', '收件手机', '收货手机',
      '收货人手机'
    ],
    receiver_address: [
      '收件人地址', '收件地址', '收货人地址', '收货地址',
      '收件人详细地址', '收货人详细地址',
      'receiver address', 'receiver_address', 'receiver addr',
      'to address', '收方地址', '终点地址', '目的地址',
      '收货详细地址'
    ],
    weight: [
      '重量', '重量(kg)', '重量（kg）', '公斤', 'weight', 'weight_kg',
      '货物重量', '包裹重量', 'gross weight', 'weight (kg)', 'weight(kg)',
      '重量(kg)', '重量（kg）', '重量 KG', '重量 (KG)'
    ],
    quantity: [
      '件数', '数量', '包裹数', 'quantity', 'pieces', 'count',
      '包裹数量', '货物件数', 'package count', 'qty',
      '件数', '数量', '包裹数'
    ],
    temperature_zone: [
      '温层', '温度', '温控', '温区', 'temperature', 'temp_zone',
      '温度层', '冷藏要求', 'storage temp', 'temp zone', 'temp_zone',
      '温度要求', '温控要求', '温区要求', '温度'
    ],
    remark: [
      '备注', '说明', '附加说明', '注释', 'remark', 'remarks',
      'note', 'notes', '描述', 'description', '其他说明',
      '附言', '备注信息', '订单备注', 'note'
    ],
  };
  
  lowerHeaders.forEach((header, index) => {
    // 收集所有匹配的 pattern
    const matches = [];
    
    for (const [field, patterns] of Object.entries(fieldPatterns)) {
      for (const pattern of patterns) {
        const lowerP = pattern.toLowerCase();
        let score = 0;
        
        // 评分规则：精确匹配 > 被包含 > 包含
        if (header === lowerP) {
          score = 1000; // 精确匹配，最高分
        } else if (lowerP.includes(header)) {
          score = 100 + lowerP.length; // pattern 包含 header
        } else if (header.includes(lowerP)) {
          score = 10 + lowerP.length; // header 包含 pattern
        }
        
        if (score > 0) {
          matches.push({ field, pattern: lowerP, score });
        }
      }
    }
    
    // 按分数降序排序
    matches.sort((a, b) => b.score - a.score);
    
    // 选择分数最高的匹配
    if (matches.length > 0 && !mapping[matches[0].field]) {
      mapping[matches[0].field] = headers[index];
    }
  });
  
  return mapping;
}

// 模拟 mapRowToWaybill 函数
function mapRowToWaybill(row, headers, mapping) {
  const getValue = (field) => {
    const header = mapping[field];
    if (!header) return undefined;
    const index = headers.findIndex(h => h.trim() === header.trim());
    if (index === -1) {
      console.warn(`字段 ${field} 的列名 "${header}" 在 headers 中未找到`);
      return undefined;
    }
    const value = row[index];
    if (value === undefined || value === null) return undefined;
    return String(value).trim();
  };
  
  return {
    external_code: getValue('external_code') ?? null,
    sender_name: getValue('sender_name') ?? '',
    sender_phone: getValue('sender_phone') ?? '',
    sender_address: getValue('sender_address') ?? '',
    receiver_name: getValue('receiver_name') ?? '',
    receiver_phone: getValue('receiver_phone') ?? '',
    receiver_address: getValue('receiver_address') ?? '',
    weight: parseFloat(getValue('weight') ?? '0'),
    quantity: parseInt(getValue('quantity') ?? '0', 10),
    temperature_zone: getValue('temperature_zone') ?? '',
    remark: getValue('remark') ?? null,
  };
}

// 测试单个文件
function testExcelFile(filePath, tableName) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`测试：${tableName}`);
  console.log(`${'='.repeat(60)}`);
  
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  
  const headers = data[0].map(String);
  console.log('\n📋 Headers:', headers);
  
  const mapping = autoDetectMapping(headers);
  console.log('\n🗺️ Mapping:', mapping);
  
  // 检查缺失的字段
  const requiredFields = [
    'external_code', 'sender_name', 'sender_phone', 'sender_address',
    'receiver_name', 'receiver_phone', 'receiver_address',
    'weight', 'quantity', 'temperature_zone'
  ];
  
  const missingFields = requiredFields.filter(f => !mapping[f]);
  if (missingFields.length > 0) {
    console.log('\n❌ 未映射的字段:', missingFields);
  } else {
    console.log('\n✅ 所有必需字段都已映射');
  }
  
  // 测试第一行数据
  if (data.length > 1) {
    const firstRow = data[1];
    const waybill = mapRowToWaybill(firstRow, headers, mapping);
    
    console.log('\n 第一行数据解析结果:');
    console.log('  external_code:', waybill.external_code);
    console.log('  sender_name:', waybill.sender_name);
    console.log('  sender_phone:', waybill.sender_phone);
    console.log('  sender_address:', waybill.sender_address);
    console.log('  receiver_name:', waybill.receiver_name);
    console.log('  receiver_phone:', waybill.receiver_phone);
    console.log('  receiver_address:', waybill.receiver_address);
    console.log('  weight:', waybill.weight);
    console.log('  quantity:', waybill.quantity);
    console.log('  temperature_zone:', waybill.temperature_zone);
    console.log('  remark:', waybill.remark);
    
    // 检查空值
    const emptyFields = [];
    requiredFields.forEach(field => {
      const value = waybill[field];
      if (!value || (typeof value === 'string' && value.trim() === '')) {
        emptyFields.push(field);
      }
    });
    
    if (emptyFields.length > 0) {
      console.log('\n❌ 空值字段:', emptyFields);
    } else {
      console.log('\n✅ 所有字段都有值');
    }
  }
}

// 测试所有文件
const testDir = path.join(__dirname, 'test-excel-files');
const testFiles = [
  { path: 'table1_standard.xlsx', name: '表格1（标准格式）' },
  { path: 'table2_simplified.xlsx', name: '表格2（简化格式）' },
  { path: 'table3_english.xlsx', name: '表格3（英文格式）' },
  { path: 'table4_grouped.xlsx', name: '表格4（分组格式）' },
  { path: 'table5_customer.xlsx', name: '表格5（客户单号格式）' }
];

console.log('\n🧪 开始测试 Excel 解析...\n');

let passedTests = 0;
let failedTests = 0;

testFiles.forEach(file => {
  const filePath = path.join(testDir, file.path);
  if (fs.existsSync(filePath)) {
    try {
      testExcelFile(filePath, file.name);
      passedTests++;
    } catch (error) {
      console.error(`❌ ${file.name} 测试失败:`, error.message);
      failedTests++;
    }
  } else {
    console.log(`⚠️  ${file.name} 文件不存在`);
    failedTests++;
  }
});

console.log(`\n${'='.repeat(60)}`);
console.log(`测试总结：通过 ${passedTests}/${testFiles.length}，失败 ${failedTests}/${testFiles.length}`);
console.log(`${'='.repeat(60)}\n`);
