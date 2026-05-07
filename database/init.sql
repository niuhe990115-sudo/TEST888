-- 物流批量下单系统数据库初始化脚本
-- 在 Supabase SQL Editor 中执行此脚本

-- 删除已存在的表（如果需要重新创建）
-- DROP TABLE IF EXISTS waybills;
-- DROP TABLE IF EXISTS template_configs;

-- 创建运单表
CREATE TABLE IF NOT EXISTS waybills (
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

-- 创建模板配置表
CREATE TABLE IF NOT EXISTS template_configs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    template_hash VARCHAR(64) UNIQUE NOT NULL,
    column_mapping JSONB NOT NULL,
    template_name VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_waybills_external_code ON waybills(external_code);
CREATE INDEX IF NOT EXISTS idx_waybills_receiver_name ON waybills(receiver_name);
CREATE INDEX IF NOT EXISTS idx_waybills_created_at ON waybills(created_at);
CREATE INDEX IF NOT EXISTS idx_waybills_status ON waybills(status);

-- 添加表注释
COMMENT ON TABLE waybills IS '运单数据表';
COMMENT ON COLUMN waybills.external_code IS '外部系统订单编号（用于去重）';
COMMENT ON COLUMN waybills.sender_name IS '发件人姓名';
COMMENT ON COLUMN waybills.sender_phone IS '发件人电话';
COMMENT ON COLUMN waybills.sender_address IS '发件人地址';
COMMENT ON COLUMN waybills.receiver_name IS '收件人姓名';
COMMENT ON COLUMN waybills.receiver_phone IS '收件人电话';
COMMENT ON COLUMN waybills.receiver_address IS '收件人地址';
COMMENT ON COLUMN waybills.weight IS '重量（kg）';
COMMENT ON COLUMN waybills.quantity IS '件数';
COMMENT ON COLUMN waybills.temperature_zone IS '温层：常温/冷藏/冷冻';
COMMENT ON COLUMN waybills.remark IS '备注';
COMMENT ON COLUMN waybills.status IS '状态：pending/submitted/delivered等';

COMMENT ON TABLE template_configs IS 'Excel 模板配置表';
COMMENT ON COLUMN template_configs.template_hash IS '模板哈希值（基于列名生成）';
COMMENT ON COLUMN template_configs.column_mapping IS '列映射配置（JSON格式）';
COMMENT ON COLUMN template_configs.template_name IS '模板名称';

-- 可选：创建 RLS (Row Level Security) 策略
-- 启用 RLS
-- ALTER TABLE waybills ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE template_configs ENABLE ROW LEVEL SECURITY;

-- 示例策略：允许所有用户读取（生产环境应该根据实际需求配置）
-- CREATE POLICY "Allow public read access" ON waybills FOR SELECT USING (true);
-- CREATE POLICY "Allow public insert" ON waybills FOR INSERT WITH CHECK (true);
-- CREATE POLICY "Allow public update" ON waybills FOR UPDATE USING (true);

-- CREATE POLICY "Allow public read templates" ON template_configs FOR SELECT USING (true);
-- CREATE POLICY "Allow public insert templates" ON template_configs FOR INSERT WITH CHECK (true);
-- CREATE POLICY "Allow public update templates" ON template_configs FOR UPDATE USING (true);

-- 插入测试数据（可选）
/*
INSERT INTO waybills (
    external_code,
    sender_name,
    sender_phone,
    sender_address,
    receiver_name,
    receiver_phone,
    receiver_address,
    weight,
    quantity,
    temperature_zone,
    remark
) VALUES (
    'TEST001',
    '张三',
    '13800138000',
    '北京市朝阳区测试路1号',
    '李四',
    '13900139000',
    '上海市浦东新区测试路2号',
    5.5,
    2,
    '常温',
    '测试订单'
);
*/
