class AppException(Exception):

    def __init__(
        self,
        status_code: int,
        message: str
    ):
        self.status_code = status_code
        self.message = message


class BadRequestException(AppException):

    def __init__(
        self,
        message="Bad Request"
    ):
        super().__init__(400, message)


class UnauthorizedException(AppException):

    def __init__(
        self,
        message="Unauthorized"
    ):
        super().__init__(401, message)


class ForbiddenException(AppException):

    def __init__(
        self,
        message="Forbidden"
    ):
        super().__init__(403, message)


class NotFoundException(AppException):

    def __init__(
        self,
        message="Resource not found"
    ):
        super().__init__(404, message)

class InternalServerException(AppException):

    def __init__(
        self,
        message="Internal Server Error"
    ):
        super().__init__(500, message)