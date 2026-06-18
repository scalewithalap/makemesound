import { Resend } from "resend";

export interface WeeklyDigestData {
  userId: string;
  userEmail: string;
  userName: string;
  totalTransformations: number;
  streakDays: number;
  longestStreak: number;
  mostUsedTone: string;
  favoritesAdded: number;
  templatesCreated: number;
  subscriptionTier: string;
  limitHits: number;
}

export async function sendWeeklyDigest(to: string, data: WeeklyDigestData) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const token = Buffer.from(data.userId).toString("base64");
  const unsubscribeUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/unsubscribe?token=${token}`;

  const subject = `Your week: ${data.totalTransformations} transformations, 🔥${data.streakDays} day streak`;
  const html = buildDigestHtml(data, unsubscribeUrl);

  try {
    const response = await resend.emails.send({
      from: `${process.env.NEXT_PUBLIC_APP_NAME} <${process.env.NEXT_PUBLIC_SUPPORT_EMAIL}>`,
      to,
      subject,
      html,
    });
    return response;
  } catch (err) {
    console.error("Resend API sendWeeklyDigest exception:", err);
    throw err;
  }
}

function buildDigestHtml(
  data: WeeklyDigestData,
  unsubscribeUrl: string,
): string {
  const isPaid =
    data.subscriptionTier.toLowerCase() === "silver" ||
    data.subscriptionTier.toLowerCase() === "gold";

  // Choose user segment content
  let segmentTitle = "";
  let segmentBody = "";
  let ctaText = "Continue Transforming";
  let ctaUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard`;

  if (data.totalTransformations === 0) {
    // Inactive user
    segmentTitle = "We miss you, " + data.userName + "!";
    segmentBody = `Your 🔥 ${data.streakDays}-day streak is currently at risk of resetting. Come back today and transform a message to keep your momentum going!`;
  } else if (!isPaid && data.limitHits > 0) {
    // Free user hitting limits
    segmentTitle = "Unlock Unlimited Potential";
    segmentBody = `You hit your daily limit ${data.limitHits} times this week! Upgrade to our Silver or Gold plan to unlock up to 10x more characters, premium AI models, and unlimited transformations.`;
    ctaText = "Upgrade Your Plan";
    ctaUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/pricing`;
  } else if (isPaid && data.totalTransformations < 5) {
    // Paid user with declining/low activity
    segmentTitle = "Make the most of your plan";
    segmentBody = `We noticed you only completed ${data.totalTransformations} transformations this week. You have plenty of quota remaining on your ${data.subscriptionTier.toUpperCase()} tier. What will you polish next?`;
  } else {
    // Active user
    segmentTitle = "Incredible progress, " + data.userName + "!";
    segmentBody = `You polished ${data.totalTransformations} messages this week. Your current active streak is 🔥 ${data.streakDays} days. Keep tuning your communications to perfection!`;
  }

  const toneLabel = data.mostUsedTone
    ? data.mostUsedTone.replace(/_/g, " ").toUpperCase()
    : "POLITE";

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Weekly ${process.env.NEXT_PUBLIC_APP_NAME} Digest</title>
</head>
<body style="margin: 0; padding: 0; background-color: #09090b; color: #f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; margin: 40px auto; border-collapse: collapse; background-color: #0c0c0e; border: 1px solid #1e1e24; border-radius: 24px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.5);">
    
    <!-- Header -->
    <tr>
      <td style="padding: 32px 40px; text-align: center; border-bottom: 1px solid #1e1e24;">
        <table align="center" border="0" cellpadding="0" cellspacing="0" style="margin: 0 auto;">
          <tr>
            <td style="background: linear-gradient(135deg, #8b5cf6, #6366f1); width: 36px; height: 36px; border-radius: 10px; text-align: center; vertical-align: middle; font-size: 20px; color: white;">
              ✨
            </td>
            <td style="padding-left: 12px; font-size: 20px; font-weight: bold; color: white; letter-spacing: -0.5px;">
              ${process.env.NEXT_PUBLIC_APP_NAME}
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Body -->
    <tr>
      <td style="padding: 40px 40px 32px 40px;">
        <h1 style="margin-top: 0; margin-bottom: 16px; font-size: 24px; font-weight: bold; color: white; font-family: Georgia, serif; line-height: 1.3;">
          ${segmentTitle}
        </h1>
        <p style="margin-top: 0; margin-bottom: 32px; font-size: 14px; color: #a1a1aa; line-height: 1.6;">
          ${segmentBody}
        </p>

        <!-- Stats Card -->
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #121215; border: 1px solid #27272a; border-radius: 16px; padding: 24px; margin-bottom: 32px;">
          <tr>
            <td width="33%" style="text-align: center; border-right: 1px solid #27272a; padding: 8px;">
              <span style="display: block; font-size: 24px; font-weight: bold; color: white; margin-bottom: 4px;">
                ${data.totalTransformations}
              </span>
              <span style="font-size: 10px; font-weight: bold; text-transform: uppercase; color: #71717a; letter-spacing: 0.5px;">
                Transformations
              </span>
            </td>
            <td width="33%" style="text-align: center; border-right: 1px solid #27272a; padding: 8px;">
              <span style="display: block; font-size: 24px; font-weight: bold; color: #f59e0b; margin-bottom: 4px;">
                🔥 ${data.streakDays}d
              </span>
              <span style="font-size: 10px; font-weight: bold; text-transform: uppercase; color: #71717a; letter-spacing: 0.5px;">
                Current Streak
              </span>
            </td>
            <td width="33%" style="text-align: center; padding: 8px;">
              <span style="display: block; font-size: 11px; font-weight: bold; color: #a78bfa; margin-bottom: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                ${toneLabel}
              </span>
              <span style="font-size: 10px; font-weight: bold; text-transform: uppercase; color: #71717a; letter-spacing: 0.5px;">
                Favorite Tone
              </span>
            </td>
          </tr>
        </table>

        <!-- Additional Stats Breakdown -->
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="font-size: 13px; color: #a1a1aa; line-height: 2;">
          <tr>
            <td style="padding-bottom: 8px; border-bottom: 1px solid #1c1c21;">Templates Created:</td>
            <td style="padding-bottom: 8px; border-bottom: 1px solid #1c1c21; text-align: right; color: white; font-weight: bold;">
              ${data.templatesCreated}
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #1c1c21;">Favorites Saved:</td>
            <td style="padding: 8px 0; border-bottom: 1px solid #1c1c21; text-align: right; color: white; font-weight: bold;">
              ${data.favoritesAdded}
            </td>
          </tr>
          <tr>
            <td style="padding-top: 8px;">Longest Active Streak:</td>
            <td style="padding-top: 8px; text-align: right; color: white; font-weight: bold;">
              🔥 ${data.longestStreak} days
            </td>
          </tr>
        </table>

        <!-- CTA Button -->
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-top: 40px; text-align: center;">
          <tr>
            <td>
              <a href="${ctaUrl}" style="display: inline-block; padding: 12px 28px; background: linear-gradient(135deg, #7c3aed, #4f46e5); color: white; text-decoration: none; font-size: 13px; font-weight: bold; border-radius: 12px; box-shadow: 0 4px 12px rgba(124,58,237,0.35);">
                ${ctaText}
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="padding: 32px 40px; border-top: 1px solid #1e1e24; background-color: #09090b; text-align: center; font-size: 11px; color: #52525b; line-height: 1.5;">
        <p style="margin: 0 0 8px 0;">
          Sent to you weekly by ${process.env.NEXT_PUBLIC_APP_NAME}.
        </p>
        <p style="margin: 0;">
          <a href="${unsubscribeUrl}" style="color: #71717a; text-decoration: underline;">
            Unsubscribe from weekly digests
          </a>
        </p>
      </td>
    </tr>

  </table>
</body>
</html>
`;
}
