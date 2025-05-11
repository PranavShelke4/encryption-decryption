import { decryptFile } from '@/lib/crypto';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = await formData.get('file').arrayBuffer();
    const password = formData.get('password');
    
    const decryptedBuffer = await decryptFile(Buffer.from(file), password);
    return new Response(decryptedBuffer, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(
          formData.get('file').name.replace(/\.enc$/, '')
        )}"`
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({ 
      error: error.message.includes("Invalid password") ? 
        "Incorrect password" : "Decryption failed" 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}