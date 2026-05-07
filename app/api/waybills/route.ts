import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { Waybill } from '@/types/waybill';

export async function POST(request: Request) {
  try {
    const { waybills } = await request.json();
    
    if (!Array.isArray(waybills) || waybills.length === 0) {
      return NextResponse.json(
        { error: '无效的运单数据' },
        { status: 400 }
      );
    }
    
    const results = {
      success: 0,
      failed: 0,
      errors: [] as Array<{ row: number; error: string }>,
    };
    
    for (let i = 0; i < waybills.length; i++) {
      const waybill = waybills[i];
      
      try {
        const { error } = await supabase.from('waybills').insert({
          external_code: waybill.external_code,
          sender_name: waybill.sender_name,
          sender_phone: waybill.sender_phone,
          sender_address: waybill.sender_address,
          receiver_name: waybill.receiver_name,
          receiver_phone: waybill.receiver_phone,
          receiver_address: waybill.receiver_address,
          weight: waybill.weight,
          quantity: waybill.quantity,
          temperature_zone: waybill.temperature_zone,
          remark: waybill.remark,
        });
        
        if (error) {
          results.failed++;
          results.errors.push({
            row: i + 1,
            error: error.message,
          });
        } else {
          results.success++;
        }
      } catch (err) {
        results.failed++;
        results.errors.push({
          row: i + 1,
          error: (err as Error).message,
        });
      }
    }
    
    return NextResponse.json(results);
  } catch (error) {
    console.error('POST /api/waybills error:', error);
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const offset = (page - 1) * limit;
    
    let query = supabase
      .from('waybills')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    
    if (search) {
      query = query.or(`external_code.ilike.%${search}%,receiver_name.ilike.%${search}%`);
    }
    
    const { data, error, count } = await query;
    
    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      data,
      total: count,
      page,
      limit,
    });
  } catch (error) {
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}
