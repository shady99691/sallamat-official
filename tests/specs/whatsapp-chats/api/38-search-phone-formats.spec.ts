import { test, expect, listConversations, walletUser } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – البحث بالرقم بأي شكل بيكتبه التاجر (valid)
//  00 / محلي بصفر / مسافات / شرطة / أرقام عربية / مسافة في الأول والآخر
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    const digits = walletUser.recipientPhone.replace(/\D/g, '');
    const formats: Array<[string, string]> = [
        ['00 prefix', `00${digits}`],
        ['local format', `0${digits.slice(2)}`],
        ['a space inside', `${digits.slice(0, 3)} ${digits.slice(3)}`],
        ['a dash inside', `${digits.slice(0, 3)}-${digits.slice(3)}`],
        ['Arabic digits', digits.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)])],
        ['spaces around it', `  ${digits}  `],
    ];
    for (const [name, term] of formats) {
        test(`phone search works with ${name}`, async ({ api, conversation }) => {
            const rows = await listConversations(api, { 'filter[search]': term, 'filter[archived]': conversation.is_archived ? 1 : 0 });
            expect(rows.map((c) => c.uuid)).toContain(conversation.uuid);
        });
    }
});
