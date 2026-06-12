✅ Auth
✅ Categories
⬜ Products
⬜ Product Images
⬜ Inventory
⬜ Cart
⬜ Orders
⬜ Payments
⬜ Address
⬜ Reviews


Addithional features 


# 1. Add Pagination to Get All

Current:

```http id="’wini179"
GET /categories
```

Problem:

* loads everything
* slow when categories grow

---

# Better

```http id="’wini180"
GET /categories?page=1&limit=10
```

Very important for production.

---

# 2. Add Search

Example:

```http id="’wini181"
GET /categories?search=electronics
```

Useful for admin dashboard.

---

# 3. Add Active Filter

Example:

```http id="’wini182"
GET /categories?is_active=true
```

Helps frontend show only active categories.

---

# 4. Add Parent Category Filtering

Example:

```http id="’wini183"
GET /categories?parent_id=1
```

Returns:

```text id="’wini184"
All subcategories of Electronics
```

Very useful.

---

# 5. Add Tree/Nested Response

Right now:

```json id="’wini185"
[
  {
    "id": 1,
    "name": "Electronics"
  }
]
```

Later improve to:

```json id="’wini186"
[
  {
    "id": 1,
    "name": "Electronics",
    "children": [
      {
        "id": 2,
        "name": "Mobiles"
      }
    ]
  }
]
```

Very useful for frontend menus.

---

# 6. Add Slug Unique Validation Before DB

Currently DB catches duplicate slug.

Better:

Before create/update:

```python id="’wini187"
existing_slug = await get_category_by_slug()
```

Cleaner errors.

---

# 7. Add Self-Parent Protection

Prevent:

```text id="’wini188"
Category parent_id = same category id
```

Example:

```python id="’wini189"
if category_id == parent_id:
    raise BadRequestException(
        "Category cannot be its own parent"
    )
```

VERY important.

---

# 8. Add Circular Hierarchy Protection

Prevent:

```text id="’wini190"
Electronics
 └── Mobiles
      └── Electronics
```

This causes infinite recursion.

Advanced but important later.

---

# 9. Add Soft Delete Later

Instead of DELETE:

* use PATCH
* `is_active = False`

You already planned correctly.

---

# 10. Add Category Image Upload

Currently image is string.

Later integrate:

* Cloudinary
* ImageKit
* S3

Then:

* upload image
* store URL

---

# 11. Add Response Schema Later

Instead of returning dicts manually:

```python id="’wini191"
return {
    "id": category.id
}
```

use:

```python id="’wini192"
CategoryResponseSchema
```

Cleaner architecture.

---

# 12. Add Sorting

Example:

```http id="’wini193"
GET /categories?sort=name
```

or:

```http id="’wini194"
GET /categories?sort=created_at
```

Useful for admin.

