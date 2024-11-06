import Image from "next/image";
import React, { useContext, useEffect, useState } from "react";

// INTERNAL IMPORT
import images from "../../../assets";
import { ChatAppContext } from "../../../Context/ChatAppContext";
import { converTime } from "../../../Utils/apiFeature";
import { Loader } from "../../index";
import Style from "./Chat.module.css";

const Chat = ({
  functionName, // This will be sendGlobalMessage
  deleteFunction, // Delete function passed from Admin.jsx
  globalmsg = [], // Global messages, passed from GlobalChat component
  account,
  userName,
  loading,
  currentUserName,
  currentUserAddress,
}) => {
  const [message, setMessage] = useState("");
  const [deleteMessageId, setDeleteMessageId] = useState(""); // State for delete input
  const { readGlobalMessages } = useContext(ChatAppContext);

  // Fetch global messages on component mount
  useEffect(() => {
    readGlobalMessages(); // Load global messages on mount
  }, [readGlobalMessages]);

  // Handle sending a new global message
  const sendMessage = async () => {
    if (!message.trim()) {
      alert("Please type your message");
      return;
    }

    try {
      await functionName(message); // Call sendGlobalMessage with message text
      setMessage(""); // Clear input after sending
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Error sending message. Please try again.");
    }
  };

  // Handle deleting a global message
  const deleteMessage = () => {
    if (!deleteMessageId.trim()) {
      alert("Please enter the message ID to delete");
      return;
    }

    // Log the ID for debugging purposes
    console.log("Deleting message with ID:", deleteMessageId);

    try {
      deleteFunction(deleteMessageId); // Directly call deleteGlobalMessage
      setDeleteMessageId(""); // Clear the delete input field
    } catch (error) {
      console.error("Error deleting message:", error);
      alert(`Error deleting message: ${error.message || "Please try again."}`);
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
                    {/* Display sender's username and timestamp */}
                    <Image
                      src={images.accountName}
                      alt="Sender Avatar"
                      width={50}
                      height={50}
                    />
                    <span>
                      {el.sender}<br />
                      <small>Time: {converTime(el.timestamp)}</small><br />
                      <small>ID: {String(el.id)}</small> {/* Display message ID */}
                      <br/>
                      {/* <small>Deleted: {String(el.deleted)}</small> */}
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
              onKeyPress={handleKeyPress} // Send on Enter key press
            />

            {loading ? (
              <Loader />
            ) : (
              <Image
                src={images.send}
                alt="Send Message"
                width={50}
                height={50}
                onClick={sendMessage} // Send message on click
              />
            )}
          </div>

          {/* Delete Message Input and Button */}
          <div className={Style.Chat_box_delete}>
            <input
              type="text"
              value={deleteMessageId}
              placeholder="Enter message ID to delete"
              onChange={(e) => setDeleteMessageId(e.target.value)}
            />
            <button onClick={deleteMessage}>Delete Message</button> {/* Trigger delete */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
