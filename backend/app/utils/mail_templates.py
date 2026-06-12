
def order_confirmation_html(order: dict, user_name: str) -> str:
    items_rows = "".join([
        f"""
        <tr>
          <td style="padding:8px;border:1px solid #e5e7eb">{item['name']}</td>
          <td style="padding:8px;border:1px solid #e5e7eb;text-align:center">{item['quantity']}</td>
          <td style="padding:8px;border:1px solid #e5e7eb;text-align:right">₹{item['price']}</td>
        </tr>
        """
        for item in order["items"]
    ])

    return f"""
    <html>
    <body style="font-family:Arial,sans-serif;color:#333;max-width:600px;margin:auto;padding:24px">

      <h2 style="color:#4F46E5">Order Confirmed ✓</h2>
      <p>Hi <strong>{user_name}</strong>, your order has been placed successfully.</p>

      <table width="100%" style="border-collapse:collapse;margin:16px 0">
        <thead>
          <tr style="background:#f3f4f6">
            <th style="padding:10px;border:1px solid #e5e7eb;text-align:left">Item</th>
            <th style="padding:10px;border:1px solid #e5e7eb;text-align:center">Qty</th>
            <th style="padding:10px;border:1px solid #e5e7eb;text-align:right">Price</th>
          </tr>
        </thead>
        <tbody>{items_rows}</tbody>
      </table>

      <p style="font-size:16px">
        <strong>Total:</strong> ₹{order['total_amount']}
      </p>

      <p style="background:#f3f4f6;padding:12px;border-radius:6px">
        <strong>Order ID:</strong> #{order['id']}<br/>
        <strong>Status:</strong> {order['status'].capitalize()}
      </p>

      <hr style="margin:24px 0;border:none;border-top:1px solid #e5e7eb"/>
      <p style="font-size:12px;color:#9ca3af">
        Thank you for shopping with us. 
        If you have any questions, reply to this email.
      </p>

    </body>
    </html>
    """