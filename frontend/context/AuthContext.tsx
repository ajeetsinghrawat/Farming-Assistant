// context/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect } from "react";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";
import { auth } from "../firebase";   // ⬅️ your file

WebBrowser.maybeCompleteAuthSession();

const AuthContext = createContext<any>(null);
export const useAuth = () => useContext(AuthContext);

export const AuthContextProvider = ({ children }: any) => {
  const [user, setUser] = useState<any>(null);

  const [request, response, promptAsync] = Google.useAuthRequest({
    expoClientId: "393527477473-n2apu436ok77sc4ontnhv05ko15isi18.apps.googleusercontent.com",
    webClientId: "393527477473-n2apu436ok77sc4ontnhv05ko15isi18.apps.googleusercontent.com",
    androidClientId: "393527477473-n2apu436ok77sc4ontnhv05ko15isi18.apps.googleusercontent.com",
  });

  useEffect(() => {
    if (response?.type === "success") {
      const { id_token } = response.params;
      const credential = GoogleAuthProvider.credential(id_token);
      signInWithCredential(auth, credential)
        .then((res) => setUser(res.user))
        .catch(console.error);
    }
  }, [response]);

  const loginWithGoogle = () => promptAsync();

  return (
    <AuthContext.Provider value={{ user, loginWithGoogle }}>
      {children}
    </AuthContext.Provider>
  );
};
