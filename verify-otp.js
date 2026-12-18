const crypto = require('crypto');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  try {
    const { phone, otp, otpToken } = JSON.parse(event.body || '{}');
    const cleanPhone = String(phone || '').replace(/\D/g, '');
    const cleanOtp = String(otp || '').trim();
    const secret = process.env.OTP_SECRET || 'ganti-secret-otp-anda-di-netlify';

    if (!cleanPhone || !cleanOtp || !otpToken) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Data verifikasi tidak lengkap.' }) };
    }

    const decoded = Buffer.from(otpToken, 'base64').toString('utf8');
    const [tokenPhone, expiresAtStr, signature] = decoded.split('.');
    const expiresAt = Number(expiresAtStr);

    if (tokenPhone !== cleanPhone) {
      return { statusCode: 401, body: JSON.stringify({ error: 'Nomor tidak sesuai dengan OTP.' }) };
    }
    if (!expiresAt || Date.now() > expiresAt) {
      return { statusCode: 401, body: JSON.stringify({ error: 'Kode OTP sudah kedaluwarsa.' }) };
    }

    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(`${cleanPhone}.${cleanOtp}.${expiresAt}`)
      .digest('hex');

    if (signature !== expectedSig) {
      return { statusCode: 401, body: JSON.stringify({ error: 'Kode OTP salah.' }) };
    }

    const waNumber = cleanPhone.startsWith('0')
      ? '62' + cleanPhone.slice(1)
      : cleanPhone.startsWith('8')
        ? '62' + cleanPhone
        : cleanPhone;

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: true, phone: waNumber })
    };
  } catch (err) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Token OTP tidak valid.' }) };
  }
};
