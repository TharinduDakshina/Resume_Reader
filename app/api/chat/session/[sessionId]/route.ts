import {NextRequest, NextResponse} from "next/server";
import {SessionStore} from "../../../lib/sessionStore";

interface SessionParams {
    params: {
        sessionId: string;
    };
}

export async function GET(
    request: NextRequest,
    { params }: SessionParams
) {
    const { sessionId } = params;

    const session = SessionStore.get(sessionId);

    if (!session) {
        return NextResponse.json(
            { error: 'Session not found' },
            { status: 404 }
        );
    }

    return NextResponse.json({
        sessionId,
        status: 'active',
        createdAt: session.createdAt,
        lastUsed: session.lastUsed
    });
}

export async function DELETE(
    request: NextRequest,
    { params }: SessionParams
) {
    const { sessionId } = params;

    const deleted = SessionStore.delete(sessionId);

    if (!deleted) {
        return NextResponse.json(
            { error: 'Session not found' },
            { status: 404 }
        );
    }

    return NextResponse.json({
        message: `Session ${sessionId} deleted successfully`
    });
}