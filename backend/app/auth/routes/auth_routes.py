from fastapi import (APIRouter,Depends, File, UploadFile)
from sqlalchemy.ext.asyncio import AsyncSession
from app.auth.schemas.auth_schema import (
    GoogleAuthSchema,
    LoginSchema,
    RefreshTokenSchema,
    RegisterCompleteSchema,
    ChangePasswordSchema
)
from app.auth.controllers.auth_controller import (
    complete_registration_controller,
    google_auth_controller,
    login_controller,
    refresh_token_controller,
    upload_profile_image_controller,
    change_password_controller
)
from app.database.database import get_db
from app.utils.auth_middleware import get_current_user
from app.utils.rate_limiter import (
    login_rate_limit,
)

router = APIRouter(
    prefix="/auth",
    tags=["Auth"]
) 
   
@router.post("/login",dependencies=[login_rate_limit])
async def login(
    request: LoginSchema,
    db: AsyncSession = Depends(get_db)
):
    return await login_controller(
        db=db,
        data=request.model_dump()
    )

@router.post("/google")
async def google_auth(
    request: GoogleAuthSchema,
    db: AsyncSession = Depends(get_db)
):
    return await google_auth_controller(
        db=db,
        id_token=request.id_token
    )

@router.post("/refresh")
async def refresh_token(
    request: RefreshTokenSchema,
    db: AsyncSession = Depends(get_db)
):
    return await refresh_token_controller(
        db=db,
        refresh_token=request.refresh_token
    )

@router.post("/register")
async def complete_registration(
    request: RegisterCompleteSchema,
    db: AsyncSession = Depends(get_db)
):
    return await complete_registration_controller(
        db=db,
        data=request.model_dump()
    )
@router.post("/change-password")
async def change_password(
    request: ChangePasswordSchema,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user),  
):
    return await change_password_controller(
        db=db,
        user_id=current_user.id,
        data=request.model_dump()
    )



@router.post("/profile-image")
async def upload_profile_image(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):

    return await upload_profile_image_controller(
        db=db,
        file=file,
        current_user=current_user
    )
