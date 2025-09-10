export interface GeminiPart {
    text?: string;
    inlineData?: {
        data: string;
        mimeType: string;
    };
}

export interface GeminiMessage {
    role: 'user' | 'model';
    parts: GeminiPart[];
}


export interface GeminiChatResponse {
    response: {
        text(): string;
        candidates?: Array<{
            content: {
                parts: GeminiPart[];
            };
        }>;
    };
}

export interface GeminiChatSession {
    sendMessage(message: string): Promise<GeminiChatResponse>;
    getHistory(): GeminiMessage[];
}

export interface ChatSession {
    id: string;
    chat: GeminiChatSession | object;
    resumeData: string;
    createdAt: Date;
    lastUsed: Date;
}