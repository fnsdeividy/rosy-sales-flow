-- ===============================================
-- QUERIES PARA LIMPAR TODOS OS DADOS DA SEED
-- ===============================================
-- IMPORTANTE: Execute na ordem apresentada devido às foreign keys
-- ===============================================

-- 1. Limpar dados de produção (BOM, ordens, etc.)
DELETE FROM production_consumptions WHERE production_order_id IN (
    SELECT id FROM production_orders WHERE product_id IN (
        'B96D1208-BF58-4A45-8307-24005C8C46C8',
        '0A915B12-C5CD-4978-BF09-2C7D275B082C',
        '4226C6AC-38CF-41A0-B9D8-4A13906333EF',
        'F1A2B3C4-D5E6-F7G8-H9I0-J1K2L3M4N5O6',
        'A1B2C3D4-E5F6-G7H8-I9J0-K1L2M3N4O5P6',
        'Q1W2E3R4-T5Y6-U7I8-O9P0-A1S2D3F4G5H6'
    )
);

DELETE FROM finished_goods_inventory WHERE product_id IN (
    'B96D1208-BF58-4A45-8307-24005C8C46C8',
    '0A915B12-C5CD-4978-BF09-2C7D275B082C',
    '4226C6AC-38CF-41A0-B9D8-4A13906333EF',
    'F1A2B3C4-D5E6-F7G8-H9I0-J1K2L3M4N5O6',
    'A1B2C3D4-E5F6-G7H8-I9J0-K1L2M3N4O5P6',
    'Q1W2E3R4-T5Y6-U7I8-O9P0-A1S2D3F4G5H6'
);

DELETE FROM production_orders WHERE product_id IN (
    'B96D1208-BF58-4A45-8307-24005C8C46C8',
    '0A915B12-C5CD-4978-BF09-2C7D275B082C',
    '4226C6AC-38CF-41A0-B9D8-4A13906333EF',
    'F1A2B3C4-D5E6-F7G8-H9I0-J1K2L3M4N5O6',
    'A1B2C3D4-E5F6-G7H8-I9J0-K1L2M3N4O5P6',
    'Q1W2E3R4-T5Y6-U7I8-O9P0-A1S2D3F4G5H6'
);

DELETE FROM product_bom WHERE product_id IN (
    'B96D1208-BF58-4A45-8307-24005C8C46C8',
    '0A915B12-C5CD-4978-BF09-2C7D275B082C',
    '4226C6AC-38CF-41A0-B9D8-4A13906333EF',
    'F1A2B3C4-D5E6-F7G8-H9I0-J1K2L3M4N5O6',
    'A1B2C3D4-E5F6-G7H8-I9J0-K1L2M3N4O5P6',
    'Q1W2E3R4-T5Y6-U7I8-O9P0-A1S2D3F4G5H6'
);

DELETE FROM product_cost_cache WHERE product_id IN (
    'B96D1208-BF58-4A45-8307-24005C8C46C8',
    '0A915B12-C5CD-4978-BF09-2C7D275B082C',
    '4226C6AC-38CF-41A0-B9D8-4A13906333EF',
    'F1A2B3C4-D5E6-F7G8-H9I0-J1K2L3M4N5O6',
    'A1B2C3D4-E5F6-G7H8-I9J0-K1L2M3N4O5P6',
    'Q1W2E3R4-T5Y6-U7I8-O9P0-A1S2D3F4G5H6'
);

-- 2. Limpar dados de vendas e pedidos
DELETE FROM order_items WHERE product_id IN (
    'B96D1208-BF58-4A45-8307-24005C8C46C8',
    '0A915B12-C5CD-4978-BF09-2C7D275B082C',
    '4226C6AC-38CF-41A0-B9D8-4A13906333EF',
    'F1A2B3C4-D5E6-F7G8-H9I0-J1K2L3M4N5O6',
    'A1B2C3D4-E5F6-G7H8-I9J0-K1L2M3N4O5P6',
    'Q1W2E3R4-T5Y6-U7I8-O9P0-A1S2D3F4G5H6'
);

DELETE FROM orders WHERE customer_id = '4F461257-2F49-4667-83E4-A9510DDAE575';
DELETE FROM orders WHERE store_id = 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33';

-- 3. Limpar estoque dos produtos da seed
DELETE FROM stock WHERE product_id IN (
    'B96D1208-BF58-4A45-8307-24005C8C46C8',
    '0A915B12-C5CD-4978-BF09-2C7D275B082C',
    '4226C6AC-38CF-41A0-B9D8-4A13906333EF',
    'F1A2B3C4-D5E6-F7G8-H9I0-J1K2L3M4N5O6',
    'A1B2C3D4-E5F6-G7H8-I9J0-K1L2M3N4O5P6',
    'Q1W2E3R4-T5Y6-U7I8-O9P0-A1S2D3F4G5H6'
);

