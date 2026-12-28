/** ملفات غلط بتتولّد في الذاكرة لتستات الـ validation (من غير ما نحط ملفات كبيرة في الـ repo) */
export type TestFile = { name: string; mimeType: string; buffer: Buffer };

const MB = 1024 * 1024;
const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export const textFile = (): TestFile => ({ name: 'not-supported.txt', mimeType: 'text/plain', buffer: Buffer.from('not a media file') });
export const pdfFile = (): TestFile => ({ name: 'not-an-image.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n%%EOF') });
export const largeImage = (mb: number): TestFile => ({ name: 'large.png', mimeType: 'image/png', buffer: Buffer.alloc(mb * MB, 1) });
export const largeVideo = (mb: number): TestFile => ({ name: 'large.mp4', mimeType: 'video/mp4', buffer: Buffer.alloc(mb * MB, 1) });

// ملفات العملاء: مفيش في أي ملف فيهم عميل حقيقي ➜ مستحيل يضيفوا حد على الأكونت
export const wrongColumnsCsv = (): TestFile => ({ name: 'wrong-columns.csv', mimeType: 'text/csv', buffer: Buffer.from('foo,bar\n1,2\n') });
export const wrongColumnsTxt = (): TestFile => ({ name: 'not-customers.txt', mimeType: 'text/plain', buffer: Buffer.from('hello\nworld') });
export const corruptedXlsx = (): TestFile => ({ name: 'corrupted.xlsx', mimeType: XLSX, buffer: Buffer.from('this is not a real excel file') });
export const emptyXlsx = (): TestFile => ({ name: 'empty.xlsx', mimeType: XLSX, buffer: Buffer.alloc(0) });
export const largeCsv = (mb: number): TestFile => ({
    name: 'large.csv', mimeType: 'text/csv', buffer: Buffer.concat([Buffer.from('foo,bar\n1,'), Buffer.alloc(mb * MB, 'x')]),
});
