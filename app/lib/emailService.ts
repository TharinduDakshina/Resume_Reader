import nodemailer from 'nodemailer';
import { EmailTemplate, EmailData, EmailResponse } from '../types/email';

class EmailService {
    private transporter: nodemailer.Transporter;

    constructor() {
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS, // Use App Password for Gmail
            },
        });
    }

    // Email Templates
    private getTemplate(type: string, data: EmailData): EmailTemplate {
        const templates = {
            interview_invitation: {
                subject: `Interview Invitation - ${data.position || 'Position'} at ${data.company || 'Our Company'}`,
                html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 28px;">🎉 Congratulations!</h1>
              <p style="color: #f0f0f0; margin: 10px 0 0 0; font-size: 16px;">You've been selected for an interview</p>
            </div>
            
            <div style="background: white; padding: 30px; border: 1px solid #e0e0e0; border-top: none;">
              <p style="font-size: 16px; color: #333; line-height: 1.6;">Dear ${data.applicantName},</p>
              
              <p style="font-size: 16px; color: #333; line-height: 1.6;">
                We were impressed with your resume and would like to invite you for an interview for the 
                <strong>${data.position || 'position'}</strong> role at <strong>${data.company || 'our company'}</strong>.
              </p>

              ${data.resumeAnalysis ? `
                <div style="background: #f8f9ff; padding: 20px; border-left: 4px solid #667eea; margin: 20px 0;">
                  <h3 style="color: #333; margin: 0 0 10px 0;">Resume Highlights:</h3>
                  <p style="color: #666; margin: 0; line-height: 1.6;">${data.resumeAnalysis}</p>
                </div>
              ` : ''}

              <p style="font-size: 16px; color: #333; line-height: 1.6;">
                Please reply to this email with your availability for the next week, and we'll schedule a convenient time for both parties.
              </p>

              ${data.customMessage ? `
                <div style="margin: 20px 0; padding: 15px; background: #fff8e1; border-radius: 5px;">
                  <p style="color: #333; margin: 0; font-style: italic;">${data.customMessage}</p>
                </div>
              ` : ''}

              <p style="font-size: 16px; color: #333; line-height: 1.6;">
                Best regards,<br>
                <strong>HR Team</strong><br>
                ${data.company || 'Our Company'}
              </p>
            </div>
            
            <div style="background: #f5f5f5; padding: 20px; border-radius: 0 0 10px 10px; text-align: center; border: 1px solid #e0e0e0; border-top: none;">
              <p style="color: #888; font-size: 12px; margin: 0;">
                This is an automated message. Please do not reply to this email address.
              </p>
            </div>
          </div>
        `,
                text: `Dear ${data.applicantName},\n\nWe were impressed with your resume and would like to invite you for an interview for the ${data.position || 'position'} role at ${data.company || 'our company'}.\n\n${data.resumeAnalysis ? `Resume Highlights: ${data.resumeAnalysis}\n\n` : ''}Please reply with your availability for the next week.\n\n${data.customMessage ? `${data.customMessage}\n\n` : ''}Best regards,\nHR Team\n${data.company || 'Our Company'}`
            },

            rejection: {
                subject: `Thank you for your application - ${data.position || 'Position'} at ${data.company || 'Our Company'}`,
                html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 28px;">Thank You</h1>
              <p style="color: #f0f0f0; margin: 10px 0 0 0; font-size: 16px;">For your interest in our company</p>
            </div>
            
            <div style="background: white; padding: 30px; border: 1px solid #e0e0e0; border-top: none;">
              <p style="font-size: 16px; color: #333; line-height: 1.6;">Dear ${data.applicantName},</p>
              
              <p style="font-size: 16px; color: #333; line-height: 1.6;">
                Thank you for your interest in the <strong>${data.position || 'position'}</strong> role at <strong>${data.company || 'our company'}</strong> 
                and for taking the time to submit your application.
              </p>

              <p style="font-size: 16px; color: #333; line-height: 1.6;">
                After careful consideration, we have decided to move forward with other candidates whose experience 
                more closely aligns with our current needs.
              </p>

              ${data.customMessage ? `
                <div style="margin: 20px 0; padding: 15px; background: #e3f2fd; border-radius: 5px;">
                  <p style="color: #333; margin: 0; font-style: italic;">${data.customMessage}</p>
                </div>
              ` : ''}

              <p style="font-size: 16px; color: #333; line-height: 1.6;">
                We encourage you to apply for future opportunities that match your skills and experience. 
                Your resume will remain in our database for consideration.
              </p>

              <p style="font-size: 16px; color: #333; line-height: 1.6;">
                Best wishes for your job search,<br>
                <strong>HR Team</strong><br>
                ${data.company || 'Our Company'}
              </p>
            </div>
          </div>
        `,
                text: `Dear ${data.applicantName},\n\nThank you for your interest in the ${data.position || 'position'} role at ${data.company || 'our company'}.\n\nAfter careful consideration, we have decided to move forward with other candidates.\n\n${data.customMessage ? `${data.customMessage}\n\n` : ''}We encourage you to apply for future opportunities.\n\nBest wishes,\nHR Team\n${data.company || 'Our Company'}`
            },

            follow_up: {
                subject: `Follow-up on your application - ${data.position || 'Position'} at ${data.company || 'Our Company'}`,
                html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 28px;">📋 Application Update</h1>
              <p style="color: #f0f0f0; margin: 10px 0 0 0; font-size: 16px;">We're reviewing your application</p>
            </div>
            
            <div style="background: white; padding: 30px; border: 1px solid #e0e0e0; border-top: none;">
              <p style="font-size: 16px; color: #333; line-height: 1.6;">Dear ${data.applicantName},</p>
              
              <p style="font-size: 16px; color: #333; line-height: 1.6;">
                We wanted to follow up on your application for the <strong>${data.position || 'position'}</strong> role at <strong>${data.company || 'our company'}</strong>.
              </p>

              <p style="font-size: 16px; color: #333; line-height: 1.6;">
                Your application is currently under review by our hiring team. We appreciate your patience as we carefully 
                evaluate all candidates to ensure the best fit for both the role and our company culture.
              </p>

              ${data.customMessage ? `
                <div style="margin: 20px 0; padding: 15px; background: #f0f8ff; border-radius: 5px;">
                  <p style="color: #333; margin: 0; font-style: italic;">${data.customMessage}</p>
                </div>
              ` : ''}

              <p style="font-size: 16px; color: #333; line-height: 1.6;">
                We expect to complete our initial review process within the next 1-2 weeks and will contact you with an update.
              </p>

              <p style="font-size: 16px; color: #333; line-height: 1.6;">
                Thank you for your continued interest,<br>
                <strong>HR Team</strong><br>
                ${data.company || 'Our Company'}
              </p>
            </div>
          </div>
        `,
                text: `Dear ${data.applicantName},\n\nWe wanted to follow up on your application for the ${data.position || 'position'} role.\n\nYour application is currently under review. We expect to complete our review within 1-2 weeks.\n\n${data.customMessage ? `${data.customMessage}\n\n` : ''}Thank you for your patience,\nHR Team\n${data.company || 'Our Company'}`
            },

            custom: {
                subject: `Regarding your application - ${data.company || 'Our Company'}`,
                html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
              <h1 style="color: #333; margin: 0; font-size: 28px;">✉️ Message for You</h1>
              <p style="color: #666; margin: 10px 0 0 0; font-size: 16px;">From ${data.company || 'Our Company'}</p>
            </div>
            
            <div style="background: white; padding: 30px; border: 1px solid #e0e0e0; border-top: none;">
              <p style="font-size: 16px; color: #333; line-height: 1.6;">Dear ${data.applicantName},</p>
              
              ${data.customMessage ? `
                <div style="margin: 20px 0; padding: 20px; background: #fafafa; border-radius: 5px;">
                  <p style="color: #333; margin: 0; line-height: 1.6;">${data.customMessage}</p>
                </div>
              ` : ''}

              <p style="font-size: 16px; color: #333; line-height: 1.6;">
                Best regards,<br>
                <strong>HR Team</strong><br>
                ${data.company || 'Our Company'}
              </p>
            </div>
          </div>
        `,
                text: `Dear ${data.applicantName},\n\n${data.customMessage || 'Thank you for your application.'}\n\nBest regards,\nHR Team\n${data.company || 'Our Company'}`
            }
        };

        return templates[type as keyof typeof templates] || templates.custom;
    }

    async sendEmail(to: string, templateType: string, data: EmailData): Promise<EmailResponse> {
        try {
            const template = this.getTemplate(templateType, data);

            const mailOptions = {
                from: `"${data.company || 'HR Team'}" <${process.env.SMTP_USER}>`,
                to: to,
                subject: template.subject,
                text: template.text,
                html: template.html,
            };

            const result = await this.transporter.sendMail(mailOptions);

            return {
                success: true,
                messageId: result.messageId,
            };
        } catch (error) {
            console.error('Email sending error:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred',
            };
        }
    }

    async verifyConnection(): Promise<boolean> {
        try {
            await this.transporter.verify();
            return true;
        } catch (error) {
            console.error('SMTP connection error:', error);
            return false;
        }
    }
}

export const emailService = new EmailService();