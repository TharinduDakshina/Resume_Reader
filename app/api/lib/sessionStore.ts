import {ChatSession, GeminiChatSession} from "../types/session";


const sessions = new Map<string, ChatSession>();

export const SessionStore = {
    create: (sessionId: string, chat: GeminiChatSession | object, resumeData: string) => {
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

