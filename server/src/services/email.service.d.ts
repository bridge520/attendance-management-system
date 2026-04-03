export interface SendEmailOptions {
    to: string;
    subject: string;
    body: string;
}
export interface EmailService {
    sendEmail(options: SendEmailOptions): Promise<boolean>;
}
/**
 * ConsoleEmailProvider
 * 在初始開發階段使用，不會真的發送信件，而是將信件內容印在主控台 (Console)。
 * 未來如果需要真實寄信，只需要實作一個 `NodeMailerEmailProvider` 並在此處替換即可。
 */
export declare class ConsoleEmailProvider implements EmailService {
    sendEmail(options: SendEmailOptions): Promise<boolean>;
}
export declare const emailService: ConsoleEmailProvider;
//# sourceMappingURL=email.service.d.ts.map