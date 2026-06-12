from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncConnection


async def _column_exists(
    conn: AsyncConnection,
    table_name: str,
    column_name: str,
) -> bool:
    result = await conn.execute(
        text(
            """
            SELECT COUNT(*)
            FROM information_schema.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE()
              AND TABLE_NAME = :table_name
              AND COLUMN_NAME = :column_name
            """
        ),
        {"table_name": table_name, "column_name": column_name},
    )
    return bool(result.scalar_one())


async def _index_exists(
    conn: AsyncConnection,
    table_name: str,
    index_name: str,
) -> bool:
    result = await conn.execute(
        text(
            """
            SELECT COUNT(*)
            FROM information_schema.STATISTICS
            WHERE TABLE_SCHEMA = DATABASE()
              AND TABLE_NAME = :table_name
              AND INDEX_NAME = :index_name
            """
        ),
        {"table_name": table_name, "index_name": index_name},
    )
    return bool(result.scalar_one())


async def ensure_category_image_columns(conn: AsyncConnection) -> None:
    if not await _column_exists(conn, "categories", "image_url"):
        await conn.execute(
            text(
                "ALTER TABLE categories "
                "ADD COLUMN image_url VARCHAR(500) NULL"
            )
        )

    if not await _column_exists(conn, "categories", "image_file_id"):
        await conn.execute(
            text(
                "ALTER TABLE categories "
                "ADD COLUMN image_file_id VARCHAR(255) NULL"
            )
        )


async def ensure_product_image_columns(conn: AsyncConnection) -> None:
    if not await _column_exists(conn, "products", "image_url"):
        await conn.execute(
            text(
                "ALTER TABLE products "
                "ADD COLUMN image_url VARCHAR(500) NULL"
            )
        )

    if not await _column_exists(conn, "products", "image_file_id"):
        await conn.execute(
            text(
                "ALTER TABLE products "
                "ADD COLUMN image_file_id VARCHAR(255) NULL"
            )
        )


async def ensure_category_name_parent_unique(conn: AsyncConnection) -> None:
    if await _index_exists(conn, "categories", "uq_category_name_parent"):
        return

    result = await conn.execute(
        text(
            """
            SELECT DISTINCT INDEX_NAME
            FROM information_schema.STATISTICS
            WHERE TABLE_SCHEMA = DATABASE()
              AND TABLE_NAME = 'categories'
              AND NON_UNIQUE = 0
              AND INDEX_NAME <> 'PRIMARY'
              AND INDEX_NAME <> 'uq_category_name_parent'
            """
        )
    )

    for row in result:
        index_name = row[0]
        columns_result = await conn.execute(
            text(
                """
                SELECT COLUMN_NAME
                FROM information_schema.STATISTICS
                WHERE TABLE_SCHEMA = DATABASE()
                  AND TABLE_NAME = 'categories'
                  AND INDEX_NAME = :index_name
                ORDER BY SEQ_IN_INDEX
                """
            ),
            {"index_name": index_name},
        )
        columns = [column[0] for column in columns_result]

        if columns == ["name"]:
            await conn.execute(
                text(f"ALTER TABLE categories DROP INDEX `{index_name}`")
            )

    if not await _index_exists(conn, "categories", "uq_category_name_parent"):
        await conn.execute(
            text(
                "ALTER TABLE categories "
                "ADD UNIQUE INDEX uq_category_name_parent (name, parent_id)"
            )
        )


async def _table_exists(conn: AsyncConnection, table_name: str) -> bool:
    result = await conn.execute(
        text(
            "SELECT COUNT(*) FROM information_schema.TABLES "
            "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table_name"
        ),
        {"table_name": table_name},
    )
    return bool(result.scalar_one())


async def ensure_addresses_table(conn: AsyncConnection) -> None:
    if await _table_exists(conn, "addresses"):
        return
    await conn.execute(
        text("""
            CREATE TABLE addresses (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                full_name VARCHAR(150) NOT NULL,
                phone_number VARCHAR(20) NOT NULL,
                address_line1 VARCHAR(255) NOT NULL,
                address_line2 VARCHAR(255) NULL,
                city VARCHAR(100) NOT NULL,
                state VARCHAR(100) NOT NULL,
                pincode VARCHAR(20) NOT NULL,
                country VARCHAR(100) DEFAULT 'India',
                is_default TINYINT(1) DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_addresses_user (user_id),
                CONSTRAINT fk_addresses_user FOREIGN KEY (user_id) REFERENCES users(id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        """)
    )


async def ensure_orders_table(conn: AsyncConnection) -> None:
    if await _table_exists(conn, "orders"):
        return
    await conn.execute(
        text("""
            CREATE TABLE orders (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                address_id INT NOT NULL,
                order_number VARCHAR(50) NOT NULL UNIQUE,
                status VARCHAR(50) NOT NULL DEFAULT 'pending',
                total_amount DECIMAL(12, 2) NOT NULL,
                payment_method VARCHAR(50) NOT NULL DEFAULT 'razorpay',
                notes TEXT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_orders_user (user_id),
                INDEX idx_orders_order_number (order_number),
                CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id),
                CONSTRAINT fk_orders_address FOREIGN KEY (address_id) REFERENCES addresses(id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        """)
    )


async def ensure_order_items_table(conn: AsyncConnection) -> None:
    if await _table_exists(conn, "order_items"):
        return
    await conn.execute(
        text("""
            CREATE TABLE order_items (
                id INT AUTO_INCREMENT PRIMARY KEY,
                order_id INT NOT NULL,
                product_id INT NOT NULL,
                product_name VARCHAR(255) NOT NULL,
                quantity INT NOT NULL,
                snap_price DECIMAL(10, 2) NOT NULL,
                total_price DECIMAL(12, 2) NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_order_items_order (order_id),
                CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
                CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        """)
    )


