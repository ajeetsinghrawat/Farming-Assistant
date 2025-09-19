// app/index.tsx
import { View, Text, Button } from "react-native";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

export default function Home() {
  const { user, loginWithGoogle } = useAuth();

  const sendDummyData = async () => {
    if (!user) return;
    try {
      await axios.post("http://localhost:5000/register", {
        name: user.displayName,
        email: user.email,
        dummy: "Hello from Expo",
      });
      alert("Data sent!");
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      {!user ? (
        <>
          <Text>Login/Register</Text>
          <Button title="Login with Google" onPress={loginWithGoogle} />
        </>
      ) : (
        <>
          <Text>Welcome {user.displayName}</Text>
          <Button title="Send Dummy Data" onPress={sendDummyData} />
        </>
      )}
    </View>
  );
}
