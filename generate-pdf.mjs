import puppeteer from 'puppeteer';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

async function generatePDF() {
  console.log('📄 PDF 생성 시작...');
  
  const browser = await puppeteer.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
    ],
  });

  const page = await browser.newPage();
  
  const htmlPath = resolve(__dirname, 'guide/guide.html');
  const htmlContent = readFileSync(htmlPath, 'utf-8');
  
  await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
  
  await page.pdf({
    path: resolve(__dirname, 'guide/N-Side-Pro-초보자-완전-가이드.pdf'),
    format: 'A4',
    printBackground: true,
    margin: {
      top: '15mm',
      bottom: '15mm',
      left: '10mm',
      right: '10mm',
    },
    displayHeaderFooter: true,
    headerTemplate: '<div></div>',
    footerTemplate: `
      <div style="width:100%; font-size:9px; color:#94a3b8; display:flex; justify-content:space-between; padding:0 15mm;">
        <span>N-Side Pro 초보자 가이드 2025-2026</span>
        <span>페이지 <span class="pageNumber"></span> / <span class="totalPages"></span></span>
      </div>
    `,
  });

  await browser.close();
  console.log('✅ PDF 생성 완료: guide/N-Side-Pro-초보자-완전-가이드.pdf');
}

generatePDF().catch(console.error);
