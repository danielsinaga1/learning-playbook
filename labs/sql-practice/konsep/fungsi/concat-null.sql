SELECT 'Andi' || NULL                            AS "operator ||",
       CONCAT('Andi', NULL)                      AS "CONCAT",
       CONCAT_WS(', ', 'Andi', NULL, 'Jakarta')  AS "CONCAT_WS";
