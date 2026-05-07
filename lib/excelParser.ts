import * as XLSX from 'xlsx';
import { Waybill, TemplateMapping, ValidationError } from '@/types/waybill';

const REQUIRED_FIELDS = [
  'sender_name',
  'sender_phone',
  'sender_address',
  'receiver_name',
  'receiver_phone',
  'receiver_address',
  'weight',
  'quantity',
  'temperature_zone',
];

const VALID_TEMPERATURE_ZONES = ['常温', '冷藏', '冷冻'];

export function parseExcel(file: File): Promise<any[][]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        
        if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
          reject(new Error('文件中没有工作表'));
          return;
        }
        
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 }) as any[][];
        
        if (!jsonData || jsonData.length === 0) {
          reject(new Error('文件内容为空'));
          return;
        }
        
        // 自动检测表头行：找到包含最多已知字段名的行
        const knownFields = [
          '外部编码', '外部编号', '订单编号', '订单号', 'external code', 'external id', '业务单号', '客户单号',
          '外部订单号', '订单编号', '业务编号', 'ref code', '客户单号',
          '发件人', '发件人姓名', '发货人', '寄件人', 'sender', 'from name',
          '发件人电话', '发件电话', '寄件人电话', 'sender phone', 'sender tel',
          '发件人地址', '发件地址', '寄件人地址', 'sender address',
          '收件人', '收件人姓名', '收货人', 'receiver', 'to name',
          '收件人电话', '收件电话', '收货人电话', 'receiver phone', 'receiver tel',
          '收件人地址', '收件地址', '收货人地址', 'receiver address',
          '重量', 'weight', '重量(kg)', '重量(KG)',
          '件数', '数量', 'quantity', 'qty',
          '温层', '温度', '温控', 'temp zone', 'temperature',
          '备注', 'remark', 'note', '附言'
        ];
        
        let headerRowIndex = 0;
        let maxMatchCount = 0;
        
        // 检查前 5 行，找到匹配度最高的行作为表头
        for (let i = 0; i < Math.min(5, jsonData.length); i++) {
          const row = jsonData[i];
          if (!row || row.length === 0) continue;
          
          let matchCount = 0;
          for (const cell of row) {
            if (typeof cell === 'string') {
              const lowerCell = cell.toLowerCase().trim();
              for (const field of knownFields) {
                if (lowerCell.includes(field.toLowerCase()) || field.toLowerCase().includes(lowerCell)) {
                  matchCount++;
                  break;
                }
              }
            }
          }
          
          if (matchCount > maxMatchCount) {
            maxMatchCount = matchCount;
            headerRowIndex = i;
          }
        }
        
        // 如果找到匹配的表头行，从该行开始截取数据
        let resultData = jsonData;
        if (maxMatchCount >= 3 && headerRowIndex > 0) {
          console.log(`检测到表头在第 ${headerRowIndex + 1} 行，跳过前 ${headerRowIndex} 行`);
          resultData = jsonData.slice(headerRowIndex);
        }
        
        // 过滤掉全空或全为无效值的行（通常是表格中的空白行或纯说明行）
        resultData = resultData.filter(row => {
          if (!row || row.length === 0) return false;
          // 检查是否所有单元格都是空字符串、null、undefined 或纯空白
          const hasValidData = row.some(cell => {
            if (cell === null || cell === undefined) return false;
            if (typeof cell === 'string' && cell.trim() === '') return false;
            return true;
          });
          return hasValidData;
        });
        
        resolve(resultData);
      } catch (error) {
        reject(new Error('Excel 解析失败：' + (error as Error).message));
      }
    };
    
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsBinaryString(file);
  });
}

export function generateTemplateHash(headers: string[]): string {
  const sorted = [...headers].map(h => h.trim().toLowerCase()).sort();
  const str = JSON.stringify(sorted);
  
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  
  return Math.abs(hash).toString(16);
}

