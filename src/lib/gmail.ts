export async function sendEmail(accessToken: string, to: string, subject: string, bodyText: string) {
  const emailLines = [
    `To: ${to}`,
    'Content-type: text/plain;charset=utf-8',
    'MIME-Version: 1.0',
    `Subject: =?utf-8?B?${window.btoa(unescape(encodeURIComponent(subject)))}?=`,
    '',
    bodyText
  ];

  const email = emailLines.join('\r\n');
  const base64EncodedEmail = window.btoa(unescape(encodeURIComponent(email)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      raw: base64EncodedEmail
    })
  });

  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(`Failed to send email: ${errorData.error?.message || 'Unknown error'}`);
  }

  return await res.json();
}
