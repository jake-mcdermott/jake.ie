import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = body?.email;

    console.log('Received email:', email);

    if (!email || typeof email !== 'string') {
      console.error('Invalid email format');
      return new Response('Invalid email', { status: 400 });
    }

    const response = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: 'mail@jake.ie',
      subject: 'New interest from Jake.ie',
      text: `A visitor entered their email: ${email}`,
    });

    console.log('Resend response:', response);

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (err) {
    console.error('Error sending email:', err);
    return new Response('Internal Server Error', { status: 500 });
  }
}
