import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Form, Input, Button, Divider, Typography, Alert } from "antd";
import { MailOutlined, LockOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import { login } from "../services/authService";
import voyage from "../assets/voyage.jpg";
import OAuthButtons from "../components/OAuthButtons";

const { Title, Text } = Typography;

export default function LoginPage() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (values: { email: string; password: string }) => {
    setLoading(true);
    setErrorMessage("");
    try {
      
      await login(values);
      navigate("/dashboard");
      
    } catch {
      setErrorMessage("Email ou mot de passe incorrect.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        minHeight: "100vh",
      }}
      className="auth-grid"
    >
      {/* IMAGE GAUCHE */}
      <div
        style={{
          position: "relative",
          overflow: "hidden",
        }}
        className="auth-image-panel"
      >
        <img
          src={voyage}
          alt="voyage"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(135deg, rgba(0,0,0,0.55) 0%, rgba(0,60,80,0.45) 100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
          }}
        >
          <div
            style={{
              background: "rgba(255,255,255,0.10)",
              backdropFilter: "blur(6px)",
              borderRadius: "16px",
              padding: "2rem 2.5rem",
              textAlign: "center",
              border: "1px solid rgba(255,255,255,0.2)",
              maxWidth: 360,
            }}
          >
            <div style={{ fontSize: 40, marginBottom: 12 }}>✈️</div>
            <Title level={2} style={{ color: "#fff", margin: 0, fontWeight: 700 }}>
              VoyageHub
            </Title>
            <Text style={{ color: "rgba(255,255,255,0.85)", fontSize: 15, display: "block", marginTop: 10 }}>
              Découvrez le monde, un voyage à la fois. Planifiez, explorez et partagez vos aventures.
            </Text>
          </div>
        </div>
      </div>

      {/* FORMULAIRE DROITE */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem",
          background: "#fafafa",
        }}
      >
        <div style={{ width: "100%", maxWidth: 400 }}>
          <Title level={2} style={{ textAlign: "center", marginBottom: 4 }}>
            Connexion
          </Title>
          <Text
            type="secondary"
            style={{ display: "block", textAlign: "center", marginBottom: 28, fontSize: 14 }}
          >
            Bienvenue ! Connectez-vous pour accéder à votre espace.
          </Text>

          {errorMessage && (
            <Alert
              title={errorMessage}
              type="error"
              showIcon
              style={{ marginBottom: 20, borderRadius: 8 }}
            />
          )}

          <Form
            form={form}
            layout="vertical"
            onFinish={handleLogin}
            autoComplete="off"
            size="large"
          >
            <Form.Item
              name="email"
              rules={[
                { required: true, message: "Veuillez entrer votre email." },
                { type: "email", message: "Email invalide." },
              ]}
            >
              <Input
                prefix={<MailOutlined style={{ color: "#bbb" }} />}
                placeholder="Adresse e-mail"
                style={{ borderRadius: 10 }}
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: "Veuillez entrer votre mot de passe." }]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: "#bbb" }} />}
                placeholder="Mot de passe"
                style={{ borderRadius: 10 }}
              />
            </Form.Item>

            <div style={{ textAlign: "right", marginTop: -16, marginBottom: 16 }}>
              <Link to="/forgot-password" style={{ fontSize: 13 }}>
                Mot de passe oublié ?
              </Link>
            </div>

            <Form.Item style={{ marginBottom: 12 }}>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                style={{
                  borderRadius: 10,
                  height: 46,
                  fontWeight: 600,
                  fontSize: 15,
                  background: "linear-gradient(135deg, #1677ff, #0050b3)",
                  border: "none",
                }}
              >
                Se connecter
              </Button>
            </Form.Item>
          </Form>

          <Divider style={{ fontSize: 13, color: "#bbb" }}>ou continuer avec</Divider>

          <OAuthButtons />

          <Text
            style={{ display: "block", textAlign: "center", marginTop: 20, fontSize: 14 }}
          >
            Pas encore de compte ?{" "}
            <Link to="/signup" style={{ fontWeight: 600 }}>
              S'inscrire
            </Link>
          </Text>
        </div>
      </div>

      {/* Responsive: cacher le panneau image sur mobile */}
      <style>{`
        @media (max-width: 768px) {
          .auth-grid {
            grid-template-columns: 1fr !important;
          }
          .auth-image-panel {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}