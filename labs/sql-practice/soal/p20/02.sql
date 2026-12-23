WITH core AS (
  SELECT ref, SUM(nominal) AS nominal, COUNT(*) AS kali
  FROM mutasi
  WHERE kanal = 'MOBILE' AND waktu >= DATE '2026-03-10' AND waktu < DATE '2026-03-13'
  GROUP BY ref
), sw AS (                                  -- agregasi dulu: baris ganda tidak boleh menggandakan hasil join
  SELECT ref, MAX(nominal) AS nominal, COUNT(*) AS kali
  FROM file_switching
  GROUP BY ref
), banding AS (
  SELECT COALESCE(core.ref, sw.ref) AS ref,
         core.nominal AS core, sw.nominal AS switching,
         CASE
           WHEN sw.ref   IS NULL THEN 'hanya di core'
           WHEN core.ref IS NULL THEN 'hanya di switching'
           WHEN sw.kali > 1      THEN 'dobel di switching'
           WHEN core.nominal <> sw.nominal THEN 'beda nominal'
           ELSE 'cocok'
         END AS status
  FROM core
  FULL JOIN sw ON sw.ref = core.ref
)
SELECT ref, core, switching, status
FROM banding
ORDER BY status = 'cocok', ref;             -- yang bermasalah tampil lebih dulu
