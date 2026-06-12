from pydantic import BaseModel

class WishlistCreateSchema(BaseModel):
    product_id: int