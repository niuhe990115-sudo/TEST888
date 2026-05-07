import { createClient } from '@supabase/supabase-js';

// 检查是否配置了 Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// 如果没有配置 Supabase，使用内存存储模式
const useInMemory = !supabaseUrl || !supabaseKey || 
                    supabaseUrl.includes('placeholder') || 
                    supabaseKey.includes('placeholder');

console.log('Database mode:', useInMemory ? 'In-Memory (Demo)' : 'Supabase');

// 简单的内存数据库（用于演示）
let inMemoryDB: any[] = [];
let inMemoryTemplates: any[] = [];

// 创建模拟的 Supabase 客户端
const mockSupabase = {
  from(table: string) {
    const getTableData = () => table === 'waybills' ? inMemoryDB : inMemoryTemplates;
    
    return {
      insert(data: any) {
        const record = { ...data, id: crypto.randomUUID(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
        if (table === 'waybills') {
          inMemoryDB.push(record);
        } else if (table === 'templates') {
          inMemoryTemplates.push(record);
        }
        return Promise.resolve({ error: null, data: record });
      },
      select(columns: any = '*', options?: any) {
        let data = getTableData();
        let filteredData = [...data];
        let orderBy: { column: string; ascending: boolean } | null = null;
        let rangeStart: number | null = null;
        let rangeEnd: number | null = null;
        
        const chain = {
          order(column: string, options: any) {
            orderBy = { column, ascending: options?.ascending !== false };
            return chain;
          },
          range(start: number, end: number) {
            rangeStart = start;
            rangeEnd = end;
            return chain;
          },
          or(condition: string) {
            // 解析搜索条件：external_code.ilike.%search%,receiver_name.ilike.%search%
            const searchMatch = condition.match(/%([^%]+)%/);
            if (searchMatch) {
              const searchTerm = searchMatch[1].toLowerCase();
              filteredData = data.filter(item => {
                // 检查 external_code 或 receiver_name
                const externalCode = String(item.external_code || '').toLowerCase();
                const receiverName = String(item.receiver_name || '').toLowerCase();
                return externalCode.includes(searchTerm) || receiverName.includes(searchTerm);
              });
            }
            return chain;
          },
          async then(resolve: any, reject: any) {
            // 排序
            if (orderBy) {
              filteredData.sort((a, b) => {
                const aVal = a[orderBy!.column];
                const bVal = b[orderBy!.column];
                if (orderBy!.ascending) {
                  return aVal > bVal ? 1 : -1;
                }
                return aVal < bVal ? 1 : -1;
              });
            }
            
            // 分页
            let resultData = filteredData;
            if (rangeStart !== null && rangeEnd !== null) {
              resultData = filteredData.slice(rangeStart, rangeEnd + 1);
            }
            
            const count = options?.count === 'exact' ? filteredData.length : undefined;
            resolve({ data: resultData, count, error: null });
          }
        };
        
        return chain;
      }
    };
  }
};

// 导出实际的 Supabase 客户端或模拟客户端
export const supabase = useInMemory ? mockSupabase as any : createClient(supabaseUrl, supabaseKey);
export { useInMemory };
