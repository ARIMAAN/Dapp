import React, { useContext, useEffect } from "react";

// INTERNAL IMPORT
import { ChatAppContext } from "../../Context/ChatAppContext";
import Card from "./Card/Card";
import Chat from "./Chat/Chat";
import Style from "./GlobalChat.module.css";

const GlobalChat = () => {
  const {
    sendGlobalMessage,
    account,
    userLists,
    friendLists,
    readGlobalMessages,
    globalMessages, // Ensure global messages from context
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
          {/* Pass global messages and function to Chat component */}
          <Chat
            functionName={sendGlobalMessage} // Send global messages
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
