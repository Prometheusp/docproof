"use client";

import { useState } from "react";
import { HashGlyph } from "./HashGlyph";
import { Address } from "@scaffold-ui/components";
import { useAccount } from "wagmi";
import { useTargetNetwork } from "~~/hooks/scaffold-eth";
import { type DocumentRecord, formatTime } from "~~/utils/docproof";

type DocumentCardProps = {
  document: DocumentRecord;
  onRevoke?: () => void;
  isBusy?: boolean;
};

export const DocumentCard = ({ document, onRevoke, isBusy }: DocumentCardProps) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const { address } = useAccount();
  const { targetNetwork } = useTargetNetwork();
  const isRevoked = document.revokedAt > 0n;
  const canRevoke = onRevoke && !isRevoked && address?.toLowerCase() === document.author.toLowerCase();

  return (
    <article className="flex flex-col sm:flex-row gap-4 border border-base-300 bg-base-100 p-4">
      <HashGlyph hash={document.fileHash} size={88} />
      <div className="min-w-0 grow">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h2
            className={`m-0 text-lg font-semibold leading-snug break-words min-w-0 ${isRevoked ? "line-through" : ""}`}
          >
            {document.title}
          </h2>
          <span className={`badge ${isRevoked ? "badge-error" : "badge-success"}`}>
            {isRevoked ? "Отозван" : "Действует"}
          </span>
        </div>
        <p className="my-1 font-mono text-xs break-all opacity-70">{document.fileHash}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
          <Address address={document.author as `0x${string}`} chain={targetNetwork} size="sm" />
          <span>Записан {formatTime(document.registeredAt)}</span>
          {isRevoked && <span className="text-error">Отозван {formatTime(document.revokedAt)}</span>}
        </div>
        {canRevoke && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {isConfirming ? (
              <>
                <span className="text-sm">Отзыв нельзя отменить. Продолжить?</span>
                <button
                  className="btn btn-error btn-sm"
                  disabled={isBusy}
                  onClick={() => {
                    setIsConfirming(false);
                    onRevoke();
                  }}
                >
                  Отозвать
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => setIsConfirming(false)}>
                  Не отзывать
                </button>
              </>
            ) : (
              <button className="btn btn-outline btn-sm" disabled={isBusy} onClick={() => setIsConfirming(true)}>
                Отозвать запись
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
