import { useState } from "react";
import { Form, Input, Button, Typography, Result } from "antd";
import { MailOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import voyage from "../assets/voyage.jpg";
import { forgotPassword } from "../services/authService";

const { Title, Text } = Typography;

export default function ForgotPasswordPage() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [sentTo, setSentTo] = useState("");

  const handleSubmit = async (values: { email: string }) => {
  setLoading(true);
  try {
    await forgotPassword(values.email);

    setSentTo(values.email);
    setEmailSent(true);
  } catch {
    setSentTo(values.email);
    setEmailSent(true);
  } finally {
    setLoading(false);
  }
};
  return (
    <div
      style={{ display: "grid", gridTemplateColumns: "1fr 1fr", minHeight: "100vh" }}
      className="auth-grid"
    >
      {/* IMAGE GAUCHE */}
      <div style={{ position: "relative", overflow: "hidden" }} className="auth-image-panel">
        <img
          src={voyage}
          alt="voyage"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(135deg, rgba(0,0,0,0.55) 0%, rgba(0,60,80,0.45) 100%)",
            display: "flex",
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
            <div style={{ fontSize: 40, marginBottom: 12 }}>🔑</div>
            <Title level={2} style={{ color: "#fff", margin: 0, fontWeight: 700 }}>
              Mot de passe oublié ?
            </Title>
            <Text style={{ color: "rgba(255,255,255,0.85)", fontSize: 15, display: "block", marginTop: 10 }}>
              Pas de panique ! Entrez votre email et on vous envoie un lien de réinitialisation.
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

          {!emailSent ? (
            <>
              <Title level={2} style={{ textAlign: "center", marginBottom: 4 }}>
                Réinitialiser le mot de passe
              </Title>
              <Text
                type="secondary"
                style={{ display: "block", textAlign: "center", marginBottom: 28, fontSize: 14 }}
              >
                Entrez l'adresse e-mail associée à votre compte.
              </Text>

              <Form form={form} layout="vertical" onFinish={handleSubmit} size="large">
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

                <Form.Item>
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
                    Envoyer le lien
                  </Button>
                </Form.Item>
              </Form>

              <Text style={{ display: "block", textAlign: "center", fontSize: 14 }}>
                <Link to="/login">← Retour à la connexion</Link>
              </Text>
            </>
          ) : (
            // Écran de confirmation après envoi
            <Result
              status="success"
              title="Email envoyé !"
              subTitle={
                <>
                  Un lien de réinitialisation a été envoyé à{" "}
                  <strong>{sentTo}</strong>.<br />
                  Vérifiez votre boîte mail (et vos spams).
                </>
              }
              extra={[
                <Button
                  key="login"
                  type="primary"
                  style={{ borderRadius: 10 }}
                  onClick={() => window.location.href = "/login"}
                >
                  Retour à la connexion
                </Button>,
                <Button
                  key="retry"
                  style={{ borderRadius: 10 }}
                  onClick={() => { setEmailSent(false); form.resetFields(); }}
                >
                  Réessayer avec un autre email
                </Button>,
              ]}
            />
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .auth-grid { grid-template-columns: 1fr !important; }
          .auth-image-panel { display: none !important; }
        }
      `}</style>
    </div>
  );
}