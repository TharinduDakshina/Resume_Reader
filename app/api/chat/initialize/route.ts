import {GoogleGenerativeAI} from "@google/generative-ai";
import {NextRequest, NextResponse} from "next/server";
import {SessionStore} from "../../lib/sessionStore";


interface InitializeResponse {
    sessionId?: string;
    error?: string;
}

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!)



export  async function POST(
    request: NextRequest,
): Promise<NextResponse<InitializeResponse>> {

    try {
        const formData = await request.formData();
        const resumeFile = formData.get('resume') as File;


        if (!resumeFile) {
            return NextResponse.json({ error: 'No resume file provided' }, { status: 400 });
        }

        if (resumeFile.type !== 'application/pdf') {
            return NextResponse.json({ error: 'Only PDF files are supported' }, { status: 400 });
        }

        const resumeBuffer = await resumeFile.arrayBuffer();
        const resumeData = Buffer.from(resumeBuffer);
        const base64Resume = resumeData.toString('base64');

        // Create chat session with PDF
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
        const chat = model.startChat({
            history: [
                {
                    role: "user",
                    parts: [
                        {
                            inlineData: {
                                data: base64Resume,
                                mimeType: "application/pdf"
                            }
                        },
                        {
                            text: `This is my resume. Please analyze it and remember all the details about my experience, skills, education, and projects. I will ask you questions about this resume, so please keep this context for our conversation.`
                        }
                    ]
                },
                {
                    role: "model",
                    parts: [
                        {
                            text: "I have analyzed your resume and will keep all the details in context. I can now answer questions about your experience, skills, education, projects, and any other information from your CV. What would you like to know about your resume?"
                        }
                    ]
                }
            ]
        });
        const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        console.log("chatType", typeof chat)
        SessionStore.create(sessionId, chat, base64Resume);

        return NextResponse.json({ sessionId }, { status: 200 });
    }catch(error) {
        console.error('Initialize chat error:', error);
        return NextResponse.json(
            { error: 'Failed to initialize chat' },
            { status: 500 }
        );
    }
}