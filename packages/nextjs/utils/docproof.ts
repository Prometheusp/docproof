import type { Hex } from "viem";

export const MAX_TITLE_BYTES = 120;
export const MAX_FILE_BYTES = 200 * 1024 * 1024;

export type DocumentRecord = {
  fileHash: Hex;
  author: string;
  registeredAt: bigint;
  revokedAt: bigint;
  title: string;
};

/** SHA-256 считается в браузере: файл никуда не отправляется. */
export const hashFile = async (file: File): Promise<Hex> => {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  return `0x${hex}`;
};

export const byteLength = (text: string) => new TextEncoder().encode(text).length;

export const isFileHash = (text: string): text is Hex => /^0x[0-9a-fA-F]{64}$/.test(text);

export const shortHash = (hash: string) => `${hash.slice(0, 12)}…${hash.slice(-8)}`;

export const formatTime = (seconds: bigint) =>
  new Date(Number(seconds) * 1000).toLocaleString("ru-RU", { dateStyle: "long", timeStyle: "medium" });

export const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
  return `${(bytes / 1024 / 1024).toFixed(1)} МБ`;
};

const ERROR_TEXTS: [string, string][] = [
  ["already registered", "Этот файл уже зарегистрирован. Повторная запись невозможна."],
  ["caller is not the author", "Отозвать запись может только её автор."],
  ["already revoked", "Запись уже отозвана."],
  ["document not found", "Записи с таким отпечатком нет в реестре."],
  ["title too long", "Название длиннее 120 байт."],
  ["empty title", "Укажите название документа."],
  ["empty hash", "Отпечаток файла пуст."],
  ["rejected", "Вы отклонили подпись в кошельке."],
  ["denied", "Вы отклонили подпись в кошельке."],
  ["insufficient funds", "Недостаточно ETH для оплаты газа."],
];

export const describeTxError = (error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  const known = ERROR_TEXTS.find(([fragment]) => message.toLowerCase().includes(fragment));
  return known ? known[1] : `Транзакция не выполнена: ${message.split("\n")[0]}`;
};
