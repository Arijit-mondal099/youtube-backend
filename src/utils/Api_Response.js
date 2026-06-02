// coustome api resopnse massage blue print
class ApiResponse {
    constructor(status, massage = "success", data = {}) {
        this.status = status;
        this.massage = massage;
        this.success = status < 400;
        this.data = data;
    }
}

export { ApiResponse };
