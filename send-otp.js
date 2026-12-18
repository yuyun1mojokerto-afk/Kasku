const crypto = require('crypto');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  try {
    const { phone } = JSON.parse(event.body || '{}');
    const cleanPhone = String(phone || '').replace(/\D/g, '');
    if (cleanPhone.length < 9) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Nomor WhatsApp tidak valid.' }) };
    }

    const token = process.env.FONNTE_TOKEN;
    const secret = process.env.OTP_SECRET || 'ganti-secret-otp-anda-di-netlify';
    if (!token) {
      return {
        statusCode: 503,
        body: JSON.stringify({
          error: 'FONNTE_TOKEN belum diset di Environment Variables Netlify.'
        })
      };
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 menit
    const payload = `${cleanPhone}.${otp}.${expiresAt}`;
    const signature = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    const otpToken = Buffer.from(`${cleanPhone}.${expiresAt}.${signature}`).toString('base64');

    const waNumber = cleanPhone.startsWith('0')
      ? '62' + cleanPhone.slice(1)
      : cleanPhone.startsWith('8')
        ? '62' + cleanPhone
        : cleanPhone;

    const resp = await fetch('https://api.fonnte.com/send', {
      method: 'POST',
      headers: {
        Authorization: token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        target: waNumber,
        message: `Kode OTP login KasKu Pro Anda adalah *${otp}*.\nBerlaku selama 5 menit. Jangan bagikan kode ini kepada siapa pun.`
      })
    });

    if (!resp.ok) {
      return { statusCode: 502, body: JSON.stringify({ error: 'Gagal mengirim pesan via gateway WhatsApp.' }) };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: true, otpToken, expiresInSec: 300 })
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: 'Terjadi kesalahan server.' }) };
  }
};
