"""
Create addresses, orders, order_items, and payments tables
"""

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncConnection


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
        text(
            """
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
            """
        )
    )


async def ensure_orders_table(conn: AsyncConnection) -> None:
    if await _table_exists(conn, "orders"):
        return

    await conn.execute(
        text(
            """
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
            """
        )
    )


async def ensure_order_items_table(conn: AsyncConnection) -> None:
    if await _table_exists(conn, "order_items"):
        return

    await conn.execute(
        text(
            """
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
            """
        )
    )


async def ensure_payments_table(conn: AsyncConnection) -> None:
    if await _table_exists(conn, "payments"):
        return

    await conn.execute(
        text(
            """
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
            """
        )
    )


async def run_all_migrations(conn: AsyncConnection) -> None:
    await ensure_addresses_table(conn)
    await ensure_orders_table(conn)
    await ensure_order_items_table(conn)
    await ensure_payments_table(conn)
