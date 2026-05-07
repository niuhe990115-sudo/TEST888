import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    const { templateHash, columnMapping, templateName } = await request.json();
    
    const { data, error } = await supabase
      .from('template_configs')
      .upsert({
        template_hash: templateHash,
        column_mapping: columnMapping,
        template_name: templateName,
      })
      .select();
    
    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }
    
    return NextResponse.json(data[0]);
  } catch (error) {
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const templateHash = searchParams.get('hash');
    
    if (templateHash) {
      const { data, error } = await supabase
        .from('template_configs')
        .select('*')
        .eq('template_hash', templateHash)
        .single();
      
      if (error) {
        return NextResponse.json(
          { error: error.message },
          { status: 500 }
        );
      }
      
      return NextResponse.json(data);
    }
    
    const { data, error } = await supabase
      .from('template_configs')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }
    
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}
