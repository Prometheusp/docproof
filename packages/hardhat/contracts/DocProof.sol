// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title DocProof
 * @notice Реестр отпечатков (SHA-256) файлов. Запись доказывает, что файл
 *         существовал не позднее времени блока и был заявлен адресом author.
 *         Сам файл в блокчейн не попадает.
 */
contract DocProof {
    struct Document {
        bytes32 fileHash;
        address author;
        uint64 registeredAt;
        uint64 revokedAt; // 0 — запись действует
        string title;
    }

    uint256 private constant MAX_TITLE_BYTES = 120;
    uint256 private constant MAX_PAGE_SIZE = 50;

    Document[] private documents;
    mapping(bytes32 => uint256) private positionOf; // индекс + 1; 0 — записи нет

    event DocumentRegistered(bytes32 indexed fileHash, address indexed author, string title, uint256 registeredAt);
    event DocumentRevoked(bytes32 indexed fileHash, address indexed author, uint256 revokedAt);

    /// @dev Пропускает только автора существующей записи.
    modifier onlyAuthor(bytes32 fileHash) {
        uint256 position = positionOf[fileHash];
        require(position != 0, "DocProof: document not found");
        require(documents[position - 1].author == msg.sender, "DocProof: caller is not the author");
        _;
    }

    /// @notice Зафиксировать отпечаток файла. Один отпечаток регистрируется один раз.
    function registerDocument(bytes32 fileHash, string calldata title) external {
        require(fileHash != bytes32(0), "DocProof: empty hash");
        require(bytes(title).length > 0, "DocProof: empty title");
        require(bytes(title).length <= MAX_TITLE_BYTES, "DocProof: title too long");
        require(positionOf[fileHash] == 0, "DocProof: already registered");

        documents.push(
            Document({
                fileHash: fileHash,
                author: msg.sender,
                registeredAt: uint64(block.timestamp),
                revokedAt: 0,
                title: title
            })
        );
        positionOf[fileHash] = documents.length;

        emit DocumentRegistered(fileHash, msg.sender, title, block.timestamp);
    }

    /// @notice Отозвать свою запись. Дата регистрации и история сохраняются.
    function revokeDocument(bytes32 fileHash) external onlyAuthor(fileHash) {
        Document storage document = documents[positionOf[fileHash] - 1];
        require(document.revokedAt == 0, "DocProof: already revoked");

        document.revokedAt = uint64(block.timestamp);

        emit DocumentRevoked(fileHash, msg.sender, block.timestamp);
    }

    /// @notice Проверить отпечаток. Если записи нет, found = false и поля document нулевые.
    function verifyDocument(bytes32 fileHash) external view returns (bool found, Document memory document) {
        uint256 position = positionOf[fileHash];
        if (position != 0) {
            return (true, documents[position - 1]);
        }
    }

    /// @notice Страница реестра, от новых записей к старым, и общее число записей.
    function getDocuments(uint256 offset, uint256 limit) external view returns (Document[] memory page, uint256 total) {
        require(limit > 0 && limit <= MAX_PAGE_SIZE, "DocProof: bad limit");

        total = documents.length;
        if (offset >= total) {
            return (new Document[](0), total);
        }

        uint256 remaining = total - offset;
        uint256 size = remaining < limit ? remaining : limit;
        page = new Document[](size);
        for (uint256 i = 0; i < size; i++) {
            page[i] = documents[remaining - 1 - i];
        }
    }
}
