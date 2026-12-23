-- Saldo berjalan dihitung dari SELURUH mutasi, baru dipotong ke periode yang diminta
WITH berjalan AS (
  SELECT id, waktu, ref,
         CASE arah WHEN 'D' THEN nominal END AS debit,
         CASE arah WHEN 'K' THEN nominal END AS kredit,
         SUM(CASE arah WHEN 'K' THEN nominal ELSE -nominal END)
           OVER (ORDER BY waktu, id ROWS UNBOUNDED PRECEDING) AS saldo
  FROM mutasi
  WHERE no_rek = 'R-001'
)
SELECT '01 Mar 00:00' AS waktu, 'SALDO AWAL' AS keterangan, NULL::numeric AS debit, NULL::numeric AS kredit,
       COALESCE((SELECT saldo FROM berjalan WHERE waktu < DATE '2026-03-01' ORDER BY waktu DESC, id DESC LIMIT 1), 0) AS saldo
UNION ALL
(SELECT TO_CHAR(waktu, 'DD Mon HH24:MI'), ref, debit, kredit, saldo
 FROM berjalan
 WHERE waktu >= DATE '2026-03-01' AND waktu < DATE '2026-04-01'
 ORDER BY waktu, id);

-- Kontrol: saldo rekening harus sama dengan jumlah seluruh mutasinya
SELECT r.no_rek, r.saldo, COALESCE(SUM(CASE m.arah WHEN 'K' THEN m.nominal WHEN 'D' THEN -m.nominal END), 0) AS dari_mutasi
FROM rekening r
LEFT JOIN mutasi m USING (no_rek)
GROUP BY r.no_rek, r.saldo
HAVING r.saldo <> COALESCE(SUM(CASE m.arah WHEN 'K' THEN m.nominal WHEN 'D' THEN -m.nominal END), 0);
