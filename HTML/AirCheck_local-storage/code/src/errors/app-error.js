// The message must be safe to show to the browser.
export class AppError extends Error {
    constructor(status, code, message) {
        super(message);
        this.name = "AppError";
        this.status = status;
        this.code = code;
    }
}
