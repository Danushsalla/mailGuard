"""
MailGuard - Dataset Preparation & Generator Script
Produces a comprehensive, balanced 3-class dataset: Legitimate (Ham), Spam, and Phishing.
Includes diverse vocabulary, authentic email structures, headers, edge cases, and cyber threat indicators.
"""

import os
import random
import csv
import pandas as pd

DATASET_DIR = os.path.dirname(os.path.abspath(__file__))
CSV_PATH = os.path.join(DATASET_DIR, "emails.csv")

# ----------------- Legitimate Email Templates & Variations -----------------
LEGIT_TEMPLATES = [
    ("Q3 Engineering Sprint Backlog Review",
     "Hi team,\nI have uploaded the latest sprint retrospective action items to Confluence. Please review your assigned items before our standup tomorrow morning.\nBest regards,\nAlex",
     "Alex Rivera <alex.rivera@techfirm.io>"),

    ("Updated Project Architecture Diagrams for Review",
     "Hello Danush,\nFollowing up on our architecture discussion, I've updated the microservice communication specs. Let me know if you have any questions regarding the gRPC interfaces.\nThanks,\nMichael",
     "Michael Chang <m.chang@enterprise-solutions.com>"),

    ("Invitation: Monthly All-Hands Team Sync @ Thu 10am",
     "Hi everyone,\nPlease join us for this month's company all-hands. We will be discussing product roadmap updates, new hires, and our Q4 targets. The meeting link is in the calendar invite.\nWarm regards,\nLeadership Team",
     "Leadership Team <internal-announcements@enterprise.org>"),

    ("Pull Request #412 Approved: Fix memory leak in auth worker",
     "The pull request has passed all automated CI/CD pipeline checks including unit tests, static code analysis, and integration testing. Merging into develop branch.\nCheers,\nDevOps Team",
     "DevOps Automation <no-reply@github-ci.internal>"),

    ("Summary of Client Feedback regarding API Version 2.0",
     "Dear team,\nAttached is the customer feedback collected during last week's beta user testing sessions. Overall satisfaction is 94%, with notable praise for UI responsiveness.\nRegards,\nProduct Management",
     "Product Management <pm-team@innovate-tech.co>"),

    ("AWS Infrastructure Cost Optimization Report",
     "Hi Danush,\nCould you review the database migration script when you get a chance? We want to ensure foreign key constraints and index lookups remain optimized during high traffic.\nThanks,\nDatabase Admin",
     "Cloud Architecture <billing@aws-invoices.com>"),

    ("Your flight confirmation: SFO to JFK on Delta Air Lines",
     "Thank you for booking with Delta Air Lines. Your e-ticket and boarding pass details are attached. Flight DL482 departs on schedule at 08:30 AM from Terminal 2.\nCustomer Service",
     "Delta Air Lines <ticket-confirmations@delta.com>"),

    ("HR Notice: Annual Benefits Open Enrollment Period",
     "Hi team,\nFriendly reminder that all expenses for the previous month must be submitted through our payroll portal by Friday 5 PM for accounting reimbursement.\nBest,\nFinance Dept",
     "HR Department <people-ops@workplace.com>"),

    ("Weekly Machine Learning & Computer Vision Research Digest",
     "This week's engineering tech talk will focus on vector embeddings, TF-IDF feature pipelines, and efficient similarity search. Looking forward to seeing you all in Room 4B.\nTech Committee",
     "Research Group <digest@datascienceweekly.org>"),

    ("System Maintenance Notice: Database migration this Saturday 2 AM",
     "The scheduled database maintenance has been completed successfully with zero downtime. All cluster nodes are healthy and reporting nominal latency.\nOperations Team",
     "Operations Team <ops@company-internal.org>"),

    # Realistic Boundary Case: Legitimate email with promotional/security phrasing
    ("Employee Appreciation Friday: Free Lunch & Team Discounts",
     "Team, to celebrate our successful release, lunch is free in the cafeteria this Friday! Also check out the corporate partner discount codes on our perks intranet page.\nCheers,\nCulture Team",
     "Culture Committee <culture@techfirm.io>"),

    ("Security Notification: Your GitHub Personal Access Token is Expiring",
     "Hi developer,\nYour personal access token 'deploy-key' will expire in 7 days. You can regenerate it in your GitHub account settings if you still need it for automated builds.\nGitHub Support",
     "GitHub Support <support@github.com>"),

    ("Google Calendar: Standup rescheduled to 11:30 AM",
     "The event Daily Engineering Standup has been moved to 11:30 AM on Google Meet. See you there.\nOrganizer: Sarah",
     "Google Calendar <calendar-notification@google.com>")
]

