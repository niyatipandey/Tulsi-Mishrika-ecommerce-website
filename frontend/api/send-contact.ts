
/// <reference types="node" />
import { Resend } from 'resend';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.error('RESEND_API_KEY is missing');
    return res.status(500).json({
      error: 'Email service is not configured on the server.',
    });
  }

  try {
    const body = req.body || {};
    const { name, email, phone, subject, message } = body;

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof subject !== 'string' ||
      typeof message !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !subject.trim() ||
      !message.trim()
    ) {
      return res.status(400).json({
        error: 'Please fill in all required fields.',
      });
    }

    if (phone !== undefined && typeof phone !== 'string') {
      return res.status(400).json({ error: 'Invalid phone number.' });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();
    const cleanPhone = phone?.trim() || '';

    if (
      cleanName.length > 100 ||
      cleanEmail.length > 254 ||
      cleanSubject.length > 200 ||
      cleanMessage.length > 5000 ||
      cleanPhone.length > 30
    ) {
      return res.status(400).json({
        error: 'Some fields are too long.',
      });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email.' });
    }

    if (/[\r\n]/.test(cleanSubject)) {
      return res.status(400).json({ error: 'Invalid subject.' });
    }

    const resend = new Resend(apiKey);

    const { data, error } = await resend.emails.send({
      from: 'Tulsi Mishrika <onboarding@resend.dev>',
      to: ['support.Madhurrvan@gmail.com'],
      replyTo: cleanEmail,
      subject: `Website Contact: ${cleanSubject}`,
      text: `Name: ${cleanName}
Email: ${cleanEmail}
Phone: ${cleanPhone || 'Not provided'}
Subject: ${cleanSubject}

Message:
${cleanMessage}`,
    });

    if (error) {
      console.error('Resend error:', error);
      return res.status(500).json({
        error: 'Unable to send your message.',
      });
    }

    return res.status(200).json({
      success: true,
      id: data?.id,
    });
  } catch (error) {
    console.error('Contact API error:', error);
    return res.status(500).json({
      error: 'Something went wrong.',
    });
  }
}
