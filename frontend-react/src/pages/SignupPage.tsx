import { useState } from "react";
import { Form, Input, Button, Divider, Typography, Alert, Modal } from "antd";
import { UserOutlined, MailOutlined, LockOutlined, CheckCircleOutlined } from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../services/authService";
import voyage from "../assets/voyage.jpg";

const { Title, Text } = Typography;

export default function SignupPage() {
  const [form] = Form.useForm();
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (values: {
    name: string;
    email: string;
    password: string;
  }) => {
    setLoading(true);
    setErrorMessage("");
    try {
      await signup(values);

      // Compte créé avec succès → popup puis redirection
      Modal.success({
        title: "Compte créé avec succès !",
        content: "Vous allez être redirigé vers la page de connexion.",
        icon: <CheckCircleOutlined style={{ color: "#52c41a" }} />,
        okText: "Se connecter",
        onOk: () => navigate("/login"),
      });

    } catch (err: any) {
      const status = err?.response?.status;

      if (status === 409) {
        // Email déjà utilisé → popup d'avertissement
        Modal.warning({
          title: "Compte déjà existant",
          content: "Vous avez déjà un compte avec cette adresse e-mail. Connectez-vous directement.",
          okText: "Se connecter",
          onOk: () => navigate("/login"),
        });
      } else {
        setErrorMessage("Une erreur est survenue. Veuillez réessayer.");
      }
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
        style={{ position: "relative", overflow: "hidden" }}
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
            background:
              "linear-gradient(135deg, rgba(0,0,0,0.55) 0%, rgba(0,60,80,0.45) 100%)",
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
            <div style={{ fontSize: 40, marginBottom: 12 }}>🌍</div>
            <Title level={2} style={{ color: "#fff", margin: 0, fontWeight: 700 }}>
              Rejoignez-nous
            </Title>
            <Text
              style={{
                color: "rgba(255,255,255,0.85)",
                fontSize: 15,
                display: "block",
                marginTop: 10,
              }}
            >
              Créez votre compte et commencez votre aventure avec des milliers de voyageurs.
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
            Créer un compte
          </Title>
          <Text
            type="secondary"
            style={{
              display: "block",
              textAlign: "center",
              marginBottom: 28,
              fontSize: 14,
            }}
          >
            C'est gratuit et rapide !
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
            onFinish={handleSignup}
            autoComplete="off"
            size="large"
          >
            <Form.Item
              name="name"
              rules={[{ required: true, message: "Veuillez entrer votre nom." }]}
            >
              <Input
                prefix={<UserOutlined style={{ color: "#bbb" }} />}
                placeholder="Nom complet"
                style={{ borderRadius: 10 }}
              />
            </Form.Item>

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
              rules={[
                { required: true, message: "Veuillez entrer un mot de passe." },
                { min: 8, message: "Minimum 8 caractères." },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: "#bbb" }} />}
                placeholder="Mot de passe"
                style={{ borderRadius: 10 }}
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              dependencies={["password"]}
              rules={[
                { required: true, message: "Veuillez confirmer votre mot de passe." },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("password") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error("Les mots de passe ne correspondent pas."));
                  },
                }),
              ]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: "#bbb" }} />}
                placeholder="Confirmer le mot de passe"
                style={{ borderRadius: 10 }}
              />
            </Form.Item>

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
                Créer mon compte
              </Button>
            </Form.Item>
          </Form>

          <Divider style={{ fontSize: 13, color: "#bbb" }}>ou</Divider>

          <Text style={{ display: "block", textAlign: "center", fontSize: 14 }}>
            Déjà un compte ?{" "}
            <Link to="/login" style={{ fontWeight: 600 }}>
              Se connecter
            </Link>
          </Text>
        </div>
      </div>

      {/* Responsive */}
      <style>{`
        @media (max-width: 768px) {
          .auth-grid { grid-template-columns: 1fr !important; }
          .auth-image-panel { display: none !important; }
        }
      `}</style>
    </div>
  );
}