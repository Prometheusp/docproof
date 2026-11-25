# DocProof

Итоговый проект по дисциплине «Основы технологии блокчейн». Приложение записывает SHA-256 файла в блокчейн, чтобы
любой мог проверить, что файл существовал к моменту записи и не изменился. Сам файл остаётся на компьютере.

## Запуск

Нужны Node.js 22.10+, Git и MetaMask.

```bash
corepack enable
yarn install
yarn chain     # терминал 1: локальная сеть
yarn deploy    # терминал 2: деплой контракта
yarn start     # терминал 2: http://localhost:3000
```

Если `yarn` не найден, замените его на `node .yarn/releases/yarn-4.13.0.cjs`.

В MetaMask добавьте сеть: RPC `http://127.0.0.1:8545`, chain ID `31337`, символ `ETH`. Тестовые ETH выдаёт кнопка
Faucet. После перезапуска `yarn chain` снова выполните `yarn deploy` и очистите данные активности в MetaMask
(Настройки → Дополнительно), иначе nonce не совпадёт.

## Тесты

```bash
yarn test
```

Для автотестов интерфейса временный кошелёк включается переменной `NEXT_PUBLIC_BURNER_WALLET=true`.

## Структура

- `packages/hardhat/contracts/DocProof.sol`: контракт
- `packages/hardhat/test/DocProof.ts`: тесты
- `packages/nextjs/app`: страницы «Реестр», «Регистрация», «Проверка»
- `packages/nextjs/components/docproof`, `hooks/useDocProofTx.ts`: компоненты и статусы транзакций

Построено на [Scaffold-ETH 2](https://github.com/scaffold-eth/scaffold-eth-2).
