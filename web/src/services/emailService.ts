// Email service configuration and implementation
export interface EmailConfig {
  provider: 'sendgrid' | 'mailgun' | 'aws-ses' | 'nodemailer';
  apiKey: string;
  fromEmail: string;
  fromName: string;
  domain?: string; // For Mailgun
  region?: string; // For AWS SES
}

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export interface EmailData {
  to: string;
  subject: string;
  html: string;
  text: string;
  verificationCode?: string;
  verificationLink?: string;
  resetLink?: string;
}

// Email templates
export const EmailTemplates = {
  verification: (code: string, username: string): EmailTemplate => ({
    subject: 'Verify Your Licensio Account',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verify Your Licensio Account</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #00ff88, #8b5cf6); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .header h1 { color: white; margin: 0; font-size: 28px; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .verification-code { background: #333; color: #00ff88; padding: 20px; text-align: center; border-radius: 8px; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0; font-family: monospace; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
            .button { display: inline-block; background: #00ff88; color: #000; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Welcome to Licensio!</h1>
            </div>
            <div class="content">
              <h2>Hi ${username},</h2>
              <p>Thank you for creating your Licensio account! To complete your registration, please verify your email address using the verification code below:</p>
              
              <div class="verification-code">${code}</div>
              
              <p><strong>This code will expire in 24 hours.</strong></p>
              
              <p>If you didn't create this account, please ignore this email.</p>
              
              <p>Best regards,<br>The Licensio Team</p>
            </div>
            <div class="footer">
              <p>© 2024 Licensio. All rights reserved.</p>
              <p>This email was sent to verify your account. Please do not reply to this email.</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Welcome to Licensio!

Hi ${username},

Thank you for creating your Licensio account! To complete your registration, please verify your email address using the verification code below:

${code}

This code will expire in 24 hours.

If you didn't create this account, please ignore this email.

Best regards,
The Licensio Team

© 2024 Licensio. All rights reserved.
    `
  }),

  passwordReset: (resetLink: string, username: string): EmailTemplate => ({
    subject: 'Reset Your Licensio Password',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Reset Your Licensio Password</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #ff6b6b, #00ff88); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .header h1 { color: white; margin: 0; font-size: 28px; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; background: #00ff88; color: #000; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Password Reset Request</h1>
            </div>
            <div class="content">
              <h2>Hi ${username},</h2>
              <p>We received a request to reset your Licensio account password. Click the button below to create a new password:</p>
              
              <a href="${resetLink}" class="button">Reset Password</a>
              
              <p><strong>This link will expire in 1 hour.</strong></p>
              
              <p>If you didn't request a password reset, please ignore this email and your password will remain unchanged.</p>
              
              <p>Best regards,<br>The Licensio Team</p>
            </div>
            <div class="footer">
              <p>© 2024 Licensio. All rights reserved.</p>
              <p>This email was sent for password reset. Please do not reply to this email.</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Password Reset Request

Hi ${username},

We received a request to reset your Licensio account password. Click the link below to create a new password:

${resetLink}

This link will expire in 1 hour.

If you didn't request a password reset, please ignore this email and your password will remain unchanged.

Best regards,
The Licensio Team

© 2024 Licensio. All rights reserved.
    `
  }),

  welcome: (username: string): EmailTemplate => ({
    subject: 'Welcome to Licensio - Your Account is Verified!',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to Licensio!</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #00ff88, #8b5cf6); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .header h1 { color: white; margin: 0; font-size: 28px; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; background: #00ff88; color: #000; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Welcome to Licensio!</h1>
            </div>
            <div class="content">
              <h2>Hi ${username},</h2>
              <p>Congratulations! Your Licensio account has been successfully verified and is now active.</p>
              
              <p>You can now:</p>
              <ul>
                <li>Access the full Licensio platform</li>
                <li>Create and manage license templates</li>
                <li>Upload and license your IP</li>
                <li>Connect with other creators</li>
              </ul>
              
              <a href="${process.env.REACT_APP_FRONTEND_URL || 'https://licensio.com'}" class="button">Get Started</a>
              
              <p>If you have any questions, feel free to reach out to our support team.</p>
              
              <p>Best regards,<br>The Licensio Team</p>
            </div>
            <div class="footer">
              <p>© 2024 Licensio. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Welcome to Licensio!

Hi ${username},

Congratulations! Your Licensio account has been successfully verified and is now active.

You can now:
- Access the full Licensio platform
- Create and manage license templates
- Upload and license your IP
- Connect with other creators

Get started: ${process.env.REACT_APP_FRONTEND_URL || 'https://licensio.com'}

If you have any questions, feel free to reach out to our support team.

Best regards,
The Licensio Team

© 2024 Licensio. All rights reserved.
    `
  })
};

// Email service implementation
export class EmailService {
  private config: EmailConfig;

  constructor(config: EmailConfig) {
    this.config = config;
  }

  // Send email verification code
  async sendVerificationEmail(to: string, username: string, code: string): Promise<boolean> {
    try {
      const template = EmailTemplates.verification(code, username);
      const emailData: EmailData = {
        to,
        subject: template.subject,
        html: template.html,
        text: template.text,
        verificationCode: code
      };

      return await this.sendEmail(emailData);
    } catch (error) {
      console.error('Failed to send verification email:', error);
      return false;
    }
  }

  // Send password reset email
  async sendPasswordResetEmail(to: string, username: string, resetLink: string): Promise<boolean> {
    try {
      const template = EmailTemplates.passwordReset(resetLink, username);
      const emailData: EmailData = {
        to,
        subject: template.subject,
        html: template.html,
        text: template.text,
        resetLink
      };

      return await this.sendEmail(emailData);
    } catch (error) {
      console.error('Failed to send password reset email:', error);
      return false;
    }
  }

  // Send welcome email
  async sendWelcomeEmail(to: string, username: string): Promise<boolean> {
    try {
      const template = EmailTemplates.welcome(username);
      const emailData: EmailData = {
        to,
        subject: template.subject,
        html: template.html,
        text: template.text
      };

      return await this.sendEmail(emailData);
    } catch (error) {
      console.error('Failed to send welcome email:', error);
      return false;
    }
  }

  // Main email sending method
  private async sendEmail(emailData: EmailData): Promise<boolean> {
    try {
      switch (this.config.provider) {
        case 'sendgrid':
          return await this.sendViaSendGrid(emailData);
        case 'mailgun':
          return await this.sendViaMailgun(emailData);
        case 'aws-ses':
          return await this.sendViaAWSSES(emailData);
        case 'nodemailer':
          return await this.sendViaNodemailer(emailData);
        default:
          throw new Error(`Unsupported email provider: ${this.config.provider}`);
      }
    } catch (error) {
      console.error('Email sending failed:', error);
      return false;
    }
  }

  // SendGrid implementation
  private async sendViaSendGrid(emailData: EmailData): Promise<boolean> {
    try {
      const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          personalizations: [{
            to: [{ email: emailData.to }]
          }],
          from: {
            email: this.config.fromEmail,
            name: this.config.fromName
          },
          subject: emailData.subject,
          content: [
            {
              type: 'text/plain',
              value: emailData.text
            },
            {
              type: 'text/html',
              value: emailData.html
            }
          ]
        })
      });

      return response.ok;
    } catch (error) {
      console.error('SendGrid email failed:', error);
      return false;
    }
  }

  // Mailgun implementation
  private async sendViaMailgun(emailData: EmailData): Promise<boolean> {
    try {
      const formData = new FormData();
      formData.append('from', `${this.config.fromName} <${this.config.fromEmail}>`);
      formData.append('to', emailData.to);
      formData.append('subject', emailData.subject);
      formData.append('text', emailData.text);
      formData.append('html', emailData.html);

      const response = await fetch(`https://api.mailgun.net/v3/${this.config.domain}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${btoa(`api:${this.config.apiKey}`)}`
        },
        body: formData
      });

      return response.ok;
    } catch (error) {
      console.error('Mailgun email failed:', error);
      return false;
    }
  }

  // AWS SES implementation
  private async sendViaAWSSES(emailData: EmailData): Promise<boolean> {
    try {
      // This would require AWS SDK integration
      // For now, we'll simulate the API call
      console.log('AWS SES email would be sent:', emailData);
      return true;
    } catch (error) {
      console.error('AWS SES email failed:', error);
      return false;
    }
  }

  // Nodemailer implementation (for backend integration)
  private async sendViaNodemailer(emailData: EmailData): Promise<boolean> {
    try {
      // This would typically be handled by a backend service
      // For now, we'll simulate the API call
      console.log('Nodemailer email would be sent:', emailData);
      return true;
    } catch (error) {
      console.error('Nodemailer email failed:', error);
      return false;
    }
  }
}

