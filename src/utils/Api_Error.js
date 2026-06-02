// coustome api error massage blue print
class ApiError extends Error {
    constructor(
        status,
        massage = "something went wrong !!",
        errors = [],
        stack = ""
    ) {
        super(massage);
        this.status = status;
        this.message = massage;
        this.succuss = false;
        this.errors = errors;
        this.data = null;

        if (stack) {
            this.stack = stack;
        } else {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}

export { ApiError };