DELETE FROM stock WHERE store_id = 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33';

-- 4. Limpar transações da loja principal
DELETE FROM transactions WHERE store_id = 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33';

-- 5. Limpar produtos da seed
DELETE FROM products WHERE id IN (
    'B96D1208-BF58-4A45-8307-24005C8C46C8',
    '0A915B12-C5CD-4978-BF09-2C7D275B082C',
    '4226C6AC-38CF-41A0-B9D8-4A13906333EF',
    'F1A2B3C4-D5E6-F7G8-H9I0-J1K2L3M4N5O6',
    'A1B2C3D4-E5F6-G7H8-I9J0-K1L2M3N4O5P6',
    'Q1W2E3R4-T5Y6-U7I8-O9P0-A1S2D3F4G5H6'
);

-- 6. Limpar customer padrão
DELETE FROM customers WHERE id = '4F461257-2F49-4667-83E4-A9510DDAE575';

-- 7. Limpar loja principal
DELETE FROM stores WHERE id = 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33';

-- 8. Limpar roles e associações de usuários
DELETE FROM user_roles WHERE user_id IN (
    SELECT id FROM users WHERE email IN (
        'cassiobrr@gmail.com',
        'cristianosenna79@gmail.com',
        'test@example.com',
        'caixa@example.com'
    )
);

-- 9. Limpar sessões dos usuários da seed
DELETE FROM sessions WHERE user_id IN (
    SELECT id FROM users WHERE email IN (
        'cassiobrr@gmail.com',
        'cristianosenna79@gmail.com',
        'test@example.com',
        'caixa@example.com'
    )
);

-- 10. Limpar audit logs dos usuários da seed
DELETE FROM audit_logs WHERE user_id IN (
    SELECT id FROM users WHERE email IN (
        'cassiobrr@gmail.com',
        'cristianosenna79@gmail.com',
        'test@example.com',
        'caixa@example.com'
    )
);

-- 11. Limpar transações dos usuários da seed
DELETE FROM transactions WHERE user_id IN (
    SELECT id FROM users WHERE email IN (
        'cassiobrr@gmail.com',
        'cristianosenna79@gmail.com',
        'test@example.com',
        'caixa@example.com'
    )
);

-- 12. Limpar usuários da seed
DELETE FROM users WHERE email IN (
    'cassiobrr@gmail.com',
    'cristianosenna79@gmail.com',
    'test@example.com',
    'caixa@example.com'
);

-- 13. Limpar roles do sistema (OPCIONAL - só execute se quiser remover as roles também)
-- DELETE FROM roles WHERE name IN ('admin', 'user', 'cashier');

-- ===============================================
-- VERIFICAÇÃO: Contar registros restantes
-- ===============================================
SELECT 'users' as table_name, COUNT(*) as count FROM users
UNION ALL
SELECT 'stores', COUNT(*) FROM stores
UNION ALL
SELECT 'products', COUNT(*) FROM products
UNION ALL
SELECT 'customers', COUNT(*) FROM customers
UNION ALL
SELECT 'stock', COUNT(*) FROM stock
UNION ALL
SELECT 'orders', COUNT(*) FROM orders
UNION ALL
SELECT 'transactions', COUNT(*) FROM transactions
UNION ALL
SELECT 'roles', COUNT(*) FROM roles
UNION ALL
SELECT 'user_roles', COUNT(*) FROM user_roles;

-- ===============================================
-- ALTERNATIVA: QUERY MAIS SIMPLES (CUIDADO!)
-- ===============================================
-- Se você quiser limpar TUDO (não só a seed), descomente as linhas abaixo:
-- TRUNCATE TABLE production_consumptions CASCADE;
-- TRUNCATE TABLE finished_goods_inventory CASCADE;
-- TRUNCATE TABLE production_orders CASCADE;
-- TRUNCATE TABLE product_bom CASCADE;
-- TRUNCATE TABLE product_cost_cache CASCADE;
-- TRUNCATE TABLE order_items CASCADE;
-- TRUNCATE TABLE orders CASCADE;
-- TRUNCATE TABLE stock CASCADE;
-- TRUNCATE TABLE transactions CASCADE;
-- TRUNCATE TABLE products CASCADE;
-- TRUNCATE TABLE customers CASCADE;
-- TRUNCATE TABLE stores CASCADE;
-- TRUNCATE TABLE user_roles CASCADE;
-- TRUNCATE TABLE sessions CASCADE;
-- TRUNCATE TABLE audit_logs CASCADE;
-- TRUNCATE TABLE users CASCADE;
-- TRUNCATE TABLE roles CASCADE;
