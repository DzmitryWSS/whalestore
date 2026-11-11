export declare class LeadPatchDto {
    status?: string;
    assignee?: string;
}
export declare class NoteDto {
    text: string;
}
export declare class OrderLineDto {
    name: string;
    qty: number;
    price: number;
    imei?: string;
}
export declare class OrderPatchDto {
    step?: number;
    canceled?: boolean;
    pay?: string;
    dlv?: string;
    phone?: string;
    comment?: string;
    lines?: OrderLineDto[];
}
export declare class CustomerNoteDto {
    note: string;
}
