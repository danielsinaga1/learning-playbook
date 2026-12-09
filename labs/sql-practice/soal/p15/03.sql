-- Skenario: Employee(EmpID, Name, DeptID, DeptName). Dugaan FD:
--   EmpID  -> Name, DeptID
--   DeptID -> DeptName
CREATE TABLE emp (EmpID int, Name text, DeptID text, DeptName text);
INSERT INTO emp VALUES (1, 'Andi', 'D1', 'IT'), (2, 'Budi', 'D1', 'IT'), (3, 'Citra', 'D2', 'HR');

-- Data hanya bisa MEMBANTAH sebuah FD, tidak bisa membuktikannya.
-- Baris yang muncul di bawah ini = pelanggaran FD (kosong berarti data konsisten dengan FD).
SELECT 'DeptID -> DeptName' AS fd, DeptID AS nilai
FROM emp GROUP BY DeptID HAVING COUNT(DISTINCT DeptName) > 1
UNION ALL
SELECT 'EmpID -> Name, DeptID', EmpID::text
FROM emp GROUP BY EmpID HAVING COUNT(DISTINCT (Name, DeptID)) > 1;