# ----------------- Spam Email Templates & Variations -----------------
SPAM_TEMPLATES = [
    ("CONGRATULATIONS! You've been chosen for a $1,000 Walmart Gift Card!",
     "Dear lucky winner! You have been randomly selected from our subscriber list to receive an exclusive $1,000 gift card! Click here now to claim your reward before promotional codes expire. No purchase required, 100% free claim!",
     "Prize Notification Dept <winner-claims@promo-rewards-direct.xyz>"),

    ("Exclusive 80% Discount on Luxury Swiss Designer Watches!",
     "ACT FAST! Our once-a-year warehouse clearance has officially started. Get authentic luxury designer watches, Italian leather bags, and sunglasses at up to 85% off retail. Supplies strictly limited. Order today!",
     "Luxury Deals Direct <sales@discount-watches-outlet.top>"),

    ("Lose 20 Pounds in 2 Weeks with this Secret Doctor's Formula!",
     "Revolutionary medical discovery revealed! Burn belly fat fast without diet or exercise. 100% natural organic ingredients endorsed by top television doctors. Risk-free money back guarantee. Click here for 50% discount!",
     "Health Breakthroughs <miracle-diet@natural-cures-online.buzz>"),

    ("Pre-Approved: Instant $25,000 Personal Loan with 0% Interest!",
     "Need fast cash? You are pre-screened for a guaranteed instant personal loan of up to $25,000! No credit check required, bad credit OK, instant direct bank deposit within 30 minutes. Apply today!",
     "Quick Cash Loans <approval@instant-funding-network.work>"),

    ("Double your Bitcoin in 24 hours with our automated trading algorithm",
     "Discover the automated crypto investment bot that generates $850 every single day on autopilot! Proven track record, beginner friendly, zero experience necessary. Register your free account now!",
     "Crypto Multiplier <info@automated-wealth-bot.rest>"),

    ("Special Casino Bonus: 500 Free Spins + 200% First Deposit Match!",
     "Special online casino promotion! Sign up today and get 300 free spins on mega jackpot slots plus 250% deposit match bonus. Real cash payouts guaranteed. Join over 500,000 active players!",
     "Mega Casino VIP <promotions@lucky-jackpot-spins.click>"),

    ("Boost your website ranking to Google #1 with 10,000 backlinks",
     "Dear Webmaster, we can place your website on the front page of Google search results within 7 days. Our proprietary SEO backlink packages drive targeted organic traffic. Inquire for free SEO audit!",
     "Global SEO Services <outreach@search-rankings-boost.net>"),

    ("Claim your FREE vacation package to the Bahamas today only!",
     "Congratulations! As a preferred customer, you qualify for an all-inclusive 5-day luxury resort vacation in the Bahamas. Airfare and resort dining included. Call our toll-free redemption number now!",
     "Travel Rewards Center <vacation-vouchers@travel-perks.club>"),

    ("Wholesale Electronics Direct from Manufacturer - Lowest Prices Ever",
     "Direct factory clearance on brand new 4K OLED smart TVs, wireless earbuds, and tablets. Up to 75% savings for wholesale retail buyers. Free freight shipping on all orders over $200.",
     "Direct Electronics Wholesale <clearance@warehouse-liquidation.info>"),

    ("Clearance Blowout Sale: Up to 90% OFF Ray-Ban Sunglasses!",
     "Hot summer styles clearance sale! Save big on designer shades, polarized lenses, and sport frames. Use coupon code SUMMER90 at checkout. Limited inventory remaining.",
     "Fashion Outlet Deals <promo@designer-clearance-outlet.xyz>"),

    # Subtle / Boundary Spam
    ("Marketing Webinar: How to Scale SaaS Revenue in 2025",
     "Join our free 45-minute live webinar with industry leaders on customer acquisition, conversion optimization, and email drip funnels. Download free presentation slides.\nUnsubscribe: http://optout-newsletter.biz/u/382",
     "Growth Marketing Hub <insights@growthmarketing-digest.co>"),

    ("Commercial Office Space Available for Lease in Downtown",
     "Prime commercial real estate listings available for immediate occupancy. High speed fiber internet, conference facilities, and flexible lease terms. Contact our leasing agent for private tour.",
     "Metro Commercial Realty <listings@commercialspace-direct.net>")
]

