import { useRouter } from "next/router";
import { useContext, useEffect } from "react";
import { Admin, Filter } from "../Components/index";
import { ChatAppContext } from "../Context/ChatAppContext";

// Define the admin address
const ADMIN_ADDRESS = "0x440eb7c20dacdbb75f65b4fb06feb4c86973b65f";

const AdminPage = () => {
  const { account } = useContext(ChatAppContext);
  const router = useRouter();

  useEffect(() => {
    // Redirect if the user is not the admin
    if (account && account.toLowerCase() !== ADMIN_ADDRESS.toLowerCase()) {
      router.push("/"); // Redirect to the homepage
    }
  }, [account]);

  return (
    <div>
      <Filter />
      <Admin />
    </div>
  );
};

export default AdminPage;
