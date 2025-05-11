import { encryptFile } from '@/lib/crypto';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = await formData.get('file').arrayBuffer();
    const password = formData.get('password');
    
    const encryptedBuffer = await encryptFile(Buffer.from(file), password);
    return new Response(encryptedBuffer, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(formData.get('file').name)}"`
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}