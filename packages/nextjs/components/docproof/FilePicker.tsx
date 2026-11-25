"use client";

import { useRef, useState } from "react";
import type { Hex } from "viem";
import { ArrowUpTrayIcon } from "@heroicons/react/24/outline";
import { MAX_FILE_BYTES, formatSize, hashFile } from "~~/utils/docproof";

export type HashedFile = { name: string; size: number; hash: Hex };

type FilePickerProps = {
  onHashed: (file: HashedFile | undefined) => void;
  disabled?: boolean;
};

export const FilePicker = ({ onHashed, disabled }: FilePickerProps) => {
  const [note, setNote] = useState<{ text: string; isError?: boolean }>();
  const [isOver, setIsOver] = useState(false);
  const latestJob = useRef(0);

  const take = async (file: File | undefined) => {
    if (!file || disabled) return;
    const job = ++latestJob.current;
    onHashed(undefined);
    if (file.size > MAX_FILE_BYTES) {
      setNote({ text: `Файл больше ${formatSize(MAX_FILE_BYTES)}. Выберите файл меньше.`, isError: true });
      return;
    }
    setNote({ text: `Считаем SHA-256: ${file.name}…` });
    try {
      const hash = await hashFile(file);
      // Пока считался хеш, пользователь мог выбрать другой файл
      if (job !== latestJob.current) return;
      setNote({ text: `${file.name} · ${formatSize(file.size)}` });
      onHashed({ name: file.name, size: file.size, hash });
    } catch {
      if (job !== latestJob.current) return;
      setNote({ text: "Не удалось прочитать файл.", isError: true });
    }
  };

  return (
    <label
      className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed p-8 text-center transition-colors focus-within:border-primary ${
        isOver ? "border-primary bg-base-300" : "border-base-content/30 bg-base-100"
      } ${disabled ? "opacity-60" : "cursor-pointer hover:border-primary"}`}
      onDragOver={event => {
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={event => {
        event.preventDefault();
        setIsOver(false);
        take(event.dataTransfer.files[0]);
      }}
    >
      <ArrowUpTrayIcon className="h-7 w-7 text-primary" />
      <span className="font-semibold">Выберите файл или перетащите его сюда</span>
      <span className={`text-sm break-all ${note?.isError ? "text-error" : "opacity-70"}`} aria-live="polite">
        {note?.text ?? "Файл останется на вашем компьютере, в сеть уйдёт только отпечаток"}
      </span>
      <input
        type="file"
        className="sr-only"
        disabled={disabled}
        onChange={event => {
          take(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
    </label>
  );
};
