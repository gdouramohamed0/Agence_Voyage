import { useState } from "react";
import { Form, Input, Button, Typography, Result } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import voyage from "../assets/voyage.jpg";

const { Title, Text } = Typography;

export default function ResetPasswordPage() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const handleReset = async (values: { password: string }) => {
    if (!token) {
      setErrorMessage("Lien invalide. Veuillez refaire une demande.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/auth/reset-password`, {
        token,
        password: values.password,
      });
      setSuccess(true);
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      if (msg?.includes("expiré")) {
        setErrorMessage("Ce lien a expiré. Veuillez refaire une demande de réinitialisation.");
      } else {
        setErrorMessage("Lien invalide ou expiré. Veuillez refaire une demande.");
      }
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
            <div style={{ fontSize: 40, marginBottom: 12 }}>🔒</div>
            <Title level={2} style={{ color: "#fff", margin: 0, fontWeight: 700 }}>
              Nouveau mot de passe
            </Title>
            <Text style={{ color: "rgba(255,255,255,0.85)", fontSize: 15, display: "block", marginTop: 10 }}>
              Choisissez un mot de passe fort d'au moins 8 caractères.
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

          {success ? (
            <Result
              status="success"
              title="Mot de passe modifié !"
              subTitle="Votre mot de passe a été réinitialisé avec succès. Vous pouvez maintenant vous connecter."
              extra={[
                <Button
                  key="login"
                  type="primary"
                  style={{ borderRadius: 10 }}
                  onClick={() => navigate("/login")}
                >
                  Se connecter
                </Button>,
              ]}
            />
          ) : (
            <>
              <Title level={2} style={{ textAlign: "center", marginBottom: 4 }}>
                Nouveau mot de passe
              </Title>
              <Text
                type="secondary"
                style={{ display: "block", textAlign: "center", marginBottom: 28, fontSize: 14 }}
              >
                Choisissez un nouveau mot de passe pour votre compte.
              </Text>

              {errorMessage && (
                <div
                  style={{
                    background: "#fff2f0",
                    border: "1px solid #ffccc7",
                    borderRadius: 8,
                    padding: "10px 16px",
                    marginBottom: 20,
                    color: "#cf1322",
                    fontSize: 14,
                  }}
                >
                  {errorMessage}
                </div>
              )}

              {!token && (
                <div
                  style={{
                    background: "#fff7e6",
                    border: "1px solid #ffd591",
                    borderRadius: 8,
                    padding: "10px 16px",
                    marginBottom: 20,
                    color: "#d46b08",
                    fontSize: 14,
                  }}
                >
                  Lien invalide. Veuillez refaire une demande de réinitialisation.
                </div>
              )}

              <Form
                form={form}
                layout="vertical"
                onFinish={handleReset}
                autoComplete="off"
                size="large"
              >
                <Form.Item
                  name="password"
                  rules={[
                    { required: true, message: "Veuillez entrer un mot de passe." },
                    { min: 8, message: "Minimum 8 caractères." },
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined style={{ color: "#bbb" }} />}
                    placeholder="Nouveau mot de passe"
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

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    block
                    disabled={!token}
                    style={{
                      borderRadius: 10,
                      height: 46,
                      fontWeight: 600,
                      fontSize: 15,
                      background: "linear-gradient(135deg, #1677ff, #0050b3)",
                      border: "none",
                    }}
                  >
                    Réinitialiser le mot de passe
                  </Button>
                </Form.Item>
              </Form>
            </>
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