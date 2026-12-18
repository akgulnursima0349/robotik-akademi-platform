-- =====================================================================
--  SİVAS ROBOTİK AKADEMİ PLATFORMU · OKUL ÖNCESİ: ROBİ İLE YOL BUL (Supabase)
--  atolye-ilerleme.sql'den sonra çalıştırılır. Ekleme niteliğinde, tekrar çalıştırılabilir. Yeni tablo yok:
--  platform_ilerleme tablosu 'oyun-bahcesi' uygulamasını da kabul eder; sınıf raporu bölüm kayıtlarını da getirir.
--  analitik.sql, dersler.sql, ders-onay.sql ya da atolye-ilerleme.sql yeniden çalıştırılırsa bu dosya da ardından yeniden çalıştırılır.
-- =====================================================================

alter table public.platform_ilerleme drop constraint if exists platform_ilerleme_uygulama_check;
alter table public.platform_ilerleme add constraint platform_ilerleme_uygulama_check check (uygulama in ('lab', 'blok', 'dersler', 'arduino', 'cpp', 'etkinlik', 'oyun-bahcesi'));

create or replace function public.platform_ilerleme_kaydet(p_uygulama text, p_veri jsonb) returns timestamptz
language plpgsql volatile security definer set search_path = public as $$
declare og uuid := public._oturum_ogrencisi(); t timestamptz := now();
begin
  if og is null then raise exception 'oturum_yok'; end if;
  if p_uygulama not in ('lab', 'blok', 'dersler', 'arduino', 'cpp', 'etkinlik', 'oyun-bahcesi') then raise exception 'veri_gecersiz'; end if;
  if jsonb_typeof(p_veri) <> 'object' or pg_column_size(p_veri) > 200000 then raise exception 'veri_gecersiz'; end if;
  insert into public.platform_ilerleme (ogrenci_id, uygulama, veri, guncelleme) values (og, p_uygulama, p_veri, t)
    on conflict (ogrenci_id, uygulama) do update set veri = excluded.veri, guncelleme = t;
  update public.ogrenciler set son_giris = t where id = og;
  return t;
end $$;

-- Sınıf raporu: önceki alanlara ek olarak okul öncesi Robi ile Yol Bul bölümleri (bitti, deneme, yardım, süre).
-- Cihazda girilen çocuk adı rapora girmez (yalnız 'bolumler'). PIN rapora girmez.
create or replace function public.platform_sinif_raporu(p_sinif uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform public._sinifim(p_sinif);
  return coalesce((select jsonb_agg(jsonb_build_object(
      'id', o.id, 'takma_ad', o.takma_ad, 'son_giris', o.son_giris,
      'junior', coalesce((select veri from public.junior_ilerleme j where j.ogrenci_id = o.id), '{}'::jsonb),
      'ortaokul', coalesce((select veri from public.ilerleme i where i.ogrenci_id = o.id), '{}'::jsonb),
      'lab', coalesce((select veri from public.platform_ilerleme p where p.ogrenci_id = o.id and p.uygulama = 'lab'), '{}'::jsonb),
      'blok', coalesce((select veri from public.platform_ilerleme p where p.ogrenci_id = o.id and p.uygulama = 'blok'), '{}'::jsonb),
      'dersler', coalesce((select veri from public.platform_ilerleme p where p.ogrenci_id = o.id and p.uygulama = 'dersler'), '{}'::jsonb),
      'arduino', coalesce((select jsonb_build_object('gorevler', coalesce(p.veri -> 'gorevler', '{}'::jsonb)) from public.platform_ilerleme p where p.ogrenci_id = o.id and p.uygulama = 'arduino'), '{}'::jsonb),
      'cpp', coalesce((select jsonb_build_object('gorevler', coalesce(p.veri -> 'gorevler', '{}'::jsonb)) from public.platform_ilerleme p where p.ogrenci_id = o.id and p.uygulama = 'cpp'), '{}'::jsonb),
      'etkinlik', coalesce((select jsonb_build_object('gorevler', coalesce(p.veri -> 'gorevler', '{}'::jsonb)) from public.platform_ilerleme p where p.ogrenci_id = o.id and p.uygulama = 'etkinlik'), '{}'::jsonb),
      'oyun_bahcesi', coalesce((select jsonb_build_object('bolumler', coalesce(p.veri -> 'bolumler', '{}'::jsonb)) from public.platform_ilerleme p where p.ogrenci_id = o.id and p.uygulama = 'oyun-bahcesi'), '{}'::jsonb),
      'onaylar', coalesce((select jsonb_object_agg(d.ders, d.zaman) from public.platform_ders_onay d where d.ogrenci_id = o.id), '{}'::jsonb)
    ) order by lower(o.takma_ad)) from public.ogrenciler o where o.sinif_id = p_sinif), '[]'::jsonb);
end $$;

revoke execute on function public.platform_ilerleme_kaydet(text, jsonb), public.platform_sinif_raporu(uuid) from public, anon;
grant execute on function public.platform_ilerleme_kaydet(text, jsonb), public.platform_sinif_raporu(uuid) to authenticated;
