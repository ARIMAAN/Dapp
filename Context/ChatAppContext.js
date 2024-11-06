import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";

// INTERNAL IMPORT
import {
  ChechIfWalletConnected,
  connectWallet,
  connectingWithContract,
} from "../Utils/apiFeature";

export const ChatAppContext = React.createContext();

export const ChatAppProvider = ({ children }) => {
  // State management
  const [account, setAccount] = useState("");
  const [userName, setUserName] = useState("");
  const [friendLists, setFriendLists] = useState([]);
  const [friendMsg, setFriendMsg] = useState([]);
  const [globalMessages, setGlobalMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userLists, setUserLists] = useState([]);
  const [error, setError] = useState("");
  
  // Track deleted message IDs
  const [deletedMessageIds, setDeletedMessageIds] = useState([]);

  // Chat-specific user data
  const [currentUserName, setCurrentUserName] = useState("");
  const [currentUserAddress, setCurrentUserAddress] = useState("");

  const router = useRouter();

  // Fetch user and friends data on page load
  useEffect(() => {
    const fetchData = async () => {
      try {
        const address = await ChechIfWalletConnected();
        if (address) {
          const contract = await connectingWithContract();

          // Get user account and username
          const connectAccount = await connectWallet();
          setAccount(connectAccount);
          const userName = await contract.getUsername(connectAccount);
          setUserName(userName);

          // Fetch friend list
          const friendLists = await contract.getMyFriendList();
          setFriendLists(friendLists);

          // Fetch all users and filter friends
          const userList = await contract.getAllAppUser();
          const newArray = userList.filter(
            (user) => user.accountAddress.toLowerCase() !== address
          );
          setUserLists(filterUsersExcludingFriends(newArray, friendLists));
        }
      } catch (error) {
        console.error("Error fetching data on page load:", error);
      }
    };

    fetchData();
  }, []);

  // Filter users excluding friends
  function filterUsersExcludingFriends(newArray, friendLists) {
    const friendAddresses = new Set(friendLists.map((friend) => friend.pubkey));
    return newArray.filter((user) => !friendAddresses.has(user.accountAddress));
  }

  // Fetch private messages with a specific friend
  const readMessage = async (friendAddress) => {
    try {
      const address = await ChechIfWalletConnected();
      if (address) {
        const contract = await connectingWithContract();
        const messages = await contract.readMessage(friendAddress);
        setFriendMsg(messages);
      }
    } catch (error) {
      console.error("No messages available:", error);
    }
  };

  // Fetch global messages, excluding those marked as deleted
  const readGlobalMessages = async () => {
    try {
      const address = await ChechIfWalletConnected();
      if (address) {
        const contract = await connectingWithContract();
        const globalMsgs = await contract.readGlobalMessages();

        // Process messages to filter out deleted ones based on `deletedMessageIds`
        const activeMessages = globalMsgs.filter((msg) => !deletedMessageIds.includes(msg.id));
        setGlobalMessages(activeMessages); // Only set active messages
      }
    } catch (error) {
      console.error("Error fetching global messages:", error);
    }
  };

  // Delete a global message and store its ID
  const deleteGlobalMessage = async (messageId) => {
    try {
      // Assume user is connected, send deletion request to contract
      const contract = await connectingWithContract();
      await contract.deleteGlobalMessage(messageId); // Call contract to mark as deleted

      // Locally update the deleted messages array
      setDeletedMessageIds((prev) => [...prev, messageId]);

      // Optionally, re-fetch global messages after deletion
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        readGlobalMessages(); // Fetch updated global messages
      }, 500);
    } catch (error) {
      console.error("Error deleting global message:", error);
      setError("Error deleting global message. Please check the ID and try again.");
      setLoading(false);
    }
  };

  // Create a new user account
  const createAccount = async ({ name }) => {
    try {
      if (!name || !account) {
        setError("Name and Account Address cannot be empty");
        return;
      }

      const contract = await connectingWithContract();
      const newUser = await contract.createAccount(name);
      setLoading(true);
      await newUser.wait();
      setLoading(false);
      window.location.reload();
    } catch (error) {
      console.error("Error creating account:", error);
      setError("Error creating account, please reload the browser.");
    }
  };

  // Add a friend by address and name
  const addFriends = async ({ name, userAddress }) => {
    try {
      if (!name || !userAddress) {
        setError("Please provide valid data");
        return;
      }

      const contract = await connectingWithContract();
      const friendAddition = await contract.addFriend(userAddress, name);
      setLoading(true);
      await friendAddition.wait();
      setLoading(false);
      router.push("/");
      window.location.reload();
    } catch (error) {
      console.error("Error adding friend:", error);
      setError("Error adding friend, please try again.");
    }
  };

  // Send a private message to a friend
  const sendMessage = async ({ msg, address }) => {
    try {
      if (!msg || !address) {
        setError("Please type a message and provide a valid address");
        return;
      }
      const contract = await connectingWithContract();
      const sentMessage = await contract.sendMessage(address, msg);
      setLoading(true);
      await sentMessage.wait();
      setLoading(false);
      window.location.reload();
    } catch (error) {
      console.error("Error sending message:", error);
      setError("Please reload and try again.");
    }
  };

  // Send a global message
  const sendGlobalMessage = async ({ msg }) => {
    try {
      if (!msg) {
        setError("Please type your message");
        return;
      }

      const contract = await connectingWithContract();
      const newGlobalMessage = await contract.sendGlobalMessage(msg);
      setLoading(true);
      await newGlobalMessage.wait();
      setLoading(false);
      readGlobalMessages(); // Fetch global messages to update UI
    } catch (error) {
      console.error("Error sending global message:", error);
      setError("Error sending global message");
    }
  };

  // Retrieve user information by address
  const readUser = async (userAddress) => {
    const contract = await connectingWithContract();
    const userName = await contract.getUsername(userAddress);
    setCurrentUserName(userName);
    setCurrentUserAddress(userAddress);
  };

  return (
    <ChatAppContext.Provider
      value={{
        readMessage,
        createAccount,
        addFriends,
        sendMessage,
        sendGlobalMessage,
        deleteGlobalMessage, // Added deleteGlobalMessage to context
        readGlobalMessages,
        readUser,
        connectWallet,
        ChechIfWalletConnected,
        account,
        userName,
        friendLists,
        friendMsg,
        globalMessages,
        userLists,
        loading,
        error,
        currentUserName,
        currentUserAddress,
      }}
    >
      {children}
    </ChatAppContext.Provider>
  );
};
