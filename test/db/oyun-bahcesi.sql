-- oyun-bahcesi.sql senaryosu (atolye-ilerleme.sql senaryosundan sonra)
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

-- öğrenci Robi ile Yol Bul bölümlerini kaydeder ve geri alır
set role authenticated;
select pg_temp.olarak('b1', true);
select public.platform_ilerleme_kaydet('oyun-bahcesi', '{"bolumler": {"1.1": {"bitti": true, "deneme": 2, "yardim": 1, "sure": 30000}}, "acikBolgeler": [1, 2], "ad": "Deniz"}');
select pg_temp.esit(public.platform_ilerleme_getir('oyun-bahcesi') -> 'veri' -> 'bolumler' -> '1.1' ->> 'deneme', '2', 'Yol Bul bölüm kaydı geri gelir');
select pg_temp.esit(public.platform_ilerleme_getir('oyun-bahcesi') -> 'veri' ->> 'ad', 'Deniz', 'cihazdaki çocuk adı öğrencinin kendisine geri gelir');
select pg_temp.esit(public.platform_ilerleme_getir('etkinlik') -> 'veri' -> 'gorevler' -> 'balonlar' ->> 'yildiz', '3', 'Yol Bul kaydı etkinlik kaydını değiştirmez');
select pg_temp.hata_bekle($$select public.platform_ilerleme_kaydet('oyun-bahcesi', '[]')$$, 'veri_gecersiz', 'nesne olmayan Yol Bul verisi reddedilir');

-- öğretmen raporda bölümleri görür, çocuk adını görmez
reset role; select pg_temp.olarak('a1', false); set role authenticated;
select pg_temp.esit(public.platform_sinif_raporu(:'sinif_j') -> 0 -> 'oyun_bahcesi' -> 'bolumler' -> '1.1' ->> 'yardim', '1', 'raporda Yol Bul bölümleri var');
select pg_temp.esit(public.platform_sinif_raporu(:'sinif_j') -> 0 -> 'oyun_bahcesi' ? 'ad', false, 'cihazdaki çocuk adı rapora girmez');
select pg_temp.esit(public.platform_sinif_raporu(:'sinif_j') -> 0 -> 'etkinlik' -> 'gorevler' -> 'balonlar' ->> 'yildiz', '3', 'etkinlik alanı korunur');
select pg_temp.esit(public.platform_sinif_raporu(:'sinif_j') -> 0 -> 'arduino' -> 'gorevler' -> 'fener' ->> 'yildiz', '3', 'Arduino alanı korunur');
reset role; select pg_temp.olarak('a2', false); set role authenticated;
select pg_temp.hata_bekle(format('select public.platform_sinif_raporu(%L)', :'sinif_j'), 'yetki_yok', 'başka öğretmen raporu göremez');
reset role; set role anon;
select pg_temp.hata_bekle($$select public.platform_ilerleme_kaydet('oyun-bahcesi', '{}')$$, 'permission denied', 'anon yazamaz');
reset role;
\echo 'Robi ile Yol Bul veritabanı doğrulamaları geçti'
