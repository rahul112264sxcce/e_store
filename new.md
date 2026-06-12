Backend
delivery_agent role added to UserRole enum + DB migration
Auth middleware: require_delivery_agent, require_admin_or_delivery_agent
Payment flow: orders move to confirmed after payment (stock deducted on confirm)
Role-based status rules:
Admin: confirmed → processing (packed) → shipped
Delivery agent: shipped → delivered or cancelled (proof required)
Cancellation fields on orders: cancellation_proof_url, cancellation_proof_type, cancelled_by_user_id, cancelled_at
New APIs:
GET /orders/delivery — paginated, filter by shipped / delivered / cancelled
GET /orders/delivery/{id} — delivery order detail
PATCH /orders/{id}/delivery-status — deliver or cancel with proof
Admin (/admin/orders)
Mark Packed — confirmed → processing
Mark Shipped — processing → shipped + confirmation email
Order detail shows cancellation proof when present
Delivery portal (/delivery)
Separate layout for delivery_agent only
Orders table with tabs: Out for delivery / Delivered / Cancelled
Mark Delivered and Cancel (with call log / WhatsApp screenshot upload)
Login redirects delivery agents to /delivery via post-login
User management
Assign Delivery Agent role from Admin → Users
Teal badge in user list
How to test
Assign a user the Delivery Agent role in admin Users
Place an order as customer → status becomes confirmed after payment
Admin: Mark Packed → Mark Shipped
Log in as delivery agent → /delivery/orders
Mark Delivered or Cancel with proof image upload