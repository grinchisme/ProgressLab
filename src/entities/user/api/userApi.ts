import { supabase } from '../../../shared/api/supabaseClient';

/*
create table users (
  telegram_id bigint primary key,
  first_name text,
  username text,
  created_at timestamp default now()
);
*/

export const upsertUser = async (
  telegramId: number,
  firstName: string,
  username?: string
) => {
  return supabase
    .from('users')
    .upsert(
      {
        telegram_id: telegramId,
        first_name: firstName,
        username: username ?? null,
      },
      { onConflict: 'telegram_id' }
    );
};
