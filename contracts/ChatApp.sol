// SPDX-License-Identifier: MIT
pragma solidity >=0.7.0 <0.9.0;

contract ChatApp {

    // USER STRUCT
    struct user {
        string name;
        friend[] friendList;
    }

    struct friend {
        address pubkey;
        string name;
    }

    // Updated message struct to include the message ID and a deletion flag
    struct message {
        uint256 id; // Unique ID for each message
        address sender;
        string senderName; // Sender's username
        uint256 timestamp;
        string msg;
        bool deleted; // Flag to mark if the message is deleted
    }

    struct AllUserStruck {
        string name;
        address accountAddress;
    }

    AllUserStruck[] getAllUsers;

    mapping(address => user) userList;
    mapping(bytes32 => message[]) allMessages; // Private messages
    message[] globalMessages; // Global messages
    uint256[] deletedMessageIds; // Array to store deleted message IDs

    uint256 public messageIdCounter = 1; // Counter for generating unique IDs

    // EVENTS
    event MessageDeleted(uint256 messageId); // New event for message deletion

    // CHECK USER EXISTS
    function checkUserExists(address pubkey) public view returns (bool) {
        return bytes(userList[pubkey].name).length > 0;
    }

    // CREATE ACCOUNT
    function createAccount(string calldata name) external {
        require(!checkUserExists(msg.sender), "User already exists");
        require(bytes(name).length > 0, "Username cannot be empty");

        userList[msg.sender].name = name;
        getAllUsers.push(AllUserStruck(name, msg.sender));
    }

    // GET USERNAME
    function getUsername(address pubkey) external view returns (string memory) {
        require(checkUserExists(pubkey), "User is not registered");
        return userList[pubkey].name;
    }

    // ADD FRIEND
    function addFriend(address friend_key, string calldata name) external {
        require(checkUserExists(msg.sender), "Create an account first");
        require(checkUserExists(friend_key), "User is not registered!");
        require(msg.sender != friend_key, "Users cannot add themselves as friends");
        require(!checkAlreadyFriends(msg.sender, friend_key), "These users are already friends");

        _addFriend(msg.sender, friend_key, name);
        _addFriend(friend_key, msg.sender, userList[msg.sender].name);
    }

    // checkAlreadyFriends
    function checkAlreadyFriends(address pubkey1, address pubkey2) internal view returns (bool) {
        if (userList[pubkey1].friendList.length > userList[pubkey2].friendList.length) {
            address tmp = pubkey1;
            pubkey1 = pubkey2;
            pubkey2 = tmp;
        }

        for (uint256 i = 0; i < userList[pubkey1].friendList.length; i++) {
            if (userList[pubkey1].friendList[i].pubkey == pubkey2) return true;
        }
        return false;
    }

    function _addFriend(address me, address friend_key, string memory name) internal {
        friend memory newFriend = friend(friend_key, name);
        userList[me].friendList.push(newFriend);
    }

    // GET MY FRIEND LIST
    function getMyFriendList() external view returns (friend[] memory) {
        return userList[msg.sender].friendList;
    }

    // GET CHAT CODE
    function _getChatCode(address pubkey1, address pubkey2) internal pure returns (bytes32) {
        return pubkey1 < pubkey2 ? keccak256(abi.encodePacked(pubkey1, pubkey2)) : keccak256(abi.encodePacked(pubkey2, pubkey1));
    }

    // SEND MESSAGE (PRIVATE)
    function sendMessage(address friend_key, string calldata _msg) external {
        require(checkUserExists(msg.sender), "Create an account first");
        require(checkUserExists(friend_key), "User is not registered");
        require(checkAlreadyFriends(msg.sender, friend_key), "You are not friends with the given user");

        bytes32 chatCode = _getChatCode(msg.sender, friend_key);
        message memory newMsg = message(messageIdCounter++, msg.sender, userList[msg.sender].name, block.timestamp, _msg, false);
        allMessages[chatCode].push(newMsg);
    }

    // READ MESSAGE (PRIVATE)
    function readMessage(address friend_key) external view returns (message[] memory) {
        bytes32 chatCode = _getChatCode(msg.sender, friend_key);
        return allMessages[chatCode];
    }

    // SEND MESSAGE (GLOBAL)
    function sendGlobalMessage(string calldata _msg) external {
        require(checkUserExists(msg.sender), "Create an account first");

        string memory senderName = userList[msg.sender].name;
        message memory newGlobalMsg = message(messageIdCounter++, msg.sender, senderName, block.timestamp, _msg, false);
        globalMessages.push(newGlobalMsg);
    }

    // DELETE MESSAGE (GLOBAL) - Admin can delete any message
    function deleteGlobalMessage(uint256 messageId) external {
        // Store the deleted message ID
        deletedMessageIds.push(messageId);

        // Emit the deletion event
        emit MessageDeleted(messageId);
    }

    // READ MESSAGES (GLOBAL) - Filter out deleted messages
    function readGlobalMessages() external view returns (message[] memory) {
        uint256 count;
        
        // Count the number of messages that are not deleted
        for (uint256 i = 0; i < globalMessages.length; i++) {
            if (!isMessageDeleted(globalMessages[i].id)) {
                count++;
            }
        }

        message[] memory activeMessages = new message[](count);
        uint256 index;
        
        // Populate the active messages array with non-deleted messages
        for (uint256 i = 0; i < globalMessages.length; i++) {
            if (!isMessageDeleted(globalMessages[i].id)) {
                activeMessages[index] = globalMessages[i];
                index++;
            }
        }

        return activeMessages;
    }

    // Helper function to check if a message is deleted
    function isMessageDeleted(uint256 messageId) internal view returns (bool) {
        for (uint256 i = 0; i < deletedMessageIds.length; i++) {
            if (deletedMessageIds[i] == messageId) {
                return true;
            }
        }
        return false;
    }

    // GET ALL APP USERS
    function getAllAppUser() public view returns (AllUserStruck[] memory) {
        return getAllUsers;
    }
}
