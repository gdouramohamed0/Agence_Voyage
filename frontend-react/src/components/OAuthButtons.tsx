import { useEffect } from "react";
import { googleLogin } from "../services/authService";

declare global {
  interface Window {
    google: any;
  }
}

export default function OAuthButtons() {

  useEffect(() => {
    window.google.accounts.id.initialize({
    client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      callback: handleGoogleResponse,
    });

    window.google.accounts.id.renderButton(
      document.getElementById("googleBtn"),
      {
        theme: "outline",
        size: "large",
      }
    );
  }, []);

  const handleGoogleResponse = async (response: any) => {
    const token = response.credential;

    await googleLogin(token);
  };

 return (
  <div style={{ display: "flex", justifyContent: "center" }}>
    <div id="googleBtn"></div>
  </div>
);
}