CREATE TABLE student_mentah (roll_no int PRIMARY KEY, name text, phone1 text, phone2 text);
INSERT INTO student_mentah VALUES (101, 'Amit', '9876', '9123');

CREATE TABLE student (roll_no int PRIMARY KEY, name text NOT NULL);
CREATE TABLE student_phone (roll_no int REFERENCES student, phone text, PRIMARY KEY (roll_no, phone));

INSERT INTO student SELECT roll_no, name FROM student_mentah;
INSERT INTO student_phone
SELECT roll_no, phone1 FROM student_mentah WHERE phone1 IS NOT NULL
UNION
SELECT roll_no, phone2 FROM student_mentah WHERE phone2 IS NOT NULL;

SELECT roll_no, phone FROM student_phone ORDER BY phone DESC;
