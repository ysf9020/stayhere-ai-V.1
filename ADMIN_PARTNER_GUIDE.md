# Admin & Partner Usage Guide

This guide explains how to use the StayHere.ai Partner (Ambassador) system. It is designed for administrators and partners.

## 1. Accessing the Admin Panel

The Admin Panel is where you manage partners and view their performance.

*   **URL**: Go to `http://localhost:3000/admin/partners` (or your live domain equivalent).
*   **Who can access**: Only users with an **Admin** role can see this page.
*   **If you are not logged in**: You will be redirected to the Login page.
*   **If you are not an Admin**: You will see a "404 Not Found" or "Unauthorized" message.

**How to know you are logged in correctly:**
You will see a list of partners (or an empty list if none exist) and a "Create New Partner" form at the top of the page.

---

## 2. Creating a Partner (Ambassador)

To add a new ambassador who can refer users to StayHere.ai:

1.  **Go to the Admin Panel** (as described above).
2.  **Locate the "Create New Partner" section** at the top.
3.  **Fill in the "Partner Name"**:
    *   Enter the name of the person or company (e.g., "John Doe" or "Travel Blog X").
4.  **Partner Code**:
    *   This is automatically generated for you (e.g., `JOHN-DOE-X82`).
    *   *Optional*: You can manually change this code if you want something specific (e.g., `TRAVEL2024`), but it must be unique.
5.  **Click "Create Partner"**.
6.  **Confirmation**:
    *   The new partner will appear immediately in the list below.
    *   You will see their **Referral Link** and **Code**.

**What is the Partner Code?**
It is a unique identifier for that specific partner. No two partners can have the same code. It is used to track which users signed up via this partner.

---

## 3. Partner Referral Usage

Partners use their **Referral Link** or **Referral Code** to invite new users.

### Option A: Referral Link (Recommended)
*   **Format**: `https://stayhere.ai/signup?ref=PARTNER_CODE`
*   **How it works**: When a user clicks this link, the "Referral Code" box on the signup page is **automatically filled** with the partner's code.
*   **Best for**: Social media bio links, email newsletters, blog posts.

### Option B: Manual Code Entry
*   **How it works**: The user goes to the Signup page normally.
*   **Action**: They must manually type the Partner Code into the "Referral Code (Optional)" box.
*   **Best for**: Word of mouth, podcasts, or offline events.

### Important Rules
*   **One-time only**: A referral is attached to a user **only when they sign up**.
*   **Permanent**: Once a user signs up with a code, they are linked to that partner forever. It cannot be changed later.
*   **New Users Only**: Existing users cannot add a referral code later.

---

## 4. Viewing Partner Performance (Admin)

In the Admin Panel, look at the list of partners. For each partner, you will see:

*   **Status**:
    *   `Active`: The partner is live and earning commissions.
    *   `Paused`: The partner is temporarily disabled (referrals might still work, but you can flag them).
*   **Signups**: The total number of people who created an account using this partner's code.
*   **Active Subs**: The number of those referred users who currently have an active paid subscription.
*   **Commission**: The total earnings accumulated by this partner (e.g., $1.00 per active user).

**Managing Status**:
You can click the "Pause" or "Resume" button next to a partner to change their status.

---

## 5. What the Partner (Ambassador) Sees

**Currently, there is no separate dashboard for Partners.**

As an Admin, you must **manually send** the partner their details:

1.  **Copy their Referral Link** from your Admin Panel.
2.  **Copy their Partner Code**.
3.  **Send it to them** via email, WhatsApp, or DM.

**Example Message to Partner:**
> "Welcome to the StayHere Ambassador program!
> Here is your unique referral link: https://stayhere.ai/signup?ref=YOURCODE
>
> Share this link with your audience. When they sign up, you will earn commissions!"

*Note: We plan to build a dedicated Partner Dashboard in the future where they can log in and see their own stats.*

---

## 6. Common Mistakes & Notes

*   **Testing**: If you want to test a code yourself, make sure to use a **new email address** or delete your old account first. You cannot use a referral code if you are already logged in.
*   **Payouts**: The system calculates commissions, but it does **not** automatically send money to bank accounts. You (the Admin) must pay partners manually (e.g., via PayPal or Wise) based on the numbers you see in the Admin Panel.
*   **Editing Codes**: You generally cannot change a Partner Code after it has been used, as it would break old links. Create a new partner instead if a name change is needed.
