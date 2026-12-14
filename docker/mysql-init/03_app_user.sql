CREATE USER IF NOT EXISTS 'armorynet_app'@'%' IDENTIFIED WITH mysql_native_password BY 'ArmoryNet2026!';
GRANT SELECT, INSERT, UPDATE, EXECUTE ON armorynet.* TO 'armorynet_app'@'%';
CREATE USER IF NOT EXISTS 'armorynet_app'@'127.0.0.1' IDENTIFIED WITH mysql_native_password BY 'ArmoryNet2026!';
GRANT SELECT, INSERT, UPDATE, EXECUTE ON armorynet.* TO 'armorynet_app'@'127.0.0.1';
FLUSH PRIVILEGES;
