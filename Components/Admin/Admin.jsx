import React, { useContext, useEffect } from "react";

// INTERNAL IMPORT
import { ChatAppContext } from "../../Context/ChatAppContext";
import Card from "./Card/Card";
import Chat from "./Chat/Chat";
import Style from "./GlobalChat.module.css";

const GlobalChat = () => {
  const {
    sendGlobalMessage,
    deleteGlobalMessage, // Import the delete function from context
    account,
    userLists,
    friendLists,
    readGlobalMessages,
    globalMessages,
    userName,
    loading,
    currentUserName,
    currentUserAddress,
    readUser,
    addFriends,
  } = useContext(ChatAppContext);

  useEffect(() => {
    readGlobalMessages(); // Fetch global messages when component mounts
  }, [readGlobalMessages]);

  return (
    <div className={Style.Friend}>
      <div className={Style.Friend_box}>
        <div className={Style.Friend_box_left}>
          {/* Display user lists and friend lists */}
          {userLists.map((el, i) => (
            <Card key={i} el={el} i={i} addFriends={addFriends} />
          ))}
          {friendLists.map((el, i) => (
            <Card
              key={i}
              el={el}
              i={i}
              readMessage={() => {}} // No private messages here, you can leave this empty
              readUser={readUser}
            />
          ))}
        </div>
        <div className={Style.Friend_box_right}>
          {/* Pass global messages, send, and delete functions to Chat component */}
          <Chat
            functionName={sendGlobalMessage} // Function to send global messages
            deleteFunction={deleteGlobalMessage} // Function to delete global messages
            globalmsg={globalMessages} // Global messages from context
            account={account}
            userName={userName}
            loading={loading}
            currentUserName={currentUserName}
            currentUserAddress={currentUserAddress}
            readUser={readUser}
          />
        </div>
      </div>
    </div>
  );
};

export default GlobalChat;
