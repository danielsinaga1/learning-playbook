CREATE TABLE app_user (user_id int PRIMARY KEY, name text, interests text);
INSERT INTO app_user VALUES (1, 'Rohit', 'AI, SQL, Cloud');

CREATE TABLE user_interest (user_id int REFERENCES app_user, interest text, PRIMARY KEY (user_id, interest));
INSERT INTO user_interest
SELECT user_id, TRIM(i) FROM app_user, unnest(string_to_array(interests, ',')) AS i;
ALTER TABLE app_user DROP COLUMN interests;

SELECT user_id, interest FROM user_interest ORDER BY interest;