export function autoDetectMapping(headers: string[]): TemplateMapping {
  const mapping: TemplateMapping = {};
  const lowerHeaders = headers.map(h => h.trim().toLowerCase());
  
  const fieldPatterns: Record<string, string[]> = {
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
    const matches: Array<{ field: string; pattern: string; score: number }> = [];
    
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
  
  console.log('自动识别的映射:', mapping);
  return mapping;
}

export function mapRowToWaybill(
  row: any[],
  headers: string[],
  mapping: TemplateMapping
): Partial<Waybill> {
  const getValue = (field: string) => {
    const header = mapping[field];
    if (!header) return undefined;
    // 使用 findIndex 并 trim 比较，避免空格问题
    const index = headers.findIndex(h => h.trim() === header.trim());
    if (index === -1) {
      console.warn(`字段 ${field} 的列名 "${header}" 在 headers 中未找到`);
      return undefined;
    }
    const value = row[index];
    // 处理 null/undefined，但保留空字符串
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
    temperature_zone: (getValue('temperature_zone') as any) ?? '',
    remark: getValue('remark') ?? null,
  };
}

export function validateWaybill(
  waybill: Partial<Waybill>,
  rowIndex: number,
  existingExternalCodes: Set<string>
): ValidationError[] {
  const errors: ValidationError[] = [];
  
  REQUIRED_FIELDS.forEach(field => {
    const value = waybill[field as keyof Waybill];
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      errors.push({
        row: rowIndex,
        field,
        message: `${getFieldDisplayName(field)} 不能为空`,
      });
    }
  });
  
  const phoneRegex = /^1[3-9]\d{9}$/;
  if (waybill.sender_phone && !phoneRegex.test(waybill.sender_phone)) {
    errors.push({
      row: rowIndex,
      field: 'sender_phone',
      message: '发件人电话格式错误',
    });
  }
  
  if (waybill.receiver_phone && !phoneRegex.test(waybill.receiver_phone)) {
    errors.push({
      row: rowIndex,
      field: 'receiver_phone',
      message: '收件人电话格式错误',
    });
  }
  
  if (waybill.weight !== undefined && (isNaN(waybill.weight) || waybill.weight <= 0)) {
    errors.push({
      row: rowIndex,
      field: 'weight',
      message: '重量必须为正数',
    });
  }
  
  if (waybill.quantity !== undefined && (!Number.isInteger(waybill.quantity) || waybill.quantity <= 0)) {
    errors.push({
      row: rowIndex,
      field: 'quantity',
      message: '件数必须为正整数',
    });
  }
  
  if (waybill.temperature_zone && !VALID_TEMPERATURE_ZONES.includes(waybill.temperature_zone)) {
    errors.push({
      row: rowIndex,
      field: 'temperature_zone',
      message: `温层必须是：${VALID_TEMPERATURE_ZONES.join('、')}`,
    });
  }
  
  if (waybill.external_code) {
    if (existingExternalCodes.has(waybill.external_code)) {
      errors.push({
        row: rowIndex,
        field: 'external_code',
        message: '外部编码重复',
      });
    }
  }
  
  return errors;
}

function getFieldDisplayName(field: string): string {
  const names: Record<string, string> = {
    sender_name: '发件人姓名',
    sender_phone: '发件人电话',
    sender_address: '发件人地址',
    receiver_name: '收件人姓名',
    receiver_phone: '收件人电话',
    receiver_address: '收件人地址',
    weight: '重量',
    quantity: '件数',
    temperature_zone: '温层',
    external_code: '外部编码',
  };
  return names[field] || field;
}

export function exportToExcel(waybills: Waybill[], filename: string) {
  const headers = [
    '外部编码',
    '发件人姓名',
    '发件人电话',
    '发件人地址',
    '收件人姓名',
    '收件人电话',
    '收件人地址',
    '重量(kg)',
    '件数',
    '温层',
    '备注',
  ];
  
  const data = waybills.map(w => [
    w.external_code || '',
    w.sender_name,
    w.sender_phone,
    w.sender_address,
    w.receiver_name,
    w.receiver_phone,
    w.receiver_address,
    w.weight,
    w.quantity,
    w.temperature_zone,
    w.remark || '',
  ]);
  
  const ws = XLSX.utils.aoa_to_sheet([headers, ...data]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, '运单数据');
  XLSX.writeFile(wb, filename);
}
