export class TournamentManagementError extends Error {
    constructor(
        message: string,
        readonly status: 400 | 404 | 409,
    ) {
        super(message);
        this.name = "TournamentManagementError";
    }
}
