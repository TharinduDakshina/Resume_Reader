import {GoogleGenerativeAI} from "@google/generative-ai";
import {NextRequest, NextResponse} from "next/server";
import {SessionStore} from "../../lib/sessionStore";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

interface MessageRequest {
    sessionId?: string;
    message: string;
}

interface MessageResponse {
    response?: string;
    error?: string;
}

export  async function POST(
    request: NextRequest
):Promise<NextResponse<MessageResponse>> {
    try{
        const body: MessageRequest = await request.json();
        const { sessionId, message } = body;


        if (!sessionId || !message) {
            return NextResponse.json(
                { error: 'Missing sessionId or message' },
                { status: 400 }
            );
        }

        const session = SessionStore.get(sessionId);

        if (!session) {
            return NextResponse.json(
                { error: 'Session not found. Please upload your resume again.' },
                { status: 404 }
            );
        }


        const contextualMessage = `Based on my resume that you analyzed earlier, ${message}`;
        const result = await session.chat.sendMessage(contextualMessage);


        return NextResponse.json({
            response: result.response.text()
        }, { status: 200 });


    }catch (error){
        console.error('Send message error:', error);
        return NextResponse.json(
            { error: 'Failed to send message' },
            { status: 500 }
        );
    }
}