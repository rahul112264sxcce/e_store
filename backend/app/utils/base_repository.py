from sqlalchemy import select


class BaseRepository:


    @staticmethod
    async def get_one_by_field(
        db,
        model,
        field,
        value
    ):

        result = await db.execute(
            select(model).where(
                field == value
            )
        )

        return result.scalar_one_or_none()


    @staticmethod
    async def get_all(
        db,
        model
    ):

        result = await db.execute(
            select(model)
        )

        return result.scalars().all()


    @staticmethod
    async def create(
        db,
        model,
        data: dict
    ):

        try:

            instance = model(**data)

            db.add(instance)

            await db.commit()

            await db.refresh(instance)

            return instance

        except Exception as e:

            await db.rollback()

            raise e