async def ensure_payments_table(conn: AsyncConnection) -> None:
    if await _table_exists(conn, "payments"):
        return
    await conn.execute(
        text("""
            CREATE TABLE payments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                order_id INT NOT NULL UNIQUE,
                user_id INT NOT NULL,
                amount DECIMAL(12, 2) NOT NULL,
                payment_method VARCHAR(50) NOT NULL,
                status VARCHAR(50) NOT NULL DEFAULT 'pending',
                razorpay_order_id VARCHAR(100) NULL,
                razorpay_payment_id VARCHAR(100) NULL,
                razorpay_signature VARCHAR(255) NULL,
                transaction_id VARCHAR(100) NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_payments_order (order_id),
                INDEX idx_payments_user (user_id),
                INDEX idx_payments_razorpay_order (razorpay_order_id),
                CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(id),
                CONSTRAINT fk_payments_user FOREIGN KEY (user_id) REFERENCES users(id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        """)
    )


async def ensure_orders_payments_tables(conn: AsyncConnection) -> None:
    await ensure_addresses_table(conn)
    await ensure_orders_table(conn)
    await ensure_order_items_table(conn)
    await ensure_payments_table(conn)


async def _enum_has_value(
    conn: AsyncConnection,
    table_name: str,
    column_name: str,
    enum_value: str,
) -> bool:
    result = await conn.execute(
        text(
            """
            SELECT COLUMN_TYPE
            FROM information_schema.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE()
              AND TABLE_NAME = :table_name
              AND COLUMN_NAME = :column_name
            """
        ),
        {"table_name": table_name, "column_name": column_name},
    )
    column_type = result.scalar_one_or_none()
    if not column_type:
        return False
    return enum_value in str(column_type)


async def ensure_delivery_agent_role_enum(conn: AsyncConnection) -> None:
    if await _enum_has_value(conn, "users", "role", "delivery_agent"):
        return

    await conn.execute(
        text(
            "ALTER TABLE users MODIFY COLUMN role "
            "ENUM('customer', 'admin', 'staff', 'super_admin', 'delivery_agent') "
            "NOT NULL DEFAULT 'customer'"
        )
    )


async def _foreign_key_exists(
    conn: AsyncConnection,
    table_name: str,
    column_name: str,
) -> str | None:
    result = await conn.execute(
        text(
            """
            SELECT CONSTRAINT_NAME
            FROM information_schema.KEY_COLUMN_USAGE
            WHERE TABLE_SCHEMA = DATABASE()
              AND TABLE_NAME = :table_name
              AND COLUMN_NAME = :column_name
              AND REFERENCED_TABLE_NAME IS NOT NULL
            LIMIT 1
            """
        ),
        {"table_name": table_name, "column_name": column_name},
    )
    row = result.first()
    return row[0] if row else None


async def ensure_product_categories_table(conn: AsyncConnection) -> None:
    if not await _table_exists(conn, "product_categories"):
        await conn.execute(
            text(
                """
                CREATE TABLE product_categories (
                    product_id INT NOT NULL,
                    category_id INT NOT NULL,
                    PRIMARY KEY (product_id, category_id),
                    CONSTRAINT fk_product_categories_product
                        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
                    CONSTRAINT fk_product_categories_category
                        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
                """
            )
        )

    if await _column_exists(conn, "products", "category_id"):
        await conn.execute(
            text(
                """
                INSERT IGNORE INTO product_categories (product_id, category_id)
                SELECT id, category_id
                FROM products
                WHERE category_id IS NOT NULL
                """
            )
        )

        fk_name = await _foreign_key_exists(conn, "products", "category_id")
        if fk_name:
            await conn.execute(
                text(f"ALTER TABLE products DROP FOREIGN KEY `{fk_name}`")
            )

        index_result = await conn.execute(
            text(
                """
                SELECT DISTINCT INDEX_NAME
                FROM information_schema.STATISTICS
                WHERE TABLE_SCHEMA = DATABASE()
                  AND TABLE_NAME = 'products'
                  AND COLUMN_NAME = 'category_id'
                  AND INDEX_NAME <> 'PRIMARY'
                """
            )
        )
        for row in index_result:
            await conn.execute(
                text(f"ALTER TABLE products DROP INDEX `{row[0]}`")
            )

        if await _column_exists(conn, "products", "category_id"):
            await conn.execute(
                text("ALTER TABLE products DROP COLUMN category_id")
            )


async def ensure_order_cancellation_columns(conn: AsyncConnection) -> None:
    if not await _column_exists(conn, "orders", "cancellation_proof_url"):
        await conn.execute(
            text(
                "ALTER TABLE orders "
                "ADD COLUMN cancellation_proof_url VARCHAR(500) NULL"
            )
        )

    if not await _column_exists(conn, "orders", "cancellation_proof_type"):
        await conn.execute(
            text(
                "ALTER TABLE orders "
                "ADD COLUMN cancellation_proof_type VARCHAR(50) NULL"
            )
        )

    if not await _column_exists(conn, "orders", "cancelled_by_user_id"):
        await conn.execute(
            text(
                "ALTER TABLE orders "
                "ADD COLUMN cancelled_by_user_id INT NULL"
            )
        )

    if not await _column_exists(conn, "orders", "cancelled_at"):
        await conn.execute(
            text(
                "ALTER TABLE orders "
                "ADD COLUMN cancelled_at DATETIME NULL"
            )
        )
