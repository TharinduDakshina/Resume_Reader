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
    chat: GeminiChatSession; // Gemini chat instance
    resumeData: string; // Base64 resume data
    createdAt: Date;
    lastUsed: Date;
}

const sessions = new Map<string, ChatSession>();

export const SessionStore = {
    create: (sessionId: string, chat: GeminiChatSession, resumeData: string) => {
        const session: ChatSession = {
            id: sessionId,
            chat,
            resumeData,
            createdAt: new Date(),
            lastUsed: new Date()
        };
        sessions.set(sessionId, session);
        return session;
    },

    get: (sessionId: string): ChatSession | undefined => {
        const session = sessions.get(sessionId);
        if (session) {
            session.lastUsed = new Date();
        }
        return session;
    },

    delete: (sessionId: string): boolean => {
        return sessions.delete(sessionId);
    },
};

