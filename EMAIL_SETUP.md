# 📧 Email Service Setup Guide

## Overview

This guide will help you set up real email services for the Licensio platform in production. The platform supports multiple email providers for sending verification emails, password resets, and notifications.

## 🚀 Quick Setup Options

### Option 1: SendGrid (Recommended for Startups)
**Best for**: Small to medium businesses, easy setup, good deliverability

#### Setup Steps:
1. **Create SendGrid Account**
   - Go to [sendgrid.com](https://sendgrid.com)
   - Sign up for a free account (100 emails/day)
   - Verify your email address

2. **Generate API Key**
   - Navigate to Settings → API Keys
   - Create a new API Key with "Mail Send" permissions
   - Copy the API key

3. **Configure Environment Variables**
   ```bash
   REACT_APP_EMAIL_PROVIDER=sendgrid
   REACT_APP_EMAIL_API_KEY=your-sendgrid-api-key
   REACT_APP_EMAIL_FROM=noreply@yourdomain.com
   REACT_APP_EMAIL_FROM_NAME=Licensio
   ```

4. **Verify Sender Domain** (Optional but recommended)
   - Go to Settings → Sender Authentication
   - Follow the domain verification process
   - This improves email deliverability

### Option 2: Mailgun (Great for Developers)
**Best for**: Developers, technical teams, cost-effective

#### Setup Steps:
1. **Create Mailgun Account**
   - Go to [mailgun.com](https://mailgun.com)
   - Sign up for a free account (5,000 emails/month for 3 months)
   - Verify your email address

2. **Add Domain**
   - Navigate to Domains
   - Add your domain or use the sandbox domain
   - Note your domain name (e.g., `mg.yourdomain.com`)

3. **Get API Key**
   - Go to Settings → API Keys
   - Copy your Private API Key

4. **Configure Environment Variables**
   ```bash
   REACT_APP_EMAIL_PROVIDER=mailgun
   REACT_APP_EMAIL_API_KEY=your-mailgun-api-key
   REACT_APP_EMAIL_FROM=noreply@yourdomain.com
   REACT_APP_EMAIL_FROM_NAME=Licensio
   REACT_APP_MAILGUN_DOMAIN=mg.yourdomain.com
   ```

### Option 3: AWS SES (Enterprise Solution)
**Best for**: Large scale, AWS users, enterprise requirements

#### Setup Steps:
1. **AWS Account Setup**
   - Sign in to [AWS Console](https://aws.amazon.com/console/)
   - Navigate to SES (Simple Email Service)
   - Select your preferred region

2. **Verify Email Address**
   - Go to Verified Identities
   - Add and verify your sender email
   - Wait for verification email

3. **Create IAM User**
   - Go to IAM → Users
   - Create user with SES permissions
   - Generate access keys

4. **Configure Environment Variables**
   ```bash
   REACT_APP_EMAIL_PROVIDER=aws-ses
   REACT_APP_EMAIL_API_KEY=your-aws-access-key
   REACT_APP_EMAIL_FROM=noreply@yourdomain.com
   REACT_APP_EMAIL_FROM_NAME=Licensio
   REACT_APP_AWS_REGION=us-east-1
   ```

## 🔧 Environment Configuration

### Complete .env File Example
```bash
# Email Service Configuration
REACT_APP_EMAIL_PROVIDER=sendgrid
REACT_APP_EMAIL_API_KEY=SG.your-actual-api-key-here
REACT_APP_EMAIL_FROM=noreply@licensio.com
REACT_APP_EMAIL_FROM_NAME=Licensio

# Security Configuration
REACT_APP_ENCRYPTION_KEY=your-super-secure-32-character-encryption-key
REACT_APP_JWT_SECRET=your-super-secure-32-character-jwt-secret

# Frontend Configuration
REACT_APP_FRONTEND_URL=https://licensio.com

# Security Settings
REACT_APP_SESSION_TIMEOUT=86400000
REACT_APP_MAX_LOGIN_ATTEMPTS=5
REACT_APP_LOCKOUT_DURATION=900000
```

### Environment Variable Reference

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `REACT_APP_EMAIL_PROVIDER` | Email service provider | Yes | `sendgrid`, `mailgun`, `aws-ses` |
| `REACT_APP_EMAIL_API_KEY` | API key for email service | Yes | `SG.abc123...` |
| `REACT_APP_EMAIL_FROM` | Sender email address | Yes | `noreply@licensio.com` |
| `REACT_APP_EMAIL_FROM_NAME` | Sender display name | Yes | `Licensio` |
| `REACT_APP_MAILGUN_DOMAIN` | Mailgun domain (if using Mailgun) | Conditional | `mg.licensio.com` |
| `REACT_APP_AWS_REGION` | AWS region (if using AWS SES) | Conditional | `us-east-1` |

## 📊 Email Service Comparison

| Feature | SendGrid | Mailgun | AWS SES |
|---------|----------|---------|---------|
| **Free Tier** | 100 emails/day | 5,000 emails/month | 62,000 emails/month |
| **Setup Difficulty** | Easy | Medium | Complex |
| **Deliverability** | Excellent | Very Good | Excellent |
| **Pricing** | $14.95/month | $35/month | $0.10/1000 emails |
| **API Limits** | 600 requests/minute | 10,000 requests/hour | 14 emails/second |
| **Best For** | Startups, SMBs | Developers, Tech teams | Enterprise, AWS users |

## 🧪 Testing Your Email Setup

### 1. Test Email Sending
```bash
# Start the development server
npm run dev

# Create a test account
# Check console for email logs
# Verify email delivery
```

### 2. Check Email Logs
```bash
# SendGrid
- Check SendGrid dashboard for delivery status
- Monitor bounce and spam reports

# Mailgun
- Check Mailgun logs for delivery status
- Monitor bounce and complaint rates

# AWS SES
- Check CloudWatch metrics
- Monitor bounce and complaint rates
```

### 3. Verify Email Templates
- Check email formatting in different email clients
- Test mobile responsiveness
- Verify links and buttons work correctly

## 🚨 Troubleshooting Common Issues

### Email Not Sending
**Problem**: Emails are not being delivered
**Solutions**:
1. Check API key validity
2. Verify sender email is verified
3. Check API rate limits
4. Review email service logs

### High Bounce Rate
**Problem**: Many emails are bouncing
**Solutions**:
1. Verify sender domain
2. Clean email list
3. Use double opt-in
4. Monitor sender reputation

### Spam Filtering
**Problem**: Emails going to spam
**Solutions**:
1. Set up SPF records
2. Configure DKIM authentication
3. Use consistent sender addresses
4. Avoid spam trigger words

## 🔒 Security Best Practices

### API Key Security
- Never commit API keys to version control
- Use environment variables for configuration
- Rotate API keys regularly
- Monitor API key usage

### Email Security
- Use verified sender addresses
- Implement rate limiting
- Monitor for abuse
- Use HTTPS for all communications

### Domain Security
- Set up SPF records
- Configure DKIM authentication
- Use DMARC policies
- Monitor domain reputation

## 📈 Monitoring & Analytics

### Key Metrics to Track
- **Delivery Rate**: Percentage of emails delivered
- **Bounce Rate**: Percentage of emails bounced
- **Open Rate**: Percentage of emails opened
- **Click Rate**: Percentage of links clicked
- **Spam Complaints**: Number of spam reports

### Monitoring Tools
- **SendGrid**: Built-in analytics dashboard
- **Mailgun**: Logs and analytics
- **AWS SES**: CloudWatch metrics
- **Third-party**: Mailchimp, ConvertKit

## 🚀 Production Deployment Checklist

### Pre-deployment
- [ ] Email service configured and tested
- [ ] Environment variables set
- [ ] Sender domain verified
- [ ] Email templates tested
- [ ] Rate limiting configured

### Post-deployment
- [ ] Monitor email delivery rates
- [ ] Check bounce and complaint rates
- [ ] Verify email authentication
- [ ] Test password reset flow
- [ ] Monitor system logs

## 📞 Support & Resources

### SendGrid Support
- [Documentation](https://sendgrid.com/docs/)
- [Support Portal](https://support.sendgrid.com/)
- [Community Forum](https://community.sendgrid.com/)

### Mailgun Support
- [Documentation](https://documentation.mailgun.com/)
- [Support Portal](https://help.mailgun.com/)
- [Community](https://groups.google.com/forum/#!forum/mailgun-users)

### AWS SES Support
- [Documentation](https://docs.aws.amazon.com/ses/)
- [Support Center](https://aws.amazon.com/support/)
- [Developer Forums](https://forums.aws.amazon.com/)

---

**Need Help?** Contact our support team at support@licensio.com
