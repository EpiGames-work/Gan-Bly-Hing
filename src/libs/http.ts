export enum HttpStatus {
    OK = 200,
    BAD_REQUEST = 400,
    UNAUTHORIZED = 401,
    FORBIDDEN = 403,
    NOT_FOUND = 404,
    INTERNAL_SERVER_ERROR = 500,
    BAD_GATEWAY = 502,
}

export enum HttpStatusMsg {
    OK = "OK",
    BAD_REQUEST = "Bad request",
    UNAUTHORIZED = "Unauthorized",
    FORBIDDEN = "Forbidden",
    NOT_FOUND = "Not found",
    INTERNAL_SERVER_ERROR = "Internal server error",
    BAD_GATEWAY = "Bad gateway",
}
