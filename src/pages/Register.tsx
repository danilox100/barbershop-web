import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getErrorMessage } from '../lib/api';
import {
  AuthForm,
  AuthPage,
  Button,
  ErrorText,
  FormFooter,
  FormTitle,
  Input,
} from '../components/ui';

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await register({ name, email, password, phone: phone || undefined });
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthPage>
      <AuthForm onSubmit={handleSubmit}>
        <FormTitle>Criar conta</FormTitle>

        <Input
          placeholder="Nome"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Input
          type="email"
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          placeholder="Telefone (opcional)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <Input
          type="password"
          placeholder="Senha (mínimo 6 caracteres)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />

        {error && <ErrorText>{error}</ErrorText>}

        <Button type="submit" disabled={submitting}>
          {submitting ? 'Criando...' : 'Criar conta'}
        </Button>

        <FormFooter>
          Já tem conta? <Link to="/login">Entrar</Link>
        </FormFooter>
      </AuthForm>
    </AuthPage>
  );
}
