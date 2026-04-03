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
export class ConsoleEmailProvider implements EmailService {
  async sendEmail(options: SendEmailOptions): Promise<boolean> {
    console.log('=========================================');
    console.log('📧 [MOCK EMAIL SENT]');
    console.log(`To:      ${options.to}`);
    console.log(`Subject: ${options.subject}`);
    console.log('-----------------------------------------');
    console.log(options.body);
    console.log('=========================================');
    
    // 模擬網路延遲
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return true;
  }
}

// 匯出一個預設實例供全域使用
export const emailService = new ConsoleEmailProvider();
