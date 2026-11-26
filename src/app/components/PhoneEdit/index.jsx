"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Box, Button, CircularProgress, Container, Paper, TextField, Typography } from "@mui/material";
import { useApp } from "@/app/context/AppContext";
import Api from "@/app/lib/api";

export default function PhoneEdit() {
  const router = useRouter();
  const { state: appState, dispatch } = useApp();
  const codigo = appState.usuario?.codigo;
  const [celular, setCelular] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!codigo) return;
    let active = true;
    new Api().get(`/customer/${codigo}`).then((data) => {
      if (!active) return;
      if (data.status) {
        setCelular(data.msg.celular || data.msg.telefone || "");
        setLoaded(true);
      } else {
        setError(data.msg || "Não foi possível carregar seu cadastro.");
      }
      setLoading(false);
    });
    return () => { active = false; };
  }, [codigo]);

  const save = async (event) => {
    event.preventDefault();
    if (saving || !loaded) return;
    const numero = celular.replace(/\D/g, "");
    if (![10, 11].includes(numero.length)) {
      setError("Informe o telefone com DDD (10 ou 11 dígitos).");
      setSuccess(false);
      return;
    }
    setSaving(true);
    setError("");
    setSuccess(false);
    try {
      const data = await new Api().put(`/customer/${codigo}`, { celular: numero });
      if (!data.status) throw new Error(data.msg || "Não foi possível salvar o celular.");
      dispatch({ type: "LOGIN", payload: { ...appState.usuario, celular: numero } });
      setCelular(numero);
      setSuccess(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Paper sx={{ p: { xs: 2, sm: 4 } }}>
        <Typography variant="h5" component="h1" gutterBottom>Editar celular</Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>Celular atualizado com sucesso.</Alert>}
        {loading ? <CircularProgress /> : (
          <Box component="form" onSubmit={save}>
            <TextField fullWidth label="Celular com DDD" type="tel" autoComplete="tel-national"
              value={celular} onChange={(event) => setCelular(event.target.value)}
              disabled={saving || !loaded} helperText="Usado para contato sobre seus pedidos."
              inputProps={{ maxLength: 20 }} />
            <Button fullWidth type="submit" variant="contained" disabled={saving || !loaded} sx={{ mt: 2 }}>
              {saving ? "Salvando…" : "Salvar celular"}
            </Button>
          </Box>
        )}
        <Button fullWidth onClick={() => router.push("/meu-cadastro")} disabled={saving} sx={{ mt: 1 }}>Voltar</Button>
      </Paper>
    </Container>
  );
}
