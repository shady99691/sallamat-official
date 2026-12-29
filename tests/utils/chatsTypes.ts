/** أشكال الداتا في /api/whatsapp/official (محادثات WhatsApp Official) */
export type MessageStatus = 'pending' | 'sent' | 'delivered' | 'read' | 'failed';

export type ApiWindow = { is_open: boolean; expires_at: string | null; remaining_seconds: number };

export type ApiConversation = {
    uuid: string;
    customer: { id: number | null; name: string | null; username?: string | null; phone: string | null; avatar_url: string | null; initials: string | null };
    last_message: {
        preview: string | null; type: string; direction: 'inbound' | 'outbound'; status: string | null;
        file_name: string | null; template_name: string | null; is_revoked: boolean; at: string;
    } | null;
    unread_count: number;
    is_unread: boolean;
    is_archived: boolean;
    is_read_only: boolean;
    window: ApiWindow;
};

export type ApiMessage = {
    uuid: string;
    client_message_id: string | null;
    direction: 'inbound' | 'outbound';
    source: string;
    type: string;
    body: string | null;
    content: unknown;
    reaction: unknown;
    media: { status: 'pending' | 'stored' | 'failed' | 'expired'; mime: string | null; file_name: string | null; size: number | null; url: string | null } | null;
    template: { name: string; meta_name: string; language: string; category: string; header: unknown; footer: string | null; buttons: unknown[] } | null;
    reply_to: unknown;
    replied_campaign: unknown;
    status: MessageStatus | null;
    timeline: { sent_at: string | null; delivered_at: string | null; read_at: string | null; failed_at: string | null } | null;
    error: { code: number; description: string | null; title?: string; details?: string } | null;
    can_resend: boolean;
    resent_as: string | null;
    is_edited: boolean;
    is_revoked: boolean;
    at: string;
};

export type ApiChatTemplate = {
    id: number; name: string; meta_name: string; category: string; language: string; status: string;
    header: unknown; body: string; footer: string | null; buttons: unknown[];
    variables: Array<{ key: string; name: string; component: string; label: string }>;
    sendable: boolean; unsendable_reason: string | null;
};
