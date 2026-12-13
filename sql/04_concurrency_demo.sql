-- ============================================================================
-- ARMORYNET: ESZAMANLI STOK DUSME (SELECT ... FOR UPDATE) DEMOSU
-- ============================================================================

USE armorynet;

-- 1. Oturum A: Lot kilitlenir
START TRANSACTION;
SELECT StockID, LotNumber, QuantityOnHand
FROM Stocks
WHERE StockID = 43
FOR UPDATE;

-- 2. Oturum B: Ayni lot (Oturum A COMMIT edene kadar bekler)
-- START TRANSACTION;
-- SELECT StockID, LotNumber, QuantityOnHand FROM Stocks WHERE StockID = 43 FOR UPDATE;

-- 3. Oturum A: Stok dusulur ve kilit birakilir
UPDATE Stocks SET QuantityOnHand = QuantityOnHand - 100 WHERE StockID = 43;
COMMIT;

-- 4. Oturum B: Guncel miktar (20) gorulur, yetersiz stok nedeniyle geri alinir
-- ROLLBACK;
