const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

// 测试数据
const testData = [
  {
    external_code: 'ORD-2024-001',
    sender_name: '张三',
    sender_phone: '13800138001',
    sender_address: '北京市朝阳区建国路88号',
    receiver_name: '李四',
    receiver_phone: '13900139001',
    receiver_address: '上海市浦东新区陆家嘴路100号',
    weight: 5.2,
    quantity: 2,
    temperature_zone: '常温',
    remark: '易碎品'
  },
  {
    external_code: 'ORD-2024-002',
    sender_name: '王五',
    sender_phone: '13800138002',
    sender_address: '广州市天河区体育西路66号',
    receiver_name: '赵六',
    receiver_phone: '13900139002',
    receiver_address: '深圳市南山区科技路200号',
    weight: 3,
    quantity: 1,
    temperature_zone: '冷藏',
    remark: ''
  },
  {
    external_code: 'ORD-2024-003',
    sender_name: '孙七',
    sender_phone: '13800138003',
    sender_address: '成都市武侯区人民南路50号',
    receiver_name: '周八',
    receiver_phone: '13900139003',
    receiver_address: '重庆市渝中区解放碑步行街1号',
    weight: 10.5,
    quantity: 5,
    temperature_zone: '冷冻',
    remark: '加急'
  },
  {
    external_code: 'ORD-2024-004',
    sender_name: '钱九',
    sender_phone: '13800138004',
    sender_address: '杭州市西湖区文三路20号',
    receiver_name: '吴十',
    receiver_phone: '13900139004',
    receiver_address: '南京市鼓楼区中山路300号',
    weight: 1.5,
    quantity: 1,
    temperature_zone: '常温',
    remark: ''
  },
  {
    external_code: 'ORD-2024-005',
    sender_name: '郑十一',
    sender_phone: '13800138005',
    sender_address: '武汉市江汉区江汉路150号',
    receiver_name: '冯十二',
    receiver_phone: '13900139005',
    receiver_address: '长沙市岳麓区麓山路88号',
    weight: 8,
    quantity: 3,
    temperature_zone: '冷冻',
    remark: ''
  }
];

// 创建测试目录
const testDir = path.join(__dirname, 'test-excel-files');
if (!fs.existsSync(testDir)) {
  fs.mkdirSync(testDir, { recursive: true });
}

// 表格1：标准格式
function createTable1() {
  const ws_data = [
    ['外部编码', '发件人姓名', '发件人电话', '发件人地址', '收件人姓名', '收件人电话', '收件人地址', '重量(kg)', '件数', '温层', '备注'],
    ...testData.map(d => [
      d.external_code, d.sender_name, d.sender_phone, d.sender_address,
      d.receiver_name, d.receiver_phone, d.receiver_address,
      d.weight, d.quantity, d.temperature_zone, d.remark
    ])
  ];
  const ws = XLSX.utils.aoa_to_sheet(ws_data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  XLSX.writeFile(wb, path.join(testDir, 'table1_standard.xlsx'));
  console.log('✅ 表格1（标准格式）已创建');
}

// 表格2：简化格式
function createTable2() {
  const ws_data = [
    ['外部订单号', '发货人', '发货电话', '发货地址', '收货人', '收货电话', '收货地址', '重量(kg)', '数量', '温度要求', '附言'],
    ...testData.map(d => [
      d.external_code, d.sender_name, d.sender_phone, d.sender_address,
      d.receiver_name, d.receiver_phone, d.receiver_address,
      d.weight, d.quantity, d.temperature_zone, d.remark
    ])
  ];
  const ws = XLSX.utils.aoa_to_sheet(ws_data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  XLSX.writeFile(wb, path.join(testDir, 'table2_simplified.xlsx'));
  console.log('✅ 表格2（简化格式）已创建');
}

// 表格3：英文格式
function createTable3() {
  const ws_data = [
    ['Ref Code', 'Sender', 'Sender Tel', 'Sender Address', 'Receiver', 'Receiver Tel', 'Receiver Address', 'Weight (kg)', 'Qty', 'Temp Zone', 'Note'],
    ...testData.map(d => [
      d.external_code, d.sender_name, d.sender_phone, d.sender_address,
      d.receiver_name, d.receiver_phone, d.receiver_address,
      d.weight, d.quantity, d.temperature_zone, d.remark
    ])
  ];
  const ws = XLSX.utils.aoa_to_sheet(ws_data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  XLSX.writeFile(wb, path.join(testDir, 'table3_english.xlsx'));
  console.log('✅ 表格3（英文格式）已创建');
}

// 表格4：分组格式（列顺序不同）
function createTable4() {
  const ws_data = [
    ['发件人', '发件电话', '发件地址', '外部编码', '收件人', '收件电话', '收件地址', '备注', '重量(kg)', '件数', '温层'],
    ...testData.map(d => [
      d.sender_name, d.sender_phone, d.sender_address, d.external_code,
      d.receiver_name, d.receiver_phone, d.receiver_address,
      d.remark, d.weight, d.quantity, d.temperature_zone
    ])
  ];
  const ws = XLSX.utils.aoa_to_sheet(ws_data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  XLSX.writeFile(wb, path.join(testDir, 'table4_grouped.xlsx'));
  console.log('✅ 表格4（分组格式）已创建');
}

// 表格5：客户单号格式
function createTable5() {
  const ws_data = [
    ['客户单号', '发件人', '发件电话', '发件地址', '收件人', '收件电话', '收件地址', '重量(KG)', '件数', '温层', '备注'],
    ...testData.map(d => [
      d.external_code, d.sender_name, d.sender_phone, d.sender_address,
      d.receiver_name, d.receiver_phone, d.receiver_address,
      d.weight, d.quantity, d.temperature_zone, d.remark
    ])
  ];
  const ws = XLSX.utils.aoa_to_sheet(ws_data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  XLSX.writeFile(wb, path.join(testDir, 'table5_customer.xlsx'));
  console.log('✅ 表格5（客户单号格式）已创建');
}

// 创建所有测试文件
console.log('\n📝 开始创建测试 Excel 文件...\n');
createTable1();
createTable2();
createTable3();
createTable4();
createTable5();
console.log('\n✅ 所有测试文件已创建到 test-excel-files 目录\n');
