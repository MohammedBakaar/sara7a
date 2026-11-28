function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function otpTemplate({
  appName = "Sara7a",
  heading = "Confirm email",
  subheading = "Confirm your email",
  code = "",
  expiresInMinutes = 10,
  year = new Date().getFullYear(),
} = {}) {
  const app = escapeHtml(appName);
  const digits = escapeHtml(code).split("").join(" ");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f5f7;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f5f7;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background-color:#ffffff;border-radius:8px;overflow:hidden;">
          <tr>
            <td align="center" style="background-color:#111827;padding:20px;">
              <span style="color:#ffffff;font-size:22px;font-weight:bold;">${app}</span>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:32px 24px 8px;">
              <h1 style="margin:0;font-size:22px;color:#111827;">${escapeHtml(heading)}</h1>
              <p style="margin:6px 0 0;font-size:14px;color:#6b7280;">${escapeHtml(subheading)}</p>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:20px 24px;">
              <div style="display:inline-block;background-color:#f3f4f6;border-radius:6px;padding:16px 28px;font-size:24px;font-weight:bold;letter-spacing:4px;color:#111827;">
                ${digits}
              </div>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:8px 24px;font-size:13px;color:#6b7280;">
              This code will expire in <strong style="color:#111827;">${escapeHtml(expiresInMinutes)} minutes</strong>.
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:16px 24px 24px;font-size:12px;color:#9ca3af;">
              If you didn't request this action, you can safely ignore this email.
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:16px;border-top:1px solid #eeeeee;font-size:12px;color:#9ca3af;">
              &copy; ${escapeHtml(year)} ${app}. All rights reserved.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