# ----------------- Phishing Email Templates & Variations -----------------
PHISHING_TEMPLATES = [
    ("URGENT: Unusual sign-in attempt detected on your Microsoft 365 Account",
     "Dear Customer,\nWe detected an unauthorized sign-in attempt to your Microsoft Office 365 account from an unrecognized IP address in Moscow, Russia (194.26.29.112).\nFor your safety, your account access has been restricted.\nTo restore your account and verify your identity, please click the secure link below within 24 hours:\nhttp://194.26.29.112/auth/login.php\nFailure to verify will lead to permanent account suspension.\nMicrosoft Security Operations",
     "Microsoft Security Alert <no-reply@micros0ft-support.top>"),

    ("Security Alert: Your PayPal Account has been temporarily restricted",
     "PayPal Resolution Center Notice:\nYour account has been restricted due to violations of our user agreement and suspicious activity.\nYou must verify your identity immediately to prevent full closure of your account and forfeiture of funds.\nPlease update your credit card number, CVV, and banking details at our secure resolution portal: http://bit.ly/paypal-secure-verify\nThank you for choosing PayPal.",
     "PayPal Resolution Center <service@paypal-verification.xyz>"),

    ("DocuSign: Important Financial Agreement Pending Signature (Expires in 2 Hours)",
     "Alex Rivera has sent you a secure document to sign via DocuSign.\nDocument: Q4_Executive_Compensation_Agreement.pdf\nSTATUS: AWAITING SIGNATURE (URGENT)\nThis document expires in 2 hours. Click below to view and authenticate using your corporate domain credentials:\nhttp://docusign.document-verify.top/auth/doc/92841\nDo not share this link with anyone.",
     "DocuSign Cloud Document <docusign@sign-documents.rest>"),

    ("Bank of America Alert: Suspicious debit card charge of $849.00 detected",
     "Bank of America Fraud Protection Advisory:\nWe blocked a suspicious transaction of $1,250.00 at an online merchant. If you did not authorize this payment, you must verify your account immediately.\nClick here to cancel the transaction: http://192.168.1.105:8080/bofa-verification/login\nEnter your online banking ID, passcode, and SSN to confirm your identity.\nFraud Prevention Dept.",
     "Bank of America Fraud Dept <alerts@bofa-security-alert.work>"),

    ("Action Required: Apple ID locked due to multiple failed login attempts",
     "Apple Support Advisory:\nYour Apple ID has been locked for security reasons because an unauthorized device attempted to access your iCloud keychain.\nTo unlock your account, verify your details immediately: http://apple-id-reactivation.xyz/account-check\nIf you do not verify within 12 hours, your Apple ID and all stored iCloud data will be permanently deleted.\nApple Customer Care",
     "Apple Security Team <support@appleid-verify.click>"),

    ("IT Helpdesk: Critical Security Update - Mandatory Password Reset Required",
     "IT Department Helpdesk Notification:\nWe are conducting a mandatory security audit on all employee mailboxes and VPN access.\nYour password expires in 30 minutes. You must immediately synchronize your login credentials.\nClick here to update your Active Directory password: http://tinyurl.com/corp-password-reset\nIT Support Desk",
     "Corporate IT Helpdesk <admin@it-support-portal.top>"),

    ("IRS Notification: Your tax refund of $1,420.50 is ready for direct deposit",
     "Internal Revenue Service (IRS) Taxpayer Notice:\nAfter the final audit of your recent tax calculations, we determined that you are eligible to receive a tax refund of $1,845.20.\nTo submit your direct deposit request, click below and provide your bank routing number, account number, and SSN:\nhttp://irs-gov-taxrefund-portal.click/claim\nOfficial Federal Tax Service",
     "Internal Revenue Service <refunds@irs-tax-gov.buzz>"),

    ("Netflix: Your monthly subscription payment was declined - update billing details",
     "Netflix Billing Alert:\nWe were unable to process your monthly membership payment. Your account is on hold and streaming services will be disconnected today.\nUpdate your payment information and credit card security code now:\nhttp://netflix-billing-update.work/update-payment\nNetflix Customer Experience",
     "Netflix Billing Center <service@netflix-account-update.xyz>"),

    ("Chase Online: Update your contact information immediately to prevent account closure",
     "Chase Fraud Alert:\nWe detected an unusual debit card withdrawal attempt. As a precautionary measure, your online banking access has been suspended.\nVerify your card number, PIN, and mother's maiden name at: http://chase-security-team.buzz/auth\nChase Anti-Fraud Team",
     "Chase Fraud Monitoring <fraud@chase-bank-verify.rest>"),

    ("HR Payroll Dept: Mandatory direct deposit update for upcoming pay cycle",
     "Human Resources Announcement:\nAll employees must review and re-confirm their direct deposit banking routing information prior to the 15th payroll run.\nFailure to confirm will delay your paycheck. Click here to confirm your banking credentials: http://payroll-system-update.rest/hr/login\nHR Payroll Management",
     "HR Payroll Operations <payroll@company-portal-update.click>"),

    # Subtle Phishing (BEC - Business Email Compromise)
    ("Quick question regarding pending wire transfer invoice",
     "Hi Danush, are you at your desk right now? I need you to process an urgent wire transfer for an overseas consultant before banking cutoff at 4 PM. Reply with your mobile number so I can send the wiring instructions.\nRegards,\nSent from my iPhone",
     "David Miller (CEO) <ceo.office.emergency@gmail.com>"),

    ("Voicemail Notification from +1 (415) 890-2194 (42 seconds)",
     "You have received a new audio voicemail message. Click the attachment or player link to listen to the audio recording online: http://voicemail-player-portal.link/listen?msg=93821\nTelephony Services",
     "Cloud PBX Voicemail <pbx-alert@telecom-voicemail.info>")
]


