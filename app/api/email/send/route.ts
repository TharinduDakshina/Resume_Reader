import { NextRequest, NextResponse } from "next/server";
import {EmailRequest, EmailResponse} from "../../../../types/email";
import {emailService} from "../../../../lib/emailService";


export async function POST(request: NextRequest): Promise<NextResponse<EmailResponse>> {
    try {
        const body: EmailRequest = await request.json();
        const { to, templateType, data } = body;

        // Validate required fields
        if (!to || !templateType || !data.applicantName) {
            return NextResponse.json(
                { success: false, error: 'Missing required fields: to, templateType, or applicantName' },
                { status: 400 }
            );
        }

        // Verify email service connection
        const isConnected = await emailService.verifyConnection();
        if (!isConnected) {
            return NextResponse.json(
                { success: false, error: 'Email service is not properly configured' },
                { status: 500 }
            );
        }

        // Send email
        const result = await emailService.sendEmail(to, templateType, data);

        if (result.success) {
            return NextResponse.json(result, { status: 200 });
        } else {
            return NextResponse.json(result, { status: 500 });
        }

    } catch (error) {
        console.error('Email API error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to send email' },
            { status: 500 }
        );
    }
}