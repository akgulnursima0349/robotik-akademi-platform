-- atolye-ilerleme.sql senaryosu (senaryo.sql, lab.sql, analitik.sql ve ders-onay.sql'den sonra)
\set ON_ERROR_STOP 1
\set QUIET 1
\pset tuples_only on
\pset format unaligned
create or replace function pg_temp.olarak(u text, anonim boolean) returns void language plpgsql as $$
begin perform set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000' || u, 'is_anonymous', anonim)::text, false); end $$;
create or replace function pg_temp.esit(a anyelement, b anyelement, m text) returns void language plpgsql as $$
begin if a is distinct from b then raise exception 'BAŞARISIZ: % (beklenen %, bulunan %)', m, b, a; end if; raise notice 'ok · %', m; end $$;
create or replace function pg_temp.hata_bekle(sorgu text, kod text, m text) returns void language plpgsql as $$
begin
  begin execute sorgu; exception when others then
    if sqlerrm like '%' || kod || '%' then raise notice 'ok · %', m; return; end if;
    raise exception 'BAŞARISIZ: % (beklenen hata %, gelen %)', m, kod, sqlerrm;
  end;
  raise exception 'BAŞARISIZ: % (hata bekleniyordu)', m;
end $$;
grant execute on all functions in schema pg_temp to authenticated;
select id as sinif_j from public.siniflar where ad = '5-A' \gset

-- öğrenci Arduino Atölyesi ilerlemesini kaydeder ve geri alır
set role authenticated;
select pg_temp.olarak('b1', true);
select public.platform_ilerleme_kaydet('arduino', '{"gorevler": {"fener": {"yildiz": 3}, "mors": {"yildiz": 3}}, "programlar": {"fener": {"kod": "void setup() {}"}}}');
select pg_temp.esit(public.platform_ilerleme_getir('arduino') -> 'veri' -> 'gorevler' -> 'mors' ->> 'yildiz', '3', 'Arduino ilerlemesi kaydedilir ve geri gelir');
select pg_temp.esit(public.platform_ilerleme_getir('arduino') -> 'veri' -> 'programlar' -> 'fener' ->> 'kod', 'void setup() {}', 'masadaki program öğrencinin kendisine geri gelir');
select pg_temp.esit(public.platform_ilerleme_getir('dersler') -> 'veri' -> 'dersler' -> 'siroline-sensor' -> 'anlat' ->> 'bitti', 'true', 'ders kaydı yerinde kalır');
select pg_temp.hata_bekle($$select public.platform_ilerleme_kaydet('arduino', '"metin"')$$, 'veri_gecersiz', 'nesne olmayan Arduino verisi reddedilir');
select pg_temp.hata_bekle($$select public.platform_ilerleme_kaydet('python', '{}')$$, 'veri_gecersiz', 'bilinmeyen uygulama yine reddedilir');
select public.platform_ilerleme_kaydet('cpp', '{"gorevler": {"merhaba": {"yildiz": 3}, "degiskenler": {"yildiz": 2}}, "programlar": {"merhaba": "int main() { return 0; }"}}');
select pg_temp.esit(public.platform_ilerleme_getir('cpp') -> 'veri' -> 'gorevler' -> 'degiskenler' ->> 'yildiz', '2', 'C++ ilerlemesi kaydedilir ve geri gelir');
select pg_temp.esit(public.platform_ilerleme_getir('cpp') -> 'veri' -> 'programlar' ->> 'merhaba', 'int main() { return 0; }', 'C++ programı öğrencinin kendisine geri gelir');
select pg_temp.esit(public.platform_ilerleme_getir('arduino') -> 'veri' -> 'gorevler' -> 'fener' ->> 'yildiz', '3', 'C++ kaydı Arduino kaydını değiştirmez');
select public.platform_ilerleme_kaydet('etkinlik', '{"gorevler": {"balonlar": {"yildiz": 3}, "robot-parcalari": {"yildiz": 2}}}');
select pg_temp.esit(public.platform_ilerleme_getir('etkinlik') -> 'veri' -> 'gorevler' -> 'robot-parcalari' ->> 'yildiz', '2', 'etkinlik ilerlemesi kaydedilir ve geri gelir');
select pg_temp.hata_bekle(format('select public.platform_sinif_raporu(%L)', :'sinif_j'), 'yetki_yok', 'öğrenci sınıf raporunu göremez');

-- öğretmen raporda yıldızları görür, programları görmez
reset role; select pg_temp.olarak('a1', false); set role authenticated;
select pg_temp.esit(public.platform_sinif_raporu(:'sinif_j') -> 0 -> 'arduino' -> 'gorevler' -> 'fener' ->> 'yildiz', '3', 'raporda Arduino yıldızları var');
select pg_temp.esit(public.platform_sinif_raporu(:'sinif_j') -> 0 -> 'arduino' ? 'programlar', false, 'öğrencinin programları rapora girmez');
select pg_temp.esit(public.platform_sinif_raporu(:'sinif_j') -> 0 -> 'cpp' -> 'gorevler' -> 'merhaba' ->> 'yildiz', '3', 'raporda C++ yıldızları var');
select pg_temp.esit(public.platform_sinif_raporu(:'sinif_j') -> 0 -> 'cpp' ? 'programlar', false, 'C++ programları rapora girmez');
select pg_temp.esit(public.platform_sinif_raporu(:'sinif_j') -> 0 -> 'etkinlik' -> 'gorevler' -> 'balonlar' ->> 'yildiz', '3', 'raporda etkinlik yıldızları var');
select pg_temp.esit(public.platform_sinif_raporu(:'sinif_j') -> 0 -> 'lab' -> 'gorevler' -> 'kose' ->> 'deneme', '4', 'raporun eski alanları korunur');
select pg_temp.esit(public.platform_sinif_raporu(:'sinif_j') -> 0 ? 'onaylar', true, 'onaylar alanı korunur');
select pg_temp.esit(public.platform_sinif_raporu(:'sinif_j') -> 0 ? 'pin', false, 'PIN rapora girmez');
reset role; select pg_temp.olarak('a2', false); set role authenticated;
select pg_temp.hata_bekle(format('select public.platform_sinif_raporu(%L)', :'sinif_j'), 'yetki_yok', 'başka öğretmen raporu göremez');
reset role; set role anon;
select pg_temp.hata_bekle($$select public.platform_ilerleme_kaydet('arduino', '{}')$$, 'permission denied', 'anon yazamaz');
reset role;
\echo 'Arduino, C++ ve etkinlik atölyesi veritabanı doğrulamaları geçti'