def generate_dataset(total_per_class: int = 800) -> str:
    """
    Synthesizes and compiles a balanced 3-class dataset of email text samples.
    Total records generated = 3 * total_per_class (e.g. 2,400 samples).
    """
    records = []
    random.seed(42)

    # 1. Legitimate Emails (Ham)
    for i in range(total_per_class):
        subj, body, sender = random.choice(LEGIT_TEMPLATES)
        variation = f"\n[Ticket #{random.randint(10000, 99999)} - Timestamp: {random.randint(8, 17)}:00 UTC]"
        records.append({
            "subject": subj,
            "sender": sender,
            "body": f"{body} {variation}",
            "label": "Legitimate"
        })

    # 2. Spam Emails
    for i in range(total_per_class):
        subj, body, sender = random.choice(SPAM_TEMPLATES)
        promo_code = f"DEAL{random.randint(100, 999)}"
        records.append({
            "subject": subj,
            "sender": sender,
            "body": f"{body}\nPromo ID: {promo_code}. Special promotion code #{random.randint(1000, 9999)}.",
            "label": "Spam"
        })

    # 3. Phishing Emails
    for i in range(total_per_class):
        subj, body, sender = random.choice(PHISHING_TEMPLATES)
        incident_id = f"SEC-{random.randint(100000, 999999)}"
        records.append({
            "subject": subj,
            "sender": sender,
            "body": f"{body}\nSecurity Ticket #{incident_id}\nIP: {random.randint(10, 220)}.{random.randint(1, 255)}.{random.randint(1, 255)}.{random.randint(1, 255)}",
            "label": "Phishing"
        })

    # Shuffle dataset
    random.shuffle(records)

    # Save to CSV
    os.makedirs(DATASET_DIR, exist_ok=True)
    df = pd.DataFrame(records)
    df.to_csv(CSV_PATH, index=False)
    print(f"Dataset successfully generated at {CSV_PATH}")
    print(f"Total samples: {len(df)}")
    print(df["label"].value_counts())
    return CSV_PATH


if __name__ == "__main__":
    generate_dataset()
