import { useState } from "react";
import type { Hex } from "viem";
import { useAccount } from "wagmi";
import { useScaffoldWriteContract } from "~~/hooks/scaffold-eth";
import { describeTxError } from "~~/utils/docproof";

export type TxState =
  | { stage: "idle" }
  | { stage: "signing" }
  | { stage: "mining"; hash: string }
  | { stage: "success"; hash: string; message: string }
  | { stage: "error"; message: string };

/** Отправляет транзакции DocProof и хранит этап последней из них для показа в интерфейсе. */
export const useDocProofTx = () => {
  const [state, setState] = useState<TxState>({ stage: "idle" });
  const { isConnected } = useAccount();
  const { writeContractAsync } = useScaffoldWriteContract({ contractName: "DocProof" });

  const run = async (
    send: (onSigned: (hash: string) => void) => Promise<string | undefined>,
    successMessage: string,
  ): Promise<boolean> => {
    if (!isConnected) {
      setState({ stage: "error", message: "Подключите кошелёк, чтобы подписать транзакцию." });
      return false;
    }
    setState({ stage: "signing" });
    try {
      const hash = await send(signedHash => setState({ stage: "mining", hash: signedHash }));
      // Хук Scaffold-ETH возвращает undefined, если сеть кошелька неверна или контракт не развёрнут
      if (!hash) {
        setState({ stage: "error", message: "Транзакция не отправлена: проверьте сеть кошелька и деплой контракта." });
        return false;
      }
      setState({ stage: "success", hash, message: successMessage });
      return true;
    } catch (error) {
      setState({ stage: "error", message: describeTxError(error) });
      return false;
    }
  };

  return {
    state,
    isBusy: state.stage === "signing" || state.stage === "mining",
    reset: () => setState({ stage: "idle" }),
    register: (fileHash: Hex, title: string) =>
      run(
        onSuccess => writeContractAsync({ functionName: "registerDocument", args: [fileHash, title] }, { onSuccess }),
        `Документ «${title}» записан в блокчейн.`,
      ),
    revoke: (fileHash: Hex) =>
      run(
        onSuccess => writeContractAsync({ functionName: "revokeDocument", args: [fileHash] }, { onSuccess }),
        "Запись отозвана.",
      ),
  };
};
