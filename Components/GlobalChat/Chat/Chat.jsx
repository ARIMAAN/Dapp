import Image from "next/image";
import React, { useContext, useEffect, useState } from "react";

// INTERNAL IMPORT
import images from "../../../assets";
import { ChatAppContext } from "../../../Context/ChatAppContext";
import { Loader } from "../../index";
import Style from "./Chat.module.css";

const Chat = ({
  functionName, // This will be sendGlobalMessage
  globalmsg = [], // Global messages, passed from GlobalChat component
  account,
  userName,
  loading,
  currentUserName,
  currentUserAddress,
}) => {
  const [message, setMessage] = useState("");
  const { readGlobalMessages } = useContext(ChatAppContext);

  // Function to convert timestamp to readable date format
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp * 1000); // Convert seconds to milliseconds
    return date.toLocaleString(); // Format date and time as a string
  };

  // Fetch global messages on component mount
  useEffect(() => {
    readGlobalMessages(); // Load global messages when the component mounts
  }, [readGlobalMessages]);

  // Handle sending a new global message
  const sendMessage = async () => {
    if (!message.trim()) {
      alert("Please type your message");
      return;
    }

    try {
      await functionName(message); // Call sendGlobalMessage with message text
      setMessage(""); // Clear the input after sending
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Error sending message. Please try again.");
    }
  };

  // Handle key press to send message
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  return (
    <div className={Style.Chat}>
      {/* Chat Box for Global Messages */}
      <div className={Style.Chat_box_box}>
        <div className={Style.Chat_box}>
          <div className={Style.Chat_box_left}>
            {globalmsg.length > 0 ? (
              globalmsg.map((el, i) => (
                <div key={i} className={Style.Chat_message}>
                  <div className={Style.Chat_box_left_title}>
                    {/* // Display sender's username and formatted timestamp */}
                    <Image
                      src={images.accountName}
                      alt="Sender Avatar"
                      width={50}
                      height={50}
                    />
                    <span>
                      {el.sender}<br/> <small>Time: {formatTimestamp(el.timestamp)}</small>
                    </span>
                    
                  </div>
                  <p>{el.msg}</p> {/* Message content */}
                </div>
              ))
            ) : (
              <p>No messages yet. Start the conversation!</p>
            )}
          </div>
        </div>

        {/* Message Input and Send Section */}
        <div className={Style.Chat_box_send}>
          <div className={Style.Chat_box_send_img}>
            <input
              type="text"
              value={message}
              placeholder="Type your message"
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress} // Handle key press
            />

            {loading ? (
              <Loader />
            ) : (
              <Image
                src={images.send}
                alt="Send Message"
                width={50}
                height={50}
                onClick={() =>
                  functionName({
                    msg: message,
                  })
                }
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