// Email service factory
export class EmailServiceFactory {
  static createService(provider: string, config: any): EmailService {
    const emailConfig: EmailConfig = {
      provider: provider as any,
      apiKey: config.apiKey,
      fromEmail: config.fromEmail,
      fromName: config.fromName,
      domain: config.domain,
      region: config.region
    };

    return new EmailService(emailConfig);
  }

  // Create service from environment variables
  static createFromEnv(): EmailService | null {
    const provider = process.env.REACT_APP_EMAIL_PROVIDER;
    const apiKey = process.env.REACT_APP_EMAIL_API_KEY;
    const fromEmail = process.env.REACT_APP_EMAIL_FROM;
    const fromName = process.env.REACT_APP_EMAIL_FROM_NAME;

    if (!provider || !apiKey || !fromEmail || !fromName) {
      console.warn('Email service not configured. Check environment variables.');
      return null;
    }

    const config: any = {
      apiKey,
      fromEmail,
      fromName
    };

    if (provider === 'mailgun') {
      config.domain = process.env.REACT_APP_MAILGUN_DOMAIN;
    } else if (provider === 'aws-ses') {
      config.region = process.env.REACT_APP_AWS_REGION;
    }

    return this.createService(provider, config);
  }
}

// Demo email service for development
export class DemoEmailService extends EmailService {
  constructor() {
    super({
      provider: 'nodemailer',
      apiKey: 'demo',
      fromEmail: 'noreply@licensio-demo.com',
      fromName: 'Licensio Demo'
    });
  }

  async sendVerificationEmail(to: string, username: string, code: string): Promise<boolean> {
    // In demo mode, just log the email details
    console.log('📧 DEMO EMAIL - Verification Code Sent:');
    console.log('To:', to);
    console.log('Username:', username);
    console.log('Verification Code:', code);
    console.log('Subject: Verify Your Licensio Account');
    console.log('---');
    
    // Simulate email delivery delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return true;
  }

  async sendPasswordResetEmail(to: string, username: string, resetLink: string): Promise<boolean> {
    console.log('📧 DEMO EMAIL - Password Reset Sent:');
    console.log('To:', to);
    console.log('Username:', username);
    console.log('Reset Link:', resetLink);
    console.log('Subject: Reset Your Licensio Password');
    console.log('---');
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    return true;
  }

  async sendWelcomeEmail(to: string, username: string): Promise<boolean> {
    console.log('📧 DEMO EMAIL - Welcome Email Sent:');
    console.log('To:', to);
    console.log('Username:', username);
    console.log('Subject: Welcome to Licensio - Your Account is Verified!');
    console.log('---');
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    return true;
  }
}

export default EmailService;
