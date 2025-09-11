import {NextRequest, NextResponse} from "next/server";
import {SessionStore} from "../../../../lib/sessionStore";
import {MessageRequest, MessageResponse} from "../../../../types/message";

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
        if ("sendMessage" in session.chat) {
            const result = await session.chat.sendMessage(contextualMessage);
            return NextResponse.json({
                response: result.response.text()
            }, { status: 200 });
        }else {
            return NextResponse.json(
                { error: 'Failed to send message, sendMessage is not in the session chat.' },
                { status: 500 }
            );
        }


    }catch (error){
        console.error('Send message error:', error);
        return NextResponse.json(
            { error: 'Failed to send message' },
            { status: 500 }
        );
    }
}