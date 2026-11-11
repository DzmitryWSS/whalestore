export declare const LEAD_TYPES: readonly ["ORDER", "TRADE", "QUICK", "QA", "SPECIAL", "REPAIR", "HELP", "PICKER", "CHAT", "OTHER"];
export declare const LEAD_STATUSES: readonly ["NEW", "IN_WORK", "DONE", "CANCELED", "SPAM"];
export declare class LeadRowDto {
    k: string;
    v: string;
}
export declare class CreateLeadDto {
    type: (typeof LEAD_TYPES)[number];
    name?: string;
    phone?: string;
    email?: string;
    source?: string;
    consent?: boolean;
    totalSum?: number;
    promoCode?: string;
    address?: string;
    rows: LeadRowDto[];
    payload?: Record<string, any>;
    website?: string;
}
export declare class UpdateLeadStatusDto {
    status: (typeof LEAD_STATUSES)[number];
    managerNote?: string;
}
export declare class ChatMessageDto {
    session: string;
    role: 'user' | 'bot';
    text: string;
    escalate?: boolean;
    contact?: string;
    page?: string;
    name?: string;
    consent?: boolean;
    pageTitle?: string;
    referrer?: string;
    device?: string;
    cart?: ChatCartLineDto[];
    promoCode?: string;
}
export declare class ChatCartLineDto {
    title: string;
    label?: string;
    price?: number;
    count?: number;
}
