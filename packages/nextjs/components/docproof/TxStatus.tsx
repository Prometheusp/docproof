import Link from "next/link";
import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { useTargetNetwork } from "~~/hooks/scaffold-eth";
import type { TxState } from "~~/hooks/useDocProofTx";
import { shortHash } from "~~/utils/docproof";
import { getBlockExplorerTxLink } from "~~/utils/scaffold-eth";

const TxLink = ({ hash }: { hash: string }) => {
  const { targetNetwork } = useTargetNetwork();
  return (
    <Link
      href={getBlockExplorerTxLink(targetNetwork.id, hash) || `/blockexplorer/transaction/${hash}`}
      className="link font-mono text-sm"
    >
      {shortHash(hash)}
    </Link>
  );
};

export const TxStatus = ({ state }: { state: TxState }) => {
  if (state.stage === "idle") return null;

  if (state.stage === "error") {
    return (
      <div role="alert" className="alert alert-error">
        <XCircleIcon className="h-6 w-6 shrink-0" />
        <span>
          <b>Ошибка.</b> {state.message}
        </span>
      </div>
    );
  }

  if (state.stage === "success") {
    return (
      <div role="status" className="alert alert-success">
        <CheckCircleIcon className="h-6 w-6 shrink-0" />
        <span>
          <b>Успешно.</b> {state.message} Транзакция <TxLink hash={state.hash} />
        </span>
      </div>
    );
  }

  return (
    <div role="status" className="alert alert-info">
      <span className="loading loading-spinner" />
      <span>
        {state.stage === "signing" ? (
          <>
            <b>Загрузка.</b> Подтвердите транзакцию в кошельке
          </>
        ) : (
          <>
            <b>Загрузка.</b> Ждём включения в блок: <TxLink hash={state.hash} />
          </>
        )}
      </span>
    </div>
  );
};
