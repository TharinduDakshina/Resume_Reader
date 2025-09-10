export interface Message {
    id: number
    text: string
    isUser: boolean
}

export interface ChatResponse {
    sessionId: string;
}

export interface MessageResponse {
    response: string;
}