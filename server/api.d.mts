import type { IncomingMessage, ServerResponse } from 'node:http';

export declare const DATA_DIR: string;
export declare const UPLOAD_DIR: string;
export declare const MIME: Record<string, string>;
export declare function handle(req: IncomingMessage, res: ServerResponse): Promise<boolean>;
export declare function flush(): void;
export declare function currentSeo(): { title?: string; description?: string } | null;
