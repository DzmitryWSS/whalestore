import { OnModuleInit } from '@nestjs/common';
import * as TelegramBot from 'node-telegram-bot-api';
export declare const LEAD_TITLES: Record<string, [string, string]>;
export declare const esc: (s: string) => string;
export declare class LeadTelegramService implements OnModuleInit {
    private readonly logger;
    private bot;
    private chatId;
    constructor();
    onModuleInit(): Promise<void>;
    private custom;
    private botFor;
    get enabled(): boolean;
    buildText(type: string, rows: {
        k: string;
        v: string;
    }[], extra?: {
        totalSum?: number | null;
        id?: string;
        number?: string;
    }): string;
    buttons(id: string, status?: string, on?: boolean): {
        inline_keyboard: any[][];
    };
    send(id: string, text: string, opts?: {
        token?: string;
        chat?: string;
        buttons?: boolean;
    }): Promise<TelegramBot.Message>;
    reply(text: string, replyTo?: number | null, opts?: {
        token?: string;
        chat?: string;
    }): Promise<TelegramBot.Message>;
    probe(token: string, chat: string): Promise<boolean>;
    markTaken(messageId: number, chatId: number | string, who: string): Promise<void>;
    answer(callbackId: string, text: string): Promise<any>;
}
