export interface EmailTemplate {
    subject: string;
    html: string;
    text: string;
}

export interface EmailData {
    applicantName: string;
    applicantEmail: string;
    position?: string;
    company?: string;
    resumeAnalysis?: string;
    customMessage?: string;
}

export interface EmailRequest {
    to: string;
    templateType: 'interview_invitation' | 'rejection' | 'follow_up' | 'custom';
    data: EmailData;
}

export interface EmailResponse {
    success: boolean;
    messageId?: string;
    error?: string;
}

export interface EmailSenderProps {
    applicantInfo?: {
        name: string;
        email: string;
    }
}