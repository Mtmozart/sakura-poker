'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      setUser(response.data.data);
      router.push('/');
    } catch (error) {
      console.error('Login failed', error);
      alert('Credenciais inválidas');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral px-6">
      <Card className="w-full max-w-md shadow-xl">
        <div className="text-center mb-8">
          <span className="text-4xl">🌸</span>
          <h2 className="text-3xl font-bold mt-4">Bem-vindo</h2>
          <p className="text-text-secondary mt-2">Acesse sua conta para criar salas.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input 
            label="E-mail"
            type="email"
            placeholder="seu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input 
            label="Senha"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button type="submit" fullWidth isLoading={isLoading}>
            Entrar
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-text-secondary">
          Não tem uma conta?{' '}
          <Link href="/register" className="font-semibold text-primary-dark hover:underline">
            Cadastre-se
          </Link>
        </p>
      </Card>
    </div>
  );
}
