export interface MessageRequest {
    sessionId?: string;
    message: string;
}

export interface MessageResponse {
    response?: string;
    error?: string;
}