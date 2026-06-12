from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)

from sqlalchemy.orm import (
    Mapped,
    mapped_column,
    relationship,
)

from app.database.database import Base


class Category(Base):
    __tablename__ = "categories"
    __table_args__ = (
        UniqueConstraint("name", "parent_id", name="uq_category_name_parent"),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    name: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
        index=True,
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    image_url: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True,
    )

    image_file_id: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
    )

    parent_id: Mapped[int | None] = mapped_column(
        ForeignKey("categories.id"),
        nullable=True,
    )

    parent = relationship(
        "Category",
        remote_side=[id],
        back_populates="children",
    )

    children = relationship(
        "Category",
        back_populates="parent",
    )

    products = relationship(
        "Product",
        secondary="product_categories",
        back_populates="categories",
    )

    is_deleted: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
    )

    deleted_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True,
    )


# class Category(Base):
#     __tablename__ = "categories"

#     id: Mapped[int] = mapped_column(
#         Integer,
#         primary_key=True,
#         index=True,
#     )

#     name: Mapped[str] = mapped_column(
#         String(150),
#         nullable=False,
#         unique=True,
#         index=True,
#     )
#     description: Mapped[str | None] = mapped_column(
#         Text,
#         nullable=True,
#     )
#     parent_id: Mapped[int | None] = mapped_column(
#         ForeignKey("categories.id"),
#         nullable=True,
#     )

#     parent = relationship(
#         "Category",
#         remote_side=[id],
#         back_populates="children",
#     )

#     children = relationship(
#         "Category",
#         back_populates="parent",
#     )

#     # slug: Mapped[str] = mapped_column(
#     #     String(180),
#     #     nullable=False,
#     #     unique=True,
#     #     index=True,
#     # )


#     # image_url: Mapped[str | None] = mapped_column(
#     #     String(500),
#     #     nullable=True,
#     # )

#     # image_file_id: Mapped[str | None] = mapped_column(
#     #     String(255),
#     #     nullable=True,
#     # )


#     # sort_order: Mapped[int] = mapped_column(
#     #     Integer,
#     #     default=0,
#     # )

#     # is_active: Mapped[bool] = mapped_column(
#     #     Boolean,
#     #     default=True,
#     # )

#     created_at: Mapped[datetime] = mapped_column(
#         DateTime,
#         default=datetime.utcnow,
#     )

#     updated_at: Mapped[datetime] = mapped_column(
#         DateTime,
#         default=datetime.utcnow,
#         onupdate=datetime.utcnow,
#     )

# from sqlalchemy import (
#     Integer,
#     String,
#     Text,
#     Boolean,
#     DateTime,
#     ForeignKey
# )
# from sqlalchemy.orm import (
#     Mapped,
#     mapped_column,
#     relationship
# )
# from datetime import datetime

# from app.database.database import Base


# class Category(Base):
#     __tablename__ = "categories"

#     # Primary Key
#     id: Mapped[int] = mapped_column(
#         Integer,
#         primary_key=True,
#         index=True
#     )

#     # Basic Information
#     name: Mapped[str] = mapped_column(
#         String(150),
#         nullable=False,
#         unique=True,
#         index=True
#     )

#     slug: Mapped[str] = mapped_column(
#         String(180),
#         nullable=False,
#         unique=True,
#         index=True
#     )

#     description: Mapped[str | None] = mapped_column(
#         Text,
#         nullable=True
#     )

#     # Category Image
#     image_url: Mapped[str | None] = mapped_column(
#         String(500),
#         nullable=True
#     )

#     image_file_id: Mapped[str | None] = mapped_column(
#         String(255),
#         nullable=True
#     )

#     # Optional Banner Image
#     banner_url: Mapped[str | None] = mapped_column(
#         String(500),
#         nullable=True
#     )

#     banner_file_id: Mapped[str | None] = mapped_column(
#         String(255),
#         nullable=True
#     )

#     # SEO
#     meta_title: Mapped[str | None] = mapped_column(
#         String(255),
#         nullable=True
#     )

#     meta_description: Mapped[str | None] = mapped_column(
#         Text,
#         nullable=True
#     )

#     # Category Hierarchy
#     parent_id: Mapped[int | None] = mapped_column(
#         ForeignKey("categories.id"),
#         nullable=True
#     )

#     parent = relationship(
#         "Category",
#         remote_side=[id],
#         back_populates="children"
#     )

#     children = relationship(
#         "Category",
#         back_populates="parent",
#         cascade="all, delete-orphan"
#     )

#     # Display Settings
#     level: Mapped[int] = mapped_column(
#         Integer,
#         default=0
#     )

#     sort_order: Mapped[int] = mapped_column(
#         Integer,
#         default=0
#     )

#     is_active: Mapped[bool] = mapped_column(
#         Boolean,
#         default=True
#     )

#     is_featured: Mapped[bool] = mapped_column(
#         Boolean,
#         default=False
#     )

#     # Audit Fields
#     created_at: Mapped[datetime] = mapped_column(
#         DateTime,
#         default=datetime.utcnow
#     )

#     updated_at: Mapped[datetime] = mapped_column(
#         DateTime,
#         default=datetime.utcnow,
#         onupdate=datetime.utcnow
#     )

    # deleted_at: Mapped[datetime | None] = mapped_column(
    #     DateTime,
    #     nullable=True
    # )

# from sqlalchemy import (Integer,String,Text,Boolean,DateTime,ForeignKey)
# from sqlalchemy.orm import (Mapped,mapped_column,relationship)
# from datetime import datetime
# from app.database.database import Base


# class Category(Base):
#     __tablename__ = "categories"

#     id: Mapped[int] = mapped_column(
#         Integer,
#         primary_key=True,
#         index=True
#     )

#     name: Mapped[str] = mapped_column(
#         String(150),
#         nullable=False,
#         unique=True,
#         index=True
#     )

#     slug: Mapped[str] = mapped_column(
#         String(180),
#         unique=True,
#         nullable=False,
#         index=True
#     )

#     description: Mapped[str] = mapped_column(
#         Text,
#         nullable=True
#     )

#     image: Mapped[str] = mapped_column(
#         String(500),
#         nullable=True
#     )

#     parent_id: Mapped[int | None] = mapped_column(
#         ForeignKey("categories.id"),
#         nullable=True
#     )

#     level: Mapped[int] = mapped_column(
#         Integer,
#         default=0
#     )

#     sort_order: Mapped[int] = mapped_column(
#         Integer,
#         default=0
#     )

#     is_active: Mapped[bool] = mapped_column(
#         Boolean,
#         default=True
#     )

#     created_at: Mapped[datetime] = mapped_column(
#         DateTime,
#         default=datetime.utcnow
#     )

#     updated_at: Mapped[datetime] = mapped_column(
#         DateTime,
#         default=datetime.utcnow,
#         onupdate=datetime.utcnow
#     )

#     deleted_at: Mapped[datetime] = mapped_column(
#         DateTime,
#         nullable=True
#     )

#     parent = relationship(
#         "Category",
#         remote_side=[id]
#     )