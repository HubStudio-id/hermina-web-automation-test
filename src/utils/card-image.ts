// Builds a synthetic insurance-card photo (JPEG) at run time: a plain card with a fictitious name and number, rendered
// in a throwaway page. No real card or person ever reaches staging, and no binary file is kept in the repo.
import type { Browser } from 'playwright';

export async function syntheticCardJpeg(browser: Browser, side: 'depan' | 'belakang', holder: string, memberNo: string): Promise<{ name: string; mimeType: string; buffer: Buffer }> {
  const page = await browser.newPage({ viewport: { width: 640, height: 400 } });
  try {
    await page.setContent(`<body style="margin:0;font:24px sans-serif;background:#e8f0fe">
      <div style="margin:20px;height:360px;border-radius:24px;background:#1a73e8;color:#fff;padding:32px;box-sizing:border-box">
        <div style="font-size:30px;font-weight:700">KARTU PESERTA</div><div style="margin-top:8px">Sisi ${side}</div>
        <div style="margin-top:90px">${holder}</div><div style="margin-top:8px;letter-spacing:3px">${memberNo}</div></div></body>`);
    return { name: `kartu-${side}.jpg`, mimeType: 'image/jpeg', buffer: await page.screenshot({ type: 'jpeg', quality: 80 }) };
  } finally {
    await page.close();
  }
}